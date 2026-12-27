// ===== MODEL: rabbitBurrow =====
// A rabbit hole with a rim and a heap of dug earth to one side. Size: 0.9 m across. Meshes: 1.
// Pivots: g (the whole model, on the ground).
// Poses: rest.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const RABBITBURROW = (() => {
  const scene = {add(){}, remove(){}};
  const surfH = () => 0;
  const tidyName = () => '';
  const addRabbit = () => {};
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
  const burrows = [];
  const BURROW_RABBITS = 4;
  const burrowSoil = new THREE.MeshStandardMaterial({color:col('#6f553a'), roughness:1, flatShading:true});
  const burrowDark = new THREE.MeshBasicMaterial({color:0x0d0a07});
  let burrowGeo = null;
  function seatBurrow(b){ b.y = surfH(b.x, b.z); b.group.position.set(b.x, b.y, b.z); }
  function addBurrow(d){
    if(!burrowGeo){
      burrowGeo = {hole:new THREE.CircleGeometry(0.15, 10), rim:new THREE.TorusGeometry(0.17, 0.045, 4, 10), lump:new THREE.IcosahedronGeometry(0.14, 0)};
      burrowGeo.hole.rotateX(-Math.PI/2); burrowGeo.rim.rotateX(Math.PI/2); for(const k in burrowGeo) burrowGeo[k].userData.shared = true;
    }
    const g = new THREE.Group(), r = mulberry(((d.x*97+d.z*53)|0)+11), a = r()*6.283;
    const hole = new THREE.Mesh(burrowGeo.hole, burrowDark); hole.position.y = 0.022; hole.scale.set(1.15, 1, 0.9);
    const rim = new THREE.Mesh(burrowGeo.rim, burrowSoil); rim.position.y = 0.0; rim.scale.set(1.15, 0.42, 0.9); rim.receiveShadow = true; g.add(hole, rim);
    for(let i=0;i<5;i++){                                                            // the heap of dug earth to one side
      const m = new THREE.Mesh(burrowGeo.lump, burrowSoil), t = i/4-0.5, rad = 0.36+Math.abs(t)*0.06;
      m.position.set(Math.sin(a+t*1.1)*rad, 0.02+(0.5-Math.abs(t))*0.05, Math.cos(a+t*1.1)*rad); m.scale.set(0.9+r()*0.5, 0.45+r()*0.3-Math.abs(t)*0.3, 0.8+r()*0.5); m.rotation.y = r()*6;
      m.castShadow = m.receiveShadow = true; g.add(m);
    }
    const b = {x:d.x, z:d.z, y:0, group:g, name:tidyName(d.name), rabbits:[]};
    g.userData.burrow = b; scene.add(g); burrows.push(b); seatBurrow(b);
    for(const s of (Array.isArray(d.seeds) ? d.seeds : []).slice(0, BURROW_RABBITS)) addRabbit(b, s);
    return b;
  }
  // ---- the same model behind the library's three functions
  const cache = {};
  const geoOf = seed => cache[seed] || (cache[seed] = bake((seed => { const g = addBurrow({x:seed*0.37, z:seed*0.61}).group; g.position.set(0, 0, 0); return g; })(seed)));
  const geos = () => cache.all || (cache.all = {body:geoOf(1)});
  const build = seed => { const g = new THREE.Group(); return {g, body:solid(geoOf(seed || 1), g)}; };
  const pose = () => {};
  return {geos, build, pose};
})();
function rabbitBurrowGeos(...a){ return RABBITBURROW.geos(...a); }
function buildRabbitBurrow(seed){ return RABBITBURROW.build(seed); }
function poseRabbitBurrow(m, pose, t, dt){ RABBITBURROW.pose(m, pose, t, dt); }
