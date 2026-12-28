// ===== MODEL: deer =====
// A red deer, one in five a buck with antlers, that grazes in a herd and bounds away. Size: 1.5 m long, 1.0 m at the shoulder. Meshes: 7 or 8.
// Pivots: g (at the feet), pv (hips), rig, headG, tailG, legs[0..3] (front left, front right, hind left, hind right).
// Poses: stand, walk, run, graze, drink, lie.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const DEER = (() => {
  const scene = {add(){}, remove(){}};
  const surfH = () => 0;
  const tidyName = () => '';
  // ---- from the game, word for word
  const lerp = (a,b,t) => a+(b-a)*t;
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  const deer = [];
  const herds = [];
  const DEER = {thirst:900, rest:60, drink:8, wolf:30.48, man:9.144, manFar:38.1, join:91.44, home:9, walk:1.05, trot:3.3, run:9.2};
  let deerGeo = null;
  function deerGeos(){
    if(deerGeo) return deerGeo;
    const S = a => a.map(col), COAT = S(['#9b7a58', '#8f6f4f', '#a68562', '#957453']), BACK = S(['#7c6044', '#70563c', '#86694b']), PALE = S(['#e2d3b8', '#d6c6a8', '#eadcc4']), WHITE = S(['#f3eee2']),
          SHIN = S(['#7b5c3d', '#6f5236']), HOOF = S(['#2a2420']), NOSE = S(['#221c1a']), EYE = S(['#15110d']), BONE = S(['#d8cdb4', '#cbbfa3', '#e0d6bf']);
    const rr = mulberry(6151);
    const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
    const merge = parts => {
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
    const coat = (x, y, z) => z < -0.5 && y < 1.0 ? WHITE : y > 0.99 ? BACK : y < 0.81 ? PALE : COAT;
    const antler = s => [[box(0.026, 0.36, 0.026), M4(s*0.1, 0.76, 0.3, -0.42, 0, s*-0.42), BONE], [box(0.02, 0.15, 0.02), M4(s*0.1, 0.68, 0.42, 0.95, 0, s*-0.1), BONE],
                         [box(0.02, 0.17, 0.02), M4(s*0.17, 0.85, 0.3, 0.45, 0, s*-0.35), BONE], [box(0.02, 0.15, 0.02), M4(s*0.2, 0.95, 0.2, 0.1, 0, s*-0.6), BONE], [box(0.02, 0.13, 0.02), M4(s*0.15, 0.96, 0.14, -0.7, 0, s*-0.1), BONE]];
    return deerGeo = {
      // origin on the ground under the middle of the back; nose toward +z
      body: merge([[ico(0.2, 1), M4(0, 0.9, -0.02, 0, 0, 0, 0.7, 0.9, 2.3), coat], [ico(0.19, 1), M4(0, 0.9, 0.32, 0, 0, 0, 0.78, 1.05, 1.0), coat], [ico(0.19, 1), M4(0, 0.92, -0.37, 0, 0, 0, 0.84, 1.0, 1.05), coat]]),
      // origin at the base of the neck
      head: merge([[new THREE.CylinderGeometry(0.066, 0.125, 0.6, 7), M4(0, 0.235, 0.165, 0.62), (x, y, z) => z > 0.2 ? PALE : COAT], [ico(0.085, 1), M4(0, 0.5, 0.4, 0.25, 0, 0, 0.9, 0.95, 1.35), (x, y) => y > 0.5 ? COAT : PALE],
                   [new THREE.CylinderGeometry(0.03, 0.05, 0.17, 5), M4(0, 0.465, 0.555, Math.PI/2+0.2), COAT], [box(0.042, 0.032, 0.03), M4(0, 0.448, 0.645), NOSE],
                   [box(0.058, 0.135, 0.018), M4(0.105, 0.6, 0.33, -0.2, 0, -0.78), (x, y, z) => z > 0.335 ? PALE : COAT], [box(0.058, 0.135, 0.018), M4(-0.105, 0.6, 0.33, -0.2, 0, 0.78), (x, y, z) => z > 0.335 ? PALE : COAT],
                   [box(0.016, 0.018, 0.016), M4(0.076, 0.525, 0.44), EYE], [box(0.016, 0.018, 0.016), M4(-0.076, 0.525, 0.44), EYE]]),
      antlers: merge(antler(1).concat(antler(-1))),
      // origin at the root of the tail: brown above, white beneath, so it flashes when raised
      tail: merge([[box(0.07, 0.17, 0.03), M4(0, -0.075, -0.02, 0.25), (x, y, z) => z < -0.045 ? BACK : WHITE]]),
      // origin at the shoulder or hip
      legF: merge([[box(0.07, 0.36, 0.09), M4(0, -0.18, 0), (x, y) => COAT], [box(0.04, 0.36, 0.046), M4(0, -0.54, 0.004), SHIN], [box(0.05, 0.045, 0.07), M4(0, -0.722, 0.012), HOOF]]),
      legH: merge([[box(0.085, 0.36, 0.15), M4(0, -0.17, -0.01, 0.14), COAT], [box(0.04, 0.37, 0.046), M4(0, -0.535, -0.04, -0.2), SHIN], [box(0.05, 0.045, 0.07), M4(0, -0.722, 0), HOOF]])
    };
  }
  function newHerd(thirst){ const h = {state:'graze', cx:0, cz:0, t:0, until:0, goal:false, thirst:thirst || 0, noMerge:0, water:null, rest:null, badW:[], members:[]}; herds.push(h); return h; }
  function setHerd(c, h){
    if(c.herd){ const i = c.herd.members.indexOf(c); if(i >= 0) c.herd.members.splice(i, 1); if(!c.herd.members.length){ const j = herds.indexOf(c.herd); if(j >= 0) herds.splice(j, 1); } }
    c.herd = h; if(h){ h.members.push(c); deerSlot(c); c.drank = false; c.arrived = false; }
  }
  function deerSlot(c){ const n = c.herd.members.length, a = c.rnd()*6.283, d = (1.2+c.rnd()*(2.2+1.3*Math.sqrt(n))); c.ox = Math.sin(a)*d; c.oz = Math.cos(a)*d; }
  function addDeer(d){
    const seed = (d.seed|0) || 1, r = mulberry(seed), buck = r() < 0.2, geo = deerGeos(), g = new THREE.Group(), pv = new THREE.Group(), rig = new THREE.Group(), head = new THREE.Group(), tail = new THREE.Group();
    const mk = (ge, x, y, z, parent) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.position.set(x, y, z); parent.add(m); return m; };
    g.rotation.order = 'YXZ'; pv.position.set(0, 0.74, -0.38); rig.position.set(0, -0.74, 0.38); pv.add(rig); g.add(pv);
    mk(geo.body, 0, 0, 0, rig); head.position.set(0, 1.0, 0.44); mk(geo.head, 0, 0, 0, head); if(buck) mk(geo.antlers, 0, 0, 0, head); rig.add(head);
    tail.position.set(0, 1.0, -0.58); mk(geo.tail, 0, 0, 0, tail); rig.add(tail);
    const legs = [mk(geo.legF, 0.1, 0.74, 0.34, rig), mk(geo.legF, -0.1, 0.74, 0.34, rig), mk(geo.legH, 0.1, 0.74, -0.38, rig), mk(geo.legH, -0.1, 0.74, -0.38, rig)];
    g.scale.setScalar((buck ? 1.04 : 0.9)+r()*0.07);
    const c = {hx:d.x, hz:d.z, x:d.x, z:d.z, y:surfH(d.x, d.z), yaw:r()*6.283, name:tidyName(d.name), seed, rnd:r, buck, herd:null, ox:0, oz:0, state:'idle', sub:'look', t:0.5+r()*2, wp:null, v:0, ph:r()*6, drank:false, arrived:false,
               chk:0, head:0, det:0, detT:0, side:r() < 0.5 ? 1 : -1, go:true, ax:d.x, az:d.z, stuck:0, fails:0, fleeT:0,
               lie:0, drink:0, hX:0.1, hY:0, tX:0, pitch:0, g, pv, rig, headG:head, tailG:tail, legs};
    g.userData.deer = c; scene.add(g); deer.push(c); setHerd(c, newHerd(0)); c.herd.cx = c.x; c.herd.cz = c.z; return c;
  }
  // ---- the same model behind the library's three functions
  const MOODS = {stand:(now, c) => ({hY:Math.sin(now*0.001+c.seed)*0.7}), walk:(now, c) => ({v:DEER.walk, hX:0.2}), run:(now, c) => ({v:8, hX:0.02, tX:-2.3}), graze:(now, c) => ({hX:1.92+Math.sin(now*0.006+c.seed)*0.05}), drink:(now, c) => ({drinkT:1, hX:1.86+Math.sin(now*0.011)*0.04}), lie:(now, c) => ({lieT:1, hX:0.22, hY:Math.sin(now*0.0007+c.seed)*0.6})};
  const make = seed => addDeer({x:0, z:0, seed:seed || 1});
  const geos = (() => { let G = null; return () => { if(!G){ G = {}; let n = 0; const m = make(1); m.g.traverse(o => { if(o.isMesh && !Object.values(G).includes(o.geometry)) G['part'+(++n)] = o.geometry; }); } return G; }; })();
  const build = seed => { const c = make(seed); c.v = 0; c.ph = 0; c.yaw = 0; c.x = c.z = c.y = 0; c.g.visible = true; c.g.traverse(o => { if(o.isMesh) o.castShadow = true; }); pose(c, 'stand', 0, 0); return c; };
  function pose(c, name, t, dt){
    const now = t*1000, mood = Object.assign({v:0, state:''}, (MOODS[name] || MOODS.stand)(now, c)), {lieT = 0, drinkT = 0, hX = 0.1, hY = 0, tX = 0} = mood, moving = mood.v > 0;
    c.state = mood.state; c.v += (mood.v-c.v)*Math.min(1, dt*6); c.x = c.z = c.yaw = 0;

    do {
  // ---- pose
      const k = Math.min(1, dt*3);
      c.lie += (lieT-c.lie)*Math.min(1, dt*2.2); c.drink += (drinkT-c.drink)*k; c.hX += (hX-c.hX)*Math.min(1, dt*3.5); c.hY += (hY-c.hY)*k; c.tX += (tX-c.tX)*Math.min(1, dt*6);
      c.y += (surfH(c.x, c.z)-c.y)*Math.min(1, dt*22);
      const fx = Math.sin(c.yaw)*0.6, fz = Math.cos(c.yaw)*0.6, slope = Math.atan2(surfH(c.x+fx, c.z+fz)-surfH(c.x-fx, c.z-fz), 1.2);
      c.pitch += (clamp(-slope, -0.45, 0.45)-c.pitch)*Math.min(1, dt*5);
      const run = clamp((c.v-3.6)/4, 0, 1), amt = clamp(c.v/DEER.walk, 0, 1)*(1-c.lie), low = clamp((c.hX-0.9)/1.0, 0, 1)*(1-c.lie);   // low: how far the head is down to the ground
      c.ph += c.v*dt*lerp(5.4, 2.1, run);
      const s1 = Math.sin(c.ph), bob = run*Math.abs(Math.sin(c.ph))*0.16+(1-run)*amt*Math.abs(s1)*0.012;
      c.g.position.set(c.x, c.y, c.z); c.g.rotation.set(c.pitch, c.yaw, 0);
      c.pv.rotation.x = 0.13*low+0.05*c.drink+run*Math.sin(c.ph+1.2)*0.1;
      c.rig.position.y = -0.74-0.55*c.lie+bob;
      const wA = 0.42*amt*(1-run), rA = 0.9*run, L = c.legs, spl = 0.5*low;
      L[0].rotation.x = wA*s1+rA*Math.sin(c.ph)-1.45*c.lie-spl;          L[1].rotation.x = -wA*s1+rA*Math.sin(c.ph+0.5)-1.45*c.lie+spl*0.75;
      L[2].rotation.x = -wA*s1+rA*Math.sin(c.ph+2.7)-1.32*c.lie-0.13*low; L[3].rotation.x = wA*s1+rA*Math.sin(c.ph+3.2)-1.32*c.lie-0.13*low;
      L[0].scale.y = L[1].scale.y = 1-0.42*c.lie; L[2].scale.y = L[3].scale.y = 1-0.45*c.lie; L[2].rotation.z = 0.28*c.lie; L[3].rotation.z = -0.28*c.lie;
      c.headG.rotation.x = c.hX-0.3*c.lie+(moving && run < 0.5 ? Math.sin(c.ph*2)*0.025 : 0); c.headG.rotation.y = c.hY*(1-low);
      c.tailG.rotation.x = c.tX+(c.tX > -1 ? Math.sin(now*0.004+c.seed)*0.12 : 0);
    } while(false);

  }
  return {geos, build, pose};
})();
function deerGeos(...a){ return DEER.geos(...a); }
function buildDeer(seed){ return DEER.build(seed); }
function poseDeer(m, pose, t, dt){ DEER.pose(m, pose, t, dt); }
