// ===== MODEL: cartBridge =====
// A log cart bridge: four stringers, boards laid across and a low log rail each side. Size: 8 m long, 3.4 m wide. Meshes: 1.
// Pivots: g (the middle of the span, at the water; the deck runs along x).
// Poses: short, medium, long.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const CARTBRIDGE = (() => {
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
  function matte(o){ return new THREE.MeshPhongMaterial(Object.assign({specular:0x000000}, o || {})); }
  const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
  const boardMat = new THREE.MeshStandardMaterial({roughness:0.95, metalness:0});
  const BR_W = 1.7;
  const BR_CART = {w:3.4, min:3, max:40, ap:6.1, apMax:18.3, grade:1/6, land:1.2, under:0.6, shoulder:0.4, bank:1.8, rail:0.75};
  const brW = b => b && b.k === 'cart' ? BR_CART.w : BR_W;
  const logMat = matte({color:col('#6f5238')});
  const BOARD_COLS = ['#8f7556','#7d6549','#9c8262','#6f5a41','#a48a68'].map(col);
  function buildBridge(b){
    const G = new THREE.Group(), dx = b.b[0]-b.a[0], dz = b.b[1]-b.a[1], L = Math.hypot(dx, dz), rnd = mulberry((b.seed|0)+3), cartB = b.k === 'cart', BW = brW(b);
    G.position.set((b.a[0]+b.b[0])/2, b.y, (b.a[1]+b.b[1])/2); G.rotation.y = Math.atan2(-dz, dx);
    for(const sz of cartB ? [1, 0.34, -0.34, -1] : [1,-1]){       // stringers: four heavier ones under a cart bridge
      const lg = new THREE.Mesh(new THREE.CylinderGeometry(cartB ? 0.2 : 0.16, cartB ? 0.23 : 0.19, L+1.0, 8), logMat); lg.rotation.z = Math.PI/2; lg.rotation.x = rnd()*3;
      lg.position.set((rnd()-.5)*0.12, cartB ? -0.24 : -0.2, sz*(cartB ? BW/2-0.3 : 0.52)); lg.castShadow = lg.receiveShadow = true; G.add(lg);
    }
    for(const sx of [1,-1]){                                     // a bearer log under each end
      const br = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, BW+0.3, 8), logMat); br.rotation.x = Math.PI/2;
      br.position.set(sx*(L/2+0.25), cartB ? -0.42 : -0.34, 0); br.castShadow = br.receiveShadow = true; G.add(br);
    }
    const n = Math.max(2, Math.floor((L+0.5)/0.27)), m = new THREE.InstancedMesh(UNIT_BOX, boardMat, n), d = new THREE.Object3D(), t = new THREE.Color();
    for(let i=0;i<n;i++){                                        // deck boards, a little uneven
      d.position.set(-(L+0.5)/2+(i+0.5)*(L+0.5)/n, 0.0+rnd()*0.012, (rnd()-.5)*0.06); d.rotation.set(0, (rnd()-.5)*0.05, (rnd()-.5)*0.02);
      d.scale.set(0.235, 0.055, BW+(rnd()-.5)*0.14); d.updateMatrix(); m.setMatrixAt(i, d.matrix);
      t.copy(BOARD_COLS[(rnd()*BOARD_COLS.length)|0]).multiplyScalar(0.85+rnd()*0.25); m.setColorAt(i, t);
    }
    m.castShadow = m.receiveShadow = true; G.add(m);
    if(cartB){                                                   // low log rails: a post every 2 m or so and a rail along their tops, each side
      const np = Math.max(2, Math.round(L/2)+1), H = BR_CART.rail;
      for(const sz of [1, -1]){ const z = sz*(BW/2-0.12);
        for(let i=0;i<np;i++){ const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, H+0.25, 6), logMat); p.position.set(-L/2+0.15+(L-0.3)*i/(np-1), H/2-0.1, z); p.rotation.set((rnd()-.5)*0.06, rnd()*3, (rnd()-.5)*0.06); p.castShadow = true; p.userData.rail = 'post'; G.add(p); }
        const rl = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, L+0.2, 6), logMat); rl.rotation.z = Math.PI/2; rl.rotation.x = rnd()*3; rl.position.set(0, H, z); rl.castShadow = true; rl.userData.rail = 'rail'; G.add(rl); } }
    G.userData.bridge = b;
    return G;
  }
  // ---- the same model behind the library's three functions
  const SIZES = {short:5, medium:8, long:14}, cache = {};
  const geoOf = (seed, name) => { const k = seed+':'+name; if(!cache[k]){ const g = cache[k] = ((seed, L) => { const b = {a:[-L/2, 0], b:[L/2, 0], y:0.65, seed, k:'cart'}, g = new THREE.Group(); g.add(buildBridge(b)); return bake(g); })(seed, SIZES[name] === undefined ? SIZES['medium'] : SIZES[name]); g.userData.shared = true; } return cache[k]; };
  const geos = () => geos.all || (geos.all = {body:geoOf(1, 'medium')});
  const build = seed => { const g = new THREE.Group(), body = new THREE.Mesh(geoOf(seed || 1, 'medium'), chickMat); body.castShadow = true; g.add(body); return {g, body, seed:seed || 1}; };
  const pose = (m, name) => { m.body.geometry = geoOf(m.seed, name); };
  return {geos, build, pose};
})();
function cartBridgeGeos(...a){ return CARTBRIDGE.geos(...a); }
function buildCartBridge(seed){ return CARTBRIDGE.build(seed); }
function poseCartBridge(m, pose, t, dt){ CARTBRIDGE.pose(m, pose, t, dt); }
