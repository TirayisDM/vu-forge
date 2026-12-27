// ===== MODEL: cottage =====
// A small square stone cottage under a turf roof: two thirds of the croft. In five conditions from new to ruin. Size: 5.5 x 5 m. Meshes: 1.
// Pivots: g (the middle of the building, on the ground).
// Poses: new, livedin, weathered, derelict, ruin. Needs farmhouse.js first.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const COTTAGE = FARMHOUSE.make('croft2');
function cottageGeos(){ return COTTAGE.geos(); }
function buildCottage(seed, floors){ return COTTAGE.build(seed, floors); }
function poseCottage(m, pose, t, dt){ COTTAGE.pose(m, pose, t, dt); }
