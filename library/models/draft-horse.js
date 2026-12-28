// ===== MODEL: draftHorse =====
// A heavy bay draft horse in collar and harness, with the timber skid it drags on a chain and the log on it. Size: 2.6 m long, 2.2 m to the ears. Meshes: up to 12 with the skid, log and chain.
// Pivots: g (at the feet), rig, headG (base of the neck), tailG, legs[0..3], skid (draw ring), chain, harness and logM (hide them for a loose horse).
// Poses: stand, walk, graze, haul, pull, bare. (haul: a log on the skid; pull: the skid empty; bare: no harness or bridle, as in the paddock)
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const DRAFTHORSE = (() => {
  const scene = {add(){}, remove(){}};
  const surfH = () => 0;
  const tidyName = () => '';
  const penStall = null, penRoom = null, closeCard = null, cardFor = null;                      // parts of the game this model does not use
  const villagers = [], houses = [];
  // ---- from the game, word for word
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  function partsGeo(parts, rr){                                                     // merge coloured pieces into one flat-shaded geometry
    const pos = [], cl = [];
    for(const [g0, m, set] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const P = g.attributes.position;
      for(let i=0;i<P.count;i+=3){ const c = set[(rr()*set.length)|0]; for(let k=0;k<3;k++){ pos.push(P.getX(i+k), P.getY(i+k), P.getZ(i+k)); cl.push(c.r, c.g, c.b); } }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); return out;
  }
  const horses = [];
  const HORSE = {range:18.29, walk:1.05, turn:0.55, lead:2.4, hitch:1.78, chain:0.95, skid:4.6, trail:7.33, gap:2.3, wait:5.5, secs:8, past:5.5, side:0.8, off:1.7, lane:4.5, look:5, stray:6, tries:4};
  let horseGeo = null;
  function horseGeos(){
    if(horseGeo) return horseGeo;
    const S = a => a.map(col), BAY = S(['#6e4126', '#77482b', '#653a21', '#7d4d2f']), DARK = S(['#3b2417', '#44291a']), BLK = S(['#1b1917', '#242120']), WHT = S(['#ebe6da', '#e0dace', '#f2eee4']), HOOF = S(['#4a4640', '#3f3b36']),
          LEA = S(['#2a211b', '#33281f', '#231b16']), BRASS = S(['#c9a23c', '#b8922f']), IRON = S(['#4a4d52', '#55585d']), WOOD = S(['#9a7a50', '#8d6e47']), BARKC = S(['#6b5440', '#5f4a38', '#75604a']), CUT = S(['#e3cf9f', '#d8c290']), PAD = S(['#7a2f2a', '#6f2925']);
    const rr = mulberry(8123);
    const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
    const merge = parts => {
      const pos = [], cl = [];
      for(const [g0, m, pick] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const P = g.attributes.position;
        for(let i=0;i<P.count;i+=3){
          const set = typeof pick === 'function' ? pick((P.getX(i)+P.getX(i+1)+P.getX(i+2))/3, (P.getY(i)+P.getY(i+1)+P.getY(i+2))/3, (P.getZ(i)+P.getZ(i+1)+P.getZ(i+2))/3) : pick, c = set[(rr()*set.length)|0];
          for(let k=0;k<3;k++){ pos.push(P.getX(i+k), P.getY(i+k), P.getZ(i+k)); cl.push(c.r, c.g, c.b); }
        }
        g.dispose(); if(g !== g0) g0.dispose(); }
      const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
      out.computeVertexNormals(); out.userData.shared = true; return out;
    };
    const ico = (r, d) => new THREE.IcosahedronGeometry(r, d), box = (a, b, c) => new THREE.BoxGeometry(a, b, c), cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n), tor = (R, r, n) => new THREE.TorusGeometry(R, r, 5, n || 14);
    const strap = (x0, y0, z0, x1, y1, z1, w, set) => {                              // a flat strap or chain run between two points
      const dx = x1-x0, dy = y1-y0, dz = z1-z0, L = Math.hypot(dx, dy, dz), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(dx/L, dy/L, dz/L));
      return [box(w, w*0.5, L), new THREE.Matrix4().compose(new THREE.Vector3((x0+x1)/2, (y0+y1)/2, (z0+z1)/2), q, new THREE.Vector3(1, 1, 1)), set];
    };
    const HX = 0.34, HY = 0.74, HZ = -HORSE.hitch;                                   // where the singletree hangs, behind the hocks
    // origin at the base of the neck: a thick arched neck with a black mane, a long head with a white blaze
    const headParts = () => [[cyl(0.16, 0.25, 0.86, 8), M4(0, 0.32, 0.25, 0.72), BAY], [box(0.07, 0.8, 0.12), M4(0, 0.4, 0.13, 0.72), BLK], [box(0.1, 0.3, 0.09), M4(0.02, 0.3, 0.06, 0.72, 0, -0.5), BLK],          // neck, mane along the crest, mane falling to the near side
                   [ico(0.17, 1), M4(0, 0.68, 0.5, 0.2, 0, 0, 0.9, 0.95, 1.15), (x, y, z) => Math.abs(x) < 0.045 && z > 0.52 ? WHT : BAY],                                                        // poll and jaw
                   [cyl(0.09, 0.135, 0.56, 7), M4(0, 0.49, 0.7, 2.33), (x, y, z) => Math.abs(x) < 0.05 && z > 0.72 ? WHT : BAY],                                                                 // the long face
                   [ico(0.1, 1), M4(0, 0.295, 0.9, 0.75, 0, 0, 0.95, 0.9, 1.0), (x, y, z) => y < 0.27 ? DARK : (Math.abs(x) < 0.05 && z > 0.9 ? WHT : BAY)],                                       // muzzle
                   [new THREE.ConeGeometry(0.04, 0.13, 4), M4(0.085, 0.89, 0.45, -0.1, 0, -0.2), BAY], [new THREE.ConeGeometry(0.04, 0.13, 4), M4(-0.085, 0.89, 0.45, -0.1, 0, 0.2), BAY],          // ears
                   [box(0.09, 0.16, 0.05), M4(0, 0.76, 0.62, -0.5), BLK],                                                                                                                         // forelock
                   [box(0.02, 0.02, 0.014), M4(0.125, 0.66, 0.6), BLK], [box(0.02, 0.02, 0.014), M4(-0.125, 0.66, 0.6), BLK]];
    return horseGeo = {
      // origin on the ground under the middle of the back; nose toward +z
      body: merge([[ico(0.36, 1), M4(0, 1.27, 0, 0, 0, 0, 1.0, 1.06, 2.2), (x, y) => y < 0.98 ? DARK : BAY],                                  // barrel
                   [ico(0.37, 1), M4(0, 1.3, 0.56, 0, 0, 0, 1.02, 1.12, 1.05), BAY], [ico(0.3, 1), M4(0, 1.5, 0.52, 0, 0, 0, 0.7, 0.8, 1.2), BAY],     // chest and withers
                   [ico(0.4, 1), M4(0, 1.32, -0.6, 0, 0, 0, 1.04, 1.1, 1.08), BAY], [ico(0.3, 1), M4(0, 1.2, -0.86, 0, 0, 0, 1.05, 1.15, 0.7), BAY]]),   // croup and buttocks
      head: merge([...headParts(),
                   // bridle: crownpiece, cheek pieces, noseband, blinkers
                   strap(0.15, 0.8, 0.5, 0.115, 0.36, 0.8, 0.025, LEA), strap(-0.15, 0.8, 0.5, -0.115, 0.36, 0.8, 0.025, LEA), [box(0.3, 0.022, 0.03), M4(0, 0.84, 0.47), LEA],
                   [tor(0.118, 0.014, 10), M4(0, 0.385, 0.81, 0.765), LEA], [box(0.012, 0.085, 0.085), M4(0.155, 0.66, 0.6, 0, 0.3, 0), LEA], [box(0.012, 0.085, 0.085), M4(-0.155, 0.66, 0.6, 0, -0.3, 0), LEA]]),
      // origin at the dock: a long black tail hanging
      tail: merge([[ico(0.1, 1), M4(0, -0.42, -0.06, 0, 0, 0, 0.85, 4.4, 0.85), BLK], [ico(0.085, 1), M4(0, -0.06, -0.02, 0, 0, 0, 1, 1.2, 1), BLK]]),
      // origin at the shoulder or hip: heavy bone, white feather over big hooves
      legF: merge([[box(0.2, 0.5, 0.25), M4(0, -0.24, 0), BAY], [box(0.12, 0.36, 0.13), M4(0, -0.64, 0.01), (x, y) => y < -0.7 ? WHT : DARK], [box(0.21, 0.2, 0.25), M4(0, -0.9, -0.01), WHT], [box(0.18, 0.09, 0.21), M4(0, -1.035, 0.02), HOOF]]),
      legH: merge([[box(0.24, 0.5, 0.36), M4(0, -0.22, -0.02, 0.1), BAY], [box(0.13, 0.36, 0.15), M4(0, -0.63, -0.06, -0.2), (x, y) => y < -0.7 ? WHT : DARK], [box(0.21, 0.2, 0.25), M4(0, -0.9, -0.02), WHT], [box(0.18, 0.09, 0.21), M4(0, -1.035, 0.01), HOOF]]),
      // the harness, fixed to the body
      harness: merge([[tor(0.34, 0.075, 16), M4(0, 1.36, 0.8, -0.62, 0, 0, 0.9, 1.08, 1), LEA], [tor(0.34, 0.028, 16), M4(0, 1.365, 0.83, -0.62, 0, 0, 0.98, 1.16, 1), BRASS],                 // collar, and the hames lying in its groove
                      [ico(0.035, 0), M4(0.07, 1.78, 0.6), BRASS], [ico(0.035, 0), M4(-0.07, 1.78, 0.6), BRASS],                                                                                // hame knobs
                      [tor(0.385, 0.03, 16), M4(0, 1.27, 0.3, 0, 0, 0, 0.98, 1.05, 1), LEA], [box(0.34, 0.06, 0.2), M4(0, 1.665, 0.3), PAD],                                                    // belly band and back pad
                      strap(0, 1.67, 0.3, 0, 1.73, -0.55, 0.035, LEA), strap(0, 1.73, -0.55, 0, 1.5, -0.98, 0.035, LEA),                                                                        // back strap to the crupper
                      [tor(0.43, 0.03, 14), M4(0, 1.12, -0.63, Math.PI/2, 0, 0, 1.0, 1.02, 1), LEA],                                                                                           // breeching round the quarters
                      strap(0.36, 1.12, -0.5, 0.2, 1.7, -0.5, 0.03, LEA), strap(-0.36, 1.12, -0.5, -0.2, 1.7, -0.5, 0.03, LEA), strap(0.4, 1.12, -0.2, 0.37, 1.25, 0.3, 0.03, LEA), strap(-0.4, 1.12, -0.2, -0.37, 1.25, 0.3, 0.03, LEA),
                      strap(0.37, 1.22, 0.74, 0.42, 1.08, -0.1, 0.03, IRON), strap(0.42, 1.08, -0.1, HX, HY, HZ, 0.03, IRON), strap(-0.37, 1.22, 0.74, -0.42, 1.08, -0.1, 0.03, IRON), strap(-0.42, 1.08, -0.1, -HX, HY, HZ, 0.03, IRON),   // traces
                      [box(HX*2+0.16, 0.06, 0.07), M4(0, HY, HZ), WOOD], [tor(0.05, 0.014, 8), M4(0, HY, HZ-0.07, Math.PI/2), IRON]]),                                                          // singletree and its ring
      // the skid: origin at the draw ring on the ground at its nose, the load trailing toward -z
      skid: merge([[box(0.1, 0.13, 1.25), M4(0.36, 0.1, -0.95), WOOD], [box(0.1, 0.13, 1.25), M4(-0.36, 0.1, -0.95), WOOD], [box(0.1, 0.13, 0.34), M4(0.36, 0.17, -0.2, -0.5), WOOD], [box(0.1, 0.13, 0.34), M4(-0.36, 0.17, -0.2, -0.5), WOOD],   // runners, turned up in front
                   [box(0.86, 0.09, 0.12), M4(0, 0.19, -0.55), WOOD], [box(0.86, 0.09, 0.12), M4(0, 0.19, -1.4), WOOD], [box(0.9, 0.16, 0.2), M4(0, 0.31, -0.98), WOOD],                                                                       // cross bars and the bunk the log sits on
                   [box(0.05, 0.05, 0.6), M4(0, 0.2, -0.27), IRON], [tor(0.06, 0.016, 8), M4(0, 0.2, 0.05, Math.PI/2), IRON]]),                                                                                                                 // draw bar and ring
      // the log on the skid, butt on the bunk and top dragging, chained down: drawn only when the horse has a load
      skidLog: merge([[cyl(0.3, 0.25, 3.9, 9), M4(0, 0.5, -2.55, Math.PI/2-0.085), BARKC], [cyl(0.295, 0.295, 0.02, 9), M4(0, 0.665, -0.6, Math.PI/2-0.085), CUT], [cyl(0.245, 0.245, 0.02, 9), M4(0, 0.335, -4.49, Math.PI/2-0.085), CUT],        // the log, butt on the bunk, top dragging
                   [tor(0.275, 0.02, 12), M4(0, 0.62, -0.98, -0.085), IRON], [tor(0.27, 0.02, 12), M4(0, 0.64, -0.8, -0.085), IRON], strap(0.28, 0.6, -0.98, 0.4, 0.3, -0.98, 0.03, IRON), strap(-0.28, 0.6, -0.98, -0.4, 0.3, -0.98, 0.03, IRON)]),   // chained down
      chain: (() => { const g = partsGeo([[box(0.035, 0.035, 1), new THREE.Matrix4().makeTranslation(0, 0, 0.5), IRON]], rr); g.userData.shared = true; return g; })(),      // one unit long from its origin: stretched between singletree and skid
      headBare: merge(headParts())                                                    // and the head with no bridle on it, for the paddock
    };
  }
  const horseOf = m => horses.find(h => h.owner === m) || null;
  function addHorse(d){
    const seed = (d.seed|0) || 1, r = mulberry(seed), geo = horseGeos(), g = new THREE.Group(), rig = new THREE.Group(), head = new THREE.Group(), tail = new THREE.Group(), skid = new THREE.Group();
    const mk = (ge, x, y, z, parent) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.position.set(x, y, z); parent.add(m); return m; };
    g.add(rig); mk(geo.body, 0, 0, 0, rig); const harness = mk(geo.harness, 0, 0, 0, rig);
    head.position.set(0, 1.42, 0.72); const headM = mk(geo.head, 0, 0, 0, head); rig.add(head); tail.position.set(0, 1.5, -0.98); mk(geo.tail, 0, 0, 0, tail); rig.add(tail);
    const legs = [mk(geo.legF, 0.21, 1.08, 0.62, rig), mk(geo.legF, -0.21, 1.08, 0.62, rig), mk(geo.legH, 0.22, 1.08, -0.64, rig), mk(geo.legH, -0.22, 1.08, -0.64, rig)];
    const sc = 0.97+r()*0.06; g.scale.set(sc*1.12, sc, sc); skid.rotation.order = 'YXZ'; mk(geo.skid, 0, 0, 0, skid); const logM = mk(geo.skidLog, 0, 0, 0, skid), chain = mk(geo.chain, 0, 0, 0, scene); chain.castShadow = false;   // (broad in the beam, as a heavy horse is)
    const yaw = r()*6.283, c = {hx:+d.x, hz:+d.z, x:+d.x, z:+d.z, y:surfH(d.x, d.z), yaw, seed, rnd:r, sc, name:tidyName(d.name), owner:d.owner && d.owner.job === 'lumberjack' && !horseOf(d.owner) ? d.owner : null, load:d.load ? 1 : 0, led:null, trail:[],
                                state:'stand', t:3+r()*6, wp:null, v:0, ph:r()*6, hY:0, nod:0,
                                sx:d.x-Math.sin(yaw)*(HORSE.hitch+HORSE.chain), sz:d.z-Math.cos(yaw)*(HORSE.hitch+HORSE.chain), syaw:yaw, g, rig, headG:head, tailG:tail, legs, skid, chain, logM, harness, headM, pen:null, bound:null, called:null, todo:null, bare:false, noskid:false, ready:false, dip:0};
    g.userData.horse = c; skid.userData.horse = c; scene.add(g, skid); horses.push(c); poseHorse(c, 0, 0); if(d.pen && d.pen.kind === 'paddock' && houses.indexOf(d.pen) >= 0 && penRoom(d.pen, c)) penStall(c, d.pen); return c;
  }
  const _hv = new THREE.Vector3();
  function poseHorse(c, dt, now){
    // the skid is drawn along behind: its nose stays one chain's length from the singletree, and it swings round to follow
    const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), hx = c.x-fx*HORSE.hitch*c.sc, hz = c.z-fz*HORSE.hitch*c.sc;
    let dx = hx-c.sx, dz = hz-c.sz, d = Math.hypot(dx, dz);
    /* The skid is dragged by its nose, and its heel comes along where the
       horse has walked: the horse leaves a wake of its own footsteps, and the
       heel lies on it the length of the horse and skid behind. Seven metres
       of straight going and the skid is straight behind, round a corner it
       goes round the corner, and it never sweeps across ground the horse did
       not cross - a log, or the rope of a build site. (Before this it swung
       about its own heel like a cart on an axle: fifteen metres of straight
       going to come into line after a tight turn, and it stopped beside the
       stack forty-four degrees askew with its heel lying in the timber.) */
    const W = c.wake || (c.wake = []);
    if(!W.length) for(let q=HORSE.trail; q>=0; q-=0.25) W.push({x:c.x-fx*q, z:c.z-fz*q});                // new, or put down afresh: as if it had walked straight to where it stands
    const wl = W[W.length-1]; if(Math.hypot(c.x-wl.x, c.z-wl.z) > 0.2){ W.push({x:c.x, z:c.z}); if(W.length > 80) W.shift(); }
    if(d > HORSE.chain){ c.sx = hx-dx/d*HORSE.chain; c.sz = hz-dz/d*HORSE.chain; }
    { let need = HORSE.trail, qx = c.x, qz = c.z, i = W.length-1, px = c.x, pz = c.z;
      for(; i>=0; i--){ const l = Math.hypot(W[i].x-px, W[i].z-pz); if(l >= need && l > 0){ qx = px+(W[i].x-px)*need/l; qz = pz+(W[i].z-pz)*need/l; need = 0; break; } need -= l; px = qx = W[i].x; pz = qz = W[i].z; }
      if(Math.hypot(c.sx-qx, c.sz-qz) > 0.6){ const want = Math.atan2(c.sx-qx, c.sz-qz); let da = (want-c.syaw+Math.PI)%(Math.PI*2); if(da < 0) da += Math.PI*2; c.syaw += (da-Math.PI)*Math.min(1, dt*6); } }
    const sy = surfH(c.sx, c.sz), ry = surfH(c.sx-Math.sin(c.syaw)*HORSE.skid, c.sz-Math.cos(c.syaw)*HORSE.skid);
    c.skid.position.set(c.sx, sy, c.sz); c.skid.rotation.set(-Math.atan2(sy-ry, HORSE.skid), c.syaw, 0); c.logM.visible = !!c.load;
    const amt = clamp(c.v/HORSE.walk, 0, 1), s1 = Math.sin(c.ph)*amt;
    c.g.position.set(c.x, c.y+Math.abs(Math.sin(c.ph*2))*0.012*amt*c.sc, c.z); c.g.rotation.y = c.yaw;
    c.legs[0].rotation.x = s1*0.38; c.legs[3].rotation.x = s1*0.34; c.legs[1].rotation.x = -s1*0.38; c.legs[2].rotation.x = -s1*0.34;        // a walk: each foreleg with the opposite hind
    c.nod += ((c.state === 'graze' ? 1 : c.dip)-c.nod)*Math.min(1, dt*1.6);
    c.headG.rotation.set(0.12+0.22*amt*(c.load ? 1 : 0.4)+Math.sin(c.ph*2)*0.05*amt+1.05*c.nod, c.hY*(1-c.nod), 0);                           // head down into the collar when it pulls, and nodding with the stride
    c.tailG.rotation.set(0.1+0.1*amt, 0, Math.sin(now*0.0021+c.seed)*0.22*(Math.sin(now*0.0007+c.seed*3) > 0.2 ? 1 : 0.15));                  // the tail swishes now and then
    // the draw chain, from the singletree's ring down to the ring on the skid
    const ax = hx, ay = c.y+0.74*c.sc, az = hz, bx = c.sx, by = sy+0.2, bz = c.sz, L = Math.hypot(bx-ax, by-ay, bz-az) || 0.01;
    c.chain.position.set(ax, ay, az); c.chain.scale.set(1, 1, L); c.chain.lookAt(_hv.set(bx, by, bz));
  }
  // ---- the same model behind the library's three functions
  const make = seed => addHorse({x:0, z:0, seed:seed || 1});
  const geos = () => horseGeos();
  const build = seed => { const c = make(seed); c.yaw = c.syaw = 0; c.wake = null; c.sx = 0; c.sz = -(HORSE.hitch*c.sc+HORSE.chain); c.extra = [c.skid, c.chain]; for(const r of [c.g, ...c.extra]) r.traverse(o => { if(o.isMesh) o.castShadow = true; }); pose(c, 'stand', 0, 0); return c; };
  function pose(c, name, t, dt){
    const going = name === 'walk' || name === 'haul' || name === 'pull', bare = name === 'bare' || name === 'graze', rigged = name === 'haul' || name === 'pull';
    c.state = name === 'graze' ? 'graze' : 'stand'; c.load = name === 'haul' ? 1 : 0; c.v += ((going ? HORSE.walk : 0)-c.v)*Math.min(1, dt*4); c.ph += c.v*dt*2.6;
    c.hY += ((name === 'stand' || name === 'bare' ? Math.sin(t*0.6+c.seed)*0.35 : 0)-c.hY)*Math.min(1, dt*2);
    c.harness.visible = !bare; c.headM.geometry = bare ? horseGeos().headBare : horseGeos().head; c.skid.visible = c.chain.visible = rigged;
    poseHorse(c, dt, t*1000);
  }
  return {geos, build, pose};
})();
function draftHorseGeos(...a){ return DRAFTHORSE.geos(...a); }
function buildDraftHorse(seed){ return DRAFTHORSE.build(seed); }
function poseDraftHorse(m, pose, t, dt){ DRAFTHORSE.pose(m, pose, t, dt); }
