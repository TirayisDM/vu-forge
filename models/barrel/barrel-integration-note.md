# barrel: integration note

Request: "revise: barrel needs to be larger circumference. Current circumference times 4"

## Integration note — barrel

- **Real-world size:** 0.99 m tall (39 in / 3 ft 3 in) × 0.23 m diameter at the mid-height bulge (28 in circumference, about 8.9 in diameter), tapering to 0.20 m diameter (7.9 in) at the top and bottom ends. The lid is recessed 0.035 m below the rim. One mesh, 1,176 triangles.
- **Footprint:** Circular, centred on the origin of `m.g`, which sits on the ground. Use a collision / placement radius of 0.125 m (0.25 m across including the iron hoops, per the checker bounding box of 0.25 × 0.99 × 0.25 m); the stave feet themselves are 0.20 m across.
- **Pivots:** None. The barrel is a single rigid mesh — 18 bulged staves in 4 stacked segments each, recessed top and bottom discs, and 3 dark iron hoops (bottom, bulge, top). `buildBarrel(seed)` returns `{ g, seed, variant }`; rotate or move `m.g` itself if the barrel needs to be repositioned. The model is rotationally symmetric, so facing is not significant.
- **Poses:** `closed` only. The lid is seated and fixed, so `poseBarrel(m, 'closed', t, dt)` does nothing and the pose is fully static. There is no gait, so no travel speed applies.
- **Extra groups:** None. There is no `m.extra`; everything is inside `m.g`.
- **Game must provide / decide:** Nothing special — no light source, sound, animation state, or show/hide parts are needed. Three wood palettes (mid-tone brown, weathered grey-brown, ochre-oiled brown) are chosen automatically from the seed, and geometry is cached and shared between copies. Treat it as a static prop. If an open, empty/full, or liquid-level state is wanted later, that needs a new model with a separate lid pivot — this one has no opening.

## What was checked (automatically by vu-forge)

Written by `muse-glimmer-1.5:latest`. Checked in headless Chrome with the kit's renderer: loads without errors, seeds 1, 2, 3 and 17 build, every pose runs, budgets for `prop`. The reviewer saw every pose (review score 100 of 100).

```
CHECK PASSED
meshes (by the group they hang from): body
pose closed: 1 meshes, 1176 triangles, lowest y 0.000 m, size 0.25 x 0.99 x 0.25 m (x, y, z)
```

Nobody has looked at this model yet. Open it in the model kit before it goes into the game.
