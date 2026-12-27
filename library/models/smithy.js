// ===== MODEL: smithy =====
// A blacksmith's smithy: an open working bay with hearth, bellows, anvil and quench barrel, and a charcoal lean-to. In five conditions from new to ruin. Size: 9.5 x 7 m. Meshes: 1.
// Pivots: g (the middle of the building, on the ground).
// Poses: new, livedin, weathered, derelict, ruin. Needs farmhouse.js first.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const SMITHY = FARMHOUSE.make('smithy', 'Smithy');
function smithyGeos(){ return SMITHY.geos(); }
function buildSmithy(seed, floors){ return SMITHY.build(seed, floors); }
function poseSmithy(m, pose, t, dt){ SMITHY.pose(m, pose, t, dt); }
