//! vu-forge: queue model requests, let a local LLM (via Ollama) write them overnight,
//! check every result in headless Chrome, and commit what passes to a git branch.

use anyhow::{Context, Result};
use clap::{Parser, Subcommand};
use std::path::PathBuf;
use std::sync::atomic::AtomicBool;
use vu_forge::config::Config;
use vu_forge::ops::{self, open_db};
use vu_forge::{checker, kit, library};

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
    /// Revise an existing model with your own notes (from the last run, the out folder, the library, or --file)
    Revise {
        /// The model's name, e.g. well
        name: String,
        /// What to change, in plain words
        notes: String,
        /// Revise this file instead of the stored version
        #[arg(long)]
        file: Option<PathBuf>,
        /// Budget to check against, if vu-forge doesn't know the model: creature, large_creature, prop, building
        #[arg(long)]
        kind: Option<String>,
    },
    /// Check a building design written with the building kit (a file with one `function make(s){...}`)
    Design {
        file: PathBuf,
        /// The plot it must stay on, in metres (default: from the file's `// Plot: 8 x 6` line)
        #[arg(long)]
        plot: Option<String>,
        /// Save the rendered views here
        #[arg(long)]
        image: Option<PathBuf>,
        /// Save the finished model file here
        #[arg(long)]
        out: Option<PathBuf>,
    },
    /// Queue new designs of a structure in the library, on the same ground and with seasons
    Vary {
        /// The library model, e.g. well or horse-paddock
        name: String,
        /// Wishes for the new designs, in plain words
        #[arg(default_value = "")]
        notes: String,
    },
    /// The model library the LLM learns from
    Library {
        #[command(subcommand)]
        cmd: LibCmd,
    },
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
        /// Comma-separated seeds to look at (default 1), e.g. 1,2,3,4 for a model's four designs
        #[arg(long)]
        seeds: Option<String>,
        /// Save the four rendered views here
        #[arg(long)]
        image: Option<PathBuf>,
    },
}

#[derive(Subcommand)]
enum LibCmd {
    /// List the models in the library
    List,
    /// Add (or replace) a model file in the library
    Add {
        file: PathBuf,
        /// creature, large_creature, prop or building
        #[arg(long)]
        kind: String,
        /// Extra words to match requests against, comma-separated
        #[arg(long, default_value = "")]
        tags: String,
        /// Keep it in the library but never show it as an example
        #[arg(long)]
        no_example: bool,
        /// Add it even if it fails the checker
        #[arg(long)]
        force: bool,
    },
    /// Remove a model from the library (by name or file name)
    Remove { name: String },
    /// Show which library models would be used as examples for a request
    Pick {
        prompt: String,
        #[arg(long, default_value = "creature")]
        kind: String,
    },
}

fn main() -> Result<()> {
    let cli = Cli::parse();
    match cli.cmd {
        Cmd::Init { dir } => ops::init(&dir),
        Cmd::Doctor => ops::doctor(&Config::load(&cli.config)?),
        Cmd::Queue { prompt, name } => {
            let cfg = Config::load(&cli.config)?;
            let id = open_db(&cfg)?.add_request(&prompt, name.as_deref())?;
            println!("queued request {id}: {prompt}");
            Ok(())
        }
        Cmd::Run { until, once } => ops::run(&Config::load(&cli.config)?, until, once, &AtomicBool::new(false)),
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
        Cmd::Revise { name, notes, file, kind } => ops::revise(&Config::load(&cli.config)?, &name, &notes, file, kind),
        Cmd::Vary { name, notes } => { ops::vary(&Config::load(&cli.config)?, &name, &notes)?; Ok(()) }
        Cmd::Library { cmd } => library_cmd(&Config::load(&cli.config)?, cmd),
        Cmd::Design { file, plot, image, out } => {
            let cfg = Config::load(&cli.config)?;
            let lib = library::Library::open(&cfg)?;
            let e = kit::parse_example(&std::fs::read_to_string(&file).with_context(|| format!("reading {}", file.display()))?);
            let plot = plot.as_deref().and_then(kit::parse_plot).or(e.plot).context("give the plot as --plot 8x6")?;
            let code = kit::clean(&e.code).map_err(|m| anyhow::anyhow!(m))?;
            let d = kit::Design { id: "design".into(), label: e.title.clone(), code: code.clone() };
            let full = kit::assemble("design", "A building", &[d], plot, None, "");
            let poses: Vec<String> = kit::POSES.iter().map(|p| p.to_string()).collect();
            let rep = checker::check_with(&cfg, &full, "design", &["design".into()], &poses, cfg.budget("building"), checker::Mode::Full, &kit::check_opts(&lib, Some(plot), &[e.title], None, &code)?)?;
            print!("{}", rep.text());
            if let Some(p) = image { if rep.save_image(&p)? { println!("views saved to {}", p.display()); } }
            if let Some(p) = out { std::fs::write(&p, &full)?; println!("model saved to {}", p.display()); }
            if !rep.ok { std::process::exit(1); }
            Ok(())
        }
        Cmd::Check { file, name, kind, poses, seeds, image } => {
            let cfg = Config::load(&cli.config)?;
            let mut code = std::fs::read_to_string(&file).with_context(|| format!("reading {}", file.display()))?;
            if let Some(h) = library::Library::open(&cfg).ok().and_then(|l| l.helpers()) { code = library::expand_helpers(&code, &h); }
            let (name, allowed) = ops::detect_name(&code, name)?;
            let poses: Vec<String> = match poses {
                Some(p) => p.split(',').map(|s| s.trim().to_string()).collect(),
                None => checker::poses_from_header(&code),
            };
            // files it needs: from its library entry if it has one, else from its header
            let mut opts = checker::Opts { loose: true, ..Default::default() };
            if let Ok(lib) = library::Library::open(&cfg) {
                let file = file.file_name().unwrap_or_default().to_string_lossy();
                let needs = lib.manifest.model.iter().find(|e| e.file == file).map(|e| e.needs.clone()).filter(|n| !n.is_empty()).unwrap_or_else(|| library::needs_from_header(&code));
                opts.needs = lib.needs_code(&needs)?;
            }
            if let Some(s) = seeds { opts.seeds = s.split(',').filter_map(|n| n.trim().parse().ok()).map(|n| (n, format!("seed {n}"))).collect(); }
            let rep = checker::check_with(&cfg, &code, &name, &allowed, &poses, cfg.budget(&kind), checker::Mode::Full, &opts)?;
            print!("{}", rep.text());
            if let Some(p) = image { if rep.save_image(&p)? { println!("views saved to {}", p.display()); } }
            if !rep.ok { std::process::exit(1); }
            Ok(())
        }
    }
}

fn library_cmd(cfg: &Config, cmd: LibCmd) -> Result<()> {
    match cmd {
        LibCmd::List => {
            let mut lib = library::Library::open(cfg)?;
            let added = lib.update_from_bundled()?;
            if !added.is_empty() { println!("added {} new bundled model(s): {}", added.len(), added.join(", ")); }
            for m in lib.models() {
                println!("{:<22} {:<15} {:>6} chars{}  {}", m.entry.file, m.entry.kind, m.code.len(),
                    if m.entry.example { "" } else { " (not an example)" }, m.names.join(" + "));
            }
            println!("{} models in {}", lib.manifest.model.len(), lib.dir.display());
        }
        LibCmd::Add { file, kind, tags, no_example, force } => { ops::library_add(cfg, &file, &kind, &tags, !no_example, force)?; }
        LibCmd::Remove { name } => {
            if ops::library_remove(cfg, &name)? { println!("removed {name}"); } else { println!("no library model called {name}"); }
        }
        LibCmd::Pick { prompt, kind } => {
            let lib = library::Library::open(cfg)?;
            for m in lib.pick_examples(&kind, &prompt, cfg.generation.examples_per_request, cfg.generation.max_example_chars) {
                println!("{} ({}, {} chars)", m.entry.file, m.entry.kind, m.code.len());
            }
        }
    }
    Ok(())
}
