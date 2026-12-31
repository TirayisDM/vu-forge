// ===== MODEL: garType =====
// Unt'garoth, seven figures on one rig: elder (antler crown, braided beard, long hide skirt, staff), warrior (bone plates, stone double axe, hide shield), guard (lamellar coat, bone helm, glaive), trader (fur-trimmed coat, loaded pack frame, stone-knobbed stick), miner (apron, cap, great pick), spear (woman, hide cuirass, long braids, long spear), hunter (wolf-pelt cowl, quiver, a longbow as tall as he is).
// The same people as the maul bearer in untgaroth.js, and needs that file first: it takes its skins, hair, eyes, furs, size and hip height from there. The same seed gives the same skin, hair, eyes, fur and height in both.
// Size: 2.13 to 3.05 m tall (7 to 10 ft) without headgear, set per figure; about 1.05 m across the arms at 2.25 m. Meshes: 10 to 13.
// Pivots: pv (whole body, at the feet), legs[0..1] (L, R hips), hips (belt and skirt, stays upright), torso (hips: hunch and twist), head (base of neck), arms[0..1], fore[0..1] (L, R shoulders and elbows). The fists are placed by position, so they stay on what they hold.
// Sockets: sock.handL, sock.handR (fists), sock.back (weapon slung on the back).
// Poses: stand, walk, run, talk, ready, strike, roar, watch, creep, draw, dead (GARTYPE.POSES lists the ones each figure is meant for). strike is one blow of 1.6 s that lands at 0.95 s. Set m.k.v (m/s) to keep the feet in step, m.armed to keep the weapon out, m.lit to hold the left hand out for a lamp.
const GARTYPE = {
  ROLES:['elder', 'warrior', 'guard', 'trader', 'miner', 'spear', 'hunter'],
  POSES:{elder:['stand', 'walk', 'run', 'talk', 'ready', 'strike', 'roar', 'dead'], warrior:['stand', 'walk', 'run', 'talk', 'ready', 'strike', 'roar', 'dead'], guard:['stand', 'watch', 'walk', 'run', 'talk', 'ready', 'strike', 'roar', 'dead'], trader:['stand', 'walk', 'run', 'talk', 'ready', 'strike', 'roar', 'dead'],
    miner:['stand', 'walk', 'run', 'talk', 'ready', 'strike', 'roar', 'dead'], spear:['stand', 'walk', 'run', 'talk', 'ready', 'strike', 'roar', 'dead'], hunter:['stand', 'walk', 'creep', 'run', 'talk', 'ready', 'draw', 'roar', 'dead']},
  TOOL:{elder:'staff', warrior:'axe', guard:'glaive', trader:'stick', miner:'pick', spear:'spear', hunter:'bow'},
  HELD:{staff:1, glaive:1, stick:1, bow:1},                                            // carried in the hand; the others are slung on the back until wanted
  STRIKE:[1.6, 0.95], ARM:0.4, BOW:1.12, BRACE:0.2, PULL:0.94,                         // blow: seconds, and when it lands; length of each half of an arm; half the bow, its brace height, and how far back the string is drawn (m, before scaling)
  GAIT:{walk:[0.3, 0.85], run:[0.62, 1.45], creep:[0.24, 0.75]},                       // as in UNTGAROTH; speed = 4 * HIP * sin(swing) * hz * scale
  cache:{}
};
function garTypeGeos(role, skin, hair, eyes, fur, ridges){
  const key = [role, skin, hair, eyes, fur, ridges].join('_'); if(GARTYPE.cache[key]) return GARTYPE.cache[key];
  const W = UNTGAROTH, S = a => a.map(col), mul = (a, f) => a.map(c => c.clone().multiplyScalar(f)), SK = S(W.SKIN[skin]), HR = S(W.HAIR[hair]), FU = S(W.FUR[fur]), DK = mul(SK, 0.72), MK = mul(SK, 0.8), HD = mul(HR, 0.7), FD = mul(FU, 0.72);
  const LE = S(['#5b4231', '#523b2c', '#654a38']), LD = S(['#38291f', '#31241b', '#403026']), TAN = S(['#a08259', '#94784f', '#ab8d64']), OX = S(['#7c3f2c', '#713827', '#874834']), BONE = S(['#d8cfb8', '#cbc1a8', '#e2dac6']), STONE = S(['#7a7770', '#6f6c66', '#85827a']), FLINT = S(['#3e444a', '#4b5259', '#343a40']), IRON = S(['#5c6064', '#676b70', '#53575b']);
  const WOOD = S(['#6a4a2c', '#5c4026', '#755334']), YEW = S(['#a9743f', '#9a6836', '#b88249']), CORD = S(['#d8cba6']), ICE = S(['#31566b', '#2b4d61', '#386077']), EYE = S([W.EYES[eyes]]), WHITE = S(['#d9d4c8']), MOUTH = S(['#2e1d1a']), GREEN = S(['#5d6a43', '#54603c', '#67754b']);
  const E = role === 'elder', A = role === 'warrior', G = role === 'guard', T = role === 'trader', N = role === 'miner', F = role === 'spear', B = role === 'hunter', w = F ? 0.87 : 1, rr = mulberry(7351+GARTYPE.ROLES.indexOf(role)*97+skin*31+hair*7+fur*101+ridges*13);
  const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x || 0, y || 0, z || 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
  const merge = parts => {
    const pos = [], cl = [];
    for(const [g0, m, pick] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; if(m) g.applyMatrix4(m); const Q = g.attributes.position;
      for(let i=0;i<Q.count;i+=3){
        const set = typeof pick === 'function' ? pick((Q.getX(i)+Q.getX(i+1)+Q.getX(i+2))/3, (Q.getY(i)+Q.getY(i+1)+Q.getY(i+2))/3, (Q.getZ(i)+Q.getZ(i+1)+Q.getZ(i+2))/3) : pick, c = set[(rr()*set.length)|0];
        for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); }
      }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); out.userData.shared = true; return out;
  };
  const box = (a, b, c) => new THREE.BoxGeometry(a, b, c), ico = (r, d) => new THREE.IcosahedronGeometry(r, d || 0), cone = (r, h, n) => new THREE.ConeGeometry(r, h, n), cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n);
  const raw = p => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return g; };
  // loft: a skin over stacked rings [y, half width, half depth, z offset, x offset], bottom to top, closed at both ends
  const ringPt = (r, a, e) => { const s = Math.sin(a), c = Math.cos(a); return [(r[4] || 0)+Math.sign(s)*Math.pow(Math.abs(s), e)*r[1], r[0], (r[3] || 0)+Math.sign(c)*Math.pow(Math.abs(c), e)*r[2]]; };
  const loft = (R, n, sq) => { const P = [], v = (r, i) => ringPt(r, i/n*Math.PI*2+Math.PI/n, sq || 1);
    for(let j=0;j<R.length-1;j++) for(let i=0;i<n;i++){ const a = v(R[j], i), b = v(R[j], i+1), c = v(R[j+1], i+1), d = v(R[j+1], i); P.push(...a, ...b, ...c, ...a, ...c, ...d); }
    const lo = R[0], hi = R[R.length-1]; for(let i=0;i<n;i++){ P.push(...v(lo, i+1), ...v(lo, i), lo[4] || 0, lo[0], lo[3] || 0, ...v(hi, i), ...v(hi, i+1), hi[4] || 0, hi[0], hi[3] || 0); }
    return raw(P); };
  const at = (R, y) => { let i = 0; while(i < R.length-2 && y > R[i+1][0]) i++; const a = R[i], b = R[i+1], f = Math.max(0, Math.min(1, (y-a[0])/(b[0]-a[0]))); return [y, a[1]+(b[1]-a[1])*f, a[2]+(b[2]-a[2])*f, (a[3] || 0)+((b[3] || 0)-(a[3] || 0))*f]; };
  // band: a strap that hugs a profile, rising across the body by slope
  const band = (R, y0, slope, wd, o, n) => { const P = [], v = (i, top) => { const a = i/n*Math.PI*2, y = y0+Math.sin(a)*slope+(top ? wd/2 : -wd/2), r = at(R, y), p = ringPt([y, r[1]+o, r[2]+o, r[3]], a, 0.85); return p; };
    for(let i=0;i<n;i++){ const a = v(i, 0), b = v(i+1, 0), c = v(i+1, 1), d = v(i, 1); P.push(...a, ...b, ...c, ...a, ...c, ...d); } return raw(P); };
  // rod: a tapering bar between two points
  const rod = (a, b, r0, r1, n) => { const d = new THREE.Vector3(b[0]-a[0], b[1]-a[1], b[2]-a[2]), L = d.length(), g = cyl(r1, r0, L, n || 5); g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3((a[0]+b[0])/2, (a[1]+b[1])/2, (a[2]+b[2])/2), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1))); return g; };
  // braid: a plait between two points, pinched at each turn, bound at the end
  const plait = (a, b, r, k, tie, bow) => { const R = [], n = k*2; for(let i=0;i<=n;i++){ const f = i/n, q = i === 0 ? 0.15 : i === 1 ? 0.6 : i === n ? 0.8 : (i % 2 ? 1 : 0.66)*(1-0.25*(1-f)); R.push([b[1]+(a[1]-b[1])*f, r*q, r*q*0.85, b[2]+(a[2]-b[2])*f+(bow || 0)*Math.sin(f*Math.PI), b[0]+(a[0]-b[0])*f]); }
    const y1 = b[1]+(a[1]-b[1])*2.5/n, y0 = b[1]+(a[1]-b[1])*1.4/n; return [loft(R, 5), null, (x, y) => y < y1 && y > y0 ? tie : (Math.floor((y-b[1])/(a[1]-b[1])*n) % 2 ? HR : HD)]; };
  // blade: a flat shape, points [along +y, along +z], thickness across x
  const blade = (pts, th) => { const s = new THREE.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const g = new THREE.ExtrudeGeometry(s, {depth:th, bevelEnabled:false}); g.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0)).setPosition(-th/2, 0, 0)); return g; };
  const mark = (x, y, z) => Math.sin(y*26+Math.sin(x*9)*2.2+z*4) > 0.8 ? MK : SK;                                                                 // the markings of the people: bands like the strata of a rock face
  const tufts = (n, a0, a1, R, y, r, set, sy) => Array.from({length:n}, (_, i) => { const a = a0+(a1-a0)*i/(n-1); return [ico(r), M4(Math.sin(a)*R[0], y+0.02*rr(), Math.cos(a)*R[1]+(R[2] || 0), rr(), a, 0, 1.15, sy || 0.8, 1), set]; });
  const out = {};
  // ---- torso: origin at the hips ----
  const TP = [[-0.05, 0.2*w, 0.15], [0.08, 0.2*w, 0.152, 0.004], [0.2, 0.205*w, 0.152, 0.006], [0.34, 0.25*w, 0.175, 0.008], [0.5, 0.31*w, 0.205, 0.006+(F ? 0.018 : 0)], [0.64, 0.33*w, 0.2, -0.008], [0.74, 0.275*w, 0.16, -0.02], [0.82, 0.15, 0.125, -0.015], [0.9, 0.1, 0.1, 0]];
  const front = (y, o) => { const r = at(TP, y); return r[3]+r[2]+(o || 0); }, back = (y, o) => { const r = at(TP, y); return r[3]-r[2]-(o || 0); };
  const cloth = E ? mark : A ? mark : G ? (x, y) => y > 0.76 ? SK : (Math.floor(y/0.075) % 2 ? LE : OX) : T ? (x, y, z) => y > 0.78 ? SK : z > 0.1 && Math.abs(x) < 0.05+y*0.09 ? TAN : ICE : N ? (x, y, z) => y > 0.72 ? mark(x, y, z) : TAN : F ? (x, y, z) => y > 0.77 ? SK : z > 0 && Math.abs(x) < 0.02 ? CORD : OX : (x, y, z) => y > 0.76 ? SK : z > 0 && Math.abs(x) < 0.018 ? CORD : GREEN;
  const tor = [[loft(TP, 12, 0.85), null, cloth]];
  for(const s of [1, -1]) tor.push([ico(0.15, 1), M4(s*0.29*w, 0.73, -0.02, 0, 0, -s*0.35, 1.15, 0.62, 0.95), E || A || N ? mark : G ? LE : T ? ICE : F ? OX : GREEN]);                    // slope of the shoulders
  if(E || A){ for(const s of [1, -1]) tor.push([box(0.2, 0.07, 0.05), M4(s*0.115, 0.58, front(0.58, -0.012), -0.1, s*0.2, -s*0.05), DK]); tor.push([box(0.2, 0.05, 0.04), M4(0, 0.32, front(0.32, -0.008)), DK], [box(0.17, 0.045, 0.04), M4(0, 0.23, front(0.23, -0.008)), DK]); }
  if(E){
    tor.push(...tufts(15, 0.75, Math.PI*2-0.75, [0.34, 0.24, -0.03], 0.79, 0.12, FU), ...tufts(8, 1.35, Math.PI*2-1.35, [0.4, 0.23, -0.04], 0.68, 0.11, FD));                       // deep fur mantle
    tor.push([loft([[-0.62, 0.36, 0.03, -0.36], [-0.2, 0.33, 0.035, -0.31], [0.3, 0.32, 0.04, -0.25], [0.72, 0.28, 0.05, -0.2]], 8, 0.6), null, (x, y) => y < -0.5 ? FU : LE]);                // hide cloak to the calves
    for(let i=0;i<7;i++){ const u = (i-3)/3, y = 0.52-0.1*(1-u*u); tor.push([cone(0.018, 0.1, 4), M4(u*0.17, y, front(y, 0.03), Math.PI-0.05, 0, u*0.25), BONE]); }                 // necklace of teeth
    tor.push(plait([0, 0.93, 0.12], [0, 0.28, front(0.3, 0.05)], 0.062, 6, BONE, 0.07), plait([0.07, 0.93, 0.1], [0.11, 0.44, front(0.46, 0.035)], 0.036, 5, BONE, 0.05), plait([-0.07, 0.93, 0.1], [-0.11, 0.44, front(0.46, 0.035)], 0.036, 5, BONE, 0.05));
  }
  if(A){
    tor.push([band(TP, 0.42, 0.24, 0.07, 0.014, 14), null, LD], [band(TP, 0.42, -0.24, 0.07, 0.018, 14), null, LD], [cyl(0.075, 0.085, 0.03, 8), M4(0, 0.42, front(0.42, 0.028), Math.PI/2), BONE], [ico(0.035), M4(0, 0.42, front(0.42, 0.045), 0, 0, 0, 1, 1, 0.6), FLINT]);
    for(const s of [1, -1]) for(let i=0;i<3;i++){ const y = 0.17+i*0.085; tor.push([rod([s*0.05, y, front(y, 0.012)], [s*0.2*w, y+0.035, 0.075], 0.017, 0.012, 4), null, BONE]); }        // rib bones laced over the belly
    tor.push(...tufts(9, 1.7, Math.PI*2-1.7, [0.33, 0.23, -0.03], 0.79, 0.105, FU), [loft([[0.18, 0.12, 0.02, -0.18], [0.34, 0.24, 0.035, -0.19], [0.6, 0.3, 0.04, -0.215], [0.76, 0.27, 0.05, -0.18]], 9, 0.8), null, (x, y) => y < 0.3 || rr() < 0.2 ? FD : FU]);
  }
  if(G){
    for(let i=0;i<5;i++) tor.push([band(TP, 0.15+i*0.115, 0, 0.022, 0.012, 14), null, i % 2 ? BONE : LD]);                                          // lamellar: rows of hide plates laced with bone
    tor.push([loft([[0.68, 0.25, 0.19, -0.01], [0.78, 0.2, 0.16, -0.005], [0.9, 0.145, 0.14, 0]], 10), null, (x, y) => y > 0.86 ? BONE : LD], [band(TP, 0.4, 0.27, 0.11, 0.024, 14), null, ICE]);   // gorget and a watchman's sash
    tor.push([loft([[-0.5, 0.3, 0.02, -0.3], [0.2, 0.28, 0.025, -0.25], [0.7, 0.24, 0.03, -0.2]], 8, 0.6), null, ICE]);                                                                        // short cloak
  }
  if(T){
    tor.push(...tufts(13, 0.7, Math.PI*2-0.7, [0.26, 0.2, -0.01], 0.82, 0.085, FU), [band(TP, 0.02, 0, 0.09, 0.02, 14), null, OX]);
    for(const s of [1, -1]) tor.push([box(0.05, 0.5, 0.03), M4(s*0.11, 0.5, front(0.5, -0.004), -0.02, 0, -s*0.13), FU], [box(0.05, 0.62, 0.035), M4(s*0.21, 0.5, 0.148, 0.03, s*0.5, 0), LD]);                             // fur-edged front, pack straps
    for(let i=0;i<3;i++) tor.push([rod([-0.035, 0.24+i*0.13, front(0.24+i*0.13, 0.012)], [0.035, 0.25+i*0.13, front(0.25+i*0.13, 0.012)], 0.013, 0.01, 4), null, BONE]);           // toggles
  }
  if(N){
    const bib = (y0, y1, a, b) => { const P = [], v = (i, j) => { const y = y0+(y1-y0)*j/3, r = at(TP, y), x = (i/4*2-1)*(a+(b-a)*j/3); return [x, y, r[3]+r[2]*Math.pow(1-Math.pow(Math.min(1, Math.abs(x/r[1])), 2/0.85), 0.425)+0.016]; }; for(let j=0;j<3;j++) for(let i=0;i<4;i++){ const p = v(i, j), q = v(i+1, j), c = v(i+1, j+1), d = v(i, j+1); P.push(...p, ...q, ...c, ...p, ...c, ...d); } return raw(P); };
    tor.push([bib(-0.02, 0.56, 0.16, 0.14), null, LE]); for(const s of [1, -1]) tor.push([box(0.05, 0.3, 0.025), M4(s*0.15, 0.68, 0.115, -0.75, 0, -s*0.05), LE], [box(0.05, 0.62, 0.02), M4(s*0.12, 0.42, back(0.45, 0.012), 0.1, 0, -s*0.12), LE]);
    tor.push([box(0.2, 0.11, 0.035), M4(0, 0.2, front(0.2, 0.02)), LD], [rod([-0.05, 0.16, front(0.2, 0.03)], [-0.05, 0.33, front(0.25, 0.03)], 0.012, 0.012), null, IRON], [rod([0.04, 0.16, front(0.2, 0.03)], [0.04, 0.31, front(0.25, 0.03)], 0.014, 0.014), null, WOOD]);
    for(let i=0;i<4;i++) tor.push([band(TP, 0.44+i*0.028, 0.23, 0.026, 0.03+0.006*(i % 2), 14), null, i % 2 ? CORD : TAN]);                          // a coil of rope over one shoulder
  }
  if(F){
    tor.push([band(TP, 0.33, 0, 0.05, 0.012, 14), null, LD], [band(TP, 0.44, 0.2, 0.05, 0.016, 14), null, LD]); for(const s of [1, -1]) tor.push([loft([[-0.08, 0.05, 0.02], [0, 0.1, 0.05], [0.07, 0.085, 0.035]], 8), M4(s*0.115, 0.53, front(0.53, -0.018), -0.05, s*0.25), OX]);
    tor.push(...tufts(7, 0.55, 2.7, [0.29, 0.2, -0.02], 0.78, 0.1, FU), ...tufts(5, 2.7, 4.6, [0.27, 0.2, -0.02], 0.78, 0.085, FU));                 // fur over the left shoulder and nape
    tor.push(plait([0.1, 0.95, 0.03], [0.15, 0.32, front(0.36, 0.04)], 0.045, 8, BONE, 0.07), plait([-0.1, 0.95, 0.03], [-0.15, 0.32, front(0.36, 0.04)], 0.045, 8, BONE, 0.07));
    for(let i=0;i<5;i++){ const u = (i-2)/2, y = 0.7-0.05*(1-u*u); tor.push([cone(0.013, 0.065, 4), M4(u*0.1, y, front(y, 0.02), Math.PI, 0, u*0.2), BONE]); }
  }
  if(B){
    tor.push([band(TP, 0.42, -0.25, 0.06, 0.016, 14), null, LD], ...tufts(12, 0.8, Math.PI*2-0.8, [0.31, 0.22, -0.03], 0.8, 0.1, FU), [loft([[-0.12, 0.05, 0.02, -0.25], [0.05, 0.17, 0.03, -0.24], [0.45, 0.28, 0.035, -0.235], [0.76, 0.25, 0.05, -0.18]], 8, 0.7), null, (x, y) => Math.abs(x) < 0.05 ? FD : FU]);   // the pelt down his back
    const q = M4(-0.06, 0.47, -0.31, 0.1, 0, 0.42), on = (g, m, c) => [g, q.clone().multiply(m), c]; tor.push(on(cyl(0.085, 0.07, 0.62, 8), M4(), LE), on(cyl(0.092, 0.092, 0.05, 8), M4(0, 0.29), BONE), on(cyl(0.08, 0.08, 0.04, 8), M4(0, -0.24), LD));
    for(let i=0;i<7;i++){ const a = i*2.4, r = i ? 0.048 : 0, x = Math.sin(a)*r, z = Math.cos(a)*r, h = 0.42+0.05*(i % 3); tor.push(on(cyl(0.008, 0.008, 0.3, 4), M4(x, h-0.09, z), WOOD), on(box(0.004, 0.13, 0.05), M4(x, h, z, 0, a), i % 3 ? BONE : OX), on(box(0.05, 0.13, 0.004), M4(x, h, z, 0, a), i % 3 ? BONE : OX)); }
    for(let i=0;i<3;i++) tor.push([cone(0.014, 0.07, 4), M4((i-1)*0.05, 0.66, front(0.66, 0.02), Math.PI, 0, (i-1)*0.2), BONE]);
  }
  out.torso = merge(tor);
  // ---- hips: belt and skirt, origin at the hips; does not bend with the body ----
  const skirt = (len, fl, set) => [loft([[-len, 0.24*w+fl, 0.2+fl], [-len*0.45, 0.24*w+fl*0.45, 0.2+fl*0.45], [-0.02, 0.215*w, 0.168], [0.05, 0.207*w, 0.16]], 14), null, set], hp = [];
  const hem = (len, set, edge) => (x, y) => y < -len+0.07 ? edge : set;
  if(E) hp.push(skirt(0.68, 0.08, (x, y, z) => y < -0.42 ? FU : Math.abs(Math.sin(Math.atan2(x, z)*3)) < 0.2 ? OX : LE)); else if(A) hp.push(skirt(0.36, 0.05, (x, y, z) => Math.floor(Math.atan2(x, z)*3) % 2 ? LE : LD), ...tufts(12, 0.55, Math.PI*2-0.55, [0.23, 0.19], 0.02, 0.055, FU));
  else if(G) hp.push(skirt(0.46, 0.05, (x, y) => Math.floor(y/0.075) % 2 ? LE : OX), [box(0.17, 0.5, 0.02), M4(0, -0.24, 0.235, -0.09), ICE]); else if(T) hp.push(skirt(0.56, 0.06, (x, y, z) => y < -0.44 ? FU : z > 0.1 && Math.abs(x) < 0.06 ? TAN : ICE));
  else if(N) hp.push(skirt(0.26, 0.02, LD), [box(0.34, 0.5, 0.025), M4(0, -0.25, 0.215, -0.08), LE]); else if(F) hp.push(skirt(0.4, 0.05, hem(0.4, LE, FU)), [box(0.14, 0.44, 0.02), M4(0, -0.21, 0.23, -0.1), OX]); else hp.push(skirt(0.34, 0.045, hem(0.34, GREEN, LD)));
  hp.push([band([[-0.1, 0.212*w, 0.166], [0.12, 0.212*w, 0.166]], 0.02, 0, 0.075, 0.012, 14), null, LD], [box(0.1, 0.085, 0.03), M4(0, 0.02, 0.19), BONE]);
  const pouch = (a, s, set) => [box(0.12*s, 0.13*s, 0.06), M4(Math.sin(a)*0.265*w, -0.06, Math.cos(a)*0.23, 0, a), set];
  if(E) hp.push([box(0.08, 0.07, 0.07), M4(-0.13, -0.06, 0.2, 0, -0.5), BONE], [cone(0.035, 0.1, 5), M4(-0.13, -0.14, 0.2, Math.PI), BONE], pouch(1.1, 1.1, OX), ...[0, 1, 2].map(i => [rod([0.07+i*0.035, -0.02, 0.2], [0.075+i*0.04, -0.2-0.04*i, 0.225], 0.008, 0.013, 4), null, BONE]));
  if(A) hp.push(pouch(-1.2, 1, LD), [blade([[0.0, -0.02], [0.02, 0.05], [0.2, 0.045], [0.32, 0.0], [0.2, -0.03]], 0.02), M4(0.235, 0.02, 0.05, Math.PI, 0.2), FLINT]);
  if(G) hp.push(pouch(1.3, 0.9, LD), [cone(0.045, 0.2, 7), M4(-0.24, -0.08, 0.07, Math.PI-0.3), BONE]);                                             // a signal horn
  if(T) hp.push(pouch(0.8, 1.15, OX), pouch(1.5, 1, LE), pouch(-1.4, 1.2, TAN), [box(0.13, 0.16, 0.03), M4(-0.15, -0.09, 0.2, 0, -0.6), BONE], [box(0.14, 0.17, 0.012), M4(-0.155, -0.09, 0.216, 0, -0.6), OX]);     // purses and a tally book
  if(N) hp.push(pouch(-1.2, 1.3, LD), [ico(0.035), M4(-0.23, 0.02, 0.09), STONE], [cyl(0.05, 0.05, 0.1, 6), M4(0.25, -0.1, 0.05), S(['#e0a94a'])], [cyl(0.06, 0.06, 0.02, 6), M4(0.25, -0.04, 0.05), IRON], [cyl(0.06, 0.06, 0.02, 6), M4(0.25, -0.16, 0.05), IRON]);
  if(F) hp.push(pouch(-1.2, 1, LD), [rod([0.23, 0.03, 0.05], [0.25, -0.28, 0.02], 0.028, 0.02, 4), null, LE], [rod([0.23, 0.02, 0.05], [0.225, 0.13, 0.06], 0.018, 0.02, 5), null, BONE]);
  if(B) hp.push(pouch(-1.0, 1, LE), [rod([0.235, 0.02, 0.02], [0.255, -0.27, 0.0], 0.03, 0.02, 4), null, LD], [rod([0.235, 0.02, 0.02], [0.23, 0.14, 0.03], 0.018, 0.021, 5), null, BONE], ...[0, 1, 2].map(i => [rod([-0.21, 0, -0.08-i*0.02], [-0.25, -0.2-0.03*i, -0.1-i*0.03], 0.01, 0.01, 4), null, CORD]));    // skinning knife, snares
  out.hips = merge(hp);
  // ---- head: origin at the base of the neck; heavy brow, deep-set eyes, high cheekbones, square jaw ----
  const j = F ? 0.88 : 1, HE = [[-0.03, 0.095*w, 0.095, -0.005], [0.03, 0.088*j, 0.09, 0.015], [0.045, 0.09*j, 0.092, 0.035], [0.09, 0.115*j, 0.112, 0.028], [0.14, 0.12*j, 0.12, 0.018], [0.2, 0.124*(F ? 0.95 : 1), 0.128, 0.004], [0.26, 0.118, 0.126, -0.008], [0.31, 0.085, 0.092, -0.018], [0.335, 0.035, 0.04, -0.02]];
  const he = [[loft(HE, 12, 0.85), null, (x, y, z) => y > 0.245+z*0.2 || (z < -0.01 && y > 0.09) ? (rr() < 0.3 ? HD : HR) : y > 0.03 && Math.abs(x) > 0.07 ? mark(x*2, y, z) : SK]];
  he.push([box(0.2*j, F ? 0.03 : 0.05, 0.05), M4(0, 0.213, 0.12, 0.2), DK], [box(0.036, 0.075, 0.05), M4(0, 0.155, 0.142, 0.25), SK], [box(0.06*j, 0.028, 0.035), M4(0, 0.123, 0.15), DK], [box(0.08*j, 0.013, 0.012), M4(0, 0.083, 0.139), F ? S(['#7a4a42']) : MOUTH], [box(0.11*j, 0.045, 0.05), M4(0, 0.045, 0.105), SK]);
  for(const s of [1, -1]) he.push([box(0.05, 0.034, 0.05), M4(s*0.078*j, 0.145, 0.1, 0, s*0.45, -s*0.2), SK], [box(0.038, 0.02, 0.012), M4(s*0.05, 0.182, 0.13, 0, s*0.2), WHITE], [box(0.018, 0.019, 0.008), M4(s*0.049, 0.182, 0.137, 0, s*0.2), EYE], [box(0.028, 0.055, 0.04), M4(s*0.126*(F ? 0.96 : 1), 0.17, 0.0), DK]);
  if(ridges){ for(let i=0;i<4;i++) if(!(G || N || B) || !i) he.push([cone(0.024-0.003*i, 0.055, 4), M4(0, 0.285+0.02*i-(G || N || B ? 0.04 : 0), 0.125-0.055*i, 0.7+0.4*i), BONE]); for(const s of [-1, 1]) he.push([cone(0.016, 0.04, 4), M4(s*0.1, 0.222, 0.115, 0.5, 0, -s*0.9), BONE]); }
  if(!F && !B && !E) for(const s of [-1, 0, 1]) he.push(plait([s*0.05, 0.14, -0.11], [s*0.08, -0.17, -0.2], 0.026, 4, s ? LD : BONE, -0.02));                             // braids down the nape
  if(E || T) he.push([loft([[-0.03, 0.05, 0.04, 0.1], [0.04, 0.1, 0.06, 0.075], [0.09, 0.122, 0.06, 0.05], [0.12, 0.123, 0.03, 0.04]], 10), null, (x, y, z) => rr() < 0.65 ? HR : HD], [box(0.09, 0.022, 0.03), M4(0, 0.107, 0.148), HR]);     // beard; the elder's runs on into the plaits on his chest
  if(A) he.push([box(0.24, 0.026, 0.02), M4(0, 0.175, 0.122), S(['#2b3a44'])], ...tufts(6, 0, 0.001, [0, 0], 0.32, 0.001, HR), ...Array.from({length:6}, (_, i) => [cone(0.03, 0.1, 4), M4(0, 0.33-0.012*i*i*0.55, 0.07-0.05*i, -0.25-0.22*i), HR]));                                                    // war paint across the eyes, a crest of hair
  if(E){
    he.push([band(HE, 0.255, 0, 0.045, 0.012, 12), null, LD], ...[-2, -1, 0, 1, 2].map(i => [cone(0.014, 0.07, 4), M4(Math.sin(i*0.4)*0.135, 0.3, Math.cos(i*0.4)*0.135-0.005, 0.1, 0, -i*0.12), BONE]));
    for(const s of [1, -1]){ const P = [[0.1, 0.27, -0.01], [0.2, 0.4, -0.05], [0.25, 0.54, -0.02], [0.22, 0.67, 0.05]].map(p => [s*p[0], p[1], p[2]]); for(let i=0;i<3;i++) he.push([rod(P[i], P[i+1], 0.022-0.005*i, 0.018-0.005*i), null, BONE]); he.push([rod(P[1], [s*0.17, 0.5, 0.06], 0.014, 0.004), null, BONE], [rod(P[2], [s*0.34, 0.6, -0.06], 0.012, 0.003), null, BONE], [rod(P[1], [s*0.31, 0.45, -0.1], 0.013, 0.004), null, BONE]); }   // antler crown
  }
  if(G) he.push([loft([[0.17, 0.138, 0.13, -0.022], [0.225, 0.143, 0.148, -0.006], [0.29, 0.118, 0.128, -0.012], [0.35, 0.05, 0.06, -0.02]], 10), null, BONE], [band([[0.2, 0.143, 0.148, -0.006], [0.27, 0.13, 0.138, -0.008]], 0.23, 0, 0.04, 0.008, 12), null, LD], [box(0.03, 0.11, 0.022), M4(0, 0.185, 0.155), BONE], ...[1, -1].flatMap(s => [[rod([s*0.12, 0.27, -0.01], [s*0.21, 0.34, 0.0], 0.03, 0.02), null, LD], [rod([s*0.21, 0.34, 0.0], [s*0.24, 0.45, 0.03], 0.02, 0.004), null, LD]]));      // helm of bone with short horns
  if(N) he.push([loft([[0.225, 0.14, 0.148, -0.006], [0.27, 0.132, 0.14, -0.01], [0.32, 0.095, 0.104, -0.016], [0.35, 0.04, 0.045, -0.02]], 10), null, LE], [band([[0.2, 0.14, 0.148, -0.006], [0.27, 0.136, 0.144, -0.008]], 0.24, 0, 0.03, 0.008, 12), null, IRON], [cyl(0.035, 0.035, 0.035, 6), M4(0, 0.275, 0.14, Math.PI/2), IRON], [cyl(0.024, 0.024, 0.03, 6), M4(0, 0.275, 0.152, Math.PI/2), S(['#f0c465'])]);
  if(T) he.push([loft([[0.215, 0.145, 0.152, -0.008], [0.27, 0.15, 0.156, -0.008], [0.29, 0.13, 0.138, -0.01], [0.36, 0.075, 0.085, -0.03]], 11), null, (x, y) => y < 0.285 ? FU : ICE], ...[1, -1].map(s => [cyl(0.03, 0.03, 0.008, 8), M4(s*0.145, 0.115, 0.0, 0, 0, Math.PI/2), S(['#c79a45'])]));
  if(F) he.push(...Array.from({length:9}, (_, i) => { const a = Math.PI*(i-4)/8*1.2; return [ico(0.03), M4(Math.sin(a)*0.118, 0.27-Math.abs(i-4)*0.008, Math.cos(a)*0.124-0.012, a, a, 0.4, 1.25, 0.8, 0.9), i % 2 ? HR : HD]; }), [box(0.02, 0.05, 0.01), M4(0.085, 0.13, 0.128, 0, 0.5), S(['#33505f'])], [box(0.02, 0.05, 0.01), M4(-0.085, 0.13, 0.128, 0, -0.5), S(['#33505f'])]);   // braided crown, blue cheek marks
  if(B){
    // the pelt of a wolf worn as a cowl: its head over his, ears up, upper teeth across his brow
    he.push([loft([[-0.02, 0.15, 0.06, -0.11], [0.1, 0.16, 0.1, -0.07], [0.2, 0.158, 0.135, -0.035], [0.265, 0.15, 0.16, 0.0], [0.33, 0.115, 0.14, -0.005], [0.375, 0.055, 0.08, -0.015]], 11), null, (x, y, z) => Math.abs(x) < 0.04 && y > 0.2 ? FD : FU], [loft([[0.245, 0.075, 0.09, 0.18], [0.285, 0.08, 0.1, 0.17], [0.325, 0.05, 0.08, 0.13]], 8), null, (x, y, z) => Math.abs(x) < 0.03 ? FD : FU], [box(0.05, 0.03, 0.03), M4(0, 0.29, 0.268), S(['#1d1a18'])]);
    for(const s of [1, -1]) he.push([cone(0.045, 0.12, 4), M4(s*0.09, 0.405, -0.03, -0.1, 0, -s*0.2, 1, 1, 0.55), FD], [box(0.022, 0.012, 0.02), M4(s*0.07, 0.315, 0.135), S(['#c98a2e'])], [cone(0.009, 0.04, 4), M4(s*0.045, 0.232, 0.245, Math.PI), BONE], [cone(0.007, 0.028, 4), M4(s*0.062, 0.234, 0.2, Math.PI), BONE], [box(0.04, 0.2, 0.1), M4(s*0.135, 0.08, -0.0, 0, 0, s*0.08), FU]);
  }
  out.head = merge(he);
  // ---- arms, [left, right] ----
  const bare = E || A || N, AP = [[-0.4, 0.07*w, 0.075*w], [-0.28, 0.088*w, 0.094*w], [-0.14, 0.103*w, 0.108*w], [-0.02, 0.118*w, 0.118*w], [0.07, 0.08*w, 0.09*w], [0.1, 0.03, 0.04]], sleeve = bare ? mark : G ? LE : T ? ICE : F ? mark : GREEN;
  const pauld = (r, set, edge) => [loft([[-0.17, r*1.12, r*1.12], [-0.13, r*1.14, r*1.14], [-0.03, r*1.08, r*1.1], [0.05, r*0.85, r*0.9], [0.11, r*0.35, r*0.4]], 9), null, (x, y) => y < -0.13 ? edge : set];
  out.arm = [1, -1].map(s => { const p = [[loft(AP, 9), null, sleeve]];
    if(E) p.push([band(AP, -0.24, 0, 0.05, 0.01, 9), null, BONE]);
    if(A){ if(s > 0) p.push(pauld(0.14, BONE, LD), ...[0, 1, 2].map(i => [cone(0.022, 0.12-0.02*i, 4), M4(0.1-i*0.045, 0.1+i*0.03, -0.02, 0, 0, -0.6+i*0.25), BONE])); else p.push(pauld(0.132, LD, FU)); p.push([band(AP, -0.27, 0, 0.04, 0.01, 9), null, LD]); }
    if(G) p.push(pauld(0.138, OX, BONE), [loft([[-0.27, 0.115, 0.12], [-0.15, 0.135, 0.138], [-0.12, 0.125, 0.13]], 9), null, LE]);
    if(T) p.push(...tufts(8, 0, Math.PI*1.75, [0.085, 0.085], -0.34, 0.045, FU)); if(N) p.push([band(AP, -0.28, 0, 0.05, 0.01, 9), null, LD]);
    if(F) p.push(s > 0 ? pauld(0.12, OX, FU) : [band(AP, -0.2, 0, 0.05, 0.01, 9), null, BONE]); if(B) p.push([loft([[-0.12, 0.13, 0.13], [-0.02, 0.135, 0.135], [0.08, 0.09, 0.1], [0.11, 0.03, 0.04]], 9), null, FU]);
    return merge(p); });
  const FP = [[-0.33, 0.055*w, 0.06*w], [-0.2, 0.078*w, 0.082*w], [-0.08, 0.088*w, 0.092*w], [0.02, 0.072*w, 0.078*w], [0.05, 0.03, 0.03]], HAND = F ? 0.9 : 1;
  out.fore = [1, -1].map(s => { const p = [[loft(FP, 8), null, T ? ICE : mark], [box(0.125*HAND, 0.125, 0.13*HAND), M4(0, -0.395, 0.01), SK], [box(0.042, 0.08, 0.055), M4(-s*0.066*HAND, -0.36, 0.055, 0, 0, -s*0.25), SK]];
    if(T) p.push(...tufts(7, 0, Math.PI*1.7, [0.06, 0.06], -0.31, 0.036, FU)); else p.push([loft([[-0.32, 0.066*w, 0.07*w], [-0.2, 0.087*w, 0.091*w], [-0.1, 0.095*w, 0.099*w]], 8), null, G ? OX : B && s > 0 ? TAN : LE], ...[-0.28, -0.14].map(y => [band(FP, y, 0, 0.018, 0.018, 8), null, A || G ? BONE : LD]));
    return merge(p); });
  // ---- legs: origin at the hip ----
  const H = W.HIP, cov = E || T || B || F ? LD : G ? LD : N ? TAN : null, lg = [[loft([[-0.52, 0.085*w, 0.095], [-0.36, 0.1*w, 0.11], [-0.15, 0.122*w, 0.132], [0.0, 0.125*w, 0.135]], 8), null, cov || mark], [loft([[-H+0.06, 0.085, 0.095], [-0.78, 0.105, 0.112], [-0.62, 0.115, 0.12], [-0.53, 0.1, 0.108]], 8), null, N || G ? (x, y) => y > -0.58 ? FU : LE : FU], [box(0.19, 0.09, 0.32), M4(0, -H+0.045, 0.05), LD], [box(0.16, 0.06, 0.1), M4(0, -H+0.115, 0.1, 0.35), LE]];
  for(const y of [-0.6, -0.74, -0.86]) lg.push([loft([[y-0.014, 0.118-(y < -0.7 ? 0.008 : 0)-(y < -0.8 ? 0.008 : 0), 0.122-(y < -0.7 ? 0.006 : 0)-(y < -0.8 ? 0.007 : 0)], [y+0.014, 0.119-(y < -0.7 ? 0.008 : 0)-(y < -0.8 ? 0.008 : 0), 0.123-(y < -0.7 ? 0.006 : 0)-(y < -0.8 ? 0.007 : 0)]], 8), null, LD]);
  if(N) lg.push([box(0.2, 0.06, 0.08), M4(0, -H+0.04, 0.18), IRON]); if(G || A) lg.push([loft([[-0.62, 0.05, 0.03, 0.115], [-0.52, 0.075, 0.035, 0.115], [-0.44, 0.045, 0.025, 0.11]], 6), null, BONE]);
  out.leg = merge(lg);
  // ---- what each carries, origin at the right-hand grip, haft along +y, edge toward +z ----
  const haft = (a, b, r, set) => [cyl(r, r, b-a, 6), M4(0, (a+b)/2), set || WOOD];
  if(E) out.tool = merge([[rod([0, -1.12, 0], [0.02, -0.4, 0.01], 0.026, 0.03, 6), null, WOOD], [rod([0.02, -0.4, 0.01], [0, 0.25, 0], 0.03, 0.03, 6), null, WOOD], [rod([0, 0.25, 0], [-0.02, 0.98, 0], 0.03, 0.034, 6), null, WOOD], haft(-0.1, 0.1, 0.036, LD), haft(-1.14, -1.04, 0.034, IRON),
    ...Array.from({length:9}, (_, i) => { const a = -2.3+i/8*4.6, b = a+4.6/8, R = 0.15, p = q => [Math.sin(q)*R-0.02, 1.12+Math.cos(q)*R, 0]; return i < 8 ? [rod(p(a), p(b), 0.03-Math.abs(i-3.5)*0.002, 0.03-Math.abs(i-3.5)*0.002), null, WOOD] : [ico(0.03), M4(...p(a)), WOOD]; }),   // the head of the staff curls round a hanging stone
    [ico(0.075, 1), M4(-0.02, 1.13, 0), ICE], [rod([-0.02, 1.19, 0], [-0.02, 1.26, 0], 0.006, 0.006, 4), null, CORD], ...[-1, 1].flatMap(s => [[rod([s*0.1-0.02, 1.0, 0], [s*0.13-0.02, 0.86, 0.02], 0.004, 0.004, 3), null, CORD], [cone(0.02, 0.1, 4), M4(s*0.13-0.02, 0.81, 0.02, Math.PI), BONE], [box(0.01, 0.13, 0.04), M4(s*0.08-0.02, 0.86, -0.03, 0, 0, s*0.2), OX]])]);
  if(A){ const bl = d => [blade([[0.5, 0.03*d], [0.46, 0.16*d], [0.36, 0.27*d], [0.52, 0.32*d], [0.7, 0.31*d], [0.84, 0.25*d], [0.72, 0.15*d], [0.68, 0.03*d]], 0.045), null, FLINT];
    out.tool = merge([haft(-0.3, 0.82, 0.03), haft(-0.12, 0.12, 0.036, LD), haft(-0.34, -0.27, 0.042, BONE), bl(1), bl(-1), haft(0.5, 0.55, 0.05, LD), haft(0.62, 0.67, 0.05, LD), [cone(0.03, 0.12, 4), M4(0, 0.87), BONE]]);
    // shield: centre at the origin, face toward +z
    out.shield = merge([[cyl(0.4, 0.42, 0.035, 12), M4(0, 0, 0, Math.PI/2), (x, y, z) => Math.sin(x*11+Math.sin(y*8)*1.6) > 0.35 ? FD : FU], [new THREE.TorusGeometry(0.41, 0.026, 5, 14), M4(), LD], [cyl(0.1, 0.13, 0.05, 8), M4(0, 0, 0.035, Math.PI/2), BONE], [cone(0.05, 0.16, 5), M4(0, 0, 0.13, Math.PI/2), BONE], [box(0.05, 0.76, 0.025), M4(0, 0, -0.03), WOOD], [box(0.76, 0.05, 0.025), M4(0, 0, -0.03), WOOD],
      ...Array.from({length:8}, (_, i) => { const a = i/8*Math.PI*2+0.39; return [cone(0.022, 0.07, 4), M4(Math.sin(a)*0.33, Math.cos(a)*0.33, 0.045, Math.PI/2), BONE]; })]); }
  if(G) out.tool = merge([haft(-1.18, 1.05, 0.028), haft(-0.1, 0.12, 0.034, LD), haft(0.5, 0.6, 0.034, LD), haft(-1.2, -1.08, 0.036, IRON), haft(0.95, 1.08, 0.042, IRON), [blade([[1.0, -0.03], [1.02, 0.07], [0.92, 0.16], [1.12, 0.2], [1.42, 0.17], [1.66, 0.02], [1.42, 0.02], [1.2, -0.03]], 0.03), null, IRON], [cone(0.025, 0.15, 4), M4(0, 1.06, -0.09, -Math.PI/2+0.3), BONE], ...[0, 1, 2].map(i => [box(0.012, 0.2, 0.05), M4((i-1)*0.035, 0.85, -0.03, 0.12*(i-1), 0, (i-1)*0.15), ICE])]);
  if(T) out.tool = merge([haft(-1.04, 0.42, 0.028), haft(-0.1, 0.1, 0.034, OX), haft(-1.06, -0.98, 0.034, IRON), [ico(0.105, 1), M4(0, 0.5, 0, 0.3, 0.2, 0, 1, 0.95, 1), STONE], [new THREE.TorusGeometry(0.1, 0.016, 4, 10), M4(0, 0.5, 0, Math.PI/2), LD], [new THREE.TorusGeometry(0.1, 0.016, 4, 10), M4(0, 0.5, 0), LD]]);
  if(N) out.tool = merge([haft(-0.42, 0.78, 0.032), haft(-0.38, -0.1, 0.038, LD), [box(0.085, 0.13, 0.13), M4(0, 0.7), IRON], [blade([[0.64, 0.05], [0.66, 0.24], [0.55, 0.48], [0.76, 0.26], [0.77, 0.05]], 0.055), null, IRON], [blade([[0.64, -0.05], [0.65, -0.2], [0.59, -0.34], [0.72, -0.36], [0.77, -0.2], [0.77, -0.05]], 0.06), null, IRON]]);
  if(F) out.tool = merge([haft(-1.0, 1.02, 0.024), haft(-0.12, 0.6, 0.029, LD), haft(-1.03, -0.94, 0.03, BONE), haft(0.94, 1.06, 0.038, CORD), [blade([[1.02, -0.025], [1.12, -0.085], [1.4, 0.0], [1.12, 0.085], [1.02, 0.025]], 0.035), null, FLINT], ...[0, 1, 2].map(i => [box(0.012, 0.17, 0.045), M4((i-1)*0.03, 0.87, 0.025, 0, 0, (i-1)*0.2), OX])]);
  if(B){
    // the bow, strung: stave along y, belly and string toward -z; origin at the grip. The game bends it by stretching z
    const L = GARTYPE.BOW, P = t => [0, t*L, -GARTYPE.BRACE*t*t], K = 7, parts = [[box(0.045, 0.2, 0.05), M4(), LD]];
    for(let i=0;i<K;i++) for(const s of [1, -1]) parts.push([rod(P(s*i/K), P(s*(i+1)/K), 0.029-0.019*i/K, 0.029-0.019*(i+1)/K, 6), null, i === 3 || i === 5 ? LD : YEW]);
    for(const s of [1, -1]) parts.push([rod(P(s*0.99), [0, s*(L+0.05), -GARTYPE.BRACE+0.03], 0.014, 0.008), null, BONE]);
    out.tool = merge(parts); out.string = merge([[cyl(0.0055, 0.0055, 1, 4), M4(0, 0.5), CORD]]);
    // arrow: nock at the origin, point toward +z
    out.arrow = merge([[cyl(0.009, 0.009, 1.12, 5), M4(0, 0, 0.56, Math.PI/2), WOOD], [blade([[1.1, -0.022], [1.22, 0], [1.1, 0.022]], 0.012), M4(0, 0, 0, Math.PI/2), FLINT], [box(0.004, 0.07, 0.16), M4(0, 0, 0.13), BONE], [box(0.07, 0.004, 0.16), M4(0, 0, 0.13), OX]]);
  }
  if(T){
    const pk = [[box(0.5, 0.05, 0.26), M4(0, -0.32, -0.16), WOOD], [box(0.44, 0.5, 0.24), M4(0, -0.03, -0.15), TAN], [box(0.46, 0.06, 0.255), M4(0, 0.08, -0.15), LD], [box(0.46, 0.06, 0.255), M4(0, -0.16, -0.15), LD], [cyl(0.1, 0.1, 0.72, 9), M4(0, 0.33, -0.14, 0, 0, Math.PI/2), FU], [cyl(0.085, 0.085, 0.62, 9), M4(0, 0.5, -0.12, 0, 0, Math.PI/2), OX], [cyl(0.075, 0.075, 0.68, 9), M4(0, -0.42, -0.16, 0, 0, Math.PI/2), FD]];
    for(const s of [1, -1]) pk.push([box(0.04, 1.02, 0.04), M4(s*0.25, 0.08, -0.03), WOOD], [cyl(0.035, 0.035, 0.03, 8), M4(s*0.325, 0.33, -0.14, 0, 0, Math.PI/2), LD]);
    pk.push([cyl(0.07, 0.09, 0.14, 7), M4(0.31, -0.16, -0.14), S(['#9a5a3a', '#8d5134'])], [cyl(0.05, 0.05, 0.03, 7), M4(0.31, -0.08, -0.14), LD], [cone(0.06, 0.3, 6), M4(-0.31, 0.0, -0.14, Math.PI), BONE], [box(0.2, 0.2, 0.08), M4(0.03, -0.05, -0.3), LE], [box(0.05, 0.05, 0.03), M4(0.03, -0.02, -0.345), BONE], [rod([-0.15, 0.55, -0.1], [-0.27, 0.86, -0.12], 0.016, 0.01), null, BONE], [rod([-0.22, 0.73, -0.11], [-0.14, 0.88, -0.05], 0.01, 0.004), null, BONE]);
    out.pack = merge(pk);
  }
  return GARTYPE.cache[key] = out;
}
function buildGarType(seed, role, height, look){
  const rnd = mulberry((seed || 1)*6397+11), W = UNTGAROTH, U = GARTYPE; role = U.ROLES.includes(role) ? role : U.ROLES[0]; look = look || {};
  let skin = (rnd()*4)|0, hair = (rnd()*3)|0, eyes = (rnd()*3)|0, fur = (rnd()*3)|0, ridges = rnd() < 0.45 ? 1 : 0; rnd();                // drawn in the maul bearer's order, so a seed is the same person
  height = height || 2.13+rnd()*0.92; if(role === 'elder') hair = 2;
  if(look.skin !== undefined) skin = look.skin; if(look.hair !== undefined) hair = look.hair; if(look.fur !== undefined) fur = look.fur; if(look.ridges !== undefined) ridges = look.ridges ? 1 : 0;
  const geo = garTypeGeos(role, skin, hair, eyes, fur, ridges), G = () => new THREE.Group(), g = G(), pv = G(), hips = G(), torso = G(), head = G(), sc = height/W.BASE, w = role === 'spear' ? 0.9 : 1;
  const mk = (ge, parent) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; parent.add(m); return m; };
  g.add(pv); g.scale.setScalar(sc); pv.rotation.order = 'YXZ';
  const legs = [1, -1].map(s => { const l = G(); l.position.set(s*0.14*w, W.HIP, 0); mk(geo.leg, l); pv.add(l); return l; });
  hips.position.set(0, W.HIP, 0); mk(geo.hips, hips); pv.add(hips); torso.position.set(0, W.HIP, 0); mk(geo.torso, torso); pv.add(torso);
  head.position.set(0, 0.88, 0.02); head.rotation.order = 'YXZ'; mk(geo.head, head); torso.add(head);
  const arms = [], fore = [], hands = [];
  [1, -1].forEach((s, i) => { const a = G(), f = G(), h = G(); a.rotation.order = 'YXZ'; a.position.set(s*0.4*w, 0.72, -0.02); mk(geo.arm[i], a); torso.add(a); f.position.y = -U.ARM; mk(geo.fore[i], f); a.add(f); h.position.y = -U.ARM; f.add(h); arms.push(a); fore.push(f); hands.push(h); });
  const sock = {handL:hands[0], handR:hands[1], back:G()}, props = {tool:G()}; torso.add(sock.back); sock.back.position.set(-0.1, 0.42, role === 'warrior' ? -0.33 : -0.3); sock.back.rotation.set(0, Math.PI/2, 0.62, 'ZYX');
  mk(geo.tool, props.tool);
  if(role === 'warrior'){ props.shield = G(); mk(geo.shield, props.shield); }
  if(role === 'trader'){ props.pack = G(); mk(geo.pack, props.pack); }
  if(role === 'hunter'){ props.arrow = G(); mk(geo.arrow, props.arrow); props.arrow.visible = false; pv.add(props.arrow); props.strings = [1, -1].map(() => { const q = G(); mk(geo.string, q); props.tool.add(q); return q; }); }
  const variant = ['ashen grey', 'earth brown', 'icy blue', 'slate'][skin]+', '+['black', 'brown', 'grey'][hair]+' hair'+(ridges ? ', bone ridges' : '');
  return {g, pv, legs, hips, torso, head, arms, fore, sock, props, geo, role, seed, height, scale:sc, variant, wide:w, k:{ph:0, amt:0, hz:1, sw:0.3, dead:0}, slot:{}, s:null, draw:0};
}
GARTYPE.tmp = {q:[0, 1, 2, 3].map(() => new THREE.Quaternion()), v:Array.from({length:12}, () => new THREE.Vector3()), m:[new THREE.Matrix4(), new THREE.Matrix4()]};
// Puts a fist at H (from the hips, before the body bends) with the elbow toward P; gives back where the fist and elbow came to be
GARTYPE.reach = function(m, i, H, P){
  const A = GARTYPE.ARM, [sh, d, p, a, e, c, a2, e2, c2] = GARTYPE.tmp.v, [qi, q] = GARTYPE.tmp.q; qi.copy(m.torso.quaternion).invert();
  sh.copy(m.arms[i].position); d.set(H[0], H[1], H[2]).applyQuaternion(qi).sub(sh); p.set(P[0], P[1], P[2]).applyQuaternion(qi);
  const L = Math.max(0.2, Math.min(2*A-0.006, d.length())), f = -2*Math.acos(L/(2*A)); d.normalize();
  a.set(0, -A-A*Math.cos(f), -A*Math.sin(f)).normalize(); e.set(0, -1, 0).addScaledVector(a, a.y).normalize(); c.crossVectors(a, e);          // in the arm's own frame: toward the fist, toward the elbow
  a2.copy(d); e2.copy(p).addScaledVector(d, -p.dot(d)); if(e2.lengthSq() < 1e-6) e2.set(0, 0, -1).addScaledVector(d, d.z); e2.normalize(); c2.crossVectors(a2, e2);
  q.setFromRotationMatrix(GARTYPE.tmp.m[0].makeBasis(a2, e2, c2).multiply(GARTYPE.tmp.m[1].makeBasis(a, e, c).transpose())); m.arms[i].quaternion.copy(q); m.fore[i].rotation.set(f, 0, 0);
  const fist = d.multiplyScalar(L).add(sh).applyQuaternion(m.torso.quaternion), el = p.set(0, -A, 0).applyQuaternion(q).add(sh).applyQuaternion(m.torso.quaternion);
  return {fist:[fist.x, fist.y, fist.z], elbow:[el.x, el.y, el.z]};
};
function poseGarType(m, pose, t, dt){
  const W = UNTGAROTH, U = GARTYPE, k = m.k, R = m.role, tool = U.TOOL[R], P = m.props, lerp3 = (a, b, f) => a.map((v, i) => v+(b[i]-v)*f), first = !m.s;
  if(pose === 'slam') pose = R === 'hunter' ? 'ready' : 'strike'; if(pose === 'guard') pose = 'ready'; if(pose === 'draw' && R !== 'hunter') pose = 'ready';
  const gait = U.GAIT[pose], out = pose === 'ready' || pose === 'strike' || pose === 'draw' || !!m.armed || !!U.HELD[tool], dead = pose === 'dead';
  k.amt += ((gait && !(k.v < 0.05) ? 1 : 0)-k.amt)*Math.min(1, dt*5); if(gait){ k.sw = gait[0]; k.hz = k.v === undefined ? gait[1] : k.v/(4*W.HIP*Math.sin(gait[0])*m.scale); }
  k.ph += dt*k.hz*Math.PI*2*k.amt; k.dead = dead ? Math.min(1, k.dead+dt/0.9) : Math.max(0, k.dead-dt*1.5);
  const s1 = Math.sin(k.ph), A = k.sw*k.amt, run = pose === 'run' ? 1 : 0, fall = k.dead*k.dead, br = Math.sin(t*1.0), X = 0.47*m.wide, far = (tool === 'bow' ? 0 : 1);
  // ---- the pose, as places: body bend and twist, head, turn of the whole body, fists and elbows, the grip and direction of what is held. All from the hips, before the body bends
  let hunch = 0.04+0.13*run, twist = 0, headX = 0, headY = Math.sin(t*0.4)*0.25*(gait ? 0.2 : 1), turn = 0, spread = 0.07, sway = gait ? s1*0.035*k.amt : br*0.008, draw = 0, rate = 7;
  const sw = s => 0.72+(-0.9*s*s1*A)*(run ? 1.1 : 1), hang = s => { const a = -0.9*s*s1*A*(run ? 1.3 : 1)+0.12+0.25*run; return [s*(X+0.035), 0.72-0.74*Math.cos(a)+0.1*run+0.006*br, -0.02+0.74*Math.sin(a)+0.1*run]; };
  let L = hang(1), H = hang(-1), eL = [0.35, -0.1, -1], eR = [-0.35, -0.1, -1], D = [0, 1, 0], Z = [0, 0, 1], left = null;     // D: along the haft; Z: the way its edge faces; left: how far along the haft the left fist holds it
  if(tool === 'staff' || tool === 'glaive' || tool === 'stick'){                                             // walked with, its foot on the ground
    const up = {staff:0.17, glaive:0.22, stick:0.1}[tool], lift = gait ? Math.max(0, Math.cos(k.ph))*0.07*k.amt : 0; H = [-X-0.13, up+lift, 0.24-0.2*s1*A*2]; D = [0.0, 1, gait ? 0.08+0.16*s1*k.amt : 0.05]; Z = tool === 'glaive' ? [-0.4, 0, 1] : [0, 0, 1]; eR = [-1, -0.4, -0.7];
    if(run){ H = [-X-0.06, 0.12, 0.2-0.25*s1*A]; D = [0.12, 0.72, 0.8]; if(tool === 'glaive') D = [0.1, 0.9, 0.55]; }
  }
  if(tool === 'bow'){
    H = hang(-1); L = [X+0.13, 0.19, 0.2+0.02*br]; D = [-0.05, 1, 0.03]; Z = [0.75, 0, 0.6]; eL = [1, -0.3, -0.8];                                                                       // stood on its lower tip, beside him
    if(gait){ L = [X+0.07, -0.0+0.12*run, 0.08+0.3*s1*A]; D = [0.02, 0.5, 0.86]; Z = [0.15, 0.86, -0.5]; }                 // at the trail
    if(pose === 'creep'){ hunch = 0.42; L = [X+0.02, 0.1, 0.42]; D = [-0.35, 0.78, 0.6]; Z = [0.3, -0.6, 0.8]; H = [-0.3, 0.12, 0.42]; eR = [-1, -0.5, -0.5]; headX = -0.36; }
  }
  if(out && !U.HELD[tool] && (gait || pose === 'stand' || pose === 'roar')){                                               // weapon out and on the move: carried across the body, or the axe in one hand
    if(tool === 'axe'){ H = [-X-0.06, 0.18, 0.3+0.15*s1*A]; D = [-0.05, 0.92, 0.35]; eR = [-1, -0.4, -0.6]; } else if(tool === 'spear'){ H = [-X-0.02, 0.24, 0.12]; D = [0.12, 0.25, 1]; Z = [0, 1, 0]; } else { H = [-0.32, 0.1, 0.3]; D = [0.62, 0.72, 0.1]; Z = [0, 0, 1]; left = 0.42; eL = [1, -0.6, -0.2]; eR = [-1, -0.4, -0.5]; }
  }
  if(pose === 'talk'){ const a = Math.sin(t*1.7), b = Math.sin(t*2.3+1); hunch = 0.07; headX = 0.05+0.05*Math.sin(t*2.1); headY = 0.18*Math.sin(t*0.6); const hl = [0.42+0.05*a, 0.36+0.09*b, 0.42+0.05*a]; if(tool === 'bow'){ H = [-hl[0], hl[1], hl[2]]; eR = [-1, -0.6, -0.4]; } else { L = hl; eL = [1, -0.6, -0.4]; if(far && !U.HELD[tool]){ H = [-0.4-0.04*b, 0.32+0.08*a, 0.42]; eR = [-1, -0.6, -0.4]; } } }
  if(pose === 'watch'){ headY = 0.75*Math.sin(t*0.55); twist = 0.12*Math.sin(t*0.55); L = [0.3, 0.06, 0.24]; eL = [1, 0, -0.4]; }
  const ready = () => { spread = 0.13; hunch = 0.14; headX = -0.08;
    if(tool === 'axe'){ H = [-0.5, 0.78, 0.16]; D = [-0.12, 0.9, -0.3]; Z = [0, 0.3, 1]; eR = [-1, -0.5, -0.3]; }
    else if(tool === 'spear'){ H = [-0.36, 0.36, -0.12]; D = [0.2, 0.06, 1]; Z = [0, 1, 0]; left = 0.52; twist = -0.45; }
    else if(tool === 'bow'){ turn = -0.8; headY = 0.75; L = [0.1, 0.32, 0.62]; D = [0.35, 0.94, 0.0]; Z = [0.1, -0.35, 1]; H = null; eL = [1, -0.5, 0]; eR = [-1, -0.2, -0.6]; draw = 0.12; }
    else { H = [-0.36, 0.2, 0.14]; D = [0.42, 0.72, 0.62]; Z = [0.2, -0.6, 0.8]; left = tool === 'glaive' ? 0.56 : tool === 'staff' ? 0.5 : 0.42; twist = -0.25; }
    if(left !== null){ eL = [1, -0.7, 0]; eR = [-1, -0.3, -0.5]; } };
  if(pose === 'ready') ready();
  if(pose === 'strike'){
    // one blow, 1.6 s: up over the head, down at 0.95 s, held, and back to the ready
    ready(); rate = 22; const u = (t % 1.6)/1.6, mix = (K, f) => { let i = 0; while(i < K.length-2 && u > K[i+1][0]) i++; const a = K[i], b = K[i+1], q = Math.min(1, (u-a[0])/(b[0]-a[0])), e = f && i === 1 ? q*q : q*q*(3-2*q); return j => typeof a[j] === 'number' ? a[j]+(b[j]-a[j])*e : lerp3(a[j], b[j], e); };
    if(tool === 'spear'){ const I = mix([[0, H, D, 0.14, -0.45], [0.4, [-0.44, 0.44, -0.3], [0.2, 0.0, 1], 0.05, -0.75], [0.58, [-0.12, 0.42, 0.42], [0.06, -0.2, 1], 0.32, 0.3], [0.74, [-0.12, 0.42, 0.4], [0.06, -0.2, 1], 0.32, 0.28], [1, H, D, 0.14, -0.45]], 1); H = I(1); D = I(2); hunch = I(3); twist = I(4); }
    else if(tool === 'axe'){ const I = mix([[0, H, D, 0.14, 0], [0.4, [-0.38, 1.16, -0.06], [0.0, 0.5, -1], -0.08, -0.35], [0.58, [-0.16, 0.42, 0.68], [0.08, -0.45, 1], 0.38, 0.35], [0.74, [-0.16, 0.36, 0.66], [0.08, -0.55, 1], 0.4, 0.35], [1, H, D, 0.14, 0]], 1); H = I(1); D = I(2); hunch = I(3); twist = I(4); Z = [0, D[2], -D[1]].map(v => -v); }
    else { const I = mix([[0, H, D, 0.14, -0.25, left], [0.4, [-0.16, 1.04, 0.12], [0.12, 0.7, -0.75], -0.1, -0.1, left*0.8], [0.58, [-0.06, 0.28, 0.42], [0.04, -0.42, 1], 0.42, 0.08, left*0.62], [0.74, [-0.06, 0.24, 0.42], [0.04, -0.48, 1], 0.44, 0.08, left*0.62], [1, H, D, 0.14, -0.25, left]], 1); H = I(1); D = I(2); hunch = I(3); twist = I(4); left = I(5); Z = [0, -D[2], D[1]]; if(Z[1] > 0 && D[2] < 0) Z = [0, -D[2], D[1]]; }
    headX = -0.1-hunch*0.3;
  }
  if(pose === 'draw'){                                                                       // side on to the mark, the string back to the corner of the jaw
    rate = 5; turn = -1.2; twist = -0.22; hunch = -0.02; headY = 1.32; spread = 0.14; draw = 1; L = [0.02, 0.8, 1.08]; D = [0.06, 1, 0]; Z = [0, 0, 1]; H = null; eL = [0.6, -1, 0]; eR = [-0.5, 0.25, -1]; headX = 0;
  }
  if(pose === 'roar'){ const u = (t % 2.4)/2.4, p = Math.min(1, u/0.25)*Math.min(1, (1-u)/0.2), q = p*p*(3-2*p); L = lerp3(L, [0.98, 0.86, 0.22], q); eL = [0.4, -1, -0.3]; if(tool !== 'bow'){ H = lerp3(H, [-0.94, 0.98, 0.18], q); eR = [-0.4, -1, -0.3]; if(out) D = lerp3(D, [-0.25, 1, 0.1], q); } else { H = lerp3(H, [-0.98, 0.86, 0.22], q); eR = [-0.4, -1, -0.3]; D = lerp3(D, [0.3, 1, 0.1], q); } left = null; hunch = 0.04-0.2*q; headX = -0.45*q; headY = 0; spread = 0.07+0.08*q; }
  if(dead){ L = [1.05, 0.5, -0.05]; H = [-1.08, 0.42, -0.05]; eL = [0, -1, 0]; eR = [0, 1, 0]; hunch = 0; headX = 0.1; headY = 0.85; spread = 0.15; sway = 0; }
  if(m.lit && !dead && pose !== 'strike' && pose !== 'draw' && !(pose === 'ready')){ left = null; if(tool !== 'bow') L = [X+0.02, 0.3, 0.6]; eL = [0.6, -1, -0.2]; }      // a light in the left hand
  if(!m.sh) m.sh = R === 'warrior' ? {p:[0.45, 0.35, 0.3], n:[0.6, 0, 0.8]} : null;
  if(R === 'warrior' && !dead && !m.lit && (pose === 'ready' || pose === 'strike')){ L = [0.16, 0.42, 0.5]; eL = [1, -0.35, 0.1]; }
  // ---- move toward it
  const nocked = pose === 'draw' || (pose === 'ready' && R === 'hunter'), want = {hunch, twist, headX, headY, turn, spread, sway, L, H:H || [0, 0, 0], eL, eR, D, Z, left:left === null ? 0 : left};
  const s = m.s || (m.s = Object.assign({}, want, {two:0})), e = first ? 1 : Math.min(1, dt*rate); for(const q in want) s[q] = typeof want[q] === 'number' ? s[q]+(want[q]-s[q])*e : lerp3(s[q], want[q], e);
  s.two += ((left === null ? 0 : 1)-s.two)*(first ? 1 : Math.min(1, dt*Math.max(rate, 9))); m.draw += (draw-m.draw)*(first ? 1 : Math.min(1, dt*(draw > m.draw ? 2.6 : 22)));
  m.torso.rotation.set(s.hunch, s.twist, s.sway); m.head.rotation.set(s.headX-s.hunch*0.7, s.headY, 0);
  // ---- what is held is placed first, and the fists go to it
  const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x/l); }, dir = norm(s.D), onto = (a, d, f) => a.map((v, i) => v+d[i]*f), [, , qt, qf] = GARTYPE.tmp.q, tm = P.tool, tv = GARTYPE.tmp.v[9];
  // from the world ahead of him into the body's own frame, when the whole body is turned
  const c0 = Math.cos(s.turn), s0 = Math.sin(s.turn), inn = v => [v[0]*c0-v[2]*s0, v[1], v[0]*s0+v[2]*c0], lay = (o, y, z) => { const a = GARTYPE.tmp.v[9].set(...norm(y)), b = GARTYPE.tmp.v[10].set(...z); b.addScaledVector(a, -a.dot(b)); if(b.lengthSq() < 1e-6) b.set(1, 0, 0); b.normalize(); o.quaternion.setFromRotationMatrix(GARTYPE.tmp.m[0].makeBasis(GARTYPE.tmp.v[11].crossVectors(a, b), a, b)); };
  const put = (o, p, slot) => { if(m.slot[slot] !== p){ p.add(o); m.slot[slot] = p; return true; } return false; };
  const lying = dead && k.dead > 0.35, H0 = W.HIP;
  if(lying){                                                                              // dropped beside him
    if(put(tm, m.g, 'tool')){ tm.position.set(-0.75, tool === 'glaive' ? 0.06 : tool === 'axe' ? 0.045 : tool === 'staff' ? 0.17 : tool === 'stick' ? 0.12 : tool === 'pick' ? 0.05 : tool === 'spear' ? 0.06 : 0.04, -0.75); const a = 0.25; lay(tm, [Math.sin(a), 0, -Math.cos(a)], [1, 0, 0.25]); if(tool === 'bow') tm.scale.set(1, 1, 1); }
    if(P.shield && put(P.shield, m.g, 'shield')){ P.shield.position.set(1.0, 0.09, -0.35); lay(P.shield, [0, 0, 1], [0, 1, 0.05]); }
    if(P.pack && put(P.pack, m.g, 'pack')){ P.pack.position.set(1.0, 0.36, -1.35); P.pack.rotation.set(-1.45, 0.4, 0, 'YXZ'); }
    GARTYPE.reach(m, 0, s.L, s.eL); GARTYPE.reach(m, 1, s.H, s.eR);
  } else {
    if(P.pack && put(P.pack, m.torso, 'pack')){ P.pack.position.set(0, 0.44, -0.24); P.pack.rotation.set(0.06, 0, 0); }
    if(tool === 'bow'){
      const slung = !!m.lit && pose !== 'draw' && pose !== 'ready'; const L1 = GARTYPE.reach(m, 0, inn(s.L), inn(s.eL)), d1 = inn(dir), z1 = inn(s.Z);
      if(slung){ put(tm, m.torso, 'tool'); tm.position.set(0.08, 0.36, -0.42); lay(tm, [0.55, 0.84, 0], [0, 0, -1]); }
      else { put(tm, m.pv, 'tool'); tm.position.set(L1.fist[0], L1.fist[1]+H0, L1.fist[2]); lay(tm, d1, z1); }
      // the string, from tip to tip by way of the fingers; the limbs come back as it is drawn
      const w = m.draw, bend = 1+1.15*w, len = 1-0.07*w; tm.children[0].scale.set(1, len, bend); const tipY = U.BOW*len, tipZ = -U.BRACE*bend, nz = tipZ-(U.PULL-U.BRACE*2.15)*w; P.strings.forEach((q, i) => { const y = (i ? -1 : 1)*tipY, a = Math.hypot(y, tipZ-nz); q.position.set(0, 0, nz); q.scale.set(1, a, 1); q.rotation.set(Math.atan2(tipZ-nz, y), 0, 0); });
      const nock = tv.set(0, 0, nz).applyQuaternion(tm.quaternion).add(tm.position), N = [nock.x, nock.y-H0, nock.z];
      s.nk = first ? (nocked ? 1 : 0) : (s.nk || 0)+((nocked ? 1 : 0)-(s.nk || 0))*Math.min(1, dt*9); GARTYPE.reach(m, 1, lerp3(inn(s.H), N, s.nk), inn(s.eR));
      P.arrow.visible = nocked && s.nk > 0.8; if(P.arrow.visible){ P.arrow.position.copy(nock); P.arrow.quaternion.copy(tm.quaternion); }
    } else {
      if(out){ const R1 = GARTYPE.reach(m, 1, s.H, s.eR); put(tm, m.pv, 'tool'); tm.position.set(R1.fist[0], R1.fist[1]+H0, R1.fist[2]); lay(tm, dir, s.Z); GARTYPE.reach(m, 0, lerp3(s.L, onto(R1.fist, dir, s.left), s.two), s.eL); }
      else { put(tm, m.sock.back, 'tool'); tm.position.set(0, 0, 0); tm.quaternion.identity(); GARTYPE.reach(m, 1, s.H, s.eR); GARTYPE.reach(m, 0, s.L, s.eL); }
      if(P.shield){                                                                        // strapped to the left forearm; on his back while that hand has a light
        if(m.lit && !(pose === 'ready' || pose === 'strike')){ put(P.shield, m.torso, 'shield'); P.shield.position.set(0.06, 0.4, out ? -0.31 : -0.43); lay(P.shield, [0, 1, 0], [0, 0, -1]); }
        else { put(P.shield, m.pv, 'shield'); const up = pose === 'ready' || pose === 'strike'; m.sh.p = lerp3(m.sh.p, up ? [0, 0.03, 0.12] : [0.12, 0.05, 0], e); m.sh.n = lerp3(m.sh.n, up ? [0.15, 0, 1] : [1, 0, 0.12], e);
          const f = GARTYPE.tmp.v[8].set(0, -0.2, 0).applyQuaternion(m.fore[0].quaternion); f.y -= U.ARM; f.applyQuaternion(m.arms[0].quaternion).add(m.arms[0].position).applyQuaternion(m.torso.quaternion); P.shield.position.set(f.x+m.sh.p[0], f.y+m.sh.p[1]+H0, f.z+m.sh.p[2]); lay(P.shield, [0, 1, 0.05], m.sh.n); }
      }
    }
  }
  // ---- legs, and the feet on the ground
  const lx = A*s1*(1-fall), st = pose === 'strike' || pose === 'ready' ? 0.2 : 0, le = first ? 1 : Math.min(1, dt*7); s.st = (s.st || 0)+(st-(s.st || 0))*le;
  m.legs[0].rotation.set(lx-s.st, 0, s.spread); m.legs[1].rotation.set(-lx+s.st, 0, -s.spread);
  const reach = l => { const a = l.rotation.x, c = Math.cos(a)*Math.cos(l.rotation.z), sn = Math.sin(a); return Math.min(-W.HIP*c-0.21*sn, -W.HIP*c+0.11*sn)-0.095*Math.abs(Math.sin(l.rotation.z)); };
  const standY = -W.HIP-Math.min(reach(m.legs[0]), reach(m.legs[1])); m.hips.rotation.set(0, s.twist*0.35, 0); m.hips.scale.z = 1+0.9*A*Math.abs(s1);      // the skirt gives to a stride
  m.pv.rotation.set(-Math.PI/2*fall, s.turn*(1-fall), 0); m.pv.position.y = standY*(1-fall)+(R === 'hunter' ? 0.44 : R === 'elder' ? 0.42 : 0.38)*fall;
}
