# barrel: integration note

Request: "a wooden barrel 39" tall and 28" in circumference. The barrel should be made of wooden slats. Minor color variations of dark and mid-tone browns."

# Barrel — integration note

## Size and footprint

- Height: 0.99 m (39 in / 3.25 ft), origin on the ground under the centre of the base.
- Diameter at the mid-height bulge: 0.226 m (8.9 in / 0.74 ft), giving the specified 28 in circumference.
- Diameter at the top and bottom ends: 0.196 m (7.7 in / 0.64 ft).
- Footprint: a circle 0.196 m across (about 0.030 m²), set by the stave feet. Use a collision radius of 0.098 m at ground level, or 0.113 m if a single conservative radius is preferred.
- The barrel is rotationally symmetric, so facing direction is not significant.
- One mesh, about 1,176 triangles. Geometry is cached and shared, with three wood palettes selected by seed.

## Pivots

None. The barrel is a single rigid mesh in `m.g`, including the staves, recessed top lid, recessed bottom disc, and three iron hoops at 0.07 m, 0.495 m, and 0.92 m. There are no joints and no rotation axes to drive.

## Poses

- **closed** — the only pose. The lid is seated and fixed, recessed 0.035 m below the rim. The pose function makes no changes and is static, so there is no gait and no travel speed.

## Extra groups

None. Everything is inside `m.g`; there is no `m.extra`.

## Game-side responsibilities

- Nothing special is required: no light source, sound, animation, or per-frame pose updates beyond calling `poseBarrel(m, 'closed', t, dt)` once if desired.
- `buildBarrel(seed)` returns `{ g, seed, variant }`. The seed only selects one of three wood palettes.
- The lid cannot be opened and no contents are shown. If the game later needs an open, empty, or filled barrel, that will require a separate model variant with a lid pivot and contents.
- No suggested limit on numbers; the shared cached geometry makes repeated copies cheap.

## What was checked (automatically by vu-forge)

Written by `muse-glimmer-1.5:latest`. Checked in headless Chrome with the kit's renderer: loads without errors, seeds 1, 2, 3 and 17 build, every pose runs, budgets for `prop`. The reviewer saw every pose (review score 100 of 100).

```
CHECK PASSED
meshes (by the group they hang from): body
pose closed: 1 meshes, 1176 triangles, lowest y 0.000 m, size 0.23 x 0.99 x 0.23 m (x, y, z)
```

Versions made:
```
version 1: review score 100  <- kept
version 2: review score 100
```

Nobody has looked at this model yet. Open it in the model kit before it goes into the game.
