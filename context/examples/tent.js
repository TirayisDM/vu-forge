// ===== MODEL: tent =====
// A villager's living tent: canvas ridge tent on two poles, guy ropes and stakes, a bedroll inside, door flap at the front. Size: canvas 2.6 m wide x 3.0 m long, ridge 2.1 m (8.5 x 9.8 ft, 6.9 ft ridge); with guy ropes and stakes 3.9 x 5.0 m (12.8 x 16.4 ft), 2.2 m to the top of the ridge pole. Doorway 0.9 m wide, 1.75 m high. Meshes: 2 (tent, door flap). Triangles: 808.
// Pivots: hinge (the door flap's left edge, tilted along the doorway side), flap (inside hinge: rotation.y opens the flap outward, negative).
// Poses: closed, open, breeze. Extra groups: none.
const TENT = {
  W:2.6, L:3.0, H:2.1,                                                          // canvas footprint (x, z) and ridge height, m
  DOOR:[0.9, 1.75],                                                             // doorway width at the ground and height at its peak, m
  CANVAS:[['#d8ccae', '#cfc3a4', '#e0d5b8'], ['#b9b5a6', '#aeaa9b', '#c4c0b1'], ['#c9a96a', '#bf9f62', '#d3b374'], ['#9a7a58', '#8f7051', '#a5845f']],   // undyed, weathered grey, ochre-dyed, hide brown
  cache:{}
};
function tentGeos(v){
  v = v || 0; if(TENT.cache[v]) return TENT.cache[v];
  const S = a => a.map(col), C = S(TENT.CANVAS[v].slice(0, 2)), PATCH = C.map(c => c.clone().multiplyScalar(0.78)), MUD = C.map(c => c.clone().multiplyScalar(0.62)), SEAM = C.map(c => c.clone().multiplyScalar(0.88));
  const POLE = S(['#7a5a35', '#6e5030', '#85633c']), ROPE = S(['#a08a5c', '#958052']), STAKE = S(['#8a6a45', '#7d5f3d']), ROLL = S(['#7a3b2e', '#6f3529']), BLANK = S(['#5e6a4a', '#55603f']), POT = S(['#3a3633', '#2f2c2a']);
  const rr = mulberry(8123+v*57), {W, L, H} = TENT, hw = W/2, hl = L/2;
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
  const V = (x, y, z) => new THREE.Vector3(x, y, z), box = (a, b, c, sa, sb, sc) => new THREE.BoxGeometry(a, b, c, sa || 1, sb || 1, sc || 1);
  const strut = (a, b, r, n) => { const d = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()), mid = a.clone().add(b).multiplyScalar(0.5);
    return [new THREE.CylinderGeometry(r, r, d.length(), n || 5), new THREE.Matrix4().compose(mid, q, V(1, 1, 1))]; };
  const flat = (pts, depth) => { const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for(const p of pts.slice(1)) s.lineTo(p[0], p[1]); return new THREE.ExtrudeGeometry(s, {depth, bevelEnabled:false}); };
  // canvas shading: muddy along the bottom, a few darker patches sewn on, a seam line here and there
  const patches = [[0.5, 1.0, 0.6], [-0.7, 0.6, -0.8], [0.9, 0.45, -1.0]].map(([a, b, c]) => [a, b, c]);
  const cloth = (x, y, z) => {
    if(y < 0.14) return MUD;
    for(const [px, py, pz] of patches) if(Math.abs(Math.abs(x)-Math.abs(px)) < 0.2 && Math.abs(y-py) < 0.18 && Math.abs(z-pz) < 0.22 && Math.sign(x) === Math.sign(px)) return PATCH;
    return Math.abs(z % 0.75) < 0.04 ? SEAM : C;
  };
  const slope = Math.hypot(hw, H)+0.08, ang = Math.atan2(H, hw), nx = Math.sin(ang), ny = Math.cos(ang);
  const side = s => [box(slope, 0.03, L+0.12, 4, 1, 5), M4(s*(hw/2+0.03*nx/2), H/2+0.015*ny+0.034, 0, 0, 0, -s*ang), cloth];
  const [dw, dh] = TENT.DOOR, zf = hl;
  const parts = [
    side(1), side(-1),
    [flat([[-hw, 0.0], [-dw/2, 0.0], [0, dh], [0, H]], 0.03), M4(0, 0.01, zf-0.03), cloth],                               // front wall, left of the doorway
    [flat([[dw/2, 0.0], [hw, 0.0], [0, H], [0, dh]], 0.03), M4(0, 0.01, zf-0.03), cloth],                                 // and right of it
    [flat([[-hw, 0.0], [hw, 0.0], [0, H]], 0.03), M4(0, 0.01, -zf), cloth],                                               // back wall
    [...strut(V(0, H+0.04, -hl-0.2), V(0, H+0.04, hl+0.2), 0.04, 6), POLE],                                              // ridge pole
    [...strut(V(0, 0, hl-0.08), V(0, H+0.05, hl-0.08), 0.04, 6), POLE], [...strut(V(0, 0, -hl+0.08), V(0, H+0.05, -hl+0.08), 0.04, 6), POLE],   // uprights
    [box(0.07, 0.05, 0.12), M4(0, H+0.06, hl+0.2), POLE], [box(0.07, 0.05, 0.12), M4(0, H+0.06, -hl-0.2), POLE],
    [box(2.2, 0.012, 2.6, 4, 1, 4), M4(0, 0.006, 0), MUD.map(c => c.clone().multiplyScalar(0.85))],                      // ground sheet
    [box(0.7, 0.12, 1.8), M4(-0.55, 0.07, -0.35), ROLL], [box(0.72, 0.05, 1.2), M4(-0.55, 0.15, -0.05), BLANK], [new THREE.CylinderGeometry(0.16, 0.16, 0.7, 7), M4(-0.55, 0.16, -1.15, 0, 0, Math.PI/2, 1, 0.7, 0.7), ROLL],   // bedroll, blanket, pillow roll
    [new THREE.CylinderGeometry(0.14, 0.11, 0.18, 7), M4(0.6, 0.09, -0.9), POT], [box(0.45, 0.35, 0.35), M4(0.65, 0.18, -0.25), STAKE]   // a pot and a chest
  ];
  // guy ropes to stakes: front and back from the ridge, two down each side
  const stake = (x, z) => [box(0.05, 0.22, 0.05), M4(x, 0.125, z, 0.25*Math.sign(z), 0, -0.25*Math.sign(x)), STAKE];
  for(const s of [1, -1]){
    parts.push([...strut(V(0, H+0.05, s*(hl+0.2)), V(0, 0.08, s*(hl+0.95)), 0.012, 3), ROPE], stake(0, s*(hl+0.95)));
    for(const z of [-0.9, 0.9]){ const ex = s*(hw*0.55), ey = H*0.45; parts.push([...strut(V(ex+s*0.02, ey, z), V(s*(hw+0.6), 0.08, z*1.15), 0.01, 3), ROPE], stake(s*(hw+0.6), z*1.15)); }
    for(const z of [-1.3, -0.45, 0.45, 1.3]) parts.push([box(0.04, 0.14, 0.04), M4(s*(hw+0.02), 0.07, z), STAKE]);        // pegs along the hem
  }
  const out = {body:merge(parts)};
  // door flap: a triangle a little bigger than the doorway, built in the hinge's frame (left doorway edge, tilted)
  const c = -Math.atan2(dw/2, dh), A = V(-dw/2-0.05, 0.02, 0), inv = new THREE.Matrix4().makeRotationZ(-c);
  const P = [V(-dw/2-0.05, 0.02, 0), V(dw/2+0.05, 0.02, 0), V(0, dh+0.1, 0)].map(p => p.sub(A).applyMatrix4(inv));
  out.flap = merge([[flat(P.map(p => [p.x, p.y]), 0.025), M4(0, 0, 0), (x, y) => y < 0.12 ? MUD : C],
    [box(0.035, 0.035, 0.04), M4(P[1].x*0.55, P[1].y*0.55+0.25, 0.03), ROPE]]);                                           // a toggle tie on the flap
  out.flapTilt = c;
  return TENT.cache[v] = out;
}
function buildTent(seed){
  const rnd = mulberry((seed || 1)*911+7), v = rnd() < 0.55 ? 0 : (1+(rnd()*3)|0);
  const geo = tentGeos(v), g = new THREE.Group(), hinge = new THREE.Group(), flap = new THREE.Group();
  const mk = (ge, parent) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  mk(geo.body, g);
  hinge.position.set(-TENT.DOOR[0]/2-0.05, 0.02, TENT.L/2+0.012); hinge.rotation.z = geo.flapTilt; g.add(hinge);
  hinge.add(flap); mk(geo.flap, flap);
  return {g, hinge, flap, seed, variant:v, open:0};
}
function poseTent(m, pose, t, dt){
  const target = pose === 'open' ? 1 : 0;
  m.open += (target-m.open)*Math.min(1, dt*2.5);
  const flutter = pose === 'breeze' ? Math.sin(t*2.3)*0.12+Math.sin(t*5.1)*0.05 - 0.12 : 0;
  m.flap.rotation.y = -3.0*m.open + flutter;
}
