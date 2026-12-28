// ===== MODEL: tender =====
// The Tender: the villager who keeps the bonfire. Human (the game's villager), Unt'gar or Unt'garoth, each with a soot-black leather apron and a touch of ember red, a long-handled ash shovel, a splitting axe and a two-wheeled hand cart for ashes and firewood. Size: human 1.8 m (5.9 ft), Unt'gar 1.22 to 1.52 m (4 to 5 ft), Unt'garoth 2.13 to 3.05 m (7 to 10 ft). Cart for the human 2.1 x 1.1 m, 0.82 m tall (6.9 x 3.6 x 2.7 ft); 0.8 times that for the Unt'gar, 1.4 times for the Unt'garoth.
// Needs bucket.js, and for those species untgar.js and untgaroth.js, pasted before it. Meshes drawn: 12 to 16 with tools in hand (11 to 12 are the body). Triangles: human about 700, Unt'gar and Unt'garoth about 2,000 to 2,100; the bucket adds 1,620 while carried. Cart: 4 meshes, 1,370 fully loaded.
// Pivots: pv (whole body, at the feet), torso (waist: bend, twist), head (base of neck), arms[0..1] (L, R shoulders), fore[0..1] (elbows), legs[0..1] (hips), shins[0..1] (knees), apron (skirt, follows the knees by itself).
// Cart (m.cart, in m.extra): origin on the ground under the axle, shafts toward +z. cart.tilt (at the axle), cart.wheels (spins on rotation.x), cart.setAsh(0..1), cart.setWood(0..1).
// Poses: stand, walk, pull, shovel, spread, chop, load, stoke, water, douse, sit, dead. Extra groups: the cart; the game places it (m.hitch when pulled, m.park when worked from).
const TENDER = {
  SPECIES:['human', 'untgar', 'untgaroth'],                                     // Ny'ook do not tend or fuel fires
  // u: size of tools and reach against the human's, before the figure is scaled. Hip, knee, shoulder [x, y, z], half arm, half-thickness of the thigh, sole [heel, toe, half width], back (where the axe is slung), lie (thickness of the back when fallen)
  RIG:{
    human:    {u:1,    hip:0.92, knee:0.44, sh:[0.27, 0.52, 0],     arm:0.28, thigh:0.085, sole:[-0.1, 0.2, 0.08],    legX:0.105, waist:0,    head:[0, 0.6, 0],     back:-0.17, lie:0.157, cart:1},
    untgar:   {u:0.75, hip:0.52, knee:0.27, sh:[0.325, 0.42, -0.01], arm:0.25, thigh:0.1,   sole:[-0.08, 0.17, 0.075], legX:0.115, waist:0.02, head:[0, 0.52, 0.02], back:-0.24, lie:0.223,  cart:0.8},
    untgaroth:{u:1.18, hip:0.98, knee:0.51, sh:[0.4, 0.72, -0.02],  arm:0.4,  thigh:0.12,  sole:[-0.11, 0.21, 0.095], legX:0.14,  waist:0,    head:[0, 0.88, 0.02], back:-0.32, lie:0.38, cart:1.4}
  },
  GAIT:{walk:[0.35, 0.9], pull:[0.3, 0.85], water:[0.28, 0.85]},                // hip swing (rad), strides per second; m.speed(pose) gives m/s for this figure
  // working loops: seconds per cycle, and the moment (0 to 1) things change hands. m.phase is where the figure is in its cycle.
  WORK:{shovel:{cycle:2.8, take:0.3, give:0.74}, spread:{cycle:2.8, take:0.24, give:0.62}, chop:{cycle:2.2, hit:0.56}, load:{cycle:2.6, take:0.24, give:0.78}, stoke:{cycle:2.6, take:0.26, give:0.8, land:0.98}, douse:{cycle:2.6, throw:0.46, land:0.7}},
  PARK:{az:-1.15, r:1.25},                                                       // the cart stands this way round from straight ahead (to his right), this far off (times u and the figure's scale)
  BLOCK:0.98,                                                                   // the chopping block's middle, this far in front (times u)
  CART:{AXLE:0.36, GRIP:[0.36, 0.8, 1.4], RIM:0.76, TRACK:0.47, LOGS:10},        // wheel radius; grip x, height, distance ahead of the axle; rim height; half the track; logs in a full load
  SEAT:0.38,                                                                    // default height of the bench; set m.seat to change it
  cache:{}
};
function tenderGeos(species, look){
  const key = species+'_'+look.join('_'); if(TENDER.cache[key]) return TENDER.cache[key];
  const S = a => a.map(col), rr = mulberry(6607+look.reduce((a, b, i) => a+b*(i*17+7), 0));
  const SOOT = S(['#3b322c', '#352d28', '#433932']), EMBER = S(['#b5442a', '#a63c25', '#c04e30']), STRAP = S(['#2b231e']), WOOD = S(['#8a6a45', '#7d5f3d', '#96744c']), IRON = S(['#5a5e63', '#666a70', '#4f5357']), EDGE = S(['#a9adb2', '#9da2a8']);
  const ASH = S(['#a5a09a', '#98938d', '#b3aea7', '#8b8680']), COAL = S(['#3a3533', '#2f2b29']), BARK = S(['#6b5540', '#5e4a37', '#75604a']), SPLIT = S(['#c09a68', '#b38c5a', '#cba775']), WATER = S(['#6fa3b5', '#86b6c6', '#5b8ea1', '#a5ccd8']);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(V(x || 0, y || 0, z || 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), V(sx || 1, sy || 1, sz || 1));
  const finish = (pos, cl) => { const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); out.computeVertexNormals(); out.userData.shared = true; return out; };
  // merge: [geometry, matrix, colours or a function of position]; pick.one gives the whole piece one shade. base: a finished geometry to build on
  const merge = (parts, base) => {
    const pos = base ? Array.from(base.attributes.position.array) : [], cl = base ? Array.from(base.attributes.color.array) : [];
    for(const [g0, m, pick] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; if(m) g.applyMatrix4(m); const Q = g.attributes.position, one = pick.one ? pick.one[(rr()*pick.one.length)|0] : null;
      for(let i=0;i<Q.count;i+=3){
        const set = typeof pick === 'function' ? pick((Q.getX(i)+Q.getX(i+1)+Q.getX(i+2))/3, (Q.getY(i)+Q.getY(i+1)+Q.getY(i+2))/3, (Q.getZ(i)+Q.getZ(i+1)+Q.getZ(i+2))/3) : pick, c = one || set[(rr()*set.length)|0];
        for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); }
      }
      g.dispose(); if(g !== g0) g0.dispose(); }
    return finish(pos, cl);
  };
  // filter: a finished geometry with some triangles dropped or recoloured. f(x, y, z, colour, index) returns false to drop, a colour to repaint, true to keep; dy moves the origin
  const filter = (ge, f, dy) => { const P = ge.attributes.position.array, C = ge.attributes.color.array, pos = [], cl = [];
    for(let i=0;i<P.length;i+=9){ const c = new THREE.Color(C[i], C[i+1], C[i+2]), r = f((P[i]+P[i+3]+P[i+6])/3, (P[i+1]+P[i+4]+P[i+7])/3, (P[i+2]+P[i+5]+P[i+8])/3, c, i/9); if(r === false) continue; const q = r === true ? c : r;
      for(let k=0;k<3;k++){ pos.push(P[i+k*3], P[i+k*3+1]+(dy || 0), P[i+k*3+2]); cl.push(q.r, q.g, q.b); } } return finish(pos, cl); };
  const box = (a, b, c, sa, sb, sc) => new THREE.BoxGeometry(a, b, c, sa || 1, sb || 1, sc || 1), ico = (r, d) => new THREE.IcosahedronGeometry(r, d || 0), cone = (r, h, n) => new THREE.ConeGeometry(r, h, n), cyl = (a, b, h, n, open) => new THREE.CylinderGeometry(a, b, h, n, 1, !!open);
  const strut = (a, b, r, n) => { const d = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); return [cyl(r, r, d.length(), n || 5), new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, V(1, 1, 1))]; };
  const R = TENDER.RIG[species], out = {};
  // a leather apron skirt hanging from the belt: waist half-width, hem half-width, length
  const skirt = (a, b, len) => merge([[box(a*2, len, 0.022, 3, 3, 1), M4(0, -len/2, 0), SOOT], [box(a*2+0.01, 0.03, 0.03), M4(0, -0.01, 0.002), STRAP]].map((p, i) => { if(i === 0){ const Q = p[0].attributes.position; for(let j=0;j<Q.count;j++){ const f = 0.5-Q.getY(j)/len, x = Q.getX(j)*(1+(b/a-1)*f); Q.setX(j, x); Q.setZ(j, Q.getZ(j)-0.35*x*x/a); } } return p; }));
  if(species === 'human'){
    // ---- the game's villager: brown shirt, grey trousers, beard; elbows and knees added for the work ----
    const hair = look[0], SHIRT = S(['#7a5a3c', '#70523a', '#846243']), TROU = S(['#7d7f82', '#737578', '#87898c']), SHOE = S(['#3d2c20', '#35261c']), SKIN = S(['#d9a57e', '#d09c76']), HAIR = S([['#4a3524', '#423020'], ['#8d8780', '#817b75'], ['#8a5230', '#7d4a2b']][hair]);
    out.torso = merge([[box(0.41, 0.58, 0.24), M4(0, 0.28, 0), SHIRT], [box(0.43, 0.2, 0.26), M4(0, -0.06, 0), TROU], [box(0.445, 0.045, 0.27), M4(0, 0.04, 0), STRAP],
      [box(0.32, 0.4, 0.022), M4(0, 0.25, 0.128), SOOT], [box(0.03, 0.17, 0.02), M4(0.13, 0.5, 0.124, 0, 0, 0.12), STRAP], [box(0.03, 0.17, 0.02), M4(-0.13, 0.5, 0.124, 0, 0, -0.12), STRAP],
      [cyl(0.085, 0.13, 0.07, 7), M4(0, 0.58, 0.005), EMBER], [cone(0.075, 0.13, 4), M4(0, 0.5, 0.135, Math.PI-0.12, 0, 0, 1, 1, 0.3), EMBER], [box(0.09, 0.1, 0.055), M4(-0.2, -0.03, 0.12, 0, -0.5), STRAP]]);   // neckerchief, tinder pouch
    out.head = merge([[cyl(0.065, 0.075, 0.1, 6), M4(0, 0, 0), SKIN], [ico(0.115, 1), M4(0, 0.125, 0.005, 0, 0, 0, 0.92, 1.05, 1), SKIN], [new THREE.SphereGeometry(0.125, 8, 5, 0, Math.PI*2, 0, Math.PI*0.52), M4(0, 0.14, -0.012, 0, 0, 0, 1, 0.95, 1.05), HAIR], [box(0.2, 0.08, 0.1), M4(0, 0.1, -0.075), HAIR],
      [box(0.17, 0.1, 0.07), M4(0, 0.055, 0.085), HAIR], [box(0.2, 0.09, 0.09), M4(0, 0.085, 0.045), HAIR], [box(0.11, 0.05, 0.06), M4(0, 0.005, 0.085), HAIR]]);
    const arm = merge([[box(0.12, 0.29, 0.13), M4(0, -0.135, 0), SHIRT], [box(0.132, 0.05, 0.142), M4(0, -0.255, 0), SHIRT]]), fore = merge([[box(0.1, 0.25, 0.108), M4(0, -0.11, 0), SKIN], [box(0.09, 0.09, 0.1), M4(0, -0.27, 0), SKIN], [box(0.108, 0.07, 0.116), M4(0, -0.18, 0), SOOT]]);   // sleeves rolled, leather cuffs
    out.arm = [arm, arm]; out.fore = [fore, fore];
    out.thigh = merge([[box(0.155, 0.46, 0.175), M4(0, -0.22, 0), TROU]]);
    out.shin = merge([[box(0.15, 0.4, 0.165), M4(0, -0.19, 0), TROU], [box(0.165, 0.12, 0.3), M4(0, -0.42, 0.05), SHOE]]);
    out.apron = skirt(0.2, 0.21, 0.5); out.apronAt = [0, 0.03, 0.15];
  } else if(species === 'untgar'){
    // ---- an Unt'gar from untgar.js: the miner's body without his crystals, his leathers gone black with soot ----
    const G = untgarGeos('miner', ...look), LE = S(['#6b3f2a', '#613825', '#754731']), is = c => LE.some(l => Math.abs(l.r-c.r)+Math.abs(l.g-c.g)+Math.abs(l.b-c.b) < 0.004), sooty = (x, y, z, c) => is(c) ? SOOT[(rr()*3)|0] : true, lit = c => Math.max(c.r, c.g, c.b) > 1;
    out.torso = filter(G.torso, sooty);
    out.head = merge([[cyl(0.143, 0.149, 0.038, 10, true), M4(0, 0.247, -0.008), EMBER]], filter(G.head, (x, y, z, c) => y > 0.24 && lit(c) ? false : sooty(x, y, z, c)));                                                     // an ember-red band round the cap
    out.hips = filter(G.hips, (x, y, z, c) => lit(c) || (z > 0.16 && y < -0.03 && Math.abs(x) < 0.14) ? false : sooty(x, y, z, c));
    out.arm = G.arm.map(a => filter(a, sooty)); out.fore = G.fore.map(a => filter(a, sooty));
    out.thigh = filter(G.leg, (x, y, z, c, i) => i < 42); out.shin = filter(G.leg, (x, y, z, c, i) => i >= 42, R.knee);                                                                                                         // the first 42 triangles of his leg are the trousers, the rest the boot
    out.apron = skirt(0.16, 0.17, 0.29); out.apronAt = [0, 0.0, 0.205];
  } else {
    // ---- an Unt'garoth from untgaroth.js, bare arms and fur mantle, with an apron over the kilt ----
    const G = untgarothGeos(...look);
    out.torso = merge([[box(0.36, 0.44, 0.03, 2, 2, 1), M4(0, 0.38, 0.205, 0.04), SOOT], [box(0.04, 0.3, 0.025), M4(0.15, 0.7, 0.18, -0.35, 0, -0.1), STRAP], [box(0.04, 0.3, 0.025), M4(-0.15, 0.7, 0.18, -0.35, 0, 0.1), STRAP], [box(0.48, 0.05, 0.38), M4(0, 0.15, 0), STRAP],
      [cyl(0.15, 0.2, 0.09, 8), M4(0, 0.83, 0.02, 0.12), EMBER], [cone(0.12, 0.2, 4), M4(0, 0.7, 0.215, Math.PI-0.1, 0, 0, 1, 1, 0.3), EMBER]], filter(G.torso, () => true));
    out.head = G.head; out.arm = [G.arm, G.arm]; out.fore = [G.fore, G.fore];
    out.thigh = filter(G.leg, (x, y, z, c, i) => i < 60); out.shin = filter(G.leg, (x, y, z, c, i) => i >= 60, R.knee);                                                                                                         // the first 60 triangles are the bare thigh and knee
    out.apron = skirt(0.22, 0.27, 0.56); out.apronAt = [0, 0.14, 0.235];
  }
  // ---- tools, built to the human's size: origin at the working end, haft running up +y to the butt ----
  if(!TENDER.cache.tools){
    const T = TENDER.cache.tools = {}, C = TENDER.CART;
    // ash shovel: a broad iron pan with turned-up sides (upper face +z), long ash haft, T grip at 1.5 m
    T.shovel = merge([[box(0.27, 0.32, 0.014), M4(0, 0.16, 0), IRON], [box(0.29, 0.03, 0.01), M4(0, 0.012, 0), EDGE], [box(0.014, 0.3, 0.06), M4(0.135, 0.17, 0.024), IRON], [box(0.014, 0.3, 0.06), M4(-0.135, 0.17, 0.024), IRON], [box(0.27, 0.014, 0.075), M4(0, 0.325, 0.03), IRON],
      [cyl(0.024, 0.03, 0.18, 6), M4(0, 0.4, 0.02, -0.12), IRON], [cyl(0.017, 0.019, 1.06, 6), M4(0, 0.96, 0.012), WOOD], [cyl(0.018, 0.018, 0.15, 6), M4(0, 1.49, 0.012, 0, 0, Math.PI/2), WOOD]]);
    // splitting axe: haft through a wedge head, edge toward -z; origin in the eye of the head
    T.axe = merge([[cyl(0.018, 0.021, 0.92, 6), M4(0, 0.4, 0), WOOD], [cyl(0.026, 0.022, 0.05, 6), M4(0, 0.86, 0), WOOD], [box(0.05, 0.1, 0.13), M4(0, 0, 0.005), IRON], [box(0.034, 0.12, 0.07), M4(0, 0.002, -0.085), IRON], [box(0.014, 0.17, 0.045), M4(0, 0.006, -0.135), EDGE]]);
    // a shovelful of ash, sitting in the pan
    T.scoop = merge([[ico(0.13, 1), M4(0, 0.17, 0.03, 0, 0, 0, 0.92, 1.05, 0.5), ASH], [ico(0.03), M4(0.05, 0.22, 0.08), COAL], [ico(0.025), M4(-0.05, 0.12, 0.085), COAL]]);
    // one split log, along x
    T.log = merge([[cyl(0.075, 0.08, 0.55, 6), M4(0, 0, 0, 0, 0, Math.PI/2), (x, y, z) => Math.abs(x) > 0.27 || z > 0.045 ? SPLIT : BARK]]);
    // flying water and flying ash: a loose cluster of drops, thrown toward +z
    const spray = (n, set, r) => merge(Array.from({length:n}, () => { const a = rr()*6.3, q = Math.sqrt(rr()); return [new THREE.TetrahedronGeometry(r*(0.5+rr())), M4(Math.cos(a)*q*0.22, Math.sin(a)*q*0.15, (rr()-0.5)*0.75, rr()*6, rr()*6, 0, 1, 1, 1.5), set]; }));
    T.splash = spray(46, WATER, 0.055); T.dust = spray(34, ASH.concat(ASH, COAL), 0.04);
    // chopping block, and the billet on it in two halves that fall apart at the blow
    T.block = merge([[cyl(0.24, 0.27, 0.36, 9), M4(0, 0.18, 0), (x, y, z) => y > 0.35 ? SPLIT : BARK], ...Array.from({length:7}, (_, i) => [box(0.05, 0.012, 0.03), M4(Math.cos(i*2.4)*(0.35+0.03*i), 0.008, Math.sin(i*2.4)*(0.33+0.03*i), 0, i), SPLIT])]);
    T.halves = [1, -1].map(s => merge([[new THREE.CylinderGeometry(0.1, 0.1, 0.32, 5, 1, false, s > 0 ? 0 : Math.PI, Math.PI), M4(0, 0.16, 0), (x, y, z) => y > 0.31 || y < 0.01 ? SPLIT : BARK], [box(0.004, 0.32, 0.2), M4(0, 0.16, 0), SPLIT]]));
    // ---- the hand cart: plank box on one axle, two shafts to walk between, prop legs, hooks for the shovel ----
    const c = [], A = C.AXLE, one = a => ({one:a});
    for(let i=0;i<5;i++) c.push([box(0.138, 0.026, 1.04), M4(-0.28+i*0.14, 0.445, 0), one(WOOD)]);
    for(const s of [1, -1]){
      c.push([box(0.024, 0.13, 1.06), M4(s*0.345, 0.53, 0), one(WOOD)], [box(0.024, 0.13, 1.06), M4(s*0.35, 0.675, 0), one(WOOD)], [box(0.71, 0.13, 0.024), M4(0, 0.53, s*0.52), one(WOOD)], [box(0.71, 0.13, 0.024), M4(0, 0.675, s*0.525), one(WOOD)]);
      for(const z of [0.44, 0, -0.44]) c.push([box(0.03, 0.34, 0.05), M4(s*0.372, 0.59, z), one(BARK)]);                                                                              // stakes
      c.push([...strut(V(s*0.31, 0.415, -0.52), V(s*0.33, 0.43, 0.5), 0.028, 6), WOOD], [...strut(V(s*0.33, 0.43, 0.5), V(s*0.36, 0.8, 1.22), 0.026, 6), WOOD], [...strut(V(s*0.36, 0.8, 1.2), V(s*0.36, 0.8, 1.52), 0.024, 6), STRAP]);   // shaft and wrapped grip
      c.push([...strut(V(s*0.3, 0.42, 0.42), V(s*0.3, 0, 0.5), 0.022, 5), WOOD], [box(0.05, 0.07, 0.09), M4(s*0.29, A+0.02, 0), IRON]);                                                    // prop leg, axle block
    }
    c.push([...strut(V(-0.34, 0.5, 0.63), V(0.34, 0.5, 0.63), 0.02, 5), WOOD]);
    for(const z of [0.3, -0.3]) c.push([box(0.075, 0.02, 0.03), M4(-0.41, 0.6, z), IRON], [box(0.016, 0.06, 0.03), M4(-0.445, 0.625, z), IRON]);                                              // hooks
    T.cart = merge(c);
    const w = [[...strut(V(-C.TRACK-0.05, 0, 0), V(C.TRACK+0.05, 0, 0), 0.022, 6), IRON]];
    for(const s of [1, -1]){ w.push([new THREE.TorusGeometry(A-0.028, 0.028, 4, 14), M4(s*C.TRACK, 0, 0, 0, Math.PI/2), (x, y, z) => Math.hypot(y, z) > A-0.022 ? IRON : BARK], [cyl(0.05, 0.05, 0.11, 7), M4(s*C.TRACK, 0, 0, 0, 0, Math.PI/2), BARK]);
      for(let i=0;i<4;i++) w.push([box(0.024, (A-0.03)*2, 0.034), M4(s*C.TRACK, 0, 0, i*Math.PI/4), WOOD]); }
    T.wheels = merge(w);
    // the ash heap: a lumpy mound that fills the box; scaled in height by the load. Origin on the box floor
    const h = new THREE.PlaneGeometry(0.66, 1.01, 7, 9).toNonIndexed(); h.rotateX(-Math.PI/2); const hp = h.attributes.position, n = (x, z) => 0.3*(1-Math.pow(Math.abs(x)/0.36, 2.4)*0.42)*(1-Math.pow(Math.abs(z)/0.55, 2.4)*0.42)+0.025*Math.sin(x*23+z*9)*Math.cos(z*17-x*5)+0.05;
    for(let i=0;i<hp.count;i++) hp.setY(i, n(hp.getX(i), hp.getZ(i)));
    T.ash = merge([[h, null, ASH], ...[[0.1, 0.2], [-0.15, -0.1], [0.02, -0.3], [-0.12, 0.3], [0.18, -0.12]].map(([x, z]) => [ico(0.032), M4(x, n(x, z), z, x*9, z*9), COAL])]);
    // firewood: ten split logs laid lengthways, in the order they go in
    const logs = []; [[4, 0.075], [3, 0.215], [3, 0.35]].forEach(([k, y], row) => { for(let i=0;i<k;i++) logs.push([cyl(0.072, 0.076, 0.86+rr()*0.1, 6), M4((i-(k-1)/2)*0.16, y, (rr()-0.5)*0.05, Math.PI/2, rr()*3, 0), (x, yy, z) => Math.abs(z) > 0.42 ? SPLIT : (rr() < 0.3 ? SPLIT : BARK)]); });
    T.wood = merge(logs);
  }
  out.tools = TENDER.cache.tools; return TENDER.cache[key] = out;
}
function buildTender(seed, species, height){
  species = TENDER.RIG[species] ? species : 'human'; seed = seed === undefined ? 1 : seed;
  const rnd = mulberry((seed || 1)*5281+37), R = TENDER.RIG[species], O = () => new THREE.Group(), r = [rnd(), rnd(), rnd(), rnd(), rnd(), rnd(), rnd()];
  let look, base, shx = R.sh[0], variant;
  if(species === 'human'){ look = [seed === 1 ? 0 : (r[0]*3)|0]; base = 1.8; height = height || 1.8; variant = ['brown', 'grey', 'red'][look[0]]+' hair and beard'; }
  else if(species === 'untgar'){ const wo = r[3] < 0.5 ? 1 : 0; look = [[0, 1, 1, 2, 3, 3, 4][(r[0]*7)|0], [0, 0, 1, 2, 2, 5, 5][(r[1]*7)|0], (r[2]*2)|0, wo]; base = UNTGAR.BASE; height = height || 1.22+r[4]*0.3; if(wo) shx = 0.285; variant = (wo ? 'woman' : 'man')+', '+UNTGAR.SKINS[look[0]]+' skin, '+UNTGAR.HAIRS[look[1]]+' hair'; }
  else { look = [(r[0]*4)|0, (r[1]*3)|0, (r[2]*3)|0, (r[3]*3)|0, r[4] < 0.45 ? 1 : 0, r[5] < 0.5 ? 1 : 0]; base = UNTGAROTH.BASE; height = height || 2.13+r[6]*0.92; variant = ['ashen grey', 'earth brown', 'icy blue', 'slate'][look[0]]+' skin, '+['black', 'brown', 'grey'][look[1]]+' hair'; }
  const geo = tenderGeos(species, look), T = geo.tools, sc = height/base, u = R.u, g = O(), pv = O(), torso = O(), head = O(), apron = O();
  const mk = (ge, p, rec) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.receiveShadow = !!rec; p.add(m); return m; };
  g.scale.setScalar(sc); g.add(pv);
  torso.position.y = R.hip+R.waist; torso.rotation.order = 'YXZ'; mk(geo.torso, torso); pv.add(torso);
  if(geo.hips) mk(geo.hips, pv).position.y = R.hip;
  head.position.set(...R.head); head.rotation.order = 'YXZ'; mk(geo.head, head); if(species === 'untgar') head.scale.setScalar(1.08); torso.add(head);
  apron.position.set(geo.apronAt[0], R.hip+geo.apronAt[1], geo.apronAt[2]); mk(geo.apron, apron); pv.add(apron);
  const arms = [], fore = [], hands = [], legs = [], shins = [];
  [1, -1].forEach((s, i) => {
    const a = O(), f = O(), h = O(); a.rotation.order = 'YXZ'; a.position.set(s*shx, R.sh[1], R.sh[2]); mk(geo.arm[i], a); f.position.y = -R.arm; mk(geo.fore[i], f); h.position.y = -R.arm; f.add(h); a.add(f); torso.add(a); arms.push(a); fore.push(f); hands.push(h);
    const l = O(), n = O(); l.position.set(s*R.legX, R.hip, 0); mk(geo.thigh, l); n.position.y = -R.knee; mk(geo.shin, n); l.add(n); pv.add(l); legs.push(l); shins.push(n);
  });
  // tools: each sits in the frame of the body and is placed by the pose, then the fists reach for it
  const tool = (ge, p) => { const o = O(); o.scale.setScalar(u); mk(ge, o); (p || pv).add(o); return o; };
  const shovel = tool(T.shovel), axe = tool(T.axe), log = tool(T.log), fly = tool(T.splash), scoop = mk(T.scoop, shovel);
  const slung = O(); slung.position.set(-0.24*u, R.sh[1]+0.08*u, R.back); { const Y = new THREE.Vector3(0.5, -0.866, 0), Z = new THREE.Vector3(0.866, 0.5, 0); slung.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(Y, Z), Y, Z)); } torso.add(slung);
  // the bucket keeps its real size whoever carries it
  const pail = buildBucket(seed); pail.g.scale.setScalar(1/sc); pv.add(pail.g);
  const block = O(); block.scale.setScalar(u); mk(T.block, block, true); block.position.z = TENDER.BLOCK*u; const halves = T.halves.map(h => { const o = O(); o.position.y = 0.36; mk(h, o, true); block.add(o); return o; }); g.add(block);
  // ---- the cart: a separate group for the game to place ----
  const K = TENDER.CART, cart = O(), tilt = O(), wheels = O(), rack = O(); cart.scale.setScalar(R.cart*(species === 'human' ? sc : height/(species === 'untgar' ? 1.37 : 2.74)));
  tilt.position.y = K.AXLE; cart.add(tilt); mk(T.cart, tilt, true).position.y = -K.AXLE; mk(T.wheels, wheels, true); cart.add(wheels); wheels.position.y = K.AXLE;
  const ash = mk(T.ash, tilt, true), wg = new THREE.BufferGeometry(); for(const n of ['position', 'normal', 'color']) wg.setAttribute(n, T.wood.attributes[n]); wg.userData.shared = true; const wood = mk(wg, tilt, true);
  ash.position.y = wood.position.y = 0.46-K.AXLE;
  rack.position.set(-0.41, 0.63-K.AXLE, -0.72); rack.rotation.set(Math.PI/2, -Math.PI/2, 0); tilt.add(rack);
  Object.assign(cart, {tilt, wheels, rack, ash:0, wood:0,
    setAsh(v){ cart.ash = v = Math.max(0, Math.min(1, v)); ash.visible = v > 0.01; ash.scale.y = Math.max(0.01, v); },                                         // 0 empty, 1 heaped
    setWood(v){ cart.wood = v = Math.max(0, Math.min(1, v)); const n = Math.round(v*K.LOGS); wood.visible = n > 0; wg.setDrawRange(0, n*72); }});               // 0 empty, 1 ten logs
  cart.setAsh(0); cart.setWood(0);
  const cs = cart.scale.x, S = u*sc, P = TENDER.PARK, pr = Math.max(P.r*S, 0.62*cs+0.3*sc);
  const m = {g, pv, torso, head, apron, arms, fore, hands, legs, shins, shovel, scoop, axe, log, fly, slung, pail, block, halves, cart, extra:[cart], geo, seed, species, height, scale:sc, variant, seat:TENDER.SEAT, phase:0,
    hitch:K.GRIP[2]*cs,                                                          // pulling: the cart's origin goes this far behind the figure's, same yaw
    park:{x:Math.sin(P.az)*pr, z:Math.cos(P.az)*pr, yaw:P.az-Math.PI/2},         // working from the cart: where it stands in the figure's frame, and its yaw
    k:{ph:0, amt:0, sw:0.3, hz:1, dead:0, clk:0, pose:null, v:null, shx, pr:pr/S, rim:K.RIM*cs/S, lift:0}};
  m.speed = p => { const q = TENDER.GAIT[p]; return q ? 4*R.hip*Math.sin(q[0])*q[1]*sc : 0; };
  return m;
}
function poseTender(m, pose, t, dt){
  const W = TENDER, R = W.RIG[m.species], u = R.u, k = m.k, sc = m.scale, V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI;
  if(k.pose !== pose){ k.clk = 0; k.pose = pose; } else k.clk += dt;
  const job = W.WORK[pose], f = m.phase = job ? (k.clk % job.cycle)/job.cycle : 0;
  const ease = x => { x = Math.max(0, Math.min(1, x)); return x*x*(3-2*x); };
  const keys = K => { let i = 0; while(i < K.length-2 && f > K[i+1][0]) i++; const a = K[i], b = K[i+1], q = ease((f-a[0])/(b[0]-a[0])); return a.slice(1).map((v, j) => v+(b[j+1]-v)*q); };
  const gait = W.GAIT[pose]; k.amt += ((gait ? 1 : 0)-k.amt)*Math.min(1, dt*6); if(gait){ k.sw = gait[0]; k.hz = gait[1]; } k.ph += dt*k.hz*PI*2*k.amt;
  const s1 = Math.sin(k.ph), c1 = Math.cos(k.ph), A = k.sw*k.amt, br = Math.sin(t*1.2);
  k.dead = pose === 'dead' ? Math.min(1, k.dead+dt/0.8) : Math.max(0, k.dead-dt*1.5); const fall = k.dead*k.dead;
  // every value the pose asks for. Lengths are in the human's metres; the figure's own size is applied at the end.
  // a: arm swing [x, z] and elbow, left and right; h: thigh, n: knee; tool: az round from straight ahead, r out, y up, p pitch of the haft, roll; sL, sR: where on the haft each fist closes
  const w = {bend:0.03, twist:s1*0.07*k.amt, sway:0, hx:0, hy:gait ? 0 : Math.sin(t*0.45)*0.3, aLx:-0.8*A*s1+0.03, aLz:0.09, fL:-0.2, aRx:0.8*A*s1+0.03, aRz:-0.09, fR:-0.2,
    hL:A*s1, nL:0.9*A*Math.max(0, c1*-1)+0.02, hR:-A*s1, nR:0.9*A*Math.max(0, c1)+0.02, spread:0.03, az:0, r:0.6, y:0.8, p:0.5, roll:0, sL:0.9, sR:1.4, tilt:0};
  if(m.species !== 'human'){ w.aLz = 0.2; w.aRz = -0.2; w.spread = 0.065; }
  let use = null, rate = 8, both = 1, right = 0;                                // use: which thing is in hand; both: fists on it
  const stance = (dn, sp) => Object.assign(w, {hL:-0.3-dn, nL:0.3+dn*1.5, hR:0.18-dn*0.55, nR:0.12+dn*1.1, spread:sp || 0.12});          // left foot forward, knees giving by dn
  const PA = W.PARK.az, RIM = k.rim, CR = k.pr-0.08;
  if(pose === 'stand'){ w.aLx += br*0.03; w.aRx -= br*0.03; }
  if(pose === 'pull'){ w.bend = 0.14; w.twist = s1*0.03; use = 'cart'; }
  if(pose === 'water'){ use = 'pail'; both = 0; right = 1; w.sway = -0.05; w.aLz += 0.25; }
  if(pose === 'shovel'){
    // drive the pan into the ash in front, lift it level, swing to the cart on the right, tip it in
    let dn; [w.az, w.r, w.y, w.p, w.roll, w.bend, w.twist, dn] = keys([[0, 0, 0.95, 0.4, 0.7, 0, 0.5, 0, 0.1], [0.18, 0, 1.12, 0.05, 0.66, 0, 0.85, 0.1, 0.3], [0.3, 0, 1.3, 0.05, 0.55, 0, 0.95, 0.1, 0.35], [0.46, -0.15, 1.12, 0.62, 0.3, 0, 0.5, -0.1, 0.15],
      [0.66, PA, CR, RIM+0.2, 0.22, 0, 0.3, -0.75, 0.05], [0.76, PA, CR, RIM+0.22, 0.25, -1.9, 0.32, -0.8, 0.05], [0.85, PA, CR, RIM+0.24, 0.25, -1.9, 0.3, -0.75, 0.05], [1, 0, 0.95, 0.4, 0.7, 0, 0.5, 0, 0.1]]);
    stance(dn); use = 'shovel'; rate = 16;
  }
  if(pose === 'spread'){
    // take ash from the cart, turn, and cast it low and wide over the garden bed
    let dn; [w.az, w.r, w.y, w.p, w.roll, w.bend, w.twist, dn] = keys([[0, PA*0.6, 1.0, RIM+0.25, 0.4, 0, 0.25, -0.5, 0.05], [0.14, PA, CR-0.1, RIM+0.12, 0.6, 0, 0.35, -0.8, 0.05], [0.24, PA, CR+0.05, RIM+0.02, 0.45, 0, 0.45, -0.8, 0.1], [0.36, PA, CR-0.05, RIM+0.28, 0.2, 0, 0.25, -0.75, 0.05],
      [0.52, -0.35, 1.0, 0.75, 0.25, 0, 0.35, -0.35, 0.12], [0.64, 0.35, 1.25, 0.62, 0.3, 0.9, 0.5, 0.25, 0.2], [0.76, 0.55, 1.2, 0.68, 0.3, 1.2, 0.45, 0.35, 0.18], [1, PA*0.6, 1.0, RIM+0.25, 0.4, 0, 0.25, -0.5, 0.05]]);
    stance(dn); use = 'shovel'; rate = 16;
  }
  if(pose === 'chop'){
    // axe up over the head, down through the billet, a breath, and the next
    let dn; const H = job.hit; [w.r, w.y, w.p, w.sR, w.bend, dn] = keys([[0, 0.24, 0.98, 0.15, 0.66, 0.42, 0.12], [0.16, 0.3, 1.0, -0.5, 0.4, 0.2, 0.05], [H-0.14, 0.2, 1.82, -2.25, 0.62, -0.14, 0], [H, 0.23, 0.93, 0.12, 0.66, 0.62, 0.25], [H+0.16, 0.23, 0.93, 0.12, 0.66, 0.62, 0.25], [1, 0.24, 0.98, 0.15, 0.66, 0.42, 0.12]]);
    w.sL = 0.8; stance(dn, 0.16); w.hL = -0.12-dn; w.nL = 0.12+dn*1.6; w.hR = 0.05-dn; w.nR = 0.1+dn*1.6; use = 'axe'; rate = f > H-0.14 && f < H+0.05 ? 45 : 14; w.hy = 0;
  }
  if(pose === 'load' || pose === 'stoke'){
    // one log at a time: load lifts it off the pile in front and lays it in the cart; stoke takes it from the cart and tosses it on the fire
    let dn; [w.az, w.r, w.y, w.bend, w.twist, dn] = keys(pose === 'load' ? [[0, 0, 0.5, 0.75, 0.35, 0, 0.1], [0.2, 0, 0.62, 0.34, 1.2, 0, 0.75], [0.28, 0, 0.62, 0.34, 1.2, 0, 0.75], [0.48, 0, 0.42, 0.95, 0.12, 0, 0.05], [0.7, PA, 0.72, RIM+0.22, 0.5, -0.95, 0.05], [0.8, PA, 0.76, RIM+0.1, 0.62, -0.98, 0.1], [1, 0, 0.5, 0.75, 0.35, 0, 0.1]]
      : [[0, PA*0.5, 0.5, 1.0, 0.2, -0.4, 0.05], [0.2, PA, 0.76, RIM+0.1, 0.62, -0.98, 0.1], [0.28, PA, 0.76, RIM+0.1, 0.62, -0.98, 0.1], [0.42, PA, 0.6, RIM+0.32, 0.25, -0.8, 0.05], [0.58, 0, 0.42, 0.98, 0.1, 0, 0.05], [0.7, 0, 0.36, 0.8, 0.25, 0, 0.2], [0.8, 0, 0.62, 1.25, 0.05, 0, 0.0], [0.87, 0, 0.6, 1.3, 0.05, 0, 0.0], [1, PA*0.5, 0.5, 1.0, 0.2, -0.4, 0.05]]);
    stance(dn); use = 'log'; rate = 16;
  }
  if(pose === 'douse'){
    // both hands on the bucket: swing it back low, then up and out so the water leaves in one sheet
    let dn; [w.r, w.y, w.tilt, w.bend, w.twist, dn] = keys([[0, 0.4, 0.72, 0, 0.12, 0, 0.05], [0.32, 0.36, 0.6, -0.3, 0.3, -0.35, 0.22], [0.48, 0.58, 1.0, 1.35, 0.15, 0.1, 0.02], [0.72, 0.56, 0.98, 1.7, 0.2, 0.1, 0.05], [1, 0.4, 0.72, 0, 0.12, 0, 0.05]]);
    stance(dn); use = 'pail'; rate = 18; w.hy = 0;
  }
  let sit = 0, warm = 0;
  if(pose === 'sit'){
    // on the bench, hands on the knees; every so often leaning in to warm them at the fire
    const c = k.clk % 11; warm = ease((c-5)/0.9)*ease((10-c)/0.9); sit = 1; use = 'knees'; rate = 6;
    const hy = m.seat/sc+R.thigh, low = R.hip-R.knee, ca = Math.max(-0.35, Math.min(0.22, (hy-low)/R.knee)), a = Math.acos(ca), dangle = hy-R.knee*ca-low > 0.03 ? 1 : 0;
    Object.assign(w, {bend:0.1+0.2*warm+br*0.012, hy:Math.sin(t*0.4)*0.25*(1-warm), hx:0.1, hL:-a, hR:-a, nL:a-0.06+dangle*0.16*Math.sin(t*1.7), nR:a+0.02-dangle*0.16*Math.sin(t*1.7), spread:0.09});
    k.sitY = hy-R.hip;
  }
  if(pose === 'dead') Object.assign(w, {bend:0, twist:0, hx:0.05, hy:0.5, aLx:-0.05, aLz:1.1, aRx:-0.05, aRz:-1.2, fL:-0.25, fR:-0.15, hL:0, hR:0, nL:0, nR:0, spread:0.13});
  // ---- ease toward it ----
  const e = Math.min(1, dt*rate), fresh = k.use !== use; if(!k.v) k.v = Object.assign({ikL:0, ikR:0, sit:0, warm:0}, w); const v = k.v;
  for(const n in w){ if(fresh && ['az', 'r', 'y', 'p', 'roll', 'sL', 'sR', 'tilt'].includes(n)) v[n] = w[n]; else v[n] += (w[n]-v[n])*e; }                   // a tool just taken up starts where it is wanted
  k.use = use; const on = use ? 1 : 0; v.ikL += ((on && both ? 1 : 0)-v.ikL)*Math.min(1, e*1.4); v.ikR += ((on || right ? 1 : 0)-v.ikR)*Math.min(1, e*1.4); v.sit += (sit-v.sit)*e; v.warm += (warm-v.warm)*e;
  if(v.ikL > 0.97) v.ikL = 1; if(v.ikR > 0.97) v.ikR = 1;
  m.torso.rotation.set(v.bend, v.twist, v.sway); m.head.rotation.set(v.hx-v.bend*0.55, v.hy-(job ? v.twist*0.2 : 0), 0);
  m.arms.forEach((a, i) => a.position.set((i ? -1 : 1)*k.shx, R.sh[1], R.sh[2]));
  m.arms[0].rotation.set(v.aLx, 0, v.aLz); m.arms[1].rotation.set(v.aRx, 0, v.aRz); m.fore[0].rotation.x = v.fL; m.fore[1].rotation.x = v.fR;
  // ---- legs, then set the body so the lowest heel or toe just touches ----
  [[v.hL, v.nL, 1], [v.hR, v.nR, -1]].forEach(([h, n, s], i) => { m.legs[i].rotation.set(h, 0, s*v.spread); m.shins[i].rotation.x = n; });
  const low = (h, n) => { const a = h+n, L = R.hip-R.knee, z = Math.abs(v.spread), y = -R.knee*Math.cos(h)-L*Math.cos(a); return Math.min(y-R.sole[0]*Math.sin(a), y-R.sole[1]*Math.sin(a))*Math.cos(z)-R.sole[2]*Math.sin(z); };
  const standY = -R.hip-Math.min(low(v.hL, v.nL), low(v.hR, v.nR)), bodyY = standY+((k.sitY || 0)-standY)*v.sit;
  m.pv.rotation.x = -PI/2*fall; m.pv.position.y = bodyY*(1-fall)+R.lie*fall;
  // the apron hangs plumb, or lies over whichever thigh is further forward
  const lift = Math.min(v.hL, v.hR, 0); m.apron.rotation.x = lift < -1 ? lift+0.08 : Math.min(-0.04, lift*0.95-0.02);
  m.apron.position.y = R.hip+m.geo.apronAt[1]+(lift < -1 ? R.thigh*1.25-m.geo.apronAt[1] : 0)*v.sit; m.apron.position.z = m.geo.apronAt[2]*(1-0.5*v.sit);
  // ---- things in hand: placed in the body's frame, on the ground's terms (y is height above the ground) ----
  const Y0 = m.pv.position.y, at = (r, az, y) => V(Math.sin(az)*r*u, y*u-Y0, Math.cos(az)*r*u), grips = [null, null];
  m.shovel.visible = true; m.scoop.visible = false; m.log.visible = false; m.fly.visible = false; m.block.visible = pose === 'chop'; m.pail.g.visible = use === 'pail';
  const put = (o, pt, s0) => { const d = V(-Math.sin(v.az)*Math.cos(v.p), Math.sin(v.p), -Math.cos(v.az)*Math.cos(v.p)), X = V(Math.cos(v.az), 0, -Math.sin(v.az)), Z = V().crossVectors(X, d);     // haft up +y, upper face +z
    o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, d, Z)).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), v.roll)); o.position.copy(pt).addScaledVector(d, -s0*u); o.scale.setScalar(u);
    grips[0] = o.position.clone().addScaledVector(d, v.sL*u); grips[1] = o.position.clone().addScaledVector(d, v.sR*u); };
  // within reach: how far a point is beyond the arm (negative: comfortably inside). A fist slides along a haft, and a load is drawn in, rather than let go
  m.torso.updateMatrix(); const inv = m.torso.matrix.clone().invert(), beyond = (i, p) => p.clone().applyMatrix4(inv).sub(m.arms[i].position).length()-R.arm*1.96-0.09*u;
  const slide = o => { const d = V(0, 1, 0).applyQuaternion(o.quaternion); for(const i of [0, 1]){ const st = beyond(i, grips[i].clone().addScaledVector(d, 0.02*u)) < beyond(i, grips[i]) ? 0.02*u : -0.02*u; for(let n=0;n<20 && beyond(i, grips[i]) > 0;n++) grips[i].addScaledVector(d, st); } };
  const drawIn = (c, off) => { for(let n=0;n<4;n++) for(const i of [0, 1]){ const b = beyond(i, off(i).add(c)); if(b > 0) c.add(m.arms[i].position.clone().applyMatrix4(m.torso.matrix).sub(off(i).add(c)).normalize().multiplyScalar(b)); } return c; };
  const home = (o, parent) => { if(o.parent !== parent) parent.add(o); };
  if(use === 'shovel'){ home(m.shovel, m.pv); put(m.shovel, at(v.r, v.az, v.y), 0); slide(m.shovel); m.scoop.visible = f > job.take && f < job.give; }
  else { home(m.shovel, m.cart.rack); m.shovel.position.set(0, 0, 0); m.shovel.quaternion.set(0, 0, 0, 1); m.shovel.scale.setScalar(u*sc/m.cart.scale.x); }
  if(use === 'axe'){ home(m.axe, m.pv); put(m.axe, at(v.r, 0, v.y), 0.8); slide(m.axe); }
  else if(pose === 'dead' && fall > 0.3){ home(m.axe, m.g); m.axe.position.set(-0.75*u, 0.03*u, -0.5*u); m.axe.rotation.set(0, 0.5, PI/2, 'YXZ'); }
  else { home(m.axe, m.slung); m.axe.position.set(0, 0, 0); m.axe.rotation.set(0, 0, 0); }
  // flight of whatever was thrown: from a point, at a speed (human's metres), turning as it goes
  const fling = (o, r, az, y, vf, vy, q, flat) => { const h = Math.max(0.02, y+vy*q-4.9*q*q); o.position.copy(at(r+vf*q, az, h)); o.rotation.set(flat ? -q*5 : Math.atan2(9.8*q-vy, vf)*0.8, az, 0, 'YXZ'); o.visible = true; };
  if(use === 'log'){ const given = f > job.give, held = f > job.take && !given; m.log.visible = held || (f <= job.take && pose === 'load' && f > 0.02);
    const X = V(Math.cos(v.az), 0, -Math.sin(v.az)), c = drawIn(at(v.r, v.az, v.y), i => X.clone().multiplyScalar((i ? -0.19 : 0.19)*u));
    m.log.position.copy(c); m.log.rotation.set(0, v.az, 0); if(pose === 'load' && f <= job.take) m.log.position.copy(at(0.62, 0, 0.34));
    [1, -1].forEach((s, i) => grips[i] = c.clone().addScaledVector(X, s*0.19*u));
    if(given && pose === 'stoke' && f < job.land) fling(m.log, 0.62, 0, 1.25, 3.0, 1.6, (f-job.give)*job.cycle, true); }
  if(use === 'cart'){ const C = W.CART, cs = m.cart.scale.x/sc, y = (C.AXLE+(C.GRIP[1]-C.AXLE)+C.GRIP[2]*0.05)*cs-Y0; [1, -1].forEach((s, i) => grips[i] = V(s*C.GRIP[0]*cs, y, 0)); }
  if(use === 'knees'){ const a = -v.hL; [1, -1].forEach((s, i) => { const kn = V(s*(R.legX+0.02), R.hip-R.knee*0.8*Math.cos(a)+R.thigh+0.06*u, R.knee*0.8*Math.sin(a)); grips[i] = kn.lerp(V(s*0.13*u, R.hip+0.36*u, R.knee+0.12*u), v.warm); }); }
  // ---- two-bone reach: a fist on a point, elbow bent back and out; the shoulder rolls forward for a long reach ----
  k.miss = [0, 0];                                                               // how far short each fist fell, m before scaling (for checking)
  const reach = (i, p0, amt) => {
    if(!p0 || amt < 0.002) return; const a = m.arms[i], fo = m.fore[i], L = R.arm, p = p0.clone().applyMatrix4(inv), d = p.clone().sub(a.position), over = d.length()-L*1.97;
    if(over > 0) a.position.addScaledVector(d.clone().normalize(), Math.min(0.1*u, over)*amt);
    d.copy(p).sub(a.position); k.miss[i] = Math.max(0, d.length()-L*2); const D = Math.max(0.12*u, Math.min(L*1.995, d.length())), b = 2*Math.acos(D/(2*L)); d.normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, -Math.cos(b/2), Math.sin(b/2)), d); q.premultiply(new THREE.Quaternion().setFromAxisAngle(d, i ? 0.5 : -0.5));
    a.quaternion.slerp(q, amt); fo.rotation.x += (-b-fo.rotation.x)*amt; };
  if(use === 'pail'){
    const B = m.pail, H = 0.405/sc; poseBucket(B, 'fullup', t, dt);
    if(pose === 'water'){ const x = -(R.sh[0]+0.08*u), y = Math.max(H+0.07, R.hip+R.sh[1]-R.arm*1.85); grips[1] = V(x, y-Y0, 0.06*u); B.g.position.copy(grips[1]); B.g.position.y -= H; B.g.rotation.set(0.05*s1, PI/2, 0, 'YXZ'); }
    else { B.g.rotation.set(v.tilt, 0, 0); const off = i => V((i ? -0.16 : 0.16)/sc, 0.15/sc, 0).applyQuaternion(B.g.quaternion), c = drawIn(at(v.r, 0, v.y), off); B.g.position.copy(c); B.water.visible = f < job.throw; if(v.tilt > 0.3) B.handle.rotation.x = -1.6; else B.handle.rotation.x = 2.2;
      grips[0] = off(0).add(c); grips[1] = off(1).add(c); }
  }
  reach(0, grips[0], v.ikL); reach(1, grips[1], v.ikR);
  const T = m.geo.tools, spray = (ge, r, az, y, vf, vy, s0, s, dur) => { const q = (f-s0)*job.cycle; if(q < 0 || q > dur) return; const o = m.fly.children[0]; o.geometry = ge; fling(m.fly, r, az, y, vf, vy, q); m.fly.scale.setScalar(u*s*(0.55+0.9*q/dur)); };
  if(pose === 'douse') spray(T.splash, 0.75, 0, 1.15, 3.4, 1.5, job.throw, 1.25, 0.62);
  if(pose === 'spread') spray(T.dust, 1.35, 0.35, 0.65, 2.2, 0.5, job.give, 1.2, 0.42);
  if(pose === 'shovel') spray(T.dust, CR, PA, RIM+0.15, 0, 0, job.give, 0.45, 0.14);
  // the billet: whole until the blow, then the halves fall outward; a fresh one stands there for the next cycle
  if(pose === 'chop'){ const q = Math.max(0, (f-job.hit)*job.cycle), a = Math.min(1.5, 7*q*q+q*0.8), gone = f > 0.94; m.halves.forEach((h, i) => { const s = i ? -1 : 1; h.visible = !gone; h.rotation.z = -s*a; h.position.set(s*Math.min(0.32, q*0.8), Math.max(0.02+(a > 1.4 ? 0.02 : 0), 0.36-Math.max(0, q-0.12)*Math.max(0, q-0.12)*9), 0); }); }
  // ---- cart: shafts up off the prop legs while pulled, wheels turning with the walk ----
  k.lift += ((pose === 'pull' ? 0.05 : 0)-k.lift)*Math.min(1, dt*6); m.cart.tilt.rotation.x = -k.lift;
  if(pose === 'pull') m.cart.wheels.rotation.x += dt*m.speed('pull')/(W.CART.AXLE*m.cart.scale.x)*k.amt;
}
