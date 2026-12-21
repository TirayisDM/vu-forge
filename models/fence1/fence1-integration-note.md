# fence1: integration note

Request: "wooden fence. A wooden post approx 8' tall. 4' of the post should be underground. Small grass around the point of contact where the post goes into the ground, about 8" tall.two posts 8' apart using the first design - then two horizontal rails 1 at the bottom about 10" up from the ground and the other about 4" from the top. The horizontal rails should stop just inside the fence post to conceal any gaps."

# Integration note: fence1 — Wooden fence

## Size and footprint

- Overall size: 2.5908 m long × 1.2192 m high × 0.1524 m wide (8.5 × 4 × 0.5 ft).
- Footprint on the ground: 2.5908 m in x by 0.1524 m in z. The origin is on the ground, midway between the two posts, and the model faces +z with the rails running along x.
- Post centres are at x = −1.2192 m and +1.2192 m (8 ft centre-to-centre). Each post is 0.1524 m square (6 in × 6 in), modelled from y = 0 to y = 1.2192 m only — there is no buried portion below the origin.
- Rails are 0.127 m tall (5 in) by 0.04445 m thick (1.75 in). The bottom rail's bottom edge is 0.254 m (10 in) above the ground; the top rail's top edge is 0.1016 m (4 in) below the post tops. Rail ends embed 0.03 m into each post.
- Grass tufts and low mounds at each post base are baked into the same mesh, with bases at y = 0 and heights of about 0.15–0.20 m, kept inside the footprint.
- 1 mesh, 1,020 triangles.

## Pivots

None. The fence is a single rigid mesh in `m.g`; `buildFence1` returns only `g`, `seed`, and `variant`. There are no joint groups and no rotation axes to drive.

## Poses

- **idle** — the fence exactly as built, completely static. No travel speed applies; this is a prop, not a gait.

`poseFence1` accepts any pose name and leaves the fence as built, so calling it with an unexpected name is harmless.

## Extra groups

None. There is no `m.extra`, and nothing trails behind or attaches separately.

## For the game to provide or decide

- Nothing model-side is required: no light source, sound, animation state, or show/hide parts. The seed passed to `buildFence1` selects one of three wood and grass shade variants.
- Place the origin at ground level on reasonably flat ground; the grass tufts sit at y = 0 and will clip or float slightly on uneven terrain.
- Decide bay spacing yourself: each segment is a self-contained 8 ft bay with its own two posts, so simply translating a second segment by the post-centre spacing (2.4384 m) makes its near post coincide exactly with the previous segment's far post. Treat segments as standalone bays, or handle the shared post when tiling.
- No number limit is suggested from the model side; each segment is a single mesh, so the only cost is one draw call per bay.

## What was checked (automatically by vu-forge)

Written by `muse-glimmer-1.5:latest`. Checked in headless Chrome with the kit's renderer: loads without errors, seeds 1, 2, 3 and 17 build, every pose runs, budgets for `prop`. The reviewer saw every pose (review score 100 of 100).

```
CHECK PASSED
meshes (by the group they hang from): body
pose idle: 1 meshes, 1020 triangles, lowest y 0.000 m, size 2.59 x 1.22 x 0.15 m (x, y, z)
```

Versions made:
```
version 1: review score 100  <- kept
version 2: review score 100
```

Nobody has looked at this model yet. Open it in the model kit before it goes into the game.
