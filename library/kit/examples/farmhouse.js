// A two-storey timber-framed farmhouse with a stone chimney, a dormer and a lean-to porch.
// Plot: 8.6 x 6.6
// Tags: house, home, farmhouse, cottage, timber, jettied, upper, dormer, shutters, inn, tavern, hall
function make(s){
  const paint = [C.BLUE, C.GREEN, C.RED][s.v];
  const h = s.house({
    w:6.4, d:4.2, h:2.55, z:-0.5, walls:'timber', trim:C.DARK, foot:0.45,
    upper:{h:2.1, walls:'timber', jetty:0.22},
    roof:{shape:'gable', cover:'tile', rise:2.3, over:0.4},
    door:{u:-0.6, set:paint},
    windows:[['front', 1.6, 1.5, 0.9, 0.9], ['front', -2.3, 1.5], ['front', -2.1, 3.7], ['front', 0, 3.7], ['front', 2.1, 3.7],
             ['right', 0, 3.7], ['left', 0, 1.5], ['back', -1.6, 1.5], ['back', 1.6, 1.5], ['back', 0, 3.7], ['right', 0, 5.6, 0.6, 0.7]],
    shut:paint
  });
  s.chimney(-2.2, -1.2, {set:C.STONE});
  s.dormer(h, 'front', 0.9, {w:1.3});
  s.porch(h.front, {u:-0.6, w:2.0, d:1.0, h:2.45, drop:0.3, cover:'shingle'});     // over the door, below the upper storey
  s.barrel(3.6, 0, 1.2);
  s.places.wood.push({x:3.25, z:-0.8, yaw:Math.PI/2, len:1.8, h:1.1});
}
