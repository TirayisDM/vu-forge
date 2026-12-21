# woodpost1: integration note

Request: "wooden fence post. A wooden post approx 8' tall. 4' of the post should be underground. Small grass around the point of contact where the post goes into the ground, about 8" tall."

# Integration note: woodpost1 — Wooden fence post

## Size and footprint

- Total height: **2.44 m (8.0 ft)** — 1.22 m (4.0 ft) above ground and 1.22 m (4.0 ft) below ground.
- Post cross-section: **0.15 m (0.49 ft) square** at the buried base, tapering to 0.116 m (0.38 ft) at the chamfer, which starts at 1.17 m above ground. The flat top face is 0.084 m (0.28 ft) square.
- Footprint: the soil mound has a radius of 0.24 m (0.79 ft), and the ring of 11 grass tufts (about 0.20 m / 0.66 ft tall) extends the overall footprint to roughly **0.62–0.64 m (2.0–2.1 ft) across**.
- The model is a single mesh of 842 triangles.
- **Origin placement is important:** the origin sits at the ground contact point, with the visible above-ground base at y = 0. The lowest point is intentionally **y = −1.22 m** for the buried half, so place the model with y = 0 at the ground surface and let terrain occlude the buried portion.

## Pivots

None. The post is fully rigid, with no moving parts and no named pivot groups. `buildWoodpost1(seed)` returns `{ g, seed, variant }`. Any rotation applied by the game to `m.g` rotates the whole post as one piece.

## Poses

- **standing** — the post upright and static. No pivots move, no animation, and no travel speed applies (static prop, 0 m/s).

## Extra groups

None. Everything — post, soil mound, dirt clods, and grass tufts — is merged into the single mesh inside `m.g`.

## Game-side decisions and requirements

- **Seed:** pass a seed to `buildWoodpost1(seed)`; it selects one of three variants (wood shade, grass tuft positions and lean) deterministically, so the same seed always gives the same post.
- **Facing:** nominally faces +z, but the square post is rotationally symmetric, so yaw is arbitrary — the game may rotate it freely.
- **Spacing:** the game decides fence-post spacing; the grass ring footprint of about 0.64 m means rings will visually overlap if posts are placed closer than that.
- **No other requirements:** no light source, sound, or show/hide parts are needed, and there is no suggested limit on numbers — it is a single cheap mesh suitable for repeated placement.
- Useful constants are exposed on `WOODPOST1`, including `ABOVE`, `BELOW`, `HEIGHT`, `BOT_W`, `TOP_W`, `CHAMFER_Y`, `MOUND_R`, and `TUFTS`.

## What was checked (automatically by vu-forge)

Written by `muse-glimmer-1.5:latest`. Checked in headless Chrome with the kit's renderer: loads without errors, seeds 1, 2, 3 and 17 build, every pose runs, budgets for `prop`. The reviewer saw every pose (review score 98 of 100).

```
CHECK PASSED
warning: pose "standing": lowest y is -1.22 m (should be within ±0.02)
meshes (by the group they hang from): body
pose standing: 1 meshes, 842 triangles, lowest y -1.220 m, size 0.62 x 2.44 x 0.63 m (x, y, z)
```

Versions made:
```
version 1: review score 98  <- kept
version 2: review score 98
```

Nobody has looked at this model yet. Open it in the model kit before it goes into the game.
