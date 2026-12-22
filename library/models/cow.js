// ===== MODEL: cow =====
// Milk cow: a dairy cow of the homestead kind, with natural coats from black through browns to spotted and greys. Size: 2.55 m (8.4 ft) nose to rump, 1.34 m (4.4 ft) at the withers, 0.66 m (2.2 ft) across. Meshes: 12. Triangles: 1,924 (polled) to 1,954 (horned).
// Pivots: pv (middle of the body, for pitch, lean, lying down and rolling over), neck (base of the neck, deep in the chest), head (poll, top of the head), tail (tail head),
//         legs[0..3] = FL, FR, HL, HR, each {up, lo}: up at the shoulder or hip, lo at the knee (front) or hock (hind).
// Poses: stand, graze, walk, run, eat, drink, lie (lying down, chewing the cud), sleep, milk, dead. Lying down goes front end first and getting up goes hind end first, as cows do.
// Extra groups: none.
const COW = {
  WITHERS:1.34, LENGTH:2.55, WIDTH:0.66,                                     // m
  BODY_Y:0.95, NECK:[0, 1.0, 0.6], POLL:[0, 0.32, 0.72], FACE:0.95,          // pv height; neck pivot in the body; poll in the neck; the face's tilt below the neck line (rad)
  MOUTH:[0, -0.11, 0.47],                                                    // the lips, in the face's own frame (z along the face)
  SHOULDER:[0.19, 1.0, 0.52], HIP:[0.19, 1.05, -0.6], KNEE:[0, -0.58, 0], HOCK:[0, -0.55, -0.1], TAIL:[0, 1.3, -0.92],
  WALK:1.1, RUN:4.5,                                                         // m/s the walk and run are drawn for
  REACH:{graze:0.02, eat:0.85, drink:0.5},                                   // m: lip height for each feeding pose; set m.reach to override (e.g. a trough or manger of another height)
  DROP:[0.58, 0.6],                                                          // m: how far the front and hind end come down when lying
  DEAD_Y:0.31, SLEEP:[0.25, 2.3, -0.25, 0.55],                                 // pv height dead; sleeping neck x, neck y, head x, head z (head laid back along her left side)                                                               // m: pv height when lying dead on her side
  UDDER:[0, 0.44, -0.47],                                                    // m: the teats' tips, in the cow's own space
  PAIL:[0, 0, -0.42],                                                        // m: where a milking pail stands, under the udder
  MILKER:{x:-0.66, z:-0.36, yaw:Math.PI/2},                                  // the milker's stool: on the cow's right side, facing her (+x)
  COATS:['black', 'dark brown', 'red brown', 'fawn', 'black and white', 'brown and white', 'grey', 'blue roan']
};
COW.cache = {};
function cowGeos(coat, pattern, horns){
  const key = coat+'_'+pattern+'_'+(horns ? 1 : 0); if(COW.cache[key]) return COW.cache[key];
  const S = a => a.map(col), rr = mulberry(9001+coat*131+pattern*17+(horns ? 7 : 0));
  // ---- the coats ----
  const C = [
    {base:['#211f1e', '#282524', '#1b1918', '#2e2b29'], head:null, leg:null, nose:['#1a1717'], ring:null, udder:['#5b4846', '#544240']},                                   // black
    {base:['#4b3123', '#53382a', '#43291d', '#5b3e2d'], head:['#3c271c', '#432c20'], leg:['#3c271c', '#352318'], nose:['#1e1918'], ring:['#c9b9a2', '#bfae96'], udder:['#7a5f58', '#70574f']},   // dark brown
    {base:['#7c4529', '#864b2d', '#723f25', '#8f5335'], head:null, leg:['#6c3c23', '#653720'], nose:['#c48d83', '#b9837a'], ring:null, udder:['#c99590', '#bf8b86']},       // red brown
    {base:['#a97b4e', '#9f7348', '#b38556', '#a47750'], head:['#8a6443', '#7f5b3c'], leg:['#7b5a3c', '#70523a'], nose:['#211c1a'], ring:['#eadfc8', '#e2d5bc'], udder:['#d6a8a0', '#cc9e96']},    // fawn
    {base:['#1f1d1c', '#272423', '#1a1817'], white:['#ebe8e1', '#e2dfd7', '#f1eee8'], nose:['#d6a49c', '#cc9a92'], udder:['#e0b2ab', '#d8a9a2']},                      // black and white
    {base:['#7a4428', '#84492c', '#6f3d24'], white:['#ebe6dc', '#e2ddd2', '#f0ece4'], nose:['#d4a198', '#ca978f'], udder:['#e0b2ab', '#d8a9a2']},                      // brown and white
    {base:['#8a8a86', '#939390', '#80807c', '#9a9995'], head:['#6e6c68', '#77746f'], leg:['#5f5d5a', '#686662'], nose:['#232120'], ring:['#d3cfc6'], udder:['#8b7672', '#836e6a']},  // grey
    {base:['#9a9893', '#7d7b77', '#b4b2ac', '#5e5c59', '#8c8a85', '#cfcdc7', '#45423f'], head:['#2f2c2b', '#3d3a38', '#5b5956'], leg:['#2b2827', '#3a3735'], nose:['#1d1b1a'], ring:null, udder:['#7b6b68']}   // blue roan
  ][coat];
  const B = S(C.base), HD = C.head ? S(C.head) : B, LG = C.leg ? S(C.leg) : HD === B ? B : B, W = C.white ? S(C.white) : null;
  const NOSE = S(C.nose), RING = C.ring ? S(C.ring) : null, UDD = S(C.udder), HOOF = S(['#2e2925', '#3a332d', '#26221f']), HORN = S(['#d8ccb0', '#cbbd9e', '#bcae90']), HTIP = S(['#3a342e']);
  const EYE = S(['#120f0e']), PINK = S(['#d9a5a0']), DARK = S(['#141212']);
  // ---- the spots: soft blobs placed in the cow's own space, so the patches run on across body, legs, neck and head ----
  const blobs = [];
  if(W){ const n = 7+((rr()*4)|0);
    for(let i=0;i<n;i++) blobs.push({x:(rr()-0.5)*0.9, y:0.75+rr()*0.65, z:-1.0+rr()*2.6, r:0.22+rr()*0.24, sx:0.7+rr()*0.6}); }
  const spot = p => { for(const b of blobs){ const dx = (p.x-b.x)/b.sx, dy = p.y-b.y, dz = p.z-b.z; if(dx*dx+dy*dy+dz*dz < b.r*b.r) return true; } return false; };
  const blaze = W ? rr() < 0.7 : false, whiteFace = W ? rr() < 0.3 : false;
  const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
  const V = new THREE.Vector3();
  // merge: each part [geometry, matrix, colour set or pick(p local, q cow-space)]; frame is the matrix from this mesh's space to the cow's standing space (for the spots)
  const merge = (parts, frame) => {
    const pos = [], cl = [];
    for(const [g0, m, pick] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const P = g.attributes.position;
      for(let i=0;i<P.count;i+=3){
        let set = pick;
        if(typeof pick === 'function'){ const p = {x:(P.getX(i)+P.getX(i+1)+P.getX(i+2))/3, y:(P.getY(i)+P.getY(i+1)+P.getY(i+2))/3, z:(P.getZ(i)+P.getZ(i+1)+P.getZ(i+2))/3};
          V.set(p.x, p.y, p.z).applyMatrix4(frame); set = pick(p, {x:V.x, y:V.y, z:V.z}); }
        const c = set[(rr()*set.length)|0];
        for(let k=0;k<3;k++){ pos.push(P.getX(i+k), P.getY(i+k), P.getZ(i+k)); cl.push(c.r, c.g, c.b); }
      }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); out.userData.shared = true; return out;
  };
  const ico = (r, d) => new THREE.IcosahedronGeometry(r, d), box = (a, b, c) => new THREE.BoxGeometry(a, b, c), cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n);
  // coat paint: spotted coats are white below the belly line, on the lower legs and where no patch falls; plain coats use their body, head and leg shades
  const coatAt = (q, part) => {
    if(W){ if(part === 'lower' || q.y < 0.7) return W; return spot(q) ? B : W; }
    return part === 'head' ? HD : part === 'lower' ? LG : B;
  };
  const N = COW.NECK, PO = COW.POLL, SH = COW.SHOULDER, HP = COW.HIP;
  const fNeck = new THREE.Matrix4().makeTranslation(N[0], N[1], N[2]), fHead = fNeck.clone().multiply(new THREE.Matrix4().makeTranslation(PO[0], PO[1], PO[2]));
  const fFace = new THREE.Matrix4().makeRotationX(COW.FACE);                           // the face's own frame inside the head group: z runs down the face to the muzzle
  const F = (x, y, z, rx, ry, rz, sx, sy, sz) => fFace.clone().multiply(M4(x, y, z, rx, ry, rz, sx, sy, sz));
  const out = {};
  // ---- body: origin on the ground under the middle, facing +z ----
  out.body = merge([
    [ico(0.3, 1), M4(0, 0.98, -0.02, 0, 0, 0, 1.05, 1.08, 2.55), q => coatAt(q)],                      // barrel
    [ico(0.3, 1), M4(0, 1.0, 0.47, 0, 0, 0, 1.0, 1.12, 1.15), q => coatAt(q)],                         // forequarters
    [ico(0.3, 1), M4(0, 1.07, -0.56, 0, 0, 0, 1.08, 0.92, 1.15), q => coatAt(q)],                      // rump
    [ico(0.26, 1), M4(0, 0.86, -0.06, 0, 0, 0, 1.15, 0.8, 2.15), q => coatAt(q)],                      // the deep belly
    [ico(0.15, 1), M4(0, 0.82, 0.74, 0, 0, 0, 1.1, 1.15, 0.9), q => coatAt(q)],                        // brisket
    [ico(0.08, 0), M4(0.245, 1.27, -0.38), q => coatAt(q)], [ico(0.08, 0), M4(-0.245, 1.27, -0.38), q => coatAt(q)],   // hip bones (hooks)
    [ico(0.065, 0), M4(0.1, 1.27, -0.88), q => coatAt(q)], [ico(0.065, 0), M4(-0.1, 1.27, -0.88), q => coatAt(q)],     // pin bones
    [ico(0.075, 0), M4(0, 1.32, -0.84), q => coatAt(q)],                                               // tail head
    [ico(0.12, 1), M4(0, 1.3, 0.44, 0, 0, 0, 1.0, 0.6, 1.6), q => coatAt(q)],                          // withers
    [ico(0.14, 1), M4(0, 0.62, -0.47, 0, 0, 0, 1.1, 0.85, 1.25), UDD],                                  // udder
    ...[[0.055, -0.4], [-0.055, -0.4], [0.055, -0.55], [-0.055, -0.55]].map(([x, z]) => [cyl(0.02, 0.016, 0.08, 5), M4(x, 0.48, z), UDD])   // teats
  ], new THREE.Matrix4());
  // ---- neck: origin at the base of the neck, deep in the chest ----
  out.neck = merge([
    [ico(0.22, 1), M4(0, 0.13, 0.34, -0.34, 0, 0, 0.78, 0.95, 1.72), (p, q) => coatAt(q)]                        // a deep neck, with the dewlap folded into its underside
  ], fNeck);
  // ---- head: origin at the poll ----
  const faceCol = (p, q) => {
    if(W){ if(whiteFace) return W; if(blaze && Math.abs(p.x) < 0.055 && p.y > -0.02) return W; return spot(q) || q.y > 0.9 ? B : W; }
    return HD;
  };
  const headParts = shut => {
    const parts = [
      [ico(0.12, 1), F(0, 0, 0.04, 0, 0, 0, 1.3, 1.05, 1.1), faceCol],                                // skull, broad across the brow
      [cyl(0.085, 0.115, 0.34, 7), F(0, -0.015, 0.22, Math.PI/2, 0, 0, 1, 1, 0.8), faceCol],          // the long face
      [box(0.2, 0.14, 0.13), F(0, -0.03, 0.4), RING || faceCol],                                       // muzzle, a pale ring round the nose on some coats
      [box(0.17, 0.1, 0.03), F(0, -0.02, 0.47), NOSE],
      [box(0.035, 0.03, 0.012), F(0.048, 0.0, 0.487), DARK], [box(0.035, 0.03, 0.012), F(-0.048, 0.0, 0.487), DARK],   // nostrils
      [box(0.13, 0.06, 0.25), F(0, -0.1, 0.31), faceCol],                                      // lower jaw
      [box(0.03, 0.032, 0.03), F(0.142, 0.035, 0.06), shut ? faceCol : EYE], [box(0.03, 0.032, 0.03), F(-0.142, 0.035, 0.06), shut ? faceCol : EYE],
      [box(0.14, 0.032, 0.085), F(0.19, 0.05, -0.04, 0, 0, 0.3), (p, q) => p.y < 0.035 ? PINK : faceCol(p, q)],       // ears, out to the sides, pink inside
      [box(0.14, 0.032, 0.085), F(-0.19, 0.05, -0.04, 0, 0, -0.3), (p, q) => p.y < 0.035 ? PINK : faceCol(p, q)],
      [ico(0.065, 0), F(0, 0.07, -0.07), faceCol]                                                      // poll
    ];
    if(shut) parts.push([box(0.034, 0.008, 0.032), F(0.143, 0.03, 0.06), DARK], [box(0.034, 0.008, 0.032), F(-0.143, 0.03, 0.06), DARK]);   // closed lids
    if(horns) for(const s of [1, -1]) parts.push([new THREE.ConeGeometry(0.03, 0.17, 5), F(s*0.2, 0.08, -0.06, 0.5, 0, -s*1.05), (p) => Math.abs(p.x) > 0.27 ? HTIP : HORN]);
    return parts;
  };
  out.head = merge(headParts(false), fHead); out.headShut = merge(headParts(true), fHead);
  // ---- legs: origin at the shoulder or hip, and at the knee or hock for the lower legs ----
  const fFU = new THREE.Matrix4().makeTranslation(SH[0], SH[1], SH[2]), fFL = fFU.clone().multiply(new THREE.Matrix4().makeTranslation(...COW.KNEE));
  const fHU = new THREE.Matrix4().makeTranslation(HP[0], HP[1], HP[2]), fHL = fHU.clone().multiply(new THREE.Matrix4().makeTranslation(...COW.HOCK));
  out.legFU = merge([[ico(0.14, 1), M4(0, -0.06, 0, 0, 0, 0, 0.85, 1.4, 1.1), (p, q) => coatAt(q)], [cyl(0.115, 0.07, 0.46, 6), M4(0, -0.32, 0.01), (p, q) => coatAt(q)]], fFU);
  out.legFL = merge([[ico(0.075, 0), M4(0, 0, 0), (p, q) => coatAt(q, 'lower')], [cyl(0.058, 0.05, 0.3, 6), M4(0, -0.18, 0), (p, q) => coatAt(q, 'lower')],
                     [ico(0.062, 0), M4(0, -0.33, 0.005), (p, q) => coatAt(q, 'lower')], [box(0.058, 0.075, 0.12), M4(0.032, -0.3825, 0.02), HOOF], [box(0.058, 0.075, 0.12), M4(-0.032, -0.3825, 0.02), HOOF]], fFL);
  out.legHU = merge([[ico(0.17, 1), M4(0, -0.12, -0.02, 0, 0, 0, 0.75, 1.5, 1.25), (p, q) => coatAt(q)], [cyl(0.105, 0.065, 0.42, 6), M4(0, -0.34, -0.06, 0.18), (p, q) => coatAt(q)],
                     [ico(0.07, 0), M4(0, -0.55, -0.11), (p, q) => coatAt(q, 'lower')]], fHU);
  out.legHL = merge([[cyl(0.058, 0.05, 0.4, 6), M4(0, -0.24, 0.02, -0.08), (p, q) => coatAt(q, 'lower')], [ico(0.062, 0), M4(0, -0.41, 0.035), (p, q) => coatAt(q, 'lower')],
                     [box(0.058, 0.075, 0.12), M4(0.032, -0.4625, 0.06), HOOF], [box(0.058, 0.075, 0.12), M4(-0.032, -0.4625, 0.06), HOOF]], fHL);
  // ---- tail: origin at the tail head; hangs to the hocks, with a long switch ----
  const SW = W ? W : coat === 3 || coat === 2 ? S(['#2b211b', '#33271f']) : coat === 6 ? S(['#3a3836', '#2f2d2b']) : B;
  out.tail = merge([[cyl(0.03, 0.018, 0.7, 5), M4(0, -0.36, -0.04, 0.06), (p, q) => W ? coatAt(q) : B], [ico(0.05, 1), M4(0, -0.76, -0.06, 0, 0, 0, 0.8, 2.8, 0.8), SW]],
                   new THREE.Matrix4().makeTranslation(...COW.TAIL));
  return COW.cache[key] = out;
}
// seed picks the coat (seed mod 8, see COW.COATS) unless coat is given; the seed also picks the spot pattern and whether she is horned (about 40%)
function buildCow(seed, coat){
  const rr = mulberry(seed*7+3), C = COW, n = C.COATS.length;
  coat = coat === undefined ? ((seed % n)+n) % n : coat;
  const pattern = coat === 4 || coat === 5 ? (rr()*4)|0 : 0, horns = rr() < 0.4, geo = cowGeos(coat, pattern, horns);
  const g = new THREE.Group(), pv = new THREE.Group(), rig = new THREE.Group();
  const mk = (ge, p, x, y, z) => { const me = new THREE.Mesh(ge, chickMat); me.castShadow = true; me.position.set(x || 0, y || 0, z || 0); p.add(me); return me; };
  const grp = (p, a) => { const q = new THREE.Group(); q.position.set(a[0], a[1], a[2]); p.add(q); return q; };
  pv.position.set(0, C.BODY_Y, 0); rig.position.set(0, -C.BODY_Y, 0); pv.add(rig); g.add(pv);
  mk(geo.body, rig);
  const neck = grp(rig, C.NECK), head = grp(neck, C.POLL), tail = grp(rig, C.TAIL);
  mk(geo.neck, neck); const headMesh = mk(geo.head, head); mk(geo.tail, tail);
  const legs = [];
  for(const [front, sx] of [[1, 1], [1, -1], [0, 1], [0, -1]]){
    const a = front ? C.SHOULDER : C.HIP, up = grp(rig, [sx*a[0], a[1], a[2]]), lo = grp(up, front ? C.KNEE : C.HOCK);
    mk(front ? geo.legFU : geo.legHU, up); mk(front ? geo.legFL : geo.legHL, lo); legs.push({up, lo});
  }
  for(const q of [neck, head, tail, pv]) q.rotation.order = 'YXZ';
  return {g, pv, rig, neck, head, headMesh, tail, legs, geo, seed, coat, coatName:C.COATS[coat], horns, reach:null,
          k:{f:0, h:0, d:0, v:0, ph:0, nx:0, ny:0, hx:0, hz:0, tx:0, tz:0, last:''}};
}
function poseCow(m, pose, t, dt){
  const C = COW, k = m.k, L = m.legs, sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x*x*(3-2*x), mix = (a, b, u) => a+(b-a)*u;
  const ease = (v, to, r) => v+(to-v)*Math.min(1, dt*r), TAU = Math.PI*2;
  dt = Math.min(dt, 0.1);
  if(k.last !== pose){ k.last = pose; k.st = 0; } k.st += dt;
  // ---- lying down and getting up: the front end goes down first, the hind end comes up first ----
  const down = pose === 'lie' || pose === 'sleep', dead = pose === 'dead', R = 0.85;
  if(down && !dead){ k.f = Math.min(1, k.f+dt*R); if(k.f > 0.7) k.h = Math.min(1, k.h+dt*R); }
  else { k.h = Math.max(0, k.h-dt*R); if(k.h < 0.3) k.f = Math.max(0, k.f-dt*R); }
  k.d = dead ? Math.min(1, k.d+dt*0.75) : Math.max(0, k.d-dt*0.75);
  const f = sm(k.f), h = sm(k.h), d = sm(k.d), lie = Math.min(f, h);
  // ---- gait ----
  const vT = pose === 'walk' ? C.WALK : pose === 'run' ? C.RUN : 0; k.v = ease(k.v, vT, 2.5);
  const a = Math.min(1, k.v/C.WALK)*(1-d), w = sm((k.v-C.WALK)/(C.RUN-C.WALK)), freq = mix(1.0, 1.72, w);
  k.ph = (k.ph+dt*freq*(k.v > 0.02 ? 1 : 0)) % 1;
  const beta = mix(0.65, 0.42, w), A = mix(0.36, 0.55, w), KB = mix(0.95, 1.15, w);
  const OFF_W = [0.25, 0.75, 0, 0.5], OFF_R = [0.5, 0.6, 0, 0.1];
  const gait = [];
  for(let i=0;i<4;i++){ const u = ((k.ph+mix(OFF_W[i], OFF_R[i], w)) % 1+1) % 1;
    if(u < beta) gait.push([-A+2*A*u/beta, 0]); else { const s = (u-beta)/(1-beta); gait.push([A-2*A*sm(s), Math.sin(Math.PI*s)*KB]); } }
  // ---- body ----
  const FD = C.DROP[0]*f, HD = C.DROP[1]*h, pitch = Math.atan2(FD-HD, 1.12);
  let py = C.BODY_Y-(FD+HD)/2, px = pitch, pz = 0.1*lie;
  py -= a*(1-w)*0.018*(1-Math.cos(TAU*2*k.ph))/2+a*w*0.07*Math.abs(Math.sin(TAU*k.ph+0.6));
  px += a*w*0.07*Math.sin(TAU*k.ph);
  // dying: the knees buckle, she sinks and rolls onto her left side
  const buckle = Math.sin(Math.PI*Math.min(1, k.d*1.6))*(1-d);
  py = mix(py-0.25*buckle, C.DEAD_Y, d); pz = mix(pz, -1.5, d); px = mix(px, 0.03, d);
  m.pv.position.y = py; m.pv.rotation.set(px, 0, pz);
  // ---- legs: [upper, lower] for FL, FR, HL, HR ----
  const LIE = [[-0.8, 2.45], [-0.72, 2.4], [0.75, -2.35], [0.7, -2.3]], DEAD = [[-0.45, 0.55], [-0.15, 0.3], [0.25, -0.45], [0.5, -0.25]];
  let shuffle = [0, 0, 0, 0], stance = [0, 0, 0, 0];
  if(pose === 'graze'){ stance = [-0.07, 0.1, 0.04, -0.05]; const c = t % 7; for(const [i, t0] of [[0, 0.4], [1, 3.8], [3, 5.2]]){ const s = (c-t0)/0.7; if(s > 0 && s < 1) shuffle[i] = Math.sin(Math.PI*s); } }
  if(pose === 'milk') stance = [0, 0, -0.03, 0.17];                         // right hind stepped back to open the udder to the milker
  if(pose === 'eat' || pose === 'drink') stance = [-0.04, 0.03, 0, 0];
  for(let i=0;i<4;i++){
    const front = i < 2, lieAmt = front ? f : h, g0 = gait[i], st = k['s'+i] = ease(k['s'+i] || 0, stance[i], 3);
    let up = g0[0]*a+st-shuffle[i]*0.12-(front ? 0 : 0) , lo = (front ? 1 : -0.45)*g0[1]*a+(front ? 0.55 : -0.4)*shuffle[i];
    up -= pitch*(1-lieAmt);                                                 // a standing leg stays upright while the other end goes down
    up = mix(up, LIE[i][0], lieAmt); lo = mix(lo, LIE[i][1], lieAmt);
    up += (front ? -0.35 : 0.3)*buckle; lo += (front ? 1.0 : -0.8)*buckle;
    up = mix(up, DEAD[i][0], d); lo = mix(lo, DEAD[i][1], d);
    L[i].up.rotation.set(up, 0, (i === 2 || i === 3 ? 1 : 0)*(i === 2 ? 0.0 : -0.0)+(front ? 0 : (i === 2 ? 0.12 : -0.08)*lie));
    L[i].lo.rotation.set(lo, 0, 0);
  }
  // ---- neck and head: aim the lips at a height for graze, eat and drink ----
  const lipY = nx => {                                                       // lip height for a neck angle, the head turned back by half of it (standing, level body)
    const hx = -0.42*nx, rot = (y, z, r) => [y*Math.cos(r)-z*Math.sin(r), y*Math.sin(r)+z*Math.cos(r)];
    const P = rot(C.POLL[1], C.POLL[2], nx), M0 = rot(C.MOUTH[1], C.MOUTH[2], C.FACE), Mh = rot(M0[0], M0[1], nx+hx);
    return C.NECK[1]+P[0]+Mh[0];
  };
  const aim = y => { if(k.aimY === y) return k.aimN; let lo = -0.4, hi = 1.5; for(let i=0;i<24;i++){ const md = (lo+hi)/2; if(lipY(md) > y) lo = md; else hi = md; } k.aimY = y; return k.aimN = (lo+hi)/2; };
  let nx = 0, ny = 0, hx = 0, hz = 0, hy = 0, chew = 0;
  const reach = m.reach !== null && m.reach !== undefined ? m.reach : C.REACH[pose];
  if(pose === 'graze'){ nx = aim(reach); hx = -0.42*nx; ny = Math.sin(t*0.45)*0.16; const c = t % 1.9; hx += c < 0.25 ? -0.09*Math.sin(Math.PI*c/0.25) : 0; }   // a sweep across the grass, a tug every bite
  else if(pose === 'eat' || pose === 'drink'){ nx = aim(reach); hx = -0.42*nx; chew = pose === 'eat' ? 1 : 0; if(pose === 'drink') hx += 0.025*Math.sin(t*TAU*0.8); }
  else if(pose === 'walk'){ nx = 0.14+0.04*Math.sin(TAU*2*k.ph); hx = 0.04; }
  else if(pose === 'run'){ nx = 0.1; hx = -0.4; }
  else if(pose === 'milk'){ nx = 0.32; hx = 0.05; chew = 1; }
  else if(pose === 'lie'){ nx = -0.12; hx = 0.05; chew = lie; ny = 0.08*Math.sin(t*0.3); }
  else if(pose === 'sleep'){ const s = sm((k.st-1.2)/2.2)*lie; nx = mix(-0.12, COW.SLEEP[0], s); ny = mix(0, COW.SLEEP[1], s); hx = mix(0.05, COW.SLEEP[2], s); hz = mix(0, COW.SLEEP[3], s); }
  else if(pose === 'stand'){ ny = Math.sin(t*0.31)*0.25*Math.max(0, Math.sin(t*0.13)); }
  if(chew){ hz += 0.045*Math.sin(t*TAU*1.15)*chew; hy = 0.035*Math.sin(t*TAU*1.15+1.2)*chew; }        // chewing: the jaw grinds side to side
  const r = pose === 'graze' || pose === 'eat' || pose === 'drink' ? 2.2 : 3;
  k.nx = ease(k.nx, nx, r); k.ny = ease(k.ny, ny, r); k.hx = ease(k.hx, hx, r*1.3); k.hz = ease(k.hz, hz, r*2);
  m.neck.rotation.set(mix(k.nx-0.9*pitch, 0.1, d),                    // the head stays level while one end of her is down
                      mix(k.ny, 0.1, d), 0);
  m.head.rotation.set(mix(k.hx, -0.75, d), mix(hy, 0, d), mix(k.hz, 0, d));
  m.headMesh.geometry = (pose === 'sleep' && k.st > 3.0 && lie > 0.95) || k.d > 0.6 ? m.geo.headShut : m.geo.head;
  // ---- tail: swishes at flies, lifts when running, lies along the ground when she lies down ----
  const flick = Math.pow(Math.max(0, Math.sin(t*0.53+m.seed)), 6);
  let tx = 0.04+0.85*w*a, tz = Math.sin(t*TAU*0.4)*(0.08+0.4*flick)+0.12*a*(1-w)*Math.sin(TAU*k.ph);
  if(pose === 'milk') tz = Math.sin(t*TAU*0.55)*(0.18+0.3*flick);
  tx = mix(tx, 0.45, lie); tz = mix(tz, 0.55+0.06*Math.sin(t*0.7), lie);
  tx = mix(tx, 0.7, d); tz = mix(tz, 0.25, d);
  k.tx = ease(k.tx, tx, 5); k.tz = ease(k.tz, tz, 6);
  m.tail.rotation.set(k.tx, 0, k.tz);
}
