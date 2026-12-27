// ===== MODEL: untgar =====
// Unt'gar: the deep miners and traders of the Mountains of Tirayis, a Hågenfolk sub-species. Short, broad and heavily muscled; slate skin with faint mineral veins, a heavy brow, broad nose, pointed ears, large bright green or blue eyes, long braided hair and beards.
// Six figures on one rig: elder (bare chest, great braided beard, rune discs), warrior (mail, plate shoulder, bearded axe, round shield), guard (engraved plate, polearm), trader (leather coat, gold discs, pack), miner (harness, pick, crystal lamp), spear (woman in breastplate and mail, short spear).
// Size: 1.22 to 1.52 m tall (4 to 5 ft), set per figure; at 1.37 m (4.5 ft) 0.84 to 0.98 m across the arms without a shield or polearm (2.8 to 3.2 ft). Meshes: 9 (elder) to 11 (warrior). Triangles: 1,952 to 2,780 by figure.
// Pivots: pv (whole body, pivoting at the feet), legs[0..1] (L, R hips), torso (waist: hunch and twist), head (base of neck), arms[0..1] (L, R shoulders), fore[0..1] (L, R elbows).
// Sockets: sock.handL, sock.handR (grip in each fist), sock.back (weapon slung across the back), sock.pack, sock.shield (left forearm), sock.ground, sock.ground2 (where dropped gear lies, in m.g).
// Poses: stand, walk, run, talk, sense, song, watch, ready, attack, dead (UNTGAR.POSES lists the ones each figure is meant for). Extra groups: none.
const UNTGAR = {
  BASE:1.40, HIP:0.52, ARM:0.25,                                                                       // modelled height, hip height, length of each half of the arm, m; g.scale = height / BASE
  ROLES:['elder', 'warrior', 'guard', 'trader', 'miner', 'spear'],
  POSES:{elder:['stand', 'walk', 'run', 'talk', 'song', 'sense', 'dead'], warrior:['stand', 'walk', 'run', 'ready', 'attack', 'talk', 'song', 'sense', 'dead'], guard:['stand', 'watch', 'walk', 'run', 'ready', 'attack', 'song', 'sense', 'dead'],
    trader:['stand', 'walk', 'run', 'talk', 'song', 'sense', 'dead'], miner:['stand', 'walk', 'run', 'attack', 'ready', 'talk', 'song', 'sense', 'dead'], spear:['stand', 'walk', 'run', 'ready', 'attack', 'talk', 'song', 'sense', 'dead']},
  SKIN:[['#6f877b', '#687f73', '#778f83'], ['#5e6a79', '#576371', '#667282'], ['#3d4654', '#38414e', '#434c5b'], ['#7b7f72', '#74786b', '#838778'], ['#5a463a', '#534035', '#614d40'], ['#cf9f80', '#c69677', '#d6a788']],   // green-grey, slate blue, coal, stone grey, deep umber, fair (the spearwoman's portrait)
  SKINS:['green-grey', 'slate blue', 'coal', 'stone grey', 'deep umber', 'fair'],
  HAIR:[['#8b8f95', '#7a7e85', '#9b9fa4'], ['#d9d6cc', '#cbc8bd', '#e3e0d7'], ['#2b2b2e', '#242427', '#343437'], ['#8f7452', '#836a4a', '#9b805d'], ['#7a4a2c', '#6e4226', '#865434'], ['#6d6660', '#625b56', '#79726b']],   // silver, white, black, light brown, auburn, dark grey
  HAIRS:['silver', 'white', 'black', 'light brown', 'auburn', 'dark grey'],
  EYE:[['#08b81e', 3], ['#0f5cea', 3.4]],                                                        // green, blue: vertex colours above 1, so the eyes read brighter than anything lit beside them on the shared material
  PORTRAIT:{elder:[0, 0, 0], warrior:[1, 5, 0], guard:[2, 1, 1], trader:[3, 3, 0], miner:[1, 2, 1], spear:[5, 4, 0]},          // skin, hair, eyes as painted
  GAIT:{walk:[0.36, 1.15], run:[0.6, 1.9]},                                                          // hip swing (rad), strides per second; speed = 4 * HIP * sin(swing) * hz * scale
  STRIKE:{warrior:[1.3, 0.55], guard:[1.7, 0.56], miner:[1.5, 0.55], spear:[1.1, 0.45]},           // attack loop: seconds, and the point in it (0 to 1) where the blow lands
  cache:{}
};
function untgarGeos(role, skin, hair, eye, woman){
  const key = [role, skin, hair, eye, woman].join('_'); if(UNTGAR.cache[key]) return UNTGAR.cache[key];
  const U = UNTGAR, S = a => a.map(col), SK = S(U.SKIN[skin]), HR = S(U.HAIR[hair]), mul = (a, f) => a.map(c => c.clone().multiplyScalar(f));
  const DK = mul(SK, 0.62), VEIN = mul(SK, 1.28), HD = mul(HR, 0.55), EYE = skin === 5 ? S(['#e6e0d4']) : mul(S([U.EYE[eye][0]]), U.EYE[eye][1]), IRIS = skin === 5 ? S(['#4f6f56']) : S(['#07120b']), SOCK = mul(SK, 0.3), LIP = skin === 5 ? S(['#a8604f']) : mul(SK, 0.75);
  const LE = S(['#6b3f2a', '#613825', '#754731']), LD = S(['#3f2a1e', '#37241a', '#483124']), COAT = S(['#77492c', '#6c4127', '#825233']), CLOTH = S(['#46526a', '#3f4a60', '#4d5a73']), GREY = S(['#5d6066', '#54575d', '#676a70']), RED = S(['#8e3a2c']);
  const MAIL = S(['#7b8086', '#4c5156', '#62676d', '#8b9096']), STEEL = S(['#7d8288', '#71767d', '#898e94']), PLATE = S(['#5c5a58', '#524f4e', '#676462']), TRIM = S(['#a59c8a', '#978e7d']), GOLD = S(['#d0a040', '#bb8d35']), GEM = mul(S(['#1f9a62']), 1.5), RUNE = mul(S(['#58b4ff']), 2.2), CRYS = mul(S(['#59e6d2', '#7af0e0']), 1.9);
  const CREAM = S(['#d4c8b0', '#c8bba2', '#ddd2bc']), TAN = S(['#8f7656', '#846c4e', '#9a8160']), FUR = S(['#8c8278', '#7c7269', '#9b9187']), WOOD = S(['#6b4a2e', '#5f4128', '#775335']), PANT = S(['#4a4440', '#423c39', '#524c47']), BOOT = S(['#3a2a20', '#33251c', '#423026']), BLUE = S(['#2f4f86', '#294677', '#365993']);
  const rr = mulberry(4421+U.ROLES.indexOf(role)*61+skin*7+hair*13+eye*3+(woman ? 101 : 0));
  const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x || 0, y || 0, z || 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
  const merge = parts => {
    const pos = [], cl = [];
    for(const [g0, m, pick] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; if(m) g.applyMatrix4(m); const Q = g.attributes.position;
      for(let i=0;i<Q.count;i+=3){
        const set = typeof pick === 'function' ? pick((Q.getX(i)+Q.getX(i+1)+Q.getX(i+2))/3, (Q.getY(i)+Q.getY(i+1)+Q.getY(i+2))/3, (Q.getZ(i)+Q.getZ(i+1)+Q.getZ(i+2))/3) : pick, c = set[(rr()*set.length)|0];
        for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); }
      }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); out.userData.shared = true; return out;
  };
  const raw = p => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return g; };
  const box = (a, b, c) => new THREE.BoxGeometry(a, b, c), ico = (r, d) => new THREE.IcosahedronGeometry(r, d || 0), cone = (r, h, n) => new THREE.ConeGeometry(r, h, n), cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n);
  // loft: a skin over stacked rings [y, half width, half depth, z offset, x offset], listed bottom to top; closed at both ends
  const loft = (R, n, sq) => { const P = [], v = (r, i) => { const a = i/n*Math.PI*2+Math.PI/n, s = Math.sin(a), c = Math.cos(a), e = sq || 1; return [(r[4] || 0)+Math.sign(s)*Math.pow(Math.abs(s), e)*r[1], r[0], (r[3] || 0)+Math.sign(c)*Math.pow(Math.abs(c), e)*r[2]]; };
    for(let j=0;j<R.length-1;j++) for(let i=0;i<n;i++){ const a = v(R[j], i), b = v(R[j], i+1), c = v(R[j+1], i+1), d = v(R[j+1], i); P.push(...a, ...b, ...c, ...a, ...c, ...d); }
    const lo = R[0], hi = R[R.length-1]; for(let i=0;i<n;i++){ P.push(...v(lo, i+1), ...v(lo, i), lo[4] || 0, lo[0], lo[3] || 0, ...v(hi, i), ...v(hi, i+1), hi[4] || 0, hi[0], hi[3] || 0); }
    return raw(P); };
  // at: the ring of a profile at height y. band: a strap that hugs a profile, rising across the body by slope
  const at = (R, y) => { let i = 0; while(i < R.length-2 && y > R[i+1][0]) i++; const a = R[i], b = R[i+1], f = Math.max(0, Math.min(1, (y-a[0])/(b[0]-a[0]))); return [y, a[1]+(b[1]-a[1])*f, a[2]+(b[2]-a[2])*f, (a[3] || 0)+((b[3] || 0)-(a[3] || 0))*f]; };
  const band = (R, y0, slope, w, out, n, sq) => { const P = [], v = (i, top) => { const a = i/n*Math.PI*2, s = Math.sin(a), c = Math.cos(a), e = sq || 1, sx = Math.sign(s)*Math.pow(Math.abs(s), e), y = y0+sx*slope+(top ? w/2 : -w/2), r = at(R, y); return [sx*(r[1]+out), y, r[3]+Math.sign(c)*Math.pow(Math.abs(c), e)*(r[2]+out)]; };
    for(let i=0;i<n;i++){ const a = v(i, 0), b = v(i+1, 0), c = v(i+1, 1), d = v(i, 1); P.push(...a, ...b, ...c, ...a, ...c, ...d); } return raw(P); };
  // patch: a panel laid on the front of the chest, half-width a at the bottom and b at the top
  const patch = (y0, y1, a, b, o, nx, ny) => { const P = [], v = (i, j) => { const y = y0+(y1-y0)*j/ny, r = at(TP, y), x = (i/nx*2-1)*(a+(b-a)*j/ny); return [x, y, r[3]+r[2]*Math.pow(1-Math.pow(Math.min(1, Math.abs(x/r[1])), 2/SQ), SQ/2)+o]; };
    for(let j=0;j<ny;j++) for(let i=0;i<nx;i++){ const p = v(i, j), q = v(i+1, j), c = v(i+1, j+1), d = v(i, j+1); P.push(...p, ...q, ...c, ...p, ...c, ...d); } return raw(P); };
  // braid: a plait from one point down to another, pinched at each turn, with a bound end and a loose tuft
  const braid = (a, b, r, k, bow) => { const R = [], n = k*2; for(let i=0;i<=n;i++){ const f = i/n, w = i === 0 ? 0.15 : i === 1 ? 0.6 : i === 2 ? 0.62 : i === n ? 0.8 : (i % 2 ? 1 : 0.66)*(1-0.25*(1-f)); R.push([b[1]+(a[1]-b[1])*f, r*w, r*w*0.85, b[2]+(a[2]-b[2])*f+(bow || 0)*Math.sin(f*Math.PI), b[0]+(a[0]-b[0])*f]); } return loft(R, 4); };
  const plait = (a, b, r, k, tie, bow, set) => { const y1 = b[1]+(a[1]-b[1])*2.5/(k*2), y0 = b[1]+(a[1]-b[1])*1.4/(k*2), H = set || HR, D = set ? mul(set, 0.7) : HD; return [braid(a, b, r, k, bow), null, (x, y) => y < y1 && y > y0 ? tie : (Math.floor((y-b[1])/(a[1]-b[1])*k*2) % 2 ? H : D)]; };
  // plate: a flat shape cut from sheet metal; points are [along the haft, across it], thickness is across the blade
  const plate = (pts, th) => { const s = new THREE.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const g = new THREE.ExtrudeGeometry(s, {depth:th, bevelEnabled:false}); g.applyMatrix4(M4(th/2, 0, 0, 0, -Math.PI/2)); return g; };
  const disc = (x, y, z, r, rim, face, ry) => [[cyl(r, r, 0.018, 8), M4(x, y, z, Math.PI/2, 0, ry || 0), rim], [cyl(r*0.72, r*0.72, 0.024, 6), M4(x, y, z, Math.PI/2, 0, ry || 0), face]];
  // faint veins of ore under the skin
  const vein = (x, y, z) => skin === 5 ? SK : Math.sin(y*31+Math.sin(x*17+z*9)*2.4+z*13) > 0.93 ? VEIN : SK;
  const E = role === 'elder', W = role === 'warrior', G = role === 'guard', T = role === 'trader', N = role === 'miner', F = role === 'spear', out = {}, w = woman ? 0.88 : 1;
  // ---- torso: origin at the waist; a barrel of a chest on a thick waist ----
  const TP = [[-0.05, 0.205*w, 0.165], [0.06, 0.225*w, 0.185, 0.008], [0.17, 0.25*w, 0.19, 0.008], [0.28, 0.285*w, 0.2, 0.006+(woman ? 0.014 : 0)], [0.38, 0.295*w, 0.185, 0], [0.46, 0.25*w, 0.15, -0.008], [0.53, 0.13, 0.11, -0.005], [0.57, 0.085, 0.085, 0]];
  const TS = []; for(let i=0;i<TP.length-1;i++) TS.push(TP[i], at(TP, (TP[i][0]+TP[i+1][0])/2)); TS.push(TP[TP.length-1]);
  const RD = W ? TS : TP, SQ = 0.85, front = (y, o) => { const r = at(TP, y); return r[3]+r[2]+(o || 0); };
  const skinT = E ? (x, y, z) => z > 0 && y > 0.24 && y < 0.27 ? DK : vein(x, y, z)
    : W ? (x, y) => y > 0.5 ? S(['#9a9fa5', '#6b7076']) : MAIL
    : G ? (x, y, z) => y > 0.52 ? MAIL : PLATE
    : T ? (x, y, z) => y > 0.53 ? SK : COAT
    : N ? (x, y, z) => y > 0.5 ? vein(x, y, z) : GREY
    : (x, y, z) => y > 0.46 ? CREAM : y > 0.05 ? S(['#54585e', '#4c5056', '#5d6167']) : MAIL;
  const tor = [[loft(RD, W ? 12 : 10, SQ), null, skinT]];
  if(!G) tor.push([ico(0.105), M4(0.17*w, 0.46, -0.03, 0, 0, -0.4, 1.35, 0.7, 1), E ? vein : W ? MAIL : T ? COAT : N ? GREY : MAIL], [ico(0.105), M4(-0.17*w, 0.46, -0.03, 0, 0, 0.4, 1.35, 0.7, 1), E ? vein : W ? MAIL : T ? COAT : N ? GREY : LE]);   // the slope of the shoulders
  if(E){
    tor.push([box(0.17, 0.05, 0.04), M4(-0.105, 0.31, 0.185, -0.15, -0.25, 0.06), SK], [box(0.17, 0.05, 0.04), M4(0.105, 0.31, 0.185, -0.15, 0.25, -0.06), SK]);   // chest
    tor.push([band(TP, 0.27, 0.2, 0.05, 0.012, 12, SQ), null, LE], [band(TP, 0.27, -0.2, 0.05, 0.016, 12, SQ), null, LE]);                                          // crossed harness
    // the great beard: a cascade over the chest, bound at the belly, its tuft hanging past the belt
    tor.push([loft([[0.1, 0.045, 0.03, front(0.1, 0.045)], [0.135, 0.078, 0.045, front(0.14, 0.045)], [0.165, 0.056, 0.036, front(0.17, 0.045)], [0.21, 0.105, 0.055, front(0.21, 0.045)], [0.245, 0.08, 0.045, front(0.24, 0.042)], [0.3, 0.145, 0.065, front(0.3, 0.035)], [0.36, 0.165, 0.07, front(0.36, 0.03)], [0.46, 0.165, 0.08, front(0.44, 0.02)], [0.56, 0.13, 0.08, 0.13]], 9), null, (x, y, z) => rr() < 0.72 ? HR : HD],
      [cyl(0.043, 0.043, 0.045, 7), M4(0, 0.09, front(0.09, 0.05)), LE], [loft([[-0.06, 0.008, 0.008, front(0, 0.07)], [-0.01, 0.048, 0.034, front(0, 0.06)], [0.07, 0.032, 0.028, front(0.07, 0.05)]], 6), null, HR]);
  }
  if(W){
    tor.push([band(TP, 0.25, 0.2, 0.06, 0.014, 12, SQ), null, LE]); for(const x of [-0.13, -0.05, 0.03, 0.11]) tor.push([box(0.018, 0.018, 0.014), M4(x, 0.25+x*0.72, front(0.25+x*0.72, 0.016)), STEEL]);
    tor.push(plait([0.1, 0.55, 0.13], [0.12, 0.12, front(0.14, 0.035)], 0.034, 6, LE, 0.05), plait([-0.1, 0.55, 0.13], [-0.12, 0.12, front(0.14, 0.035)], 0.034, 6, LE, 0.05));
  }
  if(G){
    tor.push([band(TP, 0.12, 0, 0.03, 0.008, 10, SQ), null, TRIM], [band(TP, 0.21, 0, 0.018, 0.008, 10, SQ), null, TRIM]);
    tor.push([loft([[0.44, 0.17, 0.13], [0.52, 0.14, 0.13], [0.565, 0.13, 0.125]], 8), null, (x, y) => y > 0.52 ? TRIM : PLATE], [box(0.2, 0.1, 0.02), M4(0, 0.32, front(0.32, 0.004)), PLATE], ...disc(0, 0.32, front(0.32, 0.015), 0.042, TRIM, PLATE));   // gorget and engraved boss
    tor.push(plait([0.02, 0.54, 0.15], [0.05, 0.05, front(0.06, 0.04)], 0.042, 8, TRIM, 0.045));                                                                              // one long white braid
    tor.push([loft([[-0.33, 0.24, 0.012, -0.24], [0.1, 0.22, 0.014, -0.225], [0.46, 0.18, 0.014, -0.17]], 8, 0.5), null, BLUE]);                                                   // cloak
  }
  if(T){
    const VY = woman ? 0.43 : 0.3, VW = woman ? 0.105 : 0.09;
    tor.push([patch(0.1, VY, 0.03, VW, 0.004, 2, 3), null, TAN], [patch(VY, 0.52, VW, 0.12, 0.004, 4, 3), null, vein]);                                                       // open collar over a shirt
    for(const s of [1, -1]){ tor.push([box(0.045, 0.3, 0.025), M4(s*0.115, 0.29, front(0.29, -0.012), -0.08, s*0.25, -s*0.32), LD]);                                                         // lapels
      tor.push(plait([s*0.13, 0.57, 0.08], [s*0.13, 0.14, front(0.15, 0.03)], 0.032, 6, GOLD, 0.05)); for(const y of [0.42, 0.29]) tor.push([cyl(0.022, 0.022, 0.014, 7), M4(s*0.13, y, (f => 0.08+(front(0.15, 0.03)-0.08)*f+0.05*Math.sin(f*Math.PI)+0.03)((0.57-y)/0.43), Math.PI/2), GOLD]); }
    if(!woman) tor.push([loft([[0.2, 0.01, 0.01, front(0.2, 0.05)], [0.25, 0.035, 0.028, front(0.25, 0.05)], [0.33, 0.026, 0.026, front(0.33, 0.05)]], 6), null, HR]);
    tor.push([ico(0.034, 0), M4(0, 0.35, front(0.35, 0.05), 0, 0, 0, 1, 1.25, 0.6), GOLD], [ico(0.024, 1), M4(0, 0.35, front(0.35, 0.063), 0, 0, 0, 1, 1.25, 0.7), GEM]);           // green stone clasp
  }
  if(N){
    tor.push([patch(-0.02, 0.35, 0.15, 0.13, 0.016, 4, 3), null, LE]);                                                                                                        // bib of the apron
    for(const s of [1, -1]) tor.push([box(0.045, 0.2, 0.02), M4(s*0.115, 0.415, front(0.4, -0.012), -0.42, 0, s*0.08), LE], [box(0.04, 0.42, 0.02), M4(s*0.1, 0.27, -at(TP, 0.27)[2]-0.005, 0.03, 0, -s*0.15), LE], [box(0.03, 0.03, 0.02), M4(s*0.12, 0.345, front(0.345, 0.006)), GOLD]);
    tor.push([box(0.15, 0.09, 0.03), M4(0, 0.17, front(0.17, 0.005)), LD], [box(0.012, 0.07, 0.012), M4(-0.03, 0.23, front(0.2, 0.012)), STEEL], [box(0.012, 0.06, 0.012), M4(0.03, 0.225, front(0.2, 0.012)), WOOD]);     // tool pocket
    if(!woman) tor.push(plait([0, 0.55, 0.15], [0, 0.22, front(0.24, 0.035)], 0.045, 5, LE, 0.035));
  }
  if(F){
    tor.push([band(TP, 0.06, 0, 0.022, 0.006, 10, SQ), null, STEEL]);
    tor.push([loft([[0.45, 0.17, 0.15, 0.01], [0.5, 0.16, 0.15, 0.015], [0.55, 0.11, 0.11, 0.01], [0.6, 0.085, 0.085, 0.0]], 9), null, CREAM], [cone(0.09, 0.13, 4), M4(0, 0.42, front(0.42, 0.0), Math.PI-0.2, 0, 0, 1, 1, 0.35), CREAM]);   // scarf
    tor.push([box(0.028, 0.028, 0.014), M4(0.09, 0.3, front(0.3, -0.004), 0, 0.2, Math.PI/4), GOLD], [cone(0.012, 0.035, 4), M4(0.09, 0.268, front(0.27, -0.002), Math.PI), GOLD]);                                                      // gold badge
  }
  if(woman) tor.push(plait([0.08, 0.63, -0.04], [0.13, 0.2, front(0.22, 0.03)], 0.04, 6, F ? GOLD : LE, 0.055));                                                                 // braid over the left shoulder
  out.torso = merge(tor);
  // ---- hips: belt, skirt or kilt, and what hangs from the belt; stays with the legs when the body bends ----
  const HP = (len, fl) => [[-len, 0.215*w+fl, 0.18+fl], [-0.08, 0.225*w+fl*0.3, 0.185+fl*0.3], [0.0, 0.225*w, 0.182], [0.035, 0.22*w, 0.18]], hp = [];
  const stripe = (x, y, z) => { const a = Math.atan2(x, z); return Math.abs(Math.sin(a*2.5)) < 0.16 ? RED : Math.sin(a*2.5) > 0 ? CLOTH : GREY; };
  if(E) hp.push([loft(HP(0.34, 0.035), 16), null, stripe]); else if(W || F) hp.push([loft([[-0.22, 0.245*w, 0.205], [-0.15, 0.24*w, 0.2], ...HP(0.09, 0.01).slice(1)], 12), null, MAIL]);
  else if(G) hp.push([loft(HP(0.13, 0.02), 10), null, MAIL], ...[-1, 1].map(s => [box(0.15, 0.22, 0.025), M4(s*0.13, -0.12, 0.185, -0.1, s*0.45, 0), PLATE]), [box(0.13, 0.3, 0.02), M4(0, -0.16, 0.205, -0.05), BLUE]);
  else if(T) hp.push([loft(HP(0.32, 0.03), 12), null, (x, y, z) => z > 0.08 && Math.abs(x) < 0.06 ? PANT : COAT]); else hp.push([loft(HP(0.12, 0.0), 10), null, PANT], [box(0.26, 0.25, 0.02), M4(0, -0.13, 0.195, -0.06), LE]);
  hp.push([band([[-0.1, 0.225*w, 0.186], [0.1, 0.225*w, 0.186]], 0.005, 0, 0.055, 0.012, 14), null, E ? RED.concat(LE) : LE]);
  if(E) hp.push(...disc(-0.1, -0.02, 0.21, 0.066, LD, TRIM), ...[0, 1, 2].map(i => [box(0.1, 0.008, 0.008), M4(-0.1, -0.02, 0.224, 0, 0, i*Math.PI/3), LD]), ...disc(-0.17, -0.1, 0.185, 0.034, LE, TRIM), [box(0.03, 0.2, 0.014), M4(0.0, -0.13, 0.225, -0.08), RED],
    [ico(0.042, 1), M4(0.12, -0.1, 0.205), STEEL], [box(0.012, 0.08, 0.012), M4(0.12, -0.035, 0.205), STEEL], [box(0.09, 0.11, 0.05), M4(0.21, -0.07, 0.12, 0, 0.9), RED], [cyl(0.018, 0.018, 0.13, 6), M4(-0.235, -0.08, 0.06), LE]);
  if(W) hp.push([ico(0.045, 1), M4(0, 0, 0.19, 0, 0, 0, 1, 1, 0.6), STEEL], [box(0.08, 0.09, 0.05), M4(-0.2, -0.06, 0.12, 0, -0.9), LE]);
  if(G) hp.push(...disc(0, 0.0, 0.2, 0.034, TRIM, PLATE));
  if(T) hp.push([box(0.06, 0.045, 0.02), M4(0, 0.005, 0.2), GOLD], [ico(0.05, 0), M4(0.17, -0.06, 0.17, 0, 0, 0, 1, 1.15, 0.8), LE], [box(0.09, 0.12, 0.04), M4(-0.19, -0.06, 0.15, 0, -0.7), LD], [box(0.075, 0.1, 0.03), M4(-0.195, -0.06, 0.165, 0, -0.7), CREAM]);   // purse, ledger
  if(N) hp.push([box(0.05, 0.045, 0.02), M4(0, 0.005, 0.2), STEEL], [box(0.07, 0.014, 0.07), M4(0.245, -0.045, 0.06), STEEL], [box(0.07, 0.014, 0.07), M4(0.245, -0.155, 0.06), STEEL], [cone(0.026, 0.05, 5), M4(0.245, -0.075, 0.06), CRYS], [cone(0.026, 0.05, 5), M4(0.245, -0.122, 0.06, Math.PI), CRYS],
    ...[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(c => [box(0.007, 0.1, 0.007), M4(0.245+c[0]*0.029, -0.1, 0.06+c[1]*0.029), STEEL]), [box(0.1, 0.1, 0.06), M4(-0.21, -0.06, 0.11, 0, -0.9), LE], [ico(0.022), M4(-0.21, -0.005, 0.11), CRYS]);   // crystal lamp; ore pouch
  if(F) hp.push([box(0.075, 0.06, 0.02), M4(0.03, 0.005, 0.2), GOLD], [box(0.04, 0.11, 0.015), M4(-0.05, -0.05, 0.205, 0, 0, -0.15), LE], [box(0.08, 0.09, 0.045), M4(-0.18, -0.05, 0.12, 0, -0.9), LE]);
  out.hips = merge(hp);
  // ---- head: origin at the base of the neck; large and rugged, broad nose, heavy brow, big bright eyes, pointed ears ----
  const j = woman ? 0.86 : 1, HE = [[0.0, 0.062*j, 0.06, 0.03], [0.035, 0.09*j, 0.085, 0.035], [0.085, 0.112*j, 0.108, 0.024], [0.14, 0.121*(woman ? 0.95 : 1), 0.12, 0.014], [0.19, 0.122*(woman ? 0.96 : 1), 0.124, 0.006], [0.24, 0.115, 0.122, -0.002], [0.285, 0.088, 0.096, -0.01], [0.31, 0.04, 0.045, -0.015]];
  const hairline = woman ? 0.205 : 0.225, he = [[loft(HE, 10), null, (x, y, z) => y > hairline+z*0.15 || (z < 0.015 && y > 0.05) ? (rr() < 0.3 ? HD : HR) : vein(x, y, z)], [cyl(0.07, 0.08, 0.1, 7), M4(0, -0.01, 0), F ? CREAM : SK]];
  const BR = woman ? [0.045, 0.01, 0.016] : [0.082, 0.032, 0.05], BC = E || G || T ? HR : woman ? HD : DK;
  for(const s of [1, -1]) he.push(
    [box(...(woman ? [0.046, 0.03, 0.016] : [0.06, 0.042, 0.016])), M4(s*0.049, 0.162, 0.124, 0, s*0.28), woman ? mul(SK, 0.45) : SOCK], [box(...(woman ? [0.038, 0.022, 0.014] : [0.045, 0.03, 0.014])), M4(s*0.049, 0.162, 0.131, 0, s*0.28), EYE], [box(skin === 5 ? 0.017 : 0.01, 0.02, 0.006), M4(s*0.046, 0.162, 0.139, 0, s*0.28), IRIS],
    [box(...BR), M4(s*0.05, woman ? 0.196 : 0.196, 0.132, 0.15, s*0.25, s*(woman ? -0.08 : 0.24)), BC], [box(0.05, 0.036, 0.034), M4(s*0.075*j, 0.122, 0.11, 0, s*0.5, -s*0.25), SK],                                       // brow, cheekbone
    [cone(woman ? 0.024 : 0.03, woman ? 0.065 : 0.1, 4), M4(s*(woman ? 0.128 : 0.14), 0.165, -0.015, -0.35, 0, -s*1.0, 1, 1, 0.5), DK.concat(SK)]);                                                                                                                  // pointed ear
  he.push([cone(woman ? 0.027 : 0.04, 0.085, 4), M4(0, 0.138, 0.137, 0.12, Math.PI/4, 0, 1, 1, 0.9), SK]); if(!woman) he.push([box(0.072, 0.03, 0.035), M4(0, 0.108, 0.145), DK.concat(SK)]);
  he.push([box(0.058, 0.014, 0.014), M4(0, 0.066, 0.13+(woman ? 0.0 : 0.008)), LIP]);
  if(!woman){
    for(const s of [1, -1]) he.push([box(0.085, 0.03, 0.035), M4(s*0.043, 0.081, 0.142, 0, s*0.35, -s*(E ? 0.5 : 0.35)), HR]);                                                                                        // moustache
    const full = E ? [[-0.06, 0.12, 0.075, 0.09], [0.0, 0.14, 0.1, 0.06], [0.05, 0.137, 0.115, 0.035], [0.1, 0.126, 0.08, 0.0]] : T ? [[-0.13, 0.04, 0.035, 0.125], [-0.07, 0.095, 0.07, 0.1], [0.0, 0.13, 0.095, 0.06], [0.05, 0.13, 0.11, 0.035], [0.1, 0.125, 0.07, 0.0]] : [[-0.045, 0.045, 0.04, 0.105], [0.0, 0.1, 0.08, 0.055], [0.05, 0.12, 0.108, 0.034], [0.1, 0.125, 0.07, 0.0]];
    he.push([loft(full, 10), null, (x, y, z) => rr() < 0.72 ? HR : HD]);
  }
  // hair: loose and long (elder, guard), swept back and tied (warrior, trader, miner), or a braided crown (women)
  if(E || G) he.push([loft([[-0.2, 0.1, 0.03, -0.17], [-0.08, 0.15, 0.05, -0.135], [0.04, 0.15, 0.075, -0.085], [0.16, 0.14, 0.085, -0.06], [0.26, 0.115, 0.09, -0.04], [0.325, 0.05, 0.05, -0.02]], 9), null, (x, y) => rr() < 0.72 ? HR : HD],
    ...[1, -1].map(s => [loft([[-0.12, 0.02, 0.03, 0.03, s*0.165], [-0.03, 0.036, 0.05, 0.02, s*0.155], [0.08, 0.03, 0.055, 0.005, s*0.135], [0.2, 0.024, 0.055, 0.01, s*0.118], [0.27, 0.012, 0.03, 0.0, s*0.09]], 6), null, HR.concat(HD)]));
  else if(!woman) he.push([loft([[-0.08, 0.05, 0.03, -0.15], [0.03, 0.09, 0.05, -0.115], [0.12, 0.125, 0.075, -0.07], [0.22, 0.122, 0.085, -0.045], [0.3, 0.075, 0.08, -0.025], [0.33, 0.03, 0.04, -0.01]], 9), null, (x, y) => rr() < 0.72 ? HR : HD]);
  else { he.push([loft([[0.03, 0.08, 0.04, -0.1], [0.12, 0.122, 0.075, -0.06], [0.22, 0.124, 0.09, -0.04], [0.3, 0.08, 0.085, -0.02], [0.328, 0.03, 0.04, -0.01]], 9), null, HR]);
    if(!N) for(let i=0;i<9;i++){ const a = Math.PI*(i-4)/8*1.15; he.push([ico(0.027), M4(Math.sin(a)*0.112, 0.262-Math.abs(i-4)*0.008, Math.cos(a)*0.112-0.004, a, a, 0.4, 1.25, 0.8, 0.9), i % 2 ? HR : HD]); } }
  if(T) he.push(...[1, -1].flatMap(s => [[cyl(0.014, 0.014, 0.014, 5), M4(s*0.128, 0.12, 0.02, 0, 0, Math.PI/2), GOLD], [cyl(0.012, 0.012, 0.016, 5), M4(s*0.15, 0.175, -0.02, 0, 0, Math.PI/2), GOLD]]), ...(woman ? [] : [-0.07, 0, 0.07].map(x => plait([x, 0.1, -0.13], [x*1.3, -0.2, -0.17], 0.024, 4, GOLD, -0.03))));
  if(W) he.push(...[0, 1, 2].map(i => [box(0.006, 0.045, 0.006), M4(0.075+i*0.013, 0.19-i*0.006, 0.122-i*0.012, 0, 0.5, 0.35), VEIN]));                                                                                       // old scars by the left eye
  if(N) he.push([loft([[0.228, 0.136, 0.144, -0.008], [0.262, 0.13, 0.138, -0.01], [0.31, 0.092, 0.1, -0.014], [0.338, 0.04, 0.045, -0.016]], 10), null, LE], [box(0.05, 0.05, 0.025), M4(0, 0.268, 0.135, -0.15), STEEL], [ico(0.02, 0), M4(0, 0.268, 0.152), CRYS]);   // cap with a glow-crystal
  out.head = merge(he);
  // ---- arms: thick as a leg; [left, right] differ in armour ----
  const AP = [[-0.27, 0.066*w, 0.07*w], [-0.16, 0.088*w, 0.094*w], [-0.05, 0.098*w, 0.104*w], ...(T || N ? [[0.04, 0.085*w, 0.09*w], [0.08, 0.035, 0.045]] : [[0.02, 0.06, 0.065]])], sleeve = E ? vein : W ? MAIL : G ? MAIL : T ? COAT : N ? GREY : TAN;
  const pauld = (s, r, set, edge) => [[loft([[-0.12, r*1.16, r*1.16, 0, s*0.012], [-0.085, r*1.17, r*1.17, 0, s*0.01], [-0.02, r*1.08, r*1.1], [0.015, r*0.98, r*1.0], [0.05, r*0.82, r*0.86, 0, -s*0.01], [0.095, r*0.35, r*0.42, 0, -s*0.02]], 8), null, (x, y) => y < -0.085 || (G && y > -0.02 && y < 0.015) ? edge : set]];
  out.arm = [1, -1].map(s => { const p = [[loft(F ? AP.map((r, i) => i === 1 ? [r[0], 0.1, 0.105] : i === 0 ? [r[0], 0.082, 0.085] : r) : AP, 8), null, sleeve]];
    if(E) p.push(...pauld(s, 0.108, CLOTH, LE), [band(AP, -0.17, 0, 0.026, 0.006, 8), null, LE], [loft([[-0.135, 0.105, 0.108], [-0.115, 0.12, 0.122]], 9), null, FUR]);
    if(W) p.push(...(s > 0 ? pauld(s, 0.118, STEEL, LE).concat(disc(0.125, -0.03, 0, 0.04, STEEL, LE).map(q => { q[1] = M4(0.128, -0.03, 0, 0, 0, Math.PI/2); return q; })) : pauld(s, 0.104, LE, STEEL)));
    if(G) p.push(...pauld(s, 0.122, PLATE, TRIM), [cyl(0.036, 0.036, 0.02, 8), M4(-s*0.06, -0.02, 0.125, Math.PI/2-0.1), TRIM], [cyl(0.023, 0.023, 0.026, 6), M4(-s*0.06, -0.02, 0.127, Math.PI/2-0.1), RUNE]);   // rune-lit badge at each shoulder
    if(T) p.push([band(AP, -0.02, 0, 0.03, 0.008, 8), null, LD]); if(N) p.push([band(AP, -0.24, 0, 0.05, 0.012, 8), null, CREAM]);
    if(F) p.push(...(s > 0 ? [[loft([[-0.15, 0.118, 0.122], [-0.09, 0.118, 0.122], [-0.03, 0.112, 0.115], [0.04, 0.09, 0.095], [0.085, 0.045, 0.05]], 10), null, MAIL]] : pauld(s, 0.098, LE, MAIL)));
    return merge(p); });
  const FP = [[-0.2, 0.052*w, 0.055*w], [-0.1, 0.076*w, 0.08*w], [0, 0.071*w, 0.077*w], [0.035, 0.04, 0.045]], GL = G ? LD : SK;
  out.fore = [1, -1].map(s => { const p = [[loft(FP, 7), null, E || N ? vein : W ? LE : G ? MAIL : T ? COAT : TAN], [box(0.088*w, 0.095, 0.1), M4(0, -0.245, 0.005), GL], [box(0.03, 0.055, 0.042), M4(-s*0.045, -0.225, 0.05), GL]];
    if(E) p.push([loft([[-0.19, 0.062, 0.066], [-0.1, 0.086, 0.09], [-0.05, 0.086, 0.09]], 8), null, CLOTH], ...[-0.17, -0.12, -0.07].map((y, i) => [band(FP, y, (i-1)*0.02, 0.016, 0.015, 8), null, LE]));
    if(W) p.push([loft([[-0.09, 0.09, 0.095], [-0.05, 0.1, 0.105], [-0.01, 0.086, 0.09]], 7), null, FUR]);
    if(G) p.push([loft([[-0.2, 0.066, 0.07], [-0.17, 0.068, 0.072], [-0.06, 0.092, 0.096], [-0.035, 0.09, 0.094]], 8), null, (x, y) => y < -0.18 || y > -0.05 ? TRIM : PLATE], [ico(0.05, 0), M4(s*0.035, 0.0, -0.045), TRIM]);
    if(T) p.push([band(FP, -0.175, 0, 0.045, 0.012, 7), null, LD]); if(N) p.push([band(FP, -0.16, 0, 0.07, 0.008, 7), null, LE]); if(F) p.push([band(FP, -0.15, 0, 0.1, 0.008, 7), null, LE]);
    return merge(p); });
  // ---- legs: origin at the hip; short and thick, in heavy boots ----
  const H = U.HIP, lg = [[loft([[-0.34, 0.078, 0.085], [-0.2, 0.098, 0.105], [-0.02, 0.112*w, 0.12]], 7), null, E ? GREY : F ? TAN : PANT], [loft([[-H+0.03, 0.076, 0.088], [-0.32, 0.094, 0.102], [-0.27, 0.098, 0.106]], 7), null, (x, y) => G ? (y > -0.32 ? TRIM : PLATE) : y > -0.32 && (E || W) ? FUR : BOOT], [box(0.15, 0.085, 0.25), M4(0, -H+0.0425, 0.045), G ? PLATE : BOOT]];
  if(N || W) lg.push([box(0.155, 0.06, 0.07), M4(0, -H+0.04, 0.14), STEEL]); else if(!G) lg.push([box(0.16, 0.02, 0.18), M4(0, -H+0.1, 0.0), LE]);
  out.leg = merge(lg);
  // ---- props, origin at the grip, haft along +z, cutting edge toward -y ----
  const haft = (a, b, r, set) => [cyl(r, r, b-a, 6), M4(0, 0, (a+b)/2, Math.PI/2), set], wrap = (a, b, r) => haft(a, b, r, LE);
  if(W){
    const bl = d => plate([[0.4, 0.02*d], [0.33, 0.12*d], [0.29, 0.17*d], [0.4, 0.195*d], [0.52, 0.18*d], [0.59, 0.15*d], [0.5, 0.09*d], [0.48, 0.02*d]], 0.018);
    out.axe = merge([haft(-0.2, 0.52, 0.017, WOOD), wrap(-0.18, 0.12, 0.021), [bl(-1), null, STEEL], [bl(1), null, STEEL], [box(0.045, 0.06, 0.1), M4(0, 0, 0.44), TRIM], [ico(0.026), M4(0, 0, -0.21), STEEL]]);
    // round shield: centre at the origin, face toward +x
    out.shield = merge([[cyl(0.235, 0.235, 0.022, 10), M4(0, 0, 0, 0, 0, -Math.PI/2), (x, y, z) => Math.floor(z/0.07) % 2 ? WOOD : mul(WOOD, 0.85)], [cyl(0.07, 0.085, 0.03, 8), M4(0.018, 0, 0, 0, 0, -Math.PI/2), STEEL], [ico(0.05, 1), M4(0.03, 0, 0, 0, 0, 0, 0.7, 1, 1), STEEL],
      ...Array.from({length:10}, (_, i) => { const a = (i+0.5)/10*Math.PI*2; return [box(0.038, 0.15, 0.036), M4(0.003, Math.cos(a)*0.228, Math.sin(a)*0.228, a+Math.PI/2), i % 2 ? STEEL : MAIL]; })]);
  }
  if(G) out.pole = merge([haft(-0.8, 0.74, 0.018, WOOD), wrap(-0.12, 0.3, 0.021), haft(-0.8, -0.72, 0.024, STEEL), haft(0.52, 0.76, 0.024, TRIM), [plate([[0.6, -0.02], [0.55, -0.08], [0.46, -0.17], [0.6, -0.21], [0.74, -0.2], [0.87, -0.14], [0.74, -0.09], [0.71, -0.02]], 0.018), null, STEEL],
    [plate([[0.61, 0.02], [0.62, 0.07], [0.56, 0.15], [0.7, 0.08], [0.71, 0.02]], 0.016), null, STEEL], [cone(0.036, 0.32, 4), M4(0, 0, 0.9, Math.PI/2, 0, 0, 1, 1, 0.45), STEEL]]);
  if(F) out.spear = merge([haft(-0.5, 0.52, 0.016, WOOD), wrap(-0.2, 0.42, 0.021), haft(0.5, 0.56, 0.026, STEEL), [cone(0.04, 0.05, 4), M4(0, 0, 0.58, -Math.PI/2), STEEL], [cone(0.04, 0.16, 4), M4(0, 0, 0.685, Math.PI/2), STEEL], [ico(0.022), M4(0, 0, -0.5), STEEL]]);
  if(N) out.pick = merge([haft(-0.25, 0.47, 0.019, WOOD), wrap(-0.22, 0.05, 0.023), [box(0.05, 0.075, 0.075), M4(0, 0, 0.44), STEEL], [plate([[0.41, -0.03], [0.385, -0.16], [0.3, -0.29], [0.44, -0.17], [0.475, -0.03]], 0.028), null, STEEL], [plate([[0.41, 0.03], [0.4, 0.13], [0.35, 0.22], [0.42, 0.23], [0.455, 0.14], [0.475, 0.03]], 0.034), null, STEEL]]);
  // trader's pack: frame, bedroll and strapped bundles; origin on the wearer's back
  if(T) out.pack = merge([[box(0.34, 0.36, 0.17), M4(0, 0.0, -0.1), TAN], [box(0.36, 0.1, 0.19), M4(0, 0.17, -0.1), LE], [cyl(0.055, 0.055, 0.44, 7), M4(0, 0.27, -0.1, 0, 0, Math.PI/2), CLOTH], [box(0.035, 0.42, 0.18), M4(0.1, 0.01, -0.105), LD], [box(0.035, 0.42, 0.18), M4(-0.1, 0.01, -0.105), LD],
    [box(0.14, 0.13, 0.06), M4(0, -0.06, -0.21), LE], [box(0.03, 0.03, 0.02), M4(0, -0.03, -0.245), GOLD], [cyl(0.02, 0.02, 0.3, 6), M4(0.2, 0.05, -0.08), CREAM], [cyl(0.018, 0.018, 0.26, 6), M4(0.2, 0.03, -0.125), CREAM], [cone(0.028, 0.08, 5), M4(-0.2, 0.0, -0.1), CRYS]]);
  return U.cache[key] = out;
}
function buildUntgar(seed, role, height, look){
  const U = UNTGAR, rnd = mulberry((seed || 1)*7919+23); role = U.ROLES.includes(role) ? role : U.ROLES[(rnd()*6)|0]; look = look || {};
  // seed 0 is the figure as painted; other seeds vary skin, hair, eyes and (for traders and miners) man or woman; look overrides any of them
  const P = U.PORTRAIT[role], r = [rnd(), rnd(), rnd(), rnd(), rnd()], pick = (v, d) => v === undefined ? d : v;
  const skin = pick(look.skin, seed ? [0, 1, 1, 2, 3, 3, 4][(r[0]*7)|0] : P[0]), hair = pick(look.hair, seed ? [0, 0, 1, 2, 2, 5, 5][(r[1]*7)|0] : P[1]), eye = pick(look.eyes, seed ? (r[2]*2)|0 : P[2]);
  const woman = role === 'spear' ? 1 : role === 'trader' || role === 'miner' ? +pick(look.woman, seed ? r[3] < 0.5 : false) : 0;
  height = height || (seed ? 1.22+r[4]*0.3 : 1.37);                                                                    // 4 to 5 ft unless given
  const geo = untgarGeos(role, skin, hair, eye, woman), O = () => new THREE.Group(), g = O(), pv = O(), torso = O(), head = O(), sc = height/U.BASE;
  const mk = (ge, parent) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; parent.add(m); return m; };
  g.add(pv); g.scale.setScalar(sc);
  const legs = [1, -1].map(s => { const l = O(); l.position.set(s*0.115, U.HIP, 0); mk(geo.leg, l); pv.add(l); return l; });
  const hips = mk(geo.hips, pv); hips.position.y = U.HIP; torso.position.y = U.HIP+0.02; torso.rotation.order = 'YXZ'; mk(geo.torso, torso); pv.add(torso);
  head.position.set(0, 0.52, 0.02); head.rotation.order = 'YXZ'; mk(geo.head, head); head.scale.setScalar(1.08); torso.add(head);
  const sx = woman ? 0.285 : 0.325, arms = [], fore = [], hands = [];
  [1, -1].forEach((s, i) => { const a = O(), f = O(), h = O(); a.rotation.order = 'YXZ'; a.position.set(s*sx, 0.42, -0.01); mk(geo.arm[i], a); torso.add(a);
    f.position.y = -U.ARM; mk(geo.fore[i], f); a.add(f); h.position.y = -U.ARM; f.add(h); arms.push(a); fore.push(f); hands.push(h); });
  const sock = {handL:hands[0], handR:hands[1], back:O(), pack:O(), shield:O(), ground:O(), ground2:O()}, side = role === 'warrior' ? 1 : -1;
  sock.back.position.set(0, role === 'guard' ? 0.2 : 0.3, role === 'guard' ? -0.29 : -0.25); sock.back.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0.835, -side*0.55, 0), new THREE.Vector3(side*0.55, 0.835, 0)));
  sock.pack.position.set(0, 0.25, -0.2); sock.shield.position.set(0.1, -0.1, 0); torso.add(sock.back); torso.add(sock.pack); fore[0].add(sock.shield);
  sock.ground.position.set(-0.85, 0.03, -0.5); sock.ground.rotation.set(0, 0.3, Math.PI/2); sock.ground2.position.set(0.95, 0.03, -0.75); sock.ground2.rotation.z = Math.PI/2; g.add(sock.ground); g.add(sock.ground2);
  const props = {}; for(const k of ['axe', 'pole', 'spear', 'pick', 'shield', 'pack']) if(geo[k]){ props[k] = O(); mk(geo[k], props[k]); }
  // how thick the back is, so the fallen body rests on the ground instead of in it
  let lie = 0; for(const [ge, z] of [[geo.torso, 0], [geo.head, 0.02], [geo.hips, 0]]){ ge.computeBoundingBox(); lie = Math.max(lie, -(ge.boundingBox.min.z*(ge === geo.head ? 1.08 : 1)+z)); }
  if(role === 'trader' && !woman) lie += 0.016;                                                                         // his tied locks swing under the turned head
  const names = {elder:'elder', warrior:'warrior', guard:'polearm guard', trader:'trader', miner:'miner', spear:'spearwoman'}, variant = names[role]+(woman && role !== 'spear' ? ' (woman)' : '')+', '+U.SKINS[skin]+' skin, '+U.HAIRS[hair]+' hair, '+['green', 'blue'][eye]+' eyes';
  return {g, pv, legs, hips, torso, head, arms, fore, sock, props, geo, seed, role, woman:!!woman, height, scale:sc, variant, k:{ph:0, amt:0, hz:1, sw:0.3, dead:0, v:null, ik:[0, 0], lie, sx}, slot:{}};
}
function poseUntgar(m, pose, t, dt){
  const U = UNTGAR, k = m.k, role = m.role, wpn = ['axe', 'pole', 'spear', 'pick'].find(n => m.props[n]), two = wpn && wpn !== 'axe';
  const armed = wpn && (pose === 'ready' || pose === 'attack' || (wpn === 'pole' && ['stand', 'watch', 'walk', 'run'].includes(pose))), planted = wpn === 'pole' && (pose === 'stand' || pose === 'watch');
  // gear moves between sockets
  const want = {}; if(wpn) want[wpn] = pose === 'dead' ? 'ground' : armed ? 'handR' : 'back'; if(m.props.shield) want.shield = pose === 'dead' ? 'ground2' : 'shield'; if(m.props.pack) want.pack = pose === 'dead' ? 'ground2' : 'pack';
  for(const p in want) if(m.slot[p] !== want[p]){ const o = m.props[p]; m.sock[want[p]].add(o); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); m.slot[p] = want[p]; if(p === 'pack' && want[p] === 'ground2'){ o.rotation.set(0, 0.4, -Math.PI/2); o.position.set(0.29, 0, 0); } if(want[p] === 'back') o.position.z = {axe:0.02, pole:0.02, spear:0.02, pick:0.04}[p]; }
  const gait = U.GAIT[pose]; k.amt += ((gait ? 1 : 0)-k.amt)*Math.min(1, dt*6); if(gait){ k.sw = gait[0]; k.hz = gait[1]; }
  k.ph += dt*k.hz*Math.PI*2*k.amt;
  const s1 = Math.sin(k.ph), A = k.sw*k.amt, run = pose === 'run' ? 1 : 0, br = Math.sin(t*1.3), ease = f => f*f*(3-2*f);
  k.dead = pose === 'dead' ? Math.min(1, k.dead+dt/0.8) : Math.max(0, k.dead-dt*1.5); const fall = k.dead*k.dead;
  // keyframes: [time 0 to 1, values...]
  const keys = (K, u) => { let i = 0; while(i < K.length-2 && u > K[i+1][0]) i++; const a = K[i], b = K[i+1], f = ease(Math.max(0, Math.min(1, (u-a[0])/(b[0]-a[0])))); return a.slice(1).map((v, j) => v+(b[j+1]-v)*f); };
  // w: every joint value this pose asks for. aL, aR: shoulder x, y, z; fL, fR: elbow; hold: right fist and weapon placed by position (hp, in torso space) and direction (wp pitch: 0 level, -PI/2 straight up; wy yaw; roll about the haft); s2: where on the haft the left fist closes
  const w = {aLx:-0.85*A*s1+0.03, aLy:0, aLz:0.2, aRx:0.85*A*s1+0.03, aRy:0, aRz:-0.2, fL:-0.3-0.8*run, fR:-0.3-0.8*run, hunch:0.03+0.14*run, twist:s1*0.1*k.amt, sway:gait ? s1*0.05*k.amt : 0, hx:0, hy:Math.sin(t*0.45)*0.28*(gait ? 0.2 : 1), hpx:-0.3, hpy:0.1, hpz:0.25, wp:-0.5, wy:0, roll:0, s2:0.3, spread:0.06, lift:0};
  let holdR = armed ? 1 : 0, holdL = 0, rate = 7;
  if(role === 'warrior'){ w.aLz = 0.3; }
  if(pose === 'stand' || pose === 'watch'){ w.aLx += br*0.03; w.aRx += br*0.03; }
  if(role === 'elder' && pose === 'stand'){ w.fL = -0.55; w.fR = -0.55; w.aLz = 0.26; w.aRz = -0.26; }
  if(wpn === 'pole' && armed){
    Object.assign(w, {hpx:-0.4, hpy:0.2, hpz:0.24, wp:-Math.PI/2, wy:0, roll:-Math.PI/2});                                // butt on the ground at his right
    if(gait) Object.assign(w, {hpx:-0.34, hpy:0.08+0.02*Math.abs(s1), hpz:0.22, wp:-1.25+0.05*s1*k.amt-0.2*run});
    if(pose === 'watch'){ w.hy = Math.sin(t*0.6)*0.75; w.twist = Math.sin(t*0.6)*0.18; w.aLx = -0.35; w.aLy = 0.4; w.aLz = 0.35; w.fL = -1.5; }   // left hand at the belt
  }
  if(pose === 'talk'){
    // bargaining: weighing hands, a nod on the point
    const a = Math.sin(t*1.9), b = Math.sin(t*1.9+1.4); w.aLx = -0.45-0.2*a; w.aLy = 0.25; w.aLz = 0.3; w.fL = -1.25-0.25*b; w.aRx = -0.45+0.2*a; w.aRy = -0.25; w.aRz = -0.3; w.fR = -1.25+0.25*b; w.hx = 0.08*Math.max(0, Math.sin(t*3.8)); w.hy = Math.sin(t*0.8)*0.2; w.twist = a*0.06;
  }
  if(pose === 'sense'){
    // mineral sense: bent low with one palm to the rock, the head turning slowly to listen
    Object.assign(w, {hunch:1.12, spread:0.42, aRx:-1.3+0.02*br, aRy:0, aRz:0.12, fR:0, aLx:-1.0, aLy:0.1, aLz:0.35, fL:-0.5, hx:-0.45, hy:Math.sin(t*0.7)*0.4, twist:0.22});
  }
  if(pose === 'song'){
    // the Deep Song: a slow chant with the arms spread, the right foot stamping the beat, twice in 2.4 s
    const u = (t % 1.2)/1.2, st = u < 0.55 ? ease(u/0.55) : Math.max(0, 1-(u-0.55)/0.1), sw = Math.sin(t*Math.PI*2/2.4);
    Object.assign(w, {aLx:-0.5-0.12*st, aLy:0, aLz:0.75+0.12*st, fL:-0.9, aRx:-0.5-0.12*st, aRy:0, aRz:-0.75-0.12*st, fR:-0.9, hx:-0.28+0.12*(1-st), hy:0, sway:sw*0.05, hunch:0.02-0.06*st, spread:0.16, lift:0.5*st}); rate = 14;
  }
  if(pose === 'ready' || pose === 'attack'){
    const [dur, hit] = U.STRIKE[role] || [1.4, 0.55], u = pose === 'attack' ? (t % dur)/dur : 0, h = hit; w.spread = 0.2; w.hy = 0; rate = pose === 'attack' ? 22 : 9; let q;
    if(wpn === 'axe'){ q = keys([[0, -0.33, 0.34, 0.26, -1.2, 0, 0, 0.08], [h*0.65, -0.36, 0.72, -0.06, -2.5, 0, -0.45, -0.05], [h, -0.16, 0.16, 0.4, 0.35, 0.1, 0.4, 0.28], [h+0.15, -0.14, 0.12, 0.38, 0.45, 0.1, 0.42, 0.28], [1, -0.33, 0.34, 0.26, -1.2, 0, 0, 0.08]], u);
      Object.assign(w, {aLx:-0.45, aLy:-1.0-0.3*q[5], aLz:0.1, fL:-1.45}); }                                              // shield across the body
    else if(wpn === 'spear') q = keys([[0, -0.26, 0.12, 0.1, -0.08, 0.75, -0.7, 0.1, 0.28], [h*0.6, -0.27, 0.13, 0.06, -0.08, 0.8, -0.85, 0.02, 0.28], [h, -0.1, 0.2, 0.26, 0, 0.35, -0.3, 0.2, 0.1], [h+0.12, -0.1, 0.2, 0.26, 0, 0.35, -0.3, 0.2, 0.1], [1, -0.26, 0.12, 0.1, -0.08, 0.75, -0.7, 0.1, 0.28]], u);
    else if(wpn === 'pole') q = keys([[0, -0.12, 0.11, 0.24, -0.75, 0.7, -0.5, 0.08, 0.2], [h*0.65, -0.1, 0.48, 0.24, -1.45, 0.2, -0.3, -0.08, 0.18], [h, -0.1, 0.2, 0.23, 0.45, 0.45, -0.3, 0.32, 0.12], [h+0.14, -0.1, 0.19, 0.23, 0.5, 0.45, -0.3, 0.34, 0.12], [1, -0.12, 0.11, 0.24, -0.75, 0.7, -0.5, 0.08, 0.2]], u);
    else if(wpn === 'pick') q = keys([[0, -0.12, 0.11, 0.24, -0.7, 0.6, -0.4, 0.1, 0.16], [h*0.65, -0.1, 0.5, 0.24, -1.6, 0.15, -0.2, -0.1, 0.14], [h, -0.1, 0.2, 0.23, 0.65, 0.35, -0.2, 0.5, 0.1], [h+0.12, -0.1, 0.2, 0.23, 0.65, 0.35, -0.2, 0.5, 0.1], [1, -0.12, 0.11, 0.24, -0.7, 0.6, -0.4, 0.1, 0.16]], u);
    if(q){ [w.hpx, w.hpy, w.hpz, w.wp, w.wy, w.twist, w.hunch] = q; if(two){ w.s2 = q[7]; holdL = 1; } w.hy = -w.twist*0.6; }
    else { const p = Math.sin(u*Math.PI*2)*0.5; Object.assign(w, {aLx:-0.9-p, fL:-1.6+p, aRx:-0.9+p, fR:-1.6-p, twist:p*0.3}); }           // bare fists up
  }
  if(pose === 'dead') Object.assign(w, {aLx:-0.05, aLy:0, aLz:1.05, aRx:-0.05, aRy:0, aRz:-1.15, fL:-0.2, fR:-0.15, hunch:0, twist:0, sway:0, hx:0.05, hy:0.4, spread:0.14});
  const e = Math.min(1, dt*rate); if(!k.v) k.v = Object.assign({}, w); const v = k.v; for(const n in w) v[n] += (w[n]-v[n])*e;
  k.ik[0] += (holdL-k.ik[0])*e; k.ik[1] = armed ? Math.min(1, k.ik[1]+(1-k.ik[1])*e+0.01) : k.ik[1]*(1-e);
  m.torso.rotation.set(v.hunch, v.twist, v.sway); m.head.rotation.set(v.hx-v.hunch*0.6, v.hy, 0);
  m.arms.forEach((a, i) => a.position.set(m.k.sx*(i ? -1 : 1), 0.42, -0.01));
  m.arms[0].rotation.set(v.aLx, v.aLy, v.aLz); m.arms[1].rotation.set(v.aRx, v.aRy, v.aRz); m.fore[0].rotation.x = v.fL; m.fore[1].rotation.x = v.fR;
  // legs, then set the body so the lowest toe or heel just touches
  const lx = A*s1*(1-fall); m.legs[0].rotation.x = lx; m.legs[1].rotation.x = -lx-v.lift; m.legs[0].rotation.z = v.spread; m.legs[1].rotation.z = -v.spread;
  const low = l => { const a = l.rotation.x, c = Math.cos(a), s = Math.sin(a), z = Math.abs(l.rotation.z), H = U.HIP; return Math.min(-H*c-0.17*s, -H*c+0.08*s)*Math.cos(z)-0.075*Math.sin(z); };
  const standY = -U.HIP-Math.min(low(m.legs[0]), low(m.legs[1]));
  m.pv.rotation.x = -Math.PI/2*fall; m.pv.position.y = standY*(1-fall)+k.lie*fall;
  // two-bone reach: puts a fist on a point in torso space, elbow bent back and out
  const V = (x, y, z) => new THREE.Vector3(x, y, z), reach = (i, p, amt) => {
    if(amt < 0.002) return; const a = m.arms[i], f = m.fore[i], L = U.ARM, d = p.clone().sub(a.position), over = d.length()-L*1.96;
    if(over > 0) a.position.addScaledVector(d.clone().normalize(), Math.min(0.09, over)*amt);                             // the shoulder rolls forward for a long reach
    d.copy(p).sub(a.position); const D = Math.max(0.08, Math.min(L*1.995, d.length())), bend = 2*Math.acos(D/(2*L)); d.normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, -Math.cos(bend/2), Math.sin(bend/2)), d); q.premultiply(new THREE.Quaternion().setFromAxisAngle(d, i ? 0.45 : -0.45));
    a.quaternion.slerp(q, amt); f.rotation.x += (-bend-f.rotation.x)*amt; };
  if(holdR){
    reach(1, V(v.hpx, v.hpy, v.hpz), k.ik[1]);
    // hold the weapon at the asked angle whatever the arm is doing
    const a = m.arms[1], f = m.fore[1], Qw = new THREE.Quaternion().setFromEuler(new THREE.Euler(v.wp-v.hunch, v.wy, v.roll, 'YXZ')), prop = m.props[wpn], arm = a.quaternion.clone().multiply(f.quaternion);
    m.sock.handR.quaternion.copy(arm.clone().invert().multiply(Qw));
    const fist = V(0, -U.ARM, 0).applyQuaternion(arm).add(V(0, -U.ARM, 0).applyQuaternion(a.quaternion)).add(a.position);
    const up = fist.clone().applyQuaternion(m.torso.quaternion).y+m.torso.position.y+standY;
    prop.position.z += ((planted ? 0.8-up : wpn === 'pole' && gait ? 0.86-up : 0)-prop.position.z)*Math.min(1, e*1.5);                                       // the haft slides through the fist until its butt is on the ground
    if(two) reach(0, V(0, 0, v.s2).applyQuaternion(Qw).add(fist), k.ik[0]);
  }
}
