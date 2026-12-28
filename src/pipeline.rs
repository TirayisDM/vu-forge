//! Runs queued steps.
//!
//! New model:  plan -> (one candidate per version) geos -> rig -> review ... -> pick -> note -> commit
//! New building (with the building kit): plan -> (one part per design) design -> review ... -> gather -> note -> commit
//! With variants = 1 the request runs geos -> rig -> review -> note -> commit itself.
//! Revision:   revise -> review -> note -> commit
//!
//! Code is stored as the model wrote it (possibly with the helpers marker); it is expanded
//! with library/helpers.js for every check and for every file written to disk.

use crate::checker::{self, Mode, Plot, Report};
use crate::config::Config;
use crate::db::{Db, Job, Request};
use crate::library::{self, Library};
use crate::ollama::{self, Msg, Ollama};
use crate::{gitops, kit, ops, prompts};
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

    /// The kit's reference text, if buildings are made with the kit.
    fn kit_text(&self) -> Option<(&Library, String)> {
        if !self.cfg.generation.building_kit { return None; }
        let lib = self.lib.as_ref()?;
        kit::reference(lib).map(|r| (lib, r))
    }

    fn kit_system(&self, req: &Request) -> Result<String> {
        let (lib, text) = self.kit_text().ok_or_else(|| anyhow!("the building kit is switched off or missing, but request {} needs it", req.id))?;
        let plan: Value = serde_json::from_str(req.plan.as_deref().unwrap_or("{}")).unwrap_or_default();
        // the design's own words count, not the whole plan: a thatched tower should be shown the tower
        let want = format!("{} {} {}", plan["title"].as_str().unwrap_or(&req.prompt), plan["design"]["label"].as_str().unwrap_or(""), plan["design"]["idea"].as_str().unwrap_or(""));
        let cap = self.cfg.generation.max_example_chars.min(self.cfg.ollama.num_ctx as usize / 2);
        Ok(prompts::kit_system(&text, &kit::pick(&kit::examples(lib), &want, self.cfg.generation.examples_per_request.max(1), cap)))
    }

    /// The picture new buildings are compared with.
    fn style_picture(&self) -> Option<String> {
        if self.llm.vision { self.lib.as_ref().and_then(kit::style_picture) } else { None }
    }

    /// The original model a `vary` request is about.
    fn base_of(req: &Request) -> Option<ops::Base> { req.base.as_deref().and_then(|b| serde_json::from_str(b).ok()) }

    fn plot_of(req: &Request) -> Result<Plot> {
        let v: Value = serde_json::from_str(req.plan.as_deref().unwrap_or("{}"))?;
        serde_json::from_value(v["plot"].clone()).map_err(|_| anyhow!("request {} has no plot in its plan", req.id))
    }

    /// One design of a kit building; its code is only the `make` function.
    fn is_design(req: &Request) -> bool { req.parent_id.is_some() && req.plan.as_deref().is_some_and(|p| p.contains("\"kit_design\"")) }

    fn design_label(req: &Request) -> String {
        let v: Value = serde_json::from_str(req.plan.as_deref().unwrap_or("{}")).unwrap_or_default();
        v["design"]["label"].as_str().unwrap_or("design").to_string()
    }

    /// The complete file for one design on its own.
    fn design_file(&self, req: &Request, code: &str) -> Result<String> {
        let d = kit::Design { id: format!("design{}", req.candidate), label: Self::design_label(req), code: code.to_string() };
        Ok(kit::assemble(&Self::name_of(req), &Self::design_label(req), &[d], Self::plot_of(req)?, None, ""))
    }

    fn check_design(&self, req: &Request, code: &str) -> Result<Report> {
        let lib = self.lib.as_ref().ok_or_else(|| anyhow!("the building kit needs the model library"))?;
        let opts = kit::check_opts(lib, Some(Self::plot_of(req)?), &[Self::design_label(req)], None, code)?;
        let poses: Vec<String> = kit::POSES.iter().map(|p| p.to_string()).collect();
        let name = Self::name_of(req);
        checker::check_with(self.cfg, &self.design_file(req, code)?, &name, &[name.clone()], &poses, self.cfg.budget("building"), Mode::Full, &opts)
    }

    /// Checks a finished kit building: every design in it, on its plot, in three poses.
    fn check_family(&self, req: &Request, code: &str) -> Result<Report> {
        let lib = self.lib.as_ref().ok_or_else(|| anyhow!("the building kit needs the model library"))?;
        let designs = kit::designs_in(code);
        let labels: Vec<String> = designs.iter().map(|d| d.label.clone()).collect();
        let kit_code: String = designs.iter().map(|d| d.code.clone() + "\n").collect();
        let mut opts = kit::check_opts(lib, kit::plot_of(code), &labels, None, &kit_code)?;
        opts.needs = lib.needs_code(&library::needs_from_header(code))?;
        let name = Self::name_of(req);
        checker::check_with(self.cfg, code, &name, &[name.clone()], &["plain".into(), "summer".into(), "winter".into()], self.cfg.budget("building"), Mode::Full, &opts)
    }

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
        if Self::is_design(req) { return self.check_design(req, code); }
        if kit::is_family(code) { return self.check_family(req, code); }
        let (plan, mut poses) = Self::plan_of(req)?;
        let header = checker::poses_from_header(code);
        if poses.is_empty() { poses = header.clone(); }
        let budget = self.cfg.budget(req.kind.as_deref().unwrap_or("creature"));
        let mut opts = checker::Opts::default();
        let needs = library::needs_from_header(code);
        if let (Some(lib), false) = (&self.lib, needs.is_empty()) { opts.needs = lib.needs_code(&needs)?; }
        let name = Self::name_of(req);
        let mut rep = checker::check_with(self.cfg, &self.expand(code), &name, &[name.clone()], &poses, budget, Mode::Full, &opts)?;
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
        let whole = if Self::is_design(req) { self.design_file(req, code)? } else { self.expand(code) };
        std::fs::write(d.join(format!("{name}.js")), whole)?;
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
            "design" => self.design(&req, job),
            "gather" => self.gather(&req),
            "revise" => self.revise(&req, job),
            "note" => self.note(&req, job),
            "commit" => self.commit(&req),
            s => bail!("unknown stage {s}"),
        }
    }

    fn plan(&self, req: &Request, job: &Job) -> Result<Outcome> {
        let base = Self::base_of(req);
        let designs = self.kit_text().map(|_| self.cfg.generation.designs.clamp(1, 8) as usize);
        let mut prompt = prompts::plan(&req.prompt);
        if let Some(n) = designs { prompt += &prompts::plan_designs(n); }
        if let Some(b) = &base { prompt += &prompts::plan_vary(b, designs.ok_or_else(|| anyhow!("new designs of a model need the building kit; switch it on in Settings"))?); }
        let picture = designs.and_then(|_| self.style_picture());
        if picture.is_some() { prompt += prompts::STYLE_PICTURE; }
        let mut msgs = self.convo(self.system(req, true)?, prompt, job);
        if let Some(p) = picture { msgs[1].images.push(p); }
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
        if base.is_some() { plan["kind"] = "building".into(); }
        let kind = plan["kind"].as_str().unwrap_or("creature").to_string();
        if let (Some(n), "building") = (designs, kind.as_str()) { return self.plan_building(req, plan, &name, n, base, reply); }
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

    /// A building made with the kit: one part of the request for each design, then `gather` puts them in one file.
    fn plan_building(&self, req: &Request, mut plan: Value, name: &str, n: usize, base: Option<ops::Base>, reply: String) -> Result<Outcome> {
        let designs: Vec<Value> = plan["designs"].as_array().cloned().unwrap_or_default().into_iter()
            .filter(|d| !d["label"].as_str().unwrap_or("").trim().is_empty() && !d["idea"].as_str().unwrap_or("").trim().is_empty()).collect();
        if designs.len() < n {
            return Ok(Outcome::Retry(format!("`designs` must list {n} designs, each with a label and an idea (got {}).", designs.len()), reply));
        }
        let plot = match &base {
            Some(b) => b.plot,
            None => {
                let (w, d) = (plan["plot_m"]["width"].as_f64().unwrap_or(0.0), plan["plot_m"]["depth"].as_f64().unwrap_or(0.0));
                if !(1.5..=40.0).contains(&w) || !(1.0..=40.0).contains(&d) {
                    return Ok(Outcome::Retry(format!("`plot_m` must give the plot's width and depth in metres, between 1.5 and 40 (got {w} x {d})."), reply));
                }
                Plot::centred(w, d)
            }
        };
        let labels: Vec<String> = designs.iter().take(n).map(|d| d["label"].as_str().unwrap_or("").trim().to_string()).collect();
        plan["name"] = name.into();
        plan["plot"] = serde_json::to_value(plot)?;
        plan["poses"] = serde_json::to_value(kit::POSES)?;
        let text = serde_json::to_string_pretty(&plan)?;
        for (k, v) in [("name", name), ("kind", "building"), ("plan", text.as_str())] { self.db.set_request(req.id, k, &v)?; }
        let req = self.db.request(req.id)?;
        std::fs::write(self.out_dir(&req)?.join("plan.json"), &text)?;
        for (i, d) in designs.iter().take(n).enumerate() {
            let mut p = plan.clone();
            if let Some(o) = p.as_object_mut() { for k in ["designs", "parts", "plot_m"] { o.remove(k); } }
            p["kit_design"] = (i + 1).into();
            p["design"] = d.clone();
            p["others"] = labels.iter().enumerate().filter(|(j, _)| *j != i).map(|(_, l)| Value::from(l.clone())).collect();
            self.db.add_design(&req, i as i64 + 1, &serde_json::to_string_pretty(&p)?)?;
        }
        self.db.add_job(req.id, "gather")?;
        crate::say!("    planned {name} (building, {:.1} x {:.1} m plot); making {n} design(s): {}", plot.width(), plot.depth(), labels.join(", "));
        Ok(Outcome::Done(text))
    }

    /// Writes one design with the building kit.
    fn design(&self, req: &Request, job: &Job) -> Result<Outcome> {
        let plan: Value = serde_json::from_str(req.plan.as_deref().unwrap_or("{}"))?;
        let mut msgs = self.convo(self.kit_system(req)?, prompts::design(&plan, &Self::plot_of(req)?), job);
        // after a failed try the last message asks for a fix: word it for a design
        if let (Some(err), true) = (&job.last_error, msgs.len() > 2) { msgs.pop(); msgs.push(Msg::user(prompts::fix_design(err))); }
        let reply = self.ask(req, job, &msgs, None)?;
        let Some(code) = prompts::extract_code(&reply) else { return Ok(Outcome::Retry("No ```js code block in the reply.".into(), reply)) };
        let code = match kit::clean(&code) { Ok(c) => c, Err(e) => return Ok(Outcome::Retry(e, code)) };
        let rep = self.check_design(req, &code)?;
        crate::say!("    design {} ({}): {}", req.candidate, Self::design_label(req), if rep.ok { "passed the check" } else { "failed the check" });
        if !rep.ok { return Ok(Outcome::Retry(rep.text(), code)); }
        self.db.set_request(req.id, "code", &code)?;
        self.save(req, &code, &rep)?;
        self.db.add_job(req.id, "review")?;
        Ok(Outcome::Done(code))
    }

    /// Puts the finished designs together into one model file. A design that got stuck is left out.
    fn gather(&self, req: &Request) -> Result<Outcome> {
        let parts = self.db.candidates(req.id)?;
        let done: Vec<&Request> = parts.iter().filter(|c| c.status == "done" && c.code.is_some()).collect();
        if done.is_empty() {
            self.db.set_request(req.id, "status", &"flagged")?;
            self.db.log(req.id, "gather", 1, &self.llm.model, 0.0, 0, false, "every design got stuck; see the errors above")?;
            return Ok(Outcome::Done("no design finished".into()));
        }
        let designs: Vec<kit::Design> = done.iter().map(|c| kit::Design { id: format!("design{}", c.candidate), label: Self::design_label(c), code: c.code.clone().unwrap_or_default() }).collect();
        let plan: Value = serde_json::from_str(req.plan.as_deref().unwrap_or("{}"))?;
        let (name, plot, about) = (Self::name_of(req), Self::plot_of(req)?, plan["title"].as_str().unwrap_or("A building").to_string());
        let base = Self::base_of(req);
        // the original goes in as design 0 with its own seasonal dressing, if it can be dressed
        let original = base.as_ref().and_then(|b| b.original()).filter(|o| self.original_works(&name, &designs, plot, o));
        let write = |facts: &str| kit::assemble(&name, &about, &designs, plot, original.as_ref(), facts);
        let rep = self.check_family(req, &write(""))?;
        let facts = {
            let (bare, dressed): (Vec<_>, Vec<_>) = rep.poses.iter().partition(|(k, _)| k.ends_with("plain"));
            let span = |v: &[(&String, &checker::PoseStats)], f: fn(&checker::PoseStats) -> u32| format!("{} to {}", v.iter().map(|(_, s)| f(s)).min().unwrap_or(0), v.iter().map(|(_, s)| f(s)).max().unwrap_or(0));
            let tall = bare.iter().map(|(_, s)| s.size[1]).fold(0.0, f64::max);
            format!("Size: inside the plot, up to {tall:.1} m tall. Meshes: {}, {} dressed. Triangles: {}, {} dressed.", span(&bare, |s| s.meshes), span(&dressed, |s| s.meshes), span(&bare, |s| s.triangles), span(&dressed, |s| s.triangles))
        };
        let code = write(&facts);
        let summary: String = parts.iter().map(|c| format!("design {}, {}: {}\n", c.candidate, Self::design_label(c),
            match (c.status.as_str(), c.score) { ("done", Some(s)) => format!("review score {s:.0}"), ("done", None) => "finished".into(), _ => "got stuck, left out".to_string() })).collect::<String>()
            + match (&base, &original) { (Some(_), Some(_)) => "design 0: the original, with the seasons\n", (Some(_), None) => "the original could not be dressed for the seasons, so it is not in this file\n", _ => "" };
        self.db.set_request(req.id, "code", &code)?;
        let scores: Vec<f64> = done.iter().filter_map(|c| c.score).collect();
        if !scores.is_empty() { self.db.set_request(req.id, "score", &(scores.iter().sum::<f64>() / scores.len() as f64))?; }
        for c in &done { for m in self.db.review_issues(c.id)? { self.db.log(req.id, "review", 1, &self.llm.model, 0.0, 0, false, &format!("design {}: {m}", c.candidate))?; } }
        crate::say!("    {} of {} designs are in {name}.js{}", done.len(), parts.len(), if rep.ok { "" } else { " (the joined file did not pass; see check-report.txt)" });
        self.save(req, &code, &rep)?;
        std::fs::write(self.out_dir(req)?.join("versions.txt"), &summary)?;
        self.db.add_job(req.id, "note")?;
        Ok(Outcome::Done(summary))
    }

    fn original_works(&self, name: &str, designs: &[kit::Design], plot: Plot, o: &kit::Original) -> bool {
        let Some(lib) = &self.lib else { return false };
        let code = kit::assemble(name, "x", designs, plot, Some(o), "");
        let try_it = || -> Result<Report> {
            let mut opts = checker::Opts { needs: lib.needs_code(&library::needs_from_header(&code))?, ..Default::default() };
            opts.seeds = vec![(designs.len() as u32 + 1, String::new())];           // the seed after the last design is the original
            // the original has its own size, so only what stops it from working counts
            let any = crate::config::Budget { meshes: 1000, triangles: 10_000_000 };
            checker::check_with(self.cfg, &code, name, &[name.to_string()], &["plain".into(), "winter".into()], any, Mode::Full, &opts)
        };
        match try_it() {
            Ok(r) if r.ok => true,
            Ok(r) => { crate::say!("    the original is left out: {}", r.errors.first().map(String::as_str).unwrap_or("it did not pass")); false }
            Err(e) => { crate::say!("    the original is left out: {e:#}"); false }
        }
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
        // a finished building has a picture for each design and pose ("1 log house: plain")
        let order: Vec<String> = if kit::is_family(&code) { rep.images.keys().cloned().collect() } else { poses.clone() };
        let images = if self.llm.vision { rep.pose_images(&order) } else { vec![] };
        let shown: Vec<String> = images.iter().map(|(p, _)| p.clone()).collect();
        // buildings made with the kit have their own checklist, and a picture of finished buildings to compare with
        let (design, family) = (Self::is_design(req), kit::is_family(&code));
        let checks_list = if design || family { prompts::KIT_CHECKS } else { prompts::REVIEW_CHECKS };
        let style = if (design || family) && !images.is_empty() { self.style_picture() } else { None };
        let mut msg = Msg::user(if design || family { prompts::review_design(&plan, &rep.text(), &shown, style.is_some()) } else { prompts::review(&plan, &rep.text(), &shown) });
        for (_, img) in images { msg = msg.with_image(img); }
        if let Some(p) = style { msg = msg.with_image(p); }
        let system = if design || family { self.kit_system(req)? } else { self.system(req, false)? };
        let reply = self.ask(req, job, &[Msg::system(system.clone()), msg], Some(prompts::review_schema(checks_list)))?;
        let v = prompts::extract_json(&reply).unwrap_or_default();
        let checks = v["checks"].as_array().cloned().unwrap_or_default();
        let passed = checks.iter().filter(|c| c["pass"].as_bool() == Some(true)).count();
        let mut issues: Vec<String> = v["issues"].as_array().map(|a| a.iter().filter_map(|i| i.as_str().map(String::from)).collect()).unwrap_or_default();
        for c in checks.iter().filter(|c| c["pass"].as_bool() == Some(false)) {
            if issues.is_empty() { issues.push(format!("{}: {}", c["id"].as_str().unwrap_or("?"), c["note"].as_str().unwrap_or(""))); }
        }
        // score: share of checks passed (unanswered checks count as failed), minus a little per checker warning
        let score = 100.0 * passed as f64 / checks_list.len() as f64 - 2.0 * rep.warnings.len() as f64;
        self.db.set_request(req.id, "score", &score)?;
        std::fs::write(self.out_dir(req)?.join("review.json"), serde_json::to_string_pretty(&v)?)?;
        crate::say!("    review: {passed}/{} checks passed (score {score:.0}){}", checks_list.len(),
            if issues.is_empty() { String::new() } else { format!(", {} issue(s)", issues.len()) });

        if issues.is_empty() || req.review_round >= self.cfg.checker.review_rounds as i64 {
            if !issues.is_empty() {
                self.db.log(req.id, "review", job.attempts + 1, &self.llm.model, 0.0, 0, false, &format!("review rounds used up; unresolved: {}", issues.join("; ")))?;
            }
            self.after_review(req)?;
            return Ok(Outcome::Done(reply));
        }
        // apply the review; the current code already passed the checker, so a failed fix keeps it
        let mut msgs = vec![Msg::system(system), Msg::user(if design { prompts::apply_design_review(&issues, &code) } else if family { prompts::revise_kit(&format!("- {}", issues.join("\n- ")), &code) } else { prompts::apply_review(&issues, &code) })];
        for attempt in 0..self.cfg.checker.max_retries {
            let r = self.ask(req, job, &msgs, None)?;
            let Some(new_code) = prompts::extract_code(&r) else {
                msgs.push(Msg::assistant(r)); msgs.push(Msg::user("No ```js code block in the reply. Send the complete file.")); continue;
            };
            let new_code = match if design { kit::clean(&new_code) } else if family { kit::replace_designs(&code, &new_code) } else { Ok(new_code.clone()) } {
                Ok(c) => c,
                Err(e) => { msgs.push(Msg::assistant(new_code)); msgs.push(Msg::user(e)); continue; }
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
            msgs.push(Msg::user(if design { prompts::fix_design(&rep2.text()) } else { prompts::fix(&rep2.text()) }));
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
        let family = kit::is_family(&base);
        let (system, prompt) = if family { (self.kit_system(req)?, prompts::revise_kit(&notes, &base)) } else { (self.system(req, false)?, prompts::revise(&notes, &base)) };
        let reply = self.ask(req, job, &self.convo(system, prompt, job), None)?;
        let Some(code) = prompts::extract_code(&reply) else { return Ok(Outcome::Retry("No ```js code block in the reply.".into(), reply)) };
        let code = match if family { kit::replace_designs(&base, &code) } else { Ok(code.clone()) } { Ok(c) => c, Err(e) => return Ok(Outcome::Retry(e, code)) };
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
        let system = if kit::is_family(&code) { prompts::KIT_NOTE_SYSTEM.to_string() } else { self.system(req, false)? };
        let reply = self.ask(req, job, &self.convo(system, prompts::note(&plan, &rep.text(), &code), job), None)?;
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
