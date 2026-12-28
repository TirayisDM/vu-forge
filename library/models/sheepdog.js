// ===== MODEL: sheepdog =====
// A black and white collie that works sheep for a shepherd. Size: 1 m long, 0.6 m tall. Meshes: 7.
// Pivots: g (at the feet), pv (hips), rig, headG, tailG, legs[0..3].
// Poses: stand, walk, run, sit, lie.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const SHEEPDOG = (() => {
  const scene = {add(){}, remove(){}};
  const walkH = () => 0;
  const tidyName = () => '';
  const villagers = [];
  // ---- from the game, word for word
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  const dogs = [];
  const DOG = {range:9.144, walk:1.5, trot:3.2, run:5.2, bring:2.6, scale:0.72, drop:0.09, by:1.4, slack:2.6, reach:1.8, close:4.5, ahead:4, wolf:15.24, hops:3};
  const dogOf = m => dogs.find(d => d.owner === m) || null;
  let dogGeo = null;
  function dogGeos(){
    if(dogGeo) return dogGeo;
    const S = a => a.map(col), BLK = S(['#1f2023', '#26272a', '#19191c', '#2c2d30']), WHT = S(['#e9e6dd', '#dedbd1', '#f1eee6']), NOSE = S(['#101012']), EYE = S(['#6a4420']), PINK = S(['#c97f7a']);
    const rr = mulberry(4471);
    const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
    const merge = parts => {                                                       // each triangle is coloured by where it sits, which is how the markings are painted
      const pos = [], cl = [];
      for(const [g0, m, pick] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const P = g.attributes.position;
        for(let i=0;i<P.count;i+=3){
          const set = typeof pick === 'function' ? pick((P.getX(i)+P.getX(i+1)+P.getX(i+2))/3, (P.getY(i)+P.getY(i+1)+P.getY(i+2))/3, (P.getZ(i)+P.getZ(i+1)+P.getZ(i+2))/3) : pick, c = set[(rr()*set.length)|0];
          for(let k=0;k<3;k++){ pos.push(P.getX(i+k), P.getY(i+k), P.getZ(i+k)); cl.push(c.r, c.g, c.b); }
        }
        g.dispose(); if(g !== g0) g0.dispose(); }
      const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
      out.computeVertexNormals(); out.userData.shared = true; return out;
    };
    const ico = (r, d) => new THREE.IcosahedronGeometry(r, d), box = (a, b, c) => new THREE.BoxGeometry(a, b, c);
    return dogGeo = {
      // origin on the ground under the middle of the back; nose toward +z (built at wolf size and scaled down when placed)
      body: merge([[ico(0.2, 1), M4(0, 0.63, -0.02, 0, 0, 0, 0.8, 0.9, 2.15), (x, y) => y < 0.5 ? WHT : BLK],                          // barrel: white along the belly
                   [ico(0.2, 1), M4(0, 0.655, 0.3, 0, 0, 0, 0.9, 1.08, 1.0), (x, y, z) => (z > 0.36 && y < 0.74) || y < 0.56 ? WHT : BLK],   // forequarters with the white chest
                   [ico(0.185, 1), M4(0, 0.7, 0.4, 0.5, 0, 0, 1.0, 0.8, 0.62), (x, y, z) => y < 0.78 || z > 0.47 ? WHT : BLK],             // the white collar, a ruff round the neck
                   [ico(0.17, 1), M4(0, 0.64, -0.34, 0, 0, 0, 0.95, 1.02, 1.05), BLK],
                   [ico(0.12, 1), M4(0, 0.5, -0.47, 0, 0, 0, 1.25, 1.3, 0.7), BLK]]),                                                     // britches: the feathering behind the thighs
      // origin at the base of the neck
      head: merge([[new THREE.CylinderGeometry(0.085, 0.13, 0.3, 7), M4(0, 0.075, 0.115, 0.95), (x, y, z) => z > 0.15 || y < 0.05 ? WHT : BLK],
                   [ico(0.105, 1), M4(0, 0.19, 0.27, 0, 0, 0, 0.98, 0.9, 1.08), (x, y, z) => Math.abs(x) < 0.03 && z > 0.2 ? WHT : BLK],   // skull, with the blaze up between the eyes
                   [new THREE.CylinderGeometry(0.036, 0.058, 0.2, 5), M4(0, 0.158, 0.43, Math.PI/2), WHT],                                // a white muzzle
                   [box(0.042, 0.034, 0.03), M4(0, 0.165, 0.535), NOSE],
                   [new THREE.ConeGeometry(0.045, 0.09, 4), M4(0.068, 0.295, 0.225, -0.1, 0, -0.3), BLK], [new THREE.ConeGeometry(0.045, 0.09, 4), M4(-0.068, 0.295, 0.225, -0.1, 0, 0.3), BLK],   // ears pricked...
                   [box(0.05, 0.016, 0.055), M4(0.082, 0.332, 0.255, 0.75, 0, -0.3), BLK], [box(0.05, 0.016, 0.055), M4(-0.082, 0.332, 0.255, 0.75, 0, 0.3), BLK],                               // ...with the tips tipped over
                   [box(0.017, 0.017, 0.012), M4(0.058, 0.215, 0.355), EYE], [box(0.017, 0.017, 0.012), M4(-0.058, 0.215, 0.355), EYE],
                   [box(0.03, 0.008, 0.05), M4(0, 0.118, 0.47), PINK]]),
      // origin at the root of the tail, which trails toward -z: long, feathered underneath, white at the tip
      tail: merge([[ico(0.07, 1), M4(0, 0, -0.25, 0, 0, 0, 0.8, 0.9, 3.5), (x, y, z) => z < -0.4 ? WHT : BLK], [ico(0.07, 1), M4(0, -0.045, -0.24, 0, 0, 0, 0.5, 1.0, 2.6), (x, y, z) => z < -0.36 ? WHT : BLK]]),
      // origin at the shoulder or hip: black above, white socks, feathering down the back of the forelegs
      legF: merge([[box(0.078, 0.3, 0.095), M4(0, -0.15, 0), BLK], [box(0.058, 0.29, 0.064), M4(0, -0.415, 0.005), WHT], [box(0.076, 0.05, 0.112), M4(0, -0.545, 0.022), WHT], [box(0.03, 0.3, 0.05), M4(0, -0.27, -0.06), (x, y) => y < -0.3 ? WHT : BLK]]),
      legH: merge([[box(0.095, 0.32, 0.155), M4(0, -0.15, -0.01, 0.12), BLK], [box(0.056, 0.27, 0.062), M4(0, -0.425, -0.035, -0.18), (x, y) => y < -0.4 ? WHT : BLK], [box(0.074, 0.05, 0.11), M4(0, -0.545, 0), WHT]])
    };
  }
  function addDog(d){
    const seed = (d.seed|0) || 1, r = mulberry(seed), geo = dogGeos(), g = new THREE.Group(), pv = new THREE.Group(), rig = new THREE.Group(), head = new THREE.Group(), tail = new THREE.Group();
    const mk = (ge, x, y, z, parent) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.position.set(x, y, z); parent.add(m); return m; };
    g.rotation.order = 'YXZ'; pv.position.set(0, 0.56, -0.32); rig.position.set(0, -0.56, 0.32); pv.add(rig); g.add(pv);            // the rig tips about the hips when it sits
    mk(geo.body, 0, 0, 0, rig); head.position.set(0, 0.72, 0.43); mk(geo.head, 0, 0, 0, head); rig.add(head);
    tail.position.set(0, 0.66, -0.5); mk(geo.tail, 0, 0, 0, tail); rig.add(tail);
    const legs = [mk(geo.legF, 0.11, 0.56, 0.3, rig), mk(geo.legF, -0.11, 0.56, 0.3, rig), mk(geo.legH, 0.11, 0.56, -0.32, rig), mk(geo.legH, -0.11, 0.56, -0.32, rig)];
    for(const l of legs) l.scale.y = 0.84;                                            // a collie stands lower on the leg than a wolf
    const sc = DOG.scale*(0.96+r()*0.08); g.scale.setScalar(sc);
    const own = d.owner && d.owner.job === 'shepherd' && villagers.indexOf(d.owner) >= 0 && !dogOf(d.owner) ? d.owner : null;      // one dog to a shepherd
    const c = {hx:d.x, hz:d.z, x:d.x, z:d.z, y:walkH(d.x, d.z), yaw:r()*6.283, name:tidyName(d.name), seed, rnd:r, sc, owner:own, state:'stand', t:1+r()*2, wp:null, job:null, hop:null, hopN:0, spot:null, v:0, ph:r()*6, sit:0, lie:0, wag:0, hY:0, way:null,
               g, pv, rig, headG:head, tailG:tail, legs};
    g.userData.dog = c; g.position.set(c.x, c.y, c.z); scene.add(g); dogs.push(c); return c;
  }
  // ---- the same model behind the library's three functions
  const MOODS = {stand:(now, c) => ({wag:1}), walk:(now, c) => ({v:DOG.walk}), run:(now, c) => ({v:DOG.run}), sit:(now, c) => ({wantSit:1}), lie:(now, c) => ({wantLie:1})};
  const make = seed => addDog({x:0, z:0, seed:seed || 1});
  const geos = (() => { let G = null; return () => { if(!G){ G = {}; let n = 0; const m = make(1); m.g.traverse(o => { if(o.isMesh && !Object.values(G).includes(o.geometry)) G['part'+(++n)] = o.geometry; }); } return G; }; })();
  const build = seed => { const c = make(seed); c.v = 0; c.ph = 0; c.yaw = 0; c.x = c.z = c.y = 0; c.g.visible = true; c.g.traverse(o => { if(o.isMesh) o.castShadow = true; }); pose(c, 'stand', 0, 0); return c; };
  function pose(c, name, t, dt){
    const now = t*1000, mood = Object.assign({v:0, state:''}, (MOODS[name] || MOODS.stand)(now, c)), {wantSit = 0, wantLie = 0, wag = 0} = mood, moving = mood.v > 0;
    c.state = mood.state; c.v += (mood.v-c.v)*Math.min(1, dt*6); c.x = c.z = c.yaw = 0;
    const look = null;
    do {
  // ---- pose
      c.y += (walkH(c.x, c.z)-c.y)*Math.min(1, dt*18);
      const S = c.sc, sit = c.sit += (wantSit-c.sit)*Math.min(1, dt*4), lie = c.lie += (wantLie-c.lie)*Math.min(1, dt*3.2), wg = c.wag += (wag-c.wag)*Math.min(1, dt*3);
      c.ph += c.v*dt*(c.v > 2.2 ? 5.2 : 7.2); const amt = clamp(c.v/1.5, 0, 1), s1 = Math.sin(c.ph)*amt, sw = c.v > 2.2 ? 0.7 : 0.5;
      c.g.position.set(c.x, c.y+(Math.abs(Math.sin(c.ph))*0.02*amt-DOG.drop-0.27*sit-0.29*lie)*S, c.z); c.g.rotation.y = c.yaw;
      c.pv.rotation.x = -0.55*sit;                                                                                               // sitting: hips down, chest up
      c.legs[0].rotation.x = s1*sw+0.55*sit-1.45*lie; c.legs[1].rotation.x = -s1*sw+0.55*sit-1.4*lie;                           // forelegs stay upright sitting, and lie out in front
      c.legs[2].rotation.x = -s1*sw-0.75*sit-1.3*lie; c.legs[3].rotation.x = s1*sw-0.75*sit-1.25*lie;                           // hind legs fold forward under it
      c.hY += ((moving || look ? 0 : Math.sin(now*0.0009+c.seed)*0.7*(Math.sin(now*0.00031+c.seed*2) > -0.3 ? 1 : 0.2))-c.hY)*Math.min(1, dt*4);
      c.headG.rotation.set(0.1+0.45*sit+0.32*lie-0.12*amt, c.hY, 0);
      c.tailG.rotation.set(-0.95+0.55*amt+0.5*sit-0.05*lie+0.25*wg, Math.sin(now*0.014+c.seed)*0.55*wg*(1-lie)+Math.sin(c.ph)*0.15*amt, 0);   // carried low; it wags when it stands
    } while(false);

  }
  return {geos, build, pose};
})();
function sheepdogGeos(...a){ return SHEEPDOG.geos(...a); }
function buildSheepdog(seed){ return SHEEPDOG.build(seed); }
function poseSheepdog(m, pose, t, dt){ SHEEPDOG.pose(m, pose, t, dt); }
