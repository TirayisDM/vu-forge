// ===== MODEL: bucket =====
// A small wooden bucket with a simple iron bail handle, one iron band at 2/3 height, and empty/full water states. Size: 0.32 m wide x 0.30 m high (1.05 x 0.98 ft), top diameter 0.32 m, bottom diameter 0.25 m, handle top 0.41 m up (1.33 ft). Meshes: 3. Triangles: ~1,240 (body ~540, handle ~600, water ~96).
// Pivots: handle (Group at (0, 0.22, 0), the x-axis through both lug points: rotation.x = 0 up, ~2.2 down toward +z). Body and water are rigid, no pivot.
// Poses: emptyup, emptydown, fullup, fulldown. Extra groups: none.
const BUCKET = {
  H: 0.30, TOP_R: 0.16, BOT_R: 0.125, STAVES: 12, THICK: 0.009,
  BAND_Y: 0.22, BAND_H: 0.022,
  PIVOT: [0, 0.22, 0],
  HANDLE_RX: 0.165, HANDLE_RY: 0.185,
  WATER_Y: 0.285,
  cache: {}
};
function bucketGeos(v) {
  v = v || 0; if (BUCKET.cache[v]) return BUCKET.cache[v];
  const W = BUCKET, rr = mulberry(5303 + v * 71);
  const V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);
  const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), V(sx || 1, sy || 1, sz || 1));
  const shades = (...hex) => hex.map(col);
  const tint = (set, f) => set.map(c => c.clone().multiplyScalar(f));
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const cyl = (rTop, rBottom, h, sides, open) => new THREE.CylinderGeometry(rTop, rBottom, h, sides || 7, 1, !!open);
  const ico = (r, d) => new THREE.IcosahedronGeometry(r, d || 0);
  const strut = (a, b, r, sides) => {
    const d = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
    return [cyl(r, r, d.length(), sides || 5), new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, V(1, 1, 1))];
  };
  const merge = parts => {
    const pos = [], cl = [];
    for (const [g0, m, pick] of parts) {
      const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m || new THREE.Matrix4());
      const Q = g.attributes.position;
      for (let i = 0; i < Q.count; i += 3) {
        const set = typeof pick === 'function' ? pick((Q.getX(i) + Q.getX(i + 1) + Q.getX(i + 2)) / 3, (Q.getY(i) + Q.getY(i + 1) + Q.getY(i + 2)) / 3, (Q.getZ(i) + Q.getZ(i + 1) + Q.getZ(i + 2)) / 3) : pick;
        const c = set[(rr() * set.length) | 0];
        for (let k = 0; k < 3; k++) { pos.push(Q.getX(i + k), Q.getY(i + k), Q.getZ(i + k)); cl.push(c.r, c.g, c.b); }
      }
      g.dispose(); if (g !== g0) g0.dispose();
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); out.userData.shared = true; return out;
  };
  const WOOD = shades('#6b4a2e', '#5f4028', '#755231', '#66452c');
  const DARK = tint(WOOD, 0.72);
  const IRON = shades('#3d3b3a', '#454241', '#353332');
  const RUST = shades('#5c3a2a', '#4f3326');
  const WATER = shades('#4a7a8a', '#557f8f', '#3f6e7e');
  const WATER_EDGE = shades('#2f5563', '#385f6e');
  // A stave: a box whose width tapers with height and whose centre line slants
  // outward toward the top, so the outer face runs from BOT_R to TOP_R.
  const staveGeo = (wTop, h, th) => {
    const g = new THREE.BoxGeometry(wTop, h, th), P = g.attributes.position, wBot = wTop * W.BOT_R / W.TOP_R;
    for (let i = 0; i < P.count; i++) {
      const t = (P.getY(i) + h / 2) / h;
      P.setX(i, P.getX(i) * (wBot + (wTop - wBot) * t) / wTop);
      P.setZ(i, P.getZ(i) + (W.TOP_R - W.BOT_R) * (t - 0.5));
    }
    P.needsUpdate = true; return g;
  };
  const rMid = (W.TOP_R + W.BOT_R) / 2 - W.THICK / 2;
  const rAt = y => W.BOT_R + (W.TOP_R - W.BOT_R) * (y / W.H);
  // ---- body: 12 staves, bottom disc, iron band at 2/3 height, lugs at +/-x ----
  const body = [];
  for (let i = 0; i < W.STAVES; i++) {
    const a = i / W.STAVES * Math.PI * 2;
    body.push([staveGeo(0.084, W.H, W.THICK), M4(Math.sin(a) * rMid, W.H / 2, Math.cos(a) * rMid, 0, a, 0),
      (x, y, z) => y < 0.05 ? DARK : WOOD]);
  }
  body.push([cyl(W.BOT_R + 0.001, W.BOT_R + 0.003, 0.018, 12), M4(0, 0.009, 0), DARK]); // flat bottom disc
  const rBand = rAt(W.BAND_Y) + 0.0025;
  body.push([cyl(rBand, rBand, W.BAND_H, 28, true), M4(0, W.BAND_Y, 0), IRON]); // open band, no caps over the interior
  for (const dy of [W.BAND_H / 2, -W.BAND_H / 2])
    body.push([new THREE.TorusGeometry(rBand, 0.0025, 5, 28), M4(0, W.BAND_Y + dy, 0, Math.PI / 2, 0, 0), IRON]); // rolled band edges
  for (const s of [1, -1]) {
    body.push([box(0.012, 0.032, 0.022), M4(s * (rBand + 0.004), W.BAND_Y, 0), IRON]); // lug plate on the band
    body.push([cyl(0.008, 0.008, 0.025, 6), M4(s * (rBand + 0.009), W.BAND_Y, 0, 0, 0, Math.PI / 2), IRON]); // rivet pin along x
    body.push([ico(0.011, 0), M4(s * (rBand + 0.023), W.BAND_Y, 0, 0, 0, 0, 0.7, 1, 1), RUST]); // rivet cap
  }
  // ---- handle: elliptical bail, ends on the x-axis at pivot height, arc above the rim ----
  const handle = [], N = 14, pts = [];
  for (let i = 0; i <= N; i++) { const th = i / N * Math.PI; pts.push(V(Math.cos(th) * W.HANDLE_RX, Math.sin(th) * W.HANDLE_RY, 0)); }
  for (let i = 0; i < N; i++) handle.push([...strut(pts[i], pts[i + 1], 0.0065, 6), IRON]);
  for (const s of [1, -1]) {
    handle.push([cyl(0.009, 0.009, 0.04, 6), M4(s * W.HANDLE_RX, 0, 0, 0, 0, Math.PI / 2), IRON]); // end pin through the lug
    handle.push([new THREE.TorusGeometry(0.013, 0.0038, 5, 9), M4(s * W.HANDLE_RX, 0, 0), IRON]); // end loop
    handle.push([ico(0.011, 0), M4(s * (W.HANDLE_RX + 0.021), 0, 0, 0, 0, 0, 0.7, 1, 1), IRON]); // end cap
  }
  // ---- water: flat disc just below the rim, darker edge ----
  const water = [[cyl(0.146, 0.146, 0.008, 24), M4(0, W.WATER_Y, 0),
    (x, y, z) => Math.sqrt(x * x + z * z) > 0.128 ? WATER_EDGE : WATER]];
  return BUCKET.cache[v] = { body: merge(body), handle: merge(handle), water: merge(water) };
}
function buildBucket(seed) {
  const rnd = mulberry((seed || 1) * 733 + 41), v = (rnd() * 3) | 0, geo = bucketGeos(v);
  const G = () => new THREE.Group(), g = G();
  const mk = (ge, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
  mk(geo.body, g);
  const handle = G(); handle.position.set(BUCKET.PIVOT[0], BUCKET.PIVOT[1], BUCKET.PIVOT[2]); mk(geo.handle, handle); g.add(handle);
  const water = G(); mk(geo.water, water); g.add(water);
  return { g, handle, water, seed, variant: v };
}
function poseBucket(m, pose, t, dt) {
  // emptyup / fullup: bail over the top (rotation.x = 0), water hidden / shown.
  // emptydown / fulldown: bail draped down the +z front side (rotation.x = 2.2 rad), water hidden / shown.
  // t and dt are unused: the poses are static, so each pose is set directly and a single call lands exactly on it.
  const full = pose === 'fullup' || pose === 'fulldown';
  const down = pose === 'emptydown' || pose === 'fulldown';
  m.water.visible = full;
  m.handle.rotation.x = down ? 2.2 : 0;
}
