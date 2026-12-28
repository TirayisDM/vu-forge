// ===== MODEL: orc =====
// Orc: a little taller than a villager and heavy-bellied, small ears, tusks, a band of hair round the sides and back of a bald head; leather vest, wrapped feet; carries a big treasure sack and an axe. Size: 1.98 m tall (6.5 ft), 1.10 m wide with the sack at the belt (3.6 ft), 0.85 m front to back (2.8 ft). Meshes: 10 (8 body + sack, axe). Triangles: 1,642.
// Pivots: pv (whole body, pivoting at the feet), legs[0..1] (L, R hips), torso (hips: hunch and twist), head (base of neck), arms[0..1] (L, R shoulders), fore[0..1] (L, R elbows).
// Sockets: sock.handL, sock.handR (grip in each fist; rotation.x of handR is the wrist, used in the chop), sock.back (axe slung across the back), sock.beltR (sack at the belt), sock.shoulder (sack over the right shoulder), sock.ground (where dropped gear lies, in m.g).
// Poses: stand, walk, run, sneak, slash, carry, dead. Extra groups: none (props live inside m.g).
const ORC = {
  HIP:0.88,                                                                    // hip height, m
  SKIN:[['#5d7046', '#556841', '#65784d'], ['#6b7560', '#636d58', '#737d68'], ['#6f6a45', '#66613f', '#78734c'], ['#4a5a3c', '#435236', '#526342']],   // green, grey-green, olive-brown, dark green
  LEATHER:[['#5a4030', '#523a2b', '#634635'], ['#3f3a33', '#38332d', '#47413a']],                                                         // brown or black leather
  GAIT:{walk:[0.32, 1.0], run:[0.55, 1.7], sneak:[0.22, 0.6], carry:[0.3, 0.95]},                                                      // hip swing (rad), strides per second; speed = 4 * HIP * sin(swing) * hz
  CARRY_R:[-2.012, -2.087, -0.801, -2.5],                                                        // right arm holding the sack on the shoulder: [upper x, y, z, forearm x] (solved)
  cache:{}
};
function orcGeos(skin, leather){
  const key = skin+'_'+leather; if(ORC.cache[key]) return ORC.cache[key];
  const S = a => a.map(col), SK = S(ORC.SKIN[skin]), LE = S(ORC.LEATHER[leather]);
  const DK = SK.map(c => c.clone().multiplyScalar(0.7)), TR = S(['#4a4038', '#423930', '#524740']), WRAP = S(['#8a7a5e', '#7e6f55']), HAIR = S(skin === 1 ? ['#5c5852', '#66615a', '#524e48'] : ['#2a211a', '#31271f', '#231b15']);
  const TUSK = S(['#e6dcc0', '#d9cfb2']), EYE = S(['#c9361c']), PUP = S(['#120f0d']), MOUTH = S(['#2e1914']), IRON = S(['#666a6e', '#71757a', '#5b5f63']), BRASS = S(['#9c7a35']);
  const WOOD = S(['#6a4a2c', '#5f4228', '#755233']), SACK = S(['#8f7a52', '#85714c', '#9a845a']), ROPE = S(['#a08a5c', '#958052']), GOLD = S(['#d9a92e', '#e8bb3c', '#c99a25']), GEM = S(['#a3232e', '#2f7e9e']);
  const rr = mulberry(7717+skin*31+leather*101);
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
  const box = (a, b, c) => new THREE.BoxGeometry(a, b, c), ico = (r, d) => new THREE.IcosahedronGeometry(r, d), cone = (r, h, n) => new THREE.ConeGeometry(r, h, n), cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n);
  const out = {};
  // ---- torso: origin at the hips; a big bare belly under an open leather vest, wide belt, thick neck ----
  const vest = (x, y, z) => (z > 0.08 && Math.abs(x) < 0.17) || (y < 0.48 && Math.abs(x) < 0.2) ? SK : LE;             // the vest hangs open over the bare gut
  out.torso = merge([
    [box(0.46, 0.22, 0.34), M4(0, 0.03, 0), TR],                                                                         // trouser seat
    [ico(0.27, 1), M4(0, 0.3, 0.07, 0, 0, 0, 1.0, 0.95, 0.92), vest],                                                     // the gut
    [new THREE.BoxGeometry(0.56, 0.3, 0.34, 6, 2, 2), M4(0, 0.58, -0.03, 0.05, 0, 0), vest],                                                        // chest
    [ico(0.13, 1), M4(0.25, 0.68, -0.03, 0, 0, 0, 1.1, 0.8, 1.1), LE], [ico(0.13, 1), M4(-0.25, 0.68, -0.03, 0, 0, 0, 1.1, 0.8, 1.1), LE],   // shoulders
    [box(0.5, 0.07, 0.38), M4(0, 0.12, 0.03), LE], [box(0.08, 0.07, 0.02), M4(0, 0.12, 0.225), BRASS],                    // belt and buckle
    [box(0.18, 0.24, 0.03), M4(0, -0.06, 0.2, -0.08, 0, 0), LE],                                                         // a leather flap in front
    [cyl(0.1, 0.12, 0.1, 7), M4(0, 0.74, 0.0, 0.15, 0, 0), SK]                                                           // thick neck
  ]);
  // ---- head: origin at the base of the neck; bald dome, ring of hair round the sides and back, heavy jaw, tusks, small ears ----
  const hair = []; for(let i=0;i<12;i++){ const a = Math.PI*(0.5+i/11), r = 0.148; hair.push([box(0.075, 0.07+0.04*rr(), 0.035), M4(Math.sin(a)*r, 0.1, Math.cos(a)*r-0.025, -0.15*Math.cos(a), a, (rr()-0.5)*0.3), HAIR]); }   // a shaggy band low round the back of the skull, ear to ear
  out.head = merge([
    [ico(0.15, 1), M4(0, 0.17, -0.01, 0, 0, 0, 1.0, 0.98, 1.05), SK],
    [box(0.25, 0.12, 0.18), M4(0, 0.07, 0.06), SK],                                                                       // heavy jaw
    [box(0.24, 0.045, 0.07), M4(0, 0.215, 0.115, 0.15, 0, 0), DK],                                                       // brow ridge
    [box(0.07, 0.06, 0.06), M4(0, 0.155, 0.155, 0.2, 0, 0), SK], [box(0.1, 0.03, 0.04), M4(0, 0.13, 0.165), DK],         // broad flat nose
    ...[-1, 1].flatMap(s => [
      [box(0.04, 0.022, 0.012), M4(s*0.055, 0.185, 0.145), EYE], [box(0.014, 0.016, 0.006), M4(s*0.053, 0.185, 0.151), PUP],
      [cone(0.022, 0.09, 5), M4(s*0.075, 0.13, 0.13, -0.15, 0, -s*0.12), TUSK],                                         // big lower tusks
      [cone(0.032, 0.075, 4), M4(s*0.162, 0.175, 0.0, 0, 0, -s*1.1, 1, 1, 0.45), DK]                                     // small pointed ears
    ]),
    [box(0.16, 0.014, 0.012), M4(0, 0.085, 0.152), MOUTH],
    ...hair
  ]);
  // ---- arms ----
  out.arm = merge([[ico(0.1, 1), M4(0, -0.03, 0, 0, 0, 0, 1, 0.9, 1), LE], [box(0.15, 0.34, 0.16), M4(0, -0.18, 0), SK]]);
  out.fore = merge([[box(0.13, 0.22, 0.14), M4(0, -0.11, 0), SK], [box(0.15, 0.1, 0.155), M4(0, -0.24, 0), LE], [box(0.15, 0.13, 0.13), M4(0, -0.36, 0.01), SK], [box(0.04, 0.06, 0.05), M4(0.06, -0.32, 0.06, 0, 0, 0.3), SK]]);
  // ---- legs: origin at the hip; dark trousers, rag-wrapped feet ----
  const H = ORC.HIP;
  out.leg = merge([
    [box(0.24, 0.46, 0.25), M4(0, -0.22, 0.0), TR], [box(0.17, 0.36, 0.18), M4(0, -0.62, 0.0), TR],
    [box(0.19, 0.12, 0.2), M4(0, -0.78, 0.0), WRAP], [box(0.19, 0.08, 0.31), M4(0, -H+0.04, 0.05), WRAP], [box(0.16, 0.02, 0.08), M4(0, -0.76, 0.0, 0.3, 0, 0), LE]
  ]);
  // ---- props, origin at the grip ----
  // axe: haft along +z, the bit sticking out toward -y (forward, when the haft is raised overhead in a chop), a spike behind
  out.axe = merge([
    [cyl(0.025, 0.03, 0.8, 6), M4(0, 0, 0.24, Math.PI/2), WOOD], [box(0.07, 0.05, 0.06), M4(0, 0, -0.15), IRON],
    [box(0.035, 0.14, 0.14), M4(0, -0.075, 0.55), IRON], [box(0.03, 0.08, 0.26), M4(0, -0.17, 0.55), (x, y, z) => y < -0.2 ? S(['#9a9ea3']) : IRON],   // the bit, flaring to a pale edge
    [cone(0.03, 0.12, 4), M4(0, 0.09, 0.55, 0, 0, 0, 1, 1, 0.6), IRON], [box(0.06, 0.06, 0.06), M4(0, 0, 0.55), IRON]
  ]);
  // treasure sack: origin at the tied neck, the sack hanging below, coins and a goblet at the mouth
  out.sack = merge([
    [ico(0.2, 1), M4(0, -0.27, 0, 0, 0, 0, 1, 1.15, 0.9), SACK], [cyl(0.05, 0.08, 0.1, 7), M4(0, -0.05, 0), SACK], [box(0.11, 0.022, 0.11), M4(0, -0.035, 0, 0, 0.4, 0), ROPE],
    [cyl(0.065, 0.07, 0.05, 7), M4(0, 0.01, 0), SACK],
    ...[[0.025, 0.04, 0.015, 0.5], [-0.03, 0.045, -0.01, -0.4], [0.005, 0.05, 0.03, 0.9], [-0.01, 0.055, -0.03, 0.2]].map(([x, y, z, r]) => [cyl(0.024, 0.024, 0.006, 7), M4(x, y, z, r, 0, 0.3), GOLD]),
    [cyl(0.02, 0.012, 0.06, 6), M4(0.03, 0.07, -0.02, 0.3, 0, 0.2), GOLD], [ico(0.014, 0), M4(-0.03, 0.06, 0.02), GEM],
    [cyl(0.024, 0.024, 0.006, 7), M4(0.12, -0.25, 0.15, 1.2, 0, 0), GOLD], [box(0.08, 0.08, 0.01), M4(-0.1, -0.33, 0.17, 0.1, 0, 0.3), S(['#6f5c3c'])]   // a coin through a hole, and a patch
  ]);
  return ORC.cache[key] = out;
}
function buildOrc(seed){
  const rnd = mulberry((seed || 1)*5821+3), W = ORC;
  const skin = (rnd()*4)|0, leather = rnd() < 0.7 ? 0 : 1;
  const geo = orcGeos(skin, leather);
  const G = () => new THREE.Group(), g = G(), pv = G(), torso = G(), head = G();
  const mk = (ge, parent) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; parent.add(m); return m; };
  g.add(pv);
  const legs = [1, -1].map(s => { const l = G(); l.position.set(s*0.14, W.HIP, 0); mk(geo.leg, l); pv.add(l); return l; });
  torso.position.set(0, W.HIP, 0); mk(geo.torso, torso); pv.add(torso);
  head.position.set(0, 0.78, 0.03); head.rotation.order = 'YXZ'; mk(geo.head, head); torso.add(head);
  const arms = [], fore = [], hands = [];
  for(const s of [1, -1]){
    const a = G(), f = G(), h = G(); a.rotation.order = 'YXZ'; a.position.set(s*0.34, 0.67, -0.03); mk(geo.arm, a); torso.add(a);
    f.position.set(0, -0.35, 0); mk(geo.fore, f); a.add(f); h.position.set(0, -0.37, 0.01); f.add(h); arms.push(a); fore.push(f); hands.push(h);
  }
  const sock = {handL:hands[0], handR:hands[1], back:G(), beltR:G(), shoulder:G(), ground:G()};
  sock.back.position.set(0.1, 0.35, -0.25);
  sock.back.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(-0.83, -0.55, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(-0.55, 0.83, 0)));   // axe across the back, head over the right shoulder
  sock.beltR.position.set(-0.3, 0.12, 0.02); sock.beltR.rotation.set(0, 0, -0.1);
  sock.shoulder.position.set(-0.27, 0.86, -0.04); sock.shoulder.rotation.set(0.55, 0, 0);                              // sack over the right shoulder, hanging down the back
  for(const k of ['back', 'beltR', 'shoulder']) torso.add(sock[k]);
  sock.ground.position.set(0.6, 0.03, -0.5); sock.ground.rotation.set(0, 0.6, Math.PI/2); g.add(sock.ground);             // dropped axe lies flat beside the body
  const props = {axe:G(), sack:G()}; mk(geo.axe, props.axe); mk(geo.sack, props.sack);
  return {g, pv, legs, torso, head, arms, fore, sock, props, geo, seed, skin, leather, k:{ph:0, amt:0, hz:1, sw:0.3, dead:0}, slot:{}};
}
function poseOrc(m, pose, t, dt){
  const W = ORC, k = m.k, e = Math.min(1, dt*(pose === 'slash' ? 18 : 7)), L = (o, key, v) => { o[key] += (v-o[key])*e; };
  const want = {axe:'back', sack:'beltR'};
  if(pose === 'sneak' || pose === 'slash') want.axe = 'handR';
  if(pose === 'carry') want.sack = 'shoulder';
  if(pose === 'dead') want.axe = 'ground';
  for(const p in want) if(m.slot[p] !== want[p]){ const o = m.props[p]; m.sock[want[p]].add(o); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); m.slot[p] = want[p]; }
  const gait = W.GAIT[pose];
  k.amt += ((gait ? 1 : 0)-k.amt)*Math.min(1, dt*5); if(gait){ k.sw = gait[0]; k.hz = gait[1]; }
  k.ph += dt*k.hz*Math.PI*2*k.amt;
  const s1 = Math.sin(k.ph), A = k.sw*k.amt, run = pose === 'run' ? 1 : 0, sneak = pose === 'sneak' ? 1 : 0;
  // dead: topples backward from the feet, falling faster as it goes, and lands flat on its back
  k.dead = pose === 'dead' ? Math.min(1, k.dead+dt/0.7) : Math.max(0, k.dead-dt*1.5);
  const fall = k.dead*k.dead;
  let wrist = 0, hunch = 0.12+0.12*run+0.3*sneak, twist = 0, headX = -0.05, headY = Math.sin(t*0.5)*0.3*(gait ? 0.3 : 1), sway = gait ? s1*0.05*k.amt : Math.sin(t*1.1)*0.015;
  let aL = [A*-1.0*s1+0.05, 0, 0.16], aR = [A*1.0*s1+0.05, 0, -0.16], fL = -0.2-0.6*run, fR = -0.2-0.6*run, spread = 0.05+0.1*sneak;
  if(run){ aL[0] -= 0.25; aR[0] -= 0.25; }
  if(sneak){ aL = [-0.5+0.1*s1, 0, 0.4]; aR = [-0.65-0.1*s1, 0, -0.3]; fL = -0.9; fR = -0.8; headX = -0.3; }
  if(pose === 'stand'){ aL[0] += Math.sin(t*1.1)*0.03; aR[0] += Math.sin(t*1.1+1)*0.03; }
  if(pose === 'carry'){ const R = W.CARRY_R; aR = [R[0], R[1], R[2]]; fR = R[3]; hunch = 0.2; }
  if(pose === 'slash'){
    // a heavy overhead chop: guard, wind up, chop down, follow through, recover; 1.4 s
    const u = (t % 1.4)/1.4, K = [[0, -0.8, 0, -0.7, 0.1, 0.3], [0.4, -2.9, 0.25, -1.6, -0.3, 0], [0.54, -0.95, 0.1, -0.05, 0.4, 1.25], [0.72, -0.65, 0.05, -0.1, 0.35, 1.4], [1, -0.8, 0, -0.7, 0.1, 0.3]]   // [time, upper x, upper y, forearm x, twist, wrist];
    let i = 0; while(u > K[i+1][0]) i++; const a = K[i], b = K[i+1], f = (u-a[0])/(b[0]-a[0]), sm = f*f*(3-2*f), I = j => a[j]+(b[j]-a[j])*sm;
    aR = [I(1), I(2), -0.15]; fR = I(3); twist = I(4); wrist = I(5); aL = [-0.35, 0, 0.4]; fL = -0.6; hunch = 0.2+0.15*sm*(i === 1 ? 1 : 0); headX = -0.15; headY = -twist*0.7; spread = 0.12;
  }
  if(pose === 'dead'){ aL = [-0.2, 0, 1.25]; aR = [-0.2, 0, -1.35]; fL = -0.3; fR = -0.15; hunch = 0; twist = 0; headX = 0.1; headY = 0.9; spread = 0.14; sway = 0; }
  L(m.torso.rotation, 'x', hunch); L(m.torso.rotation, 'y', twist); L(m.torso.rotation, 'z', sway);
  L(m.head.rotation, 'x', headX-m.torso.rotation.x*0.7); L(m.head.rotation, 'y', headY);
  const arm = (o, f, v, fx) => { L(o.rotation, 'x', v[0]); L(o.rotation, 'y', v[1]); L(o.rotation, 'z', v[2]); L(f.rotation, 'x', fx); };
  arm(m.arms[0], m.fore[0], aL, fL); arm(m.arms[1], m.fore[1], aR, fR); L(m.sock.handR.rotation, 'x', wrist);   // the wrist snaps the axe through the chop
  const lx = A*s1*(1-fall);
  L(m.legs[0].rotation, 'x', lx); L(m.legs[1].rotation, 'x', -lx); L(m.legs[0].rotation, 'z', spread); L(m.legs[1].rotation, 'z', -spread);
  // feet on the ground: set the body so the lowest toe or heel just touches
  const reach = l => { const a = l.rotation.x, c = Math.cos(a)*Math.cos(l.rotation.z), sn = Math.sin(a); return Math.min(-W.HIP*c-0.2*sn, -W.HIP*c+0.1*sn)-0.095*Math.abs(Math.sin(l.rotation.z)); };
  const standY = -W.HIP-Math.min(reach(m.legs[0]), reach(m.legs[1])) + (gait ? 0 : Math.sin(t*1.6)*0.004);
  m.pv.rotation.x = -Math.PI/2*fall; m.pv.position.y = standY*(1-fall) + 0.27*fall;                                    // lying on its back, propped by the thickness of its back
}
