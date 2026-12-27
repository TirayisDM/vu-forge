// ===== MODEL: gardenTrough =====
// Garden water trough: a plank trough on two log cradles, with a wooden spout toward the bed and a dipper on its rim. It holds one garden's day of water, four buckets. Size: 1.3 x 0.66 m with the spout, 0.5 m to the rim (4.3 x 2.2 x 1.6 ft). Meshes: 2 (1 when dry). Triangles: 468.
// Pivots: water (the surface; slides on y with m.level). Poses: state (shows m.level, 0 to 1), empty, full, cycle. Extra groups: none.
const GARDENTROUGH = {
  L:1.3, W:0.42, RIM:0.5, FLOOR:0.24,                                           // outside length (x) and width (z), rim and floor heights, m
  BUCKETS:4,                                                                    // buckets it holds: one garden's need for a day
  POUR:{z:-0.02, clear:0.24},                                                    // pour over the long back side (the side at -z); the spout side (+z) faces the bed
  cache:{}
};
function gardenTroughGeos(v){
  if(GARDENTROUGH.cache[v]) return GARDENTROUGH.cache[v];
  const T = GARDENTROUGH, S = a => a.map(col), rr = mulberry(3301+v*59), WOOD = S([['#8f7049', '#836540', '#9a7b53'], ['#918a7d', '#857e72', '#9c9588'], ['#76553a', '#6b4c33', '#816044']][v]), WET = WOOD.map(c => c.clone().multiplyScalar(0.55)), LOG = S(['#66503a', '#5b4733']), END = S(['#b08d5c', '#a58252']), IRON = S(['#4b4e52', '#55595d']), WATER = S(['#4a7a8a', '#557f8f', '#5d8b9b', '#3f6e7e']);
  const M4 = (x, y, z, rx, ry, rz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(1, 1, 1));
  const merge = parts => { const pos = [], cl = [];
    for(const [g0, m, pick] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const Q = g.attributes.position, one = pick.one ? pick.one[(rr()*pick.one.length)|0] : null;
      for(let i=0;i<Q.count;i+=3){ const set = typeof pick === 'function' ? pick((Q.getX(i)+Q.getX(i+1)+Q.getX(i+2))/3) : pick, c = one || set[(rr()*set.length)|0]; for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); } }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); out.computeVertexNormals(); out.userData.shared = true; return out; };
  const box = (a, b, c) => new THREE.BoxGeometry(a, b, c), cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n), one = a => ({one:a}), PI = Math.PI, p = [];
  for(const s of [1, -1]){
    for(const [y, h] of [[0.275, 0.13], [0.425, 0.15]]) p.push([box(T.L, h-0.006, 0.036), M4(0, y+(h === 0.13 ? 0 : -0.005), s*(T.W/2-0.018)), one(WOOD)]);                  // two boards a side
    p.push([box(0.036, 0.27, T.W-0.07), M4(s*(T.L/2-0.09), 0.36, 0), one(WOOD)]);                                                                                         // ends, let in
    p.push([box(0.045, 0.3, 0.05), M4(s*0.42, 0.36, T.W/2+0.02), one(WOOD)], [box(0.045, 0.3, 0.05), M4(s*0.42, 0.36, -T.W/2-0.02), one(WOOD)]);                       // battens
    p.push([cyl(0.105, 0.105, 0.52, 8), M4(s*0.42, 0.1, 0, PI/2), (x) => LOG]);                                                                                           // log cradles
    for(const z of [1, -1]) p.push([cyl(0.085, 0.085, 0.006, 8), M4(s*0.42, 0.1, z*0.262, PI/2), END]);
  }
  p.push([box(T.L-0.04, 0.035, T.W-0.04), M4(0, 0.222, 0), one(WOOD)], [box(T.L-0.22, 0.006, T.W-0.075), M4(0, 0.242, 0), WET]);
  p.push([box(0.09, 0.03, 0.2), M4(0, 0.235, T.W/2+0.08, 0.16), one(WOOD)], [box(0.02, 0.07, 0.2), M4(0.045, 0.255, T.W/2+0.08, 0.16), one(WOOD)], [box(0.02, 0.07, 0.2), M4(-0.045, 0.255, T.W/2+0.08, 0.16), one(WOOD)], [cyl(0.024, 0.02, 0.1, 6), M4(0, 0.275, T.W/2+0.02, PI/2-0.1), IRON]);   // spout and its bung
  p.push([cyl(0.055, 0.045, 0.08, 7), M4(0.33, 0.49, 0.265), one(WOOD)], [cyl(0.011, 0.011, 0.36, 5), M4(0.2, 0.55, 0.245, 0, 0, 1.2), one(LOG)]);                         // the dipper, resting on the rim
  return GARDENTROUGH.cache[v] = {body:merge(p), water:merge([[new THREE.PlaneGeometry(T.L-0.216, T.W-0.072, 6, 2), M4(0, 0, 0, -PI/2), WATER]])};
}
function buildGardenTrough(seed){
  const v = seed === undefined || seed === 1 ? 0 : (mulberry(seed*419+3)()*3)|0, geo = gardenTroughGeos(v), g = new THREE.Group(), water = new THREE.Group();
  const mk = (ge, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = m.receiveShadow = true; p.add(m); }; mk(geo.body, g); mk(geo.water, water); g.add(water);
  return {g, water, seed, level:1, variant:['fresh', 'weathered grey', 'dark oiled'][v], k:{y:null}};
}
function poseGardenTrough(m, pose, t, dt){
  if(pose === 'empty') m.level = 0; if(pose === 'full') m.level = 1; if(pose === 'cycle'){ const c = t % 10; m.level = c < 6 ? Math.min(4, Math.floor(c/1.3)+0)/4 : Math.max(0, 1-(c-6)/3.5); }
  const f = Math.max(0, Math.min(1, m.level)); m.k.y = m.k.y === null ? f : m.k.y+(f-m.k.y)*Math.min(1, dt*5);                                                              // four buckets raise it a quarter each
  m.water.visible = m.k.y > 0.02; m.water.position.y = 0.25+0.205*m.k.y;
}
