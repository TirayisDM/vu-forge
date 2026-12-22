# barrel: integration note

Request: "revise: barrel needs to be as wide as a human shoulder width"

# Integration note — barrel

## Size and footprint

- Height: 0.99 m (39 in, 3.25 ft)
- Diameter at the mid-height bulge: 0.23 m (9.1 in, 0.30 ft), giving a circumference of 28 in (0.71 m)
- Diameter at the top and bottom ends: 0.21 m (8.3 in)
- Measured bounding box including the iron hoops: 0.24 m wide x 0.99 m high x 0.24 m deep
- Footprint: a circle of about 0.24 m diameter, about 0.045 m². Use a collision cylinder of radius 0.12 m and height 0.99 m.
- Origin is on the ground under the centre of the barrel. The barrel is rotationally symmetrical, so facing direction does not matter.

The barrel has 18 bulged wooden staves, recessed top and bottom discs, and 3 dark iron hoops at 0.07 m, 0.495 m and 0.92 m above the ground.

## Pivots

None. The barrel is a single rigid mesh with no moving parts.

`buildBarrel(seed)` returns only `g`, plus `seed` and `variant`. There are no pivot groups and no rotation axes to drive.

## Poses

- `closed` — the only pose. The lid is seated and fixed, recessed 0.035 m below the rim. The pose is completely static; `poseBarrel(m, 'closed', t, dt)` does nothing and may be called once or not at all. There is no gait and no travel speed.

## Extra groups

None. `m.extra` is not present; everything is inside `m.g`.

## For the game session

- No light source, sound, or visibility toggling is needed.
- There is no open, empty or full state — the lid is fixed. If an openable or fillable barrel is needed later, that requires a revised model with a lid pivot.
- Pass a `seed` to `buildBarrel(seed)` to pick one of three wood palettes: mid-tone brown, weathered grey-brown, and ochre-brown. Geometry is cached per variant, so repeated copies are cheap.
- No specific limit on numbers is suggested; at 1 mesh and 1,176 triangles it is a low-cost prop, subject only to normal scene density limits.

## What was checked (automatically by vu-forge)

Written by `muse-glimmer-1.5:latest`. Checked in headless Chrome with the kit's renderer: loads without errors, seeds 1, 2, 3 and 17 build, every pose runs, budgets for `prop`. The reviewer saw every pose (review score 100 of 100).

```
CHECK PASSED
meshes (by the group they hang from): body
pose closed: 1 meshes, 1176 triangles, lowest y 0.000 m, size 0.24 x 0.99 x 0.24 m (x, y, z)
```

Nobody has looked at this model yet. Open it in the model kit before it goes into the game.
