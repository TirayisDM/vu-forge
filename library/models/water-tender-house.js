// ===== MODEL: waterHouse =====
// The Water Tender's house: a small T-shaped sod house with turf roofs, plank gables, a stone chimney, blue front door and a second blue door at the back of the T's stem. When the Tender gets the water wagon, the same house gains a yard at the back door: a small railed paddock for one horse, a lean-to roof in the corner of the T with a feed trough under it, a stone water trough, and a gravel strip where the wagon parks.
// Size: house 6.4 x 6.4 m on the ground (21 x 21 ft), 4.4 m to the chimney top (14.4 ft); the tall build for an Unt'garoth 5.5 m (18.1 ft). With the wagon yard 11.6 x 13.1 m (38 x 43 ft), plus stepping stones in front. Meshes: 3, or 7 with the yard. Triangles: about 5,900, or 7,900 with the yard (tall: 6,800 and 8,800).
// Pivots: front and back (doors, hinged; rotation.y negative swings each one outward), gate (hinged on its far post; rotation.y positive swings it into the paddock), yard (group with everything the upgrade adds), water (trough surface, slides on y), feed (oats and hay, scales on y).
// Poses: closed, open, wagonclosed, wagonopen, state (the game drives m.stage, m.front.open, m.back.open, m.gate.open, m.level, m.fodder). Extra groups: none.
const WATERHOUSE = {
  W:6.4, D:3.4, STEM:3.2, REACH:3.0, FRONT:3.2,                                 // m: the bar's width and depth, the stem's width and length, z of the front wall. The bar runs back to z = -0.2, the stem to z = -3.2
  WALL:2.3, DOOR:[1.0, 2.0], TALLWALL:3.45, TALLDOOR:[1.45, 3.15],              // wall height and doors; the tall build is for an Unt'garoth up to 3.05 m
  PITCH:0.68, TURF:0.24, EAVE:0.35,                                             // roof rise per metre, thickness of the turf, overhang
  YARD:{x0:-3.2, x1:4.6, z:-9.6, FENCE:1.4, SPAN:2.5, RAILS:[0.45, 0.85, 1.25]},
  GATE:{x:-3.2, z0:-6.4, z1:-4.0},                                              // the gate, between the paddock and the wagon strip
  LEAN:{x0:1.6, x1:4.6, z0:-0.2, z1:-3.4, LOW:2.35},                            // the lean-to: open to the paddock at z1
  TROUGH:{x:-2.65, z:-7.8, L:1.5, W:0.56, RIM:0.55, BUCKETS:4},                 // water trough, long side along z
  FEED:{x:3.05, z:-0.72, L:2.0, W:0.5, RIM:0.8},                                // feed trough, long side along x
  STRIP:{x:-4.95, W:2.7, z0:2.6, z1:-8.8},                                      // the wagon strip runs past the side of the house, so the wagon drives through and never backs up
  PARK:{x:-4.95, z:-1.5, yaw:Math.PI},                                          // put the wagon here; HORSE.shafts is where its horse then stands
  HORSE:{shafts:{x:-4.95, z:-4.15, yaw:Math.PI}, stall:{x:3.05, z:-2.42, yaw:0}, drink:{x:-0.98, z:-8.15, yaw:-Math.PI/2}},
  SMOKE:[2.0, 4.35, 1.5], TALLSMOKE:[2.0, 5.5, 1.5],                            // top of the chimney
  cache:{}
};
function waterHouseGeos(v, tall){
  const key = v+'_'+(tall ? 1 : 0); if(WATERHOUSE.cache[key]) return WATERHOUSE.cache[key];
  const H = WATERHOUSE, S = a => a.map(col), PI = Math.PI, rr = mulberry(6151+v*83), any = a => a[(rr()*a.length)|0], WALL = tall ? H.TALLWALL : H.WALL, [DW, DH] = tall ? H.TALLDOOR : H.DOOR;
  const EARTH = S(['#6d5337', '#624a31', '#775c3e', '#584229']), MOSSY = S(['#6e6f3c', '#65663a', '#777a42']), GRASS = S([['#6f963f', '#648a39', '#7ba248', '#5c8035'], ['#86994a', '#7a8e42', '#92a553', '#6f833c'], ['#5f8c43', '#55803c', '#6a984c', '#4d7637']][v]), ROOT = S(['#5a4329', '#4f3a24']);
  const WD = S([['#8a6f52', '#7f664b', '#957a5b'], ['#9a958a', '#8e897e', '#a6a196'], ['#6a5038', '#5e4631', '#745940']][v]), DK = WD.map(c => c.clone().multiplyScalar(0.72)), LOG = S(['#6b5238', '#5f4831']), CUT = S(['#b8965f', '#ab8a56']);
  const BLUE = S(['#3f7f96', '#38748a', '#478aa2']), GLASS = S(['#f0c66a', '#e8b955']), PIT = S(['#1d1712']), IRON = S(['#4a4744', '#54514d']), STONE = S(['#8a867e', '#7d7972', '#97938a', '#726e67']), POT = S(['#a65f3f', '#98563a']);
  const DIRT = S(['#8a7558', '#806c51', '#937d5f']), MUD = S(['#6b5a43', '#62523d']), GRAVEL = S(['#a39c8c', '#989181', '#aea797', '#8d8677']), RUT = S(['#857d6d', '#7b7364']), ROOF = S(['#6f5a44', '#665240', '#77614a']), STRAW = S(['#d8c278', '#cdb76e', '#e0cb84']), HAY = S(['#b9a75a', '#c7b466', '#ab9a50']), OATS = S(['#d9bd7a', '#cfb16c']);
  const WATER = S(['#5d8aa0', '#668fa3', '#7099ac']), LEATH = S(['#3a261a', '#442d1f']), PETAL = S([['#f2e8c8', '#e9d05a'], ['#e58fa0', '#f2e8c8'], ['#b9a2dc', '#f0e3a0']][v]);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(V(x || 0, y || 0, z || 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), V(sx || 1, sy || 1, sz || 1));
  const merge = (parts, floor) => { const pos = [], cl = [];
    for(const [g0, m, pick] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; if(m) g.applyMatrix4(m); const Q = g.attributes.position, one = pick.one ? any(pick.one) : null;
      for(let i=0;i<Q.count;i+=3){ const c = one || any(typeof pick === 'function' ? pick(i/3) : pick); for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), floor ? Math.max(0, Q.getY(i+k)) : Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); } }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); out.computeVertexNormals(); out.userData.shared = true; return out; };
  const box = (a, b, c) => new THREE.BoxGeometry(a, b, c), cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n), ico = (r, d) => new THREE.IcosahedronGeometry(r, d || 0), one = a => ({one:a});
  const raw = p => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p.flatMap(q => [q.x, q.y, q.z]), 3)); return g; };
  const quad = (a, b, c, d) => [a, b, c, a, c, d];                              // counter-clockwise from the side you see
  const patch = (x, z, rx, rz, set) => { const g = new THREE.CircleGeometry(1, 10), p = g.attributes.position; for(let i=1;i<p.count;i++){ const k = i === p.count-1 ? 1 : 0.78+rr()*0.35; p.setXYZ(i, p.getX(i)*k, p.getY(i)*k, 0); } p.setXYZ(p.count-1, p.getX(1), p.getY(1), 0); return [g, M4(x, 0.006, z, -PI/2, 0, 0, rx, rz, 1), set]; };
  const b = [], y = [];                                                         // the house, and what the upgrade adds
  const zb = H.FRONT-H.D, zs = zb-H.REACH, zc = H.FRONT-H.D/2;                  // back of the bar, end of the stem, middle of the bar
  // ---- sod walls: bricks of turf in courses round a dark core, cut round the openings. A wall is given by the middle of its outer face, its heading and its length ----
  const rows = Math.round(WALL/0.383), rh = WALL/rows;
  const wall = (cx, cz, yaw, len, holes) => { const at = (u, h, d, w, t, dp, set) => { const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(cx, 0, cz).multiply(M4(u, h, -d)); b.push([box(w, t, dp), m, set]); };
    for(let r=0;r<rows;r++){ let u = -len/2, first = r % 2; while(u < len/2-0.01){ let w = first ? 0.46 : 0.8+rr()*0.22; first = 0; if(len/2-u-w < 0.3) w = len/2-u; let bits = [[u, u+w, r*rh, (r+1)*rh]]; u += w;
      for(const o of holes){ const a0 = o.u-o.w/2, a1 = o.u+o.w/2, n = []; for(const [p, q, lo, hi] of bits){ if(q <= a0 || p >= a1 || hi <= o.y0 || lo >= o.y1){ n.push([p, q, lo, hi]); continue; } if(p < a0) n.push([p, a0, lo, hi]); if(q > a1) n.push([a1, q, lo, hi]); const s = Math.max(p, a0), e = Math.min(q, a1); if(lo < o.y0) n.push([s, e, lo, o.y0]); if(hi > o.y1) n.push([s, e, o.y1, hi]); } bits = n; }
      const base = rr() < (r === 0 ? 0.55 : 0.2) ? MOSSY : EARTH, c = [any(base)], out = 0.012*(rows-r)+rr()*0.035;
      for(const [p, q, lo, hi] of bits) if(q-p > 0.03 && hi-lo > 0.03) at((p+q)/2, (lo+hi)/2, 0.14-out, q-p-0.012, hi-lo-0.014, 0.3, i => i === 4 || i === 5 ? MOSSY : c); } }        // grass still showing on top of each brick
    for(const o of holes){ const h = o.y1-o.y0, my = (o.y0+o.y1)/2; at(o.u, my, 0.235, o.w, h, 0.03, PIT);
      for(const s of [-1, 1]) at(o.u+s*(o.w/2-0.035), my, 0.07, 0.09, h, 0.26, one(DK)); at(o.u, o.y1+0.05, 0.05, o.w+0.36, 0.14, 0.3, one(DK));                                 // jambs, and a lintel let into the sod
      if(o.win){ at(o.u, o.y0-0.02, 0.0, o.w+0.2, 0.07, 0.3, one(WD)); at(o.u, my, 0.13, o.w-0.1, h-0.04, 0.03, GLASS); at(o.u, my, 0.11, 0.04, h-0.04, 0.04, DK); at(o.u, my, 0.11, o.w-0.1, 0.04, 0.04, DK);
        if(o.shut) for(const s of [-1, 1]) at(o.u+s*(o.w/2+0.19), my, -0.09, 0.3, h, 0.035, one(BLUE)); }
      else at(o.u, 0.03, 0.06, o.w+0.1, 0.06, 0.42, one(STONE)); } };
  const wy = tall ? 1.35 : 0.95, wh = 0.75, win = (u, w, shut) => ({u, w, y0:wy, y1:wy+wh, win:true, shut}), door = {u:0, w:DW+0.12, y0:0, y1:DH+0.06};
  b.push([box(H.W-0.5, WALL+0.1, H.D-0.5), M4(0, WALL/2+0.05, zc), EARTH], [box(H.STEM-0.5, WALL+0.1, H.REACH), M4(0, WALL/2+0.05, zb-H.REACH/2+0.25), EARTH]);
  wall(0, H.FRONT, 0, H.W, [door, win(-2.0, 0.8, 1), win(2.0, 0.8, 1)]);                                   // front
  wall(H.W/2, zc, PI/2, H.D, []); wall(-H.W/2, zc, -PI/2, H.D, [win(0, 0.7)]);                              // ends of the bar
  for(const s of [-1, 1]) wall(s*(H.W+H.STEM)/4, zb, PI, (H.W-H.STEM)/2, []);                                // back of the bar, either side of the stem
  wall(H.STEM/2, zb-H.REACH/2, PI/2, H.REACH, []); wall(-H.STEM/2, zb-H.REACH/2, -PI/2, H.REACH, [win(0.1, 0.7)]);
  wall(0, zs, PI, H.STEM, [door]);                                                                         // the back door, in the end of the stem
  // ---- roofs: a thick lumpy turf over boards. The ridge runs along the local x ----
  const topAt = (half, d) => WALL+0.28+(half-Math.abs(d))*H.PITCH;                                          // top of the turf, d metres from the ridge line
  const roof = (cx, cz, yaw, half, L, nx) => { const E = half+H.EAVE, ns = 4, m = new THREE.Matrix4().makeRotationY(yaw).setPosition(cx, 0, cz), P = [], F = [], top = [], edge = [], under = [];
    for(let i=0;i<=nx;i++){ P.push([]); F.push([]); for(let j=-ns;j<=ns;j++){ const x = (i/nx-0.5)*L, z = j/ns*E, h = topAt(half, z); F[i].push(V(x, h-H.TURF, z)); P[i].push(V(x+(i && i < nx ? (rr()-0.5)*0.16 : (rr()-0.5)*0.08), h+(rr()-0.5)*0.09-(j ? 0 : 0.09), z+(Math.abs(j) < ns && j ? (rr()-0.5)*0.12 : 0))); } }
    for(let i=0;i<nx;i++){ for(let j=0;j<2*ns;j++) top.push(...quad(P[i][j], P[i][j+1], P[i+1][j+1], P[i+1][j])); const n = 2*ns; edge.push(...quad(F[i][n], F[i+1][n], P[i+1][n], P[i][n]), ...quad(F[i+1][0], F[i][0], P[i][0], P[i+1][0])); }
    for(let j=0;j<2*ns;j++) edge.push(...quad(F[nx][j+1], F[nx][j], P[nx][j], P[nx][j+1]), ...quad(F[0][j], F[0][j+1], P[0][j+1], P[0][j]));
    const n = 2*ns; under.push(...quad(F[0][ns], F[nx][ns], F[nx][n], F[0][n]), ...quad(F[0][0], F[nx][0], F[nx][ns], F[0][ns]));
    b.push([raw(top), m.clone(), GRASS], [raw(edge), m.clone(), ROOT], [raw(under), m.clone(), DK]);
    const lx = L/2-0.02; return {m, E, L, lx}; };
  const bar = roof(0, zc, 0, H.D/2, H.W+0.5, 9), stem = roof(0, (zc+zs-0.25)/2, PI/2, H.STEM/2, zc-zs+0.25, 7);
  // ---- plank gables with a boarded edge and the ends of the ridge and eave logs ----
  const gable = (cx, cz, yaw, half) => { const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(cx, 0, cz), n = Math.round(half*2/0.27), w = half*2/n, h = d => topAt(half, d)-H.TURF+0.03;
    for(let i=0;i<n;i++){ const a = -half+i*w+0.006, e = a+w-0.012, z = -0.1+(i % 2)*0.012; b.push([raw([...quad(V(a, WALL-0.02, z), V(e, WALL-0.02, z), V(e, h(e), z), V(a, h(a), z))]), m.clone(), one(WD)]); }
    b.push([box(half*2+0.1, 0.12, 0.16), m.clone().multiply(M4(0, WALL+0.02, -0.04)), one(DK)]);
    for(const d of [0, -half*0.52, half*0.52]) b.push([cyl(0.085, 0.085, 0.4, 7), m.clone().multiply(M4(d, topAt(half, d)-H.TURF-0.1, 0.05, PI/2)), i => i > 13 ? CUT : LOG]);
    const r = Math.atan(H.PITCH), l = (half+H.EAVE)/Math.cos(r); for(const s of [-1, 1]) b.push([box(l, 0.13, 0.05), m.clone().multiply(M4(s*(half+H.EAVE)/2, topAt(half, (half+H.EAVE)/2)-H.TURF-0.02, 0.235, 0, 0, -s*r)), one(DK)]); };
  gable(H.W/2, zc, PI/2, H.D/2); gable(-H.W/2, zc, -PI/2, H.D/2); gable(0, zs, PI, H.STEM/2);
  // ---- tufts and a few flowers on the turf ----
  const tuft = (x, z) => { const d1 = Math.abs(z-zc), d2 = Math.abs(x), h = Math.max(d1 < H.D/2+0.3 ? topAt(H.D/2, d1) : 0, z < zc && d2 < H.STEM/2+0.3 ? topAt(H.STEM/2, d2) : 0); if(!h) return; const f = rr() < 0.4; b.push([new THREE.ConeGeometry(0.06+rr()*0.04, 0.13+rr()*0.1, 4), M4(x, h+0.04, z, (rr()-0.5)*0.4, rr()*3, (rr()-0.5)*0.4), GRASS]); if(f) b.push([ico(0.045), M4(x+0.05, h+0.13, z), one(PETAL)]); };
  for(let i=0;i<30;i++) tuft((rr()-0.5)*(H.W+0.2), zc+(rr()-0.5)*(H.D+0.4)); for(let i=0;i<14;i++) tuft((rr()-0.5)*(H.STEM+0.3), zb-0.3-rr()*(H.REACH-0.2));
  // ---- fieldstone chimney ----
  const [qx, qy, qz] = tall ? H.TALLSMOKE : H.SMOKE, c0 = topAt(H.D/2, qz-zc)-0.3, cn = Math.ceil((qy-0.2-c0)/0.24), ch = (qy-0.2-c0)/cn;
  for(let i=0;i<cn;i++) for(const s of [-1, 1]) b.push([box(i % 2 ? 0.3+rr()*0.03 : 0.6, ch-0.012, i % 2 ? 0.6 : 0.3+rr()*0.03), M4(qx+(i % 2 ? s*0.15 : 0), c0+ch*(i+0.5), qz+(i % 2 ? 0 : s*0.15), 0, (rr()-0.5)*0.05), one(STONE)]);
  b.push([box(0.72, 0.08, 0.72), M4(qx, qy-0.18, qz), one(STONE)], [cyl(0.13, 0.16, 0.24, 8), M4(qx, qy-0.1, qz), POT], [cyl(0.1, 0.1, 0.01, 8), M4(qx, qy+0.021, qz), PIT]);
  // ---- signs of the trade: a rain barrel under the front eave, two buckets and a yoke by the back door, a doorstep path ----
  const cask = (x, z) => { b.push([cyl(0.25, 0.21, 0.34, 10), M4(x, 0.61, z, PI), one(WD)], [cyl(0.25, 0.21, 0.44, 10), M4(x, 0.22, z), WD], [cyl(0.258, 0.258, 0.05, 10), M4(x, 0.46, z), IRON], [cyl(0.228, 0.224, 0.05, 10), M4(x, 0.12, z), IRON], [cyl(0.19, 0.19, 0.01, 10), M4(x, 0.782, z), WATER]); }; cask(2.98, H.FRONT+0.36);
  const pail = (x, yy, z) => b.push([cyl(0.15, 0.115, 0.27, 8), M4(x, yy, z), WD], [cyl(0.148, 0.142, 0.03, 8), M4(x, yy+0.05, z), IRON], [cyl(0.12, 0.12, 0.01, 8), M4(x, yy+0.131, z), PIT]);
  b.push([box(0.62, 0.05, 0.3), M4(-1.2, 0.4, zs-0.26), one(WD)]); for(const s of [-1, 1]) b.push([box(0.05, 0.38, 0.26), M4(-1.2+s*0.25, 0.19, zs-0.26), one(DK)]); pail(-1.34, 0.56, zs-0.26); pail(-1.02, 0.56, zs-0.26);
  b.push([box(0.95, 0.07, 0.07), M4(1.13, 1.62, zs-0.12, 0, 0, 0.06), one(LOG)], [box(0.26, 0.05, 0.12), M4(1.13, 1.63, zs-0.13, 0, 0, 0.06), one(LOG)]); for(const s of [-1, 1]) b.push([box(0.02, 0.42, 0.02), M4(1.13+s*0.42, 1.41+s*0.025, zs-0.12), IRON]);   // the carrying yoke on its pegs
  for(const [x, z, r] of [[0.05, 3.85, 0.3], [-0.1, 4.45, 0.27], [0.08, 5.0, 0.29]]) b.push([cyl(r, r*1.05, 0.05, 7), M4(x, 0.025, z, 0, rr()*3), one(STONE)]);
  // =============== the wagon upgrade ===============
  const Y = H.YARD, G = H.GATE, L = H.LEAN, T = H.TROUGH, F = H.FEED, Q = H.STRIP;
  // ---- paddock fence, as the big horse paddock's: rails outside the posts ----
  const post = (x, z, h, w) => y.push([box(w || 0.16, h || Y.FENCE+0.05, w || 0.16), M4(x, (h || Y.FENCE+0.05)/2, z, 0, (rr()-0.5)*0.12), one(w ? DK : WD)]);
  const run = (x0, z0, x1, z1, skipA, skipB) => { const len = Math.hypot(x1-x0, z1-z0), n = Math.max(1, Math.round(len/Y.SPAN)), a = Math.atan2(x1-x0, z1-z0);
    for(let i=skipA ? 1 : 0;i<=n-(skipB ? 1 : 0);i++) post(x0+(x1-x0)*i/n, z0+(z1-z0)*i/n);
    for(let i=0;i<n;i++) for(const h of Y.RAILS) y.push([box(0.05, 0.14, len/n+0.1), M4(x0+(x1-x0)*(i+0.5)/n-Math.cos(a)*0.09, h+(rr()-0.5)*0.03, z0+(z1-z0)*(i+0.5)/n+Math.sin(a)*0.09, 0, a), one(WD)]); };
  run(L.x1, L.z1, Y.x1, Y.z, true); run(Y.x1, Y.z, Y.x0, Y.z, true); run(Y.x0, Y.z, G.x, G.z0, true, true); run(G.x, G.z1, Y.x0, zb-0.12, true);
  post(G.x, G.z0, Y.FENCE+0.4, 0.22); post(G.x, G.z1, Y.FENCE+0.4, 0.22);
  // ---- lean-to in the corner of the T: its boards rest on the stem's turf (or, on the tall house, on the wall), two log posts, plank side wall ----
  const hx = tall ? L.x0-0.02 : 1.0, hy = tall ? 3.0 : topAt(H.STEM/2, 1.0)-0.02, k = (hy-L.LOW)/(L.x1-hx), ux = L.x1+0.35, uy = L.LOW-0.35*k, sl = Math.atan(k), rl = Math.hypot(ux-hx, hy-uy), yAt = x => L.LOW+(L.x1-x)*k;   // yAt: underside of the rafters' boards
  const z0 = zb-0.02, z1 = L.z1-0.35, nb = 9, bw = (z0-z1)/nb; for(let i=0;i<nb;i++) y.push([box(rl, 0.05, bw-0.01), M4((hx+ux)/2, (hy+uy)/2+0.085+(i % 2)*0.014, z0-(i+0.5)*bw, 0, 0, -sl), one(ROOF)]);
  for(const z of [zb-0.4, (zb+L.z1)/2, L.z1]) y.push([box(rl-0.1, 0.12, 0.1), M4((hx+ux)/2, (hy+uy)/2, z, 0, 0, -sl), one(DK)]);
  for(const [x, z] of [[L.x1, zb-0.1], [L.x1, L.z1], [L.x0+0.12, L.z1]]) y.push([cyl(0.09, 0.105, yAt(x)-0.02, 7), M4(x, (yAt(x)-0.02)/2, z), LOG]);
  const pl = 11, ps = (zb-L.z1-0.2)/pl; for(let i=0;i<pl;i++) y.push([box(0.04, yAt(L.x1)-0.22, ps-0.012), M4(L.x1+0.07, (yAt(L.x1)-0.22)/2+0.06, zb-0.1-(i+0.5)*ps), one(WD)]);
  const sn = 5, sw = (L.x1-H.W/2-0.02)/sn; for(let i=0;i<sn;i++){ const x = H.W/2+0.02+(i+0.5)*sw, h = yAt(x)-0.1; y.push([box(sw-0.012, h-0.06, 0.04), M4(x, h/2+0.03, zb-0.05), one(WD)]); }
  y.push([box(L.x1-L.x0-0.25, 0.04, L.z0-L.z1-0.2), M4((L.x0+L.x1)/2+0.06, 0.02, (L.z0+L.z1)/2), STRAW]);
  y.push([new THREE.TorusGeometry(0.2, 0.05, 4, 9), M4(L.x0+0.14, 1.65, -2.55, 0, PI/2, 0, 1, 1.25, 1), LEATH], [cyl(0.025, 0.025, 0.22, 5), M4(L.x0+0.1, 1.9, -2.55, 0, 0, PI/2), LOG], [box(0.03, 0.6, 0.05), M4(L.x0+0.1, 1.55, -2.95), LEATH], [cyl(0.025, 0.025, 0.22, 5), M4(L.x0+0.1, 1.86, -2.95, 0, 0, PI/2), LOG]);   // collar and reins on their pegs
  // ---- feed trough: planks on crossed legs, a partition for hay and oats ----
  for(const s of [-1, 1]) y.push([box(F.L, 0.32, 0.04), M4(F.x, F.RIM-0.16, F.z+s*(F.W/2-0.02), s*0.12), one(WD)], [box(0.04, 0.3, F.W-0.06), M4(F.x+s*(F.L/2-0.03), F.RIM-0.17, F.z), one(DK)], [box(0.09, F.RIM-0.28, 0.07), M4(F.x+s*(F.L/2-0.25), (F.RIM-0.28)/2, F.z-0.15), one(DK)], [box(0.09, F.RIM-0.28, 0.07), M4(F.x+s*(F.L/2-0.25), (F.RIM-0.28)/2, F.z+0.15), one(DK)]);
  y.push([box(F.L-0.06, 0.04, F.W-0.08), M4(F.x, F.RIM-0.3, F.z), DK], [box(0.03, 0.26, F.W-0.08), M4(F.x+0.35, F.RIM-0.17, F.z), one(DK)]);
  // ---- water trough: hollowed stone on two blocks ----
  for(const s of [-1, 1]) y.push([box(0.08, 0.42, T.L), M4(T.x+s*(T.W/2-0.04), T.RIM-0.21, T.z), STONE], [box(T.W-0.16, 0.42, 0.08), M4(T.x, T.RIM-0.21, T.z+s*(T.L/2-0.04)), STONE], [box(T.W+0.06, 0.15, 0.24), M4(T.x, 0.075, T.z+s*0.5), one(STONE)]);
  y.push([box(T.W-0.1, 0.08, T.L-0.1), M4(T.x, 0.18, T.z), one(STONE)]);
  // ---- the wagon strip: gravel with two wheel ruts, edging stones, a hitching post with a ring, and a lantern post by the gate ----
  const gr = [], gn = 11, ew = []; for(let i=0;i<=gn;i++){ const z = Q.z0+(Q.z1-Q.z0)*i/gn, t = i === 0 || i === gn ? 0.35 : 0; ew.push([V(Q.x-Q.W/2+t+rr()*0.16, 0.008, z), V(Q.x+Q.W/2-t-rr()*0.16, 0.008, z)]); }
  for(let i=0;i<gn;i++){ const [a, c] = ew[i], [d, e] = ew[i+1], p = a.clone().lerp(c, 0.5), q = d.clone().lerp(e, 0.5); gr.push(...quad(a, p, q, d), ...quad(p, c, e, q)); }
  y.push([raw(gr).applyMatrix4(M4(0, 0, 0)), null, GRAVEL]);
  for(const s of [-1, 1]) for(let i=0;i<5;i++) y.push([new THREE.PlaneGeometry(0.15+rr()*0.05, 2.1), M4(Q.x+s*0.72+(rr()-0.5)*0.04, 0.013+(i % 2)*0.002, Q.z0-0.9-i*2.05-1.0+0.4, -PI/2), RUT]);
  for(let i=0;i<13;i++) y.push([ico(0.13+rr()*0.06), M4(Q.x-Q.W/2-0.05+(rr()-0.5)*0.1, 0.05, Q.z0-0.5-i*0.86, rr(), rr()*3, 0, 1.2, 0.8, 1.2), one(STONE)]);
  y.push([cyl(0.07, 0.085, 1.15, 7), M4(-3.5, 0.575, -3.3), LOG], [new THREE.TorusGeometry(0.065, 0.013, 4, 8), M4(-3.6, 0.98, -3.3, 0, 0, 0), IRON]);
  y.push([box(0.1, 2.3, 0.1), M4(-3.5, 1.15, -6.95), one(DK)], [box(0.5, 0.07, 0.07), M4(-3.7, 2.2, -6.95), one(DK)], [box(0.17, 0.22, 0.17), M4(-3.88, 1.98, -6.95), GLASS], [new THREE.ConeGeometry(0.16, 0.1, 4), M4(-3.88, 2.14, -6.95, 0, PI/4), IRON], [box(0.2, 0.03, 0.2), M4(-3.88, 1.86, -6.95), IRON]);
  // ---- worn ground ----
  y.push(patch(0, zs-1.0, 1.1, 1.1, DIRT), patch(-2.0, -5.2, 1.5, 1.35, DIRT), patch(-1.9, T.z, 1.2, 1.35, MUD), patch(3.0, L.z1-0.7, 1.55, 1.0, DIRT));
  for(let i=0;i<7;i++) y.push([new THREE.ConeGeometry(0.09, 0.26, 4), M4(Y.x1-0.35-rr()*0.3-(i > 3 ? rr()*5 : 0), 0.12, i > 3 ? Y.z+0.35 : -4.6-rr()*4.4, 0, rr()*3), GRASS]);                      // long grass the horse can't reach
  const out = {body:merge(b, true), yard:merge(y, true)};
  // ---- doors: origin on the hinge, reaching +x, blue planks, iron straps ----
  const dp = [], dn = tall ? 6 : 5, w = DW/dn; for(let i=0;i<dn;i++) dp.push([box(w-0.012, DH-0.04, 0.05), M4((i+0.5)*w, DH/2+0.06, 0), one(BLUE)]);
  for(const h of [0.18, 0.82]) dp.push([box(DW*0.82, 0.07, 0.025), M4(DW*0.41, DH*h+0.06, 0.036), IRON], [box(DW-0.1, 0.13, 0.03), M4(DW/2, DH*h+0.06, -0.04), one(WD)]); dp.push([new THREE.TorusGeometry(0.06, 0.014, 4, 7), M4(DW-0.13, tall ? 1.35 : 0.98, 0.045), IRON]);
  out.door = merge(dp);
  // ---- gate: origin on the hinge post, reaching +x ----
  const gw = G.z1-G.z0-0.28, gp = [[box(0.11, 1.3, 0.08), M4(0.05, 0.78, 0), one(DK)], [box(0.11, 1.3, 0.08), M4(gw-0.05, 0.78, 0), one(DK)]]; for(let i=0;i<5;i++) gp.push([box(gw, 0.1, 0.045), M4(gw/2, 0.24+i*0.27, 0), one(WD)]);
  gp.push([box(0.09, Math.hypot(gw-0.2, 1.05), 0.04), M4(gw/2, 0.78, 0.045, 0, 0, Math.atan2(gw-0.2, 1.05)), one(WD)], [box(0.12, 0.06, 0.1), M4(gw-0.03, 1.1, 0.05), IRON]); out.gate = merge(gp);
  out.water = merge([[new THREE.PlaneGeometry(T.W-0.15, T.L-0.15, 1, 4), M4(0, 0, 0, -PI/2), WATER]]);
  const fd = [[box(F.L*0.3, 0.16, F.W-0.13), M4(0.67, 0.08, 0), OATS]]; for(let i=0;i<6;i++) fd.push([ico(0.2), M4(-0.8+i*0.2, 0.13+rr()*0.03, (rr()-0.5)*0.05, rr()*3, rr()*3, 0, 0.85, 0.75, 0.75), HAY]); out.feed = merge(fd);
  return H.cache[key] = out;
}
function buildWaterHouse(seed, opts){
  // opts: {stage: 0 the house alone, 1 with the wagon yard; tall: true for an Unt'garoth's walls and doors}
  const o = opts || {}, H = WATERHOUSE, v = ((seed || 1)-1+300) % 3, geo = waterHouseGeos(v, !!o.tall), O = () => new THREE.Group(), g = O(), yard = O(), front = O(), back = O(), gate = O(), water = O(), feed = O(), rear = O(), side = O(), dw = (o.tall ? H.TALLDOOR : H.DOOR)[0];
  const mk = (ge, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = m.receiveShadow = true; p.add(m); };
  mk(geo.body, g); mk(geo.yard, yard); mk(geo.door, front); mk(geo.door, back); mk(geo.gate, gate); mk(geo.water, water); mk(geo.feed, feed);
  front.position.set(-dw/2, 0, H.FRONT-0.03); g.add(front);
  rear.position.set(0, 0, H.FRONT-H.D-H.REACH+0.03); rear.rotation.y = Math.PI; back.position.x = -dw/2; rear.add(back); g.add(rear);      // rear and side only turn the back door and the gate to face the right way
  side.position.set(H.GATE.x, 0, H.GATE.z0+0.13); side.rotation.y = -Math.PI/2; side.add(gate); yard.add(side);
  water.position.set(H.TROUGH.x, 0, H.TROUGH.z); feed.position.set(H.FEED.x, H.FEED.RIM-0.28, H.FEED.z); yard.add(water, feed); if(o.stage) g.add(yard);
  front.open = back.open = gate.open = 0;
  return {g, yard, front, back, gate, water, feed, seed, tall:!!o.tall, stage:o.stage || 0, level:1, fodder:1, variant:['meadow turf, oak', 'dry turf, weathered grey', 'deep green turf, dark oak'][v], k:null};
}
function poseWaterHouse(m, pose, t, dt){
  if(pose === 'closed' || pose === 'open') m.stage = 0; if(pose === 'wagonclosed' || pose === 'wagonopen') m.stage = 1;
  if(pose !== 'state') m.front.open = m.back.open = m.gate.open = pose === 'open' || pose === 'wagonopen' ? 1 : 0;
  const w = {f:m.front.open, b:m.back.open, g:m.gate.open, l:m.level, h:m.fodder}, k = m.k || (m.k = Object.assign({}, w)), e = Math.min(1, dt*2.5); for(const n in w) k[n] += (Math.max(0, Math.min(1, w[n]))-k[n])*e;
  m.front.rotation.y = -1.9*k.f; m.back.rotation.y = -1.9*k.b; m.gate.rotation.y = 1.55*k.g; if(m.stage > 0 && !m.yard.parent) m.g.add(m.yard); if(!m.stage && m.yard.parent) m.g.remove(m.yard);     // the yard is only in the model once the wagon comes
  m.water.visible = k.l > 0.02; m.water.position.y = 0.23+0.27*k.l; m.feed.visible = k.h > 0.02; m.feed.scale.y = Math.max(0.05, k.h);
}
