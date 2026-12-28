// ===== MODEL: wallStone =====
// The one stone every dry-stone wall in the meadow is stacked from, with the four wall styles that stretch, lean and colour it: fieldstone, slate, boulder (mixed) and huge boulder. The stone is a squared-off, slightly lumpy ball, drawn flat-faced and dull. A wall is many copies of it in one batch (an InstancedMesh), each copy with its own size, lean and colour. Size: the stone itself is one unit across, about 1.0 x 1.0 x 1.0 before it is stretched, so a copy's scale is its size in metres. As drawn, measured over 20 m runs (the short stones are the ones at a wall's end): a fieldstone is about 0.26 to 1.18 m long, 0.34 to 0.40 m tall and 0.45 to 0.71 m front to back (0.9 to 3.9 ft x 1.1 to 1.3 ft x 1.5 to 2.3 ft). A boulder is 1 to 1.5 times a fieldstone: 0.27 to 1.68 m long, 0.34 to 0.56 m tall, 0.50 to 1.05 m deep (0.9 to 5.5 ft x 1.1 to 1.8 ft x 1.6 to 3.4 ft). A huge boulder is 2.85 to 3.15 times: 1.13 to 3.39 m long, 0.97 to 1.17 m tall, 1.59 to 2.22 m deep (3.7 to 11.1 ft x 3.2 to 3.8 ft x 5.2 to 7.3 ft). Meshes: 1 (the stone), drawn once per stone in the wall. Triangles: 80 a stone.
// Pivots: g (the whole run, at the ground under its first stone; the run goes along +x, its face looks along +z), mesh (the batch of stones; each copy's matrix is its own place, lean and stretch).
// Poses: rest, stack. Extra groups: none. Lifted out of the game as it stood at cycle 351 (STYLES, blobGeo, genStones, writeMatrices); the game still draws its walls from its own code.
// Needs from the page, as the other models do: THREE (r128), col, mulberry, hash3.
const WALLSTONE = {
  STEP:0.3,                                                                    // one step of wall height, m: a wall's height is counted in these
  POP:0.36,                                                                    // stack: seconds a stone takes to swell into place
  LIFT:0.8,                                                                    // stack: how far above its place a stone starts, m
  GAP:0.016,                                                                   // stack: seconds between one stone and the next (less for a long run: the whole run is up in 1.1 s)
  // ch: height of one layer, m. len: a stone's length, shortest and longest, m. depth: front to back, m. cap: the top row (upright stones on edge, flat slabs, or none).
  // mix: each stone's size as a multiple of a fieldstone, smallest and largest. palette: the five or six colours a stone is picked from.
  STYLES:{
    field:   {ch:0.30, len:[0.42, 0.86], depth:0.62, cap:'upright', palette:['#9a968c', '#8b8a84', '#a8a191', '#7f7c74', '#b3ab9a', '#8f8676']},
    slate:   {ch:0.17, len:[0.55, 1.25], depth:0.58, cap:'flat',    palette:['#5f6a72', '#566068', '#6d7880', '#4c555d', '#7a858c']},
    boulder: {ch:0.36, len:[0.42, 0.86], depth:0.62, cap:'none', mix:[1.0, 1.5],   palette:['#a79e8c', '#8e8778', '#b8ae9a', '#7d7769', '#9b917e']},
    huge:    {ch:0.88, len:[0.42, 0.86], depth:0.62, cap:'none', mix:[2.85, 3.15], palette:['#9c9688', '#878175', '#aca594', '#757064', '#918a7b']}
  },
  MOSS:'#7f9450',                                                              // the moss on the top row and the cap
  cache:null
};
const WALLSTONE_MAT = new THREE.MeshStandardMaterial({roughness:0.95, metalness:0, flatShading:true});   // the colour comes from each copy, not from here
function wallStoneGeos(){
  if(WALLSTONE.cache) return WALLSTONE.cache;
  // A ball of 80 flat triangles, squared off (each coordinate raised to the power 0.6, which pushes it out toward a box),
  // with every corner pushed in or out by up to a tenth so no two faces sit quite true.
  const boxy = 0.6, rough = 0.2, g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position;
  for(let i=0;i<p.count;i++){
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const k = 1 - rough/2 + rough*hash3(Math.round(x*500), Math.round(y*500), Math.round(z*500));
    const f = v => Math.sign(v)*Math.pow(Math.abs(v), boxy)*0.5*k;
    p.setXYZ(i, f(x), f(y), f(z));
  }
  g.computeVertexNormals(); g.userData.shared = true;
  const colors = {}; for(const k in WALLSTONE.STYLES) colors[k] = WALLSTONE.STYLES[k].palette.map(col);
  return WALLSTONE.cache = {stone:g, colors, moss:col(WALLSTONE.MOSS)};
}
// Every stone of a straight run of wall on level ground: style is field, slate, boulder or huge; length in metres; steps is its height in steps of 0.3 m.
// Each stone comes back as {key, x, y, z, yaw, pitch, roll, sx, sy, sz, r, g, b}: where its middle is, how it leans (rad) and how it is stretched (m), and its colour.
// The same seed gives the same wall, stone for stone. This is the game's own stacking with the parts a sample does not need left out:
// a curved line, sloping ground, doorways and windows with their lintels, painted moss and chiselling.
function wallStoneRun(style, length, steps, seed){
  const geo = wallStoneGeos(), st = WALLSTONE.STYLES[style], cols = geo.colors[style], L = length, out = [];
  if(!st || !(L >= 0.3)) return out;
  const lerp = (a, b, t) => a+(b-a)*t, tmp = new THREE.Color();
  const courses = Math.max(1, Math.round(steps*WALLSTONE.STEP/st.ch));         // how many layers that height comes to in this style
  const place = (key, s, up, o) => out.push({key, x:s, y:up, z:o.lat, yaw:o.yaw, pitch:o.pitch, roll:o.roll, sx:o.sx, sy:o.sy, sz:o.sz, r:o.c.r, g:o.c.g, b:o.c.b});
  let prevJ = [];                                                              // the joints of the layer below, to stagger against
  for(let c=0;c<courses;c++){
    const rnd = mulberry(seed*131 + c*7919 + 11), curJ = [];
    let s = 0, i = 0, first = true;
    while(s < L-0.02){
      const r1 = rnd(), r2 = rnd(), r3 = rnd(), r4 = rnd(), r5 = rnd(), r6 = rnd(), r7 = rnd(), r8 = rnd();
      const f = st.mix ? lerp(st.mix[0], st.mix[1], r8) : 1;                   // this stone's size against a fieldstone
      let len = lerp(st.len[0], st.len[1], r1)*f;
      if(first) len = c%2 ? len*0.55 : Math.max(len, st.len[1]*f*0.95);        // the wall's end: long and short stones alternate, tying the end together
      first = false;
      if(prevJ.some(j => Math.abs(j-(s+len)) < st.len[0]*f*0.24)) len += st.len[0]*f*0.42;   // never a joint on the joint below
      const left = L - s - len;
      if(left < st.len[0]*(st.mix ? st.mix[0] : 1)*0.7) len = L - s;           // the last stone of a layer runs to the end
      tmp.copy(cols[(r5*cols.length)|0]).multiplyScalar(0.7+r6*0.24);          // one of the style's colours, darkened by up to 30 in a hundred
      if(c === courses-1 && st.cap === 'none' && r4 > 0.6) tmp.lerp(geo.moss, 0.4);          // top layer with no cap: four stones in ten are mossy
      place(c+'_'+i, s+len/2, st.mix ? c*st.ch + 0.3*f*0.5 - 0.06*f : c*st.ch + st.ch*0.5 - 0.06, {
        lat:(r2-0.5)*0.09, yaw:(r3-0.5)*0.14, pitch:(r4-0.5)*0.07, roll:(r7-0.5)*0.1,
        sx:len*1.1, sy:st.mix ? 0.3*f*(1.12+r6*0.14) : st.ch*(1.14+r8*0.2), sz:Math.max(0.4, st.depth*f*(0.9+r7*0.24) - c*0.012), c:tmp.clone()});
      s += len; i++; curJ.push(s);
    }
    prevJ = curJ;
  }
  if(st.cap !== 'none'){                                                       // the top row: fieldstone stands its cap stones on edge, slate lays flat slabs
    const rnd = mulberry(seed*977 + 5), top = courses*st.ch - 0.06, upright = st.cap === 'upright';
    let s = 0, i = 0;
    while(s < L-0.02){
      const r1 = rnd(), r2 = rnd(), r3 = rnd(), r4 = rnd(), r5 = rnd(), r6 = rnd();
      let len = upright ? 0.15+r1*0.15 : 0.7+r1*0.6;
      const left = L - s - len;
      if(left < (upright ? 0.1 : 0.4)) len = L - s;
      tmp.copy(cols[(r5*cols.length)|0]).multiplyScalar(0.7+r6*0.22);
      if(r4 > 0.62) tmp.lerp(geo.moss, 0.25+r2*0.3);
      const sy = upright ? 0.34+r2*0.12 : 0.12;
      place('k'+courses+'_'+i, s+len/2, top + sy*0.42, {
        lat:(r3-0.5)*0.05, yaw:(r3-0.5)*0.16, pitch:upright ? 0.2+(r4-0.5)*0.3 : (r4-0.5)*0.05, roll:(r6-0.5)*0.1,
        sx:upright ? len*1.25 : len*1.06, sy, sz:st.depth*(upright ? 0.98 : 1.22), c:tmp.clone()});
      s += len; i++;
    }
  }
  return out;
}
// A sample run of wall. style: field, slate, boulder or huge (boulder if none is given). length in metres (4 if none). steps: height in steps of 0.3 m (4 if none, which is 1.2 m, 4 ft).
function buildWallStone(seed, style, length, steps){
  seed = seed || 1; style = WALLSTONE.STYLES[style] ? style : 'boulder';
  const geo = wallStoneGeos(), stones = wallStoneRun(style, length || 4, steps || 4, seed);
  const g = new THREE.Group(), mesh = new THREE.InstancedMesh(geo.stone, WALLSTONE_MAT, Math.max(1, stones.length));
  mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, stones.length)*3), 3);
  mesh.count = stones.length; mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false;   // the batch's own bounds are one stone's, so it is never culled
  const c = new THREE.Color();
  stones.forEach((s, i) => mesh.setColorAt(i, c.setRGB(s.r, s.g, s.b)));
  mesh.instanceColor.needsUpdate = true;
  g.add(mesh);
  const m = {g, mesh, stones, seed, style, length:length || 4, steps:steps || 4, k:{t0:null}};
  poseWallStone(m, 'rest', 0, 0);
  return m;
}
function poseWallStone(m, pose, t, dt){
  // rest: every stone in its place. stack: the stones come in one after another from the first, each starting tiny and 0.8 m up,
  // swelling a little past its size and settling, in 0.36 s; it starts when the pose is first asked for, and going back to rest and asking again starts it over.
  const W = WALLSTONE, d = poseWallStone.d || (poseWallStone.d = new THREE.Object3D()), n = m.stones.length;
  if(pose !== 'stack') m.k.t0 = null; else if(m.k.t0 === null) m.k.t0 = t;
  const gap = Math.min(W.GAP, 1.1/Math.max(1, n));
  const outBack = u => { const c1 = 1.70158, c3 = c1+1, q = u-1; return 1+c3*q*q*q+c1*q*q; };
  for(let i=0;i<n;i++){
    const s = m.stones[i], u = pose === 'stack' ? (t-m.k.t0-i*gap)/W.POP : 1;
    let k = 1, lift = 0;
    if(u <= 0) k = 0.0001; else if(u < 1){ k = Math.max(0.0001, outBack(u)); lift = (1-u)*(1-u)*W.LIFT; }
    d.position.set(s.x, s.y+lift, s.z);
    d.rotation.set(s.roll, s.yaw, s.pitch, 'YZX');
    d.scale.set(s.sx*k, s.sy*k, s.sz*k);
    d.updateMatrix(); m.mesh.setMatrixAt(i, d.matrix);
  }
  m.mesh.instanceMatrix.needsUpdate = true;
}
