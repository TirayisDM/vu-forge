// ===== MODEL: wellStyle =====
// Four more designs of the village well on the same plot: 1 a square ashlar curb under a hipped slate roof, 2 fieldstone with two standing slabs and a thatched cone, 3 a log crib with a turf roof, 4 an eight-sided carved curb with a wrought-iron arch and no roof. Design 0 is the original. Windlass, crank, rope and bucket are the original's own, in the same place. Size: 1.9 x 1.7 m; 2.6 to 2.9 m tall. Meshes: 3. Triangles: 1,900 to 2,600.
// Pivots: the well's own (windlass, bucket).
// Poses: idle, raise, lower, and spring, summer, autumn, winter (idle, dressed for the season). Extra groups: none. Needs well.js, dressing.js and work-kit.js.
const WELLSTYLE = {
  DESIGNS:['original shingled well', 'square ashlar, slate roof', 'standing slabs, thatched cone', 'log crib, turf roof', 'carved curb, iron arch'],
  PLOT:[-0.95, 0.95, -0.85, 0.85],
  // where the seasons go: along the front and the back of the curb; whoever winds stands at the x+ side
  SITE(d){ return [{pad:{x0:-0.95, x1:0.95, z0:-0.85, z1:0.85}, keep:[[-0.6, 0.6, -0.6, 0.6]], doors:[{x:0, y:0, z:d === 0 ? 0.74 : 0.8, yaw:0, w:0.7, h:0.36, pots:false}], beds:[{x:0, z:-0.75, yaw:Math.PI, len:1.2}], sides:d === 4 ? [] : [['z+', 1.2, 2.3, d === 2 ? -0.3 : -0.8, d === 2 ? 0.3 : 0.8], ['z-', 1.2, 2.3, d === 2 ? -0.3 : -0.8, d === 2 ? 0.3 : 0.8]], turf:d === 3}]; },
  cache:{}
};
function wellStyleGeos(design){
  const d = design || 1; if(WELLSTYLE.cache[d]) return WELLSTYLE.cache[d];
  const {R_OUT, R_IN, POST_X:PX, AXLE_Y:AY} = WELL, K = WORKKIT.kit(2900+d), C = K.C, PI = Math.PI, S4 = [[1, 1], [1, -1], [-1, -1], [-1, 1]], WATER = K.hex('#2e4a44', '#27423c'), n0 = d === 4 ? 8 : 14;
  K.cyl(R_IN+0.1, R_IN+0.1, 0.02, n0, 0, 0.27, 0, K.mix(WATER), 0, d === 4 ? PI/8 : 0); K.rod([0, 0.05, 0], [0, AY-0.085, 0], 0.012, C.rope, 5); K.cyl(0.02, 0.02, 0.04, 5, 0, AY-0.1, 0, C.rope);
  // stones round a ring, each course turned half a stone
  const ring = (r, y, h, n, t, set, turn, rough) => { for(let i=0;i<n;i++){ const a = (i+(turn || 0))/n*PI*2, q = r-t/2-K.rr()*(rough || 0); K.box(2*r*Math.tan(PI/n)-0.012, h-0.012, t, Math.sin(a)*q, y+h/2, Math.cos(a)*q, set, 0, a, (K.rr()-0.5)*(rough || 0)); } };
  const bearing = (s, set) => { K.box(0.05, 0.16, 0.16, s*(PX-0.055), AY, 0, set); };
  if(d === 1){ const w = 0.74; for(const [x, z, yaw] of [[0, w, 0], [w, 0, PI/2], [0, -w, PI], [-w, 0, -PI/2]]) K.wall(x, z, yaw, () => K.stone(w*2, 0.46, 0.18, {set:C.limestone, course:0.23, len:0.42, rough:0.012})); for(const s of [-1, 1]){ K.box(w*2+0.1, 0.09, 0.27, 0, 0.5, s*(w-0.085), C.sandstone); K.box(0.27, 0.09, w*2-0.44, s*(w-0.085), 0.5, 0, C.sandstone); }
    for(const [a, b] of S4) K.box(0.1, 1.5, 0.1, a*PX, 1.25, b*0.62, C.oak); for(const s of [-1, 1]){ K.box(0.09, 0.12, 1.24, s*PX, AY-0.13, 0, C.oak); K.box(0.1, 0.1, 1.5, s*PX, 1.99, 0, C.oak); K.box(1.5, 0.1, 0.1, 0, 1.99, s*0.62, C.oak); bearing(s, C.dark); for(const e of [-1, 1]) K.beam([s*PX, 1.68, e*0.62], [s*(PX-0.28), 1.96, e*0.62], 0.05, 0.06, C.oak); }
    K.hip(0, 0, 1.84, 1.62, 1.98, 2.66, {set:C.slate, row:0.24, tile:0.28, th:0.03, cap:C.lead}); K.ico(0.07, 0, 2.8, 0, C.brass, 1, 1.3, 1); }
  if(d === 2){ for(let c=0;c<3;c++) ring(R_OUT, c*0.14, 0.145, 11, 0.21, C.fieldstone, c*0.5, 0.04); ring(R_OUT+0.03, 0.42, 0.08, 10, 0.26, C.edge, 0.2, 0.01);
    for(const s of [-1, 1]){ K.on(K.M4(s*0.57, 0, 0, 0, s*PI/2), () => K.plate([[-0.24, 0], [0.24, 0], [0.22, 0.9], [0.18, 1.6], [0.13, 1.98], [-0.12, 1.98], [-0.19, 1.5], [-0.23, 0.8]], 0.13, 0.065, C.fieldstone)); bearing(s, C.iron); } K.box(1.5, 0.1, 0.12, 0, 1.95, 0, C.oak); K.box(0.12, 0.09, 1.4, 0, 2.02, 0, C.oak); for(let i=0;i<8;i++){ const a = (i+0.5)/8*PI*2; K.rod([Math.sin(a)*0.8, 1.9, Math.cos(a)*0.76], [0, 2.62, 0], 0.025, C.oak, 5); }
    K.on(K.M4(0, 0, 0, 0, 0, 0, 1.02, 1, 0.92), () => K.spire(0, 0, 10, [[0.9, 1.88], [0.5, 2.36], [0.08, 2.8]], {set:C.thatch, row:0.2, tile:0.3, th:0.07, under:C.dark})); K.cyl(0.1, 0.13, 0.16, 8, 0, 2.82, 0, C.thatch); K.torus(0.12, 0.02, 8, 0, 2.8, 0, C.rope, PI/2); }
  if(d === 3){ const w = 0.68, r = 0.075; for(let c=0;c<4;c++) for(const s of [-1, 1]){ K.cyl(r, r, 1.5, 7, 0, r+c*0.13, s*w, C.log, 0, 0, PI/2); K.cyl(r, r, 1.5, 7, s*w, r+0.065+c*0.13, 0, C.log, PI/2); } for(const s of [-1, 1]) K.box(1.3, 0.35, 0.03, 0, 0.2, s*0.6, C.dark);
    for(const s of [-1, 1]){ for(const e of [-1, 1]) K.rod([s*PX, 0.05, e*0.66], [s*PX, 2.02, e*0.02], 0.045, C.log, 6, 0.04); K.box(0.07, 0.14, 0.42, s*(PX-0.02), AY-0.03, 0, C.log); K.cyl(0.05, 0.05, 1.5, 6, s*0.0+0, 1.93, s*0.7, C.log, 0, 0, PI/2); K.rod([s*PX, 1.6, 0.1], [s*PX, 1.92, 0.7], 0.03, C.log, 5); K.rod([s*PX, 1.6, -0.1], [s*PX, 1.92, -0.7], 0.03, C.log, 5); K.box(0.07, 0.42, 0.07, s*PX, 2.15, 0, C.log); }
    K.cyl(0.05, 0.05, 1.8, 6, 0, 2.38, 0, C.log, 0, 0, PI/2); K.gable(0, 0, 0.82, 1.78, 1.93, 2.45, {set:C.turf, row:0.32, tile:0.36, th:0.1, along:'x', verge:C.log, cap:C.turf}); }
  if(d === 4){ ring(0.84, 0, 0.12, 8, 0.36, C.bluestone, 0.5); ring(0.75, 0.12, 0.34, 8, 0.19, C.limestone, 0.5); ring(0.8, 0.46, 0.1, 8, 0.27, C.limestone, 0.5); for(let i=0;i<8;i++){ const a = (i+0.5)/8*PI*2, q = 0.755; K.box(0.34, 0.2, 0.02, Math.sin(a)*q, 0.29, Math.cos(a)*q, C.sandstone, 0, a); K.on(K.M4(Math.sin(a)*(q+0.014), 0.29, Math.cos(a)*(q+0.014), 0, a), () => K.cyl(0.07, 0.07, 0.015, i % 2 ? 6 : 4, 0, 0, 0, i % 2 ? C.crystal : C.brass, PI/2)); }
    for(const s of [-1, 1]){ K.box(0.055, 1.3, 0.055, s*PX, 1.2, 0, C.iron); K.box(0.14, 0.05, 0.14, s*PX, 0.58, 0, C.iron); K.torus(0.09, 0.022, 9, s*PX, AY, 0, C.brass, 0, PI/2); for(const e of [-1, 1]) K.rod([s*PX, 1.1, 0], [s*PX, 0.57, e*0.3], 0.016, C.iron, 5); }
    const A = i => { const a = PI*i/12; return [Math.cos(a)*PX, 1.85+Math.sin(a)*0.52, 0]; }; for(let i=0;i<12;i++) K.rod(A(i), A(i+1), 0.026, C.iron, 6); for(const s of [-1, 1]){ K.torus(0.11, 0.014, 9, s*0.38, 2.04, 0, C.iron); K.torus(0.07, 0.012, 8, s*0.2, 2.2, 0, C.iron); K.ico(0.045, s*PX, 1.88, 0, C.brass); } K.cyl(0.0, 0.05, 0.22, 6, 0, 2.5, 0, C.brass); K.ico(0.05, 0, 2.4, 0, C.brass); K.torus(0.05, 0.014, 7, 0, 2.31, 0, C.iron); K.lantern(0, 2.05, 0, 0.001); }
  return WELLSTYLE.cache[d] = {body:K.geo(1, WELLSTYLE.PLOT)};
}
function buildWellStyle(seed, design, season){ const d = WORKKIT.pick(seed, design), m = buildWell(seed); if(d) WORKKIT.swap(m.g, wellStyleGeos(d).body); return WORKKIT.finish(m, d, WELLSTYLE.DESIGNS, WELLSTYLE.SITE, season); }
function poseWellStyle(m, pose, t, dt){ WORKKIT.pose(m, pose, t, dt, poseWell, 'idle'); }
