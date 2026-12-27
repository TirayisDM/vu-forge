// ===== MODEL: untgarhome =====
// Unt'gar hillside home: the rooms are mined into the hill, so only the front shows. A low arched face of fitted stone under a turf brow, a round-topped dark wood door with copper trim, a small round copper-rimmed window on either side, and a gravel patch reaching 5 ft out from the door. Set it into the game's own steep slope, or let it bring its own piece of hillside for flat ground.
// Size: front 3.6 m wide (11.8 ft), 2.45 m tall (8 ft) with the turf; gravel 1.52 m (5 ft) out from the door and 3.2 m wide. Slope reserved: 9.14 m wide (30 ft, 15 ft either side of the door). Door 1.0 x 1.75 m (3.3 x 5.7 ft). Windows 0.44 m (17 in) across. Meshes: 2 in a slope (home, door), 3 with its own hillside. Triangles: about 3,900 to 4,600 at the foot of a slope, up to 5,800 part way up a very steep one (taller retaining wall and steps), 4,100 to 4,500 with its own hillside.
// Origin: on the ground at the middle of the doorway, y = 0 is the door sill and the top of the slope's foot; the door faces +z (downhill), the hill rises toward -z.
// Pivots: door (hinged on its -x side; rotation.y negative swings it outward over the gravel). bank (the home's own hillside mesh, only when no ground is given).
// Poses: closed, open. Extra groups: none.
const UNTGARHOME = {
  HW:1.8, TOP:2.25, DOOR:[1.0, 1.75], WIN:{x:1.08, y:1.16, r:0.22}, BACK:0.3,    // m: half width and height of the stone front, door, windows (centre and radius), how far the doorway goes in
  PLOT:{w:9.144, side:4.572, front:1.524}, PATCH:[1.6, 1.524],                   // m: slope to reserve (30 ft, 15 ft each side of the door, 5 ft in front); gravel half width and reach
  STEEP:30, DEEP:8, LAMP:[0, 1.97, 0.3],                                         // degrees: gentlest slope that suits it; m: longest the turf roof may run back to meet the hill; where a light for the crystal goes
  STONE:[['#77797c', '#6a6c70', '#85878a', '#5e6064'], ['#8f8778', '#827a6c', '#9d9586', '#756d60'], ['#6f655c', '#635a52', '#7c7268', '#574f48']],   // blue-grey slate, weathered granite, brown ironstone
  TURF:['#6a8c3e', '#5f8238', '#76984a', '#587a34', '#7f9e52'],
  WOOD:['#38241a', '#422b1e', '#301e15'], COPPER:['#a85f3a', '#b56c44', '#96522f', '#bd7850'],
  GRAVEL:['#a39d92', '#8f897f', '#b5afa3', '#7f7a72', '#9a8f7e'],
  GLASS:[['#f0c66a', '#e8b955'], ['#9fe0dc', '#86d0d0']],                        // hearth light, crystal light
  cache:{},
  // the piece of hillside it brings along when no ground is given: 30 ft wide, steep in front, rolling over and down behind
  hill:(x, z) => {
    const e = v => { v = Math.min(1, Math.max(0, v)); return v*v*(3-2*v); }, d = -0.3-z; if(d <= 0 || d >= 7.2) return 0;
    const f = Math.min(1, d/3.7), up = f < 0.8 ? f*1.12 : 1-(1-f)*(1-f)*2.6, side = Math.sqrt(e((4.572-Math.abs(x))/2.3));
    return 4.1*Math.min(1, up)*(1-e((d-4)/3.2))*side*(1.04-0.012*x*x+0.03*Math.sin(x*1.1+z*0.7+1));
  },
  // for the game: can a home stand at world (x, z)? ground(x, z) is the world ground height. Leave yaw out to face straight downhill.
  // returns {ok, x, y, z, yaw, slope, ground}: put m.g at (x, y, z) with rotation.y = yaw, and pass ground (now in the home's own space) to buildUntgarHome. slope is the gentlest found across the 30 ft, in degrees.
  survey:(ground, x, z, yaw) => {
    const H = UNTGARHOME, e = 0.75; if(yaw === undefined) yaw = Math.atan2(ground(x-e, z)-ground(x+e, z), ground(x, z-e)-ground(x, z+e));
    const c = Math.cos(yaw), s = Math.sin(yaw), at = (lx, lz) => ground(x+lx*c+lz*s, z-lx*s+lz*c); let y = -Infinity, slope = 90;
    for(let i=-4;i<=4;i++) for(let j=0;j<=6;j++) y = Math.max(y, at(i/4*H.HW, -H.BACK+j/6*(H.BACK+H.PATCH[1])));    // the sill clears the ground everywhere under the doorway and the gravel, so nothing has to be dug
    for(let i=-4;i<=4;i++) slope = Math.min(slope, Math.max(...[0.3, 0.8, 1.3].map(q => Math.atan2(at(i/4*H.PLOT.side, -q-2.2)-at(i/4*H.PLOT.side, -q), 2.2)*180/Math.PI)));    // the hill may start a little behind the door line
    return {ok:slope >= H.STEEP, x, y, z, yaw, slope, ground:(lx, lz) => at(lx, lz)-y};
  }
};
// the geometry for one home; look = {stone, glass, windows:[left, right]}, ground(x, z) in the home's own space or null for its own hillside.
// Cached when it has its own hillside. In a real slope every home is fitted to its spot, so that geometry is its own (userData.shared is false) and the game may dispose it with the home. The door is always shared.
function untgarHomeGeos(look, ground, turf){
  const H = UNTGARHOME, own = !ground, gy = ground || H.hill, key = [look.stone, look.glass, look.windows.join(''), (turf || []).join('')].join('_');
  if(own && H.cache[key]) return H.cache[key];
  const S = a => a.map(col), ST = S(H.STONE[look.stone]), DARK = ST.map(c => c.clone().multiplyScalar(0.55)), TF = S(turf || H.TURF), WD = S(H.WOOD), CU = S(H.COPPER), GR = S(H.GRAVEL), GL = S(H.GLASS[look.glass]), BLACK = S(['#17120f', '#1c1613']), CRY = S(['#8fe6e0', '#6fcfd6', '#b8f4ee']);
  const rr = mulberry(9091+look.stone*37+look.glass*11), {HW, TOP, DOOR, WIN, BACK, PATCH} = H, dw = DOOR[0], dr = dw/2, dy = DOOR[1]-dr;
  const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
  const merge = (parts, shared, floor) => {
    const pos = [], cl = [];
    for(const [g0, m, pick] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; if(m) g.applyMatrix4(m); const Q = g.attributes.position;
      for(let i=0;i<Q.count;i+=3){
        const set = typeof pick === 'function' ? pick((Q.getX(i)+Q.getX(i+1)+Q.getX(i+2))/3, (Q.getY(i)+Q.getY(i+1)+Q.getY(i+2))/3, (Q.getZ(i)+Q.getZ(i+1)+Q.getZ(i+2))/3) : pick, c = set[(rr()*set.length)|0];
        for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), floor ? Math.max(0, Q.getY(i+k)) : Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); }
      }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); out.userData.shared = shared; return out;
  };
  const box = (a, b, c) => new THREE.BoxGeometry(a, b, c), ico = (r, d) => new THREE.IcosahedronGeometry(r, d), cyl = (a, b, h, n, t0, tl) => new THREE.CylinderGeometry(a, b, h, n, 1, false, t0 || 0, tl || Math.PI*2);
  const hash = (a, b, c, k) => { const q = Math.sin(a*12.9898+b*78.233+c*37.719+k*11.13+look.stone*3.7)*43758.5453; return q-Math.floor(q); };
  const jit = (geo, amt, k0) => { const g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position; k0 = k0 || (rr()*1e4)|0;   // roughened, keyed on position so shared corners move together
    for(let i=0;i<P.count;i++){ const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.round(x*997)+k0, b = Math.round(y*997), c = Math.round(z*997);
      P.setXYZ(i, x+(hash(a, b, c, 1)-0.5)*amt, y+(hash(a, b, c, 2)-0.5)*amt, z+(hash(a, b, c, 3)-0.5)*amt); }
    if(g !== geo) geo.dispose(); return g; };
  const tris = list => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(list, 3)); return g; };
  const quad = (o, a, b, c, d) => o.push(...a, ...b, ...c, ...a, ...c, ...d);
  const one = c => [c[(rr()*c.length)|0]];                                       // a whole stone in one shade
  const rise = x => TOP*Math.pow(Math.max(0, 1-Math.pow(Math.min(1, Math.abs(x)/HW), 3)), 1/3);      // top edge of the stone front
  const wins = [1, -1].filter((s, i) => look.windows[i]).map(s => [s*WIN.x, WIN.y]), parts = [], low = Math.min(0, gy(HW, 0), gy(-HW, 0), gy(0, 0))-0.15;
  // ---- the stone front: a wall with a round-topped door hole and round window holes, faced with coursed blocks ----
  const sh = new THREE.Shape(); sh.moveTo(-HW, own ? 0 : low); for(let i=0;i<=16;i++){ const x = -HW*Math.cos(i/16*Math.PI); sh.lineTo(x, rise(x)); } sh.lineTo(HW, own ? 0 : low); sh.lineTo(dr, own ? 0 : low); sh.lineTo(dr, dy);
  for(let i=1;i<=10;i++) sh.lineTo(dr*Math.cos(i/10*Math.PI), dy+dr*Math.sin(i/10*Math.PI)); sh.lineTo(-dr, own ? 0 : low);
  for(const [x, y] of wins){ const h = new THREE.Path(); for(let i=0;i<=12;i++) h[i ? 'lineTo' : 'moveTo'](x+WIN.r*Math.cos(i/6*Math.PI), y-WIN.r*Math.sin(i/6*Math.PI)); sh.holes.push(h); }
  parts.push([new THREE.ExtrudeGeometry(sh, {depth:BACK, bevelEnabled:false, steps:1}), M4(0, 0, -BACK), DARK]);
  const CH = 0.25, free = (a, b, y0, y1) => {                                    // is this block clear of the door arch and the window rings?
    const inDoor = y0 < dy ? dr+0.13 : Math.sqrt(Math.max(0, (dr+0.13)**2-(y0-dy)**2)); if(a < inDoor && b > -inDoor) return false;
    return !wins.some(([x, y]) => { const nx = Math.min(b, Math.max(a, x)), ny = Math.min(y1, Math.max(y0, y)); return Math.hypot(nx-x, ny-y) < WIN.r+0.07; }); };
  for(let r=own ? 0 : Math.floor(low/CH);r<9;r++) for(const s of [-1, 1]){
    const y0 = r*CH, y1 = y0+CH; let x = r*CH < dy ? dr+0.13 : Math.max(0, Math.sqrt(Math.max(0, (dr+0.13)**2-(Math.max(0, y0-dy))**2))); if(y0 >= dy && x === 0) x = 0.01;
    const X = y0 < 0 ? HW-0.02 : HW*Math.pow(Math.max(0, 1-Math.pow(Math.min(1, (y0+CH*0.55)/TOP), 3)), 1/3);          // how far out this course runs under the arch
    while(x < X-0.05){ let l = 0.26+rr()*0.26; if(X-x-l < 0.16) l = X-x; let b = x+l;
      // shrink a block that would run into a window until it fits, else leave the gap to the window's ring
      let a = x; const hit = () => !free(Math.min(s*a, s*b), Math.max(s*a, s*b), y0, y1); for(let k=0;k<7 && hit();k++){ if((a+b)/2 < WIN.x) b -= l*0.12; else a += l*0.12; }
      const top = Math.min(y1, y0 < 0 ? y1 : Math.min(rise(a), rise(b))+0.05);
      if(!hit() && top-y0 > 0.07 && b-a > 0.07) parts.push([jit(box(b-a-0.02, top-y0-0.02, 0.1), 0.025), M4(s*(a+b)/2, (y0+top)/2, 0.01+rr()*0.03), one(ST)]);
      x += l; } }
  for(let i=0;i<=8;i++){ const a = (i+0.5)/9*Math.PI, k = i === 4; if(i < 9) parts.push([jit(box(k ? 0.2 : 0.155, k ? 0.27 : 0.17, 0.17), 0.02), M4(Math.cos(a)*(dr+(k ? 0.12 : 0.085)), dy+Math.sin(a)*(dr+(k ? 0.12 : 0.085)), 0.03, 0, 0, a-Math.PI/2), one(ST)]); }   // arch stones and keystone
  for(const s of [-1, 1]) for(let j=0;j<4;j++) parts.push([jit(box(0.16+(j % 2)*0.05, dy/4-0.015, 0.17), 0.02), M4(s*(dr+0.085+(j % 2)*0.02), (j+0.5)*dy/4, 0.03), one(ST)]);     // jambs
  parts.push([jit(box(dw+0.3, 0.09, 0.4), 0.02), M4(0, 0.025, 0.02), one(ST)]);                                                                                                       // sill
  parts.push([cyl(0.075, 0.075, 0.05, 6), M4(0, DOOR[1]+0.13, 0.12, Math.PI/2, 0, 0), CU], [new THREE.OctahedronGeometry(0.055, 0), M4(0, DOOR[1]+0.13, 0.15), CRY]);                 // a crystal in a copper setting on the keystone
  // ---- behind the door: a dark passage, its pit props drawn smaller and darker so it seems to run into the hill ----
  parts.push([box(dw+0.1, DOOR[1]+0.05, 0.02), M4(0, DOOR[1]/2+0.02, -BACK+0.02), BLACK]);
  for(let i=0;i<3;i++){ const k = 0.86-i*0.2, z = -BACK+0.09-i*0.022, c = S(['#4a3524']).map(q => q.clone().multiplyScalar(1-i*0.27)), h = 1.5*k, y0 = 0.05+i*0.09, w = dw*k;
    for(const s of [-1, 1]) parts.push([box(0.075*k, h, 0.015), M4(s*(w/2-0.04), y0+h/2, z), c]); parts.push([box(w, 0.08*k, 0.015), M4(0, y0+h, z), c]); }
  parts.push([new THREE.OctahedronGeometry(0.035, 0), M4(0, 1.0, -BACK+0.05), GL]);                                                                                                    // a light far down it
  // ---- round windows: lit glass, copper ring and cross bars, a ring of stones ----
  for(const [x, y] of wins){
    parts.push([cyl(WIN.r+0.02, WIN.r+0.02, 0.03, 12), M4(x, y, -0.1, Math.PI/2, 0, 0), GL], [new THREE.TorusGeometry(WIN.r, 0.032, 4, 12), M4(x, y, 0.05), CU]);
    parts.push([box(WIN.r*2, 0.028, 0.03), M4(x, y, -0.07), CU], [box(0.028, WIN.r*2, 0.03), M4(x, y, -0.07), CU]);
    for(let i=0;i<9;i++){ const a = (i+0.5)/9*Math.PI*2; parts.push([jit(box(0.175, 0.1, 0.13), 0.02), M4(x+Math.cos(a)*(WIN.r+0.075), y+Math.sin(a)*(WIN.r+0.075), 0.02, 0, 0, a-Math.PI/2), one(ST)]); }
  }
  // ---- the turf brow and roof: the front's arch carried back into the hill, spreading as it goes, until the slope closes over it ----
  const N = 14, ring = (z, d) => { const out = [], w = HW+0.2+d*0.32, t = TOP+0.2+d*0.1; for(let i=0;i<=N;i++){ const c = -Math.cos(i/N*Math.PI), x = w*c, y = t*Math.pow(Math.max(0, 1-Math.pow(Math.abs(c), 3)), 1/3), g = gy(x, z); out.push([x, i === 0 || i === N ? Math.min(0, g)-0.2 : y, z, g]); } return out; };
  let back = 0.6; while(back < H.DEEP && ring(-back, back).some(p => p[1] > p[3]-0.05)) back += 0.2; const met = back < H.DEEP;
  const nr = Math.max(2, Math.round(back/0.65)), rings = [[], ring(0.16, 0)]; for(let i=1;i<=nr;i++) rings.push(ring(-back*i/nr, back*i/nr));
  for(let i=0;i<=N;i++){ const c = -Math.cos(i/N*Math.PI)*0.985; rings[0].push([HW*c, i === 0 || i === N ? rings[1][i][1] : rise(HW*c)-0.03, 0.0]); }       // the underside of the brow, back to the stone
  for(let r=2;r<rings.length;r++) for(let i=1;i<N;i++){ const p = rings[r][i], a = Math.sin(i*2.3+r*1.7)*0.06; p[0] += a; p[1] += Math.sin(i*1.3+r*2.9)*0.05; }
  for(let i=1;i<N;i++){ rings[1][i][1] += Math.sin(i*2.1)*0.035; rings[1][i][2] += Math.sin(i*3.7)*0.05; }
  const tv = []; for(let r=0;r<rings.length-1;r++) for(let i=0;i<N;i++) quad(tv, rings[r][i].slice(0, 3), rings[r][i+1].slice(0, 3), rings[r+1][i+1].slice(0, 3), rings[r+1][i].slice(0, 3));
  parts.push([tris(tv), null, TF]);
  // ---- on a slope the gravel stands proud of the hill: stone steps lead off it sideways, along the hill, on whichever side the ground is higher ----
  const sz = 0.72, ss = gy(PATCH[0]+0.3, sz) >= gy(-PATCH[0]-0.3, sz) ? 1 : -1, stairs = gy(ss*(PATCH[0]+0.2), sz) < -0.25;
  if(stairs) for(let i=0;i<12;i++){ const x = ss*(PATCH[0]+0.1+i*0.28), y = 0.03-(i+1)*0.19, g = Math.min(gy(x, sz-0.35), gy(x, sz+0.35)); if(y < gy(x, sz)+0.02) break;
    parts.push([jit(box(0.32, y-g+0.15, 0.72), 0.03), M4(x, (y+g-0.15)/2, sz), one(ST)]); }
  // ---- boulders shouldering the front on both sides, half in the hill ----
  for(const s of [-1, 1]) for(const [x, z, r] of stairs && s === ss ? [[HW+0.32, -0.2, 0.4], [HW+0.75, -0.35, 0.3]] : [[HW+0.3, 0.02, 0.42], [HW+0.72, -0.3, 0.33], [HW+0.12, 0.3, 0.2]]) parts.push([jit(ico(r, 1), r*0.3), M4(s*x, gy(s*x, z)+r*0.35, z, rr(), rr()*6, 0, 1, 0.85, 0.9), one(ST)]);
  // ---- smoke vent: a stub of stone with a copper cowl, just up the slope from the roof ----
  { const x = 0.95, z = -back-0.35, y = gy(x, z); parts.push([jit(cyl(0.17, 0.23, 0.65, 6), 0.04), M4(x, y+0.12, z), ST], [cyl(0.05, 0.05, 0.2, 5), M4(x, y+0.5, z), CU], [new THREE.ConeGeometry(0.2, 0.16, 7), M4(x, y+0.64, z), CU]); }
  // ---- the gravel patch: level, 5 ft out from the door, kerbed with stones; where the ground falls away the kerb becomes a retaining wall ----
  const edge = (a, k) => [PATCH[0]*k*Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)), 0.6), PATCH[1]*k*Math.pow(Math.sin(a), 0.75)], GN = 16, E = [], gv = [], gp = (i, j) => { const [x, z] = edge(i/GN*Math.PI, j/6*0.93); return [x, 0.055+(j ? (hash(i, j, 3, 5)-0.5)*0.035 : 0), z]; };
  for(let j=0;j<6;j++) for(let i=0;i<GN;i++){ const a = gp(i, j), b = gp(i, j+1), c = gp(i+1, j+1), d = gp(i+1, j); gv.push(...a, ...c, ...b); if(j) gv.push(...a, ...d, ...c); }
  parts.push([tris(gv), null, GR]);
  for(let i=0;i<70;i++){ const [x, z] = edge(rr()*Math.PI, Math.sqrt(rr())*0.9); if(z > 0.2) parts.push([new THREE.TetrahedronGeometry(0.03+rr()*0.03, 0), M4(x, 0.07, z, rr()*6, rr()*6, 0), one(GR)]); }
  for(let i=0, L = 0;i<=200;i++){ const p = edge(i/200*Math.PI, 1), q = E[i-1]; if(q) L += Math.hypot(p[0]-q[0], p[1]-q[1]); E.push([p[0], p[1], L]); }
  const rim = u => { const L = Math.min(1, Math.max(0, u))*E[200][2]; let i = 1; while(i < 200 && E[i][2] < L) i++; const a = E[i-1], b = E[i], f = (L-a[2])/(b[2]-a[2] || 1); return [a[0]+(b[0]-a[0])*f, a[1]+(b[1]-a[1])*f]; };   // the rim walked at an even pace, 0 to 1
  const KN = 15; for(let c=0;c<14;c++) for(let i=0;i<KN;i++){                    // kerb stones, course by course down to the ground
    const u = (i+(c % 2 ? 1 : 0.5))/KN; if(u > 0.99) continue; const k = 0.955-c*0.002, [px, pz] = rim(u), [x1, z1] = rim(u+0.02), [x0, z0] = rim(u-0.02), x = px*k, z = pz*k, y = 0.02-c*0.2, g = gy(x, z);
    if(c && g > y+0.09) continue;
    parts.push([jit(box(0.13, c ? 0.2 : 0.17, 0.35), 0.035), M4(x, y+(own && !c ? 0.02 : 0), z-0.02, 0, Math.atan2(x1-x0, z1-z0), 0), one(ST)]); }
  const out = {home:merge(parts, own, own), back, met};
  // ---- its own hillside, when the game's ground is flat there ----
  if(own){
    const W = H.PLOT.side, nx = 20, nz = 16, hv = [], hp = (i, j) => { const x = -W+i/nx*2*W, z = -0.3-j/nz*7.2, y = gy(x, z); return [x, y, z]; };
    for(let j=0;j<nz;j++) for(let i=0;i<nx;i++){ const a = hp(i, j), b = hp(i+1, j), c = hp(i+1, j+1), d = hp(i, j+1); if(Math.max(a[1], b[1], c[1], d[1]) < 0.001) continue; if((i+j) % 2) quad(hv, a, b, c, d); else quad(hv, b, c, d, a); }
    const hb = [[tris(hv), null, TF]]; for(const [x, z, r] of [[-3.1, -1.7, 0.55], [2.95, -2.3, 0.5], [3.3, -1.15, 0.32], [-2.4, -3.3, 0.42]]) hb.push([jit(ico(r, 1), r*0.4), M4(x, gy(x, z)-r*0.35, z-r*0.25, 0, rr()*6, 0, 1.15, 0.9, 1), one(ST)]);   // rock showing through the turf
    out.bank = merge(hb, true, true);
  }
  // ---- door: origin on its hinge (-x edge); dark planks, copper edging, straps, studs and a ring handle ----
  const dk = 'door'; if(!H.cache[dk]){
    const d = [], T = 0.07, zf = T/2, w = dw-0.03, r = w/2, cx = dw/2, y0 = 0.075, P = 6;
    for(let i=0;i<P;i++){ const a = -r+i*w/P, b = a+w/P, q = [WD[i % WD.length]], s2 = new THREE.Shape(); s2.moveTo(a+0.004, y0); s2.lineTo(b-0.004, y0); for(const x of [b-0.004, (a+b)/2, a+0.004]) s2.lineTo(x, dy+Math.sqrt(Math.max(0, r*r-x*x))); d.push([new THREE.ExtrudeGeometry(s2, {depth:T, bevelEnabled:false, steps:1}), M4(cx, 0, -zf), q]); }
    for(const s of [-1, 1]) d.push([box(0.055, dy-y0, T+0.03), M4(cx+s*(r-0.022), (dy+y0)/2, 0), CU]);
    for(let i=0;i<9;i++){ const a = (i+0.5)/9*Math.PI; d.push([box(0.18, 0.055, T+0.03), M4(cx+Math.cos(a)*(r-0.03), dy+Math.sin(a)*(r-0.03), 0, 0, 0, a-Math.PI/2), CU]); }
    d.push([box(w, 0.15, T+0.02), M4(cx, y0+0.075, 0), CU]);                     // kick plate
    for(const y of [0.46, 1.2]){ d.push([box(0.74, 0.07, 0.02), M4(0.39, y, zf+0.01), CU], [new THREE.OctahedronGeometry(0.06, 0), M4(0.78, y, zf+0.008, 0, 0, 0, 1.2, 1, 0.3), CU], [cyl(0.035, 0.035, 0.14, 6), M4(0.0, y, zf), CU]);
      for(const x of [0.2, 0.42, 0.62]) d.push([new THREE.OctahedronGeometry(0.022, 0), M4(x, y, zf+0.022), WD]); }
    d.push([cyl(0.055, 0.055, 0.02, 8), M4(dw-0.17, 0.88, zf+0.01, Math.PI/2, 0, 0), CU], [new THREE.TorusGeometry(0.06, 0.013, 4, 8), M4(dw-0.17, 0.83, zf+0.035), CU]);
    H.cache[dk] = merge(d, true, false);
  }
  out.door = H.cache[dk]; if(own) H.cache[key] = out; return out;
}
// opts (all optional): ground(x, z) height in the home's own space (use UNTGARHOME.survey), turf: list of hex colours to match the game's grass, windows: [left, right] true or false, stone 0-2, glass 0-1
function buildUntgarHome(seed, opts){
  const o = opts || {}, rnd = mulberry((seed || 1)*2749+13), stone = (rnd()*3)|0, glass = rnd() < 0.7 ? 0 : 1, k = rnd(), look = {stone:o.stone ?? stone, glass:o.glass ?? glass, windows:o.windows || (k < 0.8 ? [1, 1] : k < 0.9 ? [1, 0] : [0, 1])};
  const geo = untgarHomeGeos(look, o.ground, o.turf), g = new THREE.Group(), dg = new THREE.Group();
  const mk = (ge, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
  const home = mk(geo.home, g), bank = geo.bank ? mk(geo.bank, g) : null; dg.position.set(-UNTGARHOME.DOOR[0]/2, 0, -0.02); mk(geo.door, dg); g.add(dg);
  return {g, door:dg, home, bank, seed, open:0, back:geo.back, fits:geo.met,
    variant:['blue-grey slate', 'weathered granite', 'brown ironstone'][look.stone]+', '+['hearth-lit', 'crystal-lit'][look.glass]+', '+(look.windows[0] && look.windows[1] ? 'two windows' : 'one window')};
}
function poseUntgarHome(m, pose, t, dt){
  m.open += ((pose === 'open' ? 1 : 0)-m.open)*Math.min(1, dt*2.5);
  m.door.rotation.y = -1.5*m.open;
}
