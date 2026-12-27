// An eight-sided stone watchtower with a jettied timber lookout, a pointed roof and a flag.
// Plot: 5 x 5
// Tags: tower, watchtower, keep, castle, gate, guard, lookout, stone, spire, round, battlements, defence, beacon
function make(s){
  const stone = [C.STONE, C.GREY, C.SAND][s.v], foot = 4.2, top = 6.6;
  const D = s.drum(0, 0, 8, 2.0, 1.8, 0, foot);           // 8 sides, 2.0 m to its corners at the ground, 1.8 m at the top
  s.door(D.fs[0], 0, 0.9, 2.0, {set:C.OAK});              // openings first, then the stones round them
  for(const i of [2, 4, 6]) s.slit(D.fs[i], 0, 2.2, 1.0);
  D.lay(stone, {ch:0.42, sl:0.75});
  const G = s.ring(0, 0, 8, 2.3);                         // the wider timber storey: eight walls, 2.3 m to its corners
  for(const f of G) for(const u of [-0.7, 0.7]) s.beam(s.at(f, u, foot-0.7, -0.45), s.at(f, u, foot, -0.05), 0.13, 0.13, C.DARK);
  s.prism(s.ringPts(0, 0, 8, 2.32), foot-0.05, foot+0.14, C.DARK);
  G.forEach((f, i) => { if(i%2 === 0) s.window(f, 0, foot+1.35, 0.85, 0.85, {box:i === 0}); s.timber(f, foot+0.1, top, 2, {fill:C.PLASTER, brace:false}); });
  s.prism(s.ringPts(0, 0, 8, 2.2), foot+0.1, top, C.CORE);
  s.spire(0, 0, 8, 2.6, top-0.05, 9.4, 0.4, 0.5, 0.055, [C.SLATE, C.TILE, C.SHINGLE][s.v]);
  s.flag(0, 9.3, 0, 1.6, C.RED, C.GOLD);
  s.barrel(2.0, 0, 1.6);
  for(const i of [1, 7]) s.places.beds.push({x:D.fs[i].x, z:D.fs[i].z, yaw:D.fs[i].yaw, len:1.1});
}
