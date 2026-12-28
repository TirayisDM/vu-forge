// ===== MODEL: sodCutter =====
// A villager who cuts sod, in work clothes and a straw hat, with a turf spade. Size: 1.8 m tall like the villager (hat to 1.86 m). Meshes: 6 (torso, 2 arms, 2 legs, spade). Triangles: 592.
// Pivots: pv (whole body, at the feet), up (upper body at the hips: bend and twist), arms[0..1] (L, R shoulders), legs[0..1] (L, R hips), grip (spade socket in the right fist; its rotation is the wrist).
// Poses: stand, walk, chop, lift, roll, dead. Extra groups: none (the spade lives in m.g; it lies on the ground in roll and dead).
const SODCUTTER = {
  HIP:0.92, SPADE:1.13,                                                        // hip height; spade length from the top grip to the blade's edge, m
  GAIT:{walk:[0.35, 0.9]},                                                     // hip swing (rad) and strides per second: speed = 4 * HIP * sin(swing) * hz = 1.14 m/s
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
      [box(0.2, 0.02, 0.05), M4(0, -0.88, 0.01), IRON]])
  };
}
function buildSodCutter(seed){
  const rnd = mulberry((seed || 1)*3331+19), v = (rnd()*3)|0, geo = sodCutterGeos(v), W = SODCUTTER;
  const G = () => new THREE.Group(), g = G(), pv = G(), up = G(), grip = G(), ground = G();
  const mk = (ge, p, x, y, z) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.position.set(x || 0, y || 0, z || 0); p.add(m); return m; };
  g.add(pv); up.position.y = W.HIP; mk(geo.torso, up); pv.add(up);
  const arms = [0.27, -0.27].map(x => { const a = G(); a.position.set(x, 0.52, 0); mk(geo.arm, a); up.add(a); return a; });
  const legs = [0.105, -0.105].map(x => { const l = G(); l.position.set(x, W.HIP, 0); mk(geo.leg, l); pv.add(l); return l; });
  grip.position.set(0, -0.55, 0.02); arms[1].add(grip);
  ground.position.set(-0.55, 0.03, 0.35); ground.rotation.set(Math.PI/2, 0, 0.4); g.add(ground);                      // where the spade is laid down
  const spade = G(); mk(geo.spade, spade); grip.add(spade);
  return {g, pv, up, arms, legs, grip, ground, spade, seed, variant:v, k:{ph:0, amt:0, dead:0}, where:'grip'};
}
function poseSodCutter(m, pose, t, dt){
  const W = SODCUTTER, k = m.k, e = Math.min(1, dt*8), L = (o, key, v) => { o[key] += (v-o[key])*e; };
  const lay = pose === 'roll' || pose === 'dead', want = lay ? 'ground' : 'grip';
  if(m.where !== want){ m[want].add(m.spade); m.spade.position.set(0, 0, 0); m.spade.rotation.set(0, 0, 0); m.where = want; }
  const gait = W.GAIT[pose];
  k.amt += ((gait ? 1 : 0)-k.amt)*Math.min(1, dt*5); if(gait){ k.sw = gait[0]; k.hz = gait[1]; }
  k.ph += dt*(k.hz || 0.9)*Math.PI*2*k.amt;
  const s1 = Math.sin(k.ph), A = (k.sw || 0.35)*k.amt;
  k.dead = pose === 'dead' ? Math.min(1, k.dead+dt/0.7) : Math.max(0, k.dead-dt*1.5); const fall = k.dead*k.dead;
  // targets: bend (upper body forward), arm swing forward (negative), arm out, wrist (spade tilt), leg stance
  let bend = 0.04, twist = 0, aL = -A*0.9*s1, aR = -0.95, zL = 0.06, zR = -0.12, wrist = 0, wz = 0, stride = 0, spread = 0.03;
  // walking or standing: the spade rests on the right shoulder, held out front by the right fist
  if(pose === 'stand' || gait){ wrist = Math.PI-0.95+0.62; wz = -0.25; aR = -0.95; aL += pose === 'stand' ? Math.sin(t*1.2)*0.03 : 0; }
  if(pose === 'chop'){
    // lift the spade and drive it straight down into the turf; one cut every 1.2 s. The blade cuts about 0.55 m in front of the feet.
    const u = (t % 1.2)/1.2, up = u < 0.55 ? Math.sin(u/0.55*Math.PI/2) : u < 0.68 ? 1-(u-0.55)/0.13 : 0;   // raise slowly, drive quickly, hold in the cut
    bend = 0.42-0.2*up; aR = -0.62-0.35*up; aL = -0.75-0.3*up; zL = -0.22; zR = 0.05; stride = 0.25;
    wrist = -(aR+bend)+0.05; twist = 0.05;
  }
  if(pose === 'lift'){
    // blade slid under the far edge, levering the turf up: pressing the handle down and forward, then easing back
    const u = Math.sin(t*2.6)*0.5+0.5;
    bend = 0.55+0.12*u; aR = -0.7-0.2*u; aL = -0.85-0.15*u; zL = -0.2; zR = 0.08; stride = 0.3; wrist = -(aR+bend)+1.0+0.15*u;
  }
  if(pose === 'roll'){
    // bent double over the turf, both hands down on the roll, pushing it forward in shoves
    const u = Math.sin(t*2.2)*0.5+0.5;
    bend = 1.2+0.08*u; aL = -0.35-0.3*u; aR = -0.35-0.3*u; zL = -0.05; zR = 0.05; stride = 0.35; spread = 0.12;
  }
  if(pose === 'dead'){ bend = 0; twist = 0; aL = -0.2; aR = -0.2; zL = 1.25; zR = -1.3; stride = 0; spread = 0.12; }
  L(m.up.rotation, 'x', bend*(1-fall)); L(m.up.rotation, 'y', twist);
  L(m.arms[0].rotation, 'x', aL); L(m.arms[1].rotation, 'x', aR); L(m.arms[0].rotation, 'z', zL); L(m.arms[1].rotation, 'z', zR);
  L(m.grip.rotation, 'x', wrist); L(m.grip.rotation, 'z', wz);
  const lx = A*s1*(1-fall);
  L(m.legs[0].rotation, 'x', lx-stride*0.5); L(m.legs[1].rotation, 'x', -lx+stride*0.5); L(m.legs[0].rotation, 'z', spread); L(m.legs[1].rotation, 'z', -spread);
  const reach = l => { const a = l.rotation.x, c = Math.cos(a)*Math.cos(l.rotation.z), sn = Math.sin(a); return Math.min(-W.HIP*c-0.2*sn, -W.HIP*c+0.1*sn)-0.08*Math.abs(Math.sin(l.rotation.z)); };
  const standY = -W.HIP-Math.min(reach(m.legs[0]), reach(m.legs[1]));
  m.pv.rotation.x = -Math.PI/2*fall; m.pv.position.y = standY*(1-fall) + 0.13*fall;
}

// ===== MODEL: sodPatch =====
// The sod cutter's work: a 5 x 10 ft (1.52 x 3.05 m) patch of turf, staked and strung, cut into three strips that peel up from the far end and roll into rolls, leaving bare dirt. Meshes: 9 (base, 3 strips, 3 rolls, 2 cut-line meshes; finished strips hide, so 4 to 9 are drawn). Triangles: 1,970 with everything shown.
// Pivots: strips[0..2] (turf left in each strip, anchored at the near end), rolls[0..2] (the roll each strip becomes), cuts (the long cut lines, growing from the near end), cutEnds (the two end cuts).
// Poses: progress (shows m.progress, 0 to 1, which the game sets), uncut, cut, half, done, cycle (loops the whole job, for viewing). Extra groups: none.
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
  const strip = [[box(sw-0.004, 0.05, 1, 2, 1, 6), M4(0, 0.025, -0.5), (x, y) => y > 0.045 ? GRASS : DIRT]];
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
  for(let i=0;i<=STRIPS;i++) cuts.push([box(0.02, 0.008, 1), M4(-W/2+i*sw, 0.054, -0.5), CUTC]);
  out.cuts = merge(cuts);
  out.cutEnds = merge([[box(W, 0.008, 0.02), M4(0, 0.054, 0), CUTC], [box(W, 0.008, 0.02), M4(0, 0.054, -L), CUTC]]);
  return SODPATCH.cache.g = out;
}
function buildSodPatch(seed){
  const geo = sodPatchGeos(), g = new THREE.Group(), P = SODPATCH, sw = P.W/P.STRIPS;
  const mk = (ge, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
  mk(geo.base, g);
  const strips = [], rolls = [];
  for(let i=0;i<P.STRIPS;i++){
    const x = -P.W/2+sw*(i+0.5), s = new THREE.Group(); s.position.set(x, 0, P.L/2); mk(geo.strip, s); g.add(s); strips.push(s);
    const r = new THREE.Group(); r.position.set(x, 0, -P.L/2); mk(geo.roll, r); g.add(r); rolls.push(r);
  }
  const cuts = new THREE.Group(); cuts.position.set(0, 0, P.L/2); mk(geo.cuts, cuts); g.add(cuts); const ends = mk(geo.cutEnds, g); ends.position.z = P.L/2;
  return {g, strips, rolls, cuts, cutEnds:ends, seed, progress:0};
}
function poseSodPatch(m, pose, t, dt){
  const P = SODPATCH, fixed = {uncut:0, cut:P.CUT, half:P.CUT+(1-P.CUT)*0.5, done:1};
  const p = pose === 'cycle' ? ((t % 36)/30 > 1 ? 1 : (t % 36)/30) : pose in fixed ? fixed[pose] : Math.max(0, Math.min(1, m.progress));
  // cutting: the slits run back from the near end; the end cuts show once the long cuts are done
  const c = Math.min(1, p/P.CUT); m.cuts.scale.z = Math.max(0.001, c*P.L); m.cuts.visible = c > 0; m.cutEnds.visible = c >= 1;
  // rolling: each strip in turn peels from the far end; the roll grows as it travels to the near end
  const per = (1-P.CUT)/P.STRIPS;
  for(let i=0;i<P.STRIPS;i++){
    const f = Math.max(0, Math.min(1, (p-P.CUT-per*i)/per)), left = P.L*(1-f), r = P.ROLL_R*Math.sqrt(Math.max(0.02, f));
    m.strips[i].scale.z = Math.max(0.001, left); m.strips[i].visible = f < 1;
    const roll = m.rolls[i]; roll.visible = f > 0.01; roll.scale.set(1, r, r);
    roll.position.z = -P.L/2+P.L*f + (f < 1 ? 0 : r+0.05); roll.position.y = r; roll.rotation.x = -f*P.L/Math.max(0.05, r)*0.5;
  }
}
