// ===== MODEL: mineCart =====
// A small wooden mine cart on iron wheels, sized for the Unt'gar, running on narrow rails. The tub tips forward over its front axle to empty. Size: tub 1.05 m long x 0.8 m wide (3.4 x 2.6 ft), rim 0.88 m above the rails (2.9 ft), 1.35 m long with the push bar. Meshes: 6 (5 drawn unless it is tipping). Triangles: about 1,380 full.
// Pivots: tub (front lower edge; rotation.x positive tips it forward), wheels[0..1] (front and rear axle; rotation.x rolls). Origin: on top of the rails, under the middle of the tub.
// Poses: rest, roll, tip, state (drive m.speed in m/s and m.tip 0 to 1). m.load 0 to 1 in every pose. Extra groups: none.
const MINECART = {
  GAUGE:0.6, R:0.15, RAIL:0.1,                                                 // m: between the rails, wheel radius, height of the rail tops above the ground
  BAR:[0.86, -0.72], LIP:[0.42, -0.53], HINGE:[0.36, 0.5],                     // [y, z] of the push bar, of the tub's rear lip where it is heaved up, and of the tipping hinge
  TIP:0.85, SPEED:0.82,                                                        // rad: full tip; m/s for the roll pose
  cache:{}
};
function mineCartGeos(v, ore){
  const key = v+'_'+ore; if(MINECART.cache[key]) return MINECART.cache[key];
  const C = MINECART, S = a => a.map(col), rr = mulberry(7103+v*31), WOOD = S([['#7d5f3f', '#725638', '#886947'], ['#7a6f60', '#6f6557', '#857a6a'], ['#5f4531', '#553d2b', '#694d37']][v]), IRON = S(['#45474a', '#3b3d40', '#505256']), RUST = S(['#6a4632', '#5d3d2c']);
  const ROCK = S(['#7a746b', '#6c675f', '#88827a', '#5f5a54']), ORE = S(MINEYARD.ORES[ore].c);
  const M4 = (x, y, z, rx, ry, rz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(1, 1, 1));
  const merge = parts => { const pos = [], cl = [];
    for(const [g0, m, set] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const Q = g.attributes.position;
      for(let i=0;i<Q.count;i+=3){ const c = set[(rr()*set.length)|0]; for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); } } g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); out.computeVertexNormals(); out.userData.shared = true; return out; };
  const box = (a, b, c) => new THREE.BoxGeometry(a, b, c), cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n), ico = r => new THREE.IcosahedronGeometry(r, 0), one = c => [c[(rr()*c.length)|0]];
  const out = {}, [hy, hz] = C.HINGE;
  // ---- frame: two sills, cross ties, axle boxes, push bar at the back ----
  const f = []; for(const s of [1, -1]){ f.push([box(0.08, 0.1, 1.12), M4(s*0.22, 0.27, 0), WOOD], [box(0.05, 0.62, 0.05), M4(s*0.3, 0.57, -0.65, -0.24), IRON]); for(const z of [0.33, -0.33]) f.push([box(0.06, 0.12, 0.12), M4(s*0.22, 0.17, z), IRON]); }
  f.push([box(0.56, 0.08, 0.1), M4(0, 0.28, 0.53), WOOD], [box(0.66, 0.08, 0.1), M4(0, 0.28, -0.55), WOOD], [cyl(0.028, 0.028, 0.76, 6), M4(0, C.BAR[0], C.BAR[1], 0, 0, Math.PI/2), WOOD]);
  out.frame = merge(f);
  // ---- one axle: two flanged wheels ----
  const w = [[cyl(0.025, 0.025, 0.7, 5), M4(0, 0, 0, 0, 0, Math.PI/2), IRON]]; for(const s of [1, -1]) w.push([cyl(C.R, C.R, 0.06, 10), M4(s*C.GAUGE/2, 0, 0, 0, 0, Math.PI/2), IRON], [cyl(C.R+0.025, C.R+0.025, 0.018, 10), M4(s*(C.GAUGE/2-0.04), 0, 0, 0, 0, Math.PI/2), RUST], [box(0.07, 0.24, 0.045), M4(s*C.GAUGE/2, 0, 0), RUST], [box(0.07, 0.045, 0.24), M4(s*C.GAUGE/2, 0, 0), RUST]);
  out.wheels = merge(w);
  // ---- tub, about its hinge: three boards a side leaning outward, iron corners and a rim ----
  const t = [[box(0.62, 0.05, 1.0), M4(0, 0.03-0.01, -0.5), WOOD]], z0 = -0.5;
  for(let i=0;i<3;i++){ const y = 0.13+i*0.165, o = i*0.035; for(const s of [1, -1]) t.push([box(0.045, 0.155, 1.0+o*1.4), M4(s*(0.315+o), y, z0, 0, 0, -s*0.2), one(WOOD)], [box(0.62+o*2, 0.155, 0.045), M4(0, y, z0+s*(0.49+o*0.7), s*0.13), one(WOOD)]); }
  for(const s of [1, -1]){ for(const e of [1, -1]) t.push([box(0.07, 0.52, 0.07), M4(s*0.36, 0.28, z0+e*0.515, e*0.13, 0, -s*0.2), IRON]); t.push([box(0.05, 0.04, 1.12), M4(s*0.405, 0.535, z0), IRON], [box(0.83, 0.04, 0.05), M4(0, 0.535, z0+s*0.545), IRON], [box(0.05, 0.52, 0.03), M4(s*0.38, 0.28, z0, 0, 0, -s*0.2), IRON]); }
  t.push([box(0.5, 0.05, 0.07), M4(0, C.LIP[0]-hy, C.LIP[1]-hz), IRON]);
  out.tub = merge(t);
  // ---- load: broken rock heaped in the tub, with some ore showing; origin on the tub floor ----
  const L = [[box(0.68, 0.42, 0.98), M4(0, 0.21, 0), ROCK]]; for(let i=0;i<24;i++){ const x = (rr()-0.5)*0.62, z = (rr()-0.5)*0.86, r = 0.08+rr()*0.07; L.push([ico(r), M4(x, 0.43+0.13*(1-(x/0.36)**2)*(1-(z/0.5)**2), z, rr()*6, rr()*6), i % 4 ? one(ROCK) : ORE]); }
  out.load = merge(L);
  // ---- spill: loose rock on its way down while tipping ----
  const P = []; for(let i=0;i<12;i++) P.push([ico(0.06+rr()*0.07), M4((rr()-0.5)*0.6, (rr()-0.5)*0.34, (rr()-0.5)*0.4, rr()*6, rr()*6), i % 4 ? one(ROCK) : ORE]);
  out.spill = merge(P);
  return C.cache[key] = out;
}
function buildMineCart(seed, ore){
  const C = MINECART, v = (mulberry((seed || 1)*613+5)()*3)|0, geo = mineCartGeos(v, ore || 'iron'), O = () => new THREE.Group(), g = O(), tub = O();
  const mk = (ge, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  mk(geo.frame, g); const wheels = [0.33, -0.33].map(z => { const w = O(); w.position.set(0, C.R, z); mk(geo.wheels, w); g.add(w); return w; });
  tub.position.set(0, C.HINGE[0], C.HINGE[1]); g.add(tub); mk(geo.tub, tub); const load = mk(geo.load, tub), spill = mk(geo.spill, g); load.position.set(0, 0.05, -0.5); spill.visible = false;
  return {g, tub, wheels, load_:load, spill, seed, load:1, speed:0, tip:0};
}
function poseMineCart(m, pose, t, dt){
  const C = MINECART; if(pose === 'roll') m.speed = C.SPEED; if(pose === 'rest'){ m.speed = 0; m.tip = 0; } if(pose === 'tip'){ const u = (t % 5)/5; m.speed = 0; m.tip = Math.max(0, Math.min(1, u*4-0.4, (1-u)*4)); m.load = u < 0.25 ? 1 : u < 0.5 ? (0.5-u)*4 : u > 0.95 ? 1 : 0; } else if(pose === 'roll') m.tip = 0;
  for(const w of m.wheels) w.rotation.x += m.speed*dt/C.R;
  const L = Math.max(0, Math.min(1, m.load)); m.tub.rotation.x = C.TIP*m.tip; m.load_.visible = L > 0.02; m.load_.scale.set(1, 0.25+0.75*L, 1); m.load_.position.y = 0.05-0.05*(1-L);
  // tipping: the load runs forward out of the tub and falls in front of the wheels
  if(m.tip > 0.5) m.load_.position.z = -0.5+(1-L)*0.45; else m.load_.position.z = -0.5;
  m.spill.visible = m.tip > 0.5 && L > 0.02 && L < 0.98; if(m.spill.visible){ const q = (L*4) % 1; m.spill.position.set(0, 0.1+0.45*q*q, 1.02-q*0.25); m.spill.rotation.x = (1-q)*1.6; }
}

// ===== MODEL: mineWorker =====
// The four starter workers of an Unt'gar mine, built on the Unt'gar miner: digger (pick), hauler (tow rope, works the mine cart), breaker (sledgehammer) and processor (ore basket). Needs untgar.js before it. Size: 1.34 to 1.46 m tall (4.4 to 4.8 ft) unless a height is given. Meshes: 9 to 11 drawn. Triangles: about 1,860 to 2,470.
// Pivots: all of the Unt'gar's own (m.arms, m.fore, m.legs, m.torso, m.head, m.pv), plus m.sledge, m.basket, m.stone and m.rope, placed by the poses.
// Poses: stand, walk, talk, dead for everyone; dig (digger); push, tip, pull, wind (hauler; wind turns the shaft mine's winch); smash, fetch (breaker); scoop, carry, pour, return (processor). Extra groups: none.
const MINEWORKER = {
  JOBS:['digger', 'hauler', 'breaker', 'processor'],
  POSES:{digger:['dig', 'stand', 'walk', 'talk', 'dead'], hauler:['push', 'tip', 'pull', 'wind', 'stand', 'walk', 'talk', 'dead'], breaker:['smash', 'fetch', 'stand', 'walk', 'talk', 'dead'], processor:['scoop', 'carry', 'pour', 'return', 'stand', 'walk', 'talk', 'dead']},
  WORK:{smash:{cycle:2.0, hit:0.56}, fetch:{cycle:3.2, take:0.35, give:0.8}, scoop:{cycle:1.6}, pour:{cycle:2.4, give:0.4}, tip:{cycle:4}, wind:{cycle:1.6}},     // seconds a loop; hit, take and give are moments in it (0 to 1)
  PUSH:0.45, PULL:0.95, REACH:0.9,                                              // m: body to the push bar when pushing, and when towing; body to the middle of the breaking slab
  SLAB:0.36, WINCH:[0.88, 0.2, 0.62],                                                                   // m: height of the breaking slab; the winch he turns: axle height, crank radius, how far in front of him
  cache:{}
};
function mineWorkerGeos(ore){
  if(MINEWORKER.cache[ore]) return MINEWORKER.cache[ore];
  const S = a => a.map(col), rr = mulberry(8219), WOOD = S(['#8a6a45', '#7d5f3d', '#96744c']), STEEL = S(['#6c7177', '#5f6469', '#7b8086']), ROPE = S(['#b59a68', '#a48a5a', '#c2a878']), WICK = S(['#a07c4a', '#8d6c3f', '#b08b57', '#7f6038']), ROCK = S(['#7a746b', '#6c675f', '#88827a']), ORE = S(MINEYARD.ORES[ore].c);
  const V = (x, y, z) => new THREE.Vector3(x, y, z), M4 = (x, y, z, rx, ry, rz) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), V(1, 1, 1));
  const merge = parts => { const pos = [], cl = [];
    for(const [g0, m, set] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const Q = g.attributes.position;
      for(let i=0;i<Q.count;i+=3){ const c = set[(rr()*set.length)|0]; for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); } } g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); out.computeVertexNormals(); out.userData.shared = true; return out; };
  const cyl = (a, b, h, n, o) => new THREE.CylinderGeometry(a, b, h, n, 1, !!o), box = (a, b, c) => new THREE.BoxGeometry(a, b, c), ico = r => new THREE.IcosahedronGeometry(r, 0);
  const strut = (a, b, r) => { const d = b.clone().sub(a); return [cyl(r, r, d.length(), 5), new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()), V(1, 1, 1)), ROPE]; };
  const out = {};
  out.sledge = merge([[cyl(0.019, 0.022, 0.86, 6), M4(0, 0, 0.41, Math.PI/2), WOOD], [box(0.13, 0.28, 0.13), M4(0, 0, 0.8), STEEL], [box(0.15, 0.05, 0.15), M4(0, 0.13, 0.8), STEEL], [box(0.15, 0.05, 0.15), M4(0, -0.13, 0.8), STEEL]]);   // butt at the origin, haft along +z
  const b = [[cyl(0.22, 0.16, 0.24, 9, true), M4(0, 0.12, 0), WICK], [cyl(0.2, 0.15, 0.2, 9, true).scale(-1, 1, 1), M4(0, 0.13, 0), WICK], [cyl(0.16, 0.16, 0.02, 9), M4(0, 0.01, 0), WICK], [new THREE.TorusGeometry(0.22, 0.02, 4, 9), M4(0, 0.24, 0, Math.PI/2), WICK]];
  for(const s of [1, -1]) b.push([new THREE.TorusGeometry(0.06, 0.013, 4, 6, Math.PI), M4(s*0.22, 0.25, 0, 0, Math.PI/2), ROPE]);
  out.basket = merge(b);
  const o = [[cyl(0.19, 0.15, 0.1, 8), M4(0, 0.14, 0), ORE]]; for(let i=0;i<11;i++){ const a = rr()*6.3, r = Math.sqrt(rr())*0.13; o.push([ico(0.045+rr()*0.025), M4(Math.cos(a)*r, 0.27-r*0.35, Math.sin(a)*r, rr()*6, rr()*6), ORE]); } out.ore = merge(o);
  out.stone = merge([[ico(0.15), M4(0, 0, 0, 0.4, 0.3), ROCK], [ico(0.07), M4(0.07, 0.07, 0.05, 1, 2), ORE], [ico(0.06), M4(-0.08, 0.02, 0.08, 2, 1), ORE]]);
  out.rope = merge([strut(V(0.05, -0.3, 0.38), V(-0.01, 0, 0.22), 0.017), strut(V(-0.01, 0, 0.22), V(0, 0, 0), 0.017), strut(V(0, 0, 0), V(0.19, -0.12, -0.95), 0.017), [new THREE.TorusGeometry(0.045, 0.014, 4, 6), M4(0.19, -0.12, -0.96, 0, Math.PI/2), ROPE]]);     // origin where it crosses the shoulder
  return MINEWORKER.cache[ore] = out;
}
function buildMineWorker(seed, job, ore, height){
  job = MINEWORKER.JOBS.includes(job) ? job : 'digger'; const j = MINEWORKER.JOBS.indexOf(job), rnd = mulberry((seed || 1)*3571+j*97), geo = mineWorkerGeos(ore || 'iron');
  const m = buildUntgar((seed || 1)*7+j*3+1, 'miner', height || 1.34+rnd()*0.12), mk = (ge, on) => { const o = new THREE.Group(), q = new THREE.Mesh(ge, chickMat); q.castShadow = true; o.add(q); o.visible = false; if(on) m.g.add(o); return o; };
  m.job = job; m.sledge = mk(geo.sledge, job === 'breaker'); m.basket = mk(geo.basket, job === 'processor'); m.stone = mk(geo.stone, job === 'breaker'); m.rope = mk(geo.rope, job === 'hauler');
  m.basketOre = new THREE.Mesh(geo.ore, chickMat); m.basketOre.castShadow = true; m.basket.add(m.basketOre); m.full = 0; m.phase = 0; m.lift = 0; m.bar = [0.96, 0]; m.crank = 0;                       // bar: the push bar's height above his feet, and how much nearer or further it is than on the level
  if(job !== 'digger') m.props.pick.visible = false;
  m.w = {v:null, ik:0, pose:'', clk:0}; m.speed = 4*UNTGAR.HIP*Math.sin(UNTGAR.GAIT.walk[0])*UNTGAR.GAIT.walk[1]*m.scale;                 // m/s of the walk, for push, pull, carry and return too
  return m;
}
function poseMineWorker(m, pose, t, dt){
  const W = MINEWORKER, J = W.WORK[pose], k = m.w, sc = m.scale, V = (x, y, z) => new THREE.Vector3(x, y, z), U = UNTGAR; if(k.pose !== pose){ k.pose = pose; k.clk = 0; } else k.clk += dt;
  const f = m.phase = J ? (k.clk % J.cycle)/J.cycle : 0, gait = ['push', 'pull', 'carry', 'return'].includes(pose);
  poseUntgar(m, gait ? 'walk' : pose === 'dig' ? 'attack' : J ? 'stand' : pose, t, dt);
  const ease = x => { x = Math.max(0, Math.min(1, x)); return x*x*(3-2*x); }, keys = K => { let i = 0; while(i < K.length-2 && f > K[i+1][0]) i++; const a = K[i], b = K[i+1], q = ease((f-a[0])/(b[0]-a[0])); return a.slice(1).map((v, n) => v+(b[n+1]-v)*q); };
  // w: bend and twist of the waist, how far the feet are planted apart fore and aft, then where the thing in hand is (y above the ground, z in front) and its pitch. Lengths are in the figure's own scale.
  let w = null, rate = 12; const H = W.SLAB/sc;
  if(pose === 'push') w = {bend:0.42, tw:0, step:0, y:m.bar[0]/sc, z:(W.PUSH+m.bar[1])/sc, p:0};
  if(pose === 'pull') w = {bend:0.24, tw:0, step:0, y:0.86, z:0.37, p:0};
  if(pose === 'wind'){ const a = m.crank, [y, r, z] = W.WINCH; w = {bend:0.32+0.13*Math.cos(a)-0.1*Math.sin(a), tw:0, step:0.3, y:(y+r*Math.sin(a))/sc, z:(z+r*Math.cos(a))/sc, p:0}; rate = 30; }
  if(pose === 'tip'){ const a = MINECART.TIP*m.lift; w = {bend:0.95-0.75*ease(m.lift), tw:0, step:0.4-0.1*m.lift, y:0, z:0, p:a}; rate = 14;                                           // m.lift 0 to 1 follows the cart's tip
    const dy = MINECART.LIP[0]-MINECART.HINGE[0], dz = MINECART.LIP[1]-MINECART.HINGE[1]; w.y = (MINECART.RAIL+MINECART.HINGE[0]+dy*Math.cos(a)-dz*Math.sin(a))/sc; w.z = 0.42/sc; }
  if(pose === 'smash'){ const [y, z, p, b, s] = keys([[0, 0.78, 0.2, 0.15, 0.3, 0.15], [0.16, 0.85, 0.24, -0.6, 0.12, 0.15], [J.hit-0.12, 1.2, 0.14, -2.3, -0.12, 0.12], [J.hit, H+0.42, 0.24, 0.17, 0.62, 0.32], [J.hit+0.14, H+0.42, 0.24, 0.17, 0.62, 0.32], [1, 0.78, 0.2, 0.15, 0.3, 0.15]]); w = {bend:b, tw:0, step:s, y, z, p}; rate = f > J.hit-0.12 && f < J.hit+0.06 ? 50 : 16; }
  if(pose === 'fetch'){ const [y, z, b, tw, s] = keys([[0, 0.6, 0.4, 0.4, 0, 0.1], [J.take-0.05, 0.24, 0.5, 1.1, 0.75, 0.4], [J.take+0.05, 0.24, 0.5, 1.1, 0.75, 0.4], [0.58, 0.75, 0.42, 0.2, 0.4, 0.1], [J.give, H+0.17, 0.62, 0.7, 0, 0.3], [1, 0.6, 0.4, 0.4, 0, 0.1]]); w = {bend:b, tw, step:s, y, z, p:0}; }
  if(pose === 'scoop') w = {bend:1.16+0.05*Math.sin(f*Math.PI*2), tw:0.12*Math.sin(f*Math.PI*2), step:0.42, y:0.05, z:0.52, p:0};
  if(pose === 'carry' || pose === 'return') w = {bend:pose === 'carry' ? -0.04 : 0.05, tw:0, step:0, y:0.66, z:0.37, p:0};
  if(pose === 'pour'){ const hi = m.lift*0.4, [y, z, p, b] = keys([[0, 0.66, 0.37, 0, 0], [0.3, 0.72+hi, 0.42, 0.1, 0.25-m.lift*0.2], [0.48, 0.74+hi, 0.41, 1.9, 0.4-m.lift*0.3], [0.7, 0.74+hi, 0.41, 2.0, 0.4-m.lift*0.3], [1, 0.66, 0.37, 0, 0]]); w = {bend:b, tw:0, step:0.12, y, z, p}; }   // m.lift 0: into a crate at the feet or waist, 1: over a rim at head height
  const e = Math.min(1, dt*rate); k.ik += ((w ? 1 : 0)-k.ik)*Math.min(1, dt*10); if(w){ if(!k.v) k.v = Object.assign({}, w); for(const n in w) k.v[n] += (w[n]-k.v[n])*e; if(k.ik > 0.97) k.ik = 1; }
  const v = k.v, use = !!w && k.ik > 0.02, dead = pose === 'dead';
  m.rope.visible = pose === 'pull'; m.rope.position.set(-0.19, 1.1, -0.02); m.rope.rotation.x = Math.atan2(0.96-m.bar[0], 0.95); m.stone.visible = pose === 'fetch' && f > J.take && f < J.give; m.basket.visible = m.job === 'processor'; m.sledge.visible = m.job === 'breaker'; m.basketOre.visible = m.full > 0.03; m.basketOre.scale.setScalar(0.55+0.45*Math.min(1, m.full));
  const rest = (o, x, y, z, rx, rz) => { o.position.set(x, y, z); o.rotation.set(rx, 0, rz); };
  if(!use){ rest(m.basket, 0.62, 0, 0.1, 0, 0); rest(m.sledge, -0.5, 0.86, 0.12, Math.PI/2, 0); if(dead || pose === 'walk') rest(m.sledge, -0.75, 0.15, -0.6, 0, 0); if(pose === 'walk') m.basket.visible = m.sledge.visible = false; return; }
  // ---- waist and feet; the body drops so the lowest heel or toe just touches ----
  const K = k.ik; m.torso.rotation.set(m.torso.rotation.x*(1-K)+v.bend*K, m.torso.rotation.y*(1-K)+v.tw*K, m.torso.rotation.z*(1-K)); m.head.rotation.set(-v.bend*0.55*K, m.head.rotation.y*(1-K*0.8), 0);
  if(!gait){ m.legs[0].rotation.x = -v.step*K; m.legs[1].rotation.x = v.step*K; const low = l => { const a = l.rotation.x, z = Math.abs(l.rotation.z), c = Math.cos(a), s = Math.sin(a); return Math.min(-U.HIP*c-0.17*s, -U.HIP*c+0.08*s)*Math.cos(z)-0.075*Math.sin(z); }; m.pv.position.y = -U.HIP-Math.min(low(m.legs[0]), low(m.legs[1])); }
  // ---- where the fists go, in the figure's own frame ----
  const c = Math.cos(v.p), s = Math.sin(v.p), at = V(Math.sin(v.tw)*v.z, v.y, Math.cos(v.tw)*v.z); let L, R;
  if(m.job === 'breaker' && pose === 'smash'){ const d = V(0, -s, c); m.sledge.position.copy(at); m.sledge.rotation.set(v.p, 0, 0); L = at.clone().addScaledVector(d, 0.08).add(V(0.02, 0, 0)); R = at.clone().addScaledVector(d, 0.3+0.12*ease(-v.p)).add(V(-0.02, 0, 0)); }
  else if(pose === 'fetch'){ rest(m.sledge, -0.62, 0.86, 0.2, Math.PI/2, 0); m.stone.position.copy(at); L = at.clone().add(V(0.14*Math.cos(v.tw), 0, -0.14*Math.sin(v.tw))); R = at.clone().add(V(-0.14*Math.cos(v.tw), 0, 0.14*Math.sin(v.tw))); }
  else if(pose === 'scoop'){ m.basket.position.set(0, 0, 0.42); m.basket.rotation.set(0, 0, 0); const q = f*Math.PI*2, a = 0.5+0.5*Math.sin(q); L = V(0.24-0.1*a, 0.24+0.16*a, 0.66-0.24*a); R = V(-0.14-0.1*a, 0.4-0.16*a, 0.42+0.24*a); }     // hand over hand, from the heap ahead into the basket
  else if(m.job === 'processor'){ m.basket.position.copy(at); m.basket.rotation.set(v.p, 0, 0); if(pose === 'pour') m.full = Math.min(m.full, 1-ease((f-J.give)/0.2)); const o = V(0, 0.22*c, 0.22*s).add(at); L = o.clone().add(V(0.24, 0, 0)); R = o.add(V(-0.24, 0, 0)); }
  else if(pose === 'pull'){ L = V(-0.1, 0.83, 0.38); R = V(-0.18, 0.94, 0.33); }
  else { L = at.clone().add(V(pose === 'tip' ? 0.18 : 0.24, 0, 0)); R = at.clone().add(V(pose === 'tip' ? -0.18 : -0.24, 0, 0)); }
  // ---- two-bone reach: a fist on a point, elbow bent back and out ----
  m.pv.updateMatrix(); m.torso.updateMatrix(); const inv = m.pv.matrix.clone().multiply(m.torso.matrix).invert(); k.miss = [0, 0];                                     // miss: how far short each fist fell (for checking)
  [L, R].forEach((p0, i) => { const a = m.arms[i], fo = m.fore[i], A = U.ARM, p = p0.clone().applyMatrix4(inv), d = p.clone().sub(a.position), over = d.length()-A*1.96;
    if(over > 0) a.position.addScaledVector(d.clone().normalize(), Math.min(0.11, over)*K);
    d.copy(p).sub(a.position); k.miss[i] = Math.max(0, d.length()-A*2); const D = Math.max(0.1, Math.min(A*1.995, d.length())), b = 2*Math.acos(D/(2*A)); d.normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, -Math.cos(b/2), Math.sin(b/2)), d); q.premultiply(new THREE.Quaternion().setFromAxisAngle(d, i ? 0.5 : -0.5)); a.quaternion.slerp(q, K); fo.rotation.x += (-b-fo.rotation.x)*K; });
}

// ===== MODEL: mineYard =====
// The working yard in front of an Unt'gar mine, the same for every kind of starter mine: rails out of the mine to a tailings pile, a breaking slab, a heap of crushed ore, eight open-top wooden crates (3 x 3 x 4 ft) stacked five below and three above, a loading platform with steps, spare pit props and a tool rack, with the mine cart and the four workers. Needs untgar.js, mineCart and mineWorker. Size: 14 m wide, 14 m deep (46 x 46 ft).
// Meshes: 8 (9 with the shed), plus cart 6 and each worker 9 to 11. Triangles: about 8,900 with all crates full, plus cart 1,380 and about 2,100 a worker.
// Origin: the middle of the whole 14 x 20 m lot (the mine itself takes the back 6 m); the rails run along x = MINEYARD.TRACK.x. Pivots: none of its own.
// Poses: working, idle, closed. Set m.stock (0 to 8 crates filled) and m.tailings (0 to 1) at any time. Extra groups: none.
const MINEYARD = {
  W:14, L:20, CRATE:[1.22, 0.914, 0.914],                                      // m: the lot; a crate 4 ft long, 3 ft tall, 3 ft wide
  TRACK:{x:-2.4, end:2.2, stop:1.6}, ROUTES:{cliff:{inside:-7.9}, slope:{inside:-6.4}, shaft:{inside:-4.6, up:6, walk:[[1.12, -4.6], [-0.3, -6.75], [-2.0, -6.75], [-2.4, -5.82]], back:[[-2.4, -6.27], [-2.0, -6.75], [-0.3, -6.75], [1.12, -4.6]], drop:2.5}},                             // the rails; where the cart stops to tip; for each kind of mine, how far in the cart goes (z), and for the shaft the seconds to wind it up, the hauler's way from the winch to the cart and back, and how far the cage sinks
  PILE:[-2.4, 4.85, 2.35, 1.5], SLAB:[0.6, 4.4], HEAP:[1.0, 2.2, 0.75],        // tailings [x, z, radius, height]; breaking slab; crushed ore [x, z, radius]
  CRATES:{x:5.55, z:0.7, step:0.96, low:5}, DECK:{x0:4.0, x1:4.86, z0:0.2, z1:3.1, y:0.75, sx:3.16, sz:1.66},   // the crate row (first crate, spacing, how many on the ground); platform and its steps
  ORES:{coal:{c:['#1c1c20', '#26262b', '#141417', '#3a3b42']}, iron:{c:['#7d3a28', '#8e4730', '#5f2e23', '#3f383b', '#a0633a']}, copper:{c:['#c06f3c', '#d08450', '#a85a30', '#3f9a7c', '#52b091']},
    silver:{c:['#cfd4da', '#b4bbc2', '#eceff2', '#8b929a']}, gold:{c:['#e8b52c', '#f6cf50', '#d09a24', '#ece5d4']}},
  KINDS:['coal', 'iron', 'copper', 'silver', 'gold'],
  // height of the floor under the rails at z: level, except at the sloped tunnel, where they climb a low bank and then dive
  floor:(kind, z) => kind !== 'slope' || z > 0 ? 0 : z > -2.4 ? -z/2.4*0.5 : 0.5+(z+2.4)*0.445,
  // small geometry helpers shared by the yard and the three mines
  help:rr => {
    const V = (x, y, z) => new THREE.Vector3(x, y, z), H = {V, box:(a, b, c) => new THREE.BoxGeometry(a, b, c), cyl:(a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n), ico:(r, d) => new THREE.IcosahedronGeometry(r, d || 0), one:c => [c[(rr()*c.length)|0]],
      M4:(x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), V(sx || 1, sy || 1, sz || 1)),
      tris:l => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(l, 3)); return g; },
      beam:(a, b, w, d, set) => { const A = V(...a), B = V(...b), n = B.clone().sub(A); return [H.box(w, n.length(), d), new THREE.Matrix4().compose(A.add(B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), n.normalize()), V(1, 1, 1)), set]; },
      // merge: [geometry, matrix, colours or a function of position]; deep keeps what lies below the ground instead of flattening it to y = 0
      merge:(parts, deep) => { const pos = [], cl = [];
        for(const [g0, m, pick] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; if(m) g.applyMatrix4(m); const Q = g.attributes.position;
          for(let i=0;i<Q.count;i+=3){ if(!deep && Q.getY(i) < 0 && Q.getY(i+1) < 0 && Q.getY(i+2) < 0) continue;
            const set = typeof pick === 'function' ? pick((Q.getX(i)+Q.getX(i+1)+Q.getX(i+2))/3, (Q.getY(i)+Q.getY(i+1)+Q.getY(i+2))/3, (Q.getZ(i)+Q.getZ(i+1)+Q.getZ(i+2))/3) : pick, c = set[(rr()*set.length)|0];
            for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), deep ? Q.getY(i+k) : Math.max(0, Q.getY(i+k)), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); } } g.dispose(); if(g !== g0) g0.dispose(); }
        const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); out.computeVertexNormals(); out.userData.shared = true; return out; },
      // rails and sleepers from z0 to z1 along the track, following a floor height
      rails:(z0, z1, floor) => { const p = [], X = MINEYARD.TRACK.x, S = a => a.map(col), DARK = S(['#4a3524', '#423020', '#553d2a']), IRON = S(['#55585c', '#484b4f', '#63666a']), n = Math.max(1, Math.round((z1-z0)/0.6)), st = (z1-z0)/n;
        for(let i=0;i<n;i++){ const a = z0+i*st, b = a+st, ya = floor(a), yb = floor(b), q = Math.atan2(ya-yb, st), l = Math.hypot(st, ya-yb)+0.01; p.push([H.box(1.0, 0.07, 0.16), H.M4(X+(rr()-0.5)*0.06, (ya+yb)/2+0.035, (a+b)/2, q, (rr()-0.5)*0.08), H.one(DARK)]); for(const s of [1, -1]) p.push([H.box(0.05, MINECART.RAIL-0.03, l), H.M4(X+s*MINECART.GAUGE/2, (ya+yb)/2+0.065, (a+b)/2, q), IRON]); } return p; },
      lantern:(x, y, z, arm) => { const S = a => a.map(col), IRON = S(['#45474a', '#3b3d40']), CRY = S(['#59e6d2', '#7af0e0', '#a8f7ec']).map(c => c.multiplyScalar(1.5)), p = [[H.box(0.26, 0.05, 0.05), H.M4(x+arm*0.1, y+0.32, z), IRON], [H.box(0.02, 0.16, 0.02), H.M4(x, y+0.23, z), IRON], [H.box(0.17, 0.03, 0.17), H.M4(x, y+0.14, z), IRON], [H.box(0.17, 0.03, 0.17), H.M4(x, y-0.14, z), IRON], [new THREE.OctahedronGeometry(0.1, 0), H.M4(x, y, z, 0, 0.4, 0, 0.8, 1.25, 0.8), CRY]]; for(const a of [1, -1]) for(const b of [1, -1]) p.push([H.box(0.015, 0.28, 0.015), H.M4(x+a*0.07, y, z+b*0.07), IRON]); return p; }
    }; return H; },
  LOAD_TIME:7, TIP_TIME:4,                                                     // seconds the cart spends out of sight being filled, and at the tip
  cache:{}
};
function mineYardGeos(ore, v){
  const key = ore+'_'+v; if(MINEYARD.cache[key]) return MINEYARD.cache[key];
  const Y = MINEYARD, S = a => a.map(col), rr = mulberry(9413+v*53), WOOD = S(['#7d5f3f', '#725638', '#886947']), PALE = S(['#b8935f', '#a98553', '#c6a26d', '#9c7a4b']), DARK = S(['#4a3524', '#423020', '#553d2a']), IRON = S(['#55585c', '#484b4f', '#63666a']), ORE = S(Y.ORES[ore].c);
  const ROCK = S([['#77797c', '#6a6c70', '#85878a', '#5e6064'], ['#8f8778', '#827a6c', '#9d9586', '#756d60'], ['#6f655c', '#635a52', '#7c7268', '#574f48']][v]), DIRT = S(['#8a7a63', '#80715b', '#94846c']), GRIT = S(['#8f897f', '#a39d92', '#7f7a72']);
  const {V, M4, merge, box, cyl, ico, one, rails, beam} = Y.help(rr);
  const patch = (x, y, z, rx, rz, set) => { const g = new THREE.CircleGeometry(1, 14), p = g.attributes.position; for(let i=1;i<p.count-1;i++){ const k = 0.82+rr()*0.22; p.setXYZ(i, p.getX(i)*k, p.getY(i)*k, 0); } p.setXYZ(p.count-1, p.getX(1), p.getY(1), 0); return [g, M4(x, y, z, -Math.PI/2, 0, 0, rx, rz, 1), set]; };
  // a heap of broken stuff: a rough cone with lumps bedded in it, base on y = 0
  const heap = (R, H, n, m, lump, set) => { const P = [], a = [], prof = q => H*Math.pow(1-q, 1.25); for(let j=0;j<=m;j++){ a.push([]); for(let i=0;i<n;i++){ const q = j/m, r = R*q*(1+(j ? (rr()-0.5)*0.16 : 0)), th = i/n*Math.PI*2; a[j].push([Math.sin(th)*r, j === m ? 0 : prof(q)*(1+(rr()-0.5)*0.12*(j ? 1 : 0)), Math.cos(th)*r]); } }
    for(let j=0;j<m;j++) for(let i=0;i<n;i++){ const k = (i+1) % n; if(j) P.push(...a[j][i], ...a[j+1][i], ...a[j][k]); P.push(...a[j][k], ...a[j+1][i], ...a[j+1][k]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); const out = [[g, null, set]];
    for(let i=0;i<lump;i++){ const q = Math.sqrt(rr())*0.93, th = rr()*6.3, r = R*(0.045+rr()*0.06); out.push([ico(r), M4(Math.sin(th)*R*q, prof(q)+r*0.25, Math.cos(th)*R*q, rr()*6, rr()*6, 0, 1, 0.8, 1), rr() < 0.8 ? one(set) : ORE]); } return out; };
  const out = {}, p = [], T = Y.TRACK, D = Y.DECK, [cw, ch, cd] = Y.CRATE;
  // ---- trodden ground, grit under the rails ----
  p.push(patch(0.2, 0.006, 0.9, 6.6, 5.6, DIRT), patch(T.x, 0.012, 4.3, 2.9, 3.2, GRIT), patch(1.1, 0.014, 3.5, 1.5, 1.9, GRIT), patch(4.3, 0.009, 5.6, 2.3, 2.6, DIRT), [box(1.35, 0.03, T.end), M4(T.x, 0.01, T.end/2), GRIT]);
  // ---- rails on sleepers, a stop block at the tip ----
  p.push(...rails(0, T.end, () => 0)); for(const s of [1, -1]) p.push([box(0.13, 0.24, 0.16), M4(T.x+s*0.3, 0.14, T.end), WOOD]);
  p.push([box(1.2, 0.16, 0.18), M4(T.x, 0.08, T.end+0.14), WOOD]);
  // ---- breaking slab: a flat-topped boulder, with crushed bits round it ----
  const [bx, bz] = Y.SLAB, sg = cyl(0.42, 0.52, MINEWORKER.SLAB, 8); p.push([sg, M4(bx, MINEWORKER.SLAB/2, bz, 0, 0.2), ROCK]);
  for(let i=0;i<16;i++){ const a = rr()*6.3, r = 0.55+rr()*0.35; p.push([ico(0.04+rr()*0.04), M4(bx+Math.cos(a)*r, 0.03, bz+Math.sin(a)*r, rr()*6, rr()*6), i % 2 ? one(ROCK) : ORE]); }
  // ---- loading platform: posts, planks and three steps up from the yard ----
  for(const x of [D.x0+0.08, D.x1-0.08]) for(const z of [D.z0+0.1, (D.z0+D.z1)/2, D.z1-0.1]) p.push([box(0.13, D.y-0.06, 0.13), M4(x, (D.y-0.06)/2, z), DARK]);
  for(const x of [D.x0+0.08, D.x1-0.08]) p.push([box(0.08, 0.12, D.z1-D.z0), M4(x, D.y-0.12, (D.z0+D.z1)/2), DARK]);
  for(let i=0;i<12;i++) p.push([box(D.x1-D.x0, 0.06, (D.z1-D.z0)/12-0.015), M4((D.x0+D.x1)/2, D.y-0.03, D.z0+(i+0.5)*(D.z1-D.z0)/12), one(WOOD)]);
  for(let i=0;i<2;i++){ const y = D.y*(i+1)/3, x = D.sx+0.14+i*0.28+0.14; p.push([box(0.3, 0.06, 1.0), M4(x, y-0.03, D.sz), one(WOOD)]); }
  for(const s of [1, -1]) p.push([box(1.05, 0.14, 0.07), M4((D.sx+D.x0)/2+0.13, D.y/2-0.1, D.sz+s*0.46, 0, 0, Math.atan2(D.y, D.x0-D.sx)), DARK]);
  // ---- spare pit props, stacked on the left ----
  [[0, 0], [0.24, 0], [0.48, 0], [0.12, 0.2], [0.36, 0.2]].forEach(([x, y]) => p.push([cyl(0.115, 0.125, 2.5, 7), M4(-5.7+x, 0.12+y, 0.9+(rr()-0.5)*0.15, Math.PI/2), WOOD], [cyl(0.09, 0.09, 2.52, 7), M4(-5.7+x, 0.12+y, 0.9, Math.PI/2), PALE]));
  for(const z of [0.2, 1.6]) for(const x of [-5.87, -5.05]) p.push([box(0.07, 0.5, 0.07), M4(x, 0.25, z), DARK]);
  // ---- tool rack: spare picks, shovels and a water barrel ----
  const rx = 3.2, rz = -2.7; for(const s of [1, -1]) p.push([box(0.1, 1.15, 0.1), M4(rx+s*0.8, 0.575, rz), DARK], [box(0.1, 0.08, 0.6), M4(rx+s*0.8, 0.04, rz), DARK]); for(const y of [0.35, 1.05]) p.push([box(1.7, 0.08, 0.06), M4(rx, y, rz), WOOD]);
  for(let i=0;i<4;i++){ const x = rx-0.55+i*0.37; p.push([cyl(0.02, 0.022, 1.15, 5), M4(x, 0.6, rz+0.1, -0.12), PALE]); if(i % 2) p.push([box(0.2, 0.26, 0.03), M4(x, 1.25, rz+0.02, -0.12), IRON]); else p.push([new THREE.TorusGeometry(0.34, 0.03, 4, 5, 1.7), M4(x, 0.86, rz+0.07, -0.12, 0, Math.PI/2-0.85), IRON]); }
  p.push([cyl(0.25, 0.25, 0.7, 9), M4(4.75, 0.35, -2.6), WOOD], [cyl(0.265, 0.265, 0.05, 9), M4(4.75, 0.17, -2.6), IRON], [cyl(0.265, 0.265, 0.05, 9), M4(4.75, 0.54, -2.6), IRON], [cyl(0.21, 0.21, 0.01, 9), M4(4.75, 0.705, -2.6), S(['#5d8aa0', '#668fa3'])]);
  out.yard = merge(p);
  // ---- an open shed for tools and stores, used by the mines that have no cliff behind them ----
  const sh = []; { const x0 = 2.3, x1 = 5.9, z0 = -8.0, z1 = -5.4; for(const x of [x0, (x0+x1)/2, x1]) sh.push(beam([x, 0, z1], [x, 2.35, z1], 0.15, 0.15, DARK), beam([x, 0, z0], [x, 1.85, z0], 0.15, 0.15, DARK)); sh.push([box(x1-x0+0.3, 0.12, 0.12), M4((x0+x1)/2, 2.35, z1), DARK], [box(x1-x0+0.3, 0.12, 0.12), M4((x0+x1)/2, 1.85, z0), DARK]);
    for(let i=0;i<11;i++) sh.push([box(0.355, 0.05, 3.3), M4(x0-0.2+(i+0.5)*(x1-x0+0.4)/11, 2.2+(rr()-0.5)*0.03, (z0+z1)/2+0.05, -Math.atan2(0.5, z1-z0)), one(WOOD)]); for(let i=0;i<8;i++) sh.push([box(x1-x0, 0.21, 0.04), M4((x0+x1)/2, 0.12+i*0.222, z0-0.06), one(WOOD)]);
    for(let i=0;i<8;i++) sh.push([box(0.04, 0.21, z1-z0), M4(x1+0.06, 0.12+i*0.222, (z0+z1)/2), one(WOOD)]);
    sh.push([box(1.9, 0.08, 0.6), M4(3.5, 0.72, z0+0.45), PALE]); for(const x of [2.65, 4.35]) sh.push([box(0.1, 0.68, 0.5), M4(x, 0.34, z0+0.45), DARK]); for(let i=0;i<3;i++) sh.push([new THREE.TorusGeometry(0.2-i*0.02, 0.04, 4, 8), M4(3.0, 0.8+i*0.06, z0+0.45, Math.PI/2), S(['#b59a68', '#a48a5a'])]);
    for(const [x, z, r] of [[5.4, -7.5, 0.28], [4.85, -7.6, 0.24]]) sh.push([cyl(r, r, 0.72, 9), M4(x, 0.36, z), WOOD], [cyl(r+0.015, r+0.015, 0.05, 9), M4(x, 0.2, z), IRON], [cyl(r+0.015, r+0.015, 0.05, 9), M4(x, 0.54, z), IRON]); sh.push([box(0.7, 0.42, 0.5), M4(5.3, 0.21, -6.3, 0, 0.2), PALE], [box(0.74, 0.05, 0.54), M4(5.3, 0.44, -6.3, 0, 0.2), WOOD], patch(4.1, 0.007, -6.3, 2.6, 2.2, DIRT)); }
  out.shed = merge(sh);
  // ---- tailings pile; crushed ore heap ----
  out.pile = merge(heap(Y.PILE[2], Y.PILE[3], 14, 5, 46, ROCK)); out.heap = merge(heap(Y.HEAP[2], 0.5, 10, 3, 22, ORE));
  // ---- crates: slatted, open on top, like old apple crates; every crate has the same triangles, so the game's count is a draw range ----
  const crate = [], load = [], spot = Y.spot = Y.spot || (i => ({x:Y.CRATES.x, y:i < Y.CRATES.low ? 0 : ch+0.005, z:Y.CRATES.z+(i < Y.CRATES.low ? i : i-Y.CRATES.low)*Y.CRATES.step}));
  const fill = q => { const g = [[box(cw-0.07, 0.62, cd-0.07), M4(0, 0.36, 0), ORE]]; for(let i=0;i<20;i++){ const x = ((i % 5)+0.5+(rr()-0.5)*0.6)/5-0.5, z = (((i/5)|0)+0.5+(rr()-0.5)*0.6)/4-0.5; g.push([ico(0.1+rr()*0.05), M4(x*(cw-0.2), 0.68+0.16*(1-4*x*x)*(1-4*z*z), z*(cd-0.2), rr()*6, rr()*6), ORE]); } return g; };
  for(let i=0;i<8;i++){ const q = spot(i), base = M4(q.x+(rr()-0.5)*0.04, q.y, q.z, 0, (rr()-0.5)*0.04), c = [[box(cw-0.04, 0.04, cd-0.04), M4(0, 0.03, 0), PALE]];
    for(let j=0;j<4;j++){ const y = 0.125+j*0.222; for(const s of [1, -1]) c.push([box(cw, 0.185, 0.022), M4(0, y, s*(cd/2-0.011)), one(PALE)], [box(0.026, 0.185, cd-0.045), M4(s*(cw/2-0.013), y, 0), one(PALE)]); }
    for(const a of [1, -1]) for(const b of [1, -1]) c.push([box(0.06, ch, 0.06), M4(a*(cw/2-0.055), ch/2, b*(cd/2-0.052)), WOOD]);
    for(const s of [1, -1]) c.push([box(0.012, 0.05, 0.2), M4(s*(cw/2+0.002), 0.79, 0), DARK], [box(0.012, 0.15, 0.15), M4(s*(cw/2+0.002), 0.457, 0, Math.PI/4), ORE]);          // hand holes, and a painted diamond in the ore's colours
    for(const x of c){ x[1].premultiply(base); crate.push(x); } for(const x of fill()){ x[1].premultiply(base); load.push(x); } }
  out.crates = merge(crate); out.ores = merge(load); out.fill = merge(fill()); out.crateTris = out.crates.attributes.position.count/8; out.oreTris = out.ores.attributes.position.count/8;                                // vertices in one crate, and in one crateful
  out.lump = merge([[ico(0.17), M4(0, 0.12, 0, 0.5, 0.2, 0, 1.1, 0.85, 1), ROCK], [ico(0.08), M4(0.1, 0.15, 0.05, 1), ORE], [ico(0.07), M4(-0.09, 0.17, 0.05, 2), ORE]]);
  const cp = []; for(let i=0;i<9;i++){ const a = i/9*6.3; cp.push([ico(0.03+rr()*0.025), M4(Math.cos(a)*0.4, 0.05+rr()*0.3, Math.sin(a)*0.4, rr()*6), i % 2 ? ROCK : ORE]); } out.chips = merge(cp);
  return Y.cache[key] = out;
}
// opts: ore 'coal', 'iron', 'copper', 'silver' or 'gold' (otherwise the seed picks), stone 0 to 2, crew false to leave the workers out, kind 'cliff', 'slope' or 'shaft': how the cart comes and goes
function buildMineYard(seed, opts){
  const o = opts || {}, Y = MINEYARD, rnd = mulberry((seed || 1)*4391+7), r0 = rnd(), r1 = rnd(), ore = Y.ORES[o.ore] ? o.ore : Y.KINDS[(r0*5)|0], v = o.stone ?? (r1*3)|0, geo = mineYardGeos(ore, v), g = new THREE.Group();
  const mk = ge => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const part = ge => { const q = new THREE.BufferGeometry(); for(const n of ['position', 'normal', 'color']) q.setAttribute(n, ge.attributes[n]); q.userData.shared = true; return q; };                                        // same data, its own draw range
  const m = {g, yard:mk(geo.yard), pile:mk(geo.pile), heap:mk(geo.heap), crates:mk(part(geo.crates)), ores:mk(part(geo.ores)), fill:mk(geo.fill), lump:mk(geo.lump), chips:mk(geo.chips), geo, seed, ore, stone:v, stock:8, tailings:0.8, kind:Y.ROUTES[o.kind] ? o.kind : 'cliff', shown:-1,
    done:{carts:0, lumps:0, baskets:0}, crew:{}, k:{ct:0, bt:0, ph:'scoop', pt:0, x:0, z:0, y:0, yaw:-Math.PI/2, path:null, hy:0, tipped:0}};
  m.pile.position.set(Y.PILE[0], 0, Y.PILE[1]); m.heap.position.set(Y.HEAP[0], 0, Y.HEAP[1]); m.lump.position.set(Y.SLAB[0], MINEWORKER.SLAB, Y.SLAB[1]); m.chips.position.copy(m.lump.position); m.chips.visible = false;
  m.inside = Y.ROUTES[m.kind].inside; m.cage = 0; m.crank = 0; if(m.kind !== 'cliff') mk(geo.shed);                                           // cage: 0 up, 1 down the shaft; crank: the winch's angle
  m.cart = buildMineCart(seed, ore); g.add(m.cart.g); if(o.crew !== false) for(const j of MINEWORKER.JOBS){ m.crew[j] = buildMineWorker(seed, j, ore); g.add(m.crew[j].g); }
  m.k.x = Y.HEAP[0]+1.17; m.k.z = Y.HEAP[1]; return m;
}
function poseMineYard(m, pose, t, dt){
  const Y = MINEYARD, k = m.k, C = m.crew, T = Y.TRACK, on = pose === 'working', put = (w, x, y, z, yaw) => { w.g.position.set(x, y, z); w.g.rotation.y = yaw; }, turn = (a, b, q) => a+Math.atan2(Math.sin(b-a), Math.cos(b-a))*Math.min(1, q);
  // ---- stock: whole crates by draw range, the one being filled on its own. The five on the ground are always there; the upper three arrive as they are needed ----
  const st = Math.max(0, Math.min(8, m.stock)), full = Math.floor(st+1e-6), part = st-full;
  if(m.shown !== st){ m.shown = st; m.crates.geometry.setDrawRange(0, m.geo.crateTris*Math.max(Y.CRATES.low, Math.ceil(st-1e-6))); m.ores.geometry.setDrawRange(0, m.geo.oreTris*full); m.ores.visible = full > 0; m.fill.visible = part > 0.02; const q = Y.spot(Math.min(7, full)); m.fill.position.set(q.x, q.y+0.04, q.z); m.fill.scale.set(0.98, Math.max(0.05, part), 0.98); }
  const s = Math.max(0.2, Math.min(1, m.tailings)); m.pile.scale.set(0.7+0.3*s, s, 0.7+0.3*s); m.pile.position.z = Y.PILE[1]-Y.PILE[2]*(1-m.pile.scale.z);
  if(C.digger){ C.digger.g.visible = false; put(C.digger, T.x, 0, m.inside, Math.PI); }                                                                              // at the face, out of sight
  // ---- cart and hauler: push it out, tip it, tow it home, wait while it is filled. At a shaft he winds the cage up first, and down again after ----
  const h = C.hauler, K = m.cart, sp = h ? h.speed : 0.82, R = Y.ROUTES[m.kind], shaft = m.kind === 'shaft', fl = z => Y.floor(m.kind, z), run = (T.stop-m.inside)/sp, BAR = -MINECART.BAR[1], far = BAR+MINEWORKER.PULL;
  const long = P => P.slice(1).reduce((q, a, i) => q+Math.hypot(a[0]-P[i][0], a[1]-P[i][1]), 0), along = (P, d) => { for(let i=1;i<P.length;i++){ const [a, b] = [P[i-1], P[i]], l = Math.hypot(b[0]-a[0], b[1]-a[1]); if(d <= l || i === P.length-1){ const q = Math.min(1, d/l); return [a[0]+(b[0]-a[0])*q, a[1]+(b[1]-a[1])*q, Math.atan2(b[0]-a[0], b[1]-a[1])]; } d -= l; } };
  const steps = shaft ? [['wind', R.up], ['go', long(R.walk)/sp], ['out', run], ['tip', Y.TIP_TIME], ['turn', 1.2], ['in', run], ['leave', long(R.back)/sp], ['lower', R.up-1], ['fill', Y.LOAD_TIME-2]] : [['out', run], ['tip', Y.TIP_TIME], ['turn', 1.2], ['in', run], ['fill', Y.LOAD_TIME]];
  let cz = T.stop, hp = 'stand', off = BAR+MINEWORKER.PUSH, yaw = 0, see = true, hs = null; K.speed = 0; K.tip = 0;
  if(on){ const all = steps.reduce((q, a) => q+a[1], 0); k.ct = (k.ct+dt) % all; let c = k.ct, i = 0; while(i < steps.length-1 && c >= steps[i][1]){ c -= steps[i][1]; i++; } const [what, len] = steps[i], u = c/len, W = R.walk && R.walk[0]; m.step = what; K.load = 0; m.cage = 0;
    if(what === 'out'){ cz = m.inside+c*sp; K.speed = sp; K.load = 1; hp = 'push'; k.tipped = 0; }
    if(what === 'tip'){ const q = Math.max(0, Math.min(1, u*3-0.3, (1-u)*4)); K.tip = q*q*(3-2*q); K.load = Math.max(0, Math.min(1, (0.62-u)/0.24)); hp = 'tip'; off = 0.96-0.42*K.tip; if(u > 0.6 && !k.tipped){ k.tipped = 1; m.done.carts++; } }
    if(what === 'turn'){ hp = 'walk'; off = 0.96+(far-0.96)*u; yaw = Math.PI*Math.min(1, u*1.6); }
    if(what === 'in'){ cz = T.stop-c*sp; K.speed = -sp; hp = 'pull'; off = far; yaw = Math.PI; }
    if(what === 'fill'){ cz = m.inside; K.load = u; if(shaft){ m.cage = 1; hs = [W[0], W[1], -Math.PI/2]; } else see = false; }
    if(what === 'wind' || what === 'lower'){ cz = m.inside; const up = what === 'wind', q = u*u*(3-2*u); m.cage = up ? 1-q : q; K.load = up ? 1 : 0; m.crank += (up ? -1 : 1)*6*u*(1-u)*dt*5.2; hs = [W[0], W[1], -Math.PI/2]; hp = 'wind'; }
    if(what === 'go' || what === 'leave'){ cz = m.inside; K.load = what === 'go' ? 1 : 0; hs = along(what === 'go' ? R.walk : R.back, c*sp); hp = 'walk'; } }
  else { K.load = 0; cz = pose === 'closed' ? T.stop-1.5 : T.stop; off = 0.4; yaw = 0.6; m.cage = 0; }
  const yf = fl(cz+0.33), yr = fl(cz-0.33), tilt = Math.atan2(yr-yf, 0.66); K.g.position.set(T.x, MINECART.RAIL+(yf+yr)/2-m.cage*(R.drop || 0), cz); K.g.rotation.x = tilt; K.g.visible = see && m.cage < 0.98; poseMineCart(K, 'state', t, dt);
  if(h){ h.g.visible = see && pose !== 'closed'; h.lift = K.tip; h.crank = m.crank; const hz = cz-off, by = K.g.position.y+MINECART.BAR[0]*Math.cos(tilt)+BAR*Math.sin(tilt), bz = cz+MINECART.BAR[0]*Math.sin(tilt)-BAR*Math.cos(tilt); h.bar[0] = by-fl(hz); h.bar[1] = bz-(cz-BAR);
    if(hs){ k.hy = turn(k.hy, hs[2], dt*8); put(h, hs[0], 0, hs[1], k.hy); } else { k.hy = shaft && hp === 'push' ? turn(k.hy, yaw, dt*8) : yaw; put(h, on ? T.x : T.x+1.0, on ? fl(hz) : 0, hz, k.hy); }
    poseMineWorker(h, on ? hp : 'stand', t, dt); }
  // ---- breaker: three blows to a stone, then lifts the next one off the pile ----
  const b = C.breaker, bw = MINEWORKER.WORK, blow = bw.smash.cycle, bl = blow*3+bw.fetch.cycle; m.chips.visible = false;
  if(b){ b.g.visible = pose !== 'closed'; put(b, Y.SLAB[0]+MINEWORKER.REACH, 0, Y.SLAB[1], -Math.PI/2);
    if(on){ const was = k.bt; k.bt += dt; if(k.bt >= bl) k.bt -= bl; const c = k.bt, sm = c < blow*3; poseMineWorker(b, sm ? 'smash' : 'fetch', t, dt);
      const n = sm ? Math.floor(c/blow)+(c % blow > blow*bw.smash.hit ? 1 : 0) : 3, since = c % blow-blow*bw.smash.hit; m.lump.visible = n < 3 || c > blow*3+bw.fetch.cycle*bw.fetch.give; const q = n < 3 ? n : 0; m.lump.scale.set(1+q*0.18, 1-q*0.3, 1+q*0.18); if(n === 3 && was < blow*(2+bw.smash.hit)) m.done.lumps++;
      if(sm && since > 0 && since < 0.4){ m.chips.visible = true; m.chips.scale.setScalar(0.35+since*2.6); m.chips.position.y = MINEWORKER.SLAB+0.9*since-4.2*since*since; } }
    else { m.lump.visible = true; m.lump.scale.set(1, 1, 1); poseMineWorker(b, 'stand', t, dt); } } else m.lump.visible = true;
  // ---- ore processor: fills the basket at the crushed heap, carries it to the crate being filled, comes back; waits when all eight are full ----
  const p = C.processor; if(p){ const D = Y.DECK, home = [Y.HEAP[0]+1.17, Y.HEAP[1]], i = Math.min(7, full), q = Y.spot(i), deck = q.z < D.z1, stand = [4.5, q.z], way = deck ? [home, [D.sx-0.25, D.sz], [4.36, D.sz], stand] : [home, [3.4, q.z], stand];
    const up = (x, z) => z > D.z1+0.1 || z < D.z0-0.1 ? 0 : Math.max(0, Math.min(1, (x-D.sx+0.02)/(D.x0-D.sx)))*D.y; let pp = k.ph; p.g.visible = pose !== 'closed';
    if(on){ k.pt += dt;
      if(k.ph === 'scoop'){ k.x = home[0]; k.z = home[1]; k.yaw = turn(k.yaw, -Math.PI/2, dt*8); p.full = Math.min(1, k.pt/5); if(k.pt > 5.4){ if(st >= 8) pp = 'stand'; else { k.ph = 'carry'; k.path = way.slice(1); k.to = i; } } }
      else if(k.ph === 'carry' || k.ph === 'return'){ let left = p.speed*dt; while(left > 0 && k.path.length){ const [x, z] = k.path[0], d = Math.hypot(x-k.x, z-k.z); if(d > 0.02) k.want = Math.atan2(x-k.x, z-k.z); if(d <= left){ k.x = x; k.z = z; left -= d; k.path.shift(); } else { k.x += (x-k.x)/d*left; k.z += (z-k.z)/d*left; left = 0; } }
        k.yaw = turn(k.yaw, k.want, dt*9); if(!k.path.length){ k.pt = 0; k.ph = k.ph === 'carry' ? 'pour' : 'scoop'; k.gave = 0; } }
      else if(k.ph === 'pour'){ k.yaw = turn(k.yaw, Math.PI/2, dt*10); p.lift = k.to >= Y.CRATES.low ? 1 : 0; if(k.pt > 1.35 && !k.gave){ k.gave = 1; m.done.baskets++; } if(k.pt >= bw.pour.cycle-0.05){ p.full = 0; k.ph = 'return'; const dk = Y.spot(k.to).z < D.z1; k.path = dk ? [[4.36, D.sz], [D.sx-0.25, D.sz], home] : [[3.4, k.z], home]; } }
      if(pp !== 'stand') pp = k.ph; }
    else { pp = 'stand'; k.ph = 'scoop'; k.pt = 0; k.x = home[0]; k.z = home[1]; k.yaw = 0.3; }
    put(p, k.x, up(k.x, k.z), k.z, k.yaw); poseMineWorker(p, pp, t, dt); }
}

// ===== MODEL: cliffMine =====
// Unt'gar starter mine in a cliff face: a rocky bluff with turf on top, a timbered entrance with a clear opening 8 x 8 ft (2.44 x 2.44 m), pit props running back into the dark, and the working yard (mineYard) in front. Needs untgar.js, mineCart, mineWorker and mineYard. Size: 14 x 20 m in all (46 x 66 ft, the horse paddock's lot); the bluff takes the back 6 m and is about 7 m tall.
// Meshes: 1 for the bluff and entrance, plus the yard's. Triangles: about 3,280, plus the yard's.
// Origin: middle of the lot, on the ground; the entrance faces +z. Pivots: none. Poses: working, idle, closed. Extra groups: none.
const CLIFFMINE = {
  OPEN:2.44, FACE:-4.0, DARK:-7.0,                                             // m: clear width and height of the entrance; z of the rock face there; z of the darkness that hides the cart, the hauler and the digger
  LAMPS:[[-3.98, 1.72, -3.3], [-0.82, 1.72, -3.3]],                            // the two crystal lanterns, for a light at night
  TURF:['#6a8c3e', '#5f8238', '#76984a', '#587a34'],
  cache:{}
};
function cliffMineGeos(ore, v, turf){
  const key = ore+'_'+v+(turf || ''); if(CLIFFMINE.cache[key]) return CLIFFMINE.cache[key];
  const Q0 = CLIFFMINE, S = a => a.map(col), rr = mulberry(6211+v*19), mul = (a, f) => a.map(c => c.clone().multiplyScalar(f)), X = MINEYARD.TRACK.x, F = Q0.FACE;
  const ROCK = S([['#77797c', '#6a6c70', '#85878a', '#5e6064'], ['#8f8778', '#827a6c', '#9d9586', '#756d60'], ['#6f655c', '#635a52', '#7c7268', '#574f48']][v]), TF = S(turf || Q0.TURF), BEAM = S(['#6b4d33', '#5f432c', '#77573b']), LAG = S(['#7d5f3f', '#725638', '#886947']), IRON = S(['#45474a', '#3b3d40']), ORE = S(MINEYARD.ORES[ore].c), BLACK = S(['#070606', '#090807']);
  const {V, M4, merge, box, ico, one, tris, rails, lantern} = MINEYARD.help(rr);
  const parts = [], hw = 1.55, top = 2.8;                                       // the hole in the rock, a little larger than the timbers that fill it
  // ---- the bluff: an outline walked right round, stood up in rows, stepping back at each ledge, then closed over with turf ----
  const O = []; for(const x of [-6.6, -5.7, -4.8, X-hw, X, X+hw, 0.1, 1.0, 1.9, 2.8, 3.8, 4.8, 5.8, 6.6]){ const hole = Math.abs(x-X) < hw+0.01; O.push({x, z:hole ? F : F+(rr()-0.4)*0.7-(Math.abs(x) > 5.5 ? (Math.abs(x)-5.5)*0.8 : 0), hole}); }
  for(const [x, z] of [[6.9, -6.0], [6.95, -7.4], [6.7, -8.8], [5.8, -9.7], [4.0, -9.95], [2.0, -9.8], [0, -9.95], [-2.0, -9.85], [-4.0, -9.95], [-5.8, -9.7], [-6.7, -8.8], [-6.95, -7.4], [-6.9, -6.0]]) O.push({x, z});
  const ht = (x, z) => 5.1+1.7*Math.exp(-(((x+1.6)/2.7)**2))+0.9*Math.exp(-(((x-4.2)/1.3)**2))-1.5*Math.max(0, Math.abs(x)-5)/2-0.35*Math.max(0, -z-7), N = O.length, IN = [0, 0.12, 0.2, 0.32, 0.75, 0.95, 1.4, 1.65], rows = [];
  for(let j=0;j<8;j++) rows.push(O.map((o, i) => { const ax = Math.max(-3.4, Math.min(3.4, o.x)), dx = ax-o.x, dz = -7.2-o.z, d = Math.hypot(dx, dz), H = ht(o.x, o.z)+(rr()-0.5)*0.5, y = j < 4 ? [0, 1.0, 2.0, top][j] : top+(H-top)*[0, 0.12, 0.5, 0.66, 1][j-3], keep = o.hole && j < 4, q = keep ? 0 : IN[j]+(j ? (rr()-0.5)*0.34 : 0);
    return [o.x+dx/d*q+(keep ? 0 : (rr()-0.5)*0.2), keep || !j ? y : y+(rr()-0.5)*0.22, o.z+dz/d*q]; }));
  for(const f of [0.4, 0.75]) rows.push(O.map((o, i) => { const e = rows[7][i], ax = Math.max(-3.2, Math.min(3.2, o.x)), x = e[0]+(ax-e[0])*f, z = e[2]+(-7.3-e[2])*f; return [x, e[1]+0.28*Math.sin(f*2)+(rr()-0.5)*0.16, z]; }));
  const rock = [], grass = [], tri = (a, b, c) => { const n = V(...b).sub(V(...a)).cross(V(...c).sub(V(...a))).normalize(); (n.y > 0.62 && (a[1]+b[1]+c[1])/3 > 2.9 ? grass : rock).push(...a, ...b, ...c); };
  for(let j=0;j<rows.length-1;j++) for(let i=0;i<N;i++){ const k = (i+1) % N; if(j < 3 && O[i].hole && O[k].hole) continue; const a = rows[j][i], b = rows[j][k], c = rows[j+1][k], d = rows[j+1][i]; if((i+j) % 2){ tri(a, b, c); tri(a, c, d); } else { tri(a, b, d); tri(b, c, d); } }
  { const L = rows[rows.length-1], c = [0, L.reduce((s, p) => s+p[1], 0)/N+0.15, -7.3]; for(let i=0;i<N;i++) tri(L[i], L[(i+1) % N], [Math.max(-2.6, Math.min(2.6, (L[i][0]+L[(i+1) % N][0])/2)), c[1], c[2]]); for(let i=0;i<N;i++){ const a = L[i], b = L[(i+1) % N], d = L[(i+2) % N], h = p => Math.max(-2.6, Math.min(2.6, p)), m0 = h((a[0]+b[0])/2), m1 = h((b[0]+d[0])/2); tri(b, [m1, c[1], c[2]], [m0, c[1], c[2]]); } }
  const seam = (x, y) => ROCK.map((c, i) => c.clone().multiplyScalar([1, 0.86, 1.1, 0.94][Math.abs(Math.floor(y/0.8+Math.sin(x*0.7)*0.5)) % 4])), face = tris(rock); parts.push([tris(grass), null, TF]);
  // ---- a seam of the ore showing in the face to the right of the entrance ----
  const ray = new THREE.Raycaster(), hit = new THREE.Mesh(face, new THREE.MeshBasicMaterial({side:THREE.DoubleSide})), on = (x, y) => { ray.set(V(x, y, 2), V(0, 0, -1)); const h = ray.intersectObject(hit)[0]; return h ? h.point.z : null; };
  for(const [x0, y0, x1, y1, w, n] of [[0.0, 0.7, 2.5, 1.75, 0.2, 15], [1.7, 2.05, 4.6, 2.55, 0.17, 14], [4.2, 1.0, 5.6, 1.5, 0.14, 7]]) for(let i=0;i<n;i++){ const u = (i+rr())/n, k = Math.sin(u*Math.PI), x = x0+(x1-x0)*u, y = y0+(y1-y0)*u+(rr()-0.5)*w*2*k, z = on(x, y); if(z !== null) parts.push([ico((0.1+rr()*0.16)*(0.55+0.6*k)), M4(x, y, z-0.05, rr()*0.6, rr()*0.6, 0.38+(rr()-0.5)*0.5, 1.9, 0.75, 0.55), ORE]); }
  hit.material.dispose(); parts.push([face, null, seam]);
  // ---- fallen rock along the foot, clear of the rails ----
  for(const [x, z, r] of [[-6.2, -3.9, 0.62], [-5.3, -3.35, 0.42], [-4.75, -3.0, 0.24], [0.4, -3.45, 0.4], [0.95, -3.0, 0.22], [1.9, -3.4, 0.46], [5.7, -3.5, 0.6], [6.4, -4.4, 0.55], [5.0, -3.1, 0.24]]) parts.push([ico(r, r > 0.4 ? 1 : 0), M4(x, r*0.35, z, rr()*6, rr()*6, 0, 1.15, 0.85, 1), ROCK]);
  // ---- low bushes on top ----
  for(const [x, z, r] of [[-4.6, -7.0, 0.5], [-4.1, -7.5, 0.36], [1.9, -7.8, 0.5], [4.4, -7.3, 0.42]]) parts.push([ico(r, 1), M4(x, 0, z, 0, rr()*6, 0, 1.2, 0.8, 1), TF, 1]);
  // ---- the tunnel: rock sides and roof, darker the further in, ending in blackness the cart passes through ----
  const dim = z => Math.pow(Math.max(0, Math.min(1, (z-Q0.DARK)/(F-Q0.DARK))), 1.4)*0.62+0.03, deep = (set, z) => mul(set, dim(z)), zs = [F, -4.6, -5.4, -6.2, Q0.DARK];
  for(let i=0;i<4;i++){ const a = zs[i], b = zs[i+1], w = i ? hw+(rr()-0.5)*0.1 : hw, c = deep(ROCK, (a+b)/2), l = X-hw, r = X+hw, P = (x, y, z) => [x, y, z];
    const q = (A, B, C, D) => parts.push([tris([...A, ...B, ...C, ...A, ...C, ...D]), null, c]);
    for(const [y0, y1] of [[0, 1.4], [1.4, top]]){ q(P(l, y0, a), P(l, y0, b), P(l, y1, b), P(l, y1, a)); q(P(r, y0, b), P(r, y0, a), P(r, y1, a), P(r, y1, b)); } q(P(l, top, a), P(l, top, b), P(r, top, b), P(r, top, a)); q(P(l, 0.004, b), P(l, 0.004, a), P(r, 0.004, a), P(r, 0.004, b)); }
  parts.push([box(hw*2, top, 0.02), M4(X, top/2, Q0.DARK), BLACK]);
  const o2 = Q0.OPEN/2; for(const z of [-5.3, -6.4]){ const c = deep(BEAM, z), t = 0.2; for(const s of [1, -1]) parts.push([box(t, 2.5, t), M4(X+s*(o2+0.14), 1.25, z), c]); parts.push([box(hw*2, 0.24, t), M4(X, 2.6, z), c]); }                  // pit props inside
  // ---- the entrance: two heavy frames standing out from the face, planked over the top and sides, braced and strapped with iron ----
  const pw = 0.28; for(const z of [F+0.12, F+0.92]){ for(const s of [1, -1]) parts.push([box(pw, Q0.OPEN+0.02, pw), M4(X+s*(o2+pw/2), (Q0.OPEN+0.02)/2, z, 0, s*0.03), BEAM], [box(pw+0.05, 0.07, pw+0.05), M4(X+s*(o2+pw/2), 0.5, z), IRON], [box(pw+0.2, 0.14, pw+0.2), M4(X+s*(o2+pw/2+0.04), 0.07, z), ROCK]); parts.push([box(o2*2+1.15, 0.34, 0.32), M4(X, Q0.OPEN+0.17, z), BEAM]); }
  for(const s of [1, -1]){ const z = F+0.92; parts.push([box(0.15, 0.62, 0.14), M4(X+s*(o2-0.13), Q0.OPEN-0.15, z, 0, 0, s*0.78), BEAM], [box(pw+0.06, 0.09, pw+0.06), M4(X+s*(o2+pw/2), Q0.OPEN-0.12, z), IRON], [box(0.1, 0.38, 0.36), M4(X+s*(o2+pw/2), Q0.OPEN+0.17, z), IRON]);        // knee braces kept to the corners
    for(let i=0;i<6;i++) parts.push([box(0.07, 0.38, 1.0), M4(X+s*(o2+pw+0.02), 0.2+i*0.4, F+0.42, 0, 0, (rr()-0.5)*0.04), one(LAG)]); }                                                       // side planking
  for(let i=0;i<9;i++) parts.push([box(0.36, 0.08, 1.5), M4(X-1.52+i*0.38, Q0.OPEN+0.4+(rr()-0.5)*0.03, F+0.45, 0.05, (rr()-0.5)*0.03), one(LAG)]);                                               // roof planks
  for(let i=0;i<7;i++) parts.push([ico(0.16+rr()*0.12), M4(X-1.3+i*0.43, Q0.OPEN+0.52, F+0.1+rr()*0.35, rr()*6, rr()*6), one(ROCK)]);                                                             // stones that came down on it
  parts.push([box(0.62, 0.3, 0.06), M4(X, Q0.OPEN+0.17, F+1.1), IRON], [new THREE.OctahedronGeometry(0.12, 0), M4(X, Q0.OPEN+0.17, F+1.14, 0, 0, 0, 1, 1.15, 0.6), ORE]);                              // plate with a lump of what is mined here
  for(const [x, y, z] of Q0.LAMPS) parts.push(...lantern(x, y, z+0.2, x > X ? -1 : 1));
  parts.push([box(1.35, 0.03, 7), M4(X, 0.01, -3.5), S(['#8f897f', '#a39d92', '#7f7a72'])], ...rails(-6.95, 0, () => 0));
  // bushes sit on the turf: drop each onto it
  const gm = new THREE.Mesh(parts[0][0], new THREE.MeshBasicMaterial({side:THREE.DoubleSide})); for(const p of parts) if(p[3]){ const e = p[1].elements; ray.set(V(e[12], 20, e[14]), V(0, -1, 0)); const h = ray.intersectObject(gm)[0]; e[13] = h ? h.point.y+0.12 : -5; } gm.material.dispose();
  return Q0.cache[key] = {bluff:merge(parts)};
}
// opts: as buildMineYard, plus turf: a list of hex colours to match the game's grass
function buildCliffMine(seed, opts){
  const o = opts || {}, m = buildMineYard(seed, Object.assign({}, o, {kind:'cliff'})), geo = cliffMineGeos(m.ore, m.stone, o.turf); m.bluff = new THREE.Mesh(geo.bluff, chickMat); m.bluff.castShadow = m.bluff.receiveShadow = true; m.g.add(m.bluff);
  m.variant = m.ore+', '+['blue-grey slate', 'weathered granite', 'brown ironstone'][m.stone]; return m;
}
function poseCliffMine(m, pose, t, dt){ poseMineYard(m, pose, t, dt); }

// ===== MODEL: shaftMine =====
// Unt'gar starter mine with a vertical shaft in flat ground: a timbered shaft mouth 8 x 8 ft (2.44 m), a leaning headframe with a rope wheel and a little roof, a cage that brings the mine cart up, and a hand winch the hauler turns. The working yard (mineYard) is in front, with an open tool shed. Needs untgar.js, mineCart, mineWorker and mineYard. Size: 14 x 20 m in all (46 x 66 ft); headframe 5.9 m tall.
// Meshes: 6, plus the yard's. Triangles: about 2,860, plus the yard's.
// Origin: middle of the lot, on the ground. Pivots: cage (position.y, driven by m.cage 0 up to 1 down), wheel and winch (rotation.z), ropes (scale). The cage sinks through the ground, which hides it: the ground must be flat and solid there.
// Poses: working, idle, closed. Extra groups: none.
const SHAFTMINE = {
  AT:[-2.4, -4.6], OPEN:2.44, TOP:4.75, WHEEL:0.36, WINCH:[0.5, 0.88],         // m: shaft centre [x, z], width of the mouth, height of the rope wheel, its radius, the winch's axle [x, y]
  LAMPS:[[-0.98, 1.75, -2.95], [-3.82, 1.75, -2.95]], cache:{}
};
function shaftMineGeos(ore, v){
  const key = ore+'_'+v; if(SHAFTMINE.cache[key]) return SHAFTMINE.cache[key];
  const Q = SHAFTMINE, S = a => a.map(col), rr = mulberry(3907+v*23), {M4, merge, box, cyl, ico, one, beam, rails, lantern} = MINEYARD.help(rr), [X, Z] = Q.AT, h = Q.OPEN/2, out = {}, p = [];
  const BEAM = S(['#6b4d33', '#5f432c', '#77573b']), LAG = S(['#7d5f3f', '#725638', '#886947']), DARK = S(['#4a3524', '#423020', '#553d2a']), IRON = S(['#55585c', '#484b4f', '#63666a']), BLACK = S(['#070606', '#090807']), PIT = S(['#1c1510', '#17110d']), ROPE = S(['#b59a68', '#a48a5a', '#c2a878']), DIRT = S(['#8a7a63', '#80715b', '#94846c']), ORE = S(MINEYARD.ORES[ore].c);
  const ROCK = S([['#77797c', '#6a6c70', '#85878a', '#5e6064'], ['#8f8778', '#827a6c', '#9d9586', '#756d60'], ['#6f655c', '#635a52', '#7c7268', '#574f48']][v]);
  // ---- the mouth: blackness, lined with timber; low sills front and back for the rails and the hauler, a kerb on the sides ----
  p.push([box(h*2, 0.004, h*2), M4(X, 0.016, Z), BLACK]); for(const s of [1, -1]){ for(let j=0;j<2;j++) p.push([box(0.24, 0.24, h*2+0.75), M4(X+s*(h+0.12), 0.12+j*0.24, Z+(rr()-0.5)*0.06), one(BEAM)]); p.push([box(0.03, 0.47, h*2), M4(X+s*(h-0.012), 0.235, Z), PIT], [box(h*2+0.4, 0.09, 0.26), M4(X, 0.03, Z+s*(h+0.13)), BEAM], [box(h*2, 0.07, 0.03), M4(X, 0.03, Z+s*(h-0.012)), PIT]); }
  for(const s of [1, -1]) p.push([box(0.06, 1.15, 0.05), M4(X-h+0.1, 0.57, Z-0.62+s*0.2, 0, 0, 0.05), LAG]); for(let i=0;i<4;i++) p.push([box(0.05, 0.05, 0.42), M4(X-h+0.1, 0.15+i*0.27, Z-0.62), LAG]);          // the digger's ladder
  // ---- headframe: four legs leaning together, braced on the sides, open front and back up to 2.5 m ----
  const leg = (a, b, y) => { const q = y/5; return [X+a*(1.68-1.0*q), y, Z+b*(1.6-1.05*q)]; }; for(const a of [1, -1]) for(const b of [1, -1]){ p.push(beam(leg(a, b, 0), leg(a, b, 5), 0.22, 0.22, BEAM), [box(0.44, 0.14, 0.44), M4(X+a*1.68, 0.07, Z+b*1.6), ROCK]); }
  for(const y of [2.6, 3.8, 4.95]) for(const s of [1, -1]) p.push(beam(leg(-1.12, s, y), leg(1.12, s, y), 0.16, 0.16, BEAM), beam(leg(s, -1.12, y), leg(s, 1.12, y), 0.16, 0.16, BEAM));
  for(const s of [1, -1]) p.push(beam(leg(s, -1, 0.6), leg(s, 1, 2.6), 0.1, 0.1, LAG), beam(leg(s, 1, 0.6), leg(s, -1, 2.6), 0.1, 0.1, LAG), beam(leg(s, -1, 2.6), leg(s, 1, 3.8), 0.1, 0.1, LAG), beam(leg(-1, s, 2.6), leg(1, s, 3.8), 0.1, 0.1, LAG), beam(leg(1, s, 2.6), leg(-1, s, 3.8), 0.1, 0.1, LAG));
  for(const s of [1, -1]) p.push([box(1.5, 0.14, 0.12), M4(X+0.1, Q.TOP, Z+s*0.17), BEAM], [box(0.16, 0.22, 0.05), M4(X+Q.WHEEL, Q.TOP, Z+s*0.25), IRON]);
  for(const s of [1, -1]) for(const e of [1, -1]) p.push([box(0.12, 0.62, 0.12), M4(X+s*0.62, 5.15, Z+e*0.5), BEAM]); for(const s of [1, -1]) for(let i=0;i<5;i++) p.push([box(1.12, 0.05, 0.36), M4(X+s*0.45, 5.67, Z-0.72+i*0.36, 0, 0, -s*0.5), one(LAG)]); p.push([box(0.14, 0.08, 1.86), M4(X, 5.93, Z), DARK]);       // little roof over the wheel
  p.push([box(0.62, 0.34, 0.06), M4(X, 2.65, Z+1.6-1.05*0.52+0.11), IRON], [new THREE.OctahedronGeometry(0.12, 0), M4(X, 2.65, Z+1.6-1.05*0.52+0.16, 0, 0, 0, 1, 1.15, 0.6), ORE]);
  for(const [x, y, z] of Q.LAMPS) p.push(...lantern(x, y, z, x > X ? -1 : 1), beam([x+(x > X ? -0.2 : 0.2), y+0.32, z], [x+(x > X ? -0.2 : 0.2), y+0.32, Z+1.2], 0.05, 0.05, IRON));
  // ---- winch frame ----
  const [wx, wy] = Q.WINCH; for(const s of [1, -1]){ p.push(beam([wx-0.3, 0, Z+s*0.5], [wx, wy+0.08, Z+s*0.5], 0.12, 0.1, BEAM), beam([wx+0.2, 0, Z+s*0.5], [wx, wy+0.08, Z+s*0.5], 0.12, 0.1, BEAM), [box(1.0, 0.1, 0.14), M4(wx-0.1, 0.05, Z+s*0.5), DARK], [cyl(0.06, 0.06, 0.13, 7), M4(wx, wy, Z+s*0.5, Math.PI/2), IRON]); } p.push([box(0.12, 0.1, 1.1), M4(wx-0.5, 0.05, Z), DARK]);
  // ---- trodden ground, rails to the yard, a low ring of old spoil round the back ----
  const g = new THREE.CircleGeometry(1, 16), P = g.attributes.position; for(let i=1;i<P.count-1;i++){ const k = 0.86+rr()*0.18; P.setXYZ(i, P.getX(i)*k, P.getY(i)*k, 0); } P.setXYZ(P.count-1, P.getX(1), P.getY(1), 0); p.push([g, M4(-1.5, 0.008, -4.6, -Math.PI/2, 0, 0, 4.6, 4.1, 1), DIRT], [box(1.35, 0.03, 3.1), M4(X, 0.01, -1.55), S(['#8f897f', '#a39d92', '#7f7a72'])], ...rails(Z+h+0.02, 0, () => 0));
  for(let i=0;i<22;i++){ const a = 2.6+i/21*2.3, r = 0.22+rr()*0.3; p.push([ico(r, r > 0.4 ? 1 : 0), M4(X+0.2+Math.sin(a)*3.5+(rr()-0.5)*0.5, r*0.3, Z-0.6+Math.cos(a)*3.9+(rr()-0.5)*0.4, rr()*6, rr()*6, 0, 1.1, 0.8, 1), i % 5 ? one(ROCK) : ORE]); }
  out.frame = merge(p);
  // ---- cage: a plank floor with rails, two uprights and a head beam; origin on the ground at the shaft's centre ----
  const c = [[box(2.0, 0.06, 2.3), M4(0, 0.0, 0), LAG], ...rails(-1.15, 1.15, () => 0).map(q => { q[1].premultiply(M4(-MINEYARD.TRACK.x, 0, 0)); return q; })]; for(const s of [1, -1]) c.push([box(0.1, 2.0, 0.14), M4(s*0.93, 1.0, 0), BEAM], beam([s*0.93, 0.05, 0.9], [s*0.93, 0.9, 0.05], 0.07, 0.07, BEAM), beam([s*0.93, 0.05, -0.9], [s*0.93, 0.9, -0.05], 0.07, 0.07, BEAM), beam([s*0.9, 1.98, 0], [0, 2.3, 0], 0.04, 0.04, IRON));
  c.push([box(2.0, 0.14, 0.16), M4(0, 1.98, 0), BEAM], [new THREE.TorusGeometry(0.07, 0.022, 4, 7), M4(0, 2.35, 0), IRON]); out.cage = merge(c, true);
  // ---- rope wheel, winch drum with its crank bar, and a rope one metre long hanging down from its origin ----
  const w = [[new THREE.TorusGeometry(Q.WHEEL-0.03, 0.045, 5, 14), M4(0, 0, 0), IRON], [cyl(0.07, 0.07, 0.3, 7), M4(0, 0, 0, Math.PI/2), IRON]]; for(let i=0;i<3;i++) w.push([box((Q.WHEEL-0.04)*2, 0.05, 0.05), M4(0, 0, 0, 0, 0, i*Math.PI/3), DARK]); out.wheel = merge(w, true);
  const r = MINEWORKER.WINCH[1], d = [[cyl(0.13, 0.13, 0.86, 9), M4(0, 0, 0, Math.PI/2), LAG], [cyl(0.165, 0.165, 0.34, 9), M4(0, 0, 0, Math.PI/2), ROPE], [cyl(0.035, 0.035, 1.24, 6), M4(0, 0, 0, Math.PI/2), IRON], [cyl(0.024, 0.024, 1.24, 6), M4(r, 0, 0, Math.PI/2), PIT]]; for(const s of [1, -1]) d.push([box(r+0.05, 0.05, 0.04), M4(r/2, 0, s*0.6), IRON]); out.winch = merge(d, true);
  out.rope = merge([[cyl(0.02, 0.02, 1, 5), M4(0, -0.5, 0), ROPE]], true);
  return Q.cache[key] = out;
}
function buildShaftMine(seed, opts){
  const m = buildMineYard(seed, Object.assign({}, opts, {kind:'shaft'})), Q = SHAFTMINE, geo = shaftMineGeos(m.ore, m.stone), [X, Z] = Q.AT, mk = ge => { const q = new THREE.Mesh(ge, chickMat); q.castShadow = q.receiveShadow = true; m.g.add(q); return q; };
  m.frame = mk(geo.frame); m.cageMesh = mk(geo.cage); m.wheel = mk(geo.wheel); m.wheel.position.set(X+Q.WHEEL, Q.TOP, Z); m.winch = mk(geo.winch); m.winch.position.set(Q.WINCH[0], Q.WINCH[1], Z); m.ropes = [mk(geo.rope), mk(geo.rope)]; m.ropes[0].position.set(X, Q.TOP, Z);
  const a = new THREE.Vector3(X+Q.WHEEL*1.9, Q.TOP+0.12, Z), b = new THREE.Vector3(Q.WINCH[0]+0.05, Q.WINCH[1]+0.16, Z), d = b.clone().sub(a); m.ropes[1].position.copy(a); m.ropes[1].scale.y = d.length(); m.ropes[1].quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.normalize());
  m.variant = m.ore; return m;
}
function poseShaftMine(m, pose, t, dt){
  poseMineYard(m, pose, t, dt); const Q = SHAFTMINE, y = -m.cage*MINEYARD.ROUTES.shaft.drop;
  m.cageMesh.position.set(Q.AT[0], y, Q.AT[1]); m.cageMesh.visible = m.cage < 0.98; m.ropes[0].scale.y = Q.TOP-Math.max(-0.1, y+2.4); m.wheel.rotation.z = -y/Q.WHEEL; m.winch.rotation.z = Math.PI-m.crank;
}

// ===== MODEL: slopeMine =====
// Unt'gar starter mine with a sloped tunnel going down into flat ground: the rails climb a low bank and dive at 24 degrees under a run of timber frames, which step down into the earth beneath a long turf-covered back. Entrance 8 x 8 ft (2.44 m) between the timbers. The working yard (mineYard) is in front, with an open tool shed. Needs untgar.js, mineCart, mineWorker and mineYard. Size: 14 x 20 m in all (46 x 66 ft); 3.0 m tall at the mouth, running out to the ground 6 m behind it.
// Meshes: 1, plus the yard's. Triangles: about 1,950, plus the yard's.
// Origin: middle of the lot, on the ground; the entrance faces +z. Pivots: none. The cart and hauler sink through the ground inside the tunnel, which hides them: the ground must be flat and solid there.
// Poses: working, idle, closed. Extra groups: none.
const SLOPEMINE = {
  OPEN:2.44, MOUTH:-3.7, FALL:0.445,                                           // m: clear width and height of the entrance, z of its first frame; metres down for every metre in
  LAMPS:[[-3.98, 1.72, -3.4], [-0.82, 1.72, -3.4]], TURF:['#6a8c3e', '#5f8238', '#76984a', '#587a34'], cache:{}
};
function slopeMineGeos(ore, v, turf){
  const key = ore+'_'+v+(turf || ''); if(SLOPEMINE.cache[key]) return SLOPEMINE.cache[key];
  const Q = SLOPEMINE, S = a => a.map(col), rr = mulberry(2819+v*29), {M4, merge, box, ico, one, tris, beam, rails, lantern} = MINEYARD.help(rr), X = MINEYARD.TRACK.x, o = Q.OPEN/2, p = [], fl = z => MINEYARD.floor('slope', z), mul = (a, f) => a.map(c => c.clone().multiplyScalar(f));
  const BEAM = S(['#6b4d33', '#5f432c', '#77573b']), LAG = S(['#7d5f3f', '#725638', '#886947']), IRON = S(['#45474a', '#3b3d40']), BLACK = S(['#070606', '#090807']), DIRT = S(['#8a7a63', '#80715b', '#94846c']), GRIT = S(['#8f897f', '#a39d92', '#7f7a72']), TF = S(turf || Q.TURF), ORE = S(MINEYARD.ORES[ore].c);
  const ROCK = S([['#77797c', '#6a6c70', '#85878a', '#5e6064'], ['#8f8778', '#827a6c', '#9d9586', '#756d60'], ['#6f655c', '#635a52', '#7c7268', '#574f48']][v]), M = Q.MOUTH, roof = z => Q.OPEN+0.46+(z-M)*Q.FALL*(z < M ? 1 : 0), quad = (a, b, c, d, set) => p.push([tris([...a, ...b, ...c, ...a, ...c, ...d]), null, set]);
  // ---- the bank the rails climb, then the floor diving into blackness ----
  const zs = [0, -0.8, -1.6, -2.4, -2.95, -3.52]; for(let i=0;i<5;i++){ const a = zs[i], b = zs[i+1], ya = fl(a)+0.012, yb = Math.max(0.012, fl(b)+0.012), f = i < 3 ? GRIT : mul(GRIT, 0.8-0.22*(i-3)), w = 0.78, w2 = i < 3 ? w : o; quad([X-w2, ya, a], [X+w2, ya, a], [X+w2, yb, b], [X-w2, yb, b], f);
    if(i < 3) for(const s of [1, -1]){ const e = q => 0.3+q*1.3, A = [X+s*w, ya, a], B = [X+s*w, yb, b], C = [X+s*(w+e(yb)), 0, b], D = [X+s*(w+e(ya)), 0, a]; s > 0 ? quad(A, D, C, B, DIRT) : quad(A, B, C, D, DIRT); } }
  p.push([box(o*2+0.3, 0.004, 4.3), M4(X, 0.012, -5.6), BLACK], [box(o*2+0.3, 0.95, 0.02), M4(X, 0.475, -7.75), BLACK], ...rails(-3.6, 0, fl));
  // ---- the cut in front of the mouth: log walls holding back the earth on either side ----
  for(const s of [1, -1]){ for(let i=0;i<4;i++){ const z1 = -1.95-i*0.42; p.push([new THREE.CylinderGeometry(0.13, 0.13, z1-M, 6), M4(X+s*(o+0.14), 0.13+i*0.25, (z1+M)/2, Math.PI/2), one(LAG)]); } for(const [z, h] of [[-2.3, 0.45], [-3.05, 0.95]]) p.push(beam([X+s*(o-0.03), 0, z], [X+s*(o-0.03), h, z], 0.12, 0.12, BEAM));
    const G = []; for(let i=0;i<=5;i++){ const z = -1.55+(M+1.55)*i/5, h = 1.12*Math.min(1, i/4.6), row = []; for(let j=0;j<=4;j++){ const f = j/4, k = i && i < 5 ? 1 : 0; row.push([X+s*(o+0.16+f*(0.35+h*1.55)+(j ? (rr()-0.5)*0.14*k : 0)), j === 4 ? 0 : h*(1-f*f*(3-2*f))+(j ? (rr()-0.5)*0.12*k*Math.min(1, h) : 0), z]); } G.push(row); }
    for(let i=0;i<5;i++) for(let j=0;j<4;j++){ const [A, B, C, D] = [G[i][j], G[i][j+1], G[i+1][j+1], G[i+1][j]]; s > 0 ? quad(A, B, C, D, TF) : quad(B, A, D, C, TF); } }
  // ---- frames marching down the slope, each lower than the last, darker inside ----
  const pw = 0.28; for(let i=0;i<4;i++){ const z = M-i*1.15, y = roof(z)-0.46, k = i ? Math.max(0.05, 0.55-i*0.14) : 1, B = mul(BEAM, k); for(const s of [1, -1]) p.push([box(i ? 0.2 : pw, y+0.02, i ? 0.2 : pw), M4(X+s*(o+pw/2), (y+0.02)/2, z), B]); p.push([box(o*2+(i ? 0.5 : 1.15), i ? 0.24 : 0.34, i ? 0.2 : 0.32), M4(X, y+(i ? 0.1 : 0.17), z), B]); }
  for(const s of [1, -1]) p.push([box(0.15, 0.62, 0.14), M4(X+s*(o-0.13), Q.OPEN-0.15, M, 0, 0, s*0.78), BEAM], [box(pw+0.06, 0.09, pw+0.06), M4(X+s*(o+pw/2), Q.OPEN-0.12, M), IRON], [box(pw+0.05, 0.07, pw+0.05), M4(X+s*(o+pw/2), 0.5, M), IRON], [box(0.1, 0.38, 0.36), M4(X+s*(o+pw/2), Q.OPEN+0.17, M), IRON], [box(pw+0.2, 0.14, pw+0.2), M4(X+s*(o+pw/2+0.04), 0.07, M), ROCK]);
  p.push([box(0.62, 0.3, 0.06), M4(X, Q.OPEN+0.17, M+0.18), IRON], [new THREE.OctahedronGeometry(0.12, 0), M4(X, Q.OPEN+0.17, M+0.22, 0, 0, 0, 1, 1.15, 0.6), ORE]); for(const [x, y, z] of Q.LAMPS) p.push(...lantern(x, y, z+0.02, x > X ? -1 : 1));
  // ---- lining: walls and roof seen from inside; then planks showing at the front of the roof and turf over the rest ----
  const n = 9, L = 4.4, zz = i => M-0.05-i*L/n, up = z => Math.max(0, roof(z)-0.1); for(let i=0;i<n;i++){ const a = zz(i), b = zz(i+1), d = mul(LAG, 0.42*Math.pow(1-i/n*0.75, 2)+0.02), l = X-o-0.16, r = X+o+0.16, ya = up(a)-0.05, yb = Math.max(0, up(b)-0.05); quad([l, 0, a], [l, 0, b], [l, yb, b], [l, ya, a], d); quad([r, 0, b], [r, 0, a], [r, ya, a], [r, yb, b], d); quad([l, ya, a], [l, yb, b], [r, yb, b], [r, ya, a], d); }
  const tl = Math.atan(Q.FALL); for(let i=0;i<9;i++) p.push([box(0.375, 0.08, 1.75), M4(X-1.56+i*0.39, roof(M-0.4)+0.02+(rr()-0.5)*0.03, M-0.4, -tl, 0), one(LAG)]);
  // turf back: a long ridge with rounded shoulders, sinking to the ground
  const m = 10, R = []; for(let i=0;i<=n;i++){ const z = i ? M-0.75-(i-0.0)*(5.45)/n : M-0.75, h = Math.max(0, up(z)+(z > M-1.4 ? -0.02 : 0.14)), w = o+0.35+h*0.3, row = []; for(let j=0;j<=m;j++){ const c = j/m*2-1, e = Math.abs(c), f = Math.max(0, (e-0.4)/0.6), x = X+Math.sign(c)*(e < 0.4 ? e/0.4*w*0.94 : w*0.94+f*(0.25+h*0.85)); row.push([x+(j && j < m ? (rr()-0.5)*0.12 : 0), j === 0 || j === m ? 0 : Math.max(0.0, h*(1-f*f*(3-2*f)*0.98)+(rr()-0.5)*0.1*(h > 0.3 ? 1 : 0)), z+(i ? (rr()-0.5)*0.15 : 0)]); } R.push(row); }
  for(let i=0;i<n;i++) for(let j=0;j<m;j++) quad(R[i][j], R[i][j+1], R[i+1][j+1], R[i+1][j], TF);
  // earth face either side of the mouth, stones along the shoulders and at the tail
  for(const s of [1, -1]) for(let j=0;j<4;j++){ const a = R[0][s > 0 ? m-j : j], b = R[0][s > 0 ? m-j-1 : j+1].slice(); if(Math.abs(a[0]-X) < o+0.2) continue; if(Math.abs(b[0]-X) < o+0.16) b[0] = X+s*(o+0.16); const q = [a[0], 0, a[2]], w = [b[0], 0, b[2]]; s > 0 ? quad(w, q, a, b, ROCK) : quad(q, w, b, a, ROCK); }
  for(let i=0;i<17;i++){ const s = i % 2 ? 1 : -1, z = M-0.55+(i < 8 ? rr()*0.5 : -rr()*4.6), h = Math.max(0, up(z)), r = 0.16+rr()*0.26; p.push([ico(r, r > 0.32 ? 1 : 0), M4(X+s*(o+0.75+h*0.65+rr()*0.5), r*0.3, z, rr()*6, rr()*6, 0, 1.15, 0.85, 1), one(ROCK)]); }
  return Q.cache[key] = {hood:merge(p)};
}
// opts: as buildMineYard, plus turf: a list of hex colours to match the game's grass
function buildSlopeMine(seed, opts){
  const o = opts || {}, m = buildMineYard(seed, Object.assign({}, o, {kind:'slope'})); m.hood = new THREE.Mesh(slopeMineGeos(m.ore, m.stone, o.turf).hood, chickMat); m.hood.castShadow = m.hood.receiveShadow = true; m.g.add(m.hood); m.variant = m.ore; return m;
}
function poseSlopeMine(m, pose, t, dt){ poseMineYard(m, pose, t, dt); }
