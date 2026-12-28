// ===== MODEL: fieldStones =====
// A heap of loose field stones, small, middling or large, and the same with ore showing. Size: 0.5 to 1.5 m across. Meshes: 1.
// Pivots: g (the whole model, on the ground).
// Poses: small, medium, large, coal, iron, copper, silver, gold.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const FIELDSTONES = (() => {
  const surfH = () => 0;
  // ---- from the game, word for word
  const STYLES = {
    field:   {ch:0.30, len:[0.42,0.86], depth:0.62, cap:'upright', palette:['#9a968c','#8b8a84','#a8a191','#7f7c74','#b3ab9a','#8f8676']},
    slate:   {ch:0.17, len:[0.55,1.25], depth:0.58, cap:'flat',    palette:['#5f6a72','#566068','#6d7880','#4c555d','#7a858c']},
    // mix = each stone's size as a multiple of a fieldstone (0.30 m course, 0.42-0.86 m long, 0.62 m deep)
    boulder: {ch:0.36, len:[0.42,0.86], depth:0.62, cap:'none', mix:[1.0,1.5],   palette:['#a79e8c','#8e8778','#b8ae9a','#7d7769','#9b917e']},
    huge:    {ch:0.88, len:[0.42,0.86], depth:0.62, cap:'none', mix:[2.85,3.15], palette:['#9c9688','#878175','#aca594','#757064','#918a7b']}
  };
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
  function stoneHeap(n, seed, cx, cz, yaw, ox, oz){
    const show = Math.min(n, Math.round(3+3.1*Math.sqrt(n))), rr = mulberry(seed+57), c = Math.cos(yaw), s = Math.sin(yaw), list = []; let left = show;
    for(let lv=0, a=6, b=6; left > 0 && a > 0; lv++, a--, b--){
      if(lv === 0 && show < 30){ a = b = show < 6 ? 2 : show < 14 ? 3 : show < 22 ? 4 : 5; }                    // a small heap is small on the ground, and not one thin course
      const at = []; for(let i=0;i<a*b;i++) at.push([(i%a)-(a-1)/2, ((i/a)|0)-(b-1)/2]); at.sort((p, q) => Math.hypot(p[0], p[1])-Math.hypot(q[0], q[1]));
      for(const p of at){ if(left-- <= 0) break; const u = p[0]*0.235+(rr()-.5)*0.09, v = p[1]*0.225+(rr()-.5)*0.09, x = cx+u*c+v*s, z = cz-u*s+v*c; list.push([x-ox, surfH(x, z)+0.1+lv*0.165+(rr()-.5)*0.04, z-oz, 0.12+rr()*0.055]); }
    }
    return lumps(list, rr);
  }
  const LODES = [['coal', 35, ['#1b1b1f', '#26262b', '#131316']], ['iron', 25, ['#8a4a2c', '#7a3f26', '#9c5734']], ['copper', 20, ['#37806b', '#8c5a38', '#4a9079']], ['silver', 15, ['#cfd5da', '#b9c0c6', '#e2e6e9']], ['gold', 5, ['#dcaa2a', '#e9bd45', '#c8951c']]];
  const lodeOf = k => LODES.find(q => q[0] === k) || null;
  function colourGeo(g, set, rr, part){ const C = g.attributes.color; for(let i=0;i<C.count;i+=3) if(rr() < part){ const c = set[(rr()*set.length)|0]; for(let k=0;k<3;k++) C.setXYZ(i+k, c.r, c.g, c.b); } return g; }
  // ---- the same model behind the library's three functions
  const SIZES = {small:[8], medium:[60], large:[300], coal:[80, 'coal'], iron:[80, 'iron'], copper:[80, 'copper'], silver:[80, 'silver'], gold:[80, 'gold']}, cache = {};
  const geoOf = (seed, name) => { const k = seed+':'+name; if(!cache[k]){ const g = cache[k] = ((seed, [n, ore]) => { const g = stoneHeap(n, seed, 0, 0, 0, 0, 0); return ore ? colourGeo(g, lodeOf(ore)[2].map(col), mulberry(seed+905), 0.62) : g; })(seed, SIZES[name] === undefined ? SIZES['medium'] : SIZES[name]); g.userData.shared = true; } return cache[k]; };
  const geos = () => geos.all || (geos.all = {body:geoOf(1, 'medium')});
  const build = seed => { const g = new THREE.Group(), body = new THREE.Mesh(geoOf(seed || 1, 'medium'), chickMat); body.castShadow = true; g.add(body); return {g, body, seed:seed || 1}; };
  const pose = (m, name) => { m.body.geometry = geoOf(m.seed, name); };
  return {geos, build, pose};
})();
function fieldStonesGeos(...a){ return FIELDSTONES.geos(...a); }
function buildFieldStones(seed){ return FIELDSTONES.build(seed); }
function poseFieldStones(m, pose, t, dt){ FIELDSTONES.pose(m, pose, t, dt); }
