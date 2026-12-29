// ===== MODEL: hog =====
// Large domestic hog / pig, barrel-bodied and short-legged, pink with muddy flanks, long snout, floppy ears and a curly tail. Size: 1.75 m long / 0.95 m tall / 0.75 m wide (5.7 / 3.1 / 2.5 ft). Meshes: 7. Triangles: ~1,200.
// Pivots: pv (body centre, pitch / roll / lift); head at neck base (0, 0.04, 0.54) relative to pv; legFL (0.26, -0.06, 0.38), legFR (-0.26, -0.06, 0.38), legBL (0.28, -0.06, -0.38), legBR (-0.28, -0.06, -0.38) relative to pv; tail at rump (0, 0.12, -0.68) relative to pv. Extra groups: none.
// Poses: idle, walk, trot, root, lie, drink.
const HOG = {
  LENGTH: 1.75, HEIGHT: 0.95, WIDTH: 0.75, // m (5.7 / 3.1 / 2.5 ft)
  BODY_Y: 0.68,
  NECK: [0, 0.04, 0.54],
  SHOULDER: [0.26, -0.06, 0.38],
  HIP: [0.28, -0.06, -0.38],
  TAIL: [0, 0.12, -0.68],
  cache: {}
};
function hogGeos(){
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
  if(HOG.cache.default) return HOG.cache.default;
  const BODY = shades('#F0B8BC', '#E8A0A8', '#D98A94'),
        BODY_DARK = tint(BODY, 0.92),
        SNOUT = shades('#C97A84', '#B96A76'),
        MUD = shades('#9A7A68', '#7A6A5E'),
        HOOF = shades('#4A3F3A', '#3E3531'),
        EYE = shades('#1A1A1A', '#0F0F0F'),
        TAILC = shades('#E8A0A8', '#D98A94'),
        BRISTLE = shades('#5C453A', '#4A362E'),
        NOSTRIL = shades('#7A4A52', '#6B3F47');
  const PI = Math.PI;
  // Mud patches on the flanks only: two bands per side, kept off the top and belly. y is relative to the body centre.
  const mudPick = (x, y, z) => (Math.abs(x) > 0.30 && y > -0.18 && y < 0.19 && ((z > -0.48 && z < -0.18) || (z > 0.02 && z < 0.28))) ? MUD : BODY;
  const bellyPick = (x, y, z) => (Math.abs(x) > 0.32 && y < -0.13) ? MUD : BODY_DARK;
  const out = {};
  // ---- body: barrel torso, haunches, belly and back ridge; sparse dark bristles along the spine. Origin at the body centre. ----
  const bodyParts = [
    [ico(0.5, 1), M4(0, 0, 0, 0, 0, 0, 0.76, 0.55, 1.10), mudPick],
    [ico(0.42, 1), M4(0, 0, -0.40, 0, 0, 0, 0.82, 0.60, 0.70), mudPick],
    [ico(0.38, 1), M4(0, 0.02, 0.30, 0, 0, 0, 0.82, 0.62, 0.70), mudPick],
    [ico(0.40, 1), M4(0, -0.13, 0, 0, 0, 0, 0.85, 0.45, 0.95), bellyPick],
    [ico(0.20, 1), M4(0, 0.20, -0.05, 0, 0, 0, 0.70, 0.35, 1.70), BODY]
  ];
  const bristleRnd = mulberry(42);
  for(let z = -0.48; z <= 0.42; z += 0.12){
    if(bristleRnd() < 0.25) continue;
    bodyParts.push([cone(0.012, 0.07, 5), M4(0, 0.27 - Math.abs(z) * 0.04, z, -0.35, 0, 0), BRISTLE]);
  }
  out.body = merge(bodyParts, 11);
  // ---- head: origin at the neck base; skull, flat snout disc, jowls, floppy ears, small dark eyes ----
  const headParts = [
    [ico(0.14, 1), M4(0, -0.10, -0.10, 0, 0, 0, 0.95, 0.95, 1.30), BODY], // neck stub into the body
    [ico(0.17, 1), M4(0, 0.08, 0.02, 0, 0, 0, 0.95, 0.85, 1.05), BODY], // skull
    [ico(0.10, 1), M4(0, 0.16, 0.02, 0, 0, 0, 0.90, 0.60, 1.00), BODY], // forehead
    [ico(0.09, 1), M4(0, -0.09, 0.08, 0, 0, 0, 1.10, 0.70, 1.20), BODY], // jaw / chin
    [cyl(0.105, 0.11, 0.16, 9), M4(0, -0.03, 0.24, PI / 2, 0, 0, 1.15, 1, 0.82), SNOUT] // long flat snout disc
  ];
  for(const s of [1, -1]){
    headParts.push(
      [ico(0.07, 0), M4(s * 0.11, -0.07, 0.13, 0, 0, 0, 0.85, 1.05, 1.25), SNOUT], // jowl
      [ico(0.09, 0), M4(s * 0.17, 0.00, -0.02, -0.15, 0, s * 0.35, 0.35, 1.25, 0.75), SNOUT], // floppy ear, hanging down the side
      [sph(0.02, 6, 4), M4(s * 0.125, 0.12, 0.13), EYE], // small dark eye
      [ico(0.02, 0), M4(s * 0.045, -0.03, 0.32, 0, 0, 0, 1.20, 0.70, 0.50), NOSTRIL] // nostril on the snout face
    );
  }
  out.head = merge(headParts, 23);
  // ---- legs: origin at shoulder / hip; short, thick, muddy below, cloven hoof with bottom at local y = -0.62 ----
  const makeLeg = (back, seed) => {
    const upR = back ? [0.100, 0.082] : [0.085, 0.070],
          loR = back ? [0.062, 0.050] : [0.055, 0.045],
          hoofW = back ? 0.13 : 0.12;
    const lowerPick = (x, y, z) => y < -0.50 ? MUD : BODY;
    return merge([
      back ? [ico(0.13, 1), M4(0, -0.06, -0.02, 0, 0, 0, 0.90, 1.25, 1.10), BODY]
           : [ico(0.11, 1), M4(0, -0.05, 0, 0, 0, 0, 0.85, 1.15, 1.00), BODY],
      [cyl(upR[0], upR[1], 0.34, 7), M4(0, -0.18, 0), BODY],
      [ico(0.06, 0), M4(0, -0.35, 0), BODY],
      [cyl(loR[0], loR[1], 0.26, 7), M4(0, -0.46, 0.01), lowerPick],
      [box(hoofW, 0.07, 0.14), M4(0, -0.585, 0.015), HOOF],
      [cyl(0.032, 0.036, 0.07, 6), M4(0.040, -0.585, 0.085), HOOF],
      [cyl(0.032, 0.036, 0.07, 6), M4(-0.040, -0.585, 0.085), HOOF],
      [box(0.09, 0.05, 0.05), M4(0, -0.60, -0.045), HOOF]
    ], seed);
  };
  out.legFL = makeLeg(false, 31);
  out.legFR = makeLeg(false, 37);
  out.legBL = makeLeg(true, 41);
  out.legBR = makeLeg(true, 43);
  // ---- tail: origin at the rump; a short curled tube ----
  const tp = [V(0, 0.01, -0.03), V(0, -0.03, -0.09), V(0, -0.07, -0.14), V(0, -0.06, -0.19), V(0, -0.01, -0.20), V(0, 0.04, -0.17), V(0, 0.05, -0.13)];
  const tailParts = [[ico(0.032, 0), M4(0, 0, -0.01), TAILC]];
  for(let i = 0; i < tp.length - 1; i++) tailParts.push([...strut(tp[i], tp[i + 1], 0.020 - i * 0.0015, 5), TAILC]);
  tailParts.push([ico(0.012, 0), M4(tp[tp.length - 1].x, tp[tp.length - 1].y, tp[tp.length - 1].z), TAILC]);
  out.tail = merge(tailParts, 47);
  return HOG.cache.default = out;
}
function buildHog(seed){
  const geo = hogGeos(), g = new THREE.Group(), pv = new THREE.Group();
  const mk = (ge, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; p.add(m); return m; };
  const grp = (p, a) => { const o = new THREE.Group(); o.position.set(a[0], a[1], a[2]); p.add(o); return o; };
  pv.position.y = HOG.BODY_Y; g.add(pv);
  mk(geo.body, pv);
  const head = grp(pv, HOG.NECK); mk(geo.head, head);
  const legFL = grp(pv, HOG.SHOULDER); mk(geo.legFL, legFL);
  const legFR = grp(pv, [-HOG.SHOULDER[0], HOG.SHOULDER[1], HOG.SHOULDER[2]]); mk(geo.legFR, legFR);
  const legBL = grp(pv, HOG.HIP); mk(geo.legBL, legBL);
  const legBR = grp(pv, [-HOG.HIP[0], HOG.HIP[1], HOG.HIP[2]]); mk(geo.legBR, legBR);
  const tail = grp(pv, HOG.TAIL); mk(geo.tail, tail);
  return {g, pv, head, legFL, legFR, legBL, legBR, tail, seed, k:{ph:0, pvY:HOG.BODY_Y, pvX:0, pvZ:0, hx:0.06, hy:0, hrz:0, hOff:0, lrx:[0,0,0,0], lrz:[0,0,0,0]}};
}
function poseHog(m, pose, t, dt){
  const k = m.k, PI = Math.PI, dtc = Math.min(dt, 0.1);
  const legs = [m.legFL, m.legFR, m.legBL, m.legBR];
  const gait = pose === 'walk' || pose === 'trot';
  if(gait) k.ph = (k.ph + dtc * (pose === 'trot' ? 2.9 : 1.25)) % 1;
  // Targets: pvY / pvX (pitch, nose down) / pvZ (roll onto side), head hx / hy / hrz, head offset hOff (down/forward), leg rx / rz.
  let pvY = HOG.BODY_Y, pvX = 0, pvZ = 0, hx = 0.06, hy = 0, hrz = 0, hOff = 0;
  const lrx = [0, 0, 0, 0], lrz = [0, 0, 0, 0];
  if(pose === 'idle'){
    hx = 0.06 + 0.03 * Math.sin(t * 1.4); hy = 0.08 * Math.sin(t * 0.4);
    pvY = HOG.BODY_Y + 0.005 * Math.sin(t * 2.2);
  } else if(pose === 'walk'){
    // Four-beat: FL, FR, BL, BR staggered a quarter cycle apart. Small, even swing.
    const off = [0, 0.25, 0.5, 0.75];
    hx = 0.16 + 0.06 * Math.sin(PI * 2 * k.ph);
    pvX = 0.02 * Math.sin(PI * 2 * k.ph);
    pvY = HOG.BODY_Y + 0.010 * Math.abs(Math.sin(PI * 2 * k.ph));
    for(let i = 0; i < 4; i++) lrx[i] = 0.28 * Math.sin(PI * 2 * (k.ph + off[i]));
  } else if(pose === 'trot'){
    // Diagonal pairs: FL with BR, then FR with BL, half a cycle apart. Much larger
    // stride, double bob and pitch per cycle than walk, so a still reads as fast.
    const off = [0, 0.5, 0.5, 0];
    hx = 0.30 + 0.16 * Math.sin(PI * 4 * k.ph);
    pvX = 0.07 * Math.sin(PI * 4 * k.ph);
    pvY = HOG.BODY_Y + 0.05 * Math.abs(Math.sin(PI * 2 * k.ph));
    for(let i = 0; i < 4; i++) lrx[i] = 0.62 * Math.sin(PI * 2 * (k.ph + off[i]));
  } else if(pose === 'root'){
    // Body pitched forward and lowered, head down so the snout just touches the ground.
    // Front legs swung well forward (total ~1.27 rad with the body pitch) so the
    // cloven toes stay just above y=0 instead of digging; back legs braced forward.
    pvX = 0.35; pvY = 0.50; hx = 0.58;
    lrx[0] = 0.92; lrx[1] = 0.92; lrx[2] = 0.11; lrx[3] = 0.11;
  } else if(pose === 'drink'){
    // Body stays upright; head pivot dropped and pushed forward and pitched hard
    // down, so the snout clearly points down to trough height (~0.15 m) and reads
    // very differently from idle. Pitch alone barely lowers the snout, so the
    // offset does the work; lowest point stays well above the ground.
    pvX = 0; pvY = HOG.BODY_Y; hx = 1.15; hy = 0.10; hOff = 0.22;
  } else if(pose === 'lie'){
    // Rolled onto its side, lowered so the belly rests on the ground, legs folded flat,
    // head un-rolled and pitched down so it rests on the ground.
    pvZ = 1.25; pvY = 0.38; hx = 1.15; hrz = -1.25;
    for(let i = 0; i < 4; i++) lrx[i] = 0.05;
    lrz[0] = -0.35; lrz[1] = 1.45; lrz[2] = -0.35; lrz[3] = 1.45;
  }
  const e = Math.min(1, dtc * 4), le = Math.min(1, dtc * (gait ? 12 : 5));
  // Body bob/pitch must track the gait, not lag it: fast smoothing while moving.
  const eg = gait ? Math.min(1, dtc * 16) : e;
  k.pvY += (pvY - k.pvY) * eg; k.pvX += (pvX - k.pvX) * eg; k.pvZ += (pvZ - k.pvZ) * e;
  k.hx += (hx - k.hx) * e; k.hy += (hy - k.hy) * e; k.hrz += (hrz - k.hrz) * e;
  k.hOff += (hOff - k.hOff) * Math.min(1, dtc * 5);
  for(let i = 0; i < 4; i++){ k.lrx[i] += (lrx[i] - k.lrx[i]) * le; k.lrz[i] += (lrz[i] - k.lrz[i]) * le; }
  m.pv.position.y = k.pvY; m.pv.rotation.set(k.pvX, 0, k.pvZ);
  m.head.position.set(0, HOG.NECK[1] - k.hOff, HOG.NECK[2] + k.hOff * 0.35);
  m.head.rotation.set(k.hx, k.hy, k.hrz);
  for(let i = 0; i < 4; i++) legs[i].rotation.set(k.lrx[i], 0, k.lrz[i]);
  m.tail.rotation.set(0.1 * Math.sin(t * 2), 0, 0.35 * Math.sin(t * 3.2) + 0.2 * (gait ? 1 : 0) * Math.sin(PI * 2 * k.ph));
}
