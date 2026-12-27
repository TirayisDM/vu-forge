// ===== MODEL: watchtower =====
// A slim watchtower of two floors with arrow slits and a slate cone roof. In five conditions from new to ruin. Size: 3.5 m across, 9.5 m tall. Meshes: 1.
// Pivots: g (the middle of the building, on the ground).
// Poses: new, livedin, weathered, derelict, ruin. Needs farmhouse.js first.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const WATCHTOWER = FARMHOUSE.make('watch');
function watchtowerGeos(){ return WATCHTOWER.geos(); }
function buildWatchtower(seed, floors){ return WATCHTOWER.build(seed, floors); }
function poseWatchtower(m, pose, t, dt){ WATCHTOWER.pose(m, pose, t, dt); }
