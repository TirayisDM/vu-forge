// ===== MODEL: well =====
// Wooden well with a stone curb, two posts, a pitched shingle roof, a rotating windlass with crank handle, a hanging rope, and a wooden bucket that slides up and down the rope. Size: 1.5 m wide x 1.5 m deep x 2.0 m high (4.9 x 4.9 x 6.6 ft); roof overhangs to about 1.9 m along x and 1.64 m along z. Meshes: 3 (body, windlass, bucket). Triangles: ~1,300.
// Pivots: windlass (drum axis between the posts at x=0, y=1.55 m, z=0, axis along x; rotation.x spins drum and crank), bucket (rim centre at x=0, z=0, on the rope axis; translates vertically, rim y=1.35 m raised to y=0.35 m lowered).
// Poses: idle, raise, lower. Extra groups: none.
const WELL = {
  R_OUT: 0.75, R_IN: 0.55, CURB_H: 0.45,                 // stone curb outer/inner radius and height, m
  POST_X: 0.60, POST_H: 1.98,                            // post centre offset and height, m
  AXLE_Y: 1.55,                                          // windlass drum axis height, m
  RIDGE_Y: 1.98, EAVE_Y: 1.50, EAVE_Z: 0.82, ROOF_X: 1.9, // roof ridge/eave heights, eave offset, roof length along x, m
  BUCKET_TOP: 0.19, BUCKET_BOT: 0.14, BUCKET_H: 0.32,    // bucket rim/bottom radius and depth, m
  cache: {}
};
function wellGeos(){
  if(WELL.cache.default) return WELL.cache.default;
  const S = a => a.map(col);
  const STONE = S(['#8a857c', '#7d786e', '#97918a']);
  const STONE_DK = STONE.map(c => c.clone().multiplyScalar(0.72));
  const WOOD = S(['#7a5a35', '#6e5030', '#85633c']);
  const WOOD_DK = WOOD.map(c => c.clone().multiplyScalar(0.8));
  const SHINGLE = S(['#5a4a3a', '#524236', '#655344']);
  const SHINGLE_DK = SHINGLE.map(c => c.clone().multiplyScalar(0.78));
  const ROPE = S(['#a08a5c', '#958052']);
  const IRON = S(['#6f7377', '#62666a']);
  const BKWD = S(['#5e4630', '#54402c']);
  const BKWD_DK = BKWD.map(c => c.clone().multiplyScalar(0.78));
  const WATER = S(['#2e4a44', '#27423c']);
  const rr = mulberry(4711);
  const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
  const merge = parts => {
    const pos = [], cl = [];
    for(const [g0, m, pick] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const Q = g.attributes.position;
      for(let i=0;i<Q.count;i+=3){
        const set = typeof pick === 'function' ? pick((Q.getX(i)+Q.getX(i+1)+Q.getX(i+2))/3, (Q.getY(i)+Q.getY(i+1)+Q.getY(i+2))/3, (Q.getZ(i)+Q.getZ(i+1)+Q.getZ(i+2))/3) : pick, c = set[(rr()*set.length)|0];
        for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); } }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); out.userData.shared = true; return out;
  };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const box = (a, b, c) => new THREE.BoxGeometry(a, b, c);
  const cyl = (rt, rb, h, n, open) => new THREE.CylinderGeometry(rt, rb, h, n, 1, !!open);
  const strut = (a, b, ra, rb, n) => { const d = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()), mid = a.clone().add(b).multiplyScalar(0.5);
    return [cyl(rb, ra, d.length(), n || 5), new THREE.Matrix4().compose(mid, q, V(1, 1, 1))]; };
  const {R_OUT, R_IN, CURB_H, POST_X, POST_H, AXLE_Y, RIDGE_Y, EAVE_Y, EAVE_Z, ROOF_X} = WELL;
  const stonePick = (x, y, z) => y < 0.12 ? STONE_DK : STONE;
  const shinglePick = (x, y, z) => { if(Math.abs(x % 0.19) < 0.012) return SHINGLE_DK; return Math.floor(Math.abs(z) / 0.13) % 2 ? SHINGLE_DK : SHINGLE; };
  // ---- body: stone curb ring, water, posts, roof frame and planes, braces, static rope ----
  const curbShape = new THREE.Shape(); curbShape.absarc(0, 0, R_OUT, 0, Math.PI * 2, false);
  const curbHole = new THREE.Path(); curbHole.absarc(0, 0, R_IN, 0, Math.PI * 2, true); curbShape.holes.push(curbHole);
  const curbGeo = new THREE.ExtrudeGeometry(curbShape, {depth: CURB_H, bevelEnabled: false, curveSegments: 14});
  const slopeLen = Math.hypot(EAVE_Z, RIDGE_Y - EAVE_Y), ang = Math.atan2(RIDGE_Y - EAVE_Y, EAVE_Z);
  const body = [
    [curbGeo, M4(0, 0, 0, -Math.PI / 2, 0, 0), stonePick],                                            // stone curb ring
    [cyl(R_OUT + 0.002, R_OUT + 0.002, 0.018, 14, true), M4(0, 0.15, 0), STONE_DK],                    // mortar grooves
    [cyl(R_OUT + 0.002, R_OUT + 0.002, 0.018, 14, true), M4(0, 0.30, 0), STONE_DK],
    [new THREE.CircleGeometry(R_IN, 14), M4(0, 0.28, 0, -Math.PI / 2, 0, 0), WATER],                   // dark water
    [new THREE.CircleGeometry(R_IN, 14), M4(0, 0.02, 0, -Math.PI / 2, 0, 0), STONE_DK],                // well bottom
    [box(0.09, POST_H, 0.09), M4(POST_X, POST_H / 2, 0), WOOD], [box(0.09, POST_H, 0.09), M4(-POST_X, POST_H / 2, 0), WOOD],   // posts
    [box(0.16, 0.10, 0.16), M4(POST_X, 0.05, 0), WOOD_DK], [box(0.16, 0.10, 0.16), M4(-POST_X, 0.05, 0), WOOD_DK],             // post feet
    [box(0.05, 0.14, 0.14), M4(POST_X - 0.055, AXLE_Y, 0), WOOD_DK], [box(0.05, 0.14, 0.14), M4(-POST_X + 0.055, AXLE_Y, 0), WOOD_DK], // axle bearings
    [box(ROOF_X, 0.08, 0.07), M4(0, RIDGE_Y - 0.02, 0), WOOD],                                        // ridge beam
    [box(ROOF_X, 0.06, 0.06), M4(0, EAVE_Y, EAVE_Z), WOOD], [box(ROOF_X, 0.06, 0.06), M4(0, EAVE_Y, -EAVE_Z), WOOD],           // eave beams
    [box(ROOF_X, 0.03, slopeLen + 0.02), M4(0, (RIDGE_Y + EAVE_Y) / 2, EAVE_Z / 2, ang, 0, 0), shinglePick],   // roof planes
    [box(ROOF_X, 0.03, slopeLen + 0.02), M4(0, (RIDGE_Y + EAVE_Y) / 2, -EAVE_Z / 2, -ang, 0, 0), shinglePick],
    [cyl(0.012, 0.012, AXLE_Y - 0.085 - 0.05, 5), M4(0, (AXLE_Y - 0.085 + 0.05) / 2, 0), ROPE],          // static rope, drum to well bottom
    [cyl(0.02, 0.02, 0.04, 5), M4(0, AXLE_Y - 0.10, 0), ROPE]                                          // rope knot at the drum
  ];
  for(const x of [-0.85, -0.45, 0, 0.45, 0.85]) for(const s of [1, -1])
    body.push([...strut(V(x, RIDGE_Y - 0.01, 0), V(x, EAVE_Y, s * EAVE_Z), 0.022, 0.022, 5), WOOD]);   // rafters
  for(const s of [1, -1]) for(const t of [1, -1])
    body.push([...strut(V(s * POST_X, 1.10, 0), V(s * POST_X, EAVE_Y, t * EAVE_Z), 0.02, 0.02, 5), WOOD]); // diagonal braces
  // ---- windlass: built around its own axis (origin at drum centre, axis along x) ----
  const windlass = [
    [cyl(0.085, 0.085, 0.92, 10), M4(0, 0, 0, 0, 0, Math.PI / 2), WOOD],                                // drum
    [cyl(0.088, 0.088, 0.02, 10), M4(0.25, 0, 0, 0, 0, Math.PI / 2), WOOD_DK],                           // drum grooves
    [cyl(0.088, 0.088, 0.02, 10), M4(-0.25, 0, 0, 0, 0, Math.PI / 2), WOOD_DK],
    [cyl(0.14, 0.14, 0.03, 10), M4(0.48, 0, 0, 0, 0, Math.PI / 2), WOOD],                                // side discs
    [cyl(0.14, 0.14, 0.03, 10), M4(-0.48, 0, 0, 0, 0, Math.PI / 2), WOOD],
    [cyl(0.028, 0.028, 0.14, 6), M4(0.56, 0, 0, 0, 0, Math.PI / 2), IRON],                               // axle stubs to the posts
    [cyl(0.028, 0.028, 0.14, 6), M4(-0.56, 0, 0, 0, 0, Math.PI / 2), IRON],
    [new THREE.TorusGeometry(0.09, 0.012, 5, 12), M4(0, 0, 0, 0, Math.PI / 2, 0), ROPE],                 // rope wrap on the drum
    [cyl(0.035, 0.035, 0.06, 6), M4(0.66, 0, 0, 0, 0, Math.PI / 2), IRON],                               // crank hub, outside the +x post
    [box(0.04, 0.24, 0.04), M4(0.68, 0.11, 0), IRON],                                                    // crank arm
    [cyl(0.02, 0.02, 0.12, 6), M4(0.74, 0.22, 0, 0, 0, Math.PI / 2), IRON],                               // crank handle
    [cyl(0.024, 0.024, 0.02, 6), M4(0.81, 0.22, 0, 0, 0, Math.PI / 2), IRON]                              // handle end cap
  ];
  // ---- bucket: built hanging below its rim (origin at rim centre, rope axis) ----
  const bailPts = [[-0.19, 0, 0], [-0.15, 0.09, 0], [-0.07, 0.13, 0], [0, 0.14, 0], [0.07, 0.13, 0], [0.15, 0.09, 0], [0.19, 0, 0]];
  const bucket = [
    [cyl(WELL.BUCKET_TOP, WELL.BUCKET_BOT, WELL.BUCKET_H, 9), M4(0, -WELL.BUCKET_H / 2, 0), BKWD],       // tapered body
    [cyl(0.195, 0.195, 0.035, 9, true), M4(0, -0.017, 0), BKWD_DK],                                      // rim band
    [cyl(0.184, 0.184, 0.028, 9, true), M4(0, -0.06, 0), IRON],                                          // iron bands
    [cyl(0.152, 0.152, 0.028, 9, true), M4(0, -0.26, 0), IRON],
    [cyl(0.145, 0.145, 0.02, 9, true), M4(0, -0.31, 0), BKWD_DK],                                        // bottom band
    [cyl(0.02, 0.02, 0.03, 6), M4(0.19, -0.01, 0), IRON], [cyl(0.02, 0.02, 0.03, 6), M4(-0.19, -0.01, 0), IRON], // bail eyelets
    [cyl(0.012, 0.012, 0.08, 5), M4(0, 0.17, 0), ROPE],                                                  // rope stub from the bail
    [new THREE.TorusGeometry(0.028, 0.008, 5, 8), M4(0, 0.22, 0), ROPE]                                 // rope loop
  ];
  for(let i = 0; i < bailPts.length - 1; i++)
    bucket.push([...strut(V(...bailPts[i]), V(...bailPts[i + 1]), 0.011, 0.011, 5), IRON]);               // bail handle
  return WELL.cache.default = {body: merge(body), windlass: merge(windlass), bucket: merge(bucket)};
}
function buildWell(seed){
  const geo = wellGeos();
  const g = new THREE.Group();
  const mk = (ge, parent) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  mk(geo.body, g);
  const windlass = new THREE.Group(); windlass.position.set(0, WELL.AXLE_Y, 0); mk(geo.windlass, windlass); g.add(windlass);
  const bucket = new THREE.Group(); bucket.position.set(0, 1.35, 0); mk(geo.bucket, bucket); g.add(bucket);   // starts raised: rim y = 1.35 m
  return {g, windlass, bucket, seed, k:{level:1}};   // k.level: 0 = lowered (rim 0.35 m), 1 = raised (rim 1.35 m)
}
function poseWell(m, pose, t, dt){
  if(!m.k) m.k = {level:1};
  const k = m.k;
  let target = k.level;                                   // idle: hold wherever the bucket is
  if(pose === 'raise') target = 1;
  else if(pose === 'lower') target = 0;
  let nl;
  if(!(dt > 0)) nl = target;                             // no frame time: snap, so a single static pose call lands on its end state
  else {
    const maxStep = 0.3 * dt;                            // bucket travels 1.0 m at 0.3 m/s, so level moves 0.3/s
    nl = k.level < target ? Math.min(target, k.level + maxStep) : Math.max(target, k.level - maxStep);
  }
  const dy = (nl - k.level) * 1.0;                       // rim travel, m
  k.level = nl;
  m.bucket.position.y = 0.35 + k.level * 1.0;
  m.windlass.rotation.x -= dy / 0.085;                   // drum radius 0.085 m: one turn winds 2*pi*0.085 m of rope
  m.bucket.rotation.set(0, 0, 0);
}
