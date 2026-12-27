// ===== MODEL: croft =====
// A long, low stone croft under a turf roof held by weighted ropes, with a squat chimney on one gable. In five conditions from new to ruin. Size: 9 x 4.6 m. Meshes: 1.
// Pivots: g (the middle of the building, on the ground).
// Poses: new, livedin, weathered, derelict, ruin. Needs farmhouse.js first.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const CROFT = FARMHOUSE.make('croft');
function croftGeos(){ return CROFT.geos(); }
function buildCroft(seed, floors){ return CROFT.build(seed, floors); }
function poseCroft(m, pose, t, dt){ CROFT.pose(m, pose, t, dt); }
