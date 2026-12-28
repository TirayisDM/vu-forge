// ===== MODEL: handLights =====
// The torch and the lantern people carry after dark. Size: 0.5 m tall. Meshes: 2.
// Pivots: g (on the ground), lamp (the fist), glow (the flame or glass).
// Poses: torch, lantern. (the light itself is up to the page: LAMPS has its colour, reach and place)
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const HANDLIGHTS = (() => {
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
  const tidy = (...roots) => { for(const r of roots) r.traverse(o => { if(!o.isMesh) return; if(o.material !== chickMat){ const kids = o.children.slice(), up = o.parent; if(up) up.remove(o); const p = [o.position.clone(), o.quaternion.clone(), o.scale.clone()], seen = o.visible; o.position.set(0, 0, 0); o.quaternion.set(0, 0, 0, 1); o.scale.set(1, 1, 1); o.visible = true; o.updateMatrixWorld(true); o.geometry = bake(o, kids); o.material = chickMat; o.position.copy(p[0]); o.quaternion.copy(p[1]); o.scale.copy(p[2]); o.visible = seen; if(up) up.add(o); } o.castShadow = true; }); };
  // ---- from the game, word for word
  let guardGeo = null;
  function guardGeos(){
    if(guardGeo) return guardGeo;
    const S = a => a.map(col), RED = S(['#b8242a', '#ad2228', '#c22a2f']), GOLD = S(['#e8b93a', '#dcae34']), HOSE = S(['#3d4350', '#373c48']), BOOT = S(['#4a3222', '#432d1f', '#513726']), SKIN = S(['#d9a57e', '#d09c76']),
          STEEL = S(['#9aa0a6', '#8d9399', '#a7adb3']), LEATHER = S(['#3a2a1e']), HAIR = S(['#4b3626']);
    const rr = mulberry(1402);
    const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
    const merge = parts => {
      const pos = [], cl = [];
      for(const [g0, m, set] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const P = g.attributes.position;
        for(let i=0;i<P.count;i+=3){ const c = set[(rr()*set.length)|0]; for(let k=0;k<3;k++){ pos.push(P.getX(i+k), P.getY(i+k), P.getZ(i+k)); cl.push(c.r, c.g, c.b); } }
        g.dispose(); if(g !== g0) g0.dispose(); }
      const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
      out.computeVertexNormals(); out.userData.shared = true; return out;
    };
    const box = (a, b, c) => new THREE.BoxGeometry(a, b, c), ico = (r, d) => new THREE.IcosahedronGeometry(r, d), cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n);
    const leg = [[box(0.15, 0.52, 0.17), M4(0, -0.26, 0), HOSE], [box(0.165, 0.4, 0.19), M4(0, -0.69, 0), BOOT], [box(0.165, 0.1, 0.29), M4(0, -0.87, 0.05), BOOT], [box(0.175, 0.045, 0.2), M4(0, -0.5, 0), LEATHER]];   // boots to mid-shin, with a turned cuff
    return guardGeo = {
      // origin on the ground between the feet; facing +z, so his left is +x
      torso: merge([[box(0.42, 0.56, 0.25), M4(0, 1.2, 0), RED], [box(0.44, 0.22, 0.27), M4(0, 0.86, 0), RED], [box(0.435, 0.09, 0.262), M4(0, 1.27, 0), GOLD], [box(0.45, 0.035, 0.275), M4(0, 0.765, 0), GOLD],
                    [box(0.455, 0.06, 0.28), M4(0, 0.97, 0), LEATHER], [box(0.07, 0.07, 0.03), M4(0, 0.97, 0.145), GOLD],
                    [cyl(0.065, 0.075, 0.1, 6), M4(0, 1.52, 0), SKIN], [ico(0.115, 1), M4(0, 1.645, 0.005, 0, 0, 0, 0.92, 1.05, 1), SKIN], [box(0.2, 0.06, 0.12), M4(0, 1.6, -0.065), HAIR],
                    // the helm: a steel cap with a brim and a nasal bar
                    [new THREE.SphereGeometry(0.135, 8, 5, 0, Math.PI*2, 0, Math.PI/2), M4(0, 1.69, 0, 0, 0, 0, 1, 1.05, 1.05), STEEL], [cyl(0.175, 0.185, 0.022, 10), M4(0, 1.695, 0), STEEL], [box(0.028, 0.11, 0.02), M4(0, 1.655, 0.128), STEEL],
                    // short sword in its scabbard on the right hip, clear of the shield
                    [box(0.055, 0.52, 0.035), M4(-0.25, 0.72, -0.075, 0.42), LEATHER], [box(0.06, 0.05, 0.04), M4(-0.25, 0.49, -0.178, 0.42), STEEL]]),
      // the hilt showing above the scabbard while the sword is sheathed
      hilt: merge([[box(0.038, 0.13, 0.038), M4(-0.25, 1.005, 0.05, 0.42), LEATHER], [box(0.05, 0.03, 0.16), M4(-0.25, 0.948, 0.024, 0.42), GOLD], [ico(0.03, 0), M4(-0.25, 1.075, 0.08), GOLD]]),
      // the drawn sword, in the sword hand: origin at the shoulder, the blade standing out from the fist
      sword: merge([[box(0.045, 0.014, 0.56), M4(0, -0.56, 0.36), STEEL], [box(0.03, 0.01, 0.1), M4(0, -0.56, 0.68, 0, 0, 0, 0.6, 1, 1), STEEL], [box(0.16, 0.032, 0.032), M4(0, -0.56, 0.075), GOLD], [ico(0.03, 0), M4(0, -0.56, -0.075), GOLD]]),
      leg: merge(leg),
      armR: merge([[box(0.125, 0.5, 0.135), M4(0, -0.25, 0), RED], [box(0.135, 0.05, 0.145), M4(0, -0.47, 0), GOLD], [box(0.09, 0.1, 0.1), M4(0, -0.55, 0), SKIN]]),
      // the shield arm: round shield in the flag's colours, boss and rim in steel
      armL: merge([[box(0.125, 0.5, 0.135), M4(0, -0.25, 0), RED], [box(0.135, 0.05, 0.145), M4(0, -0.47, 0), GOLD], [box(0.09, 0.1, 0.1), M4(0, -0.55, 0), SKIN]]),
      // the same shield slung on his back for the night, when the left hand carries a light
      shieldB: merge([[cyl(0.31, 0.31, 0.035, 14), M4(0, 1.2, -0.16, Math.PI/2), RED], [cyl(0.325, 0.325, 0.02, 14), M4(0, 1.2, -0.15, Math.PI/2), STEEL], [box(0.6, 0.085, 0.012), M4(0, 1.2, -0.182), GOLD], [box(0.085, 0.6, 0.012), M4(0, 1.2, -0.182), GOLD],
                      [ico(0.06, 1), M4(0, 1.2, -0.183, 0, 0, 0, 1, 1, 0.6), STEEL], [box(0.05, 0.5, 0.02), M4(0.07, 1.25, 0.132, 0, 0, 0.75), LEATHER]]),
      // a torch and a lantern, origin at the fist: the torch stands up from it, the lantern hangs below
      torch: merge([[cyl(0.02, 0.026, 0.5, 6), M4(0, 0.12, 0), BOOT], [cyl(0.05, 0.036, 0.11, 7), M4(0, 0.4, 0), LEATHER]]),
      flame: new THREE.IcosahedronGeometry(0.07, 1),
      lantern: merge([[box(0.02, 0.1, 0.02), M4(0, -0.06, 0), STEEL], [cyl(0.02, 0.085, 0.05, 4), M4(0, -0.125, 0, 0, Math.PI/4), LEATHER], [box(0.125, 0.022, 0.125), M4(0, -0.155, 0), LEATHER], [box(0.125, 0.03, 0.125), M4(0, -0.345, 0), LEATHER],
                      [box(0.018, 0.18, 0.018), M4(0.054, -0.25, 0.054), LEATHER], [box(0.018, 0.18, 0.018), M4(-0.054, -0.25, 0.054), LEATHER], [box(0.018, 0.18, 0.018), M4(0.054, -0.25, -0.054), LEATHER], [box(0.018, 0.18, 0.018), M4(-0.054, -0.25, -0.054), LEATHER]]),
      glass: new THREE.BoxGeometry(0.09, 0.17, 0.09),
      shield: merge([[cyl(0.31, 0.31, 0.035, 14), M4(0.095, -0.36, 0.02, 0, 0, Math.PI/2), RED], [cyl(0.325, 0.325, 0.02, 14), M4(0.085, -0.36, 0.02, 0, 0, Math.PI/2), STEEL],
                   [box(0.012, 0.6, 0.085), M4(0.117, -0.36, 0.02), GOLD], [box(0.012, 0.085, 0.6), M4(0.117, -0.36, 0.02), GOLD], [ico(0.06, 1), M4(0.118, -0.36, 0.02, 0, 0, 0, 0.6, 1, 1), STEEL]])
    };
  }
  const LAMPS = {torch:{hex:'#ffab45', reach:9.144, power:2.3, arm:-1.1, at:[0, 0.56, 0.05]}, lantern:{hex:'#fff0d8', reach:12.192, power:2.0, arm:-1.45, at:[0, 0.2, 0.08]}};
  const flameMat = new THREE.MeshBasicMaterial({color:new THREE.Color(1.0, 0.62, 0.16), fog:false});
  const glassMat = new THREE.MeshBasicMaterial({color:new THREE.Color(1.0, 0.95, 0.82), fog:false});
  function personLampMesh(c, armL){                                                 // the torch or lantern itself, hung on the left fist
    const geo = guardGeos(), lamp = new THREE.Group(), t = c.light === 'torch';
    lamp.position.set(0, -0.56, 0.03); lamp.visible = false; armL.add(lamp);
    const body = new THREE.Mesh(t ? geo.torch : geo.lantern, chickMat), glow = new THREE.Mesh(t ? geo.flame : geo.glass, t ? flameMat : glassMat);
    glow.position.set(0, t ? 0.5 : -0.25, 0); if(t) glow.scale.set(0.8, 1.5, 0.8); lamp.add(body, glow); c.lamp = lamp; c.glow = glow;
  }
  // ---- the same model behind the library's three functions
  const geos = () => { const G = guardGeos(); return geos.all || (geos.all = {torch:G.torch, lantern:G.lantern, flame:tone(G.flame, flameMat), glass:tone(G.glass, glassMat)}); };
  const tone = (geo, mat) => bake(new THREE.Mesh(geo, mat));
  const build = seed => { const g = new THREE.Group(), kinds = {}; for(const light of ['torch', 'lantern']){ const c = {light}, arm = new THREE.Group(); personLampMesh(c, arm); c.lamp.visible = true; arm.position.y = light === 'torch' ? 0.75 : 1.05; g.add(arm); kinds[light] = c; arm.visible = light === 'torch'; c.arm = arm; } tidy(g); return {g, kinds, seed:seed || 1, lights:LAMPS}; };
  const pose = (m, name, t) => { for(const k in m.kinds) m.kinds[k].arm.visible = k === name; if(name === 'torch'){ const now = t*1000, f = 1+0.14*Math.sin(now*0.021+m.seed)+0.1*Math.sin(now*0.037+m.seed*1.7); m.kinds.torch.arm.children[0].children.forEach(o => { if(o.geometry !== guardGeos().torch) o.scale.set(0.8*f, 1.5*(2-f), 0.8*f); }); } };
  return {geos, build, pose};
})();
function handLightsGeos(...a){ return HANDLIGHTS.geos(...a); }
function buildHandLights(seed){ return HANDLIGHTS.build(seed); }
function poseHandLights(m, pose, t, dt){ HANDLIGHTS.pose(m, pose, t, dt); }
