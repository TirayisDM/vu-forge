// ===== MODEL: woodpost1 =====
// A single tapered square wooden post, 0.15 m wide at the base, 1.22 m above ground and 1.22 m buried, with a chamfered top, one low soil mound at the ground contact point and a ring of grass tufts about 0.20 m tall around the one base. Size: 0.15 m wide x 1.22 m above ground (0.5 x 4.0 ft), plus 1.22 m buried (4.0 ft); footprint about 0.6 m x 0.6 m with grass (2.0 x 2.0 ft). Meshes: 1. Triangles: ~630.
// Pivots: none (rigid, no moving parts). Poses: standing. Extra groups: none.
const WOODPOST1 = {
  ABOVE: 1.22, BELOW: 1.22, HEIGHT: 2.44,              // m; lowest y is intentionally -1.22 (buried half)
  BOT_W: 0.15, TOP_W: 0.116, TOP_FACE_W: 0.084,        // square widths at base, at chamfer, and on the top face, m
  CHAMFER_Y: 1.17,                                     // where the chamfer starts, m above ground
  MOUND_R: 0.24, MOUND_Y: -0.02,                       // soil mound radius and centre height, m
  TUFTS: 11, TUFT_R_MIN: 0.16, TUFT_R_MAX: 0.24, TUFT_H: 0.20, // grass ring, m
  cache: {}
};
function woodpost1Geos(v){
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
  v = v || 0; if (WOODPOST1.cache[v]) return WOODPOST1.cache[v];
  const W = WOODPOST1;
  const rnd = mulberry(1207 + v * 131);
  const WOOD = shades('#8a6a45', '#7f6140', '#95744c', '#856543');
  const WOOD_DAMP = tint(WOOD, 0.78);
  const WOOD_BURIED = tint(WOOD, 0.60);
  const END_GRAIN = shades('#b09a72', '#a89068', '#bfae86', '#9f8a64');
  const SOIL = shades('#6b5138', '#5d4630', '#775a3f', '#54402c');
  const SOIL_DARK = tint(SOIL, 0.75);
  const GRASS = shades('#6a7d3f', '#5f7238', '#758a48', '#677a3d');
  const GRASS_LIGHT = shades('#8a9a55', '#7f8f4c', '#93a35e', '#9a9a55');
  // Tapered square post as a 3-level frustum: subdivided main taper, chamfer, top face.
  // Corners in order (+,+), (+,-), (-,-), (-,+) so side winding faces outward.
  // Built centred on the origin, then placed at the post position.
  const postGeo = () => {
    const levels = [], SEG = 6;
    for (let i = 0; i <= SEG; i++) {
      const t = i / SEG;
      levels.push({ y: -W.BELOW + (W.CHAMFER_Y + W.BELOW) * t, h: (W.BOT_W + (W.TOP_W - W.BOT_W) * t) / 2 });
    }
    levels.push({ y: W.ABOVE, h: W.TOP_FACE_W / 2 });
    const corner = (lv, k) => [ [1, 1, -1, -1][k] * lv.h, lv.y, [1, -1, -1, 1][k] * lv.h ];
    const pos = [];
    const tri = (a, b, c) => { pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); };
    for (let i = 0; i < levels.length - 1; i++) {
      for (let k = 0; k < 4; k++) {
        const k1 = (k + 1) % 4;
        const b0 = corner(levels[i], k), b1 = corner(levels[i], k1), t1 = corner(levels[i + 1], k1), t0 = corner(levels[i + 1], k);
        tri(b0, b1, t1); tri(b0, t1, t0);
      }
    }
    const top = levels[levels.length - 1];
    tri(corner(top, 0), corner(top, 1), corner(top, 2));
    tri(corner(top, 0), corner(top, 2), corner(top, 3));
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    return g;
  };
  const woodPick = (x, y, z) => y > 1.215 ? END_GRAIN : y < 0 ? WOOD_BURIED : y < 0.02 ? WOOD_DAMP : WOOD;
  const grassPick = (x, y, z) => y > 0.13 ? GRASS_LIGHT : GRASS;
  const parts = [];
  // Single post at the origin, with one soil mound and one grass ring at its base.
  parts.push([postGeo(), M4(0, 0, 0), woodPick]);
  // Low soil mound at the ground contact point, sunk so its top is only ~0.03 m above ground.
  parts.push([ico(W.MOUND_R, 1), M4(0, W.MOUND_Y, 0, 0, rnd() * Math.PI * 2, 0, 1, 0.22, 1), SOIL]);
  // Small dirt clods around the mound.
  for (let i = 0; i < 7; i++) {
    const a = rnd() * Math.PI * 2, r = 0.16 + rnd() * 0.14, s = 0.02 + rnd() * 0.015;
    parts.push([ico(s, 0), M4(Math.cos(a) * r, 0.005, Math.sin(a) * r, rnd() * 3, rnd() * 3, rnd() * 3, 1, 0.7, 1), SOIL_DARK]);
  }
  // Ring of grass tufts, each 3-5 flattened blades leaning outward at random.
  for (let i = 0; i < W.TUFTS; i++) {
    const a = i / W.TUFTS * Math.PI * 2 + (rnd() - 0.5) * 0.35;
    const r = W.TUFT_R_MIN + rnd() * (W.TUFT_R_MAX - W.TUFT_R_MIN);
    const cx = Math.cos(a) * r, cz = Math.sin(a) * r;
    const blades = 3 + ((rnd() * 3) | 0);
    for (let b = 0; b < blades; b++) {
      const h = W.TUFT_H * (0.8 + rnd() * 0.4), lean = 0.12 + rnd() * 0.26, da = rnd() * Math.PI * 2;
      const dx = Math.cos(da), dz = Math.sin(da);
      parts.push([cone(0.012 + rnd() * 0.004, h, 4),
        M4(cx + (rnd() - 0.5) * 0.03, h / 2 - 0.01, cz + (rnd() - 0.5) * 0.03, lean * dz, 0, -lean * dx, 1, 1, 0.35), grassPick]);
    }
  }
  return WOODPOST1.cache[v] = { fencePost: merge(parts, 5303 + v * 71) };
}
function buildWoodpost1(seed) {
  const rnd = mulberry((seed || 1) * 733 + 41), v = (rnd() * 3) | 0, geo = woodpost1Geos(v);
  const g = new THREE.Group();
  const mesh = new THREE.Mesh(geo.fencePost, chickMat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  g.add(mesh);
  return { g, seed, variant: v };
}
function poseWoodpost1(m, pose, t, dt) {
  // standing: rigid single post, no pivots to move. t and dt are unused.
}
