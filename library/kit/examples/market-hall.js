// An open market hall: a stone arcade below, a timbered room above, stalls of goods on the floor.
// Plot: 8 x 7
// Tags: hall, market, arcade, arch, open, stall, guildhall, town, civic, forge, pavilion, exchange, barn
function make(s){
  const paint = [C.GREEN, C.RED, C.BLUE][s.v];
  const h = s.house({
    w:6.6, d:4.8, h:3.0, z:-0.3, walls:'stone', set:C.SAND, foot:0,
    before:F => { for(const u of [-2, 0, 2]){ s.archway(F[0], u, 1.5, 2.6, {fill:false}); s.archway(F[2], u, 1.5, 2.6, {fill:false}); } s.archway(F[1], 0, 1.6, 2.6, {fill:false}); s.archway(F[3], 0, 1.6, 2.6, {fill:false}); },
    upper:{h:2.2, walls:'timber', jetty:0.2},
    roof:{shape:'hip', cover:'tile', rise:2.3},
    windows:[['front', -2, 4.1], ['front', 0, 4.1], ['front', 2, 4.1], ['back', -1.6, 4.1], ['back', 1.6, 4.1], ['left', 0, 4.1], ['right', 0, 4.1]],
    shut:paint
  });
  s.deck(0, -0.3, 6.4, 4.6, 0.08, C.PALE);                // a paved floor
  for(const x of [-2, 2]){ s.box(1.5, 0.08, 0.7, x, 0.85, -0.6, C.PLANK); for(const e of [-0.65, 0.65]) s.box(0.08, 0.8, 0.6, x+e, 0.44, -0.6, C.OAK); s.goods(x, 0.89, -0.6, 0, 1.4, 0.6, [C.RED, C.GOLD, C.CROP]); }
  s.house({w:0.9, d:0.9, h:0.8, y:7.1, z:-0.3, walls:'boards', set:C.WHITE, roof:{shape:'hip', cover:'copper', rise:0.8, over:0.15}});       // the bell turret on the ridge
  s.sign(h.left, 1.6, 2.9, {shape:'shield', set:paint});
  s.barrel(-3.5, 0, 2.7); s.crate(3.4, 0, 2.7, {goods:C.GOLD});
}
