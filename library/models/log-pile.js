// ===== MODEL: logPile =====
// Felled logs stacked four, three, two and one, as at a build site. Size: 3.9 m long, 2 m wide. Meshes: 1.
// Pivots: g (the whole model, on the ground).
// Poses: few, half, full.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const LOGPILE = (() => {
  const surfH = () => 0;
  // ---- from the game, word for word
  function partsGeo(parts, rr){                                                     // merge coloured pieces into one flat-shaded geometry
    const pos = [], cl = [];
    for(const [g0, m, set] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const P = g.attributes.position;
      for(let i=0;i<P.count;i+=3){ const c = set[(rr()*set.length)|0]; for(let k=0;k<3;k++){ pos.push(P.getX(i+k), P.getY(i+k), P.getZ(i+k)); cl.push(c.r, c.g, c.b); } }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); return out;
  }
  const SITE = {r:2.4, show:30, stack:10};
  const siteTurn = b => b.turn === null || b.turn === undefined ? (b.seed%628)/100 : b.turn;
  const siteAt = (b, lx, lz) => { const a = siteTurn(b), cs = Math.cos(a), sn = Math.sin(a); return [lx*cs+lz*sn, -lx*sn+lz*cs]; };
  function siteLogs(b){                                                             // the stack: four on the ground, then three, two and one. Ten shown; the count goes on
    if(b.timber){ b.group.remove(b.timber); b.timber.geometry.dispose(); b.timber = null; }
    const n = b.stage ? 0 : Math.min(b.logs, SITE.stack); if(!n) return;      // (once it is being built the logs are the carpenter's pile)
    const a = siteTurn(b)+Math.PI/2, rr = mulberry(b.seed+17), parts = [], BARKC = ['#6b5440', '#5f4a38', '#75604a'].map(col), CUT = ['#e3cf9f', '#d8c290'].map(col), R = 0.24;
    const ROW = [[0, -0.75], [0, -0.25], [0, 0.25], [0, 0.75], [1, -0.5], [1, 0], [1, 0.5], [2, -0.25], [2, 0.25], [3, 0]];
    for(let i=0;i<n;i++){
      // each lies along the ground under it and not level: on a slope a level log has one end buried and the other in the air
      const [lv, off] = ROW[i], [x, z] = siteAt(b, (rr()-.5)*0.3, -2.55+off), ya = a+(rr()-.5)*0.05, ex = Math.sin(ya)*1.95, ez = Math.cos(ya)*1.95;
      const h1 = surfH(b.x+x+ex, b.z+z+ez), h2 = surfH(b.x+x-ex, b.z+z-ez), y = (h1+h2)/2+R+lv*R*1.72, q = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI/2-Math.atan2(h1-h2, 3.9), ya, 0, 'YXZ'));
      const T = (dy, g, set) => parts.push([g, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1, 1)).multiply(new THREE.Matrix4().makeTranslation(0, dy, 0)), set]);
      T(0, new THREE.CylinderGeometry(R*0.92, R, 3.9, 8), BARKC); T(1.955, new THREE.CylinderGeometry(R*0.9, R*0.9, 0.02, 8), CUT); T(-1.955, new THREE.CylinderGeometry(R*0.98, R*0.98, 0.02, 8), CUT);
    }
    const m = b.timber = new THREE.Mesh(partsGeo(parts, rr), chickMat); m.castShadow = true; m.receiveShadow = true; b.group.add(m);
  }
  // ---- the same model behind the library's three functions
  const SIZES = {few:3, half:7, full:10}, cache = {};
  const geoOf = (seed, name) => { const k = seed+':'+name; if(!cache[k]){ const g = cache[k] = ((seed, n) => { const b = {x:0, z:0, seed, logs:n, turn:0, stage:0, timber:null, group:new THREE.Group()}; siteLogs(b); return b.timber.geometry.translate(0, 0, 2.55); })(seed, SIZES[name] === undefined ? SIZES['full'] : SIZES[name]); g.userData.shared = true; } return cache[k]; };
  const geos = () => geos.all || (geos.all = {body:geoOf(1, 'full')});
  const build = seed => { const g = new THREE.Group(), body = new THREE.Mesh(geoOf(seed || 1, 'full'), chickMat); body.castShadow = true; g.add(body); return {g, body, seed:seed || 1}; };
  const pose = (m, name) => { m.body.geometry = geoOf(m.seed, name); };
  return {geos, build, pose};
})();
function logPileGeos(...a){ return LOGPILE.geos(...a); }
function buildLogPile(seed){ return LOGPILE.build(seed); }
function poseLogPile(m, pose, t, dt){ LOGPILE.pose(m, pose, t, dt); }
