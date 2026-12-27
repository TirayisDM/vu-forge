// ===== MODEL: handcart =====
// The carter's two-wheeled handcart, empty, with a rough-cut block, or heaped with field stones. Size: 1.1 m wide, 2 m long with its shafts. Meshes: 5.
// Pivots: g (axle, on the ground), tilt (axle: the bed and shafts), wl and wr (wheels).
// Poses: parked, pulled, block, stones.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const HANDCART = (() => {
  const scene = {add(){}, remove(){}};
  const walkH = () => 0;
  const houseDoor = () => ({x:0, z:0, yaw:0});
  // ---- from the game, word for word
  const STYLES = {
    field:   {ch:0.30, len:[0.42,0.86], depth:0.62, cap:'upright', palette:['#9a968c','#8b8a84','#a8a191','#7f7c74','#b3ab9a','#8f8676']},
    slate:   {ch:0.17, len:[0.55,1.25], depth:0.58, cap:'flat',    palette:['#5f6a72','#566068','#6d7880','#4c555d','#7a858c']},
    // mix = each stone's size as a multiple of a fieldstone (0.30 m course, 0.42-0.86 m long, 0.62 m deep)
    boulder: {ch:0.36, len:[0.42,0.86], depth:0.62, cap:'none', mix:[1.0,1.5],   palette:['#a79e8c','#8e8778','#b8ae9a','#7d7769','#9b917e']},
    huge:    {ch:0.88, len:[0.42,0.86], depth:0.62, cap:'none', mix:[2.85,3.15], palette:['#9c9688','#878175','#aca594','#757064','#918a7b']}
  };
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
  const DIG = {secs:100, strips:4, crew:4, cart:30, lift:12, reach:0.88, pips:120, look:1.5, lane:1.65};
  function looseGeo(){ if(!DIGGER.cartful){ const rr = mulberry(733), L = []; for(let i=0;i<20;i++) L.push([((i%4)-1.5)*0.17+(rr()-.5)*0.05, 0.2+(i > 11 ? 0.15 : 0)+rr()*0.03, (((i%12)/4|0)-1)*0.26+(i > 11 ? 0.1 : 0)+(rr()-.5)*0.06, 0.115+rr()*0.04]); DIGGER.cartful = lumps(L, rr); DIGGER.cartful.userData.shared = true; } return DIGGER.cartful; }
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
  const geos = () => { const G = villagerGeos(); return geos.all || (geos.all = {cart:G.cart, wheel:G.wheel, block:boulderGeo(1), stones:looseGeo()}); };
  const build = seed => { const c = {seed:seed || 1, home:null, load:0, loose:0}; cartMake(c); const K = c.cart; K.x = K.z = K.y = K.yaw = 0; const m = Object.assign({c}, {g:K.g, tilt:K.tilt, wl:K.wl, wr:K.wr}); pose(m, 'parked', 0, 0); return m; };
  function pose(m, name, t, dt){ const c = m.c, K = c.cart, out = name !== 'parked'; c.load = name === 'block' ? 1 : 0; c.loose = name === 'stones' ? DIG.cart : 0; K.pitch += ((out ? 0 : 0.2)-K.pitch)*Math.min(1, dt*8 || 1); if(name === 'pulled') K.roll += dt*1.25/0.45; cartDraw(c); }
  return {geos, build, pose};
})();
function handcartGeos(...a){ return HANDCART.geos(...a); }
function buildHandcart(seed){ return HANDCART.build(seed); }
function poseHandcart(m, pose, t, dt){ HANDCART.pose(m, pose, t, dt); }
