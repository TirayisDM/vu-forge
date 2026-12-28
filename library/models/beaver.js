// ===== MODEL: beaver =====
// A beaver, the animal that changes the land: it fells trees, hauls branches, builds dams and lodges, swims, slaps its tail and dives. Size at the default length: 1.27 m (4.2 ft) nose to tail tip, 0.40 m (1.3 ft) tall on all fours, about 0.75 m (2.5 ft) sitting up, 0.36 m (1.2 ft) across. Meshes: 10, plus one for what it carries and one for the water it throws up. Triangles: 1,268 (1,480 with a branch, about 1,770 with a splash).
// Pivots: rt (the hips; lifts, pitches and rolls the whole animal), pv (inside rt, the hips again: sits the body up while the legs and tail stay down), head (base of the skull, in pv), tail (tail root, in rt), blade (start of the flat tail, in tail),
//         arms[0..1] (shoulders, left and right, in pv), legs[0..1] (hips, left and right, in rt), feet[0..1] (ankles, in legs), mouth (what it holds in its teeth, in head), paws (what it holds in its arms, in pv).
// Poses: stand, walk, run, sit, gnaw, drag, carry, place, pack, eat, sleep, dead, float, swim, tow, slap, dive, under, surface. The last seven are in the water, where y = 0 is its surface.
// Extra groups: none (the splash and the wake are inside g). The gnawed tree, the dam and the lodge are in beaver-works.js.
const BEAVER = {
  LENGTH:1.27, HIP:[0, 0.2, -0.16], HEAD:[0, 0.035, 0.42], TAIL:[0, -0.075, -0.17], BLADE:[0, 0, -0.13], SHOULDER:[0.1, -0.045, 0.31], LEG:[0.115, 0, 0.02], ANKLE:0.165, SOLE:0.035,   // m, at the default length
  MOUTH:[0, -0.05, 0.2],                                                       // the front teeth, in the head's space
  WALK:0.5, RUN:1.6, DRAG:0.35, CARRY:0.35, SWIM:0.8, TOW:0.55, UNDER:1.0, DIVE:0.6,   // m/s each gait is drawn for, at the default length; m.speed(pose) gives it for this beaver
  DEPTH:1.0,                                                                   // m below the surface that dive goes to and under swims at; set m.depth to the pond's own (0.45 or more hides it)
  FLOAT:0.35,                                                                  // m of water it needs to swim
  GNAW:{reach:0.34, y:0.42},                                                   // where its teeth meet the bark: this far in front of it and this high, so stand it at reach + the trunk's radius from the tree's middle
  WORK:{gnaw:{cycle:3.2}, place:{cycle:2.6, let:0.62}, pack:{cycle:1.6}, slap:{cycle:3.2, hit:0.3, down:0.62}, dive:{cycle:1.8, down:0.7}, surface:{cycle:1.2}},   // seconds a round takes; the part of it at which the branch is let go, the tail hits the water, the beaver is out of sight
  cache:{},
  COATS:['chestnut', 'dark brown', 'golden brown', 'near black']
};
function beaverGeos(coat){
  coat = coat || 0; if(BEAVER.cache[coat]) return BEAVER.cache[coat];
  const S = a => a.map(col), rr = mulberry(6101+coat*97);
  const C = [
    {back:['#5f3b25', '#68422a', '#563521', '#70492f'], belly:['#85603f', '#8e6846', '#7b5839'], face:['#6f482e', '#785035']},
    {back:['#48301f', '#503624', '#402a1b', '#593d29'], belly:['#6b4e37', '#74563e', '#634732'], face:['#573b27', '#5f422c']},
    {back:['#96683a', '#a07141', '#8b5f34', '#aa7b49'], belly:['#b8905f', '#c09968', '#ae8656'], face:['#a87a49', '#b18351']},
    {back:['#2f2723', '#362d28', '#28211d', '#3e342e'], belly:['#51443a', '#594b40', '#493d34'], face:['#3d332c', '#453a32']}
  ][coat];
  const BACK = S(C.back), BELLY = S(C.belly), FACE = S(C.face), SKIN = S(['#3a3431', '#423b37', '#332e2b']), SCALE = S(['#4a4442', '#3b3634', '#544d4a', '#423c3a']), EDGE = S(['#2f2b29', '#35302e']);
  const DARK = S(['#15110f']), TOOTH = S(['#e07a24', '#d56f1d']), PAD = S(['#a88a6c', '#b09274']), BARK = S(['#7a6a55', '#6d5d49', '#87765f']), PALE = S(['#e3cd9c', '#d8c08c', '#ecd9ae']), LEAF = S(['#7f9f4b', '#91b157', '#6f9040', '#a3bd62']);
  const MUD = S(['#5b4632', '#64503a', '#523e2c', '#6d5842']), FOAM = S(['#f2f7f8', '#dfecef', '#ffffff', '#cfe1e6']);
  const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
  const merge = parts => {                                                     // each part: [geometry, matrix, colours or a function (x, y, z) => colours]
    const pos = [], cl = [];
    for(const [g0, m, pick] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const P = g.attributes.position;
      for(let i=0;i<P.count;i+=3){
        const set = typeof pick === 'function' ? pick((P.getX(i)+P.getX(i+1)+P.getX(i+2))/3, (P.getY(i)+P.getY(i+1)+P.getY(i+2))/3, (P.getZ(i)+P.getZ(i+1)+P.getZ(i+2))/3) : pick, c = set[(rr()*set.length)|0];
        for(let k=0;k<3;k++){ pos.push(P.getX(i+k), P.getY(i+k), P.getZ(i+k)); cl.push(c.r, c.g, c.b); }
      }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); out.userData.shared = true; return out;
  };
  const ico = (r, d) => new THREE.IcosahedronGeometry(r, d), box = (a, b, c) => new THREE.BoxGeometry(a, b, c), cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n);
  const rod = (a, b, r0, r1, n) => {                                           // a round stick from a to b
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
    return [cyl(r1, r0, len, n || 5), new THREE.Matrix4().compose(A.add(B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1))];
  };
  const fur = (x, y, z) => y < -0.075 ? BELLY : BACK, out = {};
  // ---- body: origin at the hips. The rump is round about the hips, so it can sit up without showing a seam ----
  out.body = merge([
    [ico(0.185, 1), M4(0, 0.005, 0, 0, 0, 0, 0.97, 0.98, 1.06), fur],          // the heavy rump
    [ico(0.18, 1), M4(0, 0.0, 0.14, 0.1, 0, 0, 0.95, 0.96, 1.3), fur],         // the humped back
    [ico(0.14, 1), M4(0, -0.01, 0.3, 0.12, 0, 0, 0.98, 0.98, 1.15), fur]       // chest and thick neck
  ]);
  // ---- head: origin at the base of the skull; nose toward +z ----
  const headGeo = shut => merge([
    [ico(0.105, 1), M4(0, 0.02, 0.055, 0, 0, 0, 1, 0.95, 1.12), (x, y) => y < -0.02 ? FACE : BACK],
    [ico(0.07, 1), M4(0, -0.008, 0.145, 0, 0, 0, 1.0, 0.86, 1.0), (x, y, z) => z > 0.17 ? PAD : FACE],   // the blunt muzzle
    [box(0.056, 0.036, 0.026), M4(0, 0.024, 0.208, -0.25), DARK],              // nose
    [box(0.016, 0.034, 0.014), M4(0.009, -0.05, 0.199), TOOTH], [box(0.016, 0.034, 0.014), M4(-0.009, -0.05, 0.199), TOOTH],   // the orange front teeth
    [box(0.062, 0.028, 0.09), M4(0, -0.074, 0.135, -0.08), FACE],              // lower jaw
    ...[1, -1].map(k => [box(0.02, shut ? 0.007 : 0.024, 0.026), M4(k*0.09, shut ? 0.04 : 0.048, 0.105), DARK]),
    [ico(0.033, 0), M4(0.078, 0.098, 0.015, 0, 0, 0, 0.7, 1, 1), SKIN], [ico(0.033, 0), M4(-0.078, 0.098, 0.015, 0, 0, 0, 0.7, 1, 1), SKIN]   // small round ears
  ]);
  out.head = headGeo(false); out.headShut = headGeo(true);                     // headShut: eyes closed, for sleep and dead
  // ---- tail: a short furry root, then the broad flat paddle, scaly and a little darker at its rim ----
  out.tail = merge([[cyl(0.052, 0.1, 0.17, 7), M4(0, 0, -0.06, -Math.PI/2, 0, 0, 1, 1, 0.72), BACK]]);
  const bl = new THREE.BoxGeometry(1, 0.026, 0.33, 4, 1, 8), BP = bl.attributes.position, wide = u => u < 0.12 ? 0.08+0.5*u : 0.14+0.1*Math.sin(Math.PI*Math.min(1, (u-0.12)*0.95))-0.12*Math.pow(Math.max(0, (u-0.66)/0.34), 2);
  for(let i=0;i<BP.count;i++){ const u = 0.5-BP.getZ(i)/0.33, x = BP.getX(i); BP.setX(i, x*wide(u)); BP.setY(i, BP.getY(i)*(1-0.55*u)*(1-0.9*x*x)); }
  out.blade = merge([[bl, M4(0, 0, -0.155), (x, y, z) => { const u = (0.01-z)/0.33; return Math.abs(x) > wide(u)*0.4 || u > 0.93 ? EDGE : SCALE; }]]);
  // ---- arms and legs. The small forepaws hold things; the big hind feet are webbed ----
  out.arm = merge([[cyl(0.045, 0.028, 0.13, 6), M4(0, -0.06, 0), BACK], [ico(0.052, 0), M4(0, 0, 0), BACK], [box(0.05, 0.026, 0.062), M4(0, -0.137, 0.014), SKIN],
                   ...[-0.017, 0, 0.017].map(x => [box(0.011, 0.016, 0.03), M4(x, -0.142, 0.055), DARK])]);
  out.leg = merge([[ico(0.1, 1), M4(0, -0.03, 0.01, 0, 0, 0, 0.72, 1.05, 1.15), BACK], [cyl(0.05, 0.032, 0.11, 6), M4(0, -0.115, 0), BACK]]);
  const web = box(1, 0.02, 0.17), WP = web.attributes.position; for(let i=0;i<WP.count;i++) WP.setX(i, WP.getX(i)*(WP.getZ(i) > 0 ? 0.125 : 0.05));
  out.foot = merge([[web, M4(0, -0.024, 0.055), SKIN], [ico(0.032, 0), M4(0, -0.008, -0.01), SKIN], ...[-0.048, -0.016, 0.016, 0.048].map(x => [box(0.014, 0.014, 0.034), M4(x, -0.027, 0.15, 0, x*3), DARK])]);
  // ---- what it carries. In the teeth (origin at the teeth): a leafy branch lying back along its left side, or a short stick crosswise. In the arms: mud held to the chest, or a twig to nibble ----
  const leaf = (x, y, z, r) => [ico(r, 0), M4(x, y, z, rr()*3, rr()*3, 0, 1, 0.62, 1.15), LEAF];
  out.branch = merge([rod([-0.06, 0, 0.03], [0.3, 0.0, -0.62], 0.021, 0.016), rod([0.3, 0, -0.62], [0.42, -0.02, -1.32], 0.016, 0.007), rod([0.28, 0, -0.58], [0.52, 0.09, -0.98], 0.011, 0.005, 4), rod([0.34, 0, -0.85], [0.24, 0.12, -1.24], 0.01, 0.005, 4)].map((p, i) => [...p, BARK]).concat([
    [cyl(0.0225, 0.0225, 0.012, 5), M4(-0.063, 0, 0.034, Math.PI/2, -0.5, 0), PALE], leaf(0.52, 0.09, -1.0, 0.1), leaf(0.45, 0.05, -0.84, 0.07), leaf(0.25, 0.12, -1.26, 0.1), leaf(0.42, 0.0, -1.34, 0.12), leaf(0.37, 0.05, -1.12, 0.09), leaf(0.31, 0.09, -1.06, 0.07)]));
  out.stick = merge([[...rod([-0.3, 0, 0], [0.34, 0.02, -0.03], 0.017, 0.014), (x) => Math.abs(x) > 0.24 ? PALE : BARK]]);
  out.mud = merge([[ico(0.085, 1), M4(0, 0, 0, 0, 0, 0, 1.25, 0.8, 0.9), MUD], [ico(0.045, 0), M4(0.06, 0.045, 0.01), MUD], [ico(0.04, 0), M4(-0.05, 0.05, 0.015), MUD], [...rod([-0.1, 0.03, 0.05], [0.12, 0.05, 0.03], 0.008, 0.006, 4), BARK]]);
  out.twig = merge([[...rod([-0.16, 0, 0], [0.16, 0, 0], 0.012, 0.01), (x) => x < 0.02 ? PALE : BARK], leaf(0.19, 0, 0, 0.04)]);
  // ---- water thrown up (origin on the surface): a crown of drops; and the wake: a long V of ripples ----
  const drops = []; for(let i=0;i<44;i++){ const a = i*2.399, r = 0.1+0.3*rr(), h = Math.pow(rr(), 1.5)*0.4*(1-Math.abs(r-0.22)); drops.push([new THREE.OctahedronGeometry(0.01+rr()*0.013, 0), M4(Math.sin(a)*r, 0.015+h, Math.cos(a)*r, rr()*3, rr()*3, 0, 1, 1.5, 1), FOAM]); }
  for(let i=0;i<16;i++){ const a = i/16*Math.PI*2; if(i % 4 !== 3) drops.push([box(0.142, 0.008, 0.018+0.014*rr()), M4(Math.sin(a)*0.36, 0.006, Math.cos(a)*0.36, 0, a, 0), FOAM]); }
  out.splash = merge(drops);
  const rip = []; for(const s of [1, -1]) for(let i=0;i<5;i++) rip.push([box(0.014-0.0015*i, 0.008, 0.2), M4(s*(0.13+i*0.075), 0.004, 0.16-i*0.235, 0, -s*0.31, 0), FOAM]);
  out.wake = merge(rip);
  return BEAVER.cache[coat] = out;
}
// seed picks the coat (seed mod 4, see BEAVER.COATS) and starts each beaver at its own moment; length is nose to tail tip in metres (a kit in its first summer is about 0.6)
function buildBeaver(seed, length){
  const B = BEAVER, n = B.COATS.length, coat = ((seed % n)+n) % n, geo = beaverGeos(coat), s = (length || B.LENGTH)/B.LENGTH;
  const g = new THREE.Group(), big = new THREE.Group(), grp = (p, a) => { const q = new THREE.Group(); q.position.set(a[0], a[1], a[2]); p.add(q); return q; };
  const mk = (ge, p) => { const me = new THREE.Mesh(ge, chickMat); me.castShadow = true; p.add(me); return me; };
  big.scale.setScalar(s); g.add(big);
  const rt = grp(big, B.HIP), pv = grp(rt, [0, 0, 0]), head = grp(pv, B.HEAD), tail = grp(rt, B.TAIL), blade = grp(tail, B.BLADE), mouth = grp(head, B.MOUTH), paws = grp(pv, [0, -0.13, 0.37]);
  mk(geo.body, pv); const headMesh = mk(geo.head, head); mk(geo.tail, tail); mk(geo.blade, blade);
  const arms = [1, -1].map(k => { const a = grp(pv, [k*B.SHOULDER[0], B.SHOULDER[1], B.SHOULDER[2]]); mk(geo.arm, a); return a; });
  const legs = [1, -1].map(k => { const a = grp(rt, [k*B.LEG[0], B.LEG[1], B.LEG[2]]); mk(geo.leg, a); return a; });
  const feet = legs.map(a => { const f = grp(a, [0, -B.ANKLE, 0]); mk(geo.foot, f); return f; });
  const held = mk(geo.branch, mouth), armful = mk(geo.mud, paws), splash = mk(geo.splash, big), wake = mk(geo.wake, big);
  held.visible = armful.visible = splash.visible = wake.visible = false;
  rt.rotation.order = head.rotation.order = tail.rotation.order = 'YXZ';
  const m = {g, rt, pv, head, headMesh, tail, blade, mouth, paws, arms, legs, feet, held, armful, splash, wake, geo, seed, coat, coatName:B.COATS[coat], scale:s, depth:null, once:false, phase:0,
             speed:p => ({walk:B.WALK, run:B.RUN, drag:B.DRAG, carry:B.CARRY, swim:B.SWIM, tow:B.TOW, under:B.UNDER, dive:B.DIVE, surface:B.DIVE}[p] || 0)*s, k:{j:null, last:'', st:0, ph:0}};
  poseBeaver(m, 'stand', 0, 0); m.k.j = null; return m;
}
// Set m.once = true to play gnaw, place, pack, slap, dive or surface a single time and hold its end; m.phase (0 to 1) says how far round it is.
function poseBeaver(m, pose, t, dt){
  const B = BEAVER, k = m.k, TAU = Math.PI*2, sin = Math.sin, sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x*x*(3-2*x), at = (p, a, b) => sm((p-a)/(b-a)), bump = (p, a, b, c) => at(p, a, b)*(1-at(p, b, c));
  dt = Math.min(dt, 0.1); if(k.last !== pose){ k.last = pose; k.st = 0; } else k.st += dt;
  const W = B.WORK[pose], ramp = sm(k.st/0.35), tt = t+m.seed*1.7; let p = 0;
  if(W){ p = k.st/W.cycle; p = m.once ? Math.min(1, p) : p % 1; } m.phase = p;
  const deep = (m.depth === null ? B.DEPTH : m.depth)/m.scale;
  // J: where each joint settles, eased into; O: the quick movement on top, added as it is. y null = standing on its hind feet
  const J = {y:null, z:0, px:0, rz:0, bp:0, hx:0, hy:0, hz:0, tx:-0.62, ty:0, bx:0.58, a0:0, a1:0, az:0, l0:0, l1:0, lz:0, f0:0, f1:0}, O = {}, add = (n, v) => { O[n] = (O[n] || 0)+v*ramp; };
  let up = [0, 0], hold = null, arms = null, wake = 0, splash = -1, sx = 0, sz = -0.6, fast = 7;
  // ---- the gaits: feet move at the ground's speed while they are down ----
  const gait = (v, A, beta, two) => {
    k.ph = (k.ph+dt*v*beta/(2*B.ANKLE*sin(A))) % 1;
    const leg = u => { u = ((u % 1)+1) % 1; if(u < beta) return [-A+2*A*u/beta, 0]; const s = (u-beta)/(1-beta); return [A-2*A*sm(s), sin(Math.PI*s)]; };
    const L = leg(k.ph), R = leg(k.ph+0.5); add('l0', L[0]); add('l1', R[0]); up = [L[1]*0.035*ramp, R[1]*0.035*ramp]; add('rz', 0.06*sin(TAU*k.ph+0.6)); add('ty', 0.16*sin(TAU*k.ph));
    if(!two){ const a = leg(k.ph+0.55), b = leg(k.ph+0.05); add('a0', a[0]*0.95-a[1]*0.25); add('a1', b[0]*0.95-b[1]*0.25); }
  };
  if(pose === 'stand'){ J.hy = 0.35*sin(tt*0.4)*Math.max(0, sin(tt*0.23)); J.hx = 0.05; add('hx', 0.03*sin(tt*5.5)); add('ty', 0.05*sin(tt*0.7)); }
  else if(pose === 'walk'){ gait(B.WALK, 0.45, 0.6); J.hx = 0.1; J.bp = -0.03; add('hx', 0.04*sin(TAU*2*k.ph)); }
  else if(pose === 'run'){ gait(B.RUN, 0.72, 0.45); J.hx = 0.05; J.bp = -0.13; J.tx = -0.25; J.bx = 0.2; add('bp', 0.07*sin(TAU*2*k.ph)); add('tx', 0.1*sin(TAU*2*k.ph+1)); }
  else if(pose === 'sit'){ J.bp = -1.12; J.hx = 0.95; J.l0 = J.l1 = -0.45; J.a0 = -0.35; J.a1 = -0.4; J.az = 0.12; J.tx = -0.5; J.bx = 0.47; J.hy = 0.55*sin(tt*0.5)*Math.max(0, sin(tt*0.31)); add('hx', 0.05*Math.max(0, sin(tt*0.9))*sin(tt*7)); }
  else if(pose === 'gnaw'){
    // up on its hind legs against the trunk, head laid over so the teeth bite across the grain; it stops, shifts and goes at it from the other side
    const side = p < 0.5 ? 1 : -1, q = (p*2) % 1, bite = at(q, 0.1, 0.2)*(1-at(q, 0.86, 0.98)), b = sin(tt*TAU*3.4);
    J.bp = -0.68; J.l0 = J.l1 = -0.25; J.tx = -0.56; J.bx = 0.52; J.a0 = -0.95; J.a1 = -0.8; J.az = 0.1; J.hz = side*0.85*bite; J.hx = 0.78; J.hy = -side*0.12*bite; add('hx', 0.075*b*bite); add('hy', 0.05*sin(tt*TAU*1.7)*bite); add('bp', 0.012*b*bite); add('ty', 0.05*sin(tt*2)); }
  else if(pose === 'drag'){ gait(B.DRAG, 0.42, 0.64); J.hx = -0.07; J.bp = -0.05; J.hy = -0.1; J.hz = -0.06; hold = 'branch'; add('hy', 0.09*sin(TAU*k.ph)); add('bp', 0.03*sin(TAU*2*k.ph)); }
  else if(pose === 'carry'){ gait(B.CARRY, 0.36, 0.62, true); J.bp = -0.98; J.hx = 0.86; J.a0 = J.a1 = -0.72; J.az = -0.42; J.tx = -0.56; J.bx = 0.52; arms = 'mud'; add('rz', 0.05*sin(TAU*k.ph+0.6)); }
  else if(pose === 'place'){
    // rears a little with the branch, drives its cut end in with two shoves, lets go and noses it home
    const s1 = bump(p, 0.12, 0.28, 0.4), s2 = bump(p, 0.42, 0.56, 0.7), s3 = bump(p, 0.72, 0.82, 0.95), s = s1+s2+s3; fast = 14;
    J.bp = -0.34+0.2*s; J.hx = 0.1+0.32*s; J.z = 0.09*s; J.l0 = J.l1 = 0.12+0.32*s; J.a0 = -0.75+0.2*s; J.a1 = -0.7+0.2*s; J.hy = -0.25*(1-at(p, 0.6, 0.72)); J.tx = -0.5; J.bx = 0.44; hold = p < W.let ? 'branch' : null; }
  else if(pose === 'pack'){
    // pats the mud down with one forepaw after the other, nosing it in between
    const c = sin(TAU*2*p), n = bump(p, 0.55, 0.72, 0.9); J.bp = -0.36; J.hx = 0.5; J.l0 = J.l1 = 0.1; J.a0 = J.a1 = -0.85; J.az = 0.05; J.tx = -0.5; J.bx = 0.44; add('a0', -0.42*Math.max(0, c)); add('a1', -0.42*Math.max(0, -c)); add('hx', 0.22*n); add('bp', 0.05*n+0.02*Math.abs(c)); arms = null; }
  else if(pose === 'eat'){ J.bp = -1.02; J.hx = 1.0; J.l0 = J.l1 = -0.45; J.a0 = J.a1 = -1.12; J.az = -0.38; J.tx = -0.5; J.bx = 0.47; arms = 'twig'; const c = 0.5+0.5*Math.min(1, Math.max(-1, 2.5*sin(tt*0.9))); add('hx', 0.05*sin(tt*TAU*4)*c); add('a0', 0.03*sin(tt*3)); add('a1', 0.03*sin(tt*3)); }
  else if(pose === 'sleep'){ J.y = 0.185; J.l0 = J.l1 = -0.62; J.bp = 0.12; J.hx = 0.3; J.hy = 0.55; J.hz = 0.2; J.a0 = J.a1 = -1.15; J.ty = 0.75; J.tx = -0.36; J.bx = 0.34; add('y', 0.004*sin(tt*1.6)); }
  else if(pose === 'dead'){ J.y = 0.205; J.rz = -1.5; J.hx = 0.25; J.hz = 0.12; J.a0 = -0.5; J.a1 = -0.2; J.l0 = 0.45; J.l1 = 0.15; J.f0 = 0.9; J.f1 = 0.7; J.tx = 0; J.bx = 0.05; J.bp = 0.05; fast = 3; }
  else {
    // ---- in the water. Forepaws held to the chest, the webbed hind feet do the work and the tail steers ----
    J.y = -0.055; J.bp = -0.14; J.hx = 0.1; J.a0 = J.a1 = 0.95; J.az = -0.15; J.l0 = J.l1 = 1.05; J.f0 = J.f1 = 0.9; J.tx = 0.0; J.bx = 0.04;
    const kick = (f, A, both) => { const a = sin(tt*TAU*f), b = both ? a : -a; add('l0', A*a); add('l1', A*b); add('f0', 0.6*A*sin(tt*TAU*f-1.1)); add('f1', (both ? 1 : -1)*0.6*A*sin(tt*TAU*f-1.1)); };
    if(pose === 'float'){ J.l0 = J.l1 = 0.7; kick(0.5, 0.25); J.px = 0.05; J.hx = 0.0; J.tx = -0.12; add('y', 0.012*sin(tt*1.7)); add('rz', 0.03*sin(tt*1.1)); J.hy = 0.5*sin(tt*0.5)*Math.max(0, sin(tt*0.33)); add('ty', 0.12*sin(tt*0.8)); }
    else if(pose === 'swim' || pose === 'tow'){ const tow = pose === 'tow'; kick(tow ? 1.7 : 1.35, 0.5); wake = tow ? 0.8 : 1; add('y', 0.006*sin(tt*4)); add('ty', 0.16*sin(tt*TAU*(tow ? 0.85 : 0.675))); add('rz', 0.03*sin(tt*TAU*0.675)); if(tow){ hold = 'branch'; J.hx = 0.02; J.hy = -0.12; J.hz = -0.05; } }
    else if(pose === 'slap'){
      // the warning: the tail comes up out of the water, cracks down flat, and the beaver goes under on the back of it
      const h = W.hit, lift = at(p, 0.04, h-0.08)*(1-at(p, h-0.075, h)), go = at(p, h+0.04, W.down), back = at(p, 0.8, 0.98)*(m.once ? 0 : 1); fast = 30;
      J.tx = 1.15*lift-0.12*bump(p, h-0.02, h, h+0.1); J.bx = 0.75*lift-0.55*bump(p, h-0.1, h-0.05, h); J.px = 0.12*lift+1.0*bump(p, h+0.02, h+0.17, W.down)-0.5*bump(p, 0.78, 0.88, 0.99); J.y = -0.055-0.03*lift-(deep-0.055)*go*(1-back); J.hx = 0.1-0.25*lift; J.z = 0.25*go*(1-back);
      if(p > h) kick(2.2, 0.55*go*(1-back), true); if(p > h-0.01 && p < h+0.24) splash = (p-h+0.01)/0.25; sz = -0.62; }
    else if(pose === 'dive'){
      // head first: the back rolls over, the tail follows it down, and a ring of drops closes behind
      const go = at(p, 0.12, 0.85); fast = 30; J.px = 1.15*bump(p, 0.02, 0.38, 0.88); J.y = -0.055+0.05*bump(p, 0, 0.14, 0.3)-(deep-0.055)*go; J.bp = -0.14+0.3*bump(p, 0, 0.2, 0.5); J.hx = 0.35*bump(p, 0, 0.2, 0.6); J.tx = 0.25*bump(p, 0.1, 0.4, 0.8)-0.25*bump(p, 0, 0.12, 0.3); kick(1.8, 0.55, true); if(p > 0.3 && p < 0.85) splash = 0.12+(p-0.3)/0.62; sz = -0.12; }
    else if(pose === 'under'){ J.y = -deep; J.bp = 0.02; J.hx = 0; J.a0 = J.a1 = 1.15; J.l0 = J.l1 = 1.15; kick(1.3, 0.5, true); const w = sin(tt*TAU*1.3-0.8); add('tx', 0.28*w); add('bx', 0.24*sin(tt*TAU*1.3-1.9)); add('px', 0.05*w); fast = 5; }
    else if(pose === 'surface'){ const go = at(p, 0, 0.72); fast = 30; J.y = -deep+(deep-0.055)*go+0.03*bump(p, 0.6, 0.76, 0.95); J.px = -0.75*bump(p, 0, 0.35, 0.8); J.tx = -0.2*bump(p, 0, 0.4, 0.8); kick(1.8, 0.5, true); if(p > 0.6 && p < 1) splash = 0.35+(p-0.6)*1.5; sz = 0.2; }
  }
  // ---- ease into the pose, add the movement, and set the joints ----
  let A = k.j; if(!A){ A = k.j = {}; for(const n in J) A[n] = J[n]; if(A.y === null) A.y = 0.2; }
  const wet = J.y !== null, e = 1-Math.exp(-dt*fast), v = {};
  for(const n in J) if(n !== 'y'){ A[n] += (J[n]-A[n])*e; v[n] = A[n]+(O[n] || 0); }
  const stood = B.SOLE+B.ANKLE*Math.max(Math.cos(v.l0+v.px)*(up[0] > 0.001 ? 0 : 1), Math.cos(v.l1+v.px)*(up[1] > 0.001 ? 0 : 1), 0.5);
  A.y += ((wet ? J.y : stood)-A.y)*(wet ? e : 1-Math.exp(-dt*14)); if(!k.set){ A.y = wet ? J.y : stood; k.set = 1; }
  m.rt.position.set(0, A.y+(O.y || 0), B.HIP[2]+v.z); m.rt.rotation.set(v.px, 0, v.rz); m.pv.rotation.set(v.bp, 0, 0);
  m.head.rotation.set(v.hx, v.hy, v.hz); m.tail.rotation.set(v.tx, v.ty, 0); m.blade.rotation.set(v.bx, v.ty*0.4, 0);
  for(let i=0;i<2;i++){ const s = i ? -1 : 1;
    m.arms[i].rotation.set(v['a'+i]-(wet || pose === 'sit' || pose === 'eat' || pose === 'carry' ? 0 : v.bp), 0, s*v.az); m.legs[i].rotation.set(v['l'+i], s*0.12, 0); m.legs[i].position.y = B.LEG[1]+up[i];
    m.feet[i].rotation.set(v['f'+i]-(wet && pose !== 'sleep' ? 0 : v['l'+i]+v.px), s*0.1, wet ? 0 : -v.rz); }
  m.headMesh.geometry = (pose === 'sleep' || pose === 'dead') && k.st > 0.5 ? m.geo.headShut : m.geo.head;
  m.mouth.rotation.x = pose === 'drag' || pose === 'place' ? -0.015-v.bp-v.hx : 0;                    // the branch trails along the ground
  m.held.visible = !!hold; if(hold) m.held.geometry = m.geo[m.stick ? 'stick' : hold];
  m.armful.visible = !!arms; if(arms){ m.armful.geometry = m.geo[arms]; m.armful.position.set(0, arms === 'mud' ? 0.0 : 0.045, arms === 'mud' ? 0.045 : 0.13); }
  m.wake.visible = wake > 0 && ramp > 0.3; m.wake.scale.set(wake*ramp, 1, wake*ramp*(1+0.06*sin(tt*9))); m.wake.position.z = 0.1;
  m.splash.visible = splash >= 0 && splash < 1; if(m.splash.visible){ const s = splash, big = pose === 'slap' ? 1.35 : 0.8, r = big*(0.35+0.95*Math.sqrt(s)); m.splash.position.set(sx, 0, sz); m.splash.scale.set(r, big*Math.max(0.05, 1.3*sin(Math.PI*Math.min(1, s*0.92+0.08))), r); }
}
