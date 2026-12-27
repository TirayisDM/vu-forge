// ===== MODEL: foundryStyle =====
// Four more designs of the stone foundry on the same raised yard: 1 a timber hall with a vented ridge, 2 brick arcades under a tiled roof, 3 an iron-ribbed barrel roof of copper, 4 whitewashed piers under two slate roofs with an open gap between them. Design 0 is the original. Every design keeps the 15 x 30 ft plan, the 4 ft walls with 10 ft or more of open air above, one short side open and the doors on the other; the furnace, bed, bellows, hearth, tools and bays are the original's own. Size: building 4.57 x 9.14 m, yard 7.62 x 18.29 m, stack 7.6 m. Meshes: 20. Triangles: 12,500 to 16,500 with everything showing.
// Pivots: the foundry's own (roof, doors, bellows, flame, flow, pigs, ash, smoke, haze, flakes); hide roof to see inside.
// Poses: working, tapping, idle, cold, closed, state, and spring, summer, autumn, winter (working, dressed for the season). Extra groups: none. Needs foundry.js, dressing.js and work-kit.js.
const FOUNDRYSTYLE = {
  DESIGNS:['original shed roof', 'timber hall, vented ridge', 'brick arcades, tiled roof', 'copper barrel roof', 'whitewashed piers, two slate roofs'],
  HAZE:[0, 3.95, 4.15, 4.05, 4.55],                                            // where the haze rolls out under the eave, m above the floor
  // where the seasons go: the yard outside the walls, on its own level; the ways to the ash heap, the fuel and the ingots stay clear
  SITE(d){ const PI = Math.PI;
    return [{lift:0.3, on:m => [...m.g.children.filter(q => q.isMesh), m.roof.children[0]], pad:{x0:-3.75, x1:3.75, z0:-9.05, z1:9.05}, doors:[{x:-0.9, y:0, z:-4.62, yaw:PI, w:1.6, h:2.7}],
      wood:[{x:2.42, z:-2.2, yaw:PI/2, len:2.4, h:1.0}], beds:[{x:-2.42, z:1.8, yaw:-PI/2, len:2.6}, {x:-2.42, z:-2.0, yaw:-PI/2, len:2.6}, {x:2.42, z:2.2, yaw:PI/2, len:2.4}], spots:[{x:2.7, z:-6.6, yaw:2.6}, {x:-3.0, z:-6.8, yaw:-2.6}, {x:2.6, z:-8.3, yaw:PI}], sides:[['x-', 3.3, 5.2, -4.4, 4.4]]}]; },
  cache:{}
};
function foundryStyleGeos(design, drop){
  const d = design || 1, key = d+'_'+(drop || 0); if(FOUNDRYSTYLE.cache[key]) return FOUNDRYSTYLE.cache[key];
  const F = FOUNDRY, K = WORKKIT.kit(4300+d), C = K.C, PI = Math.PI, W = F.W, L = F.L, Y = F.FLOOR, T = F.T, D = F.DOOR, FU = F.FURNACE, h = W/2, e = L/2, old = foundryGeos(drop || 0), out = {}, LOW = F.WALL;
  // the yard and everything that stands in it, without the walls
  K.keep(old.base, (x, y, z) => !(y > Y+0.03 && Math.abs(x) < h+0.12 && Math.abs(z) < e+0.12 && (Math.abs(x) > h-T-0.02 || z < -e+T+0.03)));
  const sooty = (s, x, z) => K.dim(s, 1-0.35*Math.max(0, 1-Math.hypot(x-FU.x, z-FU.z)/3.2)), sides = f => { for(const s of [-1, 1]) K.wall(s*h, 0, s*PI/2, () => f(s), Y); };
  const low = (set, o) => sides(() => { K.stone(L, LOW-0.13, T, Object.assign({set, course:0.36}, o)); K.on(K.M4(0, LOW-0.13, -T/2, PI/2), () => {}); for(let i=0;i<9;i++) K.box(L/9-0.02, 0.13, T+0.1, -e+L/9*(i+0.5), LOW-0.065, -T/2, (o && o.cope) || C.edge); }), Zs = [-e+0.27, -1.45, 1.45, e-0.27];
  const back = (kind, top, o) => K.wall(0, -e, PI, () => { K[kind](W, 4, T, Object.assign({holes:[{u:-D.x, w:D.w, y0:0, y1:D.h}], top:u => top(-u)}, o)); for(const s of [-1, 1]) K.box(0.12, D.h, 0.34, -D.x+s*(D.w/2-0.05), D.h/2, -T/2, C.dark); K.box(D.w+0.55, 0.28, T+0.1, -D.x, D.h+0.05, -T/2, (o && o.lintel) || C.dark); K.box(D.w, 0.05, T+0.3, -D.x, 0.025, -T/2, C.edge); }, Y);
  const flash = (y, set) => K.box(1.12, 0.3, 1.12, FU.x, Y+y, FU.z, set || C.lead);
  if(d === 1){ low(C.fieldstone, {rough:0.08}); for(const s of [-1, 1]) for(const z of Zs){ const x = s*(h-T/2); K.box(0.3, 4.55-LOW, 0.3, x, Y+(4.55+LOW)/2, z, sooty(C.oak, x, z)); K.box(0.46, 0.1, 0.46, x, Y+LOW+0.05, z, C.edge); }
    const g = x => 4.6+1.85*(1-Math.abs(x)/h); back('boards', x => Math.min(6.4, g(x)-0.05), {set:C.wood, w:0.3, back:C.dark}); out.base = K.geo();
    const pl = Y+4.55, rg = Y+6.45; for(const s of [-1, 1]){ K.box(0.26, 0.24, L+0.5, s*(h-T/2), pl+0.02, 0, C.oak); for(const z of Zs.slice(1)) for(const q of [-1, 1]) K.beam([s*(h-T/2), pl-0.75, z], [s*(h-T/2), pl-0.05, z+q*(z > 4 && q > 0 ? 0.4 : 0.7)], 0.12, 0.12, C.oak); }
    for(const z of Zs.slice(1)){ K.beam([-h+T/2, pl+0.1, z], [h-T/2, pl+0.1, z], 0.2, 0.24, C.oak); K.beam([0, pl+0.1, z], [0, rg-0.1, z], 0.16, 0.16, C.oak); for(const s of [-1, 1]){ K.beam([s*(h+0.1), pl, z], [0, rg-0.08, z], 0.14, 0.14, C.oak); K.beam([0, pl+0.3, z], [s*1.1, pl+0.95, z], 0.11, 0.11, C.oak); } }
    K.gable(0, 0.05, h+0.55, L+0.9, Y+4.18, rg, {set:C.cedar, row:0.44, tile:0.5}); K.gable(0, 0.9, 0.62, 4.6, rg+0.42, rg+0.88, {set:C.cedar, row:0.4, tile:0.5}); for(let i=0;i<8;i++) for(const s of [-1, 1]) K.box(0.08, 0.6, 0.12, s*0.42, rg+0.2, -1.2+i*0.6, C.dark); flash(5.78); out.roof = K.geo(); }
  if(d === 2){ const br = {set:C.brick, course:0.3, len:0.6, rough:0.02, core:C.mortar, quoin:C.limestone}; low(C.brick, {course:0.3, len:0.6, rough:0.02, cope:C.limestone}); const top = 5.05, r = 1.16, sp = 3.2;
    sides(() => { for(const z of Zs){ K.box(0.52, sp-LOW, T+0.04, z, (sp+LOW)/2, -T/2, C.brick); for(let k=0;k<6;k++) K.box(0.55, 0.27, T+0.07, z, LOW+0.17+k*0.33, -T/2, C.brick); K.box(0.64, 0.14, T+0.14, z, sp+0.02, -T/2, C.limestone); }
      const mids = [(Zs[0]+Zs[1])/2, 0, (Zs[2]+Zs[3])/2], P = [[-e, sp]]; const holes = mids.map(m => Array.from({length:13}, (_, i) => { const a = PI*i/12; return [m+Math.cos(a)*r, sp+0.02+Math.sin(a)*r*1.02]; })); K.plate([[-e, sp], [e, sp], [e, top], [-e, top]], T, 0, C.brick, holes.map(q => q.map(p => [p[0], Math.max(sp+0.01, p[1])]))); for(const m of mids) K.arch(m, r*2, sp+0.05, T+0.06, 0.03, C.limestone, 11); for(let k=0;k<2;k++) for(let i=0;i<14;i++) K.box(L/14-0.02, 0.2, 0.06, -e+L/14*(i+0.5), top-0.12-k*0.24, 0.01, C.brick); });
    const g = x => top+1.45*(1-Math.abs(x)/h); back('stone', x => g(x)+0.02, Object.assign({}, br, {lintel:C.limestone})); K.wall(0, -e, PI, () => { K.cyl(0.42, 0.42, 0.1, 12, 0, 5.3, 0.01, C.limestone, PI/2); K.cyl(0.3, 0.3, 0.12, 12, 0, 5.3, 0.01, C.pane, PI/2); }, Y); out.base = K.geo();
    for(const z of Zs.slice(1)){ K.beam([-h+0.1, Y+top-0.12, z], [h-0.1, Y+top-0.12, z], 0.2, 0.26, C.dark); K.beam([0, Y+top, z], [0, Y+top+1.35, z], 0.15, 0.15, C.dark); for(const s of [-1, 1]) K.beam([s*h, Y+top-0.02, z], [0, Y+top+1.42, z], 0.13, 0.15, C.dark); }
    K.gable(0, 0.1, h+0.42, L+0.55, Y+top-0.12, Y+top+1.55, {set:C.tile, row:0.4, tile:0.42, cap:C.tile}); flash(5.98); out.roof = K.geo(); }
  if(d === 3){ low(C.bluestone, {rough:0.03, cope:C.lead}); for(const s of [-1, 1]) for(const z of [-e+0.27, -2.2, 0, 2.2, e-0.27]){ const x = s*(h-T/2); K.cyl(0.11, 0.13, 4.6-LOW, 8, x, Y+(4.6+LOW)/2, z, C.iron); K.cyl(0.2, 0.22, 0.16, 8, x, Y+LOW+0.08, z, C.iron); K.cyl(0.2, 0.13, 0.18, 8, x, Y+4.5, z, C.iron); for(const q of [-1, 1]) if(Math.abs(z+q*0.6) < e) K.beam([x, Y+4.0, z], [x, Y+4.55, z+q*0.55], 0.06, 0.06, C.iron); }
    const N = 10, R = [h+0.4, 1.75], arc = i => { const a = PI*i/N; return [-Math.cos(a)*R[0], Y+4.45+Math.sin(a)*R[1]]; }, g = x => 4.45+R[1]*Math.sqrt(Math.max(0, 1-(x/R[0])**2)); back('stone', x => g(x)-0.06, {set:C.bluestone, quoin:C.limestone, rough:0.03, lintel:C.limestone}); out.base = K.geo();
    const z0 = -e-0.35, z1 = e+0.45; for(let i=0;i<N;i++){ const [x0, y0] = arc(i), [x1, y1] = arc(i+1), left = i < N/2; if(left) K.slope([x0, y0, z0], [x0, y0, z1], [x1, y1, z0], [x1, y1, z1], {set:C.copper, rows:1, tile:1.0, th:0.05, under:C.iron}); else K.slope([x1, y1, z1], [x1, y1, z0], [x0, y0, z1], [x0, y0, z0], {set:C.copper, rows:1, tile:1.0, th:0.05, under:C.iron});
      for(const z of [z0+0.05, -2.2, 0, 2.2, z1-0.05]) K.beam([x0, y0-0.05, z], [x1, y1-0.05, z], 0.1, 0.14, C.iron); for(const z of [-3.6, -1.2, 1.2, 3.6]) K.beam([x0, y0+0.07, z], [x1, y1+0.07, z], 0.07, 0.05, C.copper); }
    for(const s of [-1, 1]) K.box(0.18, 0.2, L+0.6, s*(h-T/2), Y+4.68, 0, C.iron); for(const z of [-2.2, 0, 2.2, z1-0.05]) K.beam([-h, Y+4.62, z], [h, Y+4.62, z], 0.05, 0.05, C.iron); K.box(0.7, 0.35, 5, 0, Y+6.28, 1.3, C.copper); K.box(0.9, 0.08, 5.2, 0, Y+6.48, 1.3, C.copper); flash(5.98, C.copper); out.roof = K.geo(); }
  if(d === 4){ low(C.limewash, {set:C.limewash, cope:C.slate}); const hi = 5.55; for(const s of [-1, 1]) for(const z of Zs){ const x = s*(h-T/2), top = s < 0 ? 4.5 : 5.0, n = 9; for(let i=0;i<n;i++) K.box(0.48-(i % 2)*0.04, (top-LOW)/n-0.015, 0.54-(i % 2)*0.04, x, Y+LOW+(top-LOW)*(i+0.5)/n, z, sooty(C.limewash, x, z)); }
    back('stone', x => x < 0.12 ? 4.55+(x+h)*0.24 : 6.3-(x-0.12)*0.52, {set:C.limewash, quoin:C.stone}); out.base = K.geo();
    for(const z of Zs.slice(1)){ K.beam([-h+0.2, Y+4.5, z], [h-0.2, Y+4.5, z], 0.2, 0.24, C.dark); K.beam([0, Y+4.5, z], [0, Y+6.35, z], 0.18, 0.18, C.dark); K.beam([0, Y+5.0, z], [1.5, Y+5.45, z], 0.11, 0.11, C.dark); K.beam([0, Y+6.28, z], [h+0.2, Y+5.05, z], 0.14, 0.14, C.dark); K.beam([-h-0.2, Y+4.42, z], [0, Y+5.02, z], 0.14, 0.14, C.dark); }
    for(const [x, y] of [[0, 5.0], [0, 6.35], [-h+0.2, 4.56], [h-0.2, 5.08]]) K.box(0.2, 0.18, L+0.5, x, Y+y, 0, C.dark); for(let i=0;i<9;i++) K.box(0.05, 1.2, 0.05, 0, Y+5.65, -e+0.4+i*(L-0.8)/8, C.dark);
    const z0 = -e-0.35, z1 = e+0.45, o = {set:C.slate, row:0.4, tile:0.5}; K.slope([-h-0.5, Y+4.42, z0], [-h-0.5, Y+4.42, z1], [0.05, Y+5.2, z0], [0.05, Y+5.2, z1], o); K.slope([h+0.5, Y+5.0, z1], [h+0.5, Y+5.0, z0], [-0.45, Y+6.62, z1], [-0.45, Y+6.62, z0], o); K.box(0.14, 0.12, z1-z0, -0.45, Y+6.64, (z0+z1)/2, C.lead); flash(5.92); out.roof = K.geo(); }
  const lw = D.w/2-0.06; K.on(K.M4(0, 0.03, 0), () => K.leaf(lw, D.h-0.12, [null, C.wood, C.green, C.iron, C.blue][d], {strap:d === 3 ? C.brass : C.iron})); out.leaf = K.geo();
  return FOUNDRYSTYLE.cache[key] = out;
}
// opts.drop: as buildFoundry
function buildFoundryStyle(seed, design, season, opts){
  const d = WORKKIT.pick(seed, design), m = buildFoundry(seed, opts), S = WORKKIT.swap, F = FOUNDRY;
  if(d){ const geo = foundryStyleGeos(d, Math.max(0, (opts && opts.drop) || 0)); S(m.g, geo.base); S(m.roof, geo.roof); for(const q of m.doors) S(q, geo.leaf); }
  return WORKKIT.finish(m, d, FOUNDRYSTYLE.DESIGNS, FOUNDRYSTYLE.SITE, season);
}
function poseFoundryStyle(m, pose, t, dt){
  WORKKIT.pose(m, pose, t, dt, poseFoundry, 'working');
  if(m.design){ const h = FOUNDRYSTYLE.HAZE[m.design], y = FOUNDRY.FLOOR; for(const q of m.haze) q.position.y = y+h+Math.max(0, q.position.x-2.8)*1.1; }
}
