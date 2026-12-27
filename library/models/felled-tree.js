// ===== MODEL: felledTree =====
// A tree cut down by the lumberjack: the stump, pale chips round it, and the trunk with its crown falling or lying. Seeds run through broadleaf, pine, aspen, apple, orange and blossom. Size: up to 6 m long. Meshes: 3.
// Pivots: g (the stump), log (at the cut).
// Poses: cut, falling, down, stump, rotten.
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const FELLEDTREE = (() => {
  const scene = {add(){}, remove(){}};
  const surfH = () => 0;
  const groundH = () => 0;
  const tidyName = () => '';
  const cardFor = null;                      // parts of the game this model does not use
  const REVIVE = {secs:0}, isBush = d => d.k === 'bush', closeCard = () => {}, rotStump = () => {};
  // ---- from the game, word for word
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  const stumps = [];
  const LUMBER = {reach:1.2, side:60, total:180, chips:90, grow:5, watch:6, max:150, look:5, tries:6, day:2, dead:0.5, maxDead:1000, rot:2};
  const GREENS = ['#5f9150','#74a657','#4f8253','#8bb45c','#6a9a4a'].map(col);
  const PLANT_KINDS = {
    bush:{h:1.2, gap:1.15, r:0.6}, tree:{h:5, gap:3.6, r:1.3}, pine:{h:5.5, gap:3.0, r:1.3}, aspen:{h:7, gap:1.9, r:0.8},
    apple:{h:3.6, gap:3.0, r:1.2}, orange:{h:3.6, gap:3.0, r:1.2}, blossom:{h:3.8, gap:3.0, r:1.2}
  };
  const PINE_GREENS = ['#2f5d3a','#3a6b40','#28523a','#35633c'].map(col);
  const ASPEN_GREENS = ['#9cbf5a','#b3c95c','#8db552','#c2cf66'].map(col);
  const ORCHARD_GREENS = ['#5c9448','#6aa150','#528a44'].map(col);
  const BARK = col('#6b5440');
  const BARK_PALE = col('#d6d3c4');
  const BARK_DARK = col('#55412f');
  function partsGeo(parts, rr){                                                     // merge coloured pieces into one flat-shaded geometry
    const pos = [], cl = [];
    for(const [g0, m, set] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const P = g.attributes.position;
      for(let i=0;i<P.count;i+=3){ const c = set[(rr()*set.length)|0]; for(let k=0;k<3;k++){ pos.push(P.getX(i+k), P.getY(i+k), P.getZ(i+k)); cl.push(c.r, c.g, c.b); } }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); return out;
  }
  function treeSpec(k, q){                                                          // rough sizes of each kind of tree, for the log
    if(k === 'pine') return {h:4.7*q, r:0.17*q, bark:[BARK_DARK], greens:PINE_GREENS, crowns:[{y:1.95*q, r:0.95*q, ry:2.3*q, cone:true}, {y:3.15*q, r:0.75*q, ry:2.0*q, cone:true}, {y:4.2*q, r:0.52*q, ry:1.7*q, cone:true}]};
    if(k === 'aspen') return {h:3.7*q, r:0.1*q, bark:[BARK_PALE], greens:ASPEN_GREENS, crowns:[{y:4.5*q, r:0.75*q, ry:1.9*q}, {y:5.7*q, r:0.55*q, ry:1.2*q}]};
    if(k === 'apple' || k === 'orange' || k === 'blossom') return {h:1.5*q, r:0.15*q, bark:[BARK], greens:ORCHARD_GREENS, crowns:[{y:2.4*q, r:1.15*q, ry:1.0*q}]};
    return {h:1.8*q, r:0.22*q, bark:[BARK], greens:GREENS, crowns:[{y:2.5*q, r:1.45*q, ry:1.3*q}, {y:3.55*q, r:1.0*q, ry:0.9*q}]};
  }
  function chipsMesh(x, z, seed){                                                   // pale chips round the foot of the tree; drawn a few at a time as the cutting goes on
    const rr = mulberry(seed*3+11), pos = [], cl = [], PALE = ['#e8d6ae', '#dcc79a', '#f0e2bf', '#cdb588'].map(col), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
    for(let i=0;i<LUMBER.chips;i++){
      const a = rr()*6.283, d = 0.32+Math.pow(rr(), 0.7)*1.35, cx = x+Math.sin(a)*d, cz = z+Math.cos(a)*d, g = new THREE.BoxGeometry(0.05+rr()*0.07, 0.012+rr()*0.012, 0.03+rr()*0.04).toNonIndexed();
      g.applyMatrix4(m4.compose(v.set(cx, surfH(cx, cz)+0.015, cz), q.setFromEuler(new THREE.Euler((rr()-.5)*0.5, rr()*6.283, (rr()-.5)*0.5)), one));
      const P = g.attributes.position, c = PALE[(rr()*PALE.length)|0]; for(let k=0;k<P.count;k++){ pos.push(P.getX(k), P.getY(k), P.getZ(k)); cl.push(c.r, c.g, c.b); } g.dispose();
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); geo.computeVertexNormals(); geo.setDrawRange(0, 0);
    const m = new THREE.Mesh(geo, chickMat); m.receiveShadow = true; m.frustumCulled = false; m.userData.chips = true; scene.add(m); return m;
  }
  const showChips = (m, n) => m.geometry.setDrawRange(0, clamp(n|0, 0, LUMBER.chips)*36);
  function addStump(d){
    const st = {x:+d.x, z:+d.z, k:PLANT_KINDS[d.k] && !isBush(d) ? d.k : 'tree', q:clamp(+d.q || 1, 0.3, 3), seed:(d.seed|0) || 1, age:clamp(d.age|0, 0, d.dead ? 9999 : LUMBER.grow-1), tune:clamp(+d.tune || 0, 0, REVIVE.secs), rot:Math.max(LUMBER.rot, d.stands|0),
                yaw:d.yaw == null || !isFinite(d.yaw) ? null : +d.yaw, s:Number.isInteger(d.s) ? d.s : -1, name:tidyName(d.name), fall:d.fall === undefined ? 1 : d.fall, group:new THREE.Group(), tip:null, lift:0, dip:0, chips:d.chips || null, dead:!!d.dead, foot:null, grey:false};
    const sp = treeSpec(st.k, st.q), rr = mulberry(st.seed), CUT = ['#e3cf9f', '#d8c290'].map(col), ST = 0.32;
    const Tm = (x, y, z, sx, sy, sz, ry) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry || 0, 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
    const stump = new THREE.Mesh(partsGeo([[new THREE.CylinderGeometry(sp.r*1.0, sp.r*1.25, ST, 7), Tm(0, ST/2, 0), sp.bark], [new THREE.CylinderGeometry(sp.r*0.94, sp.r*0.94, 0.02, 7), Tm(0, ST+0.005, 0), CUT]], rr), chickMat);
    stump.castShadow = true; stump.receiveShadow = true; st.group.add(stump); st.foot = stump;
    if(st.yaw !== null){                                                             // the log: the trunk above the cut and the crown, lying where it fell
      const parts = [[new THREE.CylinderGeometry(sp.r*0.72, sp.r*1.05, sp.h-ST, 7), Tm(0, ST+(sp.h-ST)/2, 0), sp.bark], [new THREE.CylinderGeometry(sp.r*0.98, sp.r*0.98, 0.02, 7), Tm(0, ST+0.01, 0), CUT]];
      for(const c of sp.crowns) parts.push([c.cone ? new THREE.ConeGeometry(1, 1, 7) : new THREE.IcosahedronGeometry(1, 1), Tm((rr()-.5)*0.2*st.q, c.y, (rr()-.5)*0.2*st.q, c.r, c.ry, c.r, rr()*6), [sp.greens[(rr()*sp.greens.length)|0]]]);
      const log = new THREE.Mesh(partsGeo(parts, rr), chickMat); log.castShadow = true; log.receiveShadow = true;
      st.tip = new THREE.Group(); st.tip.add(log); st.tip.rotation.order = 'YXZ'; st.tip.rotation.y = st.yaw; st.lift = sp.r*0.75; st.group.add(st.tip);
      // it lies along the ground, not level: on a slope a level log hung in the air at its far end (seen in a rendered frame)
      const L = st.len = sp.h+sp.crowns[sp.crowns.length-1].y*0.35; st.dip = clamp(Math.atan2(groundH(st.x, st.z)-groundH(st.x+Math.sin(st.yaw)*L, st.z+Math.cos(st.yaw)*L), L), -0.7, 0.7);
    }
    st.group.position.set(st.x, groundH(st.x, st.z), st.z); st.group.userData.stump = st; scene.add(st.group);
    if(!st.chips && !stumpRotten(st)) st.chips = chipsMesh(st.x, st.z, st.seed); if(st.chips) showChips(st.chips, LUMBER.chips);
    greyStump(st); poseLog(st); stumps.push(st); if(st.tip) rotStump(st); return st;      // (one with no log and that old is from before they rotted: it stands till sunrise)
  }
  const stumpRotten = st => st.dead && st.age >= st.rot;
  const DEAD_WOOD = col('#97989a');
  function greyStump(st){                                                            // a dead one weathers grey, the first morning there is no sapling on it
    if(!st.dead || st.grey || st.age < 1 || !st.foot) return; const C = st.foot.geometry.attributes.color, c = new THREE.Color(); st.grey = C.array.slice();      // its own colours, to go back to
    for(let i=0;i<C.count;i++){ c.setRGB(C.getX(i), C.getY(i), C.getZ(i)).lerp(DEAD_WOOD, 0.9); C.setXYZ(i, c.r, c.g, c.b); } C.needsUpdate = true;
  }
  function poseLog(st){ if(!st.tip) return; const f = clamp(st.fall, 0, 1), a = (Math.PI/2+st.dip)*(f < 0.86 ? Math.pow(f/0.86, 2.2) : 1-0.035*Math.sin((f-0.86)/0.14*Math.PI)); st.tip.rotation.x = a; st.tip.position.y = st.lift*Math.sin(a); }
  // ---- the same model behind the library's three functions
  const KINDS = ['tree', 'pine', 'aspen', 'apple', 'orange', 'blossom'], make = seed => addStump({x:0, z:0, k:KINDS[(seed-1)%6], q:1, seed, yaw:0, fall:0, dead:true});
  const geos = () => { if(!geos.all){ const st = make(1); geos.all = {stump:st.foot.geometry, log:st.tip.children[0].geometry, chips:st.chips.geometry}; for(const k in geos.all) geos.all[k].userData.shared = true; } return geos.all; };
  const build = seed => { const st = make(seed || 1), g = st.group; g.add(st.chips); g.traverse(o => { if(o.isMesh) o.castShadow = true; }); const m = {g, st, log:st.tip}; pose(m, 'cut', 0, 0); return m; };
  function pose(m, name, t){ const st = m.st; st.tip.visible = name !== 'stump' && name !== 'rotten'; st.fall = name === 'cut' ? 0 : name === 'falling' ? (t%3)/2 : 1; poseLog(st); if(name === 'rotten'){ st.age = 1; greyStump(st); } else if(st.grey){ const C = st.foot.geometry.attributes.color; C.array.set(st.grey); C.needsUpdate = true; st.grey = false; st.age = 0; } }
  return {geos, build, pose};
})();
function felledTreeGeos(...a){ return FELLEDTREE.geos(...a); }
function buildFelledTree(seed){ return FELLEDTREE.build(seed); }
function poseFelledTree(m, pose, t, dt){ FELLEDTREE.pose(m, pose, t, dt); }
