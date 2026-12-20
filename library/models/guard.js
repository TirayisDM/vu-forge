// ===== MODEL: guard =====
// The guard as he is in the game, cycle 339: a man in a tunic of the flag's red and gold, with a steel helm with a brim and a nasal bar, a round shield, a short sword in a scabbard on his right hip, and shin-high boots with a turned cuff. By night the shield goes on his back and his left hand carries a torch or a lantern. Size: 1.83 m to the crown of the helm; shield 0.65 m across. Meshes: 11 (torso, 2 arms, 2 legs, hilt, drawn sword, shield on the arm, shield on the back, light, its flame or glass). Triangles: 1,180 with a torch, 1,160 with a lantern.
// Pivots: pv (whole body, at the feet: the bob of his walk and the crouch of his guard), up (upper body; it only ever turns, rotation.y, so it pivots at the ground and the torso is modelled at its real height), arms[0..1] (L, R shoulders, 1.44 m up), legs[0..1] (L, R hips, 0.92 m up), lamp (in the left fist; its rotation.x keeps the light upright).
// Shown or hidden by the pose: sword and hilt (one or the other), shield and shieldB (one or the other), lamp.
// Poses: stand (on his post, looking slowly from side to side), walk, watch (still, eyes front: a deer has his attention), defend (sword out, shield across, left foot forward), cut (defend, with a cut of the sword every CUT.every seconds; in the game one cut is one m.k.swing = GUARD.CUT.secs), and standnight, walknight, watchnight, defendnight (the same with the light out and the shield on his back; or set m.night = true). Extra groups: none. The light the torch or lantern throws is the game's own, not part of the model.
// Added for the model kit, as every creature has one: dead (and deadnight): he falls back and lies still, held while the game fades him out. It only moves pivots; the geometry and every other pose are untouched.
// Needs, as the other models do: THREE (r128), col(hex), mulberry(seed), chickMat (vertex colours, flat shading).
// To make a variation: add a palette to GUARD.LOOKS, or change the parts in guardGeos. Look 0 with nothing changed is the game's guard to the last triangle and colour.
const GUARD = {
  HIP:0.92, SHOULDER:1.44, HALF:0.275, LEGS:0.105,                             // where the legs and arms hang from: height of the hips, height of the shoulders, half the width between shoulders, and between hips
  GAIT:{walk:[0.55, 0.915]},                                                   // hip swing (rad), strides/s: the game's guard at his 1.25 m/s
  ARMS:[0.14, 0.42],                                                           // how far the shield arm and the sword arm swing as he walks (rad)
  WATCH:{turn:0.45, hz:0.6, rest:0.21},                                        // on his post: how far he looks to each side (rad), how fast, and how often he all but stops looking
  DEFEND:{crouch:0.06, legs:[-0.42, 0.34], sword:[-1.15, -0.22], shield:[-0.1, -1.35, -0.28], reach:0.1, turn:0.18, draw:0.45},   // the guard: how far he sinks; L, R hips; sword arm x, z; shield arm x, y, z (added to its hang); the shield arm's reach forward; his turn; and how far up the arm is when the sword leaves the scabbard
  CUT:{secs:0.45, every:1.6},                                                  // a cut takes 0.45 s: up to -1.3 rad in the first 40 %, down through to +0.9, and back
  HANG:[-0.12, 0, 0.1],                                                        // the shield arm at rest: a little forward and a little out
  LAMP:{torch:{arm:-1.1, glow:0.5}, lantern:{arm:-1.45, glow:-0.25}, fist:[0, -0.56, 0.03]},   // how high the left arm holds each light, where its flame or glass sits, and the fist
  DEAD:{secs:0.9, lift:0.15, nightLift:0.2, arms:[0.55, -0.5], legs:[0.06, -0.1]},  // the fall takes 0.9 s; how far up he lies so his back (or the shield on it) rests on the ground; how far his arms (z) and legs (x) fall open
  LOOKS:[
    {tunic:['#b8242a', '#ad2228', '#c22a2f'], trim:['#e8b93a', '#dcae34'], hose:['#3d4350', '#373c48'], boot:['#4a3222', '#432d1f', '#513726'], skin:['#d9a57e', '#d09c76'], steel:['#9aa0a6', '#8d9399', '#a7adb3'], leather:['#3a2a1e'], hair:['#4b3626']}
  ],
  cache:{}
};
const GUARD_FLAME = new THREE.MeshBasicMaterial({color:new THREE.Color(1.0, 0.62, 0.16), fog:false}), GUARD_GLASS = new THREE.MeshBasicMaterial({color:new THREE.Color(1.0, 0.95, 0.82), fog:false});
function guardGeos(v){
  v = v || 0; if(GUARD.cache[v]) return GUARD.cache[v];
  const S = a => a.map(col), P = GUARD.LOOKS[v % GUARD.LOOKS.length], RED = S(P.tunic), GOLD = S(P.trim), HOSE = S(P.hose), BOOT = S(P.boot), SKIN = S(P.skin), STEEL = S(P.steel), LEATHER = S(P.leather), HAIR = S(P.hair);
  const rr = mulberry(1402+v*31);
  const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
  const merge = parts => {                                                     // every triangle takes one of its part's colours, so no two faces of a flat part are quite alike
    const pos = [], cl = [];
    for(const [g0, m, set] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const Q = g.attributes.position;
      for(let i=0;i<Q.count;i+=3){ const c = set[(rr()*set.length)|0]; for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); } }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); out.userData.shared = true; return out;
  };
  const box = (a, b, c) => new THREE.BoxGeometry(a, b, c), ico = (r, d) => new THREE.IcosahedronGeometry(r, d), cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n);
  const leg = [[box(0.15, 0.52, 0.17), M4(0, -0.26, 0), HOSE], [box(0.165, 0.4, 0.19), M4(0, -0.69, 0), BOOT], [box(0.165, 0.1, 0.29), M4(0, -0.87, 0.05), BOOT], [box(0.175, 0.045, 0.2), M4(0, -0.5, 0), LEATHER]];   // boots to mid-shin, with a turned cuff
  return GUARD.cache[v] = {
    // origin on the ground between the feet; facing +z, so his left is +x
    torso: merge([[box(0.42, 0.56, 0.25), M4(0, 1.2, 0), RED], [box(0.44, 0.22, 0.27), M4(0, 0.86, 0), RED], [box(0.435, 0.09, 0.262), M4(0, 1.27, 0), GOLD], [box(0.45, 0.035, 0.275), M4(0, 0.765, 0), GOLD],
                  [box(0.455, 0.06, 0.28), M4(0, 0.97, 0), LEATHER], [box(0.07, 0.07, 0.03), M4(0, 0.97, 0.145), GOLD],
                  [cyl(0.065, 0.075, 0.1, 6), M4(0, 1.52, 0), SKIN], [ico(0.115, 1), M4(0, 1.645, 0.005, 0, 0, 0, 0.92, 1.05, 1), SKIN], [box(0.2, 0.06, 0.12), M4(0, 1.6, -0.065), HAIR],
                  // the helm: a steel cap with a brim and a nasal bar
                  [new THREE.SphereGeometry(0.135, 8, 5, 0, Math.PI*2, 0, Math.PI/2), M4(0, 1.69, 0, 0, 0, 0, 1, 1.05, 1.05), STEEL], [cyl(0.175, 0.185, 0.022, 10), M4(0, 1.695, 0), STEEL], [box(0.028, 0.11, 0.02), M4(0, 1.655, 0.128), STEEL],
                  // short sword in its scabbard on the right hip, clear of the shield
                  [box(0.055, 0.52, 0.035), M4(-0.25, 0.72, -0.075, 0.42), LEATHER], [box(0.06, 0.05, 0.04), M4(-0.25, 0.49, -0.178, 0.42), STEEL]]),
    // the hilt showing above the scabbard while the sword is sheathed
    hilt: merge([[box(0.038, 0.13, 0.038), M4(-0.25, 1.005, 0.05, 0.42), LEATHER], [box(0.05, 0.03, 0.16), M4(-0.25, 0.948, 0.024, 0.42), GOLD], [ico(0.03, 0), M4(-0.25, 1.075, 0.08), GOLD]]),
    // the drawn sword, in the sword hand: origin at the shoulder, the blade standing out from the fist
    sword: merge([[box(0.045, 0.014, 0.56), M4(0, -0.56, 0.36), STEEL], [box(0.03, 0.01, 0.1), M4(0, -0.56, 0.68, 0, 0, 0, 0.6, 1, 1), STEEL], [box(0.16, 0.032, 0.032), M4(0, -0.56, 0.075), GOLD], [ico(0.03, 0), M4(0, -0.56, -0.075), GOLD]]),
    leg: merge(leg),
    // the arms: origin at the shoulder, sleeve, gold cuff and fist
    armR: merge([[box(0.125, 0.5, 0.135), M4(0, -0.25, 0), RED], [box(0.135, 0.05, 0.145), M4(0, -0.47, 0), GOLD], [box(0.09, 0.1, 0.1), M4(0, -0.55, 0), SKIN]]),
    armL: merge([[box(0.125, 0.5, 0.135), M4(0, -0.25, 0), RED], [box(0.135, 0.05, 0.145), M4(0, -0.47, 0), GOLD], [box(0.09, 0.1, 0.1), M4(0, -0.55, 0), SKIN]]),
    // the shield slung on his back for the night, when the left hand carries a light: with its strap across his chest
    shieldB: merge([[cyl(0.31, 0.31, 0.035, 14), M4(0, 1.2, -0.16, Math.PI/2), RED], [cyl(0.325, 0.325, 0.02, 14), M4(0, 1.2, -0.15, Math.PI/2), STEEL], [box(0.6, 0.085, 0.012), M4(0, 1.2, -0.182), GOLD], [box(0.085, 0.6, 0.012), M4(0, 1.2, -0.182), GOLD],
                    [ico(0.06, 1), M4(0, 1.2, -0.183, 0, 0, 0, 1, 1, 0.6), STEEL], [box(0.05, 0.5, 0.02), M4(0.07, 1.25, 0.132, 0, 0, 0.75), LEATHER]]),
    // a torch and a lantern, origin at the fist: the torch stands up from it, the lantern hangs below
    torch: merge([[cyl(0.02, 0.026, 0.5, 6), M4(0, 0.12, 0), BOOT], [cyl(0.05, 0.036, 0.11, 7), M4(0, 0.4, 0), LEATHER]]),
    flame: new THREE.IcosahedronGeometry(0.07, 1),
    lantern: merge([[box(0.02, 0.1, 0.02), M4(0, -0.06, 0), STEEL], [cyl(0.02, 0.085, 0.05, 4), M4(0, -0.125, 0, 0, Math.PI/4), LEATHER], [box(0.125, 0.022, 0.125), M4(0, -0.155, 0), LEATHER], [box(0.125, 0.03, 0.125), M4(0, -0.345, 0), LEATHER],
                    [box(0.018, 0.18, 0.018), M4(0.054, -0.25, 0.054), LEATHER], [box(0.018, 0.18, 0.018), M4(-0.054, -0.25, 0.054), LEATHER], [box(0.018, 0.18, 0.018), M4(0.054, -0.25, -0.054), LEATHER], [box(0.018, 0.18, 0.018), M4(-0.054, -0.25, -0.054), LEATHER]]),
    glass: new THREE.BoxGeometry(0.09, 0.17, 0.09),
    // the shield on the arm, origin at the shoulder: round, in the flag's colours, with a gold cross, a steel rim and a steel boss
    shield: merge([[cyl(0.31, 0.31, 0.035, 14), M4(0.095, -0.36, 0.02, 0, 0, Math.PI/2), RED], [cyl(0.325, 0.325, 0.02, 14), M4(0.085, -0.36, 0.02, 0, 0, Math.PI/2), STEEL],
                 [box(0.012, 0.6, 0.085), M4(0.117, -0.36, 0.02), GOLD], [box(0.012, 0.085, 0.6), M4(0.117, -0.36, 0.02), GOLD], [ico(0.06, 1), M4(0.118, -0.36, 0.02, 0, 0, 0, 0.6, 1, 1), STEEL]])
  };
}
function buildGuard(seed, light){
  const rnd = mulberry((seed || 1)*2719+41), v = (rnd()*GUARD.LOOKS.length)|0, geo = guardGeos(v), W = GUARD, torch = light !== 'lantern';
  const G = () => new THREE.Group(), g = G(), pv = G(), up = G();
  const mk = (ge, p, mat) => { const m = new THREE.Mesh(ge, mat || chickMat); m.castShadow = !mat; p.add(m); return m; };
  g.add(pv); pv.add(up); mk(geo.torso, up);
  const arms = [W.HALF, -W.HALF].map(x => { const a = G(); a.position.set(x, W.SHOULDER, 0); up.add(a); return a; });
  const armMesh = [mk(geo.armL, arms[0]), mk(geo.armR, arms[1])];
  const legs = [W.LEGS, -W.LEGS].map(x => { const l = G(); l.position.set(x, W.HIP, 0); mk(geo.leg, l); pv.add(l); return l; });
  const hilt = mk(geo.hilt, up), sword = mk(geo.sword, arms[1]); sword.visible = false;
  const shield = mk(geo.shield, arms[0]), shieldB = mk(geo.shieldB, up); shieldB.visible = false;
  const lamp = G(); lamp.position.set(W.LAMP.fist[0], W.LAMP.fist[1], W.LAMP.fist[2]); lamp.visible = false; arms[0].add(lamp);
  mk(torch ? geo.torch : geo.lantern, lamp).castShadow = false;
  const glow = mk(torch ? geo.flame : geo.glass, lamp, torch ? GUARD_FLAME : GUARD_GLASS); glow.position.set(0, torch ? W.LAMP.torch.glow : W.LAMP.lantern.glow, 0); if(torch) glow.scale.set(0.8, 1.5, 0.8);
  return {g, pv, up, arms, armMesh, legs, hilt, sword, shield, shieldB, lamp, glow, extra:[], seed:seed || 1, variant:v, light:torch ? 'torch' : 'lantern', night:false, k:{ph:0, amt:0, gu:0, lamp:0, swing:0, cutT:0, dead:0}};
}
function poseGuard(m, pose, t, dt){
  const W = GUARD, k = m.k, D = W.DEFEND, mix = (a, b, f) => a+(b-a)*f, night = !!m.night || /night$/.test(pose), base = pose.replace(/night$/, '');
  if(base === 'dead') return deadGuard(m, night, dt);
  if(k.dead){ k.dead = 0; m.pv.rotation.x = 0; m.lamp.visible = night; }        // back on his feet (the game normally removes him instead)
  const walking = base === 'walk', guard = base === 'defend' || base === 'cut';
  k.amt += ((walking ? 1 : 0)-k.amt)*Math.min(1, dt*5);
  k.ph += dt*W.GAIT.walk[1]*Math.PI*2*k.amt;
  const s1 = Math.sin(k.ph)*k.amt;
  const gu = k.gu += ((guard ? 1 : 0)-k.gu)*Math.min(1, dt*5);                  // 0 at ease, 1 in the defensive stance
  m.sword.visible = gu > D.draw; m.hilt.visible = !m.sword.visible;             // the sword leaves the scabbard as the arm comes up
  m.pv.position.y = Math.abs(Math.sin(k.ph))*0.02*k.amt-D.crouch*gu;
  m.legs[0].rotation.x = s1*W.GAIT.walk[0]+D.legs[0]*gu; m.legs[1].rotation.x = -s1*W.GAIT.walk[0]+D.legs[1]*gu;      // left foot forward under the shield, knees bent
  // a cut: up, and down. The game starts one by setting k.swing; the cut pose starts one every CUT.every seconds
  if(base === 'cut' && gu > 0.9 && k.swing <= 0 && (k.cutT -= dt) <= 0){ k.swing = W.CUT.secs; k.cutT = W.CUT.every-W.CUT.secs; }
  k.swing = Math.max(0, k.swing-dt); const cq = k.swing > 0 ? 1-k.swing/W.CUT.secs : 0, cut = !cq ? 0 : cq < 0.4 ? -1.3*cq/0.4 : mix(-1.3, 0.9, Math.min(1, (cq-0.4)/0.35))*(cq > 0.75 ? (1-cq)/0.25 : 1);
  m.arms[1].rotation.set(s1*W.ARMS[1]+D.sword[0]*gu+cut, 0, D.sword[1]*gu);                                           // sword arm raised, blade upright
  m.arms[0].rotation.set(-s1*W.ARMS[0]+W.HANG[0]+D.shield[0]*gu, W.HANG[1]+D.shield[1]*gu, W.HANG[2]+D.shield[2]*gu); m.arms[0].position.z = D.reach*gu;   // shield swung across to face what is coming
  // after dark the left hand holds a light out in front, and the shield is on his back to free it
  const lk = W.LAMP[m.light], lu = k.lamp += ((night ? 1 : 0)-k.lamp)*Math.min(1, dt*3), lit = lu > 0.5;
  m.lamp.visible = lit; m.shieldB.visible = lit; m.shield.visible = !lit; m.armMesh[0].castShadow = !lit;             // the arm under the light would throw a shadow over everything
  if(lu > 0.01){
    const A = m.arms[0].rotation; A.set(mix(A.x, lk.arm+s1*0.03, lu), mix(A.y, 0, lu), mix(A.z, 0, lu)); m.arms[0].position.z = mix(m.arms[0].position.z, 0, lu);
    m.lamp.rotation.x = -A.x-m.up.rotation.x;                                    // the light stays upright however the arm is held
    if(m.light === 'torch'){ const f = 1+0.14*Math.sin(t*21+m.seed)+0.1*Math.sin(t*37+m.seed*1.7); m.glow.scale.set(0.8*f, 1.5*(2-f), 0.8*f); }
  }
  m.up.rotation.y = walking ? Math.sin(k.ph)*0.05*k.amt : base === 'watch' ? 0 : guard ? D.turn : Math.sin(t*W.WATCH.hz+m.seed)*W.WATCH.turn*(Math.sin(t*W.WATCH.rest+m.seed*3) > -0.2 ? 1 : 0.15);   // on his post he looks slowly from side to side
}
// dead: he falls back from his feet over 0.9 s and lies still (not graphic). His sword stays sheathed, the shield stays where it was (arm by day, back by night), and the light falls with him, out.
function deadGuard(m, night, dt){
  const W = GUARD, X = W.DEAD, k = m.k, f = k.dead = Math.min(1, k.dead+dt/X.secs), e = f*f*(3-2*f);
  k.amt = 0; k.gu = 0; k.swing = 0; k.lamp = night ? 1 : 0; m.night = night || m.night;
  m.sword.visible = false; m.hilt.visible = true; m.shield.visible = !night; m.shieldB.visible = night; m.lamp.visible = false;
  m.pv.rotation.x = -Math.PI/2*e; m.pv.position.y = (night ? X.nightLift : X.lift)*e; m.up.rotation.y = 0;
  m.legs[0].rotation.set(0, 0, X.legs[0]*e); m.legs[1].rotation.set(0, 0, X.legs[1]*e);
  m.arms[0].rotation.set(W.HANG[0]*(1-e), night ? 0 : Math.PI/2*e, night ? W.HANG[2]+(X.arms[0]-W.HANG[2])*e : W.HANG[2]);   // by day the shield arm turns so the shield lies flat beside him m.arms[1].rotation.set(0, 0, X.arms[1]*e); m.arms[0].position.z = 0;
}

// ===== MODEL: guardBardiche =====
// A day guard with a bardiche instead of sword and shield: the same man as the guard above (same tunic, helm, boots and short sword sheathed on his right hip), holding a 1.98 m bardiche (a long crescent axe blade on a pole) that he swings like a big battle axe. No shield, and no night poses or light: these guards don't stand night shifts. Size: 1.83 m to the crown of the helm; the bardiche 1.98 m to the tip of its blade. Meshes: 7 (torso, 2 arms, 2 legs, hilt, bardiche). Triangles: 704.
// Needs guard.js above it (guardGeos, GUARD). Pivots as the guard: pv (whole body; lifted or sunk so the lower foot stays on the ground), up (turns only, rotation.y), arms[0..1] (L, R, 1.44 m up; aimed at the haft by the pose, scale.y stands in for a bent or reaching elbow), legs[0..1], and pole (the bardiche, child of up; origin at the butt, haft along +y, the blade's edge facing +z).
// Poses: stand (butt on the ground at his right foot, right hand on the haft, looking from side to side), walk (bardiche sloped on his right shoulder), watch, ready (two hands, blade high and forward, left foot forward), and the attacks, all two-handed like a battle axe: chop (overhead cleave), sweep (flat swing from his right across to his left), rising (low left to high right), thrust (the blade's tip driven forward), attacks (the four in turn), and dead.
// The attack poses repeat every GUARDB.GAP seconds after the swing. In the game start one with m.attack('chop' | 'sweep' | 'rising' | 'thrust') while in ready; it lands at GUARDB.ATTACKS[kind].hit of its secs.
const GUARDB = {
  ARM:0.55, LEN:1.98,                                                         // shoulder to fist; butt to blade tip
  LOOK:{wood:['#7b5b3b', '#6f5135', '#86643f']},
  GAP:0.9,                                                                     // seconds in ready between repeated attacks
  // keys: t (fraction of the swing), a (a point on the haft, in his upper-body space: +x his left, +z forward), s (how far up the haft from the butt that point is),
  // u (the haft's direction, butt to blade), e (which way the edge faces), y (his turn), l, r (where on the haft his left and right hands like to be)
  POSE:{
    stand:{a:[-0.4, 0.03, 0.13], s:0, u:[0, 1, 0.04], e:[0, 0, 1], y:0, r:0.9},
    walk:{a:[-0.32, 1.0, 0.36], s:0.45, u:[-0.06, 0.62, -0.78], e:[0, 0.78, 0.62], y:0, r:0.45},
    ready:{a:[0, 1.05, 0.42], s:0.7, u:[-0.32, 0.72, 0.62], e:[-0.15, -0.55, 0.82], y:0.12, l:0.35, r:0.95},
    dead:{a:[-0.62, -0.1, -0.13], s:0, u:[0, 1, 0], e:[-1, 0, 0], y:0}
  },
  ATTACKS:{
    chop:{secs:1.1, hit:0.55, keys:[
      {t:0, a:[0, 1.05, 0.42], s:0.7, u:[-0.32, 0.72, 0.62], e:[-0.15, -0.55, 0.82], y:0.12, l:0.35, r:0.95},
      {t:0.4, a:[-0.05, 1.86, 0.06], s:0.35, u:[0, 0.4, -1], e:[0, 1, 0.4], y:0, l:0.2, r:0.55},
      {t:0.55, a:[-0.05, 1.1, 0.5], s:0.35, u:[0, -0.15, 1], e:[0, -1, -0.15], y:0, l:0.2, r:0.55},
      {t:0.72, a:[-0.05, 0.9, 0.42], s:0.35, u:[0, -0.5, 0.86], e:[0, -0.86, -0.5], y:0, l:0.2, r:0.55},
      {t:1, a:[0, 1.05, 0.42], s:0.7, u:[-0.32, 0.72, 0.62], e:[-0.15, -0.55, 0.82], y:0.12, l:0.35, r:0.95}]},
    sweep:{secs:1.0, hit:0.5, keys:[
      {t:0, a:[0, 1.05, 0.42], s:0.7, u:[-0.32, 0.72, 0.62], e:[-0.15, -0.55, 0.82], y:0.12, l:0.35, r:0.95},
      {t:0.35, a:[-0.3, 1.2, 0.3], s:0.35, u:[-0.85, 0.15, -0.5], e:[-0.5, 0, 0.85], y:-0.55, l:0.2, r:0.55},
      {t:0.5, a:[0, 1.15, 0.5], s:0.35, u:[0, 0.08, 1], e:[1, 0, 0], y:0, l:0.2, r:0.55},
      {t:0.68, a:[0.3, 1.15, 0.3], s:0.35, u:[0.9, 0.05, -0.3], e:[-0.3, 0, -0.9], y:0.6, l:0.2, r:0.55},
      {t:1, a:[0, 1.05, 0.42], s:0.7, u:[-0.32, 0.72, 0.62], e:[-0.15, -0.55, 0.82], y:0.12, l:0.35, r:0.95}]},
    rising:{secs:0.95, hit:0.55, keys:[
      {t:0, a:[0, 1.05, 0.42], s:0.7, u:[-0.32, 0.72, 0.62], e:[-0.15, -0.55, 0.82], y:0.12, l:0.35, r:0.95},
      {t:0.35, a:[0.22, 0.95, 0.3], s:0.35, u:[0.6, -0.4, 0.55], e:[-0.55, -0.35, 0.75], y:0.45, l:0.2, r:0.55},
      {t:0.55, a:[-0.12, 1.35, 0.48], s:0.35, u:[-0.45, 0.45, 0.77], e:[-0.55, 0.75, 0.1], y:-0.1, l:0.2, r:0.55},
      {t:0.72, a:[-0.2, 1.55, 0.32], s:0.35, u:[-0.5, 0.8, 0.2], e:[-0.6, -0.2, 0.75], y:-0.35, l:0.2, r:0.55},
      {t:1, a:[0, 1.05, 0.42], s:0.7, u:[-0.32, 0.72, 0.62], e:[-0.15, -0.55, 0.82], y:0.12, l:0.35, r:0.95}]},
    thrust:{secs:0.75, hit:0.5, keys:[
      {t:0, a:[0, 1.05, 0.42], s:0.7, u:[-0.32, 0.72, 0.62], e:[-0.15, -0.55, 0.82], y:0.12, l:0.35, r:0.95},
      {t:0.35, a:[-0.08, 1.15, 0.12], s:0.5, u:[-0.08, 0.22, 1], e:[0, -1, 0.2], y:0.2, l:0.3, r:0.8},
      {t:0.5, a:[-0.05, 1.25, 0.55], s:0.5, u:[-0.04, 0.12, 1], e:[0, -1, 0.12], y:0, l:0.3, r:0.8},
      {t:0.65, a:[-0.05, 1.25, 0.55], s:0.5, u:[-0.04, 0.12, 1], e:[0, -1, 0.12], y:0, l:0.3, r:0.8},
      {t:1, a:[0, 1.05, 0.42], s:0.7, u:[-0.32, 0.72, 0.62], e:[-0.15, -0.55, 0.82], y:0.12, l:0.35, r:0.95}]}
  },
  LEGS:{ready:[-0.36, 0.3], stand:[0, 0], dead:[0, 0]},
  cache:{}
};
function guardBardicheGeos(v){
  v = v || 0; if(GUARDB.cache[v]) return GUARDB.cache[v];
  const base = guardGeos(v), P = GUARD.LOOKS[v % GUARD.LOOKS.length], STEEL = P.steel.map(col), LEATHER = P.leather.map(col), WOOD = GUARDB.LOOK.wood.map(col), rr = mulberry(2207+v*17);
  const M4 = (x, y, z, rx, ry, rz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(1, 1, 1));
  const merge = parts => {
    const pos = [], cl = [];
    for(const [g0, m, set] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const Q = g.attributes.position;
      for(let i=0;i<Q.count;i+=3){ const c = set[(rr()*set.length)|0]; for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); } }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); out.userData.shared = true; return out;
  };
  const cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n);
  // the blade: a long crescent, its back lashed to the haft by two sockets, its upper point standing above the haft's top. Drawn in (out, up), then turned so "out" is +z
  const sh = new THREE.Shape(), pts = [[0.022, 0.98], [0.1, 0.99], [0.175, 1.08], [0.215, 1.27], [0.218, 1.55], [0.19, 1.75], [0.12, 1.9], [0.045, 1.98], [0.024, 1.84], [0.024, 1.66]];
  sh.moveTo(pts[0][0], pts[0][1]); for(const p of pts.slice(1)) sh.lineTo(p[0], p[1]);
  const blade = new THREE.ExtrudeGeometry(sh, {depth:0.012, bevelEnabled:false});
  return GUARDB.cache[v] = {
    torso:base.torso, hilt:base.hilt, armL:base.armL, armR:base.armR, leg:base.leg,
    // origin at the butt, haft up +y, the edge facing +z
    bardiche: merge([[cyl(0.019, 0.022, 1.66, 6), M4(0, 0.83, 0), WOOD], [cyl(0.026, 0.026, 0.06, 6), M4(0, 1.02, 0), STEEL], [cyl(0.026, 0.026, 0.05, 6), M4(0, 1.62, 0), STEEL],
                     [cyl(0.024, 0.012, 0.08, 6), M4(0, 0.02, 0), STEEL], [cyl(0.024, 0.024, 0.16, 6), M4(0, 0.55, 0), LEATHER],
                     [blade, M4(0.006, 0, 0, 0, -Math.PI/2, 0), STEEL]])
  };
}
function buildGuardBardiche(seed){
  const rnd = mulberry((seed || 1)*2719+41), v = (rnd()*GUARD.LOOKS.length)|0, geo = guardBardicheGeos(v), W = GUARD;
  const G = () => new THREE.Group(), g = G(), pv = G(), up = G();
  const mk = (ge, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; p.add(m); return m; };
  g.add(pv); pv.add(up); mk(geo.torso, up);
  const arms = [W.HALF, -W.HALF].map(x => { const a = G(); a.position.set(x, W.SHOULDER, 0); up.add(a); return a; });
  mk(geo.armL, arms[0]); mk(geo.armR, arms[1]);
  const legs = [W.LEGS, -W.LEGS].map(x => { const l = G(); l.position.set(x, W.HIP, 0); mk(geo.leg, l); pv.add(l); return l; });
  const hilt = mk(geo.hilt, up), pole = G(); up.add(pole); mk(geo.bardiche, pole);
  const m = {g, pv, up, arms, legs, hilt, pole, extra:[], seed:seed || 1, variant:v, k:{ph:0, amt:0, gu:0, swing:-1, kind:'chop', gap:0, next:0, dead:0, look:0}};
  m.attack = kind => { if(GUARDB.ATTACKS[kind]){ m.k.kind = kind; m.k.swing = 0; } };
  return m;
}
function poseGuardBardiche(m, pose, t, dt){
  const W = GUARD, B = GUARDB, k = m.k, V = THREE.Vector3, sm = f => f*f*(3-2*f);
  const v3 = a => new V(a[0], a[1], a[2]), lerp3 = (a, b, f) => [a[0]+(b[0]-a[0])*f, a[1]+(b[1]-a[1])*f, a[2]+(b[2]-a[2])*f];
  const mixK = (A, C, f) => ({a:lerp3(A.a, C.a, f), u:lerp3(A.u, C.u, f), e:lerp3(A.e, C.e, f), s:A.s+(C.s-A.s)*f, y:A.y+(C.y-A.y)*f,
    l:A.l == null || C.l == null ? (f < 0.5 ? A.l : C.l) : A.l+(C.l-A.l)*f, r:A.r == null || C.r == null ? (f < 0.5 ? A.r : C.r) : A.r+(C.r-A.r)*f});
  const walking = pose === 'walk', dead = pose === 'dead', attacking = !!B.ATTACKS[pose] || pose === 'attacks', fighting = attacking || pose === 'ready';
  k.amt += ((walking ? 1 : 0)-k.amt)*Math.min(1, dt*5); k.ph += dt*W.GAIT.walk[1]*Math.PI*2*k.amt; const s1 = Math.sin(k.ph)*k.amt;
  k.gu += ((fighting ? 1 : 0)-k.gu)*Math.min(1, dt*5); k.dead = dead ? Math.min(1, k.dead+dt/W.DEAD.secs) : 0; const de = sm(k.dead);
  // the swing: the kit's attack poses start one every GAP seconds; the game calls m.attack(kind)
  if(attacking && k.swing < 0 && k.gu > 0.9 && (k.next -= dt) <= 0){ const order = Object.keys(B.ATTACKS); k.kind = pose === 'attacks' ? order[(order.indexOf(k.kind)+1) % order.length] : pose; k.swing = 0; }
  if(!fighting) k.swing = -1;
  let key;
  if(k.swing >= 0){
    const A = B.ATTACKS[k.kind], q = Math.min(1, (k.swing += dt/A.secs)), K = A.keys; let i = 0; while(i < K.length-2 && q > K[i+1].t) i++;
    key = mixK(K[i], K[i+1], sm(Math.min(1, (q-K[i].t)/(K[i+1].t-K[i].t))));
    if(q >= 1){ k.swing = -1; k.next = B.GAP; }
  } else {
    key = mixK(mixK(B.POSE.stand, B.POSE.walk, Math.min(1, k.amt*1.5)), B.POSE.ready, k.gu);
  }
  if(dead) key = mixK(key, B.POSE.dead, de);
  // place the bardiche: the haft's point a sits s up from the butt, the haft along u, the edge toward e
  const u = v3(key.u).normalize(), e = v3(key.e); e.addScaledVector(u, -e.dot(u)).normalize(); const x = new V().crossVectors(u, e);
  m.pole.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, u, e)); const butt = v3(key.a).addScaledVector(u, -key.s); m.pole.position.copy(butt);
  // the hands: each fist goes to the haft where it can reach (straight arm, slightly shortened or stretched), as near its liked place as it can
  const Y = new V(0, -1, 0);
  [key.l, key.r].forEach((pref, i) => {
    const arm = m.arms[i];
    if(pref == null || de > 0.5){                                              // a free hand hangs at his side (the left in stand, walk and watch)
      arm.scale.y = 1; arm.rotation.set(i ? s1*W.ARMS[1] : -s1*W.ARMS[0]+W.HANG[0], 0, i ? 0 : W.HANG[2]);
      if(de > 0.5) arm.rotation.set(0, 0, (i ? W.DEAD.arms[1] : W.DEAD.arms[0])*de);
      return; }
    const S = arm.position, w = butt.clone().sub(S), b = w.dot(u), c = w.lengthSq()-B.ARM*B.ARM, D = b*b-c;
    let s = -b; if(D >= 0){ const r1 = -b-Math.sqrt(D), r2 = -b+Math.sqrt(D); s = Math.abs(r1-pref) < Math.abs(r2-pref) ? r1 : r2; }
    s = Math.max(0.08, Math.min(1.6, s)); const d = butt.clone().addScaledVector(u, s).sub(S), len = d.length();
    arm.quaternion.setFromUnitVectors(Y, d.normalize()); arm.scale.y = Math.max(0.78, Math.min(1.12, len/B.ARM));
  });
  // the legs: left foot forward when fighting, a step when walking; pv rises or sinks so the lower foot stays on the ground
  const L = B.LEGS.ready, la = s1*W.GAIT.walk[0]+L[0]*k.gu*(1-de), ra = -s1*W.GAIT.walk[0]+L[1]*k.gu*(1-de);
  m.legs[0].rotation.set(la, 0, W.DEAD.legs[0]*de); m.legs[1].rotation.set(ra, 0, W.DEAD.legs[1]*de);
  const low = Math.min(...[la, ra].flatMap(a => [[-0.095, -0.92], [0.195, -0.92]].map(([z, y]) => y*Math.cos(a)-z*Math.sin(a))));
  m.pv.position.y = (-W.HIP-low)*(1-de)+Math.abs(Math.sin(k.ph))*0.02*k.amt+W.DEAD.lift*de; m.pv.rotation.x = -Math.PI/2*de;
  // his turn: into the swing when fighting; on his post he looks slowly from side to side
  m.up.rotation.y = dead ? 0 : fighting || k.swing >= 0 ? key.y : walking ? Math.sin(k.ph)*0.05*k.amt : pose === 'watch' ? 0 : Math.sin(t*W.WATCH.hz+m.seed)*W.WATCH.turn*0.6*(Math.sin(t*W.WATCH.rest+m.seed*3) > -0.2 ? 1 : 0.15);
}
