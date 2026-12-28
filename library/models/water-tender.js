// ===== MODEL: waterTender =====
// The Water Tender: carries water by the bucket to the bonfire, the gardens and the horse paddock, and leads the horse of the water wagon. Human (the game's villager), Unt'gar, Unt'garoth or Ny'ook, each with a blue oilcloth apron and a touch of water blue. Size: human 1.8 m (5.9 ft), Unt'gar 1.22 to 1.52 m (4 to 5 ft), Unt'garoth 2.13 to 3.05 m (7 to 10 ft), Ny'ook 0.91 to 1.22 m (3 to 4 ft).
// Needs bucket.js, untgar.js, untgaroth.js, nyook.js and tender.js pasted before it: it reuses their geometry. Meshes drawn: 11 or 12, 2 or 3 more for the bucket, and one or two for a box, rope or falling water. Triangles: human about 600, Unt'gar and Unt'garoth about 2,000, Ny'ook about 900; the bucket adds up to 1,620.
// Pivots: pv (whole body, at the feet), torso (waist: bend, twist), head (base of neck), arms[0..1] (L, R shoulders), fore[0..1] (elbows), legs[0..1] (hips), shins[0..1] (knees), apron (skirt, follows the knees by itself), pail (the bucket), step (a box the small ones stand on at the well or pump), rope (lead rope).
// Poses: stand, walk, carry, crank, pump, dip, tap, pour, setdown, lead, wait, call, dead. Extra groups: none.
const WATERTENDER = {
  SPECIES:['human', 'untgar', 'untgaroth', 'nyook'],
  // the first three stand on the bonfire Tender's rig. The Ny'ook's, in the same terms (see TENDER.RIG). d: how far off they work, before the figure is scaled
  NYOOK:{u:0.55, hip:0.5, knee:0.23, sh:[0.11, 0.265, -0.005], arm:0.168, thigh:0.035, sole:[-0.035, 0.095, 0.031], legX:0.05, waist:0, head:[0, 0.315, 0.01], lie:0.1},
  D:{human:0.46, untgar:0.42, untgaroth:0.56, nyook:0.31},
  GAIT:{walk:[0.35, 0.95], carry:[0.27, 0.9], lead:[0.32, 0.9]}, QUICK:{human:1, untgar:1.25, untgaroth:0.85, nyook:1.7},         // hip swing (rad), strides per second, and how much quicker the short-legged ones step
  // jobs: seconds for one round, and the moments (0 to 1) the water moves. m.phase is where the figure is in it
  WORK:{crank:{cycle:3.33}, pump:{cycle:1.8}, dip:{cycle:3, fill:0.45}, tap:{cycle:4, open:0.14, shut:0.82}, pour:{cycle:3, start:0.36, end:0.72}, setdown:{cycle:2.4, down:0.5}, call:{cycle:3}},
  // where each job happens, in real metres: heights above the ground. Set m.at.<name> to change one
  AT:{crank:1.55, throw:0.22, grip:1.22, stroke:0.27, rim:0.5, water:0, step:0.52, tap:1.165},
  cache:{}
};
function waterTenderGeos(species, look){
  const key = species+'_'+look.join('_'); if(WATERTENDER.cache[key]) return WATERTENDER.cache[key];
  const S = a => a.map(col), rr = mulberry(4409+look.reduce((a, b, i) => a+b*(i*13+5), 0)), OIL = S(['#3c6474', '#355a69', '#446e7f']), BLUE = S(['#3f93a3', '#378796', '#4a9fae']), STRAP = S(['#4a3423', '#402c1d']), CUFF = S(['#6a4a30', '#5e4129']), WATER = S(['#6fa3b5', '#86b6c6', '#5b8ea1', '#a5ccd8']), WOOD = S(['#8a6a45', '#7d5f3d', '#96744c']), ROPE = S(['#b09a6c', '#a38d60']);
  const SOOT = S(['#3b322c', '#352d28', '#433932', '#2b231e']), EMBER = S(['#b5442a', '#a63c25', '#c04e30']), near = (c, set) => set.some(l => Math.abs(l.r-c.r)+Math.abs(l.g-c.g)+Math.abs(l.b-c.b) < 0.003), any = a => a[(rr()*a.length)|0];
  const V = (x, y, z) => new THREE.Vector3(x, y, z), M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(V(x || 0, y || 0, z || 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), V(sx || 1, sy || 1, sz || 1));
  const finish = (pos, cl) => { const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); out.computeVertexNormals(); out.userData.shared = true; return out; };
  const merge = (parts, base) => { const pos = base ? Array.from(base.attributes.position.array) : [], cl = base ? Array.from(base.attributes.color.array) : [];
    for(const [g0, m, set] of parts){ const g = g0.index ? g0.toNonIndexed() : g0; if(m) g.applyMatrix4(m); const Q = g.attributes.position; for(let i=0;i<Q.count;i+=3){ const c = any(set); for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); } } g.dispose(); if(g !== g0) g0.dispose(); }
    return finish(pos, cl); };
  // filter: a finished geometry with triangles dropped or repainted. f(colour, index) returns false to drop, a colour to repaint, true to keep; dy moves the origin
  const filter = (ge, f, dy) => { const P = ge.attributes.position.array, C = ge.attributes.color.array, pos = [], cl = []; for(let i=0;i<P.length;i+=9){ const c = new THREE.Color(C[i], C[i+1], C[i+2]), r = f(c, i/9); if(r === false) continue; const q = r === true ? c : r; for(let k=0;k<3;k++){ pos.push(P[i+k*3], P[i+k*3+1]+(dy || 0), P[i+k*3+2]); cl.push(q.r, q.g, q.b); } } return finish(pos, cl); };
  const box = (a, b, c) => new THREE.BoxGeometry(a, b, c), cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n), out = {};
  if(species === 'nyook'){
    // ---- a Ny'ook from nyook.js in their own bright clothes, knees added, with a small oilcloth apron and scarf ----
    const G = nyookGeos(...look);
    out.torso = merge([[box(0.12, 0.16, 0.012), M4(0, 0.155, 0.068), OIL], [box(0.016, 0.1, 0.01), M4(0.05, 0.25, 0.058, -0.3), STRAP], [box(0.016, 0.1, 0.01), M4(-0.05, 0.25, 0.058, -0.3), STRAP], [cyl(0.04, 0.065, 0.04, 7), M4(0, 0.29, 0.004), BLUE], [new THREE.ConeGeometry(0.04, 0.07, 4), M4(0, 0.25, 0.072, Math.PI-0.12, 0, 0, 1, 1, 0.3), BLUE]], G.torso);
    out.head = G.head; out.arm = [G.arm, G.arm]; out.fore = [G.fore, G.fore]; out.thigh = filter(G.leg, (c, i) => i < 12); out.shin = filter(G.leg, (c, i) => i >= 12, WATERTENDER.NYOOK.knee);   // the first 12 triangles are the trousers above the knee
    out.apron = merge([[box(0.16, 0.2, 0.012), M4(0, -0.1, 0), OIL], [box(0.17, 0.018, 0.016), M4(0, -0.006, 0.001), STRAP]]); out.apronAt = [0, 0.055, 0.075];
  } else {
    // ---- the bonfire Tender's body, its soot-black leather turned to blue oilcloth and its ember red to water blue ----
    const G = tenderGeos(species, look), gar = species === 'untgar', dye = set => c => near(c, EMBER) ? any(BLUE) : near(c, SOOT) ? any(set) : true;
    out.torso = filter(G.torso, dye(gar ? CUFF : OIL)); out.head = filter(G.head, dye(CUFF)); if(G.hips) out.hips = filter(G.hips, dye(CUFF));
    if(gar) out.torso = merge([[box(0.25, 0.27, 0.02), M4(0, 0.2, 0.235, 0.05), OIL]], out.torso);
    out.arm = G.arm.map(a => filter(a, dye(CUFF))); out.fore = G.fore.map(a => filter(a, dye(CUFF))); out.thigh = filter(G.thigh, dye(CUFF)); out.shin = filter(G.shin, dye(CUFF)); out.apron = filter(G.apron, dye(OIL)); out.apronAt = G.apronAt;
  }
  if(!WATERTENDER.cache.props){
    const T = WATERTENDER.cache.props = {}, step = []; for(let i=0;i<4;i++) step.push([box(0.6, 0.025, 0.115), M4(0, 0.9875, -0.18+i*0.12), WOOD]); for(const x of [0.27, -0.27]) step.push([box(0.04, 0.975, 0.44), M4(x, 0.4875, 0), WOOD]); step.push([box(0.5, 0.2, 0.03), M4(0, 0.86, 0.2), WOOD], [box(0.5, 0.2, 0.03), M4(0, 0.86, -0.2), WOOD]);
    T.step = merge(step);                                                       // a box 1 m tall, squashed to the height that is needed
    T.stream = merge([[cyl(0.045, 0.03, 1, 6), M4(0, -0.5, 0), WATER]]);        // water falling from the lip, 1 m long, stretched to fit
    const dr = []; for(let i=0;i<16;i++) dr.push([new THREE.TetrahedronGeometry(0.018*(0.6+rr())), M4((rr()-0.5)*0.36, rr()*0.14, (rr()-0.5)*0.3, rr()*6, rr()*6), WATER]); T.drops = merge(dr);
    T.rope = merge([[cyl(0.011, 0.011, 1, 5), M4(0, 0.5, 0), ROPE]]);           // from the origin up +y, 1 m, stretched to fit
  }
  out.props = WATERTENDER.cache.props; return WATERTENDER.cache[key] = out;
}
function buildWaterTender(seed, species, height){
  const W = WATERTENDER; species = W.SPECIES.includes(species) ? species : 'human'; seed = seed === undefined ? 1 : seed;
  const rnd = mulberry((seed || 1)*6143+71), R = species === 'nyook' ? W.NYOOK : TENDER.RIG[species], O = () => new THREE.Group(), r = [rnd(), rnd(), rnd(), rnd(), rnd(), rnd(), rnd()], n = (i, k) => (r[i]*k)|0; let look, base, shx = R.sh[0], variant;
  if(species === 'human'){ look = [seed === 1 ? 2 : n(0, 3)]; base = 1.8; height = height || 1.8; variant = ['brown', 'grey', 'red'][look[0]]+' hair and beard'; }
  else if(species === 'untgar'){ const wo = r[3] < 0.5 ? 1 : 0; look = [[0, 1, 1, 2, 3, 3, 4][n(0, 7)], [0, 0, 1, 2, 2, 5, 5][n(1, 7)], n(2, 2), wo]; base = UNTGAR.BASE; height = height || 1.22+r[4]*0.3; if(wo) shx = 0.285; variant = (wo ? 'woman' : 'man')+', '+UNTGAR.SKINS[look[0]]+' skin, '+UNTGAR.HAIRS[look[1]]+' hair'; }
  else if(species === 'untgaroth'){ look = [n(0, 4), n(1, 3), n(2, 3), n(3, 3), r[4] < 0.45 ? 1 : 0, r[5] < 0.5 ? 1 : 0]; base = UNTGAROTH.BASE; height = height || 2.13+r[6]*0.92; variant = ['ashen grey', 'earth brown', 'icy blue', 'slate'][look[0]]+' skin, '+['black', 'brown', 'grey'][look[1]]+' hair'; }
  else { const c = n(3, 5); look = [n(0, 4), n(1, 4), n(2, 3), c, (c+1+n(4, 4))%5, n(5, 3)]; base = NYOOK.BASE; height = height || 0.91+r[6]*0.31; variant = ['light tan', 'golden tan', 'warm brown', 'rich brown'][look[0]]+' skin, '+['saffron', 'teal', 'crimson', 'green', 'violet'][c]+' tunic'; }
  const geo = waterTenderGeos(species, look), T = geo.props, sc = height/base, g = O(), pv = O(), torso = O(), head = O(), apron = O(), mk = (ge, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; p.add(m); return m; };
  g.scale.setScalar(sc); g.add(pv); torso.position.y = R.hip+R.waist; torso.rotation.order = 'YXZ'; mk(geo.torso, torso); pv.add(torso); if(geo.hips) mk(geo.hips, pv).position.y = R.hip;
  head.position.set(...R.head); head.rotation.order = 'YXZ'; mk(geo.head, head); if(species === 'untgar') head.scale.setScalar(1.08); torso.add(head); apron.position.set(geo.apronAt[0], R.hip+geo.apronAt[1], geo.apronAt[2]); mk(geo.apron, apron); pv.add(apron);
  const arms = [], fore = [], legs = [], shins = [];
  [1, -1].forEach((s, i) => { const a = O(), f = O(); a.rotation.order = 'YXZ'; a.position.set(s*shx, R.sh[1], R.sh[2]); mk(geo.arm[i], a); f.position.y = -R.arm; mk(geo.fore[i], f); a.add(f); torso.add(a); arms.push(a); fore.push(f);
    const l = O(), k = O(); l.position.set(s*R.legX, R.hip, 0); mk(geo.thigh, l); k.position.y = -R.knee; mk(geo.shin, k); l.add(k); pv.add(l); legs.push(l); shins.push(k); });
  // the bucket and everything else out in the world keep their real size: they hang in 'real', whose units are metres and whose floor is the ground
  const real = O(); real.scale.setScalar(1/sc); g.add(real); const pail = buildBucket(seed); real.add(pail.g); const prop = ge => { const o = O(); mk(ge, o); o.visible = false; real.add(o); return o; }, step = prop(T.step), stream = prop(T.stream), drops = prop(T.drops), rope = prop(T.rope);
  const m = {g, pv, torso, head, apron, arms, fore, legs, shins, real, pail, step, stream, drops, rope, geo, rig:R, seed, species, height, scale:sc, variant, phase:0, once:false,
    at:Object.assign({}, W.AT), reach:W.D[species]*sc, crankReach:W.D[species]*sc*0.82, crankSide:shx*sc*0.85,                          // reach: how far in front of the figure's origin the work is, m (crank handle, bucket on its step, trough rim, water's edge, spot where the bucket is set down); crankReach: the same for the well's crank, whose axle is crankSide to the right of the middle
    crank:null, grip:null, bit:null, hook:null,                                            // optional: the windlass angle to follow; the pump grip's height to follow (m); the ring to tie the lead rope to (an Object3D); the wagon hook the bucket hangs on while leading (an Object3D)
    k:{ph:0, amt:0, sw:0.3, hz:1, dead:0, clk:0, pose:null, v:null, shx}};
  m.speed = p => { const q = W.GAIT[p]; return q ? 4*R.hip*Math.sin(q[0])*q[1]*W.QUICK[species]*sc : 0; }; return m;
}
function poseWaterTender(m, pose, t, dt){
  const W = WATERTENDER, R = m.rig, k = m.k, sc = m.scale, u = R.u, PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), A = m.at, d = m.reach, B = m.pail, vis = o => o.visible = true;
  if(k.pose !== pose){ k.clk = 0; k.pose = pose; } else k.clk += dt;
  const job = W.WORK[pose], f = m.phase = job ? (m.once ? Math.min(0.999, k.clk/job.cycle) : (k.clk % job.cycle)/job.cycle) : 0, ease = x => { x = Math.max(0, Math.min(1, x)); return x*x*(3-2*x); };
  const keys = K => { let i = 0; while(i < K.length-2 && f > K[i+1][0]) i++; const a = K[i], b = K[i+1], q = ease((f-a[0])/(b[0]-a[0])); return a.slice(1).map((v, j) => v+(b[j+1]-v)*q); };
  const gait = W.GAIT[pose]; k.amt += ((gait ? 1 : 0)-k.amt)*Math.min(1, dt*6); if(gait){ k.sw = gait[0]; k.hz = gait[1]*W.QUICK[m.species]; } k.ph += dt*k.hz*PI*2*k.amt;
  const s1 = Math.sin(k.ph), c1 = Math.cos(k.ph), G = k.sw*k.amt, br = Math.sin(t*1.2); k.dead = pose === 'dead' ? Math.min(1, k.dead+dt/0.8) : Math.max(0, k.dead-dt*1.5); const fall = k.dead*k.dead, wide = m.species === 'untgar' || m.species === 'untgaroth';
  // body: bend, twist, lean; head: hx, hy; arms: a (x swing, z out), f elbow; legs: h thigh, n knee; up: height of the box underfoot
  const w = {bend:0.03, twist:s1*0.07*k.amt, sway:0, hx:0, hy:gait ? 0 : Math.sin(t*0.45)*0.3, aLx:-0.8*G*s1+0.03, aLz:wide ? 0.2 : 0.09, fL:-0.2, aRx:0.8*G*s1+0.03, aRz:wide ? -0.2 : -0.09, fR:-0.2, hL:G*s1, nL:0.9*G*Math.max(0, -c1)+0.02, hR:-G*s1, nR:0.9*G*Math.max(0, c1)+0.02, spread:wide ? 0.065 : 0.03, up:0};
  const stance = dn => Object.assign(w, {hL:-0.25-dn, nL:0.25+dn*1.7, hR:0.16-dn*0.75, nR:0.1+dn*1.5, spread:wide ? 0.13 : 0.1});
  const hips = (hL, nL, hR, nR, sp) => { const low = (h, n) => { const a = h+n, L = R.hip-R.knee, y = -R.knee*Math.cos(h)-L*Math.cos(a); return Math.min(y-R.sole[0]*Math.sin(a), y-R.sole[1]*Math.sin(a))*Math.cos(sp)-R.sole[2]*Math.sin(sp); }; return -Math.min(low(hL, nL), low(hR, nR)); };       // hip height with the lower foot on the ground
  // hands: where each fist goes, in real metres in the figure's own frame (y above the ground); pole: how far the elbows swing out
  let hand = [null, null], pole = [0.5, 0.5], rate = 10, crouch = false;
  // the bucket: at (x, y, z), tipped forward by tip; bail: 'up', 'down' or 'hand' (held up by a fist); full; where: 'real', 'hook'
  const b = {x:0, y:0, z:0, tip:0, yaw:0, bail:0, full:true, hook:false}, H = 0.405, sides = () => { const e = new THREE.Euler(b.tip, 0, 0); return [0.165, -0.165].map(x => V(x, 0.16, 0).applyEuler(e).add(V(b.x, b.y, b.z))); };
  const hang = (full, side) => { const s = side || -1, x = s*(R.sh[0]*sc+Math.max(0.07*u*sc, 0.23-R.sh[0]*sc)), y = Math.max(H+0.06, (R.hip+R.sh[1]-R.arm*1.88)*sc); Object.assign(b, {x, y:y-H, z:0.05*u*sc, yaw:PI/2, tip:0.05*s1*k.amt, full}); hand[s < 0 ? 1 : 0] = V(x, y, b.z); };      // hanging from the right fist, clear of the ground
  const box = (y, z) => { const n = y-(R.hip+R.sh[1]+Math.sqrt(Math.max(0.01*u, Math.pow(R.arm*1.93, 2)-z*z/sc/sc)))*sc; return n < 0.03 ? 0 : Math.max(0.12, n+0.03); };       // how high a box they need underfoot to reach something y up and z away
  const spot = m.height < 1.25 ? 0.24 : 0.34, beside = full => Object.assign(b, {x:-(R.sh[0]*sc+spot*0.7+0.06), y:0, z:0.12, yaw:0.5, bail:2.2, full});            // standing on the ground at the right foot
  if(pose === 'stand'){ hang(false); w.aLx += br*0.03; }
  if(pose === 'walk') hang(false);
  if(pose === 'carry'){ hang(true); w.sway = -0.07; w.aLz += 0.3; w.aLx *= 0.5; w.bend = 0.05; }
  if(pose === 'crank'){
    // the right fist on the crank handle, going round with it; the small ones stand on a box
    const a = m.crank === null ? -t*3.53 : m.crank, y = A.crank+A.throw*Math.cos(a), x = A.throw*Math.sin(a), dc = m.crankReach; w.up = box(A.crank+A.throw, dc);
    hand[1] = V(x-m.crankSide, y, dc); pole[1] = 0.9; w.aLx = -0.35; w.fL = -0.7; stance(0.05); w.twist = x*0.5; w.sway = -x*0.35/sc; rate = 24; crouch = true; w.hy = 0; w.hx = -0.05; beside(false); b.z = -0.15;
  }
  if(pose === 'pump'){
    // both hands on the filling station's T-bar, up and down, putting the back into the down stroke; the small ones stand on a box
    const y = m.grip === null ? A.grip+A.stroke*Math.cos(f*2*PI) : m.grip; w.up = box(A.grip+A.stroke, d); const h = Math.min(0.17, 0.2*sc); hand = [V(h, y, d), V(-h, y, d)]; stance(0.05); w.hy = 0; w.hx = 0.05; crouch = true; rate = 24; if(m.hook){ b.hook = true; b.full = false; } else { beside(false); b.z = -0.15; }
  }
  if(pose === 'dip'){
    // lean out, tip the bucket under the surface, let it fill, draw it back up full
    let up; [up, b.tip, b.z] = keys([[0, 0.75, 0, 0.8], [0.22, 0.12, 0.9, 1.05], [0.36, 0, 1.25, 1.1], [0.5, 0, 0.7, 1.08], [0.72, 0.8, 0.0, 0.8], [0.9, 0.8, 0, 0.8], [1, 0.75, 0, 0.8]]); b.y = A.water+0.03+0.16*Math.sin(Math.min(PI/2, b.tip))+up*R.hip*sc*0.75; b.z *= d+0.08; b.full = f > job.fill && f < 0.95; b.bail = -1.9; hand = sides(); stance(0.1); crouch = true; rate = 14; w.hy = 0;
  }
  if(pose === 'tap'){
    // the bucket stands on the wagon's step; one hand on the tap, the other steadying the rim
    Object.assign(b, {x:0, y:A.step, z:d, bail:2.2, full:f > 0.6}); const on = ease((f-job.open+0.08)/0.08)*ease((job.shut+0.08-f)/0.08); hand = [V(0.15, A.step+0.3, d-0.02), V(-0.05-0.03*on, A.tap, d-0.08)]; w.up = box(A.tap, d-0.08); stance(0.05); crouch = true; w.hy = 0; w.hx = 0.2;
  }
  if(pose === 'pour'){
    // up to the rim, over it, and hold while it empties
    let up; [up, b.tip] = keys([[0, 0.14, 0], [0.2, 0.3, 0], [0.38, 0.3, 1.6], [0.7, 0.32, 2.15], [0.86, 0.3, 0.3], [1, 0.14, 0]]); b.y = A.rim+up; b.z = d-0.1; b.full = f < job.start+0.06; b.bail = -1.9; b.x = 0; hand = sides(); w.up = box(A.rim+0.42, d-0.05); stance(0.08); crouch = true; rate = 14; w.hy = 0; w.hx = 0.15;
    if(f > job.start && f < job.end){ const lip = V(0, 0.3, 0.16).applyEuler(new THREE.Euler(b.tip, 0, 0)).add(V(b.x, b.y, b.z)), len = Math.max(0.05, lip.y-A.rim+0.14), q = ease((f-job.start)/0.05)*ease((job.end-f)/0.12); vis(m.stream); m.stream.position.copy(lip); m.stream.scale.set(0.35+0.9*q, len, 0.35+0.7*q); m.stream.rotation.x = -0.12; vis(m.drops); m.drops.position.set(lip.x, A.rim-0.06+0.03*Math.sin(t*40), lip.z+0.05); m.drops.rotation.y = Math.floor(t*14)*1.3; } else m.stream.visible = m.drops.visible = false;
  } else m.stream.visible = m.drops.visible = false;
  if(pose === 'setdown'){
    // from hanging at the side to standing on the ground in front, then the hand lets go
    const dn = ease(f/job.down), off = ease((f-0.6)/0.3), hx = -(R.sh[0]*sc+0.1), hy = Math.max(H+0.06, (R.hip+R.sh[1]-R.arm*1.88)*sc); Object.assign(b, {x:hx+(-0.05-hx)*dn, y:(hy-H)*(1-dn), z:0.05*u*sc+(d-0.05)*dn, yaw:PI/2*(1-dn), bail:f > 0.62 ? 2.2*ease((f-0.62)/0.15) : 0, full:true});
    if(f < 0.62) hand[1] = V(b.x, b.y+H, b.z); stance(0.02+0.1*dn*(1-off)); crouch = f < 0.62; rate = 12; w.hy = 0; w.hx = 0.25*(1-off);
  }
  if(pose === 'lead'){ b.hook = true; b.full = false; hand[1] = V(0, 0, 0); pole[1] = 0.8; }       // the right hand is placed below, once the body stands
  if(pose === 'wait'){ beside(true); const s = [1, -1].map(i => V(i*(R.legX+0.09*u+(wide ? 0.1*u : 0))*sc, (R.hip+0.1*u)*sc, 0.04*u*sc)); hand = s; pole = [1.75, 1.75]; w.hL = -0.12; w.nL = 0.2; w.hR = 0.03; w.nR = 0.0; w.spread = wide ? 0.12 : 0.09; w.sway = -0.03; w.hy = Math.sin(t*0.5)*0.55; w.hx = -0.05; if(m.hook){ b.hook = true; b.full = false; } }
  if(pose === 'call'){ beside(false); w.aRx = -2.75; w.aRz = -0.25+0.38*Math.sin(t*6.5); w.fR = -0.25; w.aLx = 0; w.hx = -0.22; w.hy = 0; w.bend = -0.05; w.twist = 0.1*Math.sin(t*1.3); rate = 14; stance(0); hand[0] = V(0.09*u*sc, (R.hip+R.head[1]+(m.species === 'untgaroth' ? 0.2 : 0.11)*u)*sc, (m.species === 'nyook' ? 0.2 : 0.26)*u*sc); pole[0] = 0.8; }
  if(pose === 'dead'){ Object.assign(w, {bend:0, twist:0, hx:0.05, hy:0.5, aLx:-0.05, aLz:1.1, aRx:-0.05, aRz:-1.2, fL:-0.25, fR:-0.15, hL:0, hR:0, nL:0, nR:0, spread:0.13}); Object.assign(b, {x:-(R.sh[0]*sc+0.45), y:0.16, z:0.25, tip:PI/2-0.06, bail:2.2, full:false, yaw:0}); }
  // ---- bend and sink just as far as the hands need ----
  if(crouch){ const P = hand.map((p, i) => p && p.clone().multiplyScalar(1/sc)), L = R.arm*1.93, h0 = [w.hL, w.nL, w.hR, w.nR], b0 = w.bend; let q = -0.12;
    for(;q<1.3;q+=0.02){ const dn = Math.max(0, q)*1.15, bd = b0+q*1.05, y = hips(h0[0]-dn, h0[1]+dn*1.7, h0[2]-dn*0.75, h0[3]+dn*1.5, w.spread)+w.up/sc; if(P.every((p, i) => !p || Math.hypot(p.x-(i ? -1 : 1)*k.shx, p.y-(y+R.waist+R.sh[1]*Math.cos(bd)-R.sh[2]*Math.sin(bd)), p.z-(R.sh[1]*Math.sin(bd)+R.sh[2]*Math.cos(bd))) < L)) break; }
    const dn = Math.max(0, q)*1.15; w.bend = b0+q*1.05; w.hL -= dn; w.nL += dn*1.7; w.hR -= dn*0.75; w.nR += dn*1.5; }
  // ---- ease toward it ----
  const e = Math.min(1, dt*rate); if(!k.v) k.v = Object.assign({ikL:0, ikR:0, pL:0.5, pR:0.5}, w); const v = k.v; w.pL = pole[0]; w.pR = pole[1]; for(const n in w) v[n] += (w[n]-v[n])*(n === 'up' ? 1 : e);
  ['ikL', 'ikR'].forEach((n, i) => { v[n] += ((hand[i] ? 1 : 0)-v[n])*Math.min(1, e*1.4); if(v[n] > 0.97) v[n] = 1; });
  m.torso.rotation.set(v.bend, v.twist, v.sway); m.head.rotation.set(v.hx-v.bend*0.5, v.hy, 0); m.arms.forEach((a, i) => a.position.set((i ? -1 : 1)*k.shx, R.sh[1], R.sh[2])); m.arms[0].rotation.set(v.aLx, 0, v.aLz); m.arms[1].rotation.set(v.aRx, 0, v.aRz); m.fore[0].rotation.x = v.fL; m.fore[1].rotation.x = v.fR;
  [[v.hL, v.nL, 1], [v.hR, v.nR, -1]].forEach(([h, n, s], i) => { m.legs[i].rotation.set(h, 0, s*v.spread); m.shins[i].rotation.x = n; });
  m.pv.rotation.x = -PI/2*fall; m.pv.position.y = (hips(v.hL, v.nL, v.hR, v.nR, Math.abs(v.spread))-R.hip+v.up/sc)*(1-fall)+R.lie*fall;
  const lift = Math.min(v.hL, v.hR, 0); m.apron.rotation.x = Math.min(-0.04, lift*0.95-0.02);
  m.step.visible = v.up > 0.05; m.step.scale.set(Math.max(0.75, sc), Math.max(0.05, v.up), 1);
  // ---- the bucket ----
  const onHook = b.hook && m.hook, home = onHook ? m.hook : m.real, P = B.g; if(P.parent !== home) home.add(P); P.visible = !b.hook || !!onHook; B.water.visible = b.full; B.handle.rotation.x = onHook ? 0 : b.bail; if(onHook){ P.position.set(0, -H+0.01, 0); P.rotation.set(0, PI/2, 0); } else { P.position.set(b.x, b.y, b.z); P.rotation.set(b.yaw ? 0 : b.tip, b.yaw, b.yaw ? b.tip : 0, 'YXZ'); }
  // ---- leading: the right fist holds the rope, which runs to the horse's bit ----
  m.torso.updateMatrix(); const inv = m.torso.matrix.clone().invert(), toBody = p => p.clone().multiplyScalar(1/sc).sub(m.pv.position);
  if(pose === 'lead'){ let to; if(m.bit){ m.real.updateWorldMatrix(true, false); m.bit.updateWorldMatrix(true, false); to = m.real.worldToLocal(V(0, 0, 0).setFromMatrixPosition(m.bit.matrixWorld)); } else to = V(-0.7, 1.35, 0.35);
    const sh = V(-k.shx, R.hip+R.sh[1], 0).multiplyScalar(sc), away = to.clone().sub(sh), l = R.arm*sc*1.25; away.y -= 0.15; hand[1] = sh.add(away.normalize().multiplyScalar(l)); hand[1].y = Math.max(hand[1].y-0.12*sc, 0.3*sc); const line = to.clone().sub(hand[1]); vis(m.rope); m.rope.position.copy(hand[1]); m.rope.scale.set(1, line.length(), 1); m.rope.quaternion.setFromUnitVectors(V(0, 1, 0), line.normalize()); } else m.rope.visible = false;
  // ---- two-bone reach: a fist on a point, elbow back and out; the shoulder rolls forward for a long reach ----
  k.miss = [0, 0];
  hand.forEach((p0, i) => { const amt = i ? v.ikR : v.ikL; if(!p0 || amt < 0.002) return; const a = m.arms[i], L = R.arm, p = toBody(p0).applyMatrix4(inv), q = p.clone().sub(a.position), over = q.length()-L*1.97; if(over > 0) a.position.addScaledVector(q.clone().normalize(), Math.min(0.1*u, over)*amt);
    q.copy(p).sub(a.position); k.miss[i] = Math.max(0, q.length()-L*2)*sc; const D = Math.max(0.3*L, Math.min(L*1.995, q.length())), bow = 2*Math.acos(D/(2*L)); q.normalize(); const r = new THREE.Quaternion().setFromUnitVectors(V(0, -Math.cos(bow/2), Math.sin(bow/2)), q); r.premultiply(new THREE.Quaternion().setFromAxisAngle(q, i ? v.pR : -v.pL)); a.quaternion.slerp(r, amt); m.fore[i].rotation.x += (-bow-m.fore[i].rotation.x)*amt; });
}
