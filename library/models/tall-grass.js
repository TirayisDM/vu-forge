// ===== MODEL: tallGrass =====
// A brushed-on dab of tall grass, weeds with seed heads, or both. Size: 1.6 m across, up to 1 m tall. Meshes: 1.
// Pivots: g (the whole model, on the ground).
// Poses: grass, weeds, mixed, cropped.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const TALLGRASS = (() => {
  const groundH = () => 0;
  const MAX_PLANTS = 1, DOTS_PER = 14, MAX_TUFTS = 60, onPath = () => false, fitBundles = () => {}; let grassEaten = 0;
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
  const leafMat = matte();
  const pDots = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.5, 0), leafMat, MAX_PLANTS*DOTS_PER);
  const tufts = [];
  const bladeGeo = new THREE.ConeGeometry(0.045, 1, 3);
  bladeGeo.translate(0, 0.5, 0);
  const tBlades = new THREE.InstancedMesh(bladeGeo, leafMat, MAX_TUFTS*5);
  const tHeads = new THREE.InstancedMesh(pDots.geometry, leafMat, MAX_TUFTS*2);
  const GRASS_TALL = ['#7fae4e','#93bb57','#6d9f48','#a8c460','#bcc56c'].map(col);
  const WEED_STEM = col('#6f9443');
  const WEED_LEAF = col('#5f8f45');
  const WEED_HEADS = ['#f2d13c','#9a6fc9','#f4f1e6','#e58fb0','#b89a5a','#f2d13c'].map(col);
  function applyGrassDab(q){
    const x = q[0], z = q[1], r = q[2], kind = q[3];
    if(kind < 0){
      let w = 0;
      for(const t of tufts) if(Math.hypot(t.x-x, t.z-z) >= r) tufts[w++] = t;
      tufts.length = w; return;
    }
    const rnd = mulberry(q[4]), n = Math.max(1, Math.round(Math.PI*r*r*1.8));
    for(let i=0;i<n;i++){
      const a = rnd()*6.283, d = r*Math.sqrt(rnd()), pick = rnd(), sc = (0.7+rnd()*0.6)*(q[5] || 1), sd = (rnd()*1e6)|0;
      if(tufts.length < MAX_TUFTS && !onPath(x+Math.cos(a)*d, z+Math.sin(a)*d)) tufts.push({x:x+Math.cos(a)*d, z:z+Math.sin(a)*d, s:sc, seed:sd, k:kind===2 ? (pick<0.3 ? 1 : 0) : kind});
    }
  }
  const CROPPED = 0.16;
  function seatTufts(){
    const dummy = new THREE.Object3D(), tmp = new THREE.Color(), top = new THREE.Vector3(); let nb = 0, nh = 0;
    const blade = (x, y, z, w, h, lx, yaw, lz, c, shade) => {
      dummy.position.set(x, y, z); dummy.rotation.set(lx, yaw, lz); dummy.scale.set(w, h, w); dummy.updateMatrix();
      tBlades.setMatrixAt(nb, dummy.matrix); tmp.copy(c).multiplyScalar(shade); tBlades.setColorAt(nb++, tmp);
    };
    for(const t of tufts){
      const rnd = mulberry(t.seed), y = groundH(t.x, t.z)-0.03, q = t.s;
      if(t.k === 0){
        const c = GRASS_TALL[(rnd()*GRASS_TALL.length)|0]; t.b0 = nb;
        for(let i=0;i<5;i++) blade(t.x+(rnd()-.5)*0.22, y, t.z+(rnd()-.5)*0.22, 1+rnd()*0.8, (0.5+rnd()*0.5)*q*(t.e ? CROPPED : 1), (rnd()-.5)*0.7, rnd()*6, (rnd()-.5)*0.7, c, 0.85+rnd()*0.3);
      } else {
        for(let i=0;i<3;i++) blade(t.x, y, t.z, 3.2, (0.28+rnd()*0.14)*q, 0.9+rnd()*0.3, rnd()*6.28, 0, WEED_LEAF, 0.85+rnd()*0.3);     // broad low leaves
        const hc = WEED_HEADS[(rnd()*WEED_HEADS.length)|0];
        for(let i=0;i<2;i++){
          const h = (0.75+rnd()*0.55)*q, lx = (rnd()-.5)*0.45, yaw = rnd()*6, lz = (rnd()-.5)*0.45;
          blade(t.x, y, t.z, 0.7, h, lx, yaw, lz, WEED_STEM, 0.85+rnd()*0.3);
          top.set(0, h, 0).applyEuler(dummy.rotation);
          const hs = (0.13+rnd()*0.07)*q;
          dummy.position.set(t.x+top.x, y+top.y, t.z+top.z); dummy.rotation.set(0,0,0); dummy.scale.set(hs, hs*0.8, hs); dummy.updateMatrix();
          tHeads.setMatrixAt(nh, dummy.matrix); tmp.copy(hc).multiplyScalar(0.9+rnd()*0.2); tHeads.setColorAt(nh++, tmp);
        }
      }
    }
    grassEaten = 0; for(const t of tufts) if(t.e && t.k === 0) grassEaten++;
    tBlades.count = nb; tHeads.count = nh;
    for(const m of [tBlades, tHeads]){ m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
    fitBundles();
  }
  bladeGeo.userData.shared = true;
  // ---- the same model behind the library's three functions
  const SIZES = {grass:[0], weeds:[1], mixed:[2], cropped:[0, true]}, cache = {};
  const geoOf = (seed, name) => { const k = seed+':'+name; if(!cache[k]){ const g = cache[k] = ((seed, [k, e]) => { tufts.length = 0; applyGrassDab([0, 0, 0.8, k, seed, 1]); for(const t of tufts) t.e = e; for(const m of [tBlades, tHeads]) m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(m.instanceMatrix.count*3), 3); seatTufts(); const g = new THREE.Group(); g.add(tBlades, tHeads); return bake(g); })(seed, SIZES[name] === undefined ? SIZES['mixed'] : SIZES[name]); g.userData.shared = true; } return cache[k]; };
  const geos = () => geos.all || (geos.all = {body:geoOf(1, 'mixed')});
  const build = seed => { const g = new THREE.Group(), body = new THREE.Mesh(geoOf(seed || 1, 'mixed'), chickMat); body.castShadow = true; g.add(body); return {g, body, seed:seed || 1}; };
  const pose = (m, name) => { m.body.geometry = geoOf(m.seed, name); };
  return {geos, build, pose};
})();
function tallGrassGeos(...a){ return TALLGRASS.geos(...a); }
function buildTallGrass(seed){ return TALLGRASS.build(seed); }
function poseTallGrass(m, pose, t, dt){ TALLGRASS.pose(m, pose, t, dt); }
