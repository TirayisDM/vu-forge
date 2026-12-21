// ===== MODEL: fence1 =====
// Two-post wooden post-and-rail fence segment with two horizontal rails and grass tufts at each post base. Size: 2.5908 m long x 1.2192 m high x 0.1524 m wide (8.5 x 4 x 0.5 ft). Posts are modelled above ground only, from y = 0 to y = 1.2192 m. Meshes: 1. Triangles: ~940.
// Pivots: none (single rigid mesh).
// Poses: idle. Extra groups: none.
const FENCE1 = {
  POST_X: 1.2192,        // post centres at x = +/-1.2192 m (8 ft centre-to-centre)
  POST_SIZE: 0.1524,     // 6 in square posts
  POST_H: 1.2192,        // above-ground post length only: base at y = 0, top at y = 1.2192 m
  RAIL_LEN: 2.346,       // rail ends embed 0.03 m into each post from its inner face
  RAIL_H: 0.127,         // 5 in tall
  RAIL_T: 0.04445,       // 1.75 in thick
  RAIL_Y_BOTTOM: 0.3175, // lower rail centre; bottom edge 0.254 m (10 in) above ground
  RAIL_Y_TOP: 1.0541,    // upper rail centre; top edge 0.1016 m (4 in) below the post tops
  cache: {}
};
function fence1Geos(v){
  /* ---- vu-forge helpers: pasted in by vu-forge where the model wrote the helpers marker ---- */
  // Positions, rotations and scales for a part: M4(x, y, z, rx, ry, rz, sx, sy, sz); anything left out is 0 (or 1 for scale).
  const V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);
  const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
  // Colour sets: shades('#8a6a45', '#7d5f3d') gives linear colours; tint(set, 0.8) darkens (or lightens above 1) a set.
  const shades = (...hex) => hex.map(col);
  const tint = (set, f) => set.map(c => c.clone().multiplyScalar(f));
  // Low-poly primitives, all centred on the origin.
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const cyl = (rTop, rBottom, h, sides) => new THREE.CylinderGeometry(rTop, rBottom, h, sides || 7);
  const cone = (r, h, sides) => new THREE.ConeGeometry(r, h, sides || 7);
  const ico = (r, detail) => new THREE.IcosahedronGeometry(r, detail || 0);
  const sph = (r, wSeg, hSeg) => new THREE.SphereGeometry(r, wSeg || 8, hSeg || 5);
  // A flat 2D outline [[x, y], ...] extruded `depth` along z, centred on z = 0 (shingles, boards, door flaps, signs).
  const slab = (pts, depth) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))), {depth, bevelEnabled:false}); g.translate(0, 0, -depth/2); return g; };
  // A round rod from point a to point b (Vectors): returns [geometry, matrix], so use it as [...strut(a, b, r), COLOURS] in merge().
  const strut = (a, b, r, sides) => {
    const d = b.clone().sub(a), len = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    return [cyl(r, r, len, sides || 5), new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1))];
  };
  // Merge parts into one BufferGeometry with per-vertex colour and userData.shared = true.
  // parts: [[geometry, matrix, colours], ...]; colours is a set from shades(), or a function (x, y, z) => set that is
  // called with each triangle's centre (after the matrix), for markings. seed makes the shade picks repeatable.
  const merge = (parts, seed) => {
    const rr = mulberry(seed || 7), pos = [], cl = [];
    for(const [g0, m, pick] of parts){
      const g = g0.index ? g0.toNonIndexed() : g0.clone(); g.applyMatrix4(m || new THREE.Matrix4()); const Q = g.attributes.position;
      for(let i = 0; i < Q.count; i += 3){
        const set = typeof pick === 'function' ? pick((Q.getX(i)+Q.getX(i+1)+Q.getX(i+2))/3, (Q.getY(i)+Q.getY(i+1)+Q.getY(i+2))/3, (Q.getZ(i)+Q.getZ(i+1)+Q.getZ(i+2))/3) : pick;
        const c = set[(rr()*set.length)|0];
        for(let k = 0; k < 3; k++){ pos.push(Q.getX(i+k), Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); }
      }
      g.dispose();
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); out.userData.shared = true; return out;
  };
  /* ---- end of vu-forge helpers ---- */
  v = v || 0; if(FENCE1.cache[v]) return FENCE1.cache[v];
  const W = FENCE1;
  const WOOD = shades('#8a6f52', '#7a6248', '#96795a', '#6f5a44');
  const POST = tint(WOOD, 0.88); // posts slightly darker than rails
  const GRASS = shades('#6a8a4a', '#5d7f42', '#7d9a55', '#4f7038');
  const MOUND = shades('#7a8a4d', '#71834a', '#86965a'); // darker green/straw mound at each post base
  const rr = mulberry(1207 + v * 131);
  const parts = [];
  // Posts: above-ground portion only, centred at y = POST_H / 2 so the base
  // sits at y = 0 and the top at y = 1.2192 m. Rail centres are unchanged.
  for(const s of [1, -1])
    parts.push([box(W.POST_SIZE, W.POST_H, W.POST_SIZE), M4(s * W.POST_X, W.POST_H / 2, 0), POST]);
  // Rails: centred on the post centre plane (z = 0), ends embedded 0.03 m into each post.
  parts.push([box(W.RAIL_LEN, W.RAIL_H, W.RAIL_T), M4(0, W.RAIL_Y_BOTTOM, 0), WOOD]);
  parts.push([box(W.RAIL_LEN, W.RAIL_H, W.RAIL_T), M4(0, W.RAIL_Y_TOP, 0), WOOD]);
  // Grass: kept inside the plan footprint (x within +/-1.2954 m, |z| <= 0.0762 m).
  // Each tuft is clustered just inside its post, along the fence line, so the
  // visible part sits at the post base without widening the bounding box.
  for(const s of [1, -1]){
    const px = s * W.POST_X, inward = -s;
    const cx = px + inward * 0.09; // cluster centre, just inside the post
    parts.push([ico(0.19, 1), M4(cx, 0.061, 0, 0, 0, 0, 0.55, 0.32, 0.38), MOUND]);
    const offset = rr() * Math.PI * 2;
    for(let i = 0; i < 7; i++){
      const a = offset + i / 7 * Math.PI * 2 + (rr() - 0.5) * 0.35;
      const radX = 0.035 + rr() * 0.02, radZ = 0.015 + rr() * 0.012;
      const x = cx + Math.cos(a) * radX, z = Math.sin(a) * radZ;
      const h = 0.15 + rr() * 0.05, r = 0.022 + rr() * 0.008;
      parts.push([cone(r, h, 6), M4(x, h / 2 + 0.003, z, -Math.sin(a) * 0.08, 0, Math.cos(a) * 0.08), GRASS]);
      for(let b = 0; b < 2; b++){
        const ba = a + (rr() - 0.5) * 0.7, bh = 0.12 + rr() * 0.07;
        parts.push([...strut(V(x, 0.01, z), V(x + Math.cos(ba) * 0.04, bh, z + Math.sin(ba) * 0.02), 0.006, 5), GRASS]);
      }
    }
  }
  return W.cache[v] = { woodenFence: merge(parts, 5303 + v * 71) };
}
function buildFence1(seed) {
  const rnd = mulberry((seed || 1) * 733 + 41), v = (rnd() * 3) | 0, geo = fence1Geos(v);
  const g = new THREE.Group();
  const mesh = new THREE.Mesh(geo.woodenFence, chickMat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  g.add(mesh);
  return { g, seed, variant: v };
}
function poseFence1(m, pose, t, dt) {
  // idle: single rigid mesh with no joints to move. t and dt are unused.
  // Any other pose name also leaves the fence exactly as built.
}
