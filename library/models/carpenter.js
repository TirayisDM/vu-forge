// ===== MODEL: carpenter =====
// A carpenter dressed like a lumberjack: checked flannel shirt with the sleeves rolled, braces, canvas trousers with turned-up cuffs, knit cap and boots, with a leather tool belt, a broad axe and a wooden mallet. Size: 1.8 m tall like the villager (cap to 1.86 m). Meshes: 8 (torso, 2 arms, 2 legs, broad axe, mallet, carried timber). Triangles: 1,008.
// Pivots: pv (whole body, at the feet), up (upper body at the hips: rotation.x bends, rotation.y twists), arms[0..1] (L, R shoulders), legs[0..1] (L, R hips), grips[0..1] (L, R fists; rotation is the wrist), belt[0..1] (L hip: mallet loop, R hip: axe frog).
// Poses: stand, walk, roll, lift, carry, split, hew, build, check, stow, dead. Extra groups: none (the logs, timbers and roof are the lumber and roofing models below).
const CARPENTER = {
  HIP:0.92,
  GAIT:{walk:[0.35, 0.9], roll:[0.22, 0.75], carry:[0.28, 0.8]},              // hip swing (rad), strides/s: speed = 4*HIP*sin(swing)*hz = walk 1.13, roll 0.6, carry 0.81 m/s
  LOG:{L:4.6, R:0.2},                                                          // a log: 4.6 m long, 0.2 m radius (0.4 m across); it splits into four quarter timbers of the same length
  SPLIT:{cycle:1.2, hit:0.66},                                                 // split: one overhead blow every 1.2 s, the axe lands at 66 % of the cycle
  HEW:{cycle:1.0, hit:0.62},                                                   // hew: one downward stroke of the broad axe a second
  BUILD:{hz:1.6},                                                              // build: mallet blows per second
  CHECK:{cycle:3.2, swing:[[0, 0], [0.12, 0], [0.42, 1], [0.55, 1], [0.82, 0.08], [0.9, 0], [1, 0]]},   // check: the door's opening (0 shut to 1 open) through each 3.2 s cycle; set the door from the same table
  STOW:{dur:2.6, mallet:0.32, axe:0.66},                                       // stow: one-off, 2.6 s; the mallet goes on the belt at 32 %, the axe at 66 %
  REACH:0.75,                                                                  // split and hew: the blade lands about this far in front of his feet
  cache:{}
};
function carpenterGeos(v){
  v = v || 0; if(CARPENTER.cache[v]) return CARPENTER.cache[v];
  const S = a => a.map(col);
  const CK = [[['#4c7342', '#476d3e'], ['#33502f', '#304b2c'], ['#1d2a1c', '#1a2619']], [['#41608a', '#3c5a82'], ['#2d4260', '#2a3e5a'], ['#1b2333', '#19202f']], [['#a0703e', '#97693a'], ['#6d4c2c', '#664729'], ['#35271b', '#302318']]][v % 3].map(S);
  const check = (x, y, z) => { const a = Math.floor((x+z+10)/0.085) % 2, b = Math.floor((y+10)/0.085) % 2; return a && b ? CK[2] : (a || b) ? CK[1] : CK[0]; };
  const TROU = S(['#6e6450', '#655c49', '#776c57']), CUFF = S(['#857a63']), BOOT = S(['#3a2a1e', '#33251b']), BRACE = S(['#4a3424']);
  const BELT = S(['#7a5432', '#6e4b2c']), POUCH = S(['#8a6038', '#80592f']), SKIN = S(['#d9a57e', '#d09c76']);
  const HAIR = S([['#7a4a28', '#6e4224'], ['#3a2a1c', '#33251a'], ['#a09a90', '#948e85']][v % 3]), CAP = S([['#8c3b2e', '#833629'], ['#5d6b3a', '#566335'], ['#c8b88e', '#bdad84']][v % 3]);
  const WOOD = S(['#9a7a52', '#8d6e48']), IRON = S(['#5f6368', '#676b70']), EDGE = S(['#b5b9be']), MALLET = S(['#a8875c', '#9c7c53']), BAND = S(['#4b4f54']);
  const BARK = S(['#5e4632', '#54402e', '#66503a']), SPLIT = S(['#d2b483', '#c9a978', '#d8bd8e']), R = CARPENTER.LOG.R, LL = CARPENTER.LOG.L;
  const rr = mulberry(6203+v*37);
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
  const box = (a, b, c, sa, sb, sc) => new THREE.BoxGeometry(a, b, c, sa || 1, sb || 1, sc || 1), ico = (r, d) => new THREE.IcosahedronGeometry(r, d), cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n);
  // a quarter of a split log, carried on the shoulder: along z, centred on its length, the right-angle corner at the origin
  const qs = new THREE.Shape(); qs.moveTo(0, 0); qs.lineTo(R, 0); qs.lineTo(R*Math.SQRT1_2, R*Math.SQRT1_2); qs.lineTo(0, R); qs.lineTo(0, 0);
  const qg = new THREE.ExtrudeGeometry(qs, {depth:LL, bevelEnabled:false, steps:1, curveSegments:1});
  const bark = (x, y) => Math.hypot(x, y) > R*0.8 ? BARK : SPLIT;
  return CARPENTER.cache[v] = {
    // upper body from the hips (origin 0.92 m up): checked flannel shirt, braces, tool belt with two pouches, head, full beard, knit cap
    torso: merge([[box(0.41, 0.58, 0.24, 4, 6, 2), M4(0, 0.28, 0), check], [box(0.43, 0.2, 0.26), M4(0, -0.06, 0), TROU], [box(0.2, 0.05, 0.2), M4(0, 0.575, 0.01), CK[1]],
      [box(0.035, 0.5, 0.02), M4(0.1, 0.33, 0.126), BRACE], [box(0.035, 0.5, 0.02), M4(-0.1, 0.33, 0.126), BRACE], [box(0.035, 0.5, 0.02), M4(0, 0.33, -0.126, 0, 0, 0.32), BRACE], [box(0.035, 0.5, 0.02), M4(0, 0.33, -0.126, 0, 0, -0.32), BRACE],
      [box(0.455, 0.065, 0.275), M4(0, 0.03, 0), BELT], [box(0.06, 0.05, 0.02), M4(0, 0.03, 0.14), IRON],
      [box(0.12, 0.15, 0.07), M4(0.15, -0.06, 0.155, 0.08), POUCH], [box(0.11, 0.13, 0.07), M4(-0.15, -0.05, 0.155, 0.08), POUCH], [box(0.05, 0.1, 0.06), M4(-0.21, -0.05, 0.08), POUCH],
      [cyl(0.065, 0.075, 0.1, 6), M4(0, 0.6, 0), SKIN], [ico(0.115, 1), M4(0, 0.725, 0.005, 0, 0, 0, 0.92, 1.05, 1), SKIN], [box(0.2, 0.09, 0.1), M4(0, 0.71, -0.075), HAIR],
      [box(0.18, 0.13, 0.08), M4(0, 0.645, 0.08), HAIR], [box(0.21, 0.07, 0.1), M4(0, 0.69, 0.045), HAIR], [box(0.12, 0.07, 0.06), M4(0, 0.585, 0.085), HAIR],
      [cyl(0.122, 0.126, 0.12, 9), M4(0, 0.81, -0.005), CAP], [cyl(0.13, 0.13, 0.045, 9), M4(0, 0.77, -0.005), CAP], [cyl(0.09, 0.122, 0.05, 9), M4(0, 0.895, -0.005), CAP]]),
    // arm: checked sleeve rolled to the elbow, bare forearm and fist
    arm: merge([[box(0.12, 0.27, 0.13, 1, 3, 1), M4(0, -0.135, 0), check], [box(0.135, 0.055, 0.145), M4(0, -0.28, 0), CK[1]], [box(0.1, 0.2, 0.105), M4(0, -0.4, 0), SKIN], [box(0.09, 0.09, 0.1), M4(0, -0.54, 0), SKIN]]),
    // leg: canvas trousers with a turned-up cuff, laced boots
    leg: merge([[box(0.155, 0.66, 0.175), M4(0, -0.33, 0), TROU], [box(0.172, 0.06, 0.19), M4(0, -0.68, 0), CUFF], [box(0.165, 0.16, 0.19), M4(0, -0.78, 0.01), BOOT], [box(0.165, 0.12, 0.3), M4(0, -0.86, 0.05), BOOT]]),
    // broad axe: origin at the grip near the end of the haft, haft along +z, the wide blade hangs below the head (-y), its long edge parallel to the haft
    axe: merge([[cyl(0.018, 0.021, 0.7, 6), M4(0, 0, 0.27, Math.PI/2), WOOD], [box(0.045, 0.065, 0.07), M4(0, 0, 0.6), IRON], [box(0.022, 0.1, 0.08), M4(0, -0.075, 0.6), IRON],
      [box(0.016, 0.11, 0.26), M4(0, -0.17, 0.6), IRON], [box(0.016, 0.06, 0.12), M4(0, -0.15, 0.48, -0.45), IRON], [box(0.018, 0.022, 0.29), M4(0, -0.232, 0.6), EDGE]]),
    // carpenter's mallet: origin at the grip, handle along +z, round wooden head across it (striking faces up and down), iron bands
    mallet: merge([[cyl(0.016, 0.019, 0.36, 6), M4(0, 0, 0.12, Math.PI/2), WOOD], [cyl(0.058, 0.058, 0.2, 8), M4(0, 0, 0.3), MALLET], [cyl(0.061, 0.061, 0.02, 8), M4(0, 0.085, 0.3), BAND], [cyl(0.061, 0.061, 0.02, 8), M4(0, -0.085, 0.3), BAND]]),
    // the quarter timber he carries on his right shoulder
    timber: merge([[qg, new THREE.Matrix4().set(1, 0, 0, -R*0.42, 0, 1, 0, -R*0.42, 0, 0, 1, -LL/2, 0, 0, 0, 1), bark]])
  };
}
function buildCarpenter(seed){
  const rnd = mulberry((seed || 1)*3011+17), v = (rnd()*3)|0, geo = carpenterGeos(v), W = CARPENTER;
  const G = () => new THREE.Group(), g = G(), pv = G(), up = G();
  const mk = (ge, p, x, y, z) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.position.set(x || 0, y || 0, z || 0); p.add(m); return m; };
  g.add(pv); up.position.y = W.HIP; mk(geo.torso, up); pv.add(up);
  const arms = [0.27, -0.27].map(x => { const a = G(); a.position.set(x, 0.52, 0); mk(geo.arm, a); up.add(a); return a; });
  const legs = [0.105, -0.105].map(x => { const l = G(); l.position.set(x, W.HIP, 0); mk(geo.leg, l); pv.add(l); return l; });
  const grips = arms.map(a => { const q = G(); q.position.set(0, -0.55, 0.02); a.add(q); return q; });
  // belt: mallet hangs head up through a loop on the left hip, the axe stands head up in a frog on the right hip, haft down the thigh
  const belt = [[0.255, -0.3, 0.12, -Math.PI/2, 0, -0.1], [-0.275, -0.6, 0.02, -Math.PI/2+0.06, 0, Math.PI+0.06]].map(([x, y, z, rx, ry, rz]) => { const b = G(); b.position.set(x, y, z); b.rotation.set(rx, ry, rz); up.add(b); return b; });
  const axe = G(), mallet = G(); mk(geo.axe, axe); mk(geo.mallet, mallet); belt[0].add(mallet); belt[1].add(axe);
  const timber = mk(geo.timber, up, -0.2, 0.68, 0.05); timber.rotation.z = 0.5; timber.visible = false;   // on the right shoulder
  return {g, pv, up, arms, legs, grips, belt, axe, mallet, timber, seed, variant:v, at:{axe:'belt', mallet:'belt'}, k:{ph:0, amt:0, dead:0, st:0}};
}
function poseCarpenter(m, pose, t, dt){
  const W = CARPENTER, k = m.k, e = Math.min(1, dt*9), L = (o, key, v) => { o[key] += (v-o[key])*e; };
  const sm = x => { x = Math.max(0, Math.min(1, x)); return x*x*(3-2*x); };
  const key = (K, u) => { let i = 0; while(i < K.length-2 && u > K[i+1][0]) i++; const a = K[i], b = K[i+1], f = sm((u-a[0])/(b[0]-a[0])); return a.slice(1).map((x, j) => x+(b[j+1]-x)*f); };
  k.st = pose === 'stow' ? k.st+dt : 0; const us = Math.min(1, k.st/W.STOW.dur);
  // where the tools are: in a fist or on the belt
  const want = {split:['R', 'belt'], hew:['R', 'belt'], build:['belt', 'R'], check:['R', 'L'], stow:[us < W.STOW.axe ? 'R' : 'belt', us < W.STOW.mallet ? 'L' : 'belt']}[pose] || ['belt', 'belt'];
  const put = (o, name, where) => { if(m.at[name] === where) return; (where === 'R' ? m.grips[1] : where === 'L' ? m.grips[0] : m.belt[name === 'axe' ? 1 : 0]).add(o); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); m.at[name] = where; };
  put(m.axe, 'axe', want[0]); put(m.mallet, 'mallet', want[1]);
  const gait = W.GAIT[pose];
  k.amt += ((gait ? 1 : 0)-k.amt)*Math.min(1, dt*5); if(gait){ k.sw = gait[0]; k.hz = gait[1]; }
  k.ph += dt*(k.hz || 0.9)*Math.PI*2*k.amt;
  const s1 = Math.sin(k.ph), A = (k.sw || 0.35)*k.amt;
  k.dead = pose === 'dead' ? Math.min(1, k.dead+dt/0.7) : Math.max(0, k.dead-dt*1.5); const fall = k.dead*k.dead;
  let bend = 0.03, twist = 0, aL = -A*0.9*s1, aR = A*0.9*s1, zL = 0.06, zR = -0.06, wL = 0, wR = 0, stride = 0, spread = 0.03, fast = false;
  if(pose === 'stand'){ aL += Math.sin(t*1.2)*0.03; aR -= Math.sin(t*1.2)*0.03; }
  if(pose === 'roll'){ bend = 0.85; aL = aR = -0.78+0.08*Math.sin(k.ph*2); zL = -0.02; zR = 0.02; wL = wR = 0.6; }      // bent over, both hands on the log in front, walking it along
  if(pose === 'lift'){ bend = 1.15; aL = aR = -0.3; zL = -0.04; zR = 0.04; stride = 0.32; spread = 0.16; }        // bent right over to pick up or set down a timber
  if(pose === 'carry'){ bend = 0.02; aR = -2.05; zR = 0.1; wR = 0.9; aL = -A*0.9*s1; }                            // timber on the right shoulder, steadied by the right hand
  if(pose === 'split'){
    // overhead blows on the end of the log in front: axe up and back over the head, down hard, a moment on the log, then up again
    const u = (t % W.SPLIT.cycle)/W.SPLIT.cycle, [ph, b, cock] = key([[0, -0.6, 0.48, 0.25], [0.5, -2.95, 0.12, 0.7], [0.56, -2.95, 0.12, 0.7], [0.66, -0.52, 0.5, 0], [0.8, -0.5, 0.52, 0], [1, -0.6, 0.48, 0.25]], u);
    bend = b; aL = aR = ph-b; zL = -0.42; zR = 0.42; wR = Math.PI/2-cock; wL = wR; stride = 0.3; spread = 0.13; fast = true;
  }
  if(pose === 'hew'){
    // squaring a timber on the trestles: short downward strokes of the broad axe along the side of the timber in front
    const u = (t % W.HEW.cycle)/W.HEW.cycle, [ph, b, cock] = key([[0, -1.3, 0.35, 0.9], [0.5, -2.1, 0.25, 1.1], [0.62, -0.85, 0.5, 0.75], [0.75, -0.82, 0.5, 0.75], [1, -1.3, 0.35, 0.9]], u);
    bend = b; aL = aR = ph-b; zL = -0.42; zR = 0.42; wR = wL = Math.PI/2-cock; stride = 0.36; spread = 0.12; fast = true;
  }
  if(pose === 'build'){
    // fitting the frame: the left hand steadies a joint, the right drives a peg home with the mallet
    const p = (t*W.BUILD.hz) % 1, raise = p < 0.6 ? sm(p/0.6) : 1-sm((p-0.6)/0.14);
    bend = 0.25; aL = -1.25; zL = -0.3; wL = 0.4; aR = -0.95-1.1*raise; zR = 0.25; wR = 0.9-0.9*raise; stride = 0.25; spread = 0.1; fast = true;
  }
  if(pose === 'check' || pose === 'stow'){
    // check: the axe hangs from the right fist, the mallet from the left; he swings the door open with his left hand and lets it back shut
    const u = (t % W.CHECK.cycle)/W.CHECK.cycle, open = pose === 'check' ? key(W.CHECK.swing.map(([a, b]) => [a, b]), u)[0] : 0;
    bend = 0.08; twist = 0.25; aL = -0.75-0.55*open; zL = 0.05+0.25*open; wL = Math.PI/2; aR = 0.04; zR = -0.1; wR = Math.PI/2; stride = 0.18;
    if(pose === 'stow'){
      // stow: the mallet goes into its loop on the left hip, the axe into its frog on the right, then the thumbs hook the belt
      const [l, r, b] = key([[0, 0, 0, 0.05], [0.22, 0.35, 0, 0.12], [0.32, 0.25, 0, 0.12], [0.42, 0.05, -0.3, 0.06], [0.58, 0.05, 0.38, 0.14], [0.66, 0.05, 0.3, 0.14], [0.78, 0.15, 0.15, 0.04], [1, 0.18, 0.18, 0.02]], us);
      aL = l; aR = r; bend = b; twist = 0.25*(1-us); zL = 0.22+0.1*(us > 0.7); zR = -0.22-0.1*(us > 0.7); wL = us < W.STOW.mallet ? Math.PI/2 : 0; wR = us < W.STOW.axe ? Math.PI/2 : 0; stride = 0.18*(1-us);
    }
  }
  if(pose === 'dead'){ bend = 0; twist = 0; aL = -0.2; aR = -0.2; zL = 1.25; zR = -1.3; stride = 0; spread = 0.12; }
  m.timber.visible = pose === 'carry';
  const ee = fast ? Math.min(1, dt*30) : e, LL = (o, key, v) => { o[key] += (v-o[key])*ee; };
  LL(m.up.rotation, 'x', bend*(1-fall)); L(m.up.rotation, 'y', twist);
  LL(m.arms[0].rotation, 'x', aL); LL(m.arms[1].rotation, 'x', aR); L(m.arms[0].rotation, 'z', zL); L(m.arms[1].rotation, 'z', zR);
  LL(m.grips[0].rotation, 'x', wL); LL(m.grips[1].rotation, 'x', wR);
  const lx = A*s1*(1-fall);
  L(m.legs[0].rotation, 'x', lx-stride*0.5); L(m.legs[1].rotation, 'x', -lx+stride*0.5); L(m.legs[0].rotation, 'z', spread); L(m.legs[1].rotation, 'z', -spread);
  const reach = l => { const a = l.rotation.x, c = Math.cos(a)*Math.cos(l.rotation.z), sn = Math.sin(a); return Math.min(-W.HIP*c-0.2*sn, -W.HIP*c+0.1*sn)-0.08*Math.abs(Math.sin(l.rotation.z)); };
  const standY = -W.HIP-Math.min(reach(m.legs[0]), reach(m.legs[1]));
  m.pv.rotation.x = -Math.PI/2*fall; m.pv.position.y = standY*(1-fall) + 0.13*fall;
}

// ===== MODEL: lumber =====
// The carpenter's timber: a pile of logs on two skids, the log he rolls off it and splits into four quarter timbers, and (in m.yard) his work area inside the foundation: two trestles and the stack of split timbers. Size: pile 4.7 x 1.25 m and 1.2 m tall on skids 2.4 m long; with the splitting ground in front it covers 5.0 x 5.4 m (16.4 x 17.7 ft). Yard 3.4 x 4.6 m (11 x 15 ft). Meshes: 6 (ground and skids, pile, 4 quarters) + 2 in the yard (trestles, stack). Triangles: 424 + 296 to 584 in the yard (0 to 24 timbers).
// Pivots: log (the working log, at its axis: position and rotation.x roll it), q[0..3] (the four quarters inside it; the pose spreads them). m.pile and m.stack show a number of logs / timbers by draw range.
// Poses: state (shows m.logs, m.roll, m.split, m.taken and m.stacked, which the game sets), pile, rolled, split, cycle (loops one log, for viewing). Extra groups: m.yard (the work area, origin at its centre; the game puts it in the middle of the foundation).
const LUMBER = {
  LOGS:6, ROLL:3.2, LAND:1.4,                                                  // logs in a full pile; where the log is split (in front of the pile's centre, along +z); where a log lands when it comes off the pile
  HALF:0.6, QUARTER:0.15,                                                      // how far the halves fall apart, and the quarters within each half (m)
  ORDER:[3, 0, 2, 1],                                                          // the order the quarters are carried away (m.taken counts along this)
  STACK:24,                                                                    // timbers the yard can hold; slot 0 is on the trestles, the rest stack four to a layer
  cache:{}
};
function lumberGeos(){
  if(LUMBER.cache.g) return LUMBER.cache.g;
  const S = a => a.map(col), R = CARPENTER.LOG.R, LL = CARPENTER.LOG.L;
  const BARKS = [['#5e4632', '#54402e'], ['#66503a', '#5c4733'], ['#4f3c2b', '#584330']].map(S), END = S(['#cfae7c', '#c5a473']), SPLIT = S(['#d2b483', '#c9a978', '#d8bd8e']);
  const SKID = S(['#6b5238', '#62492f']), EARTH = S(['#7d6449', '#76603f']), CHIP = S(['#dcc394', '#cfb486', '#a88a5e']), TRESTLE = S(['#8a6a45', '#7d5f3d', '#96744c']);
  const rr = mulberry(9901);
  const M4 = (x, y, z, rx, ry, rz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(1, 1, 1));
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
  const strut = (a, b, r, n) => { const d = new THREE.Vector3().subVectors(b, a), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    return [new THREE.CylinderGeometry(r, r, d.length(), n || 5), new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1))]; };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  // a quarter log along x, origin on the log's axis, filling the angles 0 to 90 degrees in the (z, y) plane; bark outside, split faces and end grain pale
  const quarter = () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(R, 0); s.lineTo(R*Math.SQRT1_2, R*Math.SQRT1_2); s.lineTo(0, R); s.lineTo(0, 0);
    const g = new THREE.ExtrudeGeometry(s, {depth:LL, bevelEnabled:false, steps:1, curveSegments:1});
    g.applyMatrix4(new THREE.Matrix4().set(0, 0, -1, LL/2, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1)); return g; };   // shape (z, y) extruded along -x
  const qPick = bk => (x, y, z) => Math.hypot(y, z) > R*0.8 && Math.abs(x) < LL/2-0.01 ? bk : SPLIT;
  // the pile: three logs on the skids, two on them, one on top; listed bottom up, so drawing fewer takes them off the top first
  const slots = [[-0.42, R], [0, R], [0.42, R], [-0.21, R+0.36], [0.21, R+0.36], [0, R+0.72]].map(([z, y]) => ({y:y+0.1, z}));
  const pile = slots.map(s => { const bk = BARKS[(rr()*3)|0]; return [new THREE.CylinderGeometry(R, R, LL+(rr()-0.5)*0.1, 8), M4((rr()-0.5)*0.12, s.y, s.z, Math.PI/8, 0, Math.PI/2), x => Math.abs(x) > LL/2-0.08 ? END : bk]; });
  const pileGeo = merge(pile);
  // ground: two skids under the pile running out to the landing, chips and bark round the splitting spot
  const base = [];
  for(const x of [-1.3, 1.3]) base.push([new THREE.BoxGeometry(0.14, 0.1, 2.4), M4(x, 0.05, 0.3), SKID]);
  base.push([new THREE.BoxGeometry(5.0, 0.015, 2.6, 4, 1, 2), M4(0, 0.008, LUMBER.ROLL), EARTH]);
  for(let i=0;i<26;i++){ const r = 0.03+rr()*0.04; base.push([new THREE.TetrahedronGeometry(r), M4((rr()-0.5)*4.6, r, LUMBER.ROLL+(rr()-0.5)*2.2, rr()*6, rr()*6, 0), CHIP]); }
  // the yard: two trestles (sawhorses) for hewing on, two bearers for the stack, chips
  const yard = [];
  for(const z of [-1.5, 1.5]){ yard.push([new THREE.BoxGeometry(0.9, 0.1, 0.14), M4(1.0, 0.62, z), TRESTLE]);
    for(const sx of [-1, 1]) for(const sz of [-1, 1]) yard.push([...strut(V(1.0+sx*0.32, 0.6, z), V(1.0+sx*0.42, 0, z+sz*0.2), 0.03, 5), TRESTLE]); }
  for(const z of [-1.6, 1.6]) yard.push([new THREE.BoxGeometry(1.7, 0.1, 0.14), M4(-1.2, 0.05, z), SKID]);
  for(let i=0;i<22;i++){ const r = 0.03+rr()*0.04; yard.push([new THREE.TetrahedronGeometry(r), M4(1.0+(rr()-0.5)*1.4, r, (rr()-0.5)*4.2, rr()*6, rr()*6, 0), CHIP]); }
  // the stack, in the order it fills: slot 0 lies on the trestles, then layers of four on the bearers; each timber lies along z, a flat face down
  const stack = [], spots = [];
  for(let i=0;i<LUMBER.STACK;i++){
    const j = Math.floor((i-1)/4), c = (i-1) % 4, x = i === 0 ? 1.0-R*0.42 : -1.85+c*0.36+(j % 2)*0.08, y = i === 0 ? 0.67 : 0.1+j*0.205;
    stack.push([quarter(), M4(x, y, (rr()-0.5)*0.12, 0, Math.PI/2, 0), qPick(BARKS[(rr()*3)|0])]);
    spots.push(i === 0 ? {stand:[0.05, 0], yaw:Math.PI/2} : {stand:[-0.35, 0], yaw:-Math.PI/2});
  }
  const stackGeo = merge(stack);
  return LUMBER.cache.g = {base:merge(base), pile:pileGeo, quarter:merge([[quarter(), new THREE.Matrix4(), qPick(BARKS[0])]]), yard:merge(yard), stack:stackGeo, slots, spots, VERTS:stackGeo.attributes.position.count/LUMBER.STACK, pileVerts:pileGeo.attributes.position.count/LUMBER.LOGS};
}
function buildLumber(seed){
  const geo = lumberGeos(), g = new THREE.Group(), yard = new THREE.Group();
  const mk = (ge, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
  const own = src => { const sg = new THREE.BufferGeometry(); for(const n of ['position', 'normal', 'color']) sg.setAttribute(n, src.attributes[n]); sg.userData.shared = true; return sg; };
  mk(geo.base, g); const pile = mk(own(geo.pile), g);
  const log = new THREE.Group(); g.add(log); log.visible = false;
  const q = [0, 1, 2, 3].map(i => { const p = new THREE.Group(), m = mk(geo.quarter, p); m.rotation.x = -i*Math.PI/2; log.add(p); return p; });
  mk(geo.yard, yard); const stack = mk(own(geo.stack), yard);
  return {g, pile, log, q, yard, stack, extra:[yard], slots:geo.slots, spots:geo.spots, seed, logs:LUMBER.LOGS, work:false, roll:0, split:0, taken:0, stacked:0};
}
function poseLumber(m, pose, t, dt){
  const D = LUMBER, R = CARPENTER.LOG.R, geo = lumberGeos(), sm = x => { x = Math.max(0, Math.min(1, x)); return x*x*(3-2*x); };
  if(pose === 'pile'){ m.logs = D.LOGS; m.work = false; m.stacked = 0; }
  if(pose === 'rolled'){ m.logs = D.LOGS-1; m.work = true; m.roll = 1; m.split = 0; m.taken = 0; m.stacked = 0; }
  if(pose === 'split'){ m.logs = D.LOGS-1; m.work = true; m.roll = 1; m.split = 3; m.taken = 0; m.stacked = 0; }
  if(pose === 'cycle'){ const c = t % 16; m.logs = D.LOGS-1; m.work = true; m.roll = Math.min(1, c/4); m.split = Math.max(0, Math.min(3, (c-4.5)*0.8)); m.taken = Math.max(0, Math.min(4, Math.floor((c-9.5)/1.2))); m.stacked = m.taken; }
  m.pile.geometry.setDrawRange(0, Math.max(0, Math.min(D.LOGS, m.logs))*geo.pileVerts);
  m.stack.geometry.setDrawRange(0, Math.max(0, Math.min(D.STACK, m.stacked))*geo.VERTS);
  m.log.visible = m.work;
  if(!m.work) return;
  // roll: tumbles off the pile to the landing (first quarter), then rolls along the ground to the splitting spot, turning a whole number of quarter turns
  const s = m.slots[Math.max(0, Math.min(D.LOGS-1, m.logs))], r = Math.max(0, Math.min(1, m.roll)), a = sm(r/0.25), b = Math.max(0, (r-0.25)/0.75);
  const turns = Math.round((D.ROLL-s.z)/R/(Math.PI/2))*Math.PI/2;
  m.log.position.set(0, r < 0.25 ? s.y+(R-s.y)*a+0.15*Math.sin(a*Math.PI) : R, r < 0.25 ? s.z+(D.LAND-s.z)*a : D.LAND+(D.ROLL-D.LAND)*b);
  m.log.rotation.x = m.split > 0 ? 0 : turns*(r < 0.25 ? a*(D.LAND-s.z) : (D.LAND-s.z)+b*(D.ROLL-D.LAND))/(D.ROLL-s.z);
  // split: 0-1 the log opens into halves that fall flat side down, 1-2 the near half (+z) opens into quarters, 2-3 the far half
  const s1 = sm(Math.min(1, m.split));
  m.q.forEach((p, i) => {
    const h = i === 0 || i === 3 ? 1 : -1, qs = i === 0 || i === 2 ? -1 : 1, s2 = sm(m.split-(h > 0 ? 1 : 2));
    p.rotation.x = -h*Math.PI/2*s1; p.position.set(0, -R*s1, h*D.HALF*s1+qs*D.QUARTER*s2);
    p.visible = D.ORDER.indexOf(i) >= m.taken;
  });
}

// ===== MODEL: roofing =====
// What the carpenter adds to a stone house: wall plates and tie beams, a pitched rafter roof with a ridge beam, wooden shingles, boarded gables with barge boards, a plank door in a frame and four windows with frames, crosses and open shutters. Size: covers footprint w x d (default 6 x 8 m, 19.7 x 26.2 ft) on walls topping out at wallTop (default 3.22 m); 40 degree pitch, ridge boards at 6.07 m at the defaults (19.9 ft); eaves 0.45 m and gables 0.3 m over. Meshes: 2 (roof and frames, door). Triangles: 2,836.
// Pivots: door (at the hinge, on the front wall's +x jamb: rotation.y opens it outward, ROOFING.DOOR_OPEN fully). The roof mesh draws in building order, so m.progress shows it going up.
// Poses: progress (shows m.progress 0 to 1, which the game sets, and m.door from m.open 0 to 1), frame, done, open, cycle (builds over 12 s, for viewing). Extra groups: none.
const ROOFING = {
  PITCH:40*Math.PI/180, EAVE:0.45, GABLE:0.3, WALL:0.45,                        // roof pitch, overhang at the eaves and gables, wall thickness (the foundation band)
  DOOR:{w:1.0, h:2.0}, OPEN_DOOR:{w:1.2, h:2.24},                              // the door leaf, and the opening the walls must leave for it and its frame (front wall, +z, centred, from the floor up)
  WIN:{w:0.8, h:0.9, sill:1.0, z:0.25}, OPEN_WIN:{w:1.0, y0:0.93, y1:1.98},    // windows: light size, sill above the floor, centred at z = +-d*z on both long walls; the opening the walls leave (width, and from/to above the floor)
  DOOR_OPEN:1.35,
  cache:{}
};
function roofingGeos(w, d, top, floor){
  const key = [w, d, top, floor].map(x => x.toFixed(2)).join('x'); if(ROOFING.cache[key]) return ROOFING.cache[key];
  const S = a => a.map(col), RF = ROOFING, T = RF.WALL, P = RF.PITCH;
  const TIMBER = S(['#8a6a45', '#7d5f3d', '#96744c']), DARKT = S(['#6b5136', '#634a31']), SHING = [['#7d7464', '#756c5d'], ['#8a7f6c', '#827765'], ['#6f675a', '#696154'], ['#948a76', '#8c826f']].map(S);
  const BOARD = S(['#9a7a52', '#8f7049', '#a3835a']), FRAME = S(['#c8b89a', '#bfae8f']), DOOR = S(['#7a5a3a', '#715336', '#82603f']), IRON = S(['#3f4246', '#46494d']), SHUT = S(['#5e7a5a', '#58735a', '#64805f']);
  const rr = mulberry(4409+((w*100)|0)+((d*100)|0)*3);
  const M4 = (x, y, z, rx, ry, rz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(1, 1, 1));
  const merge = parts => {
    const pos = [], cl = [];
    for(const [g0, m, set0] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const Q = g.attributes.position, set = set0.one ? set0.one[(rr()*set0.one.length)|0] : set0;
      for(let i=0;i<Q.count;i+=3){ const c = set[(rr()*set.length)|0]; for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); } }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); out.userData.shared = true; return out;
  };
  const box = (a, b, c) => new THREE.BoxGeometry(a, b, c);
  const beam = (a, b, sw, sh, set) => { const d = new THREE.Vector3().subVectors(b, a), len = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.normalize());
    return [box(sw, sh, len), new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1)), set]; };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const hw = w/2, hd = d/2, rise = hw*Math.tan(P), ridge = top+0.12+rise, L = d+RF.GABLE*2, ex = hw+RF.EAVE, ey = top+0.12-RF.EAVE*Math.tan(P);
  const parts = [];
  // wall plates on the long walls, tie beams across
  for(const s of [1, -1]) parts.push([box(0.2, 0.12, d), M4(s*(hw-T/2), top+0.06, 0), DARKT]);
  for(let i=0;i<4;i++) parts.push([box(w-0.1, 0.12, 0.14), M4(0, top+0.06, -hd+0.5+i*(d-1)/3), DARKT]);
  // rafters in pairs, ridge beam
  const n = Math.max(3, Math.round(L/0.9));
  for(let i=0;i<=n;i++){ const z = -L/2+0.08+i*(L-0.16)/n; for(const s of [1, -1]) parts.push(beam(V(s*ex, ey, z), V(0, ridge-0.02, z), 0.09, 0.14, TIMBER)); }
  parts.push([box(0.12, 0.2, L), M4(0, ridge, 0), TIMBER]);
  // boarded gables, front and back, with barge boards along the edges
  for(const sz of [1, -1]){
    for(let x=-hw+0.2; x<hw; x+=0.4){ const hh = rise*(1-(Math.abs(x)+0.14)/hw); if(hh > 0.05) parts.push([box(0.39, hh, 0.04), M4(x, top+0.12+hh/2, sz*(hd-0.03)), {one:[BOARD]}]); }
    for(const s of [1, -1]) parts.push(beam(V(s*ex, ey-0.02, sz*(L/2)), V(0, ridge+0.06, sz*(L/2)), 0.04, 0.24, DARKT));
  }
  // shingles: courses from the eaves up to the ridge on both slopes, each course broken into runs with their own shade
  const slope = Math.hypot(ex, ridge-ey), C = 8, cw = slope/C;
  for(let c=0;c<C;c++) for(const s of [1, -1]){
    const f = (c+0.5)/C, x = s*ex*(1-f), y = ey+(ridge-ey)*f+0.12, off = (c % 2)*0.75;
    for(let z=-L/2-off; z<L/2; z+=1.5){ const z0 = Math.max(-L/2, z), z1 = Math.min(L/2, z+1.5); if(z1-z0 < 0.05) continue;
      parts.push([box(cw*1.18, 0.05, z1-z0), M4(x, y, (z0+z1)/2, 0, 0, -s*(P-0.03)), {one:SHING}]); }
  }
  for(const s of [1, -1]) parts.push([box(0.26, 0.05, L+0.04), M4(s*0.09, ridge+0.12, 0, 0, 0, -s*0.6), {one:[DARKT]}]);       // ridge boards
  // the door frame: jambs, lintel and a sill board, in the middle of the front wall
  const dw = RF.DOOR.w, dh = RF.DOOR.h, fz = hd-T/2;
  for(const s of [1, -1]) parts.push([box(0.1, dh+0.06, T+0.02), M4(s*(dw/2+0.05), floor+dh/2+0.03, fz), FRAME]);
  parts.push([box(dw+0.4, 0.18, T+0.04), M4(0, floor+dh+0.15, fz), DARKT], [box(dw+0.2, 0.04, T+0.1), M4(0, floor+0.02, fz+0.03), DARKT]);
  // windows on both long walls: frame, cross, a projecting sill, and two board shutters folded back flat against the wall
  const ww = RF.WIN.w, wh = RF.WIN.h, wy = floor+RF.WIN.sill+wh/2;
  for(const sx of [1, -1]) for(const sz of [1, -1]){
    const x = sx*(hw-T/2), z = sz*d*RF.WIN.z, ox = sx*(hw+0.03);
    parts.push([box(T+0.02, 0.08, ww+0.16), M4(x, wy+wh/2+0.04, z), FRAME], [box(T+0.12, 0.07, ww+0.24), M4(x+sx*0.05, wy-wh/2-0.035, z), DARKT]);
    for(const s of [1, -1]) parts.push([box(T+0.02, wh, 0.1), M4(x, wy, z+s*(ww/2+0.05)), FRAME]);
    parts.push([box(0.06, wh, 0.05), M4(x+sx*0.08, wy, z), FRAME], [box(0.06, 0.05, ww), M4(x+sx*0.08, wy+0.08, z), FRAME]);
    for(const s of [1, -1]){ const cz = z+s*(ww/2+0.1+ww/4);
      parts.push([box(0.04, wh, ww/2), M4(ox, wy, cz), {one:[SHUT]}], [box(0.05, 0.05, ww/2+0.04), M4(ox+sx*0.02, wy+wh*0.3, cz), IRON], [box(0.05, 0.05, ww/2+0.04), M4(ox+sx*0.02, wy-wh*0.3, cz), IRON]); }
  }
  // the door leaf, built at its hinge: planks hung from the +x jamb, reaching to -x, ledges and a brace on the inside, strap hinges and a ring handle outside
  const door = [];
  for(let i=0;i<5;i++) door.push([box(dw/5-0.008, dh-0.02, 0.05), M4(-(i+0.5)*dw/5, dh/2, 0), {one:[DOOR]}]);
  for(const y of [0.3, dh-0.3]) door.push([box(dw-0.1, 0.12, 0.04), M4(-dw/2, y, -0.045), DARKT]);
  door.push(beam(V(-0.08, 0.36, -0.045), V(-dw+0.08, dh-0.36, -0.045), 0.1, 0.035, DARKT));
  for(const y of [0.3, dh-0.3]) door.push([box(0.62, 0.05, 0.02), M4(-0.3, y, 0.035), IRON]);
  door.push([new THREE.TorusGeometry(0.045, 0.01, 4, 8), M4(-dw+0.14, 1.0, 0.05), IRON]);
  return ROOFING.cache[key] = {roof:merge(parts), door:merge(door), ridge, hinge:[dw/2, floor+0.005, hd-0.06]};
}
function buildRoofing(seed, w, d, wallTop, floor){
  w = w || 6; d = d || 8; wallTop = wallTop || 3.22; floor = floor === undefined ? 0.46 : floor;
  const geo = roofingGeos(w, d, wallTop, floor), g = new THREE.Group();
  const sg = new THREE.BufferGeometry(); for(const n of ['position', 'normal', 'color']) sg.setAttribute(n, geo.roof.attributes[n]); sg.userData.shared = true;
  const roof = new THREE.Mesh(sg, chickMat); roof.castShadow = true; roof.receiveShadow = true; g.add(roof);
  const door = new THREE.Group(); door.position.set(...geo.hinge); g.add(door);
  const leaf = new THREE.Mesh(geo.door, chickMat); leaf.castShadow = true; door.add(leaf);
  return {g, roof, door, ridge:geo.ridge, w, d, wallTop, floor, seed, progress:1, open:0, tris:geo.roof.attributes.position.count/3};
}
function poseRoofing(m, pose, t, dt){
  const fixed = {frame:0.42, done:1, open:1};
  const p = pose === 'cycle' ? Math.min(1, (t % 15)/12) : pose in fixed ? fixed[pose] : Math.max(0, Math.min(1, m.progress));
  const o = pose === 'open' ? 1 : pose === 'cycle' ? Math.max(0, Math.sin(Math.max(0, (t % 15)-12.2)*Math.PI/2.6)) : pose in fixed ? 0 : Math.max(0, Math.min(1, m.open));
  m.roof.geometry.setDrawRange(0, Math.round(p*m.tris)*3);
  m.door.visible = p > 0.97; m.door.rotation.y = ROOFING.DOOR_OPEN*o;
}
