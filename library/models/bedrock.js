// ===== MODEL: bedrock =====
// An outcrop of stepped bedrock with moss on its treads, as brushed onto the land: ridge, crag or slab. Size: 6 to 9 m long, 1 to 4 m tall. Meshes: 1.
// Pivots: g (the whole model, on the ground).
// Poses: ridge, crag, slab.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const BEDROCK = (() => {
  const scene = {add(){}, remove(){}};
  const groundH = () => 0;
  const rasterRock = () => {}, reseatWalls = () => {}, rebuildPathsIn = () => {}, landChanged = () => {}, addHex = () => {};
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
  const lerp = (a,b,t) => a+(b-a)*t;
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  const hash3 = (x,y,z) => { const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453; return s-Math.floor(s); };
  function cutAt(cuts, x, z){
    let c = 0;
    for(const q of cuts){
      const dx=x-q[0], dz=z-q[1], d2=dx*dx+dz*dz;
      if(d2 >= q[2]*q[2]) continue;
      const t = clamp((Math.sqrt(d2)/q[2]-0.45)/0.55, 0, 1);
      c += q[3]*(1-t*t*(3-2*t));
    }
    return c;
  }
  const MOSS = col('#7f9450');
  const MOSS2 = col('#5f8a34');
  function crom(a,b,c,d,t){ const t2=t*t, t3=t2*t; return 0.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3); }
  function densify(ctrl, closed){
    const n = ctrl.length, p = [];
    if(n<2) return {p:ctrl.map(c=>[c[0],c[1]]), cum:[0], L:0};
    const get = i => closed ? ctrl[((i%n)+n)%n] : ctrl[clamp(i,0,n-1)];
    const segs = closed ? n : n-1;
    for(let i=0;i<segs;i++){
      const p0=get(i-1), p1=get(i), p2=get(i+1), p3=get(i+2);
      const steps = Math.max(1, Math.ceil(Math.hypot(p2[0]-p1[0], p2[1]-p1[1])/0.2));
      for(let k=0;k<steps;k++){ const t=k/steps; p.push([crom(p0[0],p1[0],p2[0],p3[0],t), crom(p0[1],p1[1],p2[1],p3[1],t)]); }
    }
    const last = closed ? ctrl[0] : ctrl[n-1];
    p.push([last[0], last[1]]);
    const cum = [0];
    for(let i=1;i<p.length;i++) cum.push(cum[i-1]+Math.hypot(p[i][0]-p[i-1][0], p[i][1]-p[i-1][1]));
    return {p, cum, L:cum[cum.length-1]};
  }
  function sampleAt(path, s){
    const {p,cum} = path; s = clamp(s, 0, path.L);
    let lo=0, hi=cum.length-1;
    while(hi-lo>1){ const m=(lo+hi)>>1; if(cum[m]<=s) lo=m; else hi=m; }
    const seg = cum[hi]-cum[lo] || 1e-6, t=(s-cum[lo])/seg;
    const dx=p[hi][0]-p[lo][0], dz=p[hi][1]-p[lo][1], dl=Math.hypot(dx,dz)||1e-6;
    return {x:lerp(p[lo][0],p[hi][0],t), z:lerp(p[lo][1],p[hi][1],t), tx:dx/dl, tz:dz/dl};
  }
  const rockMat = new THREE.MeshStandardMaterial({vertexColors:true, flatShading:true, roughness:1, metalness:0});
  const ROCK_COLS = ['#8d8a82','#7a7870','#9b968b','#6e6d67'].map(col);
  const FRESH = col('#b9b4a6');
  function vnoise(x, y, seed){
    const xi=Math.floor(x), yi=Math.floor(y), fx=x-xi, fy=y-yi, sx=fx*fx*(3-2*fx), sy=fy*fy*(3-2*fy);
    return lerp(lerp(hash3(xi,yi,seed),hash3(xi+1,yi,seed),sx), lerp(hash3(xi,yi+1,seed),hash3(xi+1,yi+1,seed),sx), sy);
  }
  function buildRock(r){
    const c0 = r.ctrl[0], ctrl = r.ctrl.length>1 ? r.ctrl : [c0, [c0[0]+0.3, c0[1]]];
    const path = r.path = densify(ctrl, false), L = path.L, H = r.h, D = r.d, R = D/2;
    const M = Math.max(8, Math.ceil((L+D)/0.42)), K = Math.max(8, Math.min(22, Math.ceil(D/0.4)));
    const step = clamp(H/4, 0.25, 0.6), n = (M+1)*(K+1);
    const pos = new Float32Array(n*3), colr = new Float32Array(n*3), idx = [], tmp = new THREE.Color();
    for(let i=0;i<=M;i++){
      const s = -R + (L+D)*i/M, sc = clamp(s,0,L), a = sampleAt(path, sc), over = s - sc;
      const tf = Math.sqrt(Math.max(0, 1-(over/R)*(over/R)));          // round the two ends
      const bx = a.x + a.tx*over, bz = a.z + a.tz*over;
      for(let j=0;j<=K;j++){
        const u = -1+2*j/K, wob = 0.78+0.44*vnoise(s*0.33+7, u*1.2+3, r.seed);
        const lat = u*R*tf*wob, x = bx - a.tz*lat, z = bz + a.tx*lat;
        const dome = tf*Math.pow(1-Math.pow(Math.abs(u),2.4), 0.7), rim = Math.min(1, dome*4);
        let h = Math.min(H*1.12, H*dome*(0.62+0.76*vnoise(x*0.42, z*0.42, r.seed+9)));
        const fl = Math.floor(h/step), fr = h/step-fl, k = clamp((fr-0.62)/0.38,0,1);
        h = step*(fl + k*k*(3-2*k));                                    // flat treads, steep risers
        const edge = i===0 || i===M || j===0 || j===K;
        const o = (i*(K+1)+j)*3;
        const gy = groundH(x,z), cut = !edge && r.cuts.length ? cutAt(r.cuts, x, z) : 0;
        let y = gy + (edge ? -0.5 : h + 0.1*rim - 0.25*(1-rim));
        if(cut > 0) y = Math.max(gy-0.15, y-cut);                  // cut through to the grass and the rock is gone there
        let dressed = 0;
        if(!edge && r.flats.length) for(const q of r.flats){       // dressed flat to a level, e.g. where a bridge lands
          const d = Math.hypot(x-q[0], z-q[1]);
          if(d < q[2] && y > q[3]){ const t = clamp((d/q[2]-0.6)/0.4, 0, 1), f = 1-t*t*(3-2*t); y -= (y-q[3])*f; dressed = Math.max(dressed, f); }
        }
        pos[o] = x; pos[o+1] = y; pos[o+2] = z;
        tmp.copy(ROCK_COLS[(fl + r.seed)%ROCK_COLS.length]).multiplyScalar(0.56+0.22*vnoise(x*1.7, z*1.7, r.seed+3));
        if(dressed > 0.05) tmp.lerp(FRESH, dressed*0.5);
        if(cut > 0.02) tmp.lerp(FRESH, clamp(cut/0.3, 0, 0.75)).multiplyScalar(0.92+0.16*hash3(i,j,r.seed));
        else if(fr < 0.55 && vnoise(x*0.7, z*0.7, r.seed+5) > 0.56) tmp.lerp(MOSS, 0.45);
        if(r.moss.length){
          const m = clamp(cutAt(r.moss, x, z), 0, 1);
          if(m > 0.02) tmp.lerp(MOSS2, m*(0.6+0.4*vnoise(x*2.3, z*2.3, r.seed+11)));
        }
        colr[o] = tmp.r; colr[o+1] = tmp.g; colr[o+2] = tmp.b;
      }
    }
    for(let i=0;i<M;i++) for(let j=0;j<K;j++){
      const a = i*(K+1)+j, b = a+1, c = a+K+1, d = c+1;
      idx.push(a,b,c, b,d,c);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos,3));
    g.setAttribute('color', new THREE.BufferAttribute(colr,3));
    g.setIndex(idx); g.computeVertexNormals();
    if(!r.mesh){
      r.mesh = new THREE.Mesh(g, rockMat);
      r.mesh.castShadow = r.mesh.receiveShadow = true;
      r.mesh.userData.rock = r; scene.add(r.mesh);
    } else { r.mesh.geometry.dispose(); r.mesh.geometry = g; }
    const old = r.box;
    rasterRock(r, pos, idx);
    reseatWalls(old, r.box);
    rebuildPathsIn(old, r.box);
    landChanged(old, r.box);
  }
  // ---- the same model behind the library's three functions
  const SIZES = {ridge:[2, 3.5, 3], crag:[4, 5, 2], slab:[1, 6, 1.5]}, cache = {};
  const geoOf = (seed, name) => { const k = seed+':'+name; if(!cache[k]){ const g = cache[k] = ((seed, [h, d, L]) => { const r = {ctrl:[[-L, 0], [0, 0.4], [L, 0]], h, d, seed, cuts:[], moss:[], flats:[], mesh:null}; buildRock(r); return bake(r.mesh); })(seed, SIZES[name] === undefined ? SIZES['ridge'] : SIZES[name]); g.userData.shared = true; } return cache[k]; };
  const geos = () => geos.all || (geos.all = {body:geoOf(1, 'ridge')});
  const build = seed => { const g = new THREE.Group(), body = new THREE.Mesh(geoOf(seed || 1, 'ridge'), chickMat); body.castShadow = true; g.add(body); return {g, body, seed:seed || 1}; };
  const pose = (m, name) => { m.body.geometry = geoOf(m.seed, name); };
  return {geos, build, pose};
})();
function bedrockGeos(...a){ return BEDROCK.geos(...a); }
function buildBedrock(seed){ return BEDROCK.build(seed); }
function poseBedrock(m, pose, t, dt){ BEDROCK.pose(m, pose, t, dt); }
