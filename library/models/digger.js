// ===== MODEL: digger =====
// A digger in a felt hat, braces and neckerchief with a pick: he breaks ground, levers out field stones and carries them; also the game's pathmaker. Size: 1.8 m tall. Meshes: 7.
// Pivots: pv (whole body), up (hips), arms[0..1], legs[0..1], grip (the pick), roll (the stones in his arms), back (where the pick is slung).
// Poses: stand, walk, run, wave, swing, pry, grab, carry, dead.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const DIGGER = (() => {
  // ---- from the game, word for word
  const STYLES = {
    field:   {ch:0.30, len:[0.42,0.86], depth:0.62, cap:'upright', palette:['#9a968c','#8b8a84','#a8a191','#7f7c74','#b3ab9a','#8f8676']},
    slate:   {ch:0.17, len:[0.55,1.25], depth:0.58, cap:'flat',    palette:['#5f6a72','#566068','#6d7880','#4c555d','#7a858c']},
    // mix = each stone's size as a multiple of a fieldstone (0.30 m course, 0.42-0.86 m long, 0.62 m deep)
    boulder: {ch:0.36, len:[0.42,0.86], depth:0.62, cap:'none', mix:[1.0,1.5],   palette:['#a79e8c','#8e8778','#b8ae9a','#7d7769','#9b917e']},
    huge:    {ch:0.88, len:[0.42,0.86], depth:0.62, cap:'none', mix:[2.85,3.15], palette:['#9c9688','#878175','#aca594','#757064','#918a7b']}
  };
  function partsGeo(parts, rr){                                                     // merge coloured pieces into one flat-shaded geometry
    const pos = [], cl = [];
    for(const [g0, m, set] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const P = g.attributes.position;
      for(let i=0;i<P.count;i+=3){ const c = set[(rr()*set.length)|0]; for(let k=0;k<3;k++){ pos.push(P.getX(i+k), P.getY(i+k), P.getZ(i+k)); cl.push(c.r, c.g, c.b); } }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); return out;
  }
  const SODCUTTER = {
    HIP:0.92, SPADE:1.13,                                                        // hip height; spade length from the top grip to the blade's edge, m
    GAIT:{walk:[0.35, 0.9], run:[0.72, 1.6], carry:[0.3, 0.95], pull:[0.34, 0.8]},   // hip swing (rad) and strides per second: speed = 4 * HIP * sin(swing) * hz = 1.14 m/s for the walk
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
        [box(0.2, 0.02, 0.05), M4(0, -0.88, 0.01), IRON]]),
      // his cart: origin at the axle, +z the way it is pulled. A flat bed for rolls with stakes and a rail down each side, low boards at the ends, two shafts and a prop leg
      cart: merge([[box(0.84, 0.05, 1.16), M4(0, 0.1, 0.02), WOOD], [box(0.82, 0.13, 0.04), M4(0, 0.19, 0.58), WOOD], [box(0.82, 0.09, 0.04), M4(0, 0.17, -0.54), WOOD],
        ...[1, -1].flatMap(q => [[box(0.035, 0.05, 1.2), M4(q*0.405, 0.32, 0.02), WOOD], ...[-0.5, 0.02, 0.54].map(z => [box(0.04, 0.26, 0.04), M4(q*0.405, 0.22, z), WOOD]), [cyl(0.022, 0.022, 1.04, 5), M4(q*0.33, 0.24, 1.0, Math.PI/2-0.273), WOOD]]),
        [box(0.05, 0.45, 0.05), M4(0, -0.12, 0.5), WOOD], [cyl(0.03, 0.03, 1.0, 6), M4(0, 0, 0, 0, 0, Math.PI/2), IRON]]),
      wheel: merge([[cyl(0.45, 0.45, 0.05, 16), M4(0, 0, 0, 0, 0, Math.PI/2), WOOD], [cyl(0.458, 0.458, 0.034, 16), M4(0, 0, 0, 0, 0, Math.PI/2), IRON], [cyl(0.08, 0.08, 0.11, 8), M4(0, 0, 0, 0, 0, Math.PI/2), IRON],
        [box(0.066, 0.86, 0.06), M4(0, 0, 0), VEST], [box(0.066, 0.06, 0.86), M4(0, 0, 0), VEST]])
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
    const roll = mk(sodPatchGeos().roll, up, 0, 0.28, 0.43); roll.scale.set(1, SODPATCH.ROLL_R, SODPATCH.ROLL_R); roll.visible = false;   // a roll of sod, held in both arms
    return {g, pv, up, arms, legs, grip, ground, spade, roll, slot:'', seed, variant:v, k:{ph:0, amt:0, dead:0}, where:'grip'};
  }
  function poseSodCutter(m, pose, t, dt){
    const W = SODCUTTER, k = m.k, e = Math.min(1, dt*8), L = (o, key, v) => { o[key] += (v-o[key])*e; };
    const lay = pose === 'roll' || pose === 'dead', want = m.slot && m[m.slot] ? m.slot : lay ? 'ground' : 'grip', armed = want === 'grip';
    if(m.where !== want){ m[want].add(m.spade); m.spade.position.set(0, 0, 0); m.spade.rotation.set(0, 0, 0); m.where = want; }
    const gait = W.GAIT[pose];
    k.amt += ((gait && !(k.v < 0.05) ? 1 : 0)-k.amt)*Math.min(1, dt*5); if(gait){ k.sw = gait[0]; k.hz = k.v === undefined ? gait[1] : k.v/(4*W.HIP*Math.sin(gait[0])); }
    k.ph += dt*(k.hz || 0.9)*Math.PI*2*k.amt;
    const s1 = Math.sin(k.ph), A = (k.sw || 0.35)*k.amt;
    k.dead = pose === 'dead' ? Math.min(1, k.dead+dt/0.7) : Math.max(0, k.dead-dt*1.5); const fall = k.dead*k.dead;
    // targets: bend (upper body forward), arm swing forward (negative), arm out, wrist (spade tilt), leg stance
    let bend = 0.04, twist = 0, aL = -A*0.9*s1, aR = -0.95, zL = 0.06, zR = -0.12, wrist = 0, wz = 0, stride = 0, spread = 0.03;
    // walking or standing: the spade rests on the right shoulder, held out front by the right fist
    if(pose === 'stand' || pose === 'wave' || gait){ wrist = Math.PI-0.95+0.62; wz = -0.25; aR = armed ? -0.95 : A*0.9*s1; if(!armed) zR = -0.06; aL += pose === 'stand' ? Math.sin(t*1.2)*0.03 : 0; }
    if(pose === 'run') bend = 0.2;
    if(pose === 'wave'){ aL = -2.75; zL = 0.35+Math.sin(t*12)*0.6; }                                                                 // the spade is in his right hand, so he waves the left
    if(pose === 'pull'){ bend = 0.06+(k.load || 0)*0.05*k.amt; aL = aR = 0.16; zL = 0.1; zR = -0.1; }                                 // both hands down on the shafts, and his weight into it with sod aboard
    if(pose === 'carry'){ bend = -0.03; aL = aR = -0.78; zL = -0.02; zR = 0.02; }
    if(pose === 'grab'){ const u = Math.sin(Math.max(0, Math.min(1, k.u || 0))*Math.PI); bend = 1.2*u; aL = aR = -0.78+0.3*u; zL = -0.02; zR = 0.02; stride = 0.75*u; spread = 0.03+0.1*u; }       // down to the roll and up again: k.u goes 0 to 1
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
      bend = 1.2+0.08*u; aL = -0.35-0.3*u; aR = -0.35-0.3*u; zL = -0.05; zR = 0.05; stride = k.d === undefined ? 0.35 : 0.42*Math.sin(k.d*5.5); spread = 0.12;      // (k.d: how far he has pushed it, so his feet step as it goes)
    }
    if(pose === 'swing'){                                                                                                            // the pick: up over his head slowly, down into the dirt hard, and a moment there
      const u = (t % 1.7)/1.7, hi = u < 0.5 ? (1-Math.cos(u/0.5*Math.PI))/2 : u < 0.64 ? 1-Math.pow((u-0.5)/0.14, 2) : 0;
      bend = 0.55-0.62*hi; aR = -1.02-1.5*hi; aL = -1.0-1.5*hi; zL = -0.34+0.12*hi; zR = 0.18-0.1*hi; wrist = -0.13-0.75*hi; stride = 0.42;
    }
    if(pose === 'pry'){ const u = Math.sin(t*3.1)*0.5+0.5; bend = 0.78-0.12*u; aR = -0.95+0.16*u; aL = -1.0+0.16*u; zL = -0.34; zR = 0.16; wrist = -0.18-0.42*u; stride = 0.5; spread = 0.08; }       // its point under a stone, and his weight on the haft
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
    const strip = [[box(sw-0.004, 0.05, 1, 2, 1, 8), M4(0, 0.025, -0.5), (x, y) => y > 0.045 ? GRASS : DIRT]];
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
    for(let i=0;i<=STRIPS;i++) cuts.push([box(0.02, 0.008, 1, 1, 1, 8), M4(-W/2+i*sw, 0.054, -0.5), CUTC]);
    out.cuts = merge(cuts);
    out.cutEnds = merge([[box(W, 0.008, 0.02, 4), M4(0, 0.054, 0), CUTC], [box(W, 0.008, 0.02, 4), M4(0, 0.054, -L), CUTC]]);
    return SODPATCH.cache.g = out;
  }
  const DIGGER = {cache:{}};
  function diggerGeos(v){
    v = v || 0; if(DIGGER.cache[v]) return DIGGER.cache[v];
    const S = a => a.map(col), SHIRT = S([['#8d6f4a', '#846742', '#987a54'], ['#65737c', '#5d6b74', '#707e87'], ['#94604a', '#8a5743', '#9f6b54']][v % 3]), STRAP = S(['#4a3524', '#423020']), TROU = S(['#4f4a44', '#48433e', '#57524b']), SKIN = S(['#d9a57e', '#d09c76']);
    const HAIR = S([['#3a2a1e', '#33241a'], ['#7a5232', '#6d482b'], ['#8d8a84', '#807d77']][v % 3]), FELT = S(['#4b3f35', '#43382f', '#54473c']), BAND = S(['#2e261f']), NECK = S(['#a8412f', '#9b3a2a']), WOOD = S(['#8a6a45', '#7d5f3d', '#96744c']), IRON = S(['#5f6368', '#6a6e73', '#54585c']), POINT = S(['#a3a7ab']);
    const rr = mulberry(9301+v*17), box = (a, b, c) => new THREE.BoxGeometry(a, b, c), ico = (r, d) => new THREE.IcosahedronGeometry(r, d), cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n);
    const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
    const merge = parts => { const g = partsGeo(parts, rr); g.userData.shared = true; return g; }, body = sodCutterGeos(v);
    return DIGGER.cache[v] = {
      torso: merge([[box(0.41, 0.58, 0.24), M4(0, 0.28, 0), SHIRT], [box(0.43, 0.2, 0.26), M4(0, -0.06, 0), TROU], [box(0.44, 0.04, 0.265), M4(0, 0.04, 0), STRAP],
        ...[1, -1].flatMap(q => [[box(0.045, 0.54, 0.012), M4(q*0.115, 0.3, 0.124), STRAP], [box(0.045, 0.54, 0.012), M4(q*0.08, 0.3, -0.124, 0, 0, q*0.13), STRAP]]), [box(0.3, 0.012, 0.25), M4(0, 0.575, 0), STRAP],
        [cyl(0.085, 0.105, 0.07, 8), M4(0, 0.6, 0.006), NECK], [box(0.1, 0.09, 0.02), M4(0, 0.555, 0.126, 0.1, 0, Math.PI/4), NECK],
        [cyl(0.065, 0.075, 0.1, 6), M4(0, 0.62, 0), SKIN], [ico(0.115, 1), M4(0, 0.725, 0.005, 0, 0, 0, 0.92, 1.05, 1), SKIN], [box(0.2, 0.08, 0.1), M4(0, 0.7, -0.075), HAIR],
        ...(v === 1 ? [[box(0.12, 0.03, 0.04), M4(0, 0.69, 0.11), HAIR]] : [[box(0.18, 0.12, 0.07), M4(0, 0.65, 0.085), HAIR], [box(0.2, 0.06, 0.09), M4(0, 0.69, 0.045), HAIR]]),       // a moustache, or a beard
        [cyl(0.215, 0.205, 0.02, 10), M4(0, 0.788, 0, 0.05), FELT], [cyl(0.105, 0.135, 0.12, 9), M4(0, 0.85, -0.005), FELT], [cyl(0.137, 0.139, 0.026, 9), M4(0, 0.811, -0.005), BAND]]),
      arm: merge([[box(0.12, 0.26, 0.13), M4(0, -0.13, 0), SHIRT], [box(0.13, 0.05, 0.14), M4(0, -0.27, 0), SHIRT], [box(0.1, 0.2, 0.105), M4(0, -0.39, 0), SKIN], [box(0.09, 0.09, 0.1), M4(0, -0.54, 0), SKIN]]),
      leg: body.leg,
      // the pick: origin where his right fist has it, the haft running down -y to the head. The long point is toward -z, which is the ground when he swings
      pick: merge([[cyl(0.019, 0.023, 1.0, 6), M4(0, -0.36, 0), WOOD], [box(0.05, 0.075, 0.1), M4(0, -0.82, 0), IRON], [box(0.038, 0.048, 0.2), M4(0, -0.815, -0.13, -0.1), IRON], [box(0.03, 0.036, 0.15), M4(0, -0.79, -0.285, -0.3), IRON], [new THREE.ConeGeometry(0.02, 0.08, 4), M4(0, -0.742, -0.385, -Math.PI/2-0.42), POINT],
        [box(0.045, 0.04, 0.17), M4(0, -0.812, 0.12, 0.12), IRON], [box(0.07, 0.022, 0.1), M4(0, -0.785, 0.24, 0.3), POINT]])
    };
  }
  let lumpGeos = null;
  function lumpGeo(k){
    if(!lumpGeos) lumpGeos = [0, 1, 2, 3, 4].map(n => { const rr = mulberry(6100+n*41), g = new THREE.IcosahedronGeometry(1, 0).toNonIndexed(), P = g.attributes.position, seen = new Map();
      for(let i=0;i<P.count;i++){ const key = P.getX(i).toFixed(2)+','+P.getY(i).toFixed(2)+','+P.getZ(i).toFixed(2); let f = seen.get(key); if(!f){ f = 0.78+rr()*0.36; seen.set(key, f); } P.setXYZ(i, P.getX(i)*f*1.12, P.getY(i)*f*0.8, P.getZ(i)*f); } return g; });
    return lumpGeos[((k%5)+5)%5];
  }
  function lumps(list, rr, set){
    const pos = [], cl = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3(), PAL = set || STYLES.field.palette.map(col);
    for(const [x, y, z, r, flat] of list){
      const P = lumpGeo((rr()*5)|0).attributes.position, c = PAL[(rr()*PAL.length)|0], sh = 0.9+rr()*0.16; e.set((rr()-.5)*0.7, rr()*6.283, (rr()-.5)*0.7); m4.compose(v.set(x, y, z), q.setFromEuler(e), s.set(r, r*(flat || 1), r));
      for(let i=0;i<P.count;i++){ v.fromBufferAttribute(P, i).applyMatrix4(m4); pos.push(v.x, v.y, v.z); const t = sh*(0.93+((i/3|0)*7%5)*0.03); cl.push(c.r*t, c.g*t, c.b*t); }
    }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); out.computeVertexNormals(); return out;
  }
  function armfulGeo(){
    if(!DIGGER.armful){ DIGGER.armful = lumps([[-0.13, -0.05, 0, 0.13], [0.13, -0.04, 0.02, 0.135], [0, -0.06, 0.12, 0.11], [0.01, 0.09, -0.01, 0.135], [-0.17, 0.08, 0.07, 0.085], [0.17, 0.1, 0.05, 0.08]], mulberry(611)); DIGGER.armful.userData.shared = true; }
    return DIGGER.armful;
  }
  function buildDigger(seed){
    const rnd = mulberry((seed || 1)*3331+23), v = (rnd()*3)|0, geo = diggerGeos(v), m = buildSodCutter(seed), was = [m.up.children[0], m.arms[0].children[0], m.arms[1].children[0], m.spade.children[0]];
    was[0].geometry = geo.torso; was[1].geometry = was[2].geometry = geo.arm; was[3].geometry = geo.pick;                // a sod cutter, in other clothes and with another tool
    for(const l of m.legs) l.children[0].geometry = geo.leg;
    m.roll.geometry = armfulGeo(); m.roll.scale.set(1, 1, 1); m.roll.position.set(0, 0.28, 0.4);
    const strap = new THREE.Group(); strap.position.set(-0.2, 0.5, -0.165); strap.rotation.z = 0.62; m.up.add(strap); m.back = new THREE.Group(); m.back.rotation.y = Math.PI/2; strap.add(m.back);       // slung across his back, flat
    m.variant = v; m.digger = true; return m;
  }
  // ---- the same model behind the library's three functions
  const geos = () => diggerGeos(), build = seed => buildDigger(seed), pose = (m, p, t, dt) => { m.slot = p === 'carry' ? 'back' : ''; poseSodCutter(m, p, t, dt); };
  return {geos, build, pose};
})();
function diggerGeos(...a){ return DIGGER.geos(...a); }
function buildDigger(seed){ return DIGGER.build(seed); }
function poseDigger(m, pose, t, dt){ DIGGER.pose(m, pose, t, dt); }
