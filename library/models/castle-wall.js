// ===== MODEL: castleWall =====
// A curtain wall of cut stone, 10 ft thick, with a flagged walk between battlemented parapets; two to four storeys. Size: a 9 m run, 9 to 15 m tall. Meshes: 1.
// Pivots: g (the middle of the run, on the ground; it runs along x).
// Poses: low, middle, high, corner.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const CASTLEWALL = (() => {
  const scene = {add(){}, remove(){}};
  const groundH = () => 0;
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
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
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
  const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
  const CW_W = 3.048;
  const CW_CH = 3/7;
  const CW_T = 0.5;
  const cutMat = new THREE.MeshStandardMaterial({roughness:0.93, metalness:0});
  const cwCoreMat = new THREE.MeshStandardMaterial({color:col('#35322d'), roughness:1, side:THREE.DoubleSide});
  const CUT_COLS = ['#9c9a93','#8e8c86','#a8a59d','#84827c','#96938a','#8a8880','#a09a8c'].map(col);
  function disposeCWall(w){ if(w.group){ scene.remove(w.group); w.group.traverse(o => { if(o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); }); w.group = null; } }
  function buildCWall(w){
    disposeCWall(w);
    const P = w.path = densify(w.ctrl, false), N = P.p.length;
    if(N < 2 || P.L < 0.6) return;
    const rnd = mulberry(w.seed), CH = CW_CH, hw = CW_W/2, B = [];
    const nx = new Float32Array(N), nz = new Float32Array(N), hi = new Float32Array(N), lo = new Float32Array(N), top = new Float32Array(N);
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for(let i=0;i<N;i++){
      const a = P.p[Math.max(i-1, 0)], b = P.p[Math.min(i+1, N-1)], c = P.p[i], l = Math.hypot(b[0]-a[0], b[1]-a[1]) || 1;
      nx[i] = (b[1]-a[1])/l; nz[i] = -(b[0]-a[0])/l;
      const g0 = groundH(c[0], c[1]), g1 = groundH(c[0]+nx[i]*1.4, c[1]+nz[i]*1.4), g2 = groundH(c[0]-nx[i]*1.4, c[1]-nz[i]*1.4);
      hi[i] = Math.max(g0, g1, g2); lo[i] = Math.min(g0, g1, g2)-0.9;
      x0 = Math.min(x0, c[0]); x1 = Math.max(x1, c[0]); z0 = Math.min(z0, c[1]); z1 = Math.max(z1, c[1]);
    }
    w.box = {x0:x0-2, x1:x1+2, z0:z0-2, z1:z1+2};
    let gMin = 1e9, tMax = -1e9;
    for(let i=0;i<N;i++){                                                          // the top runs level and steps in whole courses with the land
      let m = -1e9; for(let j=Math.max(0, i-10); j<=Math.min(N-1, i+10); j++) m = Math.max(m, hi[j]);
      top[i] = (Math.round(m/CH)+w.st*7)*CH; gMin = Math.min(gMin, lo[i]); tMax = Math.max(tMax, top[i]);
    }
    const blk = (x, y, z, yaw, sx, sy, sz, dark) => B.push({x, y, z, yaw, sx, sy, sz, c:CUT_COLS[(rnd()*CUT_COLS.length)|0], sh:(0.86+rnd()*0.2)*(dark || 1)});
    const corePos = [], coreIdx = [];
    for(const s of [1, -1]){
      const off = hw-CW_T/2, q = [], cum = [0];
      for(let i=0;i<N;i++){ q.push([P.p[i][0]+nx[i]*s*off, P.p[i][1]+nz[i]*s*off]); if(i) cum.push(cum[i-1]+Math.hypot(q[i][0]-q[i-1][0], q[i][1]-q[i-1][1])); }
      const Ls = cum[N-1];
      const at = arc => {
        let a = 0, b = N-1; while(b-a > 1){ const m = (a+b)>>1; if(cum[m] <= arc) a = m; else b = m; }
        const t = clamp((arc-cum[a])/((cum[b]-cum[a]) || 1), 0, 1), dx = q[b][0]-q[a][0], dz = q[b][1]-q[a][1];
        return [q[a][0]+dx*t, q[a][1]+dz*t, Math.atan2(-dz, dx), t < 0.5 ? a : b];
      };
      let prev = [];
      for(let k=Math.floor(gMin/CH); k<Math.round(tMax/CH); k++){                    // the face, course by course
        const y = k*CH, cur = []; let sd = -rnd()*0.4-((k&1) ? 0.45 : 0);
        while(sd < Ls){
          let l = 0.76+rnd()*0.34; if(prev.some(j => Math.abs(j-(sd+l)) < 0.14)) l += 0.22;
          const a0 = Math.max(sd, 0), a1 = Math.min(sd+l, Ls); sd += l; cur.push(sd);
          if(a1-a0 < 0.1) continue;
          const m = at((a0+a1)/2), i = m[3];
          if(y+CH > top[i]+0.01 || y+CH < lo[i]) continue;
          blk(m[0], y+CH/2, m[1], m[2], a1-a0-0.016, CH-0.016, CW_T+rnd()*0.05);
        }
        prev = cur;
      }
      for(let a=0, n=0; a<Ls; a+=1, n++){                                           // parapet: two courses, then merlons a metre on, a metre off
        const seg = (b0, b1, yo, hgt) => { b0 = Math.max(b0, 0); b1 = Math.min(b1, Ls); if(b1-b0 < 0.15) return; const m = at((b0+b1)/2); blk(m[0], top[m[3]]+yo+hgt/2, m[1], m[2], b1-b0-0.016, hgt-0.014, 0.45); };
        seg(a, a+1, 0, CH); seg(a-0.5, a+0.5, CH, CH);
        if(n%2 === 0){ seg(a+0.03, a+0.97, CH*2, CH); seg(a+0.03, a+0.97, CH*3, CH*0.9); }
      }
      const base = corePos.length/3;                                               // dark backing seen through the joints
      for(let i=0;i<N;i++){ corePos.push(q[i][0], lo[i], q[i][1], q[i][0], top[i]-0.06, q[i][1]); if(i < N-1){ const b = base+i*2; coreIdx.push(b, b+2, b+1, b+1, b+2, b+3); } }
    }
    for(let a=0; a<P.L; a+=0.8){                                                    // walkway flags
      const a1 = Math.min(a+0.8, P.L), mid = (a+a1)/2; if(a1-a < 0.1) continue;
      let i = 0; while(i < N-2 && P.cum[i+1] < mid) i++;
      const t = clamp((mid-P.cum[i])/((P.cum[i+1]-P.cum[i]) || 1), 0, 1), dx = P.p[i+1][0]-P.p[i][0], dz = P.p[i+1][1]-P.p[i][1], j = t < 0.5 ? i : i+1;
      blk(P.p[i][0]+dx*t, top[j]-0.22, P.p[i][1]+dz*t, Math.atan2(-dz, dx), a1-a+0.02, 0.4, CW_W-0.86, 0.84);
    }
    for(const e of [0, N-1]){                                                       // close the two ends
      const c = P.p[e], sgn = e ? -1 : 1, tx = -nz[e], tz = nx[e], yawN = Math.atan2(-nz[e], nx[e]);
      for(let k=Math.floor(lo[e]/CH); k<Math.round(top[e]/CH); k++){
        const cuts = (k&1) ? [-hw, -hw/2, hw/2, hw] : [-hw, -hw/3+0.1, hw/3-0.1, hw];
        for(let u=0;u<cuts.length-1;u++){ const m = (cuts[u]+cuts[u+1])/2; blk(c[0]+nx[e]*m+tx*sgn*0.26, k*CH+CH/2, c[1]+nz[e]*m+tz*sgn*0.26, yawN, cuts[u+1]-cuts[u]-0.016, CH-0.016, 0.52+rnd()*0.04); }
      }
    }
    const G = new THREE.Group(), m = new THREE.InstancedMesh(UNIT_BOX, cutMat, B.length), d = new THREE.Object3D(), t = new THREE.Color();
    B.forEach((b, i) => { d.position.set(b.x, b.y, b.z); d.rotation.set(0, b.yaw, 0); d.scale.set(b.sx, b.sy, b.sz); d.updateMatrix(); m.setMatrixAt(i, d.matrix); t.copy(b.c).multiplyScalar(b.sh); m.setColorAt(i, t); });
    m.castShadow = m.receiveShadow = true; G.add(m);
    const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(corePos, 3)); cg.setIndex(coreIdx); cg.computeVertexNormals();
    const cm = new THREE.Mesh(cg, cwCoreMat); cm.frustumCulled = false; G.add(cm);
    G.userData.cwall = w; w.group = G; scene.add(G);
  }
  // ---- the same model behind the library's three functions
  const SIZES = {low:[2], middle:[3], high:[4], corner:[3, true]}, cache = {};
  const geoOf = (seed, name) => { const k = seed+':'+name; if(!cache[k]){ const g = cache[k] = ((seed, [st, bend]) => { const w = {ctrl:bend ? [[-5, -3], [0, -3], [3, 0], [3, 5]] : [[-4.5, 0], [4.5, 0]], st, seed, group:null}; buildCWall(w); return bake(w.group); })(seed, SIZES[name] === undefined ? SIZES['middle'] : SIZES[name]); g.userData.shared = true; } return cache[k]; };
  const geos = () => geos.all || (geos.all = {body:geoOf(1, 'middle')});
  const build = seed => { const g = new THREE.Group(), body = new THREE.Mesh(geoOf(seed || 1, 'middle'), chickMat); body.castShadow = true; g.add(body); return {g, body, seed:seed || 1}; };
  const pose = (m, name) => { m.body.geometry = geoOf(m.seed, name); };
  return {geos, build, pose};
})();
function castleWallGeos(...a){ return CASTLEWALL.geos(...a); }
function buildCastleWall(seed){ return CASTLEWALL.build(seed); }
function poseCastleWall(m, pose, t, dt){ CASTLEWALL.pose(m, pose, t, dt); }
