//! Commits a finished model to its own branch, using a temporary git worktree so the
//! checkout you work in is never switched or touched.

use crate::config::Config;
use anyhow::{bail, Context, Result};
use std::path::Path;
use std::process::Command;

fn git(dir: &Path, args: &[&str]) -> Result<String> {
    let mut cmd = Command::new("git");
    cmd.arg("-C").arg(dir).args(args).env("GIT_TERMINAL_PROMPT", "0");   // never wait on a terminal prompt
    #[cfg(windows)]
    {
        // no console window flashing up when the desktop app runs git
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(0x0800_0000);
    }
    let out = cmd.output().context("running git (is it installed and on PATH?)")?;
    if !out.status.success() {
        bail!("git {} failed: {}", args.join(" "), String::from_utf8_lossy(&out.stderr).trim());
    }
    Ok(String::from_utf8_lossy(&out.stdout).trim().to_string())
}

pub fn commit_model(cfg: &Config, name: &str, files: &Path, prompt: &str, model: &str) -> Result<String> {
    let repo = cfg.path(&cfg.git.repo);
    if cfg.git.repo.is_empty() || !repo.join(".git").exists() {
        bail!("[git] repo in forge.toml must point at a clone of your GitHub repo (got {:?})", cfg.git.repo);
    }
    // first free branch name: model/well, model/well-2, ...
    let base = format!("{}{}", cfg.git.branch_prefix, name);
    let mut branch = base.clone();
    for n in 2.. {
        if git(&repo, &["rev-parse", "--verify", "--quiet", &format!("refs/heads/{branch}")]).is_err() { break; }
        branch = format!("{base}-{n}");
    }
    let wt = std::env::temp_dir().join(format!("vu-forge-wt-{}-{}", name, std::process::id()));
    let wt_s = wt.to_string_lossy().to_string();
    git(&repo, &["worktree", "add", "-b", &branch, &wt_s, "HEAD"])?;
    let result = (|| -> Result<()> {
        let dest = wt.join(&cfg.git.models_dir).join(name);
        std::fs::create_dir_all(&dest)?;
        for e in std::fs::read_dir(files)? {
            let e = e?;
            if e.file_type()?.is_file() { std::fs::copy(e.path(), dest.join(e.file_name()))?; }
        }
        let rel = format!("{}/{}", cfg.git.models_dir, name);
        git(&wt, &["add", &rel])?;
        let msg = format!("Add {name} model (vu-forge)\n\nRequest: {prompt}\nWritten by {model}; passed the automatic checks. Not reviewed by a person yet.");
        git(&wt, &["commit", "-m", &msg])?;
        if cfg.git.push { git(&wt, &["push", "-u", "origin", &branch])?; }
        Ok(())
    })();
    let _ = git(&repo, &["worktree", "remove", "--force", &wt_s]);
    result?;
    Ok(branch)
}

/// Setup check for the git step: lines describing what works and what doesn't.
pub fn doctor(cfg: &Config) -> Vec<String> {
    let mut out = vec![];
    if !cfg.git.enabled {
        out.push("git: off (finished models stay in the out folder)".into());
        return out;
    }
    let repo = cfg.path(&cfg.git.repo);
    if cfg.git.repo.trim().is_empty() { out.push("git: PROBLEM - commits are on but no repo folder is set".into()); return out; }
    if !repo.exists() { out.push(format!("git: PROBLEM - repo folder {} does not exist (clone your GitHub repo there)", repo.display())); return out; }
    match git(&repo, &["rev-parse", "--show-toplevel"]) {
        Ok(top) => out.push(format!("git: repo ok ({top})")),
        Err(_) => { out.push(format!("git: PROBLEM - {} is not a git repo (clone your GitHub repo there)", repo.display())); return out; }
    }
    match git(&repo, &["rev-parse", "--abbrev-ref", "HEAD"]) {
        Ok(b) => out.push(format!("git: new branches start from {b}")),
        Err(_) => out.push("git: PROBLEM - the repo has no commits yet; make a first commit".into()),
    }
    let name = git(&repo, &["config", "user.name"]).unwrap_or_default();
    let email = git(&repo, &["config", "user.email"]).unwrap_or_default();
    if name.is_empty() || email.is_empty() {
        out.push("git: PROBLEM - user.name / user.email not set; run: git config --global user.name \"Your Name\" and user.email".into());
    } else {
        out.push(format!("git: commits as {name} <{email}>"));
    }
    if !cfg.git.push { out.push("git: push is off (branches stay on this PC)".into()); return out; }
    match git(&repo, &["remote", "get-url", "origin"]) {
        Ok(u) => out.push(format!("git: remote origin is {u}")),
        Err(_) => { out.push("git: PROBLEM - push is on but the repo has no remote called origin".into()); return out; }
    }
    // a dry-run push of a throwaway branch name: contacts GitHub and checks the credentials, changes nothing
    match git(&repo, &["push", "--dry-run", "origin", "HEAD:refs/heads/vu-forge-push-check"]) {
        Ok(_) => out.push("git: push access ok".into()),
        Err(e) => out.push(format!("git: PROBLEM - can't push to origin: {e}")),
    }
    out
}
