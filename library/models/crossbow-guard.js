// ===== MODEL: crossbowGuard =====
// A day guard with a crossbow: the same man as the guard (same tunic, helm, boots and short sword sheathed on his right hip), with a steel-prodded crossbow, a quiver of bolts on his left hip and a cranequin (a geared winder with a crank handle) hung on the front of his belt. No shield, and no night poses or light. Size: 1.83 m (6 ft) to the crown of the helm; crossbow 0.92 m (3 ft) long with its stirrup, prod 0.75 m (2 ft 6 in) across. Meshes: 11 (torso with hilt and quiver, 2 arms, 2 legs, crossbow, string, bolt, cranequin, its crank handle, its rack). Triangles: about 1,000.
// Needs guard.js above it (GUARD, guardGeos). Pivots: pv (whole body; lifted or sunk so the lower foot stays on the ground), up (upper body: turns, and leans forward about the hips while he winds), arms[0..1] (L, R shoulders, 1.44 m up; aimed at what the hand holds, scale.y stands in for a bent elbow), legs[0..1] (L, R hips), bow (the crossbow, child of up: origin at the nut where the string is caught, +z toward the prod, +y its top), string (child of bow, at the prod: scale.z is how far it is drawn), bolt (child of bow; origin at its nock), cran (the cranequin, child of up: on his belt, in his right hand, or on the butt of the crossbow), cran.handle (turns about x), cran.rack (slides along z).
// Poses: stand (crossbow held low across him, looking from side to side), walk, watch, ready (crossbow up across his chest), aim (to the shoulder, sighting down it), fire (aim, then loose; the kit re-arms him so it can loop), load (the whole reload: foot in the stirrup, cranequin off the belt and onto the butt, cranked back, hung up again, bolt from the quiver into the groove), shoot (aim, loose, reload, aim, ...), dead. Extra groups: none.
// In the game: m.load() starts a reload (GUARDX.LOAD.secs); m.fire() looses when he is drawn and loaded (m.k.drawn === 1 && m.k.bolt) and returns true; m.boltAt(pos, dir) gives the world position of the bolt's head and its direction, for the game to spawn the flying bolt the moment it fires.
const GUARDX = {
  LOOK:{wood:['#7b5b3b', '#6f5135', '#86643f'], dark:['#2e2620'], bone:['#e6dcc4'], fletch:['#ece6d6', '#d9d2c0'], prod:['#7f868d', '#747b82']},
  ARM:0.55, STRING:0.30,                                                       // shoulder to fist; how far the string travels from rest to the nut
  LOAD:{secs:8, turns:6},                                                      // a reload takes 8 s, 6 turns of the crank
  FIRE:{secs:0.45, kick:0.12, back:0.035},                                     // after he looses: recoil time, how far the bow kicks up (rad) and back (m)
  AIMED:0.8,                                                                   // seconds held on aim before the kit's fire and shoot poses loose
  MOUNT:[0, 0.075, -0.24],                                                     // where the cranequin sits on the stock (bow space)
  BELT:{pos:[-0.12, 0.86, 0.175], rot:[-Math.PI/2, 0, 0], hand:[-0.12, 0.9, 0.2], rack:0.12},   // the cranequin hung on the belt (up space), where the hand takes it, and its rack drawn in
  QUIVER:[0.21, 0.97, -0.13],                                                  // where the left hand takes a bolt (up space)
  GRIP:{L:[0, -0.05, 0.2], R:[0, -0.065, -0.1]},                               // hands on the stock (bow space): left under the fore-stock, right at the trigger
  // body keys: p (the nut, in pv space), f (bow forward), u (bow top), legs (L, R hips), lean (forward, rad), turn (body, rad)
  POSE:{
    stand:{p:[-0.08, 0.96, 0.24], f:[0.55, 0.12, 0.83], u:[0, 1, 0], legs:[0, 0], lean:0, turn:0},
    ready:{p:[-0.06, 1.12, 0.3], f:[0.45, 0.42, 0.79], u:[0, 1, 0], legs:[-0.12, 0.1], lean:0, turn:0},
    aim:{p:[-0.11, 1.5, 0.3], f:[0, 0, 1], u:[0, 1, 0], legs:[-0.3, 0.26], lean:0.04, turn:-0.55},
    stir:{p:[-0.1, 0.7, 0.45], f:[0, -0.99, 0.14], u:[0, 0.14, 0.99], legs:[0.22, -0.55], lean:0.4, turn:0},   // nose down, right foot in the stirrup
    level:{p:[-0.08, 1.0, 0.27], f:[0.3, 0.05, 0.95], u:[0, 1, 0], legs:[0, 0], lean:0.08, turn:0},
    dead:{p:[-0.52, 1.0, -0.11], f:[0, 1, 0.02], u:[0, 0, 1], legs:[0, 0], lean:0, turn:0}
  },
  cache:{}
};
function crossbowGuardGeos(v){
  v = v || 0; if(GUARDX.cache[v]) return GUARDX.cache[v];
  const base = guardGeos(v), P = GUARD.LOOKS[v % GUARD.LOOKS.length], L = GUARDX.LOOK, S = a => a.map(col);
  const STEEL = S(P.steel), LEATHER = S(P.leather), WOOD = S(L.wood), DARK = S(L.dark), BONE = S(L.bone), FLETCH = S(L.fletch), PROD = S(L.prod), rr = mulberry(3301+v*13);
  const M4 = (x, y, z, rx, ry, rz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(1, 1, 1));
  const merge = parts => {                                                     // as guardGeos, and a part given as [geometry] alone is copied with its own colours
    const pos = [], cl = [];
    for(const [g0, m, set] of parts){
      if(!m){ const Q = g0.attributes.position, C = g0.attributes.color; for(let i=0;i<Q.count;i++){ pos.push(Q.getX(i), Q.getY(i), Q.getZ(i)); cl.push(C.getX(i), C.getY(i), C.getZ(i)); } continue; }
      const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const Q = g.attributes.position;
      for(let i=0;i<Q.count;i+=3){ const c = set[(rr()*set.length)|0]; for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); } }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); out.userData.shared = true; return out;
  };
  const box = (a, b, c) => new THREE.BoxGeometry(a, b, c), cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n);
  const seg = (a, b, w, h, set) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();   // a bar from a to b, w wide and h tall
    return [box(w, h, len), new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.normalize()), new THREE.Vector3(1, 1, 1)), set]; };
  const fl = [];                                                               // fletchings standing out of the quiver
  for(const [x, z] of [[-0.022, -0.03], [0.02, -0.03], [-0.02, 0.025], [0.022, 0.022]]) fl.push([box(0.005, 0.07, 0.03), M4(0.2+x, 0.995, -0.13+z, 0, rr()*1.5, 0.05), FLETCH]);
  const halfAng = Math.atan2(0.37, 1);
  return GUARDX.cache[v] = {
    // the guard's own torso and sheathed sword hilt, with a bolt quiver on his left hip, a little behind the arm
    torso: merge([[base.torso], [base.hilt], [box(0.085, 0.27, 0.12), M4(0.2, 0.83, -0.13, 0, 0, -0.08), LEATHER], [box(0.095, 0.02, 0.13), M4(0.2, 0.955, -0.13), DARK], [box(0.03, 0.12, 0.02), M4(0.19, 0.93, -0.06), LEATHER], ...fl]),
    armL:base.armL, armR:base.armR, leg:base.leg,
    // the crossbow: origin at the nut, +z to the prod, +y its top (the groove the bolt lies in)
    bow: merge([[box(0.05, 0.055, 0.76), M4(0, -0.01, 0), WOOD], [box(0.062, 0.1, 0.2), M4(0, -0.045, -0.28), WOOD], [box(0.012, 0.004, 0.36), M4(0, 0.019, 0.18), DARK],
                [new THREE.CylinderGeometry(0.02, 0.02, 0.054, 6), M4(0, 0.022, 0, 0, 0, Math.PI/2), BONE], seg([0, -0.04, -0.02], [0, -0.1, -0.22], 0.016, 0.016, STEEL),
                seg([-0.22, 0.012, 0.345], [0.22, 0.012, 0.345], 0.026, 0.03, PROD), seg([0.22, 0.012, 0.345], [0.375, 0.012, 0.295], 0.022, 0.026, PROD), seg([-0.22, 0.012, 0.345], [-0.375, 0.012, 0.295], 0.022, 0.026, PROD),
                [box(0.07, 0.075, 0.06), M4(0, 0.0, 0.345), DARK], [box(0.065, 0.065, 0.025), M4(0, -0.01, 0.39), STEEL],
                seg([0.03, -0.005, 0.395], [0.08, -0.005, 0.55], 0.018, 0.018, STEEL), seg([-0.03, -0.005, 0.395], [-0.08, -0.005, 0.55], 0.018, 0.018, STEEL), seg([-0.09, -0.005, 0.55], [0.09, -0.005, 0.55], 0.02, 0.02, STEEL)]),
    // the string, a V from the prod's tips (z 0) to its middle at z -1: the pose scales z by how far it is drawn
    string: merge([[box(0.009, 0.009, 1.066), M4(0.185, 0.03, -0.5, 0, halfAng, 0), BONE], [box(0.009, 0.009, 1.066), M4(-0.185, 0.03, -0.5, 0, -halfAng, 0), BONE]]),
    // a bolt, origin at its nock, head to +z
    bolt: merge([[box(0.014, 0.014, 0.33), M4(0, 0, 0.165), WOOD], [new THREE.ConeGeometry(0.016, 0.06, 4), M4(0, 0, 0.355, Math.PI/2), STEEL], [box(0.003, 0.034, 0.06), M4(0, 0.012, 0.04), FLETCH], [box(0.034, 0.003, 0.06), M4(0.012, 0, 0.04), FLETCH]]),
    // the cranequin: a geared box that sits on the stock, its rack running along it to hook the string, a crank on its right side
    cran: merge([[box(0.06, 0.08, 0.13), M4(0, 0, 0), STEEL], [cyl(0.055, 0.055, 0.03, 8), M4(-0.045, 0, 0, 0, 0, Math.PI/2), STEEL], [box(0.075, 0.018, 0.02), M4(0, -0.045, -0.05), LEATHER], [box(0.075, 0.018, 0.02), M4(0, -0.045, 0.05), LEATHER]]),
    handle: merge([[box(0.016, 0.13, 0.024), M4(0, 0.055, 0), STEEL], [cyl(0.016, 0.016, 0.075, 6), M4(-0.04, 0.115, 0, 0, 0, Math.PI/2), WOOD]]),
    rack: merge([[box(0.02, 0.024, 0.5), M4(0, 0.005, -0.25), STEEL], [box(0.1, 0.022, 0.03), M4(0, 0.005, 0.0), STEEL], [box(0.014, 0.05, 0.03), M4(0.043, -0.02, 0.012), STEEL], [box(0.014, 0.05, 0.03), M4(-0.043, -0.02, 0.012), STEEL]])
  };
}
function buildCrossbowGuard(seed){
  const rnd = mulberry((seed || 1)*2719+41), v = (rnd()*GUARD.LOOKS.length)|0, geo = crossbowGuardGeos(v), W = GUARD, X = GUARDX;
  const G = () => new THREE.Group(), g = G(), pv = G(), up = G();
  const mk = (ge, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; p.add(m); return m; };
  g.add(pv); pv.add(up); mk(geo.torso, up);
  const arms = [W.HALF, -W.HALF].map(x => { const a = G(); a.position.set(x, W.SHOULDER, 0); up.add(a); return a; });
  mk(geo.armL, arms[0]); mk(geo.armR, arms[1]);
  const legs = [W.LEGS, -W.LEGS].map(x => { const l = G(); l.position.set(x, W.HIP, 0); mk(geo.leg, l); pv.add(l); return l; });
  const bow = G(); up.add(bow); mk(geo.bow, bow);
  const string = G(); string.position.set(0, 0, X.STRING-0.005); bow.add(string); mk(geo.string, string);
  const bolt = G(); bow.add(bolt); mk(geo.bolt, bolt);
  const cran = G(); up.add(cran); mk(geo.cran, cran);
  const handle = G(); handle.position.set(-0.065, 0, 0); cran.add(handle); mk(geo.handle, handle);
  const rack = G(); rack.position.set(0, 0.052, 0); cran.add(rack); mk(geo.rack, rack); cran.handle = handle; cran.rack = rack;
  const m = {g, pv, up, arms, legs, bow, string, bolt, cran, extra:[], seed:seed || 1, variant:v,
             k:{ph:0, amt:0, pose:null, act:null, at:0, snap:null, drawn:1, bolt:true, rec:9, aimT:0, hold:0, dead:0, crank:0}};
  m.load = () => { if(m.k.act || (m.k.drawn >= 1 && m.k.bolt)) return false; m.k.act = 'load'; m.k.at = 0; m.k.snap = Object.assign({}, m.k.pose); return true; };
  m.fire = () => { if(m.k.act || m.k.drawn < 1 || !m.k.bolt) return false; m.k.drawn = 0; m.k.bolt = false; m.k.rec = 0; return true; };
  m.boltAt = (pos, dir) => { m.g.updateMatrixWorld(true); pos.set(0, 0.035, 0.38).applyMatrix4(m.bow.matrixWorld); if(dir) dir.set(0, 0, 1).transformDirection(m.bow.matrixWorld); return pos; };
  return m;
}
function poseCrossbowGuard(m, pose, t, dt){
  const W = GUARD, X = GUARDX, k = m.k, V = THREE.Vector3, sm = f => f*f*(3-2*f), cl = (a, b, f) => Math.max(a, Math.min(b, f));
  const lerp = (a, b, f) => a+(b-a)*f, lerp3 = (a, b, f) => [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)];
  const mixB = (A, B, f) => ({p:lerp3(A.p, B.p, f), f:lerp3(A.f, B.f, f), u:lerp3(A.u, B.u, f), legs:[lerp(A.legs[0], B.legs[0], f), lerp(A.legs[1], B.legs[1], f)], lean:lerp(A.lean, B.lean, f), turn:lerp(A.turn, B.turn, f)});
  const PO = X.POSE, dead = pose === 'dead', walking = pose === 'walk', aiming = pose === 'aim' || pose === 'fire' || pose === 'shoot';
  if(!k.pose) k.pose = Object.assign({}, PO.stand);
  // what he is doing: the kit's fire, load and shoot poses drive m.fire and m.load as the game would
  if(dead){ if(k.act === 'load' && k.at > 0.86) k.bolt = true; k.act = null; }
  if(!k.act && !dead){
    const loaded = k.drawn >= 1 && k.bolt;
    k.aimT = aiming && k.rec > X.FIRE.secs ? k.aimT+Math.min(dt, 0.1) : 0;
    if(pose === 'load'){ if(!loaded) m.load(); else if((k.hold += dt) > 1.5){ k.hold = 0; k.drawn = 0; k.bolt = false; } }   // kit: once loaded, rest, then let the string down and do it again
    else if(pose === 'fire'){ if(loaded){ if(k.aimT > X.AIMED) m.fire(); } else if((k.hold += dt) > 1.4){ k.hold = 0; k.drawn = 1; k.bolt = true; } }   // kit: re-armed between shots
    else if(pose === 'shoot'){ if(loaded){ if(k.aimT > X.AIMED) m.fire(); } else if(k.rec > 0.9) m.load(); }
    else k.hold = 0;
  }
  k.rec += dt;
  k.amt += ((walking && !k.act ? 1 : 0)-k.amt)*Math.min(1, dt*5); k.ph += dt*W.GAIT.walk[1]*Math.PI*2*k.amt; const s1 = Math.sin(k.ph)*k.amt;
  k.dead = dead ? Math.min(1, k.dead+dt/W.DEAD.secs) : 0; const de = sm(k.dead);
  // the body key, and where each hand goes: a point on the bow (bow space), or 'belt', 'mount', 'knob', 'quiver'
  let key, hands = [X.GRIP.L, X.GRIP.R], cranAt = 'belt', cranF = 0, rackZ = null, boltAt = k.bolt ? 'bow' : null, boltF = 0;
  if(k.act === 'load'){
    const q = k.at = Math.min(1, k.at+dt/X.LOAD.secs), BUTT = [0.04, 0.025, -0.33], BUTTR = [-0.045, 0.0, -0.3], GROOVE = [0.0, 0.05, 0.1];
    const T = [
      {t:0, b:k.snap, L:X.GRIP.L, R:X.GRIP.R}, {t:0.1, b:PO.stir, L:BUTT, R:BUTTR}, {t:0.16, b:PO.stir, L:BUTT, R:'belt'}, {t:0.22, b:PO.stir, L:BUTT, R:'mount'},
      {t:0.27, b:PO.stir, L:BUTT, R:'knob'}, {t:0.75, b:PO.stir, L:BUTT, R:'knob'}, {t:0.8, b:PO.stir, L:BUTT, R:'mount'}, {t:0.86, b:PO.stir, L:BUTT, R:'belt'},
      {t:0.92, b:PO.level, L:'quiver', R:X.GRIP.R}, {t:0.97, b:PO.level, L:GROOVE, R:X.GRIP.R}, {t:1, b:PO.ready, L:X.GRIP.L, R:X.GRIP.R}];
    let i = 0; while(i < T.length-2 && q > T[i+1].t) i++;
    const f = sm(cl(0, 1, (q-T[i].t)/(T[i+1].t-T[i].t)));
    key = mixB(T[i].b, T[i+1].b, f); hands = [[T[i].L, T[i+1].L, f], [T[i].R, T[i+1].R, f]];
    // the cranequin: off the belt, onto the butt, cranked, back to the belt; the string comes back with its rack
    if(q < 0.16) cranAt = 'belt'; else if(q < 0.22){ cranAt = 'hand'; cranF = sm((q-0.16)/0.06); } else if(q < 0.8) cranAt = 'bow'; else if(q < 0.86){ cranAt = 'hand'; cranF = 1-sm((q-0.8)/0.06); }
    const cq = cl(0, 1, (q-0.27)/0.48); k.crank = cq*X.LOAD.turns*Math.PI*2; if(q > 0.27 && q < 0.86) k.drawn = q < 0.75 ? cq : 1;
    if(cranAt === 'bow') rackZ = q < 0.26 ? lerp(X.BELT.rack-0.1, X.STRING*(1-k.drawn)-X.MOUNT[2], sm(cl(0, 1, (q-0.22)/0.04))) : q > 0.75 ? lerp(X.STRING*(1-k.drawn)-X.MOUNT[2], X.BELT.rack-0.1, sm(cl(0, 1, (q-0.75)/0.04))) : X.STRING*(1-k.drawn)-X.MOUNT[2];
    if(q > 0.905 && q < 0.97){ boltAt = 'hand'; } else if(q >= 0.97){ boltAt = 'bow'; k.bolt = true; }
    if(q >= 1){ k.act = null; k.drawn = 1; k.bolt = true; k.pose = key; k.aimT = 0; }
  } else {
    const target = aiming ? PO.aim : pose === 'ready' ? PO.ready : PO.stand;
    k.pose = key = mixB(k.pose, target, Math.min(1, dt*4));
  }
  if(dead) key = mixB(key, PO.dead, de);
  // recoil: the bow kicks up and back as he looses, then settles
  const rq = cl(0, 1, k.rec/X.FIRE.secs), kick = k.rec < X.FIRE.secs ? (1-rq)*(1-rq)*(rq < 0.1 ? rq/0.1 : 1) : 0;
  // place the upper body: turn, and lean about the hips
  const look = !k.act && !dead && (pose === 'stand') ? Math.sin(t*W.WATCH.hz+m.seed)*W.WATCH.turn*0.6*(Math.sin(t*W.WATCH.rest+m.seed*3) > -0.2 ? 1 : 0.15) : walking ? Math.sin(k.ph)*0.05*k.amt : 0;
  const lean = key.lean*(1-de);
  m.up.rotation.set(lean, key.turn*(1-de)+look, 0); m.up.position.set(0, W.HIP*(1-Math.cos(lean)), -W.HIP*Math.sin(lean)); m.up.updateMatrix();
  // place the crossbow: given in pv space (turned with his look), put into the upper body's space
  const f = new V(...key.f).normalize(); f.y += kick*X.FIRE.kick; f.normalize();
  const u = new V(...key.u); u.addScaledVector(f, -u.dot(f)).normalize(); const x = new V().crossVectors(u, f);
  const B = new THREE.Matrix4().makeBasis(x, u, f).setPosition(new V(...key.p).addScaledVector(f, -kick*X.FIRE.back));
  B.premultiply(new THREE.Matrix4().makeRotationY(look)).premultiply(new THREE.Matrix4().copy(m.up.matrix).invert());
  B.decompose(m.bow.position, m.bow.quaternion, new V()); m.bow.updateMatrix();
  // the string, drawn back by the crank or let go
  m.string.scale.z = Math.max(0.01, X.STRING*k.drawn+0.005);
  // the cranequin: on the belt, on the butt of the bow, or in his right hand (placed after the arm)
  const C = m.cran, beltM = new THREE.Matrix4().compose(new V(...X.BELT.pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...X.BELT.rot)), new V(1, 1, 1));
  const mountM = new THREE.Matrix4().multiplyMatrices(m.bow.matrix, new THREE.Matrix4().makeTranslation(...X.MOUNT));
  (cranAt === 'bow' ? mountM : beltM).decompose(C.position, C.quaternion, new V()); C.updateMatrix();
  C.handle.rotation.x = -k.crank; C.handle.updateMatrix(); C.rack.position.z = rackZ == null ? X.BELT.rack-0.1 : rackZ;
  // the hands: each fist goes to where it is wanted; a straight arm shortened or stretched a little stands in for the elbow
  const where = h => h === 'belt' ? new V(...X.BELT.hand) : h === 'quiver' ? new V(...X.QUIVER) : h === 'mount' ? new V(-0.02, 0.12, 0).applyMatrix4(mountM)
    : h === 'knob' ? new V(-0.04, 0.115, 0).applyMatrix4(C.handle.matrix).applyMatrix4(C.matrix) : new V(...h).applyMatrix4(m.bow.matrix);
  const Y = new V(0, -1, 0), fists = [];
  m.arms.forEach((arm, i) => {
    if(de > 0){ arm.scale.y = 1; arm.quaternion.setFromEuler(new THREE.Euler(0, 0, (i ? W.DEAD.arms[1] : W.DEAD.arms[0])*de)); }
    if(de < 0.5){
      const h = hands[i], tgt = Array.isArray(h) && h.length === 3 && (typeof h[2] === 'number') && !Array.isArray(h[0]) && typeof h[0] !== 'string' ? where(h) : where(h[0]).lerp(where(h[1]), h[2]);
      const d = tgt.sub(arm.position), len = d.length();
      arm.quaternion.setFromUnitVectors(Y, d.normalize()); arm.scale.y = cl(0.66, 1.2, len/X.ARM);
      if(de > 0) arm.quaternion.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, (i ? W.DEAD.arms[1] : W.DEAD.arms[0]))), de*2);
    }
    arm.updateMatrix(); fists.push(new V(0, -X.ARM, 0).applyMatrix4(arm.matrix));
  });
  if(cranAt === 'hand'){
    const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), s = new V(), pa = new V(); beltM.decompose(pa, qa, s); mountM.decompose(pa, qb, s);
    C.quaternion.copy(qa).slerp(qb, cranF); C.position.copy(fists[1]).add(new V(0.02, -0.11, 0).applyQuaternion(C.quaternion));
  }
  // the bolt: in the groove, or carried from the quiver in his left hand
  m.bolt.visible = boltAt != null;
  if(boltAt === 'hand') m.bolt.position.copy(fists[0]).applyMatrix4(new THREE.Matrix4().copy(m.bow.matrix).invert()).add(new V(0, 0.02, -0.16)); else m.bolt.position.set(0, 0.035, 0);
  // the legs: as the key says, a step when walking; pv rises or sinks so the lower foot stays on the ground
  const la = s1*W.GAIT.walk[0]+key.legs[0]*(1-de), ra = -s1*W.GAIT.walk[0]+key.legs[1]*(1-de);
  m.legs[0].rotation.set(la, 0, W.DEAD.legs[0]*de); m.legs[1].rotation.set(ra, 0, W.DEAD.legs[1]*de);
  const low = Math.min(...[la, ra].flatMap(a => [[-0.095, -0.92], [0.195, -0.92]].map(([z, y]) => y*Math.cos(a)-z*Math.sin(a))));
  m.pv.position.y = (-W.HIP-low)*(1-de)+Math.abs(Math.sin(k.ph))*0.02*k.amt+W.DEAD.lift*de; m.pv.rotation.x = -Math.PI/2*de;
}
