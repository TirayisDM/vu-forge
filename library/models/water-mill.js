// ===== MODEL: waterMill =====
// A stone watermill on the bank of a stream: the mill room sits raised on a tall stone undercroft, with an undershot water wheel on its water side, turned by the current. Size: footprint 7.8 m (x) x 8.8 m (z) (25.5 x 28.9 ft), mill body 4.6 x 5.6 m, ridge 6.95 m (22.8 ft); wheel 4.0 m (13.1 ft) across, 1.0 m wide. Meshes: 4 (building, wheel, door, foam). Triangles: 4,420 (building 2,908, wheel 1,120, door 72, foam 320).
// Pivots: m.wheel at the hub (axle along x), m.door at the upper door's hinge (vertical), m.foam at the foot of the wheel on the water surface.
// Poses: still, turning, working, state (game drives m.current and m.open). Extra groups: none.
const WATERMILL = {
  W:4.6, D:5.6, X0:-1.0, Z0:-0.4, FLOOR:1.8, EAVE:4.6, RIDGE:6.95,             // mill body (m): centre x X0, z Z0; the mill room floor is FLOOR above the ground
  BANK:1.3,                                                                     // x of the water-side wall; the stream runs along z for x > BANK
  HUB:[2.15, 1.6, -0.4], R:2.0, WHEEL_W:1.0, PADDLES:16,                        // the wheel turns about x; its lowest paddles reach y = 1.6-2.0 = -0.4
  WATER_Y:-0.1,                                                                 // suggested water surface: the paddles dip 0.3 m into it
  RIM:0.6, CURRENT:1.5,                                                         // rim speed is RIM x current; default current 1.5 m/s -> about 4 rpm
  DOOR:[-0.2, 1.0, 1.95], DOOR_OPEN:-1.75,                                      // upper door: centre x, width, height (front, +z); swings out
  cache:null
};
function waterMillGeos(){
  if(WATERMILL.cache) return WATERMILL.cache;
  const S = a => a.map(col), rr = mulberry(9151);
  const STONE = S(['#b3aa98', '#a89f8d', '#bcb3a1', '#a09786', '#b7ab95']), BASE = S(['#716c64', '#67625a', '#7a746b', '#5f5a53']), QUOIN = S(['#cfc6b3', '#c4bba8']);
  const ROOF = S(['#5c4634', '#54402f', '#634c38']), ROOFD = S(['#4a3828', '#433223']), WOOD = S(['#8a6a45', '#7d5f3d', '#96744c']), DKW = S(['#5e4429', '#553d25', '#64492c']);
  const WET = S(['#5a4a36', '#524331', '#4b3d2d']), DARK = S(['#26221e', '#2c2722']), IRON = S(['#4f5357', '#5a5e63']), SACK = S(['#c2ad80', '#b8a378', '#ab976d']), ROPE = S(['#a08a5c']);
  const MOSS = S(['#6f7d4a', '#667443']), FOAM = S(['#e8efef', '#dbe6e8', '#f4f7f6', '#c8dade']);
  const {W, D, X0, Z0, FLOOR, EAVE, RIDGE, BANK, HUB, R, WHEEL_W, PADDLES, DOOR} = WATERMILL, hw = W/2, hd = D/2;
  const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
  const merge = parts => {
    const pos = [], cl = [];
    for(const [g0, m, pick, noCaps] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const Q = g.attributes.position;
      for(let i=0;i<Q.count;i+=3){
        if(noCaps && Math.abs(Q.getY(i)-Q.getY(i+1)) < 1e-4 && Math.abs(Q.getY(i)-Q.getY(i+2)) < 1e-4) continue;    // hidden top and bottom of a solid block
        const set = typeof pick === 'function' ? pick((Q.getX(i)+Q.getX(i+1)+Q.getX(i+2))/3, (Q.getY(i)+Q.getY(i+1)+Q.getY(i+2))/3, (Q.getZ(i)+Q.getZ(i+1)+Q.getZ(i+2))/3) : pick;
        const c = Array.isArray(set) ? set[(rr()*set.length)|0] : set;
        for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); }
      }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); out.userData.shared = true; return out;
  };
  const V = (x, y, z) => new THREE.Vector3(x, y, z), box = (a, b, c, sa, sb, sc) => new THREE.BoxGeometry(a, b, c, sa || 1, sb || 1, sc || 1), ico = (r, d) => new THREE.IcosahedronGeometry(r, d || 0);
  const cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n);
  const strut = (a, b, r, n) => { const d = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()), mid = a.clone().add(b).multiplyScalar(0.5);
    return [cyl(r, r, d.length(), n || 5), new THREE.Matrix4().compose(mid, q, V(1, 1, 1))]; };
  // a straight prism: a convex outline in x-y, extruded depth along z (used for the gables)
  const prism = (pts, depth) => { const p = [], z0 = -depth/2, z1 = depth/2, n = pts.length;
    for(let i=1;i<n-1;i++){ p.push(...pts[0], z1, ...pts[i], z1, ...pts[i+1], z1); p.push(...pts[0], z0, ...pts[i+1], z0, ...pts[i], z0); }
    for(let i=0;i<n;i++){ const a = pts[i], b = pts[(i+1) % n]; p.push(...a, z0, ...b, z0, ...b, z1, ...a, z0, ...b, z1, ...a, z1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return g; };
  // dressed stone: one shade per block (course x run), lighter quoins at the corners, a darker damp band at the foot
  const hash = (a, b) => { const s = Math.sin(a*127.1+b*311.7)*43758.5453; return s-Math.floor(s); };
  // (x0, y0, z0) is the block's low corner and sx, sy, sz its segment size, so each quad of the box is one stone
  const stone = (set, x0, y0, z0, sx, sy, sz, nx, nz) => (x, y, z) => {
    const ix = Math.floor((x-x0)/sx+1e-3), iz = Math.floor((z-z0)/sz+1e-3), course = Math.floor((y-y0)/sy+1e-3), run = ix*31+iz;
    const qx = x0+(Math.max(0, Math.min(nx-1, ix))+0.5)*sx, qz = z0+(Math.max(0, Math.min(nz-1, iz))+0.5)*sz;     // the centre of this stone, so both its triangles agree
    const cx = Math.abs(Math.abs(qx-X0)-hw) < 0.45, cz = Math.abs(Math.abs(qz-Z0)-hd) < 0.45;
    if(cx && cz && y > 0.05 && y < EAVE) return course % 2 ? QUOIN : [QUOIN[1]];
    if(y < 0.25 && rr() < 0.35) return MOSS;
    return [set[Math.floor(hash(course, run)*set.length)]];
  };
  // a box built of stones: centre (x, y, z), size (a, b, c), segments (na, nb, nc); caps dropped unless keep
  const stoneBox = (set, x, y, z, a, b, c, na, nb, nc, keep) => [box(a, b, c, na, nb, nc), M4(x, y, z), stone(set, x-a/2, y-b/2, z-c/2, a/na, b/nb, c/nc, na, nc), !keep];
  const P = [];
  // ---- the undercroft: a solid stone plinth, slightly wider at the foot, with a string course at floor level ----
  P.push(stoneBox(BASE, X0, FLOOR/2, Z0, W+0.16, FLOOR, D+0.16, 7, 4, 8));
  P.push([box(W+0.34, 0.1, D+0.34), M4(X0, FLOOR+0.03, Z0), [QUOIN[1]]]);
  // the bank footing: the water-side wall runs down into the stream, with wing walls holding the bank either side
  P.push(stoneBox(BASE, BANK-0.2, -0.42, Z0, 0.5, 0.85, D+3.2, 1, 2, 9));
  P.push(stoneBox(BASE, BANK-0.2, 0.12, Z0, 0.5, 0.25, D+3.2, 1, 1, 9, true));
  // ---- the mill room above it, and the gables ----
  P.push(stoneBox(STONE, X0, (FLOOR+EAVE)/2, Z0, W, EAVE-FLOOR, D, 7, 7, 8));
  P.push([prism([[-hw, 0], [hw, 0], [0, RIDGE-EAVE-0.05]], D-0.02), M4(X0, EAVE, Z0), (x, y, z) => [STONE[Math.floor(hash(Math.floor(y/0.4), Math.floor((x+20)/0.7))*STONE.length)]]]);
  // ---- roof: two pitched slabs of shingles with an overhang, a ridge board, barge boards ----
  const ov = 0.4, run = Math.hypot(hw+ov, (RIDGE-EAVE)*(hw+ov)/hw), pitch = Math.atan2(RIDGE-EAVE, hw);
  for(const s of [1, -1]){
    const cx = X0+s*(hw+ov)/2, cy = RIDGE-(RIDGE-EAVE)*(hw+ov)/hw/2+0.09;
    P.push([box(run, 0.14, D+0.7, 7, 1, 1), M4(cx, cy, Z0, 0, 0, -s*pitch), (x, y) => (Math.floor((y+0.02)/0.32) % 3 === 0) ? ROOFD : ROOF]);
    for(const e of [1, -1]) P.push([box(run, 0.2, 0.06), M4(cx, cy-0.06, Z0+e*(hd+0.36), 0, 0, -s*pitch), DKW]);
  }
  P.push([box(0.24, 0.16, D+0.76), M4(X0, RIDGE+0.12, Z0), DKW]);
  // ---- front (+z): the upper door's frame and doorway, a landing and stone steps up from the -x side, a hand rail ----
  const fz = Z0+hd, [dx, dw, dh] = DOOR;
  P.push([box(dw+0.02, dh+0.02, 0.06), M4(dx, FLOOR+dh/2, fz-0.02), DARK]);
  P.push([box(0.12, dh+0.12, 0.1), M4(dx-dw/2-0.06, FLOOR+dh/2+0.06, fz+0.02), DKW], [box(0.12, dh+0.12, 0.1), M4(dx+dw/2+0.06, FLOOR+dh/2+0.06, fz+0.02), DKW], [box(dw+0.36, 0.16, 0.12), M4(dx, FLOOR+dh+0.1, fz+0.02), DKW]);
  const lx0 = -1.05, lx1 = 0.75, sd = 1.15;                                     // landing spans x lx0..lx1, sd deep
  P.push(stoneBox(BASE, (lx0+lx1)/2, FLOOR/2, fz+sd/2, lx1-lx0, FLOOR, sd, 3, 4, 2), [box(lx1-lx0+0.08, 0.08, sd+0.08), M4((lx0+lx1)/2, FLOOR+0.0, fz+sd/2), [QUOIN[0]]]);
  const NS = 9, rise = FLOOR/NS, tread = 0.29;
  for(let i=0;i<NS-1;i++){ const h = rise*(i+1), x = lx0-tread*(NS-1-i)+tread/2; P.push([box(tread+0.02, h, sd), M4(x, h/2, fz+sd/2), i % 2 ? BASE : [BASE[0], BASE[2]]], [box(tread+0.04, 0.05, sd+0.04), M4(x, h-0.02, fz+sd/2), [QUOIN[1]]]); }
  const railZ = fz+sd-0.08, bot = lx0-tread*(NS-1);
  for(const [x, y] of [[bot+0.1, rise], [lx0-tread*4, rise*5], [lx0, FLOOR], [lx1-0.06, FLOOR]]) P.push([...strut(V(x, y, railZ), V(x, y+0.95, railZ), 0.035, 5), DKW]);
  P.push([...strut(V(bot+0.1, rise+0.92, railZ), V(lx0, FLOOR+0.92, railZ), 0.03, 5), WOOD], [...strut(V(lx0, FLOOR+0.92, railZ), V(lx1-0.06, FLOOR+0.92, railZ), 0.03, 5), WOOD]);
  // grain sacks on the landing
  for(const [x, z, r] of [[0.35, 0.35, 0.2], [0.55, 0.62, -0.3], [0.45, 0.45, 0.5]]){ const y = FLOOR+(r > 0.4 ? 0.52 : 0.26); P.push([ico(0.2, 1), M4(x, y, fz+z, 0, r, r > 0.4 ? Math.PI/2.3 : 0, 0.95, 1.3, 0.8), SACK]); }
  // ---- windows: dark openings in timber frames ----
  const win = (x, y, z, ry, w, h) => { const c = Math.cos(ry), s = Math.sin(ry), off = (d) => [x+s*d, z+c*d];
    let [a, b] = off(0.0); P.push([box(w, h, 0.06), M4(a, y, b, 0, ry), DARK]);
    [a, b] = off(0.04); P.push([box(w+0.16, 0.08, 0.08), M4(a, y+h/2+0.04, b, 0, ry), DKW], [box(w+0.22, 0.09, 0.16), M4(a, y-h/2-0.045, b, 0, ry), [QUOIN[0]]], [box(0.06, h, 0.06), M4(a, y, b, 0, ry), DKW]);
    for(const e of [-1, 1]){ const ex = x+Math.cos(ry)*e*(w/2+0.04), ez = z-Math.sin(ry)*e*(w/2+0.04), [p, q] = [ex+s*0.04, ez+c*0.04]; P.push([box(0.08, h, 0.08), M4(p, y, q, 0, ry), DKW]); } };
  win(X0+hw+0.01, 3.35, Z0+1.45, Math.PI/2, 0.7, 0.85);                         // water side, over the wheel
  win(X0+hw+0.01, 3.35, Z0-1.5, Math.PI/2, 0.7, 0.85);
  win(X0-hw-0.01, 3.35, Z0-0.9, -Math.PI/2, 0.7, 0.85);                        // land side
  win(1.0, 3.25, fz+0.01, 0, 0.6, 0.75);                                        // front, beside the door
  win(X0, 3.3, Z0-hd-0.01, Math.PI, 0.75, 0.85);                                // back
  win(X0, 5.45, fz+0.01, 0, 0.4, 0.45);                                         // a small gable light
  for(const [x, z, ry] of [[X0-hw-0.09, Z0+1.4, -Math.PI/2], [X0+0.9, Z0-hd-0.09, Math.PI], [X0+hw+0.09, Z0+1.9, Math.PI/2]]) win(x, 0.95, z, ry, 0.22, 0.5);   // undercroft slits
  // ---- land side (-x): the undercroft door, and the sack hoist: a loading hatch under a beam with a rope ----
  const lx = X0-hw-0.09;
  P.push([box(0.06, 1.2, 0.8, 1, 1, 3), M4(lx-0.03, 0.6, Z0-0.6), (x, y, z) => Math.floor((z+20)/0.27) % 2 ? DKW : [DKW[2]]], [cyl(0.4, 0.4, 0.06, 8), M4(lx-0.03, 1.2, Z0-0.6, 0, 0, Math.PI/2), DKW]);
  P.push([cyl(0.53, 0.53, 0.06, 8), M4(lx, 1.2, Z0-0.6, 0, 0, Math.PI/2), [QUOIN[0]]], ...[-1, 1].map(e => [box(0.06, 1.2, 0.13), M4(lx, 0.6, Z0-0.6+e*0.465), [QUOIN[0]]]), [box(0.1, 0.1, 0.06), M4(lx-0.07, 0.62, Z0-0.35), IRON]);
  P.push([box(0.07, 1.25, 0.9, 1, 1, 3), M4(X0-hw-0.02, 2.55, Z0+0.9), (x, y, z) => Math.floor((z+20)/0.3) % 2 ? DKW : [DKW[2]]], [box(0.12, 0.12, 1.12), M4(X0-hw-0.05, 3.22, Z0+0.9), DKW], [box(0.12, 0.12, 1.12), M4(X0-hw-0.05, 1.9, Z0+0.9), [QUOIN[0]]]);
  P.push([box(1.05, 0.16, 0.16), M4(X0-hw-0.42, EAVE-0.25, Z0+0.9), DKW], [...strut(V(X0-hw-0.02, EAVE-0.95, Z0+0.9), V(X0-hw-0.62, EAVE-0.32, Z0+0.9), 0.04, 5), DKW],
    [cyl(0.07, 0.07, 0.12, 6), M4(X0-hw-0.82, EAVE-0.4, Z0+0.9, Math.PI/2), WOOD], [...strut(V(X0-hw-0.82, EAVE-0.46, Z0+0.9), V(X0-hw-0.82, 2.3, Z0+0.9), 0.012, 3), ROPE], [box(0.05, 0.14, 0.03), M4(X0-hw-0.82, 2.25, Z0+0.9), IRON]);
  // a sack and a barrow-load of sacks by the undercroft door
  P.push([ico(0.21, 1), M4(lx-0.45, 0.27, Z0-1.5, 0, 0.4, 0, 0.95, 1.3, 0.8), SACK], [ico(0.2, 1), M4(lx-0.35, 0.2, Z0-1.95, 0, 0, Math.PI/2.2, 0.9, 1.25, 0.8), SACK]);
  // ---- water side (+x): the bearing block for the axle, the outer pier standing in the stream ----
  const [hx, hy, hz] = HUB, px = hx+WHEEL_W/2+0.55;
  P.push([box(0.3, 0.42, 0.62), M4(BANK+0.15, hy, hz), DKW], [box(0.36, 0.08, 0.7), M4(BANK+0.16, hy-0.23, hz), [QUOIN[0]]]);
  P.push(stoneBox(BASE, px, (hy-0.2-0.85)/2, hz, 0.56, hy+0.65, 1.05, 1, 4, 2), [box(0.68, 0.12, 1.17), M4(px, hy-0.18, hz), [QUOIN[1]]]);
  P.push([box(0.4, 0.28, 0.55), M4(px, hy-0.02, hz), DKW], [box(0.42, 0.05, 0.57), M4(px, hy+0.13, hz), IRON]);
  // a cutwater on the upstream and downstream ends of the pier, so it reads as standing in moving water
  for(const e of [1, -1]) P.push([cyl(0.52, 0.52, hy+0.45, 3, 1), M4(px, (hy-0.2-0.85)/2-0.1, hz+e*0.52, 0, e > 0 ? 0 : Math.PI, 0, 0.55, 1, 0.45), BASE]);
  const mill = merge(P);

  // ---- the wheel, in hub space: axle along x; two rims, eight spokes a side, sixteen paddles ----
  const Wp = [], hw2 = WHEEL_W/2, N = PADDLES;
  Wp.push([cyl(0.1, 0.1, px-BANK+0.2, 8), M4((BANK+px)/2-hx-0.05, 0, 0, 0, 0, Math.PI/2), IRON.map(c => c.clone().lerp(DKW[0], 0.5))]);
  Wp.push([cyl(0.26, 0.26, WHEEL_W+0.16, 8), M4(0, 0, 0, 0, 0, Math.PI/2), DKW]);
  for(const x of [-hw2-0.02, hw2+0.02, 0]) Wp.push([cyl(0.275, 0.275, 0.05, 8), M4(x, 0, 0, 0, 0, Math.PI/2), IRON]);
  for(const side of [-1, 1]){
    const x = side*(hw2-0.04), rr0 = R-0.32, chord = 2*rr0*Math.sin(Math.PI/N)+0.03;
    for(let i=0;i<N;i++){ const a = (i+0.5)/N*Math.PI*2; Wp.push([box(0.09, 0.17, chord), M4(x, rr0*Math.cos(a), rr0*Math.sin(a), a), WOOD]); }
    for(let i=0;i<8;i++){ const a = (i+0.25)/8*Math.PI*2, r0 = 0.24, r1 = rr0, rm = (r0+r1)/2;
      Wp.push([box(0.08, r1-r0, 0.1), M4(x, rm*Math.cos(a), rm*Math.sin(a), a), DKW]); }
  }
  for(let i=0;i<N;i++){ const a = i/N*Math.PI*2, rm = R-0.24;                   // paddles (floats), radial boards reaching to R, darker where they get wet
    Wp.push([box(WHEEL_W+0.06, 0.48, 0.05), M4(0, rm*Math.cos(a), rm*Math.sin(a), a), WET]);
    Wp.push([box(0.06, 0.4, 0.06), M4(-hw2+0.04, (R-0.44)*Math.cos(a+0.06), (R-0.44)*Math.sin(a+0.06), a), DKW]); }
  const wheel = merge(Wp);

  // ---- the upper door: plank leaf, hinge at its -x edge ----
  const door = merge([[box(dw, dh, 0.06, 4, 1, 1), M4(dw/2, dh/2, 0), (x) => Math.floor(x/0.25) % 2 ? WOOD : [WOOD[1], DKW[2]]],
    [box(dw-0.06, 0.1, 0.03), M4(dw/2, 0.4, 0.045), DKW], [box(dw-0.06, 0.1, 0.03), M4(dw/2, dh-0.4, 0.045), DKW], [box(0.09, 0.09, 0.04), M4(dw-0.14, dh/2, 0.06), IRON]]);

  // ---- white water churned up where the paddles meet the stream (origin on the water surface under the hub; +z is downstream) ----
  const F = [], fr = mulberry(9157);
  for(let i=0;i<16;i++){ const u = i/15, z = -0.6+u*2.6, s = 0.16+0.22*(1-u)*fr()+0.06;
    F.push([ico(s, 0), M4((fr()-0.5)*(WHEEL_W+0.3*u), s*0.2, z+(fr()-0.5)*0.3, fr()*3, fr()*3, 0, 1.2, 0.35, 1.3), FOAM]); }
  const foam = merge(F);
  return WATERMILL.cache = {mill, wheel, door, foam};
}
function buildWaterMill(seed){
  const geo = waterMillGeos(), g = new THREE.Group(), W = WATERMILL;
  const mk = (ge, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
  mk(geo.mill, g);
  const wheel = new THREE.Group(); wheel.position.set(...W.HUB); g.add(wheel); mk(geo.wheel, wheel);
  const door = new THREE.Group(); door.position.set(W.DOOR[0]-W.DOOR[1]/2, W.FLOOR, W.Z0+W.D/2+0.01); g.add(door); mk(geo.door, door);
  const foam = new THREE.Group(); foam.position.set(W.HUB[0], W.WATER_Y, W.HUB[2]); g.add(foam); const fm = mk(geo.foam, foam); fm.castShadow = false;
  // the wheel starts at a seeded angle so neighbouring mills don't turn in step
  const r = mulberry((seed || 1)*7919+11); wheel.rotation.x = r()*Math.PI*2;
  return {g, wheel, door, foam, seed, current:0, open:0, flow:1, rate:0};
}
function poseWaterMill(m, pose, t, dt){
  // still: wheel stopped, door shut. turning: the current turns the wheel. working: turning, door open. state: the game sets m.current (m/s, 0 = stopped) and m.open (0..1).
  const W = WATERMILL, cur = pose === 'state' ? Math.max(0, m.current) : pose === 'still' ? 0 : W.CURRENT;
  const open = pose === 'state' ? Math.max(0, Math.min(1, m.open)) : pose === 'working' ? 1 : 0;
  const target = W.RIM*cur/W.R;                                                  // rad/s
  m.rate += (target-m.rate)*Math.min(1, dt*0.7);                                 // a heavy wheel takes a few seconds to spin up or run down
  const f = m.flow < 0 ? -1 : 1;                                                 // flow +1: the current runs toward -z (game north); -1: toward +z
  m.wheel.rotation.x = (m.wheel.rotation.x+dt*m.rate*f) % (Math.PI*2);
  m.door.rotation.y = W.DOOR_OPEN*open;
  const k = Math.min(1, m.rate/Math.max(1e-6, W.RIM*W.CURRENT/W.R));
  m.foam.visible = k > 0.08; m.foam.scale.set(1, 0.6+0.5*k+0.12*Math.sin(t*5.3), -f*(0.5+0.5*k));   // the foam trails downstream, more of it the faster the wheel
}
