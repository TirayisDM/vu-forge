// ===== MODEL: barrel =====
// A small wooden barrel with 18 bulged staves in 4 stacked segments each, recessed top and bottom discs, and 3 dark iron hoops. Size: 0.99 m high x 0.23 m diameter at the bulge (39 in tall, 9.1 in diameter, 28 in circumference at the bulge; 0.21 m / 8.3 in diameter at the ends). Slender height-to-diameter ratio of about 4.3:1. Meshes: 1. Triangles: ~1,176.
// Pivots: none (one rigid mesh). Poses: closed. Extra groups: none.
const BARREL = {
  H: 0.99,            // 39 in tall
  R_BULGE: 0.115,     // 0.23 m diameter at mid-height: 28 in circumference
  R_END: 0.105,       // 0.21 m diameter at the ends, slightly smaller than the bulge
  STAVES: 18,
  SEGMENTS: 4,        // stacked segments per stave
  THICK: 0.012,       // stave thickness, m
  HOOP_Y: [0.07, 0.495, 0.92], // bottom, bulge, top; hoop radii follow rAt() profile
  HOOP_H: 0.04,
  HOOP_OFF: 0.006,    // hoop radius proud of the stave outer face; clears the stave corners, which protrude ~0.0019 m past the flat stave faces at this radius
  LID_RECESS: 0.035,  // lid top sits this far below the rim
  cache: {}
};
function barrelGeos(v) {
  v = v || 0; if (BARREL.cache[v]) return BARREL.cache[v];
  const W = BARREL, rr = mulberry(5303 + v * 71);
  const V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);
  const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), V(sx || 1, sy || 1, sz || 1));
  const shades = (...hex) => hex.map(col);
  const tint = (set, f) => set.map(c => c.clone().multiplyScalar(f));
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const cyl = (rTop, rBottom, h, sides, open) => new THREE.CylinderGeometry(rTop, rBottom, h, sides || 7, 1, !!open);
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
  // Mid-tone brown palettes per variant; per-stave tints give minor variation.
  const PALETTES = [
    ['#8a6a45', '#7d5f3d', '#95744c', '#856543'],
    ['#7a6a55', '#706150', '#84735d', '#76665a'],
    ['#94683d', '#8a6038', '#9e7244', '#8f653b']
  ];
  const BASE = shades(...PALETTES[v % PALETTES.length]);
  const WOOD_SETS = [tint(BASE, 0.92), BASE, tint(BASE, 1.07)];
  const LID_A = tint(BASE, 0.88), LID_B = tint(BASE, 1.0), LID_DARK = tint(BASE, 0.7);
  const IRON = shades('#3d3b3a', '#454241', '#353332');
  // Barrel profile: end radius at y=0 and y=H, bulge radius at mid-height.
  const rAt = y => {
    const t = Math.max(0, Math.min(1, y / W.H));
    return W.R_END + (W.R_BULGE - W.R_END) * Math.pow(Math.sin(Math.PI * t), 0.75);
  };
  // One stave segment: a box tapered in radius and width from rBot to rTop,
  // shifted so its outer face sits at the profile radius. Built about the
  // Y axis (z is radial), so a Y rotation places it around the barrel.
  const staveGeo = (rBot, rTop, h, th) => {
    const g = new THREE.BoxGeometry(1, h, th), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const t = (P.getY(i) + h / 2) / h;
      const r = rBot + (rTop - rBot) * t;
      const w = 2 * r * Math.sin(Math.PI / W.STAVES) * 1.04; // slight overlap, no gaps
      P.setX(i, P.getX(i) * w);
      P.setZ(i, P.getZ(i) + (r - th / 2));
    }
    P.needsUpdate = true; return g;
  };
  const stavePick = (x, y, z) => {
    const idx = Math.round(Math.atan2(x, z) / (Math.PI * 2 / W.STAVES));
    return WOOD_SETS[((idx % W.STAVES) + W.STAVES) % W.STAVES % WOOD_SETS.length];
  };
  const parts = [];
  // 18 staves, 4 stacked segments each.
  const segH = W.H / W.SEGMENTS;
  for (let j = 0; j < W.SEGMENTS; j++) {
    const y0 = j * segH, y1 = (j + 1) * segH, r0 = rAt(y0), r1 = rAt(y1), yc = (y0 + y1) / 2;
    for (let i = 0; i < W.STAVES; i++) {
      const a = i / W.STAVES * Math.PI * 2;
      parts.push([staveGeo(r0, r1, segH, W.THICK), M4(0, yc, 0, 0, a, 0), stavePick]);
    }
  }
  // 3 dark iron hoops (open bands, following the bulge slope). The offset
  // keeps every hoop clear of the stave corners all the way around, so the
  // middle hoop reads as a continuous band at mid-height, not dashes.
  for (const hy of W.HOOP_Y) {
    const hh = W.HOOP_H;
    parts.push([cyl(rAt(hy + hh / 2) + W.HOOP_OFF, rAt(hy - hh / 2) + W.HOOP_OFF, hh, 28, true), M4(0, hy, 0), IRON]);
  }
  // Recessed top lid disc, with plank bands across x.
  const lidH = 0.02, lidY = W.H - W.LID_RECESS - lidH / 2;
  const lidR = rAt(lidY) - W.THICK - 0.002;
  parts.push([cyl(lidR, lidR, lidH, 18), M4(0, lidY, 0),
    (x, y, z) => Math.floor((x + W.R_BULGE) / 0.055) % 2 ? LID_A : LID_B]);
  // Recessed bottom disc, sitting on the ground inside the stave feet.
  const botH = 0.02, botY = botH / 2;
  parts.push([cyl(rAt(botY) - W.THICK - 0.002, rAt(botY) - W.THICK - 0.002, botH, 18), M4(0, botY, 0), LID_DARK]);
  return BARREL.cache[v] = { barrel: merge(parts) };
}
function buildBarrel(seed) {
  const rnd = mulberry((seed || 1) * 733 + 41), v = (rnd() * 3) | 0, geo = barrelGeos(v);
  const g = new THREE.Group();
  const mesh = new THREE.Mesh(geo.barrel, chickMat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  g.add(mesh);
  return { g, seed, variant: v };
}
function poseBarrel(m, pose, t, dt) {
  // closed: the lid is seated and fixed, so the barrel is one rigid mesh
  // with no pivots to move. t and dt are unused: the pose is static.
}
