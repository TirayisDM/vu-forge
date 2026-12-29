# hog: integration note

Request: "Model of a large hog"

# Integration note — hog

## Size and footprint

- Real-world size: 1.75 m long × 0.95 m tall × 0.75 m wide (5.7 × 3.1 × 2.5 ft), a large slaughter-pig / sow scale.
- Standing envelope measured in the kit: about 0.79 m wide × 0.98 m tall × 1.76 m long.
- Ground footprint: about 0.69 m wide × 0.95 m long, from the outer edges of the four hooves. The origin is on the ground under the middle of the body, and the hog faces +z. Its own left is +x.
- 7 meshes, 2,125 triangles. All meshes use the shared chickMat material and cast shadows.

## Pivots

All pivots are children of m.g, under the body pivot pv, except pv itself.

- pv — body centre, at y = 0.68 m in the rest pose. rotation.x pitches the body (positive pitches the nose down); rotation.z rolls the body sideways, used for lie; position.y lifts or lowers the body. rotation.y is locked at 0.
- head — neck base, at (0, 0.04, 0.54) relative to pv, i.e. (0, 0.72, 0.54) in the rest pose. rotation.x pitches the head down, rotation.y yaws it, rotation.z rolls it (used to un-roll the head when lying). In drink the pivot also shifts down and forward.
- legFL — front-left shoulder, at (0.26, −0.06, 0.38) relative to pv. rotation.x swings the leg forward and back; rotation.z splays or folds it sideways. rotation.y is locked at 0.
- legFR — front-right shoulder, at (−0.26, −0.06, 0.38) relative to pv. Same axes as legFL.
- legBL — back-left hip, at (0.28, −0.06, −0.38) relative to pv. Same axes as the front legs; slightly heavier geometry.
- legBR — back-right hip, at (−0.28, −0.06, −0.38) relative to pv. Same axes as the front legs.
- tail — rump, at (0, 0.12, −0.68) relative to pv. rotation.x gives a slight nod and rotation.z wags the curled tail. rotation.y is locked at 0.

buildHog(seed) returns m = {g, pv, head, legFL, legFR, legBL, legBR, tail, seed, k}. Call poseHog(m, pose, t, dt) every frame; transitions between poses are smoothed inside the pose function.

## Poses

- idle — standing, with a slow head sway and a small breathing bob. Stationary.
- walk — four-beat walk, legs staggered a quarter cycle apart, small even stride, slight body pitch and bob. Draw for about 0.43 m/s (1.4 ft/s).
- trot — diagonal pairs (front-left with back-right, then front-right with back-left), much larger stride with a double bob and pitch per cycle. Draw for about 2.1 m/s (6.9 ft/s).
- root — stationary. Body pitched forward and lowered, head down with the snout at ground level, front legs swung forward and back legs braced. Use for ground-rooting behaviour only; it is not a gait.
- lie — rolled onto its side with the belly on the ground, legs folded flat and the head resting on the ground. Stationary.
- drink — body stays upright while the head drops and pushes forward, snout pointing down to about 0.15 m above the ground. Stationary; place a trough or water source in front of the hog.

## Extra groups

None. There are no trailing groups in m.extra and no harness, collar or other detachable parts.

## Anything the game must provide or decide

- No light source, sound, material swap or extra geometry is required. Optional rooting and drinking sounds would fit the root and drink poses.
- The drink pose assumes a trough or water surface roughly 0.15 m above the ground in front of the hog; the snout reaches forward about 0.22 m beyond its rest position.
- The seed is accepted and stored on m, but the current geometry has one pink, mud-flanked variant only — no coat or marking variation yet.
- No special numeric limit is suggested beyond the normal large-creature cap.

## What was checked (automatically by vu-forge)

Written by `muse-glimmer-1.5:latest`. Checked in headless Chrome with the kit's renderer: loads without errors, seeds 1, 2, 3 and 17 build, every pose runs, budgets for `large_creature`. The reviewer saw every pose (review score 88 of 100).

```
CHECK PASSED
warning: pose "root": lowest y is -0.035 m (should be within ±0.02)
meshes (by the group they hang from): pv, head, legFL, legFR, legBL, legBR, tail
pose drink: 7 meshes, 2125 triangles, lowest y -0.005 m, size 0.79 x 0.98 x 1.73 m (x, y, z); moved vs the first pose: head
pose idle: 7 meshes, 2125 triangles, lowest y -0.006 m, size 0.79 x 0.98 x 1.76 m (x, y, z)
pose lie: 7 meshes, 2125 triangles, lowest y -0.001 m, size 0.99 x 0.74 x 1.66 m (x, y, z); moved vs the first pose: pv, head, legFL, legFR, legBL, legBR, tail
pose root: 7 meshes, 2125 triangles, lowest y -0.035 m, size 0.79 x 0.98 x 1.56 m (x, y, z); moved vs the first pose: pv, head, legFL, legFR, legBL, legBR, tail
pose trot: 7 meshes, 2125 triangles, lowest y 0.005 m, size 0.79 x 1.00 x 1.76 m (x, y, z); moved vs the first pose: pv, head, legFL, legFR, legBL, legBR, tail
pose walk: 7 meshes, 2125 triangles, lowest y -0.009 m, size 0.79 x 1.00 x 1.76 m (x, y, z); moved vs the first pose: pv, head, legFL, legFR, legBL, legBR, tail
```

Versions made:
```
version 1: review score 88  <- kept
version 2: review score 74
```

Review issues the model could not fix:
- reply
- CUT OFF: the reply stopped after 13140 tokens because the context (32768 tokens, 19628 of them the request) was full. Thinking counts too. Raise the context size in Settings (49152 fits on 32 GB of VRAM), lower the examples per request, or set thinking to medium.
- review rounds used up; unresolved: grounded / root: lowest y is -0.035 m. Raise the body pivot and/or reduce the head/neck pitch and body pitch in the root pose so the snout and front hooves stay at or above y = -0.01 m, then re-check root from front and side.

Nobody has looked at this model yet. Open it in the model kit before it goes into the game.
