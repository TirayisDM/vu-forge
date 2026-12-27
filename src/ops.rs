//! Operations shared by the command line and the desktop app.

use crate::config::Config;
use crate::{checker, db, library, ollama, pipeline, say};
use anyhow::{bail, Context, Result};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};

const RED_PNG: &str = "iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAAAFklEQVR4nGO4oKBAEmIY1TCqYfhqAABLfxAQeNDhBQAAAABJRU5ErkJggg==";

/// The prefix the code actually uses: the given name, else the first header matched to its Geos function
/// ignoring case; plus every model prefix the file may declare.
pub fn detect_name(code: &str, name: Option<String>) -> Result<(String, Vec<String>)> {
    let mut allowed = checker::header_names(code);
    let name = match name {
        Some(n) => n,
        None => {
            let h = allowed.first().cloned().context("no `// ===== MODEL: name` header; pass --name")?;
            let geos: Vec<String> = regex::Regex::new(r"(?m)^function\s+([A-Za-z0-9_]+)Geos\b").unwrap()
                .captures_iter(code).map(|c| c[1].to_string()).collect();
            // a file with a single model may use another word in its header ("bushes" for buildBush)
            match geos.iter().find(|g| g.eq_ignore_ascii_case(&h)) {
                Some(g) => g.clone(),
                None if geos.len() == 1 => geos[0].clone(),
                None => h,
            }
        }
    };
    for a in allowed.iter_mut() {
        if a.eq_ignore_ascii_case(&name) { *a = name.clone(); }
    }
    if !allowed.contains(&name) { allowed.push(name.clone()); }
    Ok((name, allowed))
}

pub fn revise(cfg: &Config, name: &str, notes: &str, file: Option<PathBuf>, kind: Option<String>) -> Result<()> {
    let db = open_db(cfg)?;
    let last = db.latest_for_name(name)?.filter(|r| r.code.is_some());
    let out_file = cfg.path(&cfg.paths.output).join(name).join(format!("{name}.js"));
    let lib = library::Library::open(cfg).ok();
    let lib_model = lib.as_ref().and_then(|l| l.models().into_iter().find(|m| m.names.iter().any(|n| n.eq_ignore_ascii_case(name))));
    let (code, source) = if let Some(f) = &file {
        (std::fs::read_to_string(f).with_context(|| format!("reading {}", f.display()))?, f.display().to_string())
    } else if let Some(r) = &last {
        (r.code.clone().unwrap(), format!("request {}", r.id))
    } else if out_file.exists() {
        (std::fs::read_to_string(&out_file)?, out_file.display().to_string())
    } else if let Some(m) = &lib_model {
        (m.code.clone(), format!("library/{}", m.entry.file))
    } else {
        bail!("no model called {name} found (not in the queue, {}, or the library); pass --file", out_file.display());
    };
    let (real, _) = detect_name(&code, None).unwrap_or((name.to_string(), vec![]));
    let kind = kind.or(last.as_ref().and_then(|r| r.kind.clone())).or(lib_model.as_ref().map(|m| m.entry.kind.clone())).unwrap_or_else(|| "creature".into());
    let plan = match last.as_ref().and_then(|r| r.plan.clone()) {
        Some(p) => p,
        None => serde_json::to_string_pretty(&serde_json::json!({
            "name": real, "title": real, "kind": kind, "description": library::header_description(&code),
            "poses": checker::poses_from_header(&code), "parts": [], "notes": "revision of an existing model"
        }))?,
    };
    let id = db.add_revision(notes, &real, &kind, &plan, &code)?;
    say!("queued revision {id} of {real} (from {source}): {notes}");
    Ok(())
}

/// What a `vary` request knows about the model it makes new designs of.
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct Base {
    pub name: String,
    pub file: String,
    pub description: String,
    pub plot: checker::Plot,
    /// width, height, depth in metres
    pub size: [f64; 3],
    pub pivots: std::collections::BTreeMap<String, [f64; 3]>,
    /// The pose the original is shown in
    pub pose: String,
    /// False when its file isn't in the library, so it can't be loaded next to the new designs
    pub in_library: bool,
}

impl Base {
    pub fn original(&self) -> Option<crate::kit::Original> {
        self.in_library.then(|| crate::kit::Original { name: self.name.clone(), file: self.file.clone(), pose: self.pose.clone() })
    }
}

/// Queues new designs of a library model on the same ground, each with its seasons.
pub fn vary(cfg: &Config, name: &str, notes: &str) -> Result<i64> {
    if !cfg.generation.building_kit { bail!("new designs need the building kit; set building_kit = true in forge.toml"); }
    let lib = library::Library::open(cfg)?;
    let Some(m) = lib.models().into_iter().find(|m| m.entry.file == name || m.entry.file == format!("{name}.js") || m.names.iter().any(|n| n.eq_ignore_ascii_case(name))) else {
        bail!("no library model called {name}; see `vu-forge library list`");
    };
    if m.entry.kind.contains("creature") { bail!("{name} is a {}; new designs are for buildings and other structures", m.entry.kind); }
    if crate::kit::is_family(&m.code) { bail!("{name} already holds several designs; use revise to change them"); }
    let (real, allowed) = detect_name(&m.code, None)?;
    let poses: Vec<String> = checker::poses_from_header(&m.code).into_iter().take(1).collect();
    say!("measuring {real}...");
    // only its size matters here, not whether it meets today's rules
    let any = crate::config::Budget { meshes: 100_000, triangles: 100_000_000 };
    let rep = checker::check_with(cfg, &m.code, &real, &allowed, &poses, any, checker::Mode::Full, &checker::Opts { needs: lib.needs_code(&m.entry.needs)?, ..Default::default() })?;
    let (Some(plot), Some(first)) = (rep.plot, rep.poses.values().next()) else { bail!("{real} could not be measured: {}", rep.errors.join("; ")) };
    let r = |v: f64| (v * 20.0).round() / 20.0;           // to 5 cm
    let plot = checker::Plot { x0: r(plot.x0), x1: r(plot.x1), z0: r(plot.z0), z1: r(plot.z1) };
    let base = Base { name: real.clone(), file: m.entry.file.clone(), description: m.description.clone(), plot, size: first.size, pivots: rep.pivots.clone(),
        pose: poses.first().cloned().unwrap_or_else(|| "rest".into()), in_library: true };
    let notes = notes.trim();
    let prompt = format!("new designs of the {real}{}", if notes.is_empty() { String::new() } else { format!(": {notes}") });
    let id = open_db(cfg)?.add_vary(&prompt, &format!("{real}Designs"), &serde_json::to_string(&base)?)?;
    say!("queued request {id}: {} new design(s) of {real} on its {:.1} x {:.1} m plot", cfg.generation.designs.clamp(1, 8), plot.width(), plot.depth());
    Ok(id)
}

pub fn open_db(cfg: &Config) -> Result<db::Db> { db::Db::open(&cfg.path(&cfg.paths.database)) }

pub fn init(dir: &Path) -> Result<()> {
    std::fs::create_dir_all(dir.join("context"))?;
    let files: [(&str, &str); 2] = [
        ("forge.toml", crate::config::DEFAULT_CONFIG),
        ("context/brief.md", include_str!("../context/brief.md")),
    ];
    for (rel, body) in files {
        let p = dir.join(rel);
        if p.exists() { say!("kept existing {}", p.display()); continue; }
        std::fs::write(&p, body)?;
        say!("wrote {}", p.display());
    }
    library::install(&dir.join("library"))?;
    say!("model library is in {} (existing files kept)", dir.join("library").display());
    say!("next: edit forge.toml if needed, then run `vu-forge doctor`");
    Ok(())
}

pub fn doctor(cfg: &Config) -> Result<()> {
    say!("config: {}", cfg.root.display());
    // every part is checked even if an earlier one fails
    match ollama::Ollama::connect(cfg) {
        Ok(llm) => {
            say!("ollama: ok, using {} (image input: {}, thinking: {})", llm.model, yes(llm.vision), yes(llm.thinking));
            if llm.vision {
                match llm.probe_vision(RED_PNG.to_string()) {
                    Ok(a) => say!("image test: the model says the red square is {:?}{}", a.trim(),
                        if a.to_lowercase().contains("red") { " (works)" } else { " (it did not see red; screenshot reviews may be unreliable)" }),
                    Err(e) => say!("image test failed: {e:#}\n  screenshot reviews will fall back to numbers only"),
                }
            }
        }
        Err(e) => say!("ollama: PROBLEM - {e:#}"),
    }
    for line in crate::gitops::doctor(cfg) { say!("{line}"); }
    let chrome = checker::find_chrome(cfg)?;
    say!("chrome: {}", chrome.display());
    let tent = library::BUNDLED.get_file("models/tent.js").and_then(|f| f.contents_utf8()).unwrap_or_default();
    let rep = checker::check(cfg, tent, "tent", &checker::poses_from_header(tent), cfg.budget("prop"), checker::Mode::Full)?;
    say!("checker on the tent example: {}", if rep.ok && rep.image.is_some() { "ok" } else { "FAILED" });
    if !rep.ok { say!("{}", rep.text().trim_end()); }
    for d in [&cfg.paths.brief].into_iter().chain(cfg.paths.examples.iter()) {
        if !cfg.path(d).exists() { say!("missing context file: {d}"); }
    }
    match library::Library::open(cfg) {
        Ok(l) => say!("library: {} models in {}{}", l.manifest.model.len(), l.dir.display(),
            if l.helpers().is_some() { ", helpers.js found" } else { ", no helpers.js" }),
        Err(e) => say!("library: {e:#}"),
    }
    if !cfg.paths.examples.is_empty() {
        say!("note: [paths] examples is set, so the library is not used to pick examples; set `examples = []` to use it");
    }
    Ok(())
}

pub fn yes(b: bool) -> &'static str { if b { "yes" } else { "no" } }

pub fn deadline(until: &str) -> Result<chrono::DateTime<chrono::Local>> {
    let t = chrono::NaiveTime::parse_from_str(until, "%H:%M").context("--until must look like 07:00")?;
    let now = chrono::Local::now();
    let mut d = now.date_naive().and_time(t).and_local_timezone(chrono::Local).single().context("ambiguous local time")?;
    if d <= now { d += chrono::Duration::days(1); }
    Ok(d)
}

/// Works through the queue until it is empty, `until` passes, or `stop` is set (checked between steps).
pub fn run(cfg: &Config, until: Option<String>, once: bool, stop: &AtomicBool) -> Result<()> {
    let stop_at = until.as_deref().filter(|u| !u.trim().is_empty()).map(deadline).transpose()?;
    if let Some(d) = stop_at { say!("will not start new steps after {}", d.format("%a %H:%M")); }
    let db = open_db(cfg)?;
    let llm = ollama::Ollama::connect(cfg)?;
    say!("using {} (image input: {})", llm.model, yes(llm.vision));
    let runner = pipeline::Runner::new(cfg, &db, &llm)?;
    let mut infra_errors = 0;
    loop {
        if stop.load(Ordering::Relaxed) { say!("stopped"); break; }
        if stop_at.is_some_and(|d| chrono::Local::now() >= d) { say!("reached the stop time, stopping"); break; }
        let Some(job) = db.next_job()? else { say!("queue is empty"); break; };
        let req = db.request(job.request_id)?;
        crate::log::changed();
        say!("[{}] request {} {}: {} (try {})", chrono::Local::now().format("%H:%M"), req.id,
            req.name.as_deref().unwrap_or("(unnamed)"), job.stage, job.attempts + 1);
        match runner.run_job(&job) {
            Ok(pipeline::Outcome::Done(out)) => { db.job_done(job.id, &out)?; infra_errors = 0; }
            Ok(pipeline::Outcome::Retry(err, out)) => {
                infra_errors = 0;
                db.log(req.id, &job.stage, job.attempts + 1, &llm.model, 0.0, 0, false, &err)?;
                let first = err.lines().find(|l| l.starts_with("error")).unwrap_or(err.lines().next().unwrap_or(""));
                if db.job_failed(&job, &err, &out, cfg.checker.max_retries)? {
                    say!("    FLAGGED after {} tries: {first}", cfg.checker.max_retries);
                } else {
                    say!("    failed, will retry: {first}");
                }
            }
            Err(e) => {
                // Ollama or Chrome trouble, not the model's fault: wait and try the same step again
                infra_errors += 1;
                say!("    problem running the step: {e:#}");
                if infra_errors >= 5 { bail!("5 problems in a row, stopping (see above)"); }
                for _ in 0..60 {
                    if stop.load(Ordering::Relaxed) { break; }
                    std::thread::sleep(std::time::Duration::from_secs(1));
                }
            }
        }
        crate::log::changed();
        if once { break; }
    }
    crate::log::changed();
    Ok(())
}

/// Checks a model file and adds it to the library. Returns the file name it was stored as.
pub fn library_add(cfg: &Config, file: &Path, kind: &str, tags: &str, example: bool, force: bool) -> Result<String> {
    let mut lib = library::Library::open(cfg)?;
    if !["creature", "large_creature", "prop", "building"].contains(&kind) {
        bail!("kind must be creature, large_creature, prop or building");
    }
    let mut code = std::fs::read_to_string(file).with_context(|| format!("reading {}", file.display()))?;
    if let Some(h) = lib.helpers() { code = library::expand_helpers(&code, &h); }
    let (name, allowed) = detect_name(&code, None)?;
    let needs = library::needs_from_header(&code);
    let rep = checker::check_with(cfg, &code, &name, &allowed, &checker::poses_from_header(&code), cfg.budget(kind), checker::Mode::Full,
        &checker::Opts { needs: lib.needs_code(&needs)?, ..Default::default() })?;
    // budget overruns are the model's own business; anything else means it doesn't work
    let broken: Vec<&String> = rep.errors.iter().filter(|e| !e.contains("budget is")).collect();
    if !broken.is_empty() && !force {
        say!("{}", rep.text().trim_end());
        bail!("{} failed the checker, so it would be a bad example; fix it or add it anyway with force", file.display());
    }
    let tags = tags.split(',').map(|t| t.trim().to_lowercase()).filter(|t| !t.is_empty()).collect();
    // store the expanded code, so library files never depend on helpers.js
    let tmp = std::env::temp_dir().join(format!("vu-forge-add-{}.js", std::process::id()));
    std::fs::write(&tmp, &code)?;
    let f = lib.add(&tmp, kind, tags, needs, example);
    let _ = std::fs::remove_file(&tmp);
    let f = f?;
    say!("added {name} to the library as models/{f}");
    Ok(f)
}

pub fn library_remove(cfg: &Config, name: &str) -> Result<bool> {
    let mut lib = library::Library::open(cfg)?;
    let file = lib.models().into_iter().find(|m| m.entry.file == name || m.entry.file == format!("{name}.js") || m.names.iter().any(|n| n == name)).map(|m| m.entry.file);
    match file { Some(f) => lib.remove(&f), None => Ok(false) }
}

#[cfg(test)]
mod tests {
    use super::detect_name;

    #[test]
    fn name_comes_from_the_functions() {
        let one = "// ===== MODEL: bushes =====\nfunction bushGeos(){}\n";
        assert_eq!(detect_name(one, None).unwrap().0, "bush");
        let cased = "// ===== MODEL: hidelodge =====\nfunction hideLodgeGeos(){}\nfunction flapGeos(){}\n";
        assert_eq!(detect_name(cased, None).unwrap().0, "hideLodge");
        let two = "// ===== MODEL: cart =====\nfunction aGeos(){}\nfunction bGeos(){}\n";
        assert_eq!(detect_name(two, None).unwrap().0, "cart");
    }
}
