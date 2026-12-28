//! vu-forge: queue model requests, let a local LLM (via Ollama) write them,
//! check every result in headless Chrome, and commit what passes to a git branch.
//! Used by the `vu-forge` command line and the desktop app.

pub mod checker;
pub mod config;
pub mod db;
pub mod gitops;
pub mod kit;
pub mod library;
pub mod log;
pub mod ollama;
pub mod ops;
pub mod pipeline;
pub mod prompts;
