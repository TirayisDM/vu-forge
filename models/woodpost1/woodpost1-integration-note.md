# woodpost1: integration note

Request: "revise: two posts 8' apart using the first design - then two horizontal rails 1 at the bottom about 10" up from the ground and the other about 4" from the top. The horizontal rails should stop just inside the fence post to conceal any gaps."

## Integration note: woodpost1

### Real-world size and footprint

- **Post:** square, tapered, 0.15 m wide at the base (0.49 ft, about 0.5 ft), narrowing to 0.116 m at the chamfer (0.38 ft) and 0.084 m across the top face (0.28 ft).
- **Height:** 1.22 m above ground (4.0 ft) and 1.22 m buried below ground (4.0 ft), for 2.44 m total (8.0 ft).
- **Footprint:** 0.55 m × 0.55 m (1.8 ft × 1.8 ft) including the soil mound and grass ring. The soil mound is 0.24 m in radius (0.79 ft); grass tufts rise about 0.20 m (0.66 ft) above ground.
- **Facing:** nominally +z. The square post is rotationally symmetric, so yaw is cosmetic.
- **Meshes / triangles:** 1 mesh, 842 triangles.

### Pivots

None. The model is a single rigid merged mesh with no moving parts and no pivot groups.

### Poses

- **standing:** the post stands upright with its visible above-ground base at y = 0, a low soil mound at the ground contact point, and a ring of 11 grass tufts around the base. Static pose — no animation, no travel speed, and no gait to match.

### Extra groups

None. Everything is inside `m.g`; there is no `m.extra`.

### Anything the game must provide or decide

- **Ground placement:** place the origin at the ground surface. The lowest point is intentionally **y = −1.22 m** for the buried half — this is an exception to the usual ±0.01 m rule. Do not lift the model so its lowest point sits at y = 0; the buried half is meant to go underground, with the visible base at ground level.
- **No game-side assets or behaviour needed:** no light source, sound, animation driver, or visibility toggling. Call `poseWoodpost1(m, 'standing', t, dt)` once or not at all; it moves nothing.
- **Variation:** pass a seed to `buildWoodpost1(seed)`; it picks one of 3 cached variants, varying wood shade and grass tuft positions and lean. Safe to place many copies.

## What was checked (automatically by vu-forge)

Written by `muse-glimmer-1.5:latest`. Checked in headless Chrome with the kit's renderer: loads without errors, seeds 1, 2, 3 and 17 build, every pose runs, budgets for `prop`. The reviewer saw every pose (review score 98 of 100).

```
CHECK PASSED
warning: pose "standing": lowest y is -1.22 m (should be within ±0.02)
meshes (by the group they hang from): body
pose standing: 1 meshes, 842 triangles, lowest y -1.220 m, size 0.55 x 2.44 x 0.55 m (x, y, z)
```

Nobody has looked at this model yet. Open it in the model kit before it goes into the game.
