// ===== MODEL: carter =====
// A carter with a two-wheeled handcart that carries one block or thirty field stones. Size: 1.8 m tall. Meshes: 12 or so, plus a lantern after dark.
// Pivots: g (at the feet), up (hips: bend and twist), armL and armR (shoulders), legL and legR (hips), lamp (in the left fist), cart.g (axle, on the ground), cart.tilt, cart.wl and cart.wr.
// Poses: stand, walk, wave, pull, haul, load, night. (night: lantern lit; seeds divisible by three carry a torch)
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const CARTER = (() => {
  const scene = {add(){}, remove(){}};
  const walkH = () => 0;
  const tidyName = () => '';
  const buildSodCutter = null, buildDigger = null, buildMason = null, buildCarpenter = null, buildBlacksmith = null, buildUntgaroth = null, buildNyook = null, buildUntgar = null, buildForge = null, UNTGAR = null, ungRole = null, smithyOf = null, wagonMake = null, SMITH = null, WAGON = null, barrowMove = null, digsOf = null, crewOf = null, sodCartMake = null, minersOf = null, smithPose = null, raisePose = null, digPose = null, sodPose = null, SOD = null;                      // parts of the game this model does not use
  const SKY = {on:false, elev:1}, villagers = [], people = [], works = [], roadworks = [], houses = [], villMarks = () => {}, ownsFrom = () => '', houseDoor = () => ({x:0, z:0, yaw:0}), cellOf = () => 0, T = [0], D = [0];
  const cartMove = c => { const K = c.cart; K.x = 0; K.z = -CART.hitch; K.y = 0; K.yaw = 0; K.pitch = K.held ? 0 : 0.2; cartDraw(c); };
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
  const lerp = (a,b,t) => a+(b-a)*t;
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  const SLOPE = {flat:5, gentle:12, hilly:21, steep:35, cart:27, names:['Flat', 'Gentle', 'Hilly', 'Steep', 'Cliff'],
    who:['anyone may go here', 'anyone may go here', 'anyone may go here, and it is as steep as sheep, cows and horses will go', 'people on foot, dogs and goats only: too steep for sheep, cows and horses, and a cart will climb no hillside over 27\u00b0', 'goats only']};
  const PIT = {r:7.62, step:3.048, steps:3, wall:0.6, ledge:0.5, ramp:1.8, flat:0.3, even:6.1, per:50, secs:120, crew:4, stones:10, lode:10, rim:8.5};
  const STYLES = {
    field:   {ch:0.30, len:[0.42,0.86], depth:0.62, cap:'upright', palette:['#9a968c','#8b8a84','#a8a191','#7f7c74','#b3ab9a','#8f8676']},
    slate:   {ch:0.17, len:[0.55,1.25], depth:0.58, cap:'flat',    palette:['#5f6a72','#566068','#6d7880','#4c555d','#7a858c']},
    // mix = each stone's size as a multiple of a fieldstone (0.30 m course, 0.42-0.86 m long, 0.62 m deep)
    boulder: {ch:0.36, len:[0.42,0.86], depth:0.62, cap:'none', mix:[1.0,1.5],   palette:['#a79e8c','#8e8778','#b8ae9a','#7d7769','#9b917e']},
    huge:    {ch:0.88, len:[0.42,0.86], depth:0.62, cap:'none', mix:[2.85,3.15], palette:['#9c9688','#878175','#aca594','#757064','#918a7b']}
  };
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
  function personLamp(c, dt, now, s1){
    const dark = SKY.on && SKY.elev < 0.05, lu = c.lampUp += ((dark ? 1 : 0)-c.lampUp)*Math.min(1, dt*3), lit = lu > 0.5, lk = LAMPS[c.light];
    c.lamp.visible = c.lampOn = lit; if(c.shield){ c.shieldB.visible = lit; c.shield.visible = !lit; } c.armL.castShadow = !lit;      // the arm under the light would throw a shadow over everything
    if(lu > 0.01){
      const A = c.armL.rotation; A.set(lerp(A.x, lk.arm+s1*0.03, lu), lerp(A.y, 0, lu), lerp(A.z, 0, lu)); c.armL.position.z = lerp(c.armL.position.z, 0, lu);
      c.lamp.rotation.x = -A.x-(c.up.rotation.x || 0);                               // the light stays upright however the arm is held
      if(c.light === 'torch'){ const f = 1+0.14*Math.sin(now*0.021+c.seed)+0.1*Math.sin(now*0.037+c.seed*1.7); c.glow.scale.set(0.8*f, 1.5*(2-f), 0.8*f); }
    }
  }
  function personLampMesh(c, armL){                                                 // the torch or lantern itself, hung on the left fist
    const geo = guardGeos(), lamp = new THREE.Group(), t = c.light === 'torch';
    lamp.position.set(0, -0.56, 0.03); lamp.visible = false; armL.add(lamp);
    const body = new THREE.Mesh(t ? geo.torch : geo.lantern, chickMat), glow = new THREE.Mesh(t ? geo.flame : geo.glass, t ? flameMat : glassMat);
    glow.position.set(0, t ? 0.5 : -0.25, 0); if(t) glow.scale.set(0.8, 1.5, 0.8); lamp.add(body, glow); c.lamp = lamp; c.glow = glow;
  }
  const dustMatProto = new THREE.MeshBasicMaterial({color:new THREE.Color(0.66, 0.58, 0.45), transparent:true, opacity:0, depthWrite:false});
  let dustG = null;
  function dustGeo(){ if(!dustG){ dustG = new THREE.IcosahedronGeometry(0.34, 1); dustG.userData.shared = true; } return dustG; }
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
  const CART = {empty:1.25, loaded:0.8, hitch:1.35, secs:4, hill:2, ease:0.38, over:30, step:0.14, turn:1, look:1, swing:2.4, ride:0.3, steep:SLOPE.cart};
  function cartMake(c){
    const geo = villagerGeos(), g = new THREE.Group(), tilt = new THREE.Group(), mk = (ge, x, y, z, parent) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.position.set(x, y, z); parent.add(m); return m; };
    tilt.position.y = 0.45; g.add(tilt); mk(geo.cart, 0, 0, 0, tilt);
    const block = mk(boulderGeo(c.seed), 0, 0.36, 0.02, tilt), wl = mk(geo.wheel, 0.47, 0.45, 0, g), wr = mk(geo.wheel, -0.47, 0.45, 0, g), loose = mk(looseGeo(), 0, 0, 0, tilt);
    const d = houseDoor(c.home), yaw = d.yaw, x = d.x+Math.cos(yaw)*1.5, z = d.z-Math.sin(yaw)*1.5;                  // beside his door, shafts pointing out
    g.userData.guard = c; scene.add(g);
    c.cart = {g, tilt, block, loose, wl, wr, x, z, y:walkH(x, z), yaw, pitch:0.2, roll:0, held:false, trail:[], spin:0, about:false, ty:0};
    cartDraw(c);
  }
  function cartDraw(c){
    const K = c.cart; K.g.position.set(K.x, K.y, K.z); K.g.rotation.y = K.yaw; K.tilt.rotation.x = K.pitch; K.wl.rotation.x = K.wr.rotation.x = K.roll; if(K.rolls) K.rolls.forEach((m, i) => { m.visible = i < c.load; }); else { K.block.visible = !!c.load; K.loose.visible = c.loose > 0; K.loose.scale.y = 0.55+0.45*c.loose/DIG.cart; }      // a carter's block, or a sod cutter's rolls
  }
  const DIGGER = {cache:{}};
  let lumpGeos = null;
  function lumpGeo(k){
    if(!lumpGeos) lumpGeos = [0, 1, 2, 3, 4].map(n => { const rr = mulberry(6100+n*41), g = new THREE.IcosahedronGeometry(1, 0).toNonIndexed(), P = g.attributes.position, seen = new Map();
      for(let i=0;i<P.count;i++){ const key = P.getX(i).toFixed(2)+','+P.getY(i).toFixed(2)+','+P.getZ(i).toFixed(2); let f = seen.get(key); if(!f){ f = 0.78+rr()*0.36; seen.set(key, f); } P.setXYZ(i, P.getX(i)*f*1.12, P.getY(i)*f*0.8, P.getZ(i)*f); } return g; });
    return lumpGeos[((k%5)+5)%5];
  }
  function lumps(list, rr, set){
    const pos = [], cl = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3(), PAL = set || STYLES.field.palette.map(col);
    for(const [x, y, z, r, flat] of list){
      const P = lumpGeo((rr()*5)|0).attributes.position, c = PAL[(rr()*PAL.length)|0], sh = 0.9+rr()*0.16; e.set((rr()-.5)*0.7, rr()*6.283, (rr()-.5)*0.7); m4.compose(v.set(x, y, z), q.setFromEuler(e), s.set(r, r*(flat || 1), r));
      for(let i=0;i<P.count;i++){ v.fromBufferAttribute(P, i).applyMatrix4(m4); pos.push(v.x, v.y, v.z); const t = sh*(0.93+((i/3|0)*7%5)*0.03); cl.push(c.r*t, c.g*t, c.b*t); }
    }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); out.computeVertexNormals(); return out;
  }
  function armfulGeo(){
    if(!DIGGER.armful){ DIGGER.armful = lumps([[-0.13, -0.05, 0, 0.13], [0.13, -0.04, 0.02, 0.135], [0, -0.06, 0.12, 0.11], [0.01, 0.09, -0.01, 0.135], [-0.17, 0.08, 0.07, 0.085], [0.17, 0.1, 0.05, 0.08]], mulberry(611)); DIGGER.armful.userData.shared = true; }
    return DIGGER.armful;
  }
  const LACK = {lumberjack:{a:'a lumberjack', say:'Nobody is felling trees'}, digger:{a:'a digger', say:'Nobody is digging stone'}, carter:{a:'a carter', say:'Nobody is carting stone'}, sodcutter:{a:'a sod cutter', say:'Nobody is cutting sod'}, mason:{a:'a mason', say:'There is no mason'}, carpenter:{a:'a carpenter', say:'There is no carpenter'}};
  const DIG = {secs:100, strips:4, crew:4, cart:30, lift:12, reach:0.88, pips:120, look:1.5, lane:1.65};
  function looseGeo(){ if(!DIGGER.cartful){ const rr = mulberry(733), L = []; for(let i=0;i<20;i++) L.push([((i%4)-1.5)*0.17+(rr()-.5)*0.05, 0.2+(i > 11 ? 0.15 : 0)+rr()*0.03, (((i%12)/4|0)-1)*0.26+(i > 11 ? 0.1 : 0)+(rr()-.5)*0.06, 0.115+rr()*0.04]); DIGGER.cartful = lumps(L, rr); DIGGER.cartful.userData.shared = true; } return DIGGER.cartful; }
  const FISHER = {reach:3, bite:[60, 180], land:0.7, basket:5, rest:20, look:2, cast:2.2, strike:10, take:0.45, lift:1.6, apart:1.5, tries:8, spread:2, slow:10};
  const _fishTip = new THREE.Vector3();
  let floatGeo = null;
  let lineGeo = null;
  let floatMat = null;
  let lineMat = null;
  function fisherRig(c){                                                            // the float and the line: in the meadow, not on him, because one end is on the water
    if(!floatGeo){
      floatGeo = new THREE.SphereGeometry(0.055, 8, 6); floatGeo.userData.shared = true;
      lineGeo = new THREE.BoxGeometry(0.007, 0.007, 1); lineGeo.translate(0, 0, 0.5); lineGeo.userData.shared = true;
      floatMat = new THREE.MeshBasicMaterial({color:0xd2452c}); lineMat = new THREE.MeshBasicMaterial({color:0x2c2c2a});
    }
    const fl = new THREE.Mesh(floatGeo, floatMat), ln = new THREE.Mesh(lineGeo, lineMat);
    for(const m of [fl, ln]){ m.visible = false; m.raycast = () => {}; m.frustumCulled = false; scene.add(m); }
    c.rig = {fl, ln};
  }
  function colourGeo(g, set, rr, part){ const C = g.attributes.color; for(let i=0;i<C.count;i+=3) if(rr() < part){ const c = set[(rr()*set.length)|0]; for(let k=0;k<3;k++) C.setXYZ(i+k, c.r, c.g, c.b); } return g; }
  let oreG = null;
  function oreBall(){ if(!oreG){ oreG = colourGeo(lumps([[0, 0, 0, 0.13], [0.11, -0.04, 0.02, 0.09], [-0.1, -0.03, 0.03, 0.1]], mulberry(612)), [col('#4a4642')], mulberry(613), 1); oreG.userData.shared = true; } return oreG; }
  const HUNT = {quiver:20, breaks:0.15, best:9.144, worst:18.288, cap:0.98, far:0.02, step:0.15,
                draw:2.2, notice:45.72, give:60, creep:0.7, look:1.5, unseen:0.25, patience:12,
                snap:0.8, cover:1.2, wide:7};
  let villGeo = null;
  function villagerGeos(){
    if(villGeo) return villGeo;
    const S = a => a.map(col), SHIRT = S(['#7a5a3c', '#70523a', '#846243']), TROU = S(['#7d7f82', '#737578', '#87898c']), SHOE = S(['#3d2c20', '#35261c']), SKIN = S(['#d9a57e', '#d09c76']), HAIR = S(['#4a3524', '#423020']), ROPE = S(['#b09a6c']);
    const SHIRT_RED = S(['#8f3b30', '#84352b', '#9a4236']);                            // the lumberjack's
    const LEATH = S(['#6a4a30', '#5e4129']), WOODH = S(['#8a6a45', '#7d5f3d']), IRON = S(['#5a5e63', '#666a70', '#4f5357']), PALE2 = S(['#d8cdb4', '#cabe9f']);
    const rr = mulberry(2207);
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
    return villGeo = {
      /* The hunter's bow: five short staves up a shallow arc, belly forward,
         held in the left fist where the pick sits in the right - the arm's own
         origin is 0.52 up the body and the hand hangs 0.56 below it, so a prop
         in the fist sits at y -0.56. The string runs tip to tip. And his arrow,
         which is not part of him: it stands in the turf where he shot, as its
         own mesh in the scene, until he walks over and picks it up. */
      bow: merge([0, 1, 2, 3, 4].map(i => { const t = (i-2)/2;
                    return [cyl(0.014, 0.014, 0.25, 5), M4(0, -0.56+t*0.48, 0.13+(1-t*t)*0.09, 0, 0, t*0.40), WOODH]; })
                 .concat([[cyl(0.004, 0.004, 0.98, 4), M4(0, -0.56, 0.115), ROPE]])),
      arrow: merge([[cyl(0.006, 0.006, 0.66, 5), M4(0, 0.33, 0), WOODH], [cyl(0.001, 0.011, 0.05, 5), M4(0, 0.025, 0, Math.PI), IRON],
                    [box(0.002, 0.09, 0.035), M4(0, 0.6, 0.014), PALE2], [box(0.03, 0.09, 0.002), M4(0, 0.6, 0), PALE2]]),
      // the miner's leather cap, and his pick: held in the right fist, the haft lying forward of the hand
      cap: merge([[new THREE.SphereGeometry(0.135, 8, 5, 0, Math.PI*2, 0, Math.PI*0.5), M4(0, 0.755, -0.008, 0, 0, 0, 1, 0.9, 1.06), LEATH], [box(0.2, 0.025, 0.09), M4(0, 0.762, 0.14, 0.15), LEATH]]),
      pick: merge([[cyl(0.02, 0.024, 0.86, 6), M4(0, -0.56, 0.3, Math.PI/2), WOODH], [box(0.05, 0.5, 0.055), M4(0, -0.56, 0.7), IRON], [box(0.035, 0.13, 0.04), M4(0, -0.27, 0.7, 0.25), IRON], [box(0.035, 0.13, 0.04), M4(0, -0.85, 0.7, -0.25), IRON]]),
      /* The fisher's pole, in his right hand and standing out ahead of it. An
         arm hanging straight holds it level like a lance; an arm raised
         forward tips it up. So it is carried with the arm well up, which puts
         it over his shoulder, and fished with the arm a little forward, which
         puts it out over the water at thirty degrees. */
      pole: merge([[cyl(0.008, 0.02, 2.6, 5), M4(0, -0.56, 1.15, Math.PI/2), WOODH]]),
      /* The shepherd's crook, in his right fist. He carries that arm a little
         forward (0.35 rad), so the crook is built leaning the other way by the
         same amount and stands upright in the world: its foot on the ground by
         his toe and its hook above his head, curling forward and down. */
      crook: (() => { const C = M4(0, -0.56, 0, 0.35), on = m => C.clone().multiply(m), parts = [[cyl(0.017, 0.021, 1.714, 6), on(M4(0, -0.057, 0)), WOODH]];
        let py = 0.8, pz = 0; for(let i=1;i<=6;i++){ const a = i*0.6, y = 0.8+0.085*Math.sin(a), z = 0.085-0.085*Math.cos(a), dy = y-py, dz = z-pz;
          parts.push([cyl(0.016, 0.017, Math.hypot(dy, dz)+0.012, 5), on(M4(0, (y+py)/2, (z+pz)/2, Math.atan2(dz, dy))), WOODH]); py = y; pz = z; }
        return merge(parts); })(),
      /* The carter's handcart. Its origin is the AXLE, and +z is the way it is
         pulled. A plank bed with low sides, two shafts rising to the hand, and
         a prop leg under the front so it stands near level when he lets go.
         The wheels are their own geometry: they turn, and the bed does not. */
      cart: merge([[box(0.78, 0.05, 1.0), M4(0, 0.1, 0.02), WOODH], [box(0.04, 0.2, 1.0), M4(0.39, 0.22, 0.02), WOODH], [box(0.04, 0.2, 1.0), M4(-0.39, 0.22, 0.02), WOODH],
                   [box(0.78, 0.2, 0.04), M4(0, 0.22, -0.48), WOODH], [box(0.78, 0.2, 0.04), M4(0, 0.22, 0.52), WOODH],
                   [cyl(0.022, 0.022, 1.04, 5), M4(0.33, 0.24, 1.0, Math.PI/2-0.273), WOODH], [cyl(0.022, 0.022, 1.04, 5), M4(-0.33, 0.24, 1.0, Math.PI/2-0.273), WOODH],
                   [box(0.05, 0.45, 0.05), M4(0, -0.12, 0.5), WOODH], [cyl(0.03, 0.03, 1.0, 6), M4(0, 0, 0, 0, 0, Math.PI/2), IRON]]),
      wheel: merge([[cyl(0.45, 0.45, 0.05, 16), M4(0, 0, 0, 0, 0, Math.PI/2), WOODH], [cyl(0.08, 0.08, 0.11, 8), M4(0, 0, 0, 0, 0, Math.PI/2), IRON],
                    [box(0.066, 0.86, 0.06), M4(0, 0, 0), LEATH], [box(0.066, 0.06, 0.86), M4(0, 0, 0), LEATH]]),
      // the upper body hangs from the hips (origin 0.92 m up), so he can bend to the plants; facing +z
      torso: merge([[box(0.41, 0.58, 0.24), M4(0, 0.28, 0), SHIRT], [box(0.43, 0.2, 0.26), M4(0, -0.06, 0), SHIRT], [box(0.44, 0.035, 0.265), M4(0, 0.04, 0), ROPE], [box(0.05, 0.12, 0.03), M4(0.08, -0.03, 0.14), ROPE],
                    [cyl(0.065, 0.075, 0.1, 6), M4(0, 0.6, 0), SKIN], [ico(0.115, 1), M4(0, 0.725, 0.005, 0, 0, 0, 0.92, 1.05, 1), SKIN],
                    [new THREE.SphereGeometry(0.125, 8, 5, 0, Math.PI*2, 0, Math.PI*0.52), M4(0, 0.74, -0.012, 0, 0, 0, 1, 0.95, 1.05), HAIR], [box(0.2, 0.08, 0.1), M4(0, 0.7, -0.075), HAIR],      // short hair
                    [box(0.17, 0.1, 0.07), M4(0, 0.655, 0.085), HAIR], [box(0.2, 0.09, 0.09), M4(0, 0.685, 0.045), HAIR], [box(0.11, 0.06, 0.06), M4(0, 0.6, 0.085), HAIR]]),                       // beard
      arm: merge([[box(0.12, 0.44, 0.13), M4(0, -0.22, 0), SHIRT], [box(0.105, 0.1, 0.11), M4(0, -0.48, 0), SKIN], [box(0.09, 0.09, 0.1), M4(0, -0.56, 0), SKIN]]),                              // sleeve to the forearm
      leg: merge([[box(0.155, 0.8, 0.175), M4(0, -0.4, 0), TROU], [box(0.165, 0.12, 0.3), M4(0, -0.86, 0.05), SHOE]]),                                                                             // long trousers, low shoes
      torsoRed: merge([[box(0.41, 0.58, 0.24), M4(0, 0.28, 0), SHIRT_RED], [box(0.43, 0.2, 0.26), M4(0, -0.06, 0), SHIRT_RED], [box(0.44, 0.035, 0.265), M4(0, 0.04, 0), ROPE], [box(0.05, 0.12, 0.03), M4(0.08, -0.03, 0.14), ROPE],
                    [cyl(0.065, 0.075, 0.1, 6), M4(0, 0.6, 0), SKIN], [ico(0.115, 1), M4(0, 0.725, 0.005, 0, 0, 0, 0.92, 1.05, 1), SKIN],
                    [new THREE.SphereGeometry(0.125, 8, 5, 0, Math.PI*2, 0, Math.PI*0.52), M4(0, 0.74, -0.012, 0, 0, 0, 1, 0.95, 1.05), HAIR], [box(0.2, 0.08, 0.1), M4(0, 0.7, -0.075), HAIR],
                    [box(0.17, 0.1, 0.07), M4(0, 0.655, 0.085), HAIR], [box(0.2, 0.09, 0.09), M4(0, 0.685, 0.045), HAIR], [box(0.11, 0.06, 0.06), M4(0, 0.6, 0.085), HAIR]]),
      armRed: merge([[box(0.12, 0.44, 0.13), M4(0, -0.22, 0), SHIRT_RED], [box(0.105, 0.1, 0.11), M4(0, -0.48, 0), SKIN], [box(0.09, 0.09, 0.1), M4(0, -0.56, 0), SKIN]]),
      // the lumberjack's felling axe: carried head-down in the right fist, the haft running on from the arm
      axe: merge([[cyl(0.018, 0.022, 0.8, 6), M4(0, -0.9, 0), WOODH], [box(0.2, 0.12, 0.03), M4(0.085, -1.22, 0), IRON], [box(0.06, 0.15, 0.022), M4(0.2, -1.22, 0), IRON], [box(0.05, 0.09, 0.045), M4(-0.02, -1.22, 0), IRON]])
    };
  }
  function addVillager(d){
    if(d.folk === 'nyook' || d.folk === 'untgar') d = Object.assign({}, d, {job:''});                        // a people, not a trade
    const geo = villagerGeos(); let g = new THREE.Group(), up = new THREE.Group();
    const mk = (ge, x, y, z, parent) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.position.set(x, y, z); parent.add(m); return m; };
    const red = d.job === 'lumberjack', sc = d.job === 'sodcutter' ? buildSodCutter((d.seed|0) || 1) : d.job === 'digger' || d.job === 'pathmaker' ? buildDigger((d.seed|0) || 1) : null, bm = d.job === 'mason' ? buildMason((d.seed|0) || 1) : d.job === 'carpenter' ? buildCarpenter((d.seed|0) || 1) : null, bs = d.job === 'blacksmith' ? buildBlacksmith((d.seed|0) || 1) : null, gar = d.folk === 'untgaroth' ? buildUntgaroth((d.seed|0) || 1) : null, nyk = d.folk === 'nyook' ? buildNyook((d.seed|0) || 1) : null, ung = d.folk === 'untgar' ? buildUntgar((d.seed|0) || 1, UNTGAR.ROLES.includes(d.role) ? d.role : ungRole(d.home, (d.seed|0) || 1)) : null;      // a sod cutter is a model of his own, with his own joints, and a digger has the same joints
    let armL, armR, legL, legR;
    if(gar){ g = gar.g; up = gar.torso; [armL, armR] = gar.arms; [legL, legR] = gar.legs; }                             // nor is an Unt'garoth a villager in other clothes
    else if(nyk){ g = nyk.g; up = nyk.torso; [armL, armR] = nyk.arms; [legL, legR] = nyk.legs; }
    else if(ung){ g = ung.g; up = ung.torso; [armL, armR] = ung.arms; [legL, legR] = ung.legs; }                             // nor an Unt'gar
    else if(sc){ g = sc.g; up = sc.up; [armL, armR] = sc.arms; [legL, legR] = sc.legs; }
    else if(bs){ g = bs.g; up = bs.up; [armL, armR] = bs.arms; [legL, legR] = bs.legs; }                           // and so is a blacksmith
    else if(bm){ g = bm.g; up = bm.up; [armL, armR] = bm.arms; [legL, legR] = bm.legs; }                           // and a mason and a carpenter are models of their own too
    else {
      up.position.y = 0.92; mk(red ? geo.torsoRed : geo.torso, 0, 0, 0, up); armL = mk(red ? geo.armRed : geo.arm, 0.27, 0.52, 0, up); armR = mk(red ? geo.armRed : geo.arm, -0.27, 0.52, 0, up); g.add(up);
      legL = mk(geo.leg, 0.105, 0.92, 0, g); legR = mk(geo.leg, -0.105, 0.92, 0, g);
    }
    const c = {vill:true, name:tidyName(d.name), owns:ownsFrom(d), folk:gar ? 'untgaroth' : nyk ? 'nyook' : ung ? 'untgar' : '', gar, nyk, ung, job:gar || nyk || ung ? '' : d.job === 'miner' ? 'miner' : d.job === 'hunter' ? 'hunter' : d.job === 'carter' ? 'carter' : d.job === 'fisher' ? 'fisher' : d.job === 'shepherd' ? 'shepherd' : d.job === 'lumberjack' ? 'lumberjack' : sc || bm || bs ? d.job : '', zone:d.zone || null, work:null, site:d.site || null, serve:null, told:d.site || null, load:0, loose:0, arm:null, from:null, ct:0, cart:null, dig:null, dg:0, st:0, dw:0, hid:false, sly:false, unseen:false, done:false, arrows:0, prey:null, look:0, home:d.home, garden:gar || ung ? null : d.garden || null, start:clamp(Math.round(+d.start) || 0, 0, 23), stop:clamp(Math.round(+d.stop) || 0, 0, 23), light:d.light === 'torch' ? 'torch' : 'lantern', seed:(d.seed|0) || 1,
               x:d.home.x, z:d.home.z, y:0, yaw:0, state:'off', t:0, v:0, ph:0, trips:0, clock:0, spot:null, task:null, ti:0, sub:'go', way:null, wi:0, navV:-1, best:1e9, bestT:0, goT:0, wv:0, bd:0,
               lampUp:0, lampOn:false, g, up, armL, armR, legL, legR, marks:null};
    c.rnd = mulberry(c.seed); personLampMesh(c, gar ? gar.sock.handL : nyk ? nyk.sock.handL : ung ? ung.sock.handL : armL);
    if(ung){ c.lamp.position.set(0, 0, 0); c.lamp.scale.setScalar(0.8/ung.scale); Object.assign(c, {with:null, lull:0, why:'', age:0, gv:-1}); }      // a light to fit a short arm
    if(nyk){ c.lamp.position.set(0, 0, 0); c.lamp.scale.setScalar(0.6/nyk.scale); Object.assign(c, {then:'look', with:null, eye:null, tune:0, heard:0, hearT:0, why:'', stump:null, bed:null, inb:false, row:null, lane:null, plot:null, shut:new Map(), age:0, held:0, pt:0, fled:false, gwhy:'', gv:-1}); }      // a small light, for a small hand
    if(gar){ c.lamp.position.set(0, 0, 0); c.lamp.scale.setScalar(1/gar.scale); Object.assign(c, {post:0, miss:0, onRing:false, pt:0, foe:null, lost:null, lostT:0, aim:null, aimT:0, gb:1e9, gbT:0, struck:false, lands:false, passing:false, leg:0, why:''}); }       // the light is as big as anyone's: it is he who is not
    if(c.job === 'hunter'){
      c.bow = mk(geo.bow, 0, 0, 0, armL);
      c.arrows = clamp(d.arrows == null ? HUNT.quiver : (d.arrows|0), 0, HUNT.quiver);
    }
    if(c.job === 'miner'){
      mk(geo.cap, 0, 0, 0, up); c.pick = mk(geo.pick, 0, 0, 0, armR);
      c.dust = new THREE.Group(); c.dust.position.set(0, 0, 0.72); c.dust.visible = false; g.add(c.dust);          // the cloud he raises where the pick falls
      c.pickB = mk(geo.pick, 0.3, 0.52, -0.2, up); c.pickB.rotation.set(0.1, Math.PI/2, 0.75); c.pickB.visible = false;                     // and the same pick slung across his back, when his arms are full
      c.hold = mk(armfulGeo(), 0, 0.3, 0.3, up); c.hold.visible = false; c.oreB = mk(oreBall(), 0, 0.42, 0.34, up); c.oreB.visible = false;
      c.work = d.work && works.indexOf(d.work) >= 0 && !d.zone && minersOf(d.work).length < PIT.crew ? d.work : null; Object.assign(c, {fetch:null, gt:0, lookT:0, why:'', sp:'', need:0, trT:0, trip:0, broke:false, cy:0});
      for(let i=0;i<16;i++){ const m = new THREE.Mesh(dustGeo(), dustMatProto.clone()); m.renderOrder = 4; m.userData.ph = i/16; m.userData.a = i*2.4; c.dust.add(m); }
    }
    if(c.job === 'carter'){ c.load = d.load ? 1 : 0; c.loose = c.load ? 0 : clamp(d.loose|0, 0, DIG.cart); c.why = ''; c.want = 0; c.park = null; cartMake(c); }       // a block, or up to thirty field stones
    if(bs){                                                                          // c.smithy is the smithy that is his, c.forge the forge yard that stands beside it, c.sw his work
      c.bs = bs; c.forge = buildForge(c.seed); c.forge.g.visible = false; c.forge.heat = SMITH.cold; scene.add(c.forge.g);
      c.sw = {sub:'', bt:0, path:null, tg:'', fx:0, fz:0, fy:0, iron:false, hot:false, heats:0, shovel:false, did:false, made:0, hits:0, fed:0, fuel:0, sp:'', why:'', lookT:0, leg:0, stock:d.iron === undefined || d.iron === null ? 1 : clamp(d.iron|0, 0, WAGON.days)};      // stock: the days of iron he has left. A smith who is new, or from before there were wagons, has a day's
      c.smithy = smithyOf(c); c.mine = null; c.orePt = null; wagonMake(c, d.load);
    }
    if(bm){                                                                          // c.at is the build site he is at, c.tim what timber is in his arms, c.bar where his barrow is
      c.bm = bm; Object.assign(c, {at:null, tim:'', bt:0, set:false, gt:0, lookT:0, why:'', sp:'', inp:false, slot:0, trip:0, bar:null});
      if(c.job === 'mason'){ const dr = houseDoor(d.home); c.bar = {x:dr.x+Math.cos(dr.yaw)*1.2, z:dr.z-Math.sin(dr.yaw)*1.2, yaw:dr.yaw, held:false, park:false}; scene.add(bm.barrow); barrowMove(c, 0); }
    }
    if(c.job === 'pathmaker'){
      c.sc = sc; c.road = d.road && roadworks.indexOf(d.road) >= 0 ? d.road : null;
      Object.assign(c, {made:0, lf:0, gt:0, lookT:0, why:'', sp:''});
    } else if(c.job === 'digger'){
      c.sc = sc; c.work = d.work && works.indexOf(d.work) >= 0 && digsOf(d.work).length < DIG.crew ? d.work : null;
      Object.assign(c, {patch:-1, col:-1, fetch:null, gt:0, lookT:0, why:'', sp:''});
    } else if(sc){
      c.sc = sc; c.work = d.work && works.indexOf(d.work) >= 0 && crewOf(d.work).length < SOD.crew ? d.work : null; c.load = clamp(d.load|0, 0, SOD.cart);
      Object.assign(c, {roll:null, patch:-1, col:-1, fetch:null, dest:null, want:0, hf:-1, park:null, then:'', gt:0, lookT:0, why:'', noSite:'', sp:'', stuckOn:false, spx:0, spz:0});
      sc.stuck = new THREE.Group(); scene.add(sc.stuck); sodCartMake(c);                 // where his spade stands when he leaves it in the turf
    }
    if(c.job === 'lumberjack'){ c.axe = mk(geo.axe, 0, 0, 0, armR); c.tree = null; c.cut = 0; c.lf = 0; c.ch = 0; c.why = ''; c.pickT = 0; c.noV = -1; c.noWay = new Set(); c.log = null; c.dest = null; c.haulT = 0; c.hwhy = ''; c.sub = 'go'; c.past = null; c.lane = null; c.noHV = -1; c.noHaul = new Set(); }
    if(c.job === 'shepherd'){ c.crook = mk(geo.crook, 0, 0, 0, armR); c.pas = null; c.hop = null; c.hops = 0; c.folded = false; c.plan = null; c.trail = null; c.side = -1; c.away = 0; c.why = ''; c.seek = 0; c.fr = 0; }
    if(c.job === 'fisher'){ c.load = clamp(d.load|0, 0, FISHER.basket); c.pole = mk(geo.pole, 0, 0, 0, armR); c.fs = null; c.fl = 0; c.bite = null; c.why = ''; c.pa = -1.3; c.fa = 0; fisherRig(c); }   // what is in his basket is saved with him, as the carter's block is                    // one block or none: it is in the cart, so it is saved with him
    c.took = !!d.took && (!!LACK[c.job] || c.job === 'pathmaker');                                               // a trade he took up himself in Villagers build, and lays down when there is no work for it
    g.visible = false; g.userData.guard = c; scene.add(g); villagers.push(c); people.push(c); villMarks(c); return c;
  }
  // ---- the same model behind the library's three functions
  const MOODS = {stand:{}, walk:{v:1.25}, run:{v:3.4, run:true}, wave:{waveT:1}, pick:{bendT:1}, night:{v:1.25, night:true}, dig:{digT:1}, carry:{v:1.0, arm:{n:3}}, sit:{sitT:1}, draw:{drawT:1, state:'aim'}, cast:{cast:true}, fish:{fishT:1, poleT:-0.55, state:'fish'}, strike:{fishT:2, poleT:-0.62, state:'strike'}, tend:{state:'tend'}, chop:{chopT:1}, pull:{v:1.25, held:true}, haul:{v:0.8, held:true, load:1}, load:{bendT:1, held:false, load:1, state:'load'}};
  const make = seed => { const home = {x:0, z:0, rot:0}, c = addVillager({job:'carter', home, seed:seed || 1, light:(seed || 1)%3 === 0 ? 'torch' : 'lantern'}); if(c.dust) while(c.dust.children.length) c.dust.remove(c.dust.children[0]); return c; };
  const geos = () => { const G = villagerGeos(), out = {}; for(const k in G) out[k] = G[k]; return geos.all || (geos.all = out); };
  const build = seed => { const c = make(seed); c.x = c.z = 0; c.g.visible = true; c.extra = [c.cart && c.cart.g, c.rig && c.rig.fl, c.rig && c.rig.ln].filter(Boolean); if(c.rig) c.fs = {fx:0, fz:3.6}; tidy(c.g, ...c.extra); pose(c, 'stand', 0, 0); return c; };
  function pose(c, name, t, dt){
    const now = t*1000, h = c.home, m = Object.assign({v:0, waveT:0, bendT:0, digT:0, sitT:0, drawT:0, poleT:-1.3, fishT:0, chopT:0, run:false}, MOODS[name] || {}), moving = m.v > 0;
    if(m.cast){ const u = t%1.4; m.poleT = u < 0.55 ? lerp(-1.3, -2.5, u/0.55) : u < 1 ? lerp(-2.5, -0.55, (u-0.55)/0.45) : -0.55; }
    let {waveT, bendT, digT, sitT, drawT, poleT, fishT, chopT, run} = m; SKY.on = !!m.night; SKY.elev = m.night ? -1 : 1;
    c.state = m.state || 'out'; c.sp = ''; c.arm = m.arm || null; c.v += (m.v-c.v)*Math.min(1, dt*6); c.x = c.z = c.yaw = 0;
    if(c.cart){ c.cart.held = !!m.held; c.load = m.load ? 1 : 0; if(moving && m.held) c.cart.roll += c.v*dt/0.45; }
    do {
  // ---- pose
      c.y += (walkH(c.x, c.z)-c.y)*Math.min(1, dt*20);
      if(c.bs){ smithPose(c, moving, dt, now); personLamp(c, dt, now, 0); continue; }
      if(c.bm){ raisePose(c, moving, run, waveT, dt, now); personLamp(c, dt, now, 0); continue; }
      if(c.sc){ if(c.job === 'digger' || c.job === 'pathmaker') digPose(c, moving, run, waveT, dt, now); else { sodPose(c, moving, run, waveT, dt, now); cartMove(c, dt); } personLamp(c, dt, now, 0); continue; }     // he is posed by his own model
      c.ph += c.v*dt*(run ? 3.4 : 4.6); const amt = clamp(c.v/1.25, 0, 1), s1 = Math.sin(c.ph)*amt, wv = c.wv += (waveT-c.wv)*Math.min(1, dt*7), bd = c.bd += (bendT-c.bd)*Math.min(1, dt*5);
      c.g.position.set(c.x, c.y+Math.abs(Math.sin(c.ph))*(run ? 0.05 : 0.02)*amt, c.z); c.g.rotation.y = c.yaw;
      c.legL.rotation.x = s1*(run ? 0.85 : 0.55); c.legR.rotation.x = -s1*(run ? 0.85 : 0.55);
      c.up.rotation.x = 0.95*bd+(run ? 0.14 : 0); c.up.rotation.y = moving ? Math.sin(c.ph)*0.05*amt : 0;
      c.armR.rotation.set(lerp(s1*(run ? 0.8 : 0.42), -2.75, wv)-0.75*bd, 0, wv*(-0.3+Math.sin(now*0.012)*0.38));        // the right hand waves, and reaches down to pick
      c.armL.rotation.set(-s1*(run ? 0.8 : 0.42)-0.6*bd, 0, 0);
      if(c.job === 'shepherd'){                                                        // the crook is in his right hand, and the hand stays where the crook stands
        c.armR.rotation.x = lerp(-0.35+s1*0.1, c.armR.rotation.x, wv); c.armR.rotation.z *= wv;
        if(c.state === 'tend') c.up.rotation.x += 0.04;                                 // leaning on it a little
      }
      if(c.job === 'lumberjack'){
        const ch = c.ch += (chopT-c.ch)*Math.min(1, dt*6);
        if(ch > 0.01){                                                                 // the swing: drawn back slowly to the right, then round and into the trunk
          const u = (now*0.00062+c.seed*0.37)%1, back = u < 0.62 ? (1-Math.cos(u/0.62*Math.PI))/2 : 1-Math.pow((u-0.62)/0.38, 2);
          c.up.rotation.y = lerp(c.up.rotation.y, lerp(0.42, -1.05, back), ch); c.up.rotation.x += 0.16*ch;
          c.armR.rotation.set(lerp(c.armR.rotation.x, -1.18+0.25*back, ch), 0, lerp(0, -0.12, ch)); c.armL.rotation.set(lerp(c.armL.rotation.x, -1.1+0.2*back, ch), 0, lerp(0, -0.42, ch));
          c.legL.rotation.x = lerp(c.legL.rotation.x, -0.2, ch); c.legR.rotation.x = lerp(c.legR.rotation.x, 0.22, ch);
        }
      }
      if(c.job === 'fisher'){
        /* The pole is in his right hand, so that arm is the pole. Carried it is
           up over his shoulder; a wave still gets the arm. */
        const pa = c.pa += (poleT-c.pa)*Math.min(1, dt*9), fa = c.fa += ((fishT ? 1 : 0)-c.fa)*Math.min(1, dt*5);
        c.armR.rotation.x = lerp(pa+(fishT === 2 ? Math.sin(now*0.03)*0.05 : fishT ? Math.sin(now*0.0015+c.seed)*0.02 : s1*0.06), c.armR.rotation.x, wv); c.armR.rotation.z *= wv;
        if(fa > 0.01){ c.armL.rotation.x = lerp(c.armL.rotation.x, -0.8, fa); c.armL.rotation.z = lerp(c.armL.rotation.z, -0.42, fa); c.up.rotation.x += 0.06*fa; }
        const R = c.rig, S = c.fs, on = !!S && c.g.visible && (c.state === 'fish' || c.state === 'strike');
        R.fl.visible = R.ln.visible = on;
        if(on){
          const k = cellOf(S.fx, S.fz), bob = c.state === 'strike' ? -0.035+Math.sin(now*0.025)*0.03 : Math.sin(now*0.003+c.seed)*0.012;
          R.fl.position.set(S.fx, T[k]+D[k]+0.03+bob, S.fz);
          c.g.updateMatrixWorld(true); const tip = c.pole.localToWorld(_fishTip.set(0, -0.56, 2.45));
          R.ln.position.copy(tip); R.ln.lookAt(R.fl.position); R.ln.scale.set(1, 1, tip.distanceTo(R.fl.position));
        }
      }
      if(c.job === 'hunter'){
        const dw = c.dw += (drawT-c.dw)*Math.min(1, dt*5);
        if(dw > 0.01){                                                                 // the bow arm out level, the string hand drawn back across his chest
          c.armL.rotation.x = lerp(c.armL.rotation.x, -1.52, dw); c.armL.rotation.z = lerp(c.armL.rotation.z, -0.12, dw);
          c.armR.rotation.x = lerp(c.armR.rotation.x, -1.34, dw); c.armR.rotation.z = lerp(c.armR.rotation.z, 0.62, dw);
          c.up.rotation.x -= dw*0.05;
        }
      }
      if(c.job === 'miner'){
        const dg = c.dg += (digT-c.dg)*Math.min(1, dt*6), st = c.st += (sitT-c.st)*Math.min(1, dt*4);
        if(dg > 0.01){                                                                 // the swing: up slowly, down hard
          const u = (now*0.00078+c.seed*0.37)%1, a = u < 0.62 ? lerp(-0.5, -2.0, (1-Math.cos(u/0.62*Math.PI))/2) : lerp(-2.0, -0.5, Math.pow((u-0.62)/0.38, 2)), hit = (a+2.0)/1.5;   // the pick never leaves the dust
          c.armR.rotation.x = lerp(c.armR.rotation.x, a, dg); c.armL.rotation.x = lerp(c.armL.rotation.x, a+0.12, dg); c.up.rotation.x += dg*(0.12+0.34*hit);
          c.legL.rotation.x = lerp(c.legL.rotation.x, -0.22, dg); c.legR.rotation.x = lerp(c.legR.rotation.x, 0.2, dg);
        }
        const cy = c.cy += ((c.arm ? 1 : 0)-c.cy)*Math.min(1, dt*7), full = !!c.arm || (c.state === 'mineget' && c.sp === 'grab'); c.hold.visible = !!c.arm && c.arm.n > 0; c.oreB.visible = !!c.arm && !!c.arm.ore; c.pick.visible = !full; c.pickB.visible = full;
        if(cy > 0.01){ c.armR.rotation.x = lerp(c.armR.rotation.x, -0.95-0.5*bd, cy); c.armL.rotation.x = lerp(c.armL.rotation.x, -0.95-0.5*bd, cy); c.armR.rotation.z = lerp(c.armR.rotation.z, 0.3, cy); c.armL.rotation.z = lerp(c.armL.rotation.z, -0.3, cy); c.up.rotation.x -= 0.06*cy; }
        c.dust.visible = dg > 0.3;
        if(c.dust.visible) for(const m of c.dust.children){                            // dust boiling up over the tool
          const k = (now*0.00036+m.userData.ph)%1, a = m.userData.a, rad = 0.18+k*0.5;
          m.position.set(Math.sin(a)*rad, 0.2+k*2.0, Math.cos(a)*rad*0.85); const sc = 0.95+k*1.3; m.scale.set(sc, sc*0.92, sc); m.material.opacity = dg*0.9*Math.sin(Math.min(1, k*6)*Math.PI/2)*(1-k*k*k);
        }
        if(st > 0.01){ c.g.position.y -= 0.74*st; c.legL.rotation.x = lerp(c.legL.rotation.x, -1.42, st); c.legR.rotation.x = lerp(c.legR.rotation.x, -1.5, st); c.up.rotation.x += 0.1*st; c.armR.rotation.x = lerp(c.armR.rotation.x, -0.55, st); c.armL.rotation.x = lerp(c.armL.rotation.x, -0.45, st); }
      }
      if(c.cart){
        const ct = c.ct += ((c.cart.held && c.state !== 'load' && c.state !== 'unload' ? 1 : 0)-c.ct)*Math.min(1, dt*6);
        if(ct > 0.01){                                                                 // both hands down on the shafts, and his weight into it when there is a block aboard
          c.armL.rotation.x = lerp(c.armL.rotation.x, 0.16, ct); c.armR.rotation.x = lerp(c.armR.rotation.x, 0.16, ct); c.armR.rotation.z = lerp(c.armR.rotation.z, 0, ct);
          c.up.rotation.x += ct*amt*(c.load ? 0.17 : 0.05);
        }
        cartMove(c, dt);
      }
      personLamp(c, dt, now, s1);
    } while(false);
    for(const r of [c.g, ...(c.extra || [])]) r.traverse(o => { if(o.isMesh) o.castShadow = true; });
  }
  return {geos, build, pose};
})();
function carterGeos(...a){ return CARTER.geos(...a); }
function buildCarter(seed){ return CARTER.build(seed); }
function poseCarter(m, pose, t, dt){ CARTER.pose(m, pose, t, dt); }
