// ===== MODEL: untgarothGame =====
// An Unt'garoth, the grey-skinned giant with a stone maul, as the game now has him: the same figure as untgaroth.js with run, slam and dead reworked. Size: 2.1 to 3 m tall. Meshes: 10.
// Pivots: g (at the feet), torso, arms[0..1], legs[0..1], sock.handL and sock.handR.
// Poses: stand, walk, run, slam, roar, carry, dead.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const UNTGAROTHGAME = (() => {
  // ---- from the game, word for word
  const UNTGAROTH = {
    BASE:2.25,                                                                     // modelled height, m; g.scale = height / BASE
    HIP:0.98,                                                                     // hip height before scaling, m
    SKIN:[['#7d7f80', '#74767a', '#86888a'], ['#7a5f48', '#715742', '#83674f'], ['#7f9aaa', '#7690a1', '#89a4b3'], ['#5f5a55', '#57524e', '#67615c']],   // ashen grey, earth brown, icy blue, slate
    HAIR:[['#1d1a18', '#24201d'], ['#3b2a1e', '#443123'], ['#6c6a66', '#767370']],                                                               // black, brown, grey
    EYES:['#3a2518', '#6b6f73', '#8fc4e0'],                                                                                                       // dark brown, grey, icy blue
    FUR:[['#d8d2c4', '#cbc4b5', '#e2ddd0'], ['#6e5a44', '#655240', '#78634b'], ['#8a8580', '#7f7a75', '#95908a']],                                // snow, bear brown, wolf grey
    GAIT:{walk:[0.3, 0.85], run:[0.62, 1.45], carry:[0.22, 0.75]},                                                                           // hip swing (rad), strides per second; speed = 4 * HIP * sin(swing) * hz * scale
    cache:{}
  };
  function untgarothGeos(skin, hair, eyes, fur, ridges, braid){
    const key = [skin, hair, eyes, fur, ridges, braid].join('_'); if(UNTGAROTH.cache[key]) return UNTGAROTH.cache[key];
    const W = UNTGAROTH, S = a => a.map(col), SK = S(W.SKIN[skin]), HR = S(W.HAIR[hair]), FU = S(W.FUR[fur]);
    const DK = SK.map(c => c.clone().multiplyScalar(0.72)), MK = SK.map(c => c.clone().multiplyScalar(0.8));
    const LE = S(['#4f3a2a', '#483526', '#58412f']), STRAP = S(['#3a2a1f']), BONE = S(['#cfc6b0', '#c4bba4']), EYE = S([W.EYES[eyes]]), WHITE = S(['#d9d4c8']), MOUTH = S(['#2e1d1a']);
    const IRON = S(['#5c6064', '#676b70', '#53575b']), STONE = S(['#7a7770', '#6f6c66', '#85827a']), WOOD = S(['#5a3f26', '#634529', '#513921']), ROCK = S(['#8b8780', '#7d7a73', '#96928a', '#73706a']);
    const rr = mulberry(9311+skin*31+hair*7+fur*101+ridges*13+braid*17);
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
    const box = (a, b, c, sa, sb, sc) => new THREE.BoxGeometry(a, b, c, sa || 1, sb || 1, sc || 1), ico = (r, d) => new THREE.IcosahedronGeometry(r, d), cone = (r, h, n) => new THREE.ConeGeometry(r, h, n), cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n);
    // natural markings: darker bands that wrap the skin like the strata of a rock face
    const mark = (x, y, z) => { const v = Math.sin(y*26+Math.sin(x*9)*2.2+z*4); return v > 0.8 ? MK : SK; };
    const out = {};
    // ---- torso: origin at the hips; narrow waist, huge chest and back, bare chest under a fur mantle, leather kilt, a maul strap across the chest ----
    const strap = (x, y, z) => Math.abs((y-0.52)-x*0.9) < 0.045 && z > 0 ? STRAP : mark(x, y, z);
    out.torso = merge([
      [box(0.42, 0.22, 0.3), M4(0, 0.04, 0), LE],                                                                           // hips under the kilt
      [new THREE.CylinderGeometry(0.27, 0.31, 0.36, 8, 2, true), M4(0, -0.12, 0.0), (x, y, z) => y < -0.26 ? S(['#3f2e21']) : LE],   // leather kilt, open, hanging toward the knees
      [box(0.4, 0.26, 0.28, 3, 2, 2), M4(0, 0.27, 0.0), mark],                                                              // waist
      [box(0.48, 0.1, 0.06), M4(0, 0.31, 0.13), DK],                                                                        // the ridge of the abdomen
      [box(0.62, 0.36, 0.38, 4, 3, 2), M4(0, 0.58, -0.01, 0.04, 0, 0), strap],                                              // barrel chest
      [box(0.24, 0.08, 0.05), M4(-0.13, 0.64, 0.18, 0, 0, 0.05), DK], [box(0.24, 0.08, 0.05), M4(0.13, 0.64, 0.18, 0, 0, -0.05), DK],   // pectoral shelf
      [ico(0.15, 1), M4(0.3, 0.76, -0.02, 0, 0, 0, 1.1, 0.75, 1.1), mark], [ico(0.15, 1), M4(-0.3, 0.76, -0.02, 0, 0, 0, 1.1, 0.75, 1.1), mark],   // traps rising to the neck
      [box(0.46, 0.06, 0.36), M4(0, 0.15, 0.0), LE], [box(0.09, 0.08, 0.025), M4(0, 0.15, 0.185), BONE],                    // belt and a carved bone clasp
      [cyl(0.11, 0.13, 0.12, 7), M4(0, 0.84, 0.0, 0.1, 0, 0), SK],                                                          // neck
      // fur mantle: a thick shaggy collar round the shoulders and back, open at the chest
      ...Array.from({length:11}, (_, i) => { const a = Math.PI*(0.36+1.28*i/10), r = 0.3; return [ico(0.11, 0), M4(Math.sin(a)*r, 0.84+0.02*rr(), Math.cos(a)*r*0.85-0.03, 0, a, 0, 1.15, 0.75, 1.0), FU]; }),
      [box(0.66, 0.42, 0.08, 3, 2, 1), M4(0, 0.62, -0.22, 0.08, 0, 0), FU]                                                 // the mantle down the back
    ]);
    // ---- head: origin at the base of the neck; small for the body, heavy brow, deep-set eyes, high cheekbones, square jaw ----
    const ridge = ridges ? [0, 1, 2, 3].map(i => [cone(0.022-0.003*i, 0.05, 4), M4(0, 0.29+0.025*i, 0.095-0.06*i, 0.5+0.45*i, 0, 0), BONE]) : [];   // a crest of bone from the brow over the crown
    const nubs = ridges ? [-1, 1].map(s => [cone(0.014, 0.035, 4), M4(s*0.105, 0.2, 0.1, 0, 0, -s*1.3), BONE]) : [];
    const hairTop = (x, y, z) => y > 0.24 || (z < -0.02 && y > 0.12) ? HR : SK;                                                    // cropped short, the hairline high on the brow
    const braids = braid ? [-1, 0, 1].map(s => [cyl(0.022, 0.014, 0.3, 5), M4(s*0.05, 0.02, -0.12, -0.25, 0, s*0.12), (x, y, z) => y < -0.1 ? STRAP : HR]) : [];   // braids down the nape, bound with leather
    out.head = merge([
      [ico(0.135, 1), M4(0, 0.2, -0.015, 0, 0, 0, 0.98, 1.0, 1.04), hairTop],
      [box(0.22, 0.13, 0.17, 2, 1, 1), M4(0, 0.085, 0.045), SK],                                                            // square jaw
      [box(0.21, 0.05, 0.06), M4(0, 0.215, 0.105, 0.2, 0, 0), DK],                                                          // pronounced brow
      [box(0.05, 0.035, 0.05), M4(0.075, 0.15, 0.1, 0, 0, -0.2), SK], [box(0.05, 0.035, 0.05), M4(-0.075, 0.15, 0.1, 0, 0, 0.2), SK],   // high cheekbones
      [box(0.045, 0.07, 0.05), M4(0, 0.16, 0.135, 0.25, 0, 0), SK], [box(0.07, 0.025, 0.03), M4(0, 0.13, 0.15), DK],         // broad nose
      ...[-1, 1].flatMap(s => [
        [box(0.036, 0.018, 0.01), M4(s*0.048, 0.185, 0.118), WHITE], [box(0.016, 0.016, 0.006), M4(s*0.048, 0.185, 0.124), EYE],   // deep-set eyes under the brow
        [box(0.025, 0.05, 0.035), M4(s*0.128, 0.17, 0.0), DK]                                                                  // small close ears
      ]),
      [box(0.09, 0.012, 0.01), M4(0, 0.088, 0.132), MOUTH],
      ...ridge, ...nubs, ...braids
    ]);
    // ---- arms: huge shoulders and upper arms; forearms with leather bracers, big fists ----
    out.arm = merge([[ico(0.13, 1), M4(0, -0.02, 0, 0, 0, 0, 1, 0.9, 1), mark], [box(0.17, 0.38, 0.18, 2, 3, 2), M4(0, -0.21, 0), mark], [box(0.1, 0.16, 0.05), M4(0, -0.18, 0.08), DK]]);
    out.fore = merge([[box(0.15, 0.16, 0.15), M4(0, -0.08, 0), mark], [box(0.16, 0.16, 0.16), M4(0, -0.24, 0), LE], [box(0.03, 0.16, 0.01), M4(0, -0.24, 0.082), BONE],
      [box(0.15, 0.13, 0.14), M4(0, -0.39, 0.01), SK], [box(0.045, 0.07, 0.06), M4(0.065, -0.36, 0.06, 0, 0, 0.3), SK]]);
    // ---- legs: origin at the hip; bare thighs below the kilt, fur-wrapped shins and boots ----
    const H = W.HIP;
    out.leg = merge([
      [box(0.23, 0.48, 0.25, 2, 2, 2), M4(0, -0.24, 0.0), mark], [box(0.18, 0.12, 0.19), M4(0, -0.5, 0.01), SK],
      [box(0.21, 0.36, 0.22, 2, 2, 2), M4(0, -0.7, -0.005), FU], [box(0.19, 0.09, 0.32), M4(0, -H+0.045, 0.05), LE],
      [box(0.22, 0.025, 0.225), M4(0, -0.56, 0.0), STRAP], [box(0.22, 0.025, 0.225), M4(0, -0.78, 0.0), STRAP]
    ]);
    // ---- props, origin at the grip ----
    // stone maul: haft along +z, a dressed stone head bound in iron bands at the end
    out.maul = merge([
      [cyl(0.03, 0.035, 1.1, 6), M4(0, 0, 0.35, Math.PI/2), WOOD], [cyl(0.04, 0.04, 0.12, 6), M4(0, 0, 0.02, Math.PI/2), STRAP],
      [box(0.24, 0.2, 0.34, 2, 2, 2), M4(0, 0, 0.92, Math.PI/2), STONE],
      [box(0.255, 0.215, 0.04), M4(0, 0, 0.82), IRON], [box(0.255, 0.215, 0.04), M4(0, 0, 1.02), IRON],
      [cone(0.05, 0.09, 4), M4(0, 0, 1.13, Math.PI/2, 0, Math.PI/4), IRON]                                                          // an iron cap on the far end
    ]);
    // boulder for feats of strength: origin at its centre
    out.boulder = merge([[ico(0.34, 1), M4(0, 0, 0, 0.3, 0.5, 0, 1.1, 0.85, 0.9), ROCK], [ico(0.14, 0), M4(0.17, 0.12, 0.1), ROCK]]);
    return UNTGAROTH.cache[key] = out;
  }
  function buildUntgaroth(seed, height){
    const rnd = mulberry((seed || 1)*6397+11), W = UNTGAROTH;
    const skin = (rnd()*4)|0, hair = (rnd()*3)|0, eyes = (rnd()*3)|0, fur = (rnd()*3)|0, ridges = rnd() < 0.45 ? 1 : 0, braid = ((rnd()*997)|0)%2;
    height = height || 2.13+rnd()*0.92;                                                                          // 7 to 10 ft unless given
    const geo = untgarothGeos(skin, hair, eyes, fur, ridges, braid);
    const G = () => new THREE.Group(), g = G(), pv = G(), torso = G(), head = G();
    const mk = (ge, parent) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; parent.add(m); return m; };
    g.add(pv); const sc = height/W.BASE; g.scale.setScalar(sc);
    const legs = [1, -1].map(s => { const l = G(); l.position.set(s*0.14, W.HIP, 0); mk(geo.leg, l); pv.add(l); return l; });
    torso.position.set(0, W.HIP, 0); mk(geo.torso, torso); pv.add(torso);
    head.position.set(0, 0.88, 0.02); head.rotation.order = 'YXZ'; mk(geo.head, head); torso.add(head);
    const arms = [], fore = [], hands = [];
    for(const s of [1, -1]){
      const a = G(), f = G(), h = G(); a.rotation.order = 'YXZ'; a.position.set(s*0.4, 0.72, -0.02); mk(geo.arm, a); torso.add(a);
      f.position.set(0, -0.4, 0); mk(geo.fore, f); a.add(f); h.position.set(0, -0.4, 0.01); f.add(h); arms.push(a); fore.push(f); hands.push(h);
    }
    const sock = {handL:hands[0], handR:hands[1], back:G(), chest:G(), ground:G()};
    sock.back.position.set(0.0, 0.5, -0.3);
    sock.back.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(-0.77, -0.64, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(-0.64, 0.77, 0)));   // maul across the back, head over the right shoulder
    sock.chest.position.set(0, 0.4, 0.5); torso.add(sock.back); torso.add(sock.chest);
    sock.ground.position.set(0.75, 0.13, -0.4); sock.ground.rotation.set(0, 0.5, Math.PI/2); g.add(sock.ground);              // dropped maul lies beside the body (y lifts the stone head clear)
    const props = {maul:G(), boulder:G()}; mk(geo.maul, props.maul); mk(geo.boulder, props.boulder).raycast = () => {}; props.boulder.visible = false;       // (a click does not land on a boulder he is not carrying)

    const variant = ['ashen grey', 'earth brown', 'icy blue', 'slate'][skin]+', '+['black', 'brown', 'grey'][hair]+(braid ? ' braids' : ' cropped hair')+(ridges ? ', bone ridges' : '');
    return {g, pv, legs, torso, head, arms, fore, sock, props, geo, seed, height, scale:sc, variant, k:{ph:0, amt:0, hz:1, sw:0.3, dead:0}, slot:{}};
  }
  function poseUntgaroth(m, pose, t, dt){
    const W = UNTGAROTH, k = m.k, e = Math.min(1, dt*(pose === 'slam' ? 16 : 6)), L = (o, key, v) => { o[key] += (v-o[key])*e; };
    const want = {maul:'back', boulder:'chest'};
    if(pose === 'slam' || m.armed) want.maul = 'handR';
    if(pose === 'dead') want.maul = 'ground';
    for(const p in want) if(m.slot[p] !== want[p]){ const o = m.props[p]; m.sock[want[p]].add(o); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); m.slot[p] = want[p]; }
    m.props.boulder.visible = pose === 'carry';
    const gait = W.GAIT[pose];
    k.amt += ((gait && !(k.v < 0.05) ? 1 : 0)-k.amt)*Math.min(1, dt*5); if(gait){ k.sw = gait[0]; k.hz = k.v === undefined ? gait[1] : k.v/(4*W.HIP*Math.sin(gait[0])*m.scale); }
    k.ph += dt*k.hz*Math.PI*2*k.amt;
    const s1 = Math.sin(k.ph), A = k.sw*k.amt, run = pose === 'run' ? 1 : 0;
    // dead: sinks to the knees' worth of a stagger and topples backward, landing flat on its back
    k.dead = pose === 'dead' ? Math.min(1, k.dead+dt/0.9) : Math.max(0, k.dead-dt*1.5);
    const fall = k.dead*k.dead, breathe = Math.sin(t*1.0);
    let wrist = 0, hunch = 0.05+0.15*run, twist = 0, headX = -0.02, headY = Math.sin(t*0.4)*0.25*(gait ? 0.2 : 1), sway = gait ? s1*0.04*k.amt : breathe*0.01;
    let aL = [A*-0.9*s1+0.05, 0, 0.2], aR = [A*0.9*s1+0.05, 0, -0.2], fL = -0.25-0.7*run, fR = -0.25-0.7*run, spread = 0.07;
    if(run){ aL[0] -= 0.2; aR[0] -= 0.2; }
    if(pose === 'stand'){ aL[0] += breathe*0.03; aR[0] += breathe*0.03; }
    if(pose === 'carry'){ aL = [-0.45, 0, 0.1]; aR = [-0.45, 0, -0.1]; fL = -1.1; fR = -1.1; hunch = -0.08; headX = 0.05; }   // a boulder hugged to the chest
    if(pose === 'roar'){
      // a war cry: chest out, head thrown back, arms wide and fists clenched; 2.4 s, held at the peak
      const u = (t % 2.4)/2.4, p = Math.min(1, u/0.25)*Math.min(1, (1-u)/0.2), sm = p*p*(3-2*p);
      aL = [-0.3*sm, 0, 0.2+0.95*sm]; aR = [-0.3*sm, 0, -0.2-0.95*sm]; fL = fR = -0.25-1.3*sm; hunch = 0.05-0.2*sm; headX = -0.02-0.45*sm; headY = 0; spread = 0.07+0.08*sm;
    }
    if(pose === 'slam'){
      // a one-handed overhead slam (they are strong enough), the free arm out for balance: guard, heave up, smash down, hold, recover; 1.6 s
      const u = (t % 1.6)/1.6, K = [[0, -0.7, 0.2, -0.9, 0.05, 0.5], [0.42, -2.95, 0.1, -1.4, -0.2, 0.1], [0.56, -0.85, 0.15, -0.1, 0.15, 1.35], [0.76, -0.6, 0.15, -0.1, 0.15, 1.45], [1, -0.7, 0.2, -0.9, 0.05, 0.5]];   // [time, upper x, upper y, forearm x, twist, wrist]
      let i = 0; while(u > K[i+1][0]) i++; const a = K[i], b = K[i+1], f = (u-a[0])/(b[0]-a[0]), sm = f*f*(3-2*f), I = j => a[j]+(b[j]-a[j])*sm;
      aR = [I(1), I(2), 0.05]; fR = I(3); twist = I(4); wrist = I(5); aL = [-0.4, 0, 0.45]; fL = -0.7; hunch = 0.1+0.2*(i === 2 ? 1-sm : i === 1 ? sm : i === 3 ? 1 : 0)*0.8; headX = -0.1; headY = -twist*0.5; spread = 0.13;
    }
    if(pose === 'dead'){ aL = [-0.15, 0, 1.2]; aR = [-0.15, 0, -1.3]; fL = -0.25; fR = -0.2; hunch = 0; twist = 0; headX = 0.1; headY = 0.85; spread = 0.15; sway = 0; }
    L(m.torso.rotation, 'x', hunch); L(m.torso.rotation, 'y', twist); L(m.torso.rotation, 'z', sway);
    L(m.head.rotation, 'x', headX-m.torso.rotation.x*0.7); L(m.head.rotation, 'y', headY);
    const arm = (o, f, v, fx) => { L(o.rotation, 'x', v[0]); L(o.rotation, 'y', v[1]); L(o.rotation, 'z', v[2]); L(f.rotation, 'x', fx); };
    arm(m.arms[0], m.fore[0], aL, fL); arm(m.arms[1], m.fore[1], aR, fR); L(m.sock.handR.rotation, 'x', wrist);
    const lx = A*s1*(1-fall);
    L(m.legs[0].rotation, 'x', lx); L(m.legs[1].rotation, 'x', -lx); L(m.legs[0].rotation, 'z', spread); L(m.legs[1].rotation, 'z', -spread);
    // feet on the ground: set the body so the lowest toe or heel just touches
    const reach = l => { const a = l.rotation.x, c = Math.cos(a)*Math.cos(l.rotation.z), sn = Math.sin(a); return Math.min(-W.HIP*c-0.21*sn, -W.HIP*c+0.11*sn)-0.095*Math.abs(Math.sin(l.rotation.z)); };
    const standY = -W.HIP-Math.min(reach(m.legs[0]), reach(m.legs[1])) + (gait ? 0 : breathe*0.003);
    m.pv.rotation.x = -Math.PI/2*fall; m.pv.position.y = standY*(1-fall) + 0.38*fall;                                    // lying on its back, propped by the thickness of the mantle
  }
  // ---- the same model behind the library's three functions
  const geos = (...a) => untgarothGeos(...a), build = (...a) => buildUntgaroth(...a), pose = (m, p, t, dt) => poseUntgaroth(m, p, t, dt);
  return {geos, build, pose};
})();
function untgarothGameGeos(...a){ return UNTGAROTHGAME.geos(...a); }
function buildUntgarothGame(seed, height){ return UNTGAROTHGAME.build(seed, height); }
function poseUntgarothGame(m, pose, t, dt){ UNTGAROTHGAME.pose(m, pose, t, dt); }
