// ===== MODEL: hawk =====
// A hawk in mottled browns with a rust-red tail and broad wings, for soaring high over the meadow. Size: 1.3 m across the wings. Meshes: 4.
// Pivots: g (at the feet), body, wl and wr (shoulders of the wings), legs.
// Poses: stand, walk, fly, glide, roost.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const HAWK = (() => {
  const scene = {add(){}, remove(){}};
  const surfH = () => 0;
  const tidyName = () => '';
  // ---- from the game, word for word
  const lerp = (a,b,t) => a+(b-a)*t;
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  const ravens = [];
  const RAVEN_CYCLE = 300;
  let ravenGeo = null;
  function ravenGeos(){
    if(ravenGeo) return ravenGeo;
    const BK = col('#17181d'), WG = col('#1f2129'), BEAK = col('#2c2c30'), EYE = col('#6d6f78');
    const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
    const merge = parts => {
      const pos = [], cl = [];
      for(const [g0, m, c] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const P = g.attributes.position;
        for(let i=0;i<P.count;i++){ pos.push(P.getX(i), P.getY(i), P.getZ(i)); cl.push(c.r, c.g, c.b); } g.dispose(); if(g !== g0) g0.dispose(); }
      const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
      out.computeVertexNormals(); out.userData.shared = true; return out;
    };
    const ico = (r, d) => new THREE.IcosahedronGeometry(r, d), box = (a, b, c) => new THREE.BoxGeometry(a, b, c);
    const wing = s => merge([[box(0.26, 0.014, 0.19), M4(s*0.13, 0, 0), WG], [box(0.24, 0.012, 0.13), M4(s*0.37, 0, -0.02, 0, s*-0.18, 0), BK]]);
    return ravenGeo = {
      body: merge([[ico(0.1, 1), M4(0, 0, 0, 0, 0, 0, 0.8, 0.74, 1.9), BK], [ico(0.058, 1), M4(0, 0.075, 0.2, 0, 0, 0, 1, 1, 1.1), BK],
                   [new THREE.ConeGeometry(0.024, 0.1, 4), M4(0, 0.068, 0.3, Math.PI/2+0.12), BEAK], [box(0.1, 0.014, 0.24), M4(0, -0.01, -0.27, 0.12), WG],
                   [box(0.01, 0.01, 0.01), M4(0.05, 0.09, 0.225), EYE], [box(0.01, 0.01, 0.01), M4(-0.05, 0.09, 0.225), EYE]]),
      legs: merge([[new THREE.CylinderGeometry(0.008, 0.008, 0.11, 4), M4(0.035, -0.055, 0), BEAK], [new THREE.CylinderGeometry(0.008, 0.008, 0.11, 4), M4(-0.035, -0.055, 0), BEAK],
                   [box(0.03, 0.008, 0.06), M4(0.035, -0.108, 0.015), BEAK], [box(0.03, 0.008, 0.06), M4(-0.035, -0.108, 0.015), BEAK]]),
      wingL: wing(1), wingR: wing(-1)
    };
  }
  let hawkGeo = null;
  function hawkGeos(){
    if(hawkGeo) return hawkGeo;
    const BR = ['#6b4a2e', '#86633f', '#a58459', '#5a3d27', '#bfa276', '#775535'].map(col), PALE = ['#d9c7a0', '#cdb88e', '#c2a57a', '#e2d3b2'].map(col), TAIL = ['#a8472a', '#b5522f', '#983d24'].map(col),
          HEAD = ['#6b4a2e', '#5a3d27', '#775535'].map(col), BEAK = [col('#c9a23a')], TIP = [col('#2b2622')], LEG = [col('#d6ae3c')], EYE = [col('#17130f')];
    const rr = mulberry(4471);
    const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
    const merge = parts => {                                                       // each triangle takes one colour from its part's set: that is the mottling
      const pos = [], cl = [];
      for(const [g0, m, set] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const P = g.attributes.position;
        for(let i=0;i<P.count;i+=3){ const c = set[(rr()*set.length)|0]; for(let k=0;k<3;k++){ pos.push(P.getX(i+k), P.getY(i+k), P.getZ(i+k)); cl.push(c.r, c.g, c.b); } }
        g.dispose(); if(g !== g0) g0.dispose(); }
      const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
      out.computeVertexNormals(); out.userData.shared = true; return out;
    };
    const ico = (r, d) => new THREE.IcosahedronGeometry(r, d), box = (a, b, c, sx) => new THREE.BoxGeometry(a, b, c, sx || 1, 1, 1);
    const wing = s => merge([[box(0.3, 0.014, 0.24, 3), M4(s*0.15, 0, 0), BR], [box(0.27, 0.012, 0.19, 3), M4(s*0.42, 0, -0.015, 0, s*-0.12, 0), BR.concat(PALE)], [box(0.1, 0.01, 0.15, 2), M4(s*0.58, 0, -0.03, 0, s*-0.2, 0), TIP.concat(BR)]]);
    return hawkGeo = {
      body: merge([[ico(0.1, 1), M4(0, 0, 0, 0, 0, 0, 0.86, 0.78, 1.8), BR.concat(PALE)], [ico(0.056, 1), M4(0, 0.078, 0.19, 0, 0, 0, 1, 1, 1.05), HEAD],
                   [new THREE.ConeGeometry(0.02, 0.05, 4), M4(0, 0.066, 0.262, Math.PI/2+0.5), BEAK], [box(0.014, 0.014, 0.02), M4(0, 0.05, 0.283), TIP],
                   [box(0.15, 0.014, 0.22, 3), M4(0, -0.01, -0.26, 0.1), TAIL], [box(0.012, 0.012, 0.012), M4(0.05, 0.092, 0.215), EYE], [box(0.012, 0.012, 0.012), M4(-0.05, 0.092, 0.215), EYE]]),
      legs: merge([[new THREE.CylinderGeometry(0.009, 0.009, 0.11, 4), M4(0.035, -0.055, 0), LEG], [new THREE.CylinderGeometry(0.009, 0.009, 0.11, 4), M4(-0.035, -0.055, 0), LEG],
                   [box(0.034, 0.008, 0.065), M4(0.035, -0.108, 0.015), LEG], [box(0.034, 0.008, 0.065), M4(-0.035, -0.108, 0.015), LEG]]),
      wingL: wing(1), wingR: wing(-1)
    };
  }
  function addRaven(d){
    const seed = (d.seed|0) || 1, r = mulberry(seed), geo = d.hawk ? hawkGeos() : ravenGeos(), g = new THREE.Group(), body = new THREE.Group();
    const bm = new THREE.Mesh(geo.body, chickMat), legs = new THREE.Mesh(geo.legs, chickMat), wl = new THREE.Mesh(geo.wingL, chickMat), wr = new THREE.Mesh(geo.wingR, chickMat);
    bm.castShadow = wl.castShadow = wr.castShadow = true;
    wl.position.set(0.055, 0.035, 0.03); wr.position.set(-0.055, 0.035, 0.03); legs.position.set(0, -0.045, -0.02);
    body.add(bm, wl, wr, legs); body.position.y = 0.155; g.add(body); g.scale.setScalar(0.92+r()*0.16);
    const c = {hx:d.x, hz:d.z, x:d.x, y:surfH(d.x, d.z), z:d.z, name:tidyName(d.name), vx:0, vy:0, vz:0, yaw:r()*6.283, seed, rnd:r, off:r()*RAVEN_CYCLE, a0:r()*6.283, dir:r() < 0.5 ? 1 : -1,
               state:'ground', t:3+r()*5, sub:0, next:20+r()*30, mate:null, cool:0, lift:0, px:0, pz:0, av:0, roostT:r()*40, slot:r() < 0.5 ? 1 : -1, perch:null, air:0, ph:r()*6, th:0, wt:0, walking:false, chk:0, g, body, wl, wr, legs};
    if(d.hawk){ c.hawk = true; c.next = 45+r()*40; }
    g.userData.raven = c; scene.add(g); ravens.push(c); return c;
  }
  // ---- the same model behind the library's three functions
  const MOODS = {stand:(now, c) => ({state:'ground', flying:false, walking:false, roll:0}), walk:(now, c) => ({state:'ground', v:0.5, flying:false, walking:true, roll:0}), fly:(now, c) => ({state:'fly', v:6, flying:true, walking:false, roll:0}), glide:(now, c) => ({state:'fly', v:6, flying:true, walking:false, roll:Math.sin(now*0.0007)*0.35}), roost:(now, c) => ({state:'roost', flying:false, walking:false, roll:0})};
  const make = seed => addRaven({x:0, z:0, seed:seed || 1, hawk:true});
  const geos = (() => { let G = null; return () => { if(!G){ G = {}; let n = 0; const m = make(1); m.g.traverse(o => { if(o.isMesh && !Object.values(G).includes(o.geometry)) G['part'+(++n)] = o.geometry; }); } return G; }; })();
  const build = seed => { const c = make(seed); c.v = 0; c.ph = 0; c.yaw = 0; c.x = c.z = c.y = 0; c.g.visible = true; c.g.traverse(o => { if(o.isMesh) o.castShadow = true; }); pose(c, 'stand', 0, 0); return c; };
  function pose(c, name, t, dt){
    const now = t*1000, mood = Object.assign({v:0, state:''}, (MOODS[name] || MOODS.stand)(now, c)), {flying, walking, roll} = mood, moving = mood.v > 0;
    c.state = mood.state; c.v += (mood.v-c.v)*Math.min(1, dt*6); c.x = c.z = c.yaw = 0;
    const T = name === 'glide' ? (Math.PI/2-c.seed)/(c.hawk ? 0.3 : 0.45) : (-Math.PI/2-c.seed)/(c.hawk ? 0.3 : 0.45); c.vy = 0; c.y = 0;
    do {
  // pose: wings spread and beating in the air, folded on a perch
      c.air += ((flying ? 1 : 0)-c.air)*Math.min(1, dt*6);
      if(flying){ const glide = c.state === 'fly' && Math.sin(T*(c.hawk ? 0.3 : 0.45)+c.seed) > (c.hawk ? -0.75 : 0.25) && c.vy < 0.6; c.ph += dt*(glide ? 2.5 : 11); }
      else if(walking) c.ph += dt*13;
      const beat = Math.sin(c.ph), sc = c.g.scale.x;
      c.g.position.set(c.x, c.y, c.z); c.g.rotation.set(0, c.yaw, 0);
      c.body.rotation.z += (roll-c.body.rotation.z)*Math.min(1, dt*4);
      c.body.rotation.x = lerp(-0.42+0.3*(c.sit || 0), clamp(-c.vy*0.07, -0.5, 0.5), c.air);
      c.sit = (c.sit || 0)+((c.state === 'roost' ? 1 : 0)-(c.sit || 0))*Math.min(1, dt*2.5);
      c.body.position.y = lerp(0.17-0.085*c.sit+(walking ? Math.abs(beat)*0.02 : 0), 0, c.air);
      const up = lerp(-0.28, 0.12+beat*0.62, c.air), fold = lerp(0.72, 1, c.air);
      c.wl.rotation.z = up; c.wr.rotation.z = -up; c.wl.scale.x = c.wr.scale.x = fold;
      if(c.hawk && c.air > 0.5){ const b2 = 0.12+Math.sin(c.ph)*0.3; c.wl.rotation.z = lerp(up, b2, 0.6); c.wr.rotation.z = -c.wl.rotation.z; }   // shallow, lazy beats
      c.wl.rotation.y = lerp(1.32, 0, c.air); c.wr.rotation.y = lerp(-1.32, 0, c.air);      // folded wings lie back along the body
      c.legs.scale.y = lerp(1-0.7*c.sit, 0.35, c.air);
    } while(false);
    if(c.air > 0.01) c.g.position.y = 1.5*c.air;
  }
  return {geos, build, pose};
})();
function hawkGeos(...a){ return HAWK.geos(...a); }
function buildHawk(seed){ return HAWK.build(seed); }
function poseHawk(m, pose, t, dt){ HAWK.pose(m, pose, t, dt); }
