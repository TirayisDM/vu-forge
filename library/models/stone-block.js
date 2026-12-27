// ===== MODEL: stoneBlock =====
// A rough-cut building block, six shapes, singly or stacked twelve to a course as at a build site. Size: about 0.6 x 0.4 x 0.5 m a block. Meshes: 1.
// Pivots: g (the whole model, on the ground).
// Poses: one, pile, stack. (pile: the five a miner stacks; stack: thirty)
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const STONEBLOCK = (() => {
  // ---- from the game, word for word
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
  function blockStack(n, seed, at){                                                 // n rough-cut blocks as ONE geometry, so a stack of thirty is one draw and not thirty
    const pos = [], cl = [], rr = mulberry(seed+91), m4 = new THREE.Matrix4(), v = new THREE.Vector3();
    for(let i=0;i<n;i++){
      const g = boulderGeo(seed+i), Pg = g.attributes.position, Cg = g.attributes.color, q = at(i, rr);
      m4.makeRotationFromEuler(new THREE.Euler((rr()-.5)*0.1, q[3], (rr()-.5)*0.1)).setPosition(q[0], q[1], q[2]);
      for(let k=0;k<Pg.count;k++){ v.fromBufferAttribute(Pg, k).applyMatrix4(m4); pos.push(v.x, v.y, v.z); cl.push(Cg.getX(k), Cg.getY(k), Cg.getZ(k)); }
    }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); return out;
  }
  // ---- the same model behind the library's three functions
  const STACK = {one:1, pile:5, stack:30}, cache = {};
  const geoOf = (seed, n) => { const k = seed+':'+n; if(!cache[k]){ cache[k] = blockStack(n, seed, (i, rr) => n === 5 ? [[-0.66, 0, 0.66, -0.33, 0.33][i], 0.2+(i > 2 ? 0.42 : 0), 0, (rr()-.5)*0.5] : [n > 1 ? (i%4-1.5)*0.68 : 0, 0.22+((i/12)|0)*0.42, n > 1 ? (((i%12)/4|0)-1)*0.56 : 0, (rr()-.5)*0.3]); cache[k].userData.shared = true; } return cache[k]; };
  const geos = () => geos.all || (geos.all = {one:geoOf(1, 1), pile:geoOf(1, 5), stack:geoOf(1, 30)});
  const build = seed => { const g = new THREE.Group(), body = new THREE.Mesh(geoOf(seed || 1, 1), chickMat); body.castShadow = true; g.add(body); return {g, body, seed:seed || 1}; };
  const pose = (m, name) => { m.body.geometry = geoOf(m.seed, STACK[name] || 1); };
  return {geos, build, pose};
})();
function stoneBlockGeos(...a){ return STONEBLOCK.geos(...a); }
function buildStoneBlock(seed){ return STONEBLOCK.build(seed); }
function poseStoneBlock(m, pose, t, dt){ STONEBLOCK.pose(m, pose, t, dt); }
