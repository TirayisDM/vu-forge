// What the beaver does to the land, in three models: a tree it gnaws through, fells and carries off; a dam that rises stick by stick and tells the game how high it holds the water; and the lodge it lives in, standing in the pond. The beaver itself is in beaver.js.
// ===== MODEL: beaverTree =====
// A tree a beaver takes: gnawed to an hourglass, felled, its crown and trunk hauled off, a pointed stump left that can sprout again. Size: 4.9 m (16 ft) broadleaf or 6.9 m (23 ft) aspen, close to the game's own trees. Meshes: up to 7. Triangles: 476 standing, up to 1,148.
// Pivots: tip (at the cut, 0.42 m up).
// Poses: standing, gnawing, falling, down, stripped, stump, regrowth, state. Extra groups: none.
// ===== MODEL: beaverDam =====
// A beaver dam of sticks, mud and stones across a stream. Size: 6 m (20 ft) long, 1.0 m (3.3 ft) high and 3 m (10 ft) through by default; any length and height, fitted to the stream bed. Meshes: 2. Triangles: about 3,000 for 6 m.
// Pivots: none, it grows by m.progress.
// Poses: building, whole, state. Extra groups: none.
// ===== MODEL: beaverLodge =====
// A beaver lodge: a dome of sticks and mud standing in the pond, with its door under water. Size: 4.4 m (14 ft) across at the water, 1.5 m (5 ft) above it and 0.9 m (3 ft) below. Meshes: 2. Triangles: about 3,800.
// Pivots: none, it grows by m.progress. The origin is on the water's surface.
// Poses: building, whole, state. Extra groups: none.
// BEAVERTREE holds the tree's sizes and the workings all three models share.
const BEAVERTREE = (() => {
  const S = a => a.map(col), sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x*x*(3-2*x), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
  const V = (x, y, z) => new THREE.Vector3(x, y, z), ico = (r, d) => new THREE.IcosahedronGeometry(r, d), cyl = (a, b, h, n, open) => new THREE.CylinderGeometry(a, b, h, n, 1, !!open);
  const PEEL = ['#dcc694', '#d1b983', '#e6d3a5'], GREY = ['#8f8778', '#857d6f', '#9a9284'], BARKS = ['#6d5a44', '#614f3b', '#7a664e'], MUD = ['#5b4632', '#64503a', '#523e2c', '#6d5842'], LEAF = ['#7f9f4b', '#91b157', '#6f9040'], STONE = ['#8a867e', '#7d7972', '#96928a'];
  const merge = (parts, rr, shared) => {                                       // parts [geometry, matrix, colours or (x, y, z) => colours]; userData.ends holds where each part stops, for drawing them a few at a time
    const pos = [], cl = [], ends = [];
    for(const [g0, m, pick] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const P = g.attributes.position;
      for(let i=0;i<P.count;i+=3){ const set = typeof pick === 'function' ? pick((P.getX(i)+P.getX(i+1)+P.getX(i+2))/3, (P.getY(i)+P.getY(i+1)+P.getY(i+2))/3, (P.getZ(i)+P.getZ(i+1)+P.getZ(i+2))/3) : pick, c = set[(rr()*set.length)|0];
        for(let k=0;k<3;k++){ pos.push(P.getX(i+k), P.getY(i+k), P.getZ(i+k)); cl.push(c.r, c.g, c.b); } }
      g.dispose(); if(g !== g0) g0.dispose(); ends.push(pos.length/3); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); out.userData.shared = shared !== false; out.userData.ends = ends; return out;
  };
  const rod = (A, B, r0, r1, n) => { const d = B.clone().sub(A), len = d.length(); return [cyl(r1, r0, len, n || 4), new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1))]; };
  const mesh = (geo, p, recv) => { const m = new THREE.Mesh(geo, chickMat); m.castShadow = true; m.receiveShadow = recv !== false; p.add(m); return m; };
  const own = geo => { const g = new THREE.BufferGeometry(); for(const n in geo.attributes) g.setAttribute(n, geo.attributes[n]); g.userData = {shared:true, ends:geo.userData.ends}; g.boundingSphere = geo.boundingSphere; return g; };   // the same buffers with a draw range of its own, so two lodges can be at different stages

  // ================= the gnawed tree =================
  const TREE = {KINDS:['aspen', 'broadleaf'], CUT:0.42, BITE:0.17, STAGES:[0, 0.28, 0.52, 0.72, 0.9]};       // m: height of the cut, how far the bite spreads up and down the trunk; how deep each stage has gone
  const SPEC = {aspen:{h:3.9, r:0.13, bark:['#d6d3c4', '#cbc8b8', '#dedbcd', '#a9a698'], greens:['#9cbf5a', '#b3c95c', '#8db552', '#c2cf66'], crowns:[[0, 3.75, 0, 0.8, 1.15], [0.1, 4.95, 0.05, 0.72, 1.15], [-0.05, 5.95, 0, 0.5, 0.95]]},
                broadleaf:{h:2.3, r:0.22, bark:['#6b5440', '#614b38', '#765e49'], greens:['#5f9150', '#74a657', '#6a9a4a', '#8bb45c'], crowns:[[0.45, 2.45, 0.2, 1.05, 0.9], [-0.45, 2.65, -0.2, 1.1, 0.95], [0.05, 3.75, 0, 1.05, 1.05]]}};
  const treeCache = {};
  function treeGeos(kind){
    kind = kind || 'aspen'; if(treeCache[kind]) return treeCache[kind];
    const s = SPEC[kind], rr = mulberry(kind === 'aspen' ? 811 : 1213), BK = S(s.bark), GR = S(s.greens), WOOD = S(['#e6cf9c', '#dbc18a', '#efdcb2', '#cfb37a']), T = TREE, R = s.r, out = {stump:[], log:[]};
    const at = y => R*(1.12-0.3*clamp((y-0.1)/s.h, 0, 1)), y0 = T.CUT-T.BITE, y1 = T.CUT+T.BITE, scar = kind === 'aspen' ? S(['#4a453e']) : null;
    for(const d of T.STAGES){ const w = Math.max(0.012, at(T.CUT)*(1-d)), bite = d ? WOOD : BK;
      out.stump.push(merge([[cyl(at(y0), R*1.4, y0+0.05, 8), M4(0, (y0-0.05)/2, 0), BK], [cyl(w, at(y0), T.BITE, 8), M4(0, y0+T.BITE/2, 0), bite]], rr));
      const L = [[cyl(at(y1), w, T.BITE, 8), M4(0, T.BITE/2, 0), bite], [cyl(at(s.h)*0.55, at(y1), s.h-y1, 8), M4(0, (s.h+y1)/2-T.CUT, 0), BK]];
      if(scar) for(const [y, a] of [[1.1, 0.4], [1.7, 2.6], [2.3, 4.4], [2.9, 1.3]]) L.push([new THREE.BoxGeometry(0.09, 0.035, 0.03), M4(Math.sin(a)*(at(y)-0.022), y-T.CUT, Math.cos(a)*(at(y)-0.022), 0, a), scar]);
      else for(const c of s.crowns) L.push([...rod(V(0, 1.55-T.CUT, 0), V(c[0], c[1]-T.CUT, c[2]), 0.09, 0.05, 5), BK]);
      out.log.push(merge(L, rr)); }
    out.crowns = s.crowns.map(c => merge([[ico(1, 1), M4(0, 0, 0, 0, rr()*6, 0, c[3], c[4], c[3]), GR], [ico(0.55, 0), M4(c[3]*0.5, -c[4]*0.25, c[3]*0.35, 0, rr()*6, 0, c[3], c[4], c[3]), GR]], rr));
    const chips = []; for(let i=0;i<46;i++){ const a = rr()*6.283, d = R+0.05+Math.pow(rr(), 0.8)*0.5; chips.push([new THREE.BoxGeometry(0.04+rr()*0.05, 0.014, 0.025+rr()*0.03), M4(Math.sin(a)*d, 0.008+0.05*rr()*Math.max(0, 1-(d-R)*2.4), Math.cos(a)*d, (rr()-0.5)*0.4, rr()*6, (rr()-0.5)*0.4), WOOD]); }
    out.chips = merge(chips, rr);
    const sh = []; for(let i=0;i<7;i++){ const a = i/7*6.283+rr()*0.5, d = R*1.15, l = 0.6+rr()*0.5, tip = V(Math.sin(a)*(d+0.2), l, Math.cos(a)*(d+0.2)); sh.push([...rod(V(Math.sin(a)*d, 0, Math.cos(a)*d), tip, 0.014, 0.006), BK]); for(const u of [0.5, 0.75, 1]) sh.push([ico(0.075+0.03*rr(), 0), M4(Math.sin(a)*(d+0.2*u)+(rr()-0.5)*0.1, l*u, Math.cos(a)*(d+0.2*u)+(rr()-0.5)*0.1, rr()*3, rr()*3, 0, 1, 0.8, 1), GR]); }
    out.shoots = merge(sh, rr);
    return treeCache[kind] = out;
  }
  // The game drives m.cut (0 whole to 1 through), m.fall (0 upright to 1 down), m.strip (0 to 1, how much has been hauled off) and m.regrow (0 to 1, new shoots from the stump), then calls the pose 'state'. m.yaw is the way it falls (0 = toward +z).
  function buildTree(seed, kind){
    kind = kind || TREE.KINDS[(((seed-1) % 2)+2) % 2]; const s = SPEC[kind], geo = treeGeos(kind), g = new THREE.Group(), tip = new THREE.Group(), rr = mulberry(seed*13+5);
    const stump = mesh(geo.stump[0], g), log = mesh(geo.log[0], tip), crowns = s.crowns.map((c, i) => { const o = mesh(geo.crowns[i], tip); o.position.set(c[0], c[1]-TREE.CUT, c[2]); return o; }), chips = mesh(geo.chips, g), shoots = mesh(geo.shoots, g);
    tip.rotation.order = 'YXZ'; g.add(tip); g.rotation.y = 0;
    const m = {g, tip, stump, log, crowns, chips, shoots, geo, kind, seed, radius:s.r, cutHeight:TREE.CUT, length:s.crowns[2][1]+s.crowns[2][4]*0.6, yaw:rr()*0.6-0.3, dip:0, cut:0, fall:0, strip:0, regrow:0}; poseTree(m, 'standing', 0, 0); return m;
  }
  function poseTree(m, pose, t, dt){
    const s = SPEC[m.kind], set = (c, f, h, r) => { m.cut = c; m.fall = f; m.strip = h; m.regrow = r; };
    if(pose === 'standing') set(0, 0, 0, 0); else if(pose === 'gnawing') set(Math.min(1, (t % 9)/7), 0, 0, 0); else if(pose === 'falling') set(1, Math.min(1, (t % 4)/2.4), 0, 0); else if(pose === 'down') set(1, 1, 0, 0);
    else if(pose === 'stripped') set(1, 1, Math.min(1, (t % 10)/8), 0); else if(pose === 'stump') set(1, 1, 1, 0); else if(pose === 'regrowth') set(1, 1, 1, Math.min(1, (t % 8)/6));
    const st = m.cut >= 1 ? 4 : Math.floor(clamp(m.cut, 0, 1)*4), f = clamp(m.fall, 0, 1), a = f < 0.86 ? Math.pow(f/0.86, 2.4) : 1-0.03*Math.sin((f-0.86)/0.14*Math.PI), lie = sm((f-0.6)/0.4);
    m.stump.geometry = m.geo.stump[st]; m.log.geometry = m.geo.log[st];
    // it hinges on the last of the wood, then drops off the stump and lies along the ground just past it
    m.tip.rotation.set((Math.PI/2+m.dip)*a+(m.cut > 0.7 && f === 0 ? 0.012*Math.sin(t*3)*m.cut : 0), m.yaw, 0); const out = lie*(s.r+0.16);
    m.tip.position.set(Math.sin(m.yaw)*out, TREE.CUT+(s.r*0.95-TREE.CUT)*lie, Math.cos(m.yaw)*out);
    m.crowns.forEach((o, i) => { const c = s.crowns[i], gone = m.strip >= (3-i)/4; o.visible = !gone; o.scale.set(1+0.1*lie, 1, 1-0.42*lie); o.position.z = c[2]*(1-lie)-(c[3]*0.58-s.r)*lie; });   // the crown squashes as it lands
    m.tip.visible = m.strip < 1; m.chips.visible = m.cut > 0.03; const q = 0.55+0.45*clamp(m.cut, 0, 1); m.chips.scale.set(q, q, q); m.shoots.visible = m.regrow > 0.02; m.shoots.scale.setScalar(Math.max(0.02, m.regrow));
  }

  // ================= the dam =================
  // It lies along x, across the stream. The pond is on its -z side and the stream runs on toward +z. It bows a little upstream, as beavers build them.
  const DAM = {LENGTH:6, HEIGHT:1, CREST:0.42, UP:1.5, DOWN:1.05, BOW:0.07, LAYERS:6, FREE:0.07, SINK:0.25};   // m: default length and height, width along the top; metres out per metre up on the pond side and the stream side; bow as a part of the length; layers of mud; m from the top down to the water it holds; m the foot goes into the bed
  function damGeos(seed, L, H, ground){
    const rr = mulberry(seed*31+17), D = DAM, gy = ground || (() => 0), MD = S(MUD), PE = S(PEEL), GY = S(GREY), BK = S(BARKS), LF = S(LEAF), ST = S(STONE);
    const mid = x => -L*D.BOW*(1-4*x*x/(L*L)), n = Math.max(6, Math.round(L/0.5)), wob = []; for(let i=0;i<=n;i++) wob.push((rr()-0.5)*0.09);
    const wave = x => { const u = clamp((x/L+0.5)*n, 0, n-1e-6), i = u|0; return wob[i]+(wob[i+1]-wob[i])*(u-i); };
    // the mud and stone inside, one whole ridge per layer; only the layer it has reached is drawn
    const pos = [], cl = [], runs = [];
    for(let l=1;l<=D.LAYERS;l++){ const from = pos.length/3, top = H*l/D.LAYERS, sec = [];
      for(let i=0;i<=n;i++){ const x = (i/n-0.5)*L, c = mid(x), b = gy(x, c), y = Math.max(b-D.SINK, top+wave(x)*0.6), h = Math.max(0, y-b)+D.SINK, w = D.CREST/2*(0.8+0.2*l/D.LAYERS);
        sec.push([[x, y-h, c-w-h*D.UP], [x, y-h*0.45, c-w-h*D.UP*0.42], [x, y, c-w], [x, y, c+w], [x, y-h*0.5, c+w+h*D.DOWN*0.45], [x, y-h, c+w+h*D.DOWN]]); }
      const tri = (a, b, c) => { const q = MD[(rr()*MD.length)|0]; for(const p of [a, b, c]){ pos.push(p[0], p[1], p[2]); cl.push(q.r, q.g, q.b); } };
      for(let i=0;i<n;i++) for(let j=0;j<5;j++){ const a = sec[i][j], b = sec[i+1][j], c = sec[i+1][j+1], d = sec[i][j+1]; tri(a, c, b); tri(a, d, c); }
      for(const [s, f] of [[sec[0], 1], [sec[n], 0]]) for(let j=1;j<5;j++) f ? tri(s[0], s[j+1], s[j]) : tri(s[0], s[j], s[j+1]);
      runs.push([from, pos.length/3-from]); }
    const core = new THREE.BufferGeometry(); core.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); core.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); core.computeVertexNormals(); core.userData = {shared:false, runs};
    // the sticks, lowest first: most lean on the stream side with their butts down in the bed, the rest lie along the top and in the mud of the pond side
    const list = [], count = Math.round(L*H*20)+Math.round(L*5);
    for(let i=0;i<count;i++){ const x = (rr()-0.5)*(L*0.97), c = mid(x), b = gy(x, c), h = H+wave(x)*0.6-b; if(h < 0.12) continue;
      const kind = rr(), r = 0.018+rr()*0.026, set = rr() < 0.4 ? PE : rr() < 0.55 ? GY : BK; let A, B, y;
      if(kind < 0.62){ const u = 0.1+0.95*rr()*rr()+0.25*rr(), v = Math.min(1.12, u), len = 0.55+rr()*0.75, sl = Math.atan2(1, D.DOWN), lean = (rr()-0.5)*1.1; y = b+h*v-0.04; const z = c+D.CREST/2+(h-(y-b))*D.DOWN+0.03; A = V(x-Math.sin(lean)*len*0.6, y-Math.sin(sl)*len*0.6*Math.cos(lean), z+Math.cos(sl)*len*0.6*Math.cos(lean)); B = V(x+Math.sin(lean)*len*0.4, y+Math.sin(sl)*len*0.4*Math.cos(lean)+0.03, z-Math.cos(sl)*len*0.4*Math.cos(lean)); if(A.y < b-0.2) A.y = b-0.2; }
      else if(kind < 0.86){ const len = 0.7+rr()*0.9, a = (rr()-0.5)*0.7, lv = Math.pow(rr(), 0.5); y = b+h*lv+0.015; const z = c+(rr()-0.4)*D.CREST+(1-lv)*h*D.DOWN; A = V(x-Math.cos(a)*len/2, y+(rr()-0.5)*0.12, z-Math.sin(a)*len/2); B = V(x+Math.cos(a)*len/2, y+(rr()-0.5)*0.12, z+Math.sin(a)*len/2); }
      else { const lv = 0.35+0.6*rr(), len = 0.4+rr()*0.5, a = (rr()-0.5)*1.6; y = b+h*lv; const z = c-D.CREST/2-(h-(y-b))*D.UP; A = V(x-Math.sin(a)*len/2, y-0.16, z-len*0.4); B = V(x+Math.sin(a)*len/2, y+0.14, z+len*0.4); }
      list.push({y:kind < 0.86 ? y/H : 0.86+0.1*rr(), p:[...rod(A, B, r, r*0.7), set], leaf:rr() < 0.09 ? B : null}); }
    for(let i=0;i<Math.round(L*1.6);i++){ const x = (rr()-0.5)*L*0.8, c = mid(x), b = gy(x, c), s = 0.09+rr()*0.1; list.push({y:0.02+0.1*rr(), p:[ico(s, 0), M4(x, b+s*0.3, c+D.CREST/2+(H-b)*D.DOWN+0.05+rr()*0.2, rr()*3, rr()*3, 0, 1.2, 0.8, 1), ST]}); }
    list.sort((a, b) => a.y-b.y); const parts = [], hs = []; for(const q of list){ parts.push(q.p); hs.push(q.y); if(q.leaf){ parts.push([ico(0.1, 0), M4(q.leaf.x, q.leaf.y+0.02, q.leaf.z, rr()*3, rr()*3, 0, 1.2, 0.7, 1), LF]); hs.push(q.y); } }
    const sticks = merge(parts, rr, false); sticks.userData.hs = hs; return {core, sticks, mid, wave};
  }
  // length and height in metres; ground(x, z) is the stream bed under it in the dam's own space (0 at the lowest point), so its ends run into the banks. Each dam has its own geometry: dispose of it with the dam.
  function buildDam(seed, length, height, ground){
    const L = length || DAM.LENGTH, H = height || DAM.HEIGHT, geo = damGeos(seed, L, H, ground), g = new THREE.Group(), core = mesh(geo.core, g), sticks = mesh(geo.sticks, g), gy = ground || (() => 0);
    const m = {g, core, sticks, geo, seed, length:L, height:H, progress:1};
    m.top = () => { const l = Math.round(clamp(m.progress, 0, 1)*DAM.LAYERS); return H*l/DAM.LAYERS; };                          // how high the mud stands now, in the dam's own space
    m.level = () => Math.max(0, m.top()-DAM.FREE);                                                                                 // the water level it holds back now
    m.surface = (x, z) => { const b = gy(x, z), t = m.top(); if(Math.abs(x) > L/2 || t <= 0) return b; const d = z-geo.mid(x), w = DAM.CREST/2; return Math.max(b, d < -w ? t-(-w-d)/DAM.UP : d > w ? t-(d-w)/DAM.DOWN : t); };   // the ground with the dam in it at (x, z): hand this to the land the water runs over
    poseDam(m, 'whole', 0, 0); return m;
  }
  function poseDam(m, pose, t, dt){
    if(pose === 'building') m.progress = Math.min(1, (t % 12)/10); else if(pose === 'whole') m.progress = 1;
    const u = clamp(m.progress, 0, 1), l = Math.round(u*DAM.LAYERS), hs = m.geo.sticks.userData.hs, ends = m.geo.sticks.userData.ends; m.core.visible = l > 0; if(l) m.geo.core.setDrawRange(...m.geo.core.userData.runs[l-1]);
    let n = 0; while(n < hs.length && hs[n] <= u*1.0+0.02) n++; if(u >= 1) n = hs.length; if(u <= 0) n = 0; m.sticks.visible = n > 0; m.geo.sticks.setDrawRange(0, n ? ends[n-1] : 0);
  }

  // ================= the lodge =================
  const LODGE = {R:2.2, H:1.5, DEPTH:0.9, LAYERS:5, HOMES:6};                    // m: radius at the water, height above it, how far down it goes to the pond floor; layers of mud; beavers it sleeps
  const lodgeCache = {};
  function lodgeGeos(v){
    v = v || 0; if(lodgeCache[v]) return lodgeCache[v];
    const rr = mulberry(5003+v*71), O = LODGE, MD = S(MUD), PE = S(PEEL), GY = S(GREY), BK = S(BARKS), LF = S(LEAF), DK = S(['#17120e']), lump = []; for(let i=0;i<12;i++) lump.push(0.93+rr()*0.14);
    const rad = (a, u) => { const q = ((a/6.28318+1) % 1)*12, i = q|0, l = lump[i]+(lump[(i+1) % 12]-lump[i])*(q-i); return O.R*l*Math.sqrt(Math.max(0, 1-Math.pow(u, 1.7))); };   // the dome's radius at height u (0 at the water, 1 at the top)
    const pos = [], cl = [], runs = [], tri = (a, b, c, set) => { const q = set[(rr()*set.length)|0]; for(const p of [a, b, c]){ pos.push(p[0], p[1], p[2]); cl.push(q.r, q.g, q.b); } };
    for(let l=1;l<=O.LAYERS;l++){ const from = pos.length/3, top = l/O.LAYERS, ring = [[-O.DEPTH, 1.28], [0, 1]], N = 12; for(const u of [0.3, 0.55, 0.78, 0.93]) if(u < top) ring.push([u*O.H, null, u]);
      const pt = (r, i) => { const a = i/N*6.28318, k = r[1] ? rad(a, 0)*r[1] : rad(a, r[2]); return [Math.sin(a)*k, r[0], Math.cos(a)*k]; }, cap = [0, top*O.H*0.97, 0];
      for(let i=0;i<N;i++){ for(let j=0;j+1<ring.length;j++){ const a = pt(ring[j], i), b = pt(ring[j], i+1), c = pt(ring[j+1], i+1), d = pt(ring[j+1], i); tri(a, b, c, MD); tri(a, c, d, MD); } const e = ring[ring.length-1]; tri(pt(e, i), pt(e, i+1), cap, MD); }
      runs.push([from, pos.length/3-from]); }
    const core = new THREE.BufferGeometry(); core.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); core.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); core.computeVertexNormals(); core.userData = {shared:true, runs};
    const list = [];
    for(let i=0;i<205;i++){ const u = i < 34 ? -0.45+0.45*rr() : Math.pow(rr(), 1.25)*0.95, a = rr()*6.28318, len = 0.6+rr()*0.9, r = 0.02+rr()*0.026, set = rr() < 0.42 ? PE : rr() < 0.55 ? GY : BK, lean = (rr()-0.5)*1.7;
      const uu = Math.max(0, u), R0 = u < 0 ? rad(a, 0)*(1-u*0.42) : rad(a, uu), dr = uu < 0.02 ? 0.25 : (rad(a, Math.min(0.99, uu+0.04))-rad(a, Math.max(0, uu-0.04)))/(0.08*O.H), n = Math.hypot(1, dr), y = u < 0 ? u*2*O.DEPTH*0.9 : uu*O.H;
      const T = [Math.cos(a), 0, -Math.sin(a)], U = [Math.sin(a)*dr/n, 1/n, Math.cos(a)*dr/n], P = V(Math.sin(a)*(R0+0.03), y+0.02, Math.cos(a)*(R0+0.03)), dir = V(T[0]*Math.sin(lean)+U[0]*Math.cos(lean), U[1]*Math.cos(lean), T[2]*Math.sin(lean)+U[2]*Math.cos(lean));
      const A = P.clone().addScaledVector(dir, -len*0.55), B = P.clone().addScaledVector(dir, len*0.45).add(V(Math.sin(a)*0.05, 0.03, Math.cos(a)*0.05)); if(A.y < -O.DEPTH) A.y = -O.DEPTH;
      list.push({y:u < 0 ? u : u*(0.62+0.38*rr()), p:[...rod(A, B, r, r*0.65), set], leaf:rr() < 0.05 ? B : null}); }
    for(let i=0;i<9;i++){ const a = i/9*6.28318+rr()*0.4; list.push({y:0.97+0.003*i, p:[...rod(V(Math.sin(a)*0.55, O.H*0.84, Math.cos(a)*0.55), V(-Math.sin(a)*0.12, O.H*1.02+rr()*0.14, -Math.cos(a)*0.12), 0.026, 0.016), rr() < 0.5 ? PE : GY]}); }     // loose sticks over the air hole
    list.push({y:-0.5, p:[ico(0.34, 1), M4(0.25, -0.62, O.R*1.17, 0, 0, 0, 1, 0.8, 0.35), DK]});                                    // the way in, under water, on its +z side
    list.sort((a, b) => a.y-b.y); const parts = [], hs = []; for(const q of list){ parts.push(q.p); hs.push(q.y); if(q.leaf){ parts.push([ico(0.1, 0), M4(q.leaf.x, q.leaf.y, q.leaf.z, rr()*3, rr()*3, 0, 1.2, 0.7, 1), LF]); hs.push(q.y); } }
    const sticks = merge(parts, rr); sticks.userData.hs = hs; return lodgeCache[v] = {core, sticks};
  }
  function buildLodge(seed){
    const geo = lodgeGeos(((seed % 3)+3) % 3), g = new THREE.Group(), c = own(geo.core), s = own(geo.sticks); c.userData.runs = geo.core.userData.runs; s.userData.hs = geo.sticks.userData.hs;
    const m = {g, core:mesh(c, g), sticks:mesh(s, g), seed, progress:1}; poseLodge(m, 'whole', 0, 0); return m;
  }
  function poseLodge(m, pose, t, dt){
    if(pose === 'building') m.progress = Math.min(1, (t % 12)/10); else if(pose === 'whole') m.progress = 1;
    const u = clamp(m.progress, 0, 1), l = Math.ceil(u*LODGE.LAYERS-1e-6), S1 = m.sticks.geometry, hs = S1.userData.hs, ends = S1.userData.ends; m.core.visible = l > 0; if(l) m.core.geometry.setDrawRange(...m.core.geometry.userData.runs[l-1]);
    let n = 0; const lim = u >= 1 ? 9 : -0.5+1.42*u; while(n < hs.length && hs[n] <= lim) n++; if(u <= 0) n = 0; m.sticks.visible = n > 0; S1.setDrawRange(0, n ? ends[n-1] : 0);
  }
  return {...TREE, DAM, LODGE, treeGeos, buildTree, poseTree, damGeos, buildDam, poseDam, lodgeGeos, buildLodge, poseLodge};
})();
const BEAVERDAM = BEAVERTREE.DAM;                                              // the dam's sizes
const BEAVERLODGE = BEAVERTREE.LODGE;                                          // the lodge's sizes
function beaverTreeGeos(kind){ return BEAVERTREE.treeGeos(kind); }
function buildBeaverTree(seed, kind){ return BEAVERTREE.buildTree(seed, kind); }
function poseBeaverTree(m, pose, t, dt){ BEAVERTREE.poseTree(m, pose, t, dt); }
function beaverDamGeos(seed, length, height, ground){ return BEAVERTREE.damGeos(seed, length || BEAVERDAM.LENGTH, height || BEAVERDAM.HEIGHT, ground); }
function buildBeaverDam(seed, length, height, ground){ return BEAVERTREE.buildDam(seed, length, height, ground); }
function poseBeaverDam(m, pose, t, dt){ BEAVERTREE.poseDam(m, pose, t, dt); }
function beaverLodgeGeos(v){ return BEAVERTREE.lodgeGeos(v); }
function buildBeaverLodge(seed){ return BEAVERTREE.buildLodge(seed); }
function poseBeaverLodge(m, pose, t, dt){ BEAVERTREE.poseLodge(m, pose, t, dt); }
