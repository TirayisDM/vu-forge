// ===== MODEL: goblin dog =====
// The goblins' war dog: high-shouldered, mangy, bat-eared, with an underbite. Carries a goblin scout.
// Size: 0.71 m (28 in) at the shoulder, about 1.6 m (5.2 ft) nose to tail tip. Meshes: 7, and an eighth for the saddle. Triangles: 1,485, with the saddle 1,829.
// Pivots: pv (hips, tips the body), rig (body), head (base of the neck), tail (root), legs[0-3] (front left, front right, hind left, hind right), seat (where a rider's hips go).
// Poses: stand, walk, trot, run, stalk, sit, lie, snarl, bite, howl, dead. Extra groups: none. A rider is put up with GOBDOG.mount and hangs from m.seat.
const GOBDOG = {
  SHOULDER:0.71, FORE:0.52, HIND:0.5, HIPZ:-0.33, SEAT:[0, 0.725, -0.03],            // m: top of the shoulder; height of the leg joints; where the rider's hips go
  COATS:[['#7a6a4c', '#6e5f44', '#857456'], ['#5b5650', '#514c47', '#66605a'], ['#7d5236', '#71492f', '#895c3e']], COAT_NAME:['dun', 'ash grey', 'rust'],
  POSES:['stand', 'walk', 'trot', 'run', 'stalk', 'sit', 'lie', 'snarl', 'bite', 'howl', 'dead'], RIDE:['stand', 'walk', 'trot', 'run', 'stalk', 'snarl', 'bite'],      // RIDE: the poses that carry a rider
  // swing (rad), strides per second, and how much farther it flies than its legs reach; speed = 4 * FORE * sin(swing) * strides * flight, m/s
  GAIT:{walk:[0.36, 1.65, 1], trot:[0.5, 2.6, 1], run:[0.78, 2.6, 1.4], stalk:[0.26, 1.1, 1]}, cache:{}
};
GOBDOG.speed = pose => { const g = GOBDOG.GAIT[pose]; return g ? 4*GOBDOG.FORE*Math.sin(g[0])*g[1]*g[2] : 0; };
function gobDogGeos(coat){
  if(GOBDOG.cache[coat]) return GOBDOG.cache[coat];
  const S = a => a.map(col), CO = S(GOBDOG.COATS[coat]), mul = (a, f) => a.map(c => c.clone().multiplyScalar(f)), DK = mul(CO, 0.45), PALE = mul(CO, 1.45), SHADE = mul(CO, 0.72);
  const SKIN = S(['#8d6f62', '#80645a']), EAR = S(['#a8665a', '#9c5e52']), BLACK = S(['#1b1816', '#231f1c']), FANG = S(['#efe8cf', '#e2d8b8']), GUM = S(['#5a2320', '#6b2b26']), EYE = S(['#e8c42a']), PUP = S(['#141210']);
  const ROPE = S(['#a08a5c', '#958052', '#8a764a']), LE = S(['#5b4030', '#4f3729', '#654838']), HIDE = S(['#6b5a48', '#5e4e3e', '#786651']), BONE = S(['#ddd3b8', '#cfc4a6']), IRON = S(['#6f7377', '#62666a']);
  const rr = mulberry(7711), V = (x, y, z) => new THREE.Vector3(x, y, z), M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(V(x || 0, y || 0, z || 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), V(sx || 1, sy || 1, sz || 1));
  const merge = parts => {
    const pos = [], cl = [];
    for(const [g0, m, pick] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; if(m) g.applyMatrix4(m); const Q = g.attributes.position;
      for(let i=0;i<Q.count;i+=3){ const set = typeof pick === 'function' ? pick((Q.getX(i)+Q.getX(i+1)+Q.getX(i+2))/3, (Q.getY(i)+Q.getY(i+1)+Q.getY(i+2))/3, (Q.getZ(i)+Q.getZ(i+1)+Q.getZ(i+2))/3) : pick, c = set[(rr()*set.length)|0];
        for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); } }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); out.userData.shared = true; return out;
  };
  const box = (a, b, c) => new THREE.BoxGeometry(a, b, c), ico = (r, d) => new THREE.IcosahedronGeometry(r, d || 0), cone = (r, h, n) => new THREE.ConeGeometry(r, h, n);
  const rod = (a, b, r0, r1, n) => { const d = V(b[0]-a[0], b[1]-a[1], b[2]-a[2]), g = new THREE.CylinderGeometry(r1, r0, d.length(), n || 5); g.applyMatrix4(new THREE.Matrix4().compose(V((a[0]+b[0])/2, (a[1]+b[1])/2, (a[2]+b[2])/2), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1))); return g; };
  // tube: a skin over rings [z, middle y, half width, half height], back to front
  const tube = (R, n) => { const Q = [], v = (r, i) => { const a = i/n*Math.PI*2+Math.PI/n; return [Math.sin(a)*r[2], r[1]+Math.cos(a)*r[3], r[0]]; }; for(let j=0;j<R.length-1;j++) for(let i=0;i<n;i++){ const a = v(R[j], i), b = v(R[j], i+1), c = v(R[j+1], i+1), d = v(R[j+1], i); Q.push(...a, ...c, ...b, ...a, ...d, ...c); }
    const lo = R[0], hi = R[R.length-1]; for(let i=0;i<n;i++) Q.push(...v(lo, i), ...v(lo, i+1), 0, lo[1], lo[0], ...v(hi, i+1), ...v(hi, i), 0, hi[1], hi[0]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); return g; };
  const B = [[-0.47, 0.52, 0.05, 0.06], [-0.41, 0.52, 0.105, 0.11], [-0.28, 0.525, 0.12, 0.125], [-0.12, 0.535, 0.105, 0.115], [0.02, 0.525, 0.135, 0.15], [0.17, 0.525, 0.15, 0.18], [0.3, 0.55, 0.13, 0.155], [0.39, 0.58, 0.085, 0.1]];      // lean in the loin, deep in the chest, high at the shoulder
  const body = [[tube(B, 9), null, (x, y, z) => y < 0.45 ? PALE : z > -0.16 && z < 0.12 && Math.abs(x) > 0.08 && y < 0.6 && Math.abs(((z+0.16) % 0.07)-0.035) < 0.016 ? DK : z < -0.24 && Math.abs(x) > 0.07 && Math.sin(z*40+y*23) > 0.45 ? DK : y > 0.62 ? SHADE : CO]];
  for(const s of [1, -1]) body.push([ico(0.1, 1), M4(s*0.105, 0.55, 0.22, 0.15, 0, 0, 0.62, 1.35, 0.95), CO], [ico(0.1, 1), M4(s*0.088, 0.51, -0.34, -0.25, 0, 0, 0.62, 1.2, 1.05), (x, y, z) => Math.sin(z*45+y*20) > 0.55 ? DK : CO]);
  for(let i=0;i<9;i++){ const u = i/8, z = 0.4-u*0.28; body.push([cone(0.03, 0.12-0.03*u, 3), M4((i % 2 ? 1 : -1)*0.012, 0.735-0.02*Math.abs(u-0.5), z, -0.75-0.25*rr(), rr()*2, 0), DK]); }      // the mane: stiff, down the neck and over the shoulders
  body.push([box(0.006, 0.014, 0.1), M4(0.151, 0.54, 0.16, 0.5, 0.05), SKIN], [box(0.006, 0.012, 0.075), M4(0.152, 0.51, 0.18, 0.5, 0.05), SKIN]);      // an old scar
  // head: origin at the base of the neck
  const head = [[rod([0, -0.03, -0.05], [0, 0.13, 0.13], 0.105, 0.072, 7), null, (x, y, z) => y < 0.03 && z > 0.02 ? PALE : CO], [ico(0.088, 1), M4(0, 0.165, 0.185, 0, 0, 0, 1.02, 0.86, 1.1), (x, y) => y > 0.21 ? SHADE : CO],
    [box(0.082, 0.06, 0.15), M4(0, 0.153, 0.305, 0.1), (x, y, z) => z > 0.33 ? BLACK : DK], [box(0.05, 0.034, 0.026), M4(0, 0.17, 0.386), BLACK],
    [box(0.092, 0.03, 0.165), M4(0, 0.092, 0.292, -0.1), DK], [box(0.07, 0.014, 0.14), M4(0, 0.113, 0.285, 0), GUM], [box(0.15, 0.024, 0.04), M4(0, 0.212, 0.243, 0.35), DK]];      // muzzle, nose, the jaw that sticks out below it, gums, brow
  for(const s of [1, -1]){ head.push([box(0.028, 0.019, 0.012), M4(s*0.048, 0.19, 0.268, 0, s*0.35), EYE], [box(0.009, 0.017, 0.006), M4(s*0.045, 0.19, 0.276, 0, s*0.35), PUP], [cone(0.01, 0.05, 4), M4(s*0.034, 0.128, 0.362, 0.1, 0, -s*0.12), FANG], [cone(0.007, 0.028, 4), M4(s*0.04, 0.118, 0.322), FANG], [cone(0.007, 0.03, 4), M4(s*0.03, 0.118, 0.345, Math.PI), FANG]);
    head.push([cone(0.042, 0.17, 4), M4(s*0.1, 0.262, 0.15, -0.35, s*0.5, -s*0.72, 1, 1, 0.4), (x, y, z) => z > 0.142 && Math.abs(x) > 0.075 ? EAR : SHADE]); }      // ears like a goblin's
  for(let i=0;i<4;i++) head.push([cone(0.026, 0.09, 3), M4(0, 0.19-0.045*i, 0.1-0.045*i, -0.85, i, 0), DK]);
  head.push([new THREE.TorusGeometry(0.098, 0.013, 3, 8), M4(0, 0.035, 0.03, Math.PI-0.85, 0, 0), ROPE], [rod([0, -0.035, 0.115], [0, -0.095, 0.12], 0.014, 0.009, 4), null, BONE], [ico(0.017), M4(0, -0.1, 0.12), BONE]);      // a rope collar with a knuckle bone
  // tail: origin at its root, trailing toward -z; bald and thin, a tuft at the end
  const tail = [[rod([0, 0, 0.02], [0, -0.04, -0.16], 0.03, 0.02, 5), null, CO], [rod([0, -0.04, -0.16], [0, -0.03, -0.32], 0.02, 0.012, 5), null, SKIN], [ico(0.034), M4(0, -0.022, -0.35, 0.1, 0, 0, 0.8, 0.9, 2.1), DK], [cone(0.02, 0.1, 4), M4(0.006, -0.03, -0.42, -Math.PI/2-0.25), DK]];
  const F = GOBDOG.FORE, H = GOBDOG.HIND, paw = (y, z) => [[box(0.074, 0.045, 0.105), M4(0, y+0.0225, z+0.022), DK], ...[-1, 0, 1].map(i => [cone(0.008, 0.03, 3), M4(i*0.023, y+0.013, z+0.083, Math.PI/2+0.2), BLACK])];
  const legF = [[rod([0, 0.03, 0], [0, -0.23, -0.035], 0.062, 0.036, 6), null, CO], [rod([0, -0.22, -0.035], [0, -0.44, 0.0], 0.034, 0.025, 5), null, (x, y) => y < -0.33 ? DK : CO], [rod([0, -0.43, 0], [0, -F+0.03, 0.01], 0.027, 0.032, 5), null, DK], ...paw(-F, 0.012)];
  const legH = [[rod([0, 0.02, 0], [0, -0.2, 0.05], 0.082, 0.042, 6), null, CO], [rod([0, -0.19, 0.052], [0, -0.33, -0.075], 0.04, 0.025, 5), null, (x, y) => y < -0.28 ? DK : CO], [rod([0, -0.32, -0.075], [0, -H+0.03, -0.035], 0.025, 0.028, 5), null, DK], ...paw(-H, -0.035)];
  // saddle: in the body's own place: a hide thrown over the back, a pad, the girth and the stirrup ropes
  const strap = (z, w, r) => { const q = []; for(let i=0;i<10;i++){ const p = a => { const b = B.findIndex(k => k[0] > z), l = B[b-1], h = B[b], f = (z-l[0])/(h[0]-l[0]), g = k => l[k]+(h[k]-l[k])*f; return [Math.sin(a)*(g(2)+r), g(1)+Math.cos(a)*(g(3)+r), z]; }; const a = p(i/10*Math.PI*2), b = p((i+1)/10*Math.PI*2), g = rod(a, b, 0.009, 0.009, 4); q.push([g, null, w]); } return q; };
  const saddle = [], hide = mul(HIDE, 0.8);
  saddle.push([(() => { const g = new THREE.BufferGeometry(), Q = [], R = [[-0.17, 0.555, 0.126, 0.108], [-0.03, 0.56, 0.147, 0.13], [0.1, 0.57, 0.158, 0.146]], n = 8, v = (r, i, o) => { const a = -1.75+3.5*i/n; return [Math.sin(a)*(r[2]+o), r[1]+Math.cos(a)*(r[3]+o), r[0]]; };
    for(const o of [0.012, -0.004]) for(let j=0;j<2;j++) for(let i=0;i<n;i++){ const a = v(R[j], i, o), b = v(R[j], i+1, o), c = v(R[j+1], i+1, o), d = v(R[j+1], i, o); if(o > 0) Q.push(...a, ...c, ...b, ...a, ...d, ...c); else Q.push(...a, ...b, ...c, ...a, ...c, ...d); }
    for(const j of [0, 2]) for(let i=0;i<n;i++){ const a = v(R[j], i, 0.012), b = v(R[j], i+1, 0.012), c = v(R[j], i+1, -0.004), d = v(R[j], i, -0.004); if(j) Q.push(...a, ...c, ...b, ...a, ...d, ...c); else Q.push(...a, ...b, ...c, ...a, ...c, ...d); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); return g; })(), null, (x, y, z) => z > -0.1 && Math.abs(x) > 0.13 ? hide : HIDE]);
  saddle.push([box(0.15, 0.03, 0.17), M4(0, 0.704, -0.035, -0.07), LE], [rod([-0.07, 0.725, 0.06], [0.07, 0.725, 0.06], 0.018, 0.018, 5), null, LE], [rod([-0.075, 0.718, -0.12], [0.075, 0.718, -0.12], 0.02, 0.02, 5), null, LE], ...strap(0.03, LE, 0.008), [new THREE.TorusGeometry(0.016, 0.004, 3, 6), M4(0.155, 0.5, 0.03, 0, Math.PI/2), IRON]);
  return GOBDOG.cache[coat] = {body:merge(body), head:merge(head), tail:merge(tail), legF:merge(legF), legH:merge(legH), saddle:merge(saddle)};
}
// look: {coat:0-2, saddle:true|false}. With neither, the seed picks the coat and there is no saddle until somebody is put up on it.
function buildGobDog(seed, look){
  const rnd = mulberry((seed || 1)*6121+3), D = GOBDOG; look = look || {}; const pick = (rnd()*3)|0, coat = look.coat === undefined ? pick : look.coat, geo = gobDogGeos(coat), G = () => new THREE.Group(), g = G(), pv = G(), rig = G(), head = G(), tail = G(), seat = G(), sc = 0.96+0.08*rnd();
  const mk = (ge, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; p.add(m); return m; };
  g.scale.setScalar(sc); pv.position.set(0, D.HIND, D.HIPZ); rig.position.set(0, -D.HIND, -D.HIPZ); pv.add(rig); g.add(pv); mk(geo.body, rig);
  head.position.set(0, 0.62, 0.35); head.rotation.order = 'YXZ'; mk(geo.head, head); rig.add(head); tail.position.set(0, 0.56, -0.455); mk(geo.tail, tail); rig.add(tail);
  const legs = [[0.095, D.FORE, 0.24, geo.legF], [-0.095, D.FORE, 0.24, geo.legF], [0.09, D.HIND, D.HIPZ, geo.legH], [-0.09, D.HIND, D.HIPZ, geo.legH]].map(q => { const l = G(); l.position.set(q[0], q[1], q[2]); mk(q[3], l); rig.add(l); return l; });
  const saddle = mk(geo.saddle, rig); saddle.visible = !!look.saddle; seat.position.set(...D.SEAT); rig.add(seat);
  return {g, pv, rig, head, tail, legs, saddle, seat, geo, seed, coat, scale:sc, variant:D.COAT_NAME[coat], rider:null, k:{ph:rnd()*6, amt:0, v:undefined}, s:null};
}
// Puts a goblin from buildGobType up on the dog, and takes it down again. The rider is posed by poseGobDog from then on; m.ride names its pose ('sit' unless told).
GOBDOG.mount = function(m, r){ m.rider = r; m.saddle.visible = true; r.g.rotation.set(0, 0, 0); r.g.scale.setScalar(r.scale/m.scale); m.seat.add(r.g); };
GOBDOG.dismount = function(m){ const r = m.rider; if(!r) return null; m.seat.remove(r.g); r.g.scale.setScalar(r.scale); r.g.position.set(0, 0, 0); r.legs.forEach((l, i) => { l.position.set(i ? -0.062 : 0.062, GOBLIN.HIP, 0); l.rotation.set(0, 0, 0, 'XYZ'); }); r.hips.rotation.set(0, 0, 0); r.pv.position.y = 0; m.rider = null; return r; };
function poseGobDog(m, pose, t, dt){
  const D = GOBDOG, k = m.k, gait = D.GAIT[pose], first = !m.s; if(m.rider && !D.RIDE.includes(pose)) pose = 'stand';
  k.amt += ((gait && !(k.v < 0.03) ? 1 : 0)-k.amt)*(first ? 1 : Math.min(1, dt*7)); if(gait){ k.sw = gait[0]; k.fl = gait[2]; k.hz = k.v === undefined ? gait[1] : k.v/(4*D.FORE*Math.sin(gait[0])*gait[2]*m.scale); }
  k.ph += dt*(k.hz || 0)*Math.PI*2*k.amt; const p = k.ph, A = (k.sw || 0)*k.amt, run = pose === 'run', br = Math.sin(t*2.1);
  // fl, fr, hl, hr: legs, + is forward; tip: the body about the hips, + is head down; drop: m the hips sink; hx, hy: head; tx, ty: tail
  const w = {fl:0, fr:0, hl:0, hr:0, fs:0, hs:0, tip:0, drop:0, hx:0.12+0.02*br, hy:Math.sin(t*0.6)*0.45, tx:-0.55, ty:Math.sin(t*1.7)*0.14, roll:0, flop:0, bx:0}, s1 = Math.sin(p); let rate = 9;
  if(gait && !run){ w.fl = A*s1; w.fr = -A*s1; w.hl = -A*s1; w.hr = A*s1; w.hy = 0; w.hx = 0.1+0.04*Math.sin(p*2); w.drop = -0.5*(1-Math.cos(A*s1)); rate = 40; }
  if(run){ w.fl = A*Math.sin(p); w.fr = A*Math.sin(p-0.55); w.hl = -A*Math.sin(p-0.25); w.hr = -A*Math.sin(p+0.3); w.tip = 0.09*Math.cos(p)*k.amt; w.hx = 0.32-0.1*Math.cos(p); w.hy = 0; w.drop = 0.035*Math.sin(p*2)*k.amt; w.tx = -0.05+0.15*Math.sin(p); rate = 40; }
  if(pose === 'stalk'){ w.drop = -0.07; w.tip = 0.03; w.hx = 0.62; w.tx = -0.85; w.hy = 0.15*Math.sin(t*0.9); }
  if(pose === 'sit'){ w.tip = -0.62; w.fl = w.fr = -0.6; w.hl = w.hr = 1.55; w.hs = 0.3; w.drop = -0.315; w.hx = 0.6+0.03*br; w.tx = 0.35; }
  if(pose === 'lie'){ w.fl = 1.42; w.fr = 1.36; w.hl = w.hr = 1.45; w.hs = 0.22; w.fs = 0.08; w.drop = -0.35; w.hx = 0.25+0.02*br; w.tx = -0.02; w.ty = 0.5; }
  if(pose === 'snarl'){ w.tip = 0.13; w.fl = w.fr = 0.2; w.hl = w.hr = -0.2; w.fs = 0.12; w.drop = -0.02; w.hx = 0.2+0.015*Math.sin(t*23); w.hy = 0.05*Math.sin(t*2); w.tx = 0.25; w.ty = 0; }
  if(pose === 'bite'){ const u = t % 0.9/0.9, z = u < 0.35 ? -u/0.35 : u < 0.5 ? -1+(u-0.35)/0.15*2 : 1-(u-0.5)/0.5; w.bx = 0.12*z; w.tip = 0.1+0.05*z; w.fl = w.fr = 0.15-0.2*z; w.hl = w.hr = -0.25-0.2*z; w.hx = 0.1-0.35*z; w.hy = 0.25*Math.max(0, z); w.tx = 0.1; w.drop = -0.03; rate = 26; }
  if(pose === 'howl'){ w.hx = -1.0+0.05*Math.sin(t*5); w.hy = 0; w.tip = -0.05; w.fl = w.fr = 0.05; w.tx = -0.8; }
  if(pose === 'dead'){ w.roll = Math.PI/2; w.flop = 0.32; w.fl = 0.25; w.fr = -0.15; w.hl = -0.3; w.hr = 0.1; w.hx = 0.35; w.hy = 0.3; w.tx = -0.1; w.ty = 0.2; rate = 6; }
  const s = m.s || (m.s = Object.assign({}, w)), e = first ? 1 : Math.min(1, dt*rate); for(const q in w) s[q] += (w[q]-s[q])*e;
  m.legs[0].rotation.set(-s.fl, 0, s.fs-s.flop); m.legs[1].rotation.set(-s.fr, 0, -s.fs); m.legs[2].rotation.set(-s.hl, 0, s.hs-s.flop); m.legs[3].rotation.set(-s.hr, 0, -s.hs);
  m.pv.rotation.set(s.tip, 0, 0); const rl = Math.sin(Math.min(1, s.roll/(Math.PI/2))*Math.PI/2); m.pv.position.set(0, D.HIND*(1-rl)+s.drop*(1-rl)+0.158*rl, D.HIPZ+s.bx); m.pv.rotation.z = s.roll;
  // no leg goes into the ground: one that would is drawn shorter, as a bent leg is
  if(s.roll < 0.05) m.legs.forEach((l, i) => { const L = i < 2 ? D.FORE : D.HIND, dy = L-D.HIND, dz = i < 2 ? 0.24-D.HIPZ : 0, a = l.rotation.x+s.tip, c = Math.cos(a), n = Math.sin(a), up = m.pv.position.y+dy*Math.cos(s.tip)-dz*Math.sin(s.tip); l.scale.y = c > 0.45 ? Math.max(0.6, Math.min(1, (up-Math.max(0.09*n, -0.045*n))/(L*c))) : 1; });
  else for(const l of m.legs) l.scale.y = 1;
  m.head.rotation.set(s.hx, s.hy, 0); m.tail.rotation.set(s.tx, s.ty, 0);
  // the rider: posed as a goblin on foot, then set down on the seat with its legs either side
  const r = m.rider; if(r){ const f = m.ride || 'sit'; r.k.v = undefined; poseGobType(r, f, t, dt); const turn = r.pv.rotation.y, c = Math.cos(turn), n = Math.sin(turn), H = GOBLIN.HIP, bob = gait ? 0.014*Math.abs(Math.sin(p))*k.amt : 0;
    r.g.position.set(0, (-H+0.045+bob)*r.scale/m.scale, 0); r.g.rotation.x = -s.tip*0.7+(run ? 0.16 : 0)*k.amt; r.pv.position.y = 0; r.hips.rotation.set(0, -turn, 0); r.hips.scale.z = 1;
    r.legs.forEach((l, i) => { const q = i ? -1 : 1; l.position.set(q*0.062*c, H, q*0.062*n); l.rotation.set(-0.5, -turn, q*0.72, 'YZX'); }); }
}
