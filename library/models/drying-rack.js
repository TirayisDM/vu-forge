// ===== MODEL: drying rack =====
// A fish drying rack: two lashed pairs of crossed poles carrying three rails, with the day's catch tied up by the tails. Fish go from silver to amber as they dry.
// Size: 2.1 m long x 1.0 m deep x 1.85 m high (6.9 x 3.3 x 6.1 ft); rails at 1.5 and 0.86 m. Meshes: 1, and 1 more with fish on it. Triangles: 368 empty, and 58 for each fish, to 1,412 with 18.
// Pivots: none; fish is one mesh whose shape is the number hung and how dry they are.
// Poses: empty, some, full, dried, state (drive m.fish 0 to 18 and m.dry 0 to 1). Extra groups: none.
const DRYINGRACK = {L:1.8, H:1.5, LOW:[0.86, 0.215], FULL:18, ROW:6, FOOT:[2.1, 1.0], SPOT:[0, 0.95, Math.PI], POSES:['empty', 'some', 'full', 'dried', 'state'], cache:{}};      // m: between its ends; the top rail; the lower rails [y, z]; most fish, and to a rail; its ground; where somebody stands to hang fish [x, z, yaw]
function dryingRackGeos(n = -1, dry = 0){
  const W = DRYINGRACK, V = (x, y, z) => new THREE.Vector3(x, y, z), key = n+'/'+dry; if(W.cache[key]) return W.cache[key];
  const rr = mulberry(811), S = a => a.map(col), POLE = S(['#75604a', '#68543f', '#816b52']), CUT = S(['#b59a70', '#a88d64']), ROPE = S(['#b3a077', '#a29068']), j = k => (rr()-0.5)*k;
  const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(V(x || 0, y || 0, z || 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), V(sx || 1, sy || 1, sz || 1));
  const merge = parts => { const pos = [], cl = [];
    for(const [g0, m, set] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; if(m) g.applyMatrix4(m); const Q = g.attributes.position; for(let i=0;i<Q.count;i+=3){ const c = set[(rr()*set.length)|0]; for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); } } g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); out.computeVertexNormals(); out.userData.shared = true; return out; };
  const cyl = (a, b, h, k, open) => new THREE.CylinderGeometry(a, b, h, k || 5, 1, !!open), rod = (a, b, r0, r1, k) => { const d = b.clone().sub(a), g = cyl(r1, r0, d.length(), k || 5); g.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1))); return g; };
  if(n < 0){                                                                       // the rack itself
    const P = [], hl = W.L/2; for(const e of [1, -1]){ for(const s of [1, -1]){ const k = 0.46/W.H, top = W.H+0.33, x = e*hl+s*0.03; P.push([rod(V(x, -0.15, s*(0.46+0.15*k)), V(x, top, -s*(top-W.H)*k), 0.036, 0.028), null, POLE], [cyl(0.029, 0.029, 0.01), M4(x, top, -s*(top-W.H)*k, -s*k), CUT]); P.push([cyl(0.045, 0.045, 0.07), M4(x, W.LOW[0]-0.02, s*(W.H-W.LOW[0])*k), ROPE]); } P.push([cyl(0.075, 0.075, 0.11, 6), M4(e*hl, W.H-0.02, 0, 0, 0, Math.PI/2), ROPE]); }
    P.push([rod(V(-hl-0.17, W.H+0.03, 0), V(hl+0.15, W.H+0.01, 0), 0.03, 0.024), null, POLE]); for(const s of [1, -1]) P.push([rod(V(-hl-0.13, W.LOW[0], s*W.LOW[1]), V(hl+0.14, W.LOW[0]+0.01, s*W.LOW[1]), 0.026, 0.021), null, POLE]);
    P.push([rod(V(-hl, 0.18, -0.4), V(hl, 1.2, -0.1), 0.02, 0.018), null, POLE]);      // a brace across the back
    return W.cache[key] = {rack:merge(P)};
  }
  const SIDE = S([['#a9b6ba', '#98a7ad', '#b8c3c5'], ['#b09b7c', '#a28c6c', '#bda98a'], ['#a8713f', '#986436', '#b67f4b']][dry]), FIN = S([['#6f8088', '#64757e'], ['#85705a', '#786450'], ['#74482a', '#683f24']][dry]), thin = [1, 0.85, 0.7][dry], F = [];
  for(let i=0;i<W.FULL;i++){                                                       // filled along the top rail first, from the middle out. Every place is worked out, so a fish stays as it was when another is hung
    const row = (i/W.ROW)|0, c = i % W.ROW, x = (c % 2 ? -1 : 1)*((c >> 1)+0.5)*(W.L-0.3)/W.ROW, y = row ? W.LOW[0] : W.H+0.01, z = row ? (row === 1 ? 1 : -1)*W.LOW[1] : 0, L = (row ? 0.4 : 0.44)*(0.9+rr()*0.2), m = M4(x+j(0.03), y, z, j(0.08), 1.25+j(0.9), j(0.06)), on = (...a) => m.clone().multiply(M4(...a)); if(i >= n){ continue; }
    F.push([cyl(0.014, 0.014, 0.075, 4, true), M4(x, y, z, 0, 0, Math.PI/2, 1.9, 1, 1.9), ROPE], [cyl(0.05, 0.013, L*0.62, 5, true), on(0, -0.07-L*0.31, 0, 0, 0, 0, 0.6*thin, -1, 1.3), SIDE], [cyl(0.05, 0.012, L*0.3, 5), on(0, -0.07-L*0.77, 0, 0, 0, 0, 0.6*thin, 1, 1.3), SIDE]);
    for(const s of [1, -1]) F.push([new THREE.PlaneGeometry(0.035, 0.1), on(0, -0.045, s*0.022, s*0.45, Math.PI/2), FIN], [new THREE.PlaneGeometry(0.035, 0.1), on(0, -0.045, s*0.022, s*0.45, -Math.PI/2), FIN]);
    F.push([new THREE.BoxGeometry(0.008, 0.1, 0.035), on(0, -0.07-L*0.5, 0.066, 0.25), FIN]);
  }
  return W.cache[key] = {hung:merge(F)};
}
function buildDryingRack(seed){
  const g = new THREE.Group(), mk = ge => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; }, rack = mk(dryingRackGeos(-1, 0).rack), hung = mk(dryingRackGeos(1, 0).hung); hung.visible = false; return {g, rack, hung, seed, fish:0, dry:0};
}
function poseDryingRack(m, pose, t, dt){
  if(pose !== 'state'){ m.fish = {empty:0, some:5, full:18, dried:18}[pose] || 0; m.dry = pose === 'dried' ? 1 : 0; }
  const n = Math.max(0, Math.min(DRYINGRACK.FULL, Math.round(m.fish))); m.hung.visible = n > 0; if(n) m.hung.geometry = dryingRackGeos(n, m.dry < 0.34 ? 0 : m.dry < 0.8 ? 1 : 2).hung;
}
