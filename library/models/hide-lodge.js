// ===== MODEL: hidelodge =====
// Hide lodge: a big round yurt-like dwelling built for Unt'garoth up to 10 ft. A ring of lashed poles and lattice under a patchwork of deer, elk and bear hides and furs in browns and black, a shallow cone roof closed at the peak with the pole tips poking through, shaggy black fur along the eave, rawhide lashings. No chimney, no windows, one door: a heavy hide flap hung from a lintel pole.
// Size: 9.0 m across the wall (29.5 ft), 9.5 m across the eave; wall 3.2 m (10.5 ft), peak 5.4 m (17.7 ft), pole tips 5.9 m. Doorway 1.5 x 3.15 m (4.9 x 10.3 ft). Meshes: 2 (lodge, door flap). Triangles: 1,645.
// Pivots: flap (hung from its top corner on the left post, seen from outside; rotation.y negative swings it outward).
// Poses: closed, open (flap swung out and back against the wall), breeze (closed, stirring). Extra groups: none.
const HIDELODGE = {
  R:4.5, WALL:3.2, PEAK:5.4, DOOR:[1.5, 3.15],                                   // m: wall radius, wall height, roof peak, doorway width and height
  HIDE:[['#7a5a3c', '#6e5035', '#86643f'], ['#5a4030', '#4f3829', '#634634'], ['#a07c55', '#94714c', '#ab875e'], ['#2a2420', '#221d1a', '#332c27'], ['#8a6a4a', '#7f6044', '#957350']],   // deer brown, dark hide, pale buckskin, black fur, elk
  MIX:[[0, 1, 2, 4, 0, 1, 3], [1, 3, 3, 0, 1, 4, 3], [2, 0, 4, 2, 1, 0, 3]],   // which hides make up the patchwork: mostly brown, dark with much black fur, pale buckskin
  cache:{}
};
function hideLodgeGeos(mix){
  const key = 'm'+mix; if(HIDELODGE.cache[key]) return HIDELODGE.cache[key];
  const S = a => a.map(col), W = HIDELODGE, HIDES = W.HIDE.map(S), PICK = W.MIX[mix];
  const FUR = S(['#1f1b18', '#2a2420', '#171412']), BROWNFUR = S(['#4a3526', '#3f2d20']), POLE = S(['#6b5238', '#5f4831', '#76593d']), LASH = S(['#c2a77c', '#b59a70']), STITCH = S(['#3a2a1e']);
  const DIRT = S(['#5b4a38', '#524231']), STONE = S(['#7a7670', '#6c6862']), BED = S(['#3a2e26', '#2c241e', '#4a3a2c']), LOG = S(['#5a4330', '#634a35']);
  const rr = mulberry(8807+mix*37), {R, WALL, PEAK, DOOR} = W;
  const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
  const merge = parts => {
    const pos = [], cl = [];
    for(const [g0, m, pick] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const Q = g.attributes.position;
      for(let i=0;i<Q.count;i+=3){
        const set = typeof pick === 'function' ? pick((Q.getX(i)+Q.getX(i+1)+Q.getX(i+2))/3, (Q.getY(i)+Q.getY(i+1)+Q.getY(i+2))/3, (Q.getZ(i)+Q.getZ(i+1)+Q.getZ(i+2))/3) : pick, c = set[(rr()*set.length)|0];
        for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); }
      }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); out.userData.shared = true; return out;
  };
  const V = (x, y, z) => new THREE.Vector3(x, y, z), box = (a, b, c) => new THREE.BoxGeometry(a, b, c), ico = (r, d) => new THREE.IcosahedronGeometry(r, d), cone = (r, h, n) => new THREE.ConeGeometry(r, h, n);
  const cyl = (a, b, h, n, open, t0, tl, hs) => new THREE.CylinderGeometry(a, b, h, n, hs || 1, !!open, t0 || 0, tl || Math.PI*2);
  const strut = (a, b, r, n) => { const d = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()), mid = a.clone().add(b).multiplyScalar(0.5);
    return [cyl(r, r*0.8, d.length(), n || 4), new THREE.Matrix4().compose(mid, q, V(1, 1, 1))]; };
  // the patchwork: every hide panel is one cell of angle x height, its colour fixed by a hash of the cell so whole panels read as separate skins
  const hash = (a, b) => { const v = Math.sin(a*127.1+b*311.7+mix*74.7)*43758.5453; return v-Math.floor(v); };
  // (cells follow the cylinder's own segments, so both triangles of a quad always get the same skin)
  const NA = 18, panel = (th0, thl, y0, segH, row0) => (x, y, z) => { let a = Math.atan2(x, z); if(a < 0) a += Math.PI*2; const i = Math.floor(((a-th0+Math.PI*4) % (Math.PI*2))/(thl/NA)), j = row0+Math.floor((y-y0)/segH); return HIDES[PICK[Math.floor(hash(i, j)*PICK.length)]]; };
  const N = 18, gap = (DOOR[0]+0.3)/R, t0 = gap/2, tl = Math.PI*2-gap, eave = R+0.25, roofH = PEAK-WALL, zDoor = R*Math.cos(t0);
  const parts = [
    [cyl(R, R, WALL, N, true, t0, tl, 3), M4(0, WALL/2, 0), panel(t0, tl, 0, WALL/3, 0)],                                         // hide wall, three courses of skins
    [cyl(R-0.06, R-0.06, WALL, N, true, t0, tl), M4(0, WALL/2, 0, 0, 0, 0, -1, 1, 1), HIDES[1]],                       // inner face, dark
    [cyl(0.22, eave, roofH, N, true, 0, Math.PI*2, 2), M4(0, WALL+roofH/2, 0), panel(0, Math.PI*2, WALL, roofH/2, 3)],           // roof skins
    [cyl(0.2, eave-0.06, roofH-0.04, N, true), M4(0, WALL+roofH/2-0.05, 0, 0, 0, 0, -1, 1, 1), POLE],                  // the poles seen from inside
    [cone(0.3, 0.25, 7), M4(0, PEAK+0.1, 0), FUR],                                                                     // fur cap tied over the peak (closed: no smoke hole)
    [cyl(R+0.03, R+0.03, 0.06, N, true, t0, tl), M4(0, 0.06, 0), DIRT],                                                // skirt of earth banked against the foot of the wall
    [cyl(R+0.035, R+0.035, 0.05, N, true, t0, tl), M4(0, 1.2, 0), LASH], [cyl(R+0.035, R+0.035, 0.05, N, true, t0, tl), M4(0, 2.3, 0), LASH],   // rawhide girth lashings
    // door frame: two heavy posts and a lintel pole sticking out past them
    [cyl(0.1, 0.11, DOOR[1]+0.15, 6), M4(-DOOR[0]/2-0.1, (DOOR[1]+0.15)/2, zDoor+0.05), POLE], [cyl(0.1, 0.11, DOOR[1]+0.15, 6), M4(DOOR[0]/2+0.1, (DOOR[1]+0.15)/2, zDoor+0.05), POLE],
    [cyl(0.09, 0.09, DOOR[0]+0.7, 6), M4(0, DOOR[1]+0.08, zDoor+0.1, 0, 0, Math.PI/2), POLE],
    [box(DOOR[0]+0.35, WALL-DOOR[1]-0.05, 0.06), M4(0, (DOOR[1]+0.15+WALL)/2, zDoor), HIDES[PICK[0]]],                 // hide over the doorway
    [cyl(0.13, 0.13, 0.1, 6), M4(-DOOR[0]/2-0.1, DOOR[1]+0.08, zDoor+0.1, 0, 0, Math.PI/2), LASH], [cyl(0.13, 0.13, 0.1, 6), M4(DOOR[0]/2+0.1, DOOR[1]+0.08, zDoor+0.1, 0, 0, Math.PI/2), LASH],   // lashed joints
    // inside: packed earth floor, a stone hearth ring (cold), fur beds round the wall, a log bench
    [cyl(R-0.07, R-0.07, 0.02, N), M4(0, 0.01, 0), DIRT],
    ...Array.from({length:8}, (_, i) => { const a = i/8*Math.PI*2; return [ico(0.16, 0), M4(Math.sin(a)*0.6, 0.1, Math.cos(a)*0.6-0.3, rr(), rr(), 0, 1, 0.7, 1), STONE]; }),
    [box(2.6, 0.35, 1.5), M4(0, 0.18, -3.4), BED], [box(2.4, 0.35, 1.4), M4(-3.0, 0.18, -1.0, 0, 1.25, 0), BED], [box(2.4, 0.35, 1.4), M4(3.0, 0.18, -1.0, 0, -1.25, 0), BED],
    [ico(0.35, 0), M4(-0.6, 0.45, -3.7, 0, 0, 0, 1.6, 0.5, 1), BROWNFUR],                                              // a rolled fur on the back bed
    [cyl(0.25, 0.25, 2.0, 7), M4(2.6, 0.25, 1.8, 0, -0.6, Math.PI/2), LOG]
  ];
  // shaggy black fur hanging along the eave all round (bear and wolf pelts over the roof edge), a few brown pelts among them
  const fringe = new THREE.CylinderGeometry(eave+0.02, eave+0.1, 0.6, 40, 1, true), fp = fringe.attributes.position;
  for(let i=0;i<fp.count;i++) if(fp.getY(i) < 0) fp.setY(i, (i % 2 ? -0.45 : -0.1)+(rr()-0.5)*0.5);                                  // a ragged, shaggy lower edge
  parts.push([fringe, M4(0, WALL-0.02, 0), (x, y, z) => { let a = Math.atan2(x, z); if(a < 0) a += Math.PI*2; return Math.floor(a/(Math.PI*2)*7) % 3 === 1 ? BROWNFUR : FUR; }]);
  parts.push([new THREE.CylinderGeometry(eave+0.01, eave+0.09, 0.6, 40, 1, true), M4(0, WALL-0.02, 0, 0, 0, 0, -1, 1, 1), FUR]);   // its inner face
  // the main roof poles poke out through the peak, lashed together
  for(let i=0;i<6;i++){ const a = i/6*Math.PI*2+0.3, c = Math.cos(a), s = Math.sin(a);
    parts.push([...strut(V(s*0.55, PEAK-0.35, c*0.55), V(-s*0.18, PEAK+0.55, -c*0.18), 0.06, 5), POLE]); }
  parts.push([cyl(0.2, 0.2, 0.12, 6), M4(0, PEAK+0.15, 0), LASH]);
  // rawhide stays from the eave down to stakes in the ground, and stitched seams down the wall
  for(let i=0;i<10;i++){ const a = (i+0.5)/10*Math.PI*2; if(Math.abs(Math.sin(a/2)) < 0.2) continue; const c = Math.cos(a), s = Math.sin(a);
    parts.push([...strut(V(s*(eave-0.1), WALL+0.05, c*(eave-0.1)), V(s*(R+1.1), 0.05, c*(R+1.1)), 0.018, 3), LASH]);
    parts.push([box(0.07, 0.35, 0.07), M4(s*(R+1.12), 0.12, c*(R+1.12), 0, a, 0.25), POLE]); }
  for(let i=0;i<NA;i++){ const a = i/NA*Math.PI*2-Math.PI, s = Math.sin(a), c = Math.cos(a); if(Math.abs(a) < t0+0.05) continue;   // a seam between each column of skins, none across the doorway
    parts.push([box(0.035, WALL-0.15, 0.02), M4(s*(R+0.012), WALL/2, c*(R+0.012), 0, a, 0), STITCH]); }
  const out = {body:merge(parts)};
  // door flap: origin at its top hinge corner (the left post seen from outside), reaching +x and hanging down; heavy buckskin and fur, weighted with a pole at the foot
  const fw = DOOR[0]+0.25, fh = DOOR[1]-0.02;
  out.flap = merge([
    [new THREE.BoxGeometry(fw, fh, 0.05, 2, 4, 1), M4(fw/2, -fh/2, 0), (x, y, z) => HIDES[PICK[Math.floor(hash(Math.floor(x*1.4), Math.floor(-y/1.1)+9)*PICK.length)]]],
    [box(fw*0.6, 0.6, 0.07), M4(fw/2, -0.55, 0.01), FUR],                                                                // a fur pelt sewn on
    [cyl(0.05, 0.05, fw+0.2, 6), M4(fw/2, -fh+0.03, 0.04, 0, 0, Math.PI/2), POLE],                                     // weight pole at the foot
    [box(0.04, 0.5, 0.03), M4(fw-0.12, -fh*0.5, 0.04), LASH], [box(0.04, 0.5, 0.03), M4(fw-0.12, -fh*0.75, 0.04), LASH]   // tie thongs on the free edge
  ]);
  return HIDELODGE.cache[key] = out;
}
function buildHideLodge(seed){
  const rnd = mulberry((seed || 1)*919+3), mix = ((rnd()*999)|0)%3, W = HIDELODGE;
  const geo = hideLodgeGeos(mix), g = new THREE.Group(), flap = new THREE.Group();
  const mk = (ge, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
  mk(geo.body, g);
  flap.position.set(-(W.DOOR[0]+0.25)/2, W.DOOR[1]+0.04, W.R*Math.cos((W.DOOR[0]+0.3)/W.R/2)+0.2); g.add(flap); mk(geo.flap, flap);
  return {g, flap, seed, mix, variant:['brown hides', 'dark hides and black fur', 'pale buckskin'][mix], open:0};
}
function poseHideLodge(m, pose, t, dt){
  m.open += ((pose === 'open' ? 1 : 0)-m.open)*Math.min(1, dt*2);
  const stir = pose === 'breeze' ? 0.06+0.05*Math.sin(t*1.7)+0.03*Math.sin(t*4.3) : 0;
  m.flap.rotation.y = -1.85*m.open-stir; m.flap.rotation.x = -stir*0.6;                                            // swung out and back against the wall when open
}
