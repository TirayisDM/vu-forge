// ===== MODEL: blacksmith =====
// A heavy-built village blacksmith: broad chest, big arms, a belly, rolled linen sleeves and a long leather smith's apron, with a heavy belt carrying four hammers and a pair of tongs. He heats iron in the open coal forge, hammers it on the anvil, quenches it, and shovels coal from the bin onto the fire. Size: 1.81 m tall (5 ft 11 in), 0.66 m across the shoulders, 0.5 m deep at the belly. Meshes: 12 (torso, 2 arms, 2 legs, apron skirt, working hammer, tongs, hot bar, cold bar, coal shovel, coal load); at most 9 drawn at once. Triangles: 1,336 counting every part, about 1,150 drawn.
// Pivots: pv (whole body, at the feet), up (upper body at the hips: rotation.x bends, rotation.y twists), arms[0..1] (L, R shoulders), legs[0..1] (L, R hips), grips[0..1] (L, R fists; rotation is the wrist), apron (the apron skirt, hinged at the belt; follows the forward leg), belt[0..1] (R front hip: hammer loop, L hip: tongs hook).
// Poses: stand, walk, walkiron, heat, hammer, quench, scoop, carry, feed, haul, dead. Extra groups: none (the forge, anvil, slack tub and coal bin are the forge model below).
const BLACKSMITH = {
  HIP:0.93,
  GAIT:{walk:[0.33, 0.86], walkiron:[0.33, 0.86], carry:[0.25, 0.8], haul:[0.28, 0.8]},                                 // hip swing (rad), strides/s: speed = 4*HIP*sin(swing)*hz = walk 1.04, carry 0.74, haul 0.82 m/s
  HEAT:{cycle:1.6},                                                            // heat: one pump of the bellows lever every 1.6 s (the forge's bellows run off the same clock)
  HAMMER:{cycle:1.5, hits:[0.36, 0.86], light:[1, 0.55]},                      // hammer: two blows every 1.5 s, landing at 36 % and 86 % of the cycle; the second is the lighter one
  QUENCH:{dur:3.2, dip:0.26, out:0.78},                                        // quench: one-off; the iron goes into the water at 26 % (steam), comes out cold at 78 %
  SCOOP:{dur:2.0, load:0.6},                                                   // scoop: one-off; the shovel comes up loaded at 60 %
  FEED:{dur:1.8, drop:0.55},
  HAUL:[-0.41, 0.98, -0.2],                                                     // haul: where his right fist holds the ore wagon's T-handle (his frame, at the middle of the gait); the wagon trails from here                                                   // feed: one-off; the coal leaves the shovel at 55 % (smoke and steam)
  cache:{}
};
function blacksmithGeos(v){
  v = v || 0; if(BLACKSMITH.cache[v]) return BLACKSMITH.cache[v];
  const S = a => a.map(col);
  const SHIRT = S([['#d8cdb4', '#cfc3a9'], ['#9aa3a6', '#919a9d'], ['#b9a27c', '#af9873']][v % 3]), SKIN = S([['#e0ac86', '#d6a27c'], ['#b47c52', '#a9734b'], ['#7a4e33', '#71482f']][v % 3]);
  const HAIR = S([['#2a221c', '#251e19'], ['#8c4a26', '#7f4322'], ['#8f8a82', '#858078']][v % 3]);
  const LEATH = S(['#6b4426', '#633e22', '#734a2a']), LEDGE = S(['#4e301b']), BELT = S(['#3d2a1c', '#36251a']), BUCK = S(['#8a8d90']);
  const TROU = S(['#4a4038', '#433a33', '#514640']), BOOT = S(['#2e231b', '#29201a']);
  const IRON = S(['#4a4d52', '#53565b']), DARK = S(['#2e3034', '#34363a']), WOOD = S(['#8a6a45', '#7f6240']);
  const HOT = S(['#ffd25a', '#ffc040']), RED = S(['#ff7a1e', '#f06a18']), DULL = S(['#9a3a20', '#8a3420']), COAL = S(['#1e1e22', '#26262b', '#18181b']);
  const rr = mulberry(7411+v*53);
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
  // a hammer hanging head up from a belt loop: origin at the loop, handle down (-y), head across x
  const hang = (x, y, z, ry, len, hw, kind) => {
    const out = [[cyl(0.014, 0.017, len, 5), M4(x, y-len/2+0.02, z, 0, ry), WOOD]];
    if(kind === 0) out.push([box(0.15, 0.045, 0.045), M4(x, y+0.04, z, 0, ry), IRON], [box(0.03, 0.05, 0.05), M4(x+Math.cos(ry)*hw, y+0.04, z-Math.sin(ry)*hw, 0, ry), DARK]);   // cross-peen
    else if(kind === 1) out.push([box(0.12, 0.04, 0.04), M4(x, y+0.04, z, 0, ry), IRON], [ico(0.032, 0), M4(x-Math.cos(ry)*0.07, y+0.04, z+Math.sin(ry)*0.07), IRON]);         // ball-peen
    else out.push([box(0.17, 0.065, 0.065), M4(x, y+0.045, z, 0, ry), DARK]);                                                                                                    // short sledge
    return out;
  };
  // the bib of the apron is painted on the front of the chest and belly
    return BLACKSMITH.cache[v] = {
    // upper body from the hips (origin 0.93 m up): broad chest, belly, rolled-sleeve shirt, apron bib with its neck strap, heavy belt with a hammer on the right side, two at the back, and a buckle; head, thick beard
    torso: merge([[box(0.52, 0.56, 0.3, 4, 5, 2), M4(0, 0.29, -0.01), SHIRT], [ico(0.21, 1), M4(0, 0.13, 0.07, 0, 0, 0, 1.12, 0.9, 0.82), SHIRT],
      [box(0.4, 0.46, 0.02, 2, 2, 1), M4(0, 0.29, 0.205, -0.24), LEATH], [box(0.4, 0.02, 0.03), M4(0, 0.515, 0.15, -0.24), LEDGE],
      [box(0.56, 0.16, 0.24), M4(0, 0.54, -0.02), SHIRT], [box(0.5, 0.2, 0.32), M4(0, -0.06, 0), TROU],
      [box(0.03, 0.2, 0.02), M4(0.1, 0.6, 0.12, -0.4, 0, -0.3), LEATH], [box(0.03, 0.2, 0.02), M4(-0.1, 0.6, 0.12, -0.4, 0, 0.3), LEATH],
      [box(0.55, 0.08, 0.38), M4(0, 0.02, 0.025), BELT], [box(0.07, 0.06, 0.02), M4(0, 0.02, 0.22), BUCK],
      ...hang(-0.29, 0.02, 0.0, Math.PI/2, 0.3, 0.07, 1), ...hang(-0.17, 0.02, -0.18, 0.3, 0.28, 0.06, 0), ...hang(0.16, 0.02, -0.18, -0.3, 0.26, 0.07, 2),
      [cyl(0.08, 0.09, 0.1, 7), M4(0, 0.62, 0), SKIN], [ico(0.12, 1), M4(0, 0.745, 0.01, 0, 0, 0, 0.95, 1.05, 1), SKIN],
      [box(0.2, 0.12, 0.1), M4(0, 0.665, 0.085), HAIR], [box(0.15, 0.09, 0.08), M4(0, 0.595, 0.1), HAIR], [box(0.035, 0.08, 0.1), M4(0.095, 0.7, 0.04), HAIR], [box(0.035, 0.08, 0.1), M4(-0.095, 0.7, 0.04), HAIR], [box(0.11, 0.025, 0.03), M4(0, 0.725, 0.118), HAIR], [box(0.04, 0.055, 0.045), M4(0, 0.75, 0.12), SKIN],
      ...(v === 0 ? [[box(0.16, 0.06, 0.05), M4(0, 0.67, -0.095), HAIR]]
        : [[box(0.23, 0.1, 0.17), M4(0, 0.78, -0.03), HAIR], [box(0.21, 0.05, 0.19), M4(0, 0.84, -0.005), HAIR], [box(0.2, 0.04, 0.03), M4(0, 0.82, 0.1), HAIR]])]),
    // arm: a thick upper arm in the shirt, rolled sleeve, bare heavy forearm and fist
    arm: merge([[box(0.15, 0.26, 0.15, 1, 2, 1), M4(0, -0.13, 0), SHIRT], [box(0.165, 0.06, 0.165), M4(0, -0.27, 0), SHIRT], [box(0.125, 0.21, 0.13), M4(0, -0.4, 0), SKIN], [box(0.11, 0.1, 0.12), M4(0, -0.545, 0.005), SKIN]]),
    // leg: heavy trousers and boots
    leg: merge([[box(0.18, 0.7, 0.19), M4(0, -0.36, 0), TROU], [box(0.185, 0.15, 0.2), M4(0, -0.8, 0.01), BOOT], [box(0.185, 0.11, 0.31), M4(0, -0.875, 0.05), BOOT]]),
    // apron skirt: hinged at the belt, hangs to below the knee
    apron: merge([[box(0.46, 0.6, 0.025, 2, 3, 1), M4(0, -0.3, 0), LEATH], [box(0.46, 0.03, 0.03), M4(0, -0.6, 0), LEDGE]]),
    // the working hammer: origin at the grip, handle along +z, square head across it (flat face down -y, cross peen up)
    hammer: merge([[cyl(0.016, 0.019, 0.4, 6), M4(0, 0, 0.15, Math.PI/2), WOOD], [box(0.05, 0.12, 0.05), M4(0, -0.01, 0.33), IRON], [box(0.058, 0.035, 0.058), M4(0, -0.075, 0.33), DARK], [box(0.05, 0.03, 0.02), M4(0, 0.06, 0.33), DARK]]),
    // tongs: origin at the grip, reins along +z, jaws at 0.42 to 0.5
    tongs: merge([[box(0.018, 0.014, 0.42), M4(0.012, 0, 0.2), DARK], [box(0.018, 0.014, 0.42), M4(-0.012, 0, 0.2, 0, 0, 0), DARK], [box(0.05, 0.03, 0.04), M4(0, 0, 0.42), IRON],
      [box(0.012, 0.03, 0.09), M4(0.016, 0.012, 0.47), DARK], [box(0.012, 0.03, 0.09), M4(-0.016, -0.012, 0.47), DARK]]),
    // the iron bar in the tongs: along +z from 0.44 to 0.92, white-hot to cherry red at the far end
    barHot: merge([[box(0.024, 0.024, 0.48, 1, 1, 6), M4(0, 0, 0.68), (x, y, z) => z > 0.82 ? HOT : z > 0.7 ? RED : z > 0.58 ? DULL : IRON]]),
    barCold: merge([[box(0.024, 0.024, 0.48, 1, 1, 6), M4(0, 0, 0.68), (x, y, z) => z > 0.8 ? DARK : IRON]]),
    // coal shovel: origin at the D-grip, shaft along +z, blade at the end
    shovel: merge([[box(0.1, 0.02, 0.02), M4(0, 0, -0.03), WOOD], [cyl(0.018, 0.02, 0.95, 6), M4(0, 0, 0.47, Math.PI/2), WOOD], [box(0.27, 0.012, 0.32), M4(0, -0.01, 1.08), IRON],
      [box(0.012, 0.06, 0.3), M4(0.135, 0.015, 1.08), IRON], [box(0.012, 0.06, 0.3), M4(-0.135, 0.015, 1.08), IRON], [box(0.27, 0.06, 0.012), M4(0, 0.015, 0.93), IRON]]),
    // a heap of coal on the blade
    load: merge([0, 1, 2, 3, 4, 5].map(i => [ico(0.055+0.02*(i % 2), 0), M4(((i % 3)-1)*0.07, 0.03+0.02*(i < 3), 1.03+0.08*(i >= 3)+0.02*(i % 2)), COAL]))
  };
}
function buildBlacksmith(seed){
  const rnd = mulberry((seed || 1)*4421+29), v = (rnd()*3)|0, geo = blacksmithGeos(v), W = BLACKSMITH;
  const G = () => new THREE.Group(), g = G(), pv = G(), up = G();
  const mk = (ge, p, x, y, z) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.position.set(x || 0, y || 0, z || 0); p.add(m); return m; };
  g.add(pv); up.position.y = W.HIP; mk(geo.torso, up); pv.add(up);
  const arms = [0.33, -0.33].map(x => { const a = G(); a.position.set(x, 0.5, 0); mk(geo.arm, a); up.add(a); return a; });
  const legs = [0.12, -0.12].map(x => { const l = G(); l.position.set(x, W.HIP, 0); mk(geo.leg, l); pv.add(l); return l; });
  const grips = arms.map(a => { const q = G(); q.position.set(0, -0.55, 0.02); a.add(q); return q; });
  const apron = G(); apron.position.set(0, -0.01, 0.22); mk(geo.apron, apron); up.add(apron);
  // belt: the working hammer hangs head up through a loop on the right front hip; the tongs hang from a hook on the left hip, jaws down
  const belt = [[-0.24, 0.06, 0.17, -Math.PI/2, 0, 0], [0.3, 0.02, 0.06, Math.PI/2, 0, 0]].map(([x, y, z, rx, ry, rz]) => { const b = G(); b.position.set(x, y, z); b.rotation.set(rx, ry, rz); up.add(b); return b; });
  const hammer = G(), tongs = G(), shovel = G(); mk(geo.hammer, hammer); mk(geo.tongs, tongs); mk(geo.shovel, shovel);
  hammer.position.z = -0.3; belt[0].add(hammer); belt[1].add(tongs);
  const barHot = mk(geo.barHot, tongs), barCold = mk(geo.barCold, tongs), load = mk(geo.load, shovel);
  barHot.visible = barCold.visible = false; load.visible = false; shovel.visible = false; grips[1].add(shovel);
  return {g, pv, up, arms, legs, grips, apron, belt, hammer, tongs, shovel, barHot, barCold, load, seed, variant:v, at:{hammer:'belt', tongs:'belt'}, k:{ph:0, amt:0, dead:0, st:0, last:''}};
}
function poseBlacksmith(m, pose, t, dt){
  const W = BLACKSMITH, k = m.k, e = Math.min(1, dt*9), L = (o, key, v) => { o[key] += (v-o[key])*e; };
  const sm = x => { x = Math.max(0, Math.min(1, x)); return x*x*(3-2*x); };
  const key = (K, u) => { let i = 0; while(i < K.length-2 && u > K[i+1][0]) i++; const a = K[i], b = K[i+1], f = sm((u-a[0])/(b[0]-a[0])); return a.slice(1).map((x, j) => x+(b[j+1]-x)*f); };
  // one-off poses (quench, scoop, feed) run from when the pose starts and hold their last frame
  k.st = pose === k.last ? k.st+dt : 0; k.last = pose;
  const one = {quench:W.QUENCH.dur, scoop:W.SCOOP.dur, feed:W.FEED.dur}[pose], us = one ? Math.min(1, k.st/one) : 0;
  // where the tools are: hammer and tongs in a fist or on the belt; the shovel in the right fist or put away
  const want = {heat:['belt', 'L'], hammer:['R', 'L'], quench:['belt', 'L'], walkiron:['belt', 'L']}[pose] || ['belt', 'belt'];
  const put = (o, name, where) => { if(m.at[name] === where) return; (where === 'R' ? m.grips[1] : where === 'L' ? m.grips[0] : m.belt[name === 'hammer' ? 0 : 1]).add(o);
    o.position.set(0, 0, where === 'belt' && name === 'hammer' ? -0.3 : 0); o.rotation.set(0, 0, 0); m.at[name] = where; };
  put(m.hammer, 'hammer', want[0]); put(m.tongs, 'tongs', want[1]);
  const shov = pose === 'scoop' || pose === 'carry' || pose === 'feed';
  m.shovel.visible = shov; m.load.visible = (pose === 'scoop' && us >= W.SCOOP.load) || pose === 'carry' || (pose === 'feed' && us < W.FEED.drop);
  const inTongs = m.at.tongs === 'L', hot = pose === 'heat' || pose === 'hammer' || pose === 'walkiron' || (pose === 'quench' && us < W.QUENCH.dip+0.08);
  m.barHot.visible = inTongs && hot; m.barCold.visible = inTongs && !hot;
  const gait = W.GAIT[pose];
  k.amt += ((gait ? 1 : 0)-k.amt)*Math.min(1, dt*5); if(gait){ k.sw = gait[0]; k.hz = gait[1]; }
  k.ph += dt*(k.hz || 0.86)*Math.PI*2*k.amt;
  const s1 = Math.sin(k.ph), A = (k.sw || 0.33)*k.amt;
  k.dead = pose === 'dead' ? Math.min(1, k.dead+dt/0.8) : Math.max(0, k.dead-dt*1.5); const fall = k.dead*k.dead;
  let bend = 0.02, twist = 0, aL = -A*0.85*s1, aR = A*0.85*s1, zL = 0.1, zR = -0.1, wL = 0, wR = 0, yL = 0, yR = 0, rL = 0, stride = 0, spread = 0.035, fast = false;
  if(pose === 'stand'){ aL += Math.sin(t*1.1)*0.03; aR -= Math.sin(t*1.1)*0.03; }
  if(pose === 'heat'){
    // at the hearth: the left fist holds the tongs with the iron in the fire; the right hand works the bellows lever, down and up
    const u = (t % W.HEAT.cycle)/W.HEAT.cycle, p = u < 0.45 ? sm(u/0.45) : 1-sm((u-0.45)/0.55);
    bend = 0.22+0.03*p; aL = -0.42-0.03*p; zL = -0.35; wL = 0.33+0.03*p; yL = -0.06; aR = -1.19+0.28*p; zR = -0.09; wR = 0.8; stride = 0.3; spread = 0.12;
  }
  if(pose === 'hammer'){
    // at the anvil: the tongs hold the iron flat on the face; the hammer comes up past the ear and down onto it, twice a cycle, the second lighter; the left wrist turns the iron between blows
    const u = (t % W.HAMMER.cycle)/W.HAMMER.cycle, [h0, h1] = W.HAMMER.hits;
    const blow = (u0, uh, lift) => { const a = u0+(uh-u0)*0.72; return u < u0 ? null : u < a ? sm((u-u0)/(a-u0))*lift : u < uh ? lift*(1-((u-a)/(uh-a))**2) : null; };
    let r = blow(h0-0.34, h0, W.HAMMER.light[0]); if(r === null) r = blow(h1-0.3, h1, W.HAMMER.light[1]); if(r === null) r = 0;
    const turn = Math.sin(Math.max(0, Math.min(1, ((u-h0)/(h1-h0-0.12))))*Math.PI)*0.6;
    bend = 0.28-0.06*r; aL = -0.03; zL = 0.07; wL = -0.21; yL = -0.52; rL = turn; aR = -0.76-1.55*r; zR = 0.33-0.1*r; wR = 0.59+0.2*r; stride = 0.34; spread = 0.13; fast = true;
  }
  if(pose === 'quench'){
    // the iron goes down into the slack tub, is held there in the steam, then comes out and is looked over
    const [a, b, w] = key([[0, -0.5, 0.15, 0.6], [W.QUENCH.dip, -0.1, 0.4, 0.36], [W.QUENCH.out, -0.1, 0.4, 0.36], [0.9, -0.95, 0.1, 0.3], [1, -0.95, 0.1, 0.3]], us);
    bend = b; aL = a; zL = -0.35; wL = w; yL = -0.04; aR = -0.25+0.2*b; zR = -0.18; wR = 0.2; stride = 0.3; spread = 0.12;
  }
  if(pose === 'scoop'){
    // at the coal bin: the shovel is driven into the heap low down, then levered up level with a load on it
    const [b, ar, wr, yr, al, ll] = key([[0, 0.05, 0.15, 0.26, 0.8, -0.32, 0], [0.18, 0.86, 0.04, -0.07, 0.22, -0.58, 1], [0.42, 0.86, 0.04, -0.07, 0.22, -0.58, 1], [W.SCOOP.load, 0.3, 0.15, 0.26, 0.8, -0.32, 0.4], [1, 0.05, 0.15, 0.26, 0.8, -0.32, 0]], us);
    bend = b; aR = ar; zR = 0.36; wR = wr; yR = yr; aL = al; zL = -0.36; stride = 0.3+0.15*ll; spread = 0.14;
  }
  if(pose === 'walkiron'){ bend = 0.08; aL = -0.55; zL = -0.1; wL = 0.75; }                                         // walking with the hot iron held out in the tongs, left of him
  if(pose === 'haul'){ bend = 0.16; aR = 0.42; zR = -0.14; wR = -0.5; yR = 0; aL = -A*1.1*s1; zL = 0.12; }                     // pulling the ore wagon: leaning in, right arm back on the T-handle, left arm swinging
  if(pose === 'carry'){ bend = 0.05; aR = 0.15; zR = 0.36; wR = 0.26; yR = 0.8; aL = -0.32-A*0.08*s1; zL = -0.36; }
  if(pose === 'feed'){
    // at the hearth: the loaded shovel swings forward over the fire bed and is tipped, then drawn back
    const [b, ar, wr, yr, al, tip] = key([[0, 0.05, 0.15, 0.26, 0.8, -0.32, 0], [0.3, 0.3, -0.15, -0.2, 0.6, -1.0, 0], [W.FEED.drop, 0.41, -0.01, -0.51, 0.39, -1.25, 1], [0.75, 0.3, -0.05, -0.3, 0.5, -1.1, 0.4], [1, 0.05, 0.15, 0.26, 0.8, -0.32, 0]], us);
    bend = b; aR = ar; zR = 0.36; wR = wr; yR = yr; aL = al; zL = -0.36; stride = 0.36; spread = 0.12; m.shovel.rotation.z = -tip*1.1;
  } else m.shovel.rotation.z = 0;
  if(pose === 'dead'){ bend = 0; twist = 0; aL = -0.2; aR = -0.2; zL = 1.25; zR = -1.3; stride = 0; spread = 0.14; }
  const ee = fast ? (k.st > 0.3 ? 1 : Math.min(1, dt*12)) : e, LL = (o, key, v) => { o[key] += (v-o[key])*ee; };
  LL(m.up.rotation, 'x', bend*(1-fall)); L(m.up.rotation, 'y', twist);
  LL(m.arms[0].rotation, 'x', aL); LL(m.arms[1].rotation, 'x', aR); L(m.arms[0].rotation, 'z', zL); L(m.arms[1].rotation, 'z', zR);
  LL(m.grips[0].rotation, 'x', wL); LL(m.grips[1].rotation, 'x', wR); L(m.grips[0].rotation, 'y', yL); L(m.grips[1].rotation, 'y', yR); L(m.grips[0].rotation, 'z', rL);
  const lx = A*s1*(1-fall);
  L(m.legs[0].rotation, 'x', lx-stride*0.5); L(m.legs[1].rotation, 'x', -lx+stride*0.5); L(m.legs[0].rotation, 'z', spread); L(m.legs[1].rotation, 'z', -spread);
  // the apron skirt swings forward with whichever leg is forward, less the lean of the body, and stays clear of the thighs
  const fwd = Math.max(0, -Math.min(m.legs[0].rotation.x, m.legs[1].rotation.x)), need = Math.max(0, ...[0.45, 0.62].map(d => Math.asin(Math.min(1, Math.max(0, d*Math.sin(fwd)+0.1*Math.cos(fwd)+0.03-0.21)/d))));
  m.apron.rotation.x = (-need-m.up.rotation.x*0.9)*(1-fall)+0.19*fall;               // lying down it drapes back onto the thighs
  const reach = l => { const a = l.rotation.x, c = Math.cos(a)*Math.cos(l.rotation.z), sn = Math.sin(a); return Math.min(-W.HIP*c-0.21*sn, -W.HIP*c+0.1*sn)-0.09*Math.abs(Math.sin(l.rotation.z)); };
  const standY = -W.HIP-Math.min(reach(m.legs[0]), reach(m.legs[1]));
  m.pv.rotation.x = -Math.PI/2*fall; m.pv.position.y = standY*(1-fall) + 0.236*fall;
}

// ===== MODEL: forge =====
// The blacksmith's open-air forge yard: a stone hearth with an open-top coal bed (no hood or chimney), big leather bellows worked by a rocking lever, an anvil on its stump, a slack tub of water, a three-sided coal bin with a heap of coal and a spare shovel, on a patch of cinders. Smoke rises off the fire, thicker when it is fed; steam bursts off the fire when coal goes on and off the tub when iron is quenched; sparks fly off the anvil. Size: 5.6 x 3.3 m (18.4 x 10.8 ft); hearth top 0.78 m, lever post 1.45 m, smoke to about 4.5 m. Meshes: 12 (yard, fire core, bellows board, lever, spare shovel, 4 smoke puffs, 2 steam puffs, sparks); 8 to 12 drawn. Triangles: 4,250 with every puff showing (the yard itself 2,438).
// Pivots: core (the glowing heart of the fire, scaled by the heat), bellows (top board, hinged at the nozzle: rotation.z opens), lever (rocking pole, at the top of its post), smoke[0..3], steam[0..1], sparks (at the anvil face).
// Poses: state (shows m.heat, m.blow and the bursts started by m.feed(), m.quench(), m.strike()), burning, blowing, feed, quench, smithing, cold. Extra groups: none.
const FORGE = {
  HEARTH:{x:-0.7, z:-0.85, w:1.3, d:0.95, top:0.78},                         // the hearth block: centre (x, z), size, top height
  FIRE:[-0.7, 0.84, -0.9],                                                     // the middle of the fire bed: put the game's light here if it has one
  ANVIL:{x:0.78, z:0.35, face:0.8},                                            // anvil: centre, height of the face
  TUB:{x:1.95, z:-0.35, r:0.3, top:0.64},                                      // slack tub: centre, radius, rim height (water 0.06 below)
  BIN:{x:-2.3, z:-0.75},                                                       // coal bin: centre of the heap
  HANDLE:[-0.32, 1.14, -0.41],                                                   // where the bellows lever handle is at rest (filled in from the smith's reach)
  SPOTS:{heat:[-0.7, 0.16, Math.PI], feed:[-0.7, 0.2, Math.PI], hammer:[0.76, 1.06, Math.PI], quench:[1.95, 0.42, Math.PI], scoop:[-2.3, 0.32, Math.PI]},   // where the smith stands (x, z) and his yaw for each job
  PUMP:0.07,                                                                   // how far the lever rocks on a pump (rad): the handle travels with the smith's fist
  SMOKE:{life:4.8, rise:3.4}, STEAM:{life:1.5, rise:1.7}, SPARK:{life:0.35},
  cache:{}
};
function forgeGeos(){
  if(FORGE.cache.g) return FORGE.cache.g;
  const S = a => a.map(col), F = FORGE, H = F.HEARTH;
  const STONE = S(['#8d877c', '#857f74', '#968f83', '#7c766c']), MORTAR = S(['#a59e90']), BRICK = S(['#7a4636', '#6e3f31', '#844c3a']), SOOT = S(['#2b2826', '#34302d']);
  const COAL = S(['#1c1c20', '#25252a', '#17171a', '#2c2c31']), ASH = S(['#6d6964', '#77736d']), EMBER = S(['#c2401a', '#a8361a']), HOT = S(['#ffb43a', '#ffd062', '#ff8a24', '#ffe08a']);
  const WOOD = S(['#8a6a45', '#7d5f3d', '#96744c']), DWOOD = S(['#5e4630', '#56402c']), LEATH = S(['#5c3a22', '#66412a', '#53351f']), IRON = S(['#4a4d52', '#53565b']), DARK = S(['#2e3034', '#36383c']);
  const STUMP = S(['#6e5236', '#654b31']), RING = S(['#b59468']), WATER = S(['#3f5560', '#3a4f59']), CINDER = S(['#4a4541', '#433f3b', '#524c46', '#3d3936']);
  const SMOKE = S(['#b3b0ab', '#a9a6a1', '#bdbab5']), STEAM = S(['#f2f2ee', '#e9eae6', '#fafaf6']), SPARK = S(['#ffd25a', '#ffb02e', '#fff0a0']);
  const rr = mulberry(5521);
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
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const strut = (a, b, r, n) => { const d = new THREE.Vector3().subVectors(b, a), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
    return [cyl(r, r, d.length(), n || 5), new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, V(1, 1, 1))]; };
  const P = [];
  // ground: a patch of cinders and trodden earth under the whole yard
  P.push([box(5.6, 0.02, 3.3, 6, 1, 4), M4(-0.35, 0.01, -0.05), CINDER]);
  for(let i=0;i<10;i++) P.push([ico(0.08+rr()*0.06, 0), M4(-2.8+rr()*5, 0.015, -1.4+rr()*2.8, rr()*3, rr()*3, 0, 1, 0.25, 1), CINDER]);
  // the hearth: dressed stone courses, a soot-blackened top with a raised rim, a firebrick back wall, the firepot in the middle
  const courses = 4, ch = (H.top-0.06)/courses;
  for(let c=0;c<courses;c++){ const off = (c % 2)*0.16, n = 4;
    for(let i=0;i<n;i++){ const w = H.w/n; P.push([box(w-0.02, ch-0.02, H.d-0.02*(i%2)), M4(H.x-H.w/2+w*(i+0.5)+((c % 2) ? 0.012 : -0.012), ch*(c+0.5), H.z), STONE]); }
    P.push([box(H.w+0.005, 0.02, H.d+0.005), M4(H.x, ch*(c+1)-0.01, H.z), MORTAR]); }
  P.push([box(H.w+0.06, 0.07, H.d+0.06), M4(H.x, H.top-0.035, H.z), (x, y, z) => y > H.top-0.01 ? SOOT : STONE]);
  for(const [dx, dz, w, d] of [[0, H.d/2-0.05, H.w, 0.1], [-H.w/2+0.05, 0, 0.1, H.d], [H.w/2-0.05, 0, 0.1, H.d]]) P.push([box(w+0.04, 0.08, d), M4(H.x+dx, H.top+0.04, H.z+dz), STONE]);
  P.push([box(H.w+0.06, 0.42, 0.16, 4, 3, 1), M4(H.x, H.top+0.21, H.z-H.d/2+0.02), (x, y, z) => z > H.z-H.d/2+0.09 && y > H.top+0.02 ? SOOT : BRICK]);
  // the coal bed: a ring of dark coal round the firepot, ash at the edges, embers showing through
  for(let i=0;i<16;i++){ const a = i/16*Math.PI*2, r = 0.3+rr()*0.12; P.push([ico(0.08+rr()*0.04, 0), M4(F.FIRE[0]+Math.cos(a)*r, H.top+0.04+rr()*0.03, F.FIRE[2]+Math.sin(a)*r*0.75, rr()*3, rr()*3, 0, 1, 0.6, 1), rr() < 0.25 ? EMBER : COAL]); }
  for(let i=0;i<8;i++) P.push([ico(0.05, 0), M4(H.x+(rr()-0.5)*1.0, H.top+0.02, H.z+0.3+(rr()-0.5)*0.12, 0, 0, 0, 1.4, 0.4, 1), ASH]);
  // tools on the hearth front: a rail with two spare pairs of tongs and a poker hanging off it
  P.push([box(1.0, 0.025, 0.025), M4(H.x, H.top-0.09, H.z+H.d/2+0.06), IRON]);
  for(const [dx, len] of [[-0.3, 0.5], [-0.15, 0.45], [0.25, 0.6]]){ P.push([box(0.02, len, 0.015), M4(H.x+dx, H.top-0.09-len/2, H.z+H.d/2+0.075), DARK]); P.push([box(0.035, 0.05, 0.02), M4(H.x+dx, H.top-0.09, H.z+H.d/2+0.075), DARK]); }
  // bellows: stand and bottom board beside the hearth on +x, nozzle into the side of the fire; the lever post behind
  const BX = H.x+H.w/2+0.06, BL = 1.0, BY = 0.6, BZ = H.z-0.05;
  P.push([box(BL*0.9, BY-0.05, 0.5), M4(BX+BL*0.5, (BY-0.05)/2, BZ), DWOOD]);
  const pear = new THREE.Shape(); pear.moveTo(0, -0.08); pear.lineTo(0.35, -0.2); pear.quadraticCurveTo(BL, -0.38, BL, 0); pear.quadraticCurveTo(BL, 0.38, 0.35, 0.2); pear.lineTo(0, 0.08); pear.lineTo(0, -0.08);
  const board = () => { const gg = new THREE.ExtrudeGeometry(pear, {depth:0.04, bevelEnabled:false, curveSegments:3}); gg.rotateX(Math.PI/2); return gg; };   // flat in xz, nozzle end at x = 0
  P.push([board(), M4(BX, BY+0.04, BZ), WOOD]);
  P.push([cyl(0.04, 0.055, 0.3, 6), M4(BX-0.05, BY+0.06, BZ, 0, 0, Math.PI/2), IRON]);
  const post = V(BX+BL+0.2, 0, BZ-0.05); P.push([box(0.12, 1.45, 0.12), M4(post.x, 0.725, post.z), DWOOD], [box(0.3, 0.06, 0.3), M4(post.x, 0.03, post.z), DWOOD]);
  // anvil on its stump
  const A = F.ANVIL;
  P.push([cyl(0.26, 0.29, 0.48, 8), M4(A.x, 0.24, A.z), (x, y, z) => y > 0.47 ? RING : STUMP]);
  P.push([box(0.3, 0.07, 0.22), M4(A.x, 0.515, A.z), DARK], [box(0.16, 0.13, 0.13), M4(A.x, 0.615, A.z), IRON], [box(0.34, 0.075, 0.15), M4(A.x+0.02, A.face-0.0375, A.z), IRON],
    [cyl(0.0, 0.07, 0.24, 6), M4(A.x-0.26, A.face-0.045, A.z, 0, 0, Math.PI/2), IRON], [box(0.08, 0.05, 0.11), M4(A.x+0.22, A.face-0.03, A.z), IRON], [box(0.36, 0.008, 0.14), M4(A.x+0.03, A.face+0.004, A.z), DARK]);
  // slack tub: a coopered half-barrel of dark water
  const T = F.TUB;
  P.push([cyl(T.r, T.r*0.9, T.top, 10, 1), M4(T.x, T.top/2, T.z), (x, y, z) => Math.abs(y-T.top*0.25) < 0.03 || Math.abs(y-T.top*0.8) < 0.03 ? IRON : WOOD]);
  P.push([cyl(T.r*0.93, T.r*0.93, 0.01, 10), M4(T.x, T.top-0.06, T.z), WATER]);
  // coal bin: three plank walls, open to the front, a heap of coal inside and spilling out
  const B = F.BIN;
  for(const [dx, dz, w, d] of [[0, -0.5, 1.3, 0.06], [-0.62, -0.05, 0.06, 0.96], [0.62, -0.05, 0.06, 0.96]]) P.push([box(w, 0.6, d, Math.max(1, Math.round(w/0.25)), 3, Math.max(1, Math.round(d/0.25))), M4(B.x+dx, 0.3, B.z+dz), WOOD]);
  for(const [dx, dz] of [[-0.62, -0.5], [0.62, -0.5], [-0.62, 0.42], [0.62, 0.42]]) P.push([box(0.08, 0.68, 0.08), M4(B.x+dx, 0.34, B.z+dz), DWOOD]);
  for(let i=0;i<22;i++){ const x = (rr()-0.5)*1.05, z = -0.4+rr()*0.85, h = 0.42*(1-Math.max(0, z+0.05)*0.9); const r = 0.13+rr()*0.07; P.push([ico(r, 0), M4(B.x+x, Math.max(r*0.75-0.01, h*(0.6+rr()*0.4)-0.06), B.z+z, 0, rr()*3, 0, 1, 0.75, 1), COAL]); }
  for(let i=0;i<8;i++){ const r = 0.05+rr()*0.03; P.push([ico(r, 0), M4(B.x+(rr()-0.5)*1.2, r*0.45, B.z+0.5+rr()*0.35, 0, rr()*3, 0, 1, 0.55, 1), COAL]); }
  const yard = merge(P);
  // the glowing heart of the fire: a mound of hot coals in the firepot (the pose scales it with the heat)
  const core = merge([0, 1, 2, 3, 4, 5, 6].map(i => { const a = i/6*Math.PI*2, r = i === 6 ? 0 : 0.14; return [ico(0.11+rr()*0.03, 0), M4(Math.cos(a)*r, 0.02, Math.sin(a)*r*0.8, rr()*3, rr()*3, 0, 1, 0.55, 1), HOT]; }));
  // bellows top board with its leather sides (the leather runs down into the stand when the board is down)
  const bel = merge([[board(), M4(0, 0, 0), WOOD], [box(0.05, 0.2, 0.05), M4(BL-0.08, 0.1, 0), DWOOD],
    [(() => { const s = new THREE.Shape(); s.moveTo(0.04, 0); s.lineTo(BL, 0); s.lineTo(BL, -0.32); s.lineTo(0.04, 0); const gg = new THREE.ExtrudeGeometry(s, {depth:0.6, bevelEnabled:false}); gg.translate(0, 0, -0.3); return gg; })(), M4(0, 0, 0, 0, 0, 0, 1, 1, 0.82), (x, y, z) => Math.abs(z) < 0.2 ? LEATH : LEATH]]);
  // the lever: a long pole that rocks on top of its post, the handle out at the smith's right hand, a rod down to the bellows board
  const hv = V(...F.HANDLE).sub(V(post.x, 1.45, post.z)), len = Math.hypot(hv.x, hv.z);
  const lever = merge([[box(len+0.1, 0.06, 0.06), M4(len/2, 0, 0), WOOD], [cyl(0.025, 0.025, 0.22, 6), M4(len, -0.02, 0, Math.PI/2), DWOOD], [box(0.1, 0.1, 0.14), M4(0, 0, 0), DWOOD],
    [box(0.025, 0.5, 0.025), M4(len*0.32, -0.27, 0), IRON]]);
  // spare shovel leaning on the coal bin's right wall
  const shov = merge([[cyl(0.018, 0.02, 0.95, 6), M4(0, 0.6, 0), WOOD], [box(0.27, 0.32, 0.012), M4(0, 0.13, 0.0), IRON], [box(0.1, 0.02, 0.02), M4(0, 1.08, 0), WOOD]]);
  // smoke and steam puffs: little clusters the pose lifts, grows and fades
  const puff = (set, n, r, d) => merge(Array.from({length:n}, (_, i) => [ico(r*(0.7+rr()*0.5), d), M4((rr()-0.5)*r*1.6, (rr()-0.5)*r, (rr()-0.5)*r*1.6, rr()*3, rr()*3, 0, 1, 0.85, 1), set]));
  const smoke = [0, 1, 2, 3].map(() => puff(SMOKE, 4, 0.32, 1)), steam = [0, 1].map(() => puff(STEAM, 4, 0.22, 0));
  // sparks: a spray of tiny bright chips flying out from the middle (scaled out by the pose)
  const sparks = merge(Array.from({length:18}, () => { const a = rr()*Math.PI*2, el = 0.2+rr()*0.9, r = 0.25+rr()*0.35; return [new THREE.TetrahedronGeometry(0.018, 0), M4(Math.cos(a)*Math.cos(el)*r, Math.sin(el)*r*0.7, Math.sin(a)*Math.cos(el)*r), SPARK]; }));
  return F.cache.g = {yard, core, bel, lever, shov, smoke, steam, sparks, post, bx:BX, by:BY+0.08, bz:BZ, len};
}
function buildForge(seed){
  const F = FORGE, geo = forgeGeos(), G = () => new THREE.Group(), g = G();
  const mk = (ge, p, x, y, z) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.receiveShadow = true; m.position.set(x || 0, y || 0, z || 0); p.add(m); return m; };
  mk(geo.yard, g);
  const core = G(); core.position.set(F.FIRE[0], F.HEARTH.top+0.03, F.FIRE[2]); mk(geo.core, core); g.add(core);
  const bellows = G(); bellows.position.set(geo.bx, geo.by, geo.bz); mk(geo.bel, bellows); g.add(bellows);
  const lever = G(), rock = G(); lever.position.set(geo.post.x, 1.45, geo.post.z); lever.rotation.y = Math.atan2(-(F.HANDLE[2]-geo.post.z), F.HANDLE[0]-geo.post.x); lever.add(rock); mk(geo.lever, rock); g.add(lever);
  lever.rotation.order = 'YXZ'; rock.rotation.z = Math.atan2(F.HANDLE[1]-1.45, geo.len);
  const shovel = mk(geo.shov, g, F.BIN.x+0.72, 0.03, F.BIN.z+0.25); shovel.rotation.set(0, Math.PI/2, -0.22);
  const smoke = geo.smoke.map(ge => { const p = G(); mk(ge, p); g.add(p); return p; }), steam = geo.steam.map(ge => { const p = G(); mk(ge, p); g.add(p); p.visible = false; return p; });
  const sparks = G(); sparks.position.set(F.ANVIL.x, F.ANVIL.face+0.02, F.ANVIL.z); mk(geo.sparks, sparks); sparks.visible = false; g.add(sparks);
  const m = {g, core, bellows, lever:rock, rest:rock.rotation.z, shovel, smoke, steam, sparks, seed, heat:0.7, blow:false,
    k:{clock:0, smoke:0, steam:0, steamAt:'fire', spark:9, pump:0, last:''}};
  // the game calls these when the smith tips coal on (smoke and steam off the fire), quenches (steam off the tub), or a hammer blow lands (sparks)
  m.feed = () => { m.k.smoke = 1; m.k.steam = 0.8; m.k.steamAt = 'fire'; m.k.steamT = 0; };
  m.quench = () => { m.k.steam = 1; m.k.steamAt = 'tub'; m.k.steamT = 0; };
  m.strike = (power) => { m.k.spark = 0; m.k.sparkP = power == null ? 1 : power; };
  return m;
}
function poseForge(m, pose, t, dt){
  const F = FORGE, k = m.k, sm = x => { x = Math.max(0, Math.min(1, x)); return x*x*(3-2*x); };
  // fixed views for the kit loop the bursts on their own clock
  if(pose !== k.last){ k.last = pose; k.clock = 0; }
  k.clock += dt;
  if(pose === 'burning'){ m.heat = 0.7; m.blow = false; }
  if(pose === 'cold'){ m.heat = 0.12; m.blow = false; }
  if(pose === 'blowing'){ m.heat = 1; m.blow = true; }
  if(pose === 'feed'){ m.heat = 0.8; m.blow = false; if(k.clock > 4.5 || k.clock === dt) { k.clock = dt; m.feed(); } }
  if(pose === 'quench'){ m.heat = 0.7; m.blow = false; if(k.clock > 3.5 || k.clock === dt) { k.clock = dt; m.quench(); } }
  if(pose === 'smithing'){ m.heat = 0.9; m.blow = false; const u = (t % BLACKSMITH.HAMMER.cycle)/BLACKSMITH.HAMMER.cycle, h = BLACKSMITH.HAMMER.hits;
    const pu = ((t-dt) % BLACKSMITH.HAMMER.cycle)/BLACKSMITH.HAMMER.cycle; h.forEach((x, i) => { if(pu < x && u >= x) m.strike(BLACKSMITH.HAMMER.light[i]); }); }
  // the bellows: pumped on the smith's heat clock while m.blow is on; each pump brightens the fire a little
  k.pump += ((m.blow ? 1 : 0)-k.pump)*Math.min(1, dt*3);
  const u = (t % BLACKSMITH.HEAT.cycle)/BLACKSMITH.HEAT.cycle, p = (u < 0.45 ? sm(u/0.45) : 1-sm((u-0.45)/0.55))*k.pump;
  m.lever.rotation.z = m.rest-F.PUMP*p; m.bellows.rotation.z = 0.3*(1-p)*k.pump+0.12*(1-k.pump);
  // the fire core swells with the heat, the bellows and a fresh feed
  k.smoke = Math.max(0, k.smoke-dt/3.5); const heat = Math.max(0.05, Math.min(1, m.heat)), puff = p*0.25;
  const cs = 0.45+0.6*heat+puff-0.25*k.smoke, flick = 1+0.04*Math.sin(t*9.1)+0.03*Math.sin(t*13.7);
  m.core.scale.set(cs*flick, (0.5+0.9*heat+puff*2)*flick, cs*flick);
  // smoke: three puffs on a loop rising off the fire and drifting downwind (+x), growing then thinning out; bigger with the heat and a fresh feed
  const S = F.SMOKE, amt = 0.25+0.45*heat+0.9*k.smoke;
  m.smoke.forEach((q, i) => { const a = ((t/S.life)+i/m.smoke.length) % 1, s = amt*(0.3+1.3*a)*sm(a/0.08)*(1-sm((a-0.55)/0.45));
    q.visible = s > 0.02; q.scale.setScalar(Math.max(0.001, s)); q.position.set(F.FIRE[0]+0.7*a*a+0.08*Math.sin(t*0.7+i), F.FIRE[1]+0.12+S.rise*Math.pow(a, 0.85), F.FIRE[2]+0.1*Math.sin(t*0.5+i*2)); q.rotation.y = a*2+i; });
  // steam: two quick white puffs off the fire or the tub after a feed or a quench
  if(k.steam > 0){ k.steamT = (k.steamT || 0)+dt; k.steam = Math.max(0, k.steam-dt/1.8); }
  const at = k.steamAt === 'tub' ? [F.TUB.x, F.TUB.top-0.05, F.TUB.z] : [F.FIRE[0], F.FIRE[1]+0.05, F.FIRE[2]], ST = F.STEAM;
  m.steam.forEach((q, i) => { const a = (((k.steamT || 0)/ST.life)+i*0.5) % 1, s = k.steam*(0.3+0.9*a)*sm(a/0.1)*(1-sm((a-0.55)/0.45));
    q.visible = s > 0.02; q.scale.setScalar(Math.max(0.001, s)); q.position.set(at[0]+0.25*a, at[1]+ST.rise*a, at[2]+0.05*i); });
  // sparks: burst out from the anvil face on a blow and die away
  k.spark += dt; const sp = k.spark/F.SPARK.life;
  m.sparks.visible = sp < 1; if(sp < 1){ const s = (k.sparkP || 1)*(0.3+sm(sp*3)*0.9)*(1-sp*sp*0.6); m.sparks.scale.set(s, s*(1-sp*0.5), s); m.sparks.position.y = F.ANVIL.face+0.02-0.15*sp*sp; m.sparks.rotation.y = (k.sparkP || 1)*7; }
}
