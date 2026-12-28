// ===== MODEL: rabbit =====
// A wild rabbit that hops, sits up to look round, grazes and freezes flat. Size: 0.35 m long. Meshes: 3.
// Pivots: g (at the feet), body (haunches), headG, hind (hind legs).
// Poses: sit, hop, run, graze, freeze.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const RABBIT = (() => {
  const scene = {add(){}, remove(){}};
  const surfH = () => 0;
  const heldSeed = s => s;
  const heldName = () => '';
  // ---- from the game, word for word
  const lerp = (a,b,t) => a+(b-a)*t;
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  const rabbits = [];
  let rabbitGeo = [];
  function rabbitGeos(v){
    if(rabbitGeo[v]) return rabbitGeo[v];
    const S = a => a.map(col), COAT = v ? S(['#8d8a85', '#7c7975', '#9a9792', '#84817c', '#a3a09b']) : S(['#b08d62', '#a17e55', '#bd9b70', '#96744e', '#c4a57c']),
          PALE = v ? S(['#cfcac0', '#c2bdb3']) : S(['#dcc9a6', '#cfbb96']), WHITE = S(['#f4f1ea']), EAR = v ? S(['#8a827d', '#b39a92']) : S(['#a17e55', '#c9a58c']), EYE = S(['#15110d']), NOSE = S(['#5a4038']);
    const rr = mulberry(2203+v);
    const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
    const merge = parts => {
      const pos = [], cl = [];
      for(const [g0, m, pick] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const P = g.attributes.position;
        for(let i=0;i<P.count;i+=3){
          const set = typeof pick === 'function' ? pick((P.getY(i)+P.getY(i+1)+P.getY(i+2))/3) : pick, c = set[(rr()*set.length)|0];
          for(let k=0;k<3;k++){ pos.push(P.getX(i+k), P.getY(i+k), P.getZ(i+k)); cl.push(c.r, c.g, c.b); }
        }
        g.dispose(); if(g !== g0) g0.dispose(); }
      const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
      out.computeVertexNormals(); out.userData.shared = true; return out;
    };
    const ico = (r, d) => new THREE.IcosahedronGeometry(r, d), box = (a, b, c) => new THREE.BoxGeometry(a, b, c), belly = y => y < 0.0 ? PALE : COAT;
    return rabbitGeo[v] = {
      // origin at the haunches, where the body pivots when the rabbit sits up
      body: merge([[ico(0.085, 1), M4(0, 0.04, 0.115, -0.08, 0, 0, 0.84, 0.82, 1.5), belly], [ico(0.088, 1), M4(0, 0.045, 0, 0, 0, 0, 0.96, 0.98, 1.02), belly],
                   [ico(0.034, 0), M4(0, 0.05, -0.09), WHITE], [box(0.026, 0.085, 0.03), M4(0.04, -0.045, 0.175), COAT], [box(0.026, 0.085, 0.03), M4(-0.04, -0.045, 0.175), COAT]]),
      // origin at the neck
      head: merge([[ico(0.056, 1), M4(0, 0.02, 0.035, 0, 0, 0, 0.9, 0.94, 1.16), y => y < 0.0 ? PALE : COAT], [box(0.02, 0.016, 0.014), M4(0, 0.012, 0.098), NOSE],
                   [box(0.024, 0.115, 0.012), M4(0.024, 0.115, 0.0, -0.28, 0, -0.12), EAR], [box(0.024, 0.115, 0.012), M4(-0.024, 0.115, 0.0, -0.28, 0, 0.12), EAR],
                   [box(0.01, 0.013, 0.013), M4(0.047, 0.036, 0.05), EYE], [box(0.01, 0.013, 0.013), M4(-0.047, 0.036, 0.05), EYE]]),
      // origin on the ground under the haunches
      hind: merge([[ico(0.05, 0), M4(0.066, 0.07, -0.005, 0, 0, 0, 0.6, 1, 1.2), COAT], [ico(0.05, 0), M4(-0.066, 0.07, -0.005, 0, 0, 0, 0.6, 1, 1.2), COAT],
                   [box(0.034, 0.028, 0.13), M4(0.062, 0.014, 0.02), PALE], [box(0.034, 0.028, 0.13), M4(-0.062, 0.014, 0.02), PALE]])
    };
  }
  function addRabbit(b, seed0){
    const seed = heldSeed(seed0), r = mulberry(seed), v = r() < 0.5 ? 0 : 1, geo = rabbitGeos(v), g = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();
    const mk = (ge, parent) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; parent.add(m); return m; };
    mk(geo.body, body); head.position.set(0, 0.085, 0.215); mk(geo.head, head); body.add(head); body.position.set(0, 0.09, -0.09);
    const hind = mk(geo.hind, g); hind.position.set(0, 0, -0.09); g.add(body); g.rotation.order = 'YXZ'; g.scale.setScalar(0.92+r()*0.2);
    const c = {b, name:heldName(seed0), x:b.x, z:b.z, y:b.y, yaw:r()*6.283, seed, rnd:r, state:'burrow', t:1+r()*3, wp:null, v:0, ph:0, hopY:0, sitUp:0, nib:0, flat:0,
               chk:0, head:0, det:0, detT:0, side:r() < 0.5 ? 1 : -1, go:true, ax:b.x, az:b.z, stuck:0, shy:0, g, body, headG:head, hind};
    g.visible = false; g.userData.rabbit = c; scene.add(g); rabbits.push(c); b.rabbits.push(c); return c;
  }
  // ---- the same model behind the library's three functions
  const MOODS = {sit:(now, c) => ({sitT:1}), hop:(now, c) => ({v:1.2}), run:(now, c) => ({v:5}), graze:(now, c) => ({nibT:1}), freeze:(now, c) => ({flatT:1})};
  const make = seed => addRabbit({x:0, z:0, y:0, rabbits:[]}, seed || 1);
  const geos = (() => { let G = null; return () => { if(!G){ G = {}; let n = 0; const m = make(1); m.g.traverse(o => { if(o.isMesh && !Object.values(G).includes(o.geometry)) G['part'+(++n)] = o.geometry; }); } return G; }; })();
  const build = seed => { const c = make(seed); c.v = 0; c.ph = 0; c.yaw = 0; c.x = c.z = c.y = 0; c.g.visible = true; c.g.traverse(o => { if(o.isMesh) o.castShadow = true; }); pose(c, 'sit', 0, 0); return c; };
  function pose(c, name, t, dt){
    const now = t*1000, mood = Object.assign({v:0, state:''}, (MOODS[name] || MOODS.sit)(now, c)), {sitT = 0, nibT = 0, flatT = 0} = mood, moving = mood.v > 0;
    c.state = mood.state; c.v += (mood.v-c.v)*Math.min(1, dt*6); c.x = c.z = c.yaw = 0;

    do {
  // ---- pose: a hopping gait, sitting up on the haunches, nose down to graze, or pressed flat
      const fast = clamp((c.v-1.5)/3, 0, 1), hopLen = lerp(0.3, 0.95, fast);
      c.ph += c.v*dt*Math.PI/hopLen;
      const arc = c.v > 0.08 ? Math.abs(Math.sin(c.ph)) : 0, k = Math.min(1, dt*6);
      c.sitUp += (sitT-c.sitUp)*k; c.nib += (nibT-c.nib)*k; c.flat += (flatT-c.flat)*k;
      c.y += (surfH(c.x, c.z)-c.y)*Math.min(1, dt*20);
      c.g.position.set(c.x, c.y+arc*lerp(0.05, 0.13, fast), c.z); c.g.rotation.set(c.v > 0.08 ? Math.cos(c.ph)*Math.sign(Math.sin(c.ph))*-0.22*lerp(0.6, 1, fast) : 0, c.yaw, 0);
      c.body.rotation.x = -0.85*c.sitUp+0.16*c.nib; c.body.position.y = 0.09-0.035*c.flat;
      c.headG.rotation.x = 0.55*c.sitUp+0.5*c.nib+(c.nib > 0.5 ? Math.sin(now*0.02)*0.06 : 0)+0.25*c.flat; c.headG.rotation.y = c.sitUp > 0.5 ? Math.sin(now*0.0013+c.seed)*0.8 : 0;
      c.hind.rotation.x = arc*lerp(0.5, 1.0, fast);
    } while(false);

  }
  return {geos, build, pose};
})();
function rabbitGeos(...a){ return RABBIT.geos(...a); }
function buildRabbit(seed){ return RABBIT.build(seed); }
function poseRabbit(m, pose, t, dt){ RABBIT.pose(m, pose, t, dt); }
