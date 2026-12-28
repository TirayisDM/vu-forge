//! The model library: finished models shown to the LLM as examples, plus the shared helpers
//! snippet. Lives in a folder next to forge.toml (default `library/`), described by library.toml.

use crate::config::Config;
use anyhow::{bail, Context, Result};
use serde::{Deserialize, Serialize};
use std::collections::BTreeSet;
use std::path::{Path, PathBuf};

pub static BUNDLED: include_dir::Dir = include_dir::include_dir!("$CARGO_MANIFEST_DIR/library");
pub const HELPERS_MARKER: &str = "/* @helpers */";

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct Manifest {
    /// Bundled models you removed, so an update never brings them back.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub removed: Vec<String>,
    #[serde(default)]
    pub model: Vec<Entry>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Entry {
    pub file: String,
    pub kind: String,
    #[serde(default)]
    pub tags: Vec<String>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub needs: Vec<String>,
    #[serde(default = "yes", skip_serializing_if = "is_true")]
    pub example: bool,
    /// Where it comes from: "game", "project" or "both". Empty for models you added yourself.
    #[serde(default, skip_serializing_if = "String::is_empty")]
    pub source: String,
}
fn yes() -> bool { true }
fn is_true(b: &bool) -> bool { *b }

/// A library model with its code loaded and its header read.
#[derive(Debug, Clone)]
pub struct Model {
    pub entry: Entry,
    pub code: String,
    pub names: Vec<String>,
    pub description: String,
}

pub struct Library {
    pub dir: PathBuf,
    pub manifest: Manifest,
}

const HEADER_NOTE: &str = "# vu-forge model library. See the comments in the bundled copy, or run `vu-forge library list`.\n\n";

impl Library {
    pub fn open(cfg: &Config) -> Result<Self> {
        let dir = cfg.path(&cfg.paths.library);
        let mf = dir.join("library.toml");
        if !mf.exists() {
            bail!("no model library at {} (run `vu-forge init` in your forge folder to create it)", dir.display());
        }
        let manifest: Manifest = toml::from_str(&std::fs::read_to_string(&mf)?).with_context(|| format!("reading {}", mf.display()))?;
        Ok(Library { dir, manifest })
    }

    fn save(&self) -> Result<()> {
        let path = self.dir.join("library.toml");
        let old = std::fs::read_to_string(&path).unwrap_or_default();
        // keep the comment block at the top of the file
        let comments: String = old.lines().take_while(|l| l.starts_with('#') || l.trim().is_empty()).map(|l| format!("{l}\n")).collect();
        let body = toml::to_string(&self.manifest)?;
        std::fs::write(path, if comments.trim().is_empty() { HEADER_NOTE.to_string() } else { comments } + &body)?;
        Ok(())
    }

    pub fn load(&self, e: &Entry) -> Result<Model> {
        let code = std::fs::read_to_string(self.dir.join("models").join(&e.file))
            .with_context(|| format!("reading library model {}", e.file))?;
        Ok(Model { names: crate::checker::header_names(&code), description: header_description(&code), entry: e.clone(), code })
    }

    pub fn models(&self) -> Vec<Model> {
        self.manifest.model.iter().filter_map(|e| match self.load(e) {
            Ok(m) => Some(m),
            Err(err) => { eprintln!("warning: {err:#}"); None }
        }).collect()
    }

    /// One line per model, for the planner: what exists and how big it is. The lines get shorter as the
    /// library grows, so the whole list stays a small part of the LLM's context.
    pub fn catalogue(&self) -> String {
        let models = self.models();
        let room = (12000 / models.len().max(1)).clamp(80, 220);
        models.iter().map(|m| format!("- {} ({}): {}", m.names.join(" + "), m.entry.kind, brief(&m.description, room))).collect::<Vec<_>>().join("\n")
    }

    /// The best examples for a request: same kind first, then most shared words, within a size budget.
    pub fn pick_examples(&self, kind: &str, text: &str, count: usize, max_chars: usize) -> Vec<Model> {
        let want = words(text);
        let mut scored: Vec<(i64, Model)> = self.models().into_iter().filter(|m| m.entry.example && m.entry.needs.is_empty()).map(|m| {
            let mut have = words(&m.description);
            have.extend(m.entry.tags.iter().flat_map(|t| words(t)));
            have.extend(m.names.iter().flat_map(|n| words(&split_camel(n))));
            let overlap = want.intersection(&have).count() as i64;
            let kind_score = if m.entry.kind == kind { 100 } else if kind.contains("creature") && m.entry.kind.contains("creature") { 60 } else { 0 };
            (kind_score + overlap * 10 - (m.code.len() / 4000) as i64, m)
        }).collect();
        scored.sort_by(|a, b| b.0.cmp(&a.0));
        // only fall back to other kinds when the library has nothing of this kind (or a related one)
        if scored.iter().any(|(s, _)| *s >= 50) { scored.retain(|(s, _)| *s >= 50); }
        let (mut out, mut used) = (vec![], 0usize);
        // first pass keeps to the budget; a second pass may go 25% over rather than show too few examples
        for limit in [max_chars, max_chars + max_chars / 4] {
            for (_, m) in &scored {
                if out.len() >= count { break; }
                if out.iter().any(|o: &Model| o.entry.file == m.entry.file) { continue; }
                if used + m.code.len() > limit && !out.is_empty() { continue; }
                used += m.code.len();
                out.push(m.clone());
            }
        }
        out
    }

    pub fn add(&mut self, file: &Path, kind: &str, tags: Vec<String>, needs: Vec<String>, example: bool) -> Result<String> {
        let code = std::fs::read_to_string(file).with_context(|| format!("reading {}", file.display()))?;
        let names = crate::checker::header_names(&code);
        if names.is_empty() { bail!("{} has no `// ===== MODEL: name =====` header", file.display()); }
        let fname = format!("{}.js", kebab(&names[0]));
        std::fs::create_dir_all(self.dir.join("models"))?;
        std::fs::write(self.dir.join("models").join(&fname), &code)?;
        self.manifest.model.retain(|e| e.file != fname);
        self.manifest.removed.retain(|f| f != &fname);
        self.manifest.model.push(Entry { file: fname.clone(), kind: kind.to_string(), tags, needs, example, source: String::new() });
        self.save()?;
        Ok(fname)
    }

    pub fn remove(&mut self, name: &str) -> Result<bool> {
        let target = if name.ends_with(".js") { name.to_string() } else { format!("{}.js", kebab(name)) };
        let before = self.manifest.model.len();
        self.manifest.model.retain(|e| e.file != target);
        if self.manifest.model.len() == before { return Ok(false); }
        let _ = std::fs::remove_file(self.dir.join("models").join(&target));
        if !self.manifest.removed.contains(&target) { self.manifest.removed.push(target); }
        self.save()?;
        Ok(true)
    }

    /// Adds the models that came with this version of vu-forge and are not in this library yet
    /// (skipping any you removed). Your own models and edits are left alone. Returns the files added.
    pub fn update_from_bundled(&mut self) -> Result<Vec<String>> {
        let Some(mf) = BUNDLED.get_file("library.toml") else { return Ok(vec![]) };
        let bundled: Manifest = toml::from_str(mf.contents_utf8().unwrap_or_default())?;
        let mut added = vec![];
        let mut labelled = false;
        for e in bundled.model {
            // libraries from before 0.3.4 have no source on the models that came with vu-forge, and before 0.5.0 the shop designs didn't list the files they need
            if let Some(m) = self.manifest.model.iter_mut().find(|m| m.file == e.file && (m.source.is_empty() || (m.needs.is_empty() && !e.needs.is_empty()))) {
                let p = self.dir.join("models").join(&m.file);
                let ours = BUNDLED.get_file(format!("models/{}", e.file)).map(|f| f.contents());
                if ours.is_some() && std::fs::read(p).ok().as_deref() == ours {
                    m.source = e.source.clone(); labelled = true;
                    if m.needs.is_empty() { m.needs = e.needs.clone(); }
                }
            }
            if self.manifest.model.iter().any(|m| m.file == e.file) || self.manifest.removed.contains(&e.file) { continue; }
            let Some(code) = BUNDLED.get_file(format!("models/{}", e.file)) else { continue };
            let p = self.dir.join("models").join(&e.file);
            std::fs::create_dir_all(self.dir.join("models"))?;
            if !p.exists() { std::fs::write(&p, code.contents())?; }
            added.push(e.file.clone());
            self.manifest.model.push(e);
        }
        if labelled || !added.is_empty() { self.save()?; }
        Ok(added)
    }

    /// A library file's code: from this library, else the copy that came with vu-forge.
    fn file_code(&self, file: &str) -> Option<String> {
        std::fs::read_to_string(self.dir.join("models").join(file)).ok()
            .or_else(|| BUNDLED.get_file(format!("models/{file}")).and_then(|f| f.contents_utf8()).map(String::from))
    }

    /// Everything the files in `needs` need, then the files themselves, in loading order and each once.
    pub fn needs_order(&self, needs: &[String]) -> Vec<String> {
        fn walk(all: &[Entry], bundled: &[Entry], file: &str, out: &mut Vec<String>, open: &mut Vec<String>) {
            if out.iter().any(|f| f == file) || open.iter().any(|f| f == file) { return; }
            open.push(file.to_string());
            if let Some(e) = all.iter().chain(bundled).find(|e| e.file == file) { for n in &e.needs { walk(all, bundled, n, out, open); } }
            open.pop();
            out.push(file.to_string());
        }
        let bundled: Manifest = BUNDLED.get_file("library.toml").and_then(|f| f.contents_utf8()).and_then(|t| toml::from_str(t).ok()).unwrap_or_default();
        let (mut out, mut open) = (vec![], vec![]);
        for n in needs { walk(&self.manifest.model, &bundled.model, n, &mut out, &mut open); }
        out
    }

    /// The code of those files, joined, to be loaded before a model that needs them.
    pub fn needs_code(&self, needs: &[String]) -> Result<String> {
        let mut s = String::new();
        for f in self.needs_order(needs) {
            s += &self.file_code(&f).with_context(|| format!("this model needs {f}, which is not in the library"))?;
            s += "\n";
        }
        Ok(s)
    }

    pub fn helpers(&self) -> Option<String> {
        std::fs::read_to_string(self.dir.join("helpers.js")).ok()
    }
}

/// Writes the bundled library into `dir`, keeping any file that already exists there. An existing
/// library is brought up to date with `update_from_bundled` instead, so removed models stay removed.
pub fn install(dir: &Path) -> Result<()> {
    if dir.join("library.toml").exists() {
        if let Some(h) = BUNDLED.get_file("helpers.js") {
            if !dir.join("helpers.js").exists() { std::fs::write(dir.join("helpers.js"), h.contents())?; }
        }
        let manifest = toml::from_str(&std::fs::read_to_string(dir.join("library.toml"))?)?;
        let added = Library { dir: dir.to_path_buf(), manifest }.update_from_bundled()?;
        if !added.is_empty() { crate::say!("library: added {} new bundled model(s): {}", added.len(), added.join(", ")); }
        return Ok(());
    }
    fn walk(d: &include_dir::Dir, root: &Path) -> Result<()> {
        for f in d.files() {
            let p = root.join(f.path());
            if p.exists() { continue; }
            if let Some(parent) = p.parent() { std::fs::create_dir_all(parent)?; }
            std::fs::write(&p, f.contents())?;
        }
        // library/kit/ stays inside vu-forge, so its texts are always the ones this version was made with
        for sub in d.dirs().filter(|s| !s.path().ends_with("kit")) { walk(sub, root)?; }
        Ok(())
    }
    walk(&BUNDLED, dir)
}

/// Pastes the helpers snippet where the model wrote the marker, indented to match.
pub fn expand_helpers(code: &str, helpers: &str) -> String {
    if !code.contains(HELPERS_MARKER) { return code.to_string(); }
    let mut out = String::new();
    for line in code.split_inclusive('\n') {
        if let Some(pos) = line.find(HELPERS_MARKER) {
            let indent: String = line[..pos].chars().take_while(|c| c.is_whitespace()).collect();
            if !line[..pos].trim().is_empty() { out += &line[..pos]; out += "\n"; }
            for h in helpers.lines() { out += &format!("{indent}{h}\n"); }
            let rest = line[pos + HELPERS_MARKER.len()..].trim_end();
            if !rest.trim().is_empty() { out += &format!("{indent}{}\n", rest.trim()); }
        } else {
            out += line;
        }
    }
    out
}

/// The files a model says it needs loaded first: "Needs dressing.js, structure-kit.js and fence.js first" in its header.
pub fn needs_from_header(code: &str) -> Vec<String> {
    let head: String = code.lines().take_while(|l| l.starts_with("//") || l.trim().is_empty()).map(|l| format!("{l}\n")).collect();
    let re = regex::Regex::new(r"Needs ((?:[\w-]+\.js(?:, | and )?)+)").unwrap();
    re.captures(&head).map(|c| regex::Regex::new(r"[\w-]+\.js").unwrap().find_iter(&c[1]).map(|m| m.as_str().to_string()).collect()).unwrap_or_default()
}

/// The first sentence of the header's description line (line 2 of a delivered model).
pub fn header_description(code: &str) -> String {
    code.lines().skip_while(|l| !l.starts_with("// ===== MODEL")).nth(1)
        .map(|l| l.trim_start_matches('/').trim().to_string()).unwrap_or_default()
}

fn clip(s: &str, n: usize) -> String {
    if s.chars().count() <= n { s.to_string() } else { s.chars().take(n).collect::<String>() + "…" }
}

/// A description cut to about `n` characters that keeps its "Size: ..." sentence, which the planner needs.
fn brief(d: &str, n: usize) -> String {
    match d.find("Size: ") {
        Some(at) if d.chars().count() > n => {
            let size = d[at..].split(". ").next().unwrap_or_default();
            let size = clip(size, n / 2);
            format!("{} {}", clip(d[..at].trim_end(), n.saturating_sub(size.chars().count())), size)
        }
        _ => clip(d, n),
    }
}

const STOP: &[&str] = &["the", "and", "with", "for", "from", "that", "this", "into", "onto", "its", "his", "her", "their", "are", "was", "has", "have", "one", "two", "each", "size", "meshes", "triangles", "about", "like", "made"];

pub fn words(s: &str) -> BTreeSet<String> {
    s.split(|c: char| !c.is_alphanumeric()).map(|w| w.to_lowercase())
        .filter(|w| w.len() > 2 && !STOP.contains(&w.as_str()) && !w.chars().all(|c| c.is_ascii_digit()))
        .map(|w| w.trim_end_matches('s').to_string())
        .collect()
}

fn split_camel(s: &str) -> String {
    let mut o = String::new();
    for c in s.chars() { if c.is_uppercase() { o.push(' '); } o.push(c); }
    o
}

fn kebab(s: &str) -> String {
    let mut o = String::new();
    for (i, c) in s.chars().enumerate() {
        if c.is_uppercase() && i > 0 { o.push('-'); }
        o.extend(c.to_lowercase());
    }
    o
}

#[cfg(test)]
mod tests {
    use super::*;

    fn bundled() -> Manifest { toml::from_str(BUNDLED.get_file("library.toml").unwrap().contents_utf8().unwrap()).unwrap() }

    #[test]
    fn every_bundled_model_is_listed_once_and_its_needs_are_there() {
        let m = bundled();
        let files: BTreeSet<&str> = m.model.iter().map(|e| e.file.as_str()).collect();
        assert_eq!(files.len(), m.model.len(), "a file is listed twice");
        let on_disk = BUNDLED.get_dir("models").unwrap().files().count();
        assert_eq!(on_disk, files.len(), "models/ and library.toml disagree");
        for e in &m.model {
            let code = BUNDLED.get_file(format!("models/{}", e.file)).unwrap_or_else(|| panic!("{} is missing", e.file)).contents_utf8().unwrap();
            assert!(!crate::checker::header_names(code).is_empty(), "{} has no header", e.file);
            assert!(["game", "project", "both"].contains(&e.source.as_str()), "{} has no source", e.file);
            for n in &e.needs { assert!(files.contains(n.as_str()), "{} needs {n}", e.file); }
        }
    }

    /// ui/looks.js names library files for the Library page's badges and links.
    #[test]
    fn the_files_named_in_looks_js_are_in_the_library() {
        let files: BTreeSet<String> = bundled().model.into_iter().map(|e| e.file).collect();
        let js = include_str!("../ui/looks.js");
        let named: Vec<&str> = regex::Regex::new(r"'([\w-]+\.js)'").unwrap().captures_iter(js).map(|c| c.get(1).unwrap().as_str()).collect();
        assert!(named.len() > 50);
        for f in named { assert!(files.contains(f), "looks.js names {f}"); }
    }

    #[test]
    fn an_older_library_gets_the_needs_it_lacks() {
        let dir = std::env::temp_dir().join(format!("vu-forge-needs-{}", std::process::id()));
        install(&dir).unwrap();
        let open = || Library { dir: dir.clone(), manifest: toml::from_str(&std::fs::read_to_string(dir.join("library.toml")).unwrap()).unwrap() };
        let mut lib = open();
        for f in ["trade-shop.js", "trade-stall.js"] { lib.manifest.model.iter_mut().find(|m| m.file == f).unwrap().needs.clear(); }
        std::fs::write(dir.join("models/trade-stall.js"), "// changed by hand\n").unwrap();
        lib.save().unwrap();
        assert!(open().update_from_bundled().unwrap().is_empty());
        let needs = |f: &str| open().manifest.model.into_iter().find(|m| m.file == f).unwrap().needs;
        assert!(needs("trade-shop.js").contains(&"dressing.js".to_string()));
        assert!(needs("trade-stall.js").is_empty(), "a model you changed is left alone");
        std::fs::remove_dir_all(&dir).unwrap();
    }

    #[test]
    fn needs_are_read_and_ordered() {
        let code = "// ===== MODEL: x =====\n// A shed. Needs dressing.js, structure-kit.js and fence.js first. Extra groups: none.\nconst X = 1;\n";
        assert_eq!(needs_from_header(code), ["dressing.js", "structure-kit.js", "fence.js"]);
        assert!(needs_from_header("// A shed.\nconst a = 'Needs b.js';\n").is_empty());
        let lib = Library { dir: "nowhere".into(), manifest: Manifest::default() };
        assert_eq!(lib.needs_order(&["building-parts.js".into()]), ["dressing.js", "structure-kit.js", "building-parts.js"]);
        assert!(lib.needs_code(&["building-parts.js".into()]).unwrap().contains("const BUILDINGPARTS"));
        assert!(lib.needs_code(&["no-such.js".into()]).is_err());
    }

    #[test]
    fn brief_keeps_the_size() {
        let d = format!("{} Size: 7 x 5 m. Meshes: 1.", "A small farmhouse of stone and boards.".repeat(5));
        let b = brief(&d, 100);
        assert!(b.ends_with("Size: 7 x 5 m") && b.chars().count() <= 103, "{b}");
        assert_eq!(brief("A bench. Size: 2 m.", 100), "A bench. Size: 2 m.");
    }
}
