// ===== MODEL: blackWidow =====
// Giant black widow, glossy black with a red hourglass under the abdomen, any leg spread from 0.1 m up; built at about a 1 m spread and scaled by BLACKWIDOW.K. At 8 ft (2.44 m) spread, standing: 2.45 m long / 1.03 m tall / 2.13 m wide (8.0 / 3.4 / 7.0 ft). Meshes: 10. Triangles: 2,030 (2,090 with the northern red back spots).
// Pivots: pv (body pivot over the hips, pitch and lift), abd (pedicel, the waist between body and abdomen), legs[0..7] (L1, R1, L2, R2, L3, R3, L4, R4 at each hip).
// Poses: stand, walk, run, lurk, threat, dead. Extra groups: none.
const BLACKWIDOW = {
  SIZES:{small:0.6, medium:1.5, large:2.13, giant:2.44, huge:2.74},          // leg spread tip to tip, m (2, 5, 7, 8, 9 ft)
  K:1/0.933,                                                                  // geometry is 0.933 units across, so g.scale = span*K
  HIP:0.15,                                                                   // hip height in model units
  // left legs, front to back: [reach from hip to foot, angle forward of sideways (rad), hip x, hip z]. Leg I is much the longest, then IV, II, and a short III, as in widows.
  LEGS:[[0.52, 1.05, 0.04, 0.085], [0.38, 0.42, 0.05, 0.058], [0.28, -0.3, 0.05, 0.028], [0.45, -0.95, 0.04, 0.0]],
  MORPHS:['southern', 'southern', 'southern', 'southern', 'northern', 'northern', 'brown'],   // picked by seed
  // walking speed per metre of leg spread, m/s: stride (model units) x cycles per second. Widows are slower and more deliberate than wolf spiders.
  GAIT:{walk:{stride:0.14, hz:2.6}, run:{stride:0.21, hz:6}},
  cache:{}
};
function blackWidowGeos(morph){
  morph = morph || 'southern'; if(BLACKWIDOW.cache[morph]) return BLACKWIDOW.cache[morph];
  const S = a => a.map(col), brown = morph === 'brown';
  const B = S(brown ? ['#5a4630', '#4f3d2a', '#634e36'] : ['#121214', '#17171a', '#1c1b1f']),           // main body colour
        G = S(brown ? ['#8a7354', '#7d6849'] : ['#34353d', '#2c2d34', '#3d3f48']),                      // gloss: a highlight on the top front of the round parts
        T = S(brown ? ['#b49c74', '#a68f69', '#c2aa80'] : ['#121214']),                                // pale marks (brown widow only)
        RED = S(brown ? ['#d0702a', '#c4661f'] : ['#b3141b', '#c21c22', '#a51116']), EYE = S(['#060607', '#2a2c33']);
  const rr = mulberry(6151+morph.length*97);
  const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
  const merge = parts => {                                                       // each triangle is coloured by where it sits, which is how the markings are painted
    const pos = [], cl = [];
    for(const [g0, m, pick] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const Q = g.attributes.position;
      for(let i=0;i<Q.count;i+=3){
        const set = typeof pick === 'function' ? pick((Q.getX(i)+Q.getX(i+1)+Q.getX(i+2))/3, (Q.getY(i)+Q.getY(i+1)+Q.getY(i+2))/3, (Q.getZ(i)+Q.getZ(i+1)+Q.getZ(i+2))/3) : pick, c = set[(rr()*set.length)|0];
        for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); }
      }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); out.userData.shared = true; return out;
  };
  const ico = (r, d) => new THREE.IcosahedronGeometry(r, d), V = (x, y, z) => new THREE.Vector3(x, y, z);
  const strut = (a, b, ra, rb, n) => { const d = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()), mid = a.clone().add(b).multiplyScalar(0.5);
    return [new THREE.CylinderGeometry(rb, ra, d.length(), n || 6), new THREE.Matrix4().compose(mid, q, V(1, 1, 1))]; };
  const out = {};
  // ---- body: a small, smooth cephalothorax; origin on the ground under the hips, facing +z ----
  const shine = (cy, cz) => (x, y, z) => (y-cy > 0.025 && z-cz > -0.01 && Math.abs(x) < 0.05) ? G : B;
  out.body = merge([
    [ico(0.08, 1), M4(0, 0.185, 0.045, 0, 0, 0, 0.82, 0.5, 1.1), brown ? (x, y, z) => Math.abs(x) < 0.015 && y > 0.2 ? T : shine(0.185, 0.045)(x, y, z) : shine(0.185, 0.045)],
    [ico(0.05, 1), M4(0, 0.19, 0.105, -0.1, 0, 0, 0.85, 0.75, 0.9), shine(0.19, 0.1)],
    [ico(0.06, 1), M4(0, 0.15, 0.04, 0, 0, 0, 0.85, 0.3, 1.15), B],                                                   // sternum
    ...[-1, 1].flatMap(s => [
      [ico(0.018, 0), M4(s*0.012, 0.16, 0.148, 0.2, 0, 0, 0.8, 1.4, 0.8), B],                                         // small chelicerae
      [...strut(V(s*0.026, 0.162, 0.14), V(s*0.04, 0.18, 0.18), 0.008, 0.008, 5), B],                                 // palps
      [...strut(V(s*0.04, 0.18, 0.18), V(s*0.044, 0.145, 0.205), 0.008, 0.011, 5), B],
      [ico(0.0085, 0), M4(s*0.01, 0.214, 0.143), EYE], [ico(0.0085, 0), M4(s*0.026, 0.208, 0.136), EYE],             // two rows of small eyes
      [ico(0.0085, 0), M4(s*0.011, 0.224, 0.128), EYE], [ico(0.0085, 0), M4(s*0.027, 0.22, 0.122), EYE]
    ]),
    [...strut(V(0, 0.186, -0.045), V(0, 0.2, -0.07), 0.016, 0.015, 6), B]                                             // pedicel
  ]);
  // ---- abdomen: the big glossy ball, origin at the pedicel, trailing toward -z and riding high ----
  const cx = 0, cy = 0.06, cz = -0.15, ab = (x, y, z) => {
    const dy = y-cy, dz = z-cz;
    if(brown){                                                                   // brown widow: pale with a dark-edged geometric pattern down the back
      if(dy > 0.07 && Math.abs(x) < 0.03) return ((dz*30)-Math.floor(dz*30)) < 0.5 ? T : B;
      if(dy > -0.02 && Math.abs(x) > 0.08) return T;
      return dy > 0.06 && dz > 0 ? G : B;
    }
    return (dy > 0.06 && dz > -0.02 && Math.abs(x) < 0.07) ? G : B;
  };
  const parts = [[ico(0.15, 1), M4(cx, cy, cz, -0.18, 0, 0, 0.95, 0.92, 1.06), ab],
    // the hourglass, on the belly: two flattened pyramids tip to tip
    [new THREE.ConeGeometry(0.044, 0.075, 3), M4(0, cy-0.13, cz+0.045, -Math.PI/2-0.25, 0, 0, 1, 1, 0.4), RED],
    [new THREE.ConeGeometry(0.038, 0.065, 3), M4(0, cy-0.134, cz-0.018, Math.PI/2+0.05, 0, 0, 1, 1, 0.4), RED],
    [new THREE.ConeGeometry(0.012, 0.03, 4), M4(0, cy-0.06, cz-0.155, -Math.PI/2-0.6), B]];                                   // spinnerets
  if(morph === 'northern') for(const [dz, r] of [[0.03, 0.022], [-0.04, 0.026], [-0.105, 0.02]]){             // a row of red spots down the back
    const a = 0.18+dz*0, yy = cy+0.138*Math.sqrt(Math.max(0, 1-(dz/0.16)**2))+0.004;
    parts.push([ico(r, 0), M4(0, yy, cz+dz, 0, 0, 0, 1, 0.45, 1), RED]);
  }
  out.abd = merge(parts);
  // ---- legs: long, thin and high-kneed; origin at the hip, reaching out along +x, foot on the ground 0.15 below ----
  out.legs = BLACKWIDOW.LEGS.map(([r]) => {
    const H = BLACKWIDOW.HIP, k = 0.62+0.2*(r-0.28)/0.24, p = [V(0, 0, 0), V(0.035, 0.03, 0), V(0.33*r, 0.19, 0), V(0.6*r, 0.13, 0), V(0.88*r, -0.06, 0), V(r, -H+0.005, 0)];
    const leg = brown ? (x, y, z) => { const b = x*9; return b-Math.floor(b) < 0.5 ? B : T; } : (x, y) => y > 0.17 ? G : B;   // brown widows have banded legs
    return merge([
      [...strut(p[0], p[1], 0.025*k, 0.023*k, 6), leg], [...strut(p[1], p[2], 0.023*k, 0.019*k, 6), leg],
      [ico(0.021*k, 0), M4(p[2].x, p[2].y, 0), B],
      [...strut(p[2], p[3], 0.018*k, 0.015*k, 6), leg], [ico(0.015*k, 0), M4(p[3].x, p[3].y, 0), B],
      [...strut(p[3], p[4], 0.014*k, 0.01*k, 5), leg], [ico(0.01*k, 0), M4(p[4].x, p[4].y, 0), B],
      [...strut(p[4], p[5], 0.01*k, 0.005*k, 5), B]
    ]);
  });
  return BLACKWIDOW.cache[morph] = out;
}
function buildBlackWidow(seed, span){
  const rnd = mulberry((seed || 1)*6271+41), W = BLACKWIDOW;
  const morph = W.MORPHS[(rnd()*W.MORPHS.length)|0];
  if(!(span > 0)) span = W.SIZES.giant*(0.94+0.12*rnd());                          // no spread given: a giant, give or take 6%
  const geo = blackWidowGeos(morph), g = new THREE.Group(), pv = new THREE.Group(), rig = new THREE.Group(), abd = new THREE.Group();
  const mk = (ge, parent) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; parent.add(m); return m; };
  pv.position.set(0, W.HIP, 0); rig.position.set(0, -W.HIP, 0); pv.add(rig); g.add(pv);
  mk(geo.body, rig);
  abd.position.set(0, 0.2, -0.07); mk(geo.abd, abd); rig.add(abd);
  const legs = [], legInfo = [];
  for(let i=0;i<4;i++) for(const s of [1, -1]){                                  // L1, R1, L2, R2, ... (left is +x)
    const [r, phi, hx, hz] = W.LEGS[i], L = new THREE.Group();
    L.rotation.order = 'YZX'; L.position.set(s*hx, W.HIP, hz); mk(geo.legs[i], L); rig.add(L); legs.push(L);
    legInfo.push({r, phi:phi+(rnd()-0.5)*0.08, hx:s*hx, hz, s, pair:i});
  }
  g.scale.setScalar(span*W.K);
  return {g, pv, abd, legs, legInfo, seed, span, morph, k:{low:0, thr:0, dead:0, amt:0, ph:0}};
}
function poseBlackWidow(m, pose, t, dt){
  const W = BLACKWIDOW, H = W.HIP, k = m.k, e = a => Math.min(1, dt*a);
  const gait = W.GAIT[pose];
  k.low += ((pose === 'lurk' ? 1 : 0)-k.low)*e(4); k.thr += ((pose === 'threat' ? 1 : 0)-k.thr)*e(4); k.dead += ((pose === 'dead' ? 1 : 0)-k.dead)*e(3);
  k.amt += ((gait ? 1 : 0)-k.amt)*e(6);
  if(gait){ k.stride = gait.stride; k.hz = gait.hz; }
  const hz = k.hz || 2.6, stride = k.stride || 0.14, run = hz > 4 ? 1 : 0;
  k.ph += dt*hz*k.amt;
  const low = k.low, thr = k.thr, dead = k.dead, amt = k.amt*(1-dead);
  // body: lowered to lurk, reared for threat, flipped onto its back when dead
  const th = 0.3*thr;
  const pvY = H - 0.06*low + 0.03*thr + Math.abs(Math.sin(k.ph*Math.PI*2))*0.005*amt + Math.sin(t*1.3)*0.002*(1-amt) + 0.072*dead;
  m.pv.position.y = pvY; m.pv.rotation.set(-th, Math.sin(k.ph*Math.PI*2)*0.025*amt, Math.PI*dead);
  m.abd.rotation.set(0.15*thr - 0.04*low + Math.sin(t*1.8)*0.015*(1-amt) - 0.15*dead, Math.sin(k.ph*Math.PI*2)*0.05*amt, 0);
  const ct = Math.cos(th), st = Math.sin(th);
  for(let i=0;i<8;i++){
    const L = m.legs[i], d = m.legInfo[i], grp = (d.pair+(d.s > 0 ? 0 : 1))%2;
    // tetrapod gait: L1 R2 L3 R4 step together, then R1 L2 R3 L4
    const p = k.ph+grp*0.5+d.pair*0.06, u = p-Math.floor(p);
    const A = Math.min(0.6, Math.asin(Math.min(0.95, stride/(2*d.r*Math.max(0.3, Math.cos(d.phi))))));
    let sweep, lift = 0;
    if(u < 0.5) sweep = -A+4*A*u; else { const v = (u-0.5)*2; sweep = A-2*A*v; lift = Math.sin(Math.PI*v)*(0.3+0.12*run); }
    sweep *= amt; lift *= amt;
    sweep += low*(d.pair < 2 ? 0.12 : -0.1) + thr*(d.pair === 0 ? -0.3 : d.pair === 1 ? -0.1 : 0.05) + dead*(d.phi*0.55);   // lurk: legs drawn in close
    const psi = d.s > 0 ? -(d.phi-sweep) : Math.PI+(d.phi-sweep);
    // lift angle that puts this foot on the ground, given where the hip is and how the body is tilted
    const sp = Math.sin(psi), a = d.r*ct - H*sp*st, b = -H*ct - d.r*sp*st, c = pvY + d.hz*st;
    const R = Math.hypot(a, b), plant = Math.asin(clamp(-c/R, -1, 1)) - Math.atan2(b, a);
    let z = plant + lift;
    if(thr > 0){ const raise = d.pair === 0 ? 0.95 + Math.sin(t*1.9+d.s)*0.1 : 0; z = z*(1-thr*(raise > 0 ? 1 : 0)) + thr*raise; }
    if(dead > 0) z = z*(1-dead) - (1.5+0.06*d.pair)*dead;                         // legs folded up over the belly
    L.rotation.set(0, psi, z);
  }
}
