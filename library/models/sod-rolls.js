// ===== MODEL: sodRolls =====
// A stack of rolled turf as the sod cutters leave it. Size: up to 2.5 x 1.5 m. Meshes: 1.
// Pivots: g (the whole model, on the ground).
// Poses: few, half, full.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const SODROLLS = (() => {
  const surfH = () => 0;
  const villagers = null;                      // parts of the game this model does not use
  // ---- from the game, word for word
  const SODPATCH = {
    W:1.52, L:3.05, DEPTH:0.2, STRIPS:3, ROLL_R:0.24,                            // m; long side along z; rolls end up just past the near (+z) edge
    CUT:0.25,                                                                    // progress spent cutting; the rest is peeling and rolling, strip by strip
    cache:{}
  };
  function sodPatchGeos(){
    if(SODPATCH.cache.g) return SODPATCH.cache.g;
    const S = a => a.map(col), GRASS = S(['#86a85a', '#7d9f52', '#8fb063', '#76984c']), TUFT = S(['#6f9446', '#7a9f4f']), DIRT = S(['#6a4f36', '#5f4630', '#74583d']), SUB = S(['#8a6a48', '#806142']);
    const ROOT = S(['#5a4a32']), STAKE = S(['#8a6a45', '#7d5f3d']), STRING = S(['#e0d6b8']), CUTC = S(['#3e2e20']);
    const rr = mulberry(4407), {W, L, STRIPS} = SODPATCH, sw = W/STRIPS;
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
    const strut = (a, b, r) => { const d = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()), mid = a.clone().add(b).multiplyScalar(0.5);
      return [new THREE.CylinderGeometry(r, r, d.length(), 3), new THREE.Matrix4().compose(mid, q, V(1, 1, 1))]; };
    const out = {};
    // base: bare dirt where the turf comes off, a crumbly rim, corner stakes and the marking string
    const base = [[box(W+0.04, 0.012, L+0.04, 6, 1, 10), M4(0, 0.006, 0), (x, y, z) => rr() < 0.15 ? SUB : DIRT]];
    for(let i=0;i<26;i++){ const side = i % 4, f = rr()-0.5, x = side < 2 ? (side ? 1 : -1)*(W/2+0.05) : f*W, z = side < 2 ? f*L : (side === 2 ? 1 : -1)*(L/2+0.05); base.push([new THREE.IcosahedronGeometry(0.03+0.02*rr(), 0), M4(x, 0.015, z, rr(), rr(), 0, 1, 0.6, 1), DIRT]); }
    for(const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) base.push([box(0.04, 0.4, 0.04), M4(x*(W/2+0.12), 0.2, z*(L/2+0.12)), STAKE]);
    const c = (x, z) => V(x*(W/2+0.12), 0.3, z*(L/2+0.12));
    base.push([...strut(c(-1, -1), c(1, -1), 0.006), STRING], [...strut(c(1, -1), c(1, 1), 0.006), STRING], [...strut(c(1, 1), c(-1, 1), 0.006), STRING], [...strut(c(-1, 1), c(-1, -1), 0.006), STRING]);
    out.base = merge(base);
    // a strip of turf: origin at its near (+z) end, centred across, reaching back along -z for length 1 (scaled to what is left); grass on top, soil and roots on the cut sides
    const strip = [[box(sw-0.004, 0.05, 1, 2, 1, 8), M4(0, 0.025, -0.5), (x, y) => y > 0.045 ? GRASS : DIRT]];
    for(let i=0;i<10;i++) strip.push([new THREE.ConeGeometry(0.03, 0.06, 3), M4((rr()-0.5)*(sw-0.08), 0.07, -0.05-rr()*0.9), TUFT]);
    out.strip = merge(strip);
    // a roll: unit radius, lying across (axis along x), rolled grass-in: soil and roots outside, a green spiral on the ends
    const roll = [[new THREE.CylinderGeometry(1, 1, sw-0.06, 9, 1, false), M4(0, 0, 0, 0, 0, Math.PI/2), (x, y, z) => {
      if(Math.abs(x) > (sw-0.06)/2-0.001){ const r = Math.hypot(y, z), a = Math.atan2(y, z); return ((r*3+a/(Math.PI*2)) % 1) < 0.45 ? GRASS : DIRT; }
      return rr() < 0.25 ? ROOT : DIRT; }],
      [new THREE.CylinderGeometry(0.98, 0.98, 0.04, 9), M4((sw-0.06)/2, 0, 0, 0, 0, Math.PI/2), GRASS], [new THREE.CylinderGeometry(0.98, 0.98, 0.04, 9), M4(-(sw-0.06)/2, 0, 0, 0, 0, Math.PI/2), GRASS],
      [new THREE.CylinderGeometry(0.35, 0.35, 0.05, 6), M4((sw-0.06)/2+0.005, 0, 0, 0, 0, Math.PI/2), DIRT], [new THREE.CylinderGeometry(0.35, 0.35, 0.05, 6), M4(-(sw-0.06)/2-0.005, 0, 0, 0, 0, Math.PI/2), DIRT]];
    out.roll = merge(roll);
    // cut lines: dark slits along each strip edge and across both ends; origin at the near end, reaching back length 1
    const cuts = [];
    for(let i=0;i<=STRIPS;i++) cuts.push([box(0.02, 0.008, 1, 1, 1, 8), M4(-W/2+i*sw, 0.054, -0.5), CUTC]);
    out.cuts = merge(cuts);
    out.cutEnds = merge([[box(W, 0.008, 0.02, 4), M4(0, 0.054, 0), CUTC], [box(W, 0.008, 0.02, 4), M4(0, 0.054, -L), CUTC]]);
    return SODPATCH.cache.g = out;
  }
  const SOD = {cols:8, rows:3, w:1.524, l:3.048, hx:6.096, hz:4.572, roll:50/3, secs:105, cart:3, crew:4, heap:36, steep:21, rope:0.6, pace:1.14, grab:1.1, look:1.5, lane:2.6, gap:1.6, tries:4};
  function rollHeap(n, seed, cx, cz, yaw, ox, oz){
    const src = sodPatchGeos().roll, Pg = src.attributes.position, Cg = src.attributes.color, pos = [], cl = [], rr = mulberry(seed+131), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3(), c = Math.cos(yaw), sn = Math.sin(yaw), R = SODPATCH.ROLL_R;
    for(let i=0;i<Math.min(n, SOD.heap);i++){
      const lv = i < 15 ? 0 : i < 27 ? 1 : 2, k = i-[0, 15, 27][lv], len = 5-lv, across = ((k%3)-1)*0.475, along = (((k/3)|0)-(len-1)/2)*0.49;
      const x = cx+across*c+along*sn, z = cz-across*sn+along*c, big = 0.94+rr()*0.1;
      e.set(rr()*6.28, yaw+(rr()-.5)*0.09, 0, 'YXZ'); m4.compose(v.set(x-ox, surfH(x, z)+R*0.94+lv*0.415, z-oz), q.setFromEuler(e), s.set(1, R*big, R*big));
      for(let t=0;t<Pg.count;t++){ v.fromBufferAttribute(Pg, t).applyMatrix4(m4); pos.push(v.x, v.y, v.z); cl.push(Cg.getX(t), Cg.getY(t), Cg.getZ(t)); }
    }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); out.computeVertexNormals(); return out;
  }
  // ---- the same model behind the library's three functions
  const SIZES = {few:5, half:18, full:36}, cache = {};
  const geoOf = (seed, name) => { const k = seed+':'+name; if(!cache[k]){ const g = cache[k] = ((seed, n) => rollHeap(n, seed, 0, 0, 0, 0, 0))(seed, SIZES[name] === undefined ? SIZES['half'] : SIZES[name]); g.userData.shared = true; } return cache[k]; };
  const geos = () => geos.all || (geos.all = {body:geoOf(1, 'half')});
  const build = seed => { const g = new THREE.Group(), body = new THREE.Mesh(geoOf(seed || 1, 'half'), chickMat); body.castShadow = true; g.add(body); return {g, body, seed:seed || 1}; };
  const pose = (m, name) => { m.body.geometry = geoOf(m.seed, name); };
  return {geos, build, pose};
})();
function sodRollsGeos(...a){ return SODROLLS.geos(...a); }
function buildSodRolls(seed){ return SODROLLS.build(seed); }
function poseSodRolls(m, pose, t, dt){ SODROLLS.pose(m, pose, t, dt); }
