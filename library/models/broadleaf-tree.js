// ===== MODEL: broadleafTree =====
// A broadleaf tree: a brown trunk and two rounded crowns of green. Size: about 5 m tall. Meshes: 1.
// Pivots: g (the whole model, on the ground).
// Poses: full, young, sapling. (young and sapling are the same tree at 0.6 and 0.25 of its size, as the game grows them)
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const BROADLEAFTREE = (() => {
  const groundH = () => 0;
  const plantOwner = {get:() => []}, MAX_PLANTS = 1, N_TREES = 1, plants = [], stumps = [], seatBushes = () => {}, fitBundles = () => {};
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
  const hash3 = (x,y,z) => { const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453; return s-Math.floor(s); };
  function matte(o){ return new THREE.MeshPhongMaterial(Object.assign({specular:0x000000}, o || {})); }
  function blobGeo(detail, boxy, rough){
    const g = new THREE.IcosahedronGeometry(1, detail);
    const p = g.attributes.position;
    for(let i=0;i<p.count;i++){
      let x=p.getX(i), y=p.getY(i), z=p.getZ(i);
      const l=Math.hypot(x,y,z); x/=l; y/=l; z/=l;
      const k = 1 - rough/2 + rough*hash3(Math.round(x*500), Math.round(y*500), Math.round(z*500));
      const f = v => Math.sign(v)*Math.pow(Math.abs(v), boxy)*0.5*k;
      p.setXYZ(i, f(x), f(y), f(z));
    }
    g.computeVertexNormals();
    return g;
  }
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16,0.26,1,6), matte({color:col('#6b5440')}), N_TREES);
  const crowns = new THREE.InstancedMesh(blobGeo(1, 0.85, 0.3), matte(), N_TREES*2);
  const LUMBER = {reach:1.2, side:60, total:180, chips:90, grow:5, watch:6, max:150, look:5, tries:6, day:2, dead:0.5, maxDead:1000, rot:2};
  const young = st => st.age > 0 && !st.dead && !st.tune ? st.age/LUMBER.grow : 0;
  let youngPlants = [];
  const GREENS = ['#5f9150','#74a657','#4f8253','#8bb45c','#6a9a4a'].map(col);
  const DOTS_PER = 14;
  const PLANT_KINDS = {
    bush:{h:1.2, gap:1.15, r:0.6}, tree:{h:5, gap:3.6, r:1.3}, pine:{h:5.5, gap:3.0, r:1.3}, aspen:{h:7, gap:1.9, r:0.8},
    apple:{h:3.6, gap:3.0, r:1.2}, orange:{h:3.6, gap:3.0, r:1.2}, blossom:{h:3.8, gap:3.0, r:1.2}
  };
  const BUSH_STRIPPED = 0.5;
  const TWIG = col('#6b5a3c');
  const BUSH_GREENS = ['#4f7f45','#5d8f4a','#6b9a4f','#47763f','#7aa453'].map(col);
  const PINE_GREENS = ['#2f5d3a','#3a6b40','#28523a','#35633c'].map(col);
  const ASPEN_GREENS = ['#9cbf5a','#b3c95c','#8db552','#c2cf66'].map(col);
  const ORCHARD_GREENS = ['#5c9448','#6aa150','#528a44'].map(col);
  const BARK = col('#6b5440');
  const BARK_PALE = col('#d6d3c4');
  const BARK_DARK = col('#55412f');
  const DOT_COL = {apple:[col('#c9352b'), col('#d8473a')], orange:[col('#f08a24'), col('#f6a13a')], blossom:[col('#fff6f4'), col('#ffe3ea')]};
  const leafMat = matte();
  const pTrunks = new THREE.InstancedMesh(trunks.geometry, leafMat, MAX_PLANTS);
  const pCrowns = new THREE.InstancedMesh(crowns.geometry, leafMat, MAX_PLANTS*3);
  const pCones = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 7), leafMat, MAX_PLANTS*3);
  const pDots = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.5, 0), leafMat, MAX_PLANTS*DOTS_PER);
  const pBush = new THREE.InstancedMesh(crowns.geometry, matte(), MAX_PLANTS*3);
  const P_MESHES = [pTrunks, pCrowns, pCones, pDots, pBush];
  function seatPlants(){
    const dummy = new THREE.Object3D(), tmp = new THREE.Color(); let nt = 0, nc = 0, nk = 0, nd = 0, nbu = 0, cur = -1;
    const put = (mesh, n, x, y, z, sx, sy, sz, c, shade, spin) => {
      plantOwner.get(mesh)[n] = cur;
      dummy.position.set(x, y, z);
      if(spin) dummy.rotation.set(spin[0], spin[1], spin[2]); else dummy.rotation.set(0,0,0);
      dummy.scale.set(sx, sy, sz); dummy.updateMatrix();
      mesh.setMatrixAt(n, dummy.matrix); tmp.copy(c).multiplyScalar(shade); mesh.setColorAt(n, tmp);
    };
    youngPlants = stumps.filter(st => st.s < 0 && young(st) > 0).slice(0, Math.max(0, MAX_PLANTS-plants.length)).map(st => ({k:st.k, x:st.x, z:st.z, s:st.q*young(st), seed:st.seed, st}));
    for(const pl of youngPlants.length ? plants.concat(youngPlants) : plants){         // a sapling is drawn as the tree it will be, small; it is not in `plants`, so it is a tree to nothing
      cur++;
      const rnd = mulberry(pl.seed), x = pl.x, z = pl.z, y = groundH(x,z), q = pl.s, k = pl.k;
      const pick = a => a[(rnd()*a.length)|0], shade = () => 0.88+rnd()*0.26, spin = () => [rnd()*6, rnd()*6, rnd()*6];
      if(k === 'bush'){
        const e = pl.e ? BUSH_STRIPPED : 1, green = pick(BUSH_GREENS), base = pl.e ? green.clone().lerp(TWIG, 0.5) : green, a = rnd()*6.28;   // pl.e: a goat has been at it. Still a bush to everything else
        for(let i=0;i<3;i++){
          const cs = (i ? 0.75+rnd()*0.25 : 1.15)*q*e, off = i ? 0.5*q*e : 0, bx = x+Math.cos(a+i*3.14)*off, bz = z+Math.sin(a+i*3.14)*off;
          put(pBush, nbu++, bx, groundH(bx,bz)+(i?0.28:0.42)*q*e, bz, cs, cs*0.78, cs, base, shade(), spin());
        }
      } else if(PLANT_KINDS[k].wild){                                // drawn by seatBushes
      } else if(k === 'pine'){
        put(pTrunks, nt++, x, y+0.55*q, z, 0.75*q, 1.3*q, 0.75*q, BARK_DARK, shade());
        const base = pick(PINE_GREENS), rot = rnd()*6;
        [[1.55,2.3,1.95],[1.2,2.0,3.15],[0.82,1.7,4.2]].forEach(t => put(pCones, nk++, x, y+t[2]*q, z, t[0]*q, t[1]*q, t[0]*q, base, shade(), [0, rot+rnd(), 0]));
      } else if(k === 'aspen'){
        put(pTrunks, nt++, x, y+1.7*q, z, 0.42*q, 3.6*q, 0.42*q, BARK_PALE, 0.95+rnd()*0.1);
        const base = pick(ASPEN_GREENS);
        put(pCrowns, nc++, x, y+4.5*q, z, 1.55*q, 3.9*q, 1.55*q, base, shade(), [0, rnd()*6, 0]);
        put(pCrowns, nc++, x+(rnd()-.5)*0.3*q, y+5.7*q, z+(rnd()-.5)*0.3*q, 1.1*q, 2.4*q, 1.1*q, base, shade(), [0, rnd()*6, 0]);
      } else if(k === 'apple' || k === 'orange' || k === 'blossom'){
        put(pTrunks, nt++, x, y+0.65*q, z, 0.8*q, 1.4*q, 0.8*q, BARK, shade());
        const base = pick(ORCHARD_GREENS), cy = y+2.3*q, cs = 2.7*q;
        put(pCrowns, nc++, x, cy, z, cs, cs*0.88, cs, base, shade(), spin());
        const ox = (rnd()-.5)*0.9*q, oz = (rnd()-.5)*0.9*q;
        put(pCrowns, nc++, x+ox, cy+0.75*q, z+oz, cs*0.7, cs*0.62, cs*0.7, base, shade(), spin());
        const dc = DOT_COL[k], ds = (k==='blossom' ? 0.34 : 0.28)*q, n = k==='blossom' ? DOTS_PER : 11;
        for(let i=0;i<n;i++){                                     // fruit or flowers sit on the crown's surface
          const a = rnd()*6.283, v = -0.25+rnd()*1.15, h = Math.sqrt(Math.max(0, 1-v*v)), rr = cs*0.51;
          put(pDots, nd++, x+Math.cos(a)*h*rr, cy+v*rr*0.88, z+Math.sin(a)*h*rr, ds, ds, ds, dc[i%2], 0.92+rnd()*0.16, spin());
        }
      } else {                                                   // broadleaf
        put(pTrunks, nt++, x, y+0.9*q, z, q, 2.0*q, q, BARK, shade());
        for(let i=0;i<2;i++){
          const cs = (i ? 2.1 : 3.0)*q*(0.85+rnd()*0.3);
          put(pCrowns, nc++, x+(i?(rnd()-.5)*1.1*q:0), y+(i?3.6:2.5)*q, z+(i?(rnd()-.5)*1.1*q:0), cs, cs*0.9, cs, pick(GREENS), 0.9+rnd()*0.25, spin());
        }
      }
    }
    pTrunks.count = nt; pCrowns.count = nc; pCones.count = nk; pDots.count = nd; pBush.count = nbu;
    for(const m of P_MESHES){ m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
    seatBushes();
    fitBundles();                          // the widths are only true until the instances move
  }
  // ---- the same model behind the library's three functions
  const SIZES = {full:[1], young:[0.6], sapling:[0.25]}, cache = {};
  const geoOf = (seed, name) => { const k = seed+':'+name; if(!cache[k]){ const g = cache[k] = ((seed, [s, e]) => { plants.length = 0; plants.push({k:'tree', x:0, z:0, s, e, seed}); for(const m of P_MESHES) m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(m.instanceMatrix.count*3), 3); seatPlants(); const g = new THREE.Group(); g.add(...P_MESHES.filter(m => m.count)); return bake(g); })(seed, SIZES[name] === undefined ? SIZES['full'] : SIZES[name]); g.userData.shared = true; } return cache[k]; };
  const geos = () => geos.all || (geos.all = {body:geoOf(1, 'full')});
  const build = seed => { const g = new THREE.Group(), body = new THREE.Mesh(geoOf(seed || 1, 'full'), chickMat); body.castShadow = true; g.add(body); return {g, body, seed:seed || 1}; };
  const pose = (m, name) => { m.body.geometry = geoOf(m.seed, name); };
  return {geos, build, pose};
})();
function broadleafTreeGeos(...a){ return BROADLEAFTREE.geos(...a); }
function buildBroadleafTree(seed){ return BROADLEAFTREE.build(seed); }
function poseBroadleafTree(m, pose, t, dt){ BROADLEAFTREE.pose(m, pose, t, dt); }
