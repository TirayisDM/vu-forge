// A stone water mill: a thatched mill house with a boarded upper floor and a turning wheel on its right side.
// Plot: 8 x 7
// Tags: mill, water, wheel, windmill, sails, turning, machine, workshop, sawmill, forge, smithy, foundry, working
function make(s){
  const h = s.house({
    w:4.6, d:4.8, h:2.8, x:-0.9, z:-0.3, walls:'stone', set:[C.STONE, C.SAND, C.GREY][s.v], ridge:'z',
    upper:{h:1.9, walls:'boards', set:C.OAK, jetty:0.15},
    roof:{shape:'halfhip', cover:'thatch', rise:2.4, over:0.4},
    door:{u:-0.8, w:1.1, set:C.GREEN},
    windows:[['front', 1.2, 1.5], ['front', 0, 3.7, 0.9, 0.9], ['left', -1.2, 1.5], ['left', 1.2, 1.5], ['left', 0, 3.7], ['back', 0, 1.5], ['back', 0, 3.7]]
  });
  s.waterwheel(2.4, 1.75, -0.3, 1.7, 0.9, Math.PI/2);     // its axle points to +x, out of the right wall
  s.box(0.4, 1.7, 0.5, 3.35, 0.85, -0.3, C.GREY);         // the pier that carries the outer end of the axle
  s.beam(V(2.4, 3.75, -3.3), V(2.4, 3.6, -0.6), 0.9, 0.12, C.OAK);      // the trough that brings the water, on two posts
  for(const z of [-3.1, -2.1]) for(const x of [2.0, 2.8]) s.box(0.16, 3.7, 0.16, x, 1.85, z, C.DARK);
  s.sack(-2.6, 0, 2.7); s.sack(-2.2, 0, 2.85); s.sack(-2.45, 0.4, 2.75);
  s.places.beds.push({x:0.4, z:2.15, yaw:0, len:1.4});
  s.places.wood.push({x:-3.25, z:0, yaw:-Math.PI/2, len:1.8});
}
