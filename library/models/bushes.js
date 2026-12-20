// ===== MODEL: bushes =====
// Six wild bushes, each growing from a small sprout to a full bush: leafy shrub, berry bush, flowering shrub, juniper, gorse and autumn sumac.
// Sizes when full (seed varies them by up to 15%): leafy shrub 1.2 m tall x 1.6 m wide, berry bush 1.0 x 1.3, flowering shrub 1.3 x 1.5, juniper 1.8 x 0.9, gorse 1.1 x 1.4, autumn sumac 1.5 x 1.6. A sprout is about 0.15 m tall.
// Meshes: 3 (sprout, bush, and berries or flowers). Triangles: full bush 1,088 to 2,816 by type, sprout 46 to 82; only the visible meshes render.
// Pivots: sprout and bush groups (scaled by growth), bloom (berries or flowers, inside bush).
// Poses: sprout, young, full, grow (loops sprout to full over 12 s), growth (uses m.growth, 0 to 1, set by the game). Extra groups: none.
const BUSH = {
  KINDS:[
    {name:'Leafy shrub', H:1.2, W:1.6, shape:'round', LEAF:['#5f8f3a', '#6a9a42', '#54833a', '#7aa84c'], BLOOM:null},
    {name:'Berry bush', H:1.0, W:1.3, shape:'round', LEAF:['#3f6e34', '#47783a', '#365f2e', '#4f8040'], BLOOM:'berry', BC:['#b8232f', '#d0313c', '#8e1a26']},
    {name:'Flowering shrub', H:1.3, W:1.5, shape:'round', LEAF:['#5a8a3c', '#669646', '#4f7c35'], BLOOM:'flower', BC:['#e98fb4', '#f2b3cc', '#d9709b']},
    {name:'Juniper', H:1.8, W:0.9, shape:'cone', LEAF:['#3f6a5a', '#467466', '#375e50', '#4f7c6c'], BLOOM:'berry', BC:['#5b6f9a', '#6f82ab', '#4d5f88']},
    {name:'Gorse', H:1.1, W:1.4, shape:'spiky', LEAF:['#5c7a2e', '#4f6c28', '#6a8836', '#56722b'], BLOOM:'flower', BC:['#f2c81e', '#e8b510', '#f5d540']},
    {name:'Autumn sumac', H:1.5, W:1.6, shape:'round', LEAF:['#b8402a', '#cf5a2a', '#d98a2a', '#a33524', '#c4702a'], BLOOM:'cone', BC:['#7a1e22', '#8a2526']}
  ],
  GROW:12,                                                                       // seconds for the grow loop
  cache:{}
};
function bushGeos(kind, v){
  const key = kind+'_'+v; if(BUSH.cache[key]) return BUSH.cache[key];
  const K = BUSH.KINDS[kind], S = a => a.map(col), LEAF = S(K.LEAF), DARK = LEAF.map(c => c.clone().multiplyScalar(0.72)), STEM = S(['#5a4330', '#4f3a2a']), SOIL = S(['#5b4a38', '#524231']);
  const BC = K.BC ? S(K.BC) : null, GOLD = S(['#f2d14a']);
  const rr = mulberry(6151+kind*97+v*13), sz = 0.88+0.24*mulberry(911+kind*7+v*31)(), H = K.H*sz, W = K.W*sz;
  const M4 = (x, y, z, rx, ry, rz, sx, sy, sxz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sxz || sx || 1));
  const merge = (parts, floor) => {
    const pos = [], cl = [];
    for(const [g0, m, pick] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const Q = g.attributes.position;
      for(let i=0;i<Q.count;i+=3){
        const set = typeof pick === 'function' ? pick((Q.getX(i)+Q.getX(i+1)+Q.getX(i+2))/3, (Q.getY(i)+Q.getY(i+1)+Q.getY(i+2))/3, (Q.getZ(i)+Q.getZ(i+1)+Q.getZ(i+2))/3) : pick, c = set[(rr()*set.length)|0];
        for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), floor ? Math.max(0, Q.getY(i+k)) : Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); }   // nothing dips below the ground: the base sits flat
      }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); out.userData.shared = true; return out;
  };
  const ico = (r, d) => new THREE.IcosahedronGeometry(r, d), cone = (r, h, n, hs) => new THREE.ConeGeometry(r, h, n, hs || 1), cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n);
  // a lumpy jitter keyed on each vertex's position, so vertices shared along a seam move together and the surface stays closed
  const hash = (a, b, c, k) => { const q = Math.sin(a*12.9898+b*78.233+c*37.719+k*11.13+kind*3.7+v*5.1)*43758.5453; return q-Math.floor(q); };
  const jit = (geo, amt, ya) => { const g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position;
    for(let i=0;i<P.count;i++){ const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.round(x*997), b = Math.round(y*997), c = Math.round(z*997);
      P.setXYZ(i, x+(hash(a, b, c, 1)-0.5)*amt, y+(hash(a, b, c, 2)-0.5)*amt*(ya === undefined ? 1 : ya), z+(hash(a, b, c, 3)-0.5)*amt); }
    if(g !== geo) geo.dispose(); return g; };
  const shade = (x, y, z) => y < H*0.25 ? DARK : LEAF;                          // darker low down, in the shade of the bush
  const clumps = [], parts = [];
  // ---- full bush, built at full size; growth scales the group ----
  for(let i=0;i<3;i++){ const a = i/3*Math.PI*2+rr(); parts.push([cyl(0.025, 0.04, H*0.4, 4), M4(Math.sin(a)*0.06, H*0.2, Math.cos(a)*0.06, Math.cos(a)*0.25, 0, -Math.sin(a)*0.25), STEM]); }   // stems at the base
  if(K.shape === 'round'){
    // a low dome: a core, then clumps set over the surface of a dome, a skirt round the foot and a second ring higher up, and one on top
    clumps.push([0, H*0.36, 0, W*0.33, 0.8]);
    for(let i=0;i<11;i++){ const lo = i < 7, az = lo ? i/7*Math.PI*2+rr()*0.4 : (i-7)/4*Math.PI*2+0.4+rr()*0.4, el = lo ? 0.1+rr()*0.2 : 0.75+rr()*0.25, r = W*(lo ? 0.19+0.04*rr() : 0.2+0.03*rr());
      const d = Math.cos(el)*W*0.3, y = r*0.75+Math.sin(el)*(H-r*1.55); clumps.push([Math.sin(az)*d, y, Math.cos(az)*d, r, 0.8]); }
    { const r = W*0.21; clumps.push([0, H-r*0.8, 0, r, 0.8]); }
    for(const [x, y, z, r, sy] of clumps) parts.push([jit(ico(r, 1), r*0.35), M4(x, y, z, 0, rr()*6, 0, 1, sy), shade]);
  } else if(K.shape === 'cone'){
    // juniper: a stack of shaggy cones, widest low down, a leader at the top
    const tiers = 5; for(let i=0;i<tiers;i++){ const f = i/tiers, r = W*0.5*(1-f*0.72), h = H*0.36, y = H*0.08+f*(H*0.72);
      parts.push([jit(cone(r, h, 8, 2), r*0.35, 0.6), M4(0, y+h/2-0.02, 0, 0, rr()*6, 0), shade]); clumps.push([0, y+h*0.35, 0, r*0.75, 1]); }
    parts.push([jit(cone(W*0.12, H*0.22, 6), 0.04), M4(0, H-H*0.11, 0), LEAF]);
  } else {
    // gorse: a dense mound of small spiky tufts
    for(let i=0;i<34;i++){ const a = rr()*Math.PI*2, d = Math.sqrt(rr())*W*0.38, top = H*(1-(d/(W*0.42))**2*0.75), r = W*(0.13+0.05*rr()), y = Math.max(r*0.7, top-r*0.9-rr()*H*0.3);
      clumps.push([Math.sin(a)*d, y, Math.cos(a)*d, r, 0.9]); parts.push([jit(ico(r, 0), r*0.6), M4(Math.sin(a)*d, y, Math.cos(a)*d, rr()*6, rr()*6, 0, 1, 0.9), shade]); }
  }
  const out = {bush:merge(parts, true)};
  // ---- berries or flowers, set into the outside of the clumps; only on the full-grown bush ----
  if(K.BLOOM){
    const bp = [], n = K.BLOOM === 'cone' ? 9 : K.shape === 'spiky' ? 75 : K.BLOOM === 'berry' && K.shape === 'round' ? 30 : 48;
    for(let i=0;i<n;i++){
      const [x, y, z, r, sy] = clumps[(rr()*clumps.length)|0], a = rr()*Math.PI*2, e = -0.1+rr()*1.4, dir = new THREE.Vector3(Math.cos(e)*Math.sin(a), Math.sin(e), Math.cos(e)*Math.cos(a));
      const p = new THREE.Vector3(x+dir.x*r*0.98, y+dir.y*r*sy*0.98, z+dir.z*r*0.98); if(p.y < 0.08) continue;
      if(K.BLOOM === 'berry'){ const s = K.shape === 'cone' ? 0.018 : 0.03; for(let j=0;j<(K.shape === 'cone' ? 1 : 2);j++) bp.push([ico(s, 0), M4(p.x+(j%2)*s*1.6, p.y-j*s*1.2, p.z+(j === 2 ? s*1.4 : 0)), BC]); }   // berries in little clusters
      else if(K.BLOOM === 'flower'){
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir), m = new THREE.Matrix4().compose(p, q, new THREE.Vector3(1, 1, 1));
        if(K.shape === 'spiky') bp.push([cone(0.04, 0.04, 4), m, BC]);                                             // small yellow pea flowers
        else { bp.push([cyl(0.075, 0.05, 0.022, 5), m, BC]); bp.push([cyl(0.022, 0.022, 0.03, 4), m, GOLD]); }       // five-sided blossoms with a gold centre
      } else bp.push([cone(0.045, 0.16, 5), M4(p.x, p.y+0.06, p.z), BC]);                                               // sumac's upright red seed heads
    }
    out.bloom = merge(bp, false);
  }
  // ---- sprout: a little mound of soil, a stem and its first leaves, or a tiny cone or tuft ----
  const sp = [[cyl(0.07, 0.09, 0.025, 7), M4(0, 0.012, 0), SOIL]];
  if(K.shape === 'round'){
    sp.push([cyl(0.006, 0.009, 0.13, 4), M4(0, 0.075, 0), STEM]);
    for(let i=0;i<4;i++){ const a = i/4*Math.PI*2+0.4, up = i < 2 ? 0.13 : 0.085; sp.push([cone(0.028, 0.08, 3), M4(Math.sin(a)*0.035, up, Math.cos(a)*0.035, Math.cos(a)*1.1, 0, -Math.sin(a)*1.1, 1, 1, 0.3), LEAF]); }
  } else if(K.shape === 'cone') sp.push([jit(cone(0.045, 0.16, 6), 0.015, 0.5), M4(0, 0.1, 0), LEAF]);
  else for(let i=0;i<6;i++){ const a = i/6*Math.PI*2; sp.push([cone(0.012, 0.13, 3), M4(Math.sin(a)*0.02, 0.085, Math.cos(a)*0.02, Math.cos(a)*0.35, 0, -Math.sin(a)*0.35), LEAF]); }
  out.sprout = merge(sp, true);
  out.H = H; out.W = W;
  return BUSH.cache[key] = out;
}
function buildBush(seed, kind){
  kind = kind || 0; const v = ((seed || 1)-1+300) % 3, geo = bushGeos(kind, v);
  const G = () => new THREE.Group(), g = G(), sprout = G(), bush = G(), bloom = G();
  const mk = (ge, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
  mk(geo.sprout, sprout); mk(geo.bush, bush); if(geo.bloom) mk(geo.bloom, bloom); bush.add(bloom); g.add(sprout); g.add(bush);
  g.rotation.y = ((seed || 1)*2.399) % (Math.PI*2);                                                                     // each seed faces a different way
  return {g, sprout, bush, bloom, kind, seed, name:BUSH.KINDS[kind].name, H:geo.H, W:geo.W, growth:1, shown:-1};
}
function poseBush(m, pose, t, dt){
  const target = pose === 'sprout' ? 0.24 : pose === 'young' ? 0.55 : pose === 'full' ? 1 : pose === 'grow' ? Math.min(1, (t % BUSH.GROW)/(BUSH.GROW*0.8)) : m.growth;
  if(m.shown < 0) m.shown = target;                                                                                  // a new bush starts at its stage, not growing into it
  m.shown += (target-m.shown)*(pose === 'grow' ? 1 : Math.min(1, dt*3)); const gr = m.shown, sm = x => x*x*(3-2*x), cl = x => Math.max(0, Math.min(1, x));
  // 0 to 0.3: the sprout comes up; 0.25 to 0.4: the bush takes over from it; 0.25 to 1: the bush fills out; 0.85 to 1: berries or flowers appear
  const s1 = (0.3+0.7*sm(cl(gr/0.3)))*(1-sm(cl((gr-0.3)/0.12)));
  m.sprout.visible = s1 > 0.01; m.sprout.scale.setScalar(Math.max(0.01, s1));
  const b = cl((gr-0.25)/0.75), bs = 0.1+0.9*sm(b);
  m.bush.visible = gr > 0.255; m.bush.scale.set(bs, bs*(0.8+0.2*b), bs);
  const f = sm(cl((gr-0.85)/0.15)); m.bloom.visible = f > 0.01; m.bloom.scale.setScalar(Math.max(0.01, f));
  m.bush.rotation.z = Math.sin(t*1.3+m.seed)*0.012*b; m.bush.rotation.x = Math.sin(t*1.1+m.seed*2)*0.01*b;        // stirring in the breeze
  m.sprout.rotation.z = Math.sin(t*2.1+m.seed)*0.06;
}
