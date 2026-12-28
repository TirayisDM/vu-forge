//! Runs queued steps.
//!
//! New model:  plan -> (one candidate per version) geos -> rig -> review ... -> pick -> note -> commit
//! With variants = 1 the request runs geos -> rig -> review -> note -> commit itself.
//! Revision:   revise -> review -> note -> commit
//!
//! Code is stored as the model wrote it (possibly with the helpers marker); it is expanded
//! with library/helpers.js for every check and for every file written to disk.

use crate::checker::{self, Mode, Report};
use crate::config::Config;
use crate::db::{Db, Job, Request};
use crate::library::{self, Library};
use crate::ollama::{self, Msg, Ollama};
use crate::{gitops, prompts};
use anyhow::{anyhow, bail, Result};
use serde_json::Value;
use std::path::PathBuf;

const CUT_OFF: &str = "CUT OFF:";

pub enum Outcome {
    /// Step finished; the text is kept as the step's output.
    Done(String),
    /// Step produced something that failed a check: (what was wrong, what the model sent).
    Retry(String, String),
}

pub struct Runner<'a> {
    pub cfg: &'a Config,
    pub db: &'a Db,
    pub llm: &'a Ollama,
    lib: Option<Library>,
    helpers: Option<String>,
}

impl<'a> Runner<'a> {
    pub fn new(cfg: &'a Config, db: &'a Db, llm: &'a Ollama) -> Result<Self> {
        let lib = match Library::open(cfg) {
            Ok(l) => Some(l),
            Err(e) => { crate::say!("note: {e:#}; running without the model library"); None }
        };
        let helpers = if cfg.generation.use_helpers { lib.as_ref().and_then(|l| l.helpers()) } else { None };
        Ok(Runner { cfg, db, llm, lib, helpers })
    }

    // ---------- shared bits ----------

    fn system(&self, req: &Request, for_plan: bool) -> Result<String> {
        if for_plan {
            let cat = self.lib.as_ref().map(|l| l.catalogue());
            return prompts::system(self.cfg, &[], None, cat.as_deref());
        }
        let mut ex: Vec<(String, String)> = vec![];
        if !self.cfg.paths.examples.is_empty() {
            for e in &self.cfg.paths.examples {
                let p = self.cfg.path(e);
                ex.push((p.file_name().unwrap().to_string_lossy().into(), std::fs::read_to_string(&p)?));
            }
        } else if let Some(lib) = &self.lib {
            let text = format!("{} {}", req.prompt, req.plan.as_deref().unwrap_or(""));
            // keep examples to about a third of the context (in characters, ~3 a token), so the reply has room;
            // pick_examples may go 25% over the cap, hence the 4/5
            let fit = self.cfg.ollama.num_ctx as usize;
            let cap = self.cfg.generation.max_example_chars.min(fit) * 4 / 5;
            for m in lib.pick_examples(req.kind.as_deref().unwrap_or("creature"), &text, self.cfg.generation.examples_per_request, cap) {
                ex.push((m.entry.file.clone(), m.code));
            }
        }
        prompts::system(self.cfg, &ex, self.helpers.as_deref(), None)
    }

    fn expand(&self, code: &str) -> String {
        match &self.helpers { Some(h) => library::expand_helpers(code, h), None => code.to_string() }
    }

    fn name_of(req: &Request) -> String { req.name.clone().unwrap_or_default() }

    fn out_dir(&self, req: &Request) -> Result<PathBuf> {
        let mut d = self.cfg.path(&self.cfg.paths.output).join(Self::name_of(req));
        if req.parent_id.is_some() { d = d.join("candidates").join(req.candidate.to_string()); }
        std::fs::create_dir_all(&d)?;
        Ok(d)
    }

    /// The step prompt, plus the failed attempt and the checker's findings if this is a retry.
    fn convo(&self, system: String, prompt: String, job: &Job) -> Vec<Msg> {
        let mut m = vec![Msg::system(system), Msg::user(prompt)];
        if let (Some(err), Some(out)) = (&job.last_error, &job.last_output) {
            if err.starts_with(CUT_OFF) {
                // resending a cut-off reply would only fill the context again: just ask for a shorter answer
                m[1].content += "\n\nYour last reply was cut off because it was too long. Keep this one shorter: \
                                 no explanations outside the code, short comments, and reuse geometry where you can.";
            } else {
                m.push(Msg::assistant(out.clone()));
                m.push(Msg::user(prompts::fix(err)));
            }
        }
        m
    }

    fn ask(&self, req: &Request, job: &Job, msgs: &[Msg], format: Option<Value>) -> Result<String> {
        // candidate versions get a little more temperature each, so they differ
        let temp = (req.candidate > 1).then(|| self.cfg.ollama.temperature + 0.15 * (req.candidate - 1) as f32);
        let sent: usize = msgs.iter().map(|m| ollama::approx_tokens(&m.content)).sum();
        let ctx = self.cfg.ollama.num_ctx as usize;
        if sent > ctx * 85 / 100 {
            return Err(ollama::CutOff(format!(
                "{CUT_OFF} the request alone is about {sent} tokens, too close to the context size of {ctx}. \
                 Raise the context size in Settings (49152 fits on 32 GB of VRAM) or lower the examples per request.")).into());
        }
        let r = self.llm.chat_at(msgs, format, temp)?;
        crate::say!("    {} replied in {:.0}s ({} tokens in, {} out, context {})", self.llm.model, r.seconds, r.prompt_tokens, r.eval_tokens, ctx);
        self.db.log(req.id, &job.stage, job.attempts + 1, &self.llm.model, r.seconds, r.eval_tokens, !r.cut_off, "reply")?;
        if r.cut_off {
            return Err(ollama::CutOff(format!(
                "{CUT_OFF} the reply stopped after {} tokens because the context ({} tokens, {} of them the request) was full. \
                 Thinking counts too. Raise the context size in Settings (49152 fits on 32 GB of VRAM), lower the examples per \
                 request, or set thinking to medium.", r.eval_tokens, ctx, r.prompt_tokens)).into());
        }
        Ok(r.content)
    }

    fn plan_of(req: &Request) -> Result<(String, Vec<String>)> {
        let plan = req.plan.clone().ok_or_else(|| anyhow!("request {} has no plan", req.id))?;
        let v: Value = serde_json::from_str(&plan)?;
        let poses = v["poses"].as_array().map(|a| a.iter().filter_map(|p| p.as_str().map(|s| s.trim().to_lowercase())).collect()).unwrap_or_default();
        Ok((plan, poses))
    }

    fn full_check(&self, req: &Request, code: &str) -> Result<Report> {
        let (plan, mut poses) = Self::plan_of(req)?;
        let header = checker::poses_from_header(code);
        if poses.is_empty() { poses = header.clone(); }
        let budget = self.cfg.budget(req.kind.as_deref().unwrap_or("creature"));
        let mut rep = checker::check(self.cfg, &self.expand(code), &Self::name_of(req), &poses, budget, Mode::Full)?;
        if !header.is_empty() && header != poses {
            rep.warnings.push(format!("header lists poses {header:?} but the plan has {poses:?}"));
        }
        // size against the plan: the largest measured dimension should be within 40% of the planned one
        let v: Value = serde_json::from_str(&plan).unwrap_or_default();
        let planned = ["length", "height", "width"].iter().filter_map(|k| v["size_m"][k].as_f64()).fold(0.0, f64::max);
        if let (Some(first), true) = (poses.first().and_then(|p| rep.poses.get(p)), planned > 0.0) {
            let measured = first.size.iter().cloned().fold(0.0, f64::max);
            if (measured / planned - 1.0).abs() > 0.4 {
                rep.warnings.push(format!("largest dimension is {measured:.2} m but the plan's is {planned:.2} m"));
            }
        }
        Ok(rep)
    }

    fn save(&self, req: &Request, code: &str, rep: &Report) -> Result<()> {
        let (d, name) = (self.out_dir(req)?, Self::name_of(req));
        std::fs::write(d.join(format!("{name}.js")), self.expand(code))?;
        std::fs::write(d.join("check-report.txt"), rep.text())?;
        rep.save_image(&d.join(format!("{name}-views.png")))?;
        Ok(())
    }

    fn after_review(&self, req: &Request) -> Result<()> {
        if req.parent_id.is_some() {
            self.db.set_request(req.id, "status", &"done")?;      // the parent's pick step takes it from here
        } else {
            self.db.add_job(req.id, "note")?;
        }
        Ok(())
    }

    // ---------- steps ----------

    pub fn run_job(&self, job: &Job) -> Result<Outcome> {
        match self.run_stage(job) {
            // a cut-off reply is a failed try (it counts towards being stuck), not an Ollama outage
            Err(e) => match e.downcast_ref::<ollama::CutOff>() {
                Some(c) => Ok(Outcome::Retry(c.0.clone(), String::new())),
                None => Err(e),
            },
            ok => ok,
        }
    }

    fn run_stage(&self, job: &Job) -> Result<Outcome> {
        let req = self.db.request(job.request_id)?;
        if req.status == "queued" { self.db.set_request(req.id, "status", &"working")?; }
        match job.stage.as_str() {
            "plan" => self.plan(&req, job),
            "geos" => self.geos(&req, job),
            "rig" => self.rig(&req, job),
            "review" => self.review(&req, job),
            "pick" => self.pick(&req),
            "revise" => self.revise(&req, job),
            "note" => self.note(&req, job),
            "commit" => self.commit(&req),
            s => bail!("unknown stage {s}"),
        }
    }

    fn plan(&self, req: &Request, job: &Job) -> Result<Outcome> {
        let msgs = self.convo(self.system(req, true)?, prompts::plan(&req.prompt), job);
        let reply = self.ask(req, job, &msgs, Some(prompts::plan_schema()))?;
        let Some(mut plan) = prompts::extract_json(&reply) else {
            return Ok(Outcome::Retry("The reply was not valid JSON.".into(), reply));
        };
        if let Some(n) = &req.name { plan["name"] = Value::String(n.clone()); }
        let mut name = plan["name"].as_str().unwrap_or("").to_string();
        let valid = regex::Regex::new(r"^[a-z][A-Za-z0-9]{1,30}$").unwrap();
        if !valid.is_match(&name) {
            return Ok(Outcome::Retry(format!("`name` must start with a lowercase letter and use only letters and digits (got {name:?})."), reply));
        }
        // don't overwrite an earlier model with the same name: tent -> tent2, tent3...
        if req.name.is_none() {
            let out = self.cfg.path(&self.cfg.paths.output);
            let taken = |n: &str| self.db.name_taken(n, req.id).unwrap_or(false) || out.join(n).exists();
            if taken(&name) {
                let base = name.clone();
                name = (2..).map(|i| format!("{base}{i}")).find(|n| !taken(n)).unwrap();
                plan["name"] = Value::String(name.clone());
            }
        }
        let kind = plan["kind"].as_str().unwrap_or("creature").to_string();
        if plan["poses"].as_array().map_or(true, |a| a.is_empty()) {
            return Ok(Outcome::Retry("`poses` must list at least one pose.".into(), reply));
        }
        let text = serde_json::to_string_pretty(&plan)?;
        self.db.set_request(req.id, "name", &name)?;
        self.db.set_request(req.id, "kind", &kind)?;
        self.db.set_request(req.id, "plan", &text)?;
        let req = self.db.request(req.id)?;
        std::fs::write(self.out_dir(&req)?.join("plan.json"), &text)?;
        let n = self.cfg.generation.variants.max(1);
        if n > 1 {
            for i in 1..=n as i64 { self.db.add_candidate(&req, i)?; }
            self.db.add_job(req.id, "pick")?;
            crate::say!("    planned {name} ({kind}); making {n} versions");
        } else {
            self.db.add_job(req.id, "geos")?;
        }
        Ok(Outcome::Done(text))
    }

    fn geos(&self, req: &Request, job: &Job) -> Result<Outcome> {
        let (plan, _) = Self::plan_of(req)?;
        let name = Self::name_of(req);
        let prompt = prompts::geos(&plan, &name) + &prompts::variant_nudge(req.candidate, self.cfg.generation.variants);
        let reply = self.ask(req, job, &self.convo(self.system(req, false)?, prompt, job), None)?;
        let Some(code) = prompts::extract_code(&reply) else { return Ok(Outcome::Retry("No ```js code block in the reply.".into(), reply)) };
        let budget = self.cfg.budget(req.kind.as_deref().unwrap_or("creature"));
        let rep = checker::check(self.cfg, &self.expand(&code), &name, &[], budget, Mode::Geos)?;
        crate::say!("    geometry check: {}", if rep.ok { "passed" } else { "failed" });
        if !rep.ok { return Ok(Outcome::Retry(rep.text(), code)); }
        self.db.set_request(req.id, "code", &code)?;
        self.db.add_job(req.id, "rig")?;
        Ok(Outcome::Done(code))
    }

    fn rig(&self, req: &Request, job: &Job) -> Result<Outcome> {
        let (plan, _) = Self::plan_of(req)?;
        let geos = req.code.clone().unwrap_or_default();
        let prompt = prompts::rig(&plan, &Self::name_of(req), &geos) + &prompts::variant_nudge(req.candidate, self.cfg.generation.variants);
        let reply = self.ask(req, job, &self.convo(self.system(req, false)?, prompt, job), None)?;
        let Some(part) = prompts::extract_code(&reply) else { return Ok(Outcome::Retry("No ```js code block in the reply.".into(), reply)) };
        let code = assemble(&part, &geos, &Self::name_of(req));
        let rep = self.full_check(req, &code)?;
        crate::say!("    full check: {}", if rep.ok { "passed" } else { "failed" });
        if !rep.ok { return Ok(Outcome::Retry(rep.text(), code)); }
        self.db.set_request(req.id, "code", &code)?;
        self.save(req, &code, &rep)?;
        self.db.add_job(req.id, "review")?;
        Ok(Outcome::Done(code))
    }

    /// Strict review of every pose. Scores the current code; asks for fixes while review rounds remain.
    fn review(&self, req: &Request, job: &Job) -> Result<Outcome> {
        let (plan, poses) = Self::plan_of(req)?;
        let code = req.code.clone().unwrap_or_default();
        let rep = self.full_check(req, &code)?;
        let images = if self.llm.vision { rep.pose_images(&poses) } else { vec![] };
        let shown: Vec<String> = images.iter().map(|(p, _)| p.clone()).collect();
        let mut msg = Msg::user(prompts::review(&plan, &rep.text(), &shown));
        for (_, img) in images { msg = msg.with_image(img); }
        let system = self.system(req, false)?;
        let reply = self.ask(req, job, &[Msg::system(system.clone()), msg], Some(prompts::review_schema()))?;
        let v = prompts::extract_json(&reply).unwrap_or_default();
        let checks = v["checks"].as_array().cloned().unwrap_or_default();
        let passed = checks.iter().filter(|c| c["pass"].as_bool() == Some(true)).count();
        let mut issues: Vec<String> = v["issues"].as_array().map(|a| a.iter().filter_map(|i| i.as_str().map(String::from)).collect()).unwrap_or_default();
        for c in checks.iter().filter(|c| c["pass"].as_bool() == Some(false)) {
            if issues.is_empty() { issues.push(format!("{}: {}", c["id"].as_str().unwrap_or("?"), c["note"].as_str().unwrap_or(""))); }
        }
        // score: share of checks passed (unanswered checks count as failed), minus a little per checker warning
        let score = 100.0 * passed as f64 / prompts::REVIEW_CHECKS.len() as f64 - 2.0 * rep.warnings.len() as f64;
        self.db.set_request(req.id, "score", &score)?;
        std::fs::write(self.out_dir(req)?.join("review.json"), serde_json::to_string_pretty(&v)?)?;
        crate::say!("    review: {passed}/{} checks passed (score {score:.0}){}", prompts::REVIEW_CHECKS.len(),
            if issues.is_empty() { String::new() } else { format!(", {} issue(s)", issues.len()) });

        if issues.is_empty() || req.review_round >= self.cfg.checker.review_rounds as i64 {
            if !issues.is_empty() {
                self.db.log(req.id, "review", job.attempts + 1, &self.llm.model, 0.0, 0, false, &format!("review rounds used up; unresolved: {}", issues.join("; ")))?;
            }
            self.after_review(req)?;
            return Ok(Outcome::Done(reply));
        }
        // apply the review; the current code already passed the checker, so a failed fix keeps it
        let mut msgs = vec![Msg::system(system), Msg::user(prompts::apply_review(&issues, &code))];
        for attempt in 0..self.cfg.checker.max_retries {
            let r = self.ask(req, job, &msgs, None)?;
            let Some(new_code) = prompts::extract_code(&r) else {
                msgs.push(Msg::assistant(r)); msgs.push(Msg::user("No ```js code block in the reply. Send the complete file.")); continue;
            };
            let rep2 = self.full_check(req, &new_code)?;
            if rep2.ok {
                self.db.set_request(req.id, "code", &new_code)?;
                self.db.set_request(req.id, "review_round", &(req.review_round + 1))?;
                self.save(req, &new_code, &rep2)?;
                self.db.add_job(req.id, "review")?;          // review the fixed version (and score it)
                return Ok(Outcome::Done(reply));
            }
            crate::say!("    review fix {} failed the check", attempt + 1);
            msgs.push(Msg::assistant(new_code));
            msgs.push(Msg::user(prompts::fix(&rep2.text())));
        }
        crate::say!("    keeping the last version that passed");
        self.db.log(req.id, "review", job.attempts + 1, &self.llm.model, 0.0, 0, false, &format!("review fixes failed the checker; unresolved: {}", issues.join("; ")))?;
        self.after_review(req)?;
        Ok(Outcome::Done(reply))
    }

    /// Keeps the best-reviewed candidate version.
    fn pick(&self, req: &Request) -> Result<Outcome> {
        let cands = self.db.candidates(req.id)?;
        let best = cands.iter().filter(|c| c.status == "done" && c.code.is_some())
            .max_by(|a, b| a.score.unwrap_or(0.0).partial_cmp(&b.score.unwrap_or(0.0)).unwrap_or(std::cmp::Ordering::Equal)
                .then(b.candidate.cmp(&a.candidate)));
        let Some(best) = best else {
            self.db.set_request(req.id, "status", &"flagged")?;
            self.db.log(req.id, "pick", 1, &self.llm.model, 0.0, 0, false, "every version got stuck; see the errors above")?;
            return Ok(Outcome::Done("no version finished".into()));
        };
        let code = best.code.clone().unwrap();
        let summary: String = cands.iter().map(|c| format!("version {}: {}{}\n", c.candidate,
            match (c.status.as_str(), c.score) { ("done", Some(s)) => format!("review score {s:.0}"), ("done", None) => "finished".into(), (s, _) => s.to_string() },
            if c.id == best.id { "  <- kept" } else { "" })).collect();
        crate::say!("    kept version {} (score {:.0})", best.candidate, best.score.unwrap_or(0.0));
        for m in self.db.review_issues(best.id)? {
            self.db.log(req.id, "review", 1, &self.llm.model, 0.0, 0, false, &m)?;
        }
        self.db.set_request(req.id, "code", &code)?;
        if let Some(s) = best.score { self.db.set_request(req.id, "score", &s)?; }
        let rep = self.full_check(req, &code)?;
        self.save(req, &code, &rep)?;
        std::fs::write(self.out_dir(req)?.join("versions.txt"), &summary)?;
        self.db.add_job(req.id, "note")?;
        Ok(Outcome::Done(summary))
    }

    fn revise(&self, req: &Request, job: &Job) -> Result<Outcome> {
        let notes = req.prompt.trim_start_matches("revise: ").to_string();
        let base = req.code.clone().unwrap_or_default();
        // on a retry, the failed attempt is in the conversation; the base code stays the original
        let reply = self.ask(req, job, &self.convo(self.system(req, false)?, prompts::revise(&notes, &base), job), None)?;
        let Some(code) = prompts::extract_code(&reply) else { return Ok(Outcome::Retry("No ```js code block in the reply.".into(), reply)) };
        let rep = self.full_check(req, &code)?;
        crate::say!("    full check: {}", if rep.ok { "passed" } else { "failed" });
        if !rep.ok { return Ok(Outcome::Retry(rep.text(), code)); }
        let d = self.out_dir(req)?;
        let name = Self::name_of(req);
        let cur = d.join(format!("{name}.js"));
        if cur.exists() { let _ = std::fs::copy(&cur, d.join(format!("{name}.before-revision.js"))); }
        self.db.set_request(req.id, "code", &code)?;
        self.save(req, &code, &rep)?;
        self.db.add_job(req.id, "review")?;
        Ok(Outcome::Done(code))
    }

    fn note(&self, req: &Request, job: &Job) -> Result<Outcome> {
        let (plan, _) = Self::plan_of(req)?;
        let name = Self::name_of(req);
        let code = req.code.clone().unwrap_or_default();
        let rep = self.full_check(req, &code)?;
        let reply = self.ask(req, job, &self.convo(self.system(req, false)?, prompts::note(&plan, &rep.text(), &code), job), None)?;
        let unresolved = self.db.review_issues(req.id)?;
        let versions = if self.db.candidates(req.id)?.is_empty() { String::new() }
            else { std::fs::read_to_string(self.out_dir(req)?.join("versions.txt")).unwrap_or_default() };
        let mut note = format!("# {name}: integration note\n\nRequest: \"{}\"\n\n", req.prompt);
        note += reply.trim();
        note += &format!(
            "\n\n## What was checked (automatically by vu-forge)\n\nWritten by `{}`. Checked in headless Chrome with the kit's renderer: \
             loads without errors, seeds 1, 2, 3 and 17 build, every pose runs, budgets for `{}`. The reviewer saw every pose{}.\n\n```\n{}```\n\n{}{}\
             Nobody has looked at this model yet. Open it in the model kit before it goes into the game.\n",
            self.llm.model, req.kind.as_deref().unwrap_or("creature"),
            req.score.map(|s| format!(" (review score {s:.0} of 100)")).unwrap_or_default(),
            rep.text(),
            if versions.is_empty() { String::new() } else { format!("Versions made:\n```\n{versions}```\n\n") },
            if unresolved.is_empty() { String::new() } else { format!("Review issues the model could not fix:\n- {}\n\n", unresolved.join("\n- ")) }
        );
        std::fs::write(self.out_dir(req)?.join(format!("{name}-integration-note.md")), &note)?;
        self.save(req, &code, &rep)?;
        self.db.add_job(req.id, "commit")?;
        Ok(Outcome::Done(note))
    }

    fn commit(&self, req: &Request) -> Result<Outcome> {
        let name = Self::name_of(req);
        let msg = if self.cfg.git.enabled {
            let branch = gitops::commit_model(self.cfg, &name, &self.out_dir(req)?, &req.prompt, &self.llm.model)?;
            format!("committed to {branch}")
        } else {
            "git disabled; files are in the output folder".to_string()
        };
        self.db.set_request(req.id, "status", &"done")?;
        crate::say!("    {msg}");
        Ok(Outcome::Done(msg))
    }
}

/// Puts the rig step's reply together with the geometry step's code: header, constants and Geos, then build and pose.
/// If the reply already contains the Geos function (the model sent the whole file), it is used as it is.
fn assemble(part: &str, geos: &str, name: &str) -> String {
    if part.contains(&format!("function {name}Geos")) { return part.to_string(); }
    let mut header = String::new();
    let mut lines = part.lines().peekable();
    while let Some(l) = lines.peek() {
        if l.trim_start().starts_with("//") || l.trim().is_empty() { header += l; header += "\n"; lines.next(); } else { break; }
    }
    let body: Vec<&str> = lines.collect();
    // the geometry step's code may carry its own header; drop it so there is one
    let geos_body: String = geos.lines().skip_while(|l| l.trim_start().starts_with("//") || l.trim().is_empty()).map(|l| format!("{l}\n")).collect();
    format!("{}{}\n{}\n", header, geos_body.trim_end(), body.join("\n").trim_end())
}
