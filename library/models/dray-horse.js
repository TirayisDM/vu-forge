// ===== MODEL: drayHorse =====
// Dray horse: a heavy horse in driving harness (collar, saddle, girth, shaft loops, breeching, bridle) for the water wagon. Size: 1.65 m at the withers (16.1 hands), about 2.2 m to the ears, 2.6 m nose to tail, 1.08 m across the shaft loops. Meshes: 13. Triangles: 2,452.
// Pivots: pv (middle of the body), neck (base of the neck), head (poll), tail (tail head), legs[0..3] = FL, FR, HL, HR, each {up, lo} (shoulder or hip; knee or hock), bit (the ring a lead rope ties to, on its left). harness is a mesh the game can hide.
// Poses: stand, walk (m.pace sets its speed, m/s), graze, drink, dead. Extra groups: none.
const DRAYHORSE = {
  WITHERS:1.65, BODY_Y:1.15, NECK:[0, 1.36, 0.6], POLL:[0, 0.66, 0.4], FACE:0.85, MOUTH:[0, -0.1, 0.58],
  SHOULDER:[0.2, 1.08, 0.5], HIP:[0.2, 1.16, -0.62], KNEE:-0.54, HOCK:[-0.56, -0.1], TAIL:[0, 1.42, -0.95],
  WALK:1.2, REACH:{graze:0.04, drink:0.55},                                     // m/s; lip height for each feeding pose, set m.reach to change it
  DIP:[0.12, 0.12],                                                               // m: how far the base of the neck drops and slides forward when the head is right down
  LEAD:[0.8, 1.2],                                                              // whoever leads it walks here, at its left shoulder (its own frame: x, z)
  DEAD_Y:0.46, COATS:['bay', 'black', 'chestnut', 'dapple grey', 'dun'], cache:{}
};
function drayHorseGeos(coat, mark){
  const key = coat+'_'+mark; if(DRAYHORSE.cache[key]) return DRAYHORSE.cache[key];
  const W = DRAYHORSE, S = a => a.map(col), rr = mulberry(7717+coat*61+mark*13), PI = Math.PI;
  const C = [{b:['#6b3d24', '#744328', '#623720'], m:['#1d1816', '#26201d'], l:['#2a201b', '#33271f']}, {b:['#262322', '#2d2a28', '#201d1c'], m:['#141212', '#1b1818'], l:['#1d1a19', '#252120']}, {b:['#8a4d2a', '#93552f', '#804625'], m:['#b98a55', '#ad7f4b'], l:['#7a4425', '#70401f']},
    {b:['#9b9b98', '#a8a8a4', '#8d8d8a', '#b5b4af'], m:['#5d5c5a', '#6b6a67'], l:['#5a5957', '#686764']}, {b:['#b0905e', '#a78756', '#b99967'], m:['#2b2320', '#352b26'], l:['#4a3a2a', '#3f3124']}][coat];
  const B = S(C.b), MANE = S(C.m), LEG = S(C.l), WHITE = S(['#e6e1d6', '#dcd6ca']), HOOF = S(['#3a332c', '#2f2924']), DARK = S(['#171412']), NOSE = coat === 3 ? S(['#4a4745']) : S(['#3a2b25', '#32251f']), LTH = S(['#3a261a', '#442d1f', '#32211a']), PAD = S(['#8a6d45', '#7d623d']), BRASS = S(['#c29a45', '#b38c3b']);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(V(x || 0, y || 0, z || 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), V(sx || 1, sy || 1, sz || 1));
  const merge = parts => { const pos = [], cl = [];
    for(const [g0, m, pick] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; if(m) g.applyMatrix4(m); const Q = g.attributes.position;
      for(let i=0;i<Q.count;i+=3){ const set = typeof pick === 'function' ? pick((Q.getX(i)+Q.getX(i+1)+Q.getX(i+2))/3, (Q.getY(i)+Q.getY(i+1)+Q.getY(i+2))/3, (Q.getZ(i)+Q.getZ(i+1)+Q.getZ(i+2))/3) : pick, c = set[(rr()*set.length)|0];
        for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); } }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); out.computeVertexNormals(); out.userData.shared = true; return out; };
  const ico = (r, d) => new THREE.IcosahedronGeometry(r, d === undefined ? 1 : d), box = (a, b, c) => new THREE.BoxGeometry(a, b, c), cyl = (a, b, h, n, open) => new THREE.CylinderGeometry(a, b, h, n, 1, !!open);
  // a tube through rings [x, y, z, half width, half depth, pitch], for a smooth neck and head
  const loft = (R, n) => { const p = [], P = R.map(([x, y, z, a, b, q]) => Array.from({length:n}, (_, i) => { const w = i/n*2*PI, u = Math.cos(w)*b; return V(x+Math.sin(w)*a, y+u*Math.cos(q), z+u*Math.sin(q)); })), tri = (a, b, c) => p.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    for(let r=0;r<R.length-1;r++) for(let i=0;i<n;i++){ const j = (i+1)%n; tri(P[r][i], P[r+1][i], P[r][j]); tri(P[r][j], P[r+1][i], P[r+1][j]); }
    for(let i=1;i<n-1;i++){ tri(P[0][0], P[0][i], P[0][i+1]); const e = P[R.length-1]; tri(e[0], e[i+1], e[i]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return g; };
  const out = {};
  out.body = merge([
    [ico(0.36, 1), M4(0, 1.17, -0.06, 0, 0, 0, 1.0, 1.02, 2.1), B], [ico(0.35, 1), M4(0, 1.2, 0.42, 0, 0, 0, 0.98, 1.16, 1.0), B], [ico(0.36, 1), M4(0, 1.27, -0.6, 0, 0, 0, 1.06, 1.0, 1.05), B],
    [ico(0.15, 1), M4(0, 1.53, 0.32, 0, 0, 0, 0.85, 0.75, 1.9), B], [ico(0.2, 1), M4(0, 1.03, 0.68, 0, 0, 0, 1.15, 1.1, 0.8), B]]);
  // ---- harness: everything rides on the body, the shafts pass through the loops at x = +-0.47, y = 1.04 ----
  const h = [], band = (y, z, a, b, w, tilt, n, set) => h.push([cyl(1, 1, w, n || 14, true), M4(0, y, z, PI/2+(tilt || 0), 0, 0, a, 1, b), set || LTH]);
  h.push([new THREE.TorusGeometry(0.36, 0.062, 6, 14), M4(0, 1.27, 0.66, -0.28, 0, 0, 0.86, 1.2, 1.1), (x, y, z) => z > 0.7+(1.27-y)*0.28 ? LTH : PAD]);                           // padded collar
  for(const s of [1, -1]){ h.push([box(0.035, 0.66, 0.04), M4(s*0.33, 1.3, 0.72, -0.28, 0, s*0.1), LTH], [ico(0.035, 0), M4(s*0.3, 1.66, 0.6), BRASS]);                          // hames
    h.push([box(0.03, 0.045, 1.0), M4(s*0.395, 1.17, 0.2), LTH], [new THREE.TorusGeometry(0.055, 0.014, 4, 8), M4(s*0.47, 1.04, 0.12), LTH], [box(0.03, 0.42, 0.05), M4(s*0.425, 1.28, 0.12, 0, 0, s*0.2), LTH]);         // traces, shaft loops
    h.push([box(0.03, 0.055, 0.99), M4(s*0.385, 1.06, -0.5, -0.03, s*0.05), LTH], [box(0.03, 0.5, 0.04), M4(s*0.36, 1.29, -0.66, 0, 0, s*0.35), LTH]); }                                 // breeching and its hip straps
  band(1.18, 0.12, 0.385, 0.395, 0.07); h.push([box(0.3, 0.07, 0.2), M4(0, 1.585, 0.12), PAD], [box(0.12, 0.05, 0.14), M4(0, 1.63, 0.12), LTH], [box(0.045, 0.03, 0.9), M4(0, 1.6, -0.3, 0.02), LTH]);                 // girth, saddle pad, back strap
  h.push([box(0.74, 0.055, 0.03), M4(0, 1.05, -0.985), LTH], [box(0.46, 0.03, 0.04), M4(0, 1.61, -0.66), LTH]);
  out.harness = merge(h);
  // ---- neck, with the mane along its crest; origin at its base ----
  const crest = Array.from({length:6}, (_, i) => { const u = i/5; return [box(0.07, 0.2, 0.17), M4(0.035, 0.24+u*0.52, -0.1+u*0.36, 0.55, 0, 0.18), MANE]; });
  out.neck = merge([[loft([[0, -0.12, -0.02, 0.2, 0.36, -0.9], [0, 0.2, 0.17, 0.155, 0.27, -0.95], [0, 0.46, 0.3, 0.115, 0.19, -0.85], [0, 0.66, 0.38, 0.09, 0.13, -0.6]], 8), null, B], ...crest]);
  // ---- head; origin at the poll. The face runs down +z in its own frame ----
  const face = new THREE.Matrix4().makeRotationX(W.FACE), F = (...a) => face.clone().multiply(M4(...a)), inv = face.clone().invert(), q = V(0, 0, 0);
  const skin = (x, y, z) => { q.set(x, y, z).applyMatrix4(inv); return q.z > 0.5 ? (mark === 1 ? WHITE : NOSE) : mark && q.y > 0.03 && Math.abs(q.x) < 0.05 && q.z > 0.05 ? WHITE : B; };
  const hd = [[loft([[0, -0.02, -0.06, 0.08, 0.1, 0], [0, -0.02, 0.06, 0.115, 0.135, 0], [0, -0.04, 0.2, 0.1, 0.14, 0], [0, -0.03, 0.38, 0.07, 0.095, 0], [0, -0.03, 0.52, 0.078, 0.085, 0], [0, -0.04, 0.6, 0.058, 0.06, 0]], 8), face.clone(), skin]];
  hd.push([box(0.07, 0.05, 0.24), F(0.02, 0.115, 0.07), MANE]);
  for(const s of [1, -1]){ hd.push([new THREE.ConeGeometry(0.042, 0.16, 4), F(s*0.075, 0.13, -0.07, -0.75, 0, -s*0.2), B], [box(0.03, 0.04, 0.045), F(s*0.103, 0.035, 0.13), DARK], [box(0.02, 0.03, 0.03), F(s*0.062, 0.0, 0.565), DARK]);
    hd.push([box(0.016, 0.03, 0.46), F(s*0.104, -0.02, 0.24, 0, s*0.09), LTH], [box(0.012, 0.13, 0.13), F(s*0.135, 0.05, 0.12, 0, s*0.3), LTH], [new THREE.TorusGeometry(0.028, 0.008, 4, 7), F(s*0.088, -0.07, 0.47, 0, PI/2), BRASS]); }        // cheek straps, blinkers, bit rings
  hd.push([box(0.23, 0.03, 0.035), F(0, 0.115, 0.03), LTH], [box(0.17, 0.2, 0.03), F(0, -0.03, 0.4), LTH]);
  out.head = merge(hd);
  // ---- legs: heavy, with white or dark feather over the hooves ----
  const sock = mark ? WHITE : LEG;
  out.legFU = merge([[ico(0.18, 1), M4(0, 0, 0, 0, 0, 0, 0.75, 1.5, 1.05), B], [cyl(0.12, 0.078, 0.42, 7), M4(0, -0.33, 0), (x, y) => y < -0.42 ? LEG : B]]);
  const foot = (y, z) => [[cyl(0.066, 0.118, 0.17, 8), M4(0, y+0.155, z-0.005), sock], [cyl(0.095, 0.122, 0.1, 8), M4(0, y+0.05, z+0.02), HOOF]];
  out.legFL = merge([[ico(0.085, 0), null, LEG], [cyl(0.066, 0.056, 0.36, 7), M4(0, -0.2, 0), LEG], ...foot(-(W.SHOULDER[1]+W.KNEE), 0.01)]);
  out.legHU = merge([[ico(0.25, 1), M4(0, 0, 0, 0.2, 0, 0, 0.72, 1.25, 1.05), B], [cyl(0.15, 0.08, 0.44, 7), M4(0, -0.36, -0.03, 0.2), (x, y) => y < -0.46 ? LEG : B], [ico(0.085, 0), M4(0, W.HOCK[0], W.HOCK[1]), LEG]]);
  out.legHL = merge([[cyl(0.07, 0.058, 0.42, 7), M4(0, -0.22, 0.02, -0.07), LEG], ...foot(-(W.HIP[1]+W.HOCK[0]), 0.05)]);
  out.tail = merge([[ico(0.07, 1), M4(0, -0.05, -0.04), B], [cyl(0.05, 0.095, 0.5, 7), M4(0, -0.32, -0.09, 0.08), MANE], [cyl(0.095, 0.03, 0.36, 7), M4(0, -0.74, -0.12, 0.05), MANE]]);
  return W.cache[key] = out;
}
function buildDrayHorse(seed, coat){
  const r = mulberry((seed || 1)*911+7), W = DRAYHORSE; let c = (r()*5)|0; const mark = [0, 1, 2][(r()*3)|0]; if(seed === undefined || seed === 1) c = 0; if(coat !== undefined) c = coat;
  const geo = drayHorseGeos(c, seed === undefined || seed === 1 ? 2 : mark), O = () => new THREE.Group(), g = O(), pv = O(), rig = O(), mk = (ge, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; p.add(m); return m; }, grp = (p, a) => { const o = O(); o.position.set(...a); o.rotation.order = 'YXZ'; p.add(o); return o; };
  pv.position.y = W.BODY_Y; rig.position.y = -W.BODY_Y; pv.add(rig); g.add(pv); mk(geo.body, rig); const harness = mk(geo.harness, rig);
  const neck = grp(rig, W.NECK), head = grp(neck, W.POLL), tail = grp(rig, W.TAIL), bit = O(), cf = Math.cos(W.FACE), sf = Math.sin(W.FACE); mk(geo.neck, neck); mk(geo.head, head); mk(geo.tail, tail); bit.position.set(0.095, -0.07*cf-0.47*sf, -0.07*sf+0.47*cf); head.add(bit);
  const legs = [[1, 1], [1, -1], [0, 1], [0, -1]].map(([f, s]) => { const a = f ? W.SHOULDER : W.HIP, up = grp(rig, [s*a[0], a[1], a[2]]), lo = grp(up, f ? [0, W.KNEE, 0] : [0, ...W.HOCK]); mk(f ? geo.legFU : geo.legHU, up); mk(f ? geo.legFL : geo.legHL, lo); return {up, lo}; });
  return {g, pv, rig, neck, head, tail, legs, harness, bit, geo, seed, coat:c, variant:W.COATS[c], pace:W.WALK, reach:null, k:{a:0, ph:0, d:0, nx:0, ny:0, hx:0}};
}
function poseDrayHorse(m, pose, t, dt){
  const W = DRAYHORSE, k = m.k, PI = Math.PI, mix = (a, b, u) => a+(b-a)*u, sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x*x*(3-2*x); dt = Math.min(dt, 0.1);
  // ---- gait: a four-beat walk. Stride length and step rate both follow m.pace, so the feet match the ground ----
  const v = Math.max(0.15, m.pace), T = Math.sqrt(v/W.WALK), A = 0.31*T, beta = 0.62, hz = v*beta/(4*0.5*1.08*Math.sin(A))*1; k.a += ((pose === 'walk' ? 1 : 0)-k.a)*Math.min(1, dt*5);
  if(k.a > 0.02) k.ph = (k.ph+dt*hz) % 1;
  k.d = pose === 'dead' ? Math.min(1, k.d+dt*0.8) : Math.max(0, k.d-dt*0.8); const d = sm(k.d), buckle = Math.sin(PI*Math.min(1, k.d*1.6))*(1-d), rest = sm((Math.sin(t*0.21+m.seed)+0.1)*3)*(pose === 'stand' ? 1 : 0);
  k.rest = (k.rest || 0)+(rest-(k.rest || 0))*Math.min(1, dt*2);
  const DEAD = [[-0.5, 0.6], [-0.2, 0.35], [0.2, -0.4], [0.45, -0.2]], low = [];
  [0.25, 0.75, 0, 0.5].forEach((off, i) => { const f = i < 2, u = (k.ph+off) % 1; let up, lo = 0; if(u < beta) up = -A+2*A*u/beta; else { const s = (u-beta)/(1-beta); up = A-2*A*sm(s); lo = Math.sin(PI*s)*(f ? 0.95 : -0.5)*T; if(!f) up -= Math.sin(PI*s)*0.12*T; }
    up *= k.a; lo *= k.a; if(i === 3){ up -= 0.16*k.rest; lo -= 0.3*k.rest*0; } if(pose === 'graze' && f) up += (i ? 0.12 : -0.2)*(1-k.a);
    if(!f && u < beta) lo += 0; up += (f ? -0.35 : 0.3)*buckle; lo += (f ? 1 : -0.8)*buckle; up = mix(up, DEAD[i][0], d); lo = mix(lo, DEAD[i][1], d); m.legs[i].up.rotation.x = up; m.legs[i].lo.rotation.x = lo;
    // the lowest edge of this hoof, so the body can ride on the standing legs
    const L = f ? [W.KNEE, 0, -(W.SHOULDER[1]+W.KNEE), 0.03] : [W.HOCK[0], W.HOCK[1], -(W.HIP[1]+W.HOCK[0]), 0.07], y0 = f ? W.SHOULDER[1] : W.HIP[1], c1 = Math.cos(up), s1 = Math.sin(up), c2 = Math.cos(up+lo), s2 = Math.sin(up+lo), at = z => y0+L[0]*c1-L[1]*s1+L[2]*c2-z*s2; low.push(Math.min(at(L[3]-0.122), at(L[3]+0.122))); });
  const lift = Math.min(...low);
  m.pv.position.y = mix(W.BODY_Y-lift, W.DEAD_Y, d)-0.2*buckle; m.pv.rotation.set(0, 0, mix(0.012*Math.sin(2*PI*k.ph)*k.a, -1.52, d));
  // ---- neck and head: bring the lips to a height for grazing and drinking ----
  const lip = n => { const h = -0.92*n, r = (y, z, a) => [y*Math.cos(a)-z*Math.sin(a), y*Math.sin(a)+z*Math.cos(a)], p = r(W.POLL[1], W.POLL[2], n), q = r(W.MOUTH[1], W.MOUTH[2], W.FACE+n+h); return W.NECK[1]-W.DIP[0]*Math.min(1, n/2)+p[0]+q[0]; };
  let nx = 0.02, hx = 0, ny = 0; const y = m.reach === null ? W.REACH[pose] : m.reach;
  if(pose === 'graze' || pose === 'drink'){ let a = 0, b = 2.4; for(let i=0;i<20;i++){ const c = (a+b)/2; if(lip(c) > y) a = c; else b = c; } nx = a; hx = -0.92*nx+(pose === 'graze' ? 0.05*Math.max(0, Math.sin(t*3.4)) : 0.02*Math.sin(t*5)); ny = pose === 'graze' ? 0.14*Math.sin(t*0.5) : 0; }
  if(pose === 'walk'){ nx = 0.16+0.045*Math.sin(4*PI*k.ph); hx = -0.06; }
  if(pose === 'stand'){ nx = 0.05+0.14*k.rest+0.02*Math.sin(t*0.9); hx = 0.05*k.rest; ny = 0.16*Math.sin(t*0.33)*Math.max(0, Math.sin(t*0.17)); }
  const e = Math.min(1, dt*3); k.nx += (nx-k.nx)*e; k.hx += (hx-k.hx)*e; k.ny += (ny-k.ny)*e; m.neck.rotation.set(mix(k.nx, 0.35, d), mix(k.ny, 0, d), 0); m.head.rotation.set(mix(k.hx, -0.5, d), 0, 0);
  const dip = Math.max(0, Math.min(1, k.nx/2))*(1-d); m.neck.position.set(0, W.NECK[1]-W.DIP[0]*dip, W.NECK[2]+W.DIP[1]*dip);
  const flick = Math.pow(Math.max(0, Math.sin(t*0.6+m.seed)), 8); m.tail.rotation.set(mix(0.08+0.06*k.a, 0.5, d), 0, mix(Math.sin(t*2.6)*(0.05+0.45*flick)+0.08*k.a*Math.sin(2*PI*k.ph), 0.1, d));
}
