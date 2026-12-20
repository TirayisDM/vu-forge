// ===== MODEL: goblin =====
// Goblin: half a villager's height, big ears, claws, fangs, ragged tunic and breeches, bare clawed feet; carries a treasure bag, a short bow and a dagger or short sword. Size: 0.91 m tall to the top of the head (3.0 ft), 0.60 m across the ears (2.0 ft), 0.45 m front to back standing (1.5 ft). Meshes: 11 (8 body + bag, bow, blade). Triangles: 1,499 (1,563 while the bow is drawn).
// Pivots: pv (whole body, on the ground), legs[0..1] (L, R hips), torso (hips: hunch and twist), head (base of neck), arms[0..1] (L, R shoulders), fore[0..1] (L, R elbows).
// Sockets: sock.handL, sock.handR (grip, in each fist), sock.back, sock.beltL, sock.beltR, sock.chest, sock.ground (where dropped gear lies, in m.g). Props: props.blade, props.bow, props.bag (groups that the pose puts in a socket).
// Poses: stand, walk, run, sneak, slash, shoot, carry, dead. Extra groups: none (props live inside m.g).
const GOBLIN = {
  HIP:0.37,                                                                  // hip height, m
  SKIN:[['#7d8a3e', '#73803a', '#87944a'], ['#5f7a3a', '#567034', '#688542'], ['#a8913f', '#9c8638', '#b39b48'], ['#7a8566', '#6f7a5c', '#848f70']],   // olive, moss, ochre, grey-green
  CLOTH:[['#6b4f33', '#614730', '#75583a'], ['#7a3b2e', '#6f3529', '#84432f'], ['#6e6a5e', '#646056', '#787366'], ['#4f5a63', '#475159', '#58646d']],  // brown, dull red, grey, faded blue
  // gaits: hip swing (rad) and steps per second pair; speed = 4 * HIP * sin(swing) * hz, m/s
  GAIT:{walk:[0.42, 1.55], run:[0.72, 2.6], sneak:[0.3, 0.85], carry:[0.38, 1.45]},
  DRAW:0.4,                                                                  // bow draw length, m
  // shoot pose, right arm (solved so the right fist sits on the drawn string): [upper x, upper y, upper z, forearm x]
  SHOOT_R:[-3.43, -1.003, 1.071, -1.836],
  cache:{}
};
function goblinGeos(skin, cloth, eye, sword){
  const key = skin+'_'+cloth+'_'+eye+'_'+(sword ? 1 : 0); if(GOBLIN.cache[key]) return GOBLIN.cache[key];
  const S = a => a.map(col), SK = S(GOBLIN.SKIN[skin]), CL = S(GOBLIN.CLOTH[cloth]);
  const DK = SK.map(c => c.clone().multiplyScalar(0.62)), BR = S(['#4f4334', '#463c2f', '#574a39']), ROPE = S(['#a08a5c', '#958052']);
  const NAIL = S(['#e3d9b0', '#d6cb9f']), FANG = S(['#efe8cf']), EAR = S(['#a8665a', '#9c5e52']), EYE = S(eye ? ['#d6341f'] : ['#e8c42a']), PUP = S(['#141210']), MOUTH = S(['#3a1d18']), HAIR = S(['#2a241c', '#332b21']);
  const WOOD = S(['#7a5a35', '#6e5030', '#85633c']), STR = S(['#d8cfb4']), IRON = S(['#6f7377', '#7b7f84', '#62666a']), RUST = S(['#8a5a3a', '#7d5033']), LEATH = S(['#4a3424', '#3f2c1e']);
  const GOLD = S(['#d9a92e', '#e8bb3c', '#c99a25']), SACK = S(['#9a8358', '#8e7850', '#a68e62']), GEM = S(['#2f9e8f']);
  const rr = mulberry(3301+skin*17+cloth*131+eye*7+(sword ? 999 : 0));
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
  const box = (a, b, c) => new THREE.BoxGeometry(a, b, c), ico = (r, d) => new THREE.IcosahedronGeometry(r, d), cone = (r, h, n) => new THREE.ConeGeometry(r, h, n), cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n), V = (x, y, z) => new THREE.Vector3(x, y, z);
  const strut = (a, b, ra, rb, n) => { const d = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()), mid = a.clone().add(b).multiplyScalar(0.5);
    return [cyl(rb, ra, d.length(), n || 5), new THREE.Matrix4().compose(mid, q, V(1, 1, 1))]; };
  const out = {};
  // ---- torso: origin at the hips; a ragged tunic over a pot belly, rope belt, scrawny neck ----
  const hem = []; for(let i=0;i<9;i++){ const a = i/9*Math.PI*2, r = 0.095+0.01*Math.abs(Math.cos(a)); hem.push([cone(0.03, 0.06+0.03*rr(), 3), M4(Math.sin(a)*r, -0.045, Math.cos(a)*r*0.78+0.01, Math.PI, a, 0), CL]); }
  out.torso = merge([
    [box(0.19, 0.1, 0.13), M4(0, 0.02, 0.005), CL],
    [ico(0.1, 1), M4(0, 0.115, 0.025, 0, 0, 0, 1.0, 1.0, 0.92), CL],                                                    // pot belly
    [box(0.2, 0.13, 0.12), M4(0, 0.205, -0.01, 0.08, 0, 0), (x, y, z) => z > 0.03 && y > 0.25 ? SK : CL],                 // chest, the neckline open
    [box(0.07, 0.05, 0.09), M4(0.105, 0.255, -0.01, 0, 0, -0.35), CL], [box(0.07, 0.05, 0.09), M4(-0.105, 0.255, -0.01, 0, 0, 0.35), CL],   // shoulders
    [box(0.205, 0.024, 0.142), M4(0, 0.06, 0.008), ROPE], [box(0.03, 0.07, 0.015), M4(0.05, 0.03, 0.085, 0, 0, 0.2), ROPE],   // rope belt and its loose end
    [box(0.05, 0.05, 0.012), M4(-0.04, 0.17, 0.11, 0, 0, 0.3), BR],                                                       // a patch
    [cyl(0.032, 0.04, 0.07, 6), M4(0, 0.285, 0.015, 0.2, 0, 0), SK],                                                     // neck
    ...hem
  ]);
  // ---- head: origin at the base of the neck; big skull, long nose, huge ears, fangs ----
  const ear = s => [cone(0.05, 0.21, 4), M4(s*0.175, 0.145, -0.02, 0, s*0.35, -s*(Math.PI/2-0.38), 1, 1, 0.38), (x, y, z) => z > -0.01 && Math.abs(x) > 0.11 && Math.abs(x) < 0.24 ? EAR : SK];
  out.head = merge([
    [ico(0.095, 1), M4(0, 0.1, 0.0, 0, 0, 0, 1.08, 0.95, 1.0), SK],
    [box(0.12, 0.06, 0.08), M4(0, 0.045, 0.06), SK],                                                                     // jaw
    [box(0.15, 0.026, 0.045), M4(0, 0.132, 0.075, 0.2, 0, 0), DK],                                                       // heavy brow
    [cone(0.026, 0.09, 5), M4(0, 0.088, 0.125, Math.PI/2+0.35, 0, 0), SK],                                               // long drooping nose
    ear(1), ear(-1),
    ...[-1, 1].flatMap(s => [
      [box(0.032, 0.022, 0.012), M4(s*0.038, 0.11, 0.093), EYE], [box(0.012, 0.017, 0.006), M4(s*0.036, 0.11, 0.1), PUP],
      [cone(0.0085, 0.034, 4), M4(s*0.028, 0.058, 0.1), FANG],                                                           // lower fangs, jutting up past the lip
      [cone(0.006, 0.022, 4), M4(s*0.012, 0.04, 0.1, Math.PI, 0, 0), FANG],                                              // small upper fangs
      [cone(0.012, 0.05, 3), M4(s*0.03, 0.19, -0.04, -0.5, 0, s*0.4), HAIR]                                              // scraggly tufts
    ]),
    [box(0.085, 0.01, 0.012), M4(0, 0.048, 0.1), MOUTH],
    [cone(0.014, 0.06, 3), M4(0, 0.2, -0.02, -0.4, 0, 0), HAIR]
  ]);
  // ---- arms: upper arm from the shoulder, forearm from the elbow, with a clawed fist ----
  out.arm = merge([[box(0.07, 0.065, 0.075), M4(0, -0.02, 0), CL], [box(0.05, 0.17, 0.052), M4(0, -0.09, 0), SK]]);
  out.fore = merge([[box(0.046, 0.15, 0.048), M4(0, -0.075, 0), SK], [box(0.06, 0.06, 0.04), M4(0, -0.18, 0.005), SK],
    ...[-1, 0, 1].map(i => [cone(0.008, 0.04, 4), M4(i*0.018, -0.225, 0.015, 0.25, 0, 0), NAIL]), [cone(0.008, 0.03, 4), M4(0.03, -0.17, 0.02, 0, 0, 0.9), NAIL]]);
  // ---- legs: origin at the hip; ragged breeches to the knee, bare shins, big clawed feet flat on the ground ----
  const H = GOBLIN.HIP;
  out.leg = merge([
    [box(0.082, 0.2, 0.088), M4(0, -0.1, 0), BR], [cone(0.03, 0.05, 3), M4(0.02, -0.21, 0.02, Math.PI, 0, 0), BR], [cone(0.03, 0.05, 3), M4(-0.02, -0.21, -0.02, Math.PI, 0, 0), BR],
    [box(0.058, 0.17, 0.062), M4(0, -0.275, 0.005), SK],
    [box(0.082, 0.036, 0.15), M4(0, -H+0.018, 0.045), SK],
    ...[-1, 0, 1].map(i => [box(0.022, 0.026, 0.04), M4(i*0.027, -H+0.013, 0.13), SK]),
    ...[-1, 0, 1].map(i => [cone(0.008, 0.03, 4), M4(i*0.027, -H+0.012, 0.162, Math.PI/2, 0, 0), NAIL])
  ]);
  // ---- props, each with its origin at the grip ----
  // blade: points along +z (forward when the fist hangs); a notched, rusty dagger or short sword
  const L = sword ? 0.3 : 0.17;
  out.blade = merge([
    [box(0.034, 0.007, L), M4(0, 0, 0.05+L/2), (x, y, z) => rr() < 0.3 ? RUST : IRON], [cone(0.017, 0.06, 4), M4(0, 0, 0.08+L, Math.PI/2, Math.PI/4, 0, 1, 1, 0.3), IRON],
    [box(0.09, 0.016, 0.02), M4(0, 0, 0.045), IRON], [cyl(0.012, 0.013, 0.08, 6), M4(0, 0, 0, Math.PI/2), LEATH], [ico(0.017, 0), M4(0, 0, -0.05), IRON]
  ]);
  // bow: limbs along z, belly toward -y (the target side when held at arm's length), string toward +y. Relaxed, and drawn with an arrow nocked.
  const bowLimbs = (tipY, tipZ) => { const pts = []; for(let i=-3;i<=3;i++){ const f = i/3; pts.push(V(0, -0.035+(tipY+0.035)*f*f, tipZ*f)); } const parts = [];
    for(let i=0;i<6;i++) parts.push([...strut(pts[i], pts[i+1], Math.abs(i-2.5) < 1 ? 0.013 : 0.009, Math.abs(i-2.5) < 1 ? 0.013 : 0.007, 5), WOOD]);
    parts.push([cyl(0.017, 0.017, 0.09, 6), M4(0, -0.03, 0, Math.PI/2), LEATH]); return parts; };
  out.bow = merge([...bowLimbs(0.06, 0.37), [...strut(V(0, 0.06, 0.37), V(0, 0.06, -0.37), 0.003, 0.003, 3), STR]]);
  const D = GOBLIN.DRAW, nock = V(0, D, 0);
  out.bowDrawn = merge([...bowLimbs(0.12, 0.33), [...strut(V(0, 0.12, 0.33), nock, 0.003, 0.003, 3), STR], [...strut(nock, V(0, 0.12, -0.33), 0.003, 0.003, 3), STR],
    [...strut(nock, V(0, -0.1, 0), 0.005, 0.005, 4), WOOD], [cone(0.014, 0.045, 4), M4(0, -0.12, 0, Math.PI, 0, 0, 1, 1, 0.4), IRON],
    [box(0.004, 0.06, 0.03), M4(0, D-0.05, 0.012), (x, y, z) => FANG], [box(0.004, 0.06, 0.03), M4(0, D-0.05, -0.012), FANG]]);
  // treasure bag: origin at the tied neck (where it is held or hung), the sack hanging below, coins at the mouth
  out.bag = merge([
    [ico(0.08, 1), M4(0, -0.105, 0, 0, 0, 0, 1, 1.12, 0.9), SACK], [cyl(0.022, 0.034, 0.045, 6), M4(0, -0.025, 0), SACK], [box(0.05, 0.012, 0.05), M4(0, -0.02, 0, 0, 0.4, 0), ROPE],
    [cyl(0.026, 0.03, 0.03, 6), M4(0, 0.004, 0), SACK],
    ...[[0.012, 0.02, 0.008, 0.5], [-0.014, 0.022, -0.006, -0.4], [0.002, 0.026, 0.012, 0.9]].map(([x, y, z, r]) => [cyl(0.014, 0.014, 0.004, 7), M4(x, y, z, r, 0, 0.3), GOLD]),
    [ico(0.009, 0), M4(-0.004, 0.03, -0.01), GEM],
    [cyl(0.014, 0.014, 0.004, 7), M4(0.05, -0.1, 0.06, 1.2, 0, 0), GOLD]                                                   // one coin poking out of a hole
  ]);
  return GOBLIN.cache[key] = out;
}
function buildGoblin(seed){
  const rnd = mulberry((seed || 1)*4513+7), W = GOBLIN;
  const skin = (rnd()*4)|0, cloth = (rnd()*4)|0, eye = rnd() < 0.3 ? 1 : 0, sword = rnd() < 0.4;
  const geo = goblinGeos(skin, cloth, eye, sword);
  const G = () => new THREE.Group(), g = G(), pv = G(), torso = G(), head = G();
  const mk = (ge, parent) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; parent.add(m); return m; };
  g.add(pv);
  const legs = [1, -1].map(s => { const l = G(); l.position.set(s*0.07, W.HIP, 0); mk(geo.leg, l); pv.add(l); return l; });
  torso.position.set(0, W.HIP, 0); mk(geo.torso, torso); pv.add(torso);
  head.position.set(0, 0.3, 0.025); head.rotation.order = 'YXZ'; mk(geo.head, head); torso.add(head);
  const arms = [], fore = [], hands = [];
  for(const s of [1, -1]){
    const a = G(), f = G(), h = G(); a.rotation.order = 'YXZ'; a.position.set(s*0.128, 0.25, -0.005); mk(geo.arm, a); torso.add(a);
    f.position.set(0, -0.17, 0); mk(geo.fore, f); a.add(f); h.position.set(0, -0.19, 0.0); f.add(h); arms.push(a); fore.push(f); hands.push(h);
  }
  // sockets on the body
  const sock = {handL:hands[0], handR:hands[1], back:G(), beltL:G(), beltR:G(), chest:G()};
  sock.back.position.set(0.0, 0.17, -0.085);
  sock.back.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0.8, -0.6, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(0.6, 0.8, 0)));   // bow slung across the back, string outward
  sock.beltL.position.set(0.11, 0.06, 0.05); sock.beltL.rotation.set(2.1, 0, -0.25);                                   // blade tucked through the belt, pointing down and back
  sock.beltR.position.set(-0.15, 0.06, -0.015);                                                                        // bag hanging from the belt
  sock.chest.position.set(0, 0.25, 0.16);                                                                             // bag hugged to the chest
  for(const k of ['back', 'beltL', 'beltR', 'chest']) torso.add(sock[k]);
  sock.ground = G(); sock.ground.position.set(0.32, 0, -0.2); sock.ground.rotation.set(0, 0.5, 0); g.add(sock.ground);   // dropped gear lies flat beside the body
  const props = {blade:G(), bow:G(), bag:G()};
  mk(geo.blade, props.blade); const bowMesh = mk(geo.bow, props.bow); mk(geo.bag, props.bag);
  const m = {g, pv, legs, torso, head, arms, fore, sock, props, bowMesh, geo, seed, skin, cloth, sword, k:{ph:0, amt:0, hz:1.5, sw:0.4, dead:0}, slot:{}};
  return m;
}
function poseGoblin(m, pose, t, dt){
  const W = GOBLIN, k = m.k, e = Math.min(1, dt*(pose === 'slash' ? 22 : 9)), L = (o, key, v) => { o[key] += (v-o[key])*e; };
  // put each prop in the socket this pose wants (only when it changes)
  const want = {blade:'beltL', bow:'back', bag:'beltR'};
  if(pose === 'sneak' || pose === 'slash') want.blade = 'handR';
  if(pose === 'shoot') want.bow = 'handL';
  if(pose === 'carry') want.bag = 'chest';
  if(pose === 'dead'){ want.blade = 'ground'; want.bow = 'ground'; }
  for(const p in want) if(m.slot[p] !== want[p]){ const o = m.props[p]; m.sock[want[p]].add(o); o.position.set(0, want[p] === 'ground' ? (p === 'bow' ? 0.048 : p === 'blade' ? 0.004 : 0.2) : 0, p === 'blade' && want[p] === 'ground' ? 0.25 : 0); o.rotation.set(0, 0, 0); m.slot[p] = want[p]; }
  // gait
  const gait = W.GAIT[pose];
  k.amt += ((gait ? 1 : 0)-k.amt)*Math.min(1, dt*6); if(gait){ k.sw = gait[0]; k.hz = gait[1]; }
  k.ph += dt*k.hz*Math.PI*2*k.amt;
  k.dead = pose === 'dead' ? Math.min(1, k.dead+dt/0.6) : Math.max(0, k.dead-dt*1.5);
  const fall = k.dead*k.dead;                                                    // dead: topples backward from the feet, faster as it goes, flat on its back
  const s1 = Math.sin(k.ph), A = k.sw*k.amt, run = pose === 'run' ? 1 : 0, sneak = pose === 'sneak' ? 1 : 0;
  // targets
  let hunch = 0.2+0.18*run+0.4*sneak, twist = 0, pvYaw = 0, headX = -0.12, headY = Math.sin(t*0.7)*0.35*(gait ? 0.3 : 1)+Math.sin(t*2.9)*0.08;
  let aL = [A*-1.1*s1+0.05, 0, 0.14], aR = [A*1.1*s1+0.05, 0, -0.14], fL = -0.25-0.5*run, fR = -0.25-0.5*run, spread = 0.04+0.1*sneak;
  if(run){ aL[0] -= 0.3; aR[0] -= 0.3; }
  if(sneak){ aL = [-0.6+0.15*s1, 0, 0.35]; aR = [-0.7-0.15*s1, 0, -0.25]; fL = -0.9; fR = -0.9; headX = -0.4; }
  if(pose === 'stand'){ aL[0] += Math.sin(t*1.3)*0.03; aR[0] += Math.sin(t*1.3+1)*0.03; }
  if(pose === 'carry'){ aL = [-0.55, 0, -0.32]; aR = [-0.55, 0, 0.32]; fL = -1.25; fR = -1.25; hunch = 0.1; headX = 0.05; }
  if(pose === 'slash'){
    // a chop: guard, wind up overhead, strike down and across, recover; one second per cycle
    const u = (t % 1.1)/1.1, K = [[0, -0.9, 0, -0.6, 0.1], [0.38, -2.7, 0.3, -1.5, -0.35], [0.52, -0.5, 0.2, -0.1, 0.45], [0.7, -0.6, 0.15, -0.2, 0.4], [1, -0.9, 0, -0.6, 0.1]];
    let i = 0; while(u > K[i+1][0]) i++; const a = K[i], b = K[i+1], f = (u-a[0])/(b[0]-a[0]), sm = f*f*(3-2*f), I = j => a[j]+(b[j]-a[j])*sm;
    aR = [I(1), I(2), -0.2]; fR = I(3); twist = I(4); aL = [-0.4, 0, 0.45]; fL = -0.5; hunch = 0.3; headX = -0.25; headY = -twist*0.8; spread = 0.12;
  }
  if(pose === 'shoot'){
    // side-on stance, bow arm straight at the target (+z), right fist on the drawn string at the cheek; loose every 2.4 s
    const u = (t % 2.4)/2.4, loosed = u > 0.8;
    m.bowMesh.geometry = loosed ? m.geo.bow : m.geo.bowDrawn;
    pvYaw = -0.9; twist = -0.3; hunch = 0.08; headX = -0.05; headY = 1.15;
    aL = [-Math.PI/2+0.08, 1.2, 0]; fL = 0;
    const R = W.SHOOT_R; aR = [R[0], R[1], R[2]]; fR = R[3]; if(loosed){ aR[0] += 0.35; fR *= 0.6; }
    spread = 0.15;
  } else if(m.bowMesh.geometry !== m.geo.bow) m.bowMesh.geometry = m.geo.bow;
  if(pose === 'dead'){ aL = [-0.2, 0, 1.3]; aR = [-0.2, 0, -1.35]; fL = -0.4; fR = -0.2; hunch = 0; twist = 0; pvYaw = 0; headX = 0.1; headY = -0.3; spread = 0.16; }
  // apply, smoothed
  L(m.torso.rotation, 'x', hunch); L(m.torso.rotation, 'y', twist); L(m.pv.rotation, 'y', pvYaw);
  L(m.head.rotation, 'x', headX-m.torso.rotation.x*0.7); L(m.head.rotation, 'y', headY);
  const arm = (o, f, v, fx) => { L(o.rotation, 'x', v[0]); L(o.rotation, 'y', v[1]); L(o.rotation, 'z', v[2]); L(f.rotation, 'x', fx); };
  arm(m.arms[0], m.fore[0], aL, fL); arm(m.arms[1], m.fore[1], aR, fR);
  const lx = A*s1*(1-fall);
  L(m.legs[0].rotation, 'x', lx); L(m.legs[1].rotation, 'x', -lx); L(m.legs[0].rotation, 'z', spread); L(m.legs[1].rotation, 'z', -spread);
  // keep the feet on the ground: find how far below the hip each foot's toe or heel reaches, and set the body so the lowest one just touches
  const reach = l => { const a = l.rotation.x, c = Math.cos(a)*Math.cos(l.rotation.z), sn = Math.sin(a); return Math.min(-W.HIP*c-0.177*sn, -W.HIP*c+0.03*sn)-0.06*Math.abs(Math.sin(l.rotation.z)); };
  const standY = -W.HIP-Math.min(reach(m.legs[0]), reach(m.legs[1])) + (gait ? 0 : Math.sin(t*1.9)*0.003);
  m.pv.rotation.x = -Math.PI/2*fall; m.pv.position.y = standY*(1-fall) + 0.125*fall;                                   // lying on its back
}
