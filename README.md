# vu-forge

Overnight model generator for Villagers Unite. You queue plain-English model requests. A local LLM running in Ollama then plans and writes each model in the Drystone delivery format. Every result is checked in headless Chrome with the model kit's renderer, and models that pass are committed to their own git branch for you to review.

## The desktop app (VU Forge)

Most people should use the app; it does everything below without a command line.

1. Download **vu-forge-windows** from the latest run on the repo's Actions tab (or a Release) and run `VU Forge_x.y.z_x64-setup.exe`. There is also a portable `VU Forge (portable).exe` that needs no install.
2. On first start, pick the forge folder. If you already used the command line, pick the same folder (e.g. `C:\VillagersUnited\Forge`): the queue, library and settings carry over. A new folder is set up for you.
3. **Settings** → check the model name matches `ollama list`, then **Check setup**.
4. **Queue**: describe a model, **Add to queue**, then **Start** (optionally set a time to stop starting new work, for overnight runs). Progress shows live; **Stop** finishes the current step and stops.
5. Click a model to see it: **Preview** (3D, drag to turn, wheel to zoom, a button per pose, seeds, day/dusk/night, the villager for scale), **All poses**, **Review** (the 10-point checklist), **Notes**, **Plan**, **Code**, **Problems**. Then **Approve and add to library**, **Reject**, or type what should change and press **Revise**.
6. **Library**: every finished model of the project and the game. Search by name or word, or show only one kind, one source, or the files with several designs. In the preview, pick the **design**, the **season**, and whatever else the file offers (which shop, which home, which figure, which ore); a file that holds several models has a **Model** list. A model with more designs elsewhere links to them. You can also add a model file, remove one, or queue new designs of a building on its own plot.

The app and the command line share the same folder and can be used side by side.

## Command line

```
vu-forge queue "a stone well with a wooden roof and a bucket on a rope"
vu-forge queue "a pack mule with saddlebags" --name packMule
vu-forge run --until 07:00
vu-forge status
```

## What happens to each request

| Step | What the model does | What vu-forge checks |
|---|---|---|
| plan | Picks the name, kind, size, parts, pivots and poses (JSON). It sees a list of every library model, so it matches their scale | Valid name, at least one pose, unique name |
| geos | Writes `<NAME>` and `<name>Geos()` only | Loads in Chrome, every part is a merged BufferGeometry with vertex colours |
| rig | Writes the full file: header, build and pose functions | Brief rules (top-level names, no Math.random/DOM/textures, chickMat, castShadow), seeds 1/2/3/17 build, every pose runs, mesh and triangle budget, lowest y, floating parts, size against the plan |
| review | Looks at four views of **every pose**, plus which parts moved in each pose, and answers a 10-point checklist (size, identity, grounded, no clipping, attached parts follow their motion, poses differ, parts present, rig, mesh count, colour) | Any fix must pass the full check again, or the last passing version is kept. The fixed version is reviewed again |
| pick | (with `variants` > 1) | Keeps the version with the best review score |
| note | Writes the integration note | A "what was checked" section is added by vu-forge, not by the model |
| commit | | Copied to `models/<name>/` on branch `model/<name>` via a temporary worktree, so your own checkout is never switched |

With `variants = 2` (the default), the plan is shared, and each version runs geos, rig and review on its own. The second version is told to make its own design choices and runs a little warmer. All versions are kept in `out/<name>/candidates/`, and `versions.txt` shows their scores.

When a step fails a check, the model gets its own code back along with the checker's errors and tries again. After `max_retries` failed tries (3 by default), the request (or that version) is marked **stuck** and the queue moves on. Run `vu-forge show <id>` to see why it got stuck, and `vu-forge retry <id>` to try it again.

The queue lives in `forge.db` (SQLite), so you can stop the run with Ctrl-C, or reboot, and nothing is lost. Run `vu-forge run` again to carry on. If Ollama or Chrome stops responding, the run waits a minute and tries the same step again. After 5 failures in a row, it stops.

Every model ends up in `out/<name>/`: `<name>.js`, `<name>-views.png` (one row per pose), `<name>-integration-note.md`, `plan.json`, `review.json` and `check-report.txt`.

## Buildings: several designs on one plot, with the seasons

Anything people put up that stays where it is (a house, shop, stall, mill, tower, bridge, pen or wall) is made the way the finished buildings in the library were made: four designs on the same plot, each dressed for spring, summer, autumn and winter.

```
vu-forge queue "a bakery"                                  # four designs of a new building
vu-forge vary horse-paddock                                # four new designs of a structure in the library, on its own ground
vu-forge vary well "one with a thatched roof, please"
```

In the app, open the structure on the **Library** page and press **4 new designs on the same ground**.

| Step | What the model does | What vu-forge checks |
|---|---|---|
| plan | Picks the plot and describes the designs: outline, materials, colours, what stands outside. For `vary`, the plot and door place are measured from the original | Exactly as many designs as asked for, a sensible plot |
| design (one per design) | Writes one short function, `make(s)`, with the building kit | It stays on the plot, isn't too plain for its size, has no loose piece in the air, works in all four seasons, and stays within the budget. A misspelt part or option is answered with the right names |
| review (one per design) | Compares its pictures with a picture of finished buildings and answers a 10-point checklist | As for other models |
| gather | | Puts the designs that finished into one file and checks each of them again. A design that got stuck is left out; `vu-forge retry <id>` tries it again and rebuilds the file |
| note, commit | As for other models | |

The model writes 15 to 40 lines for a design instead of a whole file, because the kit draws the walls, roofs, windows, doors, shopfronts and mill wheels, and vu-forge adds the seasons, the hinges and the build and pose functions. The kit is `structure-kit.js`, `dressing.js` and `building-parts.js` in `library/models/`. What the model is shown is in `library/kit/`: `reference.md` (every part), `examples/` (seven worked designs) and `style.jpg` (the picture of finished buildings). To add an example or change one of these, put your own file at the same place in your forge folder's `library\kit\`; it is used instead of the built-in one. Designs you approve into the library become examples too.

The finished file has `build<Name>(seed, design)` and `pose<Name>(m, pose, t, dt)` with the poses `plain`, `open`, `closed`, `spring`, `summer`, `autumn`, `winter`, and `working` and `still` when something turns. The files it needs first are named in its header.

To try a design by hand:

```
vu-forge design my-design.js --plot 8x7 --image views.png --out my-model.js
```

Settings in `[generation]`: `building_kit = false` goes back to writing buildings from nothing, and `designs` is the number of designs. `variants` does not apply to buildings made with the kit.

## Revising a model with your own notes

```
vu-forge revise well "the rope should shorten when the bucket rises, and stay attached to the bucket"
vu-forge run
```

The model is looked up in this order: the last run of that name, then `out/<name>/<name>.js`, then the library. You can also point at any file with `--file path\to\model.js`. A revision runs revise, review, note and commit. The previous file is kept as `<name>.before-revision.js`, and the commit goes on a new branch (`model/well-2`).

## The model library

`library/` is the one place for every finished model: the ones made for this project and the ones built into the game. The LLM learns from the project's models:

- `library/models/*.js`: the model files.
- `library/library.toml`: one entry per file, with its `kind` (creature, large_creature, prop, building), `tags` (extra words to match requests against) `example = false` for models that should never be shown to the LLM, `needs` for files that have to be loaded first, and `source`: `game` (copied out of the villagers-united game), `project` (made for this project) or `both` (a project model the game uses unchanged).
- `*-designs.js` and `*-style.js`: four new designs of a structure on the original's plot, with the seasons. `trade-shop.js` and `trade-stall.js` do the same for the shops and the market stall, and `pit-mine-crates.js` is the open pit with its ore in the Unt'gar mines' crates.
- `ui/looks.js` tells the app what can be picked for each file. Structure families and work building styles describe themselves; any other file with something to choose needs a line there.
- `house-designs.js`, `camp-designs.js` and `hill-designs.js` hold four new designs for each of the nine homes, and `home-seasons.js` dresses any home for spring, summer, autumn or winter with `dressing.js`, which works on any finished building.
- `library/helpers.js`: shared helpers (merge, box, cyl, strut, slab, shades, tint, M4...). The LLM writes `/* @helpers */` inside its Geos function, and vu-forge pastes this file in its place, so the delivered model stays self-contained. You can edit it; the LLM sees whatever is in it.
- The `*-style.js` files hold four new designs for each of the fourteen work buildings (mills, foundry, forge, smithy, crane, well, filling station, mines, quarry, sod worksite), on the original's footprint and with its working parts. `build<Name>Style(seed, design, season)`: design 0 is the original, 1 to 4 the new ones; season is `'spring'`, `'summer'`, `'autumn'`, `'winter'` or nothing, and `m.setSeason(season)` changes it later. They share `work-kit.js`.
- `pit-mine-crates.js` is the game's pit mine, in any of those designs and seasons, with its ore in the same crates as the Unt'gar mines instead of a loose pile. `pit-mine.js` stays the game's exact copy. `ore-crate.js` is one such crate on its own, for a wagon.

For each request, vu-forge shows the LLM the closest library models (`examples_per_request`, default 2). It picks the same kind first, then the models that share the most words with the request, within `max_example_chars`.

```
vu-forge library list
vu-forge library add out\well\well.js --kind prop --tags "well,windlass,bucket,rope"
vu-forge library pick "a stone well with a bucket" --kind prop     # which examples would be used
vu-forge library remove well
```

`library add` runs the checker first and refuses a model that doesn't work (pass `--force` to add it anyway). Add models once you're happy with them, because they teach every later model. When a new VU Forge comes with new library models, they are added to your library the next time you open the Library page (or run `vu-forge library list`). Your own models and edits are left alone, and a model you removed stays removed. If you edit `library.toml` by hand, keep it valid TOML.

### Models from the game

The game keeps its models inside `src/index.html`. `tools/game-extract` copies them out into library files, using the game's own code word for word, and never writes to the game. Run it again after the game changes:

```
cd tools/game-extract
npm install
node extract.js path\to\villagers-united        # writes library/models/*.js and lists new models in library.toml
node verify.js path\to\villagers-united         # builds each one inside the real game page too, and compares every corner and colour (needs Playwright)
```

- `models.js` says which game functions make up each model. A model that is new in the game needs a line there.
- Library models may only use per-vertex colour, so painted shingles and stone, glass, flames and instanced stones are turned into coloured triangles. That is why the game's buildings are far over the usual triangle budget here.
- These models have `example = false`: they carry pieces of the game's code, so they would teach the LLM the wrong style.
- Some models exist twice because the game changed its copy: `sod-cutter.js` against `sod-cutter-game.js` and `sod-patch-game.js`, `untgaroth.js` against `untgaroth-game.js`, and `nyook.js` against `nyook-game.js`.
- Not included: terrain, water, sky, paths and screen markers, and the lettering on shop signs.

## Setup on Windows

1. Install Rust from https://rustup.rs. It will offer to install the Visual Studio C++ build tools; say yes, because they're needed for SQLite.
2. Make sure Ollama is running and the model is pulled: `ollama pull muse-glimmer`. Then check `ollama list` to see the exact name.
3. In this folder, run `cargo build --release`. The program is `target\release\vu-forge.exe`.
4. Make a working folder and run `vu-forge init C:\forge` there. That writes `forge.toml`, `context\brief.md` and the model library in `library\`. Upgrading from 0.1? Run `vu-forge init` in your existing forge folder. It adds the library and keeps your settings. The 0.1 default `examples` setting is ignored in favour of the library.
5. Edit `forge.toml`:
   - `[ollama] model`: the name from `ollama list`.
   - `[git]`: set `enabled = true` and `repo` to a clone of your GitHub repo. Set `push = true` to push each branch.
   - `[checker] chrome`: leave it empty to find Chrome or Edge automatically.
6. Run `vu-forge doctor`. It checks Ollama, the model, whether image input works on your PC, Chrome, and the checker (using the tent example).

## Tuning

- `num_ctx` is 32768. The brief, helpers and two examples take up to about 18K tokens, which leaves room for the reply. If replies get cut off, raise `num_ctx` to 40960 or lower `max_example_chars`. Ollama's default is much smaller, so leave this setting in place.
- `think = "high"` turns on reasoning for models that support it. Set it to `false` for faster, less careful runs.
- `[paths] examples`: leave it as `[]` to pick from the library. Listing files there fixes the examples for every request.
- `[generation]`: `variants`, `examples_per_request`, `max_example_chars`, `review_poses` (poses rendered for the reviewer) and `use_helpers`.
- `[budgets]` come from the brief, except for buildings: 12 meshes and 16,000 triangles, measured on the finished library buildings with their winter dressing. A forge.toml that still has the old 8 and 6,000 is read as the new values. `kind` is chosen by the model in the plan step.
- All prompts are in `src/prompts.rs`.

## Checking models you already have

```
vu-forge check path\to\model.js --kind creature --image views.png
```

The checker accepts files that hold several models, such as the blacksmith and forge file, and expands `/* @helpers */`. `--image` saves one row of views per pose, and `--seeds` names the seeds to build. Files named as needed first in a model's header are loaded from the library.

## Getting the Windows program without building it

Every push builds `vu-forge.exe` on GitHub. Open the repo's **Actions** tab, pick the latest "Windows build" run, and download **vu-forge-windows** from its Artifacts section. Pushing a tag such as `v0.1.0` also publishes the zip as a Release.

vu-forge runs entirely on your PC. It talks only to Ollama on localhost, to a headless Chrome or Edge that it starts itself, and to git. It does not use Claude or any online service.
