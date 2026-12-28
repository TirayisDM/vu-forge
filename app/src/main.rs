//! VU Forge desktop app: a window over the vu-forge library. The queue, library and settings
//! live in a "forge folder" (forge.toml, forge.db, library/, out/), the same folder the
//! command line uses, so both can be used side by side.

#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use anyhow::Context;
use base64::Engine;
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex};
use tauri::{AppHandle, Emitter, Manager, State};
use vu_forge::config::Config;
use vu_forge::db::Request;
use vu_forge::{checker, kit, library, log, ops};

type Res<T> = Result<T, String>;
fn err(e: impl std::fmt::Display) -> String { e.to_string() }
fn errx(e: anyhow::Error) -> String { format!("{e:#}") }

#[derive(Default, Serialize, Deserialize)]
struct Settings { forge_dir: Option<String> }

struct AppState {
    settings_path: PathBuf,
    settings: Mutex<Settings>,
    running: Arc<AtomicBool>,
    stop: Arc<AtomicBool>,
}

impl AppState {
    fn dir(&self) -> Res<PathBuf> {
        self.settings.lock().unwrap().forge_dir.clone().map(PathBuf::from).ok_or_else(|| "Choose a forge folder first.".to_string())
    }
    fn cfg(&self) -> Res<Config> { Config::load(&self.dir()?.join("forge.toml")).map_err(errx) }
}

// ---------- setup ----------

#[tauri::command]
fn get_setup(state: State<AppState>) -> Value {
    let dir = state.settings.lock().unwrap().forge_dir.clone();
    let ready = dir.as_ref().is_some_and(|d| Path::new(d).join("forge.toml").exists());
    let default = if cfg!(windows) { r"C:\VillagersUnited\Forge".to_string() } else {
        std::env::var("HOME").map(|h| format!("{h}/vu-forge")).unwrap_or_else(|_| "vu-forge".into())
    };
    json!({ "forge_dir": dir, "ready": ready, "default_dir": default })
}

/// Uses `dir` as the forge folder, creating forge.toml, the brief and the library there if missing.
#[tauri::command]
fn set_forge_dir(dir: String, state: State<AppState>) -> Res<Value> {
    let p = PathBuf::from(dir.trim());
    std::fs::create_dir_all(&p).map_err(err)?;
    ops::init(&p).map_err(errx)?;
    let mut s = state.settings.lock().unwrap();
    s.forge_dir = Some(p.to_string_lossy().to_string());
    std::fs::create_dir_all(state.settings_path.parent().unwrap()).map_err(err)?;
    std::fs::write(&state.settings_path, serde_json::to_string_pretty(&*s).map_err(err)?).map_err(err)?;
    Ok(json!({ "forge_dir": s.forge_dir }))
}

// ---------- queue ----------

/// What a design of a kit building is called; empty for a version of an ordinary model.
fn design_label(r: &Request) -> Option<String> {
    let v: Value = serde_json::from_str(r.plan.as_deref()?).ok()?;
    v.get("kit_design")?;
    v["design"]["label"].as_str().map(String::from)
}

fn row(r: &Request, step: &Option<(String, String, i64)>) -> Value {
    json!({
        "id": r.id, "parent_id": r.parent_id, "candidate": r.candidate, "name": r.name, "kind": r.kind,
        "status": r.status, "prompt": r.prompt, "score": r.score, "label": design_label(r),
        "step": step.as_ref().map(|s| s.0.clone()), "step_status": step.as_ref().map(|s| s.1.clone()), "attempts": step.as_ref().map(|s| s.2),
    })
}

#[tauri::command]
fn list_requests(state: State<AppState>) -> Res<Vec<Value>> {
    let db = ops::open_db(&state.cfg()?).map_err(errx)?;
    Ok(db.overview().map_err(errx)?.iter().map(|(r, s)| row(r, s)).collect())
}

#[tauri::command]
fn queue_request(prompt: String, name: Option<String>, state: State<AppState>) -> Res<i64> {
    let p = prompt.trim();
    if p.is_empty() { return Err("Describe the model first.".into()); }
    let name = name.map(|n| n.trim().to_string()).filter(|n| !n.is_empty());
    let id = ops::open_db(&state.cfg()?).map_err(errx)?.add_request(p, name.as_deref()).map_err(errx)?;
    log::say(&format!("queued request {id}: {p}"));
    Ok(id)
}

#[tauri::command]
fn revise_model(name: String, notes: String, state: State<AppState>) -> Res<()> {
    if notes.trim().is_empty() { return Err("Write what should change first.".into()); }
    ops::revise(&state.cfg()?, name.trim(), notes.trim(), None, None).map_err(errx)
}

#[tauri::command]
fn retry_request(id: i64, state: State<AppState>) -> Res<bool> {
    ops::open_db(&state.cfg()?).map_err(errx)?.retry(id).map_err(errx)
}

#[tauri::command]
fn cancel_request(id: i64, state: State<AppState>) -> Res<()> {
    ops::open_db(&state.cfg()?).map_err(errx)?.cancel(id).map_err(errx)
}

/// Marks a finished model approved and adds it to the library, or rejected.
#[tauri::command]
fn judge_request(id: i64, approve: bool, tags: String, state: State<AppState>) -> Res<String> {
    let cfg = state.cfg()?;
    let db = ops::open_db(&cfg).map_err(errx)?;
    let r = db.request(id).map_err(errx)?;
    if !approve {
        db.set_request(id, "status", &"rejected").map_err(errx)?;
        return Ok("Rejected. It stays in the out folder but won't be used.".into());
    }
    let file = out_dir(&cfg, &r).join(format!("{}.js", r.name.clone().unwrap_or_default()));
    let f = ops::library_add(&cfg, &file, r.kind.as_deref().unwrap_or("creature"), &tags, true, false).map_err(errx)?;
    db.set_request(id, "status", &"approved").map_err(errx)?;
    Ok(format!("Approved and added to the library as {f}."))
}

fn out_dir(cfg: &Config, r: &Request) -> PathBuf {
    let mut d = cfg.path(&cfg.paths.output).join(r.name.clone().unwrap_or_default());
    if r.parent_id.is_some() { d = d.join("candidates").join(r.candidate.to_string()); }
    d
}

fn read(p: &Path) -> Option<String> { std::fs::read_to_string(p).ok() }
fn png_url(p: &Path) -> Option<String> {
    std::fs::read(p).ok().map(|b| format!("data:image/png;base64,{}", base64::engine::general_purpose::STANDARD.encode(b)))
}

/// Code ready to run: helpers expanded, the files it needs (`first`), plus the models in it and their poses for the preview.
fn runnable(cfg: &Config, code: &str, needs: &[String]) -> Value {
    let lib = library::Library::open(cfg).ok();
    let code = match lib.as_ref().and_then(|l| l.helpers()) {
        Some(h) => library::expand_helpers(code, &h),
        None => code.to_string(),
    };
    let prefix = ops::detect_name(&code, None).map(|(n, _)| n).unwrap_or_default();
    let poses = checker::poses_from_header(&code);
    let first = if needs.is_empty() { String::new() } else { lib.and_then(|l| l.needs_code(needs).ok()).unwrap_or_default() };
    let models: Vec<Value> = checker::models_from_header(&code).into_iter().map(|(name, poses)| json!({ "name": name, "poses": poses })).collect();
    json!({ "code": code, "first": first, "prefix": prefix, "poses": poses, "models": models })
}

#[tauri::command]
fn request_detail(id: i64, state: State<AppState>) -> Res<Value> {
    let cfg = state.cfg()?;
    let db = ops::open_db(&cfg).map_err(errx)?;
    let r = db.request(id).map_err(errx)?;
    let d = out_dir(&cfg, &r);
    let name = r.name.clone().unwrap_or_default();
    let code = read(&d.join(format!("{name}.js"))).or(r.code.clone());
    let cands: Vec<Value> = db.candidates(id).map_err(errx)?.iter()
        .map(|c| json!({ "id": c.id, "candidate": c.candidate, "status": c.status, "score": c.score, "label": design_label(c) })).collect();
    Ok(json!({
        "request": row(&r, &None),
        "folder": d.to_string_lossy(),
        "run": code.as_deref().map(|c| runnable(&cfg, c, &library::needs_from_header(c))),
        "sheet": png_url(&d.join(format!("{name}-views.png"))),
        "note": read(&d.join(format!("{name}-integration-note.md"))),
        "review": read(&d.join("review.json")).and_then(|s| serde_json::from_str::<Value>(&s).ok()),
        "report": read(&d.join("check-report.txt")),
        "plan": r.plan.as_deref().and_then(|s| serde_json::from_str::<Value>(s).ok()),
        "versions": read(&d.join("versions.txt")),
        "candidates": cands,
        "errors": db.last_errors(id).map_err(errx)?.into_iter().map(|(s, m)| json!({"stage": s, "message": m})).collect::<Vec<_>>(),
    }))
}

// ---------- running ----------

#[tauri::command]
fn run_state(state: State<AppState>) -> bool { state.running.load(Ordering::SeqCst) }

#[tauri::command]
fn start_run(until: Option<String>, app: AppHandle, state: State<AppState>) -> Res<()> {
    if state.running.swap(true, Ordering::SeqCst) { return Err("Already running.".into()); }
    let cfg = match state.cfg() { Ok(c) => c, Err(e) => { state.running.store(false, Ordering::SeqCst); return Err(e); } };
    state.stop.store(false, Ordering::SeqCst);
    let (running, stop) = (state.running.clone(), state.stop.clone());
    let _ = app.emit("run-state", true);
    std::thread::spawn(move || {
        if let Err(e) = ops::run(&cfg, until, false, &stop) { log::say(&format!("run stopped: {e:#}")); }
        running.store(false, Ordering::SeqCst);
        let _ = app.emit("run-state", false);
        log::changed();
    });
    Ok(())
}

/// Stops after the step that is running now (a step can take several minutes).
#[tauri::command]
fn stop_run(state: State<AppState>) {
    state.stop.store(true, Ordering::SeqCst);
    log::say("stopping after the current step...");
}

#[tauri::command]
async fn doctor(state: State<'_, AppState>) -> Res<()> {
    let cfg = state.cfg()?;
    tauri::async_runtime::spawn_blocking(move || {
        if let Err(e) = ops::doctor(&cfg) { log::say(&format!("problem: {e:#}")); }
        log::say("setup check finished");
    }).await.map_err(err)
}

// ---------- library ----------

#[tauri::command]
fn library_list(state: State<AppState>) -> Res<Vec<Value>> {
    let mut lib = library::Library::open(&state.cfg()?).map_err(errx)?;
    // pick up models that came with a newer VU Forge (never ones you removed)
    match lib.update_from_bundled() {
        Ok(added) if !added.is_empty() => vu_forge::say!("library: added {} new model(s) that came with this version: {}", added.len(), added.join(", ")),
        Err(e) => vu_forge::say!("library: could not add the new bundled models: {e:#}"),
        _ => {}
    }
    Ok(lib.models().iter().map(|m| json!({
        "file": m.entry.file, "kind": m.entry.kind, "tags": m.entry.tags, "example": m.entry.example, "source": m.entry.source,
        "names": m.names, "description": m.description, "chars": m.code.len(),
    })).collect())
}

#[tauri::command]
fn library_model(file: String, state: State<AppState>) -> Res<Value> {
    let cfg = state.cfg()?;
    let lib = library::Library::open(&cfg).map_err(errx)?;
    let e = lib.manifest.model.iter().find(|e| e.file == file).ok_or("not in the library")?;
    let m = lib.load(e).map_err(errx)?;
    // a model that needs other files first (crossbow guard needs guard.js) gets them prepended
    let run = runnable(&cfg, &m.code, &m.entry.needs);
    let vary = cfg.generation.building_kit && !m.entry.kind.contains("creature") && !kit::is_family(&m.code);
    Ok(json!({ "file": m.entry.file, "kind": m.entry.kind, "description": m.description, "run": run, "vary": vary, "designs": cfg.generation.designs }))
}

/// Queues new designs of a library model on the same ground.
#[tauri::command]
async fn vary_model(file: String, notes: String, state: State<'_, AppState>) -> Res<i64> {
    let cfg = state.cfg()?;
    tauri::async_runtime::spawn_blocking(move || ops::vary(&cfg, &file, &notes).map_err(errx)).await.map_err(err)?
}

#[tauri::command]
async fn library_add(path: String, kind: String, tags: String, force: bool, state: State<'_, AppState>) -> Res<String> {
    let cfg = state.cfg()?;
    tauri::async_runtime::spawn_blocking(move || ops::library_add(&cfg, Path::new(&path), &kind, &tags, true, force).map_err(errx))
        .await.map_err(err)?
}

#[tauri::command]
fn library_remove(file: String, state: State<AppState>) -> Res<bool> {
    ops::library_remove(&state.cfg()?, &file).map_err(errx)
}

// ---------- settings ----------

const FORM: &[(&str, &str)] = &[
    ("ollama.url", "str"), ("ollama.model", "str"), ("ollama.fallback_model", "str"), ("ollama.num_ctx", "int"),
    ("ollama.think", "str"), ("generation.variants", "int"), ("generation.examples_per_request", "int"),
    ("generation.building_kit", "bool"), ("generation.designs", "int"),
    ("checker.review_rounds", "int"), ("checker.max_retries", "int"), ("checker.chrome", "str"),
    ("git.enabled", "bool"), ("git.repo", "str"), ("git.push", "bool"),
];

#[tauri::command]
fn get_settings(state: State<AppState>) -> Res<Value> {
    let path = state.dir()?.join("forge.toml");
    let text = std::fs::read_to_string(&path).map_err(err)?;
    let v: toml::Value = toml::from_str(&text).map_err(err)?;
    // keys missing from an older forge.toml show the value in effect (the default)
    let cfg = Config::load(&path).ok();
    let mut form = serde_json::Map::new();
    for (key, _) in FORM {
        let (a, b) = key.split_once('.').unwrap();
        let val = v.get(a).and_then(|t| t.get(b)).map(|x| serde_json::to_value(x).unwrap_or(Value::Null))
            .or_else(|| cfg.as_ref().and_then(|c| effective(c, key)))
            .unwrap_or(Value::Null);
        form.insert(key.to_string(), val);
    }
    Ok(json!({ "path": path.to_string_lossy(), "text": text, "form": form }))
}

fn effective(c: &Config, key: &str) -> Option<Value> {
    Some(match key {
        "ollama.url" => json!(c.ollama.url), "ollama.model" => json!(c.ollama.model), "ollama.fallback_model" => json!(c.ollama.fallback_model),
        "ollama.num_ctx" => json!(c.ollama.num_ctx), "ollama.think" => serde_json::to_value(&c.ollama.think).ok()?,
        "generation.variants" => json!(c.generation.variants), "generation.examples_per_request" => json!(c.generation.examples_per_request),
        "generation.building_kit" => json!(c.generation.building_kit), "generation.designs" => json!(c.generation.designs),
        "checker.review_rounds" => json!(c.checker.review_rounds), "checker.max_retries" => json!(c.checker.max_retries),
        "checker.chrome" => json!(c.checker.chrome), "git.enabled" => json!(c.git.enabled), "git.repo" => json!(c.git.repo), "git.push" => json!(c.git.push),
        _ => return None,
    })
}

/// Saves the form fields into forge.toml, keeping its comments and layout.
#[tauri::command]
fn save_settings_form(form: serde_json::Map<String, Value>, state: State<AppState>) -> Res<()> {
    let path = state.dir()?.join("forge.toml");
    let mut doc: toml_edit::DocumentMut = std::fs::read_to_string(&path).map_err(err)?.parse().map_err(err)?;
    for (key, kind) in FORM {
        let Some(v) = form.get(*key) else { continue };
        let (a, b) = key.split_once('.').unwrap();
        let item = match (*kind, v) {
            ("int", Value::Number(n)) => toml_edit::value(n.as_i64().unwrap_or(0)),
            // an empty number box means "use the default": leave the key out
            ("int", Value::String(s)) if s.trim().is_empty() => {
                if let Some(t) = doc.get_mut(a).and_then(|t| t.as_table_like_mut()) { t.remove(b); }
                continue;
            }
            ("int", Value::String(s)) => toml_edit::value(s.trim().parse::<i64>().map_err(|_| format!("{} must be a whole number", label_of(key)))?),
            ("bool", Value::Bool(x)) => toml_edit::value(*x),
            // think may be false/true or a level
            ("str", Value::String(s)) if *key == "ollama.think" && (s == "false" || s == "true") => toml_edit::value(s == "true"),
            ("str", Value::Bool(x)) => toml_edit::value(*x),
            ("str", Value::String(s)) => toml_edit::value(s.clone()),
            _ => continue,
        };
        if doc.get(a).is_none() { doc[a] = toml_edit::table(); }
        // keep the comment after the value
        let old_suffix = doc[a].get(b).and_then(|i| i.as_value()).map(|v| v.decor().suffix().cloned());
        doc[a][b] = item;
        if let (Some(Some(sfx)), Some(val)) = (old_suffix, doc[a][b].as_value_mut()) { val.decor_mut().set_suffix(sfx); }
    }
    let text = doc.to_string();
    check_config(&path, &text)?;
    std::fs::write(&path, text).map_err(err)
}

fn label_of(key: &str) -> &str {
    match key {
        "ollama.num_ctx" => "Context size", "generation.variants" => "Versions per model",
        "generation.examples_per_request" => "Library examples per request", "checker.review_rounds" => "Review and fix rounds",
        "checker.max_retries" => "Tries per step", "generation.designs" => "Designs per building", _ => key,
    }
}

#[tauri::command]
fn save_settings_text(text: String, state: State<AppState>) -> Res<()> {
    let path = state.dir()?.join("forge.toml");
    check_config(&path, &text)?;
    std::fs::write(&path, text).map_err(err)
}

fn check_config(path: &Path, text: &str) -> Res<()> {
    let tmp = path.with_extension("toml.check");
    std::fs::write(&tmp, text).map_err(err)?;
    let r = Config::load(&tmp).context("these settings can't be read");
    let _ = std::fs::remove_file(&tmp);
    r.map(|_| ()).map_err(errx)
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .setup(|app| {
            let settings_path = app.path().app_config_dir()?.join("settings.json");
            let settings: Settings = std::fs::read_to_string(&settings_path).ok().and_then(|s| serde_json::from_str(&s).ok()).unwrap_or_default();
            app.manage(AppState { settings_path, settings: Mutex::new(settings), running: Arc::new(AtomicBool::new(false)), stop: Arc::new(AtomicBool::new(false)) });
            let h = app.handle().clone();
            log::set_sink(move |e| match e {
                log::Event::Line(l) => { let _ = h.emit("log", l.to_string()); }
                log::Event::Changed => { let _ = h.emit("changed", ()); }
            });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            get_setup, set_forge_dir, list_requests, queue_request, revise_model, retry_request, cancel_request,
            judge_request, request_detail, run_state, start_run, stop_run, doctor,
            library_list, library_model, vary_model, library_add, library_remove,
            get_settings, save_settings_form, save_settings_text
        ])
        .run(tauri::generate_context!())
        .expect("error while running VU Forge");
}
