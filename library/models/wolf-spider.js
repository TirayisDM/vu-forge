// ===== MODEL: wolfSpider =====
// Giant wolf spider, mottled, any leg spread from 0.1 m up; built at about a 1 m spread and scaled by WOLFSPIDER.K. At 8 ft (2.44 m) spread, standing: 2.44 m long / 0.75 m tall / 2.24 m wide (8.0 / 2.5 / 7.3 ft). Meshes: 10. Triangles: 2,288.
// Pivots: pv (body pivot over the hips, pitch and lift), abd (pedicel, the waist between body and abdomen), legs[0..7] (L1, R1, L2, R2, L3, R3, L4, R4 at each hip).
// Poses: stand, walk, run, lurk, threat, dead. Extra groups: none.
const WOLFSPIDER = {
  SIZES:{small:0.6, medium:1.5, large:2.13, giant:2.44, huge:2.74},          // leg spread tip to tip, m (2, 5, 7, 8, 9 ft)
  K:1/0.943,                                                                  // geometry is 0.943 units across, so g.scale = span*K
  HIP:0.15,                                                                   // hip height in model units
  // left legs, front to back: [reach from hip to foot, angle forward of sideways (rad), hip x, hip z]. Leg IV is longest, then I, II, III, as in wolf spiders.
  LEGS:[[0.44, 1.0, 0.05, 0.105], [0.38, 0.38, 0.062, 0.07], [0.36, -0.35, 0.062, 0.03], [0.48, -1.0, 0.05, -0.005]],
  MORPHS:['earth', 'earth', 'earth', 'ash', 'ash', 'umber', 'sand'],          // picked by seed
  // walking speed per metre of leg spread, m/s: stride (model units) x cycles per second
  GAIT:{walk:{stride:0.16, hz:3.2}, run:{stride:0.26, hz:8}},
  cache:{}
};
function wolfSpiderGeos(morph){
  morph = morph || 'earth'; if(WOLFSPIDER.cache[morph]) return WOLFSPIDER.cache[morph];
  const S = a => a.map(col);
  const PAL = {
    earth:{D:['#2f241a', '#3a2c1f', '#281e16'], M:['#6a5139', '#5f4833', '#735a40'], P:['#a68a62', '#b49870', '#9b8059'], U:['#211b16', '#2a221b']},
    ash:  {D:['#2a2928', '#33312e', '#242322'], M:['#67625a', '#5c5850', '#716b62'], P:['#a8a294', '#b6b0a1', '#9c9688'], U:['#232220', '#2b2a27']},
    umber:{D:['#1d1814', '#241d17', '#19140f'], M:['#4a3a2b', '#42342a', '#53412f'], P:['#8a7254', '#977d5d', '#7e684d'], U:['#17130f', '#1e1914']},
    sand: {D:['#4a3b2a', '#55442f', '#413426'], M:['#9a8160', '#8e7657', '#a68b68'], P:['#cdb88f', '#d8c49c', '#c2ad85'], U:['#5a4a38', '#655340']}
  }[morph];
  const D = S(PAL.D), M = S(PAL.M), P = S(PAL.P), U = S(PAL.U), EYE = S(['#0b0c0f', '#14171d', '#2a3242']), FANG = S(['#1a0f0c', '#2a1410']), RUST = S(['#5e2f1a', '#6b3720', '#52291a']);
  const rr = mulberry(9157+morph.length*131), ph = morph.length*1.7;
  // mottling: a few crossed sine waves sorted into dark, mid and pale patches, then one shade picked per triangle
  const mot = (x, y, z) => Math.sin(x*61+ph)*Math.sin(y*47+z*29+ph) + 0.8*Math.sin(z*53+x*37+2.1) + 0.5*Math.sin((x+y)*83-z*71+ph);
  const tone = (x, y, z, bias) => { const n = mot(x, y, z)+(bias || 0); return n > 0.75 ? P : n < -0.75 ? D : M; };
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
  // a tapered 5- or 6-sided strut from a to b (thick end at a)
  const strut = (a, b, ra, rb, n) => { const d = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()), mid = a.clone().add(b).multiplyScalar(0.5);
    return [new THREE.CylinderGeometry(rb, ra, d.length(), n || 6), new THREE.Matrix4().compose(mid, q, V(1, 1, 1))]; };
  const out = {};
  // ---- body: carapace, head, eyes, chelicerae, palps and sternum; origin on the ground under the hips, facing +z ----
  const cara = (x, y, z) => {                                                    // carapace: a pale stripe down the middle, pale bands along each side, mottled dark between
    if(y < 0.165) return U;
    const ax = Math.abs(x);
    if(ax < 0.022 && y > 0.21 && z < 0.16) return P;
    if(ax > 0.052 && ax < 0.068 && y < 0.215) return tone(x, y, z, 0.9);
    return tone(x, y, z, -0.95);
  };
  const palp = s => [...strut(V(s*0.035, 0.17, 0.18), V(s*0.058, 0.205, 0.235), 0.013, 0.012, 5), (x, y, z) => tone(x, y, z, -0.6)];
  const palp2 = s => [...strut(V(s*0.058, 0.205, 0.235), V(s*0.062, 0.12, 0.285), 0.012, 0.014, 5), (x, y, z) => y < 0.15 ? D : tone(x, y, z, -0.6)];
  out.body = merge([
    [ico(0.1, 1), M4(0, 0.2, 0.055, 0, 0, 0, 0.82, 0.5, 1.12), cara],
    [ico(0.07, 1), M4(0, 0.212, 0.132, -0.12, 0, 0, 0.86, 0.78, 0.9), cara],                                            // the raised head
    [ico(0.07, 1), M4(0, 0.158, 0.05, 0, 0, 0, 0.88, 0.32, 1.2), U],                                                    // sternum
    ...[-1, 1].flatMap(s => [
      [ico(0.03, 1), M4(s*0.021, 0.168, 0.198, 0.25, 0, 0, 0.78, 1.35, 0.8), (x, y, z) => z > 0.21 && y > 0.16 ? RUST : D],   // chelicerae, rusty hair on the front
      [new THREE.ConeGeometry(0.008, 0.038, 4), M4(s*0.02, 0.125, 0.212, Math.PI-0.25, 0, 0), FANG],                         // fangs
      palp(s), palp2(s),
      [ico(0.02, 1), M4(s*0.022, 0.236, 0.186), EYE],                                                                      // the two big forward eyes
      [ico(0.014, 0), M4(s*0.036, 0.258, 0.147), EYE],                                                                     // two on top, looking up and out
      [ico(0.0075, 0), M4(s*0.01, 0.205, 0.198), EYE], [ico(0.0075, 0), M4(s*0.027, 0.205, 0.193), EYE]                    // the small front row
    ]),
    [...strut(V(0, 0.192, -0.04), V(0, 0.196, -0.07), 0.022, 0.02, 6), D]                                                  // pedicel, the waist
  ]);
  // ---- abdomen: origin at the pedicel, trailing toward -z ----
  out.abd = merge([
    [ico(0.12, 1), M4(0, 0.0, -0.13, 0, 0, 0, 0.9, 0.72, 1.25), (x, y, z) => {
      if(y < -0.045) return U;                                                                                      // dark underside
      const ax = Math.abs(x), back = -z;
      if(back > 0.03 && back < 0.15 && ax < 0.028*(1-Math.abs(back-0.08)/0.09)+0.006 && y > 0.02) return D;          // the dark heart mark
      if(back > 0.15 && y > 0.0 && ax < 0.07){ const c = (back+ax*0.9)*16; if(c-Math.floor(c) < 0.38) return D; }    // chevrons toward the rear
      return tone(x, y, z, y > 0.03 ? 0.15 : 0.45);
    }],
    [new THREE.ConeGeometry(0.012, 0.03, 4), M4(0.011, -0.025, -0.276, -Math.PI/2-0.3), D],
    [new THREE.ConeGeometry(0.012, 0.03, 4), M4(-0.011, -0.025, -0.276, -Math.PI/2-0.3), D]                            // spinnerets
  ]);
  // ---- legs: origin at the hip, reaching out along +x, the foot on the ground 0.15 below; banded and mottled ----
  out.legs = WOLFSPIDER.LEGS.map(([r], li) => {
    const H = WOLFSPIDER.HIP, k = 0.9+0.25*(r-0.36)/0.12, p = [V(0, 0, 0), V(0.04, 0.025, 0), V(0.36*r, 0.12, 0), V(0.62*r, 0.07, 0), V(0.9*r, -0.09, 0), V(r, -H+0.006, 0)];
    const band = (x, y, z) => { if(x > 0.93*r) return D; const b = x*10.5-li*0.13; if(b-Math.floor(b) < 0.28) return D; return tone(x+li, y, z, y < 0.04 && x < 0.36*r ? 0.6 : 0.1); };
    return merge([
      [...strut(p[0], p[1], 0.027*k, 0.025*k, 6), band], [...strut(p[1], p[2], 0.025*k, 0.021*k, 6), band],
      [ico(0.022*k, 0), M4(p[2].x, p[2].y, 0), D],
      [...strut(p[2], p[3], 0.02*k, 0.016*k, 6), band], [ico(0.016*k, 0), M4(p[3].x, p[3].y, 0), D],
      [...strut(p[3], p[4], 0.015*k, 0.011*k, 5), band], [ico(0.011*k, 0), M4(p[4].x, p[4].y, 0), D],
      [...strut(p[4], p[5], 0.011*k, 0.006*k, 5), D]
    ]);
  });
  return WOLFSPIDER.cache[morph] = out;
}
function buildWolfSpider(seed, span){
  const rnd = mulberry((seed || 1)*7919+17), W = WOLFSPIDER;
  const morph = W.MORPHS[(rnd()*W.MORPHS.length)|0];
  if(!(span > 0)) span = W.SIZES.giant*(0.94+0.12*rnd());                          // no spread given: a giant, give or take 6%
  const geo = wolfSpiderGeos(morph), g = new THREE.Group(), pv = new THREE.Group(), rig = new THREE.Group(), abd = new THREE.Group();
  const mk = (ge, parent) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; parent.add(m); return m; };
  pv.position.set(0, W.HIP, 0); rig.position.set(0, -W.HIP, 0); pv.add(rig); g.add(pv);
  mk(geo.body, rig);
  abd.position.set(0, 0.198, -0.068); mk(geo.abd, abd); rig.add(abd);
  const legs = [], legInfo = [];
  for(let i=0;i<4;i++) for(const s of [1, -1]){                                  // L1, R1, L2, R2, ... (left is +x)
    const [r, phi, hx, hz] = W.LEGS[i], L = new THREE.Group();
    L.rotation.order = 'YZX'; L.position.set(s*hx, W.HIP, hz); mk(geo.legs[i], L); rig.add(L); legs.push(L);
    legInfo.push({r, phi:phi+(rnd()-0.5)*0.08, hx:s*hx, hz, s, pair:i});
  }
  g.scale.setScalar(span*W.K);
  return {g, pv, abd, legs, legInfo, seed, span, morph, k:{low:0, thr:0, dead:0, amt:0, ph:0}};
}
function poseWolfSpider(m, pose, t, dt){
  const W = WOLFSPIDER, H = W.HIP, k = m.k, e = a => Math.min(1, dt*a);
  const gait = W.GAIT[pose], spd = gait ? gait.stride*gait.hz : 0;
  k.low += ((pose === 'lurk' ? 1 : 0)-k.low)*e(4); k.thr += ((pose === 'threat' ? 1 : 0)-k.thr)*e(4); k.dead += ((pose === 'dead' ? 1 : 0)-k.dead)*e(3);
  k.amt += ((gait ? 1 : 0)-k.amt)*e(6);
  if(gait){ k.stride = gait.stride; k.hz = gait.hz; }
  const hz = k.hz || 3.2, stride = k.stride || 0.16, run = hz > 5 ? 1 : 0;
  k.ph += dt*hz*k.amt;
  const low = k.low, thr = k.thr, dead = k.dead, amt = k.amt*(1-dead);
  // body: lowered to lurk, reared up for threat, flipped onto its back when dead
  const th = 0.42*thr;                                                           // pitch, front up
  const pvY = H - 0.065*low + 0.035*thr + Math.abs(Math.sin(k.ph*Math.PI*2))*0.006*amt + Math.sin(t*1.7)*0.002*(1-amt) - 0.032*dead;
  m.pv.position.y = pvY; m.pv.rotation.set(-th, Math.sin(k.ph*Math.PI*2)*0.03*amt, Math.PI*dead);
  m.abd.rotation.set(0.22*thr - 0.05*low + Math.sin(t*2.1)*0.02*(1-amt) - 0.25*dead, Math.sin(k.ph*Math.PI*2)*0.07*amt, 0);
  const ct = Math.cos(th), st = Math.sin(th);
  for(let i=0;i<8;i++){
    const L = m.legs[i], d = m.legInfo[i], grp = (d.pair+(d.s > 0 ? 0 : 1))%2;
    // tetrapod gait: L1 R2 L3 R4 step together, then R1 L2 R3 L4
    const p = k.ph+grp*0.5+d.pair*0.06, u = p-Math.floor(p);
    const A = Math.min(0.62, Math.asin(Math.min(0.95, stride/(2*d.r*Math.max(0.3, Math.cos(d.phi))))));
    let sweep, lift = 0;
    if(u < 0.5) sweep = -A+4*A*u; else { const v = (u-0.5)*2; sweep = A-2*A*v; lift = Math.sin(Math.PI*v)*(0.32+0.14*run); }
    sweep *= amt; lift *= amt;
    sweep += low*(d.pair < 2 ? -0.1 : 0.12) + thr*(d.pair === 0 ? -0.35 : d.pair === 1 ? -0.1 : 0.05) + dead*(d.phi*0.55);
    const psi = d.s > 0 ? -(d.phi-sweep) : Math.PI+(d.phi-sweep);
    // lift angle that puts this foot on the ground, given where the hip is and how the body is tilted
    const sp = Math.sin(psi), hy = 0, a = d.r*ct - H*sp*st, b = -H*ct - d.r*sp*st, c = pvY + hy*ct + d.hz*st;
    const R = Math.hypot(a, b), plant = Math.asin(clamp(-c/R, -1, 1)) - Math.atan2(b, a);
    let z = plant + lift;
    if(thr > 0){ const raise = d.pair === 0 ? 1.05 + Math.sin(t*2.3+d.s)*0.12 : d.pair === 1 ? 0.35 : 0; z = z*(1-thr*(raise > 0 ? 1 : 0)) + thr*raise; }
    if(dead > 0) z = z*(1-dead) - (1.45+0.08*d.pair)*dead;                       // legs folded up over the belly
    L.rotation.set(0, psi, z);
  }
}
