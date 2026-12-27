// ===== MODEL: sheep =====
// A woolly sheep: most are white, the rest black or brown. Size: 1.1 m long, 0.8 m tall. Meshes: 7.
// Pivots: g (at the feet), pv (hips), rig, headG, tailG, legs[0..3].
// Poses: stand, walk, run, graze, lie.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const SHEEP = (() => {
  const scene = {add(){}, remove(){}};
  const surfH = () => 0;
  const walkH = () => 0;
  const tidyName = () => '';
  const sheepUnstray = null;                      // parts of the game this model does not use
  const sheepFlocks = () => {}, villagers = [];
  // ---- from the game, word for word
  const lerp = (a,b,t) => a+(b-a)*t;
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  const SLOPE = {flat:5, gentle:12, hilly:21, steep:35, cart:27, names:['Flat', 'Gentle', 'Hilly', 'Steep', 'Cliff'],
    who:['anyone may go here', 'anyone may go here', 'anyone may go here, and it is as steep as sheep, cows and horses will go', 'people on foot, dogs and goats only: too steep for sheep, cows and horses, and a cart will climb no hillside over 27\u00b0', 'goats only']};
  const GOAT_C = 0.5;
  const sheep = [];
  const SHEEP = {steep:SLOPE.hilly, plan:SLOPE.hilly-1.5, range:25, join:15.24, wolf:30.48, walk:0.8, trot:1.7, run:4.4, graze:[5, 11], hop:[1, 3.2], bite:30, move:[150, 300], lie:[40, 90], lies:0.025, calm:8, wary:1.5, better:1.5, dark:0.15, cross:3.6576, rough:SLOPE.steep, ledge:0.36};
  const sheepCoat = seed => { const r = mulberry((seed|0) || 1), a = r(), b = r(); return a >= SHEEP.dark ? 0 : b < 0.5 ? 1 : 2; };
  let sheepGeo = null;
  function sheepGeos(){
    if(sheepGeo) return sheepGeo;
    const S = a => a.map(col), HOOF = S(['#2a2420']), EYE = S(['#15110d']);
    const COATS = [{wool:S(['#efebe0', '#e6e1d3', '#f5f2ea', '#dcd6c6']), skin:S(['#e6d9c6', '#dccdb8']), leg:S(['#d6c8b3', '#cbbca6']), nose:S(['#8a6f66'])},      // white, with a pale bare face
                   {wool:S(['#45413e', '#3b3835', '#4f4b47', '#34312f']), skin:S(['#211f1e', '#292726']), leg:S(['#1f1d1c', '#262423']), nose:S(['#121111'])},      // black
                   {wool:S(['#6e4f35', '#62452d', '#7a5a3e', '#573c27']), skin:S(['#3f2d20', '#372719']), leg:S(['#35261b', '#2d2017']), nose:S(['#1f1510'])}];     // brown
    const rr = mulberry(5521);
    const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
    const merge = parts => {
      const pos = [], cl = [];
      for(const [g0, m, set] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const P = g.attributes.position;
        for(let i=0;i<P.count;i+=3){ const c = set[(rr()*set.length)|0]; for(let k=0;k<3;k++){ pos.push(P.getX(i+k), P.getY(i+k), P.getZ(i+k)); cl.push(c.r, c.g, c.b); } }
        g.dispose(); if(g !== g0) g0.dispose(); }
      const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
      out.computeVertexNormals(); out.userData.shared = true; return out;
    };
    const ico = (r, d) => new THREE.IcosahedronGeometry(r, d), box = (a, b, c) => new THREE.BoxGeometry(a, b, c);
    const sets = COATS.map(C => ({
      // origin on the ground under the middle of the back; nose toward +z. A round barrel of wool, lumpy with it
      body: merge([[ico(0.28, 1), M4(0, 0.57, -0.02, 0, 0, 0, 0.98, 0.9, 1.45), C.wool], [ico(0.22, 1), M4(0, 0.6, 0.25, 0, 0, 0, 1.0, 1.0, 0.95), C.wool], [ico(0.23, 1), M4(0, 0.58, -0.3, 0, 0, 0, 1.05, 1.0, 0.95), C.wool],
                   [ico(0.13, 1), M4(0.06, 0.74, 0.08, 0.4, 0.3, 0), C.wool], [ico(0.13, 1), M4(-0.07, 0.74, -0.16, 0.2, 1.1, 0), C.wool], [ico(0.12, 1), M4(0.02, 0.72, -0.33, 0, 2.0, 0.3), C.wool],
                   [ico(0.13, 1), M4(0.19, 0.54, 0.05, 0, 0.6, 0), C.wool], [ico(0.13, 1), M4(-0.19, 0.54, -0.12, 0, 1.6, 0), C.wool]]),
      // origin at the base of the neck: a woolly neck, a bare face, ears out sideways
      head: merge([[new THREE.CylinderGeometry(0.085, 0.12, 0.26, 7), M4(0, 0.09, 0.09, 0.8), C.wool], [ico(0.09, 0), M4(0, 0.24, 0.17, 0.5, 0.4, 0), C.wool],
                   [ico(0.082, 1), M4(0, 0.17, 0.27, 0.35, 0, 0, 0.88, 0.9, 1.3), C.skin], [new THREE.CylinderGeometry(0.04, 0.058, 0.14, 6), M4(0, 0.135, 0.375, Math.PI/2+0.3), C.skin],
                   [box(0.05, 0.03, 0.03), M4(0, 0.115, 0.445), C.nose],
                   [box(0.05, 0.12, 0.018), M4(0.115, 0.2, 0.2, -0.15, 0, -1.5), C.skin], [box(0.05, 0.12, 0.018), M4(-0.115, 0.2, 0.2, -0.15, 0, 1.5), C.skin],
                   [box(0.017, 0.02, 0.017), M4(0.068, 0.2, 0.31), EYE], [box(0.017, 0.02, 0.017), M4(-0.068, 0.2, 0.31), EYE]]),
      // origin at the root of the tail: short and hanging
      tail: merge([[box(0.06, 0.14, 0.045), M4(0, -0.06, -0.01, 0.2), C.wool]]),
      // origin at the shoulder or hip: wool to the knee, then a bare shank
      legF: merge([[box(0.08, 0.13, 0.09), M4(0, -0.06, 0), C.wool], [box(0.042, 0.2, 0.046), M4(0, -0.2, 0.004), C.leg], [box(0.052, 0.04, 0.066), M4(0, -0.32, 0.01), HOOF]]),
      legH: merge([[box(0.09, 0.14, 0.12), M4(0, -0.06, -0.01, 0.1), C.wool], [box(0.042, 0.2, 0.046), M4(0, -0.2, -0.02, -0.12), C.leg], [box(0.052, 0.04, 0.066), M4(0, -0.32, 0), HOOF]])
    }));
    return sheepGeo = {sets};
  }
  const SHEEP_LEG = 0.34;
  function addSheep(d){
    const seed = (d.seed|0) || 1, coat = sheepCoat(seed), r = mulberry(seed^0x5bd1e995), G = sheepGeos(), set = G.sets[coat], g = new THREE.Group(), pv = new THREE.Group(), rig = new THREE.Group(), head = new THREE.Group(), tail = new THREE.Group();
    const mk = (ge, x, y, z, parent) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.position.set(x, y, z); parent.add(m); return m; };
    g.rotation.order = 'YXZ'; pv.position.set(0, SHEEP_LEG, -0.22); rig.position.set(0, -SHEEP_LEG, 0.22); pv.add(rig); g.add(pv);
    mk(set.body, 0, 0, 0, rig); head.position.set(0, 0.5, 0.33); mk(set.head, 0, 0, 0, head); rig.add(head);
    tail.position.set(0, 0.6, -0.5); mk(set.tail, 0, 0, 0, tail); rig.add(tail);
    const legs = [mk(set.legF, 0.1, SHEEP_LEG, 0.2, rig), mk(set.legF, -0.1, SHEEP_LEG, 0.2, rig), mk(set.legH, 0.1, SHEEP_LEG, -0.22, rig), mk(set.legH, -0.1, SHEEP_LEG, -0.22, rig)];
    const size = 0.92+r()*0.12; g.scale.setScalar(size);
    // home is the middle of a half-metre square, so a sheep that is saved and opened again stands on the same square
    const hx = Math.round(d.x/GOAT_C)*GOAT_C, hz = Math.round(d.z/GOAT_C)*GOAT_C;
    const c = {hx, hz, x:hx, z:hz, ax:hx, az:hz, y:surfH(hx, hz), yaw:r()*6.283, name:tidyName(d.name), seed, rnd:r, coat, size, flock:null, owner:d.owner && d.owner.job === 'shepherd' ? d.owner : null, state:'graze', sub:'look', t:1+r()*3, path:null, dest:null, pi:0, aim:-1, at:-1, jam:-1, plain:0,
               tuft:null, chew:0, foe:null, to:null, why:'', ate:0, down:false, on:true, v:0, ph:r()*6, lie:0, hX:0.1, hY:0, pitch:0, roll:0, g, pv, rig, headG:head, tailG:tail, legs};
    g.userData.sheep = c; g.position.set(c.x, c.y, c.z); scene.add(g); sheep.push(c); sheepFlocks(); return c;
  }
  const sheepV = new THREE.Vector3();
  const sheepW = new THREE.Vector3();
  // ---- the same model behind the library's three functions
  const MOODS = {stand:(now, c) => ({state:'idle', hY:Math.sin(now*0.0012+c.seed)*0.8}), walk:(now, c) => ({state:'move', v:SHEEP.walk}), run:(now, c) => ({state:'flee', v:SHEEP.run, hX:-0.2}), graze:(now, c) => ({state:'graze', hX:1.38+Math.sin(now*0.011+c.seed)*0.07}), lie:(now, c) => ({state:'rest', lieT:1, hX:-0.05})};
  const make = seed => addSheep({x:0, z:0, seed:seed || 1});
  const geos = (() => { let G = null; return () => { if(!G){ G = {}; let n = 0; const m = make(1); m.g.traverse(o => { if(o.isMesh && !Object.values(G).includes(o.geometry)) G['part'+(++n)] = o.geometry; }); } return G; }; })();
  const build = seed => { const c = make(seed); c.v = 0; c.ph = 0; c.yaw = 0; c.x = c.z = c.y = 0; c.g.visible = true; c.g.traverse(o => { if(o.isMesh) o.castShadow = true; }); pose(c, 'stand', 0, 0); return c; };
  function pose(c, name, t, dt){
    const now = t*1000, mood = Object.assign({v:0, state:''}, (MOODS[name] || MOODS.stand)(now, c)), {lieT = 0, hX = 0.05, hY = 0} = mood, moving = mood.v > 0;
    c.state = mood.state; c.v += (mood.v-c.v)*Math.min(1, dt*6); c.x = c.z = c.yaw = 0;

    do {
  // ---- pose: the goat's way. The body leans a little with the ground and each leg is let out or drawn up to reach it.
      c.lie += (lieT-c.lie)*Math.min(1, dt*2.2); c.hX += (hX-c.hX)*Math.min(1, dt*3.5); c.hY += (hY-c.hY)*Math.min(1, dt*3);
      c.y += (walkH(c.x, c.z)-c.y)*Math.min(1, dt*22);
      const sy = Math.sin(c.yaw), cy = Math.cos(c.yaw), fwd = Math.atan2(surfH(c.x+sy*0.35, c.z+cy*0.35)-surfH(c.x-sy*0.35, c.z-cy*0.35), 0.7), side = Math.atan2(surfH(c.x+cy*0.2, c.z-sy*0.2)-surfH(c.x-cy*0.2, c.z+sy*0.2), 0.4);
      const flat = 1-0.55*c.lie;
      c.pitch += (clamp(-fwd, -0.5, 0.5)*flat-c.pitch)*Math.min(1, dt*5); c.roll += (clamp(side*0.35, -0.2, 0.2)*flat-c.roll)*Math.min(1, dt*5);
      const amt = clamp(c.v/SHEEP.walk, 0, 1)*(1-c.lie), run = clamp((c.v-2)/2, 0, 1);
      c.ph += c.v*dt*lerp(9.5, 4.2, run);
      const s1 = Math.sin(c.ph), bob = run*Math.abs(s1)*0.06+(1-run)*amt*Math.abs(s1)*0.01;
      c.g.position.set(c.x, c.y, c.z); c.g.rotation.set(c.pitch, c.yaw, c.roll);
      c.pv.rotation.x = 0.09*clamp(c.hX, 0, 1.4)+run*Math.sin(c.ph+1.2)*0.06;
      c.rig.position.y = -SHEEP_LEG-0.26*c.lie+bob;
      const wA = 0.42*amt*(1-run), rA = 0.7*run, L = c.legs;
      L[0].rotation.x = wA*s1+rA*Math.sin(c.ph)+1.4*c.lie;        L[1].rotation.x = -wA*s1+rA*Math.sin(c.ph+0.5)+1.4*c.lie;
      L[2].rotation.x = -wA*s1+rA*Math.sin(c.ph+2.7)-1.32*c.lie;  L[3].rotation.x = wA*s1+rA*Math.sin(c.ph+3.2)-1.32*c.lie;
      L[2].rotation.z = 0.28*c.lie; L[3].rotation.z = -0.28*c.lie;
      c.g.updateMatrixWorld(true);
      for(let i=0;i<4;i++){
        sheepV.set(0, 0, 0); L[i].localToWorld(sheepV); sheepW.set(0, -1, 0).transformDirection(c.rig.matrixWorld);     // the hip, and which way its leg hangs
        const full = SHEEP_LEG*c.size; let lo = 0.6*full, hi = 1.5*full;
        const above = len => sheepV.y+sheepW.y*len-surfH(sheepV.x+sheepW.x*len, sheepV.z+sheepW.z*len);
        if(above(lo) <= 0) hi = lo; else if(above(hi) > 0) lo = hi; else for(let n=0;n<6;n++){ const mid = (lo+hi)/2; if(above(mid) > 0) lo = mid; else hi = mid; }
        L[i].scale.y = lerp((lo+hi)/2/full, 0.5, c.lie);
      }
      c.headG.rotation.x = c.hX-0.3*c.lie+(moving && run < 0.5 ? Math.sin(c.ph*2)*0.03 : 0); c.headG.rotation.y = c.hY*(1-clamp(c.hX, 0, 1));
      c.tailG.rotation.x = c.state === 'flee' ? 0.5 : Math.sin(now*0.006+c.seed)*0.12;
    } while(false);

  }
  return {geos, build, pose};
})();
function sheepGeos(...a){ return SHEEP.geos(...a); }
function buildSheep(seed){ return SHEEP.build(seed); }
function poseSheep(m, pose, t, dt){ SHEEP.pose(m, pose, t, dt); }
