// ===== MODEL: gardenPatch =====
// A fenced garden plot with a gate left ajar: vegetables, corn or beans on trellises, from bare soil through sprouts to a full crop. Size: 5.6 x 9 m. Meshes: 1.
// Pivots: g (the whole model, on the ground).
// Poses: vegetables, corn, beans, sprouts, soil.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const GARDENPATCH = (() => {
  const MAX_PLANTS = 1, MAX_TUFTS = 1, N_TREES = 1;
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
  const crowns = new THREE.InstancedMesh(blobGeo(1, 0.85, 0.3), matte(), N_TREES*2);
  const leafMat = matte();
  const pBush = new THREE.InstancedMesh(crowns.geometry, matte(), MAX_PLANTS*3);
  const bladeGeo = new THREE.ConeGeometry(0.045, 1, 3);
  bladeGeo.translate(0, 0.5, 0);
  const tBlades = new THREE.InstancedMesh(bladeGeo, leafMat, MAX_TUFTS*5);
  const stoneGeo = blobGeo(1, 0.6, 0.2);
  const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
  UNIT_BOX.userData.shared = stoneGeo.userData.shared = crowns.geometry.userData.shared = true;
  const boardMat = new THREE.MeshStandardMaterial({roughness:0.95, metalness:0});
  bladeGeo.userData.shared = true;
  function buildGarden(crop, stage, seed, picked, sown, days){
    // every grown plant has a number; the ones a villager has picked are left out, and the rest are listed for him in G.userData.crops
    const gone = new Set(picked || []), crops = []; let pi = 0;
    const G = new THREE.Group(), W = 5.6, Dp = 9, hx = W/2, hz = Dp/2, rnd = mulberry(seed*13+7);
    const boxes = [], blobs = [], blades = [];
    G.userData.crops = crops;
    const from = () => [boxes.length, blobs.length, blades.length], plant = (m, kind, x, z) => { if(gone.has(pi)){ boxes.length = m[0]; blobs.length = m[1]; blades.length = m[2]; } else crops.push({i:pi, kind, x, z}); pi++; };
    const C = h => col(h), SOIL = C('#5c4631'), SOIL_D = C('#4a3828'), RAIL = [C('#8a7a66'), C('#7b6b57'), C('#96866f'), C('#6f604e')];
    const GREEN = [C('#4f8a3a'), C('#5d9a42'), C('#447a35'), C('#6aa548')], PALE = [C('#8fc35a'), C('#a3cf66'), C('#7fb850')];
    const bx = (x, y, z, sx, sy, sz, c, ry, rz, rx) => boxes.push({x, y, z, sx, sy, sz, c, ry:ry||0, rz:rz||0, rx:rx||0, sh:0.85+rnd()*0.28});
    const bl = (x, y, z, sx, sy, sz, c) => blobs.push({x, y, z, sx, sy, sz, c, ry:rnd()*6, rz:(rnd()-.5)*0.4, rx:(rnd()-.5)*0.4, sh:0.85+rnd()*0.28});
    const bd = (x, y, z, w, h, c, rx, ry, rz) => blades.push({x, y, z, sx:w, sy:h, sz:w, c, ry:ry||0, rz:rz||0, rx:rx||0, sh:0.85+rnd()*0.28});
    const pick = a => a[(rnd()*a.length)|0];
    bx(0, -0.55, 0, W, 1.2, Dp, SOIL, 0);                                        // the bed, deep enough to sit on a slope
    bx(0, 0.06, 0, W-0.5, 0.1, Dp-0.5, SOIL_D, 0);
    const rows = crop === 'beans' ? 4 : crop === 'corn' ? 5 : 6, gap = (W-1.3)/(rows-1), L = Dp-1.5, up = days === 2 ? 1.7 : 1;
    if(stage === 0 && sown > 0) for(let r=0;r<rows;r++) for(let k=0;k<=18;k++) if((r+k/18.01)/rows < sown){       // a little heap of dark earth over each seed, and a marker at the end of each row done (none of it by the dice, so the rest of the patch stays as it is)
      const x = -(W-1.3)/2+r*gap, z = -L/2+k*L/18, j = Math.sin(r*12.9+k*78.2)*0.5; blobs.push({x:x+j*0.05, y:0.185, z:z+j*0.08, sx:0.17, sy:0.1, sz:0.17, c:C('#3a2a1c'), ry:j*6, rz:0, rx:0, sh:1+j*0.2});
      if(k === 18) boxes.push({x, y:0.3, z:L/2+0.3, sx:0.04, sy:0.4, sz:0.04, c:C('#b79a6a'), ry:j, rz:j*0.1, rx:0, sh:1}, {x, y:0.46, z:L/2+0.3, sx:0.16, sy:0.1, sz:0.02, c:C('#cbb183'), ry:j*0.3, rz:j*0.1, rx:0, sh:1}); }
    for(let r=0;r<rows;r++){
      const x = -(W-1.3)/2+r*gap;
      bx(x, 0.13, 0, crop === 'beans' ? 0.7 : 0.46, 0.1, L+0.3, r%2 ? SOIL : SOIL_D, 0, (rnd()-.5)*0.02);      // furrow ridge
      for(let i=0;i<5;i++) bl(x+(rnd()-.5)*0.3, 0.19, (rnd()-.5)*L, 0.14+rnd()*0.1, 0.09, 0.14+rnd()*0.1, SOIL_D);      // clods
      if(crop === 'beans'){                                                      // A-frame trellis: the poles stay up all year
        const POLE = C('#9a8566');
        for(let z=-L/2;z<=L/2+0.01;z+=L/7){
          for(const sd of [1,-1]){
            bx(x-sd*0.19, 0.97, z, 0.05, 1.98, 0.05, POLE, 0, sd*-0.19+(rnd()-.5)*0.03);
            const m0 = from();
            if(stage === 2) for(let k=0;k<6;k++){ const t = 0.1+k*0.16+rnd()*0.05; bl(x-sd*0.38*(1-t), 0.15+1.85*t, z+(rnd()-.5)*0.25, 0.3+rnd()*0.16, 0.26+rnd()*0.12, 0.3+rnd()*0.16, pick(GREEN));
              if(rnd() < 0.45) bd(x-sd*0.38*(1-t)-sd*0.1, 0.15+1.85*t, z+(rnd()-.5)*0.2, 0.7, 0.16+rnd()*0.06, C('#3f7a30'), Math.PI, 0, 0); }      // hanging pods
            if(stage === 2) plant(m0, 'beans', x-sd*0.5, z);
            if(stage === 1){ bl(x-sd*0.36, 0.26*up, z, 0.16*up, 0.14*up*up, 0.16*up, pick(PALE)); bd(x-sd*0.36, 0.18, z+0.08, 0.8*up, 0.14*up, pick(PALE), 0.3, rnd()*6, 0); }
          }
        }
        bx(x, 1.93, 0, 0.05, 0.05, L+0.3, POLE, 0);
        continue;
      }
      const kind = crop === 'corn' ? 'corn' : ['cabbage', 'carrot', 'lettuce', 'pumpkin', 'onion', 'cabbage'][r];
      const step = kind === 'pumpkin' ? 1.15 : kind === 'cabbage' ? 0.62 : kind === 'corn' ? 0.46 : 0.42;
      for(let z=-L/2;z<=L/2+0.01;z+=step){
        const px = x+(rnd()-.5)*0.08, pz = z+(rnd()-.5)*0.1;
        if(stage === 0) continue;
        if(stage === 1){ for(let k=0;k<2;k++) bd(px+(rnd()-.5)*0.06, 0.17, pz+(rnd()-.5)*0.06, 0.7*up, (0.1+rnd()*0.08)*up, pick(PALE), (rnd()-.5)*0.6, rnd()*6, 0); continue; }
        const m0 = from();
        if(kind === 'corn'){
          const h = 1.6+rnd()*0.5; bx(px, 0.15+h/2, pz, 0.045, h, 0.045, C('#7fa24a'), rnd()*3, (rnd()-.5)*0.06);
          for(let k=0;k<5;k++) bd(px, 0.4+k*h*0.17, pz, 2.4, 0.5+rnd()*0.3, pick(GREEN), 0.95+rnd()*0.35, rnd()*6.28, 0);      // arching leaves
          bx(px+0.06, 0.15+h*0.55, pz, 0.08, 0.24, 0.08, C('#e2c24a'), rnd()*6, 0.35);                                   // the ear
          bd(px, 0.15+h, pz, 1.3, 0.3, C('#cdb878'), 0, 0, 0);                                                           // tassel
        } else if(kind === 'cabbage'){ bl(px, 0.3, pz, 0.46, 0.3, 0.46, C('#3f7a3c')); bl(px, 0.34, pz, 0.28, 0.24, 0.28, C('#8fbf6a')); }
        else if(kind === 'lettuce'){ bl(px, 0.26, pz, 0.34, 0.2, 0.34, pick(PALE)); bl(px+0.05, 0.3, pz, 0.2, 0.16, 0.2, C('#b5d874')); }
        else if(kind === 'carrot'){ for(let k=0;k<4;k++) bd(px, 0.17, pz, 1.1, 0.26+rnd()*0.1, C('#5fa23c'), 0.35+rnd()*0.4, rnd()*6.28, 0); }
        else if(kind === 'onion'){ for(let k=0;k<3;k++) bd(px+(rnd()-.5)*0.05, 0.17, pz, 0.8, 0.32+rnd()*0.1, C('#6f9f6a'), (rnd()-.5)*0.25, rnd()*6, 0); }
        else { bl(px, 0.32, pz, 0.4, 0.3, 0.4, C('#d9782a')); for(let k=0;k<3;k++) bl(px+(rnd()-.5)*0.8, 0.22, pz+(rnd()-.5)*0.7, 0.42, 0.07, 0.36, pick(GREEN)); }   // pumpkin and its leaves
        plant(m0, kind, px, pz);
      }
    }
    const post = (x, z) => bx(x, 0.4, z, 0.1, 0.92+rnd()*0.08, 0.1, pick(RAIL), rnd()*0.3, (rnd()-.5)*0.07, (rnd()-.5)*0.07);
    const rails = (x0, z0, x1, z1) => { const len = Math.hypot(x1-x0, z1-z0), ry = Math.atan2(-(z1-z0), x1-x0);
      for(const y of [0.34, 0.68]) bx((x0+x1)/2, y+(rnd()-.5)*0.04, (z0+z1)/2, len+0.06, 0.085, 0.05, pick(RAIL), ry, (rnd()-.5)*0.03); };
    const run = (x0, z0, x1, z1, skipA, skipB) => {                              // a fence side, optionally leaving a gateway
      const len = Math.hypot(x1-x0, z1-z0), n = Math.round(len/1.4);
      for(let i=0;i<=n;i++){ const t = i/n, d = t*len; if(skipA !== undefined && d > skipA+0.05 && d < skipB-0.05) continue; post(x0+(x1-x0)*t, z0+(z1-z0)*t); }
      for(let i=0;i<n;i++){ const a = i/n, b = (i+1)/n, m = (a+b)/2*len; if(skipA !== undefined && m > skipA && m < skipB) continue; rails(x0+(x1-x0)*a, z0+(z1-z0)*a, x0+(x1-x0)*b, z0+(z1-z0)*b); }
    };
    run(-hx, hz, hx, hz, hx-0.7, hx+0.7); run(hx, hz, hx, -hz); run(hx, -hz, -hx, -hz); run(-hx, -hz, -hx, hz);
    for(const sx of [1,-1]) post(sx*0.7, hz);                                    // gate posts and a gate left ajar
    const ga = 0.5, gx = -0.7+Math.cos(ga)*0.62, gz = hz+Math.sin(ga)*0.62;
    for(const y of [0.3, 0.66]) bx(gx, y, gz, 1.24, 0.08, 0.05, RAIL[2], -ga);
    bx(gx, 0.48, gz, 1.3, 0.06, 0.04, RAIL[0], -ga, 0.3);
    const d = new THREE.Object3D(), t = new THREE.Color();
    const emit = (list, geo, mat, shadow) => {
      if(!list.length) return;
      const m = new THREE.InstancedMesh(geo, mat, list.length);
      list.forEach((q, i) => { d.position.set(q.x, q.y, q.z); d.rotation.set(q.rx, q.ry, q.rz, 'YXZ'); d.scale.set(q.sx, q.sy, q.sz); d.updateMatrix(); m.setMatrixAt(i, d.matrix); t.copy(q.c).multiplyScalar(q.sh); m.setColorAt(i, t); });
      m.castShadow = shadow; m.receiveShadow = true; G.add(m);
    };
    emit(boxes, UNIT_BOX, boardMat, true); emit(blobs, crowns.geometry, pBush.material, true); emit(blades, bladeGeo, tBlades.material, false);
    return G;
  }
  // ---- the same model behind the library's three functions
  const SIZES = {vegetables:['low', 2], corn:['corn', 2], beans:['beans', 2], sprouts:['low', 1], soil:['low', 0]}, cache = {};
  const geoOf = (seed, name) => { const k = seed+':'+name; if(!cache[k]){ const g = cache[k] = ((seed, [crop, stage]) => bake(buildGarden(crop, stage, seed, null, 1, 1)))(seed, SIZES[name] === undefined ? SIZES['vegetables'] : SIZES[name]); g.userData.shared = true; } return cache[k]; };
  const geos = () => geos.all || (geos.all = {body:geoOf(1, 'vegetables')});
  const build = seed => { const g = new THREE.Group(), body = new THREE.Mesh(geoOf(seed || 1, 'vegetables'), chickMat); body.castShadow = true; g.add(body); return {g, body, seed:seed || 1}; };
  const pose = (m, name) => { m.body.geometry = geoOf(m.seed, name); };
  return {geos, build, pose};
})();
function gardenPatchGeos(...a){ return GARDENPATCH.geos(...a); }
function buildGardenPatch(seed){ return GARDENPATCH.build(seed); }
function poseGardenPatch(m, pose, t, dt){ GARDENPATCH.pose(m, pose, t, dt); }
