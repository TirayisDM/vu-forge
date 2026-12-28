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
