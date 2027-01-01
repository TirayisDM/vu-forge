// ===== MODEL: fisher hut =====
// A fisherman's hut: a lean-to of weathered boards on a low dry-stone footing, a shaggy reed roof held down by poles and hanging stones, and an open front that two halves of an old sail close off at night. Inside, a straw bed for each fisherman, one to three; outside, a net with floats, spare poles and a lantern.
// Size: 4.9 m wide x 4.0 m deep x 2.85 m high with the roof (16 x 13 x 9.4 ft); the floor 4.2 x 2.8 m (13.8 x 9.2 ft); the front 2.2 m (7.2 ft) clear. Meshes: 5, and 1 more when the lantern is lit. Triangles: about 6,900.
// Pivots: curtainL, curtainR (each at its own front post, on the rail; scale.x gathers it there, rotation.x swings it), beds and lamp (hidden and shown).
// Poses: day, night, breeze, state (drive m.close and m.night). Extra groups: none.
const FISHERHUT = {
  W:4.2, D:2.8, FRONT:2.45, BACK:1.25, RAIL:[2.2, 1.5],      // m: floor; height of the roof's underside at the front and back walls; the curtain rail [y, z]
  PLOT:[9.4, 6.4], BEDS:3, LIGHT:{at:[1.62, 1.78, 1.86], color:'#ffb45e', range:6},      // the ground it wants with its racks and bucket; most fishermen; where a game light belongs, its strength is m.glow
  // places for the game, [x, z, yaw], in the hut's own frame
  SPOTS:{door:[0, 2.5, 0], inside:[0, 0.9, 0], beds:[[-1.35, -0.3, 0], [0, -0.3, 0], [1.35, -0.3, 0]], bucket:[-1.75, 2.15, 0.5], racks:[[3.4, -0.35, Math.PI/2], [-3.4, -0.1, Math.PI/2], [3.45, 2.55, 0.65]]},
  LOOKS:[['old sail', ['#cfc3a4', '#c4b797', '#d9ceb1'], ['#a9805a', '#8d9aa0']], ['tanned sail', ['#9a5338', '#8c4a32', '#a75f42'], ['#c2a980', '#6f3a29']], ['blue cloth', ['#5f7c8c', '#56717f', '#6b8998'], ['#c9bd9e', '#46606d']]],
  POSES:['day', 'night', 'breeze', 'state'], cache:{}
};
function fisherHutGeos(look){
  look = look || 0; if(FISHERHUT.cache[look]) return FISHERHUT.cache[look];
  const W = FISHERHUT, rr = mulberry(6173+look*41), PI = Math.PI, hw = W.W/2, hd = W.D/2, S = a => a.map(col), mul = (a, f) => a.map(c => c.clone().multiplyScalar(f));
  const BOARD = ['#8b8171', '#7d7364', '#978d7b', '#857560', '#746a5c'].map(h => S([h, h]).map((c, i) => c.multiplyScalar(i ? 0.93 : 1))), POLE = S(['#6f5a42', '#64503a', '#7a654b']), CUT = S(['#b59a70', '#a88d64']), DARK = S(['#3f3429', '#372d23']);
  const STONE = ['#8a857a', '#79746a', '#98938a', '#6d685f'].map(h => S([h])), EARTH = S(['#6b5a43', '#63533d', '#736249']), REED = ['#a8925f', '#9a8453', '#b49f6c', '#8c784b'].map(h => S([h, h]).map((c, i) => c.multiplyScalar(i ? 0.9 : 1))), ROPE = S(['#b3a077', '#a29068']);
  const NET = S(['#8d8a72', '#7e7b65']), FLOAT = S(['#b5502f', '#c05c38']), IRON = S(['#45423f', '#3b3836']), STRAW = S(['#c0a862', '#b29a57', '#ccb570']), SAIL = S(W.LOOKS[look][1]), PATCH = W.LOOKS[look][2].map(h => S([h]));
  const V = (x, y, z) => new THREE.Vector3(x, y, z), M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(V(x || 0, y || 0, z || 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), V(sx || 1, sy || 1, sz || 1));
  const merge = parts => {
    const pos = [], cl = [];
    for(const [g0, m, pick] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; if(m) g.applyMatrix4(m); const Q = g.attributes.position;
      for(let i=0;i<Q.count;i+=3){ const set = typeof pick === 'function' ? pick((Q.getX(i)+Q.getX(i+1)+Q.getX(i+2))/3, (Q.getY(i)+Q.getY(i+1)+Q.getY(i+2))/3) : pick, c = set[(rr()*set.length)|0];
        for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); } }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); out.userData.shared = true; return out;
  };
  const box = (a, b, c) => new THREE.BoxGeometry(a, b, c), cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n || 6), ico = r => new THREE.IcosahedronGeometry(r, 0), any = a => a[(rr()*a.length)|0], j = k => (rr()-0.5)*k;
  const rod = (a, b, r0, r1, n) => { const d = b.clone().sub(a), g = cyl(r1, r0, d.length(), n || 5); g.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1))); return g; };
  const slope = (W.FRONT-W.BACK)/W.D, tilt = Math.atan(slope), roofY = z => W.BACK+(z+hd)*slope, hut = [];      // roofY: the underside of the roof
  // ---- the floor, and a footing of laid stones round the back and sides, set into the ground
  hut.push([box(W.W-0.1, 0.3, W.D-0.1), M4(0, -0.11, 0.02), EARTH], [box(1.5, 0.12, 0.34), M4(0, -0.01, hd+0.2, 0, 0.03), STONE[0]]);
  const course = (L, put) => { for(let k=0;k<3;k++){ let x = -L/2; while(x < L/2-0.02){ const w = Math.min(0.26+rr()*0.24, L/2-x), q = w < 0.1 ? 0.1 : w; hut.push([box(q-0.015, 0.19, 0.24+rr()*0.05), put(x+q/2, -0.17+k*0.19, j(0.02), j(0.05)), any(STONE)]); x += q; } } };
  course(W.W+0.1, (x, y, o, a) => M4(x, y, -hd+o, 0, a)); for(const s of [1, -1]) course(W.D-0.1, (x, y, o, a) => M4(s*hw+o, y, x-0.02, 0, PI/2+a));
  // ---- boards standing on it, each its own shade, width and lean, cut to the roof
  const wall = (L, put, top) => { let x = -L/2; while(x < L/2-0.03){ const w = Math.min(0.17+rr()*0.08, L/2-x), h = top(x+w/2)-0.3-rr()*0.03; hut.push([box(w-0.012, h, 0.032+rr()*0.014), put(x+w/2, 0.3+h/2, j(0.014), j(0.014)), any(BOARD)]); x += w; } };
  wall(W.W, (x, y, o, a) => M4(x, y, -hd+o, 0, 0, a), () => W.BACK); for(const s of [1, -1]) wall(W.D, (x, y, o, a) => M4(s*hw+o, y, x, a, PI/2), x => roofY(x)-0.03);
  hut.push([box(W.W-0.1, 0.07, 0.05), M4(0, 0.82, -hd+0.05), POLE]); for(const s of [1, -1]) hut.push([rod(V(s*(hw-0.05), 0.5, -hd+0.1), V(s*(hw-0.05), 1.95, hd-0.1), 0.032, 0.032), null, POLE]);
  // ---- the frame: round posts, a beam across the front, rafters that stand out past the eaves
  for(const s of [1, -1]){ hut.push([rod(V(s*hw, -0.35, hd), V(s*hw, W.FRONT, hd), 0.085, 0.07, 7), null, POLE], [rod(V(s*hw, -0.35, -hd), V(s*hw, W.BACK, -hd), 0.07, 0.06), null, POLE], [cyl(0.1, 0.1, 0.1, 7), M4(s*hw, W.FRONT-0.13, hd), ROPE], [rod(V(s*hw, 1.75, hd), V(s*(hw-0.55), W.FRONT-0.1, hd), 0.04, 0.035), null, POLE]); }
  hut.push([rod(V(-hw-0.22, W.FRONT-0.06, hd), V(hw+0.22, W.FRONT-0.03, hd), 0.07, 0.06, 7), null, POLE], [rod(V(-hw-0.02, W.RAIL[0], W.RAIL[1]), V(hw+0.02, W.RAIL[0], W.RAIL[1]), 0.02, 0.02), null, CUT]);
  for(let i=0;i<6;i++){ const x = -hw-0.06+i*(W.W+0.12)/5, z0 = -hd-0.38, z1 = hd+0.52+rr()*0.1; hut.push([rod(V(x, roofY(z0)+0.03, z0), V(x+j(0.05), roofY(z1)+0.03, z1), 0.042, 0.036), null, (X, Y) => POLE], [cyl(0.037, 0.037, 0.01, 5), M4(x, roofY(z1)+0.03, z1+0.003, PI/2-tilt), CUT]); }
  // ---- the roof: dark boards, then reeds in overlapping courses from the back eave up, each bundle a little longer or shorter than the next
  const at = (x, z, up) => { const y = roofY(z)+0.075+up; return [x, y, z]; }, wide = W.W+0.62, z0 = -hd-0.42, z1 = hd+0.42, LEN = (z1-z0)/Math.cos(tilt);
  hut.push([box(wide-0.1, 0.03, LEN-0.1), M4(...at(0, (z0+z1)/2, 0), -tilt), DARK]);
  const ROWS = 5, step = (z1-z0)/ROWS; for(let k=0;k<ROWS;k++){ const n = 15, w = wide/n; for(let i=0;i<n;i++){ const l = step*1.45/Math.cos(tilt)+j(0.16), zc = z0+(k+0.5)*step+step*0.1-l*0.02+j(0.03), q = at(-wide/2+(i+0.5)*w+j(0.03), Math.min(zc, z1-l*Math.cos(tilt)/2+0.05+j(0.05)), 0.075+k*0.004); hut.push([cyl(0.5, 0.5, l, 5).scale(w*1.16, 1, 0.115+rr()*0.03), M4(q[0], q[1], q[2], PI/2-tilt+0.06+j(0.02), 0, 0).multiply(M4(0, 0, 0, 0, j(0.02))), any(REED)]); } }
  // two poles laid over the reeds, tied down with ropes that end in stones at the sides
  for(const z of [-0.85, 0.95]){ const y = roofY(z)+0.27; hut.push([rod(V(-wide/2-0.13, y, z), V(wide/2+0.13, y+0.02, z), 0.035, 0.03), null, POLE]); for(const s of [1, -1]){ const x = s*(wide/2+0.07), b = y-0.55-rr()*0.12; hut.push([rod(V(x, y+0.02, z), V(x, b, z), 0.012, 0.012, 4), null, ROPE], [ico(0.1), M4(x, b-0.06, z, rr()*3, rr()*3, 0, 1, 0.85, 1), any(STONE)]); } }
  // ---- a net hung to dry on the right-hand wall, sagging between its pegs, with floats along its foot
  { const X = hw+0.07, top = z => 1.5+0.13*Math.cos((z+0.1)*4.2), low = z => 0.5+0.1*Math.sin(z*5), N = 9; const P = (i, k) => { const z = -0.95+i*1.95/N, u = k/5; return V(X+0.05*Math.sin(u*PI), lerpN(top(z), low(z), u), z); };
    for(let i=0;i<=N;i++) for(let k=0;k<5;k++) if(i < N || k % 2 === 0){ if(i < N) hut.push([rod(P(i, k), P(i+1, k+1), 0.007, 0.007, 3), null, NET]); if(i > 0) hut.push([rod(P(i, k), P(i-1, k+1), 0.007, 0.007, 3), null, NET]); }
    for(let i=0;i<N;i++) hut.push([rod(P(i, 0), P(i+1, 0), 0.013, 0.013, 4), null, ROPE], [rod(P(i, 5), P(i+1, 5), 0.011, 0.011, 4), null, ROPE]); for(let i=0;i<=N;i+=1.5) hut.push([ico(0.055), M4(X+0.04, low(-0.95+i*1.95/N)-0.02, -0.95+i*1.95/N, i, i), FLOAT]); }
  // ---- spare poles leaning in the front corner, a shelf with pots and a coil of line inside, and the lantern's hook
  for(let i=0;i<3;i++) hut.push([rod(V(-hw-0.2-i*0.1, 0, 0.95-i*0.12), V(-hw-0.11-i*0.02, 2.05-i*0.1, 1.2+i*0.1), 0.02, 0.01, 5), null, i === 1 ? CUT : POLE]);
  hut.push([box(0.9, 0.035, 0.22), M4(1.25, 1.02, -hd+0.16), BOARD[2]], [cyl(0.07, 0.055, 0.13, 7), M4(1.0, 1.1, -hd+0.15), S(['#8f5b3f', '#82523a'])], [cyl(0.055, 0.06, 0.1, 7), M4(1.22, 1.085, -hd+0.16), S(['#9b6a48'])], [new THREE.TorusGeometry(0.075, 0.024, 4, 8), M4(1.5, 1.065, -hd+0.16, PI/2), ROPE]);
  const L = W.LIGHT.at; hut.push([rod(V(L[0], W.FRONT+0.1, hd+0.02), V(L[0], L[1]+0.5, L[2]), 0.012, 0.012, 4), null, IRON], [rod(V(L[0], L[1]+0.5, L[2]), V(L[0], L[1]+0.13, L[2]), 0.007, 0.007, 3), null, IRON], [cyl(0.02, 0.085, 0.07, 6), M4(L[0], L[1]+0.13, L[2]), IRON], [cyl(0.075, 0.08, 0.03, 6), M4(L[0], L[1]-0.1, L[2]), IRON]);
  for(let i=0;i<3;i++){ const a = i*2.094; hut.push([rod(V(L[0]+Math.sin(a)*0.066, L[1]-0.1, L[2]+Math.cos(a)*0.066), V(L[0]+Math.sin(a)*0.066, L[1]+0.1, L[2]+Math.cos(a)*0.066), 0.007, 0.007, 3), null, IRON]); }
  const lamp = merge([[cyl(0.05, 0.055, 0.17, 6), M4(...L), mul(S(['#ffc46a', '#ffd284']), 1.9)]]), candle = merge([[cyl(0.022, 0.026, 0.11, 5), M4(L[0], L[1]-0.03, L[2]), S(['#ddd2b4'])]]);
  // ---- half the sail: pleated, hung by loops from the rail, patched, heavier at its hem. It reaches +x from its post
  const CW = hw+0.07, NX = 18, NY = 6, H = W.RAIL[0]-0.05, F = [], pt = (i, k, back) => { const u = k/NY; return [i/NX*CW, -0.05-u*(H-0.05)+(k === NY ? 0.02*Math.sin(i*1.3) : 0), (i % 2 ? 1 : -1)*(0.035+0.03*u)+(back ? -0.006 : 0.006)]; };
  for(let k=0;k<NY;k++) for(let i=0;i<NX;i++) for(const b of [0, 1]){ const p = pt(i, k, b), q = pt(i+1, k, b), r = pt(i+1, k+1, b), s = pt(i, k+1, b); F.push(...(b ? [p, q, r, p, r, s] : [p, r, q, p, s, r]).flat()); }
  const sheet = new THREE.BufferGeometry(); sheet.setAttribute('position', new THREE.Float32BufferAttribute(F, 3));
  const sail = [[sheet, null, (x, y) => y < -H+0.34 ? mul(SAIL, 0.78) : x > 0.5 && x < 1.05 && y < -0.85 && y > -1.5 ? PATCH[0] : x > 1.3 && x < 1.75 && y < -0.35 && y > -0.85 ? PATCH[1] : SAIL]]; for(let i=1;i<=NX;i+=2) sail.push([box(0.035, 0.1, 0.055), M4(i/NX*CW-0.02, -0.02, 0), ROPE]);
  // ---- the beds, side by side with their heads to the back wall
  const WOOL = [['#6d4038', '#623830'], ['#4f6069', '#46565e'], ['#6b6a45', '#5f5e3c']], beds = [1, 2, 3].map(n => merge(W.SPOTS.beds.slice(0, n).flatMap(([x, z], i) => [[box(0.84, 0.16, 1.86), M4(x, 0.11, z-0.04, 0, j(0.03)), STRAW], [box(0.88, 0.07, 1.2), M4(x+0.01, 0.2, z+0.24, 0, j(0.04)), S(WOOL[i])], [box(0.88, 0.02, 0.16), M4(x+0.01, 0.243, z-0.25), S(['#c9bd9e'])], [box(0.5, 0.11, 0.28), M4(x, 0.235, z-0.72, 0.1, j(0.2)), S(['#b6a986', '#aa9d7a'])]])));
  function lerpN(a, b, u){ return a+(b-a)*u; }
  return W.cache[look] = {hut:merge(hut), sail:merge(sail), lamp, candle, beds};
}
function buildFisherHut(seed, look, folk){
  const W = FISHERHUT, r = mulberry((seed || 1)*977+5), pick = look === undefined || look === null ? Math.floor(r()*3) % 3 : look, geo = fisherHutGeos(pick), g = new THREE.Group();
  const mk = (ge, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
  const hut = mk(geo.hut, g), beds = mk(geo.beds[0], g), lamp = mk(geo.lamp, g); lamp.visible = false; mk(geo.candle, g);
  const [curtainL, curtainR] = [-1, 1].map(s => { const q = new THREE.Group(); q.rotation.order = 'YXZ'; q.position.set(s*(W.W/2-0.02), W.RAIL[0], W.RAIL[1]); q.rotation.y = s < 0 ? 0 : Math.PI; mk(geo.sail, q); g.add(q); return q; });
  return {g, hut, curtainL, curtainR, beds, lamp, geo, seed, look:pick, variant:W.LOOKS[pick][0], folk:folk || 1, ph:r()*6, close:0, night:false, glow:0};
}
function poseFisherHut(m, pose, t, dt){
  const k = Math.min(1, (dt || 0)*1.6), s = m.ph, windy = pose === 'breeze' ? 1 : 0.25;
  if(pose !== 'state'){ m.close += ((pose === 'day' ? 0 : 1)-m.close)*k; m.night = pose === 'night'; }
  const c = m.close*m.close*(3-2*m.close);
  m.curtainL.scale.set(0.17+0.83*c, 1, 2-c); m.curtainR.scale.set(0.17+0.83*c, 1, 2-c);      // gathered at the posts by day; drawn, the two meet and overlap in the middle
  m.curtainL.rotation.x = windy*(0.035*Math.sin(t*1.3+s)+0.02*Math.sin(t*2.9+s*2))-(pose === 'breeze' ? 0.05 : 0); m.curtainR.rotation.x = -(windy*(0.035*Math.sin(t*1.25+s+0.8)+0.02*Math.sin(t*3.1+s))-(pose === 'breeze' ? 0.05 : 0));
  const b = m.geo.beds[Math.max(1, Math.min(3, m.folk|0))-1]; if(m.beds.geometry !== b) m.beds.geometry = b;
  m.lamp.visible = !!m.night; m.glow = m.night ? 1+0.06*Math.sin(t*7.3+s)+0.04*Math.sin(t*12.7) : 0;
}
