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

    /// One line per model, for the planner: what exists and how big it is.
    pub fn catalogue(&self) -> String {
        self.models().iter().map(|m| format!("- {} ({}): {}", m.names.join(" + "), m.entry.kind, clip(&m.description, 220))).collect::<Vec<_>>().join("\n")
    }

    /// The best examples for a request: same kind first, then most shared words, within a size budget.
    pub fn pick_examples(&self, kind: &str, text: &str, count: usize, max_chars: usize) -> Vec<Model> {
        let want = words(text);
        let mut scored: Vec<(i64, Model)> = self.models().into_iter().filter(|m| m.entry.example).map(|m| {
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

    pub fn add(&mut self, file: &Path, kind: &str, tags: Vec<String>, example: bool) -> Result<String> {
        let code = std::fs::read_to_string(file).with_context(|| format!("reading {}", file.display()))?;
        let names = crate::checker::header_names(&code);
        if names.is_empty() { bail!("{} has no `// ===== MODEL: name =====` header", file.display()); }
        let fname = format!("{}.js", kebab(&names[0]));
        std::fs::create_dir_all(self.dir.join("models"))?;
        std::fs::write(self.dir.join("models").join(&fname), &code)?;
        self.manifest.model.retain(|e| e.file != fname);
        self.manifest.removed.retain(|f| f != &fname);
        self.manifest.model.push(Entry { file: fname.clone(), kind: kind.to_string(), tags, needs: vec![], example });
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
        for e in bundled.model {
            if self.manifest.model.iter().any(|m| m.file == e.file) || self.manifest.removed.contains(&e.file) { continue; }
            let Some(code) = BUNDLED.get_file(format!("models/{}", e.file)) else { continue };
            let p = self.dir.join("models").join(&e.file);
            std::fs::create_dir_all(self.dir.join("models"))?;
            if !p.exists() { std::fs::write(&p, code.contents())?; }
            added.push(e.file.clone());
            self.manifest.model.push(e);
        }
        if !added.is_empty() { self.save()?; }
        Ok(added)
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
        for sub in d.dirs() { walk(sub, root)?; }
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

/// The first sentence of the header's description line (line 2 of a delivered model).
pub fn header_description(code: &str) -> String {
    code.lines().skip_while(|l| !l.starts_with("// ===== MODEL")).nth(1)
        .map(|l| l.trim_start_matches('/').trim().to_string()).unwrap_or_default()
}

fn clip(s: &str, n: usize) -> String {
    if s.chars().count() <= n { s.to_string() } else { s.chars().take(n).collect::<String>() + "…" }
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
