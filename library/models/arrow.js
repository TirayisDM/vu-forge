// ===== MODEL: arrow =====
// A hunter's arrow with an iron point and pale fletching, lying as it fell or in flight. Size: 0.66 m long. Meshes: 1.
// Pivots: g (the whole model, on the ground).
// Poses: stuck, flight.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const ARROW = (() => {
  const scene = {add(){}, remove(){}};
  const surfH = () => 0;
  // ---- from the game, word for word
  const shafts = [];
  function addShaft(d){
    const x = +d.x, z = +d.z;
    if(!isFinite(x) || !isFinite(z)) return null;
    const m = new THREE.Mesh(villagerGeos().arrow, chickMat); m.castShadow = true;
    m.position.set(x, surfH(x, z), z);
    m.rotation.set(0.38, mulberry((((x*733)+(z*131))|0) || 1)()*6.283, 0);           // leaning, and the same lean after a reload
    scene.add(m);
    const a = {x, z, mesh:m}; shafts.push(a); return a;
  }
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
  // ---- the same model behind the library's three functions
  const geos = () => geos.all || (geos.all = {arrow:villagerGeos().arrow}), build = seed => { const g = new THREE.Group(), body = addShaft({x:0, z:0}).mesh; g.add(body); body.rotation.y = (seed || 1)*1.7; const m = {g, body, lean:body.rotation.clone()}; return m; };
  const pose = (m, name) => { if(name === 'flight'){ m.body.rotation.set(-Math.PI/2, 0, 0); m.body.position.y = 1.2; } else { m.body.rotation.copy(m.lean); m.body.position.y = 0; } };
  return {geos, build, pose};
})();
function arrowGeos(...a){ return ARROW.geos(...a); }
function buildArrow(seed){ return ARROW.build(seed); }
function poseArrow(m, pose, t, dt){ ARROW.pose(m, pose, t, dt); }
