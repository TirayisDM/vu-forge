// ===== MODEL: stoneTemple =====
// The first stage of the temple: a ring of twelve standing stones round a dais, with an iron brazier on the dais that burns from dusk to dawn. The four stones that frame the sunrise and the sunset are a fifth taller. Needs BONFIRE and CAMPFIRE. Size: 13.1 m (43 ft) across the ring, on a plot 15.24 m (50 ft) square; stones to 3.7 m (12 ft). Meshes: 3, and up to 9 for the fire. Triangles: about 4,300, and the fire's.
// Pivots: fire (the brazier's fire, on the dais). Poses: unlit, lighting, burning, dying, embers, state (the game drives m.burn). Extra groups: none.
// +z is the way in. `sun` is the way to the sunrise in the model's own frame (0 is +z, a quarter turn is +x); sunset is the other way.
// The village's standing stone, as in the game (cycle 440): only what the temple needs of it.
const TEMPLESTONE = {
  R:7.62, N:16, TALL:3.048, WIDE:1.2192, THICK:0.6096, SUNK:0.6, VARIANTS:6,
  STONE:['#a7a39b', '#9d9991', '#9b968c', '#928d84', '#a39d90', '#8d8a83'], LICHEN:['#b9bba4', '#c4c1a6', '#a9ab8c'], RUST:['#b08f57', '#a3895c'], MOSS:['#6f7d4c', '#647345', '#7b8455'], LAID:['#b8b0a0', '#aea696', '#a7a39b', '#9d9991', '#c2b59a', '#b3a68b', '#9b968c', '#928d84'],
  cache:{}
};
TEMPLESTONE.ring = (n, r) => Array.from({length:n || TEMPLESTONE.N}, (_, i) => { const a = (i+0.5)/(n || TEMPLESTONE.N)*Math.PI*2, d = (r || TEMPLESTONE.R)-TEMPLESTONE.THICK/2; return [Math.sin(a)*d, Math.cos(a)*d, a]; });
TEMPLESTONE.merge = tris => { const pos = [], cl = []; for(const [p, c] of tris){ pos.push(...p); for(let k=0;k<3;k++) cl.push(c.r, c.g, c.b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); g.computeVertexNormals(); g.userData.shared = true; return g; };
function templeStoneGeo(v){
  if(TEMPLESTONE.cache['s'+v]) return TEMPLESTONE.cache['s'+v];
  const H = TEMPLESTONE, rr = mulberry(6101+v*53), rnd = (a, b) => a+(b-a)*rr(), S = a => a.map(col), ST = S(H.STONE), LI = S(H.LICHEN), RU = S(H.RUST), MO = S(H.MOSS), pick = a => a[(rr()*a.length)|0], T = [];
  const W = H.WIDE/2, D = H.THICK/2, tall = H.TALL*rnd(0.97, 1.02), base = pick(ST), slope = rnd(-0.13, 0.13), hump = rnd(0, 0.07), waist = rnd(0.94, 0.99), top = rnd(0.8, 0.9), side = rnd(-0.03, 0.03);
  // the outline, going round: four points along the front, two up each side, four along the back
  const O = [[-0.9, 1], [-0.32, 1], [0.28, 1], [0.9, 1], [1, 0.6], [1, -0.6], [0.9, -1], [0.3, -1], [-0.3, -1], [-0.9, -1], [-1, -0.6], [-1, 0.6]], n = O.length;
  const Y = [-H.SUNK, 0.02, 0.4, 0.85, 1.35, 1.85, 2.3, 2.68, 2.93, 3.048].map(y => y > 0 ? y*tall/H.TALL : y), rows = Y.map((y, j) => { const u = Math.max(0, y/tall), last = j === Y.length-1, wide = (u < 0.4 ? 1+(waist-1)*u/0.4 : waist+(top-waist)*Math.pow((u-0.4)/0.6, 1.6))*(last ? 0.86 : 1), thick = (1-0.12*u)*(last ? 0.74 : 1);
    return O.map(([a, b]) => { const e = Math.abs(a) > 0.8 ? 0.035 : 0.012;       // the edges are rough, the two faces nearly flat
      return [a*W*wide+side*u+rnd(-e, e), y+(j > 5 ? (a*slope+hump*(1-a*a))*(j-5)/4 : 0)+(j > 1 && !last ? rnd(-0.05, 0.05) : 0), b*D*thick+rnd(-0.013, 0.013)]; }); });
  const spots = Array.from({length:7}, () => [rnd(-W, W), rnd(0.5, tall), rnd(0.12, 0.34), rr() < 0.72 ? LI : RU, rr() < 0.5 ? 1 : -1]);
  const tri = (a, b, c) => { const x = (a[0]+b[0]+c[0])/3, y = (a[1]+b[1]+c[1])/3, z = (a[2]+b[2]+c[2])/3, q = base.clone().lerp(pick(ST), 0.55).multiplyScalar(rnd(0.93, 1.05)*(0.86+0.14*Math.min(1, Math.max(0, y)/1.1)));
    for(const s of spots) if(s[4]*z > 0 && Math.hypot(x-s[0], (y-s[1])*0.8) < s[2]) q.lerp(pick(s[3]), 0.55);
    if(y < rnd(0.1, 0.6)) q.lerp(pick(MO), 0.5); T.push([[...a, ...b, ...c], q]); };
  for(let j=0;j<rows.length-1;j++) for(let i=0;i<n;i++){ const k = (i+1) % n, A = rows[j], B = rows[j+1]; if((i+j) & 1){ tri(A[i], A[k], B[k]); tri(A[i], B[k], B[i]); } else { tri(A[i], A[k], B[i]); tri(A[k], B[k], B[i]); } }
  const E = rows[rows.length-1], m = [side, E.reduce((s, p) => s+p[1], 0)/n+0.03, 0]; for(let i=0;i<n;i++) tri(E[i], E[(i+1) % n], m);
  return TEMPLESTONE.cache['s'+v] = TEMPLESTONE.merge(T);
}
const TEMPLE = {
  HALF:7.62, R:6.55, N:12, GATE:1.2,                                           // half the plot; the ring's outside; stones; how much taller the sun's four are
  DAIS:[[2.5, 0.25], [1.95, 0.52]],                                            // each step of it: how far out, how high
  BOWL:{R:0.56, Y:1.0, FIRE:1.4},                                              // the brazier: its rim, how high the rim is over the dais, and how large its fire is beside a campfire
  LIGHT:{y:2.5, color:'#ff9a45', range:17},                                    // as BONFIRE.LIGHT, over the ground
  WALK:4.1,                                                                    // how far out the clear way between the dais and the stones runs
  IRON:['#3a3735', '#45413e', '#2f2c2b'], DRESSED:['#b8b2a4', '#aca698', '#a29c8f', '#bdb6a6'], SLAB:['#a59f93', '#989287', '#8f897f', '#aea798'],
  cache:{}
};
// how high the stone underfoot is, r out from the middle
TEMPLE.rise = r => r < TEMPLE.DAIS[1][0] ? TEMPLE.DAIS[1][1] : r < TEMPLE.DAIS[0][0] ? TEMPLE.DAIS[0][1] : 0;
function templeGeos(v, sun){
  const key = v+':'+Math.round(sun*2/Math.PI); if(TEMPLE.cache[key]) return TEMPLE.cache[key];
  const P = TEMPLE, rr = mulberry(7411+v*59), rnd = (a, b) => a+(b-a)*rr(), pick = a => a[(rr()*a.length)|0], TAU = Math.PI*2, S = a => a.map(col), DR = S(P.DRESSED), SL = S(P.SLAB), IR = S(P.IRON), MO = S(TEMPLESTONE.MOSS);
  // ---- the ring, as one shape: the village stones' own forms, turned and tipped a hair, the sun's four taller
  const pos = [], cl = [], A = new THREE.Vector3();
  TEMPLESTONE.ring(P.N, P.R).forEach(([x, z, a]) => {
    const g = templeStoneGeo((rr()*TEMPLESTONE.VARIANTS)|0), q = g.attributes.position, c = g.attributes.color, off = Math.min(...[sun, sun+Math.PI].map(s => Math.abs(Math.atan2(Math.sin(a-s), Math.cos(a-s))))), tall = off < Math.PI/P.N+0.01 ? P.GATE : rnd(0.94, 1.03);
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler((rr()-0.5)*0.035, a+(rr() < 0.5 ? Math.PI : 0), (rr()-0.5)*0.04, 'YXZ')), new THREE.Vector3(1, tall, 1));
    for(let i=0;i<q.count;i++){ A.fromBufferAttribute(q, i).applyMatrix4(m); pos.push(A.x, A.y, A.z); cl.push(c.getX(i), c.getY(i), c.getZ(i)); } });
  const ring = new THREE.BufferGeometry(); ring.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ring.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); ring.computeVertexNormals(); ring.userData.shared = true;
  // ---- the dais: a step of dressed blocks going round, and on it one great round stone with the sun cut in its top; a flagged walk from the way in, and round the foot of it
  const T = [], tri = (a, b, c, q) => T.push([[...a, ...b, ...c], q]), quad = (a, b, c, d, q) => { tri(a, b, c, q); tri(a, c, d, q); }, pt = (a, r, y) => [Math.sin(a)*r, y, Math.cos(a)*r], shade = (q, k) => q.clone().multiplyScalar(k);
  const block = (a0, a1, r0, r1, y0, y1, q, e) => { const B = [pt(a0, r1, y0), pt(a1, r1, y0), pt(a1, r1, y1-e), pt(a0, r1, y1-e)], U = [pt(a0, r1-e, y1), pt(a1, r1-e, y1), pt(a1, r0, y1), pt(a0, r0, y1)];
    quad(B[0], B[1], B[2], B[3], shade(q, 0.92)); quad(B[3], B[2], U[1], U[0], shade(q, 1.05)); quad(U[0], U[1], U[2], U[3], q); quad(pt(a0, r0, y0), B[0], B[3], U[3], shade(q, 0.8)); quad(B[1], pt(a1, r0, y0), U[2], B[2], shade(q, 0.8)); quad(B[3], U[0], U[3], U[3], q); quad(B[2], U[2], U[1], U[1], q); };
  { const [R0, H0] = P.DAIS[0], R1 = P.DAIS[1][0]-0.08; let a = rnd(0, 0.4); const end = a+TAU, n = 15; for(let i=0;i<n;i++){ const w = TAU/n; block(a+0.006, Math.min(end, a+w)-0.006, R1, R0+rnd(-0.03, 0.03), -0.45, H0+rnd(-0.012, 0.012), pick(DR).clone().lerp(pick(MO), rr() < 0.3 ? 0.22 : 0), 0.03); a += w; } }
  { const [R1, H1] = P.DAIS[1], H0 = P.DAIS[0][1]-0.05, n = 28, out = Array.from({length:n}, () => R1+rnd(-0.035, 0.03)), at = (i, k, y) => pt(i/n*TAU, out[i%n]-k, y), base = pick(SL);      // one stone, hewn round: its edge is never quite true
    for(let i=0;i<n;i++){ const q = base.clone().lerp(pick(SL), 0.45); quad(at(i, 0, H0), at(i+1, 0, H0), at(i+1, 0, H1-0.05), at(i, 0, H1-0.05), shade(q, rnd(0.84, 0.95))); quad(at(i, 0, H1-0.05), at(i+1, 0, H1-0.05), at(i+1, 0.05, H1), at(i, 0.05, H1), shade(q, 1.08));
      for(const [r0, r1] of [[0, 0.6], [0.6, 1.2]]) quad(r0 ? pt(i/n*TAU, r0, H1) : [0, H1, 0], pt(i/n*TAU, r1, H1), pt((i+1)/n*TAU, r1, H1), r0 ? pt((i+1)/n*TAU, r0, H1) : [0, H1, 0], shade(base.clone().lerp(pick(SL), 0.4), rnd(0.96, 1.04)));
      quad(pt(i/n*TAU, 1.2, H1), at(i, 0.05, H1), at(i+1, 0.05, H1), pt((i+1)/n*TAU, 1.2, H1), shade(base.clone().lerp(pick(SL), 0.4), rnd(0.96, 1.04))); }
    const CUT = shade(base, 0.52), y = H1+0.004, ringCut = (r0, r1) => { for(let i=0;i<36;i++) quad(pt(i/36*TAU, r0, y), pt(i/36*TAU, r1, y), pt((i+1)/36*TAU, r1, y), pt((i+1)/36*TAU, r0, y), CUT); };
    ringCut(0.78, 0.83); ringCut(1.72, 1.77); for(let i=0;i<12;i++){ const a = sun+i/12*TAU, w = i%6 ? 0.05 : 0.085, l = i%6 ? 1.38 : 1.66; tri(pt(a-w, 0.9, y), pt(a, l, y), pt(a+w, 0.9, y), CUT); } }      // the sun's rays, the longest to where it rises and sets
  { const flag = (x, z, hw, hd, turn) => { const c = Math.cos(turn), s = Math.sin(turn), y = 0.045+rnd(-0.012, 0.012), q = pick(SL).clone().multiplyScalar(rnd(0.86, 1)), C = [[-1, -1], [-0.3, -1.06], [1, -0.95], [1.05, 0.2], [0.96, 1], [-0.2, 1.05], [-1, 0.94]].map(([a, b]) => { const u = (a+rnd(-0.06, 0.06))*hw, w = (b+rnd(-0.06, 0.06))*hd; return [x+u*c+w*s, y, z-u*s+w*c]; }); const m = [x, y+0.004, z];
      C.forEach((p, i) => { const o = C[(i+1)%C.length]; tri(o, p, m, shade(q, rnd(0.97, 1.03))); quad([o[0], -0.1, o[2]], [p[0], -0.1, p[2]], p, o, shade(q, 0.75)); }); };
    for(let z=3.1;z<P.HALF-0.3;z+=0.74) for(const x of [-0.42, 0.42]) flag(x+rnd(-0.03, 0.03), z+rnd(-0.05, 0.05)+(x > 0 ? 0.16 : 0), 0.37, 0.33, rnd(-0.06, 0.06));
    for(let i=0;i<19;i++){ const a = (i+0.5)/19*TAU; if(Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.2) continue; flag(Math.sin(a)*2.92, Math.cos(a)*2.92, 0.43, 0.31, a+rnd(-0.05, 0.05)); } }
  const dais = TEMPLESTONE.merge(T);
  // ---- the brazier: a riveted iron bowl on three legs with a ring to bind them
  const I = [], it = (a, b, c, q) => I.push([[...a, ...b, ...c], q]), iq = (a, b, c, d, q) => { it(a, b, c, q); it(a, c, d, q); }, B = P.BOWL, y0 = P.DAIS[1][1], n = 14, prof = [[0.06, B.Y-0.34], [0.3, B.Y-0.3], [0.47, B.Y-0.17], [B.R, B.Y-0.02], [B.R+0.05, B.Y], [B.R+0.03, B.Y+0.035], [B.R-0.04, B.Y+0.02], [0.42, B.Y-0.12], [0, B.Y-0.14]];
  for(let j=0;j<prof.length-1;j++) for(let i=0;i<n;i++){ const a = i/n*TAU, b = (i+1)/n*TAU, [r0, h0] = prof[j], [r1, h1] = prof[j+1], q = shade(pick(IR), j > 5 ? 0.6 : j > 2 ? 1.25 : 1); iq(pt(a, r0, y0+h0), pt(b, r0, y0+h0), pt(b, r1, y0+h1), pt(a, r1, y0+h1), q); }
  const bar = (p, q, r) => { const a = new THREE.Vector3(...p), d = new THREE.Vector3(...q).sub(a), u = new THREE.Vector3().crossVectors(d, Math.abs(d.y) < d.length()*0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0)).normalize(), w = new THREE.Vector3().crossVectors(d, u).normalize(), R = e => [0, 1, 2, 3].map(k => { const t = k*Math.PI/2+0.785, v = a.clone().addScaledVector(d, e).addScaledVector(u, Math.cos(t)*r).addScaledVector(w, Math.sin(t)*r); return [v.x, v.y, v.z]; }), L = R(0), M = R(1); for(let k=0;k<4;k++) iq(L[k], L[(k+1)%4], M[(k+1)%4], M[k], pick(IR)); };
  for(let i=0;i<3;i++){ const a = i/3*TAU+0.5, b = a+TAU/3; bar(pt(a, 0.5, y0-0.02), pt(a, 0.34, y0+0.42), 0.03); bar(pt(a, 0.34, y0+0.42), pt(a, 0.47, y0+B.Y-0.12), 0.03); bar(pt(a, 0.5, y0+0.02), pt(a, 0.62, y0+0.02), 0.032); for(let k=0;k<4;k++) bar(pt(a+(b-a)*k/4, 0.35, y0+0.42), pt(a+(b-a)*(k+1)/4, 0.35, y0+0.42), 0.018); }
  return TEMPLE.cache[key] = {ring, dais, iron:TEMPLESTONE.merge(I)};
}
function buildStoneTemple(seed, sun){
  const s = seed === undefined ? 1 : seed >>> 0, geo = templeGeos(s % 3, sun === undefined ? Math.PI/2 : sun), g = new THREE.Group(), mk = ge => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const ring = mk(geo.ring), dais = mk(geo.dais), iron = mk(geo.iron), C = campfireGeos(s % CAMPFIRE.VARIANTS), f = BONFIRE.assemble({fresh:C.fresh, burnt:C.burnt, embers:C.embers, flames:C.flames, lick:C.lick, sparks:C.sparks, smoke:C.smoke}, CAMPFIRE.FLAMES, s, TEMPLE.BOWL.FIRE);
  f.g.position.y = TEMPLE.DAIS[1][1]+TEMPLE.BOWL.Y-0.13; g.add(f.g);
  return {g, ring, dais, iron, fire:f, seed:s, burn:0, night:false, glow:0, variant:'a ring of twelve standing stones round a dais'};
}
function poseStoneTemple(m, pose, t, dt){ const f = m.fire; if(pose === 'state') f.burn = m.burn; f.night = m.night; BONFIRE.animate(f, pose, t); m.burn = f.burn; m.glow = f.glow; }
