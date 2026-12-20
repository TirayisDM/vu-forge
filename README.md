# vu-forge

Overnight model generator for Villagers Unite. You queue plain-English model requests. A local LLM running in Ollama then plans and writes each model in the Drystone delivery format. Every result is checked in headless Chrome with the model kit's renderer, and models that pass are committed to their own git branch for you to review.

```
vu-forge queue "a stone well with a wooden roof and a bucket on a rope"
vu-forge queue "a pack mule with saddlebags" --name packMule
vu-forge run --until 07:00
vu-forge status
```

## What happens to each request

| Step | What the model does | What vu-forge checks |
|---|---|---|
| plan | Picks the name, kind, size, parts, pivots and poses (JSON) | Valid name, at least one pose, unique name |
| geos | Writes `<NAME>` and `<name>Geos()` only | Loads in Chrome, every part is a merged BufferGeometry with vertex colours |
| rig | Writes the full file: header, build and pose functions | Brief rules (top-level names, no Math.random/DOM/textures, chickMat, castShadow), seeds 1/2/3/17 build, every pose runs, mesh and triangle budget, lowest y |
| review | Looks at 4 rendered views (if the model takes images) plus the numbers, and lists real problems | Any fix must pass the full check again, or the last passing version is kept |
| note | Writes the integration note | A "what was checked" section is added by vu-forge, not by the model |
| commit | | Copied to `models/<name>/` on branch `model/<name>` via a temporary worktree, so your own checkout is never switched |

When a step fails a check, the model gets its own code back along with the checker's errors and tries again. After `max_retries` failed tries (3 by default), the request is marked **stuck** and the queue moves on to the next one. Run `vu-forge show <id>` to see why it got stuck, and `vu-forge retry <id>` to try it again.

The queue lives in `forge.db` (SQLite), so you can stop the run with Ctrl-C, or reboot, and nothing is lost. Run `vu-forge run` again to carry on. If Ollama or Chrome stops responding, the run waits a minute and tries the same step again. After 5 failures in a row, it stops.

Every model ends up in `out/<name>/`: `<name>.js`, `<name>-views.png`, `<name>-integration-note.md`, `plan.json` and `check-report.txt`. That's the same layout as the project's `models/` folder.

## Setup on Windows

1. Install Rust from https://rustup.rs. It will offer to install the Visual Studio C++ build tools; say yes, because they're needed for SQLite.
2. Make sure Ollama is running and the model is pulled: `ollama pull muse-glimmer`. Then check `ollama list` to see the exact name.
3. In this folder, run `cargo build --release`. The program is `target\release\vu-forge.exe`.
4. Make a working folder and run `vu-forge init C:\forge` there. That writes `forge.toml` and `context\` (the model brief and two example models).
5. Edit `forge.toml`:
   - `[ollama] model`: the name from `ollama list`.
   - `[git]`: set `enabled = true` and `repo` to a clone of your GitHub repo. Set `push = true` to push each branch.
   - `[checker] chrome`: leave it empty to find Chrome or Edge automatically.
6. Run `vu-forge doctor`. It checks Ollama, the model, whether image input works on your PC, Chrome, and the checker (using the tent example).

## Tuning

- `num_ctx` is 32768. The brief and the two examples take about 12K tokens, which leaves room for the reply. Ollama's default is much smaller, so leave this setting in place.
- `think = "high"` turns on reasoning for models that support it. Set it to `false` for faster, less careful runs.
- `examples` are the models shown to the LLM. Swap in ones close to what you're queuing: a building example for buildings, a creature for creatures.
- `[budgets]` come from the brief. `kind` is chosen by the model in the plan step.
- All prompts are in `src/prompts.rs`.

## Checking models you already have

```
vu-forge check path\to\model.js --kind creature --image views.png
```

The checker accepts files that hold several models, such as the blacksmith and forge file.

## Getting the Windows program without building it

Every push builds `vu-forge.exe` on GitHub. Open the repo's **Actions** tab, pick the latest "Windows build" run, and download **vu-forge-windows** from its Artifacts section. Pushing a tag such as `v0.1.0` also publishes the zip as a Release.

vu-forge runs entirely on your PC. It talks only to Ollama on localhost, to a headless Chrome or Edge that it starts itself, and to git. It does not use Claude or any online service.
