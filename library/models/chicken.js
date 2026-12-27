// ===== MODEL: chicken =====
// A hen that wanders, pecks and roosts, in five plumages: white, brown, black, buff and grey. Size: 0.4 m tall. Meshes: 4.
// Pivots: g (at the feet), body, head (base of the neck), legL and legR (hips).
// Poses: stand, walk, run, peck, roost.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const CHICKEN = (() => {
  const scene = {add(){}, remove(){}};
  const surfH = () => 0;
  const tidyName = () => '';
  // ---- from the game, word for word
  const chickens = [];
  const CHICK_COLS = [['#f2efe6','#e2ded2','#f7f5ee'], ['#9a5630','#7f4526','#3d2a1e'], ['#2f2d2c','#262423','#1c1b1b'], ['#d9a65a','#c58f48','#b07a3a'], ['#8f8f8c','#7a7a77','#676765']];
  const chickGeo = [];
  function chickGeos(v){
    if(chickGeo[v]) return chickGeo[v];
    const C = CHICK_COLS[v].map(col), ORG = col('#d99a34'), RED = col('#c5372e'), EYE = col('#1b1b1b');
    const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
    const merge = parts => {
      const pos = [], cl = [];
      for(const [g0, m, c] of parts){
        const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m);
        const P = g.attributes.position; for(let i=0;i<P.count;i++){ pos.push(P.getX(i), P.getY(i), P.getZ(i)); cl.push(c.r, c.g, c.b); }
        g.dispose(); if(g !== g0) g0.dispose();
      }
      const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
      out.computeVertexNormals(); out.userData.shared = true; return out;
    };
    const ico = (r, d) => new THREE.IcosahedronGeometry(r, d), box = (a, b, c) => new THREE.BoxGeometry(a, b, c);
    return chickGeo[v] = {
      body: merge([[ico(0.13, 1), M4(0, 0.215, 0, 0.12, 0, 0, 0.85, 0.82, 1.25), C[0]],
                   [new THREE.ConeGeometry(0.075, 0.18, 5), M4(0, 0.33, -0.16, -0.55, 0, 0, 1, 1, 0.6), C[2]],
                   [ico(0.1, 0), M4(0.1, 0.225, -0.01, 0, 0, 0, 0.3, 0.62, 1), C[1]], [ico(0.1, 0), M4(-0.1, 0.225, -0.01, 0, 0, 0, 0.3, 0.62, 1), C[1]]]),
      head: merge([[new THREE.CylinderGeometry(0.032, 0.05, 0.14, 6), M4(0, 0.05, 0.012, 0.25), C[0]], [ico(0.055, 1), M4(0, 0.125, 0.035, 0, 0, 0, 1, 1, 1.1), C[0]],
                   [new THREE.ConeGeometry(0.02, 0.055, 4), M4(0, 0.115, 0.105, Math.PI/2), ORG], [box(0.014, 0.04, 0.065), M4(0, 0.185, 0.03), RED], [box(0.02, 0.032, 0.02), M4(0, 0.075, 0.078), RED],
                   [box(0.012, 0.012, 0.012), M4(0.05, 0.138, 0.062), EYE], [box(0.012, 0.012, 0.012), M4(-0.05, 0.138, 0.062), EYE]]),
      leg:  merge([[new THREE.CylinderGeometry(0.009, 0.009, 0.125, 5), M4(0, -0.0625, 0), ORG], [box(0.04, 0.01, 0.06), M4(0, -0.122, 0.02), ORG]])
    };
  }
  function addChicken(d){
    const seed = (d.seed|0) || 1, r = mulberry(seed), v = (r()*CHICK_COLS.length)|0, geo = chickGeos(v), g = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();
    const bm = new THREE.Mesh(geo.body, chickMat), hm = new THREE.Mesh(geo.head, chickMat), legL = new THREE.Mesh(geo.leg, chickMat), legR = new THREE.Mesh(geo.leg, chickMat);
    bm.castShadow = hm.castShadow = true; head.position.set(0, 0.28, 0.12); head.add(hm); body.add(bm, head);
    legL.position.set(0.045, 0.125, 0); legR.position.set(-0.045, 0.125, 0); g.add(body, legL, legR);
    g.scale.setScalar(0.9+r()*0.2);
    const c = {hx:d.x, hz:d.z, x:d.x, z:d.z, y:surfH(d.x, d.z), yaw:r()*6.283, name:tidyName(d.name), th:0, seed, rnd:r, state:'idle', t:0.4+r()*1.5, roost:0, sit:0, ph:r()*6, chk:0, hit:false,
               ax:d.x, az:d.z, stuck:0, pop:0, g, body, head, legL, legR};
    g.userData.chicken = c; scene.add(g); chickens.push(c); return c;
  }
  // ---- the same model behind the library's three functions
  const MOODS = {stand:(now, c) => ({state:'idle'}), walk:(now, c) => ({state:'walk', v:0.42}), run:(now, c) => ({state:'flee', v:2.4}), peck:(now, c) => ({state:'peck'}), roost:(now, c) => ({state:'roost'})};
  const make = seed => addChicken({x:0, z:0, seed:seed || 1});
  const geos = (() => { let G = null; return () => { if(!G){ G = {}; let n = 0; const m = make(1); m.g.traverse(o => { if(o.isMesh && !Object.values(G).includes(o.geometry)) G['part'+(++n)] = o.geometry; }); } return G; }; })();
  const build = seed => { const c = make(seed); c.v = 0; c.ph = 0; c.yaw = 0; c.x = c.z = c.y = 0; c.g.visible = true; c.g.traverse(o => { if(o.isMesh) o.castShadow = true; }); pose(c, 'stand', 0, 0); return c; };
  function pose(c, name, t, dt){
    const now = t*1000, mood = Object.assign({v:0, state:''}, (MOODS[name] || MOODS.stand)(now, c)), {run} = mood, moving = mood.v > 0;
    c.state = mood.state; c.v += (mood.v-c.v)*Math.min(1, dt*6); c.x = c.z = c.yaw = 0;
    c.pop = 0; c.t = 3-t%3; if(moving) c.ph += Math.min(c.v, 1.1)*dt*26;
    do {
  // pose
      const gy = surfH(c.x, c.z); c.y += (gy-c.y)*Math.min(1, dt*14);
      c.sit += ((c.state === 'roost' ? 1 : 0)-c.sit)*Math.min(1, dt*2.5);
      const sw = moving ? Math.sin(c.ph) : 0, sc = c.g.scale.x;
      c.g.position.set(c.x, c.y, c.z); c.g.rotation.y = c.yaw;
      if(c.pop > 0){ c.pop -= dt; c.g.visible = c.pop <= 0.2; }
      c.body.position.y = -0.105*c.sit+(moving ? Math.abs(sw)*0.012 : 0);
      c.legL.rotation.x = sw*0.75; c.legR.rotation.x = -sw*0.75; c.legL.scale.y = c.legR.scale.y = 1-0.85*c.sit;
      let hx = 0.1*c.sit, hyaw = 0;
      if(c.state === 'peck'){ const p = (c.t*2.1)%1; hx = p < 0.4 ? Math.sin(p/0.4*Math.PI)*1.25 : 0; }
      else if(c.state === 'idle') hyaw = Math.sin(now*0.0009+c.seed)*0.6*(Math.sin(now*0.00031+c.seed*2) > 0 ? 1 : 0.2);
      c.head.rotation.x += (hx-c.head.rotation.x)*Math.min(1, dt*18); c.head.rotation.y += (hyaw-c.head.rotation.y)*Math.min(1, dt*6);
      c.head.position.z = 0.12+(moving ? Math.sin(c.ph*2)*0.014 : 0)-0.03*c.sit; c.head.position.y = 0.28-0.03*c.sit;
    } while(false);

  }
  return {geos, build, pose};
})();
function chickenGeos(...a){ return CHICKEN.geos(...a); }
function buildChicken(seed){ return CHICKEN.build(seed); }
function poseChicken(m, pose, t, dt){ CHICKEN.pose(m, pose, t, dt); }
