// ===== MODEL: nyookhouse =====
// Ny'ook house: a small round dome of fitted stone, mossy at the foot and grown over with turf above so it sinks into the landscape. A short turfed porch holds a round-topped door sized for the 3-4 ft Ny'ook; three or four little dormer windows push out of the dome, each with berry bushes planted on the roof beside and below it so they can be picked from the window. Stepping stones lead to the door.
// Size: 4.0 m across (13 ft), 2.3 m tall (7.5 ft); porch out to 2.2 m in front of the centre. Door 0.76 x 1.23 m (2.5 x 4 ft). Windows 0.36 x 0.32 m, sills at 1.15 m. Meshes: 3 (house, door, berries). Triangles: about 2,400 with 3 windows, 2,950 with 4.
// Origin at the centre of the dome on the ground; the door faces +z.
// Pivots: door (hinged on its -x side; rotation.y negative swings it outward). berries (a mesh the game can hide out of season: m.berries.visible).
// Poses: closed, open. Extra groups: none.
const NYOOKHOUSE = {
  R:2.0, H:2.3, DOOR:[0.76, 1.23],                                               // m: dome radius and height, door width and height
  STONE:[['#8d8a82', '#7f7c75', '#9a978e', '#74716a'], ['#a3927a', '#96866f', '#ae9e85', '#8a7b66'], ['#6f6f66', '#65655d', '#7a7a70', '#5c5c54']],   // grey fieldstone, tan sandstone, dark mossy stone
  TURF:['#6a8c3e', '#5f8238', '#76984a', '#587a34', '#7f9e52'],
  BERRY:[['#c4243a', '#d6334a', '#a51c2e'], ['#3b3f78', '#2e3264', '#4a4f8e']],   // raspberry red, blueberry
  DOORC:[['#4f7a4a', '#47703f'], ['#3f6585', '#375a77'], ['#8a3a2e', '#7d3329'], ['#7a5a3a', '#6e5034']],
  cache:{}
};
function nyookHouseGeos(stone, berry, door, nd){
  const key = [stone, berry, door, nd].join('_'); if(NYOOKHOUSE.cache[key]) return NYOOKHOUSE.cache[key];
  const W = NYOOKHOUSE, S = a => a.map(col), ST = S(W.STONE[stone]), TF = S(W.TURF), MOSS = S(['#5e7a3a', '#6b8744', '#556f35']), BUSH = S(['#3f6e34', '#47783a', '#365f2e', '#4f8040']);
  const WOOD = S(['#7a5a3a', '#6e5034', '#86643f']), DK = S(['#2a2018']), GLASS = S(['#f0c66a', '#e8b955']), BR = S(W.BERRY[berry]), DC = S(W.DOORC[door]), BRASS = S(['#c9a23e']);
  const rr = mulberry(4733+stone*31+berry*7+door*13+nd*5), {R, H, DOOR} = W;
  const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
  const merge = (parts, floor) => {
    const pos = [], cl = [];
    for(const [g0, m, pick] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const Q = g.attributes.position;
      for(let i=0;i<Q.count;i+=3){
        const set = typeof pick === 'function' ? pick((Q.getX(i)+Q.getX(i+1)+Q.getX(i+2))/3, (Q.getY(i)+Q.getY(i+1)+Q.getY(i+2))/3, (Q.getZ(i)+Q.getZ(i+1)+Q.getZ(i+2))/3) : pick, c = set[(rr()*set.length)|0];
        for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), floor ? Math.max(0, Q.getY(i+k)) : Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); }
      }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); out.userData.shared = true; return out;
  };
  const box = (a, b, c) => new THREE.BoxGeometry(a, b, c), ico = (r, d) => new THREE.IcosahedronGeometry(r, d), cyl = (a, b, h, n, t0, tl) => new THREE.CylinderGeometry(a, b, h, n, 1, false, t0 || 0, tl || Math.PI*2);
  const hash = (a, b, c, k) => { const q = Math.sin(a*12.9898+b*78.233+c*37.719+k*11.13+stone*3.7)*43758.5453; return q-Math.floor(q); };
  const jit = (geo, amt) => { const g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position;   // lumpy, keyed on position so shared vertices move together
    for(let i=0;i<P.count;i++){ const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.round(x*997), b = Math.round(y*997), c = Math.round(z*997);
      P.setXYZ(i, x+(hash(a, b, c, 1)-0.5)*amt, y+(hash(a, b, c, 2)-0.5)*amt, z+(hash(a, b, c, 3)-0.5)*amt); }
    if(g !== geo) geo.dispose(); return g; };
  // stone at the foot, mossy patches climbing it, turf over the top; the line between wanders
  const skin = lo => (x, y, z) => { const edge = lo+0.25*Math.sin(Math.atan2(x, z)*3+stone)+0.15*Math.sin(Math.atan2(x, z)*7), h = hash(Math.round(x*7), Math.round(y*7), Math.round(z*7), 4);
    return y > edge ? TF : (y > edge-0.35 && h < 0.5) || h < 0.12 ? MOSS : ST; };
  const parts = [], bushes = [], ry = y => R*Math.sqrt(Math.max(0, 1-(y/H)**2));   // dome radius at height y
  // ---- the dome ----
  parts.push([jit(new THREE.SphereGeometry(R, 18, 7, 0, Math.PI*2, 0, Math.PI/2), 0.09), M4(0, 0, 0, 0, 0, 0, 1, H/R, 1), skin(0.95)]);
  // ---- porch: stone walls under a turfed barrel roof, the door in an arch of stones ----
  const pw = 1.24, pz0 = 1.25, pz1 = 2.2, pd = pz1-pz0, pc = (pz0+pz1)/2, dw = DOOR[0], dr = dw/2, dy = DOOR[1]-dr;
  parts.push([jit(box(pw, 0.95, pd), 0.04), M4(0, 0.475, pc), ST]);
  parts.push([jit(cyl(pw/2, pw/2, pd, 10), 0.05), M4(0, 0.95, pc, Math.PI/2, 0, 0), skin(1.25)]);
  parts.push([jit(cyl(pw/2+0.08, pw/2+0.05, pd*0.7, 8, -Math.PI/2, Math.PI), 0.06), M4(0, 0.98, pc-0.1, Math.PI/2, 0, 0), TF]);   // turf hanging over the porch roof
  parts.push([box(dw, dy, 0.02), M4(0, dy/2, pz1+0.005), DK], [cyl(dr, dr, 0.02, 10, 0, Math.PI), M4(0, dy, pz1+0.005, Math.PI/2, 0, 0), DK]);   // the dark doorway behind the door
  for(let i=0;i<=8;i++){ const a = i/8*Math.PI, x = Math.cos(a)*(dr+0.08), y = dy+Math.sin(a)*(dr+0.08); parts.push([jit(box(0.16, 0.13, 0.1), 0.03), M4(x, y, pz1+0.03, 0, 0, a-Math.PI/2), ST]); }   // arch stones
  for(const s of [-1, 1]) for(let j=0;j<3;j++) parts.push([jit(box(0.13, 0.26, 0.1), 0.03), M4(s*(dr+0.08), 0.15+j*0.27, pz1+0.03), ST]);       // jambs
  for(const [z, r] of [[2.65, 0.26], [3.15, 0.24], [3.65, 0.27]]) parts.push([jit(cyl(r, r*1.05, 0.06, 7), 0.03), M4((rr()-0.5)*0.2, 0.03, z), ST]);   // stepping stones
  // ---- dormers: a little stone box with a turfed gable roof and a lit window; built facing +z, then turned to their place round the dome ----
  const az = nd === 3 ? [0.95, -0.95, Math.PI] : [0.95, -0.95, 2.3, -2.3], yC = 1.3, rC = ry(yC);
  for(const a of az){
    const D = (x, y, z) => new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeTranslation(0, 0, rC)).multiply(M4(x, y, z)), Dr = (x, y, z, rx, ryy, rz, sx, sy, sz) => new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeTranslation(0, 0, rC)).multiply(M4(x, y, z, rx, ryy, rz, sx, sy, sz));
    parts.push([jit(box(0.66, 0.9, 1.0), 0.03), D(0, yC, -0.2), skin(1.6)]);                                           // walls, 0.85 to 1.75 m
    parts.push([jit(cyl(0.44, 0.44, 1.1, 3), 0.03), Dr(0, 1.9, -0.2, -Math.PI/2, 0, 0), TF]);                        // turfed gable, ridge up, overhanging the walls a little
    parts.push([box(0.48, 0.44, 0.06), D(0, 1.35, 0.31), WOOD], [box(0.36, 0.32, 0.03), D(0, 1.35, 0.335), GLASS], [box(0.03, 0.32, 0.035), D(0, 1.35, 0.34), WOOD]);   // frame, glass, glazing bar
    parts.push([box(0.6, 0.06, 0.2), D(0, 1.12, 0.36), WOOD]);                                                        // sill, at picking height
    // berry bushes planted on the dome either side of the window and below it
    for(const [ox, oy, r] of [[-0.55, 1.15, 0.3], [0.55, 1.1, 0.28], [0, 0.72, 0.3]]){
      const p = new THREE.Vector3(ox, oy, 0).applyMatrix4(D(0, 0, 0)), rad = Math.hypot(p.x, p.z), out = ry(oy)+r*0.35;   // push each bush out to sit on the dome surface
      const c = new THREE.Vector3(p.x/rad*out, oy, p.z/rad*out); bushes.push([c, r]); parts.push([jit(ico(r, 1), r*0.35), M4(c.x, c.y, c.z, 0, rr()*6, 0, 1, 0.85, 1), BUSH]); }
  }
  for(const s of [-1, 1]){ const c = new THREE.Vector3(s*0.95, 0.32, 1.9); bushes.push([c, 0.34]); parts.push([jit(ico(0.34, 1), 0.12), M4(c.x, c.y, c.z, 0, rr()*6, 0, 1, 0.85, 1), BUSH]); }   // two more flanking the porch
  const out = {house:merge(parts, true)};
  // ---- berries: little clusters over the outside of each bush ----
  const bp = [];
  for(const [c, r] of bushes) for(let i=0;i<9;i++){ const a = rr()*Math.PI*2, e = -0.2+rr()*1.3, d = new THREE.Vector3(Math.cos(e)*Math.sin(a), Math.sin(e)*0.85, Math.cos(e)*Math.cos(a));
    if(new THREE.Vector2(c.x+d.x, c.z+d.z).length() < new THREE.Vector2(c.x, c.z).length()-0.05 && rr() < 0.7) continue;   // mostly on the outward side, where they can be seen and picked
    bp.push([new THREE.OctahedronGeometry(0.045, 0), M4(c.x+d.x*r, c.y+d.y*r, c.z+d.z*r), BR]); }
  out.berries = merge(bp, false);
  // ---- door: origin on its hinge (-x edge), round-topped planks, a little round window and a brass knob ----
  const dd = [[box(dw-0.02, dy, 0.05), M4(dw/2, dy/2, 0), (x, y, z) => Math.floor(x/0.125) % 2 ? DC : DC.map(c => c.clone().multiplyScalar(0.88))],
    [cyl(dr-0.01, dr-0.01, 0.05, 10, 0, Math.PI), M4(dw/2, dy, 0, Math.PI/2, 0, 0), DC],
    [cyl(0.08, 0.08, 0.02, 8), M4(dw/2, dy+0.12, 0.03, Math.PI/2, 0, 0), GLASS], [cyl(0.1, 0.1, 0.015, 8), M4(dw/2, dy+0.12, 0.025, Math.PI/2, 0, 0), WOOD],
    [ico(0.03, 0), M4(dw-0.1, dy*0.62, 0.05), BRASS], [box(0.3, 0.04, 0.015), M4(0.15, dy*0.25, 0.03), DK], [box(0.3, 0.04, 0.015), M4(0.15, dy*0.85, 0.03), DK]];   // hinge straps
  out.door = merge(dd, false);
  return NYOOKHOUSE.cache[key] = out;
}
function buildNyookHouse(seed){
  const rnd = mulberry((seed || 1)*3331+7), stone = ((rnd()*997)|0)%3, berry = rnd() < 0.55 ? 0 : 1, door = (rnd()*4)|0, nd = rnd() < 0.5 ? 3 : 4, W = NYOOKHOUSE;
  const geo = nyookHouseGeos(stone, berry, door, nd), g = new THREE.Group(), dg = new THREE.Group(), bg = new THREE.Group();
  const mk = (ge, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
  mk(geo.house, g); mk(geo.berries, bg); g.add(bg);
  dg.position.set(-W.DOOR[0]/2, 0, 2.2+0.035); mk(geo.door, dg); g.add(dg);
  return {g, door:dg, berries:bg, seed, open:0,
    variant:['grey fieldstone', 'tan sandstone', 'dark mossy stone'][stone]+', '+['raspberries', 'blueberries'][berry]+', '+['green', 'blue', 'red', 'oak'][door]+' door, '+nd+' windows'};
}
function poseNyookHouse(m, pose, t, dt){
  m.open += ((pose === 'open' ? 1 : 0)-m.open)*Math.min(1, dt*2.5);
  m.door.rotation.y = -1.7*m.open;
}
