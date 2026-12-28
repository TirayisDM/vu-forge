// ===== MODEL: windmill =====
// A classic Dutch stage mill (stellingmolen): a brick base with a tarred foot and a door, a wooden stage (gallery) all round at 4.6 m, a tapering octagonal thatched smock, a boat-shaped thatched cap that turns to face the wind with a tail pole and winding wheel down to the stage, and four lattice sails 19 m across that turn counter-clockwise seen from the front.
// Size: stage 13.0 m (42.7 ft) across; brick base 8.6 m (28 ft) across; cap top 17.6 m (57.7 ft); hub 16.1 m (52.8 ft); sails 19.0 m (62.3 ft) across, tips 6.7 m (22 ft) above the ground at their lowest; 25.5 m (83.7 ft) to the top sail tip. Meshes: 6 (body, door, cap, sails, cloth, furled cloth; cloth and furled are never both shown). Triangles: about 3,300.
// Pivots: door (hinge at the left of the ground-floor door, rotation.y negative swings it out), cap (on the smock top at 15 m, rotation.y turns the cap, tail and sails to face the wind), sails (the hub, inside the fixed 10 degree tilted windshaft group m.shaft; rotation.z positive turns the sails the Dutch way).
// Poses: stopped, working, winding, joy, mourning. Extra groups: none.
const WINDMILL = {
  BASE_R:4.3, BASE_H:4.6, STAGE:4.6, STAGE_R:6.0,            // brick base vertex radius and height; stage deck top and apothem (its edge is 6.0 m from the axis)
  SMOCK:[3.85, 2.4], TOP:15.0,                                // smock vertex radius at the stage and at the top; the cap sits at TOP
  HUB:[0, 1.1, 3.3], TILT:0.17, R:9.5,                        // hub in cap space, windshaft tilt (rad), sail radius
  SPIN:1.25,                                                  // working sail speed, rad/s (12 turns a minute; tips at 12 m/s)
  DOOR:[1.1, 2.1],                                            // ground-floor door width and height
  // per variant: smock and cap cover, trim (stocks, door, cap frame), brick
  COVER:[['#8a7d5e', '#7f7356', '#948766', '#857858'], ['#93845f', '#887a57', '#9d8e68', '#8c7e5a'], ['#2f2c2a', '#353230', '#292624', '#3a3633']],
  TRIM:[['#3f6b4a', '#3a6244', '#46744f'], ['#8c3a2e', '#82352a', '#963f32'], ['#e8e4da', '#dedad0', '#f0ece2']],
  BRICK:[['#8a4a36', '#7d4331', '#95523c', '#83462f'], ['#94593f', '#8a523a', '#9d6046', '#8f553c'], ['#7a4232', '#6f3c2d', '#844837', '#743f2f']],
  cache:{}
};
function windmillGeos(v){
  const key = 'v'+v; if(WINDMILL.cache[key]) return WINDMILL.cache[key];
  const P = WINDMILL, S = a => a.map(col), rr = mulberry(7717+v*29);
  const COVER = S(P.COVER[v]), TRIM = S(P.TRIM[v]), BRICK = S(P.BRICK[v]), TAR = S(['#24211f', '#2a2624']), WHITE = S(['#ece8de', '#e4e0d6']), PANE = S(['#2b3238', '#323a41']);
  const WOOD = S(['#7a6349', '#6f5a42', '#856c50']), DKW = S(['#4e3e2e', '#47382a']), LATT = S(['#b19a76', '#a68f6c', '#bba480']), CLOTH = S(['#e9e1cc', '#e2d9c2', '#efe8d6']);
  const DARK = S(['#1e1a17']), IRON = S(['#3c3a38', '#45423f']), SACK = S(['#d9cfb4', '#cfc4a8']), DIRT = S(['#8a7558', '#806c51', '#937d5f']), STONE = S(['#b8b0a0', '#aea696']);
  const V = (x, y, z) => new THREE.Vector3(x, y, z), box = (a, b, c) => new THREE.BoxGeometry(a, b, c), cyl = (a, b, h, n, hs, open, ts, tl) => new THREE.CylinderGeometry(a, b, h, n, hs || 1, !!open, ts || 0, tl || Math.PI*2);
  const M4 = (x, y, z, rx, ry, rz, sx, sy, sz, ord) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0, ord || 'XYZ')), V(sx || 1, sy || 1, sz || 1));
  const merge = parts => {
    const pos = [], cl = [];
    for(const [g0, m, pick] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(m); const Q = g.attributes.position; const one = Array.isArray(pick) && pick.board ? pick[(rr()*pick.length)|0] : null;
      for(let i=0;i<Q.count;i+=3){
        const set = typeof pick === 'function' ? pick((Q.getX(i)+Q.getX(i+1)+Q.getX(i+2))/3, (Q.getY(i)+Q.getY(i+1)+Q.getY(i+2))/3, (Q.getZ(i)+Q.getZ(i+1)+Q.getZ(i+2))/3) : pick, c = one || set[(rr()*set.length)|0];
        for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); }
      }
      g.dispose(); if(g !== g0) g0.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    out.computeVertexNormals(); out.userData.shared = true; return out;
  };
  const brd = set => { const s = set.slice(); s.board = true; return s; };                  // one shade per piece
  const beam = (a, b, w, d, set) => { const dv = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dv.clone().normalize()), mid = a.clone().add(b).multiplyScalar(0.5);
    return [box(w, dv.length(), d || w), new THREE.Matrix4().compose(mid, q, V(1, 1, 1)), brd(set)]; };
  const {BASE_R, BASE_H, STAGE, STAGE_R, SMOCK, TOP, R} = P, C8 = Math.cos(Math.PI/8), OCT = Math.PI/8;
  const smockR = y => SMOCK[0]+(SMOCK[1]-SMOCK[0])*(y-STAGE)/(TOP-STAGE), slant = Math.atan((SMOCK[0]-SMOCK[1])*C8/(TOP-STAGE));
  // a flat piece on the octagon face that looks along angle phi (0 = +z, the front), its centre at height y, standing proud of the face by `out`
  const onFace = (phi, y, apo, tilt, dx, out) => new THREE.Matrix4().makeRotationY(phi).multiply(M4(dx || 0, y, apo+(out || 0), -tilt, 0, 0));
  const out = {};

  // ---- body: brick base, stage, smock, windows, stage door, sacks ----
  const B = [];
  B.push([cyl(BASE_R, BASE_R, BASE_H, 8, 8, false, OCT), M4(0, BASE_H/2, 0), (x, y, z) => y < 0.45 ? TAR : y > BASE_H-0.25 ? WHITE : BRICK]);   // tarred foot, brick, a white band under the stage
  const sm = TOP-STAGE+0.1;
  B.push([cyl(SMOCK[1], SMOCK[0], sm, 8, 12, true, OCT), M4(0, STAGE-0.1+sm/2, 0), COVER]);                                                     // the thatched (or boarded) smock
  B.push([cyl(SMOCK[0]+0.02, SMOCK[0]+0.1, 0.22, 8, 1, true, OCT), M4(0, STAGE+0.06, 0), COVER]);                                              // the thatch flares at its foot
  B.push([cyl(SMOCK[1]+0.08, SMOCK[1]+0.08, 0.3, 8, 1, false, OCT), M4(0, TOP-0.15, 0), brd(TRIM)]);                                            // the curb ring the cap turns on
  // stage: octagonal deck, struts down to the brick, railing with posts at the corners and mid-sides
  const SV = STAGE_R/C8;
  B.push([cyl(SV, SV, 0.16, 8, 1, false, OCT), M4(0, STAGE-0.08, 0), WOOD]);
  for(let i=0;i<8;i++){ const a = i*Math.PI/4, s = Math.sin(a), c = Math.cos(a);
    B.push(beam(V(s*(BASE_R*C8), 2.4, c*(BASE_R*C8)), V(s*(STAGE_R-0.4), STAGE-0.16, c*(STAGE_R-0.4)), 0.2, 0.2, DKW));                     // a strut under each side
    B.push(beam(V(s*(STAGE_R-0.25), STAGE-0.25, c*(STAGE_R-0.25)), V(s*(BASE_R*C8), STAGE-0.25, c*(BASE_R*C8)), 0.18, 0.18, DKW)); }           // and a joist above it
  const rail = []; for(let i=0;i<16;i++){ const a = OCT+i*Math.PI/8, r = i % 2 ? STAGE_R-0.1 : SV-0.12; rail.push(V(Math.sin(a+OCT)*r, 0, Math.cos(a+OCT)*r)); }
  for(let i=0;i<16;i++){ const p = rail[i], q = rail[(i+1)%16];
    B.push(beam(V(p.x, STAGE, p.z), V(p.x, STAGE+1.1, p.z), 0.11, 0.11, DKW));
    for(const h of [0.55, 1.05]) B.push(beam(V(p.x, STAGE+h, p.z), V(q.x, STAGE+h, q.z), 0.07, 0.09, WOOD)); }
  // windows: white frames with dark panes, on the smock faces and the brick base
  const win = (phi, y, apo, tilt, w, h) => { B.push([box(w+0.16, h+0.16, 0.06), onFace(phi, y, apo, tilt, 0, 0.02), WHITE], [box(w, h, 0.06), onFace(phi, y, apo, tilt, 0, 0.05), PANE], [box(0.06, h, 0.07), onFace(phi, y, apo, tilt, 0, 0.06), WHITE]); };
  for(const [phi, y] of [[Math.PI/2, 8.2], [-Math.PI/2, 8.2], [Math.PI, 7.4], [Math.PI*0.75, 10.8], [-Math.PI/4, 11.2], [Math.PI/4, 12.6]]) win(phi, y, smockR(y)*C8, slant, 0.6, 0.8);
  for(const phi of [Math.PI/2, -Math.PI/2, Math.PI]) { win(phi, 2.6, BASE_R*C8, 0, 0.7, 0.9); B.push([box(0.95, 0.14, 0.12), onFace(phi, 3.17, BASE_R*C8, 0, 0, 0.04), STONE]); }
  // stage door into the smock, at the front
  const sy = STAGE+1.25; B.push([box(1.1, 2.0, 0.06), onFace(0, sy, smockR(sy)*C8, slant, 0, 0.02), WHITE], [box(0.92, 1.88, 0.06), onFace(0, sy-0.02, smockR(sy)*C8, slant, 0, 0.05), brd(TRIM)]);
  // ground-floor doorway: a white frame, a stone step and a dark opening behind the door
  const ga = BASE_R*C8, [DW, DH] = P.DOOR;
  B.push([box(DW-0.04, DH-0.04, 0.02), M4(0, DH/2, ga+0.012), DARK], [box(0.12, DH+0.1, 0.1), M4(-DW/2-0.06, DH/2+0.05, ga+0.03), WHITE], [box(0.12, DH+0.1, 0.1), M4(DW/2+0.06, DH/2+0.05, ga+0.03), WHITE],
    [box(DW+0.36, 0.14, 0.12), M4(0, DH+0.1, ga+0.04), WHITE], [box(DW+0.5, 0.12, 0.5), M4(0, 0.06, ga+0.22), STONE]);
  // flour sacks by the door and a patch of worn ground in front
  for(const [x, z, ry] of [[1.35, ga+0.35, 0.3], [1.85, ga+0.25, -0.4], [1.6, ga+0.75, 1.2]]) B.push([new THREE.IcosahedronGeometry(0.3, 0), M4(x, 0.27, z, 0, ry, 0, 1.0, 1.0, 0.8), SACK]);
  { const g = new THREE.CircleGeometry(1, 10), p = g.attributes.position; for(let i=1;i<p.count;i++){ const k = 0.75+rr()*0.4; p.setXYZ(i, p.getX(i)*k, p.getY(i)*k, 0); }
    B.push([g, M4(0, 0.006, ga+1.3, -Math.PI/2, 0, 0, 1.8, 1.2, 1), DIRT]); }
  out.body = merge(B);

  // ---- ground-floor door: origin on its left hinge ----
  out.door = merge([[box(DW, DH, 0.06), M4(DW/2, DH/2, 0), brd(TRIM)], [box(DW-0.1, 0.1, 0.03), M4(DW/2, 0.5, 0.04), WHITE], [box(DW-0.1, 0.1, 0.03), M4(DW/2, 1.6, 0.04), WHITE],
    [box(0.08, 0.08, 0.05), M4(DW-0.15, 1.05, 0.05), IRON]]);

  // ---- cap: boat-shaped thatched hood on a timber frame, boarded gables, tail pole and winding wheel (cap space: origin on the smock top) ----
  const Cp = [], CL = 5.8, CR = 2.35;
  Cp.push([box(4.9, 0.34, CL+0.2), M4(0, 0.17, 0), brd(TRIM)]);                                                                                // cap frame
  Cp.push([cyl(CR, CR, CL, 10, 3, false, Math.PI/2, Math.PI), M4(0, 0.34, 0, Math.PI/2, 0, 0, 1, 1, 1.12), (x, y, z) => Math.abs(z) > CL/2-0.02 ? (y < 0.34+0.02 ? TRIM : WOOD) : COVER]);   // half-barrel hood, gables boarded
  Cp.push([box(0.3, 0.3, CL+0.6), M4(0, 0.34+CR*1.12, 0), COVER]);                                                                             // ridge
  Cp.push([box(1.0, 1.0, 0.2), M4(0, P.HUB[1], CL/2+0.08), brd(DKW)]);                                                                         // windshaft bearing on the front gable
  // tail pole and two braces down to the winding wheel, just outside the stage railing
  const TE = V(0, STAGE+1.35-TOP, -(STAGE_R/C8+0.3));
  Cp.push(beam(V(0, 0.6, -CL/2+0.2), TE, 0.26, 0.26, DKW));
  for(const s of [-1, 1]) Cp.push(beam(V(s*1.9, 0.15, -CL/2+0.4), V(0, TE.y+1.0, TE.z+0.2), 0.18, 0.18, DKW));
  Cp.push(beam(V(-1.9, 0.15, -CL/2+0.4), V(1.9, 0.15, -CL/2+0.4), 0.18, 0.18, DKW));
  Cp.push([new THREE.TorusGeometry(0.95, 0.07, 4, 12), M4(TE.x, TE.y, TE.z-0.25), DKW]);                                                     // winding wheel
  for(let i=0;i<4;i++) Cp.push([box(1.9, 0.07, 0.07), M4(TE.x, TE.y, TE.z-0.25, 0, 0, i*Math.PI/4), DKW]);
  out.cap = merge(Cp);

  // ---- sails: two stocks through the hub, four lattice frames (sail space: hub at origin, sails in the xy plane, +z faces the wind) ----
  const Sl = [], Cl = [], Fl = [], r0 = 1.8, len = R-r0, wid = 2.1, NB = 18;
  const tip = (x, y, z) => { const r = Math.hypot(x, y); return r > R-1.2 ? WHITE : r > R-1.6 ? TRIM : r > R-2.0 ? WHITE : TRIM; };
  Sl.push([box(0.32, 2*R+0.2, 0.3), M4(0, 0, 0), tip], [box(2*R+0.2, 0.32, 0.3), M4(0, 0, -0.32), tip]);                                     // the two stocks, one behind the other
  Sl.push([cyl(0.3, 0.3, 1.0, 8), M4(0, 0, -0.5, Math.PI/2, 0, 0), IRON], [box(0.62, 0.62, 0.8), M4(0, 0, -0.16), IRON]);                    // windshaft end and the iron head
  for(let k=0;k<4;k++){ const rot = new THREE.Matrix4().makeRotationZ(k*Math.PI/2), at = m => rot.clone().multiply(m), zf = (k % 2 ? -0.32 : 0)+0.21;
    // each sail points along +y before rotation; the lattice trails on +x (the sails turn counter-clockwise seen from the front), a narrow board leads on -x
    for(let i=0;i<NB;i++){ const y = r0+0.1+i*(len-0.2)/(NB-1); Sl.push([box(wid+0.55, 0.06, 0.06), at(M4(wid/2-0.3, y, zf)), LATT]); }
    Sl.push([box(0.09, len, 0.09), at(M4(wid, r0+len/2, zf)), brd(TRIM)], [box(0.06, len, 0.06), at(M4(wid/2+0.1, r0+len/2, zf)), LATT], [box(0.32, len*0.8, 0.04), at(M4(-0.45, r0+len*0.55, zf-0.02)), brd(WOOD)]);
    Cl.push([box(wid-0.25, len-0.1, 0.02), at(M4(wid/2+0.05, r0+len/2, zf-0.05)), CLOTH]);                                                    // sail cloth spread over the lattice
    Fl.push([cyl(0.13, 0.11, len-0.3, 6), at(M4(0.32, r0+len/2, zf-0.03)), CLOTH]);                                                           // furled: rolled and tied along the stock
  }
  out.sails = merge(Sl); out.cloth = merge(Cl); out.furled = merge(Fl);
  return P.cache[key] = out;
}
function buildWindmill(seed){
  const v = ((seed || 1)-1+300) % 3, geo = windmillGeos(v), P = WINDMILL, g = new THREE.Group();
  const mk = (ge, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
  mk(geo.body, g);
  const door = new THREE.Group(); door.position.set(-P.DOOR[0]/2, 0, P.BASE_R*Math.cos(Math.PI/8)+0.04); g.add(door); mk(geo.door, door);
  const cap = new THREE.Group(); cap.position.y = P.TOP; g.add(cap); mk(geo.cap, cap);
  const shaft = new THREE.Group(); shaft.position.set(P.HUB[0], P.HUB[1], P.HUB[2]); shaft.rotation.x = -P.TILT; cap.add(shaft);
  const sails = new THREE.Group(); shaft.add(sails); mk(geo.sails, sails);
  const cloth = mk(geo.cloth, sails), furled = mk(geo.furled, sails);
  sails.rotation.z = Math.PI/4; cloth.visible = false;
  return {g, door, cap, shaft, sails, cloth, furled, seed, variant:['thatched, green trim', 'thatched, red trim', 'tarred boards, white trim'][v], speed:0, open:0, yaw:0};
}
function poseWindmill(m, pose, t, dt){
  const P = WINDMILL, k = Math.min(1, dt*1.5);
  // sail rest positions (the sails are symmetric, so any quarter turn will do): stopped = St Andrew's cross (X), joy = the top sail just short of upright, mourning = just past it
  const rest = {stopped:Math.PI/4, winding:Math.PI/4, joy:-0.2, mourning:0.2}[pose];
  if(pose === 'working'){ m.speed += (P.SPIN-m.speed)*Math.min(1, dt*0.4); m.sails.rotation.z += m.speed*dt; }
  else { const q = Math.PI/2, a = m.sails.rotation.z, tgt = rest+Math.ceil((a-rest)/q)*q;      // run on to the next rest position ahead, never backwards
    m.speed += (Math.min(P.SPIN, (tgt-a)*0.9+0.04)-m.speed)*Math.min(1, dt*1.5);              // eases down from working speed, or creeps round from rest
    m.sails.rotation.z = a+Math.max(0, Math.min(tgt-a, m.speed*dt)); if(tgt-a < 1e-4) m.speed = 0; }
  m.sails.rotation.z %= Math.PI*2;
  m.cloth.visible = pose === 'working' || m.speed > 0.3; m.furled.visible = !m.cloth.visible;
  m.open += ((pose === 'working' ? 1 : 0)-m.open)*k; m.door.rotation.y = -1.6*m.open;          // the miller leaves the door open while milling
  if(pose === 'winding') m.yaw = Math.sin(t*0.25)*1.2;                                          // kit demo: the cap swings round slowly; the game sets m.yaw to face the wind
  m.cap.rotation.y += (m.yaw-m.cap.rotation.y)*Math.min(1, dt*0.8);
}
