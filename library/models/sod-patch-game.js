// ===== MODEL: sodPatchGame =====
// A 5 by 10 ft patch of meadow being stripped of its turf into three rolls, as the game now has it. Size: 1.5 x 3 m. Meshes: 7.
// Pivots: g, strips[0..2], rolls[0..2].
// Poses: progress.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const SODPATCHGAME = (() => {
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
  function buildSodPatch(seed, hAt){
    const geo = sodPatchGeos(), g = new THREE.Group(), P = SODPATCH, sw = P.W/P.STRIPS;
    const own = ge => { if(!hAt) return ge; const q = ge.clone(); q.userData = {}; return q; };                 // laid on the ground, every piece has a shape of its own
    const mk = (ge, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
    const base = mk(own(geo.base), g); if(hAt){ const A = base.geometry.attributes.position; for(let i=0;i<A.count;i++) A.setY(i, A.getY(i)+0.015+hAt(A.getX(i), A.getZ(i))); base.geometry.computeBoundingSphere(); }
    const strips = [], rolls = [];
    for(let i=0;i<P.STRIPS;i++){
      const x = -P.W/2+sw*(i+0.5), s = new THREE.Group(); s.position.set(x, 0, P.L/2); mk(own(geo.strip), s); g.add(s); strips.push(s);
      const r = new THREE.Group(); r.position.set(x, 0, -P.L/2); mk(geo.roll, r); g.add(r); rolls.push(r);
    }
    const cuts = new THREE.Group(); cuts.position.set(0, 0, P.L/2); mk(own(geo.cuts), cuts); g.add(cuts); const ends = mk(own(geo.cutEnds), g); ends.position.z = P.L/2;
    if(hAt) for(const o of [...strips.map(s => s.children[0]), cuts.children[0], ends]) o.frustumCulled = false;      // their shapes change as the work goes on
    return {g, strips, rolls, cuts, cutEnds:ends, seed, progress:0, hAt:hAt || null, laid:[-1, -1, -1, -1], thick:-1};
  }
  function laySod(m, mesh, src, ox, oz, left, len, thick){
    const A = mesh.geometry.attributes.position, B = src.attributes.position;
    for(let i=0;i<B.count;i++){ const x = B.getX(i); let z = B.getZ(i)*len, y = B.getY(i)*thick; if(-z > left){ z = -left; if(B.getY(i) > 0.0551) y = 0; } A.setXYZ(i, x, y+m.hAt(ox+x, oz+z), z); }
    A.needsUpdate = true;
  }
  function poseSodPatch(m, pose, t, dt){
    const P = SODPATCH, fixed = {uncut:0, cut:P.CUT, half:P.CUT+(1-P.CUT)*0.5, done:1};
    const p = pose === 'cycle' ? ((t % 36)/30 > 1 ? 1 : (t % 36)/30) : pose in fixed ? fixed[pose] : Math.max(0, Math.min(1, m.progress));
    // cutting: the slits run back from the near end; the end cuts show once the long cuts are done
    const c = Math.min(1, p/P.CUT), geo = sodPatchGeos(), thick = 0.65+0.35*c;                // the turf stands up out of the meadow as it is cut free
    if(m.hAt){
      const fresh = Math.abs(thick-m.thick) > 0.02 || (c === 1 && m.thick !== 1);
      if(Math.abs(c-m.laid[3]) > 0.004 || fresh || (c === 1 && m.laid[3] !== 1)){ laySod(m, m.cuts.children[0], geo.cuts, 0, P.L/2, c*P.L, P.L, thick); if(m.laid[3] < 1) laySod(m, m.cutEnds, geo.cutEnds, 0, P.L/2, P.L, 1, thick); m.laid[3] = c; }
      for(let i=0;i<P.STRIPS;i++){ const per = (1-P.CUT)/P.STRIPS, left = P.L*(1-Math.max(0, Math.min(1, (p-P.CUT-per*i)/per)));
        if(fresh || Math.abs(left-m.laid[i]) > 0.008) { laySod(m, m.strips[i].children[0], geo.strip, m.strips[i].position.x, P.L/2, left, P.L, thick); m.laid[i] = left; } }
      if(fresh) m.thick = thick;
    } else m.cuts.scale.z = Math.max(0.001, c*P.L);
    m.cuts.visible = c > 0; m.cutEnds.visible = c >= 1;
    // rolling: each strip in turn peels from the far end; the roll grows as it travels to the near end
    const per = (1-P.CUT)/P.STRIPS;
    for(let i=0;i<P.STRIPS;i++){
      const f = Math.max(0, Math.min(1, (p-P.CUT-per*i)/per)), left = P.L*(1-f), r = P.ROLL_R*Math.sqrt(Math.max(0.02, f));
      if(!m.hAt) m.strips[i].scale.z = Math.max(0.001, left); m.strips[i].visible = f < 1;
      const roll = m.rolls[i]; roll.visible = f > 0.01; roll.scale.set(1, r, r);
      roll.position.z = -P.L/2+P.L*f + (f < 1 ? 0 : r+0.05); roll.position.y = r+(m.hAt ? m.hAt(roll.position.x, roll.position.z) : 0); roll.rotation.x = -f*P.L/Math.max(0.05, r)*0.5;
    }
  }
  // ---- the same model behind the library's three functions
  const geos = (...a) => sodPatchGeos(...a), build = seed => { const m = buildSodPatch(seed); m.progress = 0.6; poseSodPatch(m, 'progress', 0, 0); return m; }, pose = (m, p, t, dt) => poseSodPatch(m, p, t, dt);
  return {geos, build, pose};
})();
function sodPatchGameGeos(...a){ return SODPATCHGAME.geos(...a); }
function buildSodPatchGame(seed){ return SODPATCHGAME.build(seed); }
function poseSodPatchGame(m, pose, t, dt){ SODPATCHGAME.pose(m, pose, t, dt); }
