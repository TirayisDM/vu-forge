// ===== MODEL: sodWorksite =====
// The sod cutters' roped worksite: a field stripped patch by patch to bare earth, with field stones showing and rolls of turf stacked beside it. Size: 12.2 x 9.1 m. Meshes: 1.
// Pivots: g (the whole model, on the ground).
// Poses: new, half, stripped.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const SODWORKSITE = (() => {
  const scene = {add(){}, remove(){}};
  const surfH = () => 0;
  const pitMesh = null, orePile = null, mineField = null, drawHeap = null, openPatch = null;                      // parts of the game this model does not use
  const villagers = [], dugOver = () => false;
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
  const PIT = {r:7.62, step:3.048, steps:3, wall:0.6, ledge:0.5, ramp:1.8, flat:0.3, even:6.1, per:50, secs:120, crew:4, stones:10, lode:10, rim:8.5};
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
  const SOD_N = SOD.cols*SOD.rows;
  const workAt = (w, lx, lz) => { const c = Math.cos(w.turn), s = Math.sin(w.turn); return [w.x+lx*c+lz*s, w.z-lx*s+lz*c]; };
  const patchMid = i => [-SOD.hx+(i%SOD.cols+0.5)*SOD.w, SOD.hz-(((i/SOD.cols)|0)+0.5)*SOD.l];
  const fieldOf = i => i%SOD.cols < SOD.cols/2 ? 0 : 1;
  const heapMid = (w, f) => workAt(w, (f ? 1 : -1)*SOD.hx/2, nearOut(w));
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
  function workHeap(w, f){ w.heaps[f] = loseMesh(w.group, w.heaps[f]); if(w.rolls[f] > 0){ const p = heapMid(w, f); w.heaps[f] = sodMesh(w.group, rollHeap(w.rolls[f], w.seed+f*57, p[0], p[1], w.turn+Math.PI/2, w.x, w.z)); } }
  function workRoll(w, q){                                                           // one roll lying on the ground
    const m = q.mesh = sodMesh(w.group, sodPatchGeos().roll), R = SODPATCH.ROLL_R; m.position.set(q.x-w.x, surfH(q.x, q.z)+R*0.95, q.z-w.z); m.rotation.set(q.spin || 0, q.yaw, 0, 'YXZ'); m.scale.set(1, R, R);
  }
  function workBare(w){
    workField(w);                                                                  // and what shows in it: the stones
    w.bare = loseMesh(w.group, w.bare); if(w.mine) return; const done = []; w.cut.forEach((p, i) => { if(p >= 1) done.push(i); }); if(!done.length) return;
    const S = a => a.map(col), DIRT = S(['#6a4f36', '#5f4630', '#74583d', '#664b33']), SUB = S(['#8a6a48', '#806142']), pos = [], cl = [], rr = mulberry(w.seed+9), NU = 5, NV = 10;
    const tri = (a, b, c, k) => { for(const p of [a, b, c]){ pos.push(p[0], p[1], p[2]); cl.push(k.r, k.g, k.b); } }, shade = () => { const s = rr() < 0.12 ? SUB : DIRT; return s[(rr()*s.length)|0]; };
    for(const i of done){
      const m = patchMid(i), at = [];
      for(let v=0;v<=NV;v++) for(let u=0;u<=NU;u++){ const rim = !u || !v || u === NU || v === NV, p = workAt(w, m[0]+(u/NU-0.5)*SOD.w, m[1]+(v/NV-0.5)*SOD.l); at.push([p[0]-w.x, surfH(p[0], p[1])+0.024+(rim ? 0 : rr()*0.02), p[1]-w.z]); }
      for(let v=0;v<NV;v++) for(let u=0;u<NU;u++){ const a = at[v*(NU+1)+u], b = at[v*(NU+1)+u+1], c = at[(v+1)*(NU+1)+u], d = at[(v+1)*(NU+1)+u+1]; tri(a, c, b, shade()); tri(b, c, d, shade()); }
      for(let n=0;n<7;n++){                                                          // clods
        const p = workAt(w, m[0]+(rr()-.5)*SOD.w, m[1]+(rr()-.5)*SOD.l), g = new THREE.IcosahedronGeometry(0.025+rr()*0.035, 0).toNonIndexed(), A = g.attributes.position, y = surfH(p[0], p[1])+0.035, a = rr()*6, k = DIRT[(rr()*DIRT.length)|0], cs = Math.cos(a), sn = Math.sin(a);
        for(let t=0;t<A.count;t++){ pos.push(p[0]-w.x+A.getX(t)*cs+A.getZ(t)*sn, y+A.getY(t)*0.65, p[1]-w.z-A.getX(t)*sn+A.getZ(t)*cs); cl.push(k.r, k.g, k.b); } g.dispose(); }
    }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); out.computeVertexNormals();
    w.bare = sodMesh(w.group, out); w.bare.castShadow = false;
  }
  function buildWork(w){
    if(w.group){ scene.remove(w.group); w.group.traverse(o => { if(o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); }); }
    const G = w.group = new THREE.Group(), rr = mulberry(w.seed), parts = [], S = a => a.map(col), WOOD = S(['#8a6a45', '#7d5f3d']), ROPE = S(['#b9a374', '#ad976a']), M = SOD.rope;
    const V = (lx, lz) => { const p = workAt(w, lx, lz); return [p[0]-w.x, surfH(p[0], p[1]), p[1]-w.z]; }, one = new THREE.Vector3(1, 1, 1), up = new THREE.Vector3(0, 1, 0);
    const strut = (a, b, r) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length(); parts.push([new THREE.CylinderGeometry(r, r, L, 4), new THREE.Matrix4().compose(A.add(B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(up, d.normalize()), one), ROPE]); };
    const post = (lx, lz) => { const p = V(lx, lz); parts.push([new THREE.CylinderGeometry(0.035, 0.045, 0.9, 5), new THREE.Matrix4().compose(new THREE.Vector3(p[0], p[1]+0.37, p[2]), new THREE.Quaternion().setFromEuler(new THREE.Euler((rr()-.5)*0.12, 0, (rr()-.5)*0.12)), one), WOOD]); return [p[0], p[1]+0.7, p[2]]; };
    // rope round three sides of it; the near side, where the sod comes out and the carts stand, is open, with a stake at each corner and one between the fields
    const X = SOD.hx+M, Z = SOD.hz+M, ring = w.mine ? Array.from({length:19}, (_, i) => { const a = 0.62+i/18*(Math.PI*2-0.82); return post(Math.sin(a)*(PIT.r+0.42), Math.cos(a)*(PIT.r+0.42)); }) : [[-X, Z], [-X, 0], [-X, -Z], [-X/2, -Z], [0, -Z], [X/2, -Z], [X, -Z], [X, 0], [X, Z]].map(q => post(q[0], q[1])); if(!w.mine) post(0, Z);                 // (round a mine it runs all the way round the edge, but for the head of the ramp)
    for(let i=0;i+1<ring.length;i++) strut(ring[i], ring[i+1], 0.011);
    sodMesh(G, partsGeo(parts, rr)); G.position.set(w.x, 0, w.z); scene.add(G);
    w.stale = false; w.bare = null; w.field = null; w.heaps = [null, null]; w.stacks = [null, null]; w.oreM = null; w.open = new Map();
    workBare(w); workHeap(w, 0); workHeap(w, 1); workStack(w, 0); workStack(w, 1); if(w.mine){ pitMesh(w); orePile(w); } for(const q of w.heapsUp) drawHeap(w, q); for(const q of w.lying) workRoll(w, q); w.cut.forEach((p, i) => { if(p > 0 && p < 1) openPatch(w, i); });
  }
  const DIG = {secs:100, strips:4, crew:4, cart:30, lift:12, reach:0.88, pips:120, look:1.5, lane:1.65};
  const stripsDone = p => Math.floor(p*DIG.strips+1e-6);
  const stoneMid = (w, f) => workAt(w, (f ? 1 : -1)*(SOD.hx-0.78), nearOut(w));
  function stoneHeap(n, seed, cx, cz, yaw, ox, oz){
    const show = Math.min(n, Math.round(3+3.1*Math.sqrt(n))), rr = mulberry(seed+57), c = Math.cos(yaw), s = Math.sin(yaw), list = []; let left = show;
    for(let lv=0, a=6, b=6; left > 0 && a > 0; lv++, a--, b--){
      if(lv === 0 && show < 30){ a = b = show < 6 ? 2 : show < 14 ? 3 : show < 22 ? 4 : 5; }                    // a small heap is small on the ground, and not one thin course
      const at = []; for(let i=0;i<a*b;i++) at.push([(i%a)-(a-1)/2, ((i/a)|0)-(b-1)/2]); at.sort((p, q) => Math.hypot(p[0], p[1])-Math.hypot(q[0], q[1]));
      for(const p of at){ if(left-- <= 0) break; const u = p[0]*0.235+(rr()-.5)*0.09, v = p[1]*0.225+(rr()-.5)*0.09, x = cx+u*c+v*s, z = cz-u*s+v*c; list.push([x-ox, surfH(x, z)+0.1+lv*0.165+(rr()-.5)*0.04, z-oz, 0.12+rr()*0.055]); }
    }
    return lumps(list, rr);
  }
  function workStack(w, f){ w.stacks[f] = loseMesh(w.group, w.stacks[f]); if(w.stones[f] > 0){ const p = stoneMid(w, f); w.stacks[f] = sodMesh(w.group, stoneHeap(w.stones[f], w.seed+f*91, p[0], p[1], w.turn, w.x, w.z)); } }
  function workField(w){
    w.field = loseMesh(w.group, w.field); if(w.mine){ w.field = sodMesh(w.group, mineField(w)); return; } const stones = [], earth = [], rr0 = mulberry(w.seed+411);
    for(let i=0;i<SOD_N;i++) if(w.cut[i] >= 1){
      const m = patchMid(i), r = w.roll[fieldOf(i)], done = stripsDone(w.dug[i]);
      for(let k=0;k<DIG.strips;k++){
        const rr = mulberry(w.seed*13+i*101+k*7), z0 = -SOD.l/2+(k+0.5)*SOD.l/DIG.strips, put = (list, rad, sink, flat) => { const p = workAt(w, m[0]+(rr()-.5)*(SOD.w-0.16), m[1]+z0+(rr()-.5)*SOD.l/DIG.strips*0.9); list.push([p[0]-w.x, surfH(p[0], p[1])+0.03+rad*sink, p[1]-w.z, rad, flat]); };
        if(k >= done){ const n = Math.floor((3+1.9*r)/DIG.strips+rr()); for(let j=0;j<n;j++) put(stones, 0.06+rr()*rr()*0.11, 0.12, 0.85); }
        else for(let j=0;j<6;j++) put(earth, 0.08+rr()*0.1, -0.1, 0.55);
      } }
    if(dugOver(w) && w.boulders){ const G = []; for(let k=0;k<9;k++){ const p = workAt(w, ((k%3)-1)*SOD.hx*0.64+(rr0()-.5)*1.5, (((k/3)|0)-1)*SOD.hz*0.6+(rr0()-.5)*1.1), rad = 0.5+rr0()*0.5; G.push([p[0]-w.x, surfH(p[0], p[1])-rad*0.12, p[1]-w.z, rad, 0.62]); } stones.push(...G); }
    if(!stones.length && !earth.length) return;
    const A = lumps(stones, mulberry(w.seed+412)), B = lumps(earth, mulberry(w.seed+413), ['#54402c', '#5c4732', '#4d3a28', '#634c35'].map(col)), out = new THREE.BufferGeometry();
    for(const key of ['position', 'normal', 'color']){ const a = A.attributes[key].array, b = B.attributes[key].array, all = new Float32Array(a.length+b.length); all.set(a); all.set(b, a.length); out.setAttribute(key, new THREE.Float32BufferAttribute(all, 3)); }
    A.dispose(); B.dispose(); w.field = sodMesh(w.group, out);
  }
  const nearOut = w => w.mine ? PIT.rim+1.1 : SOD.hz+SOD.rope+1.3;
  // ---- the same model behind the library's three functions
  const SIZES = {new:0, half:12, stripped:24}, cache = {};
  const geoOf = (seed, name) => { const k = seed+':'+name; if(!cache[k]){ const g = cache[k] = ((seed, n) => { const w = {x:0, z:0, turn:0, seed, cut:Array.from({length:SOD_N}, (_, i) => i < n ? 1 : 0), dug:Array(SOD_N).fill(0), roll:[4, 6], boulders:false, rolls:[n, n >> 1], stones:[0, n*4], heapsUp:[], lying:[], heaps:[null, null], stacks:[null, null], mine:null, group:null}; buildWork(w); return bake(w.group); })(seed, SIZES[name] === undefined ? SIZES['half'] : SIZES[name]); g.userData.shared = true; } return cache[k]; };
  const geos = () => geos.all || (geos.all = {body:geoOf(1, 'half')});
  const build = seed => { const g = new THREE.Group(), body = new THREE.Mesh(geoOf(seed || 1, 'half'), chickMat); body.castShadow = true; g.add(body); return {g, body, seed:seed || 1}; };
  const pose = (m, name) => { m.body.geometry = geoOf(m.seed, name); };
  return {geos, build, pose};
})();
function sodWorksiteGeos(...a){ return SODWORKSITE.geos(...a); }
function buildSodWorksite(seed){ return SODWORKSITE.build(seed); }
function poseSodWorksite(m, pose, t, dt){ SODWORKSITE.pose(m, pose, t, dt); }
