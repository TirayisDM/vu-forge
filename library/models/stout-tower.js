// ===== MODEL: stoutTower =====
// A stout round keep with a battlemented roof deck, a hatch and a flag. build(seed, floors) takes one to three; two if not told. In five conditions from new to ruin. Size: 7.4 m across, 7 m tall. Meshes: 2.
// Pivots: g (the middle of the building, on the ground), flag (its pole).
// Poses: new, livedin, weathered, derelict, ruin. Needs farmhouse.js first.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const STOUTTOWER = FARMHOUSE.make('keep');
function stoutTowerGeos(){ return STOUTTOWER.geos(); }
function buildStoutTower(seed, floors){ return STOUTTOWER.build(seed, floors); }
function poseStoutTower(m, pose, t, dt){ STOUTTOWER.pose(m, pose, t, dt); }
