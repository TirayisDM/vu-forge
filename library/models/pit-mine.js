// ===== MODEL: pitMine =====
// An open pit mine: three benched steps down to the floor with a ramp winding round, the lode showing at the bottom. Size: 15 m across, 9 m deep. Meshes: 1.
// Pivots: g (the middle of the pit floor). In the game the rim is level with the land, so set g.position.y to minus the depth (9.144 m, or 4.572 half dug).
// Poses: coal, iron, copper, silver, gold, half. (half: dug half way)
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const PITMINE = (() => {
  const natH = () => 0;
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
  const hash3 = (x,y,z) => { const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453; return s-Math.floor(s); };
  const PIT = {r:7.62, step:3.048, steps:3, wall:0.6, ledge:0.5, ramp:1.8, flat:0.3, even:6.1, per:50, secs:120, crew:4, stones:10, lode:10, rim:8.5};
  const PIT_FULL = PIT.step*PIT.steps;
  const PIT_RAMP = (() => {                                                         // how far down the ramp is at each two-hundredth of the way round: the same slope all the way
    const N = 200, mid = z => { const k = Math.min(PIT.steps-1, Math.floor(z/PIT.step)); return PIT.r-(k*(PIT.wall+PIT.ledge)+(z/PIT.step-k)*PIT.wall)-PIT.ramp/2; }, run = g => { const out = []; let z = 0; for(let i=0;i<=N;i++){ out.push(Math.min(PIT_FULL, z)); const a = i/N*Math.PI*2; if(a >= PIT.flat && a < Math.PI*2-PIT.flat) z += g*mid(Math.min(z, PIT_FULL-0.01))*Math.PI*2/N; } return [out, z]; };
    let lo = 0.05, hi = 2; for(let i=0;i<40;i++){ const g = (lo+hi)/2; if(run(g)[1] < PIT_FULL) lo = g; else hi = g; } return run(hi)[0];
  })();
  function vnoise(x, y, seed){
    const xi=Math.floor(x), yi=Math.floor(y), fx=x-xi, fy=y-yi, sx=fx*fx*(3-2*fx), sy=fy*fy*(3-2*fy);
    return lerp(lerp(hash3(xi,yi,seed),hash3(xi+1,yi,seed),sx), lerp(hash3(xi,yi+1,seed),hash3(xi+1,yi+1,seed),sx), sy);
  }
  const workAt = (w, lx, lz) => { const c = Math.cos(w.turn), s = Math.sin(w.turn); return [w.x+lx*c+lz*s, w.z-lx*s+lz*c]; };
  const LODES = [['coal', 35, ['#1b1b1f', '#26262b', '#131316']], ['iron', 25, ['#8a4a2c', '#7a3f26', '#9c5734']], ['copper', 20, ['#37806b', '#8c5a38', '#4a9079']], ['silver', 15, ['#cfd5da', '#b9c0c6', '#e2e6e9']], ['gold', 5, ['#dcaa2a', '#e9bd45', '#c8951c']]];
  const lodeOf = k => LODES.find(q => q[0] === k) || null;
  const PIT_EDGES = (() => { const L = [[0, 0]]; for(let k=0;k<PIT.steps;k++){ const u = k*(PIT.wall+PIT.ledge); L.push([u+PIT.wall*0.33, (k+0.33)*PIT.step], [u+PIT.wall*0.67, (k+0.67)*PIT.step], [u+PIT.wall, (k+1)*PIT.step]); if(k < PIT.steps-1) L.push([u+PIT.wall+PIT.ledge, (k+1)*PIT.step]); } return L; })();
  const pitOut = m => { const k = Math.min(PIT.steps-1, Math.floor(m/PIT.step+1e-9)); return k*(PIT.wall+PIT.ledge)+(m/PIT.step-k)*PIT.wall; };
  const PIT_COLS = {lip:['#7d6c52', '#847359', '#76654b'], top:['#5f4f3c', '#665541', '#584936'], sub:['#8c775a', '#957f60', '#836f53'], rock:['#8b877d', '#7a766d', '#97928a', '#6d6a63'], bed:['#a39a86', '#958c79'], foot:['#857b69', '#7f7565', '#8b816e']};
  function pitMesh(w){
    if(typeof PIT_COLS.lip[0] === 'string') for(const k in PIT_COLS) PIT_COLS[k] = PIT_COLS[k].map(col);
    const M = w.mine, N = 128, d = M.d, rows = [], lode = lodeOf(M.lode), LC = lode && lode[2].map(col), pos = [], cl = [];
    const at = (a, u, m, flat) => { const r = PIT.r-u, p = workAt(w, Math.sin(a)*r, Math.cos(a)*r), n = natH(p[0], p[1]); return [p[0]-w.x, n-m-(n-M.level)*Math.min(1, m/PIT.even)+(u < 0 ? (u < -0.3 ? -0.1 : 0.03) : 0), p[1]-w.z, m, flat]; };
    for(let i=0;i<=N;i++){
      const a = i/N*Math.PI*2, t = i/N*200, q = Math.min(199, Math.floor(t)), z = PIT_RAMP[q]+(PIT_RAMP[q+1]-PIT_RAMP[q])*(t-q), e = Math.min(z, d), ue = pitOut(e), P = [at(a, -0.75, 0, 2), at(a, -0.25, 0, 2)];
      const rough = (k, s) => (hash3(i%N, k, w.seed%911+s)-0.5)*0.2;
      PIT_EDGES.forEach(([u, m], k) => { if(m >= e) P.push(at(a, ue, e, 0)); else P.push(at(a, u+(k%4 && m > 0 ? rough(k, 1) : 0), m, 0)); });
      P.push(at(a, ue+PIT.ramp/2, e, 1), at(a, ue+PIT.ramp, e, 1));
      PIT_EDGES.forEach(([u, m], k) => { if(m <= e) P.push(at(a, ue+PIT.ramp, e, 0)); else if(m >= d) P.push(at(a, pitOut(d)+PIT.ramp, d, 0)); else P.push(at(a, u+PIT.ramp+(k%4 ? rough(k, 2) : 0), m, 0)); });
      const last = PIT.r-PIT.ramp-pitOut(d); for(const f of [0.84, 0.68, 0.52, 0.36, 0.2, 0]) P.push(at(a, PIT.r-last*f, d, 1));
      rows.push(P);
    }
    const tri = (A, B, C, s) => {
      const ux = B[0]-A[0], uy = B[1]-A[1], uz = B[2]-A[2], vx = C[0]-A[0], vy = C[1]-A[1], vz = C[2]-A[2], nx = uy*vz-uz*vy, ny = uz*vx-ux*vz, nz = ux*vy-uy*vx, L = Math.hypot(nx, ny, nz); if(L < 1e-5) return;
      const m = (A[3]+B[3]+C[3])/3, flat = Math.abs(ny)/L > 0.8, h = hash3(s, pos.length%1013, 5), h2 = hash3(pos.length%997, s, 9), band = Math.sin(m*3.3+vnoise((A[0]+w.x)*0.5, (A[2]+w.z)*0.5, 71)*2.4);
      let set = A[4] === 2 && B[4] === 2 && m < 0.01 ? PIT_COLS.lip : flat ? (m < 1 ? PIT_COLS.lip : m < 2.2 ? PIT_COLS.sub : PIT_COLS.foot) : m < 0.55 ? PIT_COLS.top : m < 1.7+band*0.35 ? PIT_COLS.sub : band > 0.72 ? PIT_COLS.bed : PIT_COLS.rock;
      if(LC && m > PIT_FULL-2.6 && h2 < (!flat ? 0.1 : Math.hypot(A[0], A[2]) > 2.3 ? 0.17 : 0)) set = LC;
      const even = flat && set !== LC, gx = (A[0]+B[0]+C[0])/3+w.x, gz = (A[2]+B[2]+C[2])/3+w.z, c = set[Math.min(set.length-1, ((even ? vnoise(gx*1.7, gz*1.7, 83) : h)*set.length)|0)], k = even ? 0.9+0.16*vnoise(gx*3.1, gz*3.1, 84)+h2*0.03 : 0.92+h2*0.14; pos.push(A[0], A[1], A[2], B[0], B[1], B[2], C[0], C[1], C[2]); for(let j=0;j<3;j++) cl.push(c.r*k, c.g*k, c.b*k);
    };
    for(let i=0;i<=N;i++){ const A = rows[i], B = rows[(i+1)%(N+1)]; for(let k=0;k+1<A.length;k++){ tri(A[k], B[k], A[k+1], i*7+k); tri(B[k], B[k+1], A[k+1], i*7+k+3); } }      // (the first and the last are at the same place, one at the ramp's head and one at its foot: the strip between them is the cliff where it has come round under itself)
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); g.computeVertexNormals();
    const o = new THREE.Mesh(g, chickMat); o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; w.group.add(o); w.pitM = o; return o;
  }
  // ---- the same model behind the library's three functions
  const SIZES = {coal:[1, 'coal'], iron:[1, 'iron'], copper:[1, 'copper'], silver:[1, 'silver'], gold:[1, 'gold'], half:[0.5, '']}, cache = {};
  const geoOf = (seed, name) => { const k = seed+':'+name; if(!cache[k]){ const g = cache[k] = ((seed, [f, lode]) => { const w = {x:0, z:0, turn:0, seed, group:new THREE.Group(), mine:{d:PIT_FULL*f, level:0, lode, holds:1, out:0, ore:0, tools:0, slots:[]}}; pitMesh(w); w.group.position.y = w.mine.d; const up = new THREE.Group(); up.add(w.group); return bake(up); })(seed, SIZES[name] === undefined ? SIZES['iron'] : SIZES[name]); g.userData.shared = true; } return cache[k]; };
  const geos = () => geos.all || (geos.all = {body:geoOf(1, 'iron')});
  const build = seed => { const g = new THREE.Group(), body = new THREE.Mesh(geoOf(seed || 1, 'iron'), chickMat); body.castShadow = true; g.add(body); return {g, body, seed:seed || 1}; };
  const pose = (m, name) => { m.body.geometry = geoOf(m.seed, name); };
  return {geos, build, pose};
})();
function pitMineGeos(...a){ return PITMINE.geos(...a); }
function buildPitMine(seed){ return PITMINE.build(seed); }
function posePitMine(m, pose, t, dt){ PITMINE.pose(m, pose, t, dt); }
