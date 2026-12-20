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
    pub examples: Vec<String>,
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
            .and_then(|p| p.parent().map(Path::to_path_buf))
            .unwrap_or_else(|| PathBuf::from("."));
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
