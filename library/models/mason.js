// ===== MODEL: mason =====
// A stonemason: a villager in a leather apron and cloth cap, with a lump hammer and a stone chisel, and a flat stone barrow. Size: 1.8 m tall like the villager (cap to 1.84 m); barrow 1.85 x 0.66 m, 0.52 m tall at rest. Meshes: 8 (torso, 2 arms, 2 legs, hammer, chisel, carried stone) + 3 in the barrow (body, wheel, load). Triangles: 616 + 496 in the barrow.
// Pivots: pv (whole body, at the feet), up (upper body at the hips: bend and twist), arms[0..1] (L, R shoulders), legs[0..1] (L, R hips), grips[0..1] (L, R fists; rotation is the wrist), belt[0..1] (where the chisel and hammer hang when not in use).
// Barrow (m.barrow, in m.extra): origin on the ground in the middle of its footprint, wheel at +z. barrow.tilt (at the wheel axle: rotation.x lifts the handles), barrow.wheel (spins on rotation.x), barrow.load (stones on the deck; show or hide).
// Poses: stand, walk, push, carry, lay, chisel, build, dead. Extra groups: the barrow; the game places it (see MASON.HITCH for pushing).
const MASON = {
  HIP:0.92,
  GAIT:{walk:[0.35, 0.9], push:[0.3, 0.85], carry:[0.28, 0.8]},              // hip swing (rad), strides/s: speed = 4*HIP*sin(swing)*hz = walk 1.13, push 0.92, carry 0.81 m/s
  LAY:{cycle:3.0, pick:0.24, set:0.78},                                        // lay: one stone per 3 s; picked off the barrow (to his right) at 24 %, set down in front at 78 %
  CHISEL:{hz:2.2},                                                             // hammer blows per second
  BUILD:{cycle:6.0, lay:3.0},                                                  // build = one lay (0-3 s) then 3 s dressing it with the chisel; a stone is set at 2.34 s into each cycle
  REACH:0.55,                                                                  // a laid stone lands this far in front of his feet (stand outside the course, facing it)
  HITCH:0.92, LIFT:0.3, WHEEL_R:0.2,                                           // pushing: barrow origin this far in front of his origin, handles lifted by LIFT rad
  PARK:[-1.35, -0.05, -Math.PI/2],                                             // suggested parked barrow spot while laying: x, z (to his right, side-on, handles towards him) and yaw, in his frame
  cache:{}
};
function masonGeos(v){
  v = v || 0; if(MASON.cache[v]) return MASON.cache[v];
  const S = a => a.map(col), SHIRT = S([['#c9bfa6', '#bfb59c', '#d2c9b1'], ['#7d8a96', '#74818d', '#8693a0'], ['#a98a5a', '#9f8152', '#b29262']][v % 3]);
  const APRON = S(['#8a6440', '#7f5b3a', '#946c46']), BELT = S(['#4e3826', '#46321f']), TROU = S(['#8d8a83', '#84817a', '#96938b']), DUSTY = S(['#a9a49a', '#b2ada2']), BOOT = S(['#3d2c20', '#35261c']);
  const SKIN = S(['#d9a57e', '#d09c76']), HAIR = S([['#6b4a2c', '#5f4127'], ['#9a9590', '#8c8782'], ['#3e2c1e', '#36261a']][v % 3]), CAP = S(['#5c5a55', '#54524d', '#64625c']);
  const WOOD = S(['#8a6a45', '#7d5f3d', '#96744c']), IRON = S(['#6a6e73', '#757a7f']), DARK = S(['#4b4f54']), EDGE = S(['#a9adb2']);
  const STONE = [['#b8b0a0', '#aea696'], ['#a7a39b', '#9d9991'], ['#c2b59a', '#b8ab90'], ['#9b968c', '#928d84']].map(S);
  const rr = mulberry(7301+v*31);
  const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
  const merge = parts => {
    const pos = [], cl = [];
    for(const [g0, m, pick] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const Q = g.attributes.position, one = pick.one ? pick.one[(rr()*pick.one.length)|0] : null;
      for(let i=0;i<Q.count;i+=3){
        const set = one || (typeof pick === 'function' ? pick((Q.getX(i)+Q.getX(i+1)+Q.getX(i+2))/3, (Q.getY(i)+Q.getY(i+1)+Q.getY(i+2))/3, (Q.getZ(i)+Q.getZ(i+1)+Q.getZ(i+2))/3) : pick), c = set[(rr()*set.length)|0];
        for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); }
      }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); out.userData.shared = true; return out;
  };
  const box = (a, b, c) => new THREE.BoxGeometry(a, b, c), ico = (r, d) => new THREE.IcosahedronGeometry(r, d), cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n);
  const strut = (a, b, r, n) => { const d = new THREE.Vector3().subVectors(b, a), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    return [cyl(r, r, d.length(), n || 5), new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1))]; };
  const V = (x, y, z) => new THREE.Vector3(x, y, z), beard = v !== 2, R = MASON.WHEEL_R;
  // barrow, built in its own frame: origin on the ground mid-footprint, wheel axle at z = AX, handles to -z; resting on the wheel and two legs
  const AX = 0.78, RY = 0.36, barrow = [];
  for(const s of [1, -1]){
    barrow.push([...strut(V(s*0.28, RY, 0.56), V(s*0.29, RY, -0.8), 0.028, 6), WOOD], [...strut(V(s*0.29, RY, -0.8), V(s*0.3, RY+0.01, -1.0), 0.022, 6), BELT]);   // rail, grip
    barrow.push([...strut(V(s*0.28, RY, 0.56), V(s*0.075, R, AX), 0.024, 5), WOOD], [...strut(V(s*0.26, RY-0.02, 0.3), V(s*0.075, R, AX), 0.018, 5), IRON]);  // fork arm and iron stay to the axle
    barrow.push([...strut(V(s*0.28, RY, -0.42), V(s*0.29, 0, -0.5), 0.026, 5), WOOD], [box(0.07, 0.02, 0.07), M4(s*0.29, 0.01, -0.5), IRON]);          // leg and foot
  }
  for(let i=0;i<5;i++) barrow.push([box(0.62, 0.028, 0.19), M4(0, RY+0.03, 0.42-i*0.2, 0, (rr()-0.5)*0.02, 0), {one:[WOOD[0], WOOD[1], WOOD[2]].map(c => [c])}]);  // deck boards
  barrow.push([box(0.62, 0.22, 0.035), M4(0, RY+0.15, 0.53), WOOD], [box(0.66, 0.035, 0.045), M4(0, RY+0.27, 0.53), WOOD], [cyl(0.012, 0.012, 0.17, 4), M4(0, R, AX, 0, 0, Math.PI/2), IRON]);  // headboard, axle
  const load = [];
  [[0.12, 0.25, 0.42, 0.2, 0.28], [-0.14, 0.2, 0.36, 0.22, 0.3], [0.1, -0.18, 0.4, 0.2, 0.3], [-0.12, -0.2, 0.34, 0.18, 0.28], [0.0, 0.03, 0.38, 0.18, 0.26]].forEach(([x, z, a, b, c], i) =>
    load.push([box(a, b, c), M4(x, RY+0.045+b/2+(i === 4 ? 0.2 : 0), z, (rr()-0.5)*0.06, (rr()-0.5)*0.4, (rr()-0.5)*0.06), {one:STONE}]));
  return MASON.cache[v] = {
    // upper body from the hips (origin 0.92 m up): shirt, long leather apron with a bib, tool belt with a pouch, head, cloth cap
    torso: merge([[box(0.41, 0.58, 0.24), M4(0, 0.28, 0), SHIRT], [box(0.43, 0.2, 0.26), M4(0, -0.06, 0), TROU],
      [box(0.36, 0.42, 0.025), M4(0, 0.3, 0.128), APRON], [box(0.42, 0.46, 0.025), M4(0, -0.14, 0.138, -0.09), APRON], [box(0.445, 0.045, 0.27), M4(0, 0.04, 0), BELT],
      [box(0.1, 0.12, 0.06), M4(0.17, -0.04, 0.16), BELT], [box(0.03, 0.3, 0.02), M4(0.12, 0.45, 0.12), BELT], [box(0.03, 0.3, 0.02), M4(-0.12, 0.45, 0.12), BELT],
      [cyl(0.065, 0.075, 0.1, 6), M4(0, 0.6, 0), SKIN], [ico(0.115, 1), M4(0, 0.725, 0.005, 0, 0, 0, 0.92, 1.05, 1), SKIN], [box(0.2, 0.09, 0.1), M4(0, 0.71, -0.075), HAIR],
      ...(beard ? [[box(0.17, 0.1, 0.07), M4(0, 0.655, 0.085), HAIR], [box(0.2, 0.06, 0.09), M4(0, 0.69, 0.045), HAIR]] : [[box(0.12, 0.03, 0.03), M4(0, 0.695, 0.115), HAIR]]),
      [cyl(0.128, 0.122, 0.075, 9), M4(0, 0.81, -0.01), CAP], [box(0.2, 0.02, 0.09), M4(0, 0.79, 0.12, 0.12), CAP], [ico(0.02, 0), M4(0, 0.85, -0.01), CAP]]),
    // arm: sleeve rolled to the elbow, bare forearm and fist
    arm: merge([[box(0.12, 0.26, 0.13), M4(0, -0.13, 0), SHIRT], [box(0.13, 0.05, 0.14), M4(0, -0.27, 0), SHIRT], [box(0.1, 0.2, 0.105), M4(0, -0.39, 0), SKIN], [box(0.09, 0.09, 0.1), M4(0, -0.54, 0), SKIN]]),
    // leg: trousers whitened with stone dust below the knee, boots
    leg: merge([[box(0.155, 0.5, 0.175), M4(0, -0.25, 0), TROU], [box(0.155, 0.2, 0.175), M4(0, -0.6, 0), DUSTY], [box(0.165, 0.18, 0.19), M4(0, -0.79, 0.01), BOOT], [box(0.165, 0.12, 0.3), M4(0, -0.86, 0.05), BOOT]]),
    // lump hammer: origin at the grip, short handle forward along +z, square head across it (striking faces up and down)
    hammer: merge([[cyl(0.017, 0.02, 0.27, 6), M4(0, 0, 0.07, Math.PI/2), WOOD], [box(0.055, 0.13, 0.06), M4(0, 0, 0.2), IRON], [box(0.06, 0.012, 0.065), M4(0, -0.068, 0.2), DARK], [box(0.06, 0.012, 0.065), M4(0, 0.068, 0.2), DARK]]),
    // stone chisel: origin at the grip, cutting edge down (-y), mushroomed striking head up
    chisel: merge([[cyl(0.012, 0.012, 0.24, 6), M4(0, -0.03, 0), IRON], [cyl(0.019, 0.014, 0.025, 6), M4(0, 0.1, 0), DARK], [box(0.03, 0.04, 0.007), M4(0, -0.165, 0), EDGE]]),
    // a dressed stone carried in both hands
    stone: merge([[box(0.4, 0.2, 0.26), M4(0, 0, 0, 0.03, 0.05, 0), {one:STONE}]]),
    barrow: merge(barrow),
    wheel: merge([[cyl(0.205, 0.205, 0.055, 9), M4(0, 0, 0, 0, 0, Math.PI/2), IRON], [cyl(0.18, 0.18, 0.08, 9), M4(0, 0, 0, 0, 0, Math.PI/2), WOOD], [cyl(0.045, 0.045, 0.13, 6), M4(0, 0, 0, 0, 0, Math.PI/2), DARK]]),
    load: merge(load)
  };
}
function buildMason(seed){
  const rnd = mulberry((seed || 1)*2719+41), v = (rnd()*3)|0, geo = masonGeos(v), W = MASON;
  const G = () => new THREE.Group(), g = G(), pv = G(), up = G();
  const mk = (ge, p, x, y, z) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.position.set(x || 0, y || 0, z || 0); p.add(m); return m; };
  g.add(pv); up.position.y = W.HIP; mk(geo.torso, up); pv.add(up);
  const arms = [0.27, -0.27].map(x => { const a = G(); a.position.set(x, 0.52, 0); mk(geo.arm, a); up.add(a); return a; });
  const legs = [0.105, -0.105].map(x => { const l = G(); l.position.set(x, W.HIP, 0); mk(geo.leg, l); pv.add(l); return l; });
  const grips = arms.map(a => { const q = G(); q.position.set(0, -0.55, 0.02); a.add(q); return q; });
  const belt = [[0.235, 0.6, -0.15], [-0.235, 1.35, 0.2]].map(([x, rx, rz]) => { const b = G(); b.position.set(x, 0.0, 0.07); b.rotation.set(rx, 0, rz); up.add(b); return b; });
  const hammer = G(), chisel = G(); mk(geo.hammer, hammer); mk(geo.chisel, chisel); belt[0].add(chisel); belt[1].add(hammer);
  const stone = mk(geo.stone, arms[1], 0.27, -0.6, 0.06); stone.visible = false;                  // held between both fists
  // the barrow: a separate group for the game to place
  const barrow = G(), tilt = G(), wheel = G(), load = G();
  tilt.position.set(0, W.WHEEL_R, 0.78); barrow.add(tilt);
  const body = mk(geo.barrow, tilt, 0, -W.WHEEL_R, -0.78); body.receiveShadow = true;
  wheel.position.set(0, 0, 0); mk(geo.wheel, wheel); tilt.add(wheel);
  load.position.set(0, -W.WHEEL_R, -0.78); mk(geo.load, load); tilt.add(load);
  barrow.tilt = tilt; barrow.wheel = wheel; barrow.load = load;
  return {g, pv, up, arms, legs, grips, belt, hammer, chisel, stone, barrow, extra:[barrow], seed, variant:v, tools:'belt', k:{ph:0, amt:0, dead:0, lift:0}};
}
function poseMason(m, pose, t, dt){
  const W = MASON, k = m.k, e = Math.min(1, dt*9), L = (o, key, v) => { o[key] += (v-o[key])*e; };
  const sm = x => { x = Math.max(0, Math.min(1, x)); return x*x*(3-2*x); };
  let sub = pose, u = 0;                                                       // build = lay, then chisel
  if(pose === 'build'){ const c = t % W.BUILD.cycle; sub = c < W.BUILD.lay ? 'lay' : 'chisel'; u = c/W.BUILD.lay; }
  else if(pose === 'lay') u = (t % W.LAY.cycle)/W.LAY.cycle;
  // tools: in the fists only while dressing stone
  const want = sub === 'chisel' ? 'hand' : 'belt';
  if(m.tools !== want){ const [hp, cp] = want === 'hand' ? [m.grips[1], m.grips[0]] : [m.belt[1], m.belt[0]];
    hp.add(m.hammer); cp.add(m.chisel); for(const o of [m.hammer, m.chisel]){ o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); } m.tools = want; }
  const gait = W.GAIT[pose];
  k.amt += ((gait ? 1 : 0)-k.amt)*Math.min(1, dt*5); if(gait){ k.sw = gait[0]; k.hz = gait[1]; }
  k.ph += dt*(k.hz || 0.9)*Math.PI*2*k.amt;
  const s1 = Math.sin(k.ph), A = (k.sw || 0.35)*k.amt;
  k.dead = pose === 'dead' ? Math.min(1, k.dead+dt/0.7) : Math.max(0, k.dead-dt*1.5); const fall = k.dead*k.dead;
  let bend = 0.03, twist = 0, aL = -A*0.9*s1, aR = A*0.9*s1, zL = 0.06, zR = -0.06, wL = 0, wR = 0, stride = 0, spread = 0.03, stone = false;
  if(pose === 'stand'){ aL += Math.sin(t*1.2)*0.03; aR -= Math.sin(t*1.2)*0.03; }
  if(pose === 'push'){ bend = 0.12; aL = aR = -0.32; zL = 0.02; zR = -0.02; wL = wR = 0.3; }
  if(pose === 'carry'){ bend = -0.06; aL = aR = -0.6; zL = zR = 0; stone = true; }
  if(sub === 'lay'){
    // turn to the barrow on his right and lift a stone off it, swing round, bend and set it on the course in front, straighten up
    const K = [[0, 0.3, 0, -0.35], [0.14, 0.95, -0.85, -0.55], [0.24, 1.0, -0.9, -0.5], [0.4, 0.15, -0.3, -0.8], [0.52, 0.2, 0, -0.85], [0.7, 1.05, 0, -0.55], [0.78, 1.08, 0, -0.5], [0.9, 0.55, 0, -0.35], [1, 0.3, 0, -0.35]];
    let i = 0; while(i < K.length-2 && u > K[i+1][0]) i++;
    const a = K[i], b = K[i+1], f = sm((u-a[0])/(b[0]-a[0]));
    bend = a[1]+(b[1]-a[1])*f; twist = a[2]+(b[2]-a[2])*f; aL = aR = a[3]+(b[3]-a[3])*f; zL = zR = 0; stride = 0.28; spread = 0.1;
    stone = u > W.LAY.pick && u < W.LAY.set;
  }
  if(sub === 'chisel'){
    // bent over the stone in front: chisel upright in the left fist, short sharp blows from the lump hammer in the right
    const p = (t*W.CHISEL.hz) % 1, raise = p < 0.62 ? sm(p/0.62) : 1-sm((p-0.62)/0.12);
    bend = 1.15; twist = 0.1; stride = 0.34; spread = 0.14;
    aL = -1.3; zL = -0.44; wL = -(aL+bend);                                     // chisel tip about 0.5 m up, 0.57 m in front: on top of the stone just laid
    aR = -0.8-0.75*raise; zR = 0.82+0.1*raise; wR = -(aR+bend)-0.3-0.8*raise;       // fitted so the hammer's face meets the chisel head at the blow
  }
  if(pose === 'dead'){ bend = 0; twist = 0; aL = -0.2; aR = -0.2; zL = 1.25; zR = -1.3; stride = 0; spread = 0.12; }
  if(stone){ zL = zR = 0; aL = aR = (aL+aR)/2; }                              // both fists on the stone
  m.stone.visible = stone;
  const ee = sub === 'chisel' ? Math.min(1, dt*30) : e, LL = (o, key, v) => { o[key] += (v-o[key])*ee; };
  L(m.up.rotation, 'x', bend*(1-fall)); L(m.up.rotation, 'y', twist);
  LL(m.arms[0].rotation, 'x', aL); LL(m.arms[1].rotation, 'x', aR); L(m.arms[0].rotation, 'z', zL); L(m.arms[1].rotation, 'z', zR);
  LL(m.grips[0].rotation, 'x', wL); LL(m.grips[1].rotation, 'x', wR);
  const lx = A*s1*(1-fall);
  L(m.legs[0].rotation, 'x', lx-stride*0.5); L(m.legs[1].rotation, 'x', -lx+stride*0.5); L(m.legs[0].rotation, 'z', spread); L(m.legs[1].rotation, 'z', -spread);
  const reach = l => { const a = l.rotation.x, c = Math.cos(a)*Math.cos(l.rotation.z), sn = Math.sin(a); return Math.min(-W.HIP*c-0.2*sn, -W.HIP*c+0.1*sn)-0.08*Math.abs(Math.sin(l.rotation.z)); };
  const standY = -W.HIP-Math.min(reach(m.legs[0]), reach(m.legs[1]));
  m.pv.rotation.x = -Math.PI/2*fall; m.pv.position.y = standY*(1-fall) + 0.13*fall;
  // barrow: handles up while pushing, wheel turning with the walk; the load is the game's to show or hide
  const B = m.barrow; k.lift += ((pose === 'push' ? W.LIFT : 0)-k.lift)*Math.min(1, dt*5); B.tilt.rotation.x = k.lift;
  if(pose === 'push') B.wheel.rotation.x += dt*4*W.HIP*Math.sin(W.GAIT.push[0])*W.GAIT.push[1]/W.WHEEL_R*k.amt;
}

// ===== MODEL: foundation =====
// The foundation a mason lays before a stone building goes up: a staked, strung, cleared rectangle the size of the building's footprint, and two courses of rough stones laid around its edge, one at a time. Size: footprint w x d (default 6 x 8 m, 19.7 x 26.2 ft), courses 0.46 m high, band 0.45 m wide; stakes 0.35 m outside. Meshes: 2 (ground and stakes, stones). Triangles: 12 per stone + about 230 (1,368 for 6 x 8 m with 95 stones; 924 for 4 x 5 m).
// Pivots: none. m.stones is the stone mesh; it shows the first m.placed stones (draw range), in laying order.
// Poses: progress (shows m.progress 0 to 1, which the game sets), staked, course1, done, cycle (loops the laying over 30 s, for viewing). Extra groups: none.
const FOUNDATION = {
  BAND:0.45, COURSES:[0.24, 0.22], STONE:[0.42, 0.7], MARGIN:0.35, CLEAR:0.3,   // band width, course heights, stone length range, stakes outside the footprint, cleared earth outside it (m)
  VERTS:36,                                                                    // vertices per stone in the stone mesh
  cache:{}
};
function foundationGeos(w, d){
  const key = w.toFixed(2)+'x'+d.toFixed(2); if(FOUNDATION.cache[key]) return FOUNDATION.cache[key];
  const S = a => a.map(col), F = FOUNDATION, B = F.BAND;
  const EARTH = S(['#7a5e42', '#775c40', '#7d6044']), STAKE = S(['#8a6a45', '#7d5f3d']), STRING = S(['#e0d6b8']), CHIP = S(['#c8c0ae', '#bdb5a3']);
  const STONES = S(['#b8b0a0', '#aea696', '#a7a39b', '#9d9991', '#c2b59a', '#b3a68b', '#9b968c', '#928d84', '#bfb7a8']);
  const rr = mulberry(5101+((w*100)|0)*7+((d*100)|0)*13);
  const M4 = (x, y, z, rx, ry, rz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(1, 1, 1));
  const merge = (parts, perPart) => {
    const pos = [], cl = [];
    for(const [g0, m, set] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const Q = g.attributes.position, one = set[(rr()*set.length)|0];
      for(let i=0;i<Q.count;i+=3){ const c = perPart ? one : set[(rr()*set.length)|0]; for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); } }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); out.userData.shared = true; return out;
  };
  // ground: cleared earth over the footprint, corner stakes and a string line, a few stone chips
  const base = [[new THREE.BoxGeometry(w+F.CLEAR*2, 0.02, d+F.CLEAR*2, 3, 1, 4), M4(0, 0.01, 0), EARTH]], X = w/2+F.MARGIN, Z = d/2+F.MARGIN;
  for(const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) base.push([new THREE.BoxGeometry(0.05, 0.45, 0.05), M4(sx*X, 0.225, sz*Z), STAKE]);
  const line = (x0, z0, x1, z1) => { const l = Math.hypot(x1-x0, z1-z0); return [new THREE.BoxGeometry(0.008, 0.008, l), M4((x0+x1)/2, 0.36, (z0+z1)/2, 0, Math.atan2(x1-x0, z1-z0), 0), STRING]; };
  base.push(line(-X, -Z, X, -Z), line(X, -Z, X, Z), line(X, Z, -X, Z), line(-X, Z, -X, -Z));
  for(let i=0;i<14;i++){ const a = rr()*Math.PI*2, side = rr() < 0.5; base.push([new THREE.TetrahedronGeometry(0.035+rr()*0.03), M4((side ? (rr()-0.5)*w : (rr() < 0.5 ? -1 : 1)*(w/2+0.12)), 0.025, (side ? (rr() < 0.5 ? -1 : 1)*(d/2+0.12) : (rr()-0.5)*d), a, a, 0), CHIP]); }
  // stones, in laying order: each course goes round from the front-left corner (+x, +z): along the front to the right, down the right side, back along the rear, up the left side.
  // Corners alternate between courses (the first course runs the front and back through the corners, the second the sides), so the joints are staggered.
  const stones = [], slots = [];
  let y0 = 0;
  F.COURSES.forEach((h, c) => {
    const fb = c % 2 === 0;                                                    // does the front/back run through the corners on this course?
    const sides = [                                                            // [start x, start z, dir x, dir z, length, outward normal x, z]
      [w/2-(fb ? 0 : B), d/2-B/2, -1, 0, w-(fb ? 0 : 2*B), 0, 1],
      [-w/2+B/2, d/2-(fb ? B : 0), 0, -1, d-(fb ? 2*B : 0), -1, 0],
      [-w/2+(fb ? 0 : B), -d/2+B/2, 1, 0, w-(fb ? 0 : 2*B), 0, -1],
      [w/2-B/2, -d/2+(fb ? B : 0), 0, 1, d-(fb ? 2*B : 0), 1, 0]];
    for(const [x0, z0, dx, dz, len, nx, nz] of sides){
      const ls = []; let left = len;                                           // stone lengths that add up to the side
      while(left > F.STONE[1]+F.STONE[0]*0.6){ const l = F.STONE[0]+rr()*(F.STONE[1]-F.STONE[0]); ls.push(l); left -= l; }
      if(left > F.STONE[1]){ ls.push(left/2); ls.push(left/2); } else ls.push(left);
      let s = 0;
      for(const l of ls){
        const cx = x0+dx*(s+l/2), cz = z0+dz*(s+l/2), hh = h*(0.9+rr()*0.15), ww = B*(0.86+rr()*0.12), yaw = Math.atan2(dx, dz)+(rr()-0.5)*0.05;
        stones.push([new THREE.BoxGeometry(ww, hh, l-0.025), M4(cx+nx*(rr()-0.5)*0.03, y0+hh/2, cz+nz*(rr()-0.5)*0.03, (rr()-0.5)*0.03, yaw, (rr()-0.5)*0.03), STONES]);
        slots.push({x:cx, y:y0+hh, z:cz, course:c, stand:[cx+nx*(B/2+MASON.REACH-0.2), cz+nz*(B/2+MASON.REACH-0.2)], yaw:Math.atan2(-nx, -nz)});
        s += l;
      }
    }
    y0 += h;
  });
  return F.cache[key] = {base:merge(base, false), stones:merge(stones, true), slots, height:y0};
}
function buildFoundation(seed, w, d){
  w = w || 6; d = d || 8;
  const geo = foundationGeos(w, d), g = new THREE.Group();
  const mk = ge => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  mk(geo.base);
  // this copy's own geometry over the shared stone buffers, so each foundation can show a different number of stones
  const sg = new THREE.BufferGeometry(); for(const n of ['position', 'normal', 'color']) sg.setAttribute(n, geo.stones.attributes[n]);
  sg.userData.shared = true; sg.setDrawRange(0, 0);
  const stones = mk(sg);
  return {g, stones, slots:geo.slots, count:geo.slots.length, placed:0, next:geo.slots[0], height:geo.height, w, d, seed, progress:0};
}
function poseFoundation(m, pose, t, dt){
  const fixed = {staked:0, course1:0.5, done:1}, c1 = m.slots.filter(s => s.course === 0).length/m.count;
  let p = pose === 'cycle' ? Math.min(1, (t % 34)/30) : pose in fixed ? fixed[pose] : Math.max(0, Math.min(1, m.progress));
  if(pose === 'course1') p = c1;
  m.placed = Math.round(p*m.count); m.next = m.slots[m.placed] || null;
  m.stones.geometry.setDrawRange(0, m.placed*FOUNDATION.VERTS);
}

// ===== MODEL: stoneDust =====
// The cloud of stone dust that hides a building site while the stonework goes up: low-poly billows round the footprint and over the top, rising, churning, then sinking and spreading away. Size: covers footprint w x d to height h (default 6 x 8 x 3.2 m) plus about 1.5 m all round. Meshes: 3 (three interleaved sets of puffs that churn out of step). Triangles: 80 per puff, about 8,200 for a 6 x 8 m cottage.
// Pivots: puffs[0..2] (groups at the ground centre; scaled and bobbed by the pose).
// Poses: progress (shows m.progress 0 to 1, which the game sets: rises 0-0.12, fully covering 0.12-0.85, settles 0.85-1), rise, billow, settle, cycle (loops, for viewing). Extra groups: none.
const STONEDUST = {
  R:1.25, MARGIN:0.85,                                                          // puff radius, and how far outside the footprint the ring of puffs runs (m)
  RISE:0.12, SETTLE:0.85,                                                      // progress where it is fully up, and where it starts to settle: swap the building in between these
  cache:{}
};
function stoneDustGeos(w, d, h){
  const key = [w, d, h].map(x => x.toFixed(2)).join('x'); if(STONEDUST.cache[key]) return STONEDUST.cache[key];
  const S = a => a.map(col), SH = [['#e8e2d6', '#e3dccf'], ['#ddd5c6', '#d8d0c1'], ['#f0ebe2', '#ebe5db'], ['#d4ccbd', '#cfc7b8'], ['#e3d9c6', '#ded4c1']].map(S);
  const rr = mulberry(8807+((w*100)|0)+((d*100)|0)*3+((h*100)|0)*5), R = STONEDUST.R, sets = [[], [], []];
  let n = 0;
  const puff = (x, y, z, r) => { const ge = new THREE.IcosahedronGeometry(r, 1), m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rr()*6, rr()*6, rr()*6)), new THREE.Vector3(1, 0.85+rr()*0.25, 1));
    sets[n++ % 3].push([ge, m, SH[(rr()*SH.length)|0]]); };
  // rings of puffs round the footprint, tier on tier up to the top, on a rounded rectangle MARGIN outside it
  const hx = w/2+STONEDUST.MARGIN-0.5, hz = d/2+STONEDUST.MARGIN-0.5, rc = 0.5, per = 2*(2*hx+2*hz)+2*Math.PI*rc;
  const ring = (s) => { s = ((s % per)+per) % per; const segs = [2*hx, Math.PI*rc/2, 2*hz, Math.PI*rc/2, 2*hx, Math.PI*rc/2, 2*hz, Math.PI*rc/2];
    const pts = [[-hx, hz+rc, 1, 0], [hx, hz, 0], [hx+rc, hz, 0, -1], [hx, -hz, 1], [hx, -hz-rc, -1, 0], [-hx, -hz, 2], [-hx-rc, -hz, 0, 1], [-hx, hz, 3]];
    for(let i=0;i<8;i++){ if(s <= segs[i] || i === 7){ const p = pts[i];
      if(i % 2 === 0) return [p[0]+p[2]*s, p[1]+p[3]*s];
      const a = p[2]*Math.PI/2+s/rc*-1+Math.PI/2; return [p[0]+Math.cos(a)*rc, p[1]+Math.sin(a)*rc]; } s -= segs[i]; } };
  const tiers = Math.max(2, Math.ceil(h/(R*1.15)));
  for(let k=0;k<tiers;k++){
    const y = R*0.85+k*(h-R*0.3)/(tiers-1 || 1)*0.95, cnt = Math.ceil(per/(R*1.25)), off = (k % 2)*0.5;
    for(let i=0;i<cnt;i++){ const [x, z] = ring((i+off+(rr()-0.5)*0.3)*per/cnt); puff(x+(rr()-0.5)*0.3, y+(rr()-0.5)*0.3, z+(rr()-0.5)*0.3, R*(0.85+rr()*0.35)); }
  }
  // a cap over the top, and a few low rolls spilling out at the foot
  const cx = Math.max(1, Math.round((2*hx+1)/(R*1.4))), cz = Math.max(1, Math.round((2*hz+1)/(R*1.4)));
  for(let i=0;i<cx;i++) for(let j=0;j<cz;j++) puff(-hx-0.5+(i+0.5)*(2*hx+1)/cx+(rr()-0.5)*0.3, h+R*0.35+rr()*0.35, -hz-0.5+(j+0.5)*(2*hz+1)/cz+(rr()-0.5)*0.3, R*(0.9+rr()*0.3));
  const low = Math.ceil(per/(R*2.2));
  for(let i=0;i<low;i++){ const [x, z] = ring((i+rr()*0.5)*per/low), f = 1+0.9/Math.hypot(x, z); puff(x*f, R*0.45, z*f, R*(0.5+rr()*0.25)); }
  const merge = parts => {
    const pos = [], cl = [];
    for(const [g0, m, set] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const Q = g.attributes.position;
      for(let i=0;i<Q.count;i+=3){ const c = set[(rr()*set.length)|0]; for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); } }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); out.userData.shared = true; return out;
  };
  return STONEDUST.cache[key] = sets.map(merge);
}
function buildStoneDust(seed, w, d, h){
  w = w || 6; d = d || 8; h = h || 3.2;
  const geo = stoneDustGeos(w, d, h), g = new THREE.Group(), puffs = geo.map(ge => { const p = new THREE.Group(), m = new THREE.Mesh(ge, chickMat); m.castShadow = true; p.add(m); g.add(p); return p; });
  g.visible = false;
  return {g, puffs, w, d, h, seed, progress:0, amount:0, covered:false};
}
function poseStoneDust(m, pose, t, dt){
  const D = STONEDUST, sm = x => { x = Math.max(0, Math.min(1, x)); return x*x*(3-2*x); };
  const fixed = {rise:D.RISE*0.6, billow:0.5, settle:D.SETTLE+(1-D.SETTLE)*0.4};
  const p = pose === 'cycle' ? (t % 14)/12 : pose in fixed ? fixed[pose] : Math.max(0, Math.min(1, m.progress));
  const up = sm(p/D.RISE), down = sm((p-D.SETTLE)/(1-D.SETTLE)), a = up*(1-down);
  m.amount = a; m.covered = p >= D.RISE && p <= D.SETTLE; m.g.visible = a > 0.005;
  m.puffs.forEach((q, i) => {
    const w = Math.sin(t*1.1+i*2.1), sy = Math.max(0.001, up*(1-down)**1.5), sxz = (0.55+0.45*up)*(1+0.35*down)*(1+0.04*w);
    q.scale.set(sxz, sy*(1+0.05*Math.sin(t*0.9+i)), sxz); q.position.y = 0.08*w*up; q.rotation.y = 0.02*Math.sin(t*0.5+i*1.7);
  });
}
