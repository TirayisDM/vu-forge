//! Loads a model in headless Chrome with the kit's renderer, runs every pose and measures it.

use crate::config::{Budget, Config};
use anyhow::{anyhow, Context, Result};
use base64::Engine;
use regex::Regex;
use serde::{Deserialize, Serialize};
use serde_json::json;
use std::collections::BTreeMap;
use std::ffi::OsStr;
use std::path::{Path, PathBuf};
use std::time::{Duration, Instant};

const HARNESS: &str = include_str!("../assets/harness.html");
const CHECK_JS: &str = include_str!("../assets/check.js");
const THREE_JS: &str = include_str!("../assets/three.min.js");

#[derive(Debug, Clone, Copy, PartialEq)]
pub enum Mode { Geos, Full }

#[derive(Debug, Default, Deserialize)]
pub struct PoseStats {
    pub meshes: u32,
    pub triangles: u32,
    #[serde(rename = "lowestY")]
    pub lowest_y: f64,
    pub size: [f64; 3],
    #[serde(default)]
    pub moved: Vec<String>,
}

/// A piece of ground, in the model's own frame (metres; +z is its front).
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct Plot { pub x0: f64, pub x1: f64, pub z0: f64, pub z1: f64 }

impl Plot {
    pub fn centred(w: f64, d: f64) -> Self { Plot { x0: -w / 2.0, x1: w / 2.0, z0: -d / 2.0, z1: d / 2.0 } }
    pub fn width(&self) -> f64 { self.x1 - self.x0 }
    pub fn depth(&self) -> f64 { self.z1 - self.z0 }
    pub fn js(&self) -> String { format!("{{x0:{}, x1:{}, z0:{}, z1:{}}}", self.x0, self.x1, self.z0, self.z1) }
}

/// What to check besides the model's own code. The default checks a self-contained model as it is.
#[derive(Debug, Clone, Default)]
pub struct Opts {
    /// Files loaded before the model (see `Library::needs_code`)
    pub needs: String,
    /// Seeds to look at, each with a name for the report; empty = seed 1
    pub seeds: Vec<(u32, String)>,
    /// The ground the model must stay on
    pub plot: Option<Plot>,
    /// Fewer triangles than this gets a warning
    pub min_triangles: u32,
    /// Warn about pieces of the body that hang in the air
    pub loose: bool,
    /// How far under the ground the model may reach, instead of the usual setting
    pub lowest_y_tol: Option<f64>,
    /// The part of the code the model wrote with the building kit, searched for names the kit doesn't have
    pub kit_code: String,
}

#[derive(Debug, Default, Deserialize)]
pub struct Report {
    pub ok: bool,
    pub errors: Vec<String>,
    pub warnings: Vec<String>,
    #[serde(default)]
    pub poses: BTreeMap<String, PoseStats>,
    #[serde(default)]
    pub geos: BTreeMap<String, f64>,
    #[serde(default, rename = "geoTriangles")]
    pub geo_triangles: f64,
    /// data:image/png;base64,... contact sheet: one row per pose, four views (front, side, back, three-quarter above)
    #[serde(default)]
    pub image: Option<String>,
    /// data:image/jpeg;base64,... per pose: the four views as a 2x2 grid, for the reviewer
    #[serde(default)]
    pub images: BTreeMap<String, String>,
    /// The ground the bare model stands on: everything lower than 2 m
    #[serde(default)]
    pub plot: Option<Plot>,
    /// Where the moving groups sit, by name
    #[serde(default)]
    pub pivots: BTreeMap<String, [f64; 3]>,
    /// Names of the meshes, from the groups the build returned
    #[serde(default)]
    pub parts: Vec<String>,
}

impl Report {
    pub fn image_b64(&self) -> Option<String> {
        self.image.as_ref().and_then(|s| s.split_once(',').map(|(_, b)| b.to_string()))
    }
    /// (pose, base64 JPEG) for the reviewer, in the order given.
    pub fn pose_images(&self, order: &[String]) -> Vec<(String, String)> {
        order.iter().filter_map(|p| self.images.get(p).and_then(|s| s.split_once(',')).map(|(_, b)| (p.clone(), b.to_string()))).collect()
    }
    pub fn save_image(&self, path: &Path) -> Result<bool> {
        let Some(b) = self.image_b64() else { return Ok(false) };
        std::fs::write(path, base64::engine::general_purpose::STANDARD.decode(b)?)?;
        Ok(true)
    }
    /// Plain-text summary to show the model or a person.
    pub fn text(&self) -> String {
        let mut s = String::new();
        s += if self.ok { "CHECK PASSED\n" } else { "CHECK FAILED\n" };
        for e in &self.errors { s += &format!("error: {e}\n"); }
        for w in &self.warnings { s += &format!("warning: {w}\n"); }
        if !self.parts.is_empty() { s += &format!("meshes (by the group they hang from): {}\n", self.parts.join(", ")); }
        for (p, r) in &self.poses {
            s += &format!("pose {p}: {} meshes, {} triangles, lowest y {:.3} m, size {:.2} x {:.2} x {:.2} m (x, y, z)",
                r.meshes, r.triangles, r.lowest_y, r.size[0], r.size[1], r.size[2]);
            if !r.moved.is_empty() { s += &format!("; moved vs the first pose: {}", r.moved.join(", ")); }
            s += "\n";
        }
        if self.poses.is_empty() && !self.geos.is_empty() {
            s += &format!("geometry: {} parts, {} triangles in total\n", self.geos.len(), self.geo_triangles);
        }
        s
    }
}

/// Rules from the brief that can be checked on the source text alone.
/// `names` are the model prefixes the file may declare (normally just one).
pub fn static_check(code: &str, names: &[String]) -> (Vec<String>, Vec<String>) {
    let (mut errors, mut warnings) = (vec![], vec![]);
    let allowed: Vec<String> = names.iter()
        .flat_map(|n| { let c = cap_first(n); [format!("{n}Geos"), format!("build{c}"), format!("pose{c}"), n.to_uppercase()] })
        .collect();
    let code = &strip_comments(code);
    let decl = Regex::new(r"(?m)^(?:async\s+)?(?:function\s*\*?\s*([A-Za-z_$][\w$]*)|(?:const|let|var|class)\s+([A-Za-z_$][\w$]*))").unwrap();
    for c in decl.captures_iter(code) {
        let n = c.get(1).or(c.get(2)).unwrap().as_str();
        if !allowed.iter().any(|a| a == n) {
            errors.push(format!("top-level name `{n}` is not allowed; only {} may be top-level", allowed.join(", ")));
        }
    }
    for (pat, why) in [
        (r"Math\.random", "uses Math.random (use mulberry(seed))"),
        (r"\bdocument\.|\bwindow\.|addEventListener|requestAnimationFrame|setTimeout|setInterval", "touches the DOM or timers (no behaviour or DOM in models)"),
        (r"\bimport\s|\brequire\(|\bfetch\(|Loader\(", "loads files or modules (everything must be built in code)"),
        (r"Texture\(", "uses a texture (colour must be per-vertex)"),
    ] {
        if Regex::new(pat).unwrap().is_match(code) { errors.push(why.to_string()); }
    }
    if Regex::new(r"new THREE\.Mesh[A-Za-z]*Material\(").unwrap().is_match(code) {
        warnings.push("creates its own material; every mesh must use chickMat".into());
    }
    (errors, warnings)
}

/// Adds the line of code an error points at (`model.js:12:34`, or `(line 12)` for a syntax error), so the LLM need not count lines.
fn quote_source(err: &str, code: &str) -> String {
    let at = Regex::new(r"model\.js:(\d+):(\d+)").unwrap().captures(err).map(|c| (c[1].parse().unwrap_or(0), c[2].parse().unwrap_or(1)))
        .or_else(|| Regex::new(r"\(line (\d+)\)").unwrap().captures(err).map(|c| (c[1].parse().unwrap_or(0), 1usize)));
    let Some((line, col)) = at else { return err.to_string() };
    let Some(text) = code.lines().nth(usize::saturating_sub(line, 1)) else { return err.to_string() };
    // long lines are cut to the part around the error
    let part: String = text.chars().skip(col.saturating_sub(70)).take(150).collect();
    format!("{err}; that is here: `{}`", part.trim())
}

/// Removes // and /* */ comments so words in comments don't trip the rules (strings are left alone).
fn strip_comments(code: &str) -> String {
    let re = Regex::new(r#"(?s)/\*.*?\*/|//[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`"#).unwrap();
    re.replace_all(code, |c: &regex::Captures| {
        let m = &c[0];
        if m.starts_with("//") || m.starts_with("/*") { String::new() } else { m.to_string() }
    }).into_owned()
}

/// Model prefixes named in `// ===== MODEL: name =====` headers.
pub fn header_names(code: &str) -> Vec<String> {
    Regex::new(r"(?m)^// ===== MODEL: *([A-Za-z0-9_]+)").unwrap().captures_iter(code).map(|c| c[1].to_string()).collect()
}

pub fn cap_first(s: &str) -> String {
    let mut c = s.chars();
    c.next().map(|f| f.to_uppercase().collect::<String>() + c.as_str()).unwrap_or_default()
}

/// Reads `// Poses: a, b, c.` from the model's header comment, also when it follows another sentence on the line.
/// Notes in brackets are left out, and so are the words around a list ("and the attacks, all two-handed: chop").
pub fn poses_from_header(code: &str) -> Vec<String> {
    let re = Regex::new(r"(?m)^//(?:[^\n]*\.)?\s*Poses:\s*([^\n]*)").unwrap();
    let Some(c) = re.captures(code) else { return vec![] };
    let mut depth = 0;
    let line: String = c[1].chars().filter(|ch| match ch {
        '(' => { depth += 1; false }
        ')' => { depth -= 1; false }
        _ => depth <= 0,
    }).collect();
    line.split('.').next().unwrap_or("").split([',', ';'])
        .map(|p| p.rsplit(':').next().unwrap_or("").split_whitespace().find(|w| *w != "and").unwrap_or("").to_string())
        .filter(|p| !p.is_empty() && !["the", "all", "any"].contains(&p.as_str()) && p.chars().all(|ch| ch.is_alphanumeric() || ch == '_' || ch == '-'))
        .collect()
}

/// Every model in a file with its own poses, in the order they stand there.
pub fn models_from_header(code: &str) -> Vec<(String, Vec<String>)> {
    code.split("// ===== MODEL:").skip(1)
        .filter_map(|part| Some((header_names(&format!("// ===== MODEL:{part}")).into_iter().next()?, poses_from_header(part)))).collect()
}

pub fn find_chrome(cfg: &Config) -> Result<PathBuf> {
    if !cfg.checker.chrome.is_empty() { return Ok(cfg.path(&cfg.checker.chrome)); }
    if let Ok(p) = headless_chrome::browser::default_executable() { return Ok(p); }
    for p in [
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
        "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/microsoft-edge",
    ] {
        if Path::new(p).exists() { return Ok(PathBuf::from(p)); }
    }
    Err(anyhow!("no Chrome or Edge found; set [checker] chrome in forge.toml"))
}

pub fn check(cfg: &Config, code: &str, name: &str, poses: &[String], budget: Budget, mode: Mode) -> Result<Report> {
    check_with(cfg, code, name, &[name.to_string()], poses, budget, mode, &Opts::default())
}

/// Like `check`, but the file may also declare the other model prefixes in `allowed` (files holding several models).
pub fn check_with(cfg: &Config, code: &str, name: &str, allowed: &[String], poses: &[String], budget: Budget, mode: Mode, opts: &Opts) -> Result<Report> {
    let (s_err, s_warn) = static_check(code, allowed);
    let dir = std::env::temp_dir().join(format!("vu-forge-check-{}", std::process::id()));
    std::fs::create_dir_all(&dir)?;
    std::fs::write(dir.join("harness.html"), HARNESS)?;
    std::fs::write(dir.join("check.js"), CHECK_JS)?;
    if !dir.join("three.min.js").exists() { std::fs::write(dir.join("three.min.js"), THREE_JS)?; }
    std::fs::write(dir.join("needs.js"), &opts.needs)?;
    std::fs::write(dir.join("model.js"), code)?;
    let cfg_js = json!({
        "name": name, "poses": poses, "mode": if mode == Mode::Geos { "geos" } else { "full" },
        "maxMeshes": budget.meshes, "renderPoses": cfg.generation.review_poses, "maxTriangles": budget.triangles, "lowestYTol": opts.lowest_y_tol.unwrap_or(cfg.checker.lowest_y_tol),
        "seeds": opts.seeds.iter().map(|s| s.0).collect::<Vec<_>>(), "seedNames": opts.seeds.iter().map(|s| s.1.clone()).collect::<Vec<_>>(),
        "plot": opts.plot, "minTriangles": opts.min_triangles, "loose": opts.loose, "kitCode": strip_comments(&opts.kit_code),
    });
    std::fs::write(dir.join("cfg.js"), format!("window.__CFG = {cfg_js};"))?;

    let chrome = find_chrome(cfg)?;
    let args: Vec<&OsStr> = cfg.checker.chrome_args.iter().map(OsStr::new).collect();
    let opts = headless_chrome::LaunchOptions::default_builder()
        .path(Some(chrome))
        .headless(true)
        .sandbox(cfg!(windows))
        .enable_gpu(true)
        .window_size(Some((1100, 1100)))
        .args(args)
        .idle_browser_timeout(Duration::from_secs(cfg.checker.timeout_secs + 30))
        .build()
        .map_err(|e| anyhow!("chrome options: {e}"))?;
    let browser = headless_chrome::Browser::new(opts).context("starting headless Chrome")?;
    let tab = browser.new_tab()?;
    let url = format!("file:///{}", dir.join("harness.html").to_string_lossy().replace('\\', "/").trim_start_matches('/'));
    tab.navigate_to(&url)?;
    tab.wait_until_navigated()?;

    let started = Instant::now();
    let raw = loop {
        let v = tab.evaluate("window.__result ? JSON.stringify(window.__result) : ''", false)?;
        let s = v.value.and_then(|v| v.as_str().map(String::from)).unwrap_or_default();
        if !s.is_empty() { break s; }
        if started.elapsed().as_secs() > cfg.checker.timeout_secs {
            let errs = tab.evaluate("JSON.stringify(window.__errors || [])", false)?.value;
            return Ok(Report { ok: false, errors: vec![format!("check timed out after {}s (infinite loop?); page errors: {:?}", cfg.checker.timeout_secs, errs)], ..Default::default() });
        }
        std::thread::sleep(Duration::from_millis(200));
    };
    let mut r: Report = serde_json::from_str(&raw).context("reading checker result")?;
    for e in r.errors.iter_mut() { *e = quote_source(e, code); }
    r.errors.splice(0..0, s_err);
    r.warnings.extend(s_warn);
    r.ok = r.errors.is_empty();
    Ok(r)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn errors_quote_the_line_they_point_at() {
        let code = "const a = 1;\nfunction wellGeos(){ return s.nope(1); }\n";
        assert!(quote_source("s.nope is not a function at wellGeos (model.js:2:29)", code).ends_with("`function wellGeos(){ return s.nope(1); }`"));
        assert!(quote_source("Uncaught SyntaxError: x (line 1)", code).ends_with("`const a = 1;`"));
        assert_eq!(quote_source("no place", code), "no place");
        assert_eq!(quote_source("late (line 99)", code), "late (line 99)");
    }
}

#[cfg(test)]
mod header_tests {
    use super::*;

    #[test]
    fn poses_leave_out_notes() {
        let of = |s: &str| poses_from_header(&format!("// Poses: {s}\n"));
        assert_eq!(of("rest, state (set m.load, 0 to 1), half (no ore yet, so no crates), and spring, winter (iron). Extra groups: none."), ["rest", "state", "half", "spring", "winter"]);
        assert_eq!(of("stand, dead for everyone; dig (digger); state (bursts from m.feed(), m.quench()), cold."), ["stand", "dead", "dig", "state", "cold"]);
        assert_eq!(of("walk, ready, and the attacks, all two-handed: chop (overhead), sweep, dead."), ["walk", "ready", "chop", "sweep", "dead"]);
        assert_eq!(poses_from_header("// Pivots: none (nothing moves). Poses: rest, build.\n"), ["rest", "build"]);
        assert!(of("").is_empty() && of("any pose of the home.").is_empty());
    }

    #[test]
    fn every_model_of_a_file_has_its_own_poses() {
        let code = "// ===== MODEL: smith =====\n// Poses: stand, walk.\nconst A = 1;\n// ===== MODEL: forge =====\n// Poses: burning, cold.\n";
        let m = models_from_header(code);
        assert_eq!(m, [("smith".to_string(), vec!["stand".to_string(), "walk".into()]), ("forge".to_string(), vec!["burning".to_string(), "cold".into()])]);
    }
}
