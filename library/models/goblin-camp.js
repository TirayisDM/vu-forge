// ===== MODEL: goblin camp =====
// A goblin chief's camp: a dome hut of sharpened sticks under a patchwork of whole animal skins, a deer hung from a pole lashed to the hut, a loot heap that grows, a cook fire, the chief's seat and a ring of raked stakes, open to the front.
// Size: camp 9.4 m (31 ft) across; hut 4.4 m (14.4 ft) across and 2.25 m (7.4 ft) high, stick points to about 3.1 m (10 ft); doorway 1.9 m (6.2 ft) high at its point, for the 3.5 ft chief. Meshes: 3, and up to 4 more (three steps of loot, flames). Triangles: 11,168 to 12,740 by loot and fire, 10,304 of them the camp itself.
// Pivots: flap (along the left door stick; rotation.y positive swings it out), deer (where its feet are tied to the pole), flames (the fire's base), loot[0-2] (shown one after another).
// Poses: quiet, open, fire, state (drive m.open, m.fire, m.loot). Extra groups: none.
const GOBCAMP = {
  ACROSS:9.4, HUT:[0, -1.6], R:2.2, H:2.25, N:2.3, DOOR:[0.9, 1.9], FRONT:2.5,      // m: the camp; the hut's middle [x, z]; its radius, height and roundness; doorway half width at the ground and height; how far the door stands before the hut's middle
  FIRE:[-1.0, 2.55], LIGHT:{y:0.6, color:'#ff9a45', range:8},      // the cook fire, and where a game light belongs; its strength is m.glow
  DEER:{dir:0.87, at:3.0},      // which way the pole points from the hut's middle (rad from +z toward +x), and how far out the deer hangs
  // places for the game, [x, z, yaw]: where somebody stands or lies, and which way it faces
  SPOTS:{
    door:[0, 1.45, 0], inside:[0, -1.3, 0], chief:[1.95, 2.1, -0.45],
    dogs:[[-3.35, 2.75, -0.5], [3.3, 2.75, 0.5], [0.95, 4.0, 0.15]],
    goblins:[[-2.0, 2.3, 1.33], [-1.5, 3.5, 2.63], [-0.2, 3.35, -2.36], [0.1, 2.45, -1.48], [-2.3, 1.45, 0.87]],
    loot:[-1.75, 0.75, -2.3]      // where a goblin stands to drop goods on the heap
  },
  SKINS:{deer:['#8f6a45', '#7c5a39', '#a98a62'], boar:['#4f4034', '#40342b', '#66543f'], bear:['#2f2721', '#26201c', '#4a3c30'], wolf:['#77736c', '#57534e', '#a19a8d'], fleece:['#a79d86', '#958b75', '#b8ae97'], cow:['#6f4029', '#b3a994', '#a0967f'], buck:['#a8845a', '#97744d', '#c1a27a'], fox:['#74492f', '#5f3c28', '#957a58']},      // [body, spine, edge]
  LOOKS:[['deer hides', ['deer', 'buck', 'boar', 'deer', 'bear', 'buck', 'fox']], ['wolf pelts', ['wolf', 'bear', 'wolf', 'boar', 'deer', 'wolf', 'bear']], ['stolen skins', ['fleece', 'cow', 'deer', 'boar', 'cow', 'buck', 'fleece']]],
  POSES:['quiet', 'open', 'fire', 'state'], cache:{}
};
function gobCampGeos(look){
  look = look || 0;
  if(GOBCAMP.cache[look]) return GOBCAMP.cache[look];
  const W = GOBCAMP, {R, H, N} = W, [DW, DH] = W.DOOR, [HX, HZ] = W.HUT, rr = mulberry(4421+look*59), PI = Math.PI;
  const S = a => a.map(col), mul = (a, f) => a.map(c => c.clone().multiplyScalar(f));
  const STICK = S(['#6a5138', '#5c4630', '#76603f', '#54402e']), CUT = S(['#d3b583', '#c6a672', '#dcc294']), ROPE = S(['#a08a5c', '#8f7a4e']), DIRT = S(['#5f4f3a', '#584935', '#665640']), DARK = S(['#3a2c20', '#33261c']);
  const BONE = S(['#ded4b9', '#cfc4a6', '#e6ddc6']), HOLE = S(['#1c1714']), STONE = S(['#77736b', '#68645d', '#838078']), CHAR = S(['#1d1917', '#2a2421']), ASH = S(['#6d675e', '#5d5850']), IRON = S(['#5d6064', '#505357']), COPPER = S(['#b4673a', '#9c5730', '#c87a48']), COIN = S(['#c98a4a', '#b87638', '#e0a763']);
  const SACK = S(['#a58f66', '#96815a', '#b29c74']), PLANK = S(['#7f5f3e', '#705336', '#8c6b47']), RED = S(['#7d2f27', '#6d2822']), FEATHER = S(['#2b2622', '#3a332d']);
  const SK = k => S(W.SKINS[k]).map(c => [c, c.clone().multiplyScalar(0.9), c.clone().multiplyScalar(1.08)]), LOOK = W.LOOKS[look][1];
  const V = (x, y, z) => new THREE.Vector3(x, y, z), M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(V(x || 0, y || 0, z || 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), V(sx || 1, sy || 1, sz || 1));
  // parts are [geometry, matrix or null, colours], colours a set or a function (x, y, z, triangle number) => set
  const merge = parts => {
    const pos = [], cl = [];
    for(const [g0, m, pick] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; if(m) g.applyMatrix4(m); const Q = g.attributes.position;
      for(let i=0;i<Q.count;i+=3){ const set = typeof pick === 'function' ? pick((Q.getX(i)+Q.getX(i+1)+Q.getX(i+2))/3, (Q.getY(i)+Q.getY(i+1)+Q.getY(i+2))/3, (Q.getZ(i)+Q.getZ(i+1)+Q.getZ(i+2))/3, i/3) : pick, c = set[(rr()*set.length)|0];
        for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); } }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); out.userData.shared = true; return out;
  };
  const box = (a, b, c) => new THREE.BoxGeometry(a, b, c), ico = (r, d) => new THREE.IcosahedronGeometry(r, d || 0), cone = (r, h, n) => new THREE.ConeGeometry(r, h, n || 5), cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n || 6);
  const raw = Q => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); return g; };
  const rod = (a, b, r0, r1, n) => { const d = b.clone().sub(a), g = cyl(r1, r0, d.length(), n || 5); g.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1))); return g; };
  // a sharpened stick from a to b: bark, then a whittled pale point at b
  const stake = (a, b, r, n) => { const L = b.distanceTo(a), k = Math.max(0.5, 1-r*6/L), m = a.clone().lerp(b, k); return [[rod(a, m, r, r*0.88, n), null, STICK], [rod(m, b, r*0.88, 0.002, n), null, CUT]]; };
  const skull = (m, s, horn) => { const q = [[ico(0.1, 1), M4(0, 0, 0, 0, 0, 0, 0.85, 0.85, 1), BONE], [cyl(0.032, 0.062, 0.2, 5), M4(0, -0.05, 0.13, PI/2+0.35), BONE], [box(0.035, 0.03, 0.02), M4(0.045, 0.005, 0.083, 0, 0.5), HOLE], [box(0.035, 0.03, 0.02), M4(-0.045, 0.005, 0.083, 0, -0.5), HOLE]];
    if(horn) for(const e of [1, -1]) q.push([rod(V(e*0.05, 0.07, -0.02), V(e*0.24, 0.3, -0.1), 0.018, 0.012, 4), null, BONE], [rod(V(e*0.24, 0.3, -0.1), V(e*0.2, 0.52, 0.02), 0.012, 0.003, 4), null, BONE], [rod(V(e*0.17, 0.21, -0.07), V(e*0.14, 0.38, 0.05), 0.011, 0.003, 4), null, BONE]);
    for(const p of q){ if(p[1]) p[0].applyMatrix4(p[1]); p[0].applyMatrix4(M4(0, 0, 0, 0, 0, 0, s, s, s)); p[1] = m; } return q; };
  // ---- the hut, built about its own middle
  const rAt = y => R*Math.pow(Math.max(0, 1-Math.pow(Math.max(0, y)/H, N)), 1/N), half = y => DW*Math.max(0, 1-y/DH);
  const push = (p, k) => { if(p.y < 0){ const r = Math.hypot(p.x, p.z) || 1; return V(p.x/r*R*k, p.y, p.z/r*R*k); } const q = Math.pow(Math.pow(Math.hypot(p.x, p.z)/R, N)+Math.pow(p.y/H, N), -1/N)*k; return p.clone().multiplyScalar(q); };      // straight out from the middle of the floor to the dome, k times as far
  const hut = [], RIBS = 15, ribA = i => 0.5+(2*PI-1.0)*i/(RIBS-1);
  // the skin under everything: its rows stop at the doorway, and it sags between the sticks
  const rows = [-0.3, 0, 0.35, 0.75, 1.15, 1.5, 1.8, 2.05, 2.19, H], SEG = 30, P = [];
  for(const y of rows){ const r = Math.max(0.02, rAt(y)), e = Math.asin(Math.min(1, half(Math.max(0, y))/r)), q = []; for(let i=0;i<=SEG;i++){ const a = e+(2*PI-2*e)*i/SEG, k = r*(i % 2 ? 0.965 : 1); q.push([Math.sin(a)*k, y, Math.cos(a)*k]); } P.push(q); }
  const skin = [], under = []; for(let j=0;j<rows.length-1;j++) for(let i=0;i<SEG;i++){ const a = P[j][i], b = P[j][i+1], c = P[j+1][i+1], d = P[j+1][i]; skin.push(...a, ...b, ...c, ...a, ...c, ...d); under.push(...a, ...c, ...b, ...a, ...d, ...c); }
  const base = SK(LOOK[2]);
  hut.push([raw(skin), null, (x, y, z, t) => mul(base[Math.floor(Math.abs(Math.sin(((t/4|0) % 15)*12.9+((t/60)|0)*78.2)*437.5)) % 3], 0.7)], [raw(under), M4(0, 0, 0, 0, 0, 0, 0.985, 0.99, 0.985), DARK]);
  // the sticks: bent over the hut, points crossing above the crown
  for(let i=0;i<RIBS;i++){ const a = ribA(i), s = Math.sin(a), c = Math.cos(a), r0 = 0.042+0.012*rr(), pt = y => V(s*rAt(y), y, c*rAt(y)), q = [V(s*(R+0.03), -0.3, c*(R+0.03)), pt(0.55), pt(1.2), pt(1.75), pt(2.1)];
    for(let k=0;k<4;k++) hut.push([rod(q[k], q[k+1], r0*(1-0.08*k), r0*(1-0.08*(k+1)), 5), null, STICK]);
    const w = (rr()-0.5)*0.5, L = 0.95+0.4*rr(); hut.push(...stake(q[4], q[4].clone().add(V(-s*0.72+c*w, 0.62+0.3*rr(), -c*0.72-s*w).normalize().multiplyScalar(L)), r0*0.72, 5)); }
  for(const [y, k] of [[0.8, 1.02], [1.62, 1.03]]){ const e = y < 1.5 ? 0.42 : 0.3, n = 22; for(let i=0;i<n;i++){ const p = j => { const a = e+(2*PI-2*e)*j/n; return V(Math.sin(a)*rAt(y)*k, y+0.03*Math.sin(j*2.1), Math.cos(a)*rAt(y)*k); }; hut.push([rod(p(i), p(i+1), 0.02, 0.02, 3), null, ROPE]); } }
  hut.push([cyl(0.2, 0.3, 0.1, 7), M4(0, H+0.05, 0), ROPE]);
  // whole skins thrown over it, legs and all, the lower ones first
  const HALF = [[0.1, 0.78], [0.19, 0.6], [0.4, 0.56], [0.58, 0.6], [0.6, 0.44], [0.44, 0.26], [0.42, 0], [0.46, -0.26], [0.63, -0.52], [0.5, -0.67], [0.24, -0.62], [0.04, -0.86]], PELT = [...HALF, ...HALF.map(p => [-p[0], p[1]]).reverse()], PN = PELT.length;
  const paint = (kind, n) => { const K = SK(kind).map(c => [c[0]]), cow = kind === 'cow', h = rr()*9; return (x, y, z, t) => { if(cow) return K[Math.sin(x*4.1+h)+Math.sin(y*5.3+h*2)+Math.sin(z*4.7) > 0.25 ? 0 : 1]; { const i = t < n ? t : ((t-n)/2|0) % n, m = Math.min(i, n-1-i); return t >= 3*n && m >= 2 && m <= 3 || t >= 3*n && m >= 7 && m <= 8 ? K[2] : i === n-1 || m === 0 || m === n/2-1 ? K[1] : K[0]; } }; };
  // pelt: laid flat by `place`, which turns [u, v] and a lift into a point
  const pelt = (kind, place) => { const ring = f => PELT.map(([u, v]) => { const j = 1+(rr()-0.5)*0.12; return place(u*f*j, v*f*j, f === 1 ? rr()*0.03 : 0); }), o = place(0, 0, 0.012), A = ring(0.36), M = ring(0.68), B = ring(1), Q = [], T = (a, b, c) => Q.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    for(let i=0;i<PN;i++){ const k = (i+1) % PN; T(o, A[k], A[i]); } for(const [a, b] of [[A, M], [M, B]]) for(let i=0;i<PN;i++){ const k = (i+1) % PN; T(a[i], a[k], b[k]); T(a[i], b[k], b[i]); }
    return [raw(Q), null, paint(kind, PN)]; };
  let lay = 0; const drape = (a, up, size, turn, kind) => { const c = push(V(Math.sin(a)*Math.cos(up), Math.sin(up), Math.cos(a)*Math.cos(up)), 1), n = c.clone().normalize(), e = V(Math.cos(a), 0, -Math.sin(a)), f = n.clone().cross(e), ct = Math.cos(turn), st = Math.sin(turn), k = 1.028+0.009*(lay % 2)+(lay < 7 ? 0 : lay < 12 ? 0.021 : 0.04); lay++;
    hut.push(pelt(kind, (u, v, lift) => { const U = (u*ct-v*st)*size, W2 = (u*st+v*ct)*size, p = c.clone().addScaledVector(e, U).addScaledVector(f, W2), q = push(p, k+lift); if(q.y < 0.03) q.y = 0.03+rr()*0.06; return q; })); };
  for(let i=0;i<7;i++) drape(0.86+(2*PI-1.72)*i/6+(rr()-0.5)*0.1, 0.36+0.08*rr(), 1.3+0.15*rr(), (i % 2 ? PI : 0)+(rr()-0.5)*0.5, LOOK[i]);
  for(let i=0;i<5;i++) drape(0.95+(2*PI-1.9)*i/4+(rr()-0.5)*0.15, 0.84+0.08*rr(), 1.25+0.15*rr(), (i % 2 ? 0 : PI)+(rr()-0.5)*0.9, LOOK[(i*3+1) % 7]);
  drape(PI-0.5, 1.28, 0.95, 1.1, LOOK[4]);
  // points sticking out through the skins
  for(let i=0;i<20;i++){ const a = 0.62+(2*PI-1.24)*(i+rr()*0.6)/20, up = [0.42, 0.74, 0.58][i % 3]+0.1*rr(), o = push(V(Math.sin(a)*Math.cos(up), Math.sin(up), Math.cos(a)*Math.cos(up)), 1), n = o.clone().normalize(); n.y += 0.25; hut.push(...stake(o, o.clone().addScaledVector(n.normalize(), 0.34+0.22*rr()), 0.028, 4)); }
  // the door: two great sharpened sticks crossed, skins stretched back from them to the hut, a stag's skull where they cross
  const ZF = W.FRONT, ext = 1.42, foot = e => V(e*DW*1.16, -0.3, ZF), head = V(0, DH, ZF);
  for(const e of [1, -1]){ const a = foot(e), b = a.clone().lerp(head, ext); a.z += e*0.05; b.z += e*0.05; hut.push(...stake(a, b, 0.062, 6));
    const Q = [], I = [], n = 7, pt = (j, f) => { const y = -0.05+(DH+0.05)*j/n, x = half(Math.max(0, y)), r = rAt(y), zb = Math.sqrt(Math.max(0, r*r-x*x))-0.04; return [e*(x+0.045), y+0.02, zb+(ZF+0.1-zb)*f-(f > 0.4 && f < 0.6 ? 0 : 0)]; };
    for(let j=0;j<n;j++) for(let i=0;i<2;i++){ const p = [pt(j, i/2), pt(j, (i+1)/2), pt(j+1, (i+1)/2), pt(j+1, i/2)], A = [p[0], p[1], p[2], p[3]], o = e > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]; for(const k of o) Q.push(...A[k]); for(const k of o.slice().reverse()) I.push(A[k][0]-e*0.03, A[k][1], A[k][2]); }
    const C = SK(e > 0 ? LOOK[0] : LOOK[3]); hut.push([raw(Q), null, (x, y, z, t) => C[(t/2|0) % 5 === 1 ? 2 : (t/4|0) % 2]], [raw(I), null, DARK]);
    for(let i=0;i<20;i++){ const p = V(e*DW, 0.06, ZF+0.1).lerp(V(0, DH, ZF+0.1), (i+rr()*0.5)/20.5); hut.push([cone(0.05+0.02*rr(), 0.2+0.12*rr(), 3), M4(p.x+e*(0.07+0.03*(i % 2)), p.y-0.03, p.z-0.02+0.04*(i % 2), (rr()-0.3)*0.5, rr()*3, PI+e*(0.25+0.4*rr())), SK(i % 3 ? 'boar' : 'bear')[i % 2]]); } }      // a shaggy edge
  hut.push([cyl(0.13, 0.13, 0.12, 6), M4(0, DH+0.02, ZF, PI/2), ROPE], ...skull(M4(0, DH+0.06, ZF+0.17), 1.5, true));
  // inside: trodden earth, the chief's bed of furs, a low heap of bones
  hut.push([cyl(R-0.06, R-0.06, 0.04, 18), M4(0, 0.005, 0), DIRT], [cyl(0.85, 0.95, 0.2, 9), M4(0.35, 0.1, -1.0, 0, 0.3, 0, 1.1, 1, 0.75), SK('bear')[0]], [ico(0.24), M4(0.95, 0.28, -1.05, 0, 0, 0, 0.8, 0.5, 1.2), SK('wolf')[0]], ...skull(M4(-1.35, 0.1, -0.5, 0, 1), 1));
  for(const p of hut){ if(p[1]) p[0].applyMatrix4(p[1]); p[1] = M4(HX, 0, HZ); }
  // ---- the yard
  const yard = [], at = (a, r) => V(Math.sin(a)*r, 0, Math.cos(a)*r);
  const patch = (x, z, r, n, y) => { const Q = [], p = Array.from({length:n}, (_, i) => { const a = i/n*2*PI, k = r*(0.82+0.3*rr()); return [x+Math.sin(a)*k, 0, z+Math.cos(a)*k]; }); for(let i=0;i<n;i++) Q.push(x, y, z, ...p[i].map((v, j) => j === 1 ? y*0.4 : v), ...p[(i+1) % n].map((v, j) => j === 1 ? y*0.4 : v)); return [raw(Q), null, DIRT]; };
  yard.push(patch(W.FIRE[0], W.FIRE[1], 1.15, 11, 0.022), patch(0.1, 1.5, 0.75, 9, 0.016));
  // raked stakes round the back and sides, in clumps, points outward
  for(let i=0;i<34;i++){ const a = 1.28+(2*PI-2.56)*i/33, gap = i % 9 === 8; if(gap) continue; const r = 4.1+0.05*rr(), o = at(a, r), b = at(a+(rr()-0.5)*0.12, r+0.38+0.14*rr()); o.y = -0.3; b.y = 0.85+0.4*rr(); yard.push(...stake(o, b, 0.036+0.012*rr(), 5)); }
  for(const [a0, a1] of [[1.28, 2.4], [2.6, 3.68], [3.9, 5.0]]) for(let i=0;i<7;i++){ const p = k => { const q = at(a0+(a1-a0)*k/7, 4.36); q.y = 0.42+0.03*Math.sin(k*3); return q; }; yard.push([rod(p(i), p(i+1), 0.024, 0.024, 4), null, STICK]); }
  // skull poles either side of the way in
  for(const [x, z, h, y] of [[-2.55, 3.75, 1.5, -0.2], [2.45, 3.8, 1.3, 0.3]]){ yard.push(...stake(V(x, -0.3, z), V(x+0.04, h+0.22, z), 0.04, 5), ...skull(M4(x+0.03, h-0.06, z+0.07, 0.1, y), 1.25, x < 0), [cyl(0.055, 0.055, 0.07, 5), M4(x+0.02, h-0.22, z), ROPE]);
    for(const e of [-1, 1]) yard.push([box(0.05, 0.3, 0.012), M4(x+0.02+e*0.06, h-0.38, z+0.02, 0, y, e*0.22), x < 0 ? FEATHER : RED]); }
  // the deer's pole: lashed to the crown of the hut, its far end in the crotch of two crossed sticks
  const D = W.DEER, dx = Math.sin(D.dir), dz = Math.cos(D.dir), out = (r, y, side) => V(HX+dx*r+dz*(side || 0), y, HZ+dz*r-dx*(side || 0)), py = r => 2.05+(r-1.05)*0.281;
  yard.push(...stake(out(0.1, py(0.1)), out(4.05, py(4.05)), 0.055, 6), [cyl(0.11, 0.11, 0.22, 6), M4(out(1.0, 0).x, py(1.0), out(1.0, 0).z, PI/2-0.27, D.dir, 0, 1, 1, 1), ROPE]);
  for(const e of [1, -1]) yard.push(...stake(out(3.62+e*0.05, -0.3, e*0.72), out(3.62+e*0.05, 3.15, -e*0.2), 0.05, 6)); yard.push([ico(0.12), M4(out(3.62, 0).x, py(3.62)-0.03, out(3.62, 0).z, 0, D.dir), ROPE]);
  // a skin stretched to dry on a frame
  const RK = M4(-3.1, 0, -1.2, -0.14, 1.15, 0), rack = []; for(const e of [1, -1]) rack.push(...stake(V(e*0.72, -0.3, 0), V(e*0.64, 1.72, 0), 0.036, 5)); for(const y of [0.2, 1.48]) rack.push([rod(V(-0.84, y, 0), V(0.84, y, 0), 0.03, 0.026, 5), null, STICK]);
  rack.push(pelt(LOOK[1], (u, v, l) => V(u*0.86, 0.87+v*0.72, 0.02+l)), [raw((() => { const Q = []; for(let i=0;i<PN;i++){ const a = PELT[i], b = PELT[(i+1) % PN]; Q.push(0, 0.87, 0, a[0]*0.86, 0.87+a[1]*0.72, 0, b[0]*0.86, 0.87+b[1]*0.72, 0); } return Q; })().reduce((q, v, i, s) => { if(i % 9 === 0) q.push(...s.slice(i, i+3), ...s.slice(i+6, i+9), ...s.slice(i+3, i+6)); return q; }, [])), null, S(['#c9b08a', '#bba27c'])]);
  for(const [u, v] of [[0.62, 0.6], [-0.62, 0.6], [0.67, -0.58], [-0.67, -0.58]]) rack.push([rod(V(u*0.86, 0.87+v*0.72, 0.01), V(Math.sign(u)*0.68, 0.87+v*0.95, 0), 0.01, 0.01, 3), null, ROPE]);
  for(const p of rack){ if(p[1]) p[0].applyMatrix4(p[1]); p[1] = RK; yard.push(p); }
  // the cook fire, cold: stones, ash, burnt wood, and a log and a stone to sit on
  const [FX, FZ] = W.FIRE; yard.push([cyl(0.33, 0.36, 0.05, 9), M4(FX, 0.02, FZ), ASH]);
  for(let i=0;i<9;i++){ const a = i/9*2*PI; yard.push([ico(0.1+0.025*rr()), M4(FX+Math.sin(a)*0.42, 0.055, FZ+Math.cos(a)*0.42, rr()*3, rr()*3, 0, 1, 0.8, 1.1), STONE]); }
  for(let i=0;i<5;i++){ const a = i/5*2*PI+0.3; yard.push([rod(V(FX+Math.sin(a)*0.34, 0.05, FZ+Math.cos(a)*0.34), V(FX-Math.sin(a)*0.05, 0.33, FZ-Math.cos(a)*0.05), 0.035, 0.026, 5), null, (x, y) => y > 0.12 ? CHAR : STICK]); }
  // the chief's seat: a stump with a fur over it and antlers behind
  const C = W.SPOTS.chief, CH = M4(C[0], 0, C[1]-0.02, 0, C[2]), seat = [[cyl(0.25, 0.29, 0.34, 8), M4(0, 0.15, 0), STICK], [cyl(0.27, 0.34, 0.1, 9), M4(0, 0.33, 0), SK('bear')[0]], [box(0.34, 0.5, 0.05), M4(0, 0.5, -0.27, -0.15), SK(LOOK[0])[0]], ...stake(V(0.19, -0.2, -0.26), V(0.27, 1.05, -0.42), 0.032, 5), ...stake(V(-0.19, -0.2, -0.26), V(-0.27, 1.05, -0.42), 0.032, 5), ...skull(M4(0, 0.84, -0.33), 1, true), [rod(V(-0.3, 0.72, -0.37), V(0.3, 0.72, -0.37), 0.025, 0.025, 5), null, STICK]];
  for(const p of seat){ if(p[1]) p[0].applyMatrix4(p[1]); p[1] = CH; yard.push(p); }
  for(const [x, z, a] of [[1.1, 3.1, 0.4], [-0.3, 1.45, 2], [2.9, 1.9, 1.2], [-2.8, 2.2, 2.6], [0.6, 3.5, 0.2]]) yard.push([rod(V(x-Math.sin(a)*0.11, 0.022, z-Math.cos(a)*0.11), V(x+Math.sin(a)*0.11, 0.022, z+Math.cos(a)*0.11), 0.014, 0.014, 4), null, BONE], [ico(0.026), M4(x+Math.sin(a)*0.12, 0.024, z+Math.cos(a)*0.12), BONE], [ico(0.026), M4(x-Math.sin(a)*0.12, 0.024, z-Math.cos(a)*0.12), BONE]);      // gnawed bones
  // ---- the door flap: y runs up the left stick, x across the doorway
  const A = V(DW, 0.06, 0), T = V(0, DH-0.06, 0), up = T.clone().sub(A), L = up.length(), flat = V(-DW+0.06, 0.05, 0).sub(A), fy = flat.dot(up)/L, fx = Math.sqrt(flat.lengthSq()-fy*fy), fl = [], back = [], NF = 5;
  const fp = (j, i) => { const v = j/NF, e = [fx*(1-v), fy*(1-v)+L*v], w = i/2; return [e[0]*w, L*v*(1-w)+e[1]*w-(j === 0 && i === 1 ? 0.03 : 0), i === 1 ? -0.03 : 0]; };
  for(let j=0;j<NF;j++) for(let i=0;i<2;i++){ const a = fp(j, i), b = fp(j, i+1), c = fp(j+1, i+1), d = fp(j+1, i); fl.push(...a, ...c, ...b, ...a, ...d, ...c); back.push(...a, ...b, ...c, ...a, ...c, ...d); }
  const FK = SK(LOOK[5]), flap = merge([[raw(fl), null, (x, y, z, t) => FK[(t/2|0) % 3 === 2 ? 2 : (t/4|0) % 2]], [raw(back), M4(0, 0, 0.012), DARK]]);
  // ---- the deer: a young buck drawn standing, then hung by its hind feet from the origin. No wound shows.
  const COAT = S(['#9b7a58', '#8f6f4f', '#a68562', '#957453']), BACK = S(['#7c6044', '#70563c', '#86694b']), PALE = S(['#e2d3b8', '#d6c6a8', '#eadcc4']), SHIN = S(['#7b5c3d', '#6f5236']), HOOF = S(['#2a2420']);
  const coat = (x, y, z) => z < -0.5 && y < 1 ? PALE : y > 0.99 ? BACK : y < 0.81 ? PALE : COAT, dp = [[ico(0.2, 1), M4(0, 0.9, -0.02, 0, 0, 0, 0.7, 0.9, 2.3), coat], [ico(0.19, 1), M4(0, 0.9, 0.32, 0, 0, 0, 0.78, 1.05, 1), coat], [ico(0.19, 1), M4(0, 0.92, -0.37, 0, 0, 0, 0.84, 1, 1.05), coat],
    [rod(V(0, 0.93, 0.42), V(0, 0.9, 0.95), 0.12, 0.066, 7), null, (x, y) => y < 0.87 ? PALE : COAT], [ico(0.085, 1), M4(0, 0.87, 1.0, 0.75, 0, 0, 0.9, 0.95, 1.35), (x, y) => y > 0.86 ? COAT : PALE], [cyl(0.03, 0.05, 0.17, 5), M4(0, 0.75, 1.1, PI/2+0.85), COAT], [box(0.042, 0.035, 0.035), M4(0, 0.682, 1.16, 0.8), HOOF], [box(0.07, 0.17, 0.03), M4(0, 0.97, -0.64, 1.5), (x, y) => y > 0.97 ? BACK : PALE]];
  for(const e of [1, -1]){ dp.push([rod(V(e*0.1, 0.88, -0.42), V(e*0.085, 0.84, -0.84), 0.085, 0.04, 6), null, COAT], [rod(V(e*0.085, 0.84, -0.82), V(e*0.03, 0.87, -1.2), 0.026, 0.022, 5), null, SHIN], [box(0.045, 0.06, 0.06), M4(e*0.03, 0.87, -1.22), HOOF],
      [rod(V(e*0.1, 0.84, 0.34), V(e*0.11, 0.7, 0.68), 0.055, 0.032, 6), null, COAT], [rod(V(e*0.11, 0.7, 0.67), V(e*0.09, 0.66, 1.0), 0.024, 0.02, 5), null, SHIN], [box(0.045, 0.06, 0.07), M4(e*0.09, 0.66, 1.03), HOOF],
      [box(0.058, 0.02, 0.135), M4(e*0.115, 0.93, 0.98, 0.5, e*0.9), COAT], [box(0.018, 0.016, 0.02), M4(e*0.074, 0.86, 1.05), HOOF],
      [rod(V(e*0.04, 0.95, 1.0), V(e*0.2, 1.08, 1.2), 0.016, 0.012, 4), null, BONE], [rod(V(e*0.2, 1.08, 1.2), V(e*0.19, 0.98, 1.4), 0.012, 0.004, 4), null, BONE], [rod(V(e*0.14, 1.03, 1.12), V(e*0.13, 0.95, 1.27), 0.011, 0.004, 4), null, BONE]); }
  const hang = M4(0, 0, 0, PI/2).multiply(M4(0, -0.87, 1.22)), DS = 0.88;
  for(const p of dp){ if(p[1]) p[0].applyMatrix4(p[1]); const f = p[2]; if(typeof f === 'function'){ const Q = p[0].index ? p[0].toNonIndexed() : p[0], q = Q.attributes.position, c = []; for(let i=0;i<q.count;i+=3) c.push(f((q.getX(i)+q.getX(i+1)+q.getX(i+2))/3, (q.getY(i)+q.getY(i+1)+q.getY(i+2))/3, (q.getZ(i)+q.getZ(i+1)+q.getZ(i+2))/3)); p[0] = Q; p[2] = (x, y, z, t) => c[t]; } p[0].applyMatrix4(hang); p[1] = M4(0, -0.16, 0, 0, 0, 0, DS, DS, DS); }
  const deer = merge([...dp, [rod(V(0, 0.05, 0), V(0, -0.24, 0), 0.016, 0.016, 4), null, ROPE], [cyl(0.06, 0.06, 0.07, 6), M4(0, -0.23, 0), ROPE], [cyl(0.075, 0.075, 0.1, 6), M4(0, 0, 0, PI/2, 0, 0), ROPE]]);
  // ---- loot, in three steps, heaped on the left of the hut's door
  const LX = -2.75, LZ = 1.0-0.55, sack = (x, z, s, y, lean) => [[ico(0.24*s, 1), M4(x, (y || 0)+0.19*s, z, 0, x*9, lean || 0, 1, 0.85, 0.95), SACK], [cone(0.1*s, 0.18*s, 6), M4(x-(lean || 0)*0.3, (y || 0)+0.43*s, z, PI, 0, lean || 0), SACK], [cyl(0.055*s, 0.055*s, 0.04, 6), M4(x-(lean || 0)*0.25, (y || 0)+0.38*s, z, 0, 0, lean || 0), ROPE]];
  const coins = (x, z, n, r) => [[cone(r, r*0.45, 8), M4(x, r*0.2, z), COIN], ...Array.from({length:n}, () => { const a = rr()*6.28, d = r*(0.5+0.8*rr()); return [cyl(0.03, 0.03, 0.01, 5), M4(x+Math.sin(a)*d, Math.max(0.012, (r-d)*0.5), z+Math.cos(a)*d, rr()*0.5, 0, rr()*0.5), COIN]; })];
  const chest = (x, z, ry) => [[box(0.56, 0.28, 0.36), M4(x, 0.14, z, 0, ry), PLANK], [cyl(0.18, 0.18, 0.56, 8), M4(x, 0.28, z, 0, ry, PI/2, 0.8, 1, 1), PLANK], ...[-0.2, 0.2].map(o => [box(0.05, 0.31, 0.38), M4(x+Math.cos(ry)*o, 0.15, z-Math.sin(ry)*o, 0, ry), IRON]), [box(0.08, 0.1, 0.03), M4(x+Math.sin(ry)*0.185, 0.27, z+Math.cos(ry)*0.185, 0, ry), COIN]];
  const barrel = (x, z) => [[cyl(0.2, 0.17, 0.27, 9), M4(x, 0.4, z, PI), PLANK], [cyl(0.2, 0.17, 0.27, 9), M4(x, 0.135, z), PLANK], [cyl(0.205, 0.205, 0.04, 9), M4(x, 0.27, z), IRON], [cyl(0.182, 0.182, 0.035, 9), M4(x, 0.5, z), IRON], [cyl(0.15, 0.15, 0.02, 9), M4(x, 0.535, z), DARK]];
  const pot = (x, y, z, s, rz) => [[cyl(0.17*s, 0.12*s, 0.2*s, 8), M4(x, y+0.1*s, z, 0, 0, rz || 0), COPPER], [new THREE.TorusGeometry(0.17*s, 0.012, 3, 8), M4(x-Math.sin(rz || 0)*0.1*s, y+0.1*s+Math.cos(rz || 0)*0.1*s, z, PI/2, rz || 0, 0), COPPER]];
  const loot = [
    [...sack(LX, LZ, 1), ...sack(LX-0.42, LZ+0.2, 0.85, 0, 0.3), ...coins(LX+0.5, LZ+0.35, 7, 0.14)],
    [...chest(LX+0.1, LZ+0.68, 0.35), ...barrel(LX-0.55, LZ-0.38), ...pot(LX+0.5, 0, LZ-0.1, 1), ...sack(LX-0.2, LZ-0.5, 1.05)],
    [...sack(LX-0.22, LZ-0.15, 0.95, 0.36, -0.2), ...pot(LX-0.72, 0.1, LZ+0.72, 1.1, 1.2), [cyl(0.1, 0.1, 0.95, 7), M4(LX-0.95, 0.1, LZ+0.1, PI/2, 0.2), RED], [cyl(0.103, 0.103, 0.1, 7), M4(LX-0.9, 0.1, LZ+0.4, PI/2, 0.2), COIN], [cyl(0.16, 0.16, 0.1, 9), M4(LX-0.55, 0.59, LZ-0.38), S(['#d9b45c', '#cda650'])], ...coins(LX+0.62, LZ+0.95, 12, 0.24), [cyl(0.05, 0.02, 0.1, 6), M4(LX+0.62, 0.17, LZ+0.95, 0.2, 0, 0.3), COIN]]
  ].map(merge);
  const fire = night => { const f = night ? 1.9 : 1, OUT = mul(S(['#e0591c', '#ea6f22']), f), MID = mul(S(['#f59a2c', '#f7ab3a']), f), IN = mul(S(['#ffdc78', '#ffe694']), f); return merge([[0, 0, 0.17, 0.62, 0, OUT], [0.13, 0.06, 0.1, 0.42, 1, OUT], [-0.12, 0.08, 0.11, 0.46, 2, OUT], [0.02, -0.14, 0.1, 0.38, 3, OUT], [0.02, 0.1, 0.11, 0.42, 0.5, MID], [-0.07, -0.05, 0.09, 0.52, 1.5, MID], [0.09, 0.14, 0.06, 0.26, 1, IN], [-0.05, 0.16, 0.06, 0.3, 2, IN]].map(([x, z, r, h, a, c]) => [cone(r, h, 5), M4(x, 0.06+h/2, z, z*0.6, a, -x*0.6), c])); };
  return W.cache[look] = {camp:merge(hut.concat(yard)), flap, deer, loot0:loot[0], loot1:loot[1], loot2:loot[2], flames:fire(false), flamesNight:fire(true)};
}
function buildGobCamp(seed, look){
  const W = GOBCAMP, r = mulberry((seed || 1)*733+11), pick = look === undefined || look === null ? Math.floor(r()*3) % 3 : look, geo = gobCampGeos(pick), g = new THREE.Group(), [DW, DH] = W.DOOR;
  const mk = (ge, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
  const camp = mk(geo.camp, g), post = new THREE.Group(), flap = new THREE.Group(), deer = new THREE.Group(), flames = new THREE.Group(), D = W.DEER;
  // the left door stick's own frame: y up the stick, x across the doorway, z out
  const up = new THREE.Vector3(-DW, DH-0.12, 0).normalize(), z = new THREE.Vector3(0, 0, 1), x = new THREE.Vector3().crossVectors(up, z).negate();
  post.position.set(W.HUT[0]+DW, 0.06, W.HUT[1]+W.FRONT-0.02); post.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, up, z.clone().negate())); post.add(flap); g.add(post); mk(geo.flap, flap);
  deer.position.set(W.HUT[0]+Math.sin(D.dir)*D.at, 2.05+(D.at-1.05)*0.281, W.HUT[1]+Math.cos(D.dir)*D.at); deer.rotation.order = 'YXZ'; deer.rotation.y = D.dir; g.add(deer); mk(geo.deer, deer);
  flames.position.set(W.FIRE[0], 0, W.FIRE[1]); g.add(flames); const fm = mk(geo.flames, flames); flames.visible = false;
  const loot = [0, 1, 2].map(i => mk(geo['loot'+i], g));
  return {g, flap, deer, flames, fireMesh:fm, loot3:loot, camp, geo, seed, look:pick, variant:W.LOOKS[pick][0], ph:r()*6, open:0, fire:0, loot:0.5, night:false, glow:0};
}
function poseGobCamp(m, pose, t, dt){
  const k = Math.min(1, (dt || 0)*2.5), s = m.ph;
  if(pose !== 'state'){ m.open += ((pose === 'open' ? 1 : 0)-m.open)*k; m.fire += ((pose === 'fire' ? 1 : 0)-m.fire)*k; if(m.fire < 0.02) m.fire = 0; }
  m.flap.rotation.y = 1.9*m.open+(1-m.open)*(0.06+0.04*Math.sin(t*1.5+s)+0.02*Math.sin(t*3.9));      // stirs in the wind when shut
  m.deer.rotation.x = 0.03*Math.sin(t*1.25+s); m.deer.rotation.z = 0.025*Math.sin(t*0.93+s*2); m.deer.rotation.y = GOBCAMP.DEER.dir+0.35+0.12*Math.sin(t*0.37+s);
  m.loot3[0].visible = m.loot > 0.02; m.loot3[1].visible = m.loot >= 0.45; m.loot3[2].visible = m.loot >= 0.9;
  m.flames.visible = m.fire > 0.02; m.fireMesh.geometry = m.night ? m.geo.flamesNight : m.geo.flames;
  m.flames.scale.set(0.6+0.4*m.fire, Math.max(0.05, m.fire)*(1+0.12*Math.sin(t*9.3+s)+0.07*Math.sin(t*15.1)), 0.6+0.4*m.fire); m.flames.rotation.y = 0.25*Math.sin(t*2.3);
  m.glow = m.fire*(1+0.07*Math.sin(t*9.1+s)+0.05*Math.sin(t*14.3));
}
