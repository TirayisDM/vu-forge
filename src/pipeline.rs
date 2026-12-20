//! Runs queued steps: plan -> geos -> rig -> review -> note -> commit.

use crate::checker::{self, Mode, Report};
use crate::config::Config;
use crate::db::{Db, Job, Request};
use crate::ollama::{Msg, Ollama};
use crate::{gitops, prompts};
use anyhow::{anyhow, bail, Result};
use serde_json::Value;
use std::path::PathBuf;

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
    system: String,
}

impl<'a> Runner<'a> {
    pub fn new(cfg: &'a Config, db: &'a Db, llm: &'a Ollama) -> Result<Self> {
        Ok(Runner { cfg, db, llm, system: prompts::system(cfg)? })
    }

    fn out_dir(&self, name: &str) -> Result<PathBuf> {
        let d = self.cfg.path(&self.cfg.paths.output).join(name);
        std::fs::create_dir_all(&d)?;
        Ok(d)
    }

    /// The step prompt, plus the failed attempt and the checker's findings if this is a retry.
    fn convo(&self, prompt: String, job: &Job) -> Vec<Msg> {
        let mut m = vec![Msg::system(self.system.clone()), Msg::user(prompt)];
        if let (Some(err), Some(out)) = (&job.last_error, &job.last_output) {
            m.push(Msg::assistant(out.clone()));
            m.push(Msg::user(prompts::fix(err)));
        }
        m
    }

    fn ask(&self, req: &Request, job: &Job, msgs: &[Msg], format: Option<Value>) -> Result<String> {
        let r = self.llm.chat(msgs, format)?;
        println!("    {} replied in {:.0}s ({} tokens)", self.llm.model, r.seconds, r.eval_tokens);
        self.db.log(req.id, &job.stage, job.attempts + 1, &self.llm.model, r.seconds, r.eval_tokens, true, "reply")?;
        Ok(r.content)
    }

    pub fn run_job(&self, job: &Job) -> Result<Outcome> {
        let req = self.db.request(job.request_id)?;
        if req.status == "queued" { self.db.set_request(req.id, "status", &"working")?; }
        match job.stage.as_str() {
            "plan" => self.plan(&req, job),
            "geos" => self.geos(&req, job),
            "rig" => self.rig(&req, job),
            "review" => self.review(&req, job),
            "note" => self.note(&req, job),
            "commit" => self.commit(&req),
            s => bail!("unknown stage {s}"),
        }
    }

    fn plan(&self, req: &Request, job: &Job) -> Result<Outcome> {
        let reply = self.ask(req, job, &self.convo(prompts::plan(&req.prompt), job), Some(prompts::plan_schema()))?;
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
        std::fs::write(self.out_dir(&name)?.join("plan.json"), &text)?;
        self.db.add_job(req.id, "geos")?;
        Ok(Outcome::Done(text))
    }

    fn plan_of(req: &Request) -> Result<(String, String, Vec<String>)> {
        let plan = req.plan.clone().ok_or_else(|| anyhow!("request {} has no plan", req.id))?;
        let v: Value = serde_json::from_str(&plan)?;
        let poses = v["poses"].as_array().map(|a| a.iter().filter_map(|p| p.as_str().map(|s| s.trim().to_lowercase())).collect()).unwrap_or_default();
        Ok((plan, req.name.clone().unwrap_or_default(), poses))
    }

    fn geos(&self, req: &Request, job: &Job) -> Result<Outcome> {
        let (plan, name, _) = Self::plan_of(req)?;
        let reply = self.ask(req, job, &self.convo(prompts::geos(&plan, &name), job), None)?;
        let Some(code) = prompts::extract_code(&reply) else { return Ok(Outcome::Retry("No ```js code block in the reply.".into(), reply)) };
        let budget = self.cfg.budget(req.kind.as_deref().unwrap_or("creature"));
        let rep = checker::check(self.cfg, &code, &name, &[], budget, Mode::Geos)?;
        println!("    geometry check: {}", if rep.ok { "passed" } else { "failed" });
        if !rep.ok { return Ok(Outcome::Retry(rep.text(), code)); }
        self.db.set_request(req.id, "code", &code)?;
        self.db.add_job(req.id, "rig")?;
        Ok(Outcome::Done(code))
    }

    fn full_check(&self, req: &Request, code: &str) -> Result<Report> {
        let (_, name, mut poses) = Self::plan_of(req)?;
        if poses.is_empty() { poses = checker::poses_from_header(code); }
        let budget = self.cfg.budget(req.kind.as_deref().unwrap_or("creature"));
        let mut rep = checker::check(self.cfg, code, &name, &poses, budget, Mode::Full)?;
        let header = checker::poses_from_header(code);
        if !header.is_empty() && header != poses {
            rep.warnings.push(format!("header lists poses {header:?} but the plan has {poses:?}"));
        }
        Ok(rep)
    }

    fn save(&self, name: &str, code: &str, rep: &Report) -> Result<()> {
        let d = self.out_dir(name)?;
        std::fs::write(d.join(format!("{name}.js")), code)?;
        std::fs::write(d.join("check-report.txt"), rep.text())?;
        rep.save_image(&d.join(format!("{name}-views.png")))?;
        Ok(())
    }

    fn rig(&self, req: &Request, job: &Job) -> Result<Outcome> {
        let (plan, name, _) = Self::plan_of(req)?;
        let geos = req.code.clone().unwrap_or_default();
        let reply = self.ask(req, job, &self.convo(prompts::rig(&plan, &name, &geos), job), None)?;
        let Some(code) = prompts::extract_code(&reply) else { return Ok(Outcome::Retry("No ```js code block in the reply.".into(), reply)) };
        let rep = self.full_check(req, &code)?;
        println!("    full check: {}", if rep.ok { "passed" } else { "failed" });
        if !rep.ok { return Ok(Outcome::Retry(rep.text(), code)); }
        self.db.set_request(req.id, "code", &code)?;
        self.save(&name, &code, &rep)?;
        self.db.add_job(req.id, "review")?;
        Ok(Outcome::Done(code))
    }

    fn review(&self, req: &Request, job: &Job) -> Result<Outcome> {
        let (plan, name, _) = Self::plan_of(req)?;
        let code = req.code.clone().unwrap_or_default();
        if req.review_round >= self.cfg.checker.review_rounds as i64 {
            self.db.add_job(req.id, "note")?;
            return Ok(Outcome::Done("review rounds used up".into()));
        }
        let rep = self.full_check(req, &code)?;
        let image = if self.llm.vision { rep.image_b64() } else { None };
        let mut msg = Msg::user(prompts::review(&plan, &rep.text(), image.is_some()));
        if let Some(i) = image { msg = msg.with_image(i); }
        let reply = self.ask(req, job, &[Msg::system(self.system.clone()), msg], Some(prompts::review_schema()))?;
        let v = prompts::extract_json(&reply).unwrap_or_default();
        let issues: Vec<String> = v["issues"].as_array().map(|a| a.iter().filter_map(|i| i.as_str().map(String::from)).collect()).unwrap_or_default();
        if v["verdict"] != "fix" || issues.is_empty() {
            println!("    review: looks good");
            self.db.add_job(req.id, "note")?;
            return Ok(Outcome::Done(reply));
        }
        println!("    review asked for {} fix(es)", issues.len());
        // try to apply the review; the current code already passed, so a failed fix keeps it
        let mut msgs = vec![Msg::system(self.system.clone()), Msg::user(prompts::apply_review(&issues, &code))];
        for attempt in 0..self.cfg.checker.max_retries {
            let r = self.ask(req, job, &msgs, None)?;
            let Some(new_code) = prompts::extract_code(&r) else {
                msgs.push(Msg::assistant(r)); msgs.push(Msg::user("No ```js code block in the reply. Send the complete file.")); continue;
            };
            let rep2 = self.full_check(req, &new_code)?;
            if rep2.ok {
                self.db.set_request(req.id, "code", &new_code)?;
                self.db.set_request(req.id, "review_round", &(req.review_round + 1))?;
                self.save(&name, &new_code, &rep2)?;
                self.db.add_job(req.id, "review")?;
                return Ok(Outcome::Done(reply));
            }
            println!("    review fix {} failed the check", attempt + 1);
            msgs.push(Msg::assistant(new_code));
            msgs.push(Msg::user(prompts::fix(&rep2.text())));
        }
        println!("    keeping the last version that passed");
        self.db.log(req.id, "review", job.attempts + 1, &self.llm.model, 0.0, 0, false, &format!("review fixes failed; unresolved: {}", issues.join("; ")))?;
        self.db.add_job(req.id, "note")?;
        Ok(Outcome::Done(reply))
    }

    fn note(&self, req: &Request, job: &Job) -> Result<Outcome> {
        let (plan, name, _) = Self::plan_of(req)?;
        let code = req.code.clone().unwrap_or_default();
        let rep = self.full_check(req, &code)?;
        let reply = self.ask(req, job, &self.convo(prompts::note(&plan, &rep.text(), &code), job), None)?;
        let unresolved: Vec<String> = self.db.last_errors(req.id)?.into_iter().filter(|(s, _)| s == "review").map(|(_, m)| m).collect();
        let mut note = format!("# {name}: integration note\n\nRequest: \"{}\"\n\n", req.prompt);
        note += reply.trim();
        note += &format!(
            "\n\n## What was checked (automatically by vu-forge)\n\nWritten by `{}`. Checked in headless Chrome with the kit's renderer: \
             loads without errors, seeds 1, 2, 3 and 17 build, every pose runs, budgets for `{}`.\n\n```\n{}```\n\n{}\
             Nobody has looked at this model yet. Open it in the model kit before it goes into the game.\n",
            self.llm.model, req.kind.as_deref().unwrap_or("creature"), rep.text(),
            if unresolved.is_empty() { String::new() } else { format!("Review issues the model could not fix:\n- {}\n\n", unresolved.join("\n- ")) }
        );
        std::fs::write(self.out_dir(&name)?.join(format!("{name}-integration-note.md")), &note)?;
        self.save(&name, &code, &rep)?;
        self.db.add_job(req.id, "commit")?;
        Ok(Outcome::Done(note))
    }

    fn commit(&self, req: &Request) -> Result<Outcome> {
        let name = req.name.clone().unwrap_or_default();
        let msg = if self.cfg.git.enabled {
            let branch = gitops::commit_model(self.cfg, &name, &self.out_dir(&name)?, &req.prompt, &self.llm.model)?;
            format!("committed to {branch}")
        } else {
            "git disabled; files are in the output folder".to_string()
        };
        self.db.set_request(req.id, "status", &"done")?;
        println!("    {msg}");
        Ok(Outcome::Done(msg))
    }
}
