// ===== MODEL: farmhouse =====
// A small farmhouse: natural stone below, weathered boards above, a shingle roof, plank door, shuttered windows and a stone chimney, in five conditions from new to ruin. Size: 7 x 5 m, 6.9 m to the chimney. Meshes: 1.
// Pivots: g (the whole model, on the ground).
// Poses: new, livedin, weathered, derelict, ruin. (this file also holds the game's whole buildHouse, which the croft, cottage, shop, smithy, tower, keep, gate and watchtower files use)
// Source: the villagers-united game at c567a89, copied out by tools/game-extract; change it there, not here.
const FARMHOUSE = (() => {
  const renderer = {capabilities:{getMaxAnisotropy:() => 1}};
  const lodgeGroup = null, paddockGroup = null, domeGroup = null, uhomeGroup = null, buildGarden = null;                      // parts of the game this model does not use
  const N_TREES = 1;
  const gameCanvas = () => {
    const cv = {width:256, height:256, getContext:() => ctx}, N = 64; let px = null, K = 1, W = 0, H = 0, path = [], clip = null; const saved = [];
    const start = () => { if(px) return; K = N/Math.max(cv.width, cv.height); W = Math.round(cv.width*K); H = Math.round(cv.height*K); px = new Float32Array(W*H*4); };
    const rgba = s => { if(s[0] === '#') return [1, 3, 5].map(i => parseInt(s.slice(i, i+2), 16)/255).concat(1); const n = s.match(/[\d.]+/g).map(Number); return [n[0]/255, n[1]/255, n[2]/255, n.length > 3 ? n[3] : 1]; };
    const inside = (P, x, y) => { let c = false; for(let i=0, j=P.length-1; i<P.length; j=i++){ const a = P[i], b = P[j]; if((a[1] > y) !== (b[1] > y) && x < (b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]) c = !c; } return c; };
    const area = (x0, y0, x1, y1, hit, style) => { start(); const c = rgba(style), out = ctx.globalCompositeOperation === 'destination-out';
      for(let j=Math.max(0, Math.floor(y0*K)); j<Math.min(H, y1*K); j++) for(let i=Math.max(0, Math.floor(x0*K)); i<Math.min(W, x1*K); i++){
        const x = (i+0.5)/K, y = (j+0.5)/K; if(x < x0 || x > x1 || y < y0 || y > y1 || (hit && !inside(hit, x, y)) || (clip && !inside(clip, x, y))) continue;
        const o = (j*W+i)*4, a = c[3]; if(out){ px[o+3] *= 1-a; continue; } const A = a+px[o+3]*(1-a); for(let k=0;k<3;k++) px[o+k] = A ? (c[k]*a+px[o+k]*px[o+3]*(1-a))/A : 0; px[o+3] = A; } };
    const ctx = {fillStyle:'#000000', strokeStyle:'#000000', lineWidth:1, globalCompositeOperation:'source-over',
      fillRect(x, y, w, h){ area(x, y, x+w, y+h, null, ctx.fillStyle); },
      strokeRect(x, y, w, h){ const l = ctx.lineWidth/2; for(const q of [[x-l, y-l, x+w+l, y+l], [x-l, y+h-l, x+w+l, y+h+l], [x-l, y, x+l, y+h], [x+w-l, y, x+w+l, y+h]]) area(q[0], q[1], q[2], q[3], null, ctx.strokeStyle); },
      beginPath(){ path = []; }, moveTo(x, y){ path.push([x, y]); }, lineTo(x, y){ path.push([x, y]); }, arcTo(x, y){ path.push([x, y]); }, closePath(){},
      quadraticCurveTo(cx, cy, x, y){ const p = path[path.length-1]; path.push([p[0]/4+cx/2+x/4, p[1]/4+cy/2+y/4], [x, y]); },
      ellipse(x, y, rx, ry, turn){ for(let i=0;i<10;i++){ const a = i*Math.PI/5, u = Math.cos(a)*rx, v = Math.sin(a)*ry; path.push([x+u*Math.cos(turn)-v*Math.sin(turn), y+u*Math.sin(turn)+v*Math.cos(turn)]); } },
      arc(x, y, r){ ctx.ellipse(x, y, r, r, 0); },
      fill(){ if(path.length > 2){ const X = path.map(p => p[0]), Y = path.map(p => p[1]); area(Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y), path, ctx.fillStyle); } },
      clip(){ clip = path; }, save(){ saved.push([clip, ctx.globalCompositeOperation]); }, restore(){ [clip, ctx.globalCompositeOperation] = saved.pop(); },
      measureText:() => ({width:0}), fillText(){} };
    // the mean colour of a patch, in the canvas's own 0..1 from the top left: [r, g, b, a]
    cv.mean = (u0, v0, u1, v1, wrap) => { start(); const s = [0, 0, 0, 0]; let n = 0;
      for(let j=0;j<4;j++) for(let i=0;i<4;i++){ let x = Math.floor((u0+(u1-u0)*(i+0.5)/4)*W), y = Math.floor((v0+(v1-v0)*(j+0.5)/4)*H); if(wrap){ x = ((x%W)+W)%W; y = ((y%H)+H)%H; } else { x = Math.min(W-1, Math.max(0, x)); y = Math.min(H-1, Math.max(0, y)); }
        const o = (y*W+x)*4, a = px[o+3]; for(let k=0;k<3;k++) s[k] += px[o+k]*a; s[3] += a; n++; }
      return s[3] ? [s[0]/s[3], s[1]/s[3], s[2]/s[3], s[3]/n] : [0, 0, 0, 0]; };
    return cv;
  };
  const gameTile = cv => ({cv, wrapS:0});
  const bake = (root, leave) => {
    const pos = [], cl = [], back = new THREE.Matrix4(), M = new THREE.Matrix4(), I = new THREE.Matrix4(), v = new THREE.Vector3(), tint = new THREE.Color(), tmp = new THREE.Color();
    root.updateMatrixWorld(true); back.copy(root.matrixWorld).invert();
    const flat = o => {                                                              // one mesh as [x, y, z, r, g, b] corners, three to a triangle, before it is placed
      const g = o.geometry, P = g.attributes.position, C = g.attributes.color, U = g.attributes.uv, X = g.index, n = X ? X.count : P.count, out = [], at = i => X ? X.getX(i) : i;
      const mats = Array.isArray(o.material) ? o.material : null, run = mats ? g.groups : [{start:0, count:n, materialIndex:0}];
      for(const G of run){ const mat = mats ? mats[G.materialIndex] : o.material, base = mat.color, two = mat.side === THREE.DoubleSide;
        const corner = i => [P.getX(i), P.getY(i), P.getZ(i)], put = (A, B, D, ca, cb, cd) => { const w = [[A, ca], [B, cb], [D, cd]]; for(const [p, c] of w) out.push([p[0], p[1], p[2], c.r, c.g, c.b]); if(two) for(const [p, c] of [w[0], w[2], w[1]]) out.push([p[0], p[1], p[2], c.r, c.g, c.b]); };
        const vc = i => { const c = base.clone(); if(mat.vertexColors && C) c.r *= C.getX(i), c.g *= C.getY(i), c.b *= C.getZ(i); return c; }, end = Math.min(n, G.start+G.count);
        for(let i=G.start;i+2<end;i+=3){
          const a = at(i), b = at(i+1), d = at(i+2);
          if(!mat.map){ put(corner(a), corner(b), corner(d), vc(a), vc(b), vc(d)); continue; }
          const wrap = mat.map.wrapS === THREE.RepeatWrapping, paint = (u0, w0, u1, w1) => { const q = mat.map.cv.mean(u0, 1-w1, u1, 1-w0, wrap); return q[3] < 0.5 ? null : new THREE.Color(q[0], q[1], q[2]).convertSRGBToLinear().multiply(base); };
          if(i+5 >= end || at(i+3) !== b || at(i+5) !== d){ const u = (U.getX(a)+U.getX(b)+U.getX(d))/3, w = (U.getY(a)+U.getY(b)+U.getY(d))/3, c = paint(u-0.06, w-0.06, u+0.06, w+0.06); if(c) put(corner(a), corner(b), corner(d), c, c, c); continue; }
          const e = at(i+4), Q = [a, b, e, d].map(corner), uv = k => [U.getX(k), U.getY(k)], A = uv(a), B = uv(b), D = uv(d); i += 3;      // a face of four corners: a, b, e, d in order round it
          const turned = Math.abs(D[1]-A[1]) > Math.abs(D[0]-A[0]), [u0, u1, w0, w1] = turned ? [A[0], B[0], A[1], D[1]] : [A[0], D[0], A[1], B[1]], NU = wrap ? 8 : 16, NW = 8;
          const cuts = (p, q, n, off) => { const lo = Math.min(p, q), hi = Math.max(p, q), L = [lo]; for(let k=Math.floor(lo*n-off)+1; (k+off)/n < hi-1e-4; k++) if((k+off)/n > lo+1e-4) L.push((k+off)/n); L.push(hi); return L; };
          const place = (u, w) => { const fu = u1 === u0 ? 0 : (u-u0)/(u1-u0), fw = w1 === w0 ? 0 : (w-w0)/(w1-w0), s = turned ? fw : fu, t = turned ? fu : fw; return [0, 1, 2].map(k => (Q[0][k]*(1-s)+Q[3][k]*s)*(1-t)+(Q[1][k]*(1-s)+Q[2][k]*s)*t); };
          const cw = cuts(w0, w1, NW, 0), same = ((u1-u0)*(w1-w0) < 0) !== turned;                       // same: a cell drawn u then w runs the way the face does
          for(let j=0;j+1<cw.length;j++){ const row = ((Math.floor((1-(cw[j]+cw[j+1])/2)*NW)%2)+2)%2, cu = cuts(u0, u1, NU, wrap && row ? 0.5 : 0);
            for(let k=0;k+1<cu.length;k++){ const c = paint(cu[k], cw[j], cu[k+1], cw[j+1]); if(!c) continue; const p = [place(cu[k], cw[j]), place(cu[k+1], cw[j]), place(cu[k+1], cw[j+1]), place(cu[k], cw[j+1])]; if(same) p.reverse(); put(p[0], p[1], p[2], c, c, c); put(p[0], p[2], p[3], c, c, c); } }
        } }
      return out;
    };
    const walk = o => {
      if(!o.visible || (leave && leave.includes(o))) return;
      if(o.isMesh){ const T = flat(o), n = o.isInstancedMesh ? o.count : 1;
        for(let i=0;i<n;i++){
          M.copy(back).multiply(o.matrixWorld); tint.setRGB(1, 1, 1); if(o.isInstancedMesh){ o.getMatrixAt(i, I); M.multiply(I); if(o.instanceColor) o.getColorAt(i, tint); }
          const flip = M.determinant() < 0; for(let k=0;k<T.length;k++){ const q = T[flip && k%3 ? k-(k%3)+3-(k%3) : k]; v.set(q[0], q[1], q[2]).applyMatrix4(M); pos.push(v.x, v.y, v.z); tmp.setRGB(q[3], q[4], q[5]).multiply(tint); cl.push(tmp.r, tmp.g, tmp.b); } } }
      for(const k of o.children) walk(k);
    };
    walk(root);
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); out.computeVertexNormals(); out.userData.shared = true; return out;
  };
  const solid = (geo, parent) => { const m = new THREE.Mesh(geo, chickMat); m.castShadow = true; m.receiveShadow = true; if(parent) parent.add(m); return m; };
  // ---- from the game, word for word (but for the two canvas calls, which go to gameCanvas and gameTile)
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  const hash3 = (x,y,z) => { const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453; return s-Math.floor(s); };
  function matte(o){ return new THREE.MeshPhongMaterial(Object.assign({specular:0x000000}, o || {})); }
  function blobGeo(detail, boxy, rough){
    const g = new THREE.IcosahedronGeometry(1, detail);
    const p = g.attributes.position;
    for(let i=0;i<p.count;i++){
      let x=p.getX(i), y=p.getY(i), z=p.getZ(i);
      const l=Math.hypot(x,y,z); x/=l; y/=l; z/=l;
      const k = 1 - rough/2 + rough*hash3(Math.round(x*500), Math.round(y*500), Math.round(z*500));
      const f = v => Math.sign(v)*Math.pow(Math.abs(v), boxy)*0.5*k;
      p.setXYZ(i, f(x), f(y), f(z));
    }
    g.computeVertexNormals();
    return g;
  }
  const crowns = new THREE.InstancedMesh(blobGeo(1, 0.85, 0.3), matte(), N_TREES*2);
  const STYLES = {
    field:   {ch:0.30, len:[0.42,0.86], depth:0.62, cap:'upright', palette:['#9a968c','#8b8a84','#a8a191','#7f7c74','#b3ab9a','#8f8676']},
    slate:   {ch:0.17, len:[0.55,1.25], depth:0.58, cap:'flat',    palette:['#5f6a72','#566068','#6d7880','#4c555d','#7a858c']},
    // mix = each stone's size as a multiple of a fieldstone (0.30 m course, 0.42-0.86 m long, 0.62 m deep)
    boulder: {ch:0.36, len:[0.42,0.86], depth:0.62, cap:'none', mix:[1.0,1.5],   palette:['#a79e8c','#8e8778','#b8ae9a','#7d7769','#9b917e']},
    huge:    {ch:0.88, len:[0.42,0.86], depth:0.62, cap:'none', mix:[2.85,3.15], palette:['#9c9688','#878175','#aca594','#757064','#918a7b']}
  };
  for(const k in STYLES) STYLES[k].colors = STYLES[k].palette.map(col);
  const MOSS = col('#7f9450');
  const stoneGeo = blobGeo(1, 0.6, 0.2);
  const stoneMat = new THREE.MeshStandardMaterial({roughness:0.95, metalness:0, flatShading:true});
  const TOWER_R = 2.5;
  const KEEP_R = 3.7;
  const GATE_R = 1.75;
  const GATE_W = 3.05;
  const towerBaseR = (n, stout) => stout ? KEEP_R : TOWER_R*(1+0.05*Math.max(0, n-4));
  let houseMats = null;
  function getHouseMats(){
    if(houseMats) return houseMats;
    const rnd = mulberry(77);
    const tile = draw => {
      const cv = gameCanvas(); cv.width = cv.height = 256; draw(cv.getContext('2d'));
      const t = gameTile(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding;
      t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return t;
    };
    const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.fill(); };
    const stone = tile(g => {                                    // coursed rubble
      g.fillStyle = '#655d51'; g.fillRect(0,0,256,256);
      const cs = ['#a39a8a','#8f8778','#b0a694','#7d7669','#9a8e7a','#b9b0a0','#877e6e'];
      for(let r=0;r<8;r++){
        let x = -rnd()*40;
        while(x < 256){
          const w = 26+rnd()*46; g.fillStyle = cs[(rnd()*cs.length)|0];
          rr(g, x+1.5, r*32+1.5, w-3, 29, 6); if(x+w > 256) rr(g, x+1.5-256, r*32+1.5, w-3, 29, 6);
          g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x+5, r*32+4, w-10, 3);
          x += w;
        }
      }
    });
    const roof = tile(g => {                                     // wooden shingles in offset rows
      g.fillStyle = '#3d2a1e'; g.fillRect(0,0,256,256);
      const cs = ['#6a4a35','#5c3f2d','#7a5840','#4e3526','#6f5038','#84614a'];
      for(let r=0;r<8;r++) for(let c=-1;c<8;c++){
        const x = c*32+(r%2)*16+(rnd()-.5)*3; g.fillStyle = cs[(rnd()*cs.length)|0];
        g.fillRect(x+1, r*32+1, 30, 30); if(x+32 > 256) g.fillRect(x+1-256, r*32+1, 30, 30);
        g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x+1, r*32+26, 30, 5);
      }
    });
    const std = o => new THREE.MeshStandardMaterial(Object.assign({roughness:0.95, metalness:0}, o));
    houseMats = {
      stone: std({map:stone}), roof: std({map:roof}), plaster: std({color:col('#e4d9be')}), plaster2: std({color:col('#e4d9be'), side:THREE.DoubleSide}),
      timber: std({color:col('#463223')}), door: std({color:col('#6d4b2f')}), iron: std({color:col('#2a2a2c'), roughness:0.6}),
      pane: std({color:col('#27353f'), roughness:0.25}), pot: std({color:col('#a85e3c')})
    };
    return houseMats;
  }
  const HOUSE_LOOK = [
    {stone:[0.70,0.76,0.64], wood:['#77726a','#6a665f','#84807a','#5e5b55'], timber:'#4b4640', door:'#4f463c', roof:['#8f897d','#7f796e','#9c968a','#6f6a61'], moss:0.3},
    {stone:[0.78,0.82,0.73], wood:['#7f786d','#716b61','#8b8479','#655f56'], timber:'#544c45', door:'#5a4d40', roof:['#8f877a','#7e776b','#9c9486','#70695f'], moss:0.22},
    {stone:[0.88,0.90,0.84], wood:['#7c6a57','#6f5e4d','#897663','#645444'], timber:'#4a3e34', door:'#5f4630', roof:['#85715f','#766454','#927d6a','#6a594b'], moss:0.1},
    {stone:[1,1,1],          wood:['#7f5b3d','#724f34','#8c6646','#66462e'], timber:'#463223', door:'#6d4b2f', roof:['#7a5640','#6c4a36','#8a644b','#5f402e'], moss:0},
    {stone:[1.1,1.08,1.03],  wood:['#b08152','#a27446','#bc8d5d','#96693e'], timber:'#6a4a30', door:'#8a5f38', roof:['#96603a','#85522f','#a66d45','#784828'], moss:0}
  ];
  const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
  UNIT_BOX.userData.shared = stoneGeo.userData.shared = crowns.geometry.userData.shared = true;
  const boardMat = new THREE.MeshStandardMaterial({roughness:0.95, metalness:0});
  const condMatCache = {};
  function condMats(cond){
    if(condMatCache[cond]) return condMatCache[cond];
    const M = getHouseMats(), P = HOUSE_LOOK[cond], rnd = mulberry(900+cond);
    const cv = gameCanvas(); cv.width = cv.height = 256;
    const g = cv.getContext('2d');                                // shingles in this age's colours
    g.fillStyle = '#35271d'; g.fillRect(0,0,256,256);
    for(let r=0;r<8;r++) for(let c=-1;c<8;c++){
      const x = c*32+(r%2)*16+(rnd()-.5)*4, hgt = 29+rnd()*3; g.fillStyle = P.roof[(rnd()*P.roof.length)|0];
      g.fillRect(x+1, r*32+1, 30, hgt); if(x+32 > 256) g.fillRect(x+1-256, r*32+1, 30, hgt);
      g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(x+1, r*32+26, 30, 5);
      if(cond <= 2 && rnd() < 0.25){ g.fillStyle = 'rgba(96,120,64,0.35)'; g.fillRect(x+1, r*32+1, 30, 12); }      // green bloom on old shingles
    }
    const rt = gameTile(cv); rt.wrapS = rt.wrapT = THREE.RepeatWrapping; rt.encoding = THREE.sRGBEncoding;
    rt.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const tint = (m, c) => { const o = m.clone(); if(Array.isArray(c)) o.color.setRGB(c[0], c[1], c[2]); else o.color.copy(col(c)); return o; };
    const once = (k, hex) => M[k] || (M[k] = new THREE.MeshStandardMaterial({color:col(hex), roughness:1}));
    return condMatCache[cond] = {
      look:P, wood:P.wood.map(col), stone:tint(M.stone, P.stone), roof:new THREE.MeshStandardMaterial({map:rt, roughness:0.95, metalness:0}),
      timber:tint(M.timber, P.timber), door:tint(M.door, P.door), iron:M.iron, pane:M.pane, pot:M.pot,
      moss:once('moss', '#4d6a2e'), hole:once('hole', '#0d0d0e'), back:once('back', '#2a2019'), earth:once('earth', '#6b5238')
    };
  }
  function buildHouse(cond, seed, kind, sign, extra){
    if(kind === 'garden') return buildGarden(extra.crop, extra.stage, seed, extra.picked, extra.days < 0 ? extra.tend : 1, extra.days);
    if(kind === 'lodge') return lodgeGroup(seed);
    if(kind === 'paddock') return paddockGroup(seed);
    if(kind === 'nyook') return domeGroup(seed);
    if(kind === 'untgarhome') return uhomeGroup(extra);
    const M = condMats(cond), P = M.look, G = new THREE.Group(), L = 7, D = 5, HS = 1.55, top = 3.1, rise = 2.2, rnd = mulberry(seed*7+cond);
    const box = (w, h, d, mat, tileM, swap) => {
      const g = new THREE.BoxGeometry(w, h, d);
      if(tileM){ const uv = g.attributes.uv, dims = [[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];
        for(let f=0;f<6;f++) for(let v=0;v<4;v++){ const i = f*4+v, a = uv.getX(i)*dims[f][0]/tileM, b = uv.getY(i)*dims[f][1]/tileM; if(swap && (f === 2 || f === 3)) uv.setXY(i, b, a); else uv.setXY(i, a, b); } }
      const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
    };
    const put = (m, x, y, z, parent) => { m.position.set(x, y, z); (parent || G).add(m); return m; };
    const blob = (geo, mat, x, y, z, sx, sy, sz, parent) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; m.scale.set(sx, sy, sz); m.rotation.y = rnd()*6; return put(m, x, y, z, parent); };
    const cx = -L/2-0.35, dx = -0.5;                                             // chimney column (left gable), door centre
    G.userData.panes = []; G.userData.chimneyTop = null;

    // Natural stonework: real lumpy stones laid in courses against a wall face. The first course at ground level is
    // a foundation of larger stones that stands proud of the wall.
    const stones = [], pal = STYLES.field.colors;
    const lay = (ax, az, bx, bz, nx, nz, y0, yMax, hFn, skip, small) => {
      const len = Math.hypot(bx-ax, bz-az), tx = (bx-ax)/len, tz = (bz-az)/len, yaw = Math.atan2(-tz, tx);
      let y = y0, c = 0, prev = [];
      while(y < yMax-0.08){
        const big = c === 0 && y0 < 0.05 && !small, ch = big ? 0.44 : (small ? 0.2 : 0.23)+rnd()*0.1, cur = [];
        let sd = -rnd()*0.25;
        while(sd < len-0.05){
          let l = Math.min(big ? 0.62+rnd()*0.5 : (small ? 0.24 : 0.3)+rnd()*0.38, len-sd+0.12);
          if(prev.some(j => Math.abs(j-(sd+l)) < 0.1)) l += 0.16;                 // stagger over the joint below
          cur.push(sd+l);
          const mid = clamp(sd+l/2, 0.05, len-0.05);
          const x = ax+tx*mid, z = az+tz*mid;
          if(y+ch*0.55 <= hFn(mid) && !(skip && skip(x, z, y))){
            const dep = big ? 0.5 : 0.3+rnd()*0.1, proud = big ? 0.2+rnd()*0.06 : 0.05+rnd()*0.07, o = proud-dep*0.3;
            stones.push({x:x+nx*o, y:y+ch/2, z:z+nz*o, yaw:yaw+(rnd()-.5)*0.16, rx:(rnd()-.5)*0.1, sx:l*1.14, sy:ch*1.22, sz:dep,
                         c:pal[(rnd()*pal.length)|0], sh:0.74+rnd()*0.26, moss:rnd() < P.moss*(big ? 1.6 : 1)});
          }
          sd += l;
        }
        prev = cur; y += ch; c++;
      }
    };
    // A four-sided stone structure laid the way a mason would: every course runs level right round it; each corner
    // gets a large quoin whose long side alternates between the two walls it joins, course by course, so the walls
    // are tied into each other; and along each wall no joint sits over a joint in the course below.
    const layRect = (ox, oz, hx, hz, y0, yMax, o) => {
      o = o || {};
      const C = [[-hx,hz],[hx,hz],[hx,-hz],[-hx,-hz]], T = [[1,0],[0,-1],[-1,0],[0,1]], N = [[0,1],[1,0],[0,-1],[-1,0]], LEN = [2*hx, 2*hz, 2*hx, 2*hz];
      const hF = o.hFn || (() => 1e9), small = o.small;
      let y = y0, c = 0, prev = [[],[],[],[]];
      while(y < yMax-0.08){
        const big = c === 0 && o.bigBase, ch = big ? 0.44 : (small ? 0.2 : 0.23)+rnd()*0.1, pr = big ? 0.2 : 0.07;
        const s0 = [0,0,0,0], s1 = [0,0,0,0], cur = [[],[],[],[]];
        for(let k=0;k<4;k++){                                                    // quoins
          const kp = (k+3)%4;
          const ql = Math.min((big ? 0.95 : small ? 0.42 : 0.66)+rnd()*(small ? 0.14 : 0.26), LEN[k]*0.58, LEN[kp]*0.58), qd = (big ? 0.5 : small ? 0.26 : 0.36)+rnd()*0.06;
          const along = (c+k)%2 === 0, a = along ? ql : qd, b = along ? qd : ql;   // a runs along the wall leaving the corner, b back along the wall arriving
          s0[k] = a; s1[kp] = b;
          const r1 = rnd(), r2 = rnd(), r3 = rnd();
          if(y+ch*0.55 > Math.max(hF(k, 0.01), hF(kp, LEN[kp]-0.01))) continue;
          const tw = along ? T[k] : T[kp];
          stones.push({x:ox+C[k][0]+T[k][0]*(a-pr)/2-T[kp][0]*(b-pr)/2, y:y+ch/2, z:oz+C[k][1]+T[k][1]*(a-pr)/2-T[kp][1]*(b-pr)/2,
                       yaw:Math.atan2(-tw[1], tw[0])+(r1-.5)*0.05, rx:0, sx:(ql+pr)*1.05, sy:ch*1.2, sz:(qd+pr)*1.05,
                       c:pal[(r2*pal.length)|0], sh:0.8+r3*0.2, moss:rnd() < P.moss});
        }
        for(let w=0;w<4;w++){                                                    // the wall between its two quoins
          const end = LEN[w]-s1[w], yaw = Math.atan2(-T[w][1], T[w][0]);
          let sd = s0[w]; cur[w].push(sd);
          while(sd < end-0.04){
            let l = big ? 0.62+rnd()*0.5 : (small ? 0.22 : 0.3)+rnd()*0.36;
            const r2 = rnd(), r3 = rnd(), r4 = rnd(), r5 = rnd(), r6 = rnd(), r7 = rnd(), r8 = rnd();
            if(prev[w].some(j => Math.abs(j-(sd+l)) < 0.1)) l += (sd+l+0.16 < end-0.2) ? 0.16 : -0.14;   // break the joint
            if(end-(sd+l) < (small ? 0.16 : 0.22)) l = end-sd;
            l = Math.max(l, 0.12);
            let a0 = sd, a1 = sd+l, cut = false;                                  // trim a stone that would run into an opening
            if(o.gap && o.gap.w === w && y < o.gap.top && a1 > o.gap.a && a0 < o.gap.b){
              cut = true;
              if(a0 < o.gap.a && o.gap.a-a0 >= a1-o.gap.b) a1 = o.gap.a; else if(a1 > o.gap.b) a0 = o.gap.b; else a1 = a0;
            }
            const mid = (a0+a1)/2, x = ox+C[w][0]+T[w][0]*mid, z = oz+C[w][1]+T[w][1]*mid;
            if(a1-a0 >= 0.1 && y+ch*0.55 <= hF(w, mid) && !(o.skip && o.skip(w, x, z, y))){
              const dep = big ? 0.5 : 0.3+r2*0.1, proud = big ? 0.2+r3*0.06 : 0.05+r3*0.07, off = proud-dep*0.3;
              stones.push({x:x+N[w][0]*off, y:y+ch/2, z:z+N[w][1]*off, yaw:yaw+(cut ? 0 : (r4-.5)*0.14), rx:(r5-.5)*0.1, sx:(a1-a0)*(cut ? 0.98 : 1.12), sy:ch*1.22, sz:dep,
                           c:pal[(r6*pal.length)|0], sh:0.74+r7*0.26, moss:r8 < P.moss*(big ? 1.6 : 1)});
            }
            sd += l; cur[w].push(sd);
          }
        }
        prev = cur; y += ch; c++;
      }
    };
    const boards = [];                                                           // vertical cladding boards
    const clad = (ax, az, bx, bz, nx, nz, y0, topFn, skip) => {
      const len = Math.hypot(bx-ax, bz-az), tx = (bx-ax)/len, tz = (bz-az)/len, yaw = Math.atan2(-tz, tx);
      const miss = cond === 1 ? 0.14 : cond === 2 ? 0.03 : 0;
      let sd = 0;
      while(sd < len-0.02){
        const w = Math.min(0.19+rnd()*0.07, len-sd), mid = sd+w/2, x = ax+tx*mid, z = az+tz*mid, y1 = topFn(mid);
        const drawIt = rnd() >= miss, c = M.wood[(rnd()*M.wood.length)|0], sh = 0.82+rnd()*0.3, drop = rnd()*0.05, lean = (rnd()-.5)*(cond <= 2 ? 0.05 : 0.016);
        const part = (a, b) => { if(b-a > 0.12 && drawIt) boards.push({x:x+nx*0.03, z:z+nz*0.03, yaw, w:w-0.012, y0:a, y1:b, lean, c, sh}); };
        const gap = skip && skip(x, z);                                           // [bottom, top] of an opening to leave clear
        if(gap){ part(y0-drop, gap[0]); part(gap[1], y1); } else part(y0-drop, y1);
        sd += w;
      }
    };
    const flush = () => {
      const d = new THREE.Object3D(), t = new THREE.Color();
      if(stones.length){
        const m = new THREE.InstancedMesh(stoneGeo, stoneMat, stones.length);
        stones.forEach((q, i) => {
          d.position.set(q.x, q.y, q.z); d.rotation.set(q.rx, q.yaw, 0, 'YXZ'); d.scale.set(q.sx, q.sy, q.sz); d.updateMatrix(); m.setMatrixAt(i, d.matrix);
          t.copy(q.c).multiplyScalar(q.sh); t.r *= P.stone[0]; t.g *= P.stone[1]; t.b *= P.stone[2]; if(q.moss) t.lerp(MOSS, 0.5); m.setColorAt(i, t);
        });
        m.castShadow = m.receiveShadow = true; G.add(m);
      }
      if(boards.length){
        const m = new THREE.InstancedMesh(UNIT_BOX, boardMat, boards.length);
        boards.forEach((q, i) => {
          d.position.set(q.x, (q.y0+q.y1)/2, q.z); d.rotation.set(0, q.yaw, q.lean, 'YXZ'); d.scale.set(q.w, q.y1-q.y0, 0.05); d.updateMatrix(); m.setMatrixAt(i, d.matrix);
          t.copy(q.c).multiplyScalar(q.sh); m.setColorAt(i, t);
        });
        m.castShadow = m.receiveShadow = true; G.add(m);
      }
    };
    // A painted wooden sign hung over the street. From a wall: an arm reaches out over the door with a crossbar at its
    // end. On a post: a signpost stands in front with an arm. Either way the board hangs facing the street.
    const hangSign = (x, armY, z, post) => {
      const txt = (sign || '').trim(); if(!txt || cond === 0) return;
      const own = G.userData.own = G.userData.own || [];
      let bz = z;
      if(post){ put(box(0.15, armY+0.25, 0.15, M.timber), x-0.78, (armY+0.25)/2, z); put(box(1.6, 0.09, 0.09, M.timber), x-0.05, armY, z); put(box(0.06, 0.06, 0.7, M.timber), x-0.5, armY-0.28, z).rotation.set(Math.PI/2, 0, 0.8); }
      else { bz = z+1.42; put(box(0.09, 0.09, 1.5, M.timber), x, armY, z+0.72); put(box(0.06, 0.06, 1.0, M.timber), x, armY-0.34, z+0.4).rotation.x = 0.78; put(box(1.16, 0.07, 0.07, M.timber), x, armY-0.04, bz); }
        const cv = gameCanvas(); cv.width = 512; cv.height = 288;
        const c2 = cv.getContext('2d'), worn = cond <= 2;
        c2.fillStyle = worn ? '#6f6253' : '#7a5330'; c2.fillRect(0, 0, 512, 288);
        for(let i=0;i<5;i++){ c2.fillStyle = 'rgba(0,0,0,'+(0.05+rnd()*0.1)+')'; c2.fillRect(0, i*58+rnd()*6, 512, 2.5); }                     // plank lines
        c2.strokeStyle = worn ? '#3c3229' : '#2f1f12'; c2.lineWidth = 14; c2.strokeRect(11, 11, 490, 266);
        c2.strokeStyle = worn ? '#b9ad8f' : '#e8cf8a'; c2.lineWidth = 3; c2.strokeRect(24, 24, 464, 240);
        const words = txt.split(/\s+/); let lines = [txt];
        if(words.length > 1 && txt.length > 11){ let best = 1, bd = 1e9; for(let i=1;i<words.length;i++){ const d = Math.abs(words.slice(0,i).join(' ').length-words.slice(i).join(' ').length); if(d < bd){ bd = d; best = i; } } lines = [words.slice(0,best).join(' '), words.slice(best).join(' ')]; }
        let fs = lines.length > 1 ? 92 : 128;
        c2.textAlign = 'center'; c2.textBaseline = 'middle';
        do { c2.font = '700 '+fs+'px Georgia, "Times New Roman", serif'; fs -= 4; } while(fs > 20 && lines.some(l => c2.measureText(l).width > 430));
        c2.fillStyle = worn ? '#cfc4a6' : '#f3dea0';
        lines.forEach((l, i) => c2.fillText(l, 256, 144+(i-(lines.length-1)/2)*(fs+14)));
        const tx = gameTile(cv); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        const face = new THREE.MeshStandardMaterial({map:tx, roughness:0.9}); own.push(tx, face);
        const SG = new THREE.Group(); SG.position.set(x, armY-0.06, bz); G.add(SG);
        const board = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.56, 0.05), [M.timber, M.timber, M.timber, M.timber, face, face]); board.castShadow = true; put(board, 0, -0.46, 0, SG);
        for(const o of [-0.4, 0.4]) put(box(0.02, 0.2, 0.02, M.iron), o, -0.09, 0, SG);
        if(cond === 1){ SG.rotation.z = 0.45; SG.position.y -= 0.1; }            // derelict: hanging by one chain
        G.userData.sign = SG;
    };
    // ---- the croft: a long, low, single-storey stone house under a sod roof, after the old cottages of the Scottish
    // coast. Thick stone walls with stone gables, one door and one small window in the front, turf held down by
    // ropes weighted with stones, and a squat chimney on one gable.
    const buildCroft = small => {                                               // small: a squarer cottage about two thirds the floor area
      const CL = small ? 5.5 : 9, CD = small ? 5.0 : 4.6, WH = 1.7, cr = small ? 1.3 : 1.25, hx = CL/2, hz = CD/2, door = {x:small ? -0.95 : -1.2, w:0.95, h:1.5}, winX = small ? 1.25 : 1.9;
      const gableH = (w, sd) => (w === 1 || w === 3) ? WH+cr*(1-Math.abs(sd-hz)/hz) : WH;
      const doorGap = {w:0, a:door.x+hx-door.w/2-0.08, b:door.x+hx+door.w/2+0.08, top:door.h};
      const bigStone = (x, y, z, sx, sy, sz) => stones.push({x, y, z, yaw:0, rx:0, sx, sy, sz, c:pal[(rnd()*pal.length)|0], sh:0.86+rnd()*0.1, moss:false});
      put(box(CL+0.3, 1.8, CD+0.3, M.stone, 2), 0, -0.9, 0);                     // footing below ground
      if(cond === 0){                                                            // ruin: the walls stand to uneven heights, the roof is long gone
        put(box(CL-0.9, 0.06, CD-0.9, M.earth), 0, 0.03, 0);
        const hs = [0,1,2,3].map(w => { const n = Math.round((w%2 ? CD : CL)/0.8); return Array.from({length:n}, (_, i) =>
          (i === 0 || i === n-1) ? 1.1+rnd()*0.7 : Math.max(0.3, (w%2 ? 2.3 : 1.7)*(0.3+0.7*Math.abs(Math.sin(i*1.7+w*2+seed)))*(0.7+rnd()*0.4))); });
        const hf = (w, sd) => { const a = hs[w], len = w%2 ? CD : CL; return Math.min(a[clamp(Math.floor(sd/len*a.length), 0, a.length-1)], gableH(w, sd)); };
        layRect(0, 0, hx, hz, 0, 3.1, {bigBase:true, hFn:hf, gap:doorGap});
        layRect(0, 0, hx-0.5, hz-0.5, 0, 3.1, {hFn:(w, sd) => hf(w, sd+0.5), gap:{w:0, a:doorGap.a-0.5, b:doorGap.b-0.5, top:door.h}});      // inner skin
        for(let i=0;i<14;i++){ const q = 0.25+rnd()*0.4; stones.push({x:(rnd()-.5)*(CL+2), y:q*0.3, z:(rnd()-.5)*(CD+2.4), yaw:rnd()*6, rx:(rnd()-.5)*0.6, sx:q*1.3, sy:q*0.8, sz:q, c:pal[(rnd()*pal.length)|0], sh:0.75+rnd()*0.25, moss:rnd() < 0.3}); }
        for(let i=0;i<2;i++){ const b = put(box(0.15, 0.15, 2.4+rnd()*1.4, M.timber), (rnd()-.5)*5, 0.13+i*0.05, (rnd()-.5)*2); b.rotation.set((rnd()-.5)*0.2, rnd()*3, 0); }
        flush(); return G;
      }
      put(box(CL-0.25, WH, CD-0.25, M.stone, 2), 0, WH/2, 0);                    // core behind the stones
      for(const sx of [1,-1]){                                                   // backing inside the stone gables
        const tg = new THREE.BufferGeometry(), gx = sx*(hx-0.16);
        tg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([gx,WH,-hz+0.1, gx,WH,hz-0.1, gx,WH+cr-0.05,0]), 3)); tg.computeVertexNormals();
        const tri = new THREE.Mesh(tg, M.back); tri.material.side = THREE.DoubleSide; tri.castShadow = tri.receiveShadow = true; G.add(tri);
      }
      layRect(0, 0, hx, hz, 0, WH+cr+0.05, {bigBase:true, hFn:gableH, gap:doorGap, skip:(w, x, z, y) => w === 0 && Math.abs(x-winX) < 0.44 && y > 0.72 && y < 1.36});
      bigStone(door.x, door.h+0.13, hz+0.03, door.w+0.62, 0.3, 0.55);            // lintel stones over the door and the window
      bigStone(winX, 1.48, hz+0.03, 1.2, 0.26, 0.5); bigStone(winX, 0.7, hz+0.06, 1.0, 0.16, 0.5);
      put(box(door.w, door.h, 0.08, cond === 1 ? M.hole : M.door), door.x, door.h/2, hz-0.03);
      if(cond !== 1){ for(const o of [-0.24, 0, 0.24]) put(box(0.02, door.h-0.06, 0.09, M.timber), door.x+o, door.h/2, hz-0.025); put(box(0.06, 0.06, 0.08, M.iron), door.x+0.33, 0.8, hz+0.02); }
      bigStone(door.x, 0.06, hz+0.4, 1.4, 0.2, 0.6);                             // doorstep
      const pane = put(box(0.7, 0.62, 0.08, cond === 1 ? M.hole : M.pane), winX, 1.08, hz-0.06);
      if(cond >= 2){ G.userData.panes.push(pane); put(box(0.05, 0.62, 0.1, M.timber), winX, 1.08, hz-0.05); put(box(0.7, 0.05, 0.1, M.timber), winX, 1.08, hz-0.05); }
      const sodHex = ['#7d8a4e', '#8a8650', '#74873f', '#64853c', '#5a8f3a'][cond];        // turf yellows as the roof ages
      const sod = M.sod || (M.sod = new THREE.MeshStandardMaterial({color:col(sodHex), roughness:1})), sod2 = M.sod2 || (M.sod2 = new THREE.MeshStandardMaterial({color:col(sodHex).multiplyScalar(0.8), roughness:1}));
      const a = Math.atan2(cr, hz), S = (hz+0.2)/Math.cos(a), RW = CL+0.3, SEG = small ? 4 : 6, ROPES = small ? 3 : 5, SODS = small ? 6 : 9;
      for(const sz of [1,-1]){
        const R = new THREE.Group(); R.position.set(0, WH+cr, 0); R.rotation.x = sz*a; G.add(R);
        for(let i=0;i<SEG;i++){
          if(cond === 1 && rnd() < 0.3){ put(box(0.12, 0.12, S, M.timber), -RW/2+(i+0.5)*RW/SEG, 0.0, sz*S/2, R); continue; }     // derelict: stretches of turf fallen in
          const x = -RW/2+(i+0.5)*RW/SEG, dip = (rnd()-.5)*(cond <= 2 ? 0.07 : 0.03);
          put(box(RW/SEG+0.01, 0.1, S, M.earth), x, 0.04+dip, sz*S/2, R);
          const t = put(box(RW/SEG+0.03, 0.2, S+0.08, sod), x, 0.18+dip, sz*S/2, R); t.rotation.z = (rnd()-.5)*0.02;
          for(let k=0;k<6;k++) blob(crowns.geometry, rnd() < 0.5 ? sod : sod2, x+(rnd()-.5)*RW/SEG*1.1, 0.28+dip, sz*S*(0.06+rnd()*0.9), 0.6+rnd()*0.7, 0.13+rnd()*0.1, 0.5+rnd()*0.6, R);   // lumpy turf
        }
        for(let i=0;i<ROPES;i++){                                                // ropes over the turf, each weighted with a stone at the eave
          const x = -RW/2+0.7+i*(RW-1.4)/(ROPES-1);
          put(box(0.035, 0.03, S+0.1, M.back), x, 0.31, sz*S/2, R);
          stones.push({x, y:WH+cr-Math.sin(a)*(S+0.1)-0.16, z:sz*(Math.cos(a)*(S+0.1)+0.05), yaw:rnd()*6, rx:0, sx:0.26, sy:0.22, sz:0.24, c:pal[(rnd()*pal.length)|0], sh:0.8, moss:false});
        }
      }
      for(let i=0;i<SODS;i++) blob(crowns.geometry, i%2 ? sod : sod2, -RW/2+0.55+i*(RW-1.1)/(SODS-1), WH+cr+0.22, (rnd()-.5)*0.1, 1.15, 0.34, 0.75);      // sods laid along the ridge
      const chx = -hx+0.55, cy0 = WH+cr-0.45, cyTop = WH+cr+0.9;                   // squat chimney on the left gable
      put(box(0.58, cyTop-cy0, 0.58, M.stone, 2), chx, (cy0+cyTop)/2, 0);
      layRect(chx, 0, 0.38, 0.38, cy0, cyTop, {small:true});
      if(cond >= 2){ const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 0.34, 8), M.pot); pot.castShadow = true; put(pot, chx, cyTop+0.2, 0); G.userData.chimneyTop = new THREE.Vector3(chx, cyTop+0.45, 0); }
      if(cond <= 2) for(let i=0;i<(cond === 1 ? 12 : 6);i++){
        const side = (rnd()*4)|0, t = rnd()-.5, x = side < 2 ? t*CL : (side === 2 ? 1 : -1)*(hx+0.12), z = side < 2 ? (side ? 1 : -1)*(hz+0.12) : t*CD;
        blob(crowns.geometry, M.moss, x, 0.1+rnd()*(cond === 1 ? 0.7 : 0.3), z, 0.3+rnd()*0.4, 0.22+rnd()*0.3, 0.3+rnd()*0.4);
      }
      flush(); return G;
    };
    // ---- the shop: a plain single-storey merchant's building, gable end to the street. Shop in the front (a wide
    // door between two open shop windows with fold-down counters and propped awnings), living quarters behind with
    // their own door in the rear wall. Low stone foundation, boarded walls, shingle roof, and an optional hanging sign.
    const buildShop = () => {
      const W = 5.6, Dp = 9, hx = W/2, hz = Dp/2, FH = 0.58, tp = 2.7, sr = 1.9;
      put(box(W+0.3, 1.8, Dp+0.3, M.stone, 2), 0, -0.9, 0);                      // footing below ground
      if(cond === 0){                                                            // ruin: the foundation, a few posts, fallen timber
        put(box(W-0.7, 0.06, Dp-0.7, M.earth), 0, 0.03, 0);
        layRect(0, 0, hx, hz, 0, FH+0.04, {bigBase:true, hFn:(w, sd) => 0.18+0.5*Math.abs(Math.sin(sd*1.3+w*2+seed))});
        for(const c of [[-1,1],[1,1],[1,-1],[-1,-1],[0,-1]]) if(rnd() < 0.7){ const p = put(box(0.2, 0.9+rnd()*1.6, 0.2, M.timber), c[0]*(hx-0.1), 0.9, c[1]*(hz-0.1)); p.rotation.set((rnd()-.5)*0.2, 0, (rnd()-.5)*0.2); }
        for(let i=0;i<5;i++){ const b = put(box(0.15, 0.15, 2.2+rnd()*2.2, M.timber), (rnd()-.5)*3.6, 0.14+i*0.04, (rnd()-.5)*6); b.rotation.set((rnd()-.5)*0.2, rnd()*3, 0); }
        for(let i=0;i<8;i++){ const q = 0.22+rnd()*0.3; stones.push({x:(rnd()-.5)*(W+1.6), y:q*0.3, z:(rnd()-.5)*(Dp+1.6), yaw:rnd()*6, rx:(rnd()-.5)*0.6, sx:q*1.3, sy:q*0.8, sz:q, c:pal[(rnd()*pal.length)|0], sh:0.8, moss:rnd() < 0.3}); }
        flush(); return G;
      }
      const dF = {x:0, w:1.1, h:2.0}, dR = {x:0.9, w:0.9, h:1.95}, SW = 1.75;       // front door, rear house door, shop-window centres
      put(box(W-0.2, FH, Dp-0.2, M.stone, 2), 0, FH/2, 0);                       // core of the foundation
      put(box(W-0.12, tp-FH, Dp-0.12, M.back), 0, (tp+FH)/2, 0);                 // dark backing behind the boards
      layRect(0, 0, hx, hz, 0, FH+0.04, {bigBase:true, gap:{w:0, a:dF.x+hx-0.7, b:dF.x+hx+0.7, top:9}, skip:(w, x) => w === 2 && Math.abs(x-dR.x) < 0.62});
      const gab = sd => tp+sr*(1-Math.abs(sd-hx)/hx)-0.02, y0 = FH-0.04;
      clad(-hx, hz, hx, hz, 0, 1, y0, gab, x => Math.abs(x-dF.x) < dF.w/2+0.02 ? [0, dF.h] : Math.abs(Math.abs(x)-SW) < 0.67 ? [1.0, 2.0] : null);
      clad(hx, -hz, -hx, -hz, 0, -1, y0, gab, x => Math.abs(x-dR.x) < dR.w/2+0.02 ? [0, dR.h] : Math.abs(x+1.2) < 0.37 ? [1.1, 1.9] : null);
      clad(hx, hz, hx, -hz, 1, 0, y0, () => tp, (x, z) => Math.abs(z+2.4) < 0.42 ? [1.1, 1.9] : null);
      clad(-hx, -hz, -hx, hz, -1, 0, y0, () => tp, (x, z) => Math.abs(z-0.9) < 0.42 ? [1.1, 1.9] : null);
      for(const sz of [1,-1]){
        const tg = new THREE.BufferGeometry(), gz = sz*(hz-0.04);
        tg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-hx,tp,gz, hx,tp,gz, 0,tp+sr,gz]), 3)); tg.computeVertexNormals();
        const tri = new THREE.Mesh(tg, M.back); tri.material.side = THREE.DoubleSide; tri.castShadow = tri.receiveShadow = true; G.add(tri);
        for(const sx of [1,-1]) put(box(0.2, tp-FH+0.08, 0.2, M.timber), sx*(hx+0.01), (tp+FH)/2, sz*(hz+0.01)).rotation.y = (rnd()-.5)*0.04;      // corner posts
        put(box(W+0.2, 0.14, 0.14, M.timber), 0, FH+0.02, sz*(hz+0.04));                                                                         // sill beams
      }
      for(const sx of [1,-1]) put(box(0.14, 0.14, Dp+0.2, M.timber), sx*(hx+0.04), FH+0.02, 0);
      const a = Math.atan2(sr, hx), S = (hx+0.4)/Math.cos(a), RL = Dp+0.9, zc = 0.15, ROWS = 7;     // roof: ridge runs front to back, overhanging the shop front
      for(const sx of [1,-1]){
        const R = new THREE.Group(); R.position.set(0, tp+sr, zc); R.rotation.z = -sx*a; G.add(R);
        if(cond === 1) for(let i=0;i<7;i++) put(box(S, 0.12, 0.12, M.timber), sx*S/2, -0.03, -RL/2+(i+0.5)*RL/7, R);
        for(let k=0;k<ROWS;k++){
          const xc = sx*S*(k+0.5)/ROWS, sag = cond <= 2 ? (rnd()-.5)*0.03 : 0;
          if(cond === 1){ for(let i=0;i<7;i++) if(rnd() > 0.27) put(box(S/ROWS+0.12, 0.07, RL/7+0.02, M.roof, 1.6, true), xc, 0.1+rnd()*0.03, -RL/2+(i+0.5)*RL/7, R).rotation.z = sx*0.07; }
          else { const st = put(box(S/ROWS+0.12, 0.07, RL+(rnd()-.5)*0.16, M.roof, 1.6, true), xc, 0.1+sag, (rnd()-.5)*0.06, R); st.rotation.z = sx*0.07; }
        }
        const mossN = cond === 2 ? 5 : cond === 1 ? 6 : 0;
        for(let i=0;i<mossN;i++) blob(crowns.geometry, M.moss, sx*S*(0.25+rnd()*0.7), 0.2, (rnd()-.5)*(RL-1), 0.3+rnd()*0.3, 0.07, 0.35+rnd()*0.4, R);
      }
      put(box(0.3, 0.16, RL+0.06, M.timber), 0, tp+sr+0.13, zc);                 // ridge
      const chx = -hx-0.32, chz = -2.6, chTop = tp+1.75;                         // chimney on the side wall, serving the living quarters
      put(box(0.8, chTop+0.3, 0.86, M.stone, 2), chx, (chTop-0.3)/2, chz);
      layRect(chx, chz, 0.48, 0.52, 0, chTop, {bigBase:true});
      if(cond >= 2){ const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.38, 8), M.pot); pot.castShadow = true; put(pot, chx, chTop+0.22, chz); G.userData.chimneyTop = new THREE.Vector3(chx, chTop+0.5, chz); }
      const doorAt = (d, z, face) => {                                           // a plank door in its frame, on the front (+1) or rear (-1) wall
        const g = new THREE.Group(); g.position.set(d.x, 0, z); g.rotation.y = face > 0 ? 0 : Math.PI; G.add(g);
        if(cond === 1){ put(box(d.w, d.h, 0.06, M.hole), 0, d.h/2, 0.03, g); const hg = new THREE.Group(); hg.position.set(-d.w/2, 0, 0.12); hg.rotation.set(0.05, -1.0, 0); g.add(hg); put(box(d.w, d.h-0.06, 0.08, M.door), d.w/2, d.h/2, 0, hg); }
        else { put(box(d.w, d.h, 0.1, M.door), 0, d.h/2, 0.1, g); for(const o of [-0.26, 0, 0.26]) put(box(0.02, d.h-0.06, 0.11, M.timber), o*d.w, d.h/2, 0.105, g);
          for(const y of [0.45, 1.5]) put(box(d.w-0.08, 0.07, 0.12, M.iron), 0, y, 0.11, g); put(box(0.07, 0.07, 0.1, M.iron), d.w*0.34, 1.0, 0.17, g); }
        put(box(d.w+0.36, 0.17, 0.26, M.timber), 0, d.h+0.05, 0.1, g);
        for(const o of [-1, 1]) put(box(0.17, d.h, 0.26, M.timber), o*(d.w/2+0.09), d.h/2, 0.1, g);
        const sp = new THREE.Vector3(0, 0, 0.5).applyAxisAngle(new THREE.Vector3(0,1,0), g.rotation.y);
        stones.push({x:d.x+sp.x, y:0.07, z:z+sp.z, yaw:0, rx:0, sx:d.w+0.55, sy:0.24, sz:0.7, c:pal[1], sh:0.9, moss:false});      // doorstep
      };
      doorAt(dF, hz, 1); doorAt(dR, -hz, -1);
      const keepShutter = [0, 0.4, 0.85, 1, 1][cond];
      const winAt = (x, y, z, rot, w, h) => {                                    // a small shuttered house window
        const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rot; G.add(g);
        const pane = put(box(w, h, 0.06, cond === 1 ? M.hole : M.pane), 0, 0, 0, g); if(cond >= 2) G.userData.panes.push(pane);
        for(const sy of [1,-1]) put(box(w+0.2, 0.1, 0.14, M.timber), 0, sy*(h/2+0.05), 0.04, g);
        for(const sx of [1,-1]) put(box(0.1, h, 0.14, M.timber), sx*(w/2+0.05), 0, 0.04, g);
        if(cond >= 2){ put(box(0.05, h, 0.08, M.timber), 0, 0, 0.04, g); put(box(w, 0.05, 0.08, M.timber), 0, 0, 0.04, g); }
        for(const sx of [1,-1]) if(rnd() < keepShutter){ const sh = put(box(w*0.42, h, 0.05, M.door), sx*(w/2+0.12+w*0.21), 0, 0.075, g); if(cond <= 2 && rnd() < 0.5){ sh.rotation.z = sx*(0.08+rnd()*0.2); sh.position.y -= 0.08; } }
      };
      winAt(-1.2, 1.5, -hz, Math.PI, 0.7, 0.8); winAt(hx, 1.5, -2.4, Math.PI/2, 0.8, 0.8); winAt(-hx, 1.5, 0.9, -Math.PI/2, 0.8, 0.8);
      const goods = M.goods || (M.goods = ['#c9a86a', '#8d5a34', '#b8562f', '#d9cfae', '#7a8f4a'].map(c => new THREE.MeshStandardMaterial({color:col(c), roughness:0.95})));
      for(const sx of [1,-1]){                                                   // the two shop windows
        const x = sx*SW, g = new THREE.Group(); g.position.set(x, 0, hz); G.add(g);
        put(box(1.3, 1.0, 0.06, M.hole), 0, 1.5, 0.0, g);                        // open to the dim shop inside
        for(const sy of [0.97, 2.05]) put(box(1.52, 0.1, 0.16, M.timber), 0, sy, 0.05, g);
        for(const o of [-1, 1]) put(box(0.1, 1.0, 0.16, M.timber), o*0.71, 1.5, 0.05, g);
        if(cond === 1){ const c = put(box(1.5, 0.06, 0.5, M.door), 0, 0.72, 0.2, g); c.rotation.set(1.1, 0, (rnd()-.5)*0.2); continue; }      // counter fallen
        put(box(1.5, 0.06, 0.52, M.door), 0, 1.0, 0.3, g);                       // fold-down counter on its brackets
        for(const o of [-1, 1]) put(box(0.06, 0.36, 0.06, M.timber), o*0.62, 0.84, 0.22, g).rotation.x = -0.75;
        const aw = put(box(1.5, 0.05, 0.72, M.door), 0, 2.22, 0.36, g); aw.rotation.x = 0.38;                                                  // shutter propped open as an awning
        for(const o of [-1, 1]) put(box(0.045, 1.08, 0.045, M.timber), o*0.68, 1.55, 0.53, g);
        if(cond >= 2) for(let i=0;i<3;i++){                                      // wares set out on the counter
          const gx = -0.5+i*0.5+(rnd()-.5)*0.1, pick = (rnd()*4)|0, gm = goods[(rnd()*goods.length)|0];
          if(pick === 0) put(box(0.3, 0.22, 0.28, goods[1]), gx, 1.14, 0.3, g).rotation.y = (rnd()-.5)*0.5;
          else if(pick === 1) blob(crowns.geometry, goods[0], gx, 1.17, 0.3, 0.34, 0.3, 0.3, g);
          else if(pick === 2){ const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.26, 8), gm); p.castShadow = true; put(p, gx, 1.16, 0.3, g); }
          else for(let k=0;k<3;k++) blob(crowns.geometry, gm, gx+(k-1)*0.11, 1.09, 0.3+(k%2)*0.1, 0.16, 0.14, 0.16, g);
        }
      }
      if(cond >= 2){                                                             // a barrel by the door and crates down the side
        const br = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.24, 0.78, 10), goods[1]); br.castShadow = br.receiveShadow = true; put(br, -0.86, 0.39, hz+0.42);
        for(const y of [0.2, 0.58]){ const hoop = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.285, 0.05, 10), M.iron); put(hoop, -0.86, y, hz+0.42); }
        put(box(0.6, 0.5, 0.55, goods[0]), hx+0.45, 0.25, 2.6).rotation.y = 0.2; put(box(0.5, 0.42, 0.5, goods[1]), hx+0.42, 0.71, 2.55).rotation.y = -0.3;
      }
      hangSign(0, 2.98, hz, false);
      if(cond <= 2) for(let i=0;i<(cond === 1 ? 12 : 6);i++){
        const side = (rnd()*4)|0, t = rnd()-.5, x = side < 2 ? t*W : (side === 2 ? 1 : -1)*(hx+0.12), z = side < 2 ? (side ? 1 : -1)*(hz+0.12) : t*Dp;
        blob(crowns.geometry, M.moss, x, 0.1+rnd()*(cond === 1 ? 0.7 : 0.3), z, 0.3+rnd()*0.4, 0.22+rnd()*0.3, 0.3+rnd()*0.4);
      }
      flush(); return G;
    };
    // ---- the smithy: a stone forge building with an open-fronted working bay (hearth, bellows, anvil, quench
    // barrel, bench), a big forge chimney on one gable and a second chimney on the back wall, and a lean-to charcoal
    // shed built against the other gable.
    const buildSmithy = () => {
      const W = 6.4, Dp = 6, hx = W/2, hz = Dp/2, tp = 2.5, sr = 1.9, BAY = 2.3, HM = getHouseMats(), tops = G.userData.chimneyTops = [];
      const coal = HM.coal || (HM.coal = new THREE.MeshStandardMaterial({color:col('#1b1a19'), roughness:1, flatShading:true}));
      const glow = HM.glow || (HM.glow = new THREE.MeshBasicMaterial({color:new THREE.Color(1.5, 0.34, 0.05)}));
      const sack = HM.sack || (HM.sack = new THREE.MeshStandardMaterial({color:col('#b89f6c'), roughness:1}));
      const frontGap = {w:0, a:hx-2.2, b:hx+2.2, top:9};
      const chim = (x, z, hw, hd, yTop) => {
        put(box(hw*2-0.24, yTop+0.3, hd*2-0.24, M.stone, 2), x, (yTop-0.3)/2, z);
        layRect(x, z, hw, hd, 0, yTop, {bigBase:true});
        if(cond >= 1) put(box(hw*2+0.1, 0.12, hd*2+0.1, M.stone, 2), x, yTop+0.05, z);
        if(cond >= 2){ const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.4, 8), M.pot); pot.castShadow = true; put(pot, x, yTop+0.3, z); tops.push(new THREE.Vector3(x, yTop+0.6, z)); }
      };
      put(box(W+0.3, 1.8, Dp+0.3, M.stone, 2), 0, -0.9, 0);                      // footing below ground
      const anvil = (x, z, iron) => {
        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.3, 0.56, 9), M.door); st.castShadow = st.receiveShadow = true; put(st, x, 0.28, z);
        put(box(0.46, 0.1, 0.22, iron), x, 0.61, z); put(box(0.2, 0.14, 0.14, iron), x, 0.73, z); put(box(0.6, 0.14, 0.2, iron), x-0.03, 0.87, z);
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.3, 8), iron); horn.rotation.z = -Math.PI/2; horn.castShadow = true; put(horn, x+0.42, 0.88, z);
      };
      if(cond === 0){                                                            // ruin: broken stone walls, two chimney stumps, the anvil left behind
        put(box(W-0.9, 0.06, Dp-0.9, M.earth), 0, 0.03, 0);
        const hs = [0,1,2,3].map(w => { const n = Math.round((w%2 ? Dp : W)/0.8); return Array.from({length:n}, (_, i) => (i === 0 || i === n-1) ? 1.3+rnd()*0.9 : Math.max(0.3, tp*(0.3+0.7*Math.abs(Math.sin(i*1.7+w*2+seed)))*(0.7+rnd()*0.4))); });
        const hf = (w, sd) => { const a = hs[w], len = w%2 ? Dp : W; return Math.min(tp, a[clamp(Math.floor(sd/len*a.length), 0, a.length-1)]); };
        layRect(0, 0, hx, hz, 0, tp, {bigBase:true, hFn:hf, gap:frontGap});
        layRect(0, 0, hx-0.5, hz-0.5, 0, tp, {hFn:(w, sd) => hf(w, sd+0.5), gap:{w:0, a:frontGap.a-0.5, b:frontGap.b-0.5, top:9}});
        chim(-hx-0.42, -0.3, 0.6, 0.65, 2.6+rnd()*1.2); chim(1.6, -hz-0.38, 0.45, 0.45, 1.8+rnd()*1.2);
        anvil(0.5, hz-0.9, M.iron);
        for(let i=0;i<14;i++){ const q = 0.25+rnd()*0.4; stones.push({x:(rnd()-.5)*(W+2), y:q*0.3, z:(rnd()-.5)*(Dp+2), yaw:rnd()*6, rx:(rnd()-.5)*0.6, sx:q*1.3, sy:q*0.8, sz:q, c:pal[(rnd()*pal.length)|0], sh:0.75+rnd()*0.25, moss:rnd() < 0.3}); }
        for(let i=0;i<4;i++){ const b = put(box(0.16, 0.16, 2.2+rnd()*2, M.timber), (rnd()-.5)*4, 0.14+i*0.05, (rnd()-.5)*3); b.rotation.set((rnd()-.5)*0.2, rnd()*3, 0); }
        flush(); return G;
      }
      put(box(W-0.2, tp, Dp-BAY-0.1, M.stone, 2), 0, tp/2, -hz+(Dp-BAY)/2);      // solid rear of the building; the front bay is open
      for(const sx of [1,-1]) put(box(0.24, tp, BAY+0.1, M.stone, 2), sx*(hx-0.26), tp/2, hz-BAY/2);
      put(box(W-0.5, 0.05, BAY+0.3, M.earth), 0, 0.03, hz-BAY/2+0.15);           // trodden earth floor
      put(box(W-0.3, 0.06, BAY, M.back), 0, tp-0.02, hz-BAY/2);                  // dark under the roof
      layRect(0, 0, hx, hz, 0, tp-0.16, {bigBase:true, gap:frontGap});            // stop short of the eaves so no stone pokes through the roof
      for(const sx of [1,-1]){ put(box(0.26, 2.2, 0.26, M.timber), sx*2.2, 1.1, hz-0.04); put(box(0.14, 0.14, 0.8, M.timber), sx*1.92, 1.95, hz-0.04).rotation.set(0, Math.PI/2, sx*0.78); }
      put(box(4.95, 0.34, 0.32, M.timber), 0, 2.36, hz-0.04);                    // heavy lintel beam over the open front
      for(const sz of [1,-1]) put(box(W+0.2, 0.14, 0.16, M.timber), 0, tp+0.02, sz*(hz+0.02));
      for(const sx of [1,-1]){                                                   // boarded gables
        clad(sx*hx, sx*hz, sx*hx, -sx*hz, sx, 0, tp-0.04, sd => tp+sr*(1-Math.abs(sd-hz)/hz)-0.02, null);
        const tg = new THREE.BufferGeometry(), gx = sx*(hx-0.04);
        tg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([gx,tp,-hz, gx,tp,hz, gx,tp+sr,0]), 3)); tg.computeVertexNormals();
        const tri = new THREE.Mesh(tg, M.back); tri.material.side = THREE.DoubleSide; tri.castShadow = tri.receiveShadow = true; G.add(tri);
      }
      const a = Math.atan2(sr, hz), S = (hz+0.45)/Math.cos(a), RW = W+0.9, ROWS = 8;   // main roof
      for(const sz of [1,-1]){
        const R = new THREE.Group(); R.position.set(0, tp+sr, 0); R.rotation.x = sz*a; G.add(R);
        if(cond === 1) for(let i=0;i<6;i++) put(box(0.12, 0.12, S, M.timber), -RW/2+(i+0.5)*RW/6, -0.03, sz*S/2, R);
        for(let k=0;k<ROWS;k++){
          const zc = sz*S*(k+0.5)/ROWS, sag = cond <= 2 ? (rnd()-.5)*0.03 : 0;
          if(cond === 1){ for(let i=0;i<6;i++) if(rnd() > 0.27) put(box(RW/6+0.02, 0.07, S/ROWS+0.12, M.roof, 1.6), -RW/2+(i+0.5)*RW/6, 0.1+rnd()*0.03, zc, R).rotation.x = -sz*0.07; }
          else put(box(RW+(rnd()-.5)*0.16, 0.07, S/ROWS+0.12, M.roof, 1.6), (rnd()-.5)*0.06, 0.1+sag, zc, R).rotation.x = -sz*0.07;
        }
      }
      put(box(W+0.96, 0.16, 0.3, M.timber), 0, tp+sr+0.13, 0);
      chim(-hx-0.42, -0.3, 0.6, 0.65, tp+sr+1.0);                                // the forge chimney, and a second on the back wall
      chim(1.6, -hz-0.38, 0.45, 0.45, tp+sr+0.35);
      const bz = hz-BAY, live = cond >= 2;                                       // the working bay
      put(box(1.5, 0.85, 0.95, M.stone, 2), -1.3, 0.425, bz+0.5);                // hearth
      put(box(1.1, 0.1, 0.6, live ? glow : coal), -1.3, 0.9, bz+0.5);            // coals
      put(box(1.6, tp-1.5, 0.9, M.stone, 2), -1.3, (tp+1.5)/2, bz+0.45);         // hood up to the forge flue
      blob(crowns.geometry, M.door, -0.25, 0.82, bz+0.45, 0.75, 0.3, 0.5); put(box(0.05, 0.05, 0.7, M.timber), -0.25, 1.05, bz+0.75).rotation.x = -0.3;      // bellows
      anvil(0.4, hz-0.95, M.iron);
      const qb = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.27, 0.72, 10), M.door); qb.castShadow = qb.receiveShadow = true; put(qb, -2.5, 0.36, hz-0.6);   // quench barrel
      if(live){ const wt = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.03, 10), HM.pane); put(wt, -2.5, 0.7, hz-0.6); }
      put(box(1.4, 0.08, 0.6, M.door), 2.0, 0.86, bz+0.42); for(const o of [-0.6, 0.6]) put(box(0.08, 0.84, 0.5, M.timber), 2.0+o, 0.42, bz+0.42);              // bench
      if(cond >= 1) for(let i=0;i<5;i++){ put(box(0.035, 0.5+rnd()*0.25, 0.035, M.iron), 0.5+i*0.24, 1.75, bz+0.06); put(box(0.13, 0.08, 0.06, M.iron), 0.5+i*0.24, 1.48, bz+0.07); }   // tongs and hammers on the wall
      if(live){ put(box(0.3, 0.07, 0.07, M.iron), 1.8, 0.94, bz+0.45); put(box(0.07, 0.07, 0.42, M.iron), 2.3, 0.94, bz+0.42); }
      const X0 = hx, X1 = hx+2.7, Z0 = -1.5, Z1 = hz-0.5, eave = 1.72;            // lean-to charcoal shed on the right gable
      put(box(2.6, 0.04, Z1-Z0, M.earth), (X0+X1)/2, 0.02, (Z0+Z1)/2);
      clad(X1, Z0, X0, Z0, 0, -1, 0.04, sd => eave+0.6*sd/2.7, null);            // back wall
      clad(X1, Z1, X1, Z0, 1, 0, 0.04, () => eave, null);                        // outer wall; the front is open
      for(const z of [Z0, Z1]) put(box(0.16, eave+0.05, 0.16, M.timber), X1, eave/2, z);
      put(box(0.14, 0.14, Z1-Z0+0.3, M.timber), X1, eave, (Z0+Z1)/2); put(box(0.14, 0.14, Z1-Z0+0.3, M.timber), X0+0.12, eave+0.62, (Z0+Z1)/2);
      const sroof = put(box(3.15, 0.07, Z1-Z0+0.7, M.roof, 1.6, true), X0+1.5, eave+0.42, (Z0+Z1)/2); sroof.rotation.z = cond === 1 ? -0.42 : -0.225; if(cond === 1) sroof.position.y -= 0.3;
      for(let i=0;i<18;i++){ const r = rnd()*1.0, an = rnd()*6.28, q = 0.22+rnd()*0.2;                                     // the charcoal heap
        blob(stoneGeo, coal, X0+1.35+Math.cos(an)*r*0.9, 0.12+(1-r)*0.6, (Z0+Z1)/2-0.3+Math.sin(an)*r*1.2, q*1.3, q, q*1.1).rotation.set(rnd()*3, rnd()*6, rnd()*3); }
      if(cond >= 2) for(const p of [[X0+0.5, Z1-0.25], [X0+1.1, Z1-0.15]]) blob(crowns.geometry, sack, p[0], 0.3, p[1], 0.5, 0.62, 0.42);     // sacks ready to carry in
      hangSign(-2.3, 2.55, hz+1.6, true);
      if(cond <= 2) for(let i=0;i<(cond === 1 ? 10 : 5);i++){
        const side = (rnd()*3)|0, t = rnd()-.5, x = side === 0 ? t*W : (side === 1 ? -hx-0.12 : t*W), z = side === 0 ? -hz-0.12 : side === 1 ? t*Dp : hz+0.12;
        if(side === 2 && Math.abs(x) < 2.3) continue;
        blob(crowns.geometry, M.moss, x, 0.1+rnd()*(cond === 1 ? 0.7 : 0.3), z, 0.3+rnd()*0.4, 0.22+rnd()*0.3, 0.3+rnd()*0.4);
      }
      flush(); return G;
    };
    // ---- stone tower: a round, battered tower of 2 to 10 floors. One door at the foot, arrow slits over it on the
    // second floor, small windows staggered round the floors above, a conical slate roof and a flag. Over four floors
    // the base widens 5% per extra floor and the wall leans in to the same top. A ruin stands one to three broken floors.
    const buildTower = () => {
      const TAU = Math.PI*2, stout = kind === 'keep', lone = kind === 'watch', gt = kind === 'gtower' || lone, n = gt ? 2 : clamp((extra && extra.floors)|0 || (stout ? 2 : 4), stout ? 1 : 2, stout ? 3 : 10), FH = 2.8, R0 = gt ? GATE_R : stout ? KEEP_R : TOWER_R, RB = gt ? R0 : towerBaseR(n, stout), H = n*FH, PH = 0.95;
      const rAt = y => RB+(R0-RB)*clamp(y/H, 0, 1), wrap = a => { a = (a+Math.PI)%TAU; if(a < 0) a += TAU; return a-Math.PI; };
      const ruin = cond === 0, a0 = rnd()*TAU, s1 = rnd()*6, s2 = rnd()*6, Hr = Math.min(n, 1+((rnd()*3)|0))*FH;
      const Hw = stout && !ruin ? H+PH : H;                                       // a stout tower's wall carries on up as a parapet
      const hTop = a => !ruin ? Hw : Math.max(0.5, 0.9+(Hr-0.9)*Math.pow(0.5+0.5*Math.cos(a-a0), 1.25)+0.45*Math.sin(a*5+s1)+0.3*Math.sin(a*11+s2));
      const M2 = M.tower || (M.tower = {});
      // openings: {a: centre angle, w: width, y0, y1, kind}
      let ops = [{a:0, w:1.15, y0:-1, y1:2.1, kind:'door'}];
      if(n >= 2) for(const da of (stout ? [-0.34, 0, 0.34] : [-0.44, 0, 0.44])) ops.push({a:da+(lone ? Math.PI : 0), w:0.2, y0:FH+0.75, y1:FH+1.95, kind:'slit'});
      let below = [];
      for(let f=1;f<n;f++){
        const mine = [], want = lone ? 0 : gt ? 1 : 1+(rnd() < 0.55 ? 1 : 0);
        for(let t=0;t<14 && mine.length < want;t++){
          const a = f === 1 ? 1.0+rnd()*(TAU-2.0) : rnd()*TAU;
          if(f === 1 || Math.abs(wrap(a)) > 0.5 || f > 1)
            if(!below.some(b => Math.abs(wrap(a-b)) < 0.75) && !mine.some(b => Math.abs(wrap(a-b)) < 1.5)) mine.push(a);
        }
        for(const a of mine) ops.push({a, w:0.55, y0:f*FH+0.95, y1:f*FH+1.95, kind:'win'});
        below = mine;
      }
      if(ruin) ops = ops.filter(o => Math.min(hTop(o.a-o.w/RB), hTop(o.a), hTop(o.a+o.w/RB)) > o.y1+0.5);
      // the wall, course by course right round
      let y = 0, c = 0, prev = [];
      while(y < Hw-0.06){
        const big = c === 0, ch = big ? 0.46 : 0.24+rnd()*0.1, r = rAt(y+ch/2), circ = TAU*r, cur = [], ym = y+ch*0.5;
        const start = rnd()*0.6; let sd = start;
        const live = ops.filter(o => ym > o.y0 && ym < o.y1+0.24);
        while(sd < start+circ-0.05){
          let l = big ? 0.62+rnd()*0.5 : 0.32+rnd()*0.4;
          const ja = (sd+l)/r;
          if(prev.some(j => { let d = Math.abs(j-ja)%TAU; d = Math.min(d, TAU-d); return d*r < 0.09; })) l += 0.15;
          if(start+circ-(sd+l) < 0.26) l = start+circ-sd;
          cur.push(((sd+l)/r)%TAU);
          const r1 = rnd(), r2 = rnd(), r3 = rnd(), r4 = rnd(), r5 = rnd(), r6 = rnd(), r7 = rnd();
          let am = (sd+l/2)/r, ll = l, ok = true;
          for(const o of live){
            const m = wrap(am-o.a)*r; let lo = m-ll/2, hi = m+ll/2; const g = o.w/2;
            if(hi <= -g || lo >= g) continue;
            if(lo < -g && (-g-lo) >= (hi-g)) hi = -g; else if(hi > g) lo = g; else { ok = false; break; }
            ll = hi-lo; am = o.a+(lo+hi)/2/r; if(ll < 0.1){ ok = false; break; }
          }
          sd += l;
          if(!ok || y+ch*0.55 > hTop(am) || (cond <= 1 && !big && y > 1.2 && r7 < (ruin ? 0.02 : 0.035))) continue;
          const dep = big ? 0.55 : 0.3+r1*0.1, proud = big ? 0.2+r2*0.06 : 0.05+r2*0.07, rr = r+proud-dep*0.3;
          stones.push({x:rr*Math.sin(am), y:y+ch/2, z:rr*Math.cos(am), yaw:am+(r3-.5)*0.12, rx:(r4-.5)*0.08, sx:ll*1.14, sy:ch*1.22, sz:dep,
                       c:pal[(r5*pal.length)|0], sh:0.74+r6*0.26, moss:r7 > 1-P.moss*(big ? 1.6 : y < H*0.4 ? 1 : 0.5)});
          if(y >= H+0.04) stones.push({x:(rr-0.34)*Math.sin(am), y:y+ch/2, z:(rr-0.34)*Math.cos(am), yaw:am+Math.PI+(r4-.5)*0.12, rx:0, sx:ll*1.02, sy:ch*1.22, sz:dep,
                       c:pal[(r6*pal.length)|0], sh:0.72+r5*0.26, moss:r7 > 1-P.moss});      // the parapet's inner face
        }
        prev = cur; y += ch; c++;
      }
      // dressed stones over and under each opening, and the dark of the opening itself
      const face = (m, a, rad, yy) => { m.rotation.y = a; return put(m, rad*Math.sin(a), yy, rad*Math.cos(a)); };
      for(const o of ops){
        const yb = Math.max(o.y0, 0), rm = rAt((yb+o.y1)/2), rt = rAt(o.y1);
        stones.push({x:(rt+0.06)*Math.sin(o.a), y:o.y1+0.14, z:(rt+0.06)*Math.cos(o.a), yaw:o.a, rx:0, sx:o.w+(o.kind === 'slit' ? 0.34 : 0.56), sy:0.3, sz:0.44, c:pal[(rnd()*pal.length)|0], sh:0.86+rnd()*0.14, moss:rnd() < P.moss});
        if(o.kind === 'win'){ const rs = rAt(o.y0); stones.push({x:(rs+0.1)*Math.sin(o.a), y:o.y0-0.09, z:(rs+0.1)*Math.cos(o.a), yaw:o.a, rx:0, sx:o.w+0.34, sy:0.17, sz:0.5, c:pal[(rnd()*pal.length)|0], sh:0.86+rnd()*0.14, moss:rnd() < P.moss}); }
        face(box(o.w+0.06, o.y1-yb+0.04, 0.1, M.hole), o.a, rm-0.05, (yb+o.y1)/2);
        if(o.kind === 'door' && cond >= 1){
          const dg = new THREE.Group(); face(dg, o.a, rm+0.03, 0);
          const leaf = put(box(o.w-0.1, o.y1-0.06, 0.07, M.door, 1.2), 0, (o.y1-0.06)/2, 0, dg);
          for(const sy of [0.5, 1.55]) put(box(o.w-0.22, 0.07, 0.03, M.iron), -0.04, sy, 0.045, dg);
          put(box(0.07, 0.07, 0.07, M.iron), o.w/2-0.24, 1.05, 0.06, dg);
          if(cond === 1){ leaf.rotation.z = 0.03; dg.rotation.y += 0.0; }
        }
      }
      const tileCyl = (geo, rad, hgt) => { const uv = geo.attributes.uv; for(let i=0;i<uv.count;i++) uv.setXY(i, uv.getX(i)*TAU*rad/2, uv.getY(i)*hgt/2); return geo; };
      const cyl = (rt, rb, hgt, seg, mat, yy) => { const m = new THREE.Mesh(tileCyl(new THREE.CylinderGeometry(rt, rb, hgt, seg), (rt+rb)/2, hgt), mat); m.castShadow = m.receiveShadow = true; return put(m, 0, yy, 0); };
      cyl(RB+0.12, RB+0.12, 1.8, 28, M.stone, -0.9);                              // footing below ground
      if(ruin){
        // a hollow shell with a broken top behind the stones, an earth floor, fallen timbers and scattered stone
        const NS = 64, pos = [], uvs = [], idx = [];
        for(let i=0;i<=NS;i++){
          const a = i/NS*TAU, h = Math.max(0.25, hTop(a)-0.32), sn = Math.sin(a), cs = Math.cos(a), ro = rAt(h)-0.1, rb = RB-0.1, ri = ro-0.55, u = a*RB/2;
          pos.push(rb*sn, -0.2, rb*cs,  ro*sn, h, ro*cs,  ri*sn, h, ri*cs,  (rb-0.55)*sn, -0.2, (rb-0.55)*cs);
          uvs.push(u, 0,  u, h/2,  u, h/2+0.3,  u, 0);
          if(i < NS){ const b = i*4; for(const q of [0, 1, 2]) idx.push(b+q, b+q+4, b+q+1,  b+q+1, b+q+4, b+q+5); }
        }
        const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sg.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); sg.setIndex(idx); sg.computeVertexNormals();
        const ds = M2.shell || (M2.shell = M.stone.clone()); ds.side = THREE.DoubleSide;
        const sh = new THREE.Mesh(sg, ds); sh.castShadow = sh.receiveShadow = true; G.add(sh);
        const fl = new THREE.Mesh(new THREE.CircleGeometry(RB-0.5, 24), M.earth); fl.rotation.x = -Math.PI/2; fl.receiveShadow = true; put(fl, 0, 0.05, 0);
        for(let i=0;i<3;i++){ const b = put(box(0.16, 0.16, 1.6+rnd()*1.6, M.timber, 1), (rnd()-.5)*RB, 0.14+rnd()*0.3, (rnd()-.5)*RB); b.rotation.set((rnd()-.5)*0.5, rnd()*6, (rnd()-.5)*0.3); }
        const loose = 46+n*7;
        for(let i=0;i<loose;i++){
          const inside = i%5 === 0, a = inside ? rnd()*TAU : a0+Math.PI+(rnd()-.5)*(rnd() < 0.7 ? 2.6 : TAU), d = inside ? rnd()*(RB-0.9) : RB+0.35+Math.pow(rnd(), 1.6)*2.1;
          const sx = 0.26+rnd()*0.5, sy = 0.18+rnd()*0.2, sz = 0.22+rnd()*0.3;
          stones.push({x:d*Math.sin(a), y:sy*0.38+(inside ? 0.05 : 0), z:d*Math.cos(a), yaw:rnd()*6, rx:(rnd()-.5)*0.5, sx, sy, sz, c:pal[(rnd()*pal.length)|0], sh:0.7+rnd()*0.3, moss:rnd() < 0.4});
        }
        flush(); return G;
      }
      let poleAt;
      if(stout){
        // flat roof: a plank deck inside the parapet with a framed hatch; a derelict deck has lost boards and its hatch hangs open
        cyl(R0-0.1, RB-0.1, H, 32, M.stone, H/2-0.1);
        const dk = new THREE.Mesh(new THREE.CircleGeometry(R0-0.2, 28), M.back); dk.rotation.x = -Math.PI/2; put(dk, 0, H-0.08, 0);
        const RD = R0-0.42, hxp = R0*0.32, hzp = -R0*0.28, planks = [];
        for(let z = -RD+0.02; z < RD-0.04; z += 0.25){
          const zc = z+0.125, half = Math.sqrt(Math.max(0.01, RD*RD-zc*zc));
          const cutH = Math.abs(zc-hzp) < 0.52;                                    // leave the hatchway clear
          const runs = cutH ? [[-half, hxp-0.5], [hxp+0.5, half]] : [[-half, half]];
          for(const [xa, xb] of runs){
            if(xb-xa < 0.15) continue;
            if(cond === 1 && rnd() < 0.14) continue;
            planks.push({x:(xa+xb)/2, z:zc, l:xb-xa, c:M.wood[(rnd()*M.wood.length)|0], sh:0.8+rnd()*0.3, tilt:cond <= 2 ? (rnd()-.5)*0.03 : 0});
          }
        }
        const pm = new THREE.InstancedMesh(UNIT_BOX, boardMat, planks.length), d = new THREE.Object3D(), t = new THREE.Color();
        planks.forEach((q, i) => { d.position.set(q.x, H+0.01, q.z); d.rotation.set(q.tilt, 0, 0); d.scale.set(q.l, 0.06, 0.235); d.updateMatrix(); pm.setMatrixAt(i, d.matrix); t.copy(q.c).multiplyScalar(q.sh); pm.setColorAt(i, t); });
        pm.castShadow = pm.receiveShadow = true; G.add(pm);
        const hg = new THREE.Group(); put(hg, hxp, H+0.04, hzp);
        put(box(0.92, 0.1, 0.92, M.hole), 0, -0.02, 0, hg);
        for(const [fx, fz, fw, fd] of [[0, 0.5, 1.14, 0.12], [0, -0.5, 1.14, 0.12], [0.5, 0, 0.12, 0.9], [-0.5, 0, 0.12, 0.9]]) put(box(fw, 0.18, fd, M.timber, 1), fx, 0.07, fz, hg);
        const lid = new THREE.Group(); lid.name = 'hatchLid'; put(lid, 0, 0.17, -0.46, hg);                 // hinged along the back edge
        put(box(0.96, 0.06, 0.96, M.door, 1.2), 0, 0, 0.46, lid);
        for(const sx of [-0.28, 0.28]) put(box(0.07, 0.025, 0.8, M.iron), sx, 0.04, 0.42, lid);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.016, 6, 12), M.iron); ring.rotation.x = Math.PI/2; put(ring, 0, 0.05, 0.78, lid);
        if(cond === 1) lid.rotation.x = -1.15; else if(cond === 2) lid.rotation.x = -0.05;
        poleAt = [-R0*0.5, H+0.03, -R0*0.5];
      } else {
      cyl(R0-0.1, RB-0.1, H+0.2, 32, M.stone, H/2-0.1);                            // the solid of the wall behind the stones
      cyl(R0+0.2, R0+0.1, 0.26, 28, M.stone, H-0.02);                              // corbel ring under the eaves
      cyl(R0+0.46, R0+0.46, 0.1, 28, M.timber, H+0.16);                            // eaves board
      // conical slate roof; slates fade and green with age, and a derelict roof has lost a section
      const RR = R0+0.6, RH = R0*1.75;
      if(!M2.slate){
        const cv = gameCanvas(); cv.width = cv.height = 256; const g = cv.getContext('2d'), sr = mulberry(310+cond);
        const cols = [['#7d807a','#72766f','#888a82','#6b6f68'], ['#70757a','#666b70','#7b8085','#5e6367'], ['#596270','#515a67','#636c7a','#4a525e'], ['#4a5563','#525e6d','#434d5a','#5b6675']][cond-1];
        g.fillStyle = '#23272d'; g.fillRect(0, 0, 256, 256);
        for(let r=0;r<8;r++) for(let q=-1;q<8;q++){
          const x = q*32+(r%2)*16; g.fillStyle = cols[(sr()*cols.length)|0];
          for(const ox of [0, -256]){ g.beginPath(); g.moveTo(x+1+ox, r*32); g.lineTo(x+31+ox, r*32); g.lineTo(x+31+ox, r*32+20); g.quadraticCurveTo(x+16+ox, r*32+36, x+1+ox, r*32+20); g.closePath(); g.fill(); }
          if(cond <= 2 && sr() < 0.22){ g.fillStyle = 'rgba(96,120,64,0.4)'; g.fillRect(x+2, r*32+1, 28, 14); }
        }
        const tx = gameTile(cv); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.encoding = THREE.sRGBEncoding; tx.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        M2.slate = new THREE.MeshStandardMaterial({map:tx, roughness:0.85, metalness:0.05, side:THREE.DoubleSide});
      }
      const gapA = rnd()*TAU, part = cond === 1 ? TAU*0.8 : TAU;
      const cg = new THREE.ConeGeometry(RR, RH, 30, 4, true, gapA, part), cuv = cg.attributes.uv;
      for(let i=0;i<cuv.count;i++) cuv.setXY(i, cuv.getX(i)*Math.round(TAU*RR/2.4)*(part/TAU), cuv.getY(i)*Math.round(Math.hypot(RR, RH)/2.4));
      const roof = new THREE.Mesh(cg, M2.slate); roof.castShadow = roof.receiveShadow = true; put(roof, 0, H+0.2+RH/2, 0);
      if(cond === 1){                                                              // bare rafters across the hole
        const sl = Math.hypot(RR-0.1, RH);
        for(let i=0;i<5;i++){ const a = gapA+part+(i+0.5)/5*(TAU-part), rg = new THREE.Group(); rg.rotation.y = a; put(rg, 0, H+0.2, 0);
          const b = put(box(0.09, sl, 0.09, M.timber), 0, RH/2, (RR-0.1)/2, rg); b.rotation.x = -Math.atan2(RR-0.1, RH); }
        const dk = new THREE.Mesh(new THREE.CircleGeometry(R0+0.4, 24), M.back); dk.rotation.x = -Math.PI/2; put(dk, 0, H+0.23, 0);
      }
      poleAt = [0, H+0.2+RH-0.25, 0];
      }
      if(gt){ flush(); return G; }                                                  // a gate tower flies no flag
      // flagpole and flag: crisp when new, faded, then frayed, then tatters
      const own = G.userData.own = G.userData.own || [], pg = new THREE.Group(); put(pg, poleAt[0], poleAt[1], poleAt[2]); if(cond === 1) pg.rotation.z = 0.07;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 2.9, 6), M.timber); pole.castShadow = true; put(pole, 0, 1.45, 0, pg);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), M.iron); put(knob, 0, 2.93, 0, pg);
      {
        const FW = 256, FHt = 150, cv = gameCanvas(); cv.width = FW; cv.height = FHt; const g = cv.getContext('2d'), fr = mulberry(seed*3+cond);
        const field = ['', '#7b635d', '#93554f', '#a3332f', '#b8242a'][cond], band = ['', '#9a8c74', '#bfa26a', '#d6ad45', '#e8b93a'][cond];
        g.fillStyle = field; g.beginPath(); g.moveTo(0, 0); g.lineTo(FW, 0); g.lineTo(FW-56, FHt/2); g.lineTo(FW, FHt); g.lineTo(0, FHt); g.closePath(); g.fill();
        g.save(); g.clip(); g.fillStyle = band; g.fillRect(0, FHt*0.4, FW, FHt*0.2); g.fillRect(34, 0, 26, FHt);
        if(cond <= 2){ g.fillStyle = 'rgba(70,62,54,0.28)'; for(let i=0;i<14;i++) g.fillRect(fr()*FW, fr()*FHt, 20+fr()*50, 6+fr()*16); }
        g.restore(); g.globalCompositeOperation = 'destination-out';
        if(cond === 2){ for(let yy=0;yy<FHt;yy+=7){ g.fillRect(FW-70-fr()*16, yy, 90, 4+fr()*3); } g.beginPath(); g.arc(150+fr()*30, 40+fr()*70, 7, 0, TAU); g.fill(); }
        if(cond === 1){
          for(let i=0;i<7;i++){ const yy = (i+0.2+fr()*0.6)/7*FHt, reach = 70+fr()*120, wd = 7+fr()*12; g.beginPath(); g.moveTo(FW, yy-wd); g.lineTo(FW-reach, yy+(fr()-.5)*8); g.lineTo(FW, yy+wd); g.closePath(); g.fill(); }
          for(let i=0;i<5;i++){ g.beginPath(); g.ellipse(70+fr()*130, fr()*FHt, 6+fr()*12, 4+fr()*8, fr()*3, 0, TAU); g.fill(); }
          for(let x=60;x<FW;x+=9) g.fillRect(x, FHt-fr()*26, 6, 30);
        }
        const ft = gameTile(cv); ft.encoding = THREE.sRGBEncoding;
        const fm = new THREE.MeshStandardMaterial({map:ft, alphaTest:0.5, side:THREE.DoubleSide, roughness:1}); own.push(ft, fm);
        const fgeo = new THREE.PlaneGeometry(1.8, 1.05, 12, 1); fgeo.translate(0.9, 0, 0);
        const fp = fgeo.attributes.position; for(let i=0;i<fp.count;i++){ const u = fp.getX(i)/1.8; fp.setZ(i, Math.sin(u*5.2)*0.09*u); fp.setY(i, fp.getY(i)-u*u*(cond <= 2 ? 0.16 : 0.07)); }
        fgeo.computeVertexNormals();
        const flag = new THREE.Mesh(fgeo, fm); flag.castShadow = true; put(flag, 0.03, 2.3, 0, pg); flag.rotation.y = 0.5;
        G.userData.flag = flag;
      }
      flush(); return G;
    };
    if(kind === 'tower' || kind === 'keep' || kind === 'gtower' || kind === 'watch') return buildTower();
    // ---- gate tower: a small two-man tower of two floors with a plank gate hung from it, closing on a timber latch post
    // under a top rail. The wall line runs along x; walk or drive through along z.
    const buildGate = () => {
      const GW = GATE_W, xt = -(GW/2+GATE_R-0.12), own = G.userData.own = G.userData.own || [];
      const tw = buildHouse(cond, seed, 'gtower', '', {floors:2}); tw.position.x = xt; G.add(tw);
      if(tw.userData.own) own.push(...tw.userData.own);
      const xh = -GW/2+0.02, xl = GW/2+0.17, ruin = cond === 0, lean = ruin ? 0.32 : cond === 1 ? 0.05 : 0;
      put(box(0.24, ruin ? 1.5 : 2.95, 0.26, M.timber, 1), xh, ruin ? 0.75 : 1.47, 0);                    // hanging post against the tower
      const lp = new THREE.Group(); put(lp, xl, 0, 0); lp.rotation.z = -lean; lp.rotation.x = ruin ? 0.12 : 0;   // latch-side frame
      put(box(0.3, 3.1, 0.3, M.timber, 1), 0, 1.55, 0, lp);
      put(box(0.34, 0.1, 0.34, M.timber, 1), 0, 3.14, 0, lp);
      const fb = put(box(0.14, 1.9, 0.14, M.timber, 1), 0.62, 0.86, 0, lp); fb.rotation.z = 0.68;         // raking strut to the ground
      put(box(0.3, 0.16, 0.5, M.stone, 2), 1.2, 0.04, 0, lp);
      put(box(0.05, 0.08, 0.2, M.iron), -0.17, 1.2, 0.06, lp);                                             // latch keep
      if(!ruin){
        const rail = put(box(GW+0.75, 0.24, 0.24, M.timber, 1), 0.1, 2.98, 0); rail.rotation.z = cond === 1 ? -0.02 : 0;   // top rail from tower to latch post
        for(const [bx, sg] of [[xh+0.42, 1], [xl-0.45, -1]]){ const kb = put(box(0.11, 0.8, 0.11, M.timber, 1), bx, 2.62, 0); kb.rotation.z = sg*0.8; }
      } else {
        const stub = put(box(1.1, 0.22, 0.22, M.timber, 1), xh+0.4, 1.56, 0.1); stub.rotation.set(0.1, 0.2, -0.5);
        const fallen = put(box(2.3, 0.22, 0.22, M.timber, 1), 0.4, 0.13, 1.5); fallen.rotation.y = 0.5;
      }
      // the gate leaf: upright planks on three ledges and a brace, strap hinges on the tower side, latch bar on the free edge
      const LW = GW-0.38, LH = 2.15, leaf = new THREE.Group();
      const np = 10, pw = LW/np;
      for(let i=0;i<np;i++){
        if((cond === 1 && rnd() < 0.2) || (ruin && rnd() < 0.4)) continue;
        const hgt = LH-(i === 0 || i === np-1 ? 0.06 : 0)-(cond <= 1 ? rnd()*0.3 : 0);
        put(box(pw-0.012, hgt, 0.045, M.door, 1.2), pw*(i+0.5), 0.12+hgt/2, 0, leaf);
      }
      for(const ly of [0.38, 1.18, 1.98]) put(box(LW-0.04, 0.13, 0.05, M.timber, 1), LW/2, ly, 0.048, leaf);
      const br = put(box(0.11, Math.hypot(LW-0.2, 1.5), 0.045, M.timber, 1), LW/2, 1.18, 0.05, leaf); br.rotation.z = -Math.atan2(LW-0.2, 1.5);
      for(const hy of [0.38, 1.98]) put(box(0.7, 0.07, 0.02, M.iron), 0.33, hy, 0.085, leaf);
      put(box(0.5, 0.06, 0.03, M.iron), LW-0.2, 1.18, 0.09, leaf); put(box(0.05, 0.16, 0.05, M.iron), LW-0.42, 1.18, 0.11, leaf);
      if(ruin){ put(leaf, xh+0.5, 0.1, 0.5); leaf.rotation.set(-Math.PI/2+0.06, 0.35, 0); }               // lying where it fell
      else { put(leaf, xh+0.14, 0, 0.02); leaf.rotation.y = [0, 1.05, 0.3, 0, 0][cond]; if(cond === 1) leaf.rotation.z = -0.045; }
      leaf.traverse(o => { if(o.isMesh) o.castShadow = o.receiveShadow = true; });
      flush(); return G;
    };
    if(kind === 'gate') return buildGate();
    if(kind === 'smithy') return buildSmithy();
    if(kind === 'shop') return buildShop();
    if(kind === 'croft') return buildCroft(false);
    if(kind === 'croft2') return buildCroft(true);
    const chimney = (yTop) => {                                                  // stone breast, then a narrower stack
      put(box(1.06, 3.7, 0.96, M.stone, 2), cx, 1.05, 0);
      layRect(cx, 0, 0.65, 0.6, 0, 2.9, {bigBase:true});
      put(box(0.62, yTop-2.8, 0.62, M.stone, 2), cx, (yTop+2.8)/2, 0);
      layRect(cx, 0, 0.4, 0.4, 2.9, yTop, {small:true});
    };
    put(box(L+0.3, 1.8, D+0.3, M.stone, 2), 0, -0.9, 0);                         // footing below ground, deep enough for a slope
    const WALLS = [[-L/2, D/2, L/2, D/2, 0, 1], [L/2, -D/2, -L/2, -D/2, 0, -1], [L/2, D/2, L/2, -D/2, 1, 0], [-L/2, -D/2, -L/2, D/2, -1, 0]];

    if(cond === 0){                                                              // ---- ruin: broken walls open to the sky
      put(box(L-0.7, 0.06, D-0.7, M.earth), 0, 0.03, 0);
      const ruinH = [];
      WALLS.forEach((w, wi) => {
        const len = Math.hypot(w[2]-w[0], w[3]-w[1]), n = Math.round(len/0.7), hs = [];
        for(let i=0;i<n;i++){
          const corner = i === 0 || i === n-1;
          let h = corner ? 1.5+rnd()*0.8 : Math.max(0.35, 2.3*(0.35+0.65*Math.abs(Math.sin(i*1.6+wi*2+seed)))*(0.7+rnd()*0.5));
          if(wi === 0 && (i === 4 || i === 5)) h = 0;                            // the doorway
          if(wi < 2 && !corner && (i === 2 || i === 7) && h > 0.95) h = 0.95;    // where windows were
          if(wi === 3) h = 1.6+1.5*(1-Math.abs(i-(n-1)/2)/((n-1)/2))+rnd()*0.4;  // the chimney gable stands tallest
          hs.push(Math.min(h, wi === 3 ? 3.3 : 2.4));
        }
        const tx = (w[2]-w[0])/len, tz = (w[3]-w[1])/len, hAt = sd => hs[clamp(Math.floor(sd/len*n), 0, n-1)];
        hs.forEach((h, i) => { if(h > 0.1){ const m = (i+0.5)*len/n; const b = put(box(len/n+0.02, h-0.06, 0.24, M.stone, 2), w[0]+tx*m-w[4]*0.24, (h-0.06)/2, w[1]+tz*m-w[5]*0.24); b.rotation.y = Math.atan2(-tz, tx); } });
        ruinH[wi] = hAt;
        lay(w[2]-w[4]*0.48, w[3]-w[5]*0.48, w[0]-w[4]*0.48, w[1]-w[5]*0.48, -w[4], -w[5], 0, 3.4, sd => hAt(len-sd), null, true);   // inner face
      });
      layRect(0, 0, L/2, D/2, 0, 3.4, {bigBase:true, hFn:(wi, sd) => ruinH[[0,2,1,3][wi]](sd)});      // outer skin, corners tied in
      chimney(3.6+rnd()*0.6);
      for(let i=0;i<16;i++){ const inside = i < 9, x = inside ? (rnd()-.5)*(L-1.6) : (rnd()-.5)*(L+2.6), z = inside ? (rnd()-.5)*(D-1.6) : (rnd()<0.5?1:-1)*(D/2+0.5+rnd()*0.9), q = 0.25+rnd()*0.4;
        stones.push({x, y:q*0.3, z, yaw:rnd()*6, rx:(rnd()-.5)*0.6, sx:q*1.3, sy:q*0.8, sz:q, c:pal[(rnd()*pal.length)|0], sh:0.75+rnd()*0.25, moss:rnd() < 0.3}); }   // fallen stone
      for(let i=0;i<3;i++){ const b = put(box(0.16, 0.16, 2.2+rnd()*1.6, M.timber), (rnd()-.5)*4, 0.14+i*0.05, (rnd()-.5)*2.4); b.rotation.set((rnd()-.5)*0.25, rnd()*3, 0); }
      flush();
      return G;
    }

    // ---- standing house: stone lower half, boarded upper half
    put(box(L-0.2, HS, D-0.2, M.stone, 2), 0, HS/2, 0);                          // core behind the stones
    put(box(L-0.12, top-HS, D-0.12, M.back), 0, (top+HS)/2, 0);                  // dark backing behind the boards
    layRect(0, 0, L/2, D/2, 0, HS+0.05, {bigBase:true, gap:{w:0, a:dx+L/2-0.74, b:dx+L/2+0.74, top:2.2}});      // stonework stops at the door jambs
    const WINS = [[1.75, 2.05, D/2, 0, 1.0, 0.9, true], [-2.45, 2.05, D/2, 0, 0.75, 0.9, true], [1.6, 2.05, -D/2, Math.PI, 0.9, 0.9, true],
                  [-1.6, 2.05, -D/2, Math.PI, 0.9, 0.9, true], [L/2, 2.05, 0.9, Math.PI/2, 0.8, 0.9, true], [L/2+0.03, top+0.95, 0.62, Math.PI/2, 0.5, 0.6, false]];
    const opening = wi => (x, z) => {                                            // leave windows (and the door head) clear of boards
      for(const q of WINS){ const along = wi < 2 ? x-q[0] : z-q[2], onWall = wi === 0 ? q[3] === 0 : wi === 1 ? q[3] === Math.PI : wi === 2 ? q[3] === Math.PI/2 : false;
        if(onWall && Math.abs(along) < q[4]/2+0.02) return [q[1]-q[5]/2, q[1]+q[5]/2]; }
      if(wi === 0 && Math.abs(x-dx) < 0.52) return [0, 1.97];
      return null;
    };
    WALLS.forEach((w, wi) => clad(w[0], w[1], w[2], w[3], w[4], w[5], HS-0.04, wi < 2 ? () => top : sd => top+rise*(1-Math.abs(sd-D/2)/(D/2))-0.02, opening(wi)));
    for(const sx of [1,-1]){                                                     // dark backing in the gables
      const tg = new THREE.BufferGeometry(), gx = sx*(L/2-0.04);
      tg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([gx,top,-D/2, gx,top,D/2, gx,top+rise,0]), 3)); tg.computeVertexNormals();
      const tri = new THREE.Mesh(tg, M.back); tri.material.side = THREE.DoubleSide; tri.castShadow = tri.receiveShadow = true; G.add(tri);
      for(const sz of [1,-1]) put(box(0.2, top-HS+0.1, 0.2, M.timber), sx*(L/2+0.01), (top+HS)/2, sz*(D/2+0.01)).rotation.y = (rnd()-.5)*0.04;   // corner posts
    }
    for(const sz of [1,-1]) put(box(L+0.2, 0.15, 0.14, M.timber), 0, HS+0.02, sz*(D/2+0.04));           // sill beam on the stonework
    for(const sx of [1,-1]) put(box(0.14, 0.15, D+0.2, M.timber), sx*(L/2+0.04), HS+0.02, 0);
    const a = Math.atan2(rise, D/2), S = (D/2+0.45)/Math.cos(a), RW = L+0.9, ROWS = 8;                   // roof: overlapping shingle courses
    for(const sz of [1,-1]){
      const R = new THREE.Group(); R.position.set(0, top+rise, 0); R.rotation.x = sz*a; G.add(R);
      if(cond === 1) for(let i=0;i<6;i++) put(box(0.12, 0.12, S, M.timber), -RW/2+(i+0.5)*RW/6, -0.03, sz*S/2, R);    // rafters show through the gaps
      for(let k=0;k<ROWS;k++){
        const zc = sz*S*(k+0.5)/ROWS, sag = cond <= 2 ? (rnd()-.5)*0.03 : 0;
        if(cond === 1){ for(let i=0;i<6;i++) if(rnd() > 0.27) put(box(RW/6+0.02, 0.07, S/ROWS+0.12, M.roof, 1.6), -RW/2+(i+0.5)*RW/6+(rnd()-.5)*0.05, 0.1+rnd()*0.03, zc, R).rotation.x = -sz*0.07; }
        else { const st = put(box(RW+(rnd()-.5)*0.16, 0.07, S/ROWS+0.12, M.roof, 1.6), (rnd()-.5)*0.06, 0.1+sag, zc, R); st.rotation.set(-sz*0.07, 0, (rnd()-.5)*0.006); }
      }
      const mossN = cond === 2 ? 5 : cond === 1 ? 6 : 0;
      for(let i=0;i<mossN;i++) blob(crowns.geometry, M.moss, (rnd()-.5)*(RW-1), 0.2, sz*S*(0.25+rnd()*0.7), 0.35+rnd()*0.4, 0.07, 0.3+rnd()*0.3, R);
    }
    put(box(L+0.96, 0.16, 0.3, M.timber), 0, top+rise+0.13, 0).rotation.z = cond <= 2 ? 0.008 : 0;       // ridge
    chimney(6.6);
    if(cond >= 2){ put(box(0.9, 0.12, 0.9, M.stone, 2), cx, 6.66, 0); const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 0.42, 8), M.pot); pot.castShadow = true; put(pot, cx, 6.93, 0); G.userData.chimneyTop = new THREE.Vector3(cx, 7.2, 0); }
    const DG = new THREE.Group(); DG.position.z = 0.09; G.add(DG);                // door set forward, clear of the stones
    if(cond === 1){                                                              // derelict: doorway dark, door hanging open
      put(box(1.0, 1.95, 0.06, M.hole), dx, 0.975, D/2+0.02, DG);
      const hinge = new THREE.Group(); hinge.position.set(dx-0.5, 0, D/2+0.1); hinge.rotation.set(0.06, -1.05, 0); DG.add(hinge);
      put(box(1.0, 1.9, 0.08, M.door), 0.5, 0.95, 0, hinge);
    } else {
      put(box(1.0, 1.95, 0.1, M.door), dx, 0.975, D/2+0.06, DG);
      for(const o of [-0.25, 0, 0.25]) put(box(0.02, 1.9, 0.11, M.timber), dx+o, 0.975, D/2+0.065, DG);
      for(const y of [0.45, 1.5]) put(box(0.92, 0.07, 0.12, M.iron), dx, y, D/2+0.07, DG);
      put(box(0.07, 0.07, 0.1, M.iron), dx+0.36, 1.0, D/2+0.13, DG);
    }
    put(box(1.36, 0.17, 0.26, M.timber), dx, 2.04, D/2+0.05, DG);
    for(const o of [-0.6, 0.6]) put(box(0.17, 1.95, 0.26, M.timber), dx+o, 0.975, D/2+0.05, DG).rotation.z = (rnd()-.5)*0.012;
    stones.push({x:dx, y:0.07, z:D/2+0.52, yaw:0, rx:0, sx:1.6, sy:0.24, sz:0.7, c:pal[1], sh:0.9, moss:false});     // doorstep slab
    const keepShutter = [0, 0.4, 0.85, 1, 1][cond];
    for(const q of WINS){                                                        // windows, each facing its own +Z
      const w = q[4], h = q[5], g = new THREE.Group(); g.position.set(q[0], q[1], q[2]); g.rotation.y = q[3]; G.add(g);
      const pane = put(box(w, h, 0.06, cond === 1 ? M.hole : M.pane), 0, 0, 0.0, g);
      if(cond >= 2) G.userData.panes.push(pane);
      for(const sy of [1,-1]) put(box(w+0.2, 0.1, 0.14, M.timber), 0, sy*(h/2+0.05), 0.04, g);
      for(const sx of [1,-1]) put(box(0.1, h, 0.14, M.timber), sx*(w/2+0.05), 0, 0.04, g);
      if(cond >= 2 || rnd() < 0.5){ put(box(0.05, h, 0.08, M.timber), 0, 0, 0.04, g); put(box(w, 0.05, 0.08, M.timber), 0, 0, 0.04, g); }
      if(q[6]) for(const sx of [1,-1]) if(rnd() < keepShutter){
        const sh = put(box(w*0.42, h, 0.05, M.door), sx*(w/2+0.12+w*0.21), 0, 0.075, g);
        if(cond <= 2 && rnd() < 0.5){ sh.rotation.z = sx*(0.08+rnd()*0.22); sh.position.y -= 0.08; }      // hanging off a hinge
      }
    }
    if(cond <= 2) for(let i=0;i<(cond === 1 ? 12 : 6);i++){                      // moss creeping up from the footing
      const side = (rnd()*4)|0, t = rnd()-.5, x = side < 2 ? t*L : (side === 2 ? 1 : -1)*(L/2+0.12), z = side < 2 ? (side ? 1 : -1)*(D/2+0.12) : t*D;
      blob(crowns.geometry, M.moss, x, 0.1+rnd()*(cond === 1 ? 0.8 : 0.35), z, 0.3+rnd()*0.4, 0.22+rnd()*0.3, 0.3+rnd()*0.4);
    }
    flush();
    return G;
  }
  // ---- the same model behind the library's three functions
  const AGES = {ruin:0, derelict:1, weathered:2, livedin:3, new:4};
  // one kind of building: {geos, build, pose}. sign: the board over a shop door (its lettering is left off); floors: how many a tower or keep has
  const make = (kind, sign) => {
    const cache = {}, geoOf = (seed, age, floors) => { const k = seed+':'+age+':'+floors; if(cache[k]) return cache[k];
      const G = buildHouse(age, seed, kind, sign || '', {floors}), flag = G.userData.flag || null, out = cache[k] = {body:null, flag:null, at:null}; out.body = bake(G, flag ? [flag] : null);
      if(flag){ out.at = flag.matrixWorld.clone(); out.flag = bake(flag); } return out; };
    let all = null; const wear = (m, age) => { const q = geoOf(m.seed, age, m.floors); m.body.geometry = q.body; if(m.flag){ m.flag.visible = !!q.flag; if(q.flag){ m.flag.geometry = q.flag; q.at.decompose(m.flag.position, m.flag.quaternion, m.flag.scale); m.flagY = m.flag.rotation.y; } } };
    return {geos:() => { if(!all){ const q = geoOf(1, 4, undefined); all = {body:q.body}; if(q.flag) all.flag = q.flag; } return all; },
      build:(seed, floors) => { const g = new THREE.Group(), q = geoOf(seed || 1, 4, floors), m = {g, body:solid(q.body, g), flag:q.flag ? solid(q.flag, g) : null, seed:seed || 1, floors}; wear(m, 4); return m; },
      pose:(m, name, t) => { wear(m, AGES[name] === undefined ? 4 : AGES[name]); if(m.flag && m.flag.visible) m.flag.rotation.y = m.flagY+(Math.sin(t*1.9)+0.5*Math.sin(t*4.3))*0.004*20; }};
  };
  const {geos, build, pose} = make('farm');
  return {geos, build, pose, make};
})();
function farmhouseGeos(...a){ return FARMHOUSE.geos(...a); }
function buildFarmhouse(seed){ return FARMHOUSE.build(seed); }
function poseFarmhouse(m, pose, t, dt){ FARMHOUSE.pose(m, pose, t, dt); }
