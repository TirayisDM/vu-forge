// ===== MODEL: streamMill =====
// A water mill on the bank of a stream, in the two-story stone house's style: laid field stone below, a boarded floor above, a roped thatch roof, and a 12 ft undershot wheel. The bank stands 5 ft over the water. A discarded millstone leans by the door and a cart stands outside. Size: mill 6.0 x 5.4 m (19.7 x 17.7 ft), 7.85 m (25.8 ft) to the top of the thatch; wheel 3.66 m (12 ft) across, 0.95 m wide. Meshes: 7. Triangles: 49,778 (mill 45,342, cart 1,516, wheel 1,472, millstone 730, foam 520, door 168, glass 30).
// Pivots: m.wheel at the hub (axle along x), m.door at the door's hinge (vertical), m.foam on the water under the wheel, m.cart and m.millstone on the ground (move or hide them freely).
// Poses: turning, working, still, state (the game drives m.current, m.open and m.flow), as the first water mill's. Extra groups: none.
// The origin is on top of the bank, under the middle of the mill; the front faces +z and the stream runs along z on the +x side.
// Everything past x = BANK goes down to the water on purpose. setting 'bank' adds a piece of bank and stream to stand it on, for looking at.
const STREAMMILL = {
  HX:3.0, HZ:2.7, STONE_H:2.4, WALL_H:4.6, RISE:2.7,                            // half the mill; top of the stone, top of the boards, rise of the roof (m)
  BANK:3.0, WATER_Y:-1.524, BED_Y:-2.3,                                         // the water-side wall; the water, 5 ft under the bank; where the stonework ends
  HUB:[3.99, 0, 0], R:1.829, WHEEL_W:0.95, PADDLES:16,                          // 12 ft across; the paddles dip 0.3 m
  RIM:0.6, CURRENT:1.5, DOOR:[0.1, 1.1, 1.95], DOOR_OPEN:-1.9,                  // rim speed is RIM x current; door: centre x, width, height
  CART:[-1.75, 5.3, -0.55], MILLSTONE:[1.9, 3.6, 0.12],                         // x, z and turn of the two loose things
  WIN:[[0, -1.95, 1.25], [0, -1.9, 3.5], [0, 0, 3.5], [0, 1.9, 3.5], [1, -1.35, 3.5], [1, 1.35, 3.5], [1, 0, 5.35], [2, -1.5, 1.25], [2, 1.5, 1.25], [2, -1.5, 3.5], [2, 1.5, 3.5], [3, -1.4, 1.25], [3, 1.4, 1.25], [3, -1.65, 3.5], [3, 1.65, 3.5]],   // wall (0 front, 1 water, 2 back, 3 land), place along it, height
  LIFT:2.4, cache:null, bank:null
};
function streamMillGeos(){
  if(STREAMMILL.cache) return STREAMMILL.cache;
  const K = STREAMMILL, rnd = mulberry(4242), S = a => a.map(col), {HX:hx, HZ:hz, STONE_H:SH, WALL_H:WH, RISE:cr, BED_Y:BED, HUB, R, WHEEL_W, PADDLES} = K;
  const FIELD = S(['#9a968c', '#8b8a84', '#a8a191', '#7f7c74', '#b3ab9a', '#8f8676']).map(c => { c.r *= 1.1; c.g *= 1.08; c.b *= 1.03; return c; }), MOSS = col('#7f9450'), MORTAR = S(['#655d51', '#5f574c']);
  const WOOD = S(['#b08152', '#a27446', '#bc8d5d', '#96693e']), TIMBER = S(['#6a4a30', '#62442c', '#704f34']), DOOR = S(['#8a5f38', '#835934', '#91653d']), IRON = S(['#2a2a2c', '#323236']), ROPE = S(['#2f251c']);
  const STRAW = S(['#d8b863', '#cfae58', '#c5a24f', '#b69245', '#e0c478', '#a98539']), CAP = S(['#d8b863', '#c9a753', '#e0c478', '#bb974a']), UNDER = S(['#6b5628', '#5f4c23']), PANE = S(['#27353f', '#2c3c47']), DARK = S(['#15120f']);
  const WET = S(['#5d4a35', '#54432f', '#66523a']), SLIME = S(['#55543a', '#4c4d34']), SACK = S(['#cdb98c', '#c1ac7e', '#d6c499']), GRIT = S(['#a39c8e', '#978f81', '#aea698']), GROOVE = S(['#6a645a']), GRASS = S(['#7f9a4a', '#8fa955', '#6f8a40']), FOAM = S(['#dfeaec', '#cfe0e4', '#edf4f4', '#b9d2d9']);
  // ---- helpers ----
  const V = (x, y, z) => new THREE.Vector3(x, y, z), one = s => s[(rnd()*s.length)|0], shade = (c, k) => c.clone().multiplyScalar(k);
  const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0, 'YXZ')), V(sx || 1, sy || 1, sz || 1));
  const on = (...m) => m.reduce((a, b) => a.clone().multiply(b));
  let out = null;
  const start = () => { out = {p:[], c:[]}; };
  const tri = (a, b, c, k) => { out.p.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z); for(let i=0;i<3;i++) out.c.push(k.r, k.g, k.b); };
  const done = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(out.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(out.c, 3)); g.computeVertexNormals(); g.userData.shared = true; return g; };
  const v0 = V(), v1 = V(), v2 = V();
  const add = (g0, m, pick, drop) => { const g = g0.index ? g0.toNonIndexed() : g0, Q = g.attributes.position, whole = Array.isArray(pick) ? null : pick.isColor ? pick : null;      // pick: one colour, a set (one a triangle) or a function of the triangle's own middle
    for(let i=0;i<Q.count;i+=3){ v0.fromBufferAttribute(Q, i); v1.fromBufferAttribute(Q, i+1); v2.fromBufferAttribute(Q, i+2); const x = (v0.x+v1.x+v2.x)/3, y = (v0.y+v1.y+v2.y)/3, z = (v0.z+v1.z+v2.z)/3; if(drop && drop(x, y, z)) continue;
      const k = whole || (Array.isArray(pick) ? one(pick) : pick(x, y, z)); tri(v0.applyMatrix4(m), v1.applyMatrix4(m), v2.applyMatrix4(m), k); } };
  const UNIT = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
  const box = (w, h, d, m, set) => add(UNIT, on(m, M4(0, 0, 0, 0, 0, 0, w, h, d)), Array.isArray(set) ? shade(one(set), 0.94+rnd()*0.12) : set);      // one shade a board
  const cyl = (a, b, h, n, m, set) => add(new THREE.CylinderGeometry(a, b, h, n), m, set);
  const bar = (a, b, w, d, set) => { const e = b.clone().sub(a); box(w, e.length(), d, new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), e.clone().normalize()), V(1, 1, 1)), set); };
  const quad = (a, b, c, d, k, out3) => { const n = b.clone().sub(a).cross(c.clone().sub(a)); if(n.dot(out3) < 0) [b, d] = [d, b]; tri(a, b, c, k); tri(a, c, d, k); };
  // the houses' field stone: a lumpy, boxy ball; three of them, so that neighbours differ
  const h3 = (x, y, z) => { const s = Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453; return s-Math.floor(s); };
  const LUMP = [0, 1, 2].map(n => { const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position; for(let i=0;i<p.count;i++){ const a = V().fromBufferAttribute(p, i).normalize(), k = 0.9+0.2*h3(Math.round(a.x*500)+n*7, Math.round(a.y*500), Math.round(a.z*500)), f = u => Math.sign(u)*Math.pow(Math.abs(u), 0.6)*0.5*k; p.setXYZ(i, f(a.x), f(a.y), f(a.z)); } return g; });
  const stone = q => { const k = shade(q.c || one(FIELD), q.sh || 0.8+rnd()*0.2); if(q.y < K.WATER_Y+0.25) k.multiplyScalar(0.62); if(q.moss) k.lerp(MOSS, 0.45);      // dark and wet by the water
    add(LUMP[(rnd()*3)|0], M4(q.x, q.y, q.z, q.rx, q.yaw, q.rz, q.sx, q.sy, q.sz), k, q.back ? (x, y, z) => z < -0.3 : null); };
  // the houses' own laying of stone: level courses, quoins tying the corners, no joint over a joint; stones cut to the openings
  const N = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  const layRect = (ox, oz, ax, az, y0, yMax, o) => {
    const C = [[-ax, az], [ax, az], [ax, -az], [-ax, -az]], T = [[1, 0], [0, -1], [-1, 0], [0, 1]], LEN = [2*ax, 2*az, 2*ax, 2*az], small = o.small, keep = o.keep || (() => true);
    let y = y0, c = 0, prev = [[], [], [], []];
    while(y < yMax-0.08){
      const big = c === 0 && o.bigBase, left = yMax-y, ch0 = big ? 0.44 : (small ? 0.2 : 0.23)+rnd()*0.1, ch = left < ch0*1.5 && left < 0.42 ? left : ch0, pr = big ? 0.2 : 0.07, s0 = [0, 0, 0, 0], s1 = [0, 0, 0, 0], cur = [[], [], [], []];
      const mossy = y < 0 ? 0.3 : big ? 0.14 : 0;
      for(let k=0;k<4;k++){ const kp = (k+3)%4, ql = Math.min((big ? 0.95 : small ? 0.42 : 0.66)+rnd()*(small ? 0.14 : 0.26), LEN[k]*0.58, LEN[kp]*0.58), qd = (big ? 0.5 : small ? 0.26 : 0.36)+rnd()*0.06, al = (c+k)%2 === 0, a = al ? ql : qd, b = al ? qd : ql, tw = al ? T[k] : T[kp];
        s0[k] = a; s1[kp] = b; const x = ox+C[k][0]+T[k][0]*(a-pr)/2-T[kp][0]*(b-pr)/2, z = oz+C[k][1]+T[k][1]*(a-pr)/2-T[kp][1]*(b-pr)/2;
        if(keep(x, z)) stone({x, y:y+ch/2, z, yaw:Math.atan2(-tw[1], tw[0])+(rnd()-.5)*0.05, sx:(ql+pr)*1.05, sy:ch*1.2, sz:(qd+pr)*1.05, moss:rnd() < mossy}); }
      for(let w=0;w<4;w++){ const end = LEN[w]-s1[w], yaw = Math.atan2(-T[w][1], T[w][0]); let sd = s0[w]; cur[w].push(sd);
        while(sd < end-0.04){
          let l = big ? 0.62+rnd()*0.5 : (small ? 0.22 : 0.3)+rnd()*0.36;
          if(prev[w].some(j => Math.abs(j-(sd+l)) < 0.1)) l += (sd+l+0.16 < end-0.2) ? 0.16 : -0.14;
          if(end-(sd+l) < (small ? 0.16 : 0.22)) l = end-sd; l = Math.max(l, 0.12);
          const a0 = sd, a1 = sd+l, r2 = rnd(), r3 = rnd(), dep = big ? 0.5 : 0.3+r2*0.1, proud = big ? 0.2+r3*0.06 : 0.05+r3*0.07, off = proud-dep*0.3, sh = 0.74+rnd()*0.26, cc = one(FIELD), moss = rnd() < mossy;
          const lay = (p0, p1, q0, q1, cut) => { const m = (p0+p1)/2, x = ox+C[w][0]+T[w][0]*m, z = oz+C[w][1]+T[w][1]*m; if(p1-p0 < 0.07 || q1-q0 < 0.05 || !keep(x, z)) return;
            stone({x:x+N[w][0]*off, y:(q0+q1)/2, z:z+N[w][1]*off, yaw:yaw+(cut ? 0 : (rnd()-.5)*0.14), rx:cut ? 0 : (rnd()-.5)*0.1, sx:(p1-p0)*(cut ? 1 : 1.12), sy:(q1-q0)*(q1-q0 < ch ? 1 : 1.2), sz:dep, c:cc, sh, moss, back:true}); };
          const hole = (o.holes || []).find(q => q.w === w && y+ch > q.y0 && y < q.y1 && a1 > q.a && a0 < q.b);
          if(hole){ lay(a0, Math.min(a1, hole.a), y, y+ch, 1); lay(Math.max(a0, hole.b), a1, y, y+ch, 1); lay(Math.max(a0, hole.a), Math.min(a1, hole.b), y, hole.y0, 1); lay(Math.max(a0, hole.a), Math.min(a1, hole.b), hole.y1, y+ch, 1); } else lay(a0, a1, y, y+ch);
          sd += l; cur[w].push(sd);
        } }
      prev = cur; y += ch; c++;
    }
  };
  const at = (w, u, o) => w%2 ? [N[w][0]*(hx+o), u] : [u, N[w][1]*(hz+o)], wall = (w, u, y, o) => { const q = at(w, u, o || 0); return M4(q[0], y, q[1], 0, w*Math.PI/2); };      // a place on a wall: x along it, z out of it
  const slab = (w, u, y, l, h, d, o) => { const q = at(w, u, o); stone({x:q[0], y, z:q[1], yaw:w*Math.PI/2, sx:l, sy:h, sz:d, sh:0.9+rnd()*0.1}); };
  const OW = 0.72, OH = 0.74, CW = 0.09, along = (w, u) => w === 0 ? hx+u : w === 1 ? hz-u : w === 2 ? hx-u : hz+u;

  // ======== the building ========
  start();
  const [dx, dw, dh] = K.DOOR;
  const holes = K.WIN.filter(q => q[2] < SH).map(([w, u, y]) => ({w, a:along(w, u)-OW/2-CW/2, b:along(w, u)+OW/2+CW/2, y0:y-OH/2-CW/2, y1:y+OH/2+CW/2})); holes.push({w:0, a:along(0, dx)-dw/2-0.05, b:along(0, dx)+dw/2+0.05, y0:-1, y1:dh});
  // the footing, and the water side going down into the stream
  box(hx*2-1.25, 1.2, hz*2+0.2, M4(-0.725, -0.6, 0), MORTAR); box(1.4, -BED, hz*2-0.1, M4(hx-0.75, BED/2, 0), MORTAR);
  layRect(0, 0, hx, hz, BED, 0, {keep:x => x > hx-1.35});
  // what is behind the stones, hollow, so that the open door shows a room
  const T0 = 0.3, core = (a, b, c, x, y, z) => box(a, b, c, M4(x, y, z), MORTAR);
  for(const s of [-1, 1]) core(T0, SH, hz*2-0.1, s*(hx-T0/2-0.05), SH/2, 0);
  core(hx*2-0.1, SH, T0, 0, SH/2, -hz+T0/2+0.05); { const l = -hx+0.05, r = hx-0.05, a = dx-dw/2, b = dx+dw/2, z = hz-T0/2-0.05; core(a-l, SH, T0, (a+l)/2, SH/2, z); core(r-b, SH, T0, (r+b)/2, SH/2, z); core(dw, SH-dh, T0, dx, (SH+dh)/2, z); }
  layRect(0, 0, hx, hz, 0, SH, {bigBase:true, holes});
  for(let i=0;i<12;i++) box(0.46, 0.05, hz*2-0.7, M4(-2.53+i*0.46, 0.08, 0), TIMBER);
  for(let i=0;i<4;i++) box(hx*2-0.6, 0.16, 0.16, M4(0, SH-0.1, -1.8+i*1.2), TIMBER);
  // the millstones in there, on their frame, with the hopper over them
  { const X = 0.95, Z = -0.55; for(const a of [-1, 1]) for(const b of [-1, 1]) box(0.14, 0.7, 0.14, M4(X+a*0.6, 0.42, Z+b*0.6), TIMBER); box(1.5, 0.12, 1.5, M4(X, 0.8, Z), TIMBER); cyl(0.62, 0.62, 0.2, 16, M4(X, 0.96, Z), GRIT); cyl(0.6, 0.6, 0.2, 16, M4(X, 1.18, Z), GRIT); add(new THREE.CylinderGeometry(0.42, 0.1, 0.42, 4), M4(X, 1.62, Z, 0, Math.PI/4), WOOD); }
  // the door's surround, lintel and step
  slab(0, dx, dh+0.15, dw+0.7, 0.32, 0.55, 0.03); slab(0, dx, 0.03, 1.6, 0.2, 0.75, 0.42);
  // the boarded floor: a sill on the stone, corner posts, boards, and the plate the roof stands on
  box(hx*2-0.1, WH-SH, hz*2-0.1, M4(0, (WH+SH)/2, 0), DARK);
  for(const s of [-1, 1]){ const g = [V(s*(hx-0.05), WH-0.02, -hz+0.05), V(s*(hx-0.05), WH-0.02, hz-0.05), V(s*(hx-0.05), WH+cr-0.05, 0)]; if(s > 0) g.reverse(); tri(g[0], g[1], g[2], DARK[0]); }
  for(const s of [-1, 1]){ box(0.34, 0.2, hz*2+0.34, M4(s*hx, SH+0.1, 0), TIMBER); box(hx*2+0.34, 0.2, 0.34, M4(0, SH+0.101, s*hz), TIMBER); for(const t of [-1, 1]) box(0.24, WH-SH, 0.24, M4(s*(hx-0.02), (WH+SH)/2, t*(hz-0.02)), TIMBER); box(hx*2+0.2, 0.18, 0.2, M4(0, WH-0.1, s*hz), TIMBER); box(0.2, 0.18, hz*2+0.2, M4(s*hx, WH-0.1, 0), TIMBER); }
  const LOFT = {u:0, w:0.95, y0:2.65, y1:4.25};
  for(let w=0;w<4;w++){ const half = w%2 ? hz : hx; let u = -half+0.06;
    const cuts = K.WIN.filter(q => q[0] === w && q[2] > SH).map(q => [q[1]-OW/2-CW/2, q[1]+OW/2+CW/2, q[2]-OH/2-CW/2, q[2]+OH/2+CW/2]); if(w === 3) cuts.push([LOFT.u-LOFT.w/2, LOFT.u+LOFT.w/2, LOFT.y0, LOFT.y1]);
    while(u < half-0.08){ const bw = Math.min(0.19+rnd()*0.07, half-0.06-u), m = u+bw/2, top = w%2 ? WH+cr*(1-Math.abs(m)/hz)+0.1 : WH, lean = (rnd()-.5)*0.014, k = shade(one(WOOD), 0.84+rnd()*0.3); let y = SH+0.16;
      for(const q of [...cuts.filter(q => m > q[0]-0.02 && m < q[1]+0.02).sort((a, b) => a[2]-b[2]), [0, 0, top, top]]){ if(q[2]-y > 0.06) box(bw-0.014, q[2]-y, 0.05, on(w%2 ? M4(N[w][0]*(hx+0.03), 0, m) : M4(m, 0, N[w][1]*(hz+0.03)), M4(0, (y+q[2])/2, 0, 0, w*Math.PI/2, lean)), k); y = q[3]; }
      u += bw; } }
  // windows: the house's own, a timber frame, glass in four panes and a pair of shutters folded back
  const panes = [];
  for(const [w, u, y] of K.WIN){ const low = y < SH, B = wall(w, u, y), f = low ? 0.26 : 0.13, p = (a, b, c, x, yy, z, set, ry) => box(a, b, c, on(B, M4(x, yy, z, 0, ry || 0)), set || TIMBER);
    if(low){ slab(w, u, y+OH/2+CW+0.12, 1.2, 0.24, 0.5, 0.03); slab(w, u, y-OH/2-CW-0.07, 1.1, 0.15, 0.5, 0.07); } else p(OW+CW*2+0.16, 0.07, 0.2, 0, -OH/2-CW-0.02, 0.1);
    for(const s of [-1, 1]){ p(CW, OH+CW*2, 0.3, s*(OW+CW)/2, 0, f-0.15); p(OW, CW, 0.3, 0, s*(OH+CW)/2, f-0.15); }
    { const z = f-(low ? 0.2 : 0.12); panes.push(on(B, M4(0, 0, z, 0, 0, 0, OW, OH, 1))); p(0.035, OH, 0.04, 0, 0, z+0.02); p(OW, 0.035, 0.04, 0, 0, z+0.02); }
    for(const s of [-1, 1]){ const L = OW/2+CW, H = on(B, M4(s*(OW/2+CW), 0, f-0.01, 0, s*(Math.PI-(low ? 0.2 : 0.06)))), d = -s, q = (a, b, c, x, yy, z, set) => box(a, b, c, on(H, M4(x, yy, z)), set);      // a leaf, hung on the frame's outer edge
      for(let i=0;i<3;i++) q(L/3-0.012, OH+0.06, 0.035, d*L*(i+0.5)/3, 0, 0, DOOR); for(const yy of [-0.24, 0.24]){ q(L-0.05, 0.08, 0.025, d*L/2, yy, -0.028, TIMBER); q(0.2, 0.03, 0.014, d*0.11, yy, -0.046, IRON); } }
  }
  // land side: the loft door, and the hoist that brings the sacks up to it
  { const B = wall(3, LOFT.u, 0), p = (a, b, c, x, y, z, set) => box(a, b, c, on(B, M4(x, y, z)), set), lw = LOFT.w, h = LOFT.y1-LOFT.y0, my = (LOFT.y0+LOFT.y1)/2;
    for(let i=0;i<4;i++) p(lw/4-0.012, h-0.02, 0.05, -lw/2+lw/4*(i+0.5), my, 0.03, DOOR); for(const y of [LOFT.y0+0.3, LOFT.y1-0.3]){ p(lw-0.06, 0.11, 0.04, 0, y, 0.07, TIMBER); p(0.5, 0.05, 0.02, -lw/2+0.24, y, 0.1, IRON); }
    for(const s of [-1, 1]) p(0.12, h+0.14, 0.16, s*(lw/2+0.05), my, 0.06, TIMBER); p(lw+0.44, 0.14, 0.18, 0, LOFT.y1+0.07, 0.06, TIMBER); p(lw+0.3, 0.1, 0.42, 0, LOFT.y0-0.04, 0.2, TIMBER);
    p(0.18, 0.2, 1.5, 0, 5.15, 0.55, TIMBER); { const a = V(0, 4.55, 0.05).applyMatrix4(B), b = V(0, 5.08, 0.75).applyMatrix4(B); bar(a, b, 0.1, 0.1, TIMBER); }
    add(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 10), on(B, M4(0, 4.93, 1.12, 0, 0, Math.PI/2)), IRON); p(0.03, 2.5, 0.03, 0, 3.62, 1.24, S(['#a08a5c'])); p(0.05, 0.16, 0.05, 0, 2.32, 1.24, IRON); }
  // ---- the thatch: one thick coat of straw over both slopes, a cap cut in and out along the ridge, ropes and hanging stones
  { const RX = hx+0.32, a = Math.atan2(cr, hz), ca = Math.cos(a), sa = Math.sin(a), SL = (hz+0.32)/ca, W = 104, D = 7;
    const P = (x, s, d, up) => V(x, WH+cr-d*sa+up*ca, s*(d*ca+up*sa)), top = (x, e) => V(x, WH+cr+(0.36*e)*0.95+0.12, 0);
    const coat = (X, cols, rows, len, base, thick, set, tone) => { const lump = Array.from({length:19*(rows+1)*2}, () => rnd()-.5), xs = Array.from({length:cols+1}, (_, i) => -X+2*X*i/cols), fine = xs.map(() => (rnd()-.5)*0.035);
      const e = x => Math.min(1, 0.55+(X-Math.abs(x))*1.1);
      for(const s of [-1, 1]){ const up = (i, j) => { const f = i/cols*18, n = Math.min(17, f|0), o = (s > 0 ? 0 : 19*(rows+1))+j*19, l = lump[o+n]+(lump[o+n+1]-lump[o+n])*(f-n); return base+thick*(j === rows ? 0.6 : e(xs[i]))+l*0.06+fine[i]; }, pt = (i, j) => j === 0 ? top(xs[i], e(xs[i])+(base > 0.1 ? 0.25 : 0)) : P(xs[i], s, len(i)*j/rows, up(i, j)), nrm = V(0, ca, s*sa);
        for(let i=0;i<cols;i++){ let k = one(set);
          for(let j=0;j<rows;j++){ if(rnd() < 0.6) k = one(set); quad(pt(i, j), pt(i+1, j), pt(i+1, j+1), pt(i, j+1), shade(k, (0.86+rnd()*0.16)*(j === rows-1 ? 0.92 : 1)*tone), nrm); }
          const q = len(i), q1 = len(i+1); quad(pt(i, rows), pt(i+1, rows), P(xs[i+1], s, q1-0.1, base), P(xs[i], s, q-0.1, base), shade(one(UNDER), 1.5), V(0, -sa, s*ca)); }
        for(const i of [0, cols]) for(let j=0;j<rows;j++) quad(pt(i, j), pt(i, j+1), P(xs[i], s, len(i)*(j+1)/rows, base-0.02), P(xs[i], s, len(i)*j/rows, base-0.02), shade(one(STRAW), 0.78), V(i ? 1 : -1, 0, 0));
        if(base < 0.1) quad(P(-X, s, 0, base), P(X, s, 0, base), P(X, s, SL-0.1, base), P(-X, s, SL-0.1, base), UNDER[0], V(0, -ca, -s*sa)); } };
    const rag = Array.from({length:W+1}, () => rnd()*0.07); coat(RX, W, D, i => SL-rag[i], 0.02, 0.32, STRAW, 1);
    const SC = 16, sc = 4; coat(RX+0.03, SC*sc, 2, i => { const t = (i/sc)%2; return t <= 1 ? 0.6+0.26*t : 0.86-0.26*(t-1); }, 0.3, 0.13, CAP, 1.02);
    for(const s of [1, -1]){ const Rf = on(M4(0, WH+cr, 0), M4(0, 0, 0, s*a)), pos = (x, y, z) => on(Rf, M4(x, y, z)); box(RX*2-0.1, 0.045, 0.045, pos(0, 0.49, s*0.42), TIMBER);
      for(const x of [-2.55, -0.95, 0.95, 2.55]){ box(0.045, 0.04, SL-0.8, pos(x, 0.4, s*(SL/2+0.33)), ROPE); const f = P(x, s, SL+0.02, 0.2); box(0.035, 0.42, 0.035, M4(x, f.y-0.1, f.z), ROPE); stone({x, y:f.y-0.4, z:f.z, yaw:rnd()*6, sx:0.27, sy:0.23, sz:0.25, sh:0.95}); }
      const BL = (hz+0.28)/ca; for(const e of [-1, 1]) box(0.07, 0.36, BL+0.1, pos(e*(hx+0.17+(s > 0 ? 0.004 : 0)), -0.17, s*(BL/2-0.05)), DOOR); } }
  // ---- water side: the wing walls that hold the bank, the axle's block in the wall, and the pier standing in the stream
  for(const s of [-1, 1]){ const L = 2.1, H = sd => 0.08-Math.max(0, sd-0.7)*0.62; let y = BED, prev = [];
    while(y < 0.05){ const ch = 0.25+rnd()*0.08, cur = []; let sd = 0.06; while(sd < L-0.05){ let l = 0.34+rnd()*0.38; if(prev.some(j => Math.abs(j-sd-l) < 0.1)) l += 0.15; if(L-sd-l < 0.22) l = L-sd; const m = sd+l/2; if(y+ch*0.6 < H(m)) stone({x:hx+0.02+rnd()*0.05, y:y+ch/2, z:s*(hz+m), yaw:Math.PI/2+(rnd()-.5)*0.14, sx:l*1.1, sy:ch*1.22, sz:0.44, moss:rnd() < 0.28}); sd += l; cur.push(sd); } prev = cur; y += ch; }
    for(const [z0, z1, t] of [[0, 1, -0.18], [1, 1.6, -0.45], [1.6, 2.0, -0.85]]) box(0.3, t-BED, z1-z0, M4(hx-0.1, (t+BED)/2, s*(hz+(z0+z1)/2)), MORTAR); }
  const [hubX, hubY, hubZ] = HUB, px = hubX+WHEEL_W/2+0.62;
  box(0.4, 0.62, 0.84, M4(hx+0.12, hubY, hubZ), TIMBER); box(0.42, 0.16, 1.1, M4(hx+0.12, hubY+0.38, hubZ), TIMBER);
  box(0.56, -0.3-BED, 0.9, M4(px, (BED-0.3)/2, hubZ), MORTAR); layRect(px, hubZ, 0.36, 0.55, BED, -0.34, {small:true}); stone({x:px, y:-0.29, z:hubZ, sx:0.98, sy:0.2, sz:1.36, sh:1});
  box(0.42, 0.34, 0.6, M4(px, hubY-0.06, hubZ), TIMBER); box(0.45, 0.05, 0.16, M4(px, hubY+0.135, hubZ), IRON);
  const mill = done();

  start(); for(const m of panes){ const q = [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]].map(([x, y]) => V(x, y, 0).applyMatrix4(m)); tri(q[0], q[1], q[2], PANE[0]); tri(q[0], q[2], q[3], PANE[1]); }
  const glass = done();

  // ======== the wheel, about its hub: axle along x, two rims of felloes, eight spokes a side, paddles backed by a sole of boards ========
  start(); { const w2 = WHEEL_W/2, r0 = R-0.34, NP = PADDLES, x0 = hx+0.25-hubX, x1 = px+0.3-hubX;
    add(new THREE.CylinderGeometry(0.13, 0.13, x1-x0, 8), M4((x0+x1)/2, 0, 0, 0, 0, Math.PI/2), TIMBER); cyl(0.29, 0.29, WHEEL_W+0.14, 8, M4(0, 0, 0, 0, 0, Math.PI/2), TIMBER); for(const x of [-w2-0.02, w2+0.02]) cyl(0.31, 0.31, 0.06, 8, M4(x, 0, 0, 0, 0, Math.PI/2), IRON);
    for(const s of [-1, 1]){ const x = s*(w2-0.05), ch = 2*r0*Math.tan(Math.PI/NP)+0.05;
      for(let i=0;i<NP;i++){ const a = (i+0.5)/NP*Math.PI*2; box(0.09, 0.2, ch, M4(x, r0*Math.cos(a), r0*Math.sin(a), a), WOOD); box(0.03, 0.1, 0.16, M4(x+s*0.05, r0*Math.cos(a+Math.PI/NP), r0*Math.sin(a+Math.PI/NP), a+Math.PI/NP), IRON); }
      for(let i=0;i<8;i++){ const a = (i+0.25)/8*Math.PI*2, m = (0.26+r0)/2; box(0.085, r0-0.26, 0.12, M4(x, m*Math.cos(a), m*Math.sin(a), a), TIMBER); } }
    for(let i=0;i<NP;i++){ const a = i/NP*Math.PI*2, m = R-0.23; box(WHEEL_W+0.04, 0.46, 0.055, M4(0, m*Math.cos(a), m*Math.sin(a), a), rnd() < 0.3 ? SLIME : WET); const b = a+Math.PI/NP, r = r0-0.1; box(WHEEL_W-0.16, 0.035, 2*r*Math.tan(Math.PI/NP), M4(0, r*Math.cos(b), r*Math.sin(b), b), WET); } }
  const wheel = done();

  // ======== the door, from its hinge ========
  start(); for(let i=0;i<5;i++) box(dw/5-0.012, dh-0.18, 0.06, M4(dw/5*(i+0.5), 0.15+(dh-0.18)/2, 0), DOOR); for(const s of [-1, 1]) for(const y of [0.45, dh-0.4]){ box(dw-0.08, 0.13, 0.03, M4(dw/2, y, s*0.04), TIMBER); if(s > 0) box(0.6, 0.05, 0.015, M4(0.32, y, 0.062), IRON); } bar(V(0.12, 0.5, -0.045), V(dw-0.12, dh-0.45, -0.045), 0.1, 0.03, TIMBER); for(const s of [-1, 1]) box(0.05, 0.22, 0.06, M4(dw-0.14, 1.0, s*0.07), IRON);
  const door = done();

  // ======== the discarded millstone: leant back on the wall, its furrows showing, a piece broken off its edge, grass grown up round it ========
  start(); { const r = 0.62, th = 0.24, n = 24, B = on(M4(0, 0, 0.28, -0.4, 0, 0), M4(0, r, 0)), edge = Array.from({length:n}, (_, i) => r*(i >= 2 && i <= 5 ? [0.84, 0.66, 0.72, 0.9][i-2] : 1-rnd()*0.025)), A = i => (i%n)/n*Math.PI*2, p = (q, a, z) => V(q*Math.cos(a), q*Math.sin(a), z).applyMatrix4(B), out3 = (x, y, z) => V(x, y, z).transformDirection(B);
    for(let i=0;i<n;i++){ const a = A(i), b = A(i+1), c = (a+(b || Math.PI*2))/2, e0 = edge[i], e1 = edge[(i+1)%n], low = Math.sin(c) < -0.55, k = () => { const q = shade(one(GRIT), 0.92+rnd()*0.12); return low ? q.lerp(MOSS, 0.5) : q; };
      quad(p(0.1, a, 0), p(e0, a, 0), p(e1, b, 0), p(0.1, b, 0), k(), out3(0, 0, 1)); quad(p(0.1, a, -th), p(e0, a, -th), p(e1, b, -th), p(0.1, b, -th), k(), out3(0, 0, -1)); quad(p(e0, a, 0), p(e1, b, 0), p(e1, b, -th), p(e0, a, -th), shade(k(), 0.86), out3(Math.cos(c), Math.sin(c), 0)); quad(p(0.1, a, 0), p(0.1, b, 0), p(0.1, b, -th), p(0.1, a, -th), GROOVE[0], out3(-Math.cos(c), -Math.sin(c), 0)); }
    for(let i=0;i<8;i++){ const a = (i+0.5)/8*Math.PI*2; if(a > 0.3 && a < 1.5) continue; for(const [o, r0, r1] of [[0, 0.16, 0.57], [0.3, 0.34, 0.57]]){ const c = Math.cos(a+o), s = Math.sin(a+o), m = (r0+r1)/2, t = a+o+0.25; box(r1-r0, 0.028, 0.012, on(B, M4(c*m, s*m, 0.004, 0, 0, t)), GROOVE); } }
    stone({x:0.78, y:0.06, z:0.5, yaw:0.5, rz:0.15, sx:0.36, sy:0.18, sz:0.26, c:GRIT[0], sh:1}); stone({x:-0.62, y:0.04, z:0.42, yaw:1.2, sx:0.2, sy:0.13, sz:0.17});
    for(let i=0;i<26;i++){ const x = (rnd()-.5)*1.7, z = 0.34+rnd()*0.34-(Math.abs(x) > 0.6 ? 0.3*rnd() : 0), h = 0.14+rnd()*0.2; add(new THREE.ConeGeometry(0.03, h, 3), M4(x, h/2-0.02, z, (rnd()-.5)*0.6, rnd()*3, (rnd()-.5)*0.6), one(GRASS)); } }
  const millstone = done();

  // ======== the cart: two wheels, tipped down on its shafts, three sacks of flour aboard; its axle over the origin, shafts to +z ========
  start(); { const wr = 0.56, tilt = 0.228, B = on(M4(0, wr, 0), M4(0, 0, 0, tilt)), p = (a, b, c, x, y, z, set, rx, ry, rz) => box(a, b, c, on(B, M4(x, y, z, rx, ry, rz)), set), L = 1.9, BW = 1.06;
    for(let i=0;i<5;i++) p(BW/5-0.012, 0.045, L, -BW/2+BW/5*(i+0.5), 0.17, 0, WOOD); for(const z of [-0.8, 0, 0.8]) p(BW+0.06, 0.09, 0.1, 0, 0.1, z, TIMBER);
    for(const s of [-1, 1]){ p(0.09, 0.1, L+1.56, s*(BW/2-0.1), 0.06, 0.78, TIMBER); for(const y of [0.3, 0.5]) p(0.035, 0.16, L, s*(BW/2), y, 0, WOOD); for(const z of [-0.85, 0, 0.85]) p(0.06, 0.52, 0.07, s*(BW/2+0.04), 0.36, z, TIMBER); }
    for(const z of [-L/2, L/2]) for(const y of [0.3, 0.5]) if(z > 0 || y < 0.4) p(BW, 0.16, 0.035, 0, y, z, WOOD); p(BW-0.24, 0.07, 0.07, 0, 0.08, 1.5, TIMBER);
    box(1.52, 0.11, 0.11, M4(0, wr, 0), TIMBER);
    for(const s of [-1, 1]){ const X = s*0.69, n = 12, h = wr-0.05; cyl(0.11, 0.11, 0.2, 8, M4(X, wr, 0, 0, 0, Math.PI/2), TIMBER); for(let i=0;i<n;i++){ const a = (i+0.5)/n*Math.PI*2; box(0.075, 0.1, 2*h*Math.tan(Math.PI/n)+0.01, M4(X, wr+(h-0.01)*Math.cos(a), (h-0.01)*Math.sin(a), a), WOOD); box(0.08, 0.02, 2*wr*Math.tan(Math.PI/n), M4(X, wr+(wr-0.012)*Math.cos(a), (wr-0.012)*Math.sin(a), a), IRON); }
      for(let i=0;i<8;i++){ const a = (i+0.2)/8*Math.PI*2; box(0.045, h-0.14, 0.06, M4(X, wr+(h/2+0.04)*Math.cos(a), (h/2+0.04)*Math.sin(a), a), DOOR); } }
    const sack = (x, y, z, ry, lie) => { const m = on(B, M4(x, y, z, lie ? Math.PI/2-0.15 : -0.2, ry, 0)); add(new THREE.IcosahedronGeometry(0.5, 1), on(m, M4(0, 0, 0, 0, 0, 0, 0.5, 0.74, 0.4)), SACK); add(new THREE.CylinderGeometry(0.1, 0.05, 0.14, 6), on(m, M4(0, 0.4, 0)), SACK); add(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 6), on(m, M4(0, 0.34, 0)), ROPE); };
    sack(-0.25, 0.54, 0.62, 0.2); sack(0.24, 0.54, 0.6, -0.3); sack(0.05, 0.38, -0.05, 1.3, true); }
  const cart = done();

  // ======== white water where the paddles meet the stream: on the water, +z downstream ========
  start(); { const fr = mulberry(77); for(let i=0;i<26;i++){ const u = i/25, s = 0.1+0.16*(1-u)*fr()+0.05; add(new THREE.IcosahedronGeometry(s, 0), M4((fr()-0.5)*(WHEEL_W+0.35*u), 0.005, -0.35+u*2.3+(fr()-0.5)*0.3, fr()*0.3, fr()*3, 0, 1.3, 0.3, 1.7), FOAM); } }
  const foam = done();
  return STREAMMILL.cache = {mill, glass, wheel, door, foam, cart, millstone};
}
// a piece of bank and stream to stand the mill on: for looking at, not for the game
STREAMMILL.bankGeo = () => {
  const K = STREAMMILL; if(K.bank) return K.bank;
  const r = mulberry(31), S = a => a.map(col), GRASS = S(['#a9c069', '#a2ba63', '#b0c670']), MUD = S(['#8a7a58', '#80714f', '#94845f']), BEDC = S(['#6f6a58', '#777260']), WATER = S(['#5f9db0', '#67a5b7', '#5896aa']), SOIL = S(['#7a5f41', '#725839']), pos = [], cl = [];
  const tri = (a, b, c, k) => { pos.push(...a, ...b, ...c); for(let i=0;i<3;i++) cl.push(k.r, k.g, k.b); }, pick = s => s[(r()*s.length)|0];
  const xs = [-6.5, -5.5, -4.5, -3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.2, 2.75, 2.95, 3.4, 4.2, 5.2, 6.0, 6.5, 7.0, 7.6, 8.4], zs = Array.from({length:25}, (_, i) => -6.2+i*0.58), low = K.BED_Y-0.1, J = {};
  const H = (x, z) => { const q = x+','+z; if(J[q] !== undefined) return J[q]; const n = (r()-.5)*0.06, by = Math.abs(z) < 4.75; let y;
    if(x <= 5.3){ const a = by ? 2.8 : 1.7, b = by ? 2.94 : 3.3, t = Math.max(0, Math.min(1, (x-a)/(b-a))); y = -0.03-t*(-0.03-(low+0.25)); if(t > 0.05 && t < 0.95) y += n*3; } else { const t = Math.max(0, Math.min(1, (x-5.8)/1.7)); y = low+0.25+t*(1.95)+(t > 0 ? n*2 : 0); }
    return J[q] = y+(y < -0.5 ? n : 0); };
  for(let i=0;i<xs.length-1;i++) for(let j=0;j<zs.length-1;j++){ const p = (a, b) => [xs[a], H(xs[a], zs[b]), zs[b]], A = p(i, j), B = p(i, j+1), C = p(i+1, j+1), D = p(i+1, j); for(const t of [[A, B, C], [A, C, D]]){ const y = (t[0][1]+t[1][1]+t[2][1])/3, st = Math.max(t[0][1], t[1][1], t[2][1])-Math.min(t[0][1], t[1][1], t[2][1]); tri(...t, pick(y < K.WATER_Y-0.15 ? BEDC : st > 0.45 || y < K.WATER_Y+0.25 ? MUD : GRASS)); } }
  const side = (a, b, flip) => { const a0 = [a[0], -K.LIFT, a[2]], b0 = [b[0], -K.LIFT, b[2]], k = pick(SOIL); if(flip){ tri(a, b, b0, k); tri(a, b0, a0, k); } else { tri(a, b0, b, k); tri(a, a0, b0, k); } }, z0 = zs[0], z1 = zs[zs.length-1], x0 = xs[0], x1 = xs[xs.length-1];
  for(let i=0;i<xs.length-1;i++){ side([xs[i], H(xs[i], z1), z1], [xs[i+1], H(xs[i+1], z1), z1], false); side([xs[i], H(xs[i], z0), z0], [xs[i+1], H(xs[i+1], z0), z0], true); }
  for(let j=0;j<zs.length-1;j++){ side([x0, H(x0, zs[j]), zs[j]], [x0, H(x0, zs[j+1]), zs[j+1]], false); side([x1, H(x1, zs[j]), zs[j]], [x1, H(x1, zs[j+1]), zs[j+1]], true); }
  const wx = [2.4, 3.4, 4.3, 5.2, 6.0, 7.4], y = K.WATER_Y; for(let i=0;i<5;i++) for(let j=0;j<zs.length-1;j++){ const a = [wx[i], y, zs[j]], b = [wx[i], y, zs[j+1]], c = [wx[i+1], y, zs[j+1]], d = [wx[i+1], y, zs[j]], k = pick(WATER); tri(a, b, c, k); tri(a, c, d, k); }
  for(const [z, f] of [[z1, false], [z0, true]]) for(let i=0;i<xs.length-1;i++){ const a = [xs[i], H(xs[i], z), z], b = [xs[i+1], H(xs[i+1], z), z]; if(a[1] > y && b[1] > y) continue; const fx = (p, q) => p[1] <= y ? p[0] : q[0]+(p[0]-q[0])*(y-q[1])/(p[1]-q[1]), ax = fx(a, b), bx = fx(b, a), e = f ? -0.002 : 0.002, A = [ax, y, z+e], B = [bx, y, z+e], a1 = [ax, Math.min(y, a[1]), z+e], b1 = [bx, Math.min(y, b[1]), z+e], k = WATER[2]; if(f){ tri(A, B, b1, k); tri(A, b1, a1, k); } else { tri(A, b1, B, k); tri(A, a1, b1, k); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); g.computeVertexNormals(); g.userData.shared = true; return K.bank = g;
};
function buildStreamMill(seed, setting){
  const geo = streamMillGeos(), K = STREAMMILL, top = new THREE.Group(), g = setting === 'bank' ? new THREE.Group() : top, [hx, hy, hz] = K.HUB;
  const mk = (ge, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = m.receiveShadow = true; p.add(m); return m; }, sub = (x, y, z, ry) => { const q = new THREE.Group(); q.position.set(x, y, z); q.rotation.y = ry || 0; top.add(q); return q; };
  if(g !== top){ top.position.y = K.LIFT; g.add(top); mk(K.bankGeo(), top); }
  mk(geo.mill, top); const glass = mk(geo.glass, top);
  const wheel = sub(hx, hy, hz), door = sub(K.DOOR[0]-K.DOOR[1]/2, 0, K.HZ-0.03), foam = sub(hx, K.WATER_Y, hz), cart = sub(K.CART[0], 0, K.CART[1], K.CART[2]), millstone = sub(K.MILLSTONE[0], 0, K.MILLSTONE[1]-0.55, K.MILLSTONE[2]);
  mk(geo.wheel, wheel); mk(geo.door, door); mk(geo.foam, foam); mk(geo.cart, cart); mk(geo.millstone, millstone);
  wheel.rotation.x = mulberry((seed || 1)*7919+11)()*Math.PI*2;                // two mills don't turn in step
  return {g, wheel, door, foam, cart, millstone, glass, seed, current:0, open:0, flow:1, rate:0};
}
function poseStreamMill(m, pose, t, dt){
  // turning: the stream turns the wheel. working: the same, door open. still: the wheel runs down and stops. state: the game sets m.current (m/s, 0 stopped) and m.open (0 to 1). m.flow: +1 the stream runs to -z, -1 to +z
  const K = STREAMMILL, cur = pose === 'state' ? Math.max(0, m.current) : pose === 'still' ? 0 : K.CURRENT, open = pose === 'state' ? Math.max(0, Math.min(1, m.open)) : pose === 'working' ? 1 : 0, full = K.RIM*K.CURRENT/K.R;
  m.rate += (K.RIM*cur/K.R-m.rate)*Math.min(1, dt*0.7);                         // heavy: it takes a few seconds to spin up or run down
  const f = m.flow < 0 ? -1 : 1, k = Math.min(1, m.rate/full);
  m.wheel.rotation.x = (m.wheel.rotation.x+dt*m.rate*f)%(Math.PI*2);
  m.door.rotation.y = K.DOOR_OPEN*open;
  m.foam.visible = k > 0.08; m.foam.scale.set(1, 0.7+0.4*k+0.15*Math.sin(t*5.3), 0.5+0.5*k); m.foam.rotation.y = f > 0 ? Math.PI : 0;
}
