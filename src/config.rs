use anyhow::{Context, Result};
use serde::Deserialize;
use std::collections::BTreeMap;
use std::path::{Path, PathBuf};

pub const DEFAULT_CONFIG: &str = include_str!("../forge.toml");

#[derive(Debug, Clone, Deserialize)]
pub struct Config {
    pub ollama: OllamaCfg,
    pub paths: PathsCfg,
    pub checker: CheckerCfg,
    pub budgets: BTreeMap<String, Budget>,
    pub git: GitCfg,
    #[serde(default)]
    pub generation: GenerationCfg,
    /// Folder the config file lives in; relative paths resolve against it.
    #[serde(skip)]
    pub root: PathBuf,
}

#[derive(Debug, Clone, Deserialize)]
pub struct OllamaCfg {
    pub url: String,
    pub model: String,
    pub fallback_model: String,
    pub num_ctx: u32,
    pub temperature: f32,
    pub think: toml::Value,
    pub keep_alive: String,
    pub timeout_secs: u64,
}

#[derive(Debug, Clone, Deserialize)]
pub struct PathsCfg {
    pub brief: String,
    /// Fixed example files; leave empty to pick examples from the library for each request.
    #[serde(default)]
    pub examples: Vec<String>,
    #[serde(default = "default_library")]
    pub library: String,
    pub database: String,
    pub output: String,
}

#[derive(Debug, Clone, Deserialize)]
pub struct CheckerCfg {
    pub chrome: String,
    pub chrome_args: Vec<String>,
    pub timeout_secs: u64,
    pub max_retries: u32,
    pub review_rounds: u32,
    pub lowest_y_tol: f64,
}

fn default_library() -> String { "library".into() }

#[derive(Debug, Clone, Deserialize)]
#[serde(default)]
pub struct GenerationCfg {
    /// Versions of each new model to make; the one with the best review is kept.
    pub variants: u32,
    /// Library models shown as examples for each request.
    pub examples_per_request: usize,
    /// Upper limit on example code sent with each request, in characters (about 3 per token).
    pub max_example_chars: usize,
    /// Poses rendered and shown to the reviewer (the first N in the plan).
    pub review_poses: usize,
    /// Let the model write /* @helpers */ instead of its own merge/box/strut helpers.
    pub use_helpers: bool,
    /// Write buildings with the building kit: several designs on one plot, with seasons.
    pub building_kit: bool,
    /// Designs to make of each building (only with the kit).
    pub designs: u32,
}

impl Default for GenerationCfg {
    fn default() -> Self {
        GenerationCfg { variants: 2, examples_per_request: 2, max_example_chars: 45000, review_poses: 6, use_helpers: true, building_kit: true, designs: 4 }
    }
}

#[derive(Debug, Clone, Copy, Deserialize)]
pub struct Budget {
    pub meshes: u32,
    pub triangles: u32,
}

#[derive(Debug, Clone, Deserialize)]
pub struct GitCfg {
    pub enabled: bool,
    pub repo: String,
    pub models_dir: String,
    pub branch_prefix: String,
    pub push: bool,
}

impl Config {
    pub fn load(path: &Path) -> Result<Self> {
        let text = std::fs::read_to_string(path)
            .with_context(|| format!("reading {} (run `vu-forge init` to create one)", path.display()))?;
        let mut cfg: Config = toml::from_str(&text).with_context(|| format!("parsing {}", path.display()))?;
        cfg.root = path
            .canonicalize()
            .ok()
            .map(strip_verbatim)
            .and_then(|p| p.parent().map(Path::to_path_buf))
            .unwrap_or_else(|| PathBuf::from("."));
        // the building budget before 0.4 was smaller than most finished buildings
        if let Some(b) = cfg.budgets.get_mut("building") {
            if (b.meshes, b.triangles) == (8, 6000) { *b = Budget { meshes: 12, triangles: 16000 }; }
        }
        // v0.1's default fixed examples: switch to picking from the library instead
        if cfg.paths.examples == ["context/examples/tent.js", "context/examples/goblin.js"] {
            cfg.paths.examples.clear();
        }
        Ok(cfg)
    }

    pub fn path(&self, p: &str) -> PathBuf {
        let p = PathBuf::from(p);
        if p.is_absolute() { p } else { self.root.join(p) }
    }

    pub fn budget(&self, kind: &str) -> Budget {
        self.budgets
            .get(kind)
            .or_else(|| self.budgets.get("creature"))
            .copied()
            .unwrap_or(Budget { meshes: 10, triangles: 1500 })
    }

    /// Ollama's `think` field: false/true or a level string.
    pub fn think_json(&self) -> Option<serde_json::Value> {
        match &self.ollama.think {
            toml::Value::Boolean(false) => None,
            toml::Value::Boolean(true) => Some(serde_json::Value::Bool(true)),
            toml::Value::String(s) if s.is_empty() || s == "false" => None,
            toml::Value::String(s) => Some(serde_json::Value::String(s.clone())),
            _ => None,
        }
    }
}

/// Windows' canonicalize gives `\\?\C:\...` paths, which git and people don't like; drop the prefix.
pub fn strip_verbatim(p: PathBuf) -> PathBuf {
    let s = p.to_string_lossy();
    match s.strip_prefix(r"\\?\") {
        Some(rest) if !rest.starts_with("UNC") => PathBuf::from(rest),
        _ => p,
    }
}
