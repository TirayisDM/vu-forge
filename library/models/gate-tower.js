// ===== MODEL: gateTower =====
// A gate: a small two-man tower with a plank gate hung from it, closing on a timber latch post. In five conditions from new to ruin. Size: 8 m wide, 9.5 m tall. Meshes: 1.
// Pivots: g (the middle of the building, on the ground).
// Poses: new, livedin, weathered, derelict, ruin. Needs farmhouse.js first.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const GATETOWER = FARMHOUSE.make('gate');
function gateTowerGeos(){ return GATETOWER.geos(); }
function buildGateTower(seed, floors){ return GATETOWER.build(seed, floors); }
function poseGateTower(m, pose, t, dt){ GATETOWER.pose(m, pose, t, dt); }
