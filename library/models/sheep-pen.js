// ===== MODEL: sheepPen =====
// Sheep pen with a lean-to shearing barn: a sheep-tight post-and-rail fence round a 10 x 14 m lot (33 x 46 ft, about 1,500 sq ft, half the horse paddock's area), a hurdle gate in the front, and a lean-to barn along the back fence. The barn's left bay is an open-fronted sheep shelter with straw and a hay rack; its right bay is the shearing station, walled in with a door, a raised plank shearing floor, a catch pen of hurdles opening from the shelter, a let-out chute to the pen, a slatted wool table with a fleece, a woolsack in its frame and two packed wool bales. A wooden water trough sits near the gate.
// Size: 10.0 m wide (x) by 14.0 m deep (z), fence 1.1 m tall. Barn 7.0 m wide, 4.0 m deep, 3.2 m tall at the back and 2.3 m at the front (roof slopes down to the front). Gate 2.4 m wide, barn door 1.0 x 2.0 m. Meshes: 3 (pen, gate, door). Triangles: about 2,700.
// Origin at the centre of the lot on the ground; the gate is in the front fence (+z), the barn against the back fence (-z).
// Pivots: gate (hinged on the gate post at -x; rotation.y positive swings it into the pen). door (hinged on the left jamb of the shearing-room door; rotation.y negative swings it out into the pen).
// Poses: closed, open (gate and door), shearing (door open, gate shut). Extra groups: none.
const SHEEPPEN = {
  W:10, L:14, FENCE:1.1, SPAN:2.0, RAILS:[0.22, 0.48, 0.74, 1.0], GATE:2.4,       // m: lot width and depth, fence height, post spacing, rail heights (close-set for sheep), gate width
  BARN:{W:7, D:4, FRONT:2.3, BACK:3.2, X:-1.0, SPLIT:-1.0}, DOOR:[1.0, 2.0],       // barn size; X is its centre; SPLIT is the x of the hurdle between the shelter (left) and the shearing room (right)
  WOOD:[['#8a6f52', '#7f664b', '#957a5b'], ['#9a958a', '#8e897e', '#a6a196'], ['#5c4634', '#523f2f', '#664e3a']],   // natural, weathered grey, dark stained (same as the horse paddock)
  RAIL:[null, null, ['#e8e2d4', '#ddd6c6', '#f0ebdf']],
  cache:{}
};
function sheepPenGeos(v){
  const key = 'v'+v; if(SHEEPPEN.cache[key]) return SHEEPPEN.cache[key];
  const P = SHEEPPEN, S = a => a.map(col), WD = S(P.WOOD[v]), RL = P.RAIL[v] ? S(P.RAIL[v]) : WD, DK = WD.map(c => c.clone().multiplyScalar(0.75)), LT = WD.map(c => c.clone().multiplyScalar(1.15));
  const DIRT = S(['#8a7558', '#806c51', '#937d5f']), MUD = S(['#6b5a43', '#62523d']), ROOF = S(['#6f5a44', '#665240', '#77614a']), STRAW = S(['#d8c278', '#cdb76e', '#e0cb84']), HAY = S(['#b9a75a', '#c7b466', '#ab9a50']);
  const WATER = S(['#5d8aa0', '#668fa3']), IRON = S(['#4a4744']), FLEECE = S(['#eae3d2', '#e0d8c4', '#f2ecdf']), SACK = S(['#b39a70', '#a88f66', '#bda57a']), BOARD = S(['#b39a74', '#a88f6a', '#bda47d']);
  const rr = mulberry(7717+v*17), {W, L, FENCE, SPAN, RAILS, GATE, BARN, DOOR} = P, hx = W/2, hz = L/2;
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
  const box = (a, b, c) => new THREE.BoxGeometry(a, b, c), cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n), ico = (r, d) => new THREE.IcosahedronGeometry(r, d || 0);
  const patch = (x, z, rx, rz, set) => { const g = new THREE.CircleGeometry(1, 10), p = g.attributes.position; for(let i=1;i<p.count;i++){ const k = 0.75+rr()*0.4; p.setXYZ(i, p.getX(i)*k, p.getY(i)*k, 0); }
    return [g, new THREE.Matrix4().compose(new THREE.Vector3(x, 0.006, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI/2, 0, rr()*6)), new THREE.Vector3(rx, rz, 1)), set]; };
  const parts = [];
  // ---- fence: posts every SPAN, four close-set rails (sheep slip through wide gaps); gap at the front for the gate ----
  const post = (x, z) => parts.push([box(0.14, FENCE+0.05, 0.14), M4(x, (FENCE+0.05)/2, z, 0, (rr()-0.5)*0.15, (rr()-0.5)*0.03), WD]);
  const run = (x0, z0, x1, z1) => {
    const len = Math.hypot(x1-x0, z1-z0), n = Math.max(1, Math.round(len/SPAN)), ang = Math.atan2(x1-x0, z1-z0);
    for(let i=0;i<=n;i++) post(x0+(x1-x0)*i/n, z0+(z1-z0)*i/n);
    for(let i=0;i<n;i++){ const mx = x0+(x1-x0)*(i+0.5)/n, mz = z0+(z1-z0)*(i+0.5)/n, sl = len/n+0.1;
      for(const h of RAILS) parts.push([box(0.04, 0.12, sl), M4(mx+Math.cos(ang)*0.08, h+(rr()-0.5)*0.02, mz-Math.sin(ang)*0.08, 0, ang, 0), RL]); }
  };
  const gx0 = -GATE/2-0.08, gx1 = GATE/2+0.08;
  run(-hx, hz, gx0, hz); run(gx1, hz, hx, hz);
  run(hx, hz, hx, -hz); run(hx, -hz, -hx, -hz); run(-hx, -hz, -hx, hz);
  for(const x of [gx0, gx1]) parts.push([box(0.2, FENCE+0.3, 0.2), M4(x, (FENCE+0.3)/2, hz), DK]);
  // ---- lean-to barn: high back wall against the back fence, roof falling to the front ----
  const bx = BARN.X, bw = BARN.W, bd = BARN.D, bz = -hz+bd/2+0.25, fz = bz+bd/2, kz = bz-bd/2, x0 = bx-bw/2, x1 = bx+bw/2, sp = BARN.SPLIT;
  const yAt = z => BARN.BACK+(BARN.FRONT-BARN.BACK)*(z-kz)/bd;                       // height of the underside of the roof at depth z
  for(const [x, z] of [[x0, fz], [sp, fz], [x1, fz], [x0, kz], [x1, kz], [sp, kz]]) parts.push([box(0.2, yAt(z), 0.2), M4(x, yAt(z)/2, z), DK]);
  parts.push([box(bw+0.2, 0.18, 0.16), M4(bx, BARN.FRONT-0.09, fz), DK]);                                              // front plate the rafters sit on
  const slope = Math.atan2(BARN.BACK-BARN.FRONT, bd), rl = Math.hypot(bd, BARN.BACK-BARN.FRONT)+0.9;
  const ry = yAt(bz+0.3)+0.06; parts.push([box(bw+0.7, 0.1, rl), M4(bx, ry, bz+0.3, slope, 0, 0), ROOF]);
  for(let i=0;i<7;i++) parts.push([box(0.04, 0.02, rl), M4(x0+0.3+i*(bw-0.6)/6, ry+0.06, bz+0.3, slope, 0, 0), DK]);
  parts.push([box(bw, BARN.BACK-0.05, 0.06), M4(bx, (BARN.BACK-0.05)/2, kz+0.05), WD]);                                  // back wall
  const side = new THREE.Shape([new THREE.Vector2(-bd/2+0.05, 0), new THREE.Vector2(bd/2-0.08, 0), new THREE.Vector2(bd/2-0.08, BARN.FRONT-0.04), new THREE.Vector2(-bd/2+0.05, BARN.BACK-0.04)]);
  for(const x of [x0+0.04, x1-0.04]) parts.push([new THREE.ExtrudeGeometry(side, {depth:0.06, bevelEnabled:false}), M4(x+0.03, 0, bz, 0, -Math.PI/2, 0), WD]);   // side walls, sloped tops
  for(const x of [x0+0.1, x1-0.1]) for(let i=0;i<2;i++) parts.push([box(0.03, 0.12, bd-0.3), M4(x+(x < bx ? 0.02 : -0.02), 0.8+i*0.9, bz), DK]);   // girts showing on the inside
  // left bay: the sheep shelter (open front), straw, a hay rack on the back wall
  const lx = (x0+sp)/2;
  parts.push([box(sp-x0-0.2, 0.04, bd-0.3), M4(lx, 0.02, bz), STRAW]);
  parts.push([box(2.0, 0.5, 0.45), M4(lx, 1.05, kz+0.35), (x, y, z) => y > 1.22 ? HAY : WD]);
  for(let i=0;i<5;i++) parts.push([box(0.03, 0.55, 0.03), M4(lx-0.8+i*0.4, 0.62, kz+0.56, -0.3, 0, 0), WD]);
  // the hurdle between the bays: the catch pen side, with a small swing hurdle near the front the sheep are drawn through
  const hurdle = (x, za, zb, h) => { const n = Math.max(2, Math.round((zb-za)/0.5)); for(let i=0;i<=n;i++) parts.push([box(0.06, h, 0.06), M4(x, h/2, za+(zb-za)*i/n), DK]);
    for(const y of [0.2, 0.5, 0.8, h-0.05]) parts.push([box(0.035, 0.09, zb-za), M4(x+0.04, y, (za+zb)/2), LT]); };
  hurdle(sp, kz+0.1, fz-0.9, 1.1);
  // right bay: the shearing room. Raised plank floor, walled front with the door and the let-out chute
  const rx = (sp+x1)/2, rw = x1-sp, fy = 0.18, dx0 = sp+0.35, dx1 = dx0+DOOR[0], cx0 = x1-1.0, cx1 = x1-0.4, ch = 0.75;
  for(let i=0;i<Math.round(rw/0.3);i++) parts.push([box(0.29, fy, bd-0.2), M4(sp+0.15+i*0.3, fy/2, bz), i > 4 && i < 9 ? BOARD : WD]);   // floor; the paler boards are the shearing board
  const fw = (a, b, y0, y1) => parts.push([box(b-a, y1-y0, 0.07), M4((a+b)/2, (y0+y1)/2, fz-0.02), WD]);
  fw(sp+0.1, dx0, 0, BARN.FRONT-0.1); fw(dx0, dx1, DOOR[1]+0.05, BARN.FRONT-0.1); fw(dx1, cx0, 0, BARN.FRONT-0.1); fw(cx0, cx1, ch+fy, BARN.FRONT-0.1); fw(cx1, x1, 0, BARN.FRONT-0.1);
  for(const x of [dx0-0.05, dx1+0.05]) parts.push([box(0.1, DOOR[1]+0.1, 0.12), M4(x, (DOOR[1]+0.1)/2, fz), DK]);       // door jambs
  parts.push([box(DOOR[0]+0.3, 0.1, 0.12), M4((dx0+dx1)/2, DOOR[1]+0.08, fz), DK]);
  const wx0 = (dx1+cx0)/2+0.05; parts.push([box(0.6, 0.5, 0.05), M4(wx0, 1.55, fz+0.01), DK]);                                          // the window: a dark opening with a sill and head
  parts.push([box(0.8, 0.08, 0.12), M4(wx0, 1.84, fz+0.03), DK], [box(0.8, 0.08, 0.12), M4(wx0, 1.26, fz+0.03), DK]);
  const cl = 1.3, ca = Math.atan2(fy-0.03, cl);                                                                            // let-out chute: a short ramp from the floor down into the pen, with low sides
  parts.push([box(cx1-cx0, 0.05, cl), M4((cx0+cx1)/2, (fy+0.03)/2+0.02, fz+cl/2, ca, 0, 0), WD]);
  for(const x of [cx0, cx1]) parts.push([box(0.04, 0.5, cl), M4(x, 0.42, fz+cl/2, ca, 0, 0), LT]);
  parts.push([box(0.08, 0.5, 0.06), M4((cx0+cx1)/2, 0.42+fy, fz+0.05), DK]);                                               // the chute's drop-board, lifted half open
  // inside: wool table with a fleece, woolsack in its frame, two packed bales, shears on the wall
  const tx = x1-0.9, tz = kz+1.1;
  parts.push([box(1.0, 0.05, 1.8), M4(tx, fy+0.85, tz), LT]);
  for(const [a, b] of [[-0.42, -0.8], [0.42, -0.8], [-0.42, 0.8], [0.42, 0.8]]) parts.push([box(0.06, 0.85, 0.06), M4(tx+a, fy+0.425, tz+b), DK]);
  for(let i=0;i<4;i++){ const g = ico(0.32, 0); parts.push([g, new THREE.Matrix4().compose(new THREE.Vector3(tx+(rr()-0.5)*0.35, fy+0.94, tz-0.45+i*0.3), new THREE.Quaternion(), new THREE.Vector3(1, 0.28, 1)), FLEECE]); }
  const sx = sp+0.75, sz = kz+0.75;
  for(const [a, b] of [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]]) parts.push([box(0.08, 2.0, 0.08), M4(sx+a, fy+1.0, sz+b), DK]);
  for(const b of [-0.4, 0.4]) parts.push([box(0.9, 0.08, 0.08), M4(sx, fy+1.95, sz+b), DK]);
  for(const a of [-0.4, 0.4]) parts.push([box(0.08, 0.08, 0.9), M4(sx+a, fy+1.95, sz), DK]);
  parts.push([cyl(0.33, 0.3, 1.75, 8), M4(sx, fy+0.95, sz), SACK], [ico(0.32, 1), M4(sx, fy+1.82, sz).scale(new THREE.Vector3(1, 0.4, 1)), FLEECE]);
  for(const [x, z, r] of [[sp+0.55, kz+1.75, 0.15], [sp+0.6, kz+2.45, -0.1]]) parts.push([box(0.6, 0.6, 0.6), M4(x, fy+0.3, z, 0, r, 0), SACK]);
  parts.push([box(0.05, 0.3, 0.03), M4(x1-0.08, 1.5, kz+2.4, 0.15, 0, 0), IRON], [box(0.05, 0.3, 0.03), M4(x1-0.08, 1.5, kz+2.5, -0.15, 0, 0), IRON]);   // hand shears on a peg
  // ---- wooden water trough on legs near the gate, trampled ground ----
  const wx = hx-1.6, wz = hz-2.4;
  parts.push([box(0.5, 0.35, 1.6), M4(wx, 0.4, wz), WD], [box(0.38, 0.03, 1.48), M4(wx, 0.55, wz), WATER]);
  for(const b of [-0.65, 0.65]) parts.push([box(0.6, 0.25, 0.08), M4(wx, 0.12, wz+b), DK]);
  parts.push(patch(0, hz-1.4, 1.8, 1.5, DIRT), patch(wx, wz, 1.3, 1.6, MUD), patch(lx, fz+1.0, 2.6, 1.4, DIRT), patch((cx0+cx1)/2, fz+1.8, 0.9, 0.8, DIRT));
  const out = {body:merge(parts)};
  // ---- gate: origin on the hinge (gate post at -x), reaching +x; a five-bar hurdle gate, close-barred ----
  const gw = GATE-0.04, gp = [[box(0.1, 1.05, 0.08), M4(0.05, 0.6, 0), DK], [box(0.1, 1.05, 0.08), M4(gw-0.05, 0.6, 0), DK]];
  for(let i=0;i<5;i++) gp.push([box(gw, 0.09, 0.045), M4(gw/2, 0.18+i*0.21, 0), RL]);
  const dl = Math.hypot(gw-0.2, 0.85); gp.push([box(0.08, dl, 0.045), M4(gw/2, 0.6, 0.045, 0, 0, Math.atan2(gw-0.2, 0.85)), RL]);
  gp.push([box(0.1, 0.06, 0.1), M4(gw-0.05, 0.9, 0.05), IRON], [box(0.06, 0.1, 0.08), M4(0.02, 0.3, 0), IRON], [box(0.06, 0.1, 0.08), M4(0.02, 0.95, 0), IRON]);
  out.gate = merge(gp);
  // ---- shearing-room door: origin on the hinge (left jamb), reaching +x; ledged and braced planks ----
  const dw = DOOR[0]-0.04, dh = DOOR[1]-0.04, dp = [];
  for(let i=0;i<5;i++) dp.push([box(dw/5-0.01, dh, 0.04), M4(dw/10+i*dw/5, dh/2+0.02, 0), WD]);
  for(const y of [0.3, dh-0.3]) dp.push([box(dw-0.06, 0.12, 0.04), M4(dw/2, y, 0.04), DK]);
  dp.push([box(0.1, Math.hypot(dw-0.2, dh-0.6), 0.04), M4(dw/2, dh/2, 0.04, 0, 0, -Math.atan2(dw-0.2, dh-0.6)), DK]);
  dp.push([box(0.05, 0.1, 0.06), M4(dw-0.1, 1.0, 0.07), IRON]);
  out.door = merge(dp);
  return P.cache[key] = out;
}
function buildSheepPen(seed){
  const v = ((seed || 1)-1+300) % 3, geo = sheepPenGeos(v), P = SHEEPPEN, B = P.BARN, g = new THREE.Group(), gate = new THREE.Group(), door = new THREE.Group();
  const mk = (ge, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
  mk(geo.body, g);
  gate.position.set(-P.GATE/2+0.02, 0, P.L/2); g.add(gate); mk(geo.gate, gate);
  door.position.set(B.SPLIT+0.35+0.02, 0.02, -P.L/2+0.25+B.D+0.03); g.add(door); mk(geo.door, door);
  return {g, gate, door, seed, variant:['natural wood', 'weathered grey', 'dark stain, whitewashed rails'][v], open:0, doorOpen:0};
}
function poseSheepPen(m, pose, t, dt){
  const k = Math.min(1, dt*1.8);
  m.open += ((pose === 'open' ? 1 : 0)-m.open)*k;
  m.doorOpen += ((pose === 'open' || pose === 'shearing' ? 1 : 0)-m.doorOpen)*k;
  m.gate.rotation.y = 1.6*m.open;                                                     // swings into the pen
  m.door.rotation.y = -1.7*m.doorOpen;                                                // swings out into the pen
}
