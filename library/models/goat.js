// ===== MODEL: goat =====
// A hill goat in one of three coats, three in ten a billy with big horns; its legs reach for the slope under each hoof. Size: 1 m long, 0.8 m tall. Meshes: 8.
// Pivots: g (at the feet), pv (hips), rig, headG, tailG, legs[0..3].
// Poses: stand, walk, run, eat, lie.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const GOAT = (() => {
  const scene = {add(){}, remove(){}};
  const surfH = () => 0;
  const tidyName = () => '';
  // ---- from the game, word for word
  const lerp = (a,b,t) => a+(b-a)*t;
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  const goats = [];
  const GOAT = {steep:21, plan:22.5, range:25, eat:20, rest:[110, 220], look:3, man:9.144, wolf:30.48, walk:1.1, run:4.2, reach:1.3, calm:6, better:1.5};
  const GOAT_C = 0.5;
  let goatGeo = null;
  function goatGeos(){
    if(goatGeo) return goatGeo;
    const S = a => a.map(col), HORN = S(['#4a4338', '#3d372e', '#575044']), HOOF = S(['#2a2420']), NOSE = S(['#3a2f2c']), EYE = S(['#15110d']);
    const COATS = [{coat:S(['#ece6d8', '#e2dbca', '#f2ede1', '#d9d1bf']), under:S(['#f4f0e6', '#ebe5d6']), leg:S(['#ddd5c3', '#d2c9b6'])},      // white
                   {coat:S(['#8d8a84', '#7f7c76', '#9a978f', '#74716b']), under:S(['#b9b5ac', '#aba79e']), leg:S(['#5d5a55', '#524f4a'])},      // grey
                   {coat:S(['#8a6a4a', '#7c5e40', '#967553', '#6f5438']), under:S(['#e6dcc8', '#d9ceb8']), leg:S(['#4a3a2a', '#403224'])}];     // brown, pale beneath
    const rr = mulberry(8123);
    const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
    const merge = parts => {                                                        // the deer's own way of making one coloured piece out of several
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
    const horn = (s, big) => big ? [[box(0.036, 0.22, 0.04), M4(s*0.045, 0.46, 0.18, -0.5, 0, s*-0.16), HORN], [box(0.03, 0.2, 0.034), M4(s*0.075, 0.585, 0.06, -1.15, 0, s*-0.3), HORN], [box(0.024, 0.14, 0.026), M4(s*0.115, 0.6, -0.08, -2.0, 0, s*-0.45), HORN]]
                                : [[box(0.03, 0.17, 0.034), M4(s*0.04, 0.44, 0.19, -0.55, 0, s*-0.12), HORN], [box(0.024, 0.13, 0.028), M4(s*0.055, 0.537, 0.086, -1.15, 0, s*-0.2), HORN]];
    const sets = COATS.map(C => {
      const coat = (x, y) => y < 0.58 ? C.under : C.coat;
      return {
        // origin on the ground under the middle of the back; nose toward +z. A deep short body, with a skirt of long hair
        body: merge([[ico(0.2, 1), M4(0, 0.7, -0.02, 0, 0, 0, 0.85, 0.95, 1.95), coat], [ico(0.19, 1), M4(0, 0.71, 0.26, 0, 0, 0, 0.86, 1.05, 1.0), coat], [ico(0.19, 1), M4(0, 0.69, -0.3, 0, 0, 0, 0.9, 1.0, 1.05), coat],
                     [ico(0.17, 1), M4(0, 0.56, -0.02, 0, 0, 0, 0.8, 0.7, 1.9), C.under]]),
        // origin at the base of the neck
        head: merge([[new THREE.CylinderGeometry(0.062, 0.11, 0.34, 7), M4(0, 0.13, 0.09, 0.6), C.coat], [ico(0.085, 1), M4(0, 0.3, 0.24, 0.3, 0, 0, 0.9, 0.95, 1.3), C.coat],
                     [new THREE.CylinderGeometry(0.034, 0.052, 0.15, 5), M4(0, 0.262, 0.365, Math.PI/2+0.25), C.coat], [box(0.04, 0.03, 0.03), M4(0, 0.245, 0.44), NOSE],
                     [box(0.03, 0.12, 0.035), M4(0, 0.175, 0.36, 0.25), C.under],                                                   // the beard
                     [box(0.05, 0.11, 0.016), M4(0.11, 0.33, 0.17, -0.2, 0, -1.25), C.coat], [box(0.05, 0.11, 0.016), M4(-0.11, 0.33, 0.17, -0.2, 0, 1.25), C.coat],
                     [box(0.016, 0.018, 0.016), M4(0.07, 0.325, 0.29), EYE], [box(0.016, 0.018, 0.016), M4(-0.07, 0.325, 0.29), EYE]]),
        // origin at the root of the tail: short, and carried up
        tail: merge([[box(0.055, 0.11, 0.03), M4(0, 0.04, -0.015, -0.5), C.coat]]),
        // origin at the shoulder or hip: long hair to the knee, then a bare shank
        legF: merge([[box(0.075, 0.25, 0.09), M4(0, -0.125, 0), C.coat], [box(0.042, 0.24, 0.048), M4(0, -0.37, 0.004), C.leg], [box(0.052, 0.045, 0.07), M4(0, -0.478, 0.012), HOOF]]),
        legH: merge([[box(0.085, 0.25, 0.14), M4(0, -0.12, -0.01, 0.14), C.coat], [box(0.042, 0.25, 0.048), M4(0, -0.365, -0.03, -0.18), C.leg], [box(0.052, 0.045, 0.07), M4(0, -0.478, 0), HOOF]])
      };
    });
    return goatGeo = {sets, horns:merge(horn(1).concat(horn(-1))), hornsBig:merge(horn(1, true).concat(horn(-1, true)))};
  }
  const GOAT_LEG = 0.5;
  function addGoat(d){
    const seed = (d.seed|0) || 1, r = mulberry(seed), billy = r() < 0.3, coat = (r()*3)|0, G = goatGeos(), set = G.sets[coat], g = new THREE.Group(), pv = new THREE.Group(), rig = new THREE.Group(), head = new THREE.Group(), tail = new THREE.Group();
    const mk = (ge, x, y, z, parent) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.position.set(x, y, z); parent.add(m); return m; };
    g.rotation.order = 'YXZ'; pv.position.set(0, GOAT_LEG, -0.28); rig.position.set(0, -GOAT_LEG, 0.28); pv.add(rig); g.add(pv);
    mk(set.body, 0, 0, 0, rig); head.position.set(0, 0.78, 0.3); mk(set.head, 0, 0, 0, head); mk(billy ? G.hornsBig : G.horns, 0, 0, 0, head); rig.add(head);
    tail.position.set(0, 0.84, -0.42); mk(set.tail, 0, 0, 0, tail); rig.add(tail);
    const legs = [mk(set.legF, 0.09, GOAT_LEG, 0.26, rig), mk(set.legF, -0.09, GOAT_LEG, 0.26, rig), mk(set.legH, 0.09, GOAT_LEG, -0.28, rig), mk(set.legH, -0.09, GOAT_LEG, -0.28, rig)];
    const size = (billy ? 1.06 : 0.92)+r()*0.07; g.scale.setScalar(size);
    // home is the middle of a half-metre square, so a goat that is saved and opened again stands on the same square
    const hx = Math.round(d.x/GOAT_C)*GOAT_C, hz = Math.round(d.z/GOAT_C)*GOAT_C;
    const c = {hx, hz, x:hx, z:hz, ax:hx, az:hz, y:surfH(hx, hz), yaw:r()*6.283, name:tidyName(d.name), seed, rnd:r, billy, coat, size, state:'idle', t:GOAT.look*(0.4+r()), path:null, pi:0, aim:-1, at:-1, jam:-1, plain:0, bush:null, skip:null, foe:null, to:null, why:'', ate:0, down:false,
               v:0, ph:r()*6, lie:0, hX:0.1, hY:0, pitch:0, roll:0, g, pv, rig, headG:head, tailG:tail, legs};
    g.userData.goat = c; g.position.set(c.x, c.y, c.z); scene.add(g); goats.push(c); return c;
  }
  const goatV = new THREE.Vector3();
  const goatW = new THREE.Vector3();
  // ---- the same model behind the library's three functions
  const MOODS = {stand:(now, c) => ({state:'idle', hY:Math.sin(now*0.0012+c.seed)*0.8}), walk:(now, c) => ({state:'walk', v:GOAT.walk}), run:(now, c) => ({state:'flee', v:GOAT.run, hX:-0.05}), eat:(now, c) => ({state:'eat', hX:0.55+Math.sin(now*0.012+c.seed)*0.12}), lie:(now, c) => ({state:'rest', lieT:1, hX:0.02})};
  const make = seed => addGoat({x:0, z:0, seed:seed || 1});
  const geos = (() => { let G = null; return () => { if(!G){ G = {}; let n = 0; const m = make(1); m.g.traverse(o => { if(o.isMesh && !Object.values(G).includes(o.geometry)) G['part'+(++n)] = o.geometry; }); } return G; }; })();
  const build = seed => { const c = make(seed); c.v = 0; c.ph = 0; c.yaw = 0; c.x = c.z = c.y = 0; c.g.visible = true; c.g.traverse(o => { if(o.isMesh) o.castShadow = true; }); pose(c, 'stand', 0, 0); return c; };
  function pose(c, name, t, dt){
    const now = t*1000, mood = Object.assign({v:0, state:''}, (MOODS[name] || MOODS.stand)(now, c)), {lieT = 0, hX = 0.12, hY = 0} = mood, moving = mood.v > 0;
    c.state = mood.state; c.v += (mood.v-c.v)*Math.min(1, dt*6); c.x = c.z = c.yaw = 0;

    do {
  // ---- pose: the body leans with the ground as far as a goat can, and each leg is then let out or drawn up to
      // reach the ground under its own foot, which on a face is a long way below one hoof and close under another
      c.lie += (lieT-c.lie)*Math.min(1, dt*2.2); c.hX += (hX-c.hX)*Math.min(1, dt*3.5); c.hY += (hY-c.hY)*Math.min(1, dt*3);
      c.y += (surfH(c.x, c.z)-c.y)*Math.min(1, dt*22);
      const sy = Math.sin(c.yaw), cy = Math.cos(c.yaw), fwd = Math.atan2(surfH(c.x+sy*0.45, c.z+cy*0.45)-surfH(c.x-sy*0.45, c.z-cy*0.45), 0.9), side = Math.atan2(surfH(c.x+cy*0.2, c.z-sy*0.2)-surfH(c.x-cy*0.2, c.z+sy*0.2), 0.4);
      const flat = 1-0.55*c.lie;                                                         // lying down it settles nearer level
      c.pitch += (clamp(-fwd, -0.9, 0.9)*flat-c.pitch)*Math.min(1, dt*5); c.roll += (clamp(side*0.35, -0.3, 0.3)*flat-c.roll)*Math.min(1, dt*5);       // it stays upright across a slope, as an animal does: a third of the lean, and the legs take up the rest
      const amt = clamp(c.v/GOAT.walk, 0, 1)*(1-c.lie), run = clamp((c.v-1.8)/2, 0, 1);
      c.ph += c.v*dt*lerp(7.5, 3.4, run);
      const s1 = Math.sin(c.ph), bob = run*Math.abs(s1)*0.07+(1-run)*amt*Math.abs(s1)*0.012;
      c.g.position.set(c.x, c.y, c.z); c.g.rotation.set(c.pitch, c.yaw, c.roll);
      c.pv.rotation.x = 0.1*clamp(c.hX, 0, 1)+run*Math.sin(c.ph+1.2)*0.07;
      c.rig.position.y = -GOAT_LEG-0.33*c.lie+bob;
      const wA = 0.45*amt*(1-run), rA = 0.75*run, L = c.legs;
      L[0].rotation.x = wA*s1+rA*Math.sin(c.ph)-1.45*c.lie;       L[1].rotation.x = -wA*s1+rA*Math.sin(c.ph+0.5)-1.45*c.lie;
      L[2].rotation.x = -wA*s1+rA*Math.sin(c.ph+2.7)-1.32*c.lie;  L[3].rotation.x = wA*s1+rA*Math.sin(c.ph+3.2)-1.32*c.lie;
      L[2].rotation.z = 0.28*c.lie; L[3].rotation.z = -0.28*c.lie;
      c.g.updateMatrixWorld(true);
      for(let i=0;i<4;i++){
        goatV.set(0, 0, 0); L[i].localToWorld(goatV); goatW.set(0, -1, 0).transformDirection(c.rig.matrixWorld);        // the hip, and which way its leg hangs
        const full = GOAT_LEG*c.size; let lo = 0.45*full, hi = 1.8*full;               // how long a leg reaches the ground: halve the doubt six times
        const above = len => goatV.y+goatW.y*len-surfH(goatV.x+goatW.x*len, goatV.z+goatW.z*len);
        if(above(lo) <= 0) hi = lo; else if(above(hi) > 0) lo = hi; else for(let n=0;n<6;n++){ const mid = (lo+hi)/2; if(above(mid) > 0) lo = mid; else hi = mid; }
        L[i].scale.y = lerp((lo+hi)/2/full, i < 2 ? 0.58 : 0.55, c.lie);
      }
      c.headG.rotation.x = c.hX-0.25*c.lie+(moving && run < 0.5 ? Math.sin(c.ph*2)*0.03 : 0); c.headG.rotation.y = c.hY;
      c.tailG.rotation.x = c.state === 'flee' ? -0.5 : Math.sin(now*0.005+c.seed)*0.18;
    } while(false);

  }
  return {geos, build, pose};
})();
function goatGeos(...a){ return GOAT.geos(...a); }
function buildGoat(seed){ return GOAT.build(seed); }
function poseGoat(m, pose, t, dt){ GOAT.pose(m, pose, t, dt); }
