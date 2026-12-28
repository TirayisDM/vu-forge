// ===== MODEL: marketStall =====
// A farmers' market stall: striped canvas canopy with a pennant edge on six poles, a counter of produce, crates and sacks behind, a painted sign. Size: 3.2 m wide x 2.65 m deep (10.6 x 8.7 ft) under the canopy edge, 2.76 m to the ridge (9.1 ft); counter 0.87 m high. Meshes: 3 (stall, wares, closed cover; wares and cover are never shown together). Triangles: 2,657 open, 1,236 closed.
// Pivots: none that rotate; m.wares and m.cover are swapped by the pose.
// Poses: open, closed. Extra groups: none.
const MARKETSTALL = {
  W:3.0, D:2.4, EAVE:2.1, RIDGE:2.72, COUNTER:0.87,                            // m; the counter faces +z, customers stand in front of it
  STRIPES:[['#a8443a', '#9e3f35'], ['#5c7a46', '#557140'], ['#3f5f86', '#3a587c'], ['#c08a2e', '#b5812a']],   // red, green, blue or ochre, each striped with cream
  cache:{}
};
function marketStallGeos(v){
  v = v || 0; if(MARKETSTALL.cache[v]) return MARKETSTALL.cache[v];
  const S = a => a.map(col), A = S(MARKETSTALL.STRIPES[v]), B = S(['#e6dcc2', '#ded3b8']);
  const WOOD = S(['#8a6a45', '#7d5f3d', '#96744c']), DKW = S(['#5e4429', '#553d25']), CRATE = S(['#b08a58', '#a6804f', '#ba9461']), ROPE = S(['#a08a5c']), SACK = S(['#a08c62', '#96835b']);
  const APPLE = S(['#b8322a', '#c94434', '#a82c25', '#c9a23a']), CABB = S(['#7fa356', '#8cb062', '#729749']), CARROT = S(['#d9772a', '#e0843a']), TOP = S(['#5f8a3a', '#527d33']);
  const BREAD = S(['#c08a4a', '#b57f42', '#a87238']), CHEESE = S(['#e6c35a', '#ddb94f']), RIND = S(['#c9a23a']), ONION = S(['#c9955a', '#bf8a4f', '#d4a065']), COVER = S(['#8f8470', '#857a67', '#998e79']), GRAIN = S(['#d9c38a']);
  const rr = mulberry(6007+v*71), {W, D, EAVE, RIDGE, COUNTER} = MARKETSTALL, hw = W/2, hd = D/2;
  const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
  const merge = parts => {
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
  const V = (x, y, z) => new THREE.Vector3(x, y, z), box = (a, b, c, sa, sb, sc) => new THREE.BoxGeometry(a, b, c, sa || 1, sb || 1, sc || 1), ico = (r, d) => new THREE.IcosahedronGeometry(r, d || 0);
  const cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n), cone = (r, h, n) => new THREE.ConeGeometry(r, h, n);
  const strut = (a, b, r, n) => { const d = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()), mid = a.clone().add(b).multiplyScalar(0.5);
    return [cyl(r, r, d.length(), n || 5), new THREE.Matrix4().compose(mid, q, V(1, 1, 1))]; };
  const stripe = x => Math.floor((x+1.6)/0.4) % 2 ? A : B;
  // ---- the stall: poles, ridge, striped canopy with pennants, counter, sign, crates and sacks behind ----
  const run = Math.hypot(hd+0.1, RIDGE-EAVE), pitch = Math.atan2(RIDGE-EAVE, hd+0.1), cy = (RIDGE+EAVE)/2+0.02, cz = (hd+0.1)/2;
  const parts = [
    [box(W+0.2, 0.03, run, 8, 1, 1), M4(0, cy, cz, pitch, 0, 0), (x) => stripe(x)], [box(W+0.2, 0.03, run, 8, 1, 1), M4(0, cy, -cz, -pitch, 0, 0), (x) => stripe(x)],
    [...strut(V(-hw-0.12, RIDGE, 0), V(hw+0.12, RIDGE, 0), 0.045, 6), WOOD],
  ];
  for(const [x, z, h] of [[-hw, hd, EAVE], [hw, hd, EAVE], [-hw, -hd, EAVE], [hw, -hd, EAVE], [-hw, 0, RIDGE], [hw, 0, RIDGE]]) parts.push([...strut(V(x, 0, z), V(x, h, z), 0.045, 6), WOOD], [box(0.12, 0.04, 0.12), M4(x, 0.02, z), DKW]);
  for(const s of [1, -1]){
    parts.push([...strut(V(-hw, EAVE, s*hd), V(hw, EAVE, s*hd), 0.035, 5), WOOD]);                                       // eave rails
    for(let i=0;i<8;i++){ const x = -1.4+i*0.4; parts.push([cone(0.13, 0.22, 3), M4(x, EAVE-0.09, s*(hd+0.11), Math.PI, s > 0 ? 0 : Math.PI, 0, 1, 1, 0.25), i % 2 ? B : A]); }   // pennant edge
  }
  // the counter: plank top on legs, a striped cloth skirt down the front
  parts.push([box(2.7, 0.06, 0.75, 4, 1, 1), M4(0, COUNTER-0.03, 0.72), CRATE.map(c => c.clone().multiplyScalar(0.85))]);
  for(const [x, z] of [[-1.28, 0.4], [1.28, 0.4], [-1.28, 1.04], [1.28, 1.04]]) parts.push([box(0.07, COUNTER-0.06, 0.07), M4(x, (COUNTER-0.06)/2, z), DKW]);
  parts.push([box(2.7, 0.58, 0.02, 8, 1, 1), M4(0, COUNTER-0.33, 1.105), (x) => stripe(x*1.18+0.02)]);
  // the sign, hanging under the front eave: a plank with a painted apple
  parts.push([box(0.8, 0.26, 0.04), M4(0, EAVE-0.4, hd+0.02), WOOD], [...strut(V(-0.3, EAVE-0.27, hd+0.02), V(-0.3, EAVE, hd+0.02), 0.008, 3), ROPE], [...strut(V(0.3, EAVE-0.27, hd+0.02), V(0.3, EAVE, hd+0.02), 0.008, 3), ROPE],
    [cyl(0.075, 0.075, 0.012, 8), M4(0, EAVE-0.41, hd+0.045, Math.PI/2), APPLE.slice(0, 1)], [box(0.05, 0.025, 0.01), M4(0.03, EAVE-0.31, hd+0.047, 0, 0, 0.5), TOP]);
  // behind the counter: stacked crates, two grain sacks, a barrel, the vendor's stool
  for(const [x, y, z, r] of [[-0.95, 0.16, -0.7, 0.1], [-0.4, 0.16, -0.75, -0.05], [-0.7, 0.48, -0.72, 0.2]]) parts.push([box(0.5, 0.32, 0.38, 1, 2, 1), M4(x, y, z, 0, r, 0), (px, py) => (Math.floor((py+0.04)*12.5) % 2) ? CRATE : DKW]);
  parts.push([ico(0.2, 1), M4(0.55, 0.26, -0.85, 0, 0.3, 0, 1, 1.3, 0.85), SACK], [ico(0.19, 1), M4(0.85, 0.24, -0.55, 0, -0.4, 0, 1, 1.25, 0.85), SACK], [cyl(0.07, 0.08, 0.04, 6), M4(0.55, 0.53, -0.85), GRAIN],
    [cyl(0.24, 0.24, 0.66, 7), M4(1.2, 0.33, -0.85), (x, y) => Math.abs(y-0.12) < 0.03 || Math.abs(y-0.54) < 0.03 ? DKW : WOOD], [box(0.32, 0.05, 0.32), M4(0.3, 0.45, -0.1), WOOD],
    ...[[0.18, -0.02], [0.42, -0.02], [0.18, -0.22], [0.42, -0.22]].map(([x, z]) => [box(0.04, 0.43, 0.04), M4(x, 0.215, z), DKW]));
  const out = {stall:merge(parts)};
  // ---- wares, on the counter and hanging from the front rail ----
  const W2 = [], top = COUNTER, crate = (x, w) => { W2.push([box(w, 0.04, 0.38), M4(x, top+0.02, 0.72), DKW]); for(const s of [1, -1]){ W2.push([box(w, 0.15, 0.02), M4(x, top+0.075, 0.72+s*0.18), CRATE], [box(0.02, 0.15, 0.38), M4(x+s*(w/2-0.01), top+0.075, 0.72), CRATE]); } };
  crate(-0.95, 0.55); for(let i=0;i<14;i++) W2.push([ico(0.045, 0), M4(-0.95+(rr()-0.5)*0.42, top+0.12+0.04*rr(), 0.72+(rr()-0.5)*0.26), APPLE]);
  crate(-0.3, 0.55); for(let i=0;i<4;i++) W2.push([ico(0.095, 1), M4(-0.42+(i % 2)*0.24, top+0.15+0.02*rr(), 0.64+(i > 1 ? 0.16 : 0)), CABB]);
  crate(0.35, 0.5); for(let i=0;i<9;i++){ const x = 0.17+(i % 3)*0.12+(rr()-0.5)*0.03, z = 0.62+Math.floor(i/3)*0.1; W2.push([cone(0.024, 0.2, 4), M4(x, top+0.17, z, Math.PI/2-0.25, 0, (rr()-0.5)*0.4), CARROT], [cone(0.03, 0.08, 3), M4(x, top+0.2, z-0.13, -Math.PI/2, 0, 0), TOP]); }
  for(let i=0;i<3;i++) W2.push([ico(0.08, 1), M4(0.8+i*0.17, top+0.05, 0.6, 0, 0.3*i, 0, 0.75, 0.6, 1.3), BREAD]);
  W2.push([cyl(0.11, 0.11, 0.08, 9), M4(0.95, top+0.04, 0.88), (x, y) => y > top+0.075 ? CHEESE : RIND], [cyl(0.1, 0.1, 0.07, 9), M4(1.17, top+0.035, 0.9), (x, y) => y > top+0.065 ? CHEESE : RIND], [cyl(0.1, 0.1, 0.07, 9), M4(0.95, top+0.115, 0.88, 0, 0, 0, 0.9, 1, 0.9), CHEESE]);
  for(const x of [-0.9, -0.35, 0.95]){ const y0 = EAVE-0.02; W2.push([...strut(V(x, y0, hd-0.05), V(x, y0-0.45, hd-0.05), 0.008, 3), ROPE]); for(let j=0;j<3;j++) W2.push([ico(0.045, 0), M4(x+(j % 2 ? 0.03 : -0.03), y0-0.15-j*0.09, hd-0.05, 0, 0, 0, 1, 1.15, 1), ONION]); }   // strings of onions
  out.wares = merge(W2);
  // ---- closed: a plain cover tied over the counter ----
  out.cover = merge([[box(2.78, 0.3, 0.84, 4, 1, 1), M4(0, top+0.14, 0.72), COVER], [box(2.8, 0.5, 0.02, 6, 1, 1), M4(0, top-0.1, 1.15), COVER],
    ...[-0.8, 0.8].map(x => [box(0.03, 0.32, 0.86), M4(x, top+0.15, 0.72), ROPE])]);
  return MARKETSTALL.cache[v] = out;
}
function buildMarketStall(seed){
  const rnd = mulberry((seed || 1)*1201+3), v = (rnd()*4)|0, geo = marketStallGeos(v), g = new THREE.Group();
  const mk = ge => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  mk(geo.stall); const wares = mk(geo.wares), cover = mk(geo.cover); cover.visible = false;
  return {g, wares, cover, seed, variant:v};
}
function poseMarketStall(m, pose, t, dt){
  const open = pose !== 'closed';
  m.wares.visible = open; m.cover.visible = !open;
}
