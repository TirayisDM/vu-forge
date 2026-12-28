// ===== MODEL: nyookGame =====
// A Ny'ook, the small courier folk with dagger and flute, as the game now has them: the same figure as nyook.js with every pose reworked, and tend added. Size: 0.9 to 1.2 m tall. Meshes: 10.
// Pivots: g (at the feet), torso, arms[0..1], legs[0..1], sock.handL and sock.handR.
// Poses: stand, walk, run, sneak, dance, play, stab, tend, dead.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const NYOOKGAME = (() => {
  // ---- from the game, word for word
  const NYOOK = {
    BASE:1.02,                                                                    // modelled height to the top of the hair, m; g.scale = height / BASE
    HIP:0.5,                                                                      // hip height before scaling, m
    SKIN:[['#e0b48a', '#d9ab80', '#e8bd94'], ['#c89566', '#c08c5d', '#d19f70'], ['#a8744a', '#9f6c43', '#b27e53'], ['#7e5236', '#764b30', '#885b3d']],   // light tan, golden tan, warm brown, rich brown
    HAIR:[['#8a6440', '#946c46'], ['#5b3d24', '#64442a'], ['#2e2018', '#35261c'], ['#15110f', '#1c1714']],                                       // light brown, brown, dark brown, black
    EYES:['#3f9a4a', '#8a7a34', '#7a4a24'],                                                                                                      // green, hazel, warm brown
    CLOTH:[['#d9902a', '#cf8724', '#e29a33'], ['#2f8f8a', '#298580', '#379994'], ['#b8343a', '#ad2f35', '#c23d43'], ['#5f9a3a', '#579034', '#68a342'], ['#6a4c9c', '#624693', '#7353a5']],   // saffron, teal, crimson, leaf green, violet
    GAIT:{walk:[0.38, 1.6], run:[0.7, 2.8], sneak:[0.28, 0.9]},                                                                           // hip swing (rad), strides per second; speed = 4 * HIP * sin(swing) * hz * scale
    cache:{}
  };
  function nyookGeos(skin, hair, eyes, cloth, trim, style){
    const key = [skin, hair, eyes, cloth, trim, style].join('_'); if(NYOOK.cache[key]) return NYOOK.cache[key];
    const W = NYOOK, S = a => a.map(col), SK = S(W.SKIN[skin]), HR = S(W.HAIR[hair]), CL = S(W.CLOTH[cloth]), TR = S(W.CLOTH[trim]);
    const GLOW = SK.map(c => c.clone().lerp(new THREE.Color('#ffd9a8'), 0.22)), BL = SK.map(c => c.clone().lerp(new THREE.Color('#e08a6a'), 0.12));   // a warm glow on brow and cheeks, a flush on the cheeks
    const PANT = S(['#6b5a45', '#62523f', '#74624b']), SHOE = S(['#5a3d28', '#523724']), LEATH = S(['#8a5a32', '#7f532e', '#946139']), BRASS = S(['#c9a23e']);
    const EYE = S([W.EYES[eyes]]), WHITE = S(['#f4efe6']), PUP = S(['#17110d']), MOUTH = S(['#8a3a32']), TEETH = S(['#f2ece0']);
    const WOOD = S(['#a5783f', '#9a6f39', '#b08345']), IRON = S(['#a9aeb3', '#9ca1a6']), RIB = S(['#e8c23a', '#d93f6a', '#3aa6d9']);
    const rr = mulberry(5113+skin*31+hair*7+eyes*3+cloth*101+trim*13+style*17);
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
    const out = {};
    // ---- torso: origin at the hips; slim tunic flaring to an embroidered hem, a sash, a satchel strap from the right shoulder to the left hip ----
    out.torso = merge([
      [new THREE.CylinderGeometry(0.1, 0.112, 0.12, 8, 1, true), M4(0, -0.02, 0.0, 0, 0, 0, 1, 1, 0.75), (x, y, z) => y < -0.055 ? TR : CL],  // tunic skirt, flaring, with an embroidered hem
      [box(0.17, 0.1, 0.11), M4(0, 0.03, 0.0), PANT],                                                                   // seat of the trousers
      [box(0.17, 0.2, 0.11), M4(0, 0.17, 0.0, 0.03, 0, 0), CL], [cone(0.025, 0.045, 3), M4(0, 0.255, 0.058, Math.PI, 0, 0, 1, 1, 0.2), SK],   // slim chest; a V at the neck
      [box(0.022, 0.31, 0.008), M4(0.0, 0.16, 0.06, 0, 0, 0.72), LEATH], [box(0.022, 0.31, 0.008), M4(0.0, 0.16, -0.06, 0, 0, 0.72), LEATH],   // satchel strap, right shoulder to left hip, front and back
      [box(0.06, 0.04, 0.08), M4(0.09, 0.27, -0.005, 0, 0, -0.35), CL], [box(0.06, 0.04, 0.08), M4(-0.09, 0.27, -0.005, 0, 0, 0.35), CL],   // shoulders
      [box(0.178, 0.035, 0.118), M4(0, 0.075, 0.0), TR], [box(0.03, 0.09, 0.012), M4(-0.06, 0.02, 0.062, 0, 0, -0.15), TR],   // sash, its tail hanging
      [box(0.1, 0.075, 0.035), M4(0.1, 0.02, 0.02, 0, -0.5, 0), LEATH], [box(0.1, 0.03, 0.037), M4(0.1, 0.05, 0.02, 0, -0.5, 0), LEATH.map(c => c.clone().multiplyScalar(0.85))], [box(0.014, 0.014, 0.006), M4(0.088, 0.045, 0.04, 0, -0.5, 0), BRASS],   // message satchel on the left hip
      [cyl(0.026, 0.03, 0.06, 6), M4(0, 0.295, 0.005, 0.1, 0, 0), SK]                                                    // neck
    ]);
    // ---- head: origin at the base of the neck; a rounded face, high cheekbones, big bright eyes, a smile, slightly pointed ears ----
    const hairCap = (x, y, z) => y > 0.165 - (z < 0 ? 0.09 : 0) - (Math.abs(x) > 0.07 ? 0.03 : 0) ? HR : (z > 0.06 && y > 0.135 ? GLOW : SK);   // a warm glow across the brow
    const tail = style === 1 ? [[cyl(0.022, 0.012, 0.13, 5), M4(0, 0.1, -0.11, 0.35, 0, 0), HR], [box(0.035, 0.018, 0.03), M4(0, 0.165, -0.095, 0.35, 0, 0), RIB]]       // tied back in a tail with a ribbon
      : style === 2 ? [[ico(0.035, 0), M4(0, 0.17, -0.085), HR], [box(0.05, 0.012, 0.012), M4(0, 0.165, -0.06), RIB]] : [];                                          // a knot at the back; or cropped short
    out.head = merge([
      [ico(0.085, 1), M4(0, 0.12, -0.005, 0, 0, 0, 1.0, 1.02, 1.02), hairCap],
      [box(0.1, 0.06, 0.075), M4(0, 0.065, 0.035), SK],                                                                // narrow chin
      [box(0.03, 0.018, 0.026), M4(0.045, 0.1, 0.06, 0, 0, -0.25), BL], [box(0.03, 0.018, 0.026), M4(-0.045, 0.1, 0.06, 0, 0, 0.25), BL],   // high cheekbones
      [cone(0.012, 0.03, 4), M4(0, 0.103, 0.085, Math.PI/2+0.3, 0, 0), SK],                                              // small nose
      ...[-1, 1].flatMap(s => [
        [box(0.03, 0.026, 0.01), M4(s*0.033, 0.125, 0.077), WHITE], [box(0.019, 0.021, 0.006), M4(s*0.032, 0.124, 0.082), EYE],
        [box(0.009, 0.009, 0.004), M4(s*0.032, 0.124, 0.085), PUP], [box(0.005, 0.005, 0.003), M4(s*0.028, 0.129, 0.087), WHITE],   // the sparkle
        [box(0.028, 0.006, 0.006), M4(s*0.033, 0.147, 0.08, 0, 0, s*0.12), HR],                                          // fine brows
        [cone(0.024, 0.075, 4), M4(s*0.09, 0.135, -0.01, 0, s*0.2, -s*(Math.PI/2-0.75), 1, 1, 0.45), SK]                // slightly pointed ears, up and back
      ]),
      [box(0.04, 0.008, 0.008), M4(0, 0.072, 0.074), MOUTH], [box(0.014, 0.008, 0.008), M4(0.024, 0.077, 0.071, 0, 0, 0.6), MOUTH], [box(0.014, 0.008, 0.008), M4(-0.024, 0.077, 0.071, 0, 0, -0.6), MOUTH],   // a quick smile
      [box(0.026, 0.004, 0.004), M4(0, 0.075, 0.077), TEETH],
      ...tail
    ]);
    // ---- arms: slim, a cuffed sleeve, small hands ----
    out.arm = merge([[box(0.055, 0.06, 0.06), M4(0, -0.015, 0), CL], [box(0.042, 0.15, 0.044), M4(0, -0.085, 0), CL], [box(0.046, 0.02, 0.048), M4(0, -0.16, 0), TR]]);
    out.fore = merge([[box(0.036, 0.15, 0.038), M4(0, -0.075, 0), SK], [box(0.038, 0.045, 0.03), M4(0, -0.17, 0.004), SK], [box(0.014, 0.022, 0.014), M4(0.02, -0.16, 0.014, 0, 0, 0.4), SK]]);
    // ---- legs: origin at the hip; trousers to the calf, bare ankles, soft wrapped shoes ----
    const H = W.HIP;
    out.leg = merge([
      [box(0.07, 0.24, 0.074), M4(0, -0.12, 0), PANT], [box(0.058, 0.16, 0.062), M4(0, -0.31, 0.004), PANT], [box(0.062, 0.02, 0.066), M4(0, -0.38, 0.004), TR],
      [box(0.046, 0.08, 0.05), M4(0, -0.43, 0.006), SK],
      [box(0.062, 0.045, 0.13), M4(0, -H+0.0225, 0.03), SHOE], [box(0.05, 0.02, 0.04), M4(0, -H+0.05, 0.0), SHOE]
    ]);
    // ---- props, origin at the grip ----
    // dagger: points along +z (forward from a level fist)
    out.dagger = merge([[box(0.022, 0.005, 0.13), M4(0, 0, 0.1), IRON], [cone(0.011, 0.035, 4), M4(0, 0, 0.18, Math.PI/2, Math.PI/4, 0, 1, 1, 0.3), IRON],
      [box(0.06, 0.012, 0.014), M4(0, 0, 0.032), BRASS], [cyl(0.009, 0.01, 0.055, 6), M4(0, 0, 0, Math.PI/2), LEATH], [ico(0.012, 0), M4(0, 0, -0.033), BRASS]]);
    // wooden flute: a straight end-blown pipe along -y from the mouthpiece at the origin, finger holes on +z, ribbons at the foot
    out.flute = merge([[cyl(0.011, 0.013, 0.24, 6), M4(0, -0.12, 0), WOOD], [cyl(0.014, 0.014, 0.02, 6), M4(0, -0.235, 0), S(['#7a5530'])],
      ...[0, 1, 2, 3, 4].map(i => [box(0.007, 0.007, 0.004), M4(0, -0.07-0.028*i, 0.012), PUP]),
      [box(0.006, 0.07, 0.002), M4(0.005, -0.28, 0.0, 0, 0, 0.15), [RIB[1]]], [box(0.006, 0.06, 0.002), M4(-0.004, -0.275, 0.004, 0, 0, -0.1), [RIB[0]]]]);
    return NYOOK.cache[key] = out;
  }
  function buildNyook(seed, height){
    const rnd = mulberry((seed || 1)*7349+5), W = NYOOK;
    const skin = (rnd()*4)|0, hair = (rnd()*4)|0, eyes = (rnd()*3)|0, cloth = (rnd()*5)|0, trim = (cloth+1+((rnd()*4)|0))%5, style = ((rnd()*999)|0)%3;
    height = height || 0.91+rnd()*0.31;                                                                          // 3 to 4 ft unless given
    const geo = nyookGeos(skin, hair, eyes, cloth, trim, style);
    const G = () => new THREE.Group(), g = G(), pv = G(), torso = G(), head = G();
    const mk = (ge, parent) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; parent.add(m); return m; };
    g.add(pv); const sc = height/W.BASE; g.scale.setScalar(sc);
    const legs = [1, -1].map(s => { const l = G(); l.position.set(s*0.05, W.HIP, 0); mk(geo.leg, l); pv.add(l); return l; });
    torso.position.set(0, W.HIP, 0); mk(geo.torso, torso); pv.add(torso);
    head.position.set(0, 0.315, 0.01); head.rotation.order = 'YXZ'; mk(geo.head, head); torso.add(head);
    const arms = [], fore = [], hands = [];
    for(const s of [1, -1]){
      const a = G(), f = G(), h = G(); a.rotation.order = 'YXZ'; a.position.set(s*0.11, 0.265, -0.005); mk(geo.arm, a); torso.add(a);
      f.position.set(0, -0.165, 0); mk(geo.fore, f); a.add(f); h.position.set(0, -0.175, 0.006); f.add(h); arms.push(a); fore.push(f); hands.push(h);
    }
    const sock = {handL:hands[0], handR:hands[1], beltL:G(), sash:G(), mouth:G(), ground:G(), ground2:G()};
    sock.beltL.position.set(-0.075, 0.075, 0.05); sock.beltL.rotation.set(1.9, 0, 0.2);                                   // dagger through the sash on the right front, point down
    sock.sash.position.set(0.03, 0.08, -0.065); sock.sash.rotation.set(0.25, 0, -0.9);                                    // flute tucked in the sash across the back
    torso.add(sock.beltL); torso.add(sock.sash);
    sock.mouth.position.set(0, 0.07, 0.085); sock.mouth.rotation.set(-0.75, 0, 0); head.add(sock.mouth);                  // the flute angled down and forward from the lips
    sock.ground.position.set(0.25, 0.012, -0.12); sock.ground.rotation.set(0, 0.6, 0); g.add(sock.ground);
    sock.ground2.position.set(-0.3, 0.014, 0.12); sock.ground2.rotation.set(Math.PI/2, -0.4, 0); g.add(sock.ground2);   // and the flute, rolled away
    const props = {dagger:G(), flute:G()}; mk(geo.dagger, props.dagger); mk(geo.flute, props.flute);
    const variant = ['light tan', 'golden tan', 'warm brown', 'rich brown'][skin]+', '+['green', 'hazel', 'brown'][eyes]+' eyes, '+['light brown', 'brown', 'dark brown', 'black'][hair]+' hair '+['cropped', 'in a tail', 'in a knot'][style]+', '+['saffron', 'teal', 'crimson', 'green', 'violet'][cloth]+' tunic';
    return {g, pv, legs, torso, head, arms, fore, sock, props, geo, seed, height, scale:sc, variant, k:{ph:0, amt:0, hz:1.6, sw:0.38, dead:0}, slot:{}};
  }
  function poseNyook(m, pose, t, dt){
    const W = NYOOK, k = m.k, e = Math.min(1, dt*(pose === 'stab' || pose === 'dance' ? 20 : 10)), L = (o, key, v) => { o[key] += (v-o[key])*e; };
    const want = {dagger:'beltL', flute:'sash'};
    if(pose === 'stab' || (m.armed && (pose === 'run' || pose === 'stand' || pose === 'walk'))) want.dagger = 'handR';      // out only when there is something after him
    if(pose === 'play') want.flute = 'mouth';
    if(pose === 'dead'){ want.dagger = 'ground'; want.flute = 'ground2'; }
    for(const p in want) if(m.slot[p] !== want[p]){ const o = m.props[p]; m.sock[want[p]].add(o); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); m.slot[p] = want[p]; }
    const gait = W.GAIT[pose];
    k.amt += ((gait ? 1 : 0)-k.amt)*Math.min(1, dt*7); if(gait){ k.sw = gait[0]; k.hz = gait[1]; }
    k.ph += dt*k.hz*Math.PI*2*k.amt;
    k.dead = pose === 'dead' ? Math.min(1, k.dead+dt/0.55) : Math.max(0, k.dead-dt*1.5);
    const fall = k.dead*k.dead, s1 = Math.sin(k.ph), A = k.sw*k.amt, run = pose === 'run' ? 1 : 0, sneak = pose === 'sneak' ? 1 : 0;
    // never quite still: a bounce in the step and a curious, quick look around
    let hop = gait ? Math.abs(Math.sin(k.ph))*0.012*k.amt*(1+run) : 0, hunch = 0.04+0.22*run+0.4*sneak, twist = 0, pvYaw = 0, headX = -0.05, headZ = 0;
    let headY = Math.sin(t*0.9)*0.4*(gait ? 0.3 : 1)+Math.sin(t*3.1)*0.1, sway = gait ? s1*0.05*k.amt : Math.sin(t*2.2)*0.04;
    let aL = [A*-1.2*s1+0.05, 0, 0.1], aR = [A*1.2*s1+0.05, 0, -0.1], fL = -0.3-0.9*run, fR = -0.3-0.9*run, spread = 0.03+0.1*sneak, kick = 0;
    if(run){ aL[0] -= 0.3; aR[0] -= 0.3; }
    if(pose === 'tend'){
      // bent over the row, both hands in the earth, one and then the other; now and then he looks up
      const p = t*4.2, u = Math.sin(p), w = Math.sin(t*0.7) > 0.93 ? 1 : 0;
      hunch = 1.5-0.6*w; aL = [-1.25+0.25*u, 0, 0.1]; aR = [-1.25-0.25*u, 0, -0.1]; fL = -0.25-0.25*Math.max(0, u); fR = -0.25-0.25*Math.max(0, -u); headX = -0.25-0.35*w; headY = 0.12*Math.sin(t*1.3); sway = 0; spread = 0.2; twist = 0.08*u;
    }
    if(sneak){ aL = [-0.5+0.1*s1, 0, 0.35]; aR = [-0.7-0.1*s1, 0, -0.25]; fL = -1.0; fR = -0.9; headX = -0.25; }
    if(pose === 'stand'){ aL[0] += Math.sin(t*2.2)*0.05; aR[0] += Math.sin(t*2.2+1)*0.05; hop = Math.max(0, Math.sin(t*4.4))*0.004; }   // shifting from foot to foot
    if(pose === 'dance'){
      // a festival jig: hop from foot to foot, kicking out, arms up and swinging, a half-turn each way; 0.9 s per two steps
      const p = t/0.9*Math.PI*2, b = Math.sin(p);
      hop = Math.abs(Math.sin(p))*0.06; kick = b*0.55; pvYaw = Math.sin(p*0.25)*0.7; twist = -b*0.25; sway = b*0.12;
      aL = [-2.4+0.5*b, 0, 0.5]; aR = [-2.4-0.5*b, 0, -0.5]; fL = -0.5-0.3*b; fR = -0.5+0.3*b; headX = -0.15; headY = b*0.3; headZ = -b*0.15; hunch = 0;
    }
    if(pose === 'play'){
      // playing the flute: both hands on the pipe below the chin, swaying to the tune
      aL = [-0.55, 0.0, -0.32]; aR = [-0.75, 0.0, 0.35]; fL = -1.55; fR = -1.15; headX = 0.1; headY = 0; headZ = Math.sin(t*2.4)*0.12; sway = Math.sin(t*2.4)*0.06; hunch = 0.02;
    }
    if(pose === 'stab'){
      // quick dagger thrusts: draw back, lunge, recover; 0.7 s
      const u = (t % 0.7)/0.7, K = [[0, -0.7, 0.2, -1.3, 0.1], [0.35, -0.4, 0.35, -1.9, 0.3], [0.5, -1.45, 0.05, -0.1, -0.35], [0.65, -1.4, 0.05, -0.15, -0.3], [1, -0.7, 0.2, -1.3, 0.1]];
      let i = 0; while(u > K[i+1][0]) i++; const a = K[i], b = K[i+1], f = (u-a[0])/(b[0]-a[0]), sm = f*f*(3-2*f), I = j => a[j]+(b[j]-a[j])*sm;
      aR = [I(1), I(2), -0.1]; fR = I(3); twist = I(4); aL = [-0.5, 0, 0.5]; fL = -0.9; hunch = 0.2-twist*0.4; headX = -0.1; headY = -twist*0.6; spread = 0.12; kick = -twist*0.6;
    }
    if(pose === 'dead'){ aL = [-0.2, 0, 1.3]; aR = [-0.2, 0, -1.3]; fL = -0.4; fR = -0.25; hunch = 0; twist = 0; pvYaw = 0; headX = 0.1; headY = 0.7; spread = 0.14; sway = 0; hop = 0; kick = 0; }
    L(m.torso.rotation, 'x', hunch); L(m.torso.rotation, 'y', twist); L(m.torso.rotation, 'z', sway); L(m.pv.rotation, 'y', pvYaw);
    L(m.head.rotation, 'x', headX-m.torso.rotation.x*0.7); L(m.head.rotation, 'y', headY); L(m.head.rotation, 'z', headZ);
    const arm = (o, f, v, fx) => { L(o.rotation, 'x', v[0]); L(o.rotation, 'y', v[1]); L(o.rotation, 'z', v[2]); L(f.rotation, 'x', fx); };
    arm(m.arms[0], m.fore[0], aL, fL); arm(m.arms[1], m.fore[1], aR, fR);
    L(m.sock.handR.rotation, 'x', m.slot.dagger === 'handR' ? -(m.arms[1].rotation.x+m.fore[1].rotation.x)+0.15 : 0);   // the wrist keeps the dagger pointing forward
    const lx = (A*s1+kick*(kick > 0 ? 1 : 0))*(1-fall), rx = (-A*s1+(-kick)*(kick < 0 ? 1 : 0))*(1-fall);   // a kick lifts one leg forward; the other stays the standing leg
    L(m.legs[0].rotation, 'x', -lx+0.09*fall); L(m.legs[1].rotation, 'x', -rx+0.09*fall);   // lying, the legs settle onto the ground
    L(m.legs[0].rotation, 'z', spread); L(m.legs[1].rotation, 'z', -spread);
    // feet on the ground: set the body so the lowest toe or heel just touches, plus the hop
    const reach = l => { const a = l.rotation.x, c = Math.cos(a)*Math.cos(l.rotation.z), sn = Math.sin(a); return Math.min(-W.HIP*c-0.095*sn, -W.HIP*c+0.035*sn)-0.031*Math.abs(Math.sin(l.rotation.z)); };
    const standY = -W.HIP-Math.min(reach(m.legs[0]), reach(m.legs[1])) + hop;
    m.pv.rotation.x = -Math.PI/2*fall; m.pv.position.y = standY*(1-fall) + 0.08*fall;                                   // lying on its back
  }
  // ---- the same model behind the library's three functions
  const geos = (...a) => nyookGeos(...a), build = (...a) => buildNyook(...a), pose = (m, p, t, dt) => poseNyook(m, p, t, dt);
  return {geos, build, pose};
})();
function nyookGameGeos(...a){ return NYOOKGAME.geos(...a); }
function buildNyookGame(seed, height){ return NYOOKGAME.build(seed, height); }
function poseNyookGame(m, pose, t, dt){ NYOOKGAME.pose(m, pose, t, dt); }
