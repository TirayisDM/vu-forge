// ===== MODEL: graveyard =====
// Village graveyard: a low dry-stone wall with flat coping round a 14 x 20 m lot (46 x 66 ft, the same as the horse paddock), stone gate pillars and a wooden picket gate in the front, a gravel path up the middle, and 40 grave plots in 5 rows either side of the path. Most plots have a headstone (rounded slab, square slab, cross or pointed marker) over a grassed or fresh earth mound; some are left empty for later burials. A yew tree and a bench stand inside the gate.
// Size: 14.0 m wide (x) by 20.0 m deep (z), wall 0.9 m tall, gate pillars 1.3 m, gate 1.8 m wide, yew about 4.6 m tall. Headstones 0.5 to 1.1 m tall. Meshes: 2 (graveyard, gate). Triangles: about 3,050 to 3,500 (varies by seed).
// Origin at the centre of the lot on the ground; the gate is in the front wall (+z). The wall's outer face is on the lot edge.
// Pivots: gate (hinged on the left gate pillar at -x; rotation.y positive swings it into the graveyard).
// Poses: closed, open. Extra groups: none. m.plots lists every plot {x, z, used} (x, z = middle of the plot on the ground; the headstone is at the -z end, facing +z).
const GRAVEYARD = {
  W:14, L:20, WALL:0.9, THICK:0.55, GATE:1.8, PATH:1.4,                          // m: lot width and depth, wall height and thickness, gate and path width
  COLS:[1.7, 3.0, 4.3, 5.6], ROWS:[-7.2, -4.4, -1.6, 1.2, 4.0], PLOT:[1.0, 2.2],  // plot centres (x either side of the path, z), plot width and length
  STONE:[['#8d8a84', '#827f79', '#98958e', '#77746f'], ['#b49d7a', '#a8916f', '#bfa985', '#9c8666'], ['#86857c', '#7b7a72', '#919087', '#6f7a5a', '#66724f']],   // grey granite, sandstone, old and mossy
  cache:{}
};
function graveyardGeos(v){
  const key = 'v'+v; if(GRAVEYARD.cache[key]) return GRAVEYARD.cache[key];
  const P = GRAVEYARD, S = a => a.map(col), ST = S(P.STONE[v]), DST = ST.map(c => c.clone().multiplyScalar(0.8)), LST = ST.map(c => c.clone().multiplyScalar(1.12));
  const GRASS = S(['#6f8a4a', '#67824a', '#7a9452']), EARTH = S(['#6b5640', '#634f3a', '#735d45']), GRAVEL = S(['#a59c8a', '#9a917f', '#aea592']), DIRT = S(['#8a7558', '#806c51']);
  const WOOD = S(['#6e5640', '#654f3a', '#775e46']), IRON = S(['#3f3c39']), YEW = S(['#2f4a2e', '#35532f', '#2a4429']), BARK = S(['#5a4130', '#4f3a2b']);
  const rr = mulberry(7717+v*23), {W, L, WALL, THICK, GATE, PATH, COLS, ROWS, PLOT} = P, hx = W/2, hz = L/2;
  const M4 = (x, y, z, rx, ry, rz, s) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0, 'YXZ')), s || new THREE.Vector3(1, 1, 1));
  const merge = parts => {
    const pos = [], cl = [];
    for(const [g0, m, pick] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const Q = g.attributes.position; let c0 = null;
      for(let i=0;i<Q.count;i+=3){
        const set = typeof pick === 'function' ? pick((Q.getX(i)+Q.getX(i+1)+Q.getX(i+2))/3, (Q.getY(i)+Q.getY(i+1)+Q.getY(i+2))/3, (Q.getZ(i)+Q.getZ(i+1)+Q.getZ(i+2))/3) : pick;
        const c = set.one ? (c0 = c0 || set[(rr()*set.length)|0]) : set[(rr()*set.length)|0];   // .one: one shade for the whole part (a board, a stone)
        for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); }
      }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); out.userData.shared = true; return out;
  };
  const one = set => { const a = [set[(rr()*set.length)|0]]; a.one = true; return a; };
  const box = (a, b, c) => new THREE.BoxGeometry(a, b, c), cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n);
  const patch = (x, z, rx, rz, set) => { const g = new THREE.CircleGeometry(1, 10), p = g.attributes.position; for(let i=1;i<p.count;i++){ const k = 0.75+rr()*0.4; p.setXYZ(i, p.getX(i)*k, p.getY(i)*k, 0); }
    return [g, M4(x, 0.006, z, -Math.PI/2, 0, rr()*6, new THREE.Vector3(rx, rz, 1)), set]; };
  const parts = [];
  // ---- dry-stone wall: blocks along each run, flat coping stones on top; a gap in the front for the gateway ----
  const run = (x0, z0, x1, z1) => {
    const len = Math.hypot(x1-x0, z1-z0), ang = Math.atan2(x1-x0, z1-z0), n = Math.max(1, Math.round(len/2.4)), nc = Math.max(1, Math.round(len/1.1));
    for(let i=0;i<n;i++){ const f = (i+0.5)/n, h = WALL-0.12+(rr()-0.5)*0.05;
      parts.push([box(THICK, h, len/n+0.02), M4(x0+(x1-x0)*f, h/2, z0+(z1-z0)*f, 0, ang+(rr()-0.5)*0.01, 0), ST]); }
    for(let i=0;i<nc;i++){ const f = (i+0.5)/nc;
      parts.push([box(THICK+0.08, 0.12, len/nc-0.03), M4(x0+(x1-x0)*f, WALL-0.07+rr()*0.02, z0+(z1-z0)*f, (rr()-0.5)*0.06, ang+(rr()-0.5)*0.08, (rr()-0.5)*0.06), one(LST)]); }
  };
  const wx = hx-THICK/2, wz = hz-THICK/2, px = GATE/2+0.27;                            // wall centrelines (outer face on the lot edge); gate pillar centres
  run(-wx, wz, -px-0.25, wz); run(px+0.25, wz, wx, wz);                               // front, either side of the gateway
  run(wx, wz+THICK/2, wx, -wz-THICK/2); run(wx-THICK/2, -wz, -wx+THICK/2, -wz); run(-wx, -wz-THICK/2, -wx, wz+THICK/2);   // right side, back, left side
  for(const x of [-px, px]) parts.push([box(0.52, 1.18, 0.62), M4(x, 0.59, wz), DST], [box(0.62, 0.12, 0.72), M4(x, 1.24, wz), one(LST)], [cyl(0.0, 0.22, 0.2, 4), M4(x, 1.4, wz, 0, Math.PI/4, 0), one(LST)]);   // gate pillars, capped
  // ---- gravel path from the gate to the back wall, worn dirt at the gateway ----
  const pl = L-THICK*2-0.2;
  parts.push([box(PATH, 0.02, pl), M4(0, 0.01, 0.1), GRAVEL]);
  for(let i=0;i<10;i++){ const s = rr() < 0.5 ? -1 : 1; parts.push([box(0.18+rr()*0.2, 0.025, 0.14+rr()*0.2), M4(s*(PATH/2+0.05), 0.012, -hz+1+rr()*(L-2), 0, rr()*3, 0), GRAVEL]); }   // a few stones strayed off the path edge
  parts.push(patch(0, hz-1.4, 1.5, 1.2, DIRT));
  // ---- graves: a headstone at the -z end of each plot, facing +z, over a mound; some plots left empty ----
  const plots = [];
  const stone = (x, z, kind, set) => {
    const sc = 0.85+rr()*0.3, lean = (rr()-0.5)*0.1, ry = (rr()-0.5)*0.12, at = (gx, gy, gz, g, rx) => {   // place a piece in the stone's own leaning, turned, scaled frame
      const m = M4(x, 0.01, z, lean*0.6, ry, lean, new THREE.Vector3(sc, sc, sc)).multiply(M4(gx, gy, gz, rx || 0)); parts.push([g, m, set]); };
    if(kind === 0){ at(0, 0.3, 0, box(0.6, 0.6, 0.12)); at(0, 0.6, 0, cyl(0.3, 0.3, 0.12, 7), Math.PI/2); }                                  // rounded slab
    else if(kind === 1){ at(0, 0.38, 0, box(0.58, 0.76, 0.13)); at(0, 0.79, 0, box(0.66, 0.08, 0.17)); }                                   // square slab with a capped top
    else if(kind === 2){ at(0, 0.06, 0.02, box(0.42, 0.12, 0.3)); at(0, 0.55, 0, box(0.13, 0.95, 0.11)); at(0, 0.74, 0, box(0.52, 0.13, 0.11)); }   // cross on a base
    else { at(0, 0.24, 0, box(0.4, 0.48, 0.14)); at(0, 0.48, 0, box(0.283, 0.283, 0.14), 0); parts[parts.length-1][1].multiply(M4(0, 0, 0, 0, 0, Math.PI/4)); }   // short pointed marker
  };
  for(const zc of ROWS) for(const side of [-1, 1]) for(const xc of COLS){
    const x = side*xc, z = zc, used = rr() < 0.78; plots.push({x, z, used});
    if(!used) continue;
    const hzS = z-PLOT[1]/2+0.15, fresh = rr() < 0.15, set = v === 2 ? (rr() < 0.3 ? DST : ST) : one(rr() < 0.25 ? DST : ST);   // mossy stones are patched shade by shade
    stone(x+(rr()-0.5)*0.06, hzS, (rr()*4)|0, set);
    const mound = new THREE.SphereGeometry(1, 6, 2, 0, Math.PI*2, 0, Math.PI/2);
    parts.push([mound, M4(x, 0, z+0.15, 0, (rr()-0.5)*0.1, 0, new THREE.Vector3(0.42, fresh ? 0.2 : 0.12, 0.92)), fresh ? EARTH : GRASS]);
  }
  // ---- a yew tree and a bench just inside the gate ----
  const yx = hx-1.6, yz = hz-1.7;
  parts.push([cyl(0.16, 0.24, 1.4, 6), M4(yx, 0.7, yz), BARK]);
  for(const [y, r, h] of [[1.6, 1.45, 1.6], [2.6, 1.15, 1.6], [3.6, 0.75, 1.5]]) parts.push([cyl(0.05, r, h, 7), M4(yx, y+h/2-0.3, yz, 0, rr()*3, 0), YEW]);
  const bx = -hx+2.0, bz = hz-1.4;
  parts.push([box(1.5, 0.06, 0.36), M4(bx, 0.45, bz), one(WOOD)], [box(1.5, 0.22, 0.05), M4(bx, 0.72, bz-0.2, -0.12), one(WOOD)]);
  for(const s of [-1, 1]) parts.push([box(0.08, 0.45, 0.34), M4(bx+s*0.62, 0.225, bz), WOOD], [box(0.06, 0.82, 0.06), M4(bx+s*0.62, 0.41, bz-0.2), WOOD]);
  const out = {body:merge(parts), plots};
  // ---- gate: origin on the hinge (inner edge of the left pillar), reaching +x; pickets on two rails with a brace ----
  const gw = GATE-0.06, gp = [[box(0.09, 1.05, 0.08), M4(0.05, 0.6, 0), WOOD], [box(0.09, 1.05, 0.08), M4(gw-0.05, 0.6, 0), WOOD], [box(gw, 0.09, 0.05), M4(gw/2, 0.35, 0.05), WOOD], [box(gw, 0.09, 0.05), M4(gw/2, 0.9, 0.05), WOOD]];
  const np = 9; for(let i=0;i<np;i++){ const x = 0.13+i*(gw-0.26)/(np-1), h = 0.95+0.12*Math.sin(Math.PI*i/(np-1));   // pickets rise to the middle
    gp.push([box(0.08, h, 0.03), M4(x, 0.12+h/2, -0.01), one(WOOD)], [cyl(0, 0.057, 0.08, 4), M4(x, 0.12+h+0.04, -0.01, 0, Math.PI/4, 0), WOOD]); }
  const dl = Math.hypot(gw-0.2, 0.55); gp.push([box(0.08, dl, 0.04), M4(gw/2, 0.62, 0.07, 0, 0, -Math.atan2(gw-0.2, 0.55)), WOOD]);
  gp.push([box(0.12, 0.05, 0.1), M4(gw-0.03, 0.75, 0.06), IRON], [box(0.08, 0.05, 0.12), M4(0.0, 0.35, 0.06), IRON], [box(0.08, 0.05, 0.12), M4(0.0, 0.9, 0.06), IRON]);   // latch and hinges
  out.gate = merge(gp);
  return P.cache[key] = out;
}
function buildGraveyard(seed){
  const v = ((seed || 1)-1+300) % 3, geo = graveyardGeos(v), P = GRAVEYARD, g = new THREE.Group(), gate = new THREE.Group();
  const mk = (ge, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
  mk(geo.body, g); gate.position.set(-P.GATE/2+0.01, 0, P.L/2-P.THICK/2); g.add(gate); mk(geo.gate, gate);
  return {g, gate, seed, plots:geo.plots.map(p => ({...p})), variant:['grey granite', 'sandstone', 'old and mossy'][v], open:0};
}
function poseGraveyard(m, pose, t, dt){
  m.open += ((pose === 'open' ? 1 : 0)-m.open)*Math.min(1, dt*1.8);
  m.gate.rotation.y = 1.5*m.open;                                                     // swings into the graveyard
}
