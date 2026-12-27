// ===== MODEL: windmillStyle =====
// Four more designs of the Dutch windmill on the same 13 m stage: 1 a round whitewashed stone tower with eight jib sails, 2 a shingled mill with a bell-shaped skirt and striped sails, 3 a half-timbered mill on fieldstone with a tiled cap, 4 a tarred mill with a copper dome and shuttered sails. Design 0 is the original. Size: stage 13.0 m across, sails 19 m across, 25.5 m to the top sail tip, the same as the original. Meshes: 6. Triangles: 4,900 to 7,600; 7,300 to 13,200 with a season.
// Pivots: the windmill's own (door, cap, shaft, sails), at the same places; m.yaw turns the cap.
// Poses: working, stopped, winding, joy, mourning, and spring, summer, autumn, winter (working, dressed for the season). Extra groups: none. Needs windmill.js, dressing.js and work-kit.js.
const WINDMILLSTYLE = {
  DESIGNS:['original thatched smock mill', 'whitewashed stone tower, jib sails', 'shingled bell mill, striped sails', 'half-timbered mill, tiled cap', 'tarred mill, copper dome, shuttered sails'],
  // where the seasons go: the ground under the stage and the deck, and the cap, which turns
  SITE(d){ const PI = Math.PI, a = d === 1 ? 4.12 : 4.02, old = [[3.42, 8.2, 0, PI/2], [-3.42, 8.2, 0, -PI/2], [0, 7.4, -3.52, PI], [4.05, 2.6, 0, PI/2], [-4.05, 2.6, 0, -PI/2], [0, 2.6, -4.05, PI]].map(w => [...w, 0.65, 0.85]);
    return [{bare:'winter', pad:{x0:-6.2, x1:6.2, z0:-6.2, z1:6.2}, doors:[{x:0, y:0, z:a+0.08, yaw:0, w:1.1, h:2.1, lift:0.05, hang:[1.55, 2.27]}], windows:(d ? windmillStyleGeos(d).windows : old).filter(w => w[1] < 9.5).map(([x, y, z, yaw, w, h]) => ({x, y, z, yaw, w, h, box:y < 4})),
      wood:[{x:-a, z:0, yaw:-PI/2, len:2.2, h:1.1}], beds:[{x:a, z:0, yaw:PI/2, len:2.4}], spots:[{x:3.7, z:3.6, yaw:0.7}, {x:-3.7, z:3.6, yaw:-0.7}, {x:0, z:-5, yaw:PI}]},
      {into:m => m.cap, pad:{x0:-3, x1:3, z0:-3.6, z1:3.4}, bare:true}]; },
  cache:{}
};
function windmillStyleGeos(design){
  const d = design || 1; if(WINDMILLSTYLE.cache[d]) return WINDMILLSTYLE.cache[d];
  const W = WINDMILL, K = WORKKIT.kit(4100+d), C = K.C, PI = Math.PI, {BASE_R, BASE_H, STAGE, STAGE_R, SMOCK, TOP, R} = W, C8 = Math.cos(PI/8), ap = BASE_R*C8, [DW, DH] = W.DOOR, out = {}, old = windmillGeos(0);
  const TRIM = [null, C.blue, C.white, C.dark, C.white][d], LEAF = [null, C.blue, C.red, C.green, C.blue][d], face = (i, r, y) => [Math.sin((i+0.5)*PI/4)*r, y, Math.cos((i+0.5)*PI/4)*r];
  // ---- the stage every design keeps: deck, rail, and what carries it ----
  const SV = STAGE_R/C8, round = d === 1, deckN = round ? 16 : 8, DECK = d === 4 ? C.grey : C.wood, RAIL = d === 4 ? C.white : d === 3 ? C.oak : C.dark;
  const g8 = new THREE.CylinderGeometry(round ? 6.35 : SV, round ? 6.35 : SV, 0.16, deckN); K.put(g8, K.M4(0, STAGE-0.08, 0, 0, round ? 0 : PI/8), K.mix(DECK));
  const ring = []; for(let i=0;i<16;i++){ const a = i*PI/8, r = round ? 6.2 : i % 2 ? SV-0.12 : STAGE_R-0.1; ring.push([Math.sin(a)*r, Math.cos(a)*r]); }
  ring.forEach(([x, z], i) => { const [u, w] = ring[(i+1) % 16]; K.box(0.11, 1.1, 0.11, x, STAGE+0.55, z, RAIL); for(const h of [0.55, 1.05]) K.beam([x, STAGE+h, z], [u, STAGE+h, w], 0.07, 0.09, RAIL); if(d === 2) K.beam([x, STAGE+0.08, z], [u, STAGE+1.0, w], 0.05, 0.06, RAIL); if(d === 4) for(const q of [0.33, 0.67]) K.box(0.05, 1.0, 0.05, x+(u-x)*q, STAGE+0.5, z+(w-z)*q, RAIL); });
  for(let i=0;i<8;i++){ const a = i*PI/4, s = Math.sin(a), c = Math.cos(a), b = a+PI/8, t = Math.sin(b), e = Math.cos(b);
    if(d === 1){ if(i === 0) continue; K.on(new THREE.Matrix4().makeRotationY(b), () => {}); for(let q=0;q<3;q++) K.on(new THREE.Matrix4().makeRotationY(a), () => K.box(0.45, 0.36, 0.7+q*0.62, 0, STAGE-0.34-(2-q)*0.36, 3.85+(0.7+q*0.62)/2-0.35, C.limestone)); }      // stepped stone corbels
    else if(d === 3){ const x = t*(SV-0.55), z = e*(SV-0.55); K.box(0.26, STAGE-0.4, 0.26, x, (STAGE-0.4)/2+0.2, z, C.oak); K.box(0.5, 0.24, 0.5, x, 0.12, z, C.fieldstone); K.beam([x, STAGE-0.24, z], [t*BASE_R, STAGE-0.24, e*BASE_R], 0.2, 0.2, C.oak); for(const q of [-1, 1]){ const n = b+q*PI/4, X = Math.sin(n)*(SV-0.55), Z = Math.cos(n)*(SV-0.55); K.beam([x, STAGE-1.4, z], [x+(X-x)*0.24, STAGE-0.24, z+(Z-z)*0.24], 0.13, 0.13, C.oak); if(q > 0) K.beam([x, STAGE-0.22, z], [X, STAGE-0.22, Z], 0.18, 0.2, C.oak); } }      // posts down to the ground
    else { K.beam([s*ap, 2.3, c*ap], [s*(STAGE_R-0.4), STAGE-0.16, c*(STAGE_R-0.4)], 0.2, 0.2, d === 4 ? C.white : C.dark); K.beam([s*(STAGE_R-0.25), STAGE-0.25, c*(STAGE_R-0.25)], [s*ap, STAGE-0.25, c*ap], 0.18, 0.18, C.dark); if(d === 2) K.beam([t*BASE_R, 2.3, e*BASE_R], [t*(SV-0.4), STAGE-0.16, e*(SV-0.4)], 0.2, 0.2, C.dark); } }
  // ---- base and tower ----
  const winAt = (a, r, y, tilt, w, h, o) => K.on(new THREE.Matrix4().makeRotationY(a).multiply(K.M4(0, y, r, -tilt)), () => K.window(0, 0, w, h, o));
  const eight = (r0, y0, r1, y1, o) => { for(let i=0;i<8;i++) K.slope(face(i-1, r0, y0), face(i, r0, y0), face(i-1, r1, y1), face(i, r1, y1), o); };
  if(d === 1){ const r = y => 4.12-(4.12-2.5)*y/TOP, prof = [[4.12, 0], [r(TOP), TOP]]; K.drum(0, 0, 18, prof, {course:0.62, pick:y => y < 0.7 ? C.sandstone : K.rr() < 0.13 ? C.limestone : C.limewash}); K.cyl(2.3, 3.95, TOP, 12, 0, TOP/2, 0, C.limestone);
    for(const y of [STAGE+0.02, 10.2, TOP-0.2]) K.cyl(r(y)+0.09, r(y)+0.11, 0.2, 18, 0, y+0.05, 0, C.limestone);
    const tl = Math.atan(1.62/TOP); for(const [a, y] of [[PI/2, 7.6], [-PI/2, 7.6], [PI, 8.4], [PI*0.72, 12.2], [-PI*0.3, 12.4], [PI*0.25, 10.9], [PI/2, 2.4], [-PI/2, 2.4], [PI, 2.4]]) winAt(a, r(y)-0.01, y, tl, 0.55, 0.85, {frame:C.blue, sill:C.limestone});
    K.on(K.M4(0, 0, 3.98), () => { K.box(DW+0.9, DH+0.75, 0.3, 0, (DH+0.75)/2, -0.12, C.limewash); K.arch(0, DW+0.1, DH-0.02, 0.2, 0.12, C.sandstone, 9, 0.42); K.plate([[-DW/2, DH-0.04], [DW/2, DH-0.04], [DW/2*0.7, DH+0.25], [0, DH+0.38], [-DW/2*0.7, DH+0.25]], 0.05, 0.06, C.blue); for(const s of [-1, 1]) K.box(0.26, DH, 0.22, s*(DW/2+0.13), DH/2, 0.0, C.sandstone); }); }
  else {
    const [bs, sk] = {2:[C.brick, C.cedar], 3:[C.fieldstone, C.plaster], 4:[C.bluestone, C.tar]}[d];
    K.drum(0, 0, 8, [[BASE_R, 0], [BASE_R, BASE_H]], {set:bs, course:BASE_H, flat:true, turn:0.5}); K.on(new THREE.Matrix4(), () => { for(let i=0;i<8;i++) K.wall(Math.sin(i*PI/4)*ap, Math.cos(i*PI/4)*ap, i*PI/4, () => { const L = 2*BASE_R*Math.sin(PI/8), n = d === 3 ? 8 : 10, h = (BASE_H-0.3)/n; for(let q=0;q<n;q++) for(const [a, b] of K.spans(L, q*h, q*h+h, i ? [] : [{u:0, w:DW, y0:0, y1:DH}])){ const m = Math.max(1, Math.round((b-a)/(d === 3 ? 0.75 : 0.85))); for(let j=0;j<m;j++){ const w = (b-a)/m, D = 0.025+K.rr()*0.035; K.quad([a+w*j, q*h, D], [a+w*(j+1)-0.02, q*h, D], [a+w*(j+1)-0.02, q*h+h-0.02, D], [a+w*j, q*h+h-0.02, D], bs); } } K.box(L+0.05, 0.28, 0.08, 0, BASE_H-0.16, 0.02, d === 3 ? C.oak : C.white); }); });
    const rs = y => SMOCK[0]+(SMOCK[1]-SMOCK[0])*(y-STAGE)/(TOP-STAGE);
    if(d === 2){ K.cyl(2.3, 3.4, TOP-STAGE, 8, 0, (STAGE+TOP)/2, 0, C.dark, 0, PI/8); const P = [[4.75, STAGE+0.02], [4.05, 6.1], [3.5, 8.4], [3.0, 11.4], [2.46, TOP]]; for(let j=0;j<4;j++) eight(P[j][0], P[j][1], P[j+1][0], P[j+1][1], {set:sk, row:0.72, tile:0.8, th:0.08}); for(let i=0;i<8;i++) for(let j=0;j<4;j++) K.beam(face(i, P[j][0]+0.05, P[j][1]), face(i, P[j+1][0]+0.05, P[j+1][1]), 0.12, 0.12, C.shingle);
      const q = (y => { for(let j=0;j<4;j++) if(y <= P[j+1][1]) return P[j][0]+(P[j+1][0]-P[j][0])*(y-P[j][1])/(P[j+1][1]-P[j][1]); }); for(const [i, y] of [[2, 8.9], [6, 8.9], [4, 8.2], [3, 12], [7, 11.8], [1, 13]]) winAt(i*PI/4, q(y)*C8+0.1, y, 0.16, 0.6, 0.8, {frame:C.white}); }
    if(d === 3){ K.cyl(2.2, 3.55, TOP-STAGE, 8, 0, (STAGE+TOP)/2, 0, C.dark, 0, PI/8); const P = [[3.85, STAGE], [3.42, 8.0], [3.5, 8.02], [2.95, 11.6], [3.05, 11.62], [2.42, TOP]]; for(const j of [0, 2, 4]){ const [r0, y0] = P[j], [r1, y1] = P[j+1]; eight(r0, y0, r1, y1, {set:sk, rows:1, tile:9, th:0.04}); for(let i=0;i<8;i++){ const a = face(i-1, r0+0.06, y0), b = face(i, r0+0.06, y0), c = face(i-1, r1+0.06, y1), e = face(i, r1+0.06, y1), mid = (p, q, t) => p.map((v, k) => v+(q[k]-v)*t); K.beam(b, e, 0.2, 0.2, C.dark); K.beam(mid(a, b, 0), mid(a, b, 1), 0.18, 0.2, C.dark); K.beam(c, e, 0.16, 0.2, C.dark); K.beam(mid(a, b, 0.5), mid(c, e, 0.5), 0.13, 0.1, C.dark); const f = i % 2; K.beam(mid(a, b, f ? 0.04 : 0.5), mid(c, e, f ? 0.5 : 0.04), 0.11, 0.09, C.dark); K.beam(mid(a, b, f ? 0.96 : 0.5), mid(c, e, f ? 0.5 : 0.96), 0.11, 0.09, C.dark); } }
      const q = y => (y < 8 ? 3.85-0.43*(y-STAGE)/3.4 : y < 11.6 ? 3.5-0.55*(y-8)/3.6 : 3.05-0.63*(y-11.6)/3.4)*C8+0.09; for(const [i, y] of [[2, 6.7], [6, 6.7], [4, 6.6], [2, 9.9], [5, 9.9], [7, 9.9], [1, 13.2]]) winAt(i*PI/4, q(y), y, 0.12, 0.62, 0.8, {}); }
    if(d === 4){ K.cyl(2.3, 3.6, TOP-STAGE, 8, 0, (STAGE+TOP)/2, 0, C.tar, 0, PI/8); eight(SMOCK[0], STAGE, SMOCK[1], TOP, {set:sk, row:0.5, tile:3.5, th:0.06}); for(let i=0;i<8;i++) K.beam(face(i, SMOCK[0]+0.06, STAGE), face(i, SMOCK[1]+0.06, TOP), 0.17, 0.17, C.white); for(const y of [STAGE+0.1, 9.8]) for(let i=0;i<8;i++) K.beam(face(i-1, rs(y)+0.08, y), face(i, rs(y)+0.08, y), 0.1, 0.18, C.white);
      for(const [i, y] of [[2, 7.4], [6, 7.4], [4, 7.4], [2, 11.6], [6, 11.6], [0, 12.4], [4, 12]]) winAt(i*PI/4, rs(y)*C8+0.06, y, 0.13, 0.65, 0.95, {frame:C.white}); }
    for(const a of [PI/2, -PI/2, PI]) winAt(a, ap+0.06, 2.3, 0, 0.75, 0.9, {frame:d === 3 ? C.dark : C.white});
    K.on(K.M4(0, 0, ap+0.05), () => K.doorway(0, DW-0.04, DH, {frame:TRIM, z:-0.03, lintel:d === 3 ? C.oak : TRIM}));
  }
  // the door out to the stage, the mill's step, sacks and worn ground
  const sr = d === 1 ? 4.12-1.62*(STAGE+1)/TOP : (d === 2 ? 4.36 : 3.72)*C8; K.on(K.M4(0, STAGE, sr+(d === 2 ? 0.12 : 0.04), d === 2 ? -0.3 : -0.12), () => K.door(0, 0.95, 1.9, {frame:TRIM, set:LEAF}));
  K.box(DW+0.6, 0.12, 0.55, 0, 0.06, ap+0.25, C.limestone); K.put(new THREE.CircleGeometry(1.7, 11), K.M4(0, 0.008, ap+1.35, -PI/2, 0, 0, 1, 0.75), K.mix(C.earth));
  if(d === 1 || d === 3){ K.barrel(1.5, ap+0.35, 0.3, 0.75); K.sack(2.15, 0, ap+0.2); } else for(const [x, z, l] of [[1.35, 0.35, 0], [1.85, 0.25, 0], [1.6, 0.8, 1]]) K.sack(x, 0, ap+z, null, l);
  if(d === 3) K.put(new THREE.CylinderGeometry(0.62, 0.62, 0.2, 14), K.M4(-1.75, 0.6, ap+0.24, PI/2-0.24), C.limestone);      // a spare millstone against the wall
  out.windows = K.windows.slice(); out.body = K.geo(1, [-7.2, 7.2, -6.6, 6.43]);
  // ---- door leaf ----
  K.leaf(DW, DH, LEAF); out.door = K.geo();
  // ---- cap, about the top of the tower; the tail pole and winding wheel come from the original ----
  const top = [null, 2.5, 2.46, 2.42, 2.4][d]; K.cyl(top+0.12, top+0.12, 0.34, d === 1 ? 18 : 8, 0, 0.1, 0, TRIM, 0, PI/8);
  if(d === 1){ K.spire(0, 0, 14, [[2.78, 0.22], [1.55, 1.75], [0.05, 3.0]], {set:C.shingle, row:0.5, tile:0.9}); K.cyl(0.06, 0.09, 0.6, 5, 0, 3.2, 0, C.blue); K.box(0.8, 0.8, 1.5, 0, W.HUB[1]-0.05, 2.1, C.shingle);
    K.beam([0, 0.7, -1.6], [0, 1.9, -3.9], 0.16, 0.16, C.blue); K.beam([0.9, 0.3, -1.9], [0, 1.8, -3.8], 0.1, 0.1, C.blue); K.beam([-0.9, 0.3, -1.9], [0, 1.8, -3.8], 0.1, 0.1, C.blue); K.on(K.M4(0, 1.95, -4.0, 0, PI/2), () => { K.cyl(0.13, 0.13, 0.3, 7, 0, 0, 0, C.iron, PI/2); for(let i=0;i<8;i++) K.on(new THREE.Matrix4().makeRotationZ(i*PI/4), () => K.box(0.34, 1.0, 0.03, 0, 0.72, 0, i % 2 ? C.white : C.blue, 0, 0.5)); }); }       // a fantail turns this cap into the wind
  else { K.keep(old.cap, (x, y, z) => y < -0.12 || z < -3.05); K.box(4.6, 0.3, 5.2, 0, 0.32, 0, TRIM);
    if(d === 2){ const w = 2.5; K.gable(0, 0, w, 5.5, 0.42, 3.0, {set:C.cedar, row:0.55, tile:0.7, verge:C.white, cap:C.white}); for(const s of [-1, 1]) K.on(K.M4(0, 0.4, s*2.55, 0, s > 0 ? 0 : PI), () => K.plate([[-2.3, 0], [2.3, 0], [0, 2.4]], 0.08, 0, C.red)); K.box(0.9, 0.9, 0.5, 0, W.HUB[1], 2.65, C.dark); for(const s of [-1, 1]) K.on(K.M4(s*1.55, 1.35, 0, 0, s*PI/2), () => { K.box(0.8, 0.8, 0.7, 0, 0.1, 0, C.red); K.box(0.5, 0.45, 0.05, 0, 0.12, 0.36, C.pane); K.box(1.0, 0.07, 0.95, 0, 0.56, 0.05, C.cedar, 0.12); }); }
    if(d === 3){ K.hip(0, 0, 4.9, 5.5, 0.42, 2.75, {set:C.tile, row:0.42, tile:0.6, cap:C.tile, ridge:0.9}); K.box(1.1, 1.3, 0.9, 0, 0.95, 2.35, C.dark); for(const s of [-1, 1]) K.rod([0, 2.7, s*0.9], [0, 3.5, s*0.9], 0.06, C.dark, 5, 0.02); }
    if(d === 4){ K.drum(0, 0, 8, [[2.5, 0.4], [2.45, 0.95]], {set:C.white, course:9, turn:0.5}); K.spire(0, 0, 10, [[2.68, 0.9], [2.45, 1.75], [1.75, 2.5], [0.75, 2.95], [0.32, 3.35], [0.04, 4.2]], {set:C.copper, rows:1, tile:1.1, th:0.05}); K.ico(0.14, 0, 4.25, 0, C.brass); K.box(0.95, 0.95, 0.75, 0, W.HUB[1], 2.5, C.white); for(const s of [-1, 1]) K.on(K.M4(s*2.42, 0.95, 0, 0, s*PI/2), () => { K.cyl(0.36, 0.36, 0.3, 9, 0, 0.35, 0, C.white, PI/2); K.cyl(0.25, 0.25, 0.32, 9, 0, 0.35, 0.02, C.pane, PI/2); }); } }
  out.cap = K.geo();
  // ---- sails: hub at the origin, in the xy plane; "cloth" is what the wind pushes, "furled" is shown when the mill rests ----
  const r0 = 1.8, len = R-r0, spin = (n, f) => { for(let i=0;i<n;i++) K.on(new THREE.Matrix4().makeRotationZ(i*PI*2/n), () => f(i)); }, zf = i => (i % 2 ? -0.32 : 0)+0.21, head = () => { K.cyl(0.3, 0.3, 1.0, 8, 0, 0, -0.5, C.iron, PI/2); K.box(0.62, 0.62, 0.8, 0, 0, -0.16, C.iron); };
  if(d === 1){ const L = 9.3; head(); K.rod([0, 0, 0], [0, 0, 2.3], 0.09, C.wood, 6, 0.05); spin(8, () => { K.rod([0, 0.2, 0], [0, L, 0], 0.11, C.wood, 6, 0.06); K.beam([0, L-0.1, 0], [-Math.sin(PI/4)*(L-0.1), Math.cos(PI/4)*(L-0.1), 0], 0.025, 0.025, C.rope); K.beam([0, L-0.4, 0.02], [0, 0, 2.25], 0.025, 0.025, C.rope); }); out.sails = K.geo();
    spin(8, () => { const a = [0.02, 1.9, 0], b = [0.02, L-0.35, 0], c = [Math.sin(PI/4)*(L-0.9)*0.8, Math.cos(PI/4)*(L-0.9)*0.8+1.0, -0.3], m = [(a[0]+b[0]+c[0])/3, (a[1]+b[1]+c[1])/3, -0.42]; for(const [p, q] of [[a, b], [b, c], [c, a]]){ K.tris([...p, ...q, ...m], C.white); K.tris([...q, ...p, ...m], C.canvas); } }); out.cloth = K.geo();
    spin(8, () => K.rod([0.1, 2.0, 0.06], [0.05, L-0.6, 0.06], 0.17, C.canvas, 6, 0.08)); out.furled = K.geo(); }
  else { const STK = d === 2 ? C.white : d === 3 ? C.oak : C.white, tip = d === 2 ? C.red : d === 3 ? C.green : C.blue; head(); K.box(0.32, 2*R+0.2, 0.3, 0, 0, 0, (x, y) => Math.abs(y) > R-1.4 ? tip : STK); K.box(2*R+0.2, 0.32, 0.3, 0, 0, -0.32, x => Math.abs(x) > R-1.4 ? tip : STK);
    const two = d !== 2, a = two ? -1.15 : -0.3, b = two ? 1.15 : 2.15, N = d === 4 ? 13 : 15;
    spin(4, i => { const z = zf(i); for(let j=0;j<=N;j++) K.box(b-a, 0.06, 0.07, (a+b)/2, r0+len*j/N, z, d === 4 ? C.white : C.pale); for(const x of [a, b]) K.box(0.09, len, 0.09, x, r0+len/2, z, tip); if(d === 3) for(const x of [-0.6, 0.6]) K.box(0.05, len, 0.05, x, r0+len/2, z, C.pale); }); out.sails = K.geo();
    if(d === 4){ const shut = (tilt) => spin(4, i => { for(let j=0;j<N;j++) for(const s of [-1, 1]) K.box(0.92, len/N-0.07, 0.03, s*0.64, r0+len*(j+0.5)/N, zf(i)-0.02, C.blue, tilt); }); shut(0.12); out.cloth = K.geo(); shut(1.35); out.furled = K.geo(); }
    else { spin(4, i => { for(let j=0;j<5;j++) K.box(b-a-0.12, len/5-0.01, 0.02, (a+b)/2, r0+len*(j+0.5)/5, zf(i)-0.06, d === 2 && (i+j) % 2 ? C.red : d === 3 ? C.canvas : C.white); }); out.cloth = K.geo(); spin(4, i => K.rod([d === 2 ? 0.34 : 0.3, r0+0.1, zf(i)-0.03], [d === 2 ? 0.34 : 0.3, R-0.3, zf(i)-0.03], 0.14, d === 2 ? C.red : C.canvas, 6, 0.1)); out.furled = K.geo(); } }
  return WINDMILLSTYLE.cache[d] = out;
}
function buildWindmillStyle(seed, design, season){
  const d = WORKKIT.pick(seed, design), m = buildWindmill(seed), S = WORKKIT.swap;
  if(d){ const geo = windmillStyleGeos(d); S(m.g, geo.body); S(m.door, geo.door); S(m.cap, geo.cap); S(m.sails, geo.sails); S(m.cloth, geo.cloth); S(m.furled, geo.furled); }
  return WORKKIT.finish(m, d, WINDMILLSTYLE.DESIGNS, WINDMILLSTYLE.SITE, season);
}
function poseWindmillStyle(m, pose, t, dt){ WORKKIT.pose(m, pose, t, dt, poseWindmill, 'working'); }
