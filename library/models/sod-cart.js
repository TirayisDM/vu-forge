// ===== MODEL: sodCart =====
// The sod cutter's flat cart with rails and a rack for his spade, carrying up to three rolls of sod. Size: 1.1 m wide, 2 m long with its shafts. Meshes: 3 and the rolls.
// Pivots: g (axle, on the ground), tilt (axle), rolls[0..2], rack, wl and wr (wheels).
// Poses: empty, loaded, pulled.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const SODCART = (() => {
  // ---- from the game, word for word
  const SODCUTTER = {
    HIP:0.92, SPADE:1.13,                                                        // hip height; spade length from the top grip to the blade's edge, m
    GAIT:{walk:[0.35, 0.9], run:[0.72, 1.6], carry:[0.3, 0.95], pull:[0.34, 0.8]},   // hip swing (rad) and strides per second: speed = 4 * HIP * sin(swing) * hz = 1.14 m/s for the walk
    cache:{}
  };
  function sodCutterGeos(v){
    v = v || 0; if(SODCUTTER.cache[v]) return SODCUTTER.cache[v];
    const S = a => a.map(col), SHIRT = S([['#6f7a5a', '#67724f', '#78835f'], ['#8a8170', '#80776a', '#948b79'], ['#5d6b78', '#56636f', '#667482']][v % 3]);
    const VEST = S(['#5a4632', '#523f2d']), TROU = S(['#6b5a44', '#62523e', '#73614a']), MUD = S(['#4a3b2c', '#42352a']), BOOT = S(['#33261c', '#2c2118']), SKIN = S(['#d9a57e', '#d09c76']);
    const HAIR = S(['#5a4026', '#4f3820']), STRAW = S(['#d6bd7a', '#cbb26f', '#e0c886']), BANDC = S(['#7a3b2e']), WOOD = S(['#8a6a45', '#7d5f3d', '#96744c']), IRON = S(['#6f7377', '#7b7f84']), EDGE = S(['#a9adb2']);
    const rr = mulberry(9001+v*17);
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
    const box = (a, b, c) => new THREE.BoxGeometry(a, b, c), ico = (r, d) => new THREE.IcosahedronGeometry(r, d), cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n);
    // upper body from the hips (origin 0.92 m up), as the villager's: shirt, leather waistcoat, belt, head, straw hat
    const beard = v !== 1;
    return SODCUTTER.cache[v] = {
      torso: merge([[box(0.41, 0.58, 0.24), M4(0, 0.28, 0), (x, y, z) => Math.abs(x) > 0.1 || z < 0 ? VEST : SHIRT], [box(0.43, 0.2, 0.26), M4(0, -0.06, 0), TROU], [box(0.44, 0.035, 0.265), M4(0, 0.04, 0), VEST],
        [cyl(0.065, 0.075, 0.1, 6), M4(0, 0.6, 0), SKIN], [ico(0.115, 1), M4(0, 0.725, 0.005, 0, 0, 0, 0.92, 1.05, 1), SKIN], [box(0.2, 0.08, 0.1), M4(0, 0.7, -0.075), HAIR],
        ...(beard ? [[box(0.17, 0.1, 0.07), M4(0, 0.655, 0.085), HAIR], [box(0.2, 0.06, 0.09), M4(0, 0.69, 0.045), HAIR]] : []),
        [cyl(0.24, 0.25, 0.025, 10), M4(0, 0.79, 0), STRAW], [cyl(0.12, 0.135, 0.1, 9), M4(0, 0.85, -0.005), STRAW], [cyl(0.137, 0.137, 0.025, 9), M4(0, 0.81, -0.005), BANDC]]),
      // arm: sleeve rolled to the elbow, bare forearm and hand
      arm: merge([[box(0.12, 0.26, 0.13), M4(0, -0.13, 0), SHIRT], [box(0.13, 0.05, 0.14), M4(0, -0.27, 0), SHIRT], [box(0.1, 0.2, 0.105), M4(0, -0.39, 0), SKIN], [box(0.09, 0.09, 0.1), M4(0, -0.54, 0), SKIN]]),
      // leg: trousers, muddy below the knee, high boots
      leg: merge([[box(0.155, 0.5, 0.175), M4(0, -0.25, 0), TROU], [box(0.155, 0.2, 0.175), M4(0, -0.6, 0), MUD], [box(0.165, 0.18, 0.19), M4(0, -0.79, 0.01), BOOT], [box(0.165, 0.12, 0.3), M4(0, -0.86, 0.05), BOOT]]),
      // turf spade: origin at the top grip; the shaft runs down -y to a flat, slightly heart-shaped blade with a sharpened edge and a tread for the foot
      spade: merge([[box(0.14, 0.03, 0.035), M4(0, 0.04, 0), WOOD], [cyl(0.018, 0.018, 0.1, 5), M4(-0.06, 0, 0), WOOD], [cyl(0.018, 0.018, 0.1, 5), M4(0.06, 0, 0), WOOD],   // D grip
        [cyl(0.02, 0.024, 0.86, 6), M4(0, -0.43, 0), WOOD], [cyl(0.03, 0.022, 0.08, 6), M4(0, -0.86, 0), IRON],
        [box(0.2, 0.2, 0.012), M4(0, -0.97, 0), IRON], [new THREE.ConeGeometry(0.1, 0.1, 4), M4(0, -1.08, 0, Math.PI, Math.PI/4, 0, 1, 1, 0.09), (x, y) => y < -1.1 ? EDGE : IRON],
        [box(0.2, 0.02, 0.05), M4(0, -0.88, 0.01), IRON]]),
      // his cart: origin at the axle, +z the way it is pulled. A flat bed for rolls with stakes and a rail down each side, low boards at the ends, two shafts and a prop leg
      cart: merge([[box(0.84, 0.05, 1.16), M4(0, 0.1, 0.02), WOOD], [box(0.82, 0.13, 0.04), M4(0, 0.19, 0.58), WOOD], [box(0.82, 0.09, 0.04), M4(0, 0.17, -0.54), WOOD],
        ...[1, -1].flatMap(q => [[box(0.035, 0.05, 1.2), M4(q*0.405, 0.32, 0.02), WOOD], ...[-0.5, 0.02, 0.54].map(z => [box(0.04, 0.26, 0.04), M4(q*0.405, 0.22, z), WOOD]), [cyl(0.022, 0.022, 1.04, 5), M4(q*0.33, 0.24, 1.0, Math.PI/2-0.273), WOOD]]),
        [box(0.05, 0.45, 0.05), M4(0, -0.12, 0.5), WOOD], [cyl(0.03, 0.03, 1.0, 6), M4(0, 0, 0, 0, 0, Math.PI/2), IRON]]),
      wheel: merge([[cyl(0.45, 0.45, 0.05, 16), M4(0, 0, 0, 0, 0, Math.PI/2), WOOD], [cyl(0.458, 0.458, 0.034, 16), M4(0, 0, 0, 0, 0, Math.PI/2), IRON], [cyl(0.08, 0.08, 0.11, 8), M4(0, 0, 0, 0, 0, Math.PI/2), IRON],
        [box(0.066, 0.86, 0.06), M4(0, 0, 0), VEST], [box(0.066, 0.06, 0.86), M4(0, 0, 0), VEST]])
    };
  }
  const SODCART = {LOAD:[[0, 0.365, -0.27], [0, 0.365, 0.25], [0, 0.775, -0.01]]};
  function buildSodCart(seed){
    const geo = sodCutterGeos(), g = new THREE.Group(), tilt = new THREE.Group(), rack = new THREE.Group(), mk = (ge, x, y, z, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.position.set(x, y, z); p.add(m); return m; };
    tilt.position.y = 0.45; g.add(tilt); mk(geo.cart, 0, 0, 0, tilt); rack.position.set(0.335, 0.38, 0.66); rack.rotation.set(Math.PI/2, 0, 0); tilt.add(rack);
    const rr = mulberry((seed || 1)*71+5), rolls = SODCART.LOAD.map(q => { const m = mk(sodPatchGeos().roll, q[0]-0.03, q[1], q[2], tilt); m.scale.set(1, SODPATCH.ROLL_R, SODPATCH.ROLL_R); m.rotation.x = rr()*6.28; m.visible = false; return m; });
    return {g, tilt, rolls, rack, wl:mk(geo.wheel, 0.47, 0.45, 0, g), wr:mk(geo.wheel, -0.47, 0.45, 0, g)};
  }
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
  // ---- the same model behind the library's three functions
  const geos = () => geos.all || (geos.all = {cart:sodCutterGeos().cart, wheel:sodCutterGeos().wheel, roll:sodPatchGeos().roll}), build = seed => { const m = buildSodCart(seed); pose(m, 'empty', 0, 0); return m; };
  function pose(m, name, t, dt){ m.rolls.forEach(r => { r.visible = name !== 'empty'; }); m.tilt.rotation.x = name === 'pulled' ? 0 : 0.2; if(name === 'pulled') m.wl.rotation.x = m.wr.rotation.x += dt*1.14/0.45; }
  return {geos, build, pose};
})();
function sodCartGeos(...a){ return SODCART.geos(...a); }
function buildSodCart(seed){ return SODCART.build(seed); }
function poseSodCart(m, pose, t, dt){ SODCART.pose(m, pose, t, dt); }
