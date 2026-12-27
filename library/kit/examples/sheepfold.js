// A fenced yard with a gate, an open-fronted shed, a trough and a hay rack.
// Plot: 10 x 12
// Tags: pen, paddock, fence, yard, farm, sheep, horse, stable, shed, barn, garden, graveyard, gate, field
function make(s){
  const wood = [C.WOOD, C.GREYWOOD, C.WHITE][s.v], x = 4.8, z = 5.8;
  s.fence([[-0.9, z], [-x, z], [-x, -z], [x, -z], [x, z], [0.9, z]], 'rails', {wood});     // round the yard, leaving the gateway open
  s.gate(-0.85, z, 1.7, 1.2, 'bars', wood);
  s.shed({x:0, z:-4.2, w:6, d:2.8, h:2.7, h2:2.0, roof:'lean', walls:'boards', set:C.OAK, roofSet:C.SHINGLE, posts:[-2.8, 0, 2.8], front:[[1.2, 2.9]]});
  s.patch(-1.2, -1.9, 2.4, 1.2, C.STRAW);
  s.patch(0, 4.2, 1.4, 1.4, C.MUD);
  s.trough(3.6, 1.5, Math.PI/2, 1.8, 'wood');
  s.hayRack(-3.6, 1.0, Math.PI/2, 1.8);
  s.tree(-3.6, 4.4, 3.6, 1.2, 'leaf');
  s.barrel(3.6, 0, -2.2);
  s.places.wood.push({x:-3.15, z:-4.2, yaw:-Math.PI/2, len:1.8});
  s.places.spots.push({x:2.8, z:4.6, yaw:0}, {x:-2.2, z:4.8, yaw:0});
}
