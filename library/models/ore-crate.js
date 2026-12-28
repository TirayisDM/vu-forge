// ===== MODEL: oreCrate =====
// One open-top ore crate on its own, to be set on a wagon, carried or put down: the very crate of the Unt'gar mine yard, slatted like an old apple crate, with a painted diamond in the ore's colours on both ends. Size: 1.22 m long (x), 0.91 m tall, 0.91 m wide (4 x 3 x 3 ft). Meshes: 2. Triangles: 712 full.
// Pivots: load3d (the ore; scale.y is how full). The origin is the middle of the crate's underside.
// Poses: state (set m.load, 0 to 1), empty, half, full, and coal, iron, copper, silver, gold (full). Extra groups: none. Needs untgar.js and untgar-mine.js: the crate is cut out of mineYardGeos, so a change there changes it here.
const ORECRATE = {
  SIZE:[1.22, 0.914, 0.914], FLOOR:0.04,                                         // m: length (x), height, width (z); how far a part load is lifted onto the crate's floor
  KINDS:['coal', 'iron', 'copper', 'silver', 'gold'],
  cache:{}
};
// i: which of the yard's eight crates (they differ a little in their boards and lumps)
function oreCrateGeos(ore, i){
  const o = ORECRATE.KINDS.includes(ore) ? ore : 'iron', n = ((i || 0) % 8+8) % 8, key = o+'_'+n; if(ORECRATE.cache[key]) return ORECRATE.cache[key];
  const yard = mineYardGeos(o, 0), at = MINEYARD.spot(n);
  const cut = (geo, count) => { const out = new THREE.BufferGeometry(); for(const a of ['position', 'color']) out.setAttribute(a, new THREE.Float32BufferAttribute(geo.attributes[a].array.slice(n*count*3, (n+1)*count*3), 3)); out.translate(-at.x, -at.y, -at.z); out.computeVertexNormals(); out.userData.shared = true; return out; };
  return ORECRATE.cache[key] = {crate:cut(yard.crates, yard.crateTris), load:cut(yard.ores, yard.oreTris)};
}
function buildOreCrate(seed, ore){
  const kind = ORECRATE.KINDS.includes(ore) ? ore : 'iron', n = (seed || 1)-1, geo = oreCrateGeos(kind, n), g = new THREE.Group(), mk = q => { const m = new THREE.Mesh(q, chickMat); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  return {g, crate:mk(geo.crate), load3d:mk(geo.load), ore:kind, own:kind, n, seed, load:1};
}
function poseOreCrate(m, pose, t, dt){
  const kind = ORECRATE.KINDS.includes(pose) ? pose : m.own; if(kind !== m.ore){ const geo = oreCrateGeos(kind, m.n); m.crate.geometry = geo.crate; m.load3d.geometry = geo.load; m.ore = kind; }
  if(pose !== 'state') m.load = pose === 'empty' ? 0 : pose === 'half' ? 0.5 : 1;
  const q = Math.max(0, Math.min(1, m.load)); m.load3d.visible = q > 0.02; m.load3d.scale.y = Math.max(0.05, q); m.load3d.position.y = ORECRATE.FLOOR*(1-q);
}
