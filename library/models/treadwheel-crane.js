// ===== MODEL: crane =====
// A timber treadwheel tower crane: a braced four-post tower with a slewing jib on top, a 5 m man-powered treadwheel at its foot winding the rope onto a drum, and a two-fall pulley block carrying a square lift platform (stone blocks or a bundle of timbers as cargo). Size: footprint 5.6 x 2.8 m (18.4 x 9.2 ft) at the base; tower 10 m (32.8 ft) to the turntable, 13.4 m (44 ft) to the flag; jib reaches 4.5 m (14.8 ft) from the tower axis; platform 1.6 x 1.6 m (5.2 ft), lifts 0 to 7.6 m (25 ft). Meshes: 7 (frame, wheel, head, falls, hook and platform, stone load, timber load; at most one load shown). Triangles: 3,832 empty, 3,880 with stone, 3,916 with timber.
// Pivots: m.wheel (the axle, 2.67 m up: rotation.x turns the treadwheel, axle and drum together), m.head (the turntable on the tower axis, 10 m up: rotation.y slews the jib), m.falls (the rope falls under the jib tip, stretched by scale.y), m.hook (the lower block over the platform, moved in y).
// Poses: state (the game drives m.height, m.slew, m.load), idle, raised, cycle (kit view, sped up). Extra groups: none.
const CRANE = {
  TOP:10.0,                                  // turntable height on the tower axis (x = 0, z = 0)
  AXLE:[2.67, -0.3], DRUM_R:0.3, FALLS:2,    // axle height and z; the rope leaves the drum at z = 0 and rises up the tower axis
  WHEEL:{x:-2.5, r:2.52, width:1.3},         // treadwheel centre x, outer radius, width between the spoke planes
  TREAD:{r:2.335, y:0.335, x:[-2.78, -2.22], z:-0.3},   // walking surface radius; where walkers stand: feet y, lanes x, z (the bottom of the wheel); they face +z to raise, -z to lower
  TIP:4.5,                                   // the falls hang this far out along the jib (local +z of the head)
  PLAT:{w:1.6, hang:1.75},                   // platform size; its underside is this far below the lower block's pivot
  MAXH:7.6,                                  // highest platform underside above the ground
  cache:{}
};
// tread metres walked per metre lifted = FALLS * TREAD.r / DRUM_R (15.6): at the villager's 1.13 m/s walk the platform rises 0.073 m/s
function craneGeos(v){
  v = v || 0; if(CRANE.cache[v]) return CRANE.cache[v];
  const S = a => a.map(col), rr = mulberry(8807+v*131);
  const WOOD = S([['#8a6a45', '#7d5f3d', '#96744c'], ['#8c7a62', '#80705a', '#978569'], ['#7a5838', '#6e4f32', '#85613f']][v]), DKW = S([['#5e4429', '#553d25'], ['#625646', '#584d3f'], ['#523a24', '#4a3420']][v]);
  const TREADC = S(['#a48660', '#9a7d58', '#ad8f68']), ROPE = S(['#b09a6c', '#a6905f']), IRON = S(['#5a5e63', '#666a70', '#4f5357']);
  const STONE = S(['#b8b0a0', '#aea696', '#a7a39b', '#c2b59a', '#b3a68b']), FLAG = S([['#a8443a'], ['#3f5f86'], ['#c08a2e']][v]), CW = S(['#8f8a80', '#9b968c', '#858077']);
  const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
  const merge = parts => {
    const pos = [], cl = [];
    for(const [g0, m, pick] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const Q = g.attributes.position; const one = Array.isArray(pick) && pick.board ? pick[(rr()*pick.length)|0] : null;
      for(let i=0;i<Q.count;i+=3){
        const set = typeof pick === 'function' ? pick((Q.getX(i)+Q.getX(i+1)+Q.getX(i+2))/3, (Q.getY(i)+Q.getY(i+1)+Q.getY(i+2))/3, (Q.getZ(i)+Q.getZ(i+1)+Q.getZ(i+2))/3) : pick, c = one || set[(rr()*set.length)|0];
        for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); }
      }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); out.userData.shared = true; return out;
  };
  const brd = set => { const s = set.slice(); s.board = true; return s; };                     // one shade per piece, so beams and boards read as separate timbers
  const V = (x, y, z) => new THREE.Vector3(x, y, z), box = (a, b, c) => new THREE.BoxGeometry(a, b, c), cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n);
  const beam = (a, b, w, d, set) => { const dv = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dv.clone().normalize()), mid = a.clone().add(b).multiplyScalar(0.5);   // square timber between two points
    return [box(w, dv.length(), d || w), new THREE.Matrix4().compose(mid, q, V(1, 1, 1)), brd(set)]; };
  const rope = (a, b, r) => { const dv = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dv.clone().normalize()), mid = a.clone().add(b).multiplyScalar(0.5);
    return [cyl(r || 0.018, r || 0.018, dv.length(), 4), new THREE.Matrix4().compose(mid, q, V(1, 1, 1)), ROPE]; };
  const {TOP, AXLE:[AY, AZ], DRUM_R, WHEEL, TIP, PLAT} = CRANE;
  const out = {};

  // ---- frame: sills, tower, bearings, ladder, deck, and the rope rising from the drum ----
  const F = [], B0 = 1.3, B1 = 0.8, post = (sx, sz, y) => V(sx*(B0+(B1-B0)*y/TOP), y, sz*(B0+(B1-B0)*y/TOP));
  for(const z of [-1.3, 1.3]) F.push(beam(V(-3.95, 0.11, z), V(1.55, 0.11, z), 0.22, 0.22, WOOD));                            // long sills
  for(const x of [-3.65, -1.55, 1.3]) F.push(beam(V(x, 0.11, -1.5), V(x, 0.11, 1.5), 0.2, 0.2, WOOD));                        // cross sills
  F.push(beam(V(-1.3, 0.11, -1.5), V(-1.3, 0.11, 1.5), 0.2, 0.2, WOOD));
  for(const sx of [1, -1]) for(const sz of [1, -1]) F.push(beam(post(sx, sz, 0.2), post(sx, sz, TOP-0.1), 0.22, 0.22, WOOD));  // four tapered posts
  const lv = [0.2, 3.3, 6.6, TOP-0.12];
  for(let i=0;i<lv.length;i++) for(const [a, b] of [[[1, 1], [-1, 1]], [[1, -1], [-1, -1]], [[1, 1], [1, -1]], [[-1, 1], [-1, -1]]]){
    if(i) F.push(beam(post(a[0], a[1], lv[i]), post(b[0], b[1], lv[i]), 0.16, 0.16, WOOD));                                    // girts
    if(i) { const y0 = lv[i-1]+0.1, y1 = lv[i]-0.08; F.push(beam(post(a[0], a[1], y0), post(b[0], b[1], y1), 0.11, 0.09, DKW), beam(post(b[0], b[1], y0), post(a[0], a[1], y1), 0.11, 0.09, DKW)); }   // X braces
  }
  for(const sz of [1, -1]) F.push(beam(post(1, sz, 0.2), V(2.6, 0.2, sz*2.2), 0.14, 0.14, DKW), beam(post(1, sz, 4.2), V(2.6, 0.12, sz*2.2), 0.14, 0.14, DKW), [box(0.3, 0.1, 0.3), M4(2.6, 0.05, sz*2.2), brd(DKW)]);  // raking shores on the +x side
  F.push(beam(post(1, 1, 3.3), V(1.0, 0.12, 3.0), 0.13, 0.13, DKW), beam(post(-1, 1, 3.3), V(-1.0, 0.12, 3.0), 0.13, 0.13, DKW), beam(post(1, -1, 3.3), V(1.0, 0.12, -3.0), 0.13, 0.13, DKW));   // shores fore and aft
  F.push([box(0.3, 0.1, 0.3), M4(1.0, 0.05, 3.0), brd(DKW)], [box(0.3, 0.1, 0.3), M4(-1.0, 0.05, 3.0), brd(DKW)], [box(0.3, 0.1, 0.3), M4(1.0, 0.05, -3.0), brd(DKW)]);
  // axle bearings: an A-trestle each side of the wheel, a post inside the tower
  for(const x of [-3.65, -1.55]){ for(const sz of [1, -1]) F.push(beam(V(x, 0.2, sz*1.25), V(x, AY-0.05, AZ+sz*0.12), 0.16, 0.16, WOOD));
    F.push(beam(V(x, 1.2, -0.95), V(x, 1.2, 0.55), 0.12, 0.12, DKW), [box(0.26, 0.16, 0.5), M4(x, AY-0.2, AZ), brd(DKW)]); }
  F.push(beam(V(0.85, 0.2, AZ), V(0.85, AY-0.12, AZ), 0.2, 0.2, WOOD), [box(0.26, 0.16, 0.5), M4(0.85, AY-0.2, AZ), brd(DKW)], beam(V(0.85, 1.0, AZ), V(1.25, 0.2, AZ+0.9), 0.1, 0.1, DKW));
  // ladder up the +x face, the deck and turntable seat on top
  for(const dz of [-0.24, 0.24]) F.push(beam(post(1, 0, 0.2).add(V(0.16, 0, dz)), post(1, 0, TOP-0.1).add(V(0.16, 0, dz)), 0.06, 0.06, WOOD));
  for(let y=0.5;y<TOP-0.2;y+=0.35){ const p = post(1, 0, y).add(V(0.16, 0, 0)); F.push([box(0.04, 0.04, 0.5), M4(p.x, p.y, 0), DKW]); }
  for(let i=0;i<7;i++) F.push([box(0.26, 0.06, 2.1), M4(-0.84+i*0.28, TOP-0.03, 0), brd(WOOD)]);
  F.push([cyl(0.62, 0.66, 0.1, 9), M4(0, TOP-0.05+0.05, 0), DKW], rope(V(0, AY, 0), V(0, TOP+0.75, 0), 0.02));               // the rope runs up the tower's axis, through the turntable
  out.frame = merge(F);

  // ---- wheel, axle and drum: built round the axle (the group's origin), axle along x ----
  const Wp = [], hw = WHEEL.width/2, RO = WHEEL.r, NR = 20, NT = 36, NS = 8, rimAt = (x, r, a, len, dep, th, set) => [box(th, dep, len), M4(x, r*Math.cos(a), r*Math.sin(a), a), brd(set)];
  for(const sx of [1, -1]){ const x = WHEEL.x+sx*hw;
    for(let i=0;i<NR;i++) Wp.push(rimAt(x, RO-0.09, (i+0.5)/NR*Math.PI*2, 2*Math.PI*(RO-0.09)/NR+0.02, 0.18, 0.12, WOOD));      // rims, one segment per felloe
    for(let i=0;i<NS;i++){ const a = (i+(sx > 0 ? 0 : 0.5))/NS*Math.PI*2; Wp.push(rimAt(x, (RO-0.1)/2, a, 0.11, RO-0.12, 0.09, DKW)); Wp[Wp.length-1][1] = M4(x, (RO-0.1)/2*Math.cos(a), (RO-0.1)/2*Math.sin(a), a); }  // spokes
    for(let i=0;i<4;i++){ const a = i/4*Math.PI*2+Math.PI/8, a2 = a+Math.PI/2, r = RO-0.32; Wp.push(beam(V(x, r*Math.cos(a), r*Math.sin(a)), V(x, r*Math.cos(a2), r*Math.sin(a2)), 0.07, 0.09, DKW)); }   // chord braces
  }
  for(let i=0;i<NT;i++){ const a = (i+0.5)/NT*Math.PI*2; Wp.push(rimAt(WHEEL.x, CRANE.TREAD.r+0.025, a, 2*Math.PI*CRANE.TREAD.r/NT-0.07, 0.05, WHEEL.width+0.1, TREADC)); }   // tread boards between the rims
  Wp.push([cyl(0.14, 0.14, 4.7, 8), M4(-1.45, 0, 0, 0, 0, Math.PI/2), WOOD]);                                                    // axle, x = -3.8 to 0.9
  for(const x of [WHEEL.x-hw, WHEEL.x+hw]) Wp.push([cyl(0.24, 0.24, 0.2, 8), M4(x, 0, 0, 0, 0, Math.PI/2), DKW], [cyl(0.15, 0.15, 0.22, 8), M4(x, 0, 0, 0, 0, Math.PI/2), IRON]);  // hubs with iron bands
  Wp.push([cyl(DRUM_R, DRUM_R, 1.0, 9), M4(0, 0, 0, 0, 0, Math.PI/2), (x) => Math.abs(x) < 0.38 ? ROPE : DKW], [cyl(DRUM_R+0.12, DRUM_R+0.12, 0.06, 9), M4(-0.53, 0, 0, 0, 0, Math.PI/2), WOOD], [cyl(DRUM_R+0.12, DRUM_R+0.12, 0.06, 9), M4(0.53, 0, 0, 0, 0, Math.PI/2), WOOD]);  // drum with the rope wound on it
  out.wheel = merge(Wp);

  // ---- head: twin-beam jib on the turntable, king post, stays, counterweight, sheaves, flag; origin at the turntable centre ----
  const H = [], JY = 0.45, JT = 4.75, JB = -2.1;
  H.push([cyl(0.58, 0.58, 0.12, 9), M4(0, 0.06, 0), WOOD], [box(1.3, 0.14, 0.24), M4(0, 0.19, -0.6), brd(DKW)], [box(1.3, 0.14, 0.24), M4(0, 0.19, 0.6), brd(DKW)]);
  for(const sx of [1, -1]) H.push([box(0.14, 0.26, JT-JB), M4(sx*0.17, JY, (JT+JB)/2), brd(WOOD)]);                              // twin booms
  for(const z of [JB+0.1, -1.0, 1.4, 2.7, JT-0.1]) H.push([box(0.52, 0.08, 0.12), M4(0, JY+0.17, z), brd(DKW)]);             // spacers on top
  H.push(beam(V(0, JY+0.13, -0.45), V(0, 3.4, -0.45), 0.2, 0.2, WOOD), beam(V(0, JY+0.13, -1.25), V(0, 2.2, -0.5), 0.1, 0.1, DKW), beam(V(0, JY+0.13, 0.35), V(0, 2.2, -0.4), 0.1, 0.1, DKW));   // king post and knee braces
  for(const sx of [1, -1]) H.push(rope(V(0, 3.3, -0.45), V(sx*0.17, JY+0.13, JT-0.15), 0.025), rope(V(0, 3.3, -0.45), V(sx*0.17, JY+0.13, JB+0.2), 0.025));  // stays to the tip and the tail
  H.push(beam(V(0, 3.4, -0.45), V(0, 4.3, -0.45), 0.05, 0.05, DKW), [box(0.02, 0.42, 0.7), M4(0, 4.05, -0.1), FLAG]);           // flagpole and flag
  // counterweight: a box of rubble stone on the tail
  H.push([box(0.62, 0.08, 0.75), M4(0, JY+0.17, JB+0.42), brd(DKW)]);
  for(const sx of [1, -1]) H.push([box(0.05, 0.55, 0.75), M4(sx*0.31, JY+0.48, JB+0.42), brd(WOOD)]);
  for(let i=0;i<6;i++) H.push([new THREE.IcosahedronGeometry(0.17, 0), M4((i % 2 ? 0.12 : -0.12), JY+0.4+((i/2)|0)*0.17, JB+0.22+((i/2|0) % 2)*0.18+(i > 3 ? 0.2 : 0), rr()*3, rr()*3, 0), CW]);
  // sheaves: one over the tower axis (the rope comes up through the turntable), one at the tip; cheek blocks hold their pins
  const sheave = (z, y, r) => { H.push([cyl(r, r, 0.1, 10), M4(0, y, z, 0, 0, Math.PI/2), DKW], [cyl(0.05, 0.05, 0.42, 6), M4(0, y, z, 0, 0, Math.PI/2), IRON]);
    for(const sx of [1, -1]) H.push([box(0.06, y-JY+0.1, 0.22), M4(sx*0.12, (y+JY)/2+0.05, z), brd(DKW)]); };
  sheave(0.25, 0.75, 0.25); sheave(4.25, 0.75, 0.25);
  H.push(rope(V(0, 1.0, 0.25), V(0, 1.0, 4.25)), rope(V(0, 0.75, TIP+0.0), V(0, JY-0.13, TIP)), [box(0.3, 0.06, 0.14), M4(0, JY-0.15, TIP-0.15), IRON]);   // rope along the jib, down off the tip sheave; dead-end eye under the boom
  out.head = merge(H);

  // ---- falls: two rope lines from the jib tip down to the lower block, 1 m long, stretched by scale.y ----
  out.falls = merge([[cyl(0.018, 0.018, 1, 4), M4(0, -0.5, 0.15), ROPE], [cyl(0.018, 0.018, 1, 4), M4(0, -0.5, -0.15), ROPE]]);

  // ---- hook: lower block, hook and ring, four slings, the platform; origin at the block's sheave pin ----
  const K = [], hp = PLAT.w/2, deck = -PLAT.hang+0.15;
  K.push([cyl(0.15, 0.15, 0.09, 9), M4(0, 0, 0, 0, 0, Math.PI/2), DKW]);
  for(const sx of [1, -1]) K.push([box(0.05, 0.42, 0.38), M4(sx*0.07, -0.06, 0), brd(WOOD)]);
  K.push([cyl(0.03, 0.03, 0.2, 6), M4(0, 0, 0, 0, 0, Math.PI/2), IRON], [cyl(0.025, 0.025, 0.14, 5), M4(0, -0.33, 0), IRON], [new THREE.TorusGeometry(0.07, 0.018, 4, 8), M4(0, -0.46, 0), IRON]);
  for(const sx of [1, -1]) for(const sz of [1, -1]) K.push(rope(V(0, -0.5, 0), V(sx*(hp-0.06), deck, sz*(hp-0.06)), 0.02));
  for(const z of [-0.55, 0.55]) K.push([box(PLAT.w, 0.1, 0.12), M4(0, -PLAT.hang+0.05, z), brd(DKW)]);                           // bearers
  for(let i=0;i<6;i++) K.push([box(0.25, 0.05, PLAT.w), M4(-hp+0.135+i*0.266, -PLAT.hang+0.125, 0), brd(WOOD)]);              // deck planks
  for(const s of [1, -1]) K.push([box(PLAT.w, 0.12, 0.04), M4(0, deck+0.06, s*(hp-0.02)), brd(DKW)], [box(0.04, 0.12, PLAT.w-0.08), M4(s*(hp-0.02), deck+0.06, 0), brd(DKW)]);  // kick boards
  out.hook = merge(K);

  // ---- loads, sitting on the deck (hook frame) ----
  const SL = [];
  for(const [x, z] of [[-0.24, -0.24], [0.24, -0.24], [-0.24, 0.24], [0.24, 0.24]]) SL.push([box(0.44, 0.33, 0.44), M4(x, deck+0.165, z, 0, (rr()-0.5)*0.12, 0), brd(STONE)]);
  out.stone = merge(SL);
  const TL = [];
  for(const [z, y] of [[-0.27, 0], [0, 0], [0.27, 0], [-0.135, 0.25], [0.135, 0.25]]) TL.push([box(2.4, 0.24, 0.25), M4((rr()-0.5)*0.12, deck+0.12+y, z), brd(WOOD)]);
  for(const x of [-0.6, 0.6]) TL.push([box(0.04, 0.52, 0.8), M4(x, deck+0.25, 0), ROPE]);
  out.timber = merge(TL);
  return CRANE.cache[v] = out;
}
function buildCrane(seed){
  const rnd = mulberry((seed || 1)*3301+17), v = (rnd()*3)|0, geo = craneGeos(v), g = new THREE.Group();
  const mk = (ge, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
  const wheel = new THREE.Group(), head = new THREE.Group(), falls = new THREE.Group(), hook = new THREE.Group();
  mk(geo.frame, g);
  wheel.position.set(0, CRANE.AXLE[0], CRANE.AXLE[1]); mk(geo.wheel, wheel); g.add(wheel);
  head.position.set(0, CRANE.TOP, 0); mk(geo.head, head); g.add(head);
  falls.position.set(0, 0.32, CRANE.TIP); mk(geo.falls, falls); head.add(falls);
  mk(geo.hook, hook); head.add(hook);
  const stone = mk(geo.stone, hook), timber = mk(geo.timber, hook);
  const m = {g, wheel, head, falls, hook, stone, timber, seed, variant:v, height:0, slew:0, load:'stone'};
  poseCrane(m, 'state', 0, 0); return m;
}
function poseCrane(m, pose, t, dt){
  const C = CRANE;
  if(pose === 'idle'){ m.height = 0; m.slew = 0; m.load = 'stone'; }
  else if(pose === 'raised'){ m.height = C.MAXH; m.slew = 0; m.load = 'stone'; }
  else if(pose === 'cycle'){                     // kit view, about 6 times real speed: lift, swing to the +x side, lower onto a wall, unload, swing back, lower
    const T = 52, n = Math.floor(t/T), k = t-n*T, ease = (a, b) => { const u = Math.min(1, Math.max(0, (k-a)/(b-a))); return u*u*(3-2*u); };
    m.height = 6.2*ease(3, 17)-1.0*ease(23, 26)+1.0*ease(29, 32)-6.2*ease(38, 50); m.slew = Math.PI/2*(ease(17, 23)-ease(32, 38));
    m.load = (k > 27.5 && k < 51) ? null : (n % 2 ? 'timber' : 'stone');
  }
  const y = m.height-C.TOP+C.PLAT.hang;          // the block's pin in the head's frame
  m.hook.position.set(0, y, C.TIP); m.falls.scale.y = Math.max(0.05, 0.32-(y+0.12));
  m.hook.rotation.z = m.height > 0.02 ? 0.012*Math.sin(t*1.1) : 0;  // a slight sway once off the ground
  m.wheel.rotation.x = m.height*C.FALLS/C.DRUM_R;
  m.head.rotation.y = m.slew;
  m.stone.visible = m.load === 'stone'; m.timber.visible = m.load === 'timber';
}
