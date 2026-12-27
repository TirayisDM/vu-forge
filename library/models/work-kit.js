// ===== MODEL: workKit =====
// The building kit behind the design variations of the work buildings (mills, foundry, forge, smithy, mines, crane, wells): masonry, timber, roofs, windows, and the code that swaps a new design onto a finished model while its working parts stay as they are. On its own it builds a small sample shed that shows the pieces. Size: 3.2 x 2.6 m, 2.9 m tall. Meshes: 1. Triangles: about 1,300.
// Pivots: none.
// Poses: rest. Extra groups: none. Every *-style.js file needs this file first.
const WORKKIT = {
  // colours by name, sRGB; K.C.<name> gives them ready to use
  COLOURS:{
    stone:['#8d877c', '#827c71', '#999286', '#777167', '#8a8070'], fieldstone:['#8f8a80', '#77736b', '#a39c8e', '#6b675f', '#94866f'], sandstone:['#c2a878', '#b39a6c', '#cdb588', '#a98f62'], bluestone:['#6d757c', '#5f676e', '#7b838a', '#565d64'], limestone:['#cbc3b1', '#bdb5a3', '#d5cebd', '#b1a997'],
    limewash:['#e9e4d6', '#e2dccd', '#efebdf'], plaster:['#e2d6ba', '#dccfb0', '#e7dcc3'], ochre:['#d0a765', '#c79d5b', '#d8b174'], rose:['#c98f78', '#c0866f', '#d19a84'], brick:['#8f4a37', '#7f4231', '#9b5440', '#873f2f', '#a4604a'], mortar:['#6f695f'], edge:['#7f796e', '#756f65', '#8b8478'],
    slate:['#555b63', '#4c5259', '#5f656c', '#484d54'], shingle:['#6a503a', '#5e4633', '#765b43', '#523d2c'], cedar:['#8b6547', '#7d5a3e', '#977153'], silver:['#8f897d', '#827c71', '#9b958a'], tile:['#a5563a', '#974c33', '#b26245', '#8b442d'], thatch:['#b39a5f', '#a58d55', '#bfa76c', '#978049'], turf:['#6a8c3e', '#5f8238', '#76984a', '#587a34'], copper:['#5f9a86', '#548c79', '#6ba792', '#4a7f6d'], lead:['#777c82', '#6c7177', '#83888d'],
    wood:['#8a6a45', '#7d5f3d', '#96744c'], oak:['#6b4d33', '#5f432c', '#77573b'], dark:['#4a3524', '#423020', '#553d2a'], pale:['#b8935f', '#a98553', '#c6a26d'], grey:['#8d8474', '#7f7667', '#9a9181'], log:['#7a5c3e', '#6d5135', '#866747'], cut:['#d8bd8a', '#cdb17d'], tar:['#2b2826', '#24211f', '#33302d'],
    iron:['#4a4d52', '#53565b', '#44474c'], brass:['#b8923f', '#a98436'], pane:['#2b3238', '#323a41'], hole:['#15110e', '#1a1511'], soot:['#2b2826', '#34302d'], rope:['#b09a6c', '#a6905f'], canvas:['#d9cfb4', '#cfc4a8', '#e2d9c2'], cinder:['#4a4541', '#433f3b', '#524c46'], earth:['#8a7a63', '#80715b', '#94846c'], coal:['#1c1c20', '#25252a', '#2c2c31'], crystal:['#59e6d2', '#7af0e0', '#a8f7ec'],
    red:['#8f3b30', '#84352b', '#9a4236'], blue:['#3f6480', '#385a74', '#476d8a'], green:['#3f6b4a', '#3a6244', '#46744f'], yellow:['#c9992f', '#bd8e28', '#d4a63d'], white:['#ece8de', '#e4e0d6']
  },
  C:null,
  // a fresh set of tools; everything drawn with it is gathered until K.geo() merges it into one geometry
  kit(seed){
    if(!WORKKIT.C){ WORKKIT.C = {}; for(const k in WORKKIT.COLOURS) WORKKIT.C[k] = WORKKIT.COLOURS[k].map(col); }
    const rr = mulberry(seed || 1), PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0), any = a => a[(rr()*a.length)|0], rnd = (a, b) => a+(b-a)*rr();
    const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), V(sx || 1, sy || 1, sz || 1));
    let P = [], T = null, wins = [];
    // colour: a list (one shade for the whole piece), K.mix(list) (a shade for each triangle), a function (x, y, z) => list or mix, or null to keep the colours the geometry already has
    const put = (g, m, set) => { if(T) m = m ? T.clone().multiply(m) : T.clone(); P.push([g, m, set]); };
    const K = {
      C:WORKKIT.C, V, M4, rnd, any, rr, put, windows:wins,
      hex:(...a) => a.map(col), mix:set => ({mix:set}), dim:(set, f) => set.map(c => c.clone().multiplyScalar(f)),
      // draw in another frame: K.on(matrix, () => {...})
      on(m, f){ const was = T; T = was ? was.clone().multiply(m) : m; f(); T = was; },
      box:(w, h, d, x, y, z, set, rx, ry, rz) => put(new THREE.BoxGeometry(w, h, d), M4(x, y, z, rx, ry, rz), set),
      cyl:(rt, rb, h, n, x, y, z, set, rx, ry, rz) => put(new THREE.CylinderGeometry(rt, rb, h, n), M4(x, y, z, rx, ry, rz), set),
      ico:(r, x, y, z, set, sx, sy, sz, d) => put(new THREE.IcosahedronGeometry(r, d || 0), M4(x, y, z, rr()*0.5, rr()*6, 0, sx, sy, sz), set),
      torus:(r, t, n, x, y, z, set, rx, ry, rz) => put(new THREE.TorusGeometry(r, t, 4, n), M4(x, y, z, rx, ry, rz), set),
      beam(a, b, w, h, set){ const A = V(...a), B = V(...b), o = new THREE.Object3D(); o.position.copy(A).add(B).multiplyScalar(0.5); if(Math.abs(B.x-A.x)+Math.abs(B.z-A.z) < 1e-4) o.up.set(0, 0, 1); o.lookAt(B); o.updateMatrix(); put(new THREE.BoxGeometry(w, h || w, A.distanceTo(B)), o.matrix.clone(), set); },
      rod(a, b, r, set, n, r2){ const A = V(...a), B = V(...b), d = B.clone().sub(A); put(new THREE.CylinderGeometry(r2 === undefined ? r : r2, r, d.length(), n || 5), new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1)), set); },
      // loose triangles: a flat list of corners [x, y, z, ...]
      tris(list, set){ const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(list, 3)); put(g, null, set); },
      quad(a, b, c, d, set){ K.tris([...a, ...b, ...c, ...a, ...c, ...d], set); },
      // a flat outline [[x, y], ...] with holes, thickness t running back from z
      plate(pts, t, z, set, holes){ const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))); for(const h of holes || []) s.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(p[0], p[1])))); const g = new THREE.ExtrudeGeometry(s, {depth:t, bevelEnabled:false}); put(g, M4(0, 0, (z || 0)-t), set); },
      // the triangles of a finished geometry that pass a test on their middle, in their own colours; move(p) may shift corners, tint(colour, x, y, z) may change them
      keep(geo, test, move, tint){ const p = geo.attributes.position, c = geo.attributes.color, pos = [], cl = [], q = V(), h = new THREE.Color(); for(let i=0;i<p.count;i+=3){ const x = (p.getX(i)+p.getX(i+1)+p.getX(i+2))/3, y = (p.getY(i)+p.getY(i+1)+p.getY(i+2))/3, z = (p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3; if(test && !test(x, y, z, i/3)) continue;
        for(let k=0;k<3;k++){ q.set(p.getX(i+k), p.getY(i+k), p.getZ(i+k)); if(move) move(q); pos.push(q.x, q.y, q.z); h.setRGB(c.getX(i+k), c.getY(i+k), c.getZ(i+k)); if(tint) tint(h, x, y, z); cl.push(h.r, h.g, h.b); } }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); put(g, null, null); },
      // ---- walls are drawn in their own frame: x along the wall (0 = its middle), y up, z out; the face is at z = 0 and the wall runs back from it. Use K.wall to stand one up ----
      wall:(x, z, yaw, f, y) => K.on(new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y || 0, z), f),
      // openings: {u, w, y0, y1}; top: height at u (for gables)
      spans(L, y0, y1, holes){ let s = [[-L/2, L/2]]; for(const h of holes || []) if(y1 > h.y0+0.03 && y0 < h.y1-0.03) s = s.flatMap(([a, b]) => { const p = h.u-h.w/2, q = h.u+h.w/2; return q <= a || p >= b ? [[a, b]] : [[a, p], [q, b]].filter(e => e[1]-e[0] > 0.05); }); return s; },
      outline(L, H, top){ if(!top) return [[-L/2, 0], [L/2, 0], [L/2, H], [-L/2, H]]; const o = [[-L/2, 0], [L/2, 0]]; for(let i=8;i>=0;i--){ const u = -L/2+L*i/8; o.push([u, top(u)]); } return o; },
      core(L, H, t, z, set, holes, top){ K.plate(K.outline(L, H, top), t, z, set, (holes || []).map(h => { const a = h.u-h.w/2, b = h.u+h.w/2, y0 = Math.max(0.005, h.y0), y1 = h.y1; return [[a, y0], [a, y1], [b, y1], [b, y0]]; })); },
      // coursed stone with broken joints on a mortar core
      stone(L, H, t, o){ o = o || {}; const set = o.set || K.C.stone, n = Math.max(1, Math.round(H/(o.course || 0.34))), h = H/n, l0 = (o.len || 0.7)*0.75, l1 = (o.len || 0.7)*1.3, rough = o.rough === undefined ? 0.05 : o.rough, hi = o.top ? Math.max(...Array.from({length:9}, (_, i) => o.top(-L/2+L*i/8))) : H;
        K.core(L-0.02, H-0.02, t-0.06, -0.06, o.core || K.C.mortar, o.holes, o.top && (u => o.top(u)-0.03)); const cut = o.top && ((x, y) => Math.min(y, Math.max(o.top(x)-0.02, 0.01)));
        for(let c=0;c*h<hi-0.05;c++) for(const [a, b] of K.spans(L, c*h, c*h+h, o.holes)){ let x = a, first = true; while(x < b-0.01){ let w = rnd(l0, l1); if(first && c % 2) w *= 0.6; first = false; if(b-x-w < l0*0.6) w = b-x; const y1 = Math.min(c*h+h, o.top ? o.top(x+w/2) : 9e9); if(y1-c*h > 0.07) { const end = a <= -L/2+0.01 && x === a ? -1 : b >= L/2-0.01 && x+w > b-0.01 ? 1 : 0; K.block(w-(end ? 0.012 : 0.025), y1-c*h-0.022, 0.16, x+w/2+end*0.006, (y1+c*h)/2, -0.08-rr()*rough*(end ? 0.12 : 1), end ? o.quoin || set : set, cut); } x += w; } } },
      block(w, h, d, x, y, z, set, cut){ const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(), a = Array.from(g.attributes.position.array).slice(0, 90), o = new THREE.BufferGeometry(); if(cut) for(let i=0;i<90;i+=3) a[i+1] = Math.max(-h/2, cut(a[i]+x, a[i+1]+y)-y); o.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); put(o, M4(x, y, z), set); },      // a box without its back; cut(x, y) trims its top to a gable
      // upright boards (or level ones with o.level) on a backing
      boards(L, H, t, o){ o = o || {}; const set = o.set || K.C.wood, w0 = o.w || 0.24, hi = o.top ? Math.max(...Array.from({length:9}, (_, i) => o.top(-L/2+L*i/8))) : H; K.core(L-0.02, H-0.01, t-0.04, -0.04, o.back || K.dim(set, 0.55), o.holes, o.top && (u => o.top(u)-0.02));
        if(o.level){ const n = Math.round(hi/w0), h = hi/n; for(let i=0;i<n;i++) for(const [a, b] of K.spans(L, i*h, i*h+h, o.holes)){ let p = a, q = b; if(o.top){ const y = i*h+h*0.6, xs = Array.from({length:41}, (_, k) => a+(b-a)*k/40).filter(u => o.top(u) > y); if(!xs.length) continue; p = xs[0]; q = xs[xs.length-1]; if(q-p < 0.1) continue; } K.box(q-p, h-0.015, 0.05, (p+q)/2, i*h+h/2, -0.02, set, 0.05); } return; }
        const n = Math.round(L/w0), w = L/n; for(let i=0;i<n;i++){ const u = -L/2+w*(i+0.5); let s = [[0, o.top ? o.top(u) : H]]; for(const h of o.holes || []) if(Math.abs(u-h.u) < h.w/2+w*0.3) s = s.flatMap(([a, b]) => [[a, Math.min(b, h.y0)], [Math.max(a, h.y1), b]].filter(e => e[1]-e[0] > 0.04)); for(const [a, b] of s) K.box(w-0.015, b-a, 0.05, u, (a+b)/2, -0.02-rr()*0.012, set); } },
      // plaster panels between timbers
      timbered(L, H, t, o){ o = o || {}; const W = o.frame || K.C.dark, b = o.b || 0.16, hs = o.holes || [], top = o.top || (() => H); K.core(L, H, t-0.03, -0.03, o.set || K.C.plaster, hs, o.top);
        const xs = []; const n = Math.max(1, Math.round((L-b)/(o.bay || 1.1))); for(let i=0;i<=n;i++) xs.push(-L/2+b/2+(L-b)*i/n); for(const h of hs) for(const s of [-1, 1]) xs.push(h.u+s*(h.w/2+b/2));
        const seen = []; for(const x of xs.sort((p, q) => p-q)){ const edge = hs.some(h => Math.abs(Math.abs(x-h.u)-h.w/2-b/2) < 1e-6); if(seen.some(q => Math.abs(q-x) < b*(edge ? 0.7 : 1.7)) && Math.abs(Math.abs(x)-L/2+b/2) > 0.01) continue; seen.push(x); let s = [[0, top(x)]]; for(const h of hs) if(Math.abs(x-h.u) < h.w/2) s = s.flatMap(([p, q]) => [[p, Math.min(q, h.y0)], [Math.max(p, h.y1), q]].filter(e => e[1]-e[0] > 0.1)); for(const [p, q] of s) K.box(b, q-p, 0.07, x, (p+q)/2, -0.012, W); }
        for(const y of [b/2, ...(o.rails || []), H-b/2]) for(const [p, q] of K.spans(L, y-0.01, y+0.01, hs.map(h => ({u:h.u, w:h.w, y0:h.y0-0.05, y1:h.y1+0.05})))) K.box(q-p, b, 0.08, (p+q)/2, y, -0.01, W);
        for(const h of hs) for(const y of [h.y0-b/2, h.y1+b/2]) if(y > b) K.box(h.w+b*2, b, 0.08, h.u, y, -0.008, W);
        if(o.brace !== false) for(const s of [-1, 1]){ const a = s*(L/2-b), c = s*(L/2-b-Math.min(1, L/4)); if(!hs.some(h => Math.abs((a+c)/2-h.u) < h.w/2+0.45)) K.beam([a, H*0.94, -0.014], [c, H*0.1, -0.014], 0.06, b*0.85, W); } },
      // a window with its frame, in a wall's frame, middle at (u, y); it is remembered so the seasons can open or shutter it
      window(u, y, w, h, o){ o = o || {}; const F = o.frame || K.C.dark, z = o.z || 0; K.box(w, h, 0.05, u, y, z-0.03, o.pane || K.C.pane); for(const s of [-1, 1]) K.box(0.08, h+0.08, 0.1, u+s*(w/2+0.04), y, z, F); K.box(w+0.24, 0.09, 0.11, u, y+h/2+0.045, z, F); K.box(w+0.3, 0.08, 0.2, u, y-h/2-0.04, z+0.04, o.sill || F); K.box(0.045, h, 0.05, u, y, z, F); if(h > 0.6) K.box(w, 0.045, 0.05, u, y+h*0.12, z, F);
        K.mark(u, y, z+0.03, w, h); },
      mark(u, y, z, w, h){ const p = V(u, y, z), d = V(0, 0, 1); if(T){ p.applyMatrix4(T); d.transformDirection(T); } wins.push([p.x, p.y, p.z, Math.atan2(d.x, d.z), w, h]); },
      // jambs, lintel and dark behind a doorway whose door is another mesh or stays open
      doorway(u, w, h, o){ o = o || {}; const F = o.frame || K.C.dark, y = o.y || 0; if(o.dark !== false) K.box(w, h, 0.03, u, y+h/2, o.z || 0.005, K.C.hole); for(const s of [-1, 1]) K.box(0.15, h+0.05, 0.16, u+s*(w/2+0.07), y+h/2, 0.03, F); K.box(w+0.5, 0.2, 0.18, u, y+h+0.1, 0.035, o.lintel || F); },
      // a plank door that is part of the building, shut
      door(u, w, h, o){ o = o || {}; K.doorway(u, w, h, o); const y = o.y || 0, n = Math.max(2, Math.round(w/0.25)); for(let i=0;i<n;i++) K.box(w/n-0.012, h-0.05, 0.05, u-w/2+w*(i+0.5)/n, y+h/2, 0.05, o.set || K.C.wood); for(const q of [0.2, 0.8]) K.box(w*0.9, 0.08, 0.03, u, y+h*q, 0.085, K.C.iron); K.box(0.06, 0.12, 0.05, u+w*0.36, y+h*0.48, 0.1, K.C.iron); },
      // a door leaf as a mesh of its own: hinge at x = 0, running to +x, foot at y = 0
      leaf(w, h, set, o){ o = o || {}; const n = Math.max(2, Math.round(w/0.25)); for(let i=0;i<n;i++) K.box(w/n-0.012, h, 0.055, w*(i+0.5)/n, h/2, 0, set); for(const q of [0.18, 0.82]){ K.box(w*0.94, 0.1, 0.03, w/2, h*q, 0.04, o.strap || K.C.iron); K.box(w*0.94, 0.1, 0.03, w/2, h*q, -0.04, o.strap || K.C.iron); } K.box(0.08, 0.08, 0.15, w-0.14, h*0.5, 0, K.C.iron); },
      // an arch of wedge stones over an opening of width w, springing at y
      arch(u, w, y, d, z, set, n, rise){ n = n || 9; const r = w/2, k = (rise || r)/r, deep = 0.26; for(let i=0;i<n;i++){ const a = PI*(i+0.5)/n, R = r+deep/2; put(new THREE.BoxGeometry(PI*R/n-0.015+0.03, deep, d), M4(u+Math.cos(a)*R, y+Math.sin(a)*R*k, z-d/2, 0, 0, a-PI/2), set); } },
      // ---- roofs ----
      // one slope: the eave from a to b, left to right as seen from outside, and the ridge from c (above a) to d (above b). c and d may meet for a hip or a cone's side
      slope(a, b, c, d, o){ o = o || {}; const A = V(...a), B = V(...b), C = V(...c), D = V(...d), up = C.clone().add(D).sub(A).sub(B), N = B.clone().sub(A).cross(up).normalize(), rows = o.rows || Math.max(2, Math.round(up.length()/2/(o.row || 0.42))), th = o.th || 0.07, set = o.set || K.C.shingle, out = [], cl = [], tile = o.tile || 0.5;
        const L = (p, q, t) => p.clone().lerp(q, t), tri = (p, q, r, k) => { out.push(p.x, p.y, p.z, q.x, q.y, q.z, r.x, r.y, r.z); for(let i=0;i<3;i++) cl.push(k.r, k.g, k.b); }, face = (p, q, r, s, k) => { tri(p, q, r, k); tri(p, r, s, k); }, up1 = (p, h) => p.clone().addScaledVector(N, h);
        for(let i=0;i<rows;i++){ const t0 = i/rows, t1 = (i+1)/rows, a0 = L(A, C, t0), b0 = L(B, D, t0), a1 = L(A, C, t1), b1 = L(B, D, t1), len = a0.distanceTo(b0), n = Math.max(1, Math.round(len/tile)), cut = [0]; for(let j=1;j<=n;j++) cut.push(Math.min(1, (j-(i % 2 ? 0.5 : 0)+rnd(-0.12, 0.12))/n)); cut[n] = 1;
          for(let j=0;j<n;j++){ const u = cut[j], v = cut[j+1], k = any(set).clone().multiplyScalar(0.94+rr()*0.12), h = th*(0.85+rr()*0.35), p = up1(L(a0, b0, u), h), q = up1(L(a0, b0, v), h), r = up1(L(a1, b1, v), th*0.3), s = up1(L(a1, b1, u), th*0.3); face(p, q, r, s, k); face(L(a0, b0, u), L(a0, b0, v), q, p, k); if(j === 0) tri(L(a0, b0, 0), p, s, k); if(j === n-1) tri(q, L(a0, b0, 1), r, k); } }
        const k = any(o.under || K.C.dark); face(B, A, C, D, k); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); put(g, null, null); },
      // a gable roof with its ridge along z (o.along 'x' to turn it): half width w to the eave edge, length l, eave and ridge heights at those edges
      gable(x, z, w, l, eave, ridge, o){ o = o || {}; const f = () => { const h = l/2; K.slope([w, eave, h], [w, eave, -h], [0, ridge, h], [0, ridge, -h], o); K.slope([-w, eave, -h], [-w, eave, h], [0, ridge, -h], [0, ridge, h], o);
          if(o.verge !== false) for(const s of [-1, 1]) for(const e of [-1, 1]) K.beam([s*w, eave-0.03, e*(h-0.03)], [0, ridge-0.03, e*(h-0.03)], 0.07, 0.2, o.verge || K.C.dark); K.box(0.22, 0.14, l+0.06, 0, ridge+0.05, 0, o.cap || o.verge || K.C.dark); }; K.on(M4(x, 0, z, 0, o.along === 'x' ? PI/2 : 0), f); },
      // a hipped roof on a w x d rectangle (edges of the eaves); the ridge is what is left of the longer side
      hip(x, z, w, d, eave, ridge, o){ o = o || {}; const f = (a, b) => { const r = Math.max(0, (b-a)/2), q = o.ridge === undefined ? r : o.ridge, X = a/2, Z = b/2; K.slope([X, eave, Z], [X, eave, -Z], [0, ridge, q], [0, ridge, -q], o); K.slope([-X, eave, -Z], [-X, eave, Z], [0, ridge, -q], [0, ridge, q], o); K.slope([-X, eave, Z], [X, eave, Z], [0, ridge, q], [0, ridge, q], o); K.slope([X, eave, -Z], [-X, eave, -Z], [0, ridge, -q], [0, ridge, -q], o); if(q > 0.05) K.box(0.22, 0.14, q*2+0.2, 0, ridge+0.05, 0, o.cap || K.C.dark); for(const s of [-1, 1]) for(const e of [-1, 1]) K.beam([s*X, eave+0.06, e*Z], [0, ridge+0.05, e*q], 0.12, 0.08, o.cap || K.C.dark); };
        K.on(M4(x, 0, z, 0, w > d ? PI/2 : 0), () => w > d ? f(d, w) : f(w, d)); },
      // a cone or pyramid of n sides; prof: [[radius, y], ...] from the eave up
      spire(x, z, n, prof, o){ o = o || {}; const at = (i, r, y) => [x+Math.sin((i+(o.turn || 0))/n*PI*2)*r, y, z+Math.cos((i+(o.turn || 0))/n*PI*2)*r]; for(let j=0;j<prof.length-1;j++) for(let i=0;i<n;i++) K.slope(at(i, ...prof[j]), at(i+1, ...prof[j]), at(i, ...prof[j+1]), at(i+1, ...prof[j+1]), o); },
      // a round or many-sided stone drum, one flat stone a face; prof: [[radius, y], ...]
      drum(x, z, n, prof, o){ o = o || {}; const set = o.set || K.C.stone, out = [], cl = []; let c = 0; const push = (p, k) => { out.push(...p); cl.push(k.r, k.g, k.b); };
        for(let j=0;j<prof.length-1;j++){ const [r0, y0] = prof[j], [r1, y1] = prof[j+1], rows = Math.max(1, Math.round(Math.abs(y1-y0)/(o.course || 0.4))); for(let q=0;q<rows;q++, c++) for(let i=0;i<n;i++){ const s = (o.flat ? 0 : c % 2 ? 0.5 : 0)+(o.turn || 0), a = (i+s)/n*PI*2, b = (i+1+s)/n*PI*2, u = q/rows, v = (q+1)/rows, R0 = r0+(r1-r0)*u, R1 = r0+(r1-r0)*v, Y0 = y0+(y1-y0)*u, Y1 = y0+(y1-y0)*v; if(o.skip && o.skip((a+b)/2, (Y0+Y1)/2)) continue;
          const k = any(o.pick ? o.pick((Y0+Y1)/2, a) : set).clone().multiplyScalar(0.94+rr()*0.12), p = (t, r, y) => [x+Math.sin(t)*r, y, z+Math.cos(t)*r]; for(const w of [p(a, R0, Y0), p(b, R0, Y0), p(b, R1, Y1), p(a, R0, Y0), p(b, R1, Y1), p(a, R1, Y1)]) push(w, k); } }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); put(g, null, null); },
      // ---- small things ----
      lantern(x, y, z, arm){ K.box(0.05, 0.05, 0.05, x, y+0.34, z, K.C.iron); K.box(0.26, 0.04, 0.04, x+(arm || 1)*0.1, y+0.34, z, K.C.iron); K.box(0.015, 0.2, 0.015, x, y+0.24, z, K.C.iron); for(const s of [-1, 1]) K.box(0.17, 0.03, 0.17, x, y+s*0.14, z, K.C.iron); put(new THREE.OctahedronGeometry(0.1, 0), M4(x, y, z, 0, 0.4, 0, 0.8, 1.25, 0.8), K.dim(K.C.crystal, 1.5)); for(const a of [-1, 1]) for(const b of [-1, 1]) K.box(0.015, 0.28, 0.015, x+a*0.07, y, z+b*0.07, K.C.iron); },
      barrel(x, z, r, h, set, y){ K.cyl(r*0.88, r*0.88, h, 9, x, (y || 0)+h/2, z, set || K.C.wood); K.cyl(r, r, h*0.5, 9, x, (y || 0)+h/2, z, set || K.C.wood); for(const q of [0.2, 0.8]) K.cyl(r*0.97, r*0.97, h*0.07, 9, x, (y || 0)+h*q, z, K.C.iron); },
      sack(x, y, z, set, lay){ put(new THREE.IcosahedronGeometry(0.22, 1), M4(x, y+(lay ? 0.17 : 0.27), z, 0, rr()*3, lay ? PI/2.2 : 0, 0.95, 1.2, 0.8), set || K.dim(K.C.canvas, 0.72)); if(!lay){ K.cyl(0.1, 0.05, 0.13, 6, x, y+0.56, z, set || K.dim(K.C.canvas, 0.8)); K.cyl(0.06, 0.06, 0.03, 6, x, y+0.51, z, K.C.rope); } },
      paving(x0, x1, z0, z1, o){ o = o || {}; const n = Math.round((x1-x0)/(o.w || 0.55)), m = Math.round((z1-z0)/(o.d || 0.5)); for(let j=0;j<m;j++) for(let i=0;i<=n;i++){ const s = j % 2 ? 0.5 : 0, a = Math.max(x0, x0+(x1-x0)*(i-s)/n), b = Math.min(x1, x0+(x1-x0)*(i+1-s)/n); if(b-a > 0.06) K.box(b-a-0.02, o.h || 0.04, (z1-z0)/m-0.02, (a+b)/2, (o.y || 0)+(o.h || 0.04)/2-rr()*0.008, z0+(z1-z0)*(j+0.5)/m, o.set || K.C.edge); } },
      // merge what has been drawn since the last call; box [x0, x1, z0, z1] trims anything that pokes past the plot
      geo(gain, box){ const pos = [], cl = [], q = gain || 1;
        for(const [g0, m, pick] of P){ const g = g0.index ? g0.toNonIndexed() : g0; if(m) g.applyMatrix4(m); const Q = g.attributes.position, A = pick === null ? g.attributes.color : null, flip = m && m.determinant() < 0, whole = Array.isArray(pick) ? any(pick) : null, j = 0.95+rr()*0.1;
          for(let i=0;i<Q.count;i+=3){ let c = whole; if(!A && !c){ let s = typeof pick === 'function' ? pick((Q.getX(i)+Q.getX(i+1)+Q.getX(i+2))/3, (Q.getY(i)+Q.getY(i+1)+Q.getY(i+2))/3, (Q.getZ(i)+Q.getZ(i+1)+Q.getZ(i+2))/3) : pick; c = any(s.mix || s); }
            for(const n of flip ? [0, 2, 1] : [0, 1, 2]){ pos.push(Q.getX(i+n), Q.getY(i+n), Q.getZ(i+n)); if(A) cl.push(A.getX(i+n)*q, A.getY(i+n)*q, A.getZ(i+n)*q); else cl.push(c.r*j*q, c.g*j*q, c.b*j*q); } }
          g.dispose(); if(g !== g0) g0.dispose(); }
        P = []; if(box) for(let i=0;i<pos.length;i+=3){ pos[i] = Math.max(box[0], Math.min(box[1], pos[i])); pos[i+2] = Math.max(box[2], Math.min(box[3], pos[i+2])); }
        const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); out.computeVertexNormals(); out.userData.shared = true; return out; }
    };
    return K;
  },
  // put a new geometry on the first mesh of a group (or on a mesh)
  swap(o, geo){ if(!geo) return; const m = o.isMesh ? o : o.children.find(c => c.isMesh); m.geometry = geo; },
  // The last step of every style's build: what the game reads, and the season. site is a list of places to dress, or a function (design, m) giving one. Each is a DRESSING.SITE (see dressing.js) and may also have
  //   on      (m) => the meshes snow and leaves may lie on; left out: the finished meshes that hang directly on the model
  //   into    (m) => the group the dressing hangs in (a turning cap, say); left out: the model itself
  //   lift, yaw   the place's own frame: metres up, and radians about y
  //   keep    [[x0, x1, z0, z1]]: ground that stays bare: rails, a shaft, water
  //   bare    true for no snow or leaves on the ground, or the one season without
  //   steps   [[x0, x1, z0, z1]]: strips across z that the snow leaves out, such as a gable that stands above its roof
  //   sides   [[side, y0, y1, a, b]]: roof edges for icicles, found on the building: 'x-', 'x+', 'z-' or 'z+', between two heights, from a to b along the edge
  finish(m, design, names, site, season){ m.design = design; m.designName = names[design]; m.site = [].concat(typeof site === 'function' ? site(design, m) : site || []); m.season = null; m.dressing = []; m.setSeason = s => WORKKIT.season(m, names, s); if(season) m.setSeason(season); return m; },
  SEASONS:['spring', 'summer', 'autumn', 'winter'],
  // the season names also work as poses, for the viewer: they dress the building and run its main pose
  pose(m, pose, t, dt, run, main){ if(WORKKIT.SEASONS.includes(pose)){ if(m.season !== pose) m.setSeason(pose); m.seasonPose = true; run(m, main, t, dt); return; } if(m.seasonPose){ m.setSeason(null); m.seasonPose = false; } run(m, pose, t, dt); },
  // dress the model for a season, or undress it with null. The dressing of a design is made once and shared by every copy.
  season(m, names, s){
    for(const g of m.dressing) g.parent.remove(g); m.dressing = []; m.season = s || null; if(!s) return;
    const at = p => new THREE.Matrix4().makeRotationY(p.yaw || 0).setPosition(0, p.lift || 0, 0), KEY = names[0]+'|'+m.design+'|'+s+'|'+((m.seed || 1)-1)%3+'|'+(m.siteKey || '');
    m.site.forEach((p, n) => { const key = KEY+'|'+n, into = p.into ? p.into(m) : m.g; let geo = WORKKIT.dressed[key];
      if(!geo){ const back = at(p).invert(), on = {g:new THREE.Group()}, lay = (g, M) => { const q = new THREE.Mesh(g, chickMat); q.matrixAutoUpdate = false; q.matrix.copy(M); on.g.add(q); }; into.updateMatrixWorld(true); const inv = into.matrixWorld.clone().invert();
        for(const q of p.on ? p.on(m) : into.children.filter(q => q.isMesh)) lay(q.geometry, back.clone().multiply(inv).multiply(q.matrixWorld));
        const eaves = (p.eaves || []).concat((p.sides || []).map(e => WORKKIT.eave(on.g.children, e)).filter(e => e)), pad = p.pad; for(const [a, b, c, d] of p.bare === true || p.bare === s ? [[pad.x0-1, pad.x1+1, pad.z0-1, pad.z1+1]] : p.keep || []) lay(new THREE.BoxGeometry(b-a, 0.4, d-c), new THREE.Matrix4().makeTranslation((a+b)/2, 0.2, (c+d)/2)); for(const [a, b, c, d] of p.steps || []){ const n = Math.max(1, Math.round((d-c)/0.18)), w = (d-c)/n; for(let i=0;i<n;i++){ const h = 40+i*3; lay(new THREE.BoxGeometry(b-a, h, w), new THREE.Matrix4().makeTranslation((a+b)/2, h/2, c+(i+0.5)*w)); } }
        geo = WORKKIT.dressed[key] = buildDressing(1+((m.seed || 1)-1)%3, s, Object.assign({}, p, {eaves}), on).geo; }
      const g = new THREE.Group(); g.applyMatrix4(at(p)); for(const k in geo){ const q = new THREE.Mesh(geo[k], chickMat); q.castShadow = q.receiveShadow = true; q.userData.dressing = true; q.name = k; g.add(q); } into.add(g); m.dressing.push(g); });
  },
  dressed:{},
  // the outermost roof edge on one side of some meshes, between two heights and from a to b along it
  eave(meshes, [side, y0, y1, a, b]){
    const v = new THREE.Vector3(), X = side[0] === 'x', s = side[1] === '-' ? -1 : 1, P = []; for(const q of meshes){ const Q = q.geometry.attributes.position; for(let i=0;i<Q.count;i++){ v.fromBufferAttribute(Q, i).applyMatrix4(q.matrix); const u = X ? v.z : v.x; if(v.y > y0 && v.y < y1 && u > a-0.05 && u < b+0.05) P.push([s*(X ? v.x : v.z), v.y]); } }
    if(!P.length) return null; const far = P.reduce((m, p) => Math.max(m, p[0]), -1e9), y = P.reduce((m, p) => p[0] > far-0.07 ? Math.min(m, p[1]) : m, 1e9)+0.02, d = s*(far-0.03); return X ? [d, y, a, d, y, b] : [a, y, d, b, y, d];
  },
  // a test for the triangles of a finished geometry that carry one of these colours: same(['#aabbcc'])(geo, index)
  same:set => { const L = set.map(h => { const c = col(h); return [c.r, c.g, c.b]; }); return (g, i) => { const c = g.attributes.color, r = c.getX(i*3), q = c.getY(i*3), b = c.getZ(i*3); return L.some(e => Math.abs(e[0]-r)+Math.abs(e[1]-q)+Math.abs(e[2]-b) < 1e-3); }; },
  // which design a style file builds: the one asked for (0 is the original), or by seed 1, 2, 3, 4, 1, ...
  pick:(seed, design) => design === undefined || design === null ? (((seed || 1)-1) % 4+4) % 4+1 : Math.max(0, Math.min(4, design|0)),
  cache:{}
};
function workKitGeos(){
  if(WORKKIT.cache.shed) return WORKKIT.cache.shed;
  const K = WORKKIT.kit(5), C = K.C, H = 1.9, top = u => H+0.75*(1-Math.abs(u)/1.3);
  K.wall(0, 1.2, 0, () => { K.timbered(2.6, H, 0.2, {top, holes:[{u:-0.4, w:0.9, y0:0, y1:1.75}, {u:0.75, w:0.5, y0:0.9, y1:1.5}]}); K.door(-0.4, 0.8, 1.7); K.window(0.75, 1.2, 0.45, 0.55); });
  K.wall(1.3, 0, Math.PI/2, () => K.stone(2.4, H, 0.2)); K.wall(-1.3, 0, -Math.PI/2, () => K.stone(2.4, H, 0.2)); K.wall(0, -1.2, Math.PI, () => K.boards(2.6, H, 0.2, {top}));
  K.gable(0, 0, 1.6, 2.6, H-0.12, H+0.85);
  return WORKKIT.cache.shed = {shed:K.geo()};
}
function buildWorkKit(seed){ const g = new THREE.Group(), m = new THREE.Mesh(workKitGeos().shed, chickMat); m.castShadow = m.receiveShadow = true; g.add(m); return {g, seed}; }
function poseWorkKit(m, pose, t, dt){}
