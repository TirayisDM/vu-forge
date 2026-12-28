// ===== MODEL: waterWagon =====
// The water wagon: a four-wheeled wagon with a big iron-hooped wooden drum lying on it, a filling hatch with a lid, a float rod that shows how full it is, and a tap over a bucket step at the back. One horse pulls it between two shafts. Size: 4.6 m long with its shafts (15.1 ft; the wagon itself 2.6 m, 8.5 ft), 1.58 m wide (5.2 ft), 2.03 m to the hatch (6.7 ft), 2.5 m to the float when full. Meshes: 8 (7 drawn, 8 with the tap running). Triangles: 2,724.
// Pivots: rear (rear wheels, rotation.x rolls), steer (front axle on its kingpin, rotation.y), front (front wheels, inside steer), shafts (inside steer, rotation.x: 0 up at the horse, SHAFT_REST tips on the ground), lid (hatch lid, rotation.z), float (rod, slides on y), stream (water from the tap).
// Poses: parked, haul, filling, tap, state. Extra groups: none. The horse stands HITCH metres ahead of the front axle; hook is where a bucket hangs.
const WATERWAGON = {
  REAR:-0.75, FRONT:0.65, BASE:1.4, RW:0.5, FW:0.38, TRACK:0.72,                // axle places along z, distance between them, wheel radii, half the track, m
  DRUM:{y:1.42, z:-0.1, len:1.7, r:0.5, end:0.44},                             // middle of the drum, length, radius at the belly and at the ends, m
  HITCH:2.0,                                                                   // the horse's origin this far ahead of the front axle, same heading as the shafts
  SHAFT_REST:0.375, MAXSTEER:0.7,                                              // rad: shafts dropped; the sharpest turn of the front axle
  TAP:[0, 0.98, -1.2], STEP:0.52,                                              // the spout, and the top of the bucket step under it (wagon frame)
  HOOK:[-0.5, 0.86, -1.33],                                                    // a bucket hangs here by its handle
  FLOAT:0.52,                                                                  // rise of the float rod from empty to full, m
  BUCKETS:60,                                                                  // what a drum this size holds, in buckets of 15.6 litres (about 940 litres)
  FILL_HOURS:1, MAX_SLOPE:10,                                                  // game hours to fill; steepest ground it should cross, degrees
  // the wagon trailing its horse. K and R are the front and rear axle points [x, z] on the ground; the horse is at x, z. Returns where the wagon goes and how it steers
  follow(K, R, x, z){ const pull = (p, qx, qz, l) => { const dx = p[0]-qx, dz = p[1]-qz, d = Math.hypot(dx, dz) || 1; return [qx+dx/d*l, qz+dz/d*l]; }, W = WATERWAGON, k = pull(K, x, z, W.HITCH), r = pull(R, k[0], k[1], W.BASE);
    const yaw = Math.atan2(k[0]-r[0], k[1]-r[1]), ahead = Math.atan2(x-k[0], z-k[1]), mid = -W.REAR/W.BASE; let steer = ahead-yaw; steer = Math.atan2(Math.sin(steer), Math.cos(steer));
    return {K:k, R:r, x:r[0]+(k[0]-r[0])*mid, z:r[1]+(k[1]-r[1])*mid, yaw, steer, horseYaw:ahead}; },
  cache:{}
};
function waterWagonGeos(v){
  if(WATERWAGON.cache[v]) return WATERWAGON.cache[v];
  const W = WATERWAGON, D = W.DRUM, S = a => a.map(col), rr = mulberry(8123+v*97), PI = Math.PI;
  const FRAME = S([['#7d5f3d', '#8a6a45', '#735636'], ['#8c8579', '#7f786d', '#989184'], ['#6b4a30', '#77543a', '#604128']][v]), DARK = FRAME.map(c => c.clone().multiplyScalar(0.7));
  const OAK = S([['#a37c4e', '#96713f', '#ad8658', '#8c6839'], ['#94836a', '#87775f', '#a08f75', '#7b6c55'], ['#8a5c38', '#7d5230', '#966742', '#704929']][v]), WET = OAK.map(c => c.clone().multiplyScalar(0.62));
  const IRON = S(['#4b4e52', '#55595d', '#424549']), HUB = S(['#3d3329', '#352c23']), BRASS = S(['#b8923f', '#a98436']), BLUE = S(['#3d8796', '#357a89', '#4794a2']), WATER = S(['#6fa3b5', '#86b6c6', '#5b8ea1', '#a5ccd8']), PIT = S(['#1f1a15']);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(V(x || 0, y || 0, z || 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), V(sx || 1, sy || 1, sz || 1));
  const merge = parts => { const pos = [], cl = [];
    for(const [g0, m, pick] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; if(m) g.applyMatrix4(m); const Q = g.attributes.position, one = pick.one ? pick.one[(rr()*pick.one.length)|0] : null;
      for(let i=0;i<Q.count;i+=3){ const set = typeof pick === 'function' ? pick((Q.getX(i)+Q.getX(i+1)+Q.getX(i+2))/3, (Q.getY(i)+Q.getY(i+1)+Q.getY(i+2))/3, (Q.getZ(i)+Q.getZ(i+1)+Q.getZ(i+2))/3) : pick, c = one || set[(rr()*set.length)|0];
        for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); } }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); out.computeVertexNormals(); out.userData.shared = true; return out; };
  const box = (a, b, c) => new THREE.BoxGeometry(a, b, c), cyl = (a, b, h, n, open) => new THREE.CylinderGeometry(a, b, h, n, 1, !!open), one = a => ({one:a});
  const strut = (a, b, r, n) => { const d = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); return [cyl(r, r, d.length(), n || 5), new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, V(1, 1, 1))]; };
  const out = {}, rAt = u => D.end+(D.r-D.end)*(1-u*u);                        // drum radius, u from -1 (back) to 1 (front)
  // ---- the bed: two long beams, cross bearers, chocks, and the drum lying along it ----
  const b = [];
  for(const s of [1, -1]){ b.push([box(0.11, 0.13, 2.25), M4(s*0.33, 0.87, -0.175), one(FRAME)], [box(0.09, 0.2, 0.12), M4(s*0.41, 1.02, 0.5, 0, 0, s*0.5), one(DARK)], [box(0.09, 0.2, 0.12), M4(s*0.41, 1.02, -0.7, 0, 0, s*0.5), one(DARK)]); }
  for(const z of [0.5, -0.1, -0.7]) b.push([box(0.96, 0.09, 0.14), M4(0, 0.95, z), one(FRAME)]);
  b.push([box(0.9, 0.12, 0.1), M4(0, 0.87, 0.93), one(FRAME)], [box(1.02, 0.1, 0.09), M4(0, 0.87, -1.27), one(FRAME)]);
  b.push([box(0.2, 0.3, 0.16), M4(0, 0.68, W.REAR), one(DARK)], [box(1.2, 0.12, 0.13), M4(0, 0.52, W.REAR), one(DARK)], [box(0.76, 0.14, 0.14), M4(0, 0.74, W.REAR), one(FRAME)], [cyl(0.2, 0.2, 0.04, 10), M4(0, 0.785, W.FRONT), IRON]);   // rear axle and bolster, the turning plate
  const N = 18, L = 6, prof = []; for(let i=0;i<=L;i++){ const u = -1+2*i/L; prof.push(new THREE.Vector2(rAt(u), u*D.len/2)); }
  const shade = Array.from({length:N}, () => OAK[(rr()*4)|0]), staves = new THREE.LatheGeometry(prof, N);
  b.push([staves, M4(0, D.y, D.z, PI/2), (x, y) => { const a = Math.atan2(x, D.y-y)/(2*PI)+0.5; const c = shade[Math.min(N-1, (a*N)|0)]; return y < D.y-0.4 ? [c.clone().multiplyScalar(0.7)] : [c]; }]);                                     // each stave its own shade
  for(const s of [1, -1]){ b.push([new THREE.RingGeometry(D.end-0.05, D.end, N), M4(0, D.y, D.z+s*D.len/2, 0, s > 0 ? 0 : PI), WET]);                                                                                    // boarded ends, set in from the rim
    for(let i=0;i<5;i++){ const x = -0.34+i*0.17; b.push([box(0.163, 2*Math.sqrt(0.425*0.425-x*x), 0.03), M4(x, D.y, D.z+s*(D.len/2-0.05)), one(OAK)]); } b.push([cyl(D.end-0.03, D.end-0.03, 0.01, N), M4(0, D.y, D.z+s*(D.len/2-0.065), PI/2), WET]); }
  for(const u of [-0.94, -0.58, -0.2, 0.2, 0.58, 0.94]) b.push([cyl(rAt(u)+0.012, rAt(u)+0.012, 0.055, N, true), M4(0, D.y, D.z+u*D.len/2, PI/2), IRON]);                                                                         // hoops
  for(const z of [0.33, -0.53]) for(const s of [1, -1]) b.push([...strut(V(s*0.43, 0.98, z), V(s*0.512, D.y, z), 0.014, 4), IRON]);                                                                                          // tie irons
  // hatch frame, float socket, tap, bucket step and hook
  b.push([box(0.42, 0.1, 0.05), M4(0, 1.95, D.z+0.2), one(FRAME)], [box(0.42, 0.1, 0.05), M4(0, 1.95, D.z-0.2), one(FRAME)], [box(0.05, 0.1, 0.36), M4(0.19, 1.95, D.z), one(FRAME)], [box(0.05, 0.1, 0.36), M4(-0.19, 1.95, D.z), one(FRAME)], [box(0.34, 0.02, 0.36), M4(0, 1.925, D.z), PIT]);
  b.push([cyl(0.045, 0.055, 0.1, 7), M4(0, 1.93, 0.4), BRASS]);
  const T = W.TAP; b.push([...strut(V(0, T[1]+0.07, -0.92), V(0, T[1]+0.07, T[2]-0.02), 0.032, 6), BRASS], [cyl(0.03, 0.024, 0.09, 6), M4(0, T[1]+0.035, T[2]), BRASS], [cyl(0.012, 0.012, 0.09, 5), M4(0, T[1]+0.14, T[2]+0.08), BRASS], [box(0.15, 0.022, 0.03), M4(0, T[1]+0.185, T[2]+0.08), one(DARK)]);
  b.push([box(0.5, 0.035, 0.36), M4(0, W.STEP-0.0175, T[2]-0.02), one(FRAME)]); for(const s of [1, -1]) b.push([...strut(V(s*0.23, W.STEP-0.01, T[2]-0.16), V(s*0.3, 0.84, -1.24), 0.014, 4), IRON], [...strut(V(s*0.23, W.STEP-0.01, T[2]+0.12), V(s*0.3, 0.84, -1.1), 0.014, 4), IRON]);
  b.push([box(0.1, 0.02, 0.02), M4(W.HOOK[0]+0.02, 0.85, -1.33), IRON], [box(0.02, 0.05, 0.02), M4(W.HOOK[0]-0.02, 0.87, -1.33), IRON]);
  out.body = merge(b);
  // ---- wheels: a pair on their axle ----
  const wheels = (R, n) => { const p = [[...strut(V(-W.TRACK-0.06, 0, 0), V(W.TRACK+0.06, 0, 0), 0.032, 6), IRON]];
    for(const s of [1, -1]){ p.push([new THREE.TorusGeometry(R-0.035, 0.035, 4, 16), M4(s*W.TRACK, 0, 0, 0, PI/2), (x, y, z) => Math.hypot(y, z) > R-0.03 ? IRON : DARK], [cyl(0.075, 0.075, 0.14, 8), M4(s*W.TRACK, 0, 0, 0, 0, PI/2), HUB]);
      for(let i=0;i<n;i++) p.push([box(0.034, (R-0.045)*2, 0.045), M4(s*W.TRACK, 0, 0, i*PI/n), FRAME]); } return merge(p); };
  out.rear = wheels(W.RW, 5); out.front = wheels(W.FW, 4);
  // ---- front axle: origin on the axle under the kingpin; shafts hinge just ahead of it ----
  out.steer = merge([[box(1.2, 0.11, 0.12), M4(0, 0.02, 0), one(DARK)], [box(0.7, 0.13, 0.13), M4(0, 0.31, 0), one(FRAME)], [cyl(0.05, 0.05, 0.36, 7), M4(0, 0.2, 0), IRON], [box(0.09, 0.26, 0.09), M4(0.28, 0.15, 0), one(DARK)], [box(0.09, 0.26, 0.09), M4(-0.28, 0.15, 0), one(DARK)],
    [box(0.07, 0.08, 0.26), M4(0.34, 0.06, 0.12), one(FRAME)], [box(0.07, 0.08, 0.26), M4(-0.34, 0.06, 0.12), one(FRAME)]]);
  const sh = [[box(0.76, 0.06, 0.07), M4(0, 0.0, 0.02), one(FRAME)], [box(0.8, 0.055, 0.06), M4(0, 0.18, 0.45), one(FRAME)]];
  for(const s of [1, -1]){ const P = [V(s*0.34, 0, 0), V(s*0.41, 0.26, 0.65), V(s*0.48, 0.52, 1.3), V(s*0.48, 0.6, 1.9), V(s*0.43, 0.6, 2.35)]; for(let i=0;i<4;i++) sh.push([...strut(P[i], P[i+1], 0.033-i*0.003, 6), one(FRAME)]); sh.push([...strut(P[4].clone().add(V(s*0.005, 0, -0.1)), P[4], 0.028, 6), IRON]); }
  out.shafts = merge(sh);
  out.lid = merge([[box(0.21, 0.035, 0.46), M4(0.112, 0.0175, 0), one(FRAME)], [box(0.21, 0.035, 0.46), M4(0.33, 0.0175, 0), one(FRAME)], [box(0.4, 0.02, 0.05), M4(0.22, 0.04, 0.13), IRON], [box(0.4, 0.02, 0.05), M4(0.22, 0.04, -0.13), IRON]]);
  out.float = merge([[cyl(0.012, 0.012, 0.62, 5), M4(0, -0.23, 0), FRAME], [new THREE.IcosahedronGeometry(0.06, 1), M4(0, 0.1, 0), BLUE]]);                                                       // the blue ball rides the water
  out.stream = merge([[cyl(0.02, 0.028, 0.42, 6), M4(0, -0.21, 0), WATER]]);
  return WATERWAGON.cache[v] = out;
}
function buildWaterWagon(seed){
  const v = seed === undefined || seed === 1 ? 0 : (mulberry(seed*613+9)()*3)|0, geo = waterWagonGeos(v), W = WATERWAGON, O = () => new THREE.Group(), g = O();
  const mk = (ge, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = m.receiveShadow = true; p.add(m); return m; }, grp = (p, x, y, z) => { const o = O(); o.position.set(x, y, z); p.add(o); return o; };
  mk(geo.body, g); const rear = grp(g, 0, W.RW, W.REAR), steer = grp(g, 0, W.FW, W.FRONT), front = grp(steer, 0, 0, 0), shafts = grp(steer, 0, 0.06, 0.2), lid = grp(g, -0.215, 2.0, W.DRUM.z), float = grp(g, 0, 1.96, 0.4), stream = grp(g, ...W.TAP), hook = grp(g, ...W.HOOK);
  mk(geo.rear, rear); mk(geo.steer, steer); mk(geo.front, front); mk(geo.shafts, shafts); mk(geo.lid, lid); mk(geo.float, float); mk(geo.stream, stream);
  return {g, rear, steer, front, shafts, lid, float, stream, hook, seed, variant:['oak', 'weathered grey', 'dark oiled'][v], fill:0, speed:0, steerTo:0, open:0, flow:0, hitched:1, k:{up:null, open:0, fill:null}};
}
// state: the game sets m.speed (m/s), m.steerTo (rad), m.fill (0 to 1), m.open (hatch, 0 or 1), m.flow (tap, 0 or 1), m.hitched (0 or 1) and calls this every frame. The other poses set those for you, except m.fill, which every pose shows.
function poseWaterWagon(m, pose, t, dt){
  const W = WATERWAGON, k = m.k; dt = Math.min(dt, 0.1);
  if(pose !== 'state'){ m.speed = pose === 'haul' ? 1.1 : 0; m.steerTo = 0; m.open = pose === 'filling' ? 1 : 0; m.flow = pose === 'tap' ? 1 : 0; m.hitched = pose === 'parked' ? 0 : 1; }
  const f = Math.max(0, Math.min(1, m.fill)), e = Math.min(1, dt*4); if(k.up === null){ k.up = m.hitched; k.fill = f; k.open = m.open; }
  k.up += (m.hitched-k.up)*e; k.open += (m.open-k.open)*e; k.fill += (f-k.fill)*Math.min(1, dt*3);
  m.rear.rotation.x += m.speed*dt/W.RW; m.front.rotation.x += m.speed*dt/W.FW; m.steer.rotation.y = Math.max(-W.MAXSTEER, Math.min(W.MAXSTEER, m.steerTo));
  m.shafts.rotation.x = W.SHAFT_REST*(1-k.up); m.lid.rotation.z = 1.95*k.open; m.float.position.y = 1.96+W.FLOAT*k.fill+(m.open ? 0.006*Math.sin(t*5) : 0);
  m.stream.visible = m.flow > 0 && f > 0; m.stream.scale.set(1+0.12*Math.sin(t*31), 1, 1+0.12*Math.cos(t*27));
}
