// ===== MODEL: villageShop =====
// Five village shops on the plot of the game's own shop, gable end to the street: butcher, jeweller, armory (armor and weapons), dairy, poultry (chickens and eggs). Each has a front room you can see into, goods on the counter, a trade sign without lettering, living quarters behind with a back door, and a chimney.
// Size: walls 5.6 x 9.0 m (18.4 x 29.5 ft), the same as the game's shop; heights are in VILLAGESHOP.KINDS. Meshes and triangles: see the integration note.
// Pivots: door (hinged; rotation.y positive swings it inward), door2 (armory only, the other leaf; negative swings it inward), shutter (hinged along the window, rotation.x: at the sill for butcher and dairy, where it folds down into the counter; at the head for armory and poultry, where it lifts into an awning; the jeweller's boards are put up or taken away), shutter2 (butcher and dairy, the upper half, hinged at the head, lifts up under the awning), sign (hung from its arm, rotation.x), hens[0..2] (poultry only, at the feet, rotation.x pecks).
// Poses: open, closed, state (the game drives m.open 0 to 1; m.night lights the windows in every pose). Extra groups: none.
const VILLAGESHOP = {
  W:5.6, D:9.0, EAVE:2.7, ROOM:1.9,                                            // m: outside of the walls (x, z), top of the walls, depth of the front room
  PAD:{x0:-3.75, x1:3.1, hz:5.2},                                              // ground to keep level and clear, the same as the game's own shop
  KINDS:{                                                                      // ridge height; front door [x, width, height]; shop window [x, width, sill, head]; where the shopkeeper and a customer stand (x, z, yaw); top of the chimney
    butcher:{ridge:4.75, door:[-1.75, 1.1, 2.05], window:[0.85, 2.7, 1.0, 2.1], KEEPER:[0.85, 3.75, 0], CUSTOMER:[0.85, 5.75, Math.PI], SMOKE:[-3.2, 5.55, -2.4]},
    jeweller:{ridge:5.3, door:[0.2, 1.0, 2.1], window:[-1.5, 1.7, 0.92, 2.22], KEEPER:[-1.5, 3.6, 0], CUSTOMER:[-1.5, 5.95, Math.PI], SMOKE:[-3.2, 5.9, -2.4]},
    armory:{ridge:4.7, door:[0, 1.9, 2.25], window:[-1.95, 1.1, 1.0, 2.0], KEEPER:[-1.95, 3.75, 0], CUSTOMER:[-1.95, 5.75, Math.PI], SMOKE:[-3.2, 5.5, -2.4]},
    dairy:{ridge:4.95, door:[1.7, 1.05, 2.05], window:[-0.85, 2.5, 1.0, 2.05], KEEPER:[-0.85, 3.75, 0], CUSTOMER:[-0.85, 5.75, Math.PI], SMOKE:[-3.2, 5.7, -2.4]},
    poultry:{ridge:4.9, door:[-1.95, 1.0, 2.0], window:[-0.1, 1.7, 1.0, 2.0], KEEPER:[-0.1, 3.75, 0], CUSTOMER:[-0.1, 5.75, Math.PI], SMOKE:[-3.2, 5.7, -2.4]}
  },
  RUN:{x0:1.1, x1:2.8, z0:-4.5, z1:3.4},                                       // the poultry shop's hen run, inside the same footprint
  cache:{}
};
function villageShopGeos(kind, v){
  const H = VILLAGESHOP, key = kind+v; if(H.cache[key]) return H.cache[key];
  const K = H.KINDS[kind], PI = Math.PI, rr = mulberry(8101+Object.keys(H.KINDS).indexOf(kind)*97+v*13), rnd = (a, b) => a+(b-a)*rr(), any = a => a[(rr()*a.length)|0];
  const S = a => a.map(col), one = a => ({one:a}), hz = H.D/2, tp = H.EAVE;
  // ---- colours ----
  const STONE = S(['#a39a8a', '#8f8778', '#b0a694', '#877e6e', '#9a8e7a']), WOOD = S(['#7f5b3d', '#724f34', '#8c6646', '#66462e']), DARK = S(['#463223', '#3e2c1f', '#4f3a29']), PLANK = S(['#a8804f', '#9b7446', '#b38b59']);
  const PLASTER = S(['#e4d9be', '#dfd3b6', '#e8dec5']), IRON = S(['#4a4d52', '#53565b', '#44474c']), STEEL = S(['#a9afb5', '#9aa0a7', '#b8bdc2']), GOLD = S(['#e0b040', '#d3a236', '#ecc258']), PIT = S(['#57473a', '#4f4034']), FLOOR = S(['#6d543c', '#634b35', '#775d43']);
  const POT = S(['#a85e3c', '#9c5536']), ROPE = S(['#a08a5c']), LEATH = S(['#6a4a30', '#5e4129']), GLASS = S(['#2f414d', '#364a57', '#293944']), CREAM = S(['#e9dfc6', '#e2d7bb']), STRAW = S(['#d3bb70', '#c7ae64', '#dcc57c']);
  // seed colour: the paint on doors, shutters and cloth, three to a trade
  const PAINT = S({butcher:[['#a3392f', '#98342b'], ['#8a3f4a', '#803a44'], ['#4c6b45', '#46633f']], jeweller:[['#2f5578', '#2a4d6d'], ['#5a3f73', '#523969'], ['#2c6a64', '#28605b']], armory:[['#8f2f2a', '#842a26'], ['#33507a', '#2e496f'], ['#a5802f', '#99762a']],
    dairy:[['#4f86a3', '#497d98'], ['#6d9a78', '#648f6f'], ['#c0a04a', '#b39443']], poultry:[['#b8772c', '#ab6e28'], ['#a34a35', '#974430'], ['#6b8a45', '#627f3f']]}[kind][v]);
  // ---- pieces ----
  const V = (x, y, z) => new THREE.Vector3(x, y, z), M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(V(x || 0, y || 0, z || 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), V(sx || 1, sy || 1, sz || 1));
  const merge = (parts, gain) => { const pos = [], cl = [], k = gain || 1;       // colours: a list (one for each triangle), one(list) (one for the whole piece), or a function of the triangle's middle
    for(const [g0, m, pick] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; if(m) g.applyMatrix4(m); const Q = g.attributes.position, whole = pick.one ? any(pick.one) : null, j = 0.93+rr()*0.12;
      for(let i=0;i<Q.count;i+=3){ const c = whole || any(typeof pick === 'function' ? pick((Q.getX(i)+Q.getX(i+1)+Q.getX(i+2))/3, (Q.getY(i)+Q.getY(i+1)+Q.getY(i+2))/3, (Q.getZ(i)+Q.getZ(i+1)+Q.getZ(i+2))/3) : pick);
        for(let n=0;n<3;n++){ pos.push(Q.getX(i+n), Q.getY(i+n), Q.getZ(i+n)); cl.push(c.r*j*k, c.g*j*k, c.b*j*k); } }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); out.computeVertexNormals(); out.userData.shared = true; return out; };
  const box = (a, b, c) => new THREE.BoxGeometry(a, b, c), cyl = (a, b, h, n, open) => new THREE.CylinderGeometry(a, b, h, n || 8, 1, !!open), ico = (r, d) => new THREE.IcosahedronGeometry(r, d || 0), cone = (r, h, n) => new THREE.ConeGeometry(r, h, n || 6), ring = (r, t, n) => new THREE.TorusGeometry(r, t, 4, n || 10);
  const block = (a, b, c) => { const g = box(a, b, c).toNonIndexed(), o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(Array.from(g.attributes.position.array).slice(0, 90), 3)); return o; };     // a wall stone or board without its back, which is buried
  const outline = (pts, t) => new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))), {depth:t, bevelEnabled:false});
  const prism = (pts, h) => outline(pts.map(p => [p[0], -p[1]]), h).rotateX(-PI/2);      // a flat shape (x, z) stood up to height h
  const B = [], W = [], N = [], T = [], T2 = [];                               // body, wares, window panes, shutter, upper shutter
  const put = (P, g, x, y, z, set, rx, ry, rz, sx, sy, sz) => P.push([g, M4(x, y, z, rx, ry, rz, sx, sy, sz), set]);
  const rod = (P, a, b, r, set, n) => { const d = V(...b).sub(V(...a)); P.push([cyl(r, r, d.length(), n || 5), new THREE.Matrix4().compose(V(...a).add(V(...b)).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()), V(1, 1, 1)), set]); };
  // ---- the walls ----
  // prof: right half of the gable, from the ridge down to the eave. The poultry shop is narrower, with a two-slope barn roof, so its hen run fits on the same plot.
  const hen = kind === 'poultry', cx = hen ? -0.85 : 0, hx = hen ? 1.95 : H.W/2, prof = hen ? [[0, K.ridge], [1.15, 4.1], [hx, tp]] : [[0, K.ridge], [hx, tp]];
  const halfAt = y => { if(y <= tp) return hx; for(let i=1;i<prof.length;i++) if(y >= prof[i][1]){ const [a, b] = [prof[i-1], prof[i]]; return a[0]+(b[0]-a[0])*(a[1]-y)/(a[1]-b[1]); } return 0; };
  const topAt = u => { u = Math.min(hx, Math.abs(u)); for(let i=1;i<prof.length;i++) if(u <= prof[i][0]){ const [a, b] = [prof[i-1], prof[i]]; return a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0]); } return tp; };
  const [DX, DW, DH] = K.door, [WX, WW, Y0, Y1] = K.window, inside = (x, w, lo, hi) => ({u:x-cx, w, y0:lo, y1:hi, through:true});
  const side = (x, z, yaw, len, gable, holes) => ({m:new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z), len, gable, holes});
  const F = side(cx, hz, 0, hx*2, true, [inside(DX, DW, 0, DH), inside(WX, WW, Y0, Y1)]), R = side(cx+hx, 0, PI/2, H.D, false, []), A = side(cx, -hz, PI, hx*2, true, []), L = side(cx-hx, 0, -PI/2, H.D, false, []);
  const on = (f, P, g, u, y, d, set, rx, ry, rz) => P.push([g, f.m.clone().multiply(M4(u, y, d, rx, ry, rz)), set]);      // u along the wall, d out from its face
  const cut = (f, u0, u1, lo, hi, only) => { let bits = [[u0, u1, lo, hi]];     // a stretch of wall less its openings
    for(const o of f.holes){ if(only && !o.through) continue; const a0 = o.u-o.w/2, a1 = o.u+o.w/2, n = []; for(const [p, q, l, h] of bits){ if(q <= a0 || p >= a1 || h <= o.y0 || l >= o.y1){ n.push([p, q, l, h]); continue; }
      if(p < a0) n.push([p, a0, l, h]); if(q > a1) n.push([a1, q, l, h]); const s = Math.max(p, a0), e = Math.min(q, a1); if(l < o.y0) n.push([s, e, l, o.y0]); if(h > o.y1) n.push([s, e, o.y1, h]); } bits = n; }
    return bits.filter(b => b[1]-b[0] > 0.04 && b[3]-b[2] > 0.04); };
  const back = (f, set, d, t) => { for(const [p, q, l, h] of cut(f, -f.len/2+0.03, f.len/2-0.03, 0.02, tp, true)) on(f, B, box(q-p, h-l, t), (p+q)/2, (l+h)/2, d-t/2, set);
    if(f.gable) on(f, B, outline(prof.slice().reverse().map(p => [p[0]-(p[0] ? 0.03 : 0), p[1]-0.02]).concat(prof.slice(1).map(p => [-p[0]+0.03, p[1]-0.02])), t), 0, 0, d-t, set); };
  const stones = (f, lo, hi, ch, sl, set, rough) => { const n = Math.round((hi-lo)/ch), h = (hi-lo)/n;                     // courses with broken joints; long corner stones turn about course by course
    for(let r=0;r<n;r++){ const y = lo+r*h, half = f.gable ? halfAt(y+h*0.7) : f.len/2; let u = -half; if(half < 0.12) continue; let first = true;
      while(u < half-0.01){ let w = first ? (r % 2 ? 0.34 : 0.7) : sl*rnd(0.75, 1.3); first = false; if(half-u-w < 0.3) w = half-u; const out = rnd(0.02, 0.02+rough);
        for(const [p, q, l, t] of cut(f, u, u+w, y, y+h)) on(f, B, block(q-p-0.02, t-l-0.02, 0.14), (p+q)/2, (l+t)/2, out-0.04, one(set)); u += w; } } };
  const boards = (f, lo, set, w0, hiFn) => { let u = -f.len/2; while(u < f.len/2-0.02){ const w = Math.min(w0*rnd(0.9, 1.15), f.len/2-u), hi = hiFn ? hiFn(u+w/2) : f.gable ? topAt(u+w/2)-0.02 : tp;
      for(const [p, q, l, t] of cut(f, u, u+w, lo, hi)) on(f, B, block(q-p-0.014, t-l, 0.05), (p+q)/2, (l+t)/2, 0.03, one(set)); u += w; } };
  const beam = (f, u0, y0, u1, y1, w, set, d) => on(f, B, box(Math.hypot(u1-u0, y1-y0), w, 0.12), (u0+u1)/2, (y0+y1)/2, d === undefined ? 0.03 : d, one(set || DARK), 0, 0, Math.atan2(y1-y0, u1-u0));
  const pane = (f, u, y, w, h, shut) => { f.holes.push({u, w:w+0.12, y0:y-h/2-0.06, y1:y+h/2+0.06}); f.panes = (f.panes || []).concat([[u, y, w, h, shut]]); };    // cut before the wall is laid, dressed after
  const dress = f => { for(const [u, y, w, h, shut] of f.panes || []){ on(f, N, box(w, h, 0.04), u, y, 0.02, GLASS); for(const s of [-1, 1]){ on(f, B, box(w+0.26, 0.1, 0.16), u, y+s*(h/2+0.05), 0.05, one(DARK)); on(f, B, box(0.09, h, 0.15), u+s*(w/2+0.045), y, 0.05, one(DARK));
      if(shut) on(f, B, box(w*0.48, h+0.04, 0.045), u+s*(w*0.74+0.12), y, 0.12, one(PAINT)); } on(f, B, box(0.04, h, 0.05), u, y, 0.05, DARK); on(f, B, box(w, 0.04, 0.05), u, y, 0.05, DARK); } };
  // ---- roof: rows of shingles, slates or thatch laid down each slope, a ridge, and boards along the gables ----
  const roof = (set, rowH, bay, thick, over, ridgeSet) => { const z0 = -hz-0.4, z1 = hz+0.5, RL = z1-z0, zc = (z0+z1)/2, ends = prof.map(p => p.slice()), e = ends[ends.length-1], b = ends[ends.length-2], sl = (b[1]-e[1])/(e[0]-b[0]); e[0] += over; e[1] -= over*sl;
    for(const s of [-1, 1]) for(let i=1;i<ends.length;i++){ const [p, q] = [ends[i-1], ends[i]], a = Math.atan2(p[1]-q[1], q[0]-p[0]), len = Math.hypot(q[0]-p[0], q[1]-p[1]), n = Math.max(1, Math.round(len/rowH)), h = len/n, ux = Math.cos(a), uy = -Math.sin(a);
      const lay = (t, off, g, z, c, tilt) => B.push([g, M4(cx+s*(p[0]+ux*t+Math.sin(a)*off), p[1]+uy*t+Math.cos(a)*off, z, 0, 0, -s*(a-tilt)), c]);
      lay(len/2, 0.03, box(len, 0.07, RL-0.1), zc, DARK, 0);
      for(let r=0;r<n;r++){ let z = z0-rnd(0, 0.03), k = r % 2 ? bay*0.55 : bay; while(z < z1-0.05){ let w = k*rnd(0.85, 1.15); k = bay; if(z1-z-w < bay*0.4) w = z1-z+rnd(0, 0.03); lay((r+0.5)*h, 0.08+thick/2, box(h+0.1, thick, w-0.012), z+w/2, one(set), thick/h*0.8); z += w; } }
      for(const z of [z0+0.02, z1-0.02]) lay(len/2, -0.03, box(len, 0.22, 0.08), z, one(WOOD), 0); }
    put(B, box(0.34, 0.14+thick*0.6, RL+0.06), cx, K.ridge+0.12+thick, zc, one(ridgeSet || DARK)); };
  const chimney = () => { const [x, top, z] = K.SMOKE, n = Math.round((top-0.45)/0.34), h = (top-0.45)/n;
    for(let r=0;r<n;r++){ const y = (r+0.5)*h, g = r === 0 ? 0.08 : 0, w = r % 2; for(const s of [-1, 1]) put(B, w ? box(0.4+g, h-0.015, 0.84+g+rnd(0, 0.05)) : box(0.78+g+rnd(0, 0.04), h-0.015, 0.42+g), x+(w ? s*0.2 : 0), y, z+(w ? 0 : s*0.215), one(STONE)); }
    put(B, box(0.92, 0.1, 0.98), x, top-0.4, z, one(STONE)); put(B, cyl(0.13, 0.17, 0.36, 8), x, top-0.18, z, POT); };
  // ---- the front room: floor, a dim back wall with shelves, a ceiling; and the frames of the door and the shop window ----
  const room = (backSet) => { const zi = hz-H.ROOM; put(B, box(hx*2-0.3, 0.06, H.ROOM), cx, 0.035, hz-H.ROOM/2-0.05, FLOOR); put(B, box(hx*2-0.3, tp, 0.08), cx, tp/2, zi, backSet || PIT); put(B, box(hx*2-0.3, 0.06, H.ROOM), cx, tp-0.05, hz-H.ROOM/2-0.05, PIT);
    put(N, box(hx*2-0.5, 1.9, 0.03), cx, 1.5, zi+0.055, PIT); for(const y of [1.15, 1.65]) put(B, box(hx*2-0.5, 0.05, 0.3), cx, y, zi+0.2, one(WOOD)); };
  const frame = (x, w, lo, hi, set, d) => { for(const s of [-1, 1]) put(B, box(0.13, hi-lo, 0.28), x+s*(w/2+0.05), (lo+hi)/2, hz-0.02+(d || 0), one(set)); put(B, box(w+0.44, 0.16, 0.32), x, hi+0.07, hz-0.02+(d || 0), one(set)); if(lo > 0.1) put(B, box(w+0.36, 0.1, 0.34), x, lo-0.05, hz+(d || 0), one(set)); };
  const step = (x, w) => { put(B, box(w, 0.12, 0.62), x, 0.06, hz+0.24, one(STONE)); };
  const plankDoor = (w, h, s, set) => { const P = [], n = Math.max(3, Math.round(w/0.24)); for(let i=0;i<n;i++) put(P, box(w/n-0.012, h, 0.07), s*(i+0.5)*w/n, h/2, 0, one(set)); for(const y of [0.42, h-0.42]){ put(P, box(w*0.84, 0.07, 0.09), s*w*0.45, y, 0, IRON); } put(P, ring(0.055, 0.014, 8), s*w*0.86, h*0.5, 0.055, IRON); return P; };
  // a shutter over the shop window, laid into T: `up` hangs from the head and lifts, otherwise it stands on the sill and folds down into the counter
  const shutter = (w, h, up, set, T) => { const n = Math.round(w/0.27); for(let i=0;i<n;i++) put(T, box(w/n-0.012, h, 0.05), -w/2+(i+0.5)*w/n, (up ? -1 : 1)*h/2, 0, one(set)); for(const y of [0.2, h-0.2]) put(T, box(w-0.1, 0.07, 0.04), 0, (up ? -1 : 1)*y, up ? -0.04 : 0.04, one(DARK)); };
  const counter = (x, w) => { put(B, box(w, 0.06, 0.5), x, Y0-0.02, hz+0.32, one(PLANK)); for(const s of [-1, 1]) rod(B, [x+s*(w/2-0.15), Y0-0.42, hz+0.04], [x+s*(w/2-0.15), Y0-0.05, hz+0.46], 0.03, DARK); };
  const backDoor = () => { const u = 0.9*(hen ? 0.6 : 1); A.holes.push({u:-u, w:0.96, y0:0, y1:1.98}); return () => { for(let i=0;i<4;i++) on(A, B, box(0.21, 1.93, 0.06), -u-0.33+i*0.22, 0.985, 0.03, one(PAINT)); for(const s of [-1, 1]) on(A, B, box(0.12, 1.98, 0.2), -u+s*0.51, 0.99, 0.05, one(DARK)); on(A, B, box(1.3, 0.14, 0.22), -u, 2.05, 0.05, one(DARK)); on(A, B, box(1.2, 0.1, 0.46), -u, 0.05, 0.25, one(STONE)); }; };
  const awning = (x0, x1, y, run, drop, set) => { const n = Math.round((x1-x0)/0.3), w = (x1-x0)/n, a = Math.atan2(drop, run), l = Math.hypot(drop, run); for(let i=0;i<n;i++){ const x = x0+(i+0.5)*w, c = i % 2 ? CREAM : set; put(B, box(w, 0.03, l), x, y-drop/2, hz+0.08+run/2, one(c), a); put(B, cone(w*0.62, 0.2, 3), x, y-drop-0.08, hz+0.08+run, one(c), PI, 0, 0, 1, 1, 0.2); }
    for(const x of [x0+0.05, x1-0.05]) rod(B, [x, y-drop-0.55, hz+0.06], [x, y-drop-0.02, hz+0.04+run], 0.022, DARK); rod(B, [x0, y-drop-0.02, hz+0.05+run], [x1, y-drop-0.02, hz+0.05+run], 0.02, DARK); };
  // the arm that holds the sign out over the street; the sign itself is its own mesh, hung at SG
  let SG = null; const G = []; const signArm = (x, y) => { rod(B, [x, y, hz-0.1], [x, y, hz+0.98], 0.04, IRON); rod(B, [x, y-0.42, hz+0.04], [x, y-0.02, hz+0.6], 0.025, IRON); SG = [x, y-0.03, hz+0.86]; for(const s of [-1, 1]) rod(G, [s*0.13, 0, 0], [s*0.13, -0.14, 0], 0.012, IRON, 4); put(G, box(0.36, 0.035, 0.035), 0, 0, 0, IRON); };
  // ---- goods: each is drawn at (x, y, z) into the list P ----
  const MEAT = S(['#a8433a', '#b5524a', '#9a3a34']), FAT = S(['#e2c7ae', '#d9b9a0']), HAM = S(['#b0603f', '#a35637', '#bd6d4a']), SAUS = S(['#96452f', '#a35038']), BONE = S(['#ece2cb']), CHEESE = S(['#e6c35a', '#ddb94f', '#ebcd70']), RIND = S(['#c9963a', '#bf8c34']), MILK = S(['#f2ecdc', '#ece5d2']), EGG = S(['#efe3cc', '#e2c8a4', '#d9b48c', '#f4eede']), GEM = S(['#c23a4a', '#3a6fc2', '#3f9a62', '#8a55b8']);
  const hamAt = (P, x, y, z, k) => { put(P, ico(0.15*k, 1), x, y-0.3*k, z, HAM, 0, x*9, 0, 0.9, 1.35, 0.7); put(P, cyl(0.028*k, 0.04*k, 0.18*k, 5), x, y-0.08*k, z, BONE); rod(P, [x, y, z], [x, y+0.06, z], 0.008, ROPE, 3); };
  const links = (P, x0, x1, y, z, n, sag) => { for(let i=0;i<n;i++){ const f = t => [x0+(x1-x0)*t, y-sag*4*t*(1-t), z], a = f(i/n+0.012), b = f((i+1)/n-0.012); rod(P, a, b, 0.032, SAUS, 6); } };
  const ribs = (P, x, y, z) => { put(P, cyl(0.13, 0.19, 0.6, 7), x, y-0.36, z, one(MEAT), 0, 0, 0, 1, 1, 0.42); put(P, box(0.05, 0.58, 0.06), x-0.14, y-0.36, z+0.02, one(FAT), 0, 0, -0.08); for(let i=0;i<4;i++) put(P, box(0.22, 0.022, 0.02), x+0.01, y-0.22-i*0.1, z+0.068, one(FAT), 0, 0, 0.16); rod(P, [x, y+0.03, z], [x, y-0.08, z], 0.012, IRON, 4); };
  const wheel = (P, x, y, z, r, h) => put(P, cyl(r, r, h, 10), x, y+h/2, z, (a, b) => b > y+h*0.96 ? CHEESE : RIND);
  const barrel = (P, x, z, r, h, set, lid) => { for(let i=0;i<3;i++) put(P, cyl([1, 1.1, 1][i]*r, [1.1, 1, 0.94][i]*r, h/3, 9), x, h*(5-i*2)/6, z, set); for(const t of [0.2, 0.8]) put(P, cyl(r*1.09, r*1.09, 0.045, 9), x, h*t, z, IRON); put(P, cyl(r*0.94, r*0.94, 0.03, 9), x, h+0.005, z, lid); };
  const crate = (P, x, y, z, w, h, d) => { put(P, box(w-0.05, h-0.04, d-0.05), x, y+h/2, z, PIT); for(const s of [-1, 1]) for(const q of [-1, 1]) put(P, box(0.05, h, 0.05), x+s*(w/2-0.02), y+h/2, z+q*(d/2-0.02), one(WOOD)); for(const t of [0.06, 0.94]) put(P, box(w+0.02, 0.05, d+0.02), x, y+h*t, z, one(PLANK)); const n = Math.round(w/0.1); for(let i=1;i<n;i++) for(const q of [-1, 1]) put(P, box(0.022, h, 0.02), x-w/2+i*w/n, y+h/2, z+q*(d/2-0.01), one(PLANK)); };
  const churn = (P, x, z, k) => { put(P, cyl(0.17*k, 0.18*k, 0.48*k, 9), x, 0.24*k, z, (a, y) => Math.abs(y-0.12*k) < 0.03 ? IRON : STEEL); put(P, cyl(0.1*k, 0.17*k, 0.12*k, 9), x, 0.54*k, z, STEEL); put(P, cyl(0.12*k, 0.1*k, 0.1*k, 9), x, 0.65*k, z, STEEL); for(const s of [-1, 1]) put(P, box(0.03, 0.12*k, 0.05), x+s*0.16*k, 0.55*k, z, IRON); };
  const jug = (P, x, y, z, set) => { put(P, cyl(0.055, 0.08, 0.2, 7), x, y+0.1, z, set); put(P, ring(0.045, 0.012, 6), x+0.08, y+0.11, z, set); };
  const basket = (P, x, y, z, r, eggs) => { put(P, cyl(r, r*0.78, r*0.8, 9), x, y+r*0.4, z, (a, b, c) => Math.floor(b*28) % 2 ? STRAW : PLANK); for(let i=0;i<eggs;i++){ const a = i*2.4, d = r*0.72*Math.sqrt(i/eggs); put(P, ico(0.055), x+Math.cos(a)*d, y+r*0.8+0.045-d*0.12, z+Math.sin(a)*d, one(EGG), rnd(0, 1), a, rnd(0, 1), 0.9, 1.2, 0.9); } };
  const sword = (P, x, y, z, k, rz, rx) => { const m = M4(x, y, z, rx || 0, 0, rz || 0, k, k, k), q = (g, a, b, set) => P.push([g, m.clone().multiply(M4(0, a, 0)), set]); q(box(0.065, 0.72, 0.018), 0.5, 0, STEEL); P.push([cone(0.04, 0.12, 4), m.clone().multiply(M4(0, 0.92, 0, 0, 0, 0, 1, 1, 0.3)), STEEL]); q(box(0.26, 0.04, 0.045), 0.13, 0, GOLD); q(cyl(0.02, 0.02, 0.17, 5), 0.03, 0, LEATH); q(ico(0.036), -0.075, 0, GOLD); };
  const shield = (P, f, u, y, d, r, set, kite) => { const pts = kite ? [[0, -r*1.35], [r*0.62, -r*0.45], [r*0.85, r*0.5], [r*0.8, r], [-r*0.8, r], [-r*0.85, r*0.5], [-r*0.62, -r*0.45]] : Array.from({length:12}, (_, i) => [Math.cos(i*PI/6)*r, Math.sin(i*PI/6)*r]);
    const grow = k => outline(pts.map(p => [p[0]*k, p[1]*k]), 0.05); on(f, P, grow(1), u, y, d, STEEL); on(f, P, grow(0.86), u, y, d+0.012, set); on(f, P, box(r*0.24, r*(kite ? 1.75 : 1.66), 0.02), u, y-(kite ? r*0.02 : 0), d+0.066, GOLD); on(f, P, ico(r*0.2), u, y, d+0.07, GOLD); };
  const helm = (P, x, y, z) => { put(P, new THREE.SphereGeometry(0.13, 8, 4, 0, PI*2, 0, PI/2), x, y+0.12, z, STEEL, 0, 0, 0, 0.95, 1.15, 1.1); put(P, cyl(0.127, 0.135, 0.13, 8), x, y+0.065, z, (a, b, c) => c > z+0.09 ? PIT : STEEL); put(P, box(0.03, 0.17, 0.03), x, y+0.09, z+0.135, GOLD); put(P, box(0.025, 0.09, 0.26), x, y+0.27, z-0.01, one(PAINT)); };
  const spear = (P, x, z, h, head) => { rod(P, [x, 0.1, z+0.2], [x, h, z], 0.02, WOOD); if(head === 'axe'){ put(P, box(0.24, 0.24, 0.025), x+0.11, h-0.18, z+0.02, STEEL, 0, 0, 0.12); put(P, box(0.1, 0.05, 0.025), x-0.08, h-0.16, z+0.02, STEEL); } put(P, cone(0.045, 0.28, 4), x, h+0.12, z, STEEL, 0, 0, 0, 1, 1, 0.4); };
  // ======== the five shops ========
  let doorGeo, door2, flat = [];                                               // what is laid after the walls
  if(kind === 'butcher'){                                                      // plaster and red-brown timber over a stone foot, a striped awning, meat on hooks, a chopping block
    pane(R, 2.4, 1.55, 0.7, 0.8, 1); pane(R, -1.2, 1.55, 0.7, 0.8, 1); pane(L, -1.0, 1.55, 0.7, 0.8, 1); pane(A, 1.2, 1.55, 0.7, 0.8, 1); pane(F, 0, 3.55, 0.6, 0.6, 0); const bd = backDoor();
    const BEAM = S(['#5a3426', '#50301f', '#643b2b']);
    for(const f of [F, R, A, L]){ back(f, PLASTER, 0, 0.22); stones(f, 0.02, 0.72, 0.35, 0.7, STONE, 0.05); const h = f.len/2; for(const [p, q] of cut(f, -h, h, 0.72, 0.84)) beam(f, p, 0.78, q, 0.78, 0.14, BEAM); beam(f, -h, tp-0.06, h, tp-0.06, 0.18, BEAM); for(const s of [-1, 1]) beam(f, s*(h-0.09), 0.74, s*(h-0.09), tp, 0.18, BEAM);
      if(f.gable){ beam(f, 0, f === F ? 4.0 : tp, 0, K.ridge-0.1, 0.14, BEAM); beam(f, -1.3, tp, -0.35, 4.0, 0.12, BEAM); beam(f, 1.3, tp, 0.35, 4.0, 0.12, BEAM); beam(f, -1.35, 3.72, -0.42, 3.72, 0.1, BEAM); beam(f, 1.35, 3.72, 0.42, 3.72, 0.1, BEAM); }
      else { for(const u of [-3.1, 0.3, 3.4]) beam(f, u, 0.84, u, tp-0.12, 0.14, BEAM); beam(f, -4.3, 0.9, -3.2, tp-0.15, 0.12, BEAM); beam(f, 4.3, 0.9, 3.5, tp-0.15, 0.12, BEAM); } }
    beam(F, -1.02, 0.84, -1.02, tp-0.12, 0.13, BEAM); flat.push(bd);
    roof(S(['#8a4f38', '#7d4632', '#96593f', '#6f3f2d']), 0.42, 1.0, 0.05, 0.42); room(PLASTER); frame(DX, DW, 0, DH, BEAM); frame(WX, WW, Y0, Y1, BEAM); step(DX, 1.5);
    shutter(WW, (Y1-Y0)/2, false, PAINT, T); shutter(WW, (Y1-Y0)/2-0.02, true, PAINT, T2); awning(-0.75, 2.5, 2.72, 0.85, 0.32, PAINT); doorGeo = plankDoor(DW, DH, 1, PAINT); signArm(DX, 3.08);
    rod(B, [WX-WW/2, 2.02, hz-0.32], [WX+WW/2, 2.02, hz-0.32], 0.022, IRON); hamAt(W, -0.3, 1.98, hz-0.32, 1); ribs(W, 0.12, 1.98, hz-0.32); hamAt(W, 0.5, 1.98, hz-0.32, 1.1); hamAt(W, 0.82, 1.98, hz-0.32, 0.9); ribs(W, 1.75, 1.98, hz-0.32); links(W, 1.0, 1.5, 1.98, hz-0.3, 7, 0.36); links(W, 1.02, 1.48, 1.98, hz-0.34, 5, 0.2);
    const y = Y0+0.05; put(W, box(0.55, 0.03, 0.34), -0.1, y+0.015, hz+0.34, PLANK); for(let i=0;i<3;i++){ put(W, cyl(0.1, 0.1, 0.045, 7), -0.27+i*0.17, y+0.055, hz+0.34, MEAT, 0.25); put(W, cyl(0.104, 0.104, 0.03, 7), -0.27+i*0.17, y+0.05, hz+0.33, FAT, 0.25); }
    put(W, ico(0.16, 1), 0.65, y+0.12, hz+0.32, HAM, 0, 0.4, 0, 1.35, 0.8, 0.85); put(W, cyl(0.03, 0.04, 0.16, 5), 0.93, y+0.13, hz+0.27, BONE, 0, 0, PI/2-0.2); for(let i=0;i<4;i++) rod(W, [1.2+i*0.075, y+0.035, hz+0.2], [1.24+i*0.075, y+0.035, hz+0.46], 0.034, SAUS, 6); put(W, box(0.42, 0.14, 0.26), 1.85, y+0.07, hz+0.32, (a, b) => b > y+0.1 ? FAT : MEAT);
    put(B, cyl(0.29, 0.32, 0.62, 9), -2.55, 0.31, hz+0.42, (a, b) => b > 0.6 ? PLANK : WOOD); put(B, box(0.2, 0.13, 0.02), -2.62, 0.7, hz+0.42, STEEL, 0, 0.3, -0.12); rod(B, [-2.5, 0.73, hz+0.38], [-2.3, 0.8, hz+0.32], 0.018, WOOD);       // chopping block and cleaver
    barrel(B, 2.45, hz+0.38, 0.24, 0.68, WOOD, PLANK);      // brine barrel
    for(let i=0;i<4;i++) hamAt(B, -2.0+i*0.9, 2.25, hz-1.55, 0.8);
    put(G, outline([[-0.34, -0.6], [0.1, -0.6], [0.12, -0.28], [-0.3, -0.26], [-0.36, -0.34]], 0.05), 0, 0, -0.025, one(STEEL)); put(G, outline([[-0.345, -0.61], [0.1, -0.61], [0.1, -0.54], [-0.35, -0.54]], 0.06), 0, 0, -0.03, one(CREAM)); put(G, cyl(0.03, 0.03, 0.06, 8), -0.26, -0.35, 0, PIT, PI/2);
    put(G, box(0.36, 0.085, 0.07), 0.27, -0.34, 0, one(PAINT), 0, 0, 0.04); for(const x of [0.18, 0.34]) put(G, cyl(0.016, 0.016, 0.08, 5), x, -0.34, 0, GOLD, PI/2); rod(G, [-0.13, -0.27, 0], [-0.13, -0.1, 0], 0.012, IRON, 4);      // sign: a great cleaver
  } else if(kind === 'jeweller'){                                              // dressed pale stone, blue slates, a round corner tower with a pointed roof, a bow window with gilded bars
    const ASH = S(['#cfc6b2', '#c4baa5', '#d8d0bd', '#bbb19c']), SLATE = S(['#4d6076', '#45566a', '#566a81', '#3f4f61']), TX = 1.98, TZ = 4.05, TR = 1.0, TOPY = 4.55;
    pane(R, 1.4, 1.6, 0.6, 0.9, 1); pane(R, -1.0, 1.6, 0.6, 0.9, 1); pane(L, -1.2, 1.6, 0.6, 0.9, 1); pane(L, 0.6, 1.6, 0.6, 0.9, 1); pane(A, 1.2, 1.6, 0.6, 0.9, 1); pane(F, 0, 3.75, 0.55, 0.7, 0); const bd = backDoor();
    for(const f of [F, R, A, L]){ back(f, STONE, 0, 0.22); stones(f, 0.02, f.gable ? K.ridge-0.12 : tp, 0.38, 0.8, ASH, 0.025); on(f, B, box(f.len+0.1, 0.1, 0.14), 0, f.gable ? tp+0.02 : tp-0.26, 0.05, one(ASH)); } flat.push(bd);
    roof(SLATE, 0.4, 0.75, 0.04, 0.4, SLATE); room(PAINT.map(c => c.clone().multiplyScalar(0.55))); frame(DX, DW, 0, DH, ASH); step(DX, 1.35);
    // corner tower: eight-sided courses, slim barred windows, pointed slate roof with a gilt ball
    const rows = 11, h = TOPY/rows; for(let r=0;r<rows;r++) put(B, cyl(TR+(r ? 0 : 0.07), TR+(r ? 0 : 0.07), h-0.012, 12), TX, (r+0.5)*h, TZ, ASH); put(B, cyl(TR+0.12, TR+0.03, 0.16, 12), TX, TOPY+0.06, TZ, one(ASH));
    for(let r=0;r<5;r++){ const a = 1.28*(1-r/5)+0.02, b = 1.28*(1-(r+1)/5)+0.03; put(B, cyl(b, a+0.05, 0.46, 12, true), TX, TOPY+0.36+r*0.43, TZ, SLATE); } put(B, cone(0.1, 0.3, 6), TX, TOPY+2.4, TZ, GOLD); put(B, ico(0.12, 1), TX, TOPY+2.62, TZ, GOLD); put(B, cone(0.035, 0.36, 5), TX, TOPY+2.88, TZ, GOLD); put(B, cyl(1.27, 1.27, 0.03, 12), TX, TOPY+0.14, TZ, DARK);
    for(const [a, y] of [[0.05, 1.65], [PI/2-0.1, 1.65], [0.05, 3.85], [PI/2+0.2, 3.85], [PI/4+0.1, 3.85], [-PI/2, 3.95]]){ const m = new THREE.Matrix4().makeRotationY(a).setPosition(TX, y, TZ), q = (P, g, x, yy, z, set) => P.push([g, m.clone().multiply(M4(x, yy, z)), set]), t = y > 3 ? 0.6 : 0.95; q(N, box(0.36, t, 0.06), 0, 0, TR-0.01, GLASS); for(const s of [-1, 1]){ q(B, box(0.08, t+0.1, 0.12), s*0.21, 0, TR, one(PAINT)); q(B, box(0.52, 0.08, 0.14), 0, s*(t/2+0.04), TR, one(PAINT)); } for(const x of [-0.08, 0.08]) q(B, box(0.022, t, 0.03), x, 0, TR+0.04, GOLD); }
    // bow window: a stone base, a painted top with its own slates, gilded bars, and jewels on velvet
    const bay = (g, k) => [[WX-0.98-g, hz-0.05], [WX-0.55-g*0.6, hz+0.55+g], [WX+0.55+g*0.6, hz+0.55+g], [WX+0.98+g, hz-0.05]].map(p => p); const stand = (pts, h, y, set) => put(B, prism(pts, h), 0, y, 0, set);
    stand(bay(0), 0.72, 0, one(ASH)); stand(bay(0.05), 0.12, 0.72, one(PAINT)); stand(bay(0.05), 0.2, 2.24, one(PAINT)); stand(bay(0.1), 0.06, 2.44, GOLD); stand(bay(0.02), 0.12, 2.5, one(SLATE)); stand(bay(-0.18), 0.12, 2.62, one(SLATE)); stand(bay(-0.36), 0.1, 2.74, one(SLATE));
    const c = bay(-0.03); for(let i=0;i<4;i++) rod(B, [c[i][0], 0.84, c[i][1]], [c[i][0], 2.24, c[i][1]], 0.045, PAINT, 6); for(let i=0;i<3;i++){ const [p, q] = [c[i], c[i+1]], n = i === 1 ? 4 : 2; for(let j=1;j<n;j++){ const x = p[0]+(q[0]-p[0])*j/n, z = p[1]+(q[1]-p[1])*j/n; rod(B, [x, 0.84, z], [x, 2.24, z], 0.014, GOLD, 4); } for(const y of [1.3, 1.78]) rod(B, [p[0], y, p[1]], [q[0], y, q[1]], 0.014, GOLD, 4); }
    const VEL = S(['#6e1f33', '#641b2e']), cushion = (x, y, z, w) => { put(W, box(w, 0.09, 0.26), x, y+0.045, z, VEL, 0.25); }, gemAt = (P, x, y, z, r, i) => P.push([new THREE.OctahedronGeometry(r), M4(x, y, z, 0, 0.4, 0, 1, 1.15, 1), one(GEM.slice(i % 4, i % 4+1))]);
    put(B, box(1.5, 0.05, 0.5), WX, 0.86, hz+0.16, one(DARK)); cushion(WX-0.42, 0.89, hz+0.3, 0.34); cushion(WX, 0.89, hz+0.34, 0.36); cushion(WX+0.42, 0.89, hz+0.3, 0.34); put(W, ring(0.09, 0.018, 10), WX-0.42, 1.06, hz+0.33, GOLD); gemAt(W, WX-0.42, 1.17, hz+0.33, 0.045, 0);
    put(W, cyl(0.1, 0.085, 0.09, 8, true), WX, 1.06, hz+0.34, GOLD); for(let i=0;i<6;i++){ const a = i*PI/3; put(W, cone(0.03, 0.09, 4), WX+Math.sin(a)*0.095, 1.14, hz+0.34+Math.cos(a)*0.095, GOLD); } gemAt(W, WX, 1.06, hz+0.44, 0.03, 1); for(let i=0;i<4;i++) gemAt(W, WX+0.33+(i % 2)*0.17, 1.03, hz+0.25+(i > 1 ? 0.12 : 0), 0.045, i);
    for(const [x, i] of [[WX-0.5, 2], [WX+0.05, 0], [WX+0.55, 3]]){ put(W, cyl(0.05, 0.12, 0.34, 7), x, 1.4, hz-0.05, VEL); put(W, box(0.02, 0.36, 0.02), x, 1.06, hz-0.05, DARK); put(W, ring(0.105, 0.014, 12), x, 1.44, hz-0.0, GOLD, 0.5); gemAt(W, x, 1.33, hz+0.09, 0.045, i); }      // necklaces on their stands
    for(let i=0;i<5;i++){ const x = -2.2+i*0.75; put(B, cyl(0.07, 0.03, 0.12, 7), x, 1.32, hz-1.7, GOLD); put(B, cyl(0.03, 0.05, 0.09, 6), x, 1.22, hz-1.7, GOLD); put(B, box(0.26, 0.16, 0.2), x+0.35, 1.76, hz-1.7, i % 2 ? one(PAINT) : one(WOOD)); }
    for(const s of [-1, 0, 1]) put(T, box(s ? 0.78 : 1.16, 1.4, 0.04), s*0.79, 0, s ? -0.3 : 0.02, one(PAINT), 0, s*0.95, 0); for(const y of [-0.4, 0.4]) put(T, box(1.1, 0.07, 0.05), 0, y, 0.045, GOLD);      // boards put up over the bow window at closing
    doorGeo = plankDoor(DW, DH, 1, PAINT); put(doorGeo, box(0.5, 0.5, 0.09), 0.5, 1.5, 0, GOLD); put(doorGeo, box(0.42, 0.42, 0.1), 0.5, 1.5, 0, GLASS); signArm(DX, 3.12);
    put(G, new THREE.TorusGeometry(0.21, 0.038, 6, 14), 0, -0.56, 0, GOLD); put(G, cyl(0.07, 0.04, 0.07, 6), 0, -0.335, 0, GOLD); G.push([new THREE.OctahedronGeometry(0.13), M4(0, -0.24, 0, 0, 0.4, 0, 1, 0.9, 1), GEM.slice(v, v+1).concat(GEM.slice(v, v+1).map(c => c.clone().multiplyScalar(1.35)))]);      // sign: a great gold ring with a stone
  } else if(kind === 'armory'){                                                // rough grey stone, dark boards in the gable, iron-strapped double doors, shields on the wall, racks out front
    const GREY = S(['#8b877f', '#7c7871', '#98948b', '#6f6b65', '#85807a']), OAK = S(['#54402e', '#4a3828', '#5e4935']);
    pane(R, 2.4, 1.65, 0.45, 0.8, 0); pane(R, -1.2, 1.65, 0.45, 0.8, 0); pane(L, -1.0, 1.65, 0.45, 0.8, 0); pane(A, 1.2, 1.65, 0.5, 0.8, 0); const bd = backDoor(), low = u => Math.max(tp, topAt(u)-0.02);
    for(const f of [F, R, A, L]){ back(f, GREY.map(c => c.clone().multiplyScalar(0.6)), 0, 0.22); stones(f, 0.02, tp, 0.4, 0.72, GREY, 0.09); if(f.gable){ boards(f, tp, OAK, 0.26, low); } on(f, B, box(f.len+0.04, 0.2, 0.18), 0, f.gable ? tp : tp-0.3, f.gable ? 0.07 : 0.04, one(DARK)); } flat.push(bd);
    for(const f of [R, L]) for(const u of [-4.2, 0.6, 4.2]){ on(f, B, box(0.5, 1.7, 0.3), u, 0.85, 0.08, one(GREY)); on(f, B, box(0.5, 0.1, 0.36), u, 1.72, 0.02, one(GREY), 0.5); }      // buttresses
    roof(S(['#4b4f55', '#42464c', '#555a60', '#3b3e44']), 0.42, 0.9, 0.05, 0.42); room(); frame(DX, DW, 0, DH, DARK); frame(WX, WW, Y0, Y1, DARK); step(DX, 2.3); counter(WX, WW+0.1); shutter(WW, Y1-Y0-0.02, true, OAK, T);
    doorGeo = plankDoor(DW/2, DH, 1, PAINT); door2 = plankDoor(DW/2, DH, -1, PAINT); for(const P of [doorGeo, door2]) for(let i=0;i<8;i++) put(P, ico(0.028), (P === door2 ? -1 : 1)*(0.18+(i % 2)*0.5), 0.75+(i >> 1)*0.28, 0.045, IRON);
    // a steel shield over the door between crossed swords, and two banners
    for(const s of [-1, 1]) sword(B, s*0.64, 2.98, hz+0.1, 1.6, s*0.88); shield(B, F, 0, 3.55, 0.12, 0.42, PAINT, true); for(const s of [-1, 1]){ rod(B, [s*1.62, 3.12, hz], [s*1.62, 3.12, hz+0.3], 0.02, IRON); put(B, box(0.5, 0.04, 0.04), s*1.62, 3.12, hz+0.2, IRON); }
    helm(W, WX-0.33, Y0+0.03, hz+0.32); helm(W, WX+0.02, Y0+0.03, hz+0.32); put(W, box(0.3, 0.05, 0.12), WX+0.4, Y0+0.04, hz+0.32, LEATH); sword(W, WX+0.4, Y0+0.08, hz+0.5, 0.42, 0, -PI/2);
    // suit of armor on a stand, left of the door
    const AX = 1.4, AZ = hz+0.44, a = (g, x, y, z, set, rx, ry, rz, sx, sy, sz) => put(W, g, AX+x, y, AZ+z, set, rx, ry, rz, sx, sy, sz); a(cyl(0.2, 0.24, 0.07, 7), 0, 0.035, 0, DARK); a(cyl(0.035, 0.035, 0.9, 6), 0, 0.5, 0, WOOD); a(cyl(0.22, 0.15, 0.5, 8), 0, 1.18, 0, STEEL, 0, 0, 0, 1, 1, 0.72); a(cyl(0.16, 0.25, 0.22, 8), 0, 0.84, 0, PAINT, 0, 0, 0, 1, 1, 0.75); a(box(0.34, 0.045, 0.26), 0, 0.95, 0, GOLD); for(const s of [-1, 1]){ a(ico(0.115, 1), s*0.26, 1.36, 0, STEEL, 0, 0, 0, 1.05, 0.8, 1); a(cyl(0.06, 0.05, 0.36, 6), s*0.3, 1.13, 0.02, STEEL, 0, 0, s*0.1); } helm(W, AX, 1.45, AZ);
    // rack of pole arms, leaning on the wall
    for(const y of [0.42, 1.3]) put(B, box(0.98, 0.07, 0.1), 2.32, y, hz+(y < 1 ? 0.3 : 0.16), one(DARK)); for(const s of [-1, 1]) put(B, box(0.08, 1.38, 0.1), 2.32+s*0.46, 0.69, hz+0.24, one(DARK), -0.14); for(let i=0;i<5;i++) spear(W, 1.98+i*0.17, hz+0.13, 1.95+(i % 2)*0.2, i % 2 ? 'axe' : '');
    for(const [u, r, k] of [[2.6, 0.36, 0], [-1.9, 0.36, 1]]) shield(B, R, u-1.0, 1.65, 0.1, r, k ? GOLD.map(q => q.clone().multiplyScalar(0.7)) : PAINT);
    for(let i=0;i<5;i++){ sword(B, -1.9+i*0.42, 1.72, hz-1.78, 0.75); } for(let i=0;i<2;i++) helm(B, 1.2+i*0.5, 1.68, hz-1.7);
    const sh = k => outline([[0, -0.4], [0.17, -0.24], [0.25, -0.02], [0.25, 0.22], [-0.25, 0.22], [-0.25, -0.02], [-0.17, -0.24]].map(q => [q[0]*k, q[1]*k]), 0.05*(2-k)); put(G, sh(1), 0, -0.36, -0.025, one(STEEL)); put(G, sh(0.84), 0, -0.36, -0.029, one(PAINT)); for(const s of [-1, 1]) for(const q of [-1, 1]) sword(G, q*0.17, -0.55, s*0.042, 0.44, q*0.72); signArm(DX+1.35, 3.0);      // sign: a shield with crossed swords
  } else if(kind === 'dairy'){                                                 // whitewashed stone under a thick thatch, a louvred vent on the ridge, painted woodwork, churns on a bench
    const WHITE = S(['#ece6d8', '#e3dccc', '#f2eddf', '#dad2c0']), THATCH = S(['#a88c58', '#9a7f4e', '#b59a64', '#8d7447']);
    pane(R, 2.6, 1.55, 0.6, 0.7, 1); pane(L, -1.0, 1.55, 0.7, 0.75, 1); pane(A, 1.2, 1.55, 0.7, 0.75, 1); pane(F, 0, 3.55, 0.55, 0.6, 1); const bd = backDoor();
    for(const u of [-1.4, 0.6]) R.holes.push({u, w:0.92, y0:1.2, y1:1.95});     // the cool store: louvres instead of glass
    for(const f of [F, R, A, L]){ back(f, WHITE.map(c => c.clone().multiplyScalar(0.82)), 0, 0.22); stones(f, 0.02, f.gable ? K.ridge-0.15 : tp, 0.36, 0.72, WHITE, 0.05); } flat.push(bd);
    for(const u of [-1.4, 0.6]){ for(let i=0;i<5;i++) on(R, B, box(0.8, 0.13, 0.03), u, 1.29+i*0.14, 0.05, one(PAINT), 0.7); for(const s of [-1, 1]){ on(R, B, box(0.09, 0.78, 0.14), u+s*0.44, 1.575, 0.05, one(DARK)); on(R, B, box(1.02, 0.08, 0.14), u, 1.575+s*0.4, 0.05, one(DARK)); } }
    roof(THATCH, 0.52, 0.6, 0.17, 0.5, THATCH); for(let i=0;i<8;i++) for(const s of [-1, 1]) rod(B, [cx+s*0.02, K.ridge+0.47, -4.5+i*1.2], [cx+s*0.42, K.ridge+0.11, -3.9+i*1.2], 0.022, WOOD, 4);      // thatch, with hazel rods over the ridge
    put(B, box(0.8, 0.72, 0.8), 0, K.ridge+0.62, -0.9, one(WOOD)); for(let i=0;i<4;i++) for(let k=0;k<4;k++) B.push([box(0.62, 0.12, 0.03), new THREE.Matrix4().makeRotationY(k*PI/2).setPosition(0, K.ridge+0.44+i*0.14, -0.9).multiply(M4(0, 0, 0.42, 0.6)), one(PAINT)]); put(B, cone(0.78, 0.5, 4), 0, K.ridge+1.22, -0.9, THATCH, 0, PI/4); put(B, ico(0.07), 0, K.ridge+1.5, -0.9, GOLD);
    room(WHITE.map(c => c.clone().multiplyScalar(0.7))); frame(DX, DW, 0, DH, WOOD); frame(WX, WW, Y0, Y1, WOOD); step(DX, 1.45); shutter(WW, (Y1-Y0)/2, false, PAINT, T); shutter(WW, (Y1-Y0)/2-0.02, true, PAINT, T2); awning(-2.3, 0.6, 2.62, 0.75, 0.26, PAINT);
    doorGeo = plankDoor(DW, DH, 1, PAINT); put(doorGeo, box(DW, 0.03, 0.08), DW/2, 1.06, 0, DARK); signArm(DX, 3.05);
    const y = Y0+0.05, z = hz+0.32; wheel(W, -1.8, y, z, 0.17, 0.11); wheel(W, -1.8, y+0.11, z, 0.165, 0.1); wheel(W, -1.78, y+0.21, z, 0.13, 0.09); wheel(W, -1.4, y, z+0.02, 0.16, 0.12); W.push([new THREE.CylinderGeometry(0.17, 0.17, 0.13, 10, 1, false, 0.5, PI*1.6), M4(-1.02, y+0.065, z), CHEESE]); put(W, cyl(0.15, 0.15, 0.02, 9), -0.6, y+0.01, z, MILK); put(W, box(0.17, 0.09, 0.12), -0.6, y+0.065, z, S(['#f0d878', '#ead06c'])); jug(W, -0.25, y, z-0.05, MILK); jug(W, -0.05, y, z+0.08, one(PAINT)); put(W, cyl(0.13, 0.09, 0.09, 9), 0.2, y+0.045, z, one(WOOD)); put(W, cyl(0.12, 0.12, 0.01, 9), 0.2, y+0.092, z, MILK);
    for(let i=0;i<6;i++){ wheel(B, -2.2+i*0.42, 1.18, hz-1.7, 0.16, 0.12); if(i % 2) wheel(B, -2.2+i*0.42, 1.3, hz-1.7, 0.14, 0.1); wheel(B, -2.0+i*0.42, 1.68, hz-1.7, 0.15, 0.12); }
    churn(W, 2.55, hz+0.4, 1); churn(W, 2.52, hz-0.02+0.85, 0.85); put(B, cyl(0.13, 0.19, 0.6, 9), 0.86, 0.3, hz+0.42, one(PLANK)); for(const [q, h] of [[0.185, 0.1], [0.15, 0.48]]) put(B, cyl(q, q, 0.04, 9), 0.86, h, hz+0.42, IRON); put(B, cyl(0.14, 0.14, 0.04, 9), 0.86, 0.62, hz+0.42, WOOD); rod(B, [0.86, 0.6, hz+0.42], [0.86, 1.12, hz+0.42], 0.018, PLANK); put(B, box(0.16, 0.03, 0.03), 0.86, 1.1, hz+0.42, PLANK);      // churns by the door, and the butter churn
    G.push([new THREE.CylinderGeometry(0.29, 0.29, 0.12, 14, 1, false, PI*0.32, PI*1.68), M4(0, -0.44, 0, PI/2), CHEESE]); G.push([new THREE.CylinderGeometry(0.3, 0.3, 0.1, 14, 1, true, PI*0.32, PI*1.68), M4(0, -0.44, 0, PI/2), RIND]); for(const [x, yy] of [[-0.12, -0.36], [0.08, -0.55], [-0.06, -0.58], [-0.17, -0.5]]) put(G, cyl(0.03, 0.03, 0.125, 6), x, yy, 0, RIND, PI/2);      // sign: a cheese with a wedge out of it
  } else {                                                                     // honey-coloured boards under a two-slope barn roof, a cockerel on the ridge, a hen house and run down the side
    const HONEY = S(['#b98d54', '#ad8049', '#c4995f', '#a17541']), Q = H.RUN;
    pane(L, -1.0, 1.55, 0.7, 0.75, 1); pane(L, 0.9, 1.55, 0.7, 0.75, 1); pane(A, 0.75, 1.55, 0.6, 0.75, 1); const bd = backDoor();
    for(const f of [F, R, A, L]){ back(f, DARK, 0, 0.18); stones(f, 0.02, 0.45, 0.4, 0.7, STONE, 0.05); boards(f, 0.44, HONEY, 0.25); const h = f.len/2; for(const s of [-1, 1]) on(f, B, box(0.16, tp-0.4, 0.14), s*(h-0.06), (tp+0.44)/2, 0.05, one(DARK)); if(f.gable) on(f, B, box(f.len, 0.13, 0.1), 0, tp, 0.07, one(DARK)); } flat.push(bd);
    roof(S(['#7a5640', '#6c4a36', '#8a644b', '#5f402e']), 0.4, 0.95, 0.05, 0.3); room(PLANK.map(c => c.clone().multiplyScalar(0.6))); frame(DX, DW, 0, DH, DARK); frame(WX, WW, Y0, Y1, DARK); step(DX, 1.35); counter(WX, WW+0.1); shutter(WW, Y1-Y0-0.02, true, PAINT, T);
    on(F, B, box(0.95, 0.95, 0.06), 0, 3.45, 0.08, one(PAINT)); for(const s of [-1, 1]){ on(F, B, box(1.2, 0.07, 0.05), 0, 3.45, 0.13, one(CREAM), 0, 0, s*PI/4); on(F, B, box(0.08, 1.02, 0.08), s*0.5, 3.45, 0.1, one(CREAM)); on(F, B, box(1.08, 0.08, 0.08), 0, 3.45+s*0.5, 0.1, one(CREAM)); }      // hayloft door
    doorGeo = plankDoor(DW, DH, 1, PAINT);
    // hen run: posts and split-withy fence, a raised hen house against the shop wall with a ramp and nest boxes, straw, a water pan
    const fz = [Q.z1, Q.z0], fence = (x0, z0, x1, z1) => { const l = Math.hypot(x1-x0, z1-z0), n = Math.round(l/1.3); for(let i=0;i<=n;i++) put(B, cyl(0.045, 0.05, 1.12, 5), x0+(x1-x0)*i/n, 0.56, z0+(z1-z0)*i/n, one(WOOD)); const ry = -Math.atan2(z1-z0, x1-x0); for(const y of [0.3, 0.95]) put(B, box(l, 0.06, 0.04), (x0+x1)/2, y, (z0+z1)/2, one(WOOD), 0, ry); const k = Math.round(l/0.17); for(let i=0;i<k;i++) put(B, box(0.05, rnd(0.86, 0.98), 0.022), x0+(x1-x0)*(i+0.5)/k, 0.52, z0+(z1-z0)*(i+0.5)/k, one(PLANK), 0, ry); };
    fence(Q.x0+0.05, Q.z1, Q.x1-0.05, Q.z1); fence(Q.x1-0.05, Q.z1, Q.x1-0.05, Q.z0); fence(Q.x1-0.05, Q.z0, Q.x0+0.05, Q.z0); put(B, box(Q.x1-Q.x0, 0.03, Q.z1-Q.z0), (Q.x0+Q.x1)/2, 0.016, (Q.z0+Q.z1)/2, S(['#a08a5e', '#978256', '#ab9566']));
    const hz0 = -1.6, X = Q.x0+0.62; put(B, box(1.1, 0.95, 2.4), X, 1.0, hz0, one(HONEY)); for(let i=0;i<9;i++) put(B, box(0.04, 0.95, 0.03), X+0.56, 1.0, hz0-1.1+i*0.275, DARK, 0, PI/2); for(const x of [-0.45, 0.45]) for(const z of [-1.1, 1.1]) put(B, box(0.1, 0.55, 0.1), X+x, 0.27, hz0+z, one(DARK)); put(B, box(1.42, 0.07, 2.7), X+0.04, 1.62, hz0, one(PAINT), 0, 0, -0.26);
    put(B, box(0.03, 0.45, 0.36), X+0.57, 0.83, hz0+0.75, PIT); put(B, box(0.95, 0.04, 0.32), X+0.86, 0.35, hz0+0.75, one(PLANK), 0, 0, -0.72); for(let i=0;i<4;i++) put(B, box(0.03, 0.03, 0.32), X+0.62+i*0.17, 0.59-i*0.15, hz0+0.75, DARK, 0, 0, -0.72);
    for(let i=0;i<3;i++){ const z = hz0-0.85+i*0.42; put(B, box(0.3, 0.32, 0.38), X+0.68, 0.98, z, one(PLANK)); put(B, box(0.34, 0.03, 0.4), X+0.69, 1.15, z, one(PAINT), 0, 0, -0.2); put(B, box(0.02, 0.16, 0.24), X+0.835, 1.0, z, PIT); }
    put(B, cyl(0.22, 0.19, 0.09, 9), 2.1, 0.07, 1.0, STEEL); put(B, cyl(0.19, 0.19, 0.01, 9), 2.1, 0.112, 1.0, S(['#6b93a8'])); for(let i=0;i<9;i++) put(B, box(0.28, 0.03, 0.05), rnd(1.4, 2.5), 0.045, rnd(0.6, 3.0), STRAW, 0, rnd(0, 3));
    const y = Y0+0.03, z = hz+0.32; basket(W, -0.68, y, z, 0.17, 9); basket(W, -0.24, y, z, 0.19, 11); put(W, box(0.5, 0.05, 0.36), 0.3, y+0.025, z, PLANK); for(let i=0;i<12;i++) put(W, ico(0.05), 0.12+(i % 4)*0.12, y+0.09, z-0.11+((i/4)|0)*0.11, one(EGG), 0, 0, 0, 0.9, 1.2, 0.9); basket(W, 0.75, 0.02, hz+0.42, 0.24, 13); crate(B, -1.12, 0, hz+0.42, 0.62, 0.4, 0.42); crate(B, -1.09, 0.41, hz+0.4, 0.56, 0.36, 0.38);      // eggs, and poultry crates
    for(let i=0;i<5;i++) basket(B, -2.3+i*0.72, 1.18, hz-1.7, 0.14, 5); for(let i=0;i<4;i++) put(B, box(0.42, 0.26, 0.24), -2.1+i*0.8, 1.81, hz-1.7, one(PLANK));
    signArm(DX, 3.0); put(G, ico(0.27, 2), 0, -0.44, 0, one(EGG), 0, 0, 0, 0.82, 1.08, 0.55); put(G, ring(0.24, 0.05, 12), 0, -0.6, 0, STRAW, PI/2, 0, 0, 1, 0.75, 1.3);      // sign: an egg in a nest
    // cockerel weathervane on the front of the ridge
    const cz = hz-0.5, cy = K.ridge+0.2; rod(B, [cx, cy, cz], [cx, cy+0.62, cz], 0.02, IRON); put(B, box(0.62, 0.03, 0.03), cx, cy+0.4, cz, IRON); const bird = [[-0.34, 0.34], [-0.4, 0.12], [-0.22, 0.14], [-0.12, 0], [0.12, 0], [0.22, 0.16], [0.24, 0.34], [0.36, 0.38], [0.25, 0.46], [0.2, 0.56], [0.1, 0.44], [0.06, 0.24], [-0.1, 0.2], [-0.2, 0.42]]; put(B, outline(bird, 0.03), cx, cy+0.6, cz-0.015, GOLD);
  }
  for(const f of [F, R, A, L]) dress(f); for(const f of flat) f(); chimney();
  const lit = N.map(([g, m]) => [g.clone(), m.clone(), S(['#ffcf7a', '#f7c069', '#ffd88e'])]);
  const out = {body:merge(B), wares:merge(W), pane:merge(N), lit:merge(lit, 4.5), shutter:merge(T), door:merge(doorGeo), sign:merge(G), hang:SG};
  if(door2) out.door2 = merge(door2); if(T2.length) out.shutter2 = merge(T2);
  if(hen) out.hens = [['#f0e8d8', '#e6dcc8'], ['#a8643a', '#9a5932'], ['#4a3c34', '#554439']].map(c => { const P = [], FEA = S(c), RED = S(['#c23a30']), BEAK = S(['#e0a63a']); put(P, ico(0.14, 1), 0, 0.24, 0, FEA, 0, 0, 0, 0.8, 0.85, 1.15); put(P, cone(0.1, 0.2, 5), 0, 0.33, -0.17, FEA, -0.7, 0, 0, 0.7, 1, 1); put(P, cyl(0.045, 0.08, 0.15, 6), 0, 0.36, 0.12, FEA, 0.3); put(P, ico(0.06, 1), 0, 0.45, 0.15, FEA); put(P, box(0.02, 0.055, 0.09), 0, 0.51, 0.15, RED); put(P, box(0.02, 0.05, 0.025), 0, 0.395, 0.2, RED); put(P, cone(0.022, 0.06, 4), 0, 0.445, 0.225, BEAK, PI/2); for(const s of [-1, 1]){ put(P, box(0.02, 0.14, 0.02), s*0.045, 0.075, 0, BEAK); put(P, box(0.06, 0.015, 0.09), s*0.045, 0.0075, 0.02, BEAK); } return merge(P); });
  return H.cache[key] = out;
}
function buildVillageShop(seed, kind){
  const H = VILLAGESHOP; kind = H.KINDS[kind] ? kind : 'butcher';
  const v = (((seed || 1)-1) % 3+3) % 3, geo = villageShopGeos(kind, v), K = H.KINDS[kind], hz = H.D/2, g = new THREE.Group(), up = kind === 'armory' || kind === 'poultry';
  const mk = (ge, x, y, z) => { const p = new THREE.Group(), m = new THREE.Mesh(ge, chickMat); m.castShadow = m.receiveShadow = true; p.position.set(x || 0, y || 0, z || 0); p.add(m); g.add(p); return p; };
  mk(geo.body); const [dx, dw] = K.door, [wx, , y0, y1] = K.window, m = {g, kind, seed, variant:v, open:1, night:false};
  m.wares = mk(geo.wares); m.pane = mk(geo.pane); m.lit = mk(geo.lit); m.lit.visible = false;
  m.shutter = kind === 'jeweller' ? mk(geo.shutter, wx, 1.54, hz+0.6) : mk(geo.shutter, wx, up ? y1 : y0+0.01, hz+(up ? 0.17 : 0.1));
  if(geo.shutter2) m.shutter2 = mk(geo.shutter2, wx, y1, hz+0.17);
  m.door = mk(geo.door, dx-dw/2, 0.07, hz-0.08); if(geo.door2) m.door2 = mk(geo.door2, dx+dw/2, 0.07, hz-0.08);
  m.sign = mk(geo.sign, ...geo.hang); m.sign.scale.setScalar(1.3);
  if(geo.hens) m.hens = [[2.15, 2.6, -0.5], [1.6, 1.4, 2.2], [2.35, 0.55, 0.4]].map((p, i) => { const h = mk(geo.hens[i], p[0], 0.03, p[1]); h.rotation.y = p[2]; return h; });
  return m;
}
function poseVillageShop(m, pose, t, dt){
  if(pose === 'open') m.open = 1; else if(pose === 'closed') m.open = 0;
  const o = Math.max(0, Math.min(1, m.open)), e = o*o*(3-2*o), up = m.kind === 'armory' || m.kind === 'poultry';
  m.door.rotation.y = e*1.85; if(m.door2) m.door2.rotation.y = -e*1.85;
  if(m.kind === 'jeweller') m.shutter.visible = o < 0.5; else m.shutter.rotation.x = up ? -e*1.5 : e*Math.PI/2; if(m.shutter2) m.shutter2.rotation.x = -e*2.35;
  m.wares.visible = o > (m.kind === 'jeweller' ? 0.5 : 0.97);                    // goods go out once the counter is ready for them
  m.pane.visible = !m.night; m.lit.visible = !!m.night;
  m.sign.rotation.x = 0.05*Math.sin(t*1.3+m.seed)+0.025*Math.sin(t*2.9);
  if(m.hens) m.hens.forEach((h, i) => { const u = (t*0.32+i*0.37) % 1; h.rotation.x = u < 0.42 ? 0.62*Math.sin(u/0.42*Math.PI)*(0.8+0.2*Math.cos(u*60)) : 0; });
}
