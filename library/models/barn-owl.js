// ===== MODEL: barnOwl =====
// Barn owl: white heart-shaped face with a brown rim and dark eyes, golden back mottled grey, white breast with dark flecks, barred wings and tail. Size: 0.51 m (1.7 ft) bill to tail, 1.19 m (3.9 ft) wingspan, 0.47 m (1.5 ft) tall standing, like a large hawk; any span on request. Meshes: 11 (7 drawn standing, 9 flying). Triangles: 1,733 (pale) or 1,749 (tawny), of which about 1,110 are drawn standing and 1,460 flying.
// Pivots: pv (the hips, tilts and rolls the whole bird), neck (middle of the head: levels and turns it), head (nod and tilt, inside neck), tail (tail root), legs[0..1] = left, right (hip),
//         wings[0..1] = left, right, each {fold, inner, outer}: fold is the closed wing on the flank, inner sits at the shoulder, outer at the wrist inside inner.
// Poses: stand, perch, walk, fly, glide, hover, pounce, threat, sleep, dead.
// Extra groups: none.
const BARNOWL = {
  SPAN:1.2,                                                                  // m: wingspan of the default bird; buildBarnOwl(seed, span) scales everything from it
  WALK:0.35, FLY:5, GLIDE:6,                                                 // m/s the gaits are drawn for, at the default span
  LEG:0.17, HIP:[0.036, -0.045, -0.03], HEAD:[0, 0.02, 0.192], TAIL:[0, 0.008, -0.12], SHOULDER:[0.062, 0.035, 0.085], WRIST:[0.2, 0, 0],
  LOOKS:['pale', 'tawny']                                                    // seed even or odd: white breast with few flecks, or buff breast with more
};
const barnOwlGeo = {};
function barnOwlGeos(look){
  if(barnOwlGeo[look]) return barnOwlGeo[look];
  const S = a => a.map(col), rr = mulberry(4104+look*77), PI = Math.PI;
  const GOLD = S(look ? ['#b87a34', '#c4873e', '#aa6e2c', '#b98040'] : ['#cd9446', '#d7a154', '#c1873a', '#cf9a50']), GREY = S(['#85807c', '#97918b', '#757170']);
  const WHITE = S(['#f7f3ea', '#efeadf', '#fbf8f1']), UNDER = S(['#fbf0f4', '#f5e9ee', '#fdf4f6']), BREAST = look ? S(['#e6c391', '#ecd0a4', '#dfb981']) : WHITE, BAR = S(look ? ['#69492b', '#745333'] : ['#7d6142', '#886b4a']), FLIGHT = S(look ? ['#cc9a58', '#c49050'] : ['#dfb87a', '#d8ae6c']);
  const RIM = S(['#8a5526', '#7a4920', '#96602e']), RUST = S(['#b9793f', '#a96b35']), EYE = S(['#0d0a09']), BILL = S(['#d8a98c', '#cd9c80']), SHANK = S(['#c9b2a0', '#bda693']), CLAW = S(['#2e2724']), FLECK = S(['#4a3a2e']), PEARL = S(['#f4eee2']);
  const pick = set => set[(rr()*set.length)|0];
  // ---- a mesh is a list of coloured triangles; paint is a colour set, or a function of the triangle's middle that returns one ----
  const soup = () => ({pos:[], cl:[]});
  const tri = (o, a, b, c, paint) => { const set = typeof paint === 'function' ? paint((a[0]+b[0]+c[0])/3, (a[1]+b[1]+c[1])/3, (a[2]+b[2]+c[2])/3) : paint, k = pick(set); o.pos.push(...a, ...b, ...c); for(let i=0;i<3;i++) o.cl.push(k.r, k.g, k.b); };
  const quad = (o, a, b, c, d, paint) => { tri(o, a, b, c, paint); tri(o, a, c, d, paint); };
  const prim = (o, g0, x, y, z, rx, ry, rz, sx, sy, sz, paint) => {
    const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)));
    const P = g.attributes.position, v = i => [P.getX(i), P.getY(i), P.getZ(i)]; for(let i=0;i<P.count;i+=3) tri(o, v(i), v(i+1), v(i+2), paint); g.dispose(); if(g !== g0) g0.dispose(); };
  const done = (o, mirror) => {
    const pos = o.pos.slice(); if(mirror) for(let i=0;i<pos.length;i+=9){ for(let k=0;k<3;k++){ const t = pos[i+3+k]; pos[i+3+k] = pos[i+6+k]; pos[i+6+k] = t; } pos[i] *= -1; pos[i+3] *= -1; pos[i+6] *= -1; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(o.cl.slice(), 3)); g.computeVertexNormals(); g.userData.shared = true; return g; };
  const ico = (r, d) => new THREE.IcosahedronGeometry(r, d), cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n);
  // a feather: a flat ribbon with a rounded tip, barred above and white below. Starts at x, y, z and points back (-z), turned out by ang.
  const feather = (o, x, y, z, ang, len, w, bars) => {
    const s = Math.sin(ang), c = -Math.cos(ang), at = (d, q) => [x+s*d-c*q, y, z+c*d+s*q], n = bars*2;
    for(let i=0;i<n;i++){ const d0 = len*i/n, d1 = len*(i+1)/n, w0 = w/2, w1 = i === n-1 ? w*0.27 : w/2, a = at(d0, -w0), b = at(d0, w0), e = at(d1, w1), f = at(d1, -w1), dark = i % 2 === 1;
      quad(o, a, b, e, f, dark ? BAR : FLIGHT); if(i%2 === 0){ const e1 = at(len*Math.min(n, i+2)/n, i+2 >= n ? w*0.27 : w/2), f1 = at(len*Math.min(n, i+2)/n, i+2 >= n ? -w*0.27 : -w/2); quad(o, a, f1, e1, b, UNDER); } } };
  const upper = () => rr() < 0.3 ? GREY : GOLD;
  const out = {};

  // ---- body: origin at the hips, lying along z as in flight (breast down, head end at +z) ----
  const B = [[-0.15, 0.012, 0.014, 0.012], [-0.115, 0.005, 0.042, 0.036], [-0.07, 0, 0.064, 0.06], [-0.025, 0, 0.078, 0.076], [0.02, 0, 0.086, 0.085], [0.065, 0, 0.088, 0.086], [0.105, 0.004, 0.082, 0.078], [0.145, 0.01, 0.068, 0.064], [0.18, 0.016, 0.05, 0.048]], NS = 12;
  const ringAt = z => { let i = 0; while(i < B.length-2 && z > B[i+1][0]) i++; const f = Math.min(1, Math.max(0, (z-B[i][0])/(B[i+1][0]-B[i][0]))), a = B[i], b = B[i+1]; return [0, 1, 2, 3].map(k => a[k]+(b[k]-a[k])*f); };
  const on = (z, th, lift) => { const r = ringAt(z); return [Math.cos(th)*(r[2]+lift), r[1]+Math.sin(th)*(r[3]+lift), z]; };
  const bodyPaint = (x, y, z) => { const r = ringAt(z), e = (y-r[1])/r[3]; return e > 0.12+rr()*0.22 ? upper() : e > -0.15 && rr() < 0.5 ? BREAST : (look && z > -0.05 ? BREAST : WHITE); };
  const body = soup();
  for(let i=0;i<B.length-1;i++) for(let k=0;k<NS;k++){ const a = k/NS*2*PI, b = (k+1)/NS*2*PI; quad(body, on(B[i][0], a, 0), on(B[i][0], b, 0), on(B[i+1][0], b, 0), on(B[i+1][0], a, 0), bodyPaint); }
  for(let i=0;i<(look ? 20 : 12);i++){ const z = -0.04+0.17*(i+rr())/(look ? 20 : 12), th = -PI/2+((i*0.618+rr()*0.15)%1-0.5)*2.1, d = 0.0065, L = 0.004; quad(body, on(z-d, th, L), on(z, th+d/0.085, L), on(z+d, th, L), on(z, th-d/0.085, L), FLECK); }   // dark flecks on the breast
  out.body = done(body);

  // ---- head: origin at its middle, face to +z ----
  const HALF = [[0, 0.054], [0.021, 0.069], [0.044, 0.07], [0.064, 0.056], [0.071, 0.027], [0.066, -0.006], [0.05, -0.038], [0.027, -0.062], [0, -0.078]];
  const RING = HALF.concat(HALF.slice(1, -1).reverse().map(p => [-p[0], p[1]])).reverse(), n = RING.length;                                   // the heart, anticlockwise seen from the front
  const face = shut => {
    const o = soup(), rim = (k, f, z) => { const p = RING[((k%n)+n)%n]; return [p[0]*f, (p[1]+0.002)*f-0.002, z-Math.abs(p[0])*0.2]; };
    prim(o, ico(0.08, 1), 0, 0.004, -0.021, 0, 0.3, 0, 0.98, 1.0, 0.84, (x, y, z) => y < -0.035 ? (look ? BREAST : WHITE) : upper());
    for(let k=0;k<n;k++){
      quad(o, rim(k, 0.92, 0), rim(k+1, 0.92, 0), rim(k+1, 1.05, 0.056), rim(k, 1.05, 0.056), GOLD);                                    // the ruff behind the rim
      quad(o, rim(k, 1.05, 0.056), rim(k+1, 1.05, 0.056), rim(k+1, 0.89, 0.067), rim(k, 0.89, 0.067), RIM); }                                // the brown rim of the heart
    // two white dishes, one round each eye, meeting in a ridge down the middle
    const top = rim(RING.findIndex(p => p[0] === 0 && p[1] > 0), 0.89, 0.067), bot = rim(RING.findIndex(p => p[0] === 0 && p[1] < 0), 0.89, 0.067), mid = [0, 0.006, 0.079];
    for(const s of [1, -1]){ const eye = [s*0.031, 0.008, 0.05];
      for(let k=0;k<n;k++){ const a = RING[k], b = RING[(k+1)%n]; if((a[0]+b[0])*s > 0) tri(o, eye, rim(k, 0.89, 0.067), rim(k+1, 0.89, 0.067), WHITE); }
      if(s > 0){ tri(o, eye, top, mid, WHITE); tri(o, eye, mid, bot, WHITE); } else { tri(o, eye, mid, top, WHITE); tri(o, eye, bot, mid, WHITE); }
      const q = [[s*0.025, -0.002, 0.066], [s*0.006, 0.002, 0.0815], [s*0.009, -0.024, 0.0795]]; if(s > 0) tri(o, q[0], q[2], q[1], RUST); else tri(o, q[0], q[1], q[2], RUST);                       // the rusty tear mark beside the bill
      if(shut) prim(o, new THREE.BoxGeometry(0.026, 0.0045, 0.006), s*0.031, 0.004, 0.06, 0, s*0.25, s*0.22, 1, 1, 1, FLECK);
      else prim(o, ico(0.0145, 0), s*0.031, 0.008, 0.0575, 0.3, 0.2, 0, 1, 1.12, 0.8, EYE); }
    prim(o, new THREE.ConeGeometry(0.0085, 0.036, 5), 0, -0.02, 0.079, PI-0.12, 0, 0, 1, 1, 1, BILL);
    return done(o); };
  out.head = face(false); out.headShut = face(true);

  // ---- tail: origin at its root, pointing back, short and square, barred ----
  const tail = soup(); for(let i=0;i<6;i++){ const f = i-2.5; feather(tail, f*0.009, -Math.abs(f)*0.002+i*0.0006, 0.01, f*0.09, 0.132-Math.abs(f)*0.002, 0.03, 3); }
  out.tail = done(tail);

  // ---- leg: origin at the hip, hanging down, toes to +z ----
  const leg = soup(), H = BARNOWL.LEG;
  prim(leg, cyl(0.034, 0.014, 0.1, 6), 0, -0.04, 0, 0, 0, 0, 1, 1, 1.1, look ? BREAST : WHITE);
  prim(leg, cyl(0.0095, 0.008, 0.08, 5), 0, -H+0.05, 0, 0, 0, 0, 1, 1, 1, SHANK);
  for(const [a, l] of [[-0.45, 0.042], [0, 0.048], [0.45, 0.042], [PI, 0.03]]){ const s = Math.sin(a), c = Math.cos(a);
    prim(leg, new THREE.BoxGeometry(0.0115, 0.011, l), s*l/2, -H+0.0075, c*l/2, 0, a, 0, 1, 1, 1, SHANK);
    prim(leg, new THREE.ConeGeometry(0.0055, 0.022, 4), s*(l+0.006), -H+0.0065, c*(l+0.006), PI/2+0.25, a, 0, 1, 1, 1, CLAW); }
  out.leg = done(leg);

  // ---- closed wing: a shield laid over the flank, in the body's own space; the tips cross above the tail ----
  const F = [[0.135, 1.05, 0.25, 0], [0.105, 1.3, -0.35, 0.013], [0.06, 1.42, -0.6, 0.017], [0.01, 1.45, -0.66, 0.018], [-0.045, 1.45, -0.55, 0.018], [-0.095, 1.45, -0.3, 0.02], [-0.145, 1.45, 0.0, 0.03], [-0.195, 1.45, 0.25, 0.032], [-0.238, 1.35, 0.75, 0.03]], NC = 5;
  const fp = (i, k) => { const [z, hi, lo, lift] = F[i], th = hi+(lo-hi)*k/NC, edge = k === 0 || k === NC ? 0.2 : 1, r = ringAt(z), tip = Math.max(0, -0.1-z); return [Math.cos(th)*(Math.max(r[2], 0.03)+lift*edge), r[1]+tip*0.12+Math.sin(th)*(Math.max(r[3], 0.012)+lift*edge), z]; };
  const fold = soup();
  for(let i=0;i<F.length-1;i++) for(let k=0;k<NC;k++){ const a = fp(i, k), b = fp(i+1, k), c = fp(i+1, k+1), d = fp(i, k+1), flight = i >= 4 && (k >= 2 || i >= 6);
    quad(fold, a, d, c, b, flight ? (i%2 ? BAR : FLIGHT) : upper); if(i >= 4) quad(fold, a, b, c, d, WHITE); }
  for(let j=0;j<9;j++){ const i = 1+(j%4), k = 1+(rr()*3)|0, a = fp(i, k), c = fp(i+1, k+1), u = 0.5, p = [0, 1, 2].map(q => a[q]+(c[q]-a[q])*u), L = 0.004, e = 0.007, nx = p[0] > 0.02 ? 1 : 0, ny = Math.max(0, p[1]/0.08);     // pale pearls on the coverts
    const c0 = [p[0]+L*nx, p[1]+L*ny, p[2]]; quad(fold, [c0[0], c0[1], c0[2]-e], [c0[0]+e*ny*0.7, c0[1]-e*0.7, c0[2]], [c0[0], c0[1], c0[2]+e], [c0[0]-e*ny*0.7, c0[1]+e*0.7, c0[2]], j%3 ? PEARL : FLECK); }
  out.foldL = done(fold); out.foldR = done(fold, true);

  // ---- open wing, drawn for the left (+x): coverts are a thin arched skin, the flight feathers fan out behind them ----
  const skin = (o, st, spots) => {                                            // stations [x, z of the leading edge, z of the trailing edge, thickness]
    const P = st.map(([x, zl, zt, h]) => [[x, 0, zl], [x, h, zl+(zt-zl)*0.22], [x, h*0.75, zl+(zt-zl)*0.6], [x, 0.004, zt]]);
    for(let i=0;i<st.length-1;i++){ const a = P[i], b = P[i+1]; for(let k=0;k<3;k++) quad(o, a[k], b[k], b[k+1], a[k+1], upper); quad(o, a[0], a[3], b[3], b[0], UNDER);
      if(spots) for(let k=1;k<3;k++){ const p = [0, 1, 2].map(q => (a[k][q]+b[k][q]+a[k+1][q]+b[k+1][q])/4), e = 0.006, y = p[1]+0.004; quad(o, [p[0]-e, y, p[2]], [p[0], y, p[2]+e], [p[0]+e, y, p[2]], [p[0], y, p[2]-e], (i+k)%2 ? PEARL : FLECK); } }
    const z = P[P.length-1]; tri(o, z[0], z[2], z[1], GOLD); tri(o, z[0], z[3], z[2], GOLD); };
  const inner = soup(), outer = soup();
  for(let i=0;i<6;i++) feather(inner, 0.0+i*0.038, -0.001-i*0.0007, -0.03, 0.02+i*0.01, 0.145-Math.max(0, 1-i)*0.01, 0.046, 3);
  skin(inner, [[-0.02, 0.03, -0.1, 0.018], [0.065, 0.04, -0.1, 0.019], [0.135, 0.042, -0.095, 0.017], [0.205, 0.036, -0.085, 0.014]], true);
  const PR = [[0.004, 0.10, 0.15], [0.026, 0.24, 0.165], [0.05, 0.4, 0.185], [0.072, 0.58, 0.205], [0.092, 0.78, 0.22], [0.108, 1.0, 0.23], [0.12, 1.2, 0.232], [0.128, 1.38, 0.212]];
  PR.forEach(([x, ang, len], i) => feather(outer, x, -0.0055+i*0.0007, -0.012-i*0.0005, ang, len, 0.047-i*0.0015, 3));
  skin(outer, [[0, 0.036, -0.085, 0.014], [0.07, 0.026, -0.075, 0.012], [0.145, 0.008, -0.03, 0.006]], true);
  out.innerL = done(inner); out.innerR = done(inner, true); out.outerL = done(outer); out.outerR = done(outer, true);
  return barnOwlGeo[look] = out;
}
function buildBarnOwl(seed, span){
  seed = seed || 1; const C = BARNOWL, look = seed % 2, geo = barnOwlGeos(look), g = new THREE.Group(), size = new THREE.Group(), pv = new THREE.Group(), sc = (span || C.SPAN)/C.SPAN;
  const mk = (ge, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; p.add(m); return m; };
  const at = (p, x, y, z) => { const q = new THREE.Group(); q.position.set(x, y, z); p.add(q); return q; };
  size.scale.setScalar(sc); g.add(size); size.add(pv); mk(geo.body, pv);
  const neck = at(pv, ...C.HEAD), head = at(neck, 0, 0, 0), headMesh = mk(geo.head, head), tail = at(pv, ...C.TAIL); mk(geo.tail, tail);
  const legs = [1, -1].map(s => { const l = at(pv, s*C.HIP[0], C.HIP[1], C.HIP[2]); mk(geo.leg, l); return l; });
  const wings = [1, -1].map(s => { const L = s > 0 ? 'L' : 'R', fold = at(pv, 0, 0, 0), inner = at(pv, s*C.SHOULDER[0], C.SHOULDER[1], C.SHOULDER[2]), outer = at(inner, s*C.WRIST[0], C.WRIST[1], C.WRIST[2]);
    mk(geo['fold'+L], fold); mk(geo['inner'+L], inner); mk(geo['outer'+L], outer); return {fold, inner, outer}; });
  const m = {g, size, pv, neck, head, headMesh, tail, legs, wings, geo, seed, scale:sc, look:C.LOOKS[look]}; poseBarnOwl(m, 'stand', 0, 1); return m;
}
function poseBarnOwl(m, pose, t, dt){
  const C = BARNOWL, TAU = Math.PI*2, first = !m.k, k = m.k || (m.k = {ph:0}); dt = dt === undefined ? 0.016 : dt;
  const ease = (key, to, r) => k[key] = first || k[key] === undefined ? to : k[key]+(to-k[key])*(1-Math.exp(-r*dt));
  if(k.pose !== pose){ k.pose = pose; k.since = 0; } k.since += dt;
  const u = t+m.seed*1.7, HZ = {fly:2.4, hover:3.6, walk:1.6}[pose] || 0; k.ph = (k.ph+HZ*dt) % 1;
  const sn = Math.sin(TAU*k.ph), cs = Math.cos(TAU*k.ph), air = pose === 'fly' || pose === 'glide' || pose === 'hover' || pose === 'pounce';
  // targets: lean (0 = flat out, 1.5 = upright), roll, body bob; head yaw, nod, tilt; tail lift and spread; legs from straight down; wing opening left and right; wing raise, sweep, twist and bend at the wrist
  let lean = 0.95, roll = 0, bob = 0, yaw = 0, nod = 0, tilt = 0, tx = 0.18, fan = 0.62, leg = [0, 0], open = [0, 0], up = 0.05, sweep = 0, twist = 0, bend = 0, bendY = 0;
  const glance = (a, p) => { const c = (u/p) % 1, s = v => { v = Math.min(1, Math.max(0, v)); return v*v*(3-2*v); }, hold = Math.floor(u/p), aim = i => a*Math.sin(i*2.4+m.seed); return aim(hold)+(aim(hold+1)-aim(hold))*s((c-0.82)/0.18); };   // hold still, then a quick turn
  if(pose === 'stand' || pose === 'perch'){ yaw = glance(pose === 'perch' ? 2.2 : 1.5, 2.6); tilt = glance(0.28, 3.7); nod = 0.06+0.05*Math.sin(u*0.7); if(pose === 'perch'){ lean = 1.18; tx = 0; } }
  else if(pose === 'walk'){ lean = 0.8; roll = 0.09*sn; bob = 0.006*Math.abs(cs); leg = [0.42*sn, -0.42*sn]; nod = 0.12+0.06*cs; tx = 0.12; }
  else if(pose === 'fly'){ lean = 0.1; bob = -0.022*sn; open = [1, 1]; up = 0.12+0.62*sn; bend = 0.34*Math.sin(TAU*k.ph-1.15)-0.05; bendY = 0.28*Math.max(0, cs); twist = 0.16*cs; tx = -0.04; fan = 0.85; leg = [1.42, 1.42]; nod = 0.12; }
  else if(pose === 'glide'){ lean = 0.05; roll = 0.09*Math.sin(u*0.8); open = [1, 1]; up = 0.13+0.02*Math.sin(u*1.9); bend = 0.06+0.02*Math.sin(u*1.9+1); fan = 0.9; leg = [1.42, 1.42]; nod = 0.22; yaw = 0.3*Math.sin(u*0.6); tx = 0; }
  else if(pose === 'hover'){ lean = 0.72; bob = -0.018*sn; open = [1, 1]; up = 0.2+0.68*sn; bend = 0.34*Math.sin(TAU*k.ph-1.15); bendY = 0.3*Math.max(0, cs); twist = 0.3*cs+0.1; tx = -0.35; fan = 1.25; leg = [0.35, 0.25]; nod = 0.75; }
  else if(pose === 'pounce'){ lean = 0.55; open = [1, 1]; up = 0.85+0.03*Math.sin(u*9); bend = 0.2; sweep = 0.12; tx = -0.4; fan = 1.35; leg = [-0.75, -0.65]; nod = 0.7; }
  else if(pose === 'threat'){ lean = 0.42; open = [1, 1]; up = 0.3+0.03*Math.sin(u*5); bend = -0.12; sweep = -0.1; twist = 0.85; tx = 0.3; fan = 1.2; yaw = 0.35*Math.sin(u*2.1); tilt = 0.3*Math.sin(u*2.1+0.4); nod = 0.15; roll = 0.07*Math.sin(u*2.1); }
  else if(pose === 'sleep'){ lean = 1.02; nod = 0.32; tilt = 0.08; bob = 0.003*Math.sin(u*1.3); }
  const dead = pose === 'dead'; if(dead){ lean = -0.04; roll = 0.16; open = [1, 0]; up = -0.34; bend = -0.04; sweep = 0.4; bendY = 0.35; yaw = -1.0; nod = 0.1; tilt = 0.2; tx = 0.03; fan = 0.8; leg = [1.5, 1.42]; }
  const r = pose === 'pounce' ? 12 : dead ? 5 : 7, q = HZ && k.since > 0.4 ? 60 : r+3;                                                              // flapping parts follow the beat closely once under way
  lean = ease('lean', lean, r); roll = ease('roll', roll, r); bob = ease('bob', bob, q);
  // standing: the hips sit just high enough for the feet to touch the ground. In the air they stay at the same height above m.g, so taking off never jumps
  const a = ease('air', air ? 1 : 0, r), d = ease('dead', dead ? 1 : 0, r), hipY = C.HIP[1]*Math.cos(lean)+C.HIP[2]*Math.sin(lean), stand = C.LEG*Math.cos(Math.max(Math.abs(k.l0 || 0), Math.abs(k.l1 || 0))*(1-a)*(1-d)*0.6)-hipY;
  m.pv.position.set(0, (stand*(1-a)+0.22*a)*(1-d)+0.095*d+bob, 0); m.pv.rotation.set(-lean, 0, roll);
  m.neck.rotation.set(lean, ease('yaw', yaw, dead ? 5 : 14), 0); m.head.rotation.set(ease('nod', nod, r), 0, ease('tilt', tilt, 8)-roll*(1-d));
  m.headMesh.geometry = pose === 'sleep' && k.since > 0.6 || d > 0.7 ? m.geo.headShut : m.geo.head;
  m.tail.rotation.set(ease('tx', tx, r), 0, 0); m.tail.scale.set(ease('fan', fan, r), 1, 1);
  for(let i=0;i<2;i++){ const s = i ? -1 : 1, W = m.wings[i], o = ease('o'+i, open[i], 9), shut = 1-o;
    m.legs[i].rotation.set(lean*(1-a)*(1-d)+ease('l'+i, leg[i], HZ && !air ? 60 : dead ? 14 : r), s*1.4*d, -roll*(1-a)*(1-d));
    W.fold.visible = o < 0.12; W.inner.visible = !W.fold.visible;                                                                                  // the closed wing gives way to the open one as it starts to spread
    W.inner.scale.setScalar(0.5+0.5*o);
    W.inner.rotation.set((i ? k.tw1 = ease('tw1', twist, q) : ease('tw0', twist, q)), s*(ease('sw'+i, sweep, r)+1.2*shut), s*(ease('up'+i, up, q)-0.3*shut));
    W.outer.rotation.set(0, s*(ease('by'+i, bendY, q)+0.5*shut), s*ease('be'+i, bend, q)); }
}
