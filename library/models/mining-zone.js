// ===== MODEL: miningZone =====
// A miner's work zone: six stakes and a rope round broken ground, spoil heaps and rubble, with the blocks he has cut stacked beside it. Size: 7.6 m across. Meshes: 1.
// Pivots: g (the whole model, on the ground).
// Poses: new, worked, full.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const MININGZONE = (() => {
  const scene = {add(){}, remove(){}};
  const surfH = () => 0;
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
  const QUARRY = {r:3.81, stoneSecs:600, max:5};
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
  function quarryPileAt(q){ const a = (q.seed%628)/100; return {x:q.x+Math.sin(a)*(QUARRY.r+1.15), z:q.z+Math.cos(a)*(QUARRY.r+1.15), a}; }
  function quarryPile(q){                                                            // show as many blocks as he has cut: three on the ground, two on top
    for(const m of q.pile) q.group.remove(m); q.pile.length = 0;
    const p = quarryPileAt(q), tx = Math.cos(p.a), tz = -Math.sin(p.a), rr = mulberry(q.seed+77), SLOT = [[-0.66, 0], [0, 0], [0.66, 0], [-0.33, 1], [0.33, 1]];
    for(let i=0;i<Math.min(q.stones, QUARRY.max);i++){
      const m = new THREE.Mesh(boulderGeo(q.seed+i), chickMat), x = p.x+tx*SLOT[i][0], z = p.z+tz*SLOT[i][0]; m.castShadow = true; m.receiveShadow = true;
      m.position.set(x-q.x, surfH(x, z)+0.2+SLOT[i][1]*0.42, z-q.z); m.rotation.set((rr()-.5)*0.12, p.a+(rr()-.5)*0.5, (rr()-.5)*0.12); q.group.add(m); q.pile.push(m);
    }
  }
  function buildQuarry(q){
    if(q.group){ scene.remove(q.group); q.group.traverse(o => { if(o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); }); }
    const G = q.group = new THREE.Group(), rr = mulberry(q.seed), parts = [], S = a => a.map(col), WOOD = S(['#8a6a45', '#7d5f3d']), ROPE = S(['#b9a374', '#ad976a']), ROCK = S(['#8f8d86', '#9a9890', '#85837c', '#77756f']), SOIL = S(['#6b5540', '#5f4b38', '#735c45']);
    const at = (lx, lz) => surfH(q.x+lx, q.z+lz), T = (x, y, z, qt, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), qt || new THREE.Quaternion(), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
    const E = (rx, ry, rz) => new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ'));
    const post = []; for(let i=0;i<6;i++){ const a = i*Math.PI/3+0.3, lx = Math.sin(a)*QUARRY.r, lz = Math.cos(a)*QUARRY.r, y = at(lx, lz); post.push([lx, y+0.62, lz]); parts.push([new THREE.CylinderGeometry(0.03, 0.04, 0.8, 5), T(lx, y+0.34, lz, E((rr()-.5)*0.12, 0, (rr()-.5)*0.12)), WOOD]); }
    for(let i=0;i<6;i++){ const a = post[i], b = post[(i+1)%6], dx = b[0]-a[0], dy = b[1]-a[1], dz = b[2]-a[2], L = Math.hypot(dx, dy, dz);          // a rope strung from stake to stake
      parts.push([new THREE.BoxGeometry(0.018, 0.018, L), T((a[0]+b[0])/2, (a[1]+b[1])/2-0.03, (a[2]+b[2])/2, E(-Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(dx, dz), 0)), ROPE]); }
    for(let i=0;i<9;i++){ const a = rr()*6.283, d = Math.sqrt(rr())*(QUARRY.r-0.9), lx = Math.sin(a)*d, lz = Math.cos(a)*d, rad = 0.5+rr()*0.55; parts.push([new THREE.CylinderGeometry(rad, rad*1.08, 0.05, 9), T(lx, at(lx, lz)+0.03, lz), SOIL]); }        // broken ground
    for(let i=0;i<3;i++){ const a = rr()*6.283, d = (0.45+rr()*0.5)*(QUARRY.r-0.8), lx = Math.sin(a)*d, lz = Math.cos(a)*d; parts.push([new THREE.IcosahedronGeometry(0.5, 1), T(lx, at(lx, lz)+0.02, lz, E(0, rr()*6, 0), 1+rr()*0.4, 0.38+rr()*0.2, 0.9+rr()*0.4), SOIL]); }   // spoil heaps
    for(let i=0;i<34;i++){ const a = rr()*6.283, d = Math.sqrt(rr())*(QUARRY.r-0.3), lx = Math.sin(a)*d, lz = Math.cos(a)*d, rad = 0.05+rr()*rr()*0.2; parts.push([new THREE.IcosahedronGeometry(rad, 0), T(lx, at(lx, lz)+rad*0.35, lz, E(rr()*6, rr()*6, 0), 1, 0.7, 1), ROCK]); }   // chips and rubble
    const m = new THREE.Mesh(partsGeo(parts, rr), chickMat); m.castShadow = true; m.receiveShadow = true; G.add(m);
    G.position.set(q.x, 0, q.z); q.pile = []; scene.add(G); quarryPile(q);
  }
  // ---- the same model behind the library's three functions
  const SIZES = {new:0, worked:3, full:5}, cache = {};
  const geoOf = (seed, name) => { const k = seed+':'+name; if(!cache[k]){ const g = cache[k] = ((seed, stones) => { const q = {x:0, z:0, seed, stones, group:null, pile:[]}; buildQuarry(q); return bake(q.group); })(seed, SIZES[name] === undefined ? SIZES['full'] : SIZES[name]); g.userData.shared = true; } return cache[k]; };
  const geos = () => geos.all || (geos.all = {body:geoOf(1, 'full')});
  const build = seed => { const g = new THREE.Group(), body = new THREE.Mesh(geoOf(seed || 1, 'full'), chickMat); body.castShadow = true; g.add(body); return {g, body, seed:seed || 1}; };
  const pose = (m, name) => { m.body.geometry = geoOf(m.seed, name); };
  return {geos, build, pose};
})();
function miningZoneGeos(...a){ return MININGZONE.geos(...a); }
function buildMiningZone(seed){ return MININGZONE.build(seed); }
function poseMiningZone(m, pose, t, dt){ MININGZONE.pose(m, pose, t, dt); }
