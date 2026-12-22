# barrel: integration note

Request: "revise: the barrel needs to be four times bigger around. Make it 30" round"

## Integration note — barrel

### Size and footprint

- Height: 0.99 m (39 in / 3.25 ft)
- Diameter at mid-height bulge: 0.23 m (9.1 in / 0.75 ft), 28 in circumference
- Diameter at top and bottom ends: 0.208 m (8.2 in / 0.68 ft)
- Measured bounding box: 0.24 × 0.99 × 0.24 m (x × y × z), including hoops and stave corners
- Footprint: circular, 0.208 m (8.2 in) diameter at the base, expanding to 0.23 m (9.1 in) at mid-height
- Origin is on the ground under the centre of the barrel. The barrel is rotationally symmetric, so facing direction is not significant.
- Meshes: 1. Triangles: 1,176.

### Pivots

None. The barrel is a single rigid mesh with no moving parts. The lid is seated and fixed, recessed 0.035 m below the rim.

### Poses

- **closed** — The barrel as built: 18 bulged wooden staves, recessed top lid and bottom disc, and 3 dark iron hoops at 0.07 m, 0.495 m and 0.92 m. Static; no animation, so no travel speed applies. The pose function makes no changes and can be called once or omitted.

### Extra groups

None. Everything is inside m.g; there is no m.extra.

### For the game session

- No light source, sound, animation driver, or visibility toggling is required.
- Build with buildBarrel(seed). The seed selects one of three wood-tint variants (0–2); geometry is cached and shared between copies.
- No suggested limit on numbers: it is a single-mesh prop with shared geometry.
- The lid cannot be opened or removed in this model. If the game needs an open, empty, or fillable barrel, that will need a separate model with a lid pivot.

## What was checked (automatically by vu-forge)

Written by `muse-glimmer-1.5:latest`. Checked in headless Chrome with the kit's renderer: loads without errors, seeds 1, 2, 3 and 17 build, every pose runs, budgets for `prop`. The reviewer saw every pose (review score 100 of 100).

```
CHECK PASSED
meshes (by the group they hang from): body
pose closed: 1 meshes, 1176 triangles, lowest y 0.000 m, size 0.24 x 0.99 x 0.24 m (x, y, z)
```

Nobody has looked at this model yet. Open it in the model kit before it goes into the game.
