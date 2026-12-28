// ===== MODEL: bonfire =====
// A big heap of limbs and logs, unlit, on fire, or burnt down to embers. No border stones. Size: 3.4 m (11 ft) across, 2.1 m (7 ft) tall, twigs to 3.7 m; flames to about 4.5 m (15 ft). Meshes: 1 unlit, up to 11 alight. Triangles: 2,084 unlit, about 4,300 alight.
// Pivots: size (the whole fire, scaled to the asked-for width), pile (the wood, sinks as it burns), embers (the ash bed), flames[4] (clusters of tongues, rooted at the ground), lick, sparks[2], smoke[3].
// Poses: unlit, lighting, burning, dying, embers, cycle (the whole life in 40 s), state (the game drives m.burn). Extra groups: none.
const BONFIRE = {
  ACROSS:3.4, HEIGHT:2.1,                                                      // the heap as built, m: buildBonfire(seed, across) scales the lot
  LIGHT:{y:1.7, color:'#ff9a45', range:16},                                    // where a game light belongs (m above the ground at full size), its colour and reach; its strength is m.glow
  LIFE:{char:0.06, full:0.15, sink:0.55, out:0.95},                            // m.burn at which: the wood turns black, the flames are full, the heap starts to sink, only embers are left
  VARIANTS:3, cache:{},
  FLAMES:{y:0, height:4.6, smoke:{y:3.1, rise:3.6, drift:1.5, life:6.5}, spark:{y:1.2, rise:4.2, life:2.6}, lick:{y:3.2, rise:1.5}}
};
// Shared by the bonfire and the campfire: the geometry helpers, the assembly and the animation of a wood fire.
BONFIRE.kit = function(rr){
  const S = a => a.map(col), V = (x, y, z) => new THREE.Vector3(x, y, z), pick = a => a[(rr()*a.length)|0], rnd = (a, b) => a+(b-a)*rr();
  const K = {V, rnd, pick, S,
    BARKS:[['#6b5540', '#5e4a37', '#75604a'], ['#857a6c', '#786d60', '#8f8577'], ['#5a4636', '#4f3d2f', '#64503f'], ['#6b5540', '#5e4a37', '#75604a'], ['#7a6246', '#6d573d', '#856c4e'], ['#b9b09e', '#a89f8e', '#746b60']].map(S),   // oak, weathered grey, dark, oak, light brown, birch
    SPLIT:S(['#b08a5a', '#a17c4e', '#bd9766']), END:S(['#cbab7c', '#bd9a69', '#c2a272']),
    CHAR:S(['#1d1a19', '#262220', '#171515', '#2f2a27']), ASH:S(['#6f6a65', '#625d59', '#7a756f', '#4d4845', '#3c3835']), SMOKE:S(['#a19d98', '#9a9691', '#a8a49f']),
    HOT:['#ff5a14', '#ff8420', '#e8420e'], FIRE:[['#ffe27a', '#ffd458'], ['#ffc037', '#ffae2a'], ['#ff8c1c', '#ff7a16'], ['#f2540f', '#e2430c']]};
  // a bright colour: beyond 1 on purpose, so the shared material shows it as glowing. Blue is held down so moonlight can't turn it pink.
  K.bright = (hex, k) => { const c = col(hex); return new THREE.Color(c.r*k, c.g*k, c.b*k*0.8); };
  // a tapered, bent tube through pts: every log, branch, twig and flame. Adds triangles {p:[9 numbers], c:colour, f:0..1 along it}
  K.tube = (out, pts, radii, n, bark, end) => {
    const rings = pts.map((p, i) => { const d = V().subVectors(pts[Math.min(i+1, pts.length-1)], pts[Math.max(i-1, 0)]).normalize(), u = V().crossVectors(d, Math.abs(d.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0)).normalize(), w = V().crossVectors(d, u);
      return Array.from({length:n}, (_, k) => { const a = k/n*Math.PI*2; return p.clone().addScaledVector(u, Math.cos(a)*radii[i]).addScaledVector(w, Math.sin(a)*radii[i]); }); });
    const tri = (a, b, c, set, f) => out.push({p:[a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z], c:pick(set), f});
    for(let i=0;i<pts.length-1;i++) for(let k=0;k<n;k++){ const j = (k+1) % n, A = rings[i], B = rings[i+1], f = (i+0.5)/(pts.length-1);
      if(radii[i] > 0) tri(A[k], A[j], B[k], bark, f); if(radii[i+1] > 0) tri(A[j], B[j], B[k], bark, f); }
    if(end) for(let k=1;k<n-1;k++){ const A = rings[0], B = rings[rings.length-1]; tri(A[0], A[k+1], A[k], end, 0); if(radii[radii.length-1] > 0) tri(B[0], B[k], B[k+1], end, 1); }
  };
  // a straight piece of wood from a to b
  K.log = (out, a, b, r, n, bark, end) => K.tube(out, [a, b], [r, r*rnd(0.75, 0.95)], n, bark || pick(K.BARKS), end || K.END);
  // a crooked limb from a to b with side branches
  K.limb = (out, a, b, r, forks) => { const bark = pick(K.BARKS), L = a.distanceTo(b), j = L*0.07, at = u => V().lerpVectors(a, b, u);
    const p1 = at(0.35).add(V(rnd(-j, j), rnd(-j, j), rnd(-j, j))), p2 = at(0.7).add(V(rnd(-j, j), rnd(-j, j), rnd(-j, j)));
    K.tube(out, [a, p1, p2, b], [r, r*0.85, r*0.6, r*0.25], 5, bark, K.END);
    const dir = V().subVectors(b, a).normalize();
    for(let i=0;i<forks;i++){ const s = i % 2 ? p2 : p1, d = dir.clone().multiplyScalar(0.9).add(V(rnd(-1, 1), rnd(-0.1, 0.8), rnd(-1, 1))).normalize(); K.tube(out, [s, s.clone().addScaledVector(d, L*rnd(0.18, 0.34))], [r*0.45, r*0.15], 3, bark, K.END); } };
  // a lumpy ball squashed to half sizes (sx, sy, sz): stones, coals, ash and smoke
  K.lump = (out, x, y, z, sx, sy, sz, yaw, detail, set, o) => { const g0 = new THREE.IcosahedronGeometry(1, detail), g = g0.index ? g0.toNonIndexed() : g0, Q = g.attributes.position, seen = {}, c = Math.cos(yaw), s = Math.sin(yaw), boxy = (o && o.boxy) || 1;
    const pt = i => { const v = V(Q.getX(i), Q.getY(i), Q.getZ(i)), k = v.toArray().map(q => Math.round(q*50)).join(), w = seen[k] || (seen[k] = rnd(0.88, 1.1)), h = q => Math.sign(q)*Math.pow(Math.abs(q), boxy)*w;
      const X = h(v.x)*sx, Y = h(v.y)*sy, Z = h(v.z)*sz; return [x+X*c+Z*s, Math.max(o && o.floor != null ? o.floor : -1e9, y+Y), z-X*s+Z*c]; };
    for(let i=0;i<Q.count;i+=3) out.push({p:[...pt(i), ...pt(i+1), ...pt(i+2)], c:pick(set), f:0}); g.dispose(); if(g !== g0) g0.dispose(); };
  // one flame: a leaning, wavering tongue from (x, z) at the ground, height h, widest r, leaning in towards the middle by lean (0..1)
  K.tongue = (out, x, z, y, h, r, lean) => { const a = rnd(0, 6.28), sw = r*1.15, pts = [], prof = [0.55, 0.95, 1, 0.8, 0.5, 0.24, 0];
    for(let i=0;i<7;i++){ const u = i/6, s = Math.sin(u*5.5+a)*sw*Math.pow(u, 0.8); pts.push(V(x*(1-lean*u)+Math.cos(a)*s, y+h*u, z*(1-lean*u)+Math.sin(a)*s)); }
    K.tube(out, pts, prof.map(q => q*r), 5, [null]); };
  // triangles to one geometry; paint(triangle, middle) may recolour each
  K.merge = (tris, paint) => { const pos = [], cl = []; for(const q of tris){ const p = q.p, c = paint ? paint(q, [(p[0]+p[3]+p[6])/3, (p[1]+p[4]+p[7])/3, (p[2]+p[5]+p[8])/3]) : q.c; for(let k=0;k<9;k++) pos.push(p[k]); for(let k=0;k<3;k++) cl.push(c.r, c.g, c.b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); g.computeVertexNormals(); g.userData.shared = true; return g; };
  // the same wood on fire: black at the heart, scorched further out, embers glowing through it. R: radius of the heap
  K.burnt = (wood, R) => { const hot = K.HOT.map(h => K.bright(h, 1.6)); return K.merge(wood, (q, m) => { const d = Math.hypot(m[0], m[2])/R, k = Math.max(0, Math.min(1, 1.5-d*1.25+rnd(-0.2, 0.2))); if(d < 0.75 && rr() < 0.13) return pick(hot); return q.c.clone().multiplyScalar(0.7).lerp(pick(K.CHAR), k); }); };
  // flames in two strengths: [by day, by night]. The night set is brighter because the flames have only the moon to be seen by.
  K.flame = tris => [1.25, 10].map(k => { const sets = K.FIRE.map(s => s.map(h => K.bright(h, k))); return K.merge(tris, q => pick(sets[Math.max(0, Math.min(3, Math.floor(q.f*4.3+rnd(-0.55, 0.55))))])); });
  K.smoke = r => { const t = []; for(let i=0;i<4;i++) K.lump(t, rnd(-1, 1)*r, (i-1.5)*0.75*r, rnd(-1, 1)*r, r*rnd(0.7, 1.1), r*rnd(0.6, 0.9), r*rnd(0.7, 1.1), rnd(0, 6), 1, K.SMOKE); return K.merge(t); };
  K.sparks = (n, w, h, s) => { const t = []; for(let i=0;i<n;i++){ const x = rnd(-w, w), y = rnd(0, h), z = rnd(-w, w), a = [0, 1, 2].map(() => [x+rnd(-s, s), y+rnd(-s, s), z+rnd(-s, s)]); t.push({p:[...a[0], ...a[1], ...a[2]], f:0.5}, {p:[...a[0], ...a[2], ...a[1]], f:0.5}); } return K.flame(t); };
  return K;
};
BONFIRE.assemble = function(geo, spec, seed, scale){
  const G = () => new THREE.Group(), g = G(), size = G(); g.add(size); size.scale.setScalar(scale);
  const mk = (ge, solid) => { const p = G(), me = new THREE.Mesh(ge, chickMat); me.castShadow = solid; me.receiveShadow = solid; p.add(me); p.mesh = me; size.add(p); return p; };   // flames, sparks and smoke throw no shadow
  if(geo.ring) mk(geo.ring, true);
  return {g, size, pile:mk(geo.fresh, true), embers:mk(geo.embers, true), flames:geo.flames.map(f => mk(f[0], false)), lick:mk(geo.lick[0], false), sparks:geo.sparks.map(f => mk(f[0], false)), smoke:geo.smoke.map(f => mk(f, false)),
    geo, spec, seed, burn:0, night:false, glow:0};
};
BONFIRE.animate = function(m, pose, t){
  const L = BONFIRE.LIFE, F = m.spec, geo = m.geo, ph = m.seed*1.7, sm = x => { x = Math.max(0, Math.min(1, x)); return x*x*(3-2*x); }, put = (p, s) => { p.visible = s > 0.02; return Math.max(0.001, s); };
  const fixed = {unlit:0, lighting:0.055, burning:0.4, dying:0.82, embers:1}[pose];
  if(fixed !== undefined) m.burn = fixed; if(pose === 'cycle') m.burn = Math.max(0, Math.min(1, ((t % 40)-3)/33));
  const b = Math.max(0, Math.min(1, m.burn)), fire = b <= 0 ? 0 : b < L.full ? 0.12+0.88*sm(b/L.full) : 1-sm((b-L.sink)/(L.out-L.sink)), sunk = sm((b-L.sink)/(L.out-L.sink)), n = m.night ? 1 : 0;
  // the wood: fresh, then black, then sinking into its own ash
  m.pile.visible = b < L.out; m.pile.mesh.geometry = b < L.char ? geo.fresh : geo.burnt; m.pile.scale.set(1-0.12*sunk, 1-0.78*sunk, 1-0.12*sunk);
  m.embers.visible = sunk > 0.02; m.embers.scale.set(0.7+0.3*sunk, Math.max(0.001, sunk), 0.7+0.3*sunk);
  // flames: the two low outer clusters catch first and die last, the two tall ones in the middle follow
  m.flames.forEach((p, i) => { const s = put(p, sm((fire-[0, 0.12, 0.3, 0.42][i])/[0.5, 0.5, 0.55, 0.58][i]));
    const w = 0.13*Math.sin(t*(5.3+i*1.1)+ph+i*2)+0.08*Math.sin(t*(11.7-i*1.3)+i); p.mesh.geometry = geo.flames[i][n];
    p.scale.set((0.8+0.2*s)*(1-w*0.4), Math.max(0.001, s*(0.92+w)), (0.8+0.2*s)*(1-w*0.4)); p.rotation.set(0.035*Math.sin(t*2.3+i*1.9), 0.2*Math.sin(t*(1.3+i*0.35)+i*2+ph), 0.035*Math.sin(t*1.9+i*2.6)); });
  // a lick of flame that breaks off the top and vanishes
  { const a = (t*1.1+ph) % 1, s = put(m.lick, sm((fire-0.7)/0.3)*sm(a/0.2)*(1-sm((a-0.35)/0.65))); m.lick.mesh.geometry = geo.lick[n]; m.lick.scale.set(s, s*1.2, s); m.lick.position.y = F.lick.y+F.lick.rise*a; m.lick.rotation.y = Math.floor(t*1.1+ph)*2.4; }
  m.sparks.forEach((p, i) => { const u = t/F.spark.life+i/m.sparks.length+ph, a = u % 1, s = put(p, sm((fire-0.25)/0.4)*sm(a/0.15)*(1-sm((a-0.6)/0.4))); p.mesh.geometry = geo.sparks[i][n]; p.scale.set(s*(0.5+a), s, s*(0.5+a)); p.position.set(F.smoke.drift*0.35*a*a, F.spark.y+F.spark.rise*a, 0); p.rotation.y = Math.floor(u)*2.1+a*1.2; });
  // smoke: off the top of the flames, drifting to +x; thicker while it catches and while it dies, a thread off the embers
  const thick = b <= 0 ? 0 : b >= L.out ? 0.3 : 0.45+0.2*(1-fire), base = F.smoke.y*(0.25+0.75*fire)*(1-0.6*sunk);
  m.smoke.forEach((p, i) => { const a = (t/F.smoke.life+i/m.smoke.length+ph) % 1, s = put(p, thick*(0.35+1.1*a)*sm(a/0.1)*(1-sm((a-0.6)/0.4))); p.scale.setScalar(s); p.position.set(F.smoke.drift*a*a, base+F.smoke.rise*(0.55+0.45*fire)*Math.pow(a, 0.9), 0.1*F.smoke.drift*Math.sin(t*0.5+i*2)); p.rotation.y = a*1.5+i*2; });
  // how strongly a game light at LIGHT.y should shine now, flicker included
  m.glow = b <= 0 ? 0 : Math.max(0.15, fire)*(1+0.07*Math.sin(t*9.1+ph)+0.05*Math.sin(t*14.3));
};
function bonfireGeos(v){
  if(BONFIRE.cache[v]) return BONFIRE.cache[v];
  const rr = mulberry(8101+v*37), K = BONFIRE.kit(rr), {V, rnd, pick} = K, R = BONFIRE.ACROSS/2, TAU = Math.PI*2, wood = [];
  const at = (a, r, y) => V(Math.cos(a)*r, y, Math.sin(a)*r);
  // the core: rough layers of logs laid across each other, shorter towards the top, so the heap stands on something
  let turn = rnd(0, 3);
  for(let i=0;i<8;i++){ const y = 0.11+i*0.19, half = R*0.76*Math.sqrt(1-Math.pow(y/2.0, 2)), n = i < 5 ? 4 : 3; turn += rnd(1.0, 1.7);
    for(let k=0;k<n;k++){ const o = ((k+0.5)/n*2-1)*half*0.8, l = Math.sqrt(Math.max(0.1, half*half-o*o))*rnd(0.95, 1.2), sl = rnd(-0.12, 0.12), c = Math.cos(turn), s = Math.sin(turn), sk = rnd(-0.15, 0.15);
      K.log(wood, V(c*l-s*(o+sk), Math.max(0.09, y-sl*(i ? 1 : 0)), s*l+c*(o+sk)), V(-c*l-s*(o-sk), Math.max(0.09, y+sl*(i ? 1 : 0)), -s*l+c*(o-sk)), rnd(0.075, 0.12), 6); } }
  // logs leaning up against it all round, their tops crossing near the middle
  for(let i=0;i<17;i++){ const a = (i+rnd(-0.3, 0.3))/17*TAU, r = rnd(0.055, 0.1), top = rnd(1.15, 2.0); K.log(wood, at(a, R*rnd(0.82, 1), r*0.8), at(a+rnd(0.5, 1.6)*(rr() < 0.5 ? -1 : 1), R*rnd(0.16, 0.36)*(2.3-top), top), r, 6); }
  // crooked limbs thrown on top, branches and all, poking out
  for(let i=0;i<13;i++){ const a = (i+rnd(-0.4, 0.4))/13*TAU; K.limb(wood, at(a, R*rnd(0.7, 0.98), rnd(0.05, 0.4)), at(a+Math.PI+rnd(-1.1, 1.1), R*rnd(0.05, 0.3), rnd(1.6, 2.1)), rnd(0.04, 0.065), 3); }
  // a few thick rounds and split pieces round the foot, and brushwood stuffed in the gaps
  for(let i=0;i<6;i++){ const a = (i+rnd(-0.3, 0.3))/6*TAU, p = at(a, R*rnd(0.8, 0.92), 0), d = rnd(0.25, 0.5), b = a+Math.PI/2+rnd(-0.5, 0.5), r = rnd(0.09, 0.13), split = i % 2, q = V(Math.cos(b)*d, 0, Math.sin(b)*d); p.y = r*0.95; K.log(wood, p.clone().add(q), p.clone().sub(q), r, split ? 3 : 7, split ? K.SPLIT : null); }
  for(let i=0;i<48;i++){ const a = rnd(0, TAU), y = rnd(0.03, 1.1), r = R*(1.02-y*0.45), p = at(a, r*rnd(0.8, 1), y), d = V(rnd(-1, 1), rnd(-0.05, 0.9), rnd(-1, 1)).normalize().multiplyScalar(rnd(0.3, 0.7)); K.tube(wood, [p, p.clone().add(d)], [0.017, 0.007], 3, pick(K.BARKS)); }
  // burnt down: a low mound of ash, live coals, and charred log ends lying about
  const em = [], hot = K.HOT.map(h => K.bright(h, 1.8));
  K.lump(em, 0, 0, 0, R*0.88, 0.22, R*0.88, 0, 2, K.ASH, {floor:0});
  for(let i=0;i<60;i++){ const r = R*0.8*Math.pow(rr(), 0.8), s = rnd(0.05, 0.11), p = at(rnd(0, TAU), r, 0.2*(1-Math.pow(r/R, 2))); K.lump(em, p.x, p.y+s*0.3, p.z, s*1.3, s*0.7, s, rnd(0, 6), 0, rr() < 0.55 ? hot : K.CHAR, {floor:0}); }
  for(let i=0;i<13;i++){ const a = (i+rnd(-0.3, 0.3))/13*TAU, p = at(a, R*rnd(0.55, 0.98), 0.09), q = p.clone().add(V(rnd(-0.4, 0.4), rnd(-0.02, 0.14), rnd(-0.4, 0.4))); K.log(em, p, q, rnd(0.05, 0.085), 6, K.CHAR, rr() < 0.5 ? hot : K.CHAR); }
  // flames, all rooted at the ground: two rings of low tongues up the outside, two clusters of tall ones through the middle
  const cluster = (n, r0, h0, h1, w0, w1, lean, off) => { const T = []; for(let i=0;i<n;i++){ const a = (i+off+rnd(-0.2, 0.2))/n*TAU, r = R*r0*rnd(0.85, 1.12); K.tongue(T, Math.cos(a)*r, Math.sin(a)*r, 0.02, rnd(h0, h1), rnd(w0, w1), lean); } return K.flame(T); };
  const flames = [cluster(5, 0.74, 1.3, 2.0, 0.2, 0.28, 0.5, 0), cluster(5, 0.66, 1.6, 2.4, 0.22, 0.3, 0.55, 0.5), cluster(5, 0.48, 2.3, 3.2, 0.3, 0.4, 0.4, 0.2), cluster(4, 0.26, 3.0, 4.1, 0.36, 0.5, 0.2, 0.7)];
  const lk = []; for(let i=0;i<3;i++) K.tongue(lk, rnd(-0.45, 0.45), rnd(-0.45, 0.45), rnd(-0.3, 0.3), rnd(0.45, 0.8), rnd(0.09, 0.15), 0);
  return BONFIRE.cache[v] = {fresh:K.merge(wood), burnt:K.burnt(wood, R), embers:K.merge(em), flames, lick:K.flame(lk), sparks:[0, 1].map(() => K.sparks(16, 0.9, 1.6, 0.06)), smoke:[0, 1, 2].map(() => K.smoke(0.72))};
}
function buildBonfire(seed, across){
  return BONFIRE.assemble(bonfireGeos((seed >>> 0) % BONFIRE.VARIANTS), BONFIRE.FLAMES, seed >>> 0, (across || BONFIRE.ACROSS)/BONFIRE.ACROSS);
}
function poseBonfire(m, pose, t, dt){ BONFIRE.animate(m, pose, t); }

// ===== MODEL: campfire =====
// A small campfire of branches and split wood inside one tier of fieldstones. Needs BONFIRE above (same helpers, same flames). Size: 1.2 m (4 ft) across the stones, wood 0.5 m tall, flames to about 0.95 m (3 ft). Meshes: 2 unlit, up to 11 alight. Triangles: 1,768 unlit, about 3,600 alight.
// Pivots: as the bonfire, plus the fixed ring of stones with its scorched ground. Poses: unlit, lighting, burning, dying, embers, cycle, state. Extra groups: none.
const CAMPFIRE = {
  ACROSS:1.22, INSIDE:0.76,                                                    // outside of the stones (4 ft), clear space inside them, m
  LIGHT:{y:0.45, color:'#ff9a45', range:7},
  VARIANTS:3, cache:{},
  FLAMES:{y:0, height:0.95, smoke:{y:0.62, rise:1.1, drift:0.4, life:5}, spark:{y:0.3, rise:1.2, life:1.9}, lick:{y:0.68, rise:0.35}}
};
function campfireGeos(v){
  if(CAMPFIRE.cache[v]) return CAMPFIRE.cache[v];
  const rr = mulberry(9203+v*41), K = BONFIRE.kit(rr), {V, rnd, pick} = K, TAU = Math.PI*2, R = CAMPFIRE.INSIDE/2, at = (a, r, y) => V(Math.cos(a)*r, y, Math.sin(a)*r);
  // the ring: fieldstones shoulder to shoulder, one high, sooty on the side facing the fire, on a disc of scorched earth
  const ring = [], STONE = ['#9a968c', '#8b8a84', '#a8a191', '#7f7c74', '#b3ab9a', '#8f8676'], n = 13, mid = 0.5, wide = Array.from({length:n}, () => rnd(0.8, 1.25)), sum = wide.reduce((a, b) => a+b); let a0 = rnd(0, TAU);
  const EARTH = K.S(['#4a4038', '#423932', '#51463d']); for(let i=0;i<16;i++){ const p = at(i/16*TAU, 0.47, 0.012), q = at((i+1)/16*TAU, 0.47, 0.012); ring.push({p:[0, 0.02, 0, q.x, q.y, q.z, p.x, p.y, p.z], c:pick(EARTH)}); }
  for(const w of wide){ const arc = w/sum*TAU, a = a0+arc/2, hw = arc*mid/2*1.05, hh = rnd(0.065, 0.09), hd = rnd(0.085, 0.105), c = col(pick(STONE)), set = [0.9, 1, 1.08].map(k => c.clone().multiplyScalar(k)), p = at(a, mid, hh*0.8); a0 += arc;
    K.lump(ring, p.x, p.y, p.z, hd, hh, hw, -a, 1, set, {boxy:0.62, floor:0}); }
  const SOOT = col('#2c2826'), ringGeo = K.merge(ring, (q, m) => { const d = Math.hypot(m[0], m[2]); return m[1] > 0.025 && d < mid-0.03 ? q.c.clone().lerp(SOOT, Math.min(0.75, (mid-0.03-d)*9)) : q.c; });
  // the wood: split pieces and small branches propped together, twigs under them
  const wood = [];
  for(let i=0;i<6;i++){ const a = (i+rnd(-0.2, 0.2))/6*TAU; K.log(wood, at(a, R*rnd(0.8, 0.95), 0.035), at(a+Math.PI+rnd(-0.6, 0.6), R*rnd(0.05, 0.2), rnd(0.33, 0.42)), rnd(0.034, 0.046), 3, i % 3 ? K.SPLIT : K.BARKS[0]); }
  for(let i=0;i<9;i++){ const a = (i+0.5+rnd(-0.3, 0.3))/9*TAU; K.limb(wood, at(a, R*rnd(0.75, 0.92), 0.022), at(a+Math.PI+rnd(-0.8, 0.8), R*rnd(0.1, 0.3), rnd(0.38, 0.52)), rnd(0.018, 0.026), 2); }
  for(let i=0;i<4;i++){ const a = i*Math.PI/2+rnd(-0.3, 0.3), b = a+rnd(1.2, 1.9); K.log(wood, at(a, R*0.8, 0.035), at(b, R*0.8, 0.035+0.03*(i % 2)), rnd(0.028, 0.038), 5); }
  for(let i=0;i<22;i++){ const p = at(rnd(0, TAU), R*rnd(0.2, 0.8), rnd(0.025, 0.12)), d = V(rnd(-1, 1), rnd(0, 0.7), rnd(-1, 1)).normalize().multiplyScalar(rnd(0.08, 0.17)); K.tube(wood, [p, p.clone().add(d)], [0.006, 0.003], 3, pick(K.BARKS)); }
  const em = [], hot = K.HOT.map(h => K.bright(h, 1.8));
  K.lump(em, 0, 0.01, 0, R*0.92, 0.055, R*0.92, 0, 2, K.ASH, {floor:0.012});
  for(let i=0;i<30;i++){ const r = R*0.75*Math.pow(rr(), 0.8), s = rnd(0.018, 0.032), p = at(rnd(0, TAU), r, 0.05*(1-Math.pow(r/R, 2))); K.lump(em, p.x, p.y+s*0.4, p.z, s*1.3, s*0.75, s, rnd(0, 6), 0, rr() < 0.6 ? hot : K.CHAR); }
  for(let i=0;i<6;i++){ const a = (i+rnd(-0.3, 0.3))/6*TAU, p = at(a, R*0.85, 0.04); K.log(em, p, at(a+rnd(-0.5, 0.5), R*rnd(0.4, 0.6), 0.06), rnd(0.014, 0.022), 5, K.CHAR, hot); }
  const cluster = (k, r0, h0, h1, w0, w1, lean, off) => { const T = []; for(let i=0;i<k;i++){ const a = (i+off+rnd(-0.2, 0.2))/k*TAU, r = R*r0*rnd(0.85, 1.12); K.tongue(T, Math.cos(a)*r, Math.sin(a)*r, 0.02, rnd(h0, h1), rnd(w0, w1), lean); } return K.flame(T); };
  const flames = [cluster(3, 0.55, 0.28, 0.42, 0.05, 0.07, 0.5, 0), cluster(3, 0.5, 0.34, 0.5, 0.055, 0.075, 0.55, 0.5), cluster(4, 0.42, 0.45, 0.66, 0.065, 0.09, 0.4, 0.2), cluster(3, 0.24, 0.62, 0.86, 0.08, 0.11, 0.2, 0.7)];
  const lk = []; for(let i=0;i<2;i++) K.tongue(lk, rnd(-0.08, 0.08), rnd(-0.08, 0.08), rnd(-0.05, 0.05), rnd(0.1, 0.17), rnd(0.02, 0.032), 0);
  return CAMPFIRE.cache[v] = {ring:ringGeo, fresh:K.merge(wood), burnt:K.burnt(wood, R), embers:K.merge(em), flames, lick:K.flame(lk), sparks:[K.sparks(9, 0.16, 0.45, 0.018)], smoke:[0, 1, 2].map(() => K.smoke(0.16))};
}
function buildCampfire(seed, across){
  return BONFIRE.assemble(campfireGeos((seed >>> 0) % CAMPFIRE.VARIANTS), CAMPFIRE.FLAMES, seed >>> 0, (across || CAMPFIRE.ACROSS)/CAMPFIRE.ACROSS);
}
function poseCampfire(m, pose, t, dt){ BONFIRE.animate(m, pose, t); }
