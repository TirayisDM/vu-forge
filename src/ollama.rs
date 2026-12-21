//! Minimal client for Ollama's HTTP API (/api/chat, /api/tags, /api/show).

use crate::config::Config;
use anyhow::{anyhow, bail, Context, Result};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::time::{Duration, Instant};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Msg {
    pub role: String,
    pub content: String,
    #[serde(skip_serializing_if = "Vec::is_empty", default)]
    pub images: Vec<String>, // base64 PNG/JPEG
}

impl Msg {
    pub fn system(s: impl Into<String>) -> Self { Msg { role: "system".into(), content: s.into(), images: vec![] } }
    pub fn user(s: impl Into<String>) -> Self { Msg { role: "user".into(), content: s.into(), images: vec![] } }
    pub fn assistant(s: impl Into<String>) -> Self { Msg { role: "assistant".into(), content: s.into(), images: vec![] } }
    pub fn with_image(mut self, b64: String) -> Self { self.images.push(b64); self }
}

pub struct Reply {
    pub content: String,
    pub seconds: f64,
    pub eval_tokens: u64,
    pub prompt_tokens: u64,
    /// The reply stopped because the context was full, not because the model finished.
    pub cut_off: bool,
}

/// Returned (as an error) when a reply was cut off by the context size; the pipeline turns it into a retry.
#[derive(Debug)]
pub struct CutOff(pub String);
impl std::fmt::Display for CutOff {
    fn fmt(&self, f: &mut std::fmt::Formatter) -> std::fmt::Result { f.write_str(&self.0) }
}
impl std::error::Error for CutOff {}

/// Rough token count for text (code and English run about 3 to 4 characters a token).
pub fn approx_tokens(s: &str) -> usize { s.len() / 3 }

pub struct Ollama {
    http: reqwest::blocking::Client,
    url: String,
    pub model: String,
    pub vision: bool,
    pub thinking: bool,
    cfg: Config,
}

impl Ollama {
    /// Connects, picks the configured model (or the fallback) and reads its capabilities.
    pub fn connect(cfg: &Config) -> Result<Self> {
        let http = reqwest::blocking::Client::builder()
            .timeout(Duration::from_secs(cfg.ollama.timeout_secs))
            .build()?;
        let url = cfg.ollama.url.trim_end_matches('/').to_string();
        let installed = list_models(&http, &url)?;
        let has = |m: &str| installed.iter().any(|i| i == m || i == &format!("{m}:latest"));
        let model = if has(&cfg.ollama.model) {
            cfg.ollama.model.clone()
        } else if has(&cfg.ollama.fallback_model) {
            crate::say!("note: {} is not installed, using fallback {}", cfg.ollama.model, cfg.ollama.fallback_model);
            cfg.ollama.fallback_model.clone()
        } else {
            bail!(
                "neither {} nor {} is installed in Ollama (installed: {})",
                cfg.ollama.model, cfg.ollama.fallback_model, installed.join(", ")
            );
        };
        let caps = capabilities(&http, &url, &model).unwrap_or_default();
        Ok(Ollama {
            vision: caps.iter().any(|c| c == "vision"),
            thinking: caps.iter().any(|c| c == "thinking"),
            http, url, model, cfg: cfg.clone(),
        })
    }

    /// One non-streamed chat call. `format` is an optional JSON schema for structured output.
    pub fn chat(&self, messages: &[Msg], format: Option<Value>) -> Result<Reply> {
        self.chat_at(messages, format, None)
    }

    /// `chat` with an optional temperature in place of the configured one (used to vary candidate versions).
    pub fn chat_at(&self, messages: &[Msg], format: Option<Value>, temperature: Option<f32>) -> Result<Reply> {
        let mut body = json!({
            "model": self.model,
            "messages": messages,
            "stream": false,
            "keep_alive": self.cfg.ollama.keep_alive,
            "options": { "num_ctx": self.cfg.ollama.num_ctx, "temperature": temperature.unwrap_or(self.cfg.ollama.temperature) },
        });
        if let Some(f) = format { body["format"] = f; }
        if self.thinking {
            if let Some(t) = self.cfg.think_json() { body["think"] = t; }
        }
        let started = Instant::now();
        let resp = self.http.post(format!("{}/api/chat", self.url)).json(&body).send()
            .context("calling Ollama /api/chat (is `ollama serve` running?)")?;
        let status = resp.status();
        let v: Value = resp.json().context("reading Ollama reply")?;
        if !status.is_success() {
            bail!("Ollama returned {status}: {}", v.get("error").and_then(Value::as_str).unwrap_or("?"));
        }
        let content = v["message"]["content"].as_str().ok_or_else(|| anyhow!("Ollama reply had no message"))?.to_string();
        let (prompt_tokens, eval_tokens) = (v["prompt_eval_count"].as_u64().unwrap_or(0), v["eval_count"].as_u64().unwrap_or(0));
        let ctx = self.cfg.ollama.num_ctx as u64;
        let cut_off = v["done_reason"].as_str() == Some("length") || prompt_tokens + eval_tokens >= ctx.saturating_sub(16);
        Ok(Reply { content, seconds: started.elapsed().as_secs_f64(), eval_tokens, prompt_tokens, cut_off })
    }

    /// Asks the model to describe a tiny test image, to find out whether image input works on this machine.
    pub fn probe_vision(&self, png_b64: String) -> Result<String> {
        let r = self.chat(&[Msg::user("In one or two words, what colour is this image?").with_image(png_b64)], None)?;
        Ok(r.content)
    }
}

pub fn list_models(http: &reqwest::blocking::Client, url: &str) -> Result<Vec<String>> {
    let v: Value = http.get(format!("{url}/api/tags")).send()
        .with_context(|| format!("cannot reach Ollama at {url} (is it running?)"))?
        .json()?;
    Ok(v["models"].as_array().map(|a| a.iter().filter_map(|m| m["name"].as_str().map(String::from)).collect()).unwrap_or_default())
}

fn capabilities(http: &reqwest::blocking::Client, url: &str, model: &str) -> Result<Vec<String>> {
    let v: Value = http.post(format!("{url}/api/show")).json(&json!({ "model": model })).send()?.json()?;
    Ok(v["capabilities"].as_array().map(|a| a.iter().filter_map(|c| c.as_str().map(String::from)).collect()).unwrap_or_default())
}
