// ===== MODEL: buildSite =====
// A roped-off build site: four stakes, a rope, trodden ground and the stone, logs, sod and field stones brought to it. Size: 3.8 x 2.8 m of rope. Meshes: 1.
// Pivots: g (the whole model, on the ground).
// Poses: empty, started, stocked.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const BUILDSITE = (() => {
  const scene = {add(){}, remove(){}};
  const surfH = () => 0;
  const plotRopes = null;                      // parts of the game this model does not use
  const siteSide = () => 1;
  const bake = (root, leave) => {
    const pos = [], cl = [], back = new THREE.Matrix4(), M = new THREE.Matrix4(), I = new THREE.Matrix4(), v = new THREE.Vector3(), tint = new THREE.Color(), tmp = new THREE.Color();
    root.updateMatrixWorld(true); back.copy(root.matrixWorld).invert();
    const flat = o => {                                                              // one mesh as [x, y, z, r, g, b] corners, three to a triangle, before it is placed
      const g = o.geometry, P = g.attributes.position, C = g.attributes.color, U = g.attributes.uv, X = g.index, n = X ? X.count : P.count, out = [], at = i => X ? X.getX(i) : i;
      const mats = Array.isArray(o.material) ? o.material : null, run = mats ? g.groups : [{start:0, count:n, materialIndex:0}];
      for(const G of run){ const mat = mats ? mats[G.materialIndex] : o.material, base = mat.color, two = mat.side === THREE.DoubleSide;
        const corner = i => [P.getX(i), P.getY(i), P.getZ(i)], put = (A, B, D, ca, cb, cd) => { const w = [[A, ca], [B, cb], [D, cd]]; for(const [p, c] of w) out.push([p[0], p[1], p[2], c.r, c.g, c.b]); if(two) for(const [p, c] of [w[0], w[2], w[1]]) out.push([p[0], p[1], p[2], c.r, c.g, c.b]); };
        const vc = i => { const c = base.clone(); if(mat.vertexColors && C) c.r *= C.getX(i), c.g *= C.getY(i), c.b *= C.getZ(i); return c; }, end = Math.min(n, G.start+G.count);
        for(let i=G.start;i+2<end;i+=3){
          const a = at(i), b = at(i+1), d = at(i+2);
          if(!mat.map){ put(corner(a), corner(b), corner(d), vc(a), vc(b), vc(d)); continue; }
          const wrap = mat.map.wrapS === THREE.RepeatWrapping, paint = (u0, w0, u1, w1) => { const q = mat.map.cv.mean(u0, 1-w1, u1, 1-w0, wrap); return q[3] < 0.5 ? null : new THREE.Color(q[0], q[1], q[2]).convertSRGBToLinear().multiply(base); };
          if(i+5 >= end || at(i+3) !== b || at(i+5) !== d){ const u = (U.getX(a)+U.getX(b)+U.getX(d))/3, w = (U.getY(a)+U.getY(b)+U.getY(d))/3, c = paint(u-0.06, w-0.06, u+0.06, w+0.06); if(c) put(corner(a), corner(b), corner(d), c, c, c); continue; }
          const e = at(i+4), Q = [a, b, e, d].map(corner), uv = k => [U.getX(k), U.getY(k)], A = uv(a), B = uv(b), D = uv(d); i += 3;      // a face of four corners: a, b, e, d in order round it
          const turned = Math.abs(D[1]-A[1]) > Math.abs(D[0]-A[0]), [u0, u1, w0, w1] = turned ? [A[0], B[0], A[1], D[1]] : [A[0], D[0], A[1], B[1]], NU = wrap ? 8 : 16, NW = 8;
          const cuts = (p, q, n, off) => { const lo = Math.min(p, q), hi = Math.max(p, q), L = [lo]; for(let k=Math.floor(lo*n-off)+1; (k+off)/n < hi-1e-4; k++) if((k+off)/n > lo+1e-4) L.push((k+off)/n); L.push(hi); return L; };
          const place = (u, w) => { const fu = u1 === u0 ? 0 : (u-u0)/(u1-u0), fw = w1 === w0 ? 0 : (w-w0)/(w1-w0), s = turned ? fw : fu, t = turned ? fu : fw; return [0, 1, 2].map(k => (Q[0][k]*(1-s)+Q[3][k]*s)*(1-t)+(Q[1][k]*(1-s)+Q[2][k]*s)*t); };
          const cw = cuts(w0, w1, NW, 0), same = ((u1-u0)*(w1-w0) < 0) !== turned;                       // same: a cell drawn u then w runs the way the face does
          for(let j=0;j+1<cw.length;j++){ const row = ((Math.floor((1-(cw[j]+cw[j+1])/2)*NW)%2)+2)%2, cu = cuts(u0, u1, NU, wrap && row ? 0.5 : 0);
            for(let k=0;k+1<cu.length;k++){ const c = paint(cu[k], cw[j], cu[k+1], cw[j+1]); if(!c) continue; const p = [place(cu[k], cw[j]), place(cu[k+1], cw[j]), place(cu[k+1], cw[j+1]), place(cu[k], cw[j+1])]; if(same) p.reverse(); put(p[0], p[1], p[2], c, c, c); put(p[0], p[2], p[3], c, c, c); } }
        } }
      return out;
    };
    const walk = o => {
      if(!o.visible || (leave && leave.includes(o))) return;
      if(o.isMesh){ const T = flat(o), n = o.isInstancedMesh ? o.count : 1;
        for(let i=0;i<n;i++){
          M.copy(back).multiply(o.matrixWorld); tint.setRGB(1, 1, 1); if(o.isInstancedMesh){ o.getMatrixAt(i, I); M.multiply(I); if(o.instanceColor) o.getColorAt(i, tint); }
          const flip = M.determinant() < 0; for(let k=0;k<T.length;k++){ const q = T[flip && k%3 ? k-(k%3)+3-(k%3) : k]; v.set(q[0], q[1], q[2]).applyMatrix4(M); pos.push(v.x, v.y, v.z); tmp.setRGB(q[3], q[4], q[5]).multiply(tint); cl.push(tmp.r, tmp.g, tmp.b); } } }
      for(const k of o.children) walk(k);
    };
    walk(root);
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); out.computeVertexNormals(); out.userData.shared = true; return out;
  };
  const solid = (geo, parent) => { const m = new THREE.Mesh(geo, chickMat); m.castShadow = true; m.receiveShadow = true; if(parent) parent.add(m); return m; };
  // ---- from the game, word for word
  const STYLES = {
    field:   {ch:0.30, len:[0.42,0.86], depth:0.62, cap:'upright', palette:['#9a968c','#8b8a84','#a8a191','#7f7c74','#b3ab9a','#8f8676']},
    slate:   {ch:0.17, len:[0.55,1.25], depth:0.58, cap:'flat',    palette:['#5f6a72','#566068','#6d7880','#4c555d','#7a858c']},
    // mix = each stone's size as a multiple of a fieldstone (0.30 m course, 0.42-0.86 m long, 0.62 m deep)
    boulder: {ch:0.36, len:[0.42,0.86], depth:0.62, cap:'none', mix:[1.0,1.5],   palette:['#a79e8c','#8e8778','#b8ae9a','#7d7769','#9b917e']},
    huge:    {ch:0.88, len:[0.42,0.86], depth:0.62, cap:'none', mix:[2.85,3.15], palette:['#9c9688','#878175','#aca594','#757064','#918a7b']}
  };
  function partsGeo(parts, rr){                                                     // merge coloured pieces into one flat-shaded geometry
    const pos = [], cl = [];
    for(const [g0, m, set] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const P = g.attributes.position;
      for(let i=0;i<P.count;i+=3){ const c = set[(rr()*set.length)|0]; for(let k=0;k<3;k++){ pos.push(P.getX(i+k), P.getY(i+k), P.getZ(i+k)); cl.push(c.r, c.g, c.b); } }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); return out;
  }
  const boulderGeos = [];
  function boulderGeo(v){                                                           // a rough-cut block of stone, about 2 ft: the building asset masons will use
    v = ((v%6)+6)%6; if(boulderGeos[v]) return boulderGeos[v];
    const rr = mulberry(9100+v*37), g = new THREE.BoxGeometry(0.58+rr()*0.12, 0.38+rr()*0.1, 0.46+rr()*0.1, 2, 2, 2), P = g.attributes.position, seen = new Map();
    for(let i=0;i<P.count;i++){ const key = P.getX(i).toFixed(3)+','+P.getY(i).toFixed(3)+','+P.getZ(i).toFixed(3); let o = seen.get(key); if(!o){ o = [(rr()-.5)*0.075, (rr()-.5)*0.06, (rr()-.5)*0.075]; seen.set(key, o); } P.setXYZ(i, P.getX(i)+o[0], P.getY(i)+o[1], P.getZ(i)+o[2]); }
    const out = partsGeo([[g, new THREE.Matrix4(), ['#8f8d86', '#9a9890', '#85837c', '#a3a199', '#7d7b75'].map(col)]], rr); out.userData.shared = true; return boulderGeos[v] = out;
  }
  const SITE = {r:2.4, show:30, stack:10};
  const siteTurn = b => b.turn === null || b.turn === undefined ? (b.seed%628)/100 : b.turn;
  const siteAt = (b, lx, lz) => { const a = siteTurn(b), cs = Math.cos(a), sn = Math.sin(a); return [lx*cs+lz*sn, -lx*sn+lz*cs]; };
  function blockStack(n, seed, at){                                                 // n rough-cut blocks as ONE geometry, so a stack of thirty is one draw and not thirty
    const pos = [], cl = [], rr = mulberry(seed+91), m4 = new THREE.Matrix4(), v = new THREE.Vector3();
    for(let i=0;i<n;i++){
      const g = boulderGeo(seed+i), Pg = g.attributes.position, Cg = g.attributes.color, q = at(i, rr);
      m4.makeRotationFromEuler(new THREE.Euler((rr()-.5)*0.1, q[3], (rr()-.5)*0.1)).setPosition(q[0], q[1], q[2]);
      for(let k=0;k<Pg.count;k++){ v.fromBufferAttribute(Pg, k).applyMatrix4(m4); pos.push(v.x, v.y, v.z); cl.push(Cg.getX(k), Cg.getY(k), Cg.getZ(k)); }
    }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); return out;
  }
  function sitePile(b){                                                             // the stack: four across, three deep, twelve to a course, so thirty is two courses and a half. (Six to a course was looked at in a rendered frame: thirty made a tower two and a half metres high and a metre wide.)
    if(b.pile){ b.group.remove(b.pile); b.pile.geometry.dispose(); b.pile = null; }
    const n = Math.min(b.stones, SITE.show); if(!n) return;
    const a = siteTurn(b);
    const geo = blockStack(n, b.seed, (i, rr) => { const w = i%12, [x, z] = siteAt(b, (w%4-1.5)*0.68, (((w/4)|0)-1)*0.56); return [x, surfH(b.x+x, b.z+z)+0.2+((i/12)|0)*0.42, z, a+(rr()-.5)*0.3]; });
    const m = b.pile = new THREE.Mesh(geo, chickMat); m.castShadow = true; m.receiveShadow = true; b.group.add(m);
  }
  function buildSite(b){
    if(b.group){ scene.remove(b.group); b.group.traverse(o => { if(o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); }); }
    const G = b.group = new THREE.Group(), rr = mulberry(b.seed), parts = [], S = a => a.map(col), WOOD = S(['#8a6a45', '#7d5f3d']), ROPE = S(['#b9a374', '#ad976a']), SOIL = S(['#6b5540', '#5f4b38', '#735c45']);
    const at = (lx, lz) => surfH(b.x+lx, b.z+lz), T = (x, y, z, qt, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), qt || new THREE.Quaternion(), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
    const E = (rx, ry, rz) => new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ'));
    const post = [[-1.9, -1.4], [1.9, -1.4], [1.9, 1.4], [-1.9, 1.4]].map(q => { const [lx, lz] = siteAt(b, q[0], q[1]), y = at(lx, lz); parts.push([new THREE.CylinderGeometry(0.03, 0.04, 0.8, 5), T(lx, y+0.34, lz, E((rr()-.5)*0.12, 0, (rr()-.5)*0.12)), WOOD]); return [lx, y+0.62, lz]; });
    for(let i=0;i<4;i++){ const p = post[i], q = post[(i+1)%4], dx = q[0]-p[0], dy = q[1]-p[1], dz = q[2]-p[2], L = Math.hypot(dx, dy, dz);                 // a rope strung corner to corner
      parts.push([new THREE.BoxGeometry(0.018, 0.018, L), T((p[0]+q[0])/2, (p[1]+q[1])/2-0.03, (p[2]+q[2])/2, E(-Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(dx, dz), 0)), ROPE]); }
    for(let i=0;i<6;i++){ const [lx, lz] = siteAt(b, (rr()-.5)*2.6, (rr()-.5)*1.6), rad = 0.45+rr()*0.5; parts.push([new THREE.CylinderGeometry(rad, rad*1.08, 0.05, 9), T(lx, at(lx, lz)+0.03, lz), SOIL]); }   // ground trodden bare where the stack goes
    const m = new THREE.Mesh(partsGeo(parts, rr), chickMat); m.castShadow = true; m.receiveShadow = true; G.add(m);
    b.stale = false; b.ropes = null; if(b.plot && !b.stage) plotRopes(b);      // (once a mason has begun it, his stakes and string are there instead)
    G.position.set(b.x, 0, b.z); b.pile = null; b.timber = null; b.turf = null; b.heap = null; scene.add(G); sitePile(b); siteLogs(b); siteSod(b); siteStones(b);
  }
  const SODPATCH = {
    W:1.52, L:3.05, DEPTH:0.2, STRIPS:3, ROLL_R:0.24,                            // m; long side along z; rolls end up just past the near (+z) edge
    CUT:0.25,                                                                    // progress spent cutting; the rest is peeling and rolling, strip by strip
    cache:{}
  };
  function sodPatchGeos(){
    if(SODPATCH.cache.g) return SODPATCH.cache.g;
    const S = a => a.map(col), GRASS = S(['#86a85a', '#7d9f52', '#8fb063', '#76984c']), TUFT = S(['#6f9446', '#7a9f4f']), DIRT = S(['#6a4f36', '#5f4630', '#74583d']), SUB = S(['#8a6a48', '#806142']);
    const ROOT = S(['#5a4a32']), STAKE = S(['#8a6a45', '#7d5f3d']), STRING = S(['#e0d6b8']), CUTC = S(['#3e2e20']);
    const rr = mulberry(4407), {W, L, STRIPS} = SODPATCH, sw = W/STRIPS;
    const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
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
    const V = (x, y, z) => new THREE.Vector3(x, y, z), box = (a, b, c, sa, sb, sc) => new THREE.BoxGeometry(a, b, c, sa || 1, sb || 1, sc || 1);
    const strut = (a, b, r) => { const d = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()), mid = a.clone().add(b).multiplyScalar(0.5);
      return [new THREE.CylinderGeometry(r, r, d.length(), 3), new THREE.Matrix4().compose(mid, q, V(1, 1, 1))]; };
    const out = {};
    // base: bare dirt where the turf comes off, a crumbly rim, corner stakes and the marking string
    const base = [[box(W+0.04, 0.012, L+0.04, 6, 1, 10), M4(0, 0.006, 0), (x, y, z) => rr() < 0.15 ? SUB : DIRT]];
    for(let i=0;i<26;i++){ const side = i % 4, f = rr()-0.5, x = side < 2 ? (side ? 1 : -1)*(W/2+0.05) : f*W, z = side < 2 ? f*L : (side === 2 ? 1 : -1)*(L/2+0.05); base.push([new THREE.IcosahedronGeometry(0.03+0.02*rr(), 0), M4(x, 0.015, z, rr(), rr(), 0, 1, 0.6, 1), DIRT]); }
    for(const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) base.push([box(0.04, 0.4, 0.04), M4(x*(W/2+0.12), 0.2, z*(L/2+0.12)), STAKE]);
    const c = (x, z) => V(x*(W/2+0.12), 0.3, z*(L/2+0.12));
    base.push([...strut(c(-1, -1), c(1, -1), 0.006), STRING], [...strut(c(1, -1), c(1, 1), 0.006), STRING], [...strut(c(1, 1), c(-1, 1), 0.006), STRING], [...strut(c(-1, 1), c(-1, -1), 0.006), STRING]);
    out.base = merge(base);
    // a strip of turf: origin at its near (+z) end, centred across, reaching back along -z for length 1 (scaled to what is left); grass on top, soil and roots on the cut sides
    const strip = [[box(sw-0.004, 0.05, 1, 2, 1, 8), M4(0, 0.025, -0.5), (x, y) => y > 0.045 ? GRASS : DIRT]];
    for(let i=0;i<10;i++) strip.push([new THREE.ConeGeometry(0.03, 0.06, 3), M4((rr()-0.5)*(sw-0.08), 0.07, -0.05-rr()*0.9), TUFT]);
    out.strip = merge(strip);
    // a roll: unit radius, lying across (axis along x), rolled grass-in: soil and roots outside, a green spiral on the ends
    const roll = [[new THREE.CylinderGeometry(1, 1, sw-0.06, 9, 1, false), M4(0, 0, 0, 0, 0, Math.PI/2), (x, y, z) => {
      if(Math.abs(x) > (sw-0.06)/2-0.001){ const r = Math.hypot(y, z), a = Math.atan2(y, z); return ((r*3+a/(Math.PI*2)) % 1) < 0.45 ? GRASS : DIRT; }
      return rr() < 0.25 ? ROOT : DIRT; }],
      [new THREE.CylinderGeometry(0.98, 0.98, 0.04, 9), M4((sw-0.06)/2, 0, 0, 0, 0, Math.PI/2), GRASS], [new THREE.CylinderGeometry(0.98, 0.98, 0.04, 9), M4(-(sw-0.06)/2, 0, 0, 0, 0, Math.PI/2), GRASS],
      [new THREE.CylinderGeometry(0.35, 0.35, 0.05, 6), M4((sw-0.06)/2+0.005, 0, 0, 0, 0, Math.PI/2), DIRT], [new THREE.CylinderGeometry(0.35, 0.35, 0.05, 6), M4(-(sw-0.06)/2-0.005, 0, 0, 0, 0, Math.PI/2), DIRT]];
    out.roll = merge(roll);
    // cut lines: dark slits along each strip edge and across both ends; origin at the near end, reaching back length 1
    const cuts = [];
    for(let i=0;i<=STRIPS;i++) cuts.push([box(0.02, 0.008, 1, 1, 1, 8), M4(-W/2+i*sw, 0.054, -0.5), CUTC]);
    out.cuts = merge(cuts);
    out.cutEnds = merge([[box(W, 0.008, 0.02, 4), M4(0, 0.054, 0), CUTC], [box(W, 0.008, 0.02, 4), M4(0, 0.054, -L), CUTC]]);
    return SODPATCH.cache.g = out;
  }
  let lumpGeos = null;
  function lumpGeo(k){
    if(!lumpGeos) lumpGeos = [0, 1, 2, 3, 4].map(n => { const rr = mulberry(6100+n*41), g = new THREE.IcosahedronGeometry(1, 0).toNonIndexed(), P = g.attributes.position, seen = new Map();
      for(let i=0;i<P.count;i++){ const key = P.getX(i).toFixed(2)+','+P.getY(i).toFixed(2)+','+P.getZ(i).toFixed(2); let f = seen.get(key); if(!f){ f = 0.78+rr()*0.36; seen.set(key, f); } P.setXYZ(i, P.getX(i)*f*1.12, P.getY(i)*f*0.8, P.getZ(i)*f); } return g; });
    return lumpGeos[((k%5)+5)%5];
  }
  function lumps(list, rr, set){
    const pos = [], cl = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3(), PAL = set || STYLES.field.palette.map(col);
    for(const [x, y, z, r, flat] of list){
      const P = lumpGeo((rr()*5)|0).attributes.position, c = PAL[(rr()*PAL.length)|0], sh = 0.9+rr()*0.16; e.set((rr()-.5)*0.7, rr()*6.283, (rr()-.5)*0.7); m4.compose(v.set(x, y, z), q.setFromEuler(e), s.set(r, r*(flat || 1), r));
      for(let i=0;i<P.count;i++){ v.fromBufferAttribute(P, i).applyMatrix4(m4); pos.push(v.x, v.y, v.z); const t = sh*(0.93+((i/3|0)*7%5)*0.03); cl.push(c.r*t, c.g*t, c.b*t); }
    }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); out.computeVertexNormals(); return out;
  }
  const SOD = {cols:8, rows:3, w:1.524, l:3.048, hx:6.096, hz:4.572, roll:50/3, secs:105, cart:3, crew:4, heap:36, steep:21, rope:0.6, pace:1.14, grab:1.1, look:1.5, lane:2.6, gap:1.6, tries:4};
  function rollHeap(n, seed, cx, cz, yaw, ox, oz){
    const src = sodPatchGeos().roll, Pg = src.attributes.position, Cg = src.attributes.color, pos = [], cl = [], rr = mulberry(seed+131), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3(), c = Math.cos(yaw), sn = Math.sin(yaw), R = SODPATCH.ROLL_R;
    for(let i=0;i<Math.min(n, SOD.heap);i++){
      const lv = i < 15 ? 0 : i < 27 ? 1 : 2, k = i-[0, 15, 27][lv], len = 5-lv, across = ((k%3)-1)*0.475, along = (((k/3)|0)-(len-1)/2)*0.49;
      const x = cx+across*c+along*sn, z = cz-across*sn+along*c, big = 0.94+rr()*0.1;
      e.set(rr()*6.28, yaw+(rr()-.5)*0.09, 0, 'YXZ'); m4.compose(v.set(x-ox, surfH(x, z)+R*0.94+lv*0.415, z-oz), q.setFromEuler(e), s.set(1, R*big, R*big));
      for(let t=0;t<Pg.count;t++){ v.fromBufferAttribute(Pg, t).applyMatrix4(m4); pos.push(v.x, v.y, v.z); cl.push(Cg.getX(t), Cg.getY(t), Cg.getZ(t)); }
    }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); out.computeVertexNormals(); return out;
  }
  const loseMesh = (g, m) => { if(m){ g.remove(m); if(!m.geometry.userData.shared) m.geometry.dispose(); } return null; };
  const sodMesh = (g, geo) => { const m = new THREE.Mesh(geo, chickMat); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  const siteTurf = b => { const p = siteAt(b, 3.1*siteSide(b), 0); return [b.x+p[0], b.z+p[1]]; };
  function siteSod(b){ b.turf = loseMesh(b.group, b.turf); if(b.sod > 0){ const p = siteTurf(b); b.turf = sodMesh(b.group, rollHeap(b.sod, b.seed+211, p[0], p[1], siteTurn(b), b.x, b.z)); } }
  function stoneHeap(n, seed, cx, cz, yaw, ox, oz){
    const show = Math.min(n, Math.round(3+3.1*Math.sqrt(n))), rr = mulberry(seed+57), c = Math.cos(yaw), s = Math.sin(yaw), list = []; let left = show;
    for(let lv=0, a=6, b=6; left > 0 && a > 0; lv++, a--, b--){
      if(lv === 0 && show < 30){ a = b = show < 6 ? 2 : show < 14 ? 3 : show < 22 ? 4 : 5; }                    // a small heap is small on the ground, and not one thin course
      const at = []; for(let i=0;i<a*b;i++) at.push([(i%a)-(a-1)/2, ((i/a)|0)-(b-1)/2]); at.sort((p, q) => Math.hypot(p[0], p[1])-Math.hypot(q[0], q[1]));
      for(const p of at){ if(left-- <= 0) break; const u = p[0]*0.235+(rr()-.5)*0.09, v = p[1]*0.225+(rr()-.5)*0.09, x = cx+u*c+v*s, z = cz-u*s+v*c; list.push([x-ox, surfH(x, z)+0.1+lv*0.165+(rr()-.5)*0.04, z-oz, 0.12+rr()*0.055]); }
    }
    return lumps(list, rr);
  }
  const siteStoneAt = b => { const p = siteAt(b, -3.1*siteSide(b), 0); return [b.x+p[0], b.z+p[1]]; };
  function siteStones(b){ b.heap = loseMesh(b.group, b.heap); if(b.loose > 0){ const p = siteStoneAt(b); b.heap = sodMesh(b.group, stoneHeap(b.loose, b.seed+307, p[0], p[1], siteTurn(b), b.x, b.z)); } }
  function siteLogs(b){                                                             // the stack: four on the ground, then three, two and one. Ten shown; the count goes on
    if(b.timber){ b.group.remove(b.timber); b.timber.geometry.dispose(); b.timber = null; }
    const n = b.stage ? 0 : Math.min(b.logs, SITE.stack); if(!n) return;      // (once it is being built the logs are the carpenter's pile)
    const a = siteTurn(b)+Math.PI/2, rr = mulberry(b.seed+17), parts = [], BARKC = ['#6b5440', '#5f4a38', '#75604a'].map(col), CUT = ['#e3cf9f', '#d8c290'].map(col), R = 0.24;
    const ROW = [[0, -0.75], [0, -0.25], [0, 0.25], [0, 0.75], [1, -0.5], [1, 0], [1, 0.5], [2, -0.25], [2, 0.25], [3, 0]];
    for(let i=0;i<n;i++){
      // each lies along the ground under it and not level: on a slope a level log has one end buried and the other in the air
      const [lv, off] = ROW[i], [x, z] = siteAt(b, (rr()-.5)*0.3, -2.55+off), ya = a+(rr()-.5)*0.05, ex = Math.sin(ya)*1.95, ez = Math.cos(ya)*1.95;
      const h1 = surfH(b.x+x+ex, b.z+z+ez), h2 = surfH(b.x+x-ex, b.z+z-ez), y = (h1+h2)/2+R+lv*R*1.72, q = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI/2-Math.atan2(h1-h2, 3.9), ya, 0, 'YXZ'));
      const T = (dy, g, set) => parts.push([g, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1, 1)).multiply(new THREE.Matrix4().makeTranslation(0, dy, 0)), set]);
      T(0, new THREE.CylinderGeometry(R*0.92, R, 3.9, 8), BARKC); T(1.955, new THREE.CylinderGeometry(R*0.9, R*0.9, 0.02, 8), CUT); T(-1.955, new THREE.CylinderGeometry(R*0.98, R*0.98, 0.02, 8), CUT);
    }
    const m = b.timber = new THREE.Mesh(partsGeo(parts, rr), chickMat); m.castShadow = true; m.receiveShadow = true; b.group.add(m);
  }
  // ---- the same model behind the library's three functions
  const SIZES = {empty:[0, 0, 0, 0], started:[8, 3, 6, 40], stocked:[30, 10, 30, 200]}, cache = {};
  const geoOf = (seed, name) => { const k = seed+':'+name; if(!cache[k]){ const g = cache[k] = ((seed, [stones, logs, sod, loose]) => { const b = {x:0, z:0, seed, stones, logs, sod, loose, turn:0, stage:0, plot:null, group:null}; buildSite(b); return bake(b.group); })(seed, SIZES[name] === undefined ? SIZES['stocked'] : SIZES[name]); g.userData.shared = true; } return cache[k]; };
  const geos = () => geos.all || (geos.all = {body:geoOf(1, 'stocked')});
  const build = seed => { const g = new THREE.Group(), body = new THREE.Mesh(geoOf(seed || 1, 'stocked'), chickMat); body.castShadow = true; g.add(body); return {g, body, seed:seed || 1}; };
  const pose = (m, name) => { m.body.geometry = geoOf(m.seed, name); };
  return {geos, build, pose};
})();
function buildSiteGeos(...a){ return BUILDSITE.geos(...a); }
function buildBuildSite(seed){ return BUILDSITE.build(seed); }
function poseBuildSite(m, pose, t, dt){ BUILDSITE.pose(m, pose, t, dt); }
