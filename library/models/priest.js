// ===== MODEL: priest =====
// The temple's priests, in robes to the ground. role 'elder': old, white-haired and bearded, a white robe under a deep blue mantle edged in gold, a gold stole, a circlet, and a staff with the sun on it. role 'acolyte': younger, a plain robe and a cord; no two alike (the seed picks the cloth, the sash, and whether the hood is up). Size: 1.78 m (5.8 ft), the elder's staff 2.05 m. Meshes: 9, the elder 11. Triangles: about 1,350, the elder 2,050.
// Pivots: up (hips), head (neck), arms[2] (shoulders), fore[2] (elbows), legs[2] (hips; only the feet are seen), skirt (sways and folds under him when he kneels).
// Poses: stand, walk (speed in m.v), run, raise (arms to the sky), pray (hands together and head bowed), kneel (praying on his knees), bless (on his knees with his hands out over the ground), state (the game sets m.to). Extra groups: none.
const PRIEST = {
  HIP:0.95, ROLES:['elder', 'acolyte'],
  CLOTH:[['undyed', ['#cdbf9f', '#c3b592', '#d5c8aa']], ['russet', ['#9a6a48', '#8f6041', '#a47552']], ['moss green', ['#7d8a66', '#73805c', '#879471']], ['slate blue', ['#71808f', '#677584', '#7c8b9a']]],
  SASH:[['red', ['#8f3b2e', '#843428']], ['gold', ['#c79a3c', '#b98c31']], ['white', ['#ddd6c4', '#d1c9b5']]],
  SKIN:[['#d9a983', '#cf9d77'], ['#c48d66', '#b9825b'], ['#9a6a48', '#8f6041'], ['#e3b996', '#d9ad89']], HAIR:['#4a3626', '#2c2420', '#8a5a34', '#a88b5c'],
  cache:{}
};
function priestGeos(key, L){
  if(PRIEST.cache[key]) return PRIEST.cache[key];
  const rr = mulberry(5209+L.n*31), TAU = Math.PI*2, S = a => a.map(col), sh = (s, k) => s.map(c => c.clone().multiplyScalar(k)), pick = a => a[(rr()*a.length)|0];
  const ROBE = S(L.robe), FOLD = sh(ROBE, 0.84), TRIM = S(L.trim), SKIN = S(L.skin), HAIR = S(L.hair), SASH = S(L.sash), DARK = sh(ROBE, 0.45), EYE = S(['#2a211c']), GOLD = S(['#d9ae4a', '#cda03c', '#e6bf5e']), WOOD = S(['#7a5c3e', '#6d5136']), SOLE = S(['#5b432f', '#50392a']);
  const out = T => { const pos = [], cl = []; for(const [p, c] of T){ pos.push(...p); for(let k=0;k<3;k++) cl.push(c.r, c.g, c.b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); g.computeVertexNormals(); g.userData.shared = true; return g; };
  // a tube of cloth through rings [y, half wide, half deep, x, z], n round; fold: how deep its folds are; set(j, i) gives the colours of one piece
  const tube = (T, R, n, fold, set, a0, a1, flip) => { const from = a0 === undefined ? 0 : a0, span = (a1 === undefined ? TAU : a1)-from, at = (j, i) => { const [y, w, d, x, z] = R[j], a = from+span*i/n, k = 1+(i%2 ? -1 : 1)*fold*(typeof R[j][5] === 'number' ? R[j][5] : 1); return [(x || 0)+Math.sin(a)*w*k, y, (z || 0)+Math.cos(a)*d*k]; };
    for(let j=0;j<R.length-1;j++) for(let i=0;i<n;i++){ const c = pick(set(j, i)), A = at(j, i), B = at(j, i+1), C = at(j+1, i+1), D = at(j+1, i), up = (R[j+1][0] >= R[j][0]) !== !!flip; if(up) T.push([[...A, ...B, ...C], c], [[...A, ...C, ...D], c]); else T.push([[...A, ...C, ...B], c], [[...A, ...D, ...C], c]); } };
  const add = (T, g0, m, set) => { const g = g0.index ? g0.toNonIndexed() : g0; if(m) g.applyMatrix4(m); const p = g.attributes.position; for(let i=0;i<p.count;i+=3){ const v = []; for(let k=0;k<3;k++) v.push(p.getX(i+k), p.getY(i+k), p.getZ(i+k)); T.push([v, pick(set)]); } };
  const M = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1)), box = (a, b, c) => new THREE.BoxGeometry(a, b, c), ico = (r, d) => new THREE.IcosahedronGeometry(r, d || 0), cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n || 6);
  const G = {}, E = L.elder;
  // ---- the skirt of the robe, from the hips (its origin) to the ground, in folds, with a band at the hem
  { const T = []; tube(T, [[-0.925, 0.315, 0.285, 0, 0, 1], [-0.86, 0.305, 0.275, 0, 0, 1], [-0.5, 0.25, 0.22, 0, 0, 0.8], [-0.2, 0.215, 0.175, 0, 0, 0.5], [0.04, 0.2, 0.15, 0, 0, 0]], 22, 0.055, (j, i) => j === 0 ? TRIM : i%2 ? FOLD : ROBE); tube(T, [[-0.925, 0.3, 0.27], [-0.8, 0.24, 0.21]], 10, 0, () => DARK, 0, TAU, true); G.skirt = out(T); }
  // ---- the body, from the hips up: robe, cord or stole, and what lies on the shoulders
  { const T = []; tube(T, [[-0.04, 0.205, 0.155], [0.08, 0.2, 0.15], [0.3, 0.215, 0.155], [0.46, 0.225, 0.145], [0.55, 0.16, 0.115], [0.61, 0.075, 0.08]], 14, 0.02, (j, i) => i%2 ? FOLD : ROBE);
    add(T, cyl(0.062, 0.07, 0.1, 7), M(0, 0.62, 0), SKIN);
    tube(T, [[0.02, 0.212, 0.163], [0.075, 0.21, 0.161]], 14, 0, () => SASH);
    if(E){
      for(const s of [1, -1]) add(T, box(0.075, 0.95, 0.014), M(s*0.085, 0.02, 0.205, 0.075, 0, s*-0.02), GOLD), add(T, box(0.06, 0.04, 0.016), M(s*0.088, -0.38, 0.243, 0.075), SASH), add(T, box(0.06, 0.04, 0.016), M(s*0.088, -0.3, 0.237, 0.075), SASH);      // the stole, hanging down in front
      const MA = S(L.mantle), MF = sh(MA, 0.8); tube(T, [[0.17, 0.335, 0.235, 0, -0.03, 1], [0.215, 0.33, 0.23, 0, -0.03, 1], [0.4, 0.29, 0.2, 0, -0.02, 0.7], [0.53, 0.2, 0.15, 0, -0.01, 0.3], [0.625, 0.085, 0.09, 0, -0.005, 0]], 20, 0.035, (j, i) => j === 0 ? GOLD : i%2 ? MF : MA, 0.33, TAU-0.33);      // the mantle, open in front
      tube(T, [[-0.8, 0.27, 0.27, 0, -0.06, 1], [-0.74, 0.265, 0.265, 0, -0.06, 1], [-0.3, 0.25, 0.22, 0, -0.05, 0.8], [0.3, 0.27, 0.2, 0, -0.03, 0.5]], 12, 0.05, (j, i) => j === 0 ? GOLD : i%2 ? MF : MA, 1.85, TAU-1.85);      // and down his back
      add(T, ico(0.035, 0), M(0, 0.535, 0.14, 0, 0, 0, 1, 1, 0.5), GOLD);
    } else {
      add(T, box(0.03, 0.42, 0.02), M(0.1, -0.17, 0.2, 0.12, 0, 0.04), SASH); add(T, box(0.03, 0.34, 0.02), M(0.14, -0.14, 0.188, 0.12, 0, 0.1), SASH); add(T, ico(0.03, 0), M(0.115, 0.05, 0.165), SASH);      // the ends of the cord
      const CA = sh(ROBE, L.hood ? 0.92 : 0.9); tube(T, [[0.36, 0.265, 0.19, 0, -0.01, 1], [0.48, 0.245, 0.17, 0, -0.01, 0.6], [0.59, 0.1, 0.105, 0, -0.005, 0]], 16, 0.03, (j, i) => i%2 ? sh(CA, 0.9) : CA);      // a short cape, the hood's own
      if(!L.hood) add(T, new THREE.TorusGeometry(0.115, 0.05, 5, 10, Math.PI*1.35), M(0, 0.585, -0.05, Math.PI/2+0.35, 0, -Math.PI*0.175+Math.PI), CA);      // the hood down, in a roll at the back of his neck
    }
    G.up = out(T); }
  // ---- the head, from the neck (0.64 over the hips)
  { const T = [], y = 0.105; add(T, ico(0.115, 1), M(0, y, 0.005, 0, 0, 0, 0.9, 1.06, 1), SKIN); add(T, box(0.026, 0.045, 0.036), M(0, y-0.008, 0.118, -0.25), sh(SKIN, 0.95)); for(const s of [1, -1]) add(T, box(0.02, 0.013, 0.01), M(s*0.04, y+0.016, 0.108, 0, s*0.35), EYE), add(T, box(0.045, 0.012, 0.014), M(s*0.042, y+0.042, 0.107, 0, s*0.35, s*-0.1), HAIR);
    if(E){
      add(T, new THREE.SphereGeometry(0.126, 10, 6, 0, TAU, 0, Math.PI*0.5), M(0, y+0.02, -0.014, -0.18, 0, 0, 0.96, 1, 1.04), HAIR); tube(T, [[-0.12, 0.1, 0.05, 0, -0.1], [0, 0.125, 0.07, 0, -0.07], [0.12, 0.122, 0.075, 0, -0.05]], 8, 0.06, () => HAIR, 1.5, TAU-1.5);      // long behind
      tube(T, [[-0.27, 0.012, 0.01, 0, 0.125], [-0.18, 0.045, 0.028, 0, 0.115], [-0.06, 0.078, 0.05, 0, 0.082], [0.035, 0.088, 0.06, 0, 0.048], [0.07, 0.085, 0.05, 0, 0.04]], 9, 0.07, () => HAIR); add(T, box(0.085, 0.02, 0.025), M(0, y-0.042, 0.112), HAIR);      // and the beard
      tube(T, [[y+0.058, 0.121, 0.132, 0, -0.002], [y+0.085, 0.119, 0.13, 0, -0.004]], 14, 0, () => GOLD); add(T, cyl(0.03, 0.03, 0.012, 10), M(0, y+0.085, 0.133, Math.PI/2), GOLD);
    } else {
      add(T, new THREE.SphereGeometry(0.122, 9, 5, 0, TAU, 0, Math.PI*0.48), M(0, y+0.018, -0.014, -0.2, 0, 0, 0.96, 1, 1.03), HAIR); if(L.n%2) add(T, box(0.15, 0.1, 0.05), M(0, y-0.02, -0.085), HAIR), add(T, cyl(0.022, 0.012, 0.24, 5), M(0.0, y-0.15, -0.12, 0.25), HAIR);      // some wear it in a plait
      if(L.hood){ const H = ROBE, HF = sh(ROBE, 0.86); tube(T, [[-0.06, 0.125, 0.12, 0, -0.01], [0.04, 0.148, 0.145, 0, -0.018], [0.14, 0.15, 0.15, 0, -0.022], [0.215, 0.115, 0.125, 0, -0.03], [0.265, 0.03, 0.05, 0, -0.055]], 12, 0.015, (j, i) => i%2 ? HF : H, 0.72, TAU-0.72); tube(T, [[-0.06, 0.118, 0.113, 0, -0.01], [0.14, 0.142, 0.142, 0, -0.022], [0.215, 0.107, 0.117, 0, -0.03]], 10, 0, () => DARK, 0.72, TAU-0.72, true);
        add(T, box(0.17, 0.03, 0.16), M(0, 0.235, 0.05, 0.28), H); }      // the brow of the hood stands out over his eyes
    }
    G.head = out(T); }
  // ---- the arms: a sleeve to the elbow, and the wide mouth of it below, with the hand
  { const T = []; tube(T, [[-0.29, 0.068, 0.07], [-0.15, 0.07, 0.075], [0.03, 0.062, 0.07], [0.055, 0.02, 0.03]], 8, 0.03, (j, i) => i%2 ? FOLD : ROBE); G.arm = out(T); }
  { const T = []; tube(T, [[-0.225, 0.098, 0.115, 0, -0.02], [-0.195, 0.094, 0.11, 0, -0.018], [0.0, 0.066, 0.072], [0.03, 0.045, 0.05]], 9, 0.03, (j, i) => j === 0 ? TRIM : i%2 ? FOLD : ROBE); tube(T, [[-0.222, 0.09, 0.107, 0, -0.02], [-0.1, 0.04, 0.045]], 8, 0, () => DARK, 0, TAU, true);
    add(T, cyl(0.033, 0.036, 0.16, 6), M(0, -0.2, 0), SKIN); add(T, box(0.075, 0.1, 0.034), M(0, -0.315, 0), SKIN); add(T, box(0.068, 0.08, 0.026), M(0, -0.395, 0.004), SKIN); add(T, box(0.022, 0.065, 0.026), M(0, -0.31, 0.034, 0.35), SKIN); G.fore = out(T); }
  { const T = []; add(T, box(0.095, 0.035, 0.24), M(0, -0.928, 0.05), SOLE); add(T, box(0.08, 0.055, 0.2), M(0, -0.895, 0.045), SKIN); add(T, box(0.088, 0.02, 0.04), M(0, -0.868, 0.06), SOLE); add(T, cyl(0.04, 0.045, 0.12, 6), M(0, -0.84, 0), SKIN); G.leg = out(T); }
  if(E){ const T = []; add(T, cyl(0.017, 0.022, 1.78, 6), M(0, 0.89, 0), WOOD); add(T, cyl(0.03, 0.022, 0.07, 6), M(0, 1.76, 0), GOLD); add(T, cyl(0.085, 0.085, 0.02, 14), M(0, 1.9, 0, Math.PI/2), GOLD); for(let i=0;i<12;i++){ const a = i/12*TAU, r = i%2 ? 0.125 : 0.14; add(T, new THREE.ConeGeometry(0.018, i%2 ? 0.05 : 0.08, 3), M(Math.sin(a)*r, 1.9+Math.cos(a)*r, 0, 0, 0, -a), GOLD); } G.staff = out(T); }      // from its foot up: the sun on a pole
  return PRIEST.cache[key] = G;
}
function buildPriest(seed, role){
  const s = seed === undefined ? 1 : seed >>> 0, E = role === 'elder', r = mulberry(s*193+11), skin = PRIEST.SKIN[(r()*4)|0], n = s % 12, cloth = PRIEST.CLOTH[n % 4], sash = PRIEST.SASH[n % 3], hood = (n >> 1) % 2 === 0;
  const L = E ? {n:50+s%4, elder:true, robe:['#e6e0d2', '#dcd5c5', '#eee9dd'], trim:['#cfa244', '#c2953a'], sash:['#2f4470', '#293c64'], mantle:['#2f4470', '#354c7c', '#293c64'], skin, hair:['#e4e1db', '#d6d3cc', '#efede8']} : {n, hood, robe:cloth[1], trim:cloth[1].map(h => '#'+col(h).multiplyScalar(0.62).convertLinearToSRGB().getHexString()), sash:sash[1], skin, hair:[PRIEST.HAIR[(r()*4)|0]]};
  const G = priestGeos((E ? 'e' : 'a')+L.n+':'+PRIEST.SKIN.indexOf(skin)+L.hair[0], L), g = new THREE.Group(), grp = (x, y, z, p) => { const q = new THREE.Group(); q.position.set(x, y, z); p.add(q); return q; }, mk = (ge, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  const up = grp(0, PRIEST.HIP, 0, g), skirt = grp(0, PRIEST.HIP, 0, g), head = grp(0, 0.64, 0, up), arms = [1, -1].map(q => grp(q*0.235, 0.49, 0, up)), fore = arms.map(a => grp(0, -0.27, 0, a)), legs = [1, -1].map(q => grp(q*0.09, PRIEST.HIP, 0, g));
  mk(G.skirt, skirt); mk(G.up, up); mk(G.head, head); arms.forEach(a => mk(G.arm, a)); fore.forEach(a => mk(G.fore, a)); legs.forEach(a => mk(G.leg, a));
  const m = {g, up, skirt, head, arms, fore, legs, role:E ? 'elder' : 'acolyte', seed:s, v:0, ph:0, k:{raise:0, pray:0, kneel:0, bless:0, staff:E ? 1 : 0}, to:{}, variant:E ? 'a white robe under a deep blue mantle edged in gold, and a staff with the sun on it' : (n % 4 ? 'a ' : 'an ')+cloth[0]+' robe with a '+sash[0]+' cord, the hood '+(hood ? 'up' : 'down')};
  if(E){ m.staffH = mk(G.staff, fore[1]); m.staffG = mk(G.staff, g); m.staffG.position.set(-0.52, 0, 0.1); m.staffG.visible = false; }      // in his hand, and stood in the ground beside him when he needs both
  return m;
}
const PRIEST_POSE = {stand:{}, walk:{}, run:{}, raise:{raise:1}, pray:{pray:1}, kneel:{pray:1, kneel:1}, bless:{bless:1, kneel:1}};
function posePriest(m, pose, t, dt){
  const K = m.k, to = pose === 'state' ? m.to : PRIEST_POSE[pose] || {}, busy = (to.raise || 0)+(to.pray || 0)+(to.bless || 0)+(to.kneel || 0) > 0, e = Math.min(1, (dt || 1)*2.2), want = {raise:to.raise || 0, pray:to.pray || 0, kneel:to.kneel || 0, bless:to.bless || 0, staff:m.staffH && !busy ? 1 : 0};
  for(const k in want) K[k] += (want[k]-K[k])*(dt === undefined ? 1 : k === 'raise' ? Math.min(1, dt*1.1) : e);
  if(pose === 'walk' && !m.v && dt === undefined) m.v = 1.1; const run = pose === 'run', v = pose === 'stand' ? 0 : m.v, amt = Math.min(1, v/1.1), ph = m.ph += v*(dt || 0.016)*(run ? 3.6 : 4.9), s1 = Math.sin(ph)*amt, br = Math.sin(t*1.5+m.seed)*0.012, L = (a, b, k) => a+(b-a)*k, {raise:R, pray:P, kneel:N, bless:B, staff:F} = K, sm = R*R*(3-2*R);
  // the legs, and the skirt that follows them
  const hip = PRIEST.HIP-0.47*N, bob = Math.abs(Math.sin(ph))*0.018*amt; m.legs.forEach((g, i) => { g.rotation.x = (i ? -1 : 1)*s1*(run ? 0.3 : 0.2)*(1-N)+1.35*N; g.position.set((i ? -1 : 1)*0.09, L(hip, 0.13, N), L(0, 0.3, N)); g.visible = N < 0.9; });
  m.skirt.position.y = hip+bob; m.skirt.scale.set(1+0.16*N+0.03*Math.abs(s1), (hip+bob)/PRIEST.HIP, 1+0.55*N+0.12*Math.abs(s1)); m.skirt.position.z = -0.02*N; m.skirt.rotation.x = (run ? 0.1 : 0.03)*amt; m.skirt.rotation.y = s1*0.06;
  m.up.position.y = hip+bob; m.up.rotation.set((run ? 0.16 : 0.02*amt)+0.1*P+0.27*B-0.08*sm+br*0.5, -s1*0.05, 0); m.head.rotation.set(0.34*P*(1-sm)+0.25*B-0.5*sm+br, 0, 0);
  // the arms: hanging and swinging, up to the sky, palms together, or out over the ground
  m.arms.forEach((a, i) => { const q = i ? -1 : 1, f = m.fore[i], held = i ? F : 0, sway = Math.sin(t*0.9+m.seed)*0.03;
    let x = -q*s1*(run ? 0.75 : 0.34)*(1-0.75*held)-0.12*held, z = q*0.1, y = 0, fx = -0.16-0.1*amt-0.42*held, fz = 0, fy = 0;
    const mix = (k, X, Y, Z, FX, FY, FZ) => { x = L(x, X, k); y = L(y, Y, k); z = L(z, Z, k); fx = L(fx, FX, k); fy = L(fy, FY, k); fz = L(fz, FZ, k); };
    mix(B, -0.95+0.1*Math.sin(t*1.3+i*1.2), 0, q*0.3, -0.35, 0, 0); mix(P, -0.62, 0, q*0.16, -2.0, 0, -q*0.58); mix(sm, -2.62-sway, 0, q*(0.42+sway), -0.2, 0, q*0.12);
    a.rotation.set(x, y, z); f.rotation.set(fx, fy, fz); });
  if(m.staffH){ m.staffH.visible = F > 0.5; m.staffG.visible = F <= 0.5; m.staffH.position.set(0, -0.33, 0.02); m.staffH.rotation.set(-(m.arms[1].rotation.x+m.fore[1].rotation.x+m.up.rotation.x), 0, -m.arms[1].rotation.z); m.staffH.geometry && (m.staffH.translateY(-1.05)); }
}
