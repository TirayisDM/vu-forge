// ===== MODEL: shop =====
// A village shop with a counter of goods under an awning and a sign over the street. In five conditions from new to ruin. Size: 6 x 8 m. Meshes: 1.
// Pivots: g (the middle of the building, on the ground).
// Poses: new, livedin, weathered, derelict, ruin. Needs farmhouse.js first.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const SHOP = FARMHOUSE.make('shop', 'Shop');
function shopGeos(){ return SHOP.geos(); }
function buildShop(seed, floors){ return SHOP.build(seed, floors); }
function poseShop(m, pose, t, dt){ SHOP.pose(m, pose, t, dt); }
