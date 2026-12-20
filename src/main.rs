//! vu-forge: queue model requests, let a local LLM (via Ollama) write them overnight,
//! check every result in headless Chrome, and commit what passes to a git branch.

mod checker;
mod config;
mod db;
mod gitops;
mod ollama;
mod pipeline;
mod prompts;

use anyhow::{bail, Context, Result};
use clap::{Parser, Subcommand};
use config::Config;
use std::path::{Path, PathBuf};

const RED_PNG: &str = "iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAAAFklEQVR4nGO4oKBAEmIY1TCqYfhqAABLfxAQeNDhBQAAAABJRU5ErkJggg==";

#[derive(Parser)]
#[command(name = "vu-forge", version, about = "Villagers Unite model forge: local-LLM model generation with automatic checks")]
struct Cli {
    /// Settings file
    #[arg(long, short, global = true, default_value = "forge.toml")]
    config: PathBuf,
    #[command(subcommand)]
    cmd: Cmd,
}

#[derive(Subcommand)]
enum Cmd {
    /// Create forge.toml and the context folder (brief + example models) in a folder
    Init { #[arg(default_value = ".")] dir: PathBuf },
    /// Check Ollama, the model, image input and the headless Chrome checker
    Doctor,
    /// Add a model request to the queue
    Queue {
        /// What to build, in plain words
        prompt: String,
        /// Force the model's prefix name (e.g. well, oxCart)
        #[arg(long)]
        name: Option<String>,
    },
    /// Work through the queue
    Run {
        /// Stop starting new steps after this local time, e.g. 07:00
        #[arg(long)]
        until: Option<String>,
        /// Run a single step and stop
        #[arg(long)]
        once: bool,
    },
    /// Show the queue
    Status,
    /// Show recent errors for a request
    Show { id: i64 },
    /// Put a flagged request back in the queue
    Retry { id: i64 },
    /// Run the checker on an existing model file
    Check {
        file: PathBuf,
        /// Model prefix (default: from the `// ===== MODEL: name` header)
        #[arg(long)]
        name: Option<String>,
        /// Budget to check against: creature, large_creature, prop, building
        #[arg(long, default_value = "creature")]
        kind: String,
        /// Comma-separated poses (default: from the `// Poses:` header)
        #[arg(long)]
        poses: Option<String>,
        /// Save the four rendered views here
        #[arg(long)]
        image: Option<PathBuf>,
    },
}

fn main() -> Result<()> {
    let cli = Cli::parse();
    match cli.cmd {
        Cmd::Init { dir } => init(&dir),
        Cmd::Doctor => doctor(&Config::load(&cli.config)?),
        Cmd::Queue { prompt, name } => {
            let cfg = Config::load(&cli.config)?;
            let id = open_db(&cfg)?.add_request(&prompt, name.as_deref())?;
            println!("queued request {id}: {prompt}");
            Ok(())
        }
        Cmd::Run { until, once } => run(&Config::load(&cli.config)?, until, once),
        Cmd::Status => {
            let cfg = Config::load(&cli.config)?;
            let rows = open_db(&cfg)?.status_rows()?;
            if rows.is_empty() { println!("queue is empty"); }
            for (id, name, status, step, prompt) in rows {
                println!("{id:>4}  {name:<16} {status:<8} {step:<16} {}", prompt.chars().take(60).collect::<String>());
            }
            Ok(())
        }
        Cmd::Show { id } => {
            let cfg = Config::load(&cli.config)?;
            for (stage, msg) in open_db(&cfg)?.last_errors(id)? { println!("[{stage}]\n{msg}\n"); }
            Ok(())
        }
        Cmd::Retry { id } => {
            let cfg = Config::load(&cli.config)?;
            if open_db(&cfg)?.retry(id)? { println!("request {id} is back in the queue"); } else { println!("request {id} has no flagged step"); }
            Ok(())
        }
        Cmd::Check { file, name, kind, poses, image } => {
            let cfg = Config::load(&cli.config)?;
            let code = std::fs::read_to_string(&file).with_context(|| format!("reading {}", file.display()))?;
            // the prefix the code actually uses: --name, else the first header, matched to its Geos function ignoring case
            let mut allowed = checker::header_names(&code);
            let name = match name {
                Some(n) => n,
                None => {
                    let h = allowed.first().cloned().context("no `// ===== MODEL: name` header; pass --name")?;
                    regex::Regex::new(r"(?m)^function\s+([A-Za-z0-9_]+)Geos\b").unwrap()
                        .captures_iter(&code).map(|c| c[1].to_string())
                        .find(|g| g.eq_ignore_ascii_case(&h)).unwrap_or(h)
                }
            };
            for a in allowed.iter_mut() {
                if a.eq_ignore_ascii_case(&name) { *a = name.clone(); }
            }
            if !allowed.contains(&name) { allowed.push(name.clone()); }
            let poses: Vec<String> = match poses {
                Some(p) => p.split(',').map(|s| s.trim().to_string()).collect(),
                None => checker::poses_from_header(&code),
            };
            let rep = checker::check_with(&cfg, &code, &name, &allowed, &poses, cfg.budget(&kind), checker::Mode::Full)?;
            print!("{}", rep.text());
            if let Some(p) = image { if rep.save_image(&p)? { println!("views saved to {}", p.display()); } }
            if !rep.ok { std::process::exit(1); }
            Ok(())
        }
    }
}

fn open_db(cfg: &Config) -> Result<db::Db> { db::Db::open(&cfg.path(&cfg.paths.database)) }

fn init(dir: &Path) -> Result<()> {
    std::fs::create_dir_all(dir.join("context/examples"))?;
    let files: [(&str, &str); 4] = [
        ("forge.toml", config::DEFAULT_CONFIG),
        ("context/brief.md", include_str!("../context/brief.md")),
        ("context/examples/tent.js", include_str!("../context/examples/tent.js")),
        ("context/examples/goblin.js", include_str!("../context/examples/goblin.js")),
    ];
    for (rel, body) in files {
        let p = dir.join(rel);
        if p.exists() { println!("kept existing {}", p.display()); continue; }
        std::fs::write(&p, body)?;
        println!("wrote {}", p.display());
    }
    println!("next: edit forge.toml if needed, then run `vu-forge doctor`");
    Ok(())
}

fn doctor(cfg: &Config) -> Result<()> {
    println!("config: {}", cfg.root.display());
    let llm = ollama::Ollama::connect(cfg)?;
    println!("ollama: ok, using {} (image input: {}, thinking: {})", llm.model, yes(llm.vision), yes(llm.thinking));
    if llm.vision {
        match llm.probe_vision(RED_PNG.to_string()) {
            Ok(a) => println!("image test: the model says the red square is {:?}{}", a.trim(),
                if a.to_lowercase().contains("red") { " (works)" } else { " (it did not see red; screenshot reviews may be unreliable)" }),
            Err(e) => println!("image test failed: {e:#}\n  screenshot reviews will fall back to numbers only"),
        }
    }
    let chrome = checker::find_chrome(cfg)?;
    println!("chrome: {}", chrome.display());
    let tent = include_str!("../context/examples/tent.js");
    let rep = checker::check(cfg, tent, "tent", &checker::poses_from_header(tent), cfg.budget("prop"), checker::Mode::Full)?;
    println!("checker on the tent example: {}", if rep.ok && rep.image.is_some() { "ok" } else { "FAILED" });
    if !rep.ok { print!("{}", rep.text()); }
    for d in [&cfg.paths.brief].into_iter().chain(cfg.paths.examples.iter()) {
        if !cfg.path(d).exists() { println!("missing context file: {d}"); }
    }
    Ok(())
}

fn yes(b: bool) -> &'static str { if b { "yes" } else { "no" } }

fn deadline(until: &str) -> Result<chrono::DateTime<chrono::Local>> {
    let t = chrono::NaiveTime::parse_from_str(until, "%H:%M").context("--until must look like 07:00")?;
    let now = chrono::Local::now();
    let mut d = now.date_naive().and_time(t).and_local_timezone(chrono::Local).single().context("ambiguous local time")?;
    if d <= now { d += chrono::Duration::days(1); }
    Ok(d)
}

fn run(cfg: &Config, until: Option<String>, once: bool) -> Result<()> {
    let stop_at = until.as_deref().map(deadline).transpose()?;
    if let Some(d) = stop_at { println!("will not start new steps after {}", d.format("%a %H:%M")); }
    let db = open_db(cfg)?;
    let llm = ollama::Ollama::connect(cfg)?;
    println!("using {} (image input: {})", llm.model, yes(llm.vision));
    let runner = pipeline::Runner::new(cfg, &db, &llm)?;
    let mut infra_errors = 0;
    loop {
        if stop_at.is_some_and(|d| chrono::Local::now() >= d) { println!("reached --until time, stopping"); break; }
        let Some(job) = db.next_job()? else { println!("queue is empty"); break; };
        let req = db.request(job.request_id)?;
        println!("[{}] request {} {}: {} (try {})", chrono::Local::now().format("%H:%M"), req.id,
            req.name.as_deref().unwrap_or("(unnamed)"), job.stage, job.attempts + 1);
        match runner.run_job(&job) {
            Ok(pipeline::Outcome::Done(out)) => { db.job_done(job.id, &out)?; infra_errors = 0; }
            Ok(pipeline::Outcome::Retry(err, out)) => {
                infra_errors = 0;
                db.log(req.id, &job.stage, job.attempts + 1, &llm.model, 0.0, 0, false, &err)?;
                let first = err.lines().find(|l| l.starts_with("error")).unwrap_or(err.lines().next().unwrap_or(""));
                if db.job_failed(&job, &err, &out, cfg.checker.max_retries)? {
                    println!("    FLAGGED after {} tries: {first}", cfg.checker.max_retries);
                } else {
                    println!("    failed, will retry: {first}");
                }
            }
            Err(e) => {
                // Ollama or Chrome trouble, not the model's fault: wait and try the same step again
                infra_errors += 1;
                eprintln!("    problem running the step: {e:#}");
                if infra_errors >= 5 { bail!("5 problems in a row, stopping (see above)"); }
                std::thread::sleep(std::time::Duration::from_secs(60));
            }
        }
        if once { break; }
    }
    Ok(())
}
