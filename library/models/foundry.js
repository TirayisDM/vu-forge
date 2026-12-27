// ===== MODEL: foundry =====
// A large open stone foundry on a raised, level yard: low stone walls with 3.05 m (10 ft) and more of open air above them, stone piers carrying a shed (single slope) roof of slates, one short side fully open, a full stone wall with double doors on the other. Inside: a melting furnace with its stack through the roof, bellows, a sand bed for casting pigs, a crucible hearth. Outside the open end: fuel bin, ore heap, ash bay, stacked pigs. Size: building 4.57 x 9.14 m (15 x 30 ft), roof 6.1 m (20 ft), stack 7.6 m (25 ft), smoke to about 11.5 m; yard 7.62 x 18.29 m (25 x 60 ft), raised 0.30 m; 21.1 m (69 ft) long with its two ramps. Meshes: 20 (13 to 20 drawn; 9 of them smoke, haze and ash flakes). Triangles: 12,795 with everything showing.
// Pivots: roof (the whole roof, hide it to see inside), doors[0..1] (at the hinges, rotation.y), bellows (top board, hinged at the nozzle, rotation.x), flame (at the furnace mouth), flow (runner of molten metal, grows along z from the spout), pigs (metal in the moulds), ash (the ash heap, scaled), smoke[0..3] (off the stack), haze[0..2] (rolling out under the high eave), flakes[0..1] (falling ash).
// Poses: state (shows m.heat, m.blow, m.pour, m.cool, m.open, m.ashes, m.night), working, tapping, idle, cold, closed. Extra groups: none.
const FOUNDRY = {
  W:4.572, L:9.144, FLOOR:0.3,                                                 // building footprint (x, z); height of the floor and yard above the ground
  YARD:[7.62, 18.288],                                                         // the level ground: 1.52 m (5 ft) down each long side, 4.57 m (15 ft) at each short side
  WALL:1.22, OPEN:3.05, SLOPE:0.25, T:0.4,                                     // low wall height, clear opening above it on the low (-x) side, roof slope (rises to +x), wall thickness
  RAMP:{run:1.4, front:3.2, back:2.4},                                         // ramps outside the yard at each end: length, widths
  DOOR:{x:-0.9, w:1.6, h:2.6},                                                 // the entry in the back (-z) wall
  FURNACE:{x:0.95, z:-2.0, base:1.6, top:0.92, h:2.7, stack:7.1},              // melting furnace; stack height above the floor
  BED:{x:0.95, z:0.95, w:1.6, l:3.0},                                          // sand casting bed in front of the spout
  HEARTH:{x:-1.32, z:2.35, r:0.46, h:0.72},                                    // crucible hearth
  LIGHTS:[[0.95, 1.0, -0.7], [-1.32, 1.5, 2.35]], LIGHT:{color:'#ff9a48', range:9},   // where the game's lights go at night (strength from m.glow)
  SPOTS:{bellows:[0.25, -3.6, Math.PI/2], tap:[0.0, -0.8, 2.2], cast:[-0.15, 1.0, Math.PI/2], crucible:[-0.5, 2.35, -Math.PI/2], ashes:[-2.5, 7.65, Math.PI], fuel:[2.5, 7.65, Math.PI], ingots:[1.9, 8.45, Math.PI/2]},   // where workers stand on the yard (x, z, yaw); y is FLOOR
  TAP:18,                                                                      // seconds for one round of the tapping pose
  roofY(x){ return this.WALL+this.OPEN+(x+this.W/2)*this.SLOPE; },             // underside of the roof timbers above the floor, at x
  cache:{}
};
function foundryGeos(drop){
  const F = FOUNDRY, key = 'd'+drop; if(F.cache[key]) return F.cache[key];
  const S = a => a.map(col), W = F.W, L = F.L, T = F.T, FU = F.FURNACE, BD = F.BED, HE = F.HEARTH, D = F.DOOR, rr = mulberry(7741), rnd = (a, b) => a+(b-a)*rr();
  const STONE = S(['#8d877c', '#827c71', '#999286', '#777167', '#8a8070']), FSTONE = S(['#7d7468', '#71695f', '#877c6d', '#6b6259']), MORTAR = S(['#6b655c']), EDGE = S(['#7f796e', '#756f65', '#8b8478']);
  const EARTH = S(['#8b7a62', '#84735c', '#917f67', '#7d6d57']), FLOORC = S(['#6f6354', '#675c4e', '#756858']), WOOD = S(['#8a6a45', '#7d5f3d', '#96744c']), DWOOD = S(['#5e4630', '#56402c', '#664d35']);
  const SLATE = S(['#555b63', '#4c5259', '#5f656c', '#484d54', '#62635f']), IRON = S(['#4a4d52', '#53565b', '#44474c']), DARK = S(['#26262a', '#2e2e32']), COAL = S(['#1c1c20', '#25252a', '#2c2c31']);
  const ASH = S(['#6c6864', '#625e5a', '#787470', '#5a5753']), ORE = S(['#63402f', '#574034', '#6e4a3a', '#4f423c']), SAND = S(['#b39a6c', '#a88f63', '#bca375']), LEATH = S(['#5c3a22', '#66412a', '#53351f']), CLAY = S(['#7a4f3a', '#6d4634']), SOOT = col('#1f1d1c');
  const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
  // one colour a piece with a faint change from triangle to triangle; an optional soot(x, y, z) from 0 to 1 blackens it
  const merge = (parts, gain) => {
    const pos = [], cl = [], k = gain || 1;
    for(const [g0, m, set, soot, each] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; if(m) g.applyMatrix4(m); const Q = g.attributes.position, base = set[(rr()*set.length)|0];
      for(let i=0;i<Q.count;i+=3){ const c = each ? set[(rr()*set.length)|0] : base, j = 0.96+rr()*0.08, s = soot ? Math.max(0, Math.min(0.9, soot((Q.getX(i)+Q.getX(i+1)+Q.getX(i+2))/3, (Q.getY(i)+Q.getY(i+1)+Q.getY(i+2))/3, (Q.getZ(i)+Q.getZ(i+1)+Q.getZ(i+2))/3))) : 0;
        for(let v=0;v<3;v++){ pos.push(Q.getX(i+v), Q.getY(i+v), Q.getZ(i+v)); cl.push((c.r*j*(1-s)+SOOT.r*s)*k, (c.g*j*(1-s)+SOOT.g*s)*k, (c.b*j*(1-s)+SOOT.b*s)*k); } }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); out.computeVertexNormals(); out.userData.shared = true; return out;
  };
  const box = (a, b, c, sa, sb, sc) => new THREE.BoxGeometry(a, b, c, sa || 1, sb || 1, sc || 1), ico = (r, d) => new THREE.IcosahedronGeometry(r, d || 0), cyl = (a, b, h, n, open) => new THREE.CylinderGeometry(a, b, h, n, 1, !!open);
  const stone = (a, b, c) => { const g = box(a, b, c).toNonIndexed(), q = Array.from(g.attributes.position.array); q.splice(54, 18); const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); return o; };      // a block without its underside, which no one can see
  const beam = (P, a, b, w, h, set) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), o = new THREE.Object3D(); o.position.copy(A).add(B).multiplyScalar(0.5); o.lookAt(B); o.updateMatrix(); P.push([box(w, h, d.length()), o.matrix.clone(), set || DWOOD]); };
  const Y = F.FLOOR, P = [];                                                   // everything on the yard is measured from Y
  const nearFire = (k, r) => (x, y, z) => k*(1-Math.hypot(x-FU.x, z-FU.z)/r)+0.12*Math.max(0, y-Y-3)/2;
  // --- the yard: packed earth on a dry-stone edge, a ramp at each end
  const YW = F.YARD[0], YL = F.YARD[1], dirt = (x, y, z) => { const inside = Math.abs(x) < W/2 && Math.abs(z) < L/2; return inside ? 0.3+0.5*Math.max(0, 1-Math.hypot(x-FU.x, z-FU.z-1)/4) : 0.45*Math.max(0, 1-Math.hypot(x+2.5, z-6.9)/2.2)+0.5*Math.max(0, 1-Math.hypot(x-2.5, z-6.9)/2); };
  P.push([box(YW-0.12, Y+drop, YL-0.12, 9, 1, 22), M4(0, (Y-drop)/2, 0), EARTH, dirt, true]);
  const rows = Math.max(1, Math.round((Y+drop)/0.3)), rh = (Y+drop)/rows;
  const edge = (len, place) => { for(let r=0;r<rows;r++){ let u = -len/2; while(u < len/2-0.01){ let w = rnd(0.65, 1.15); if(len/2-u-w < 0.5) w = len/2-u; place(u+w/2, w-0.02, -drop+rh*(r+0.5), r === rows-1 ? rnd(0, 0.025) : 0); u += w; } } };
  for(const s of [1, -1]){ edge(YL, (u, w, y, h) => P.push([stone(0.34, rh+h, w), M4(s*(YW/2-0.17), y+h/2, u), EDGE])); edge(YW-0.7, (u, w, y, h) => P.push([stone(w, rh+h, 0.34), M4(u, y+h/2, s*(YL/2-0.17)), EDGE])); }
  const ramp = (w, s) => { const run = F.RAMP.run*(Y+drop)/Y, sh = new THREE.Shape(); sh.moveTo(-0.36, -drop); sh.lineTo(run, -drop); sh.lineTo(0, Y+0.03); sh.lineTo(-0.36, Y+0.03); sh.lineTo(-0.36, -drop);
    const g = new THREE.ExtrudeGeometry(sh, {depth:w, bevelEnabled:false, steps:3}); g.translate(0, 0, -w/2); g.rotateY(s > 0 ? -Math.PI/2 : Math.PI/2); P.push([g, M4(s > 0 ? 0 : D.x, 0, s*YL/2), EARTH, null, true]); };
  ramp(F.RAMP.front, 1); ramp(F.RAMP.back, -1);
  // --- the low walls: coursed stones the full thickness of the wall on a mortar core, broad coping on top
  const wall = nearFire(0.6, 3.4), cH = (F.WALL-0.14)/3;
  for(const s of [1, -1]){ const x = s*(W/2-T/2);
    P.push([box(T-0.1, F.WALL-0.05, L-0.1), M4(x, Y+F.WALL/2-0.025, 0), MORTAR]);
    for(let c=0;c<3;c++){ let z = -L/2; while(z < L/2-0.01){ let w = rnd(0.5, 0.95); if(L/2-z-w < 0.45) w = L/2-z; P.push([stone(T-rnd(0, 0.05), cH-0.025, w-0.025), M4(x, Y+cH*(c+0.5), z+w/2), STONE, wall]); z += w; } }
    for(let i=0;i<9;i++) P.push([stone(T+0.08, 0.14, L/9-0.02), M4(x, Y+F.WALL-0.07, -L/2+L/9*(i+0.5)), EDGE, wall]);
    // piers: stacked blocks from the wall top to the roof timbers
    for(const z of [-L/2+0.27, -1.45, 1.45, L/2-0.27]){ if(z < -4) continue; const top = F.roofY(s*(W/2-T/2))-0.24, n = Math.round((top-F.WALL)/0.42), h = (top-F.WALL)/n;
      for(let i=0;i<n;i++) P.push([stone(0.46-rnd(0, 0.05), h-0.02, 0.5-rnd(0, 0.06)), M4(x, Y+F.WALL+h*(i+0.5), z), STONE, wall]);
      P.push([box(0.36, top-F.WALL-0.1, 0.4), M4(x, Y+(F.WALL+top-0.1)/2, z), MORTAR], [stone(0.54, 0.12, 0.58), M4(x, Y+top-0.06, z), EDGE]); }
  }
  // --- the back wall: full height under the roof slope, with the entry
  const bz = -L/2+T/2, dL = D.x-D.w/2, dR = D.x+D.w/2, bh = 0.36;
  for(let c=0;c*bh<6;c++){ const y0 = c*bh, y1 = y0+bh, spans = y0 < D.h-0.05 ? [[-W/2, dL], [dR, W/2]] : [[-W/2, W/2]], lintel = y0 >= D.h-0.12 && y0 < D.h+0.2;
    for(const [a, b] of spans){ let x = a; while(x < b-0.01){ let w = rnd(0.45, 0.85); if(b-x-w < 0.4) w = b-x; const top = Math.min(y1, F.roofY(x+w/2)-0.1); if(top-y0 > 0.05) P.push([box(w-0.025, top-y0-0.022, T-rnd(0, 0.05)), M4(x+w/2, Y+(y0+top)/2, bz), lintel ? EDGE : STONE, (X, q, z) => z > bz+T/2-0.04 ? wall(X, q, z)+0.1 : 0.15*Math.max(0, q-Y-3.5)/2]); x += w; } } }
  for(const [a, b, y0, y1] of [[-W/2, dL, 0, D.h], [dR, W/2, 0, D.h]]) P.push([box(b-a-0.06, y1-y0, T-0.1), M4((a+b)/2, Y+(y0+y1)/2, bz), MORTAR]);
  { const q = new THREE.Shape(), e = W/2-0.03; q.moveTo(-e, D.h); q.lineTo(e, D.h); q.lineTo(e, F.roofY(e)+0.02); q.lineTo(-e, F.roofY(-e)+0.02); q.lineTo(-e, D.h);      // the core above the door follows the roof slope
    P.push([new THREE.ExtrudeGeometry(q, {depth:T-0.1, bevelEnabled:false}), M4(0, Y, bz-T/2+0.05), MORTAR]); }
  for(const x of [dL+0.05, dR-0.05]) P.push([box(0.1, D.h, 0.3), M4(x, Y+D.h/2, bz), DWOOD]);
  P.push([box(D.w+0.5, 0.26, T+0.08), M4(D.x, Y+D.h+0.03, bz), DWOOD]);
  P.push([stone(D.w, 0.05, T+0.3), M4(D.x, Y+0.025, bz), EDGE]);
  // --- the melting furnace: a tapering stone tower with an arched mouth, its stack going up through the roof
  const fS = (x, y, z) => { const q = y-Y; return 0.75*Math.max(0, 1-Math.hypot((x-FU.x)*1.2, (q-0.75)*0.8)/1.0)*(z > FU.z+0.4 ? 1 : 0.25)+0.95*Math.max(0, 1-(FU.stack-q)/1.1)+0.12; };
  const nF = 9, fh = FU.h/nF, mouth = 0.56;
  for(let c=0;c<nF;c++){ const y = Y+fh*(c+0.5), w = FU.base+(FU.top-FU.base)*Math.pow(c/(nF-1), 1.25), hf = w/2, d = 0.36, o = c % 2;
    P.push([stone(w-0.02, fh-0.02, d), M4(FU.x, y, FU.z-hf+d/2), FSTONE, fS]);
    for(const s of [1, -1]) P.push([stone(d, fh-0.02, w-d*(o ? 1 : 2)-0.02), M4(FU.x+s*(hf-d/2), y, FU.z+(o ? d/2 : 0)), FSTONE, fS]);
    if(c < 3){ const sw = (w-mouth)/2-(o ? d : 0); if(sw > 0.05) for(const s of [1, -1]) P.push([stone(sw, fh-0.02, d), M4(FU.x+s*(mouth/2+sw/2), y, FU.z+hf-d/2), FSTONE, fS]); }
    else P.push([box(w-(o ? d*2 : 0)-0.02, fh-0.02, d), M4(FU.x, y, FU.z+hf-d/2), c === 3 ? EDGE : FSTONE, fS]); }
  P.push([box(1.0, 0.02, 1.0), M4(FU.x, Y+fh*3+0.02, FU.z), DARK], [box(mouth+0.5, 0.05, 1.3), M4(FU.x, Y+0.03, FU.z), DARK]);
  for(const s of [1, -1]) P.push([box(0.02, fh*3, 0.9), M4(FU.x+s*(mouth/2+0.1), Y+fh*1.5, FU.z), DARK]); P.push([box(mouth+0.3, fh*3, 0.02), M4(FU.x, Y+fh*1.5, FU.z-0.3), DARK]);
  for(const c of [1.6, 5.3, 7.6]){ const w = FU.base+(FU.top-FU.base)*Math.pow(c/(nF-1), 1.25)+0.05; if(c > 3) P.push([box(w, 0.06, w), M4(FU.x, Y+fh*(c+0.1), FU.z), IRON]); }
  const nS = 11, sh = (FU.stack-FU.h)/nS; for(let c=0;c<nS;c++){ const w = 0.86-0.16*c/nS-(c % 2)*0.03; P.push([stone(w, sh-0.02, w), M4(FU.x, Y+FU.h+sh*(c+0.5), FU.z), FSTONE, fS]); }
  P.push([box(0.62, FU.stack-FU.h, 0.62), M4(FU.x, Y+(FU.stack+FU.h)/2, FU.z), MORTAR, fS]);
  for(const [x, z, w, d] of [[0.34, 0, 0.18, 0.86], [-0.34, 0, 0.18, 0.86], [0, 0.34, 0.5, 0.18], [0, -0.34, 0.5, 0.18]]) P.push([stone(w, 0.2, d), M4(FU.x+x, Y+FU.stack+0.1, FU.z+z), FSTONE, () => 0.7]);
  // spout from the mouth down to the bed
  const spZ = FU.z+FU.base/2, bedZ = BD.z-BD.l/2; P.push([box(0.3, 0.1, bedZ-spZ+0.45), M4(BD.x, Y+0.17, (spZ+bedZ)/2-0.1, 0.05), CLAY, () => 0.35]); for(const s of [1, -1]) P.push([box(0.06, 0.09, bedZ-spZ+0.3), M4(BD.x+s*0.13, Y+0.24, (spZ+bedZ)/2, 0.05), CLAY, () => 0.3]);
  // --- casting bed: sand in a stone kerb, a runner down the middle and moulds on both sides
  P.push([box(BD.w, 0.14, BD.l, 4, 1, 8), M4(BD.x, Y+0.07, BD.z), SAND, () => rr()*0.18, true]);
  for(const s of [1, -1]){ for(let i=0;i<4;i++) P.push([stone(0.12, 0.2, BD.l/4-0.02), M4(BD.x+s*(BD.w/2), Y+0.1, BD.z-BD.l/2+BD.l/4*(i+0.5)), EDGE, wall]); }
  for(let i=0;i<3;i++) P.push([stone((BD.w+0.12)/3-0.02, 0.2, 0.12), M4(BD.x+(i-1)*(BD.w+0.12)/3, Y+0.1, BD.z+BD.l/2), EDGE]);
  P.push([box(0.15, 0.01, BD.l-0.25), M4(BD.x, Y+0.142, BD.z-0.08), DARK]);
  const moulds = []; for(let i=0;i<7;i++) for(const s of [1, -1]) moulds.push([BD.x+s*0.4, BD.z-BD.l/2+0.42+i*0.36]);
  for(const [x, z] of moulds) P.push([box(0.56, 0.01, 0.17), M4(x, Y+0.143, z), DARK]);
  // --- bellows stand behind the furnace, nozzle into its back
  const bx = FU.x, nz = FU.z-FU.base/2-0.12, BL = 1.05, by = 0.72;
  P.push([box(0.56, by-0.06, BL*0.86), M4(bx, Y+(by-0.06)/2, nz-BL*0.55), DWOOD, wall], [cyl(0.05, 0.08, 0.4, 6), M4(bx, Y+by, nz+0.08, Math.PI/2), IRON]);
  const pear = new THREE.Shape(); pear.moveTo(-0.08, 0); pear.lineTo(-0.2, 0.35); pear.lineTo(-0.33, 0.75); pear.lineTo(-0.24, BL); pear.lineTo(0.24, BL); pear.lineTo(0.33, 0.75); pear.lineTo(0.2, 0.35); pear.lineTo(0.08, 0); pear.lineTo(-0.08, 0);
  const board = () => { const g = new THREE.ExtrudeGeometry(pear, {depth:0.045, bevelEnabled:false}); g.rotateX(-Math.PI/2); return g; };       // flat in xz, running to -z from the nozzle
  P.push([board(), M4(bx, Y+by-0.05, nz), WOOD]);
  // --- crucible hearth: a round stone ring with a clay pot standing in the coals
  for(let c=0;c<3;c++) for(let i=0;i<8;i++){ const a = (i+c*0.5)/8*Math.PI*2; P.push([stone(0.35, HE.h/3-0.02, 0.2), M4(HE.x+Math.sin(a)*(HE.r-0.08), Y+HE.h/3*(c+0.5), HE.z+Math.cos(a)*(HE.r-0.08), 0, a), FSTONE, (x, y) => (y-Y)/HE.h*0.45]); }
  P.push([cyl(HE.r-0.1, HE.r-0.1, HE.h-0.12, 8), M4(HE.x, Y+HE.h/2-0.06, HE.z), COAL], [cyl(0.17, 0.12, 0.34, 8), M4(HE.x, Y+HE.h+0.1, HE.z), CLAY, () => 0.35]);
  // --- tools along the low wall: ladles, tongs, rakes, leaning on the -x wall
  for(const [z, kind] of [[-2.6, 0], [-2.25, 1], [-1.9, 2], [0.2, 0], [0.55, 1]]){ const x = -W/2+T+0.06, lean = 0.16, len = 1.75, tx = h => x+0.26-h*Math.sin(lean);
    P.push([cyl(0.022, 0.022, len, 5), M4(tx(len/2), Y+0.05+len/2*Math.cos(lean), z, 0, 0, lean), kind === 1 ? IRON : WOOD]);
    if(kind === 0) P.push([cyl(0.13, 0.09, 0.15, 7), M4(tx(0)+0.02, Y+0.09, z), IRON]); if(kind === 1) P.push([box(0.04, 0.05, 0.16), M4(tx(0), Y+0.05, z), IRON]); if(kind === 2) P.push([box(0.04, 0.12, 0.42), M4(tx(0), Y+0.07, z), IRON]); }
  // --- ash: drifts at the furnace foot, along the walls and out of the open end
  const drift = (x, z, r, set) => P.push([ico(r, 1), M4(x, Y+0.005, z, 0, rnd(0, 6), 0, rnd(0.9, 1.5), 0.07, rnd(0.7, 1.2)), set || ASH, null, true]);
  for(const [x, z, r] of [[0.35, -1.0, 0.3], [1.55, -0.95, 0.26], [-0.1, -2.1, 0.32], [-1.6, 1.6, 0.26], [-0.75, 2.85, 0.24], [-1.65, 3.3, 0.3], [1.5, 3.2, 0.34], [-0.6, 4.7, 0.36], [-1.7, 5.4, 0.34], [-1.5, -0.9, 0.24]]) drift(x, z, r*1.2);
  for(let i=0;i<9;i++){ const r = rnd(0.05, 0.11); P.push([ico(r), M4(rnd(0.3, 1.7), Y+r*0.5, rnd(2.75, 4.1), rnd(0, 3), rnd(0, 3)), DARK]); }        // slag
  // --- outside the open end: ash bay (left), fuel bin and ore heap (right), stacked pigs; the middle 3 m stay clear for a wagon
  const bay = (x, z) => { for(let c=0;c<2;c++){ for(let i=0;i<3;i++) P.push([stone(0.58, 0.28, 0.26), M4(x+(i-1)*0.6, Y+0.15+c*0.3, z-0.85), STONE, () => 0.15]); for(const s of [1, -1]) for(let i=0;i<2;i++) P.push([stone(0.26, 0.28, 0.62), M4(x+s*0.9, Y+0.15+c*0.3, z-0.4+i*0.64), STONE, () => 0.15]); } };
  bay(-2.5, 6.6); bay(2.5, 6.6);
  for(let i=0;i<30;i++){ const u = rnd(-1, 1), v = rnd(-1, 0.9), r = rnd(0.12, 0.2); P.push([ico(r), M4(2.5+u*0.6, Y+r*0.4+0.5*Math.max(0, 1-Math.hypot(u, v)*0.9)*rnd(0.5, 1), 6.55+v*0.6, 0, rnd(0, 3), 0, 1, 0.8, 1), COAL]); }
  for(let i=0;i<18;i++){ const a = rnd(0, 6.3), q = Math.sqrt(rr()), r = rnd(0.12, 0.2); P.push([ico(r), M4(-2.75+Math.cos(a)*q*0.55, Y+r*0.4+0.34*(1-q), 8.35+Math.sin(a)*q*0.42, rnd(0, 3), rnd(0, 3)), ORE]); }
  for(let c=0;c<3;c++) for(let i=0;i<4-c;i++){ const u = (i-(3-c)/2)*0.2; P.push([box(0.15, 0.1, 0.56), M4(2.7+u, Y+0.05+c*0.105, 8.45), IRON]); }
  const base = merge(P);
  // --- the roof: wall plates, rafters, a board deck, overlapping slates, and lead round the stack
  const R = [], ov = 0.45, x0 = -W/2-ov, x1 = W/2+ov, z0 = -L/2-0.35, z1 = L/2+0.45, ang = Math.atan(F.SLOPE), ry = x => Y+F.roofY(x), sl = (x1-x0)/Math.cos(ang), hazeSoot = (x, y, z) => 0.45*Math.max(0, 1-Math.hypot(x-FU.x, z-FU.z)/3.6);
  for(const s of [1, -1]){ const x = s*(W/2-T/2); R.push([box(0.24, 0.24, L+0.3), M4(x, ry(x)-0.12, 0.05), DWOOD]); }
  for(const z of [-1.45, 1.45, L/2-0.27]) R.push([box(W-T, 0.2, 0.2), M4(0, ry(-W/2)-0.1, z), DWOOD]);                       // tie beams
  for(const z of [1.45, L/2-0.27]) beam(R, [W/2-T, ry(-W/2)-0.1, z], [0.5, ry(0.5), z], 0.14, 0.14);
  for(let i=0;i<9;i++){ const z = -L/2+0.15+i*(L-0.3)/8; R.push([box(sl, 0.15, 0.11), M4((x0+x1)/2, ry(0)+0.07, z, 0, 0, ang), WOOD, hazeSoot]); }
  R.push([box(sl, 0.04, z1-z0, 4, 1, 8), M4((x0+x1)/2-Math.sin(ang)*0.17, ry(0)+0.165, (z0+z1)/2, 0, 0, ang), WOOD, (x, y, z) => 0.3+hazeSoot(x, y, z), true]);
  const nr = 9, step = sl/nr, nor = [-Math.sin(ang), Math.cos(ang)], along = [Math.cos(ang), Math.sin(ang)];
  for(let r=0;r<nr;r++){ const s = -sl/2+step*(r+0.5); let z = z0-0.03; while(z < z1+0.02){ let w = rnd(0.62, 0.95); if(z1+0.03-z-w < 0.4) w = z1+0.03-z; const h = 0.215+rnd(0, 0.012), X = along[0]*s+nor[0]*h, YY = ry(0)+along[1]*s+nor[1]*h;
      R.push([stone(step+0.1, 0.045, w-0.012), M4(X, YY, z+w/2, 0, 0, ang-0.06), SLATE, (x, y, q) => 0.55*Math.max(0, 1-Math.hypot(x-FU.x, q-FU.z)/1.9)]); z += w; } }
  R.push([box(1.05, 0.12, 1.05), M4(FU.x-0.05, ry(FU.x)+0.27, FU.z, 0, 0, ang), IRON]);
  const roof = merge(R);
  // --- doors: two plank leaves with iron straps, built from the hinge out along +x
  const lw = D.w/2-0.06, leaf = merge([...[0, 1, 2].map(i => [box(lw/3-0.01, D.h-0.12, 0.06), M4(lw/3*(i+0.5), D.h/2+0.03, 0), WOOD]), ...[0.45, D.h-0.45].map(y => [box(lw*0.9, 0.09, 0.09), M4(lw*0.45, y, 0), IRON]), [box(0.05, 0.22, 0.14), M4(lw-0.09, 1.1, 0), DARK]]);
  const bel = merge([[board(), null, WOOD], [(() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(BL, 0); s.lineTo(BL, -0.34); s.lineTo(0, 0); const g = new THREE.ExtrudeGeometry(s, {depth:0.46, bevelEnabled:false}); g.translate(0, 0, -0.23); g.rotateY(Math.PI/2); return g; })(), M4(0, 0, 0), LEATH, null, true], [box(0.06, 0.06, 0.45), M4(0, 0.09, -BL-0.08), DWOOD]]);
  // --- hot things, each in day colours and in brighter night ones (vertex colours above 1, still chickMat)
  const HOT = {ember:['#a8361a', '#8a2c18', '#5a2620'], bright:['#ffb43a', '#ffd062', '#ff8a24', '#ff6a1e'], molten:['#ffc04a', '#ffd66e', '#ffae34'], red:['#b53c1c', '#a03318', '#c24a22'], flame:['#ff9a2a', '#ffc246', '#ff7a1c']};
  const pair = (make, name, k) => { const cs = S(HOT[name]); return [merge(make(cs)), merge(make(cs), k || 2.2)]; };
  const seedAt = (n, f) => cs => { const q = mulberry(n), u = (a, b) => a+(b-a)*q(); return f(cs, u); };
  const coals = seedAt(91, (cs, u) => { const A = []; for(let i=0;i<16;i++) A.push([ico(u(0.09, 0.14)), M4(FU.x+u(-0.22, 0.22), Y+0.12+u(0, 0.16), FU.z+u(-0.15, 0.62), u(0, 3), u(0, 3)), cs, null, true]);
    for(let i=0;i<11;i++){ const a = i/11*Math.PI*2; A.push([ico(u(0.06, 0.09)), M4(HE.x+Math.cos(a)*0.25, Y+HE.h-0.02, HE.z+Math.sin(a)*0.25, u(0, 3), u(0, 3)), cs, null, true]); } return A; });
  const coalsOut = merge(coals(COAL)), hot = {ember:pair(coals, 'ember', 1.8), bright:pair(coals, 'bright')};
  const flame = pair(seedAt(92, (cs, u) => Array.from({length:6}, (_, i) => { const h = u(0.35, 0.62); return [new THREE.ConeGeometry(u(0.07, 0.11), h, 5), M4(((i % 3)-1)*0.15, h/2, u(-0.12, 0.12), u(-0.15, 0.15), 0, u(-0.2, 0.2)), cs, null, true]; })), 'flame', 2.4);
  // the crucible's metal; the running metal (from the spout, growing to +z); the pigs in their moulds
  const pot = pair(cs => [[cyl(0.14, 0.14, 0.02, 8), M4(HE.x, Y+HE.h+0.265, HE.z), cs, null, true]], 'molten'), fl = BD.z+BD.l/2-0.2-spZ+0.25;
  const flowG = pair(cs => [[box(0.13, 0.03, bedZ-spZ+0.45), M4(0, 0.075, (bedZ-spZ+0.45)/2-0.02, 0.05), cs, null, true], [box(0.13, 0.025, fl-(bedZ-spZ)-0.25, 1, 1, 5), M4(0, 0, (fl+(bedZ-spZ)+0.25)/2), cs, null, true]], 'molten');
  const pigsM = cs => moulds.map(([x, z]) => [box(0.54, 0.035, 0.15), M4(x, 0.0175, z), cs]), pigs = {molten:pair(pigsM, 'molten'), red:pair(pigsM, 'red', 1.6), iron:merge(pigsM(IRON))};
  // --- ash heap in its bay, smoke, haze, flakes of ash
  const ash = merge([[(() => { const g = new THREE.ConeGeometry(0.78, 0.62, 11, 3); const p = g.attributes.position; for(let i=0;i<p.count;i++){ const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1+0.1*Math.sin(a*3+p.getY(i)*5), top = p.getY(i) > 0.3; p.setXYZ(i, top ? 0 : p.getX(i)*k, p.getY(i)*(top ? 0.85 : 1)+0.31, top ? 0 : p.getZ(i)*k*0.92); } return g; })(), null, ASH, null, true],
    ...Array.from({length:7}, () => { const a = rnd(0, 6.3), r = rnd(0.04, 0.08); return [ico(r), M4(Math.cos(a)*rnd(0.3, 0.7), rnd(0.03, 0.2), Math.sin(a)*rnd(0.3, 0.6)), COAL]; })]);
  const puff = (hex, n, r) => merge(Array.from({length:n}, () => [ico(r*rnd(0.7, 1.15), 1), M4(rnd(-0.8, 0.8)*r, rnd(-0.5, 0.5)*r, rnd(-0.8, 0.8)*r, rnd(0, 3), rnd(0, 3), 0, 1, 0.85, 1), S(hex), null, true]));
  const smoke = [0, 1, 2, 3].map(() => puff(['#6f6b67', '#64605c', '#7a7671'], 3, 0.56)), haze = [0, 1, 2].map(() => puff(['#a5a19b', '#99958f', '#b0aca6'], 3, 0.26));
  const flakes = [0, 1].map(() => merge(Array.from({length:22}, () => [new THREE.TetrahedronGeometry(rnd(0.025, 0.045)), M4(rnd(-1.6, 1.8), rnd(-1.2, 1.2), rnd(-2, 2), rnd(0, 3), rnd(0, 3)), ASH])));
  return F.cache[key] = {base, roof, leaf, bel, coalsOut, hot, flame, pot, flow:flowG, pigs, ash, smoke, haze, flakes, at:{nozzle:[bx, Y+by, nz], flow:[BD.x, Y+0.155, spZ-0.25], bed:Y+0.146}};
}
function buildFoundry(seed, opts){
  // opts.drop: metres the stone edge and the ramps reach below the origin, for a site that falls away (default 0, flat ground)
  const F = FOUNDRY, geo = foundryGeos(Math.max(0, (opts && opts.drop) || 0)), G = () => new THREE.Group(), g = G(), Y = F.FLOOR, D = F.DOOR;
  const mk = (ge, p, still) => { const o = new THREE.Mesh(ge, chickMat); o.castShadow = !still; o.receiveShadow = !still; p.add(o); return o; };
  const at = (x, y, z) => { const o = G(); o.position.set(x, y, z); g.add(o); return o; };
  mk(geo.base, g); const roof = at(0, 0, 0); mk(geo.roof, roof);
  const doors = [1, -1].map(s => { const d = at(D.x-s*(D.w/2-0.1), Y+0.05, -F.L/2+0.12); mk(geo.leaf, d).rotation.y = s > 0 ? 0 : Math.PI; return d; });
  const bellows = at(...geo.at.nozzle); mk(geo.bel, bellows);
  const coals = mk(geo.coalsOut, g), pot = mk(geo.pot[0], g, true); coals.castShadow = false;
  const flame = at(F.FURNACE.x, Y+0.2, F.FURNACE.z+0.42), flameM = mk(geo.flame[0], flame, true);
  const flow = at(...geo.at.flow), flowM = mk(geo.flow[0], flow, true), pigs = at(0, geo.at.bed, 0), pigsM = mk(geo.pigs.iron, pigs);
  const ash = at(-2.5, Y, 6.65); mk(geo.ash, ash); ash.rotation.y = (seed >>> 0)*1.7;
  const loose = a => a.map(ge => { const p = at(0, 0, 0); mk(ge, p, true); return p; });
  return {g, roof, doors, bellows, flame, flow, pigs, ash, smoke:loose(geo.smoke), haze:loose(geo.haze), flakes:loose(geo.flakes), seed, geo, parts:{coals, pot, flame:flameM, flow:flowM, pigs:pigsM},
    heat:0.8, blow:true, pour:0, cool:0, open:1, ashes:0.7, night:false, glow:0, k:{pump:0}};
}
function poseFoundry(m, pose, t, dt){
  const F = FOUNDRY, Y = F.FLOOR, FU = F.FURNACE, geo = m.geo, M = m.parts, c01 = x => Math.max(0, Math.min(1, x)), sm = x => { x = c01(x); return x*x*(3-2*x); }, set = (o, ge) => { if(o.geometry !== ge) o.geometry = ge; };
  if(pose === 'working') Object.assign(m, {heat:0.85, blow:true, pour:1, cool:0.7, open:1});
  if(pose === 'idle') Object.assign(m, {heat:0.3, blow:false, pour:1, cool:1, open:1});
  if(pose === 'cold') Object.assign(m, {heat:0, blow:false, pour:0, cool:1, open:1});
  if(pose === 'closed') Object.assign(m, {heat:0.15, blow:false, pour:0, cool:1, open:0});
  if(pose === 'tapping'){ const u = (t % F.TAP)/F.TAP; Object.assign(m, {heat:1, blow:u > 0.5, open:1, pour:u < 0.96 ? c01(u/0.42) : 0, cool:c01((u-0.5)/0.4)}); }
  const n = m.night ? 1 : 0, heat = c01(m.heat), lit = heat > 0.04, flick = 1+0.05*Math.sin(t*9.1+m.seed)+0.04*Math.sin(t*14.3);
  // doors swing outward
  const a = 1.9*sm(m.open); m.doors[0].rotation.y = a; m.doors[1].rotation.y = -a;
  // bellows: a slow lift and a quicker push, one stroke every 2.6 s, starting and stopping gently
  m.k.pump += ((m.blow ? 1 : 0)-m.k.pump)*Math.min(1, (dt || 0)*3); const u = (t % 2.6)/2.6, lift = u < 0.6 ? sm(u/0.6) : 1-sm((u-0.6)/0.4); m.bellows.rotation.x = 0.05+0.27*lift*m.k.pump;
  const blast = (1-lift)*m.k.pump;
  // fire in the furnace and the crucible hearth
  set(M.coals, lit ? geo.hot[heat > 0.45 ? 'bright' : 'ember'][n] : geo.coalsOut);
  m.flame.visible = heat > 0.25; set(M.flame, geo.flame[n]); m.flame.scale.set(1, Math.max(0.01, (0.35+0.75*heat+0.35*blast)*flick), 1); m.flame.rotation.z = 0.06*Math.sin(t*3.1);
  M.pot.visible = heat > 0.45; set(M.pot, geo.pot[n]);
  // metal: runs down the spout and the runner (pour 0 to 0.45), fills the moulds (0.35 to 1), then cools from bright to red to iron
  const pour = c01(m.pour), cool = c01(m.cool), run = c01(pour/0.45), fill = c01((pour-0.35)/0.65);
  m.flow.visible = run > 0.01 && cool < 0.12; set(M.flow, geo.flow[n]); m.flow.scale.z = Math.max(0.01, run);
  m.pigs.visible = fill > 0.01; m.pigs.scale.y = Math.max(0.02, fill); set(M.pigs, cool < 0.35 ? geo.pigs.molten[n] : cool < 0.8 ? geo.pigs.red[n] : geo.pigs.iron);
  const as = Math.cbrt(c01(m.ashes)); m.ash.visible = as > 0.05; m.ash.scale.setScalar(Math.max(0.01, as));
  // smoke off the stack, leaning downwind (+x); thicker with the heat and each push of the bellows
  m.smoke.forEach((q, i) => { const v = (t/6.4+i/m.smoke.length) % 1, s = (0.35+0.75*heat)*(0.45+1.25*v)*sm(v/0.08)*(1-sm((v-0.6)/0.4)); q.visible = lit && s > 0.02; q.scale.setScalar(Math.max(0.001, s)); q.position.set(FU.x+2.6*v*v+0.12*Math.sin(t*0.6+i), Y+FU.stack+0.15+4.2*Math.pow(v, 0.85), FU.z+0.2*Math.sin(t*0.45+i*2)); q.rotation.y = v*1.6+i; });
  // haze that gathers under the roof and rolls out below the high eave
  m.haze.forEach((q, i) => { const v = (t/7.5+i/m.haze.length) % 1, x = 1.2+2.7*v, s = c01((heat-0.2)/0.6)*(0.5+0.8*v)*sm(v/0.12)*(1-sm((v-0.6)/0.4)); q.visible = s > 0.02; q.scale.setScalar(Math.max(0.001, s)); q.position.set(x, Y+(x < 2.6 ? F.roofY(x)-0.55 : F.roofY(2.6)-0.55+(x-2.6)*1.1), [-0.3, 2.6, -2.9][i]+0.3*Math.sin(t*0.3+i)); q.rotation.y = v+i; });
  // flakes of ash sifting down over the downwind side of the roof and yard
  m.flakes.forEach((q, i) => { const v = (t/9+i*0.5) % 1; q.visible = heat > 0.3; q.scale.setScalar(Math.max(0.001, sm(v/0.15)*(1-sm((v-0.8)/0.2)))); q.position.set(2.6+1.8*v, 7.6-4.6*v, FU.z+1.2*i+0.4*Math.sin(t*0.5+i)); q.rotation.y = 0.5*Math.sin(t*0.4+i*2); });
  m.glow = lit ? c01(0.15+0.75*heat+0.15*blast+(cool < 0.35 ? 0.35*fill : 0))*flick : 0;
}
