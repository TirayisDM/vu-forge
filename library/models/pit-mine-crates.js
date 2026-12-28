// ===== MODEL: pitMineCrates =====
// The open pit mine with its ore in crates: the original pit (or one of its four other designs) and, on the rim beside the head of the ramp where the miners bring the ore up, a row of eight open-top crates, the same crates as at the Unt'gar mines. The miners fill them from the pit side, a carter takes them from the outside. The pit itself is not changed. Size: 16.7 m across, 9.1 m deep; the crates reach 10.8 m out from the middle and stand 0.91 m above the rim. Meshes: 4, 5 in winter. Triangles: about 5,700 for the crates (770 more in winter), plus the 5,500 to 11,800 of the pit.
// Pivots: g (the middle of the pit floor; set g.position.y to minus the depth, as for pitMine), row (the crates, on the rim).
// Poses: coal, iron, copper, silver, gold, half (dug half way: no ore yet, so no crates), and spring, summer, autumn, winter (iron, dressed for the season). Set m.stock (0 to 8 crates filled) at any time. Extra groups: none. Needs untgar.js, untgar-mine.js, ore-crate.js, pit-mine.js, dressing.js, work-kit.js and work-site-style.js.
const PITCRATES = {
  COUNT:8, STEP:0.96, Z:10.2, DEEP:9.144,                                        // crates; spacing along x; distance of the row from the middle of the pit, which is where the game piles the ore (its rim 8.5 m + 1.7 m); depth of the finished pit
  SPOT:i => ({x:(i-3.5)*0.96, z:10.2, yaw:Math.PI/2}),                           // crate i, its long side pointing away from the pit
  FILL:i => ({x:(i-3.5)*0.96, z:9.05, yaw:0}),                                   // where a miner stands to fill crate i, and which way he faces
  TAKE:i => ({x:(i-3.5)*0.96, z:11.6, yaw:Math.PI}),                             // where a carter stands to take it
  cache:{}
};
// ground: (x, z) => height of the land there above the rim, in the pit's own frame; left out, the land is level
function pitMineCratesGeos(ore, ground){
  const C = PITCRATES, o = ORECRATE.KINDS.includes(ore) ? ore : 'iron'; if(!ground && C.cache[o]) return C.cache[o];
  const row = part => { const pos = [], cl = []; for(let i=0;i<C.COUNT;i++){ const s = C.SPOT(i), g = part(i).clone().applyMatrix4(new THREE.Matrix4().makeRotationY(s.yaw).setPosition(s.x, ground ? ground(s.x, s.z) : 0, s.z)); pos.push(...g.attributes.position.array); cl.push(...g.attributes.color.array); g.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); out.computeVertexNormals(); out.userData.shared = !ground; return out; };
  // winter: snow along the top boards and on the corner posts; the ore is turned over too often to hold any
  const SNOW = ['#f3f6fa', '#e8eef6', '#fbfcfe'].map(col), rr = mulberry(6127), [L, H, W] = ORECRATE.SIZE, cap = () => { const pos = [], cl = [], put = (w, h, d, x, z) => { const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(), c = SNOW[(rr()*3)|0]; g.translate(x, H+h/2-0.03, z); pos.push(...g.attributes.position.array); for(let k=0;k<36;k++) cl.push(c.r, c.g, c.b); g.dispose(); };
    for(const s of [1, -1]){ put(L-0.1, 0.05+rr()*0.03, 0.05, 0, s*(W/2-0.012)); put(0.05, 0.05+rr()*0.03, W-0.1, s*(L/2-0.014), 0); for(const q of [1, -1]) put(0.1, 0.09+rr()*0.03, 0.1, s*(L/2-0.05), q*(W/2-0.05)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); return g; };
  const out = {crates:row(i => oreCrateGeos(o, i).crate), ores:row(i => oreCrateGeos(o, i).load), snow:row(cap)};
  if(!ground) C.cache[o] = out; return out;
}
// design: 0 the original pit (the default), 1 to 4 as pitMineStyle. season: 'spring', 'summer', 'autumn', 'winter' or nothing. opts: ore (the lode, otherwise iron), ground (see above)
function buildPitMineCrates(seed, design, season, opts){
  const o = opts || {}, m = buildPitMineStyle(seed || 1, design || 0, season), row = new THREE.Group(), mk = () => { const q = new THREE.Mesh(new THREE.BufferGeometry(), chickMat); q.castShadow = q.receiveShadow = true; row.add(q); return q; };
  row.position.y = PITCRATES.DEEP; m.g.add(row); Object.assign(m, {row, crates:mk(), ores:mk(), fill:mk(), snow:mk(), stock:8, own:ORECRATE.KINDS.includes(o.ore) ? o.ore : 'iron', ground:o.ground || null, ore:'', shown:-1, rows:{}});
  const dress = m.setSeason; m.setSeason = s => { dress(s); m.snow.visible = m.season === 'winter'; return m; }; m.snow.visible = m.season === 'winter';
  posePitMineCrates(m, m.own, 0, 0); return m;
}
function posePitMineCrates(m, pose, t, dt){
  const C = PITCRATES, half = pose === 'half', kind = ORECRATE.KINDS.includes(pose) ? pose : m.own, body = WORKKIT.SEASONS.includes(pose);
  posePitMineStyle(m, pose, t, dt); if(body && kind !== 'iron'){ if(m.design) m.body.geometry = pitMineStyleGeos(m.design, kind).body; else posePitMine(m, kind); }                 // a dressed pit keeps its own lode
  m.row.visible = !half; if(half) return;
  if(m.ore !== kind){ const geo = m.ground ? m.rows[kind] || (m.rows[kind] = pitMineCratesGeos(kind, m.ground)) : pitMineCratesGeos(kind), part = g => { const q = new THREE.BufferGeometry(); for(const a of ['position', 'normal', 'color']) q.setAttribute(a, g.attributes[a]); q.userData.shared = true; return q; };      // same data, its own draw range
    m.crates.geometry = geo.crates; m.ores.geometry = part(geo.ores); m.snow.geometry = geo.snow; m.ore = kind; m.shown = -1; }
  const st = Math.max(0, Math.min(C.COUNT, m.stock || 0)); if(m.shown === st) return; m.shown = st;
  // whole crates by draw range; the one being filled on its own
  const full = Math.floor(st+1e-6), part = st-full, each = m.ores.geometry.attributes.position.count/C.COUNT; m.ores.geometry.setDrawRange(0, each*full); m.ores.visible = full > 0; m.fill.visible = part > 0.02;
  if(m.fill.visible){ const s = C.SPOT(full); m.fill.geometry = oreCrateGeos(kind, full).load; m.fill.position.set(s.x, (m.ground ? m.ground(s.x, s.z) : 0)+ORECRATE.FLOOR*(1-part), s.z); m.fill.rotation.y = s.yaw; m.fill.scale.y = Math.max(0.05, part); }
}
