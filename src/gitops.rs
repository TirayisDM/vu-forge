//! Commits a finished model to its own branch, using a temporary git worktree so the
//! checkout you work in is never switched or touched.

use crate::config::Config;
use anyhow::{bail, Context, Result};
use std::path::Path;
use std::process::Command;

fn git(dir: &Path, args: &[&str]) -> Result<String> {
    let mut cmd = Command::new("git");
    cmd.arg("-C").arg(dir).args(args);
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
