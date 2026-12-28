// ===== MODEL: wolf =====
// A grey wolf that roams, stalks, drinks and lies up. Size: 1.5 m long, 0.9 m tall. Meshes: 7.
// Pivots: g (at the feet), pv (hips: tips the whole body), rig, headG, tailG, legs[0..3] (front left, front right, hind left, hind right).
// Poses: stand, walk, run, creep, drink, lie, howl. (howl is the head thrown back; the game itself has no howl)
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const WOLF = (() => {
  const scene = {add(){}, remove(){}};
  const surfH = () => 0;
  const tidyName = () => '';
  // ---- from the game, word for word
  const lerp = (a,b,t) => a+(b-a)*t;
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  const wolves = [];
  const WOLF = {thirst:900, rest:60, drink:8, walk:1.25, run:6.2};
  let wolfGeo = null;
  function wolfGeos(){
    if(wolfGeo) return wolfGeo;
    const S = a => a.map(col), DARK = S(['#55575a', '#616366', '#4b4d50', '#6a6c6f']), MID = S(['#7d7e80', '#8a8b8c', '#737476', '#919293']), LIGHT = S(['#b5b1a7', '#c4bfb4', '#a9a59c']),
          MASK = S(['#cfcabf', '#bdb8ad', '#d8d3c8']), NOSE = S(['#1e1e20']), EYE = S(['#c9952a']), TIP = S(['#3a3a3c', '#454547']);
    const rr = mulberry(9917);
    const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
    const merge = parts => {                                                       // each triangle takes a colour chosen by where it sits: dark back, pale belly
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
    const coat = (x, y) => y > 0.68 ? DARK : y > 0.57 ? MID : LIGHT;
    return wolfGeo = {
      // origin on the ground under the middle of the back; nose toward +z
      body: merge([[ico(0.2, 1), M4(0, 0.63, -0.02, 0, 0, 0, 0.74, 0.86, 2.25), coat], [ico(0.19, 1), M4(0, 0.66, 0.3, 0, 0, 0, 0.84, 1.02, 1.05), coat],
                   [ico(0.165, 1), M4(0, 0.64, -0.34, 0, 0, 0, 0.88, 0.98, 1.05), coat]]),
      // origin at the base of the neck
      head: merge([[new THREE.CylinderGeometry(0.085, 0.125, 0.34, 7), M4(0, 0.085, 0.13, 0.95), (x, y) => y > 0.1 ? DARK : MID],
                   [ico(0.105, 1), M4(0, 0.2, 0.29, 0, 0, 0, 0.95, 0.88, 1.12), (x, y) => y > 0.225 ? MID : MASK],
                   [new THREE.CylinderGeometry(0.036, 0.06, 0.21, 5), M4(0, 0.172, 0.455, Math.PI/2), (x, y) => y > 0.178 ? MID : MASK], [box(0.04, 0.032, 0.03), M4(0, 0.178, 0.565), NOSE],
                   [new THREE.ConeGeometry(0.042, 0.11, 4), M4(0.062, 0.315, 0.25, -0.12, 0, -0.18), DARK], [new THREE.ConeGeometry(0.042, 0.11, 4), M4(-0.062, 0.315, 0.25, -0.12, 0, 0.18), DARK],
                   [box(0.016, 0.016, 0.012), M4(0.062, 0.228, 0.372), EYE], [box(0.016, 0.016, 0.012), M4(-0.062, 0.228, 0.372), EYE]]),
      // origin at the root of the tail, which trails toward -z
      tail: merge([[ico(0.075, 1), M4(0, 0, -0.24, 0, 0, 0, 0.82, 0.82, 3.3), (x, y, z) => z < -0.36 ? TIP : y > 0 ? MID : LIGHT]]),
      // origin at the shoulder or hip
      legF: merge([[box(0.078, 0.34, 0.095), M4(0, -0.17, 0), MID], [box(0.056, 0.25, 0.062), M4(0, -0.435, 0.005), LIGHT], [box(0.074, 0.05, 0.11), M4(0, -0.545, 0.022), LIGHT]]),
      legH: merge([[box(0.092, 0.32, 0.15), M4(0, -0.15, -0.01, 0.12), MID], [box(0.056, 0.27, 0.062), M4(0, -0.425, -0.035, -0.18), LIGHT], [box(0.074, 0.05, 0.11), M4(0, -0.545, 0), LIGHT]])
    };
  }
  function addWolf(d){
    const seed = (d.seed|0) || 1, r = mulberry(seed), geo = wolfGeos(), g = new THREE.Group(), pv = new THREE.Group(), rig = new THREE.Group(), head = new THREE.Group(), tail = new THREE.Group();
    const mk = (ge, x, y, z, parent) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.position.set(x, y, z); parent.add(m); return m; };
    g.rotation.order = 'YXZ'; pv.position.set(0, 0.56, -0.32); rig.position.set(0, -0.56, 0.32); pv.add(rig); g.add(pv);   // the rig tips about the hips when the wolf drinks
    mk(geo.body, 0, 0, 0, rig); head.position.set(0, 0.7, 0.42); mk(geo.head, 0, 0, 0, head); rig.add(head);
    tail.position.set(0, 0.68, -0.5); mk(geo.tail, 0, 0, 0, tail); rig.add(tail);
    const legs = [mk(geo.legF, 0.11, 0.56, 0.3, rig), mk(geo.legF, -0.11, 0.56, 0.3, rig), mk(geo.legH, 0.11, 0.56, -0.32, rig), mk(geo.legH, -0.11, 0.56, -0.32, rig)];
    g.scale.setScalar(0.96+r()*0.1);
    const c = {hx:d.x, hz:d.z, x:d.x, z:d.z, y:surfH(d.x, d.z), yaw:r()*6.283, name:tidyName(d.name), seed, rnd:r, state:'pause', t:1+r()*2, wp:null, sp:0, v:0, ph:r()*6, thirst:0,
               chk:0, head:0, det:0, detT:0, side:r() < 0.5 ? 1 : -1, go:true, cool:0, goalT:0, badW:[], cross:null, resume:null, wasOn:false, offD:0, ax:d.x, az:d.z, stuck:0, fails:0, tt:0,
               lie:0, drink:0, hX:0.12, hY:0, tX:-1, tY:0, pitch:0, sniff:0, flock:null, hunt:null, sly:false, shy:0, off:null, bay:null, dread:0, fear:null, leap:0, over:null, g, pv, rig, headG:head, tailG:tail, legs};
    g.userData.wolf = c; scene.add(g); wolves.push(c); return c;
  }
  const GAR = {home:'lodge', ring:30.48, give:1.5, posts:24, near:6, out:3, round:100, tries:4, charge:4.6, strike:1.6, over:0.5, roar:2.4, swing:1.6, hit:0.95, dodge:0.65, leap:0.35, kill:0.5, gain:8, rush:7, rearm:0.8, sulk:30, dread:300, clear:8, stand:3, every:6};
  // ---- the same model behind the library's three functions
  const MOODS = {stand:(now, c) => ({hY:Math.sin(now*0.0011+c.seed)*0.7}), walk:(now, c) => ({v:WOLF.walk}), run:(now, c) => ({v:WOLF.run, running:true, tX:-0.3, hX:-0.15}), creep:(now, c) => ({v:0.5, lieT:0.2, hX:0.62, tX:-1.2}), drink:(now, c) => ({drinkT:1, hX:1.2+Math.sin(now*0.012)*0.05}), lie:(now, c) => ({lieT:1, hX:-0.15, tX:-0.35, tY:0.9}), howl:(now, c) => ({hX:-0.9})};
  const make = seed => addWolf({x:0, z:0, seed:seed || 1});
  const geos = (() => { let G = null; return () => { if(!G){ G = {}; let n = 0; const m = make(1); m.g.traverse(o => { if(o.isMesh && !Object.values(G).includes(o.geometry)) G['part'+(++n)] = o.geometry; }); } return G; }; })();
  const build = seed => { const c = make(seed); c.v = 0; c.ph = 0; c.yaw = 0; c.x = c.z = c.y = 0; c.g.visible = true; c.g.traverse(o => { if(o.isMesh) o.castShadow = true; }); pose(c, 'stand', 0, 0); return c; };
  function pose(c, name, t, dt){
    const now = t*1000, mood = Object.assign({v:0, state:''}, (MOODS[name] || MOODS.stand)(now, c)), {lieT = 0, drinkT = 0, hX = 0.12, hY = 0, tX = -1, tY = 0, running = false} = mood, moving = mood.v > 0;
    c.state = mood.state; c.v += (mood.v-c.v)*Math.min(1, dt*6); c.x = c.z = c.yaw = 0;
    c.leap = 0;
    do {
  // ---- pose
      const k = Math.min(1, dt*3.2);
      c.lie += (lieT-c.lie)*Math.min(1, dt*2.4); c.drink += (drinkT-c.drink)*k; c.hX += (hX-c.hX)*Math.min(1, dt*4); c.hY += (hY-c.hY)*k; c.tX += (tX-c.tX)*k; c.tY += (tY-c.tY)*k;
      const gy = surfH(c.x, c.z); c.y += (gy-c.y)*Math.min(1, dt*22);
      const fx = Math.sin(c.yaw)*0.5, fz = Math.cos(c.yaw)*0.5, slope = Math.atan2(surfH(c.x+fx, c.z+fz)-surfH(c.x-fx, c.z-fz), 1);
      c.pitch += (clamp(-slope, -0.5, 0.5)-c.pitch)*Math.min(1, dt*5);
      const sc = c.g.scale.x, run = running ? clamp((c.v-2)/3, 0, 1) : 0, amt = clamp(c.v/WOLF.walk, 0, 1)*(1-c.lie);
      c.ph += c.v*dt*lerp(7, 3.1, run);
      const s1 = Math.sin(c.ph), bob = run*Math.abs(Math.sin(c.ph))*0.06+(1-run)*amt*Math.abs(s1)*0.012;
      c.g.position.set(c.x, c.y+(c.leap > 0 ? Math.sin(c.leap/GAR.leap*Math.PI)*0.28 : 0), c.z); c.g.rotation.set(c.pitch, c.yaw, 0);
      c.pv.rotation.x = 0.3*c.drink+run*Math.sin(c.ph+1.2)*0.09;
      c.rig.position.y = -0.56-0.385*c.lie+bob;
      const wA = 0.5*amt*(1-run), rA = 0.95*run, L = c.legs, down = -1.42*c.lie;
      L[0].rotation.x = wA*s1+rA*Math.sin(c.ph)+down-0.84*c.drink;        L[1].rotation.x = -wA*s1+rA*Math.sin(c.ph+0.55)+down-0.84*c.drink;
      L[2].rotation.x = -wA*s1+rA*Math.sin(c.ph+2.7)-1.3*c.lie-0.3*c.drink; L[3].rotation.x = wA*s1+rA*Math.sin(c.ph+3.2)-1.3*c.lie-0.3*c.drink;
      L[2].rotation.z = 0.3*c.lie; L[3].rotation.z = -0.3*c.lie; L[2].scale.y = L[3].scale.y = 1-0.42*c.lie;    // haunches folded under
      c.headG.rotation.x = c.hX+(moving && !running ? Math.sin(c.ph*2)*0.03 : 0); c.headG.rotation.y = c.hY;
      c.tailG.rotation.x = c.tX+run*Math.sin(c.ph)*0.12; c.tailG.rotation.y = c.tY+(moving ? Math.sin(c.ph*0.5)*0.12 : 0);
    } while(false);

  }
  return {geos, build, pose};
})();
function wolfGeos(...a){ return WOLF.geos(...a); }
function buildWolf(seed){ return WOLF.build(seed); }
function poseWolf(m, pose, t, dt){ WOLF.pose(m, pose, t, dt); }
