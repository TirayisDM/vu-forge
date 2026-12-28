// ===== MODEL: fillStation =====
// Water wagon filling station: a covered stone well, a tall iron pipe with a hooked spout that reaches out over the wagon's hatch, and a hand pump with a long up-and-down handle. Size: well 1.5 m across, 2.9 m to the top of the pipe (4.9 x 9.5 ft); handle reaches 1.4 m to one side, spout 1.75 m to the front. Meshes: 5 (4 drawn, 5 while water runs). Triangles: 2,320.
// Pivots: pump (the whole hand pump, one group that can be lifted off and used elsewhere, e.g. on a fire wagon; it holds lever and rod), lever (handle, rotation.z), rod (piston rod, slides on y), stream (water from the spout).
// Poses: idle, pumping, state. Extra groups: none. The wagon parks along x with its hatch under the spout (see FILLSTATION.park).
const FILLSTATION = {
  R:0.75, CURB:0.55, SPOUT:[0, 2.3, 1.75],                                      // well radius and height; the mouth of the spout, m
  PIVOT:[-0.52, 1.32, 0], ARM:0.85, SWING:0.32, DROOP:0.12, STROKE:1.8,         // the handle: hinge, length from hinge to grip, swing each way and droop (rad), seconds for one full stroke
  GRIP:[-1.365, 1.22],                                                          // the grip's x, and its middle height
  park(dir){ return {x:-0.1*(dir < 0 ? 1 : -1), z:1.75, yaw:dir < 0 ? -Math.PI/2 : Math.PI/2}; },   // where the water wagon's origin goes (station frame): dir 1 heads +x, -1 heads -x
  stand(reach){ return {x:-1.365-reach, z:0, yaw:Math.PI/2}; },                 // where whoever pumps stands: pass the Water Tender's m.reach
  cache:{}
};
function fillStationGeos(v){
  if(FILLSTATION.cache[v]) return FILLSTATION.cache[v];
  const F = FILLSTATION, S = a => a.map(col), rr = mulberry(5521+v*83), PI = Math.PI, STONE = S([['#8d887e', '#7f7a70', '#9b958a', '#86806f'], ['#86898c', '#787b7f', '#94979a', '#6d7074'], ['#9a8a70', '#8c7c63', '#a8987e', '#7f7059']][v]), MORTAR = STONE.map(c => c.clone().multiplyScalar(0.55)), WOOD = S(['#7d5f3d', '#8a6a45', '#735636']), DARK = S(['#4f3c28', '#463523']), IRON = S(['#474b4f', '#52565a', '#3e4245']), GRIP = S(['#a37c4e', '#96713f']), BRASS = S(['#b8923f', '#a98436']), WATER = S(['#6fa3b5', '#86b6c6', '#5b8ea1', '#a5ccd8']), WET = S(['#6b6f63', '#626659']);
  const V = (x, y, z) => new THREE.Vector3(x, y, z), M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(V(x || 0, y || 0, z || 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), V(sx || 1, sy || 1, sz || 1));
  const merge = parts => { const pos = [], cl = []; for(const [g0, m, pick] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; if(m) g.applyMatrix4(m); const Q = g.attributes.position, one = pick.one ? pick.one[(rr()*pick.one.length)|0] : null;
      for(let i=0;i<Q.count;i+=3){ const c = one || pick[(rr()*pick.length)|0]; for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); } } g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); out.computeVertexNormals(); out.userData.shared = true; return out; };
  const box = (a, b, c) => new THREE.BoxGeometry(a, b, c), cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n), one = a => ({one:a}), strut = (a, b, r, n) => { const d = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); return [cyl(r, r, d.length(), n || 6), new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, V(1, 1, 1))]; };
  const b = [[cyl(F.R-0.05, F.R-0.03, F.CURB-0.04, 16), M4(0, (F.CURB-0.04)/2, 0), MORTAR]];
  for(let r=0;r<3;r++){ const n = 13, h = 0.155; for(let i=0;i<n;i++){ const a = (i+r*0.5+rr()*0.16)/n*2*PI, w = 0.325+rr()*0.03, q = F.R-0.1+rr()*0.03; b.push([box(w, h-0.014, 0.2), M4(Math.sin(a)*q, 0.08+r*h, Math.cos(a)*q, 0, a, (rr()-0.5)*0.04), one(STONE)]); } }        // three courses of field stone
  for(let i=0;i<11;i++){ const a = i/11*2*PI; b.push([box(0.425, 0.085, 0.29), M4(Math.sin(a)*(F.R-0.13), F.CURB-0.045+rr()*0.012, Math.cos(a)*(F.R-0.13), 0, a), one(STONE)]); }                                                                                       // coping
  for(let i=0;i<6;i++){ const x = -0.425+i*0.17; b.push([box(0.16, 0.04, 2*Math.sqrt(0.56*0.56-x*x)+0.08), M4(x, F.CURB+0.02, 0), one(WOOD)]); } for(const z of [0.27, -0.27]) b.push([box(1.0, 0.035, 0.08), M4(0, F.CURB+0.055, z), one(DARK)]);                               // plank cover
  // the pipe: up from the well, over in a hook, and down to a flared mouth
  const P = [[0, 0.55, 0], [0, 1.45, 0], [0, 2.3, 0], [0, 2.58, 0.07], [0, 2.77, 0.27], [0, 2.86, 0.6], [0, 2.86, 1.1], [0, 2.78, 1.46], [0, 2.6, 1.68], [0, 2.4, 1.75]].map(p => V(...p)); for(let i=0;i<P.length-1;i++){ b.push([...strut(P[i], P[i+1], 0.06, 8), IRON]); if(i > 1 && i < 8) b.push([new THREE.IcosahedronGeometry(0.061, 1), M4(P[i+1].x, P[i+1].y, P[i+1].z), IRON]); }
  b.push([cyl(0.062, 0.095, 0.14, 8), M4(0, 2.36, 1.75), BRASS], [...strut(V(0, 1.95, 0.05), V(0, 2.84, 0.86), 0.02, 5), IRON]);
  for(const y of [0.62, 1.42, 2.3]) b.push([cyl(0.088, 0.088, 0.05, 8), M4(0, y, 0), IRON]);                                                                                                                                                                                                                  // collars
  for(const a of [0.5, 2.6, 4.7]) b.push([...strut(V(Math.sin(a)*0.42, F.CURB+0.06, Math.cos(a)*0.42), V(0, 1.4, 0), 0.018, 5), IRON]);                                                                                                                                                     // stays
  for(let i=0;i<7;i++) b.push([cyl(0.17+rr()*0.1, 0.2+rr()*0.1, 0.03, 6), M4(-1.55+rr()*0.5-(i%2)*0.35, 0.008, -0.45+i*0.15, 0, rr()*3), one(WET)]);                                                                                                                                      // flagstones where the pumper stands
  // ---- hand pump: barrel, spout pipe to the standpipe, and the bracket the handle hinges on ----
  const X = F.PIVOT[0], p = [[cyl(0.115, 0.125, 0.62, 10), M4(-0.3, 0.88, 0), IRON], [cyl(0.145, 0.145, 0.045, 10), M4(-0.3, 1.18, 0), BRASS], [cyl(0.15, 0.17, 0.05, 10), M4(-0.3, 0.6, 0), IRON], [cyl(0.03, 0.045, 0.05, 6), M4(-0.3, 1.22, 0), BRASS], [...strut(V(-0.3, 0.98, 0), V(0, 0.98, 0), 0.045, 7), IRON]];
  for(const z of [0.05, -0.05]) p.push([...strut(V(-0.36, 0.9, z), V(X, 1.06, z), 0.02, 5), IRON], [box(0.05, 0.36, 0.02), M4(X, 1.2, z), IRON]); p.push([cyl(0.018, 0.018, 0.15, 6), M4(X, F.PIVOT[1], 0, PI/2), BRASS]);
  // the handle, origin at the hinge, grip toward -x; a T-bar for two hands
  const l = [[...strut(V(0.23, 0, 0), V(-0.4, 0, 0), 0.026, 6), IRON], [...strut(V(-0.36, 0, 0), V(-F.ARM, 0, 0), 0.03, 6), WOOD], [cyl(0.024, 0.024, 0.52, 7), M4(-F.ARM, 0, 0, PI/2), GRIP], [cyl(0.036, 0.036, 0.06, 7), M4(-F.ARM+0.02, 0, 0, 0, 0, PI/2), IRON]];
  return F.cache[v] = {body:merge(b), pump:merge(p), lever:merge(l), rod:merge([[cyl(0.014, 0.014, 0.42, 6), M4(0, -0.21, 0), IRON]]), stream:merge([[cyl(0.06, 0.035, 1, 7), M4(0, -0.5, 0), WATER]])};
}
function buildFillStation(seed){
  const F = FILLSTATION, v = seed === undefined || seed === 1 ? 0 : (mulberry(seed*277+19)()*3)|0, geo = fillStationGeos(v), O = () => new THREE.Group(), g = O(), pump = O(), lever = O(), rod = O(), stream = O(), mk = (ge, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = m.receiveShadow = true; p.add(m); };
  mk(geo.body, g); mk(geo.pump, pump); mk(geo.lever, lever); mk(geo.rod, rod); mk(geo.stream, stream); lever.position.set(...F.PIVOT); stream.position.set(...F.SPOUT); pump.add(lever, rod); g.add(pump, stream);
  return {g, pump, lever, rod, stream, seed, variant:['grey fieldstone', 'blue slate', 'sandstone'][v], stroke:0, flow:0, fall:0.3, gripY:F.GRIP[1], k:{}};      // fall: how far the water drops from the mouth, m (0.3 is into the wagon's hatch)
}
// state: the game (or the pumper) sets m.stroke (0 to 1 round one up-and-down) and m.flow (0 to 1). pumping runs both by itself. m.gripY is the grip's height, for the pumper's hands.
function poseFillStation(m, pose, t, dt){
  const F = FILLSTATION; if(pose === 'pumping'){ m.stroke = (m.stroke+dt/F.STROKE) % 1; m.flow = Math.min(1, m.flow+dt*0.6); } if(pose === 'idle'){ m.stroke += (0.5-m.stroke)*Math.min(1, dt*4); m.flow = Math.max(0, m.flow-dt*2); }
  const a = F.DROOP-F.SWING*Math.cos(m.stroke*2*Math.PI); m.lever.rotation.z = a; m.gripY = F.PIVOT[1]-F.ARM*Math.sin(a); m.rod.position.set(-0.3, F.PIVOT[1]+0.22*Math.sin(a), 0);       // stroke 0: grip at the top
  const push = 0.7+0.3*Math.sin(m.stroke*2*Math.PI), q = m.flow*push; m.stream.visible = m.flow > 0.02; m.stream.scale.set(0.3+0.8*q, m.fall, 0.3+0.8*q);                                // it surges on every down stroke
}
