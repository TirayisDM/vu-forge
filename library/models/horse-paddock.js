// ===== MODEL: paddock =====
// Horse paddock for two horses: a post-and-rail fence round a 14 x 20 m lot (46 x 66 ft, about 3,000 sq ft), a wide gate in the front, an open-fronted run-in shelter along the back fence with room for both horses, a water trough, a hay rack, and trampled dirt at the gate, trough, hay rack and shelter.
// Size: 14.0 m wide (x) by 20.0 m deep (z), fence 1.4 m tall. Shelter 6.0 m wide, 3.6 m deep, 3.1 m tall at the front and 2.5 m at the back. Gate 3.6 m wide. Meshes: 2 (paddock, gate). Triangles: about 1,900.
// Origin at the centre of the lot on the ground; the gate is in the front fence (+z), the shelter against the back fence (-z).
// Pivots: gate (hinged on the gate post at -x; rotation.y positive swings it into the paddock).
// Poses: closed, open. Extra groups: none.
const PADDOCK = {
  W:14, L:20, FENCE:1.4, SPAN:2.5, RAILS:[0.45, 0.85, 1.25], GATE:3.6,          // m: lot width and depth, fence height, post spacing, rail heights, gate width
  SHED:{W:6, D:3.6, FRONT:3.1, BACK:2.5},
  WOOD:[['#8a6f52', '#7f664b', '#957a5b'], ['#9a958a', '#8e897e', '#a6a196'], ['#5c4634', '#523f2f', '#664e3a']],   // natural, weathered grey, dark stained
  RAIL:[null, null, ['#e8e2d4', '#ddd6c6', '#f0ebdf']],                                                              // the dark-stained variant has whitewashed rails
  cache:{}
};
function paddockGeos(v){
  const key = 'v'+v; if(PADDOCK.cache[key]) return PADDOCK.cache[key];
  const P = PADDOCK, S = a => a.map(col), WD = S(P.WOOD[v]), RL = P.RAIL[v] ? S(P.RAIL[v]) : WD, DK = WD.map(c => c.clone().multiplyScalar(0.75));
  const DIRT = S(['#8a7558', '#806c51', '#937d5f']), MUD = S(['#6b5a43', '#62523d']), ROOF = S(['#6f5a44', '#665240', '#77614a']), STRAW = S(['#d8c278', '#cdb76e', '#e0cb84']), HAY = S(['#b9a75a', '#c7b466', '#ab9a50']);
  const WATER = S(['#5d8aa0', '#668fa3']), IRON = S(['#4a4744']), STONE = S(['#8a867e', '#7d7972']);
  const rr = mulberry(5531+v*17), {W, L, FENCE, SPAN, RAILS, GATE, SHED} = P, hx = W/2, hz = L/2;
  const M4 = (x, y, z, rx, ry, rz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(1, 1, 1));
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
  const box = (a, b, c) => new THREE.BoxGeometry(a, b, c), cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n);
  // a flat patch of trampled ground: a ragged disc just above the grass
  const patch = (x, z, rx, rz, set) => { const g = new THREE.CircleGeometry(1, 10), p = g.attributes.position; for(let i=1;i<p.count;i++){ const k = 0.75+rr()*0.4; p.setXYZ(i, p.getX(i)*k, p.getY(i)*k, 0); }
    return [g, new THREE.Matrix4().compose(new THREE.Vector3(x, 0.006, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI/2, 0, rr()*6)), new THREE.Vector3(rx, rz, 1)), set]; };
  const parts = [];
  // ---- fence: posts every SPAN along each side, three rails between; a gap in the front fence for the gate ----
  const post = (x, z, tall) => parts.push([box(0.16, (tall || FENCE)+0.05, 0.16), M4(x, ((tall || FENCE)+0.05)/2, z, 0, (rr()-0.5)*0.15, (rr()-0.5)*0.03), WD]);
  const run = (x0, z0, x1, z1) => {                                                     // a straight run of fence from one corner post to another
    const len = Math.hypot(x1-x0, z1-z0), n = Math.max(1, Math.round(len/SPAN)), ang = Math.atan2(x1-x0, z1-z0);
    for(let i=0;i<=n;i++) post(x0+(x1-x0)*i/n, z0+(z1-z0)*i/n);
    for(let i=0;i<n;i++){ const mx = x0+(x1-x0)*(i+0.5)/n, mz = z0+(z1-z0)*(i+0.5)/n, sl = len/n+0.12;
      for(const h of RAILS) parts.push([box(0.05, 0.14, sl), M4(mx+Math.cos(ang)*0.09, h+(rr()-0.5)*0.03, mz-Math.sin(ang)*0.09, (rr()-0.5)*0.01, ang, 0), RL]); }   // rails nailed to the outside of the posts
  };
  const gx0 = -GATE/2-0.1, gx1 = GATE/2+0.1;                                            // the gate opening, centred on the front
  run(-hx, hz, gx0, hz); run(gx1, hz, hx, hz);                                         // front, either side of the gate
  run(hx, hz, hx, -hz); run(hx, -hz, -hx, -hz); run(-hx, -hz, -hx, hz);                // right side, back, left side
  for(const x of [gx0, gx1]) parts.push([box(0.22, FENCE+0.45, 0.22), M4(x, (FENCE+0.45)/2, hz, 0, 0.05, 0), DK]);   // heavy gate posts
  parts.push([box(GATE+0.5, 0.16, 0.16), M4(0, FENCE+0.45, hz), DK]);                                                   // a beam across the top of the gateway
  // ---- run-in shelter against the back fence: open front, sloped plank roof, plank walls, straw bedding ----
  const sx = -hx+SHED.W/2+1.0, sz = -hz+SHED.D/2+0.25, fz = sz+SHED.D/2, bz = sz-SHED.D/2;
  for(const [x, z, h] of [[sx-SHED.W/2, fz, SHED.FRONT], [sx, fz, SHED.FRONT], [sx+SHED.W/2, fz, SHED.FRONT], [sx-SHED.W/2, bz, SHED.BACK], [sx+SHED.W/2, bz, SHED.BACK]]) parts.push([box(0.2, h, 0.2), M4(x, h/2, z), DK]);
  const slope = Math.atan2(SHED.FRONT-SHED.BACK, SHED.D), rl = Math.hypot(SHED.D, SHED.FRONT-SHED.BACK)+0.7;
  parts.push([box(SHED.W+0.7, 0.1, rl), M4(sx, (SHED.FRONT+SHED.BACK)/2+0.12, sz+0.15, -slope, 0, 0), (x, y, z) => ROOF]);
  for(let i=0;i<6;i++) parts.push([box(0.04, 0.02, rl), M4(sx-SHED.W/2+0.5+i*(SHED.W-1)/5, (SHED.FRONT+SHED.BACK)/2+0.18, sz+0.15, -slope, 0, 0), DK]);   // battens on the roof
  const wallH = SHED.BACK-0.1;
  parts.push([box(SHED.W, wallH, 0.06), M4(sx, wallH/2, bz+0.05), WD]);                                                                                             // back wall
  for(const s of [-1, 1]) parts.push([box(0.06, wallH, SHED.D-0.2), M4(sx+s*(SHED.W/2-0.05), wallH/2, sz-0.05), WD]);   // side walls
  const A = new THREE.Vector3(0, wallH, -SHED.D/2+0.05), B = new THREE.Vector3(0, SHED.FRONT-0.05, SHED.D/2-0.1), C = new THREE.Vector3(0, wallH, SHED.D/2-0.1);
  for(const s of [-1, 1]) parts.push([new THREE.BufferGeometry().setFromPoints([A, B, C, A, C, B]), M4(sx+s*(SHED.W/2-0.05), 0, sz), WD]);   // gable fill above the side walls, both faces
  parts.push([box(SHED.W-0.2, 0.05, SHED.D-0.3), M4(sx, 0.025, sz-0.05), STRAW]);                                       // straw bedding
  parts.push([box(0.06, 0.25, SHED.D-0.3), M4(sx, 0.125, sz-0.05), WD]);                                              // a low divider, one bay for each horse
  // ---- water trough (stone) near the gate, hay rack on the right fence ----
  const tx = hx-2.2, tz = hz-3.0;
  parts.push([box(2.0, 0.55, 0.7), M4(tx, 0.275, tz), STONE], [box(1.84, 0.04, 0.54), M4(tx, 0.53, tz), WATER]);
  const hx2 = hx-0.6, hz2 = -2;
  parts.push([box(0.9, 0.7, 2.2), M4(hx2, 0.6, hz2), (x, y, z) => y > 0.85 ? HAY : WD], [box(0.08, 0.9, 0.08), M4(hx2-0.4, 0.45, hz2-1.05), DK], [box(0.08, 0.9, 0.08), M4(hx2-0.4, 0.45, hz2+1.05), DK],
    [box(0.08, 0.9, 0.08), M4(hx2+0.4, 0.45, hz2-1.05), DK], [box(0.08, 0.9, 0.08), M4(hx2+0.4, 0.45, hz2+1.05), DK]);
  for(let i=0;i<5;i++) parts.push([box(0.04, 0.6, 0.04), M4(hx2-0.45, 0.95, hz2-0.9+i*0.45, 0, 0, -0.35), WD]);    // the slatted front of the rack, leaning out
  parts.push([box(0.95, 0.4, 2.1), M4(hx2, 1.1, hz2), HAY]);                                                          // hay heaped in it
  // ---- trampled ground: at the gate, the trough, the hay rack and in front of the shelter ----
  parts.push(patch(0, hz-1.8, 2.6, 2.0, DIRT), patch(tx, tz, 2.0, 1.6, MUD), patch(hx2-1.2, hz2, 1.5, 2.4, DIRT), patch(sx, fz+1.4, 3.6, 1.8, DIRT));
  const out = {body:merge(parts)};
  // ---- gate: origin on the hinge (the gate post at -x), reaching +x; five-bar with a diagonal brace ----
  const gw = GATE-0.04, gp = [[box(0.12, 1.35, 0.1), M4(0.06, 0.78, 0), DK], [box(0.12, 1.35, 0.1), M4(gw-0.06, 0.78, 0), DK]];
  for(let i=0;i<5;i++) gp.push([box(gw, 0.1, 0.05), M4(gw/2, 0.2+i*0.29, 0), RL]);
  const dl = Math.hypot(gw-0.2, 1.1); gp.push([box(0.1, dl, 0.05), M4(gw/2, 0.78, 0.05, 0, 0, Math.atan2(gw-0.2, 1.1)), RL]);
  gp.push([box(0.1, 0.06, 0.12), M4(gw-0.05, 1.1, 0.06), IRON], [box(0.06, 0.12, 0.1), M4(0.02, 0.4, 0), IRON], [box(0.06, 0.12, 0.1), M4(0.02, 1.2, 0), IRON]);   // latch and hinges
  out.gate = merge(gp);
  return P.cache[key] = out;
}
function buildPaddock(seed){
  const v = ((seed || 1)-1+300) % 3, geo = paddockGeos(v), P = PADDOCK, g = new THREE.Group(), gate = new THREE.Group();
  const mk = (ge, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
  mk(geo.body, g); gate.position.set(-P.GATE/2+0.02, 0, P.L/2); g.add(gate); mk(geo.gate, gate);
  return {g, gate, seed, variant:['natural wood', 'weathered grey', 'dark stain, whitewashed rails'][v], open:0};
}
function posePaddock(m, pose, t, dt){
  m.open += ((pose === 'open' ? 1 : 0)-m.open)*Math.min(1, dt*1.8);
  m.gate.rotation.y = 1.6*m.open;                                                     // swings into the paddock
}
