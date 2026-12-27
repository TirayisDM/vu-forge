// ===== MODEL: dressing =====
// Seasonal dressing for any building: spring, summer, autumn or winter details added around and on a finished model without changing it. Wood piles, window boxes, beds of flowers, pots, garlands over the door, windows standing open, a washing line, bee skeps, pumpkins, corn shocks, fallen leaves, icicles, snow, a lantern, a sledge, a snowman.
// Size: whatever the building needs; everything on the ground stays inside site.pad. Built alone (no site) it is a 7 x 5 m sampler of every prop of the season. Meshes: 1, or 3 in winter (props, snow, ground). Triangles: about 400 to 4,800, by the number of places given.
// Pivots: g (put it where the building's own g is, or add it to that group). snow (snow lying on the building) and ground (thin snow on the ground, winter only): hide either one.
// Poses: rest. Extra groups: none.
const DRESSING = {
  SEASONS:['spring', 'summer', 'autumn', 'winter'],
  STEEP:1.45, STEP:0.36, FINE:0.06, DEPTH:0.1,                                  // snow and leaves: steepest roof they lie on (rise per metre), size of a snow facet, of a height sample, depth of the snow, m
  // A site says where things may go, in the building's own frame (metres, +z is its front). Every list may be left out.
  //   pad     {x0, x1, z0, z1}: the ground the building owns
  //   doors   {x, y, z, yaw, w, h}: middle of the sill, on the outer face of the wall; yaw is the way it faces (0 = +z, PI/2 = +x)
  //           lift: how far the garland stands off the wall; hang: [width, height] for one of another size than the doorway, or false for none; pots:false for no pots
  //   windows {x, y, z, yaw, w, h, round, box, open}: middle of the pane, on the front of its frame. box:false for no flower box, open:false for one that never opens
  //   wood    {x, z, yaw, len, h}: middle of the wall behind the pile
  //   beds    {x, z, yaw, len}: middle of the wall behind a strip of flowers
  //   eaves   [ax, ay, az, bx, by, bz]: a lower roof edge, for icicles
  //   spots   {x, z, yaw}: a clear 0.9 m circle for something bigger, best first
  //   line    [ax, ay, az, bx, by, bz]: ends of a washing line
  //   area, low, steep: when snow and leaves should lie on more than the pad {x0, x1, z0, z1}, on things lower than 0.7 m, or on a steeper roof than STEEP
  //   turf    true when flowers may grow on the roof
  SITE:{pad:{x0:-3.5, x1:3.5, z0:-2.5, z1:2.5}, doors:[{x:0, y:0, z:-1.6, yaw:0, w:1, h:2}], windows:[{x:-1.7, y:1.35, z:-1.6, yaw:0, w:0.8, h:0.8}, {x:1.7, y:1.35, z:-1.6, yaw:0, w:0.8, h:0.8}],
    wood:[{x:-2.7, z:-0.2, yaw:0, len:1.4}], beds:[{x:1.7, z:-1.6, yaw:0, len:1.6}, {x:-1.7, z:-1.6, yaw:0, len:1.6}], spots:[{x:-0.9, z:0.9, yaw:0}, {x:0.6, z:0.9, yaw:0}, {x:2.1, z:0.9, yaw:0}], line:[-3, 1.7, 2, 3, 1.7, 2]},
  cache:{}
};
// season: one of DRESSING.SEASONS. site: see DRESSING.SITE. on: the finished model (what its build function returned), for snow and leaves to lie on; without it they only lie on the ground.
function dressingGeos(season, site, on, seed, skip){
  season = season || 'spring'; site = site || DRESSING.SITE; const v = ((seed || 1)-1+300)%3, key = !on && site === DRESSING.SITE ? season+v : null; if(key && DRESSING.cache[key]) return DRESSING.cache[key];
  /* ---- vu-forge helpers: pasted in by vu-forge where the model wrote the helpers marker ---- */
  // Positions, rotations and scales for a part: M4(x, y, z, rx, ry, rz, sx, sy, sz); anything left out is 0 (or 1 for scale).
  const V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);
  const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
  // Colour sets: shades('#8a6a45', '#7d5f3d') gives linear colours; tint(set, 0.8) darkens (or lightens above 1) a set.
  const shades = (...hex) => hex.map(col);
  const tint = (set, f) => set.map(c => c.clone().multiplyScalar(f));
  // Low-poly primitives, all centred on the origin.
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const cyl = (rTop, rBottom, h, sides) => new THREE.CylinderGeometry(rTop, rBottom, h, sides || 7);
  const cone = (r, h, sides) => new THREE.ConeGeometry(r, h, sides || 7);
  const ico = (r, detail) => new THREE.IcosahedronGeometry(r, detail || 0);
  const sph = (r, wSeg, hSeg) => new THREE.SphereGeometry(r, wSeg || 8, hSeg || 5);
  // A flat 2D outline [[x, y], ...] extruded `depth` along z, centred on z = 0 (shingles, boards, door flaps, signs).
  const slab = (pts, depth) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))), {depth, bevelEnabled:false}); g.translate(0, 0, -depth/2); return g; };
  // A round rod from point a to point b (Vectors): returns [geometry, matrix], so use it as [...strut(a, b, r), COLOURS] in merge().
  const strut = (a, b, r, sides) => {
    const d = b.clone().sub(a), len = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    return [cyl(r, r, len, sides || 5), new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1))];
  };
  // Merge parts into one BufferGeometry with per-vertex colour and userData.shared = true.
  // parts: [[geometry, matrix, colours], ...]; colours is a set from shades(), or a function (x, y, z) => set that is
  // called with each triangle's centre (after the matrix), for markings. seed makes the shade picks repeatable.
  const merge = (parts, seed) => {
    const rr = mulberry(seed || 7), pos = [], cl = [];
    for(const [g0, m, pick] of parts){
      const g = g0.index ? g0.toNonIndexed() : g0.clone(); g.applyMatrix4(m || new THREE.Matrix4()); const Q = g.attributes.position;
      for(let i = 0; i < Q.count; i += 3){
        const set = typeof pick === 'function' ? pick((Q.getX(i)+Q.getX(i+1)+Q.getX(i+2))/3, (Q.getY(i)+Q.getY(i+1)+Q.getY(i+2))/3, (Q.getZ(i)+Q.getZ(i+1)+Q.getZ(i+2))/3) : pick;
        const c = set[(rr()*set.length)|0];
        for(let k = 0; k < 3; k++){ pos.push(Q.getX(i+k), Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); }
      }
      g.dispose();
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); out.userData.shared = true; return out;
  };
  /* ---- end of vu-forge helpers ---- */
  const PI = Math.PI, rr = mulberry(5233+DRESSING.SEASONS.indexOf(season)*101+v*17), rnd = (a, b) => a+rr()*(b-a), any = a => a[(rr()*a.length)|0], one = set => [any(set)], P = [];
  const is = s => season === s, spring = is('spring'), summer = is('summer'), autumn = is('autumn'), winter = is('winter');
  const LOG = shades('#6b5238', '#5f4831', '#7a5f42'), CUT = shades('#c9a56c', '#bd985f', '#d3b27c'), PLANK = shades('#8a6a48', '#7d5f40', '#967552'), DARK = shades('#4f3a28', '#5a4330'), IRON = shades('#3f3d3b', '#4a4846'), POT = shades('#b0643f', '#a35a38', '#bb7049'), STRAW = shades('#d8bd72', '#ccb067', '#e2ca84');
  const LEAF = winter ? shades('#2f5538', '#274a30', '#386342') : autumn ? shades('#7d8a3e', '#8f8a3c', '#6c7a38') : shades('#4f8a3c', '#447a35', '#5d9a47'), SNOW = shades('#f3f6fa', '#e8eef6', '#fbfcfe'), ICE = shades('#cfe4f2', '#bcd8ea'), GLOW = shades('#ffd277', '#ffc45c'), GLASS = shades('#a9c6cf', '#9bbac4'), ROOM = shades('#33291f', '#2b221a'), CLOTH = shades('#f0ead9', '#e6dec9');
  const FALLEN = shades('#c8641e', '#d98a2b', '#a83f1c', '#e0ab3c', '#8f5a2a'), PUMP = shades('#d9731f', '#cc6418', '#e58432'), RED = shades('#c0262c', '#a81f26');
  const PETALS = {spring:[['#f4d03c', '#f7e07a'], ['#e0567a', '#f08aa4'], ['#8f6fd0', '#b39be2'], ['#fbf6ea', '#f3e9cf']], summer:[['#d23a34', '#e2584a'], ['#f2f0e6', '#ffffff'], ['#d64b94', '#e77bb1'], ['#4f6fcf', '#7a94e0'], ['#f0b52e', '#f6cd62']], autumn:[['#b8532a', '#cc6a34'], ['#8a4a8c', '#a565a6'], ['#d9a02c', '#e5b84c']], winter:[['#c0262c', '#a81f26']]}[season].map(s => shades(...s));
  const put = (g, m, c) => P.push([g, m, c]), at = (o, m) => new THREE.Matrix4().makeRotationY(o.yaw || 0).setPosition(o.x, o.y || 0, o.z).multiply(m);
  const rod = (T, a, b, r, c, n) => { const [g, m] = strut(a, b, r, n || 4); put(g, T.clone().multiply(m), c); };
  const bloom = (T, x, y, z, r, c) => put(new THREE.OctahedronGeometry(r*1.3, 0), T.clone().multiply(M4(x, y, z, 0, rnd(0, 3), 0, 1, 0.75, 1)), c);
  const blade = (T, x, y, z, r, h, c, lean) => put(new THREE.ConeGeometry(r, h, 4, 1, true), T.clone().multiply(M4(x, y+h/2, z, lean || 0, rnd(0, 3), rnd(-0.18, 0.18))), c);
  const I = new THREE.Matrix4();

  // ---- the lie of the building seen from above: snow and leaves are laid on this ----
  const pad = site.pad || {x0:-3, x1:3, z0:-3, z1:3}, F = DRESSING.FINE, STEEP = site.steep || DRESSING.STEEP, LOW = site.low || 0.7, lie = site.area || pad, bb = {x0:Math.min(pad.x0, lie.x0)-0.6, x1:Math.max(pad.x1, lie.x1)+0.6, z0:Math.min(pad.z0, lie.z0)-0.6, z1:Math.max(pad.z1, lie.z1)+0.6}, NX = Math.ceil((bb.x1-bb.x0)/F)+1, NZ = Math.ceil((bb.z1-bb.z0)/F)+1, top = new Float32Array(NX*NZ);
  if(on){
    on.g.updateMatrixWorld(true); const inv = on.g.matrixWorld.clone().invert(), M = new THREE.Matrix4(), a = V(), b = V(), c = V();
    const walk = o => { if(!o.visible || (skip || []).includes(o)) return; if(o.isMesh && !o.userData.dressing){ const Q = o.geometry.attributes.position, X = o.geometry.index, n = X ? X.count : Q.count, id = i => X ? X.getX(i) : i; M.multiplyMatrices(inv, o.matrixWorld);
      for(let i=0;i+2<n;i+=3){ a.fromBufferAttribute(Q, id(i)).applyMatrix4(M); b.fromBufferAttribute(Q, id(i+1)).applyMatrix4(M); c.fromBufferAttribute(Q, id(i+2)).applyMatrix4(M);
        const d = (b.x-a.x)*(c.z-a.z)-(c.x-a.x)*(b.z-a.z); if(Math.abs(d) < 1e-7) continue;
        const i0 = Math.max(0, Math.ceil((Math.min(a.x, b.x, c.x)-bb.x0)/F)), i1 = Math.min(NX-1, Math.floor((Math.max(a.x, b.x, c.x)-bb.x0)/F)), j0 = Math.max(0, Math.ceil((Math.min(a.z, b.z, c.z)-bb.z0)/F)), j1 = Math.min(NZ-1, Math.floor((Math.max(a.z, b.z, c.z)-bb.z0)/F));
        for(let j=j0;j<=j1;j++) for(let k=i0;k<=i1;k++){ const x = bb.x0+k*F, z = bb.z0+j*F, u = ((x-a.x)*(c.z-a.z)-(c.x-a.x)*(z-a.z))/d, w = ((b.x-a.x)*(z-a.z)-(x-a.x)*(b.z-a.z))/d; if(u < -1e-6 || w < -1e-6 || u+w > 1+1e-6) continue; const y = a.y+u*(b.y-a.y)+w*(c.y-a.y), q = j*NX+k; if(y > top[q]) top[q] = y; } } }
      for(const k of o.children) walk(k); };
    walk(on.g);
  }
  const hi = (x, z) => { const i = Math.round((x-bb.x0)/F), j = Math.round((z-bb.z0)/F); return i < 0 || j < 0 || i >= NX || j >= NZ ? 0 : top[j*NX+i]; };
  const S = DRESSING.STEP, GX = Math.floor((bb.x1-bb.x0)/S), GZ = Math.floor((bb.z1-bb.z0)/S), gx = i => bb.x0+((bb.x1-bb.x0)-GX*S)/2+i*S, gz = j => bb.z0+((bb.z1-bb.z0)-GZ*S)/2+j*S;
  const lies = [];                                                               // the squares something can lie on: gentle, and not just a rope or a rail
  for(let j=0;j<GZ;j++) for(let i=0;i<GX;i++){ const h = [hi(gx(i), gz(j)), hi(gx(i+1), gz(j)), hi(gx(i+1), gz(j+1)), hi(gx(i), gz(j+1))], lo = Math.min(...h); if(lo < LOW) continue; if(Math.max(...h)-lo > STEEP*S*1.45 || Math.abs(h[0]-h[1]) > STEEP*S || Math.abs(h[1]-h[2]) > STEEP*S || Math.abs(h[2]-h[3]) > STEEP*S || Math.abs(h[3]-h[0]) > STEEP*S) continue;
    let n = 0, ok = 0; for(let q=0.1;q<1;q+=0.2) for(let p=0.1;p<1;p+=0.2){ n++; if(hi(gx(i+p), gz(j+q)) > lo-0.25) ok++; } if(ok/n > 0.85) lies.push([i, j]); }

  // ---- props. T is the place: +z points away from the wall, y = 0 on the ground ----
  const pile = (T, len, high) => { const r = 0.085, rows = Math.max(2, Math.round(high/(r*1.72))), n = Math.max(3, Math.floor(len/(r*2)));
    for(const s of [-1, 1]) put(box(0.07, high+0.12, 0.07), T.clone().multiply(M4(s*(len/2+0.05), (high+0.12)/2, 0.24)), one(DARK));
    for(let j=0;j<rows;j++) for(let i=0;i<n-(j%2);i++){ if(j === rows-1 && rr() < 0.25) continue; const l = rnd(0.36, 0.42), k = rnd(0.88, 1.04), g = new THREE.CylinderGeometry(r*k, r*k, l, 6, 1, true), c = new THREE.CircleGeometry(r*k, 6), x = -len/2+r+(i+(j%2)*0.5)*(len/n), y = r+j*r*1.72;
      put(g, T.clone().multiply(M4(x, y, 0.04+l/2, PI/2, 0, 0)), one(LOG)); put(c, T.clone().multiply(M4(x, y, 0.04+l+0.001, 0, 0, PI/6)), one(CUT)); }
    if(winter) put(jig(new THREE.BoxGeometry(len+0.1, 0.09, 0.46, 5, 1, 1), 0.05), T.clone().multiply(M4(0, rows*r*1.72+0.07, 0.24)), SNOW);
    else if(autumn){ put(box(len+0.24, 0.03, 0.52), T.clone().multiply(M4(0, rows*r*1.72+0.11, 0.25, 0.1)), one(PLANK)); } };
  const jig = (g, a) => { const Q = g.attributes.position; for(let i=0;i<Q.count;i++){ const h = Math.sin(Q.getX(i)*91.7+Q.getY(i)*47.3+Q.getZ(i)*63.1)*43758.5, f = h-Math.floor(h); Q.setY(i, Q.getY(i)+(Q.getY(i) > 0 ? (f-0.5)*a : 0)); } return g; };
  const block = T => { put(cyl(0.2, 0.23, 0.38, 8), T.clone().multiply(M4(0, 0.19, 0)), (x, y) => y > 0.375 ? CUT : LOG); rod(T, V(0.02, 0.42, 0), V(0.34, 0.86, 0.05), 0.02, PLANK); put(box(0.2, 0.13, 0.035), T.clone().multiply(M4(-0.02, 0.41, 0, 0, 0, -0.9)), IRON);       // chopping block, the axe left in it, split pieces
    for(let i=0;i<5;i++) put(new THREE.CylinderGeometry(0.09, 0.09, 0.36, 3), T.clone().multiply(M4(rnd(-0.5, 0.5), 0.05, rnd(0.28, 0.42)*(i%2 ? 1 : -1), PI/2, 0, rnd(0, 3))), one(CUT)); };
  const windowBox = (T, w, petals) => { put(box(w, 0.15, 0.2), T.clone().multiply(M4(0, -0.08, 0.12)), one(PLANK)); put(box(w+0.05, 0.03, 0.23), T.clone().multiply(M4(0, 0, 0.12)), one(DARK)); const n = Math.max(3, Math.round(w/0.15));
    for(let i=0;i<n;i++){ const x = -w/2+(i+0.5)*w/n, h = spring ? rnd(0.12, 0.2) : rnd(0.08, 0.15); if(winter){ blade(T, x, 0, 0.12, 0.09, 0.2, one(LEAF)); if(i%2) bloom(T, x+0.04, 0.09, 0.2, 0.026, RED); continue; }
      blade(T, x, 0, 0.12, 0.075, h, one(LEAF)); if(!spring && i%2) put(new THREE.ConeGeometry(0.06, 0.2, 4), T.clone().multiply(M4(x, -0.06, 0.24, PI, 0, 0)), one(LEAF)); bloom(T, x+rnd(-0.03, 0.03), h, rnd(0.1, 0.2), spring ? 0.05 : 0.06, any(petals)); if(summer) bloom(T, x+0.06, h*0.5, 0.22, 0.05, any(petals)); }
    if(winter) put(jig(box(w, 0.06, 0.2), 0.03), T.clone().multiply(M4(0, 0.03, 0.12)), SNOW); };
  const bed = (T, len) => { const n = Math.max(2, Math.round(len/0.3)); put(box(len, 0.07, 0.34), T.clone().multiply(M4(0, 0.035, 0.2)), shades('#5b4632', '#66503a'));
    for(let i=0;i<n;i++){ const x = -len/2+(i+0.5)*len/n+rnd(-0.05, 0.05), c = any(PETALS);
      if(spring){ for(let k=0;k<2;k++){ const h = rnd(0.2, 0.32), dx = rnd(-0.08, 0.08), z = 0.12+k*0.14; blade(T, x+dx, 0.05, z, 0.05, h, one(LEAF)); bloom(T, x+dx, 0.05+h, z, 0.055, c); } }
      else if(summer){ if(i%2){ const h = rnd(0.95, 1.4); blade(T, x, 0.05, 0.14, 0.08, h, LEAF); for(let k=0;k<4;k++) bloom(T, x+rnd(-0.04, 0.04), 0.05+h*(0.45+k*0.15), 0.18, 0.078-k*0.011, c); }              // hollyhocks at the back, daisies in front
        else { blade(T, x, 0.05, 0.16, 0.13, 0.36, one(LEAF)); blade(T, x+0.09, 0.05, 0.25, 0.1, 0.28, one(LEAF)); for(let k=0;k<3;k++) bloom(T, x+rnd(-0.12, 0.14), rnd(0.28, 0.42), rnd(0.12, 0.3), 0.055, c); } }
      else if(autumn){ if(i%3 === 1){ blade(T, x, 0.05, 0.15, 0.05, rnd(0.6, 0.9), STRAW); blade(T, x+0.06, 0.05, 0.17, 0.04, rnd(0.4, 0.7), STRAW); } else { put(ico(0.13), T.clone().multiply(M4(x, 0.17, 0.18, 0, rnd(0, 3), 0, 1.1, 0.85, 0.95)), LEAF); for(let k=0;k<4;k++) bloom(T, x+rnd(-0.12, 0.12), rnd(0.23, 0.3), rnd(0.12, 0.28), 0.045, c); } }
      else if(i%2) blade(T, x, 0.05, 0.16, 0.03, rnd(0.25, 0.45), STRAW); }
    if(winter) for(let i=0;i<n;i+=2) put(ico(0.3, 1), T.clone().multiply(M4(-len/2+(i+0.8)*len/n, 0.02, 0.16, 0, rnd(0, 3), 0, 1.25, rnd(0.55, 0.85), 0.8)), SNOW); };   // the bed under a drift
  const potted = T => { put(cyl(0.17, 0.12, 0.28, 7), T.clone().multiply(M4(0, 0.14, 0)), POT); put(cyl(0.19, 0.19, 0.05, 7), T.clone().multiply(M4(0, 0.27, 0)), one(POT)); const c = any(PETALS);
    if(winter){ put(cone(0.2, 0.5, 6), T.clone().multiply(M4(0, 0.5, 0)), LEAF); put(cone(0.14, 0.36, 6), T.clone().multiply(M4(0, 0.74, 0)), LEAF); put(cone(0.1, 0.16, 6), T.clone().multiply(M4(0, 0.87, 0)), SNOW); return; }
    if(summer) put(ico(0.2), T.clone().multiply(M4(0, 0.4, 0)), LEAF); for(let i=0;i<7;i++){ const a = i*0.9, q = i ? 0.1 : 0, h = spring ? rnd(0.2, 0.3) : 0; if(spring) blade(T, Math.cos(a)*q, 0.28, Math.sin(a)*q, 0.045, h, one(LEAF)); else if(autumn) blade(T, Math.cos(a)*q, 0.28, Math.sin(a)*q, 0.08, 0.2, one(LEAF));
      bloom(T, Math.cos(a)*q*(summer ? 1.7 : 1), 0.28+(spring ? h : autumn ? 0.18 : rnd(0.12, 0.3)), Math.sin(a)*q*(summer ? 1.7 : 1), 0.06, c); } };
  const pumpkin = (T, x, z, r) => { put(new THREE.SphereGeometry(r, 9, 5), T.clone().multiply(M4(x, r*0.72, z, 0, rnd(0, 3), 0, 1, 0.74, 1)), (px, py, pz) => { const o = V(px, 0, pz).sub(V(x, 0, z).applyMatrix4(T)), a = Math.floor((Math.atan2(o.x, o.z)+PI)/(PI*2)*9); return a%2 ? [PUMP[0]] : [PUMP[2]]; }); put(cyl(0.018, 0.03, 0.09, 4), T.clone().multiply(M4(x, r*1.5, z, 0, 0, 0.3)), shades('#6d7a3a')); };
  const garland = (T, w, h, d) => { const n = Math.max(7, Math.round(w/0.13)); for(let i=0;i<=n;i++){ const u = i/n*2-1, x = u*(w/2+0.12), y = h+0.02+0.1*Math.pow(Math.abs(u), 2)*-1+0.1; put(new THREE.TetrahedronGeometry(0.105, 0), T.clone().multiply(M4(x, y, d, rnd(0, 3), rnd(0, 3), 0)), autumn ? one(FALLEN) : one(LEAF)); if(i%2 === 0) bloom(T, x, y-0.02, d+0.07, winter ? 0.04 : 0.055, winter ? RED : autumn ? one(STRAW) : any(PETALS)); }
    if(autumn) for(const s of [-1, 1]) for(let k=0;k<3;k++) put(cone(0.035, 0.24, 4), T.clone().multiply(M4(s*(w/2+0.12)+(k-1)*0.05, h-0.11, d+0.02, PI, 0, (k-1)*0.2)), one([...STRAW, ...PUMP])); };       // ears of corn hung at the ends
  const lantern = T => { put(box(0.08, 1.35, 0.08), T.clone().multiply(M4(0, 0.675, 0)), one(DARK)); put(box(0.08, 0.06, 0.36), T.clone().multiply(M4(0, 1.32, 0.14)), one(DARK)); put(box(0.13, 0.18, 0.13), T.clone().multiply(M4(0, 1.13, 0.27)), GLOW); for(const y of [1.02, 1.24]) put(box(0.17, 0.03, 0.17), T.clone().multiply(M4(0, y, 0.27)), IRON); put(cone(0.12, 0.07, 4), T.clone().multiply(M4(0, 1.27, 0.27, 0, PI/4)), IRON); put(jig(box(0.1, 0.05, 0.4), 0.02), T.clone().multiply(M4(0, 1.37, 0.14)), SNOW); };
  const casement = (T, o) => { const w = o.w, h = o.h; if(o.round){ const r = w/2, L = T.clone().multiply(M4(-r, 0, 0.03, 0, -1.9, 0)); put(new THREE.CircleGeometry(r*0.95, 12), T.clone().multiply(M4(0, 0, 0.022)), ROOM); put(new THREE.TorusGeometry(r*0.93, 0.03, 4, 12), L.clone().multiply(M4(r, 0, 0)), one(PLANK)); put(cyl(r*0.9, r*0.9, 0.015, 12), L.clone().multiply(M4(r, 0, 0, PI/2)), GLASS); }
    else { put(new THREE.PlaneGeometry(w, h), T.clone().multiply(M4(0, 0, 0.022)), ROOM); for(const s of [-1, 1]){ const L = T.clone().multiply(M4(s*w/2, 0, 0.03, 0, s*1.95, 0)), q = w/2, c = one(PLANK), X = x => L.clone().multiply(M4(-s*q*x, 0, 0)); for(const e of [0.06, 0.94]) put(box(0.045, h, 0.035), X(e), c); for(const y of [-1, 0, 1]) put(box(q, y ? 0.045 : 0.025, 0.035), X(0.5).multiply(M4(0, y*(h/2-0.022), 0)), c); put(box(q*0.85, h*0.92, 0.01), X(0.5), GLASS); } }
    const cw = w*(o.round ? 0.26 : 0.2); for(const s of o.round ? [1] : [-1, 1]) for(let k=0;k<2;k++) put(box(cw/2, h*(o.round ? 0.6 : 0.88), 0.02), T.clone().multiply(M4(s*(w/2-cw/4-k*cw/2)*(o.round ? 0.75 : 1), 0, 0.045+k*0.02, 0, (k ? -1 : 1)*0.4, 0)), one(CLOTH)); };                                      // the room, two glazed leaves swung out, curtains
  const skep = T => { put(box(0.6, 0.05, 0.5), T.clone().multiply(M4(0, 0.42, 0)), one(PLANK)); for(const x of [-0.24, 0.24]) for(const z of [-0.18, 0.18]) put(box(0.05, 0.4, 0.05), T.clone().multiply(M4(x, 0.2, z)), one(DARK)); for(let i=0;i<6;i++){ const r = 0.235*Math.sqrt(1-Math.pow(i/6.6, 2.2)); put(cyl(r*0.94, r, 0.085, 9), T.clone().multiply(M4(0, 0.487+i*0.08, 0)), i%2 ? [STRAW[1]] : [STRAW[2]]); } put(box(0.09, 0.06, 0.03), T.clone().multiply(M4(0, 0.48, 0.225)), ROOM); };
  const shock = T => { for(let i=0;i<9;i++){ const a = i/9*PI*2; rod(T, V(Math.cos(a)*0.34, 0, Math.sin(a)*0.34), V(-Math.cos(a)*0.1, 1.45+rnd(0, 0.2), -Math.sin(a)*0.1), 0.035, one(STRAW), 3); } put(cyl(0.13, 0.13, 0.07, 7), T.clone().multiply(M4(0, 1.02, 0)), DARK); };
  const basket = (T, x, z, c) => { put(cyl(0.2, 0.15, 0.2, 8), T.clone().multiply(M4(x, 0.1, z)), one(PLANK)); for(let i=0;i<7;i++){ const a = i*1.05; bloom(T, x+(i ? Math.cos(a)*0.11 : 0), 0.22+(i ? 0 : 0.05), z+(i ? Math.sin(a)*0.11 : 0), 0.07, c); } };
  const barrow = T => { put(box(0.5, 0.22, 0.75), T.clone().multiply(M4(0, 0.42, 0)), PLANK); put(cyl(0.2, 0.2, 0.06, 9), T.clone().multiply(M4(0, 0.2, 0.52, 0, 0, PI/2)), DARK); for(const s of [-1, 1]){ rod(T, V(s*0.12, 0.24, 0.55), V(s*0.3, 0.5, -0.85), 0.025, DARK); put(box(0.05, 0.34, 0.05), T.clone().multiply(M4(s*0.2, 0.17, -0.3)), DARK); }
    for(let i=0;i<8;i++){ const x = rnd(-0.18, 0.18), z = rnd(-0.3, 0.3), h = rnd(0.14, 0.24); blade(T, x, 0.52, z, 0.06, h, one(LEAF)); bloom(T, x, 0.52+h, z, 0.055, any(PETALS)); } };                                                              // spring: a barrow of seedlings
  const snowman = T => { for(const [y, r] of [[0.27, 0.32], [0.72, 0.23], [1.06, 0.16]]) put(ico(r, 1), T.clone().multiply(M4(0, y, 0)), SNOW); put(cone(0.025, 0.17, 4), T.clone().multiply(M4(0, 1.06, 0.21, PI/2)), PUMP); for(const s of [-1, 1]){ put(box(0.035, 0.035, 0.03), T.clone().multiply(M4(s*0.055, 1.11, 0.145)), IRON); rod(T, V(s*0.18, 0.78, 0), V(s*0.52, 1.0, 0.06), 0.014, DARK, 3); }
    put(cyl(0.175, 0.185, 0.08, 8), T.clone().multiply(M4(0, 0.92, 0)), RED); put(box(0.08, 0.26, 0.03), T.clone().multiply(M4(0.09, 0.78, 0.2, 0.1)), RED); put(cyl(0.11, 0.13, 0.13, 7), T.clone().multiply(M4(0, 1.24, 0)), DARK); };
  const sledge = T => { const q = T.clone().multiply(M4(0, 0, 0, 0, 0.5, 0)); for(const s of [-1, 1]){ put(box(0.04, 0.05, 1.0), q.clone().multiply(M4(s*0.2, 0.03, 0)), IRON); put(box(0.04, 0.05, 0.25), q.clone().multiply(M4(s*0.2, 0.12, 0.57, -0.85)), IRON); for(const z of [-0.35, 0.3]) put(box(0.04, 0.2, 0.05), q.clone().multiply(M4(s*0.2, 0.12, z)), DARK); }
    for(const x of [-0.16, 0, 0.16]) put(box(0.14, 0.03, 0.95), q.clone().multiply(M4(x, 0.235, 0)), one(PLANK)); for(const [x, y] of [[-0.13, 0.33], [0.05, 0.33], [-0.04, 0.47]]) put(cyl(0.08, 0.08, 0.7, 6), q.clone().multiply(M4(x, y, -0.05, PI/2)), (a, b, c) => LOG); };
  const washing = L => { const a = V(L[0], L[1], L[2]), b = V(L[3], L[4], L[5]), len = a.distanceTo(b), yaw = Math.atan2(-(b.z-a.z), b.x-a.x), mid = a.clone().lerp(b, 0.5).add(V(0, -0.1, 0)); for(const p of [a, b]) rod(I, V(p.x, 0, p.z), V(p.x, p.y+0.05, p.z), 0.035, DARK, 5); rod(I, a, mid, 0.01, CLOTH, 3); rod(I, mid, b, 0.01, CLOTH, 3);
    const n = Math.min(6, Math.floor(len/0.6)), sets = [CLOTH, shades('#9db7c4', '#90abb9'), CLOTH, shades('#c98f6a', '#bd835f'), shades('#d9c98f', '#cdbc80')]; for(let i=0;i<n;i++){ const u = (i+0.6)/(n+0.2), p = a.clone().lerp(b, u), h = rnd(0.45, 0.85), w = rnd(0.34, 0.5), T = M4(p.x, p.y-0.1*(1-Math.abs(u*2-1)), p.z, 0, yaw, 0); put(box(w, h, 0.02), T.clone().multiply(M4(0, -h/2, 0, 0.08)), one(sets[i%5])); if(i%2) for(const s of [-1, 1]) put(box(w*0.4, 0.14, 0.02), T.clone().multiply(M4(s*w*0.55, -0.12, 0, 0, 0, s*-0.5)), sets[i%5]); } };

  // ---- the season, place by place ----
  const windows = site.windows || [], doors = site.doors || [], spots = site.spots || [], inPad = (x, z, r) => x-r >= pad.x0 && x+r <= pad.x1 && z-r >= pad.z0 && z+r <= pad.z1, clear = (x, z) => doors.every(d => { const c = Math.cos(d.yaw || 0), s = Math.sin(d.yaw || 0), dx = x-d.x, dz = z-d.z, u = dx*c-dz*s, w = dx*s+dz*c; return !(Math.abs(u) < d.w/2+0.15 && w > -0.3 && w < 3); });
  windows.forEach((o, i) => { const T = at(o, I); if(o.open !== false && (summer || spring && i%3 === 0)) casement(T, o); const B = o.box !== false && o.y-o.h/2 > 0.45 ? at(Object.assign({}, o, {y:o.y-o.h/2-0.06}), I) : null; if(B) windowBox(B, o.w+0.12, [PETALS[(v+i)%PETALS.length], PETALS[v%PETALS.length]]); });
  for(const d of doors){ const T = at(d, I); if(d.hang !== false){ const [gw, gh] = d.hang || [d.w, d.h]; garland(T, gw, gh, d.lift === undefined ? 0.1 : d.lift); } if(d.pots === false) continue;
    [-1, 1].forEach((s, k) => { const L = V(s*(d.w/2+0.38), 0, 0.3).applyMatrix4(T); if(!inPad(L.x, L.z, 0)) return; const Q = T.clone().multiply(M4(s*(d.w/2+0.38), -(d.y || 0), 0.3)); if(winter && k) lantern(Q); else if(autumn){ pumpkin(Q, 0, 0, 0.21); if(k) pumpkin(Q, s*0.26, 0.12, 0.13); } else potted(Q); }); }
  for(const o of site.wood || []) pile(at(o, I), (o.len || 1.4)*(spring ? 0.7 : 1), (o.h || 1.0)*{spring:0.35, summer:0.55, autumn:1, winter:0.8}[season]);
  for(const o of site.beds || []) bed(at(o, I), o.len);
  const big = {spring:[barrow, T => { potted(T.clone().multiply(M4(-0.2, 0, 0))); potted(T.clone().multiply(M4(0.24, 0, 0.12))); }], summer:[skep, T => { basket(T, -0.18, 0, shades('#c93a3a', '#b8322f')); basket(T, 0.26, 0.1, shades('#7da34a', '#8fb35a')); }], autumn:[block, T => { shock(T); pumpkin(T, 0.42, 0.3, 0.2); }, T => { pumpkin(T, -0.2, 0, 0.26); pumpkin(T, 0.22, 0.12, 0.19); basket(T, 0.02, -0.36, shades('#b8322f', '#c9572f')); }], winter:[sledge, snowman, block]}[season];
  spots.forEach((o, i) => { if(big[i]) big[i](at(o, I)); });
  if(site.line && (summer || spring)) washing(site.line);
  if(winter) for(const e of site.eaves || []){ const a = V(e[0], e[1], e[2]), b = V(e[3], e[4], e[5]), n = Math.floor(a.distanceTo(b)/0.2); for(let i=0;i<n;i++){ if(rr() < 0.3) continue; const p = a.clone().lerp(b, (i+rr())/n), h = rnd(0.1, 0.42); put(new THREE.ConeGeometry(0.028, h, 4, 1, true), M4(p.x, p.y-h/2+0.03, p.z, PI, 0, 0), ICE); } }
  // ---- what lies about: fallen leaves in autumn, a few flowers on a turf roof in spring and summer ----
  const lay = (x, z) => { const e = 0.09, y = hi(x, z); return M4(x, y+0.02, z).multiply(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(hi(x-e, z)-hi(x+e, z), 2*e, hi(x, z-e)-hi(x, z+e)).normalize()))); };
  if(autumn){ const leaf = (x, z) => put(new THREE.CircleGeometry(rnd(0.055, 0.085), 4), lay(x, z).multiply(M4(0, 0, 0, -PI/2+rnd(-0.15, 0.15), 0, rnd(0, 3))), one(FALLEN)); if(lies.length) for(let i=0;i<Math.min(130, lies.length*0.6);i++){ const [a, b] = any(lies); leaf(gx(a+rr()), gz(b+rr())); }
    for(let i=0;i<150;i++){ const x = rnd(pad.x0+0.1, pad.x1-0.1), z = rnd(pad.z0+0.1, pad.z1-0.1); if(hi(x, z) < 0.12) leaf(x, z); } }
  if(site.turf && (spring || summer) && lies.length) for(let i=0;i<Math.min(70, lies.length*0.4);i++){ const [a, b] = any(lies), x = gx(a+rr()), z = gz(b+rr()), y = hi(x, z), h = rnd(0.08, 0.17); blade(I, x, y-0.02, z, 0.05, h+0.05, one(LEAF)); if(i%3) bloom(I, x, y+h, z, 0.05, any(PETALS)); }
  const out = {props:merge(P, 31+v)}, py = out.props.attributes.position; for(let i=0;i<py.count;i++) if(py.getY(i) < 0) py.setY(i, 0);
  // ---- snow: a faceted sheet over every gentle part of the roof, its rim drawn out to the real edge, and a thin ragged one on the ground ----
  if(winter){
    const sheet = (cells, height, depth, reach) => { const id = {}, list = [], node = (i, j) => { const k = i+'_'+j; if(!(k in id)){ id[k] = list.length; list.push({i, j, n:0}); } return list[id[k]]; }, sq = cells.map(([i, j]) => [node(i, j), node(i+1, j), node(i+1, j+1), node(i, j+1)]); for(const q of sq) for(const p of q) p.n++;
      const has = new Set(cells.map(c => c.join('_')));
      for(const p of list){ let x = gx(p.i), z = gz(p.j), y = height(x, z), edge = p.n < 4; if(edge && reach){ let dx = 0, dz = 0; for(const [a, b] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) if(!has.has((p.i+a)+'_'+(p.j+b))){ dx += a+0.5; dz += b+0.5; } const l = Math.hypot(dx, dz); if(l > 0.1){ let g = 0; for(let k=1;k<=7;k++){ const h = height(x+dx/l*k*0.05, z+dz/l*k*0.05); if(h < y-0.05*k*STEEP-0.06 || h > y+0.05*k*STEEP+0.06) break; g = k; } x += dx/l*g*0.05; z += dz/l*g*0.05; y = height(x, z); } }
        if(edge && !reach){ let cx = 0, cz = 0; for(const [a, b] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) if(has.has((p.i+a)+'_'+(p.j+b))){ cx += a+0.5; cz += b+0.5; } const k = rnd(0.15, 0.85)*S/p.n; x += cx*k; z += cz*k; }                                                     // ragged rim, melting inwards
        p.x = x; p.z = z; p.base = y; p.y = y+(edge ? depth*0.45 : depth*(0.85+rr()*0.35)); }
      if(reach) for(let pass=0;pass<2;pass++) cells.forEach(([i, j], q) => { const c = sq[q]; for(let n=0;n<25;n++){ const u = 0.06+n%5*0.22, w = 0.06+((n/5)|0)*0.22, f = [(1-u)*(1-w), u*(1-w), u*w, (1-u)*w], at3 = k => c.reduce((s, p, n) => s+p[k]*f[n], 0), up = height(at3('x'), at3('z'))+0.025-at3('y'); if(up > 0 && up < 0.3) c.forEach((p, k) => p.y += up*(0.35+f[k]*0.7)); } });   // lift it clear of lumps in the roof
      const t = [], tri = (a, b, c) => t.push(...a, ...b, ...c), up = p => [p.x, p.y, p.z], dn = p => [p.x, p.base-0.03, p.z]; cells.forEach(([i, j], q) => { const [a, b, c, d] = sq[q]; if(reach ? b.y+d.y > a.y+c.y : (i+j)%2){ tri(up(a), up(d), up(b)); tri(up(b), up(d), up(c)); } else { tri(up(a), up(d), up(c)); tri(up(a), up(c), up(b)); }
        for(const [e, f, di, dj] of [[a, b, 0, -1], [b, c, 1, 0], [c, d, 0, 1], [d, a, -1, 0]]) if(!has.has((i+di)+'_'+(j+dj))){ tri(up(e), up(f), dn(f)); tri(up(e), dn(f), dn(e)); } });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(t, 3)); return merge([[g, I, SNOW]], 41); };
    const soil = []; for(let j=0;j<GZ;j++) for(let i=0;i<GX;i++){ const x = gx(i+0.5), z = gz(j+0.5), e = Math.min(x-pad.x0, pad.x1-x, z-pad.z0, pad.z1-z); if(e < 0.2 || e < 0.5 && rr() < 0.4 || !clear(x, z)) continue; if([[0, 0], [1, 0], [0, 1], [1, 1], [0.5, 0.5]].every(([a, b]) => hi(gx(i+a), gz(j+b)) < 0.05)) soil.push([i, j]); }
    if(lies.length) out.snow = sheet(lies, hi, DRESSING.DEPTH, true); if(soil.length) out.ground = sheet(soil, () => 0.03, 0.03, false);
  }
  if(key) DRESSING.cache[key] = out; return out;
}
// seed: 1, 2, 3 pick different flowers and scatter. site: where things go (DRESSING.SITE explains it). on: the finished building, so snow and leaves lie on its roof. skip: groups in it to ignore.
// The geometry belongs to that one building: keep the result and reuse it for copies (each part's geometry can be shared between meshes).
function buildDressing(seed, season, site, on, skip){
  const geo = dressingGeos(season, site, on, seed, skip), g = new THREE.Group(), m = {g, season:season || 'spring', seed, geo};
  for(const k in geo){ const o = new THREE.Mesh(geo[k], chickMat); o.castShadow = o.receiveShadow = true; o.userData.dressing = true; g.add(o); m[k] = o; }
  return m;
}
function poseDressing(m, pose, t, dt){}
