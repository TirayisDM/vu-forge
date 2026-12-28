// ===== MODEL: stoneTower =====
// A round stone tower of two to ten floors with arrow slits, a conical slate roof and a flag. build(seed, floors); four floors if not told. In five conditions from new to ruin. Size: 5 m across, 17 m tall at four floors. Meshes: 2.
// Pivots: g (the middle of the building, on the ground), flag (its pole).
// Poses: new, livedin, weathered, derelict, ruin. Needs farmhouse.js first.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const STONETOWER = FARMHOUSE.make('tower');
function stoneTowerGeos(){ return STONETOWER.geos(); }
function buildStoneTower(seed, floors){ return STONETOWER.build(seed, floors); }
function poseStoneTower(m, pose, t, dt){ STONETOWER.pose(m, pose, t, dt); }
