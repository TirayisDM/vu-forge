// ===== MODEL: yurt =====
// A round felt yurt for a family: lattice walls under felt, a patterned band, girth ropes, a shallow cone roof up to a wooden crown ring, a stovepipe, a painted door; floor, stove, bed, rug and chest inside. Size: 5.0 m across the wall, 5.24 m across the roof (17.2 ft); wall 1.7 m, crown 3.0 m (9.8 ft), stovepipe top 3.6 m. Door 0.86 x 1.48 m. Meshes: 2 (yurt, door). Triangles: ~830.
// Pivots: door (hinged on its left post, seen from outside; rotation.y negative swings it outward).
// Poses: closed, open. Extra groups: none.
const YURT = {
  R:2.5, WALL:1.7, CROWN:3.0, FLOOR:0.08, DOOR:[0.86, 1.48],                   // m: wall radius, wall height, crown height, platform height, door width and height
  FELT:[['#e3dccb', '#d9d2c0', '#ebe5d6'], ['#b8b3a7', '#aea99d', '#c2bdb1'], ['#c9b48e', '#bfaa85', '#d3be97']],   // white felt, grey felt, tan canvas
  BAND:[['#a33a2e', '#e9dfc6'], ['#2f5a86', '#e9dfc6'], ['#4d7a3e', '#e9dfc6'], ['#b5852b', '#3b2a1e']],   // band colour and its motif colour
  cache:{}
};
function yurtGeos(felt, band){
  const key = felt+'_'+band; if(YURT.cache[key]) return YURT.cache[key];
  const S = a => a.map(col), F = S(YURT.FELT[felt]), MUD = F.map(c => c.clone().multiplyScalar(0.62)), BA = S([YURT.BAND[band][0]]), BM = S([YURT.BAND[band][1]]);
  const WOOD = S(['#9a6a3a', '#8e6034', '#a67442']), LAT = S(['#b07c44', '#a5713c', '#8f5f30']), ROPE = S(['#6b5a44', '#62523e']), DOORC = S(['#c4692a', '#b96024']), DPAINT = S(['#2f5a86', '#a33a2e', '#e2b13a']);
  const IRON = S(['#3a3633', '#302d2a']), RUG = S(['#8e2f2a', '#7f2924', '#a0782a']), BED = S(['#6f3f5e', '#5f3650']), FLOOR = S(['#8a6a45', '#7d5f3d']);
  const rr = mulberry(4241+felt*13+band*7), {R, WALL, CROWN, FLOOR:FL, DOOR} = YURT, top = FL+WALL;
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
  const V = (x, y, z) => new THREE.Vector3(x, y, z), box = (a, b, c) => new THREE.BoxGeometry(a, b, c), cyl = (a, b, h, n, open, t0, tl) => new THREE.CylinderGeometry(a, b, h, n, 1, !!open, t0 || 0, tl || Math.PI*2);
  const strut = (a, b, r, n) => { const d = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()), mid = a.clone().add(b).multiplyScalar(0.5);
    return [cyl(r, r, d.length(), n || 4), new THREE.Matrix4().compose(mid, q, V(1, 1, 1))]; };
  const N = 16, gap = (DOOR[0]+0.08)/R, t0 = gap/2, tl = Math.PI*2-gap;             // the wall runs all the way round except the doorway (centred on +z)
  const wallC = (x, y, z) => {
    if(y < FL+0.14) return MUD;
    if(y > top-0.43){ const a = Math.atan2(x, z); return Math.floor((a+Math.PI)/(Math.PI*2)*N*2) % 2 ? BA : BM; }   // the patterned band
    return F;
  };
  const roofH = CROWN-top, roofR = R+0.12;
  const parts = [
    [cyl(R+0.06, R+0.06, FL, N), M4(0, FL/2, 0), FLOOR],                                                                  // platform
    [new THREE.CylinderGeometry(R, R, WALL, N, 4, true, t0, tl), M4(0, FL+WALL/2, 0), wallC],                           // felt wall (outside)
    [cyl(R-0.04, R-0.04, WALL, N, true, t0, tl), M4(0, FL+WALL/2, 0, 0, 0, 0, -1, 1, 1), LAT],                         // lattice wall (inside face, mirrored so it faces in)
    [cyl(0.5, roofR, roofH, N, true), M4(0, top+roofH/2, 0), (x, y) => y < top+0.12 ? MUD.map(c => c.clone().multiplyScalar(1.3)) : F],   // felt roof
    [cyl(0.47, roofR-0.06, roofH-0.03, N, true), M4(0, top+roofH/2-0.04, 0, 0, 0, 0, -1, 1, 1), WOOD],                 // roof poles inside
    [cyl(0.52, 0.52, 0.12, N, true), M4(0, CROWN+0.03, 0), WOOD], [cyl(0.47, 0.47, 0.12, N, true), M4(0, CROWN+0.03, 0, 0, 0, 0, -1, 1, 1), WOOD],   // crown ring
    [box(1.0, 0.05, 0.06), M4(0, CROWN+0.06, 0), WOOD], [box(0.06, 0.05, 1.0), M4(0, CROWN+0.06, 0), WOOD], [box(0.7, 0.05, 0.05), M4(0, CROWN+0.06, 0, 0, Math.PI/4, 0), WOOD], [box(0.7, 0.05, 0.05), M4(0, CROWN+0.06, 0, 0, -Math.PI/4, 0), WOOD],
    [cyl(0.075, 0.075, CROWN+0.55-0.55, 6), M4(0.18, 0.55+(CROWN+0.55-0.55)/2, -0.18), IRON], [cyl(0.13, 0.13, 0.04, 6), M4(0.18, CROWN+0.6, -0.18), IRON],   // stovepipe and its cap
    // girth ropes round the wall, and ropes down the roof
    [cyl(R+0.02, R+0.02, 0.04, N, true, t0, tl), M4(0, FL+0.55, 0), ROPE], [cyl(R+0.02, R+0.02, 0.04, N, true, t0, tl), M4(0, FL+1.05, 0), ROPE],
    // door frame: two posts, a lintel, and felt above it
    [box(0.09, DOOR[1]+0.06, 0.16), M4(-DOOR[0]/2-0.04, FL+(DOOR[1]+0.06)/2, R*Math.cos(t0)), WOOD], [box(0.09, DOOR[1]+0.06, 0.16), M4(DOOR[0]/2+0.04, FL+(DOOR[1]+0.06)/2, R*Math.cos(t0)), WOOD],
    [box(DOOR[0]+0.2, 0.1, 0.16), M4(0, FL+DOOR[1]+0.08, R*Math.cos(t0)), WOOD], [box(DOOR[0]+0.1, WALL-DOOR[1]-0.1, 0.05), M4(0, (FL+DOOR[1]+0.13+top)/2, R*Math.cos(t0)), F],
    [box(DOOR[0]+0.3, 0.06, 0.35), M4(0, 0.03, R+0.15), WOOD],                                                          // threshold step
    // inside: stove, rug, bed against the back wall, a chest
    [box(0.45, 0.42, 0.45), M4(0.18, FL+0.21, -0.18), IRON], [box(2.0, 0.015, 1.4), M4(0, FL+0.008, 0.7), RUG],
    [box(1.8, 0.35, 0.8), M4(0, FL+0.18, -1.85), BED], [box(0.9, 0.5, 0.5), M4(-1.75, FL+0.25, -0.5, 0, 1.1, 0), DOORC], [box(0.9, 0.5, 0.5), M4(1.75, FL+0.25, -0.5, 0, -1.1, 0), WOOD]
  ];
  for(let i=0;i<8;i++){ const a = (i+0.5)/8*Math.PI*2; if(Math.abs(Math.sin(a/2)) < 0.15) continue; const c = Math.cos(a), s = Math.sin(a);
    parts.push([...strut(V(s*0.56, CROWN+0.01, c*0.56), V(s*(roofR+0.02), top+0.02, c*(roofR+0.02)), 0.022, 3), ROPE]); }
  for(const s of [1, -1]) parts.push([box(0.06, 0.06, 0.06), M4(s*(DOOR[0]/2+0.04), 0.25, R+0.08), WOOD]);             // rope ends tied off at the door posts
  const out = {body:merge(parts)};
  // door: origin on the hinge (left post seen from outside, x < 0), reaching +x; painted planks with a pattern
  const dw = DOOR[0]-0.02, dh = DOOR[1]-0.02;
  out.door = merge([[box(dw, dh, 0.05), M4(dw/2, dh/2, 0), DOORC],
    [box(dw-0.16, 0.05, 0.012), M4(dw/2, dh*0.8, 0.03), DPAINT.slice(0, 1)], [box(dw-0.16, 0.05, 0.012), M4(dw/2, dh*0.2, 0.03), DPAINT.slice(0, 1)],
    [box(0.05, dh*0.55, 0.012), M4(0.1, dh/2, 0.03), DPAINT.slice(1, 2)], [box(0.05, dh*0.55, 0.012), M4(dw-0.1, dh/2, 0.03), DPAINT.slice(1, 2)],
    [box(0.18, 0.18, 0.012), M4(dw/2, dh/2, 0.03, 0, 0, Math.PI/4), DPAINT.slice(2, 3)], [box(0.05, 0.12, 0.05), M4(dw-0.1, dh*0.48, 0.05), IRON]]);
  return YURT.cache[key] = out;
}
function buildYurt(seed){
  const rnd = mulberry((seed || 1)*733+11), felt = rnd() < 0.6 ? 0 : rnd() < 0.5 ? 1 : 2, band = (rnd()*4)|0;
  const geo = yurtGeos(felt, band), g = new THREE.Group(), door = new THREE.Group(), Y = YURT;
  const mk = (ge, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
  mk(geo.body, g);
  door.position.set(-Y.DOOR[0]/2+0.01, Y.FLOOR+0.01, Y.R*Math.cos((Y.DOOR[0]+0.08)/Y.R/2)+0.06); g.add(door); mk(geo.door, door);
  return {g, door, seed, felt, band, open:0};
}
function poseYurt(m, pose, t, dt){
  m.open += ((pose === 'open' ? 1 : 0)-m.open)*Math.min(1, dt*2.5);
  m.door.rotation.y = -1.75*m.open;
}
