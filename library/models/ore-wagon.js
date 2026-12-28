// ===== MODEL: oreWagon =====
// A small four-wheeled wooden ore wagon that the blacksmith pulls by hand to the mine and back: a plank box bound with iron at the corners, on four iron-tyred plank wheels, with a steering front axle and a pull tongue with a T-handle. It carries a heap of iron ore (rusty red hematite, dark magnetite, ochre limonite) that the game fills and empties. Size: box 1.0 m long x 0.62 m wide x 0.36 m deep (3.3 x 2.0 x 1.2 ft), rim 0.74 m up (2.4 ft), heap of ore to 0.97 m (3.2 ft); 0.69 m across the hubs (2.3 ft); 2.04 m long with the tongue down (6.7 ft), 1.72 m with it raised to the smith's fist (5.6 ft). Wheels 0.36 m across. Meshes: 6 (body, rear wheels, front axle, front wheels, tongue, ore). Triangles: 2,416 full (body 620, each wheel pair 284, front axle 48, tongue 124, ore 1,056); 1,360 empty.
// Pivots: rear (rear wheel pair on its axle: rotation.x rolls), steer (front axle on its kingpin: rotation.y steers, + turns the tongue to the wagon's left), front (front wheel pair: rotation.x rolls), tongue (at the front axle: rotation.x pitches, negative lifts the handle), ore (the load, sitting on the box floor: scale.y is how full).
// Poses: rest, haul, state. Extra groups: none (the game places the wagon behind the smith; see OREWAGON.HANDLE and BLACKSMITH.HAUL).
const OREWAGON = {
  R:0.175, BASE:0.6, TRACK:0.54,                                               // wheel radius (axle height), wheelbase (axles at z = +-0.3), wheel centres at x = +-0.27, m
  BOX:{w:0.62, l:1.0, floor:0.42, rim:0.74},                                   // the box outside sizes; top of the floor inside, top of the rim, m
  PIVOT:[0, 0.175, 0.36],                                                      // where the tongue hinges (on the front axle, wagon frame, steer 0)
  TONGUE:1.12,                                                                 // pivot to the middle of the T-handle, m
  REST:0.133,                                                                  // tongue pitch at rest (rad, handle down on the ground)
  HANDLE:0.98,                                                                 // handle height while hauling, m: the smith's right fist in his haul pose (BLACKSMITH.HAUL)
  SPEED:0.82,                                                                  // haul: the speed the wheels are drawn rolling at, m/s (the smith's haul gait)
  MAXSTEER:0.75,                                                               // front axle stops, rad
  CAP:220,                                                                     // a full load is about this much ore, kg (for the game's numbers; nothing in the model uses it)
  cache:{}
};
function oreWagonGeos(v){
  v = v || 0; if(OREWAGON.cache[v]) return OREWAGON.cache[v];
  const S = a => a.map(col), W = OREWAGON, B = W.BOX, R = W.R;
  const WOODS = [['#8a6a45', '#7f6140', '#95744c', '#856543'], ['#7a6a55', '#706150', '#84735d', '#76665a'], ['#94683d', '#8a6038', '#9e7244', '#8f653b']];   // oak, weathered grey, ochre-oiled
  const WOOD = S(WOODS[v]), DARK = WOOD.map(c => c.clone().multiplyScalar(0.72)), GRIME = WOOD.map(c => c.clone().multiplyScalar(0.6).lerp(col('#5a2f22'), 0.25));
  const IRON = S(['#3d3b3a', '#454241', '#353332']), RUST = S(['#5c3a2a', '#4f3326']), GRIP = S(['#5a4330', '#4f3a2a']);
  const ORE = [S(['#6e3426', '#7d3d2b', '#5f2e23']), S(['#3a3437', '#453e40', '#332e31']), S(['#9a5f30', '#8a5530', '#a3683a']), S(['#80442c', '#8e4e31'])];   // hematite, magnetite, limonite, rusty mix
  const rr = mulberry(5303+v*71);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), V(sx || 1, sy || 1, sz || 1));
  const merge = parts => {
    const pos = [], cl = [];
    for(const [g0, m, pick] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const Q = g.attributes.position;
      const one = pick.one ? pick.one[(rr()*pick.one.length)|0] : null;
      for(let i=0;i<Q.count;i+=3){
        const set = one || (typeof pick === 'function' ? pick((Q.getX(i)+Q.getX(i+1)+Q.getX(i+2))/3, (Q.getY(i)+Q.getY(i+1)+Q.getY(i+2))/3, (Q.getZ(i)+Q.getZ(i+1)+Q.getZ(i+2))/3) : pick), c = set[(rr()*set.length)|0];
        for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); }
      }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); out.userData.shared = true; return out;
  };
  const box = (a, b, c, sa, sb, sc) => new THREE.BoxGeometry(a, b, c, sa || 1, sb || 1, sc || 1);
  const cyl = (r0, r1, h, n) => new THREE.CylinderGeometry(r0, r1, h, n || 6);
  const strut = (a, b, r, n) => { const d = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()), mid = a.clone().add(b).multiplyScalar(0.5);
    return [cyl(r, r, d.length(), n || 5), new THREE.Matrix4().compose(mid, q, V(1, 1, 1))]; };
  const plank = () => ({one:WOOD.map(c => [c, c.clone().multiplyScalar(0.94)])});               // one shade per board
  const hw = B.w/2, hl = B.l/2, fl = B.floor, rim = B.rim, t = 0.035, ax = W.BASE/2;
  // ---- body: frame, axle blocks, the box (floor, three boards a side), corner posts and iron corner straps, a grimy line inside where the ore sits
  const body = [];
  for(const s of [1, -1]) body.push([box(0.07, 0.07, 1.04), M4(s*0.2, fl-0.075, -0.01), DARK]);                                   // two frame beams under the box
  body.push([box(0.5, 0.07, 0.09), M4(0, R+0.005, -ax), DARK]);                                                                     // rear axletree
  for(const s of [1, -1]) body.push([box(0.08, fl-0.11-R-0.03, 0.08), M4(s*0.2, (R+0.04+fl-0.11)/2, -ax), DARK]);                   // its blocks up to the frame
  body.push([box(0.18, 0.06, 0.16), M4(0, fl-0.14, ax), DARK], [cyl(0.03, 0.03, 0.05, 6), M4(0, fl-0.115, ax), IRON]);             // front bolster under the frame, kingpin head
  body.push([box(0.06, 0.05, 0.36), M4(0, fl-0.1, ax-0.1), DARK]);                                                                  // cross brace to the bolster
  body.push([box(B.w-0.02, 0.04, B.l-0.02, 2, 1, 3), M4(0, fl-0.02, 0), plank()]);                                                 // floor
  const sideH = (rim-fl+0.04)/3;
  for(let i=0;i<3;i++){ const y = fl-0.04+sideH*(i+0.5);
    for(const s of [1, -1]){ body.push([box(t, sideH-0.006, B.l), M4(s*(hw-t/2), y, 0, 0, 0, s*0.01), plank()]);                  // side boards
      body.push([box(B.w-2*t, sideH-0.006, t), M4(0, y, s*(hl-t/2), s*0.01), plank()]); } }                                         // end boards
  for(const sx of [1, -1]) for(const sz of [1, -1]){
    body.push([box(0.055, rim-fl+0.08, 0.055), M4(sx*(hw-0.01), (rim+fl-0.08)/2+0.02, sz*(hl-0.01)), DARK]);                       // corner posts
    for(const y of [fl+0.02, rim-0.03]){ body.push([box(0.02, 0.05, 0.2), M4(sx*(hw+0.012), y, sz*(hl-0.09)), IRON], [box(0.2, 0.05, 0.02), M4(sx*(hw-0.09), y, sz*(hl+0.012)), IRON]); }   // iron corner straps, low and high
  }
  for(const s of [1, -1]) body.push([box(0.012, 0.05, 0.5), M4(s*(hw+0.012), (fl+rim)/2, 0), RUST]);                               // a middle strap on each side
  body.push([box(0.08, 0.06, 0.06), M4(0, fl+0.04, hl+0.03), IRON]);                                                               // front hook (a chain could hang here)
  for(const s of [1, -1]) body.push([box(B.w-2*t-0.01, 0.04, 0.005), M4(0, fl+0.14, s*(hl-t-0.004)), GRIME], [box(0.005, 0.04, B.l-2*t-0.01), M4(s*(hw-t-0.004), fl+0.14, 0), GRIME]);  // ore stain inside
  // ---- a wheel pair on its axle, built about the axle centre: plank discs, iron tyres, hubs, an iron axle and the linch pins
  const wheels = () => { const p = [];
    for(const s of [1, -1]){ const x = s*W.TRACK/2;
      p.push([cyl(R-0.008, R-0.008, 0.064, 10), M4(x, 0, 0, 0, 0, Math.PI/2), (px, py, pz) => Math.abs(pz) < 0.05 ? WOOD : Math.abs(pz) < 0.11 ? DARK : WOOD]);   // plank disc: three boards
      p.push([cyl(R+0.005, R+0.005, 0.054, 10), M4(x, 0, 0, 0, 0, Math.PI/2), IRON]);                                                 // iron tyre
      p.push([cyl(0.05, 0.05, 0.12, 6), M4(x, 0, 0, 0, 0, Math.PI/2), DARK], [cyl(0.02, 0.02, 0.13, 4), M4(x+s*0.01, 0, 0, 0, 0, Math.PI/2), IRON]);   // hub, pin
      p.push([box(0.068, 0.02, 0.2), M4(x, 0, 0, 0.6, 0, 0), IRON]);                                                                  // a cross clamp so the roll shows
    }
    p.push([cyl(0.018, 0.018, W.TRACK-0.05, 5), M4(0, 0, 0, 0, 0, Math.PI/2), IRON]); return merge(p); };
  // ---- front axle (turns on the kingpin): axletree and a bolster block, built about the kingpin at axle height
  const steer = merge([[box(0.5, 0.07, 0.09), M4(0, 0.005, 0), DARK], [box(0.16, fl-0.17-R-0.04, 0.14), M4(0, (fl-0.17+0.04-R)/2-0.0, 0), DARK],
    [box(0.04, 0.05, 0.1), M4(0.12, 0, 0.07), IRON], [box(0.04, 0.05, 0.1), M4(-0.12, 0, 0.07), IRON]]);                                 // tongue brackets
  // ---- tongue, built along +z from its hinge: a fork of two arms to the brackets, the pole, the T-handle with a worn grip
  const L = W.TONGUE, V0 = V(0.12, 0, 0.0), tongue = merge([
    [...strut(V(0.12, 0, 0.0), V(0.025, 0, 0.38), 0.022, 5), WOOD], [...strut(V(-0.12, 0, 0.0), V(-0.025, 0, 0.38), 0.022, 5), WOOD],
    [box(0.05, 0.05, L-0.34), M4(0, 0, (L+0.34)/2-0.02), WOOD], [box(0.07, 0.07, 0.06), M4(0, 0, 0.38), IRON],                          // pole, ferrule where the fork meets it
    [cyl(0.03, 0.03, 0.12, 6), M4(0.0, 0, 0.0, 0, 0, Math.PI/2), IRON],                                                                // hinge pin through the brackets
    [cyl(0.026, 0.026, 0.46, 6), M4(0, 0, L, 0, 0, Math.PI/2), (x) => Math.abs(x) > 0.08 && Math.abs(x) < 0.21 ? GRIP : WOOD],          // T-handle
    [box(0.07, 0.06, 0.07), M4(0, 0, L), IRON]]);
  void V0;
  // ---- the ore load, built on the box floor: a filler block whose top is the heap, with lumps over it. The heap is level with the rim at the sides, mounded 0.16 m over it in the middle.
  const iw = B.w-2*t-0.02, il = B.l-2*t-0.02, deep = rim-fl, top = (x, z) => deep-0.04+0.2*(1-(x/(iw/2))**2*0.7)*(1-(z/(il/2))**2*0.8);
  const fill = box(iw, 1, il, 4, 1, 6); fill.translate(0, 0.5, 0); { const P = fill.attributes.position; for(let i=0;i<P.count;i++) P.setY(i, P.getY(i) > 0.5 ? top(P.getX(i), P.getZ(i))-0.05 : 0); P.needsUpdate = true; }
  const ore = [[fill, M4(0, 0, 0), ORE[0].concat(ORE[3])]];
  for(let i=0;i<46;i++){ const x = (rr()-0.5)*(iw-0.08), z = (rr()-0.5)*(il-0.08), r = 0.045+rr()*0.05, k = rr();
    const kind = k < 0.5 ? 0 : k < 0.72 ? 1 : k < 0.88 ? 2 : 3;
    ore.push([new THREE.IcosahedronGeometry(r, 0), M4(x, top(x, z)-r*0.35, z, rr()*3, rr()*3, rr()*3, 1+rr()*0.3, 0.75+rr()*0.25, 1+rr()*0.2), ORE[kind]]); }
  return OREWAGON.cache[v] = {body:merge(body), wheels:wheels(), steer, tongue, ore:merge(ore)};
}
function buildOreWagon(seed){
  const rnd = mulberry((seed || 1)*733+41), v = (rnd()*3)|0, geo = oreWagonGeos(v), W = OREWAGON;
  const G = () => new THREE.Group(), g = G();
  const mk = (ge, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
  mk(geo.body, g);
  const rear = G(); rear.position.set(0, W.R, -W.BASE/2); mk(geo.wheels, rear); g.add(rear);
  const steer = G(); steer.position.set(0, W.R, W.BASE/2); mk(geo.steer, steer); g.add(steer);
  const front = G(); mk(geo.wheels, front); steer.add(front);
  const tongue = G(); tongue.position.set(0, 0, W.PIVOT[2]-W.BASE/2); mk(geo.tongue, tongue); steer.add(tongue); tongue.rotation.x = W.REST;
  const ore = G(); ore.position.y = W.BOX.floor; mk(geo.ore, ore); g.add(ore);
  return {g, rear, steer, front, tongue, ore, seed, variant:v, load:0, speed:0, steerTo:0, lift:0, k:{lift:0, roll:0}};
}
function poseOreWagon(m, pose, t, dt){
  // rest: the handle down on the ground, still. haul: the handle up at the smith's fist, rolling at OREWAGON.SPEED, straight ahead.
  // state: the game drives m.speed (m/s, negative backs up), m.steerTo (rad, + to the wagon's left), m.lift (0 handle down, 1 up at the smith's fist).
  // Every pose shows m.load (0 empty to 1 full).
  const W = OREWAGON, k = m.k, e = Math.min(1, dt*6);
  const lift = pose === 'haul' ? 1 : pose === 'state' ? Math.max(0, Math.min(1, m.lift)) : 0, speed = pose === 'haul' ? W.SPEED : pose === 'state' ? m.speed : 0;
  const st = pose === 'state' ? Math.max(-W.MAXSTEER, Math.min(W.MAXSTEER, m.steerTo)) : 0;
  k.lift += (lift-k.lift)*e;
  const up = Math.asin((W.HANDLE-W.R)/W.TONGUE);                              // pitch that puts the handle at the smith's fist
  m.tongue.rotation.x = W.REST+(-up-W.REST)*k.lift;
  m.steer.rotation.y += (st-m.steer.rotation.y)*Math.min(1, dt*10);
  k.roll += speed*dt/W.R; m.rear.rotation.x = k.roll; m.front.rotation.x = k.roll/Math.max(0.6, Math.cos(m.steer.rotation.y));   // the front pair runs a little further on a turn
  const ld = Math.max(0, Math.min(1, m.load)); m.ore.visible = ld > 0.02; m.ore.scale.y = Math.max(0.05, ld);
}
