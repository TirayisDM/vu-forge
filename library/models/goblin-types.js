// ===== MODEL: gobType =====
// Goblins, seven figures on one rig: scout (deep hood and half cloak, the cloak's color carried on down the backs of the legs, a bow two thirds the size, a dagger at the belt), chief (scrap crown, fur mantle, gold chain, great cleaver), warrior (scrap-iron plates, horned cap, notched sword, plank shield), spear (cooking pot for a helm, quilted jack, barbed spear), archer (headband and feather, quiver, short bow, dagger at the belt), shaman (stag-skull headdress, robe, bone charms, feathered staff), thief (eye mask, scarf, dagger, sack of loot on the back).
// The same people as the goblin in goblin.js, and needs that file first: it takes its skins, cloths and hip height from there. The same seed gives the same skin, cloth and eyes in both.
// Size: 0.91 m to the top of the head (3.0 ft), the chief 1.07 m (3.5 ft), without headgear, or any height; about 0.55 m across the ears. Meshes: 10 to 13.
// Pivots: pv (whole body, at the feet), legs[0..1] (L, R hips), hips (belt and skirt), torso (hips: hunch and twist), head (base of neck), arms[0..1], fore[0..1] (L, R shoulders and elbows). The fists are placed by position, so they stay on what they hold.
// Sockets: sock.handL, sock.handR (fists). Props: props.tool (and shield, arrow, strings).
// Poses: stand, walk, run, sneak, talk, sit, ready, strike, draw (scout, archer), cast (shaman), cheer, dead (GOBTYPE.POSES lists the ones each figure is meant for). strike is one blow of 1.2 s that lands at 0.7 s. Set m.k.v (m/s) to keep the feet in step.
const GOBTYPE = {
  ROLES:['scout', 'chief', 'warrior', 'spear', 'archer', 'shaman', 'thief'],
  TOOL:{scout:'bow', chief:'cleaver', warrior:'sword', spear:'spear', archer:'bow', shaman:'staff', thief:'dagger'},
  POSES:{}, BASE:0.91, TALL:{chief:1.07}, STRIKE:[1.2, 0.7], ARM:0.18, BOW:{archer:0.37, scout:0.247}, BRACE:0.075, PULL:0.33,      // half an arm; half the bow, and at 0.37 its brace height and how far the string is drawn
  GAIT:{walk:[0.42, 1.55], run:[0.72, 2.6], sneak:[0.3, 0.85]},                                               // as in GOBLIN; speed = 4 * HIP * sin(swing) * hz * scale
  LIE:{scout:0.12, chief:0.16, warrior:0.12, spear:0.16, archer:0.15, shaman:0.13, thief:0.27}, cache:{}
};
for(const r of GOBTYPE.ROLES) GOBTYPE.POSES[r] = ['stand', 'walk', 'run', 'sneak', 'talk', 'sit', 'ready', GOBTYPE.TOOL[r] === 'bow' ? 'draw' : 'strike', ...(r === 'shaman' ? ['cast'] : []), 'cheer', 'dead'];
function gobTypeGeos(role, skin, cloth, eye){
  const key = [role, skin, cloth, eye].join('_'); if(GOBTYPE.cache[key]) return GOBTYPE.cache[key];
  const S = a => a.map(col), mul = (a, f) => a.map(c => c.clone().multiplyScalar(f)), SK = S(GOBLIN.SKIN[skin]), CL = S(GOBLIN.CLOTH[cloth]), DK = mul(SK, 0.62), CD = mul(CL, 0.7);
  const BR = S(['#4f4334', '#463c2f', '#574a39']), ROPE = S(['#a08a5c', '#958052']), NAIL = S(['#e3d9b0', '#d6cb9f']), FANG = S(['#efe8cf']), EAR = S(['#a8665a', '#9c5e52']), EYE = S(eye ? ['#d6341f'] : ['#e8c42a']), PUP = S(['#141210']), MOUTH = S(['#3a1d18']), HAIR = S(['#2a241c', '#332b21']);
  const WOOD = S(['#7a5a35', '#6e5030', '#85633c']), STR = S(['#d8cfb4']), IRON = S(['#6f7377', '#7b7f84', '#62666a']), RUST = S(['#8a5a3a', '#7d5033']), LE = S(['#5b4030', '#4f3729', '#654838']), LD = S(['#38291f', '#31241b']), GOLD = S(['#d9a92e', '#e8bb3c', '#c99a25']), SACK = S(['#9a8358', '#8e7850', '#a68e62']), BONE = S(['#ddd3b8', '#cfc4a6', '#e6deca']), FUR = S(['#6b5a48', '#5e4e3e', '#786651']), RED = S(['#8a2f24', '#7a2920']), HOOD = S(['#4a5236', '#414930', '#535c3d']), NIGHT = S(['#33343c', '#2c2d34', '#3b3c45']), CLOAK = S(['#5a4632', '#503e2c', '#645039']), CLD = S(['#46362a', '#3d2f24']), GLOW = S(['#6fd08a', '#58bd76']), QUILT = S(['#a39372', '#968766', '#b0a07e']), FEA = S(['#c9c2b0', '#8a2f24', '#3b4a55']);
  const C = role === 'chief', A = role === 'warrior', P = role === 'spear', B = role === 'archer', H = role === 'shaman', T = role === 'thief', O = role === 'scout', bowed = B || O, rr = mulberry(5209+GOBTYPE.ROLES.indexOf(role)*97+skin*17+cloth*131+eye*7), scrap = () => rr() < 0.3 ? RUST : IRON;
  const V = (x, y, z) => new THREE.Vector3(x, y, z), M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(V(x || 0, y || 0, z || 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), V(sx || 1, sy || 1, sz || 1));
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
  // loft: a skin over stacked rings [y, half width, half depth, z offset], bottom to top, closed at both ends
  const pt = (r, a) => [Math.sin(a)*r[1], r[0], (r[3] || 0)+Math.cos(a)*r[2]];
  const loft = (R, n) => { const Q = [], v = (r, i) => pt(r, i/n*Math.PI*2+Math.PI/n); for(let j=0;j<R.length-1;j++) for(let i=0;i<n;i++){ const a = v(R[j], i), b = v(R[j], i+1), c = v(R[j+1], i+1), d = v(R[j+1], i); Q.push(...a, ...b, ...c, ...a, ...c, ...d); }
    const lo = R[0], hi = R[R.length-1]; for(let i=0;i<n;i++) Q.push(...v(lo, i+1), ...v(lo, i), 0, lo[0], lo[3] || 0, ...v(hi, i), ...v(hi, i+1), 0, hi[0], hi[3] || 0); return raw(Q); };
  const at = (R, y) => { let i = 0; while(i < R.length-2 && y > R[i+1][0]) i++; const a = R[i], b = R[i+1], f = Math.max(0, Math.min(1, (y-a[0])/(b[0]-a[0]))), g = k => (a[k] || 0)+((b[k] || 0)-(a[k] || 0))*f; return [y, g(1), g(2), g(3)]; };
  // band: a strap that hugs a profile, rising across the body by slope
  const band = (R, y0, slope, wd, o, n) => { const Q = [], v = (i, top) => { const a = i/n*Math.PI*2, r = at(R, y0+Math.sin(a)*slope+(top ? wd/2 : -wd/2)); return pt([r[0], r[1]+o, r[2]+o, r[3]], a); }; for(let i=0;i<n;i++){ const a = v(i, 0), b = v(i+1, 0), c = v(i+1, 1), d = v(i, 1); Q.push(...a, ...b, ...c, ...a, ...c, ...d); } return raw(Q); };
  const rod = (a, b, r0, r1, n) => { const d = V(b[0]-a[0], b[1]-a[1], b[2]-a[2]), g = cyl(r1, r0, d.length(), n || 5); g.applyMatrix4(new THREE.Matrix4().compose(V((a[0]+b[0])/2, (a[1]+b[1])/2, (a[2]+b[2])/2), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1))); return g; };
  // blade: a flat shape, points [along +y, along +z], thickness across x
  const blade = (pts, th) => { const s = new THREE.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const g = new THREE.ExtrudeGeometry(s, {depth:th, bevelEnabled:false}); g.applyMatrix4(new THREE.Matrix4().makeBasis(V(0, 1, 0), V(0, 0, 1), V(1, 0, 0)).setPosition(-th/2, 0, 0)); return g; };
  const ring = (n, f, a0, a1) => Array.from({length:n}, (_, i) => f((a0 || 0)+((a1 === undefined ? Math.PI*2*(n-1)/n : a1)-(a0 || 0))*i/(n-1), i));
  const out = {};
  // ---- torso: origin at the hips ----
  const f = C ? 1.22 : A ? 1.06 : 1, TP = [[-0.05, 0.085, 0.068], [0.02, 0.095*f, 0.078*f, 0.005], [0.1, 0.1*f, 0.094*f, 0.02], [0.17, 0.1*f, 0.086*f, 0.012], [0.235, 0.118, 0.072, -0.005], [0.28, 0.08, 0.055, -0.008], [0.315, 0.04, 0.038, 0.004]];
  const front = (y, o) => { const r = at(TP, y); return r[3]+r[2]+(o || 0); }, neck = y => y > 0.262, body = A || C ? LE : P ? QUILT : B ? HOOD : H || O ? CL : NIGHT;
  const tor = [[loft(TP, 10), null, C ? (x, y, z) => y > 0.255 || (z > 0.045 && y > 0.04 && Math.abs(x) < 0.05+y*0.12) ? SK : RED : P ? (x, y) => neck(y) ? SK : QUILT : (x, y) => neck(y) ? SK : body]];
  for(const s of [1, -1]) tor.push([ico(0.05, 1), M4(s*0.105, 0.245, -0.008, 0, 0, -s*0.4, 1.1, 0.75, 1), body === LE && C ? RED : body]);
  if(C){
    tor.push([ico(0.009), M4(0, 0.09, front(0.09, 0)), DK]);                                                            // navel of a well-fed goblin
    ring(12, a => tor.push([ico(0.045), M4(Math.sin(a)*0.115, 0.268+0.01*rr(), Math.cos(a)*0.085-0.015, rr(), a, 0, 1.1, 0.85, 1), FUR]), 0.65, Math.PI*2-0.65);
    tor.push([loft([[-0.27, 0.15, 0.012, -0.16], [-0.05, 0.14, 0.014, -0.125], [0.15, 0.125, 0.015, -0.105], [0.27, 0.1, 0.02, -0.07]], 8), null, (x, y) => y < -0.2 ? FUR : RED]);              // cloak
    ring(9, a => { const u = Math.sin(a), y = 0.235-0.085*Math.cos(a); tor.push([cyl(0.015, 0.015, 0.009, 6), M4(u*0.075, y, front(y, 0.008), Math.PI/2), GOLD]); }, -1.25, 1.25); tor.push([ico(0.02), M4(0, 0.125, front(0.125, 0.012), 0, 0, 0, 1, 1.2, 0.6), S(['#2f9e8f', '#278a7c'])]);     // a chain of coins and a stolen gem
  }
  if(A){
    const plate = (x, y, w, h, r, c) => tor.push([box(w, h, 0.012), M4(x, y, front(y, 0.004), -0.06, x*3.2, r), c]); plate(-0.035, 0.185, 0.085, 0.085, 0.12, IRON); plate(0.045, 0.17, 0.08, 0.075, -0.16, RUST); plate(0.0, 0.09, 0.11, 0.07, 0.05, IRON); tor.push([box(0.16, 0.13, 0.012), M4(0, 0.17, -0.083, 0.06, 0, 0.06), RUST], [box(0.12, 0.08, 0.012), M4(0.01, 0.08, -0.08, -0.1, 0, -0.08), IRON]);
    for(const [x, y] of [[-0.065, 0.215], [-0.008, 0.21], [0.075, 0.195], [0.02, 0.145], [-0.045, 0.112], [0.045, 0.11]]) tor.push([ico(0.007), M4(x, y, front(y, 0.013)-Math.abs(x)*0.25), GOLD]);
    tor.push([band(TP, 0.15, 0.09, 0.026, 0.012, 12), null, LD]);
  }
  if(P){ for(let i=0;i<4;i++) tor.push([band(TP, 0.045+i*0.052, 0, 0.01, 0.005, 12), null, BR]); for(const x of [-0.05, 0.05]) tor.push([box(0.01, 0.2, 0.008), M4(x, 0.13, front(0.13, -0.008), -0.02), BR]); ring(7, a => tor.push([box(0.045, 0.05, 0.03), M4(Math.sin(a)*0.07, 0.275, Math.cos(a)*0.055-0.005, 0, a, 0.2), RED])); tor.push([cone(0.045, 0.13, 3), M4(0, 0.245, -0.075, Math.PI-0.15), RED]); }    // neckerchief
  if(B){
    tor.push([band(TP, 0.15, -0.09, 0.024, 0.008, 12), null, LD], [box(0.012, 0.14, 0.01), M4(0, 0.2, front(0.2, 0.0), -0.12), CD]);
    const q = M4(-0.03, 0.17, -0.125, 0.08, 0, 0.45), on = (g, m, c) => [g, q.clone().multiply(m), c]; tor.push(on(cyl(0.034, 0.027, 0.2, 7), M4(), LE), on(cyl(0.037, 0.037, 0.018, 7), M4(0, 0.09), LD));
    for(let i=0;i<5;i++){ const a = i*2.4, r = i ? 0.018 : 0, h = 0.13+0.015*(i % 3); tor.push(on(cyl(0.0035, 0.0035, 0.1, 3), M4(Math.sin(a)*r, h-0.02, Math.cos(a)*r), WOOD), on(box(0.003, 0.042, 0.022), M4(Math.sin(a)*r, h, Math.cos(a)*r, 0, a), [FEA[i % 3]])); }
  }
  if(O){                                                                                                                  // the cloak: over the shoulders, open in front, and as far as the small of the back. Below that it is only color
    tor.push([loft([[0.135, 0.158, 0.1, -0.022], [0.2, 0.155, 0.098, -0.018], [0.25, 0.135, 0.086, -0.014], [0.305, 0.062, 0.06, 0]], 12), null, (x, y, z) => z > 0.03 && Math.abs(x) < 0.045 ? (y > 0.262 ? SK : CL) : y < 0.16 ? CLD : CLOAK]);
    ring(9, a => tor.push([cone(0.032, 0.055, 3), M4(Math.sin(a)*0.145, 0.115, Math.cos(a)*0.09-0.022, Math.PI, a, 0), CLOAK]), 0.7, Math.PI*2-0.7);
    tor.push([loft([[-0.055, 0.1, 0.014, -0.09], [0.06, 0.108, 0.02, -0.095], [0.18, 0.12, 0.024, -0.09]], 8), null, CLOAK], [cyl(0.014, 0.014, 0.01, 6), M4(0, 0.262, 0.066, Math.PI/2-0.4), BONE]);
  }
  if(H){
    ring(11, (a, i) => tor.push([cone(0.028, 0.11, 3), M4(Math.sin(a)*0.115, 0.225, Math.cos(a)*0.085-0.008, Math.PI, a, 0), i % 2 ? FEA.slice(0, 1) : FEA.slice(2)]));                              // a collar of feathers
    for(let i=0;i<7;i++){ const u = (i-3)/3, y = 0.2-0.055*(1-u*u); tor.push([i === 3 ? ico(0.022) : cone(0.008, 0.045, 4), i === 3 ? M4(0, y-0.01, front(y, 0.022), 0, 0, 0, 0.9, 1.1, 0.8) : M4(u*0.075, y, front(y, 0.018), Math.PI, 0, u*0.3), BONE]); }
    for(const s of [1, -1]) tor.push([box(0.007, 0.008, 0.005), M4(s*0.007, 0.137, front(0.145, 0.04)), PUP]);
    tor.push([box(0.045, 0.045, 0.01), M4(0.05, 0.07, front(0.07, -0.01), 0, 0.4, 0.2), BR]);
  }
  if(T){
    ring(8, a => tor.push([box(0.055, 0.045, 0.035), M4(Math.sin(a)*0.06, 0.29+0.006*Math.sin(a*3), Math.cos(a)*0.055, 0, a, 0.15), RED])); tor.push([box(0.045, 0.15, 0.012), M4(0.045, 0.21, front(0.19, 0.012), -0.12, 0.1, 0.12), RED]);              // scarf and its tail
    tor.push([band(TP, 0.14, 0.09, 0.022, 0.008, 12), null, LD], [band(TP, 0.14, -0.09, 0.022, 0.01, 12), null, ROPE]);
    tor.push([ico(0.125, 1), M4(-0.01, 0.13, -0.18, 0.2, 0, 0.1, 1, 1.12, 0.88), SACK], [cone(0.05, 0.08, 7), M4(-0.035, 0.29, -0.16, 0, 0, 0.2), SACK], [cyl(0.03, 0.034, 0.018, 7), M4(-0.037, 0.287, -0.16, 0, 0, 0.2), ROPE], [box(0.05, 0.05, 0.012), M4(0.05, 0.13, -0.285, 0, -0.35, 0.3), CL]);
    tor.push([cyl(0.017, 0.022, 0.05, 6), M4(-0.02, 0.33, -0.155, 0.4, 0, 0.6), GOLD], [cyl(0.03, 0.014, 0.03, 7), M4(-0.045, 0.355, -0.14, 0.4, 0, 0.6), GOLD], [box(0.012, 0.12, 0.022), M4(-0.07, 0.32, -0.18, 0, 0.3, 0.5), IRON]);     // a cup and a stolen spoon out of the top
  }
  out.torso = merge(tor);
  // ---- hips: belt and skirt, origin at the hips ----
  const len = H ? 0.29 : C ? 0.2 : P ? 0.15 : 0.11, fl = H ? 0.045 : 0.025, sk = C ? RED : P ? QUILT : H ? CL : A ? LE : body, HP = [[-len, 0.1*f+fl, 0.08*f+fl, 0.005], [-0.03, 0.1*f, 0.084*f, 0.005], [0.045, 0.098*f, 0.084*f, 0.01]];
  const hp = [[loft(HP, 10), null, (x, y, z) => O && z < 0.01 ? CLOAK : H && Math.abs(Math.sin(Math.atan2(x, z)*2.5)) < 0.25 ? CD : sk], ...ring(10, a => [cone(0.034, 0.055, 3), M4(Math.sin(a)*(0.09*f+fl), -len-0.018, Math.cos(a)*(0.07*f+fl)+0.005, Math.PI, a, 0), C ? FUR : O && Math.cos(a) < 0.1 ? CLD : sk])];
  hp.push([band(HP, 0.02, 0, 0.026, 0.008, 12), null, H || P ? ROPE : LD]);
  if(C) hp.push([box(0.06, 0.05, 0.014), M4(0, 0.02, 0.122), GOLD]); if(A || B) hp.push([box(0.035, 0.034, 0.012), M4(0, 0.02, 0.1), IRON]);
  const pouch = (a, s, c) => [box(0.05*s, 0.055*s, 0.028), M4(Math.sin(a)*0.115*f, -0.02, Math.cos(a)*0.1*f, 0, a), c];
  if(C) hp.push(pouch(1, 1.3, SACK), ...[0, 1, 2].map(i => [rod([-0.09-i*0.012, 0.0, 0.08], [-0.1-i*0.02, -0.075-0.01*i, 0.1], 0.004, 0.006, 4), null, IRON])); if(A) hp.push(pouch(-1.1, 1, LD), [ico(0.026), M4(0.095, -0.04, 0.07, 0, 0, 0, 0.9, 1.05, 0.9), BONE]); if(P) hp.push(pouch(1.1, 1, LE), [rod([-0.085, 0.01, 0.07], [-0.1, -0.09, 0.085], 0.018, 0.012, 5), null, S(['#b9723a', '#a8652f'])]);        // a carrot from somebody's garden
  if(B) hp.push(pouch(1.1, 1.1, LE), [rod([-0.1, 0.0, 0.03], [-0.115, -0.11, 0.02], 0.013, 0.007, 4), null, LD], [rod([-0.1, 0.0, 0.03], [-0.095, 0.05, 0.035], 0.009, 0.01, 5), null, BONE]); if(H) hp.push(pouch(1.1, 1.2, LE), pouch(-1.1, 1, SACK), [cyl(0.016, 0.02, 0.05, 6), M4(-0.05, -0.03, 0.112), GLOW], [cyl(0.009, 0.009, 0.02, 5), M4(-0.05, 0.002, 0.108), WOOD]);
  if(O){                                                                                                                  // a small quiver behind the hip, and the dagger: hilt up, in its sheath
    hp.push([rod([0.1, 0.01, 0.055], [0.12, -0.13, 0.04], 0.015, 0.007, 4), null, LD], [box(0.012, 0.012, 0.045), M4(0.099, 0.017, 0.056, 0, 0, 0.15), RUST], [rod([0.098, 0.02, 0.057], [0.09, 0.075, 0.062], 0.009, 0.01, 5), null, LE], [ico(0.012), M4(0.089, 0.08, 0.063), IRON], pouch(0.45, 0.9, LE));
    hp.push([rod([-0.105, 0.03, -0.015], [-0.13, -0.12, -0.065], 0.027, 0.022, 6), null, LE]); for(let i=0;i<4;i++){ const x = -0.1+0.012*(i % 2), z = -0.012-0.013*(i >> 1); hp.push([rod([x, 0.02, z], [x+0.012, 0.085+0.008*(i % 3), z+0.022], 0.003, 0.003, 3), null, WOOD], [box(0.003, 0.03, 0.018), M4(x+0.011, 0.075+0.008*(i % 3), z+0.02, 0.3, i), [FEA[i % 3]]]); }
  }
  if(T) hp.push(pouch(0.9, 1, LE), pouch(-0.7, 0.9, LD), [new THREE.TorusGeometry(0.022, 0.004, 3, 8), M4(0.11, -0.045, 0.03, 0, 1.4), IRON], ...[0, 1].map(i => [box(0.006, 0.04, 0.01), M4(0.115, -0.08, 0.03+i*0.012, i*0.4-0.2), GOLD]));                     // a ring of keys
  out.hips = merge(hp);
  // ---- head: origin at the base of the neck; the goblin's own: big skull, long nose, huge ears, fangs ----
  const ear = s => [cone(0.05, 0.21, 4), M4(s*0.175, 0.145, -0.02, 0, s*0.35, -s*(Math.PI/2-0.38), 1, 1, 0.38), (x, y, z) => z > -0.01 && Math.abs(x) > 0.11 && Math.abs(x) < 0.24 ? EAR : SK], he = [
    [ico(0.095, 1), M4(0, 0.1, 0, 0, 0, 0, 1.08, 0.95, 1), T ? (x, y, z) => y > 0.128 && z < 0.09 ? NIGHT : SK : SK], [box(0.12, 0.06, 0.08), M4(0, 0.045, 0.06), SK], [box(0.15, 0.026, 0.045), M4(0, 0.132, 0.075, 0.2, 0, 0), T ? NIGHT : DK], [cone(C ? 0.031 : 0.026, C ? 0.075 : 0.09, 5), M4(0, 0.088, 0.125, Math.PI/2+0.35, 0, 0), SK], ear(1), ear(-1), [box(0.085, 0.01, 0.012), M4(0, 0.048, 0.1), MOUTH]];
  for(const s of [-1, 1]) he.push([box(0.032, 0.022, 0.012), M4(s*0.038, 0.11, 0.093), EYE], [box(0.012, 0.017, 0.006), M4(s*0.036, 0.11, 0.1), PUP], [cone(C ? 0.012 : 0.0085, C ? 0.048 : 0.034, 4), M4(s*0.028, C ? 0.064 : 0.058, 0.1), C && s > 0 ? GOLD : FANG], [cone(0.006, 0.022, 4), M4(s*0.012, 0.04, 0.1, Math.PI, 0, 0), FANG]);
  const hoop = (s, x) => [new THREE.TorusGeometry(0.014, 0.0035, 3, 7), M4(s*x, 0.135, -0.012, 0, 0.3), GOLD], cap = (rows, n) => loft(rows, n || 10);
  if(C){
    const R = [[0.13, 0.108, 0.1, -0.006], [0.175, 0.1, 0.094, -0.006]]; he.push([band(R, 0.155, 0, 0.034, 0.004, 14), null, GOLD], [band(R, 0.155, 0, 0.034, -0.002, 14), null, RUST], [ico(0.05, 1), M4(0, 0.165, -0.01, 0, 0, 0, 1.5, 0.6, 1.4), HAIR]);
    ring(9, (a, i) => he.push([i % 3 ? cone(0.014, 0.055+0.02*(i % 2), 4) : box(0.026, 0.075, 0.008), M4(Math.sin(a)*0.103, 0.2, Math.cos(a)*0.097-0.006, 0, a, 0.1*(i % 2 ? 1 : -1)), i % 3 ? BONE : i ? RUST : GOLD])); he.push([ico(0.013), M4(0, 0.158, 0.102), RED], hoop(1, 0.2), hoop(1, 0.165), hoop(-1, 0.19));
    he.push([cone(0.026, 0.08, 4), M4(0, 0.0, 0.085, Math.PI+0.15), HAIR]);
  }
  if(A){ he.push([cap([[0.135, 0.112, 0.105, -0.008], [0.165, 0.108, 0.1, -0.008], [0.2, 0.075, 0.072, -0.008], [0.222, 0.02, 0.02, -0.008]]), null, (x, y) => x > 0.03 ? RUST : IRON], [band([[0.12, 0.114, 0.107, -0.008], [0.17, 0.11, 0.103, -0.008]], 0.146, 0, 0.018, 0.004, 12), null, LD], [box(0.018, 0.055, 0.01), M4(0, 0.125, 0.106), IRON], [rod([0.085, 0.175, 0], [0.14, 0.225, 0.01], 0.018, 0.012), null, BONE], [rod([0.14, 0.225, 0.01], [0.145, 0.29, 0.03], 0.012, 0.002), null, BONE], [rod([-0.085, 0.175, 0], [-0.125, 0.205, 0.01], 0.018, 0.015), null, BONE], [box(0.02, 0.006, 0.006), M4(0.055, 0.075, 0.093, 0, 0.4, 0.8), EAR]); }     // one horn has been knocked off
  if(P) he.push([cyl(0.1, 0.116, 0.085, 11), M4(0, 0.185, -0.008, -0.08, 0, 0.07), scrap], [cyl(0.124, 0.124, 0.012, 11), M4(0, 0.147, -0.006, -0.08, 0, 0.07), IRON], [box(0.03, 0.012, 0.17), M4(0.004, 0.16, -0.195, 0.1), IRON], [box(0.05, 0.03, 0.006), M4(0.03, 0.195, 0.1, -0.2, 0.25, 0.3), RUST]);                   // a pot, and its handle down the back
  if(B){ he.push([band([[0.13, 0.106, 0.098], [0.17, 0.098, 0.09]], 0.153, 0, 0.026, 0.002, 12), null, RED], [box(0.02, 0.075, 0.008), M4(0.015, 0.115, -0.105, 0.3, 0, 0.3), RED], [box(0.018, 0.065, 0.008), M4(-0.015, 0.115, -0.105, 0.35, 0, -0.25), RED], [box(0.006, 0.13, 0.026), M4(-0.085, 0.215, -0.03, -0.5, 0, 0.35), [FEA[0]]], [box(0.007, 0.04, 0.027), M4(-0.103, 0.262, -0.056, -0.5, 0, 0.35), [FEA[2]]]); for(const [x, z, a] of [[0, 0, -0.3], [0.03, -0.03, -0.6], [-0.03, -0.03, -0.6], [0, -0.06, -0.9]]) he.push([cone(0.016, 0.07, 3), M4(x, 0.2-Math.abs(a)*0.012, z, a, 0, -x*8), HAIR]); }
  if(O) he.push([cap([[-0.015, 0.078, 0.074, -0.018], [0.05, 0.112, 0.092, -0.03], [0.12, 0.126, 0.112, -0.018], [0.165, 0.118, 0.126, 0.004], [0.2, 0.082, 0.102, 0.0], [0.23, 0.022, 0.045, -0.035]]), null, (x, y, z) => z > 0.085 && y > 0.15 ? CLD : CLOAK], [cone(0.05, 0.15, 5), M4(0, 0.185, -0.13, -2.1), CLOAK]);
  if(H){
    he.push([cap([[0.135, 0.108, 0.102, -0.008], [0.19, 0.085, 0.085, -0.012], [0.215, 0.03, 0.03, -0.015]]), null, HAIR]);
    he.push([loft([[-0.075, 0.018, 0.012], [-0.03, 0.026, 0.02], [0.02, 0.05, 0.034], [0.07, 0.042, 0.036], [0.1, 0.015, 0.015]], 8), M4(0, 0.215, 0.075, -1.05), BONE]);                                          // the skull of a young stag, nose down over the brow
    for(const s of [1, -1]){ he.push([ico(0.015), M4(s*0.034, 0.243, 0.085), PUP]); const Q = [[0.035, 0.255, 0.03], [0.09, 0.33, 0.0], [0.105, 0.42, 0.03]].map(p => [s*p[0], p[1], p[2]]); he.push([rod(Q[0], Q[1], 0.011, 0.009, 4), null, BONE], [rod(Q[1], Q[2], 0.009, 0.002, 4), null, BONE], [rod(Q[1], [s*0.15, 0.37, 0.05], 0.007, 0.002, 4), null, BONE], [cone(0.018, 0.12, 3), M4(s*0.085, 0.045, -0.06, Math.PI, 0, s*0.15), HAIR], [box(0.008, 0.09, 0.02), M4(s*0.115, 0.05, -0.025, 0, 0, s*0.12), [FEA[1]]], [box(0.03, 0.008, 0.006), M4(s*0.05, 0.082, 0.094, 0, s*0.4, -s*0.3), FANG]); }
  }
  if(T) he.push([box(0.052, 0.034, 0.006), M4(-0.038, 0.11, 0.09), NIGHT], [box(0.052, 0.034, 0.006), M4(0.038, 0.11, 0.09), NIGHT], [band([[0.09, 0.106, 0.098], [0.13, 0.106, 0.098]], 0.115, 0, 0.034, 0.002, 12), null, NIGHT], [box(0.022, 0.08, 0.008), M4(0.02, 0.085, -0.105, 0.25, 0, 0.25), NIGHT], [box(0.022, 0.07, 0.008), M4(-0.015, 0.088, -0.105, 0.3, 0, -0.2), NIGHT], hoop(1, 0.21));
    out.head = merge(he);
  // ---- arms, [left, right] ----
  const U = GOBTYPE.ARM, slv = C ? SK : A ? LE : P ? QUILT : B ? HOOD : H || O ? CL : NIGHT, wrap = A ? IRON : bowed || C ? LE : H ? BONE : P ? BR : LD;
  out.arm = [1, -1].map(s => { const p = [[loft([[-U-0.008, 0.021, 0.022], [-0.13, 0.026, 0.028], [-0.05, 0.031, 0.034], [0.01, 0.036, 0.038], [0.035, 0.018, 0.02]], 7), null, (x, y) => C || y < -0.115 ? SK : slv]];
    if(A){ const c = s > 0 ? RUST : IRON; p.push([loft([[-0.06, 0.052, 0.054], [-0.01, 0.05, 0.052], [0.035, 0.02, 0.022]], 8), null, c]); if(s < 0) p.push(...[0, 1].map(i => [cone(0.011, 0.045, 4), M4(-0.035-i*0.012, 0.045-i*0.03, 0, 0, 0, 0.6+i*0.5), BONE])); }
    if(H) p.push([loft([[-0.15, 0.052, 0.054], [-0.05, 0.04, 0.042], [0.02, 0.036, 0.038]], 8), null, CL]); if(C) p.push([band([[-0.14, 0.03, 0.032], [-0.08, 0.031, 0.034]], -0.1, 0, 0.022, 0.004, 8), null, GOLD]);
    return merge(p); });
  out.fore = [1, -1].map(s => merge([[loft([[-0.158, 0.019, 0.02], [-0.1, 0.022, 0.024], [-0.04, 0.027, 0.028], [0.012, 0.022, 0.023]], 7), null, SK], [loft([[-0.145, 0.026, 0.027], [-0.06, 0.031, 0.032]], 7), null, wrap], [box(0.044, 0.046, 0.052), M4(0, -U, 0.002), SK],
    ...[-1, 0, 1].map(i => [box(0.012, 0.03, 0.014), M4(-s*0.02, -U-0.006, 0.002+i*0.016), DK]), ...[-1, 0, 1].map(i => [cone(0.006, 0.026, 4), M4(-s*0.026, -U+0.012, 0.002+i*0.016, 0, 0, -s*0.5), NAIL])]));
  // ---- legs: origin at the hip ----
  const G = GOBLIN.HIP; out.leg = merge([
    [loft([[-0.215, 0.047, 0.05], [-0.1, 0.045, 0.05], [0.015, 0.045, 0.05]], 8), null, O ? (x, y, z) => z < 0.012 ? CLOAK : LD : T || B ? LD : BR], [cone(0.028, 0.045, 3), M4(0.018, -0.225, 0.02, Math.PI), T || B ? LD : BR], [cone(0.028, 0.045, 3), M4(-0.018, -0.225, -0.018, Math.PI), O ? CLOAK : T || B ? LD : BR],
    [loft([[-G+0.02, 0.027, 0.03], [-0.29, 0.031, 0.034, -0.004], [-0.2, 0.03, 0.032]], 7), null, O ? LD : SK], ...(O ? [[loft([[-G+0.03, 0.034, 0.038], [-0.2, 0.036, 0.038, -0.002]], 8), null, (x, y, z) => z < 0.012 ? CLOAK : LD]] : []), ...(A || P || T ? [[loft([[-G+0.035, 0.033, 0.036], [-0.26, 0.037, 0.04, -0.002]], 7), null, A ? RUST : T ? NIGHT : BR]] : []),
    [box(0.076, 0.034, 0.14), M4(0, -G+0.017, 0.04), SK], ...[-1, 0, 1].map(i => [box(0.022, 0.026, 0.04), M4(i*0.027, -G+0.013, 0.125), SK]), ...[-1, 0, 1].map(i => [cone(0.008, 0.03, 4), M4(i*0.027, -G+0.012, 0.157, Math.PI/2), NAIL])]);
  // ---- what each carries: +y along it, +z the way its edge faces, origin at the grip ----
  const grip = (a, b, r) => [cyl(r, r, b-a, 6), M4(0, (a+b)/2, 0), LD];
  if(C) out.tool = merge([[blade([[0.07, -0.016], [0.08, 0.05], [0.16, 0.075], [0.2, 0.06], [0.24, 0.085], [0.38, 0.1], [0.41, 0.03], [0.37, -0.02]], 0.014), null, (x, y, z) => z > 0.045 ? IRON : rr() < 0.4 ? RUST : IRON], [cyl(0.012, 0.012, 0.016, 6), M4(0, 0.35, 0.055, 0, 0, Math.PI/2), PUP], [cyl(0.014, 0.014, 0.2, 6), M4(0, 0.0, 0), WOOD], grip(-0.05, 0.05, 0.017), [box(0.03, 0.025, 0.05), M4(0, 0.075, 0), GOLD], [ico(0.022), M4(0, -0.105, 0), BONE]]);
  if(A) out.tool = merge([[blade([[0.03, -0.014], [0.03, 0.016], [0.1, 0.018], [0.112, 0.008], [0.125, 0.022], [0.2, 0.034], [0.212, 0.022], [0.23, 0.04], [0.35, 0.03], [0.27, -0.002], [0.15, -0.014]], 0.009), null, scrap], [box(0.02, 0.014, 0.085), M4(0, 0.03, 0), RUST], grip(-0.045, 0.03, 0.012), [ico(0.016), M4(0, -0.05, 0), IRON]]);
  if(P) out.tool = merge([[rod([0, -0.385, 0], [0, 0.42, 0], 0.011, 0.01, 6), null, WOOD], grip(-0.05, 0.05, 0.014), [blade([[0.4, -0.012], [0.41, -0.042], [0.45, -0.024], [0.55, 0], [0.45, 0.024], [0.41, 0.042], [0.4, 0.012]], 0.01), null, scrap], [cyl(0.016, 0.016, 0.05, 6), M4(0, 0.395, 0), ROPE], [cone(0.02, 0.09, 3), M4(0.012, 0.345, 0.014, Math.PI, 0, 0.15), RED], [cone(0.018, 0.075, 3), M4(-0.012, 0.35, -0.012, Math.PI, 0, -0.15), RED]]);
  if(H) out.tool = merge([[rod([0, -0.42, 0], [0.012, -0.1, 0.006], 0.013, 0.012, 6), null, WOOD], [rod([0.012, -0.1, 0.006], [-0.008, 0.2, 0], 0.012, 0.013, 6), null, WOOD], [rod([-0.008, 0.2, 0], [0.01, 0.36, 0], 0.013, 0.016, 6), null, WOOD], grip(-0.045, 0.045, 0.016), ...[0, 1, 2, 3].map(i => [rod([0.01, 0.35, 0], [0.01+Math.sin(i*1.571+0.4)*0.042, 0.43, Math.cos(i*1.571+0.4)*0.042], 0.009, 0.006, 4), null, WOOD]), ...[0, 1, 2, 3].map(i => [rod([0.01+Math.sin(i*1.571+0.4)*0.042, 0.43, Math.cos(i*1.571+0.4)*0.042], [0.01+Math.sin(i*1.571+0.4)*0.018, 0.485, Math.cos(i*1.571+0.4)*0.018], 0.006, 0.002, 4), null, WOOD]), [ico(0.032), M4(0.01, 0.425, 0, 0, 0, 0, 1, 1.2, 1), GLOW], [cyl(0.02, 0.02, 0.03, 6), M4(0.006, 0.33, 0), ROPE], ...[0, 1, 2].map(i => [box(0.004, 0.09, 0.024), M4(0.03-0.03*i, 0.275, 0.018-0.018*i, 0.1, i, 0.2-0.2*i), [FEA[i]]]), [ico(0.017), M4(-0.026, 0.23, 0.012, 0, 0, 0, 0.9, 1.1, 0.9), BONE]]);
  if(T) out.tool = merge([[blade([[0.03, -0.013], [0.03, 0.013], [0.14, 0.012], [0.2, 0], [0.14, -0.013]], 0.007), null, IRON], [box(0.018, 0.012, 0.055), M4(0, 0.028, 0), RUST], grip(-0.04, 0.028, 0.011), [ico(0.013), M4(0, -0.045, 0), GOLD]]);
  if(bowed){                                                                                                             // limbs fore and aft of y, the back of the bow toward +z
    const L = [], bw = GOBTYPE.BOW[role], bz = GOBTYPE.BRACE*bw/0.37, aw = O ? 0.75 : 1, q = f => [0, bw*f, -bz*Math.pow(Math.abs(f), 1.8)]; for(let i=0;i<8;i++) L.push([rod(q((i-4)/4), q((i-3)/4), 0.0065+0.0055*(1-Math.abs(i-4)/4), 0.0065+0.0055*(1-Math.abs(i-3)/4), 5), null, i === 1 || i === 6 ? LD : WOOD]); L.push(grip(-0.045, 0.045, 0.016)); out.tool = merge(L);
    out.string = merge([[cyl(0.0022, 0.0022, 1, 3), M4(0, 0.5, 0), STR]]); out.arrow = merge([[cyl(0.0045, 0.0045, 0.4*aw, 4), M4(0, 0, 0.2*aw, Math.PI/2), WOOD], [cone(0.012, 0.04, 4), M4(0, 0, 0.4*aw+0.015, Math.PI/2, 0, 0, 1, 1, 0.5), IRON], [box(0.003, 0.03, 0.05), M4(0, 0, 0.035), [FEA[1]]], [box(0.03, 0.003, 0.05), M4(0, 0, 0.035), [FEA[0]]]]);
  }
  if(A){                                                                                                                 // planks nailed together, face +z
    const L = []; for(let i=0;i<5;i++){ const x = (i-2)*0.056, h = [0.24, 0.3, 0.32, 0.29, 0.23][i]; L.push([box(0.052, h, 0.014), M4(x, 0.008*(i % 2 ? 1 : -1), 0, 0, 0, 0.02*(i-2)), i === 3 ? S(['#8a4a34', '#7d422e']) : WOOD]); } for(const y of [-0.07, 0.075]) L.push([box(0.27, 0.026, 0.01), M4(0, y, 0.012, 0, 0, y*0.6), scrap]); L.push([loft([[0, 0.04, 0.04], [0.018, 0.034, 0.034], [0.034, 0.012, 0.012]], 8), M4(0, 0, 0.008, Math.PI/2), IRON]); for(const x of [-0.11, 0.11]) for(const y of [-0.07, 0.075]) L.push([ico(0.008), M4(x, y+x*y*0.6, 0.02), GOLD]); out.shield = merge(L);
  }
  return GOBTYPE.cache[key] = out;
}
function buildGobType(seed, role, height, look){
  const rnd = mulberry((seed || 1)*4513+7), W = GOBLIN, U = GOBTYPE; role = U.ROLES.includes(role) ? role : U.ROLES[0]; look = look || {};
  let skin = (rnd()*4)|0, cloth = (rnd()*4)|0, eye = rnd() < 0.3 ? 1 : 0; rnd();                                          // drawn in the goblin's order, so a seed is the same goblin
  height = height || (U.TALL[role] || U.BASE)*(0.95+0.1*rnd()); if(look.skin !== undefined) skin = look.skin; if(look.cloth !== undefined) cloth = look.cloth; if(look.eye !== undefined) eye = look.eye ? 1 : 0;
  const geo = gobTypeGeos(role, skin, cloth, eye), G = () => new THREE.Group(), g = G(), pv = G(), hips = G(), torso = G(), head = G(), sc = height/U.BASE, mk = (ge, p) => { const m = new THREE.Mesh(ge, chickMat); m.castShadow = true; p.add(m); return m; };
  g.add(pv); g.scale.setScalar(sc); pv.rotation.order = 'YXZ';
  const legs = [1, -1].map(s => { const l = G(); l.position.set(s*0.062, W.HIP, 0); mk(geo.leg, l); pv.add(l); return l; });
  hips.position.y = W.HIP; mk(geo.hips, hips); pv.add(hips); torso.position.y = W.HIP; mk(geo.torso, torso); pv.add(torso);
  head.position.set(0, 0.3, 0.025); head.rotation.order = 'YXZ'; mk(geo.head, head); torso.add(head);
  const arms = [], fore = [], hands = [];
  [1, -1].forEach((s, i) => { const a = G(), f = G(), h = G(); a.position.set(s*0.135, 0.245, -0.005); mk(geo.arm[i], a); torso.add(a); f.position.y = -U.ARM; mk(geo.fore[i], f); a.add(f); h.position.y = -U.ARM; f.add(h); arms.push(a); fore.push(f); hands.push(h); });
  const props = {tool:G()}; mk(geo.tool, props.tool); pv.add(props.tool); if(role === 'warrior'){ props.shield = G(); mk(geo.shield, props.shield); pv.add(props.shield); }
  if(U.TOOL[role] === 'bow'){ props.arrow = G(); mk(geo.arrow, props.arrow); props.arrow.visible = false; pv.add(props.arrow); props.strings = [1, -1].map(() => { const q = G(); mk(geo.string, q); props.tool.add(q); return q; }); }
  return {g, pv, legs, hips, torso, head, arms, fore, sock:{handL:hands[0], handR:hands[1]}, props, geo, role, seed, height, scale:sc, skin, cloth, eye, variant:['olive', 'moss', 'ochre', 'grey-green'][skin]+' skin, '+['yellow', 'red'][eye]+' eyes', k:{ph:0, amt:0, hz:1.5, sw:0.4, dead:0, sit:0}, s:null, draw:0};
}
GOBTYPE.tmp = {q:[0, 1].map(() => new THREE.Quaternion()), v:Array.from({length:12}, () => new THREE.Vector3()), m:[new THREE.Matrix4(), new THREE.Matrix4()]};
// Puts a fist at H (from the hips, before the body bends) with the elbow toward P; gives back where the fist came to be
GOBTYPE.reach = function(m, i, H, P){
  const A = GOBTYPE.ARM, [sh, d, p, a, e, c, a2, e2, c2] = GOBTYPE.tmp.v, [qi, q] = GOBTYPE.tmp.q; qi.copy(m.torso.quaternion).invert();
  sh.copy(m.arms[i].position); d.set(H[0], H[1], H[2]).applyQuaternion(qi).sub(sh); p.set(P[0], P[1], P[2]).applyQuaternion(qi);
  const L = Math.max(0.09, Math.min(2*A-0.003, d.length())), f = -2*Math.acos(L/(2*A)); d.normalize();
  a.set(0, -A-A*Math.cos(f), -A*Math.sin(f)).normalize(); e.set(0, -1, 0).addScaledVector(a, a.y).normalize(); c.crossVectors(a, e);
  a2.copy(d); e2.copy(p).addScaledVector(d, -p.dot(d)); if(e2.lengthSq() < 1e-6) e2.set(0, 0, -1).addScaledVector(d, d.z); e2.normalize(); c2.crossVectors(a2, e2);
  q.setFromRotationMatrix(GOBTYPE.tmp.m[0].makeBasis(a2, e2, c2).multiply(GOBTYPE.tmp.m[1].makeBasis(a, e, c).transpose())); m.arms[i].quaternion.copy(q); m.fore[i].rotation.set(f, 0, 0);
  const o = d.multiplyScalar(L).add(sh).applyQuaternion(m.torso.quaternion); return [o.x, o.y, o.z];
};
function poseGobType(m, pose, t, dt){
  const W = GOBLIN, U = GOBTYPE, k = m.k, R = m.role, tool = U.TOOL[R], P = m.props, mixv = (a, b, f) => a.map((v, i) => v+(b[i]-v)*f), first = !m.s;
  if(pose === 'shoot') pose = 'draw'; if(pose === 'slash') pose = 'strike'; if(tool === 'bow' && pose === 'strike') pose = 'draw'; if(pose === 'draw' && tool !== 'bow') pose = 'ready'; if(pose === 'cast' && R !== 'shaman') pose = 'cheer';
  const gait = U.GAIT[pose], dead = pose === 'dead', sit = pose === 'sit';
  k.amt += ((gait && !(k.v < 0.03) ? 1 : 0)-k.amt)*Math.min(1, dt*6); if(gait){ k.sw = gait[0]; k.hz = k.v === undefined ? gait[1] : k.v/(4*W.HIP*Math.sin(gait[0])*m.scale); }
  k.ph += dt*k.hz*Math.PI*2*k.amt; k.dead = dead ? Math.min(1, k.dead+dt/0.6) : Math.max(0, k.dead-dt*1.5); k.sit += ((sit ? 1 : 0)-k.sit)*(first ? 1 : Math.min(1, dt*6));
  const s1 = Math.sin(k.ph), A = k.sw*k.amt, run = pose === 'run' ? 1 : 0, sneak = pose === 'sneak' ? 1 : 0, fall = k.dead*k.dead, br = Math.sin(t*1.9), st = R === 'chief' ? 0.03 : 0;
  // ---- the pose, as places: all from the hips, before the body bends. L, H: fists; eL, eR: elbows; D: along what is held; Z: the way its edge faces; left: how far along it the left fist holds it
  let hunch = 0.17+0.2*run+0.38*sneak-st*3, twist = 0, headX = -0.1, headY = Math.sin(t*0.7)*0.4*(gait ? 0.3 : 1)+Math.sin(t*2.9)*0.07, turn = 0, spread = 0.05+0.09*sneak, sway = gait ? s1*0.05*k.amt : br*0.01, lift = 0, draw = 0, rate = 9, left = null;
  const hang = s => { const a = -0.95*s*s1*A*(run ? 1.3 : 1)+0.2+0.25*run; return [s*(0.185+st), 0.25-0.32*Math.cos(a)+0.07*run+0.004*br, 0.035+0.32*Math.sin(a)]; };
  let L = hang(1), H = hang(-1), eL = [0.5, -0.1, -1], eR = [-0.5, -0.1, -1], D = [-0.05, 0.25, 1], Z = [0, -1, 0.25];
  if(R === 'chief'){ H = [-0.21, 0.06, 0.13+0.1*s1*A]; D = [0.12, 1, -0.42]; Z = [0, 0.4, 1]; eR = [-1, -0.6, -0.5]; }                     // cleaver on the shoulder
  if(tool === 'spear' || tool === 'staff'){ const up = tool === 'spear' ? 0.02 : 0.055, u = gait ? Math.max(0, Math.cos(k.ph))*0.04*k.amt : 0; H = [-0.24, up+u, 0.15-0.2*s1*A]; D = [0, 1, gait ? 0.08+0.16*s1*k.amt : 0.04]; Z = [0, 0, 1]; eR = [-1, -0.4, -0.7]; if(run || sneak){ H = [-0.2, 0.0+0.06*sneak, 0.1-0.12*s1*A]; D = [0.06, 0.35, 1]; } }
  if(tool === 'bow'){ H = hang(-1); L = [0.22, 0.03+0.05*run, 0.1+0.15*s1*A]; D = [0.05, 0.75, 0.65]; Z = [0.15, 0.65, -0.75]; eL = [1, -0.4, -0.7]; }
  if(sneak && tool !== 'spear' && tool !== 'staff'){ if(tool !== 'bow') H = [-0.2, 0.12, 0.2-0.05*s1]; else H = [-0.16, 0.1, 0.24]; if(tool === 'bow') L = [0.2, 0.1, 0.22]; else L = [0.21, 0.14, 0.2+0.05*s1]; eL = [1, -0.4, -0.5]; eR = [-1, -0.4, -0.5]; headX = -0.25; if(tool === 'cleaver'){ D = [0.1, 0.9, 0.4]; Z = [0, -0.4, 0.9]; } }
  if(pose === 'talk'){ const a = Math.sin(t*3.1), b = Math.sin(t*4.3+1), h = [0.22+0.03*a, 0.16+0.05*b, 0.2+0.02*a]; hunch = 0.2; headX = -0.05+0.08*Math.sin(t*3.7); headY = 0.25*Math.sin(t*1.1); if(tool === 'bow'){ H = [-h[0], h[1], h[2]]; eR = [-1, -0.7, -0.3]; } else { L = h; eL = [1, -0.7, -0.3]; } }
  if(sit){ hunch = 0.28; headX = -0.05; spread = 0.2; L = [0.15, 0.06, 0.2]; eL = [1, -0.1, -0.3]; H = [-0.16, 0.06, 0.18]; eR = [-1, -0.1, -0.3]; D = [0.75, 0.3, 0.55]; Z = [0, 1, 0]; if(tool === 'spear' || tool === 'staff'){ H = [-0.21, tool === 'staff' ? 0.36 : 0.32, 0.13]; D = [-0.12, 1, 0.06]; Z = [0, 0, 1]; } if(tool === 'bow'){ L = [0.1, 0.12, 0.22]; D = [1, 0.05, 0.1]; Z = [0, 1, 0]; H = [-0.12, 0.09, 0.22]; } if(R === 'warrior') D = [0.35, 0.3, 1]; }
  const ready = () => { spread = 0.13; hunch = 0.27; headX = -0.12; headY *= 0.3; lift = 0.012*Math.max(0, Math.sin(t*7));
    if(tool === 'spear'){ H = [-0.17, 0.1, -0.02]; D = [0.18, 0.08, 1]; Z = [0, 1, 0]; left = 0.24; twist = -0.4; }
    else if(tool === 'staff'){ H = [-0.16, 0.05, 0.1]; D = [0.4, 0.8, 0.5]; left = 0.2; twist = -0.2; }
    else if(tool === 'cleaver'){ H = [-0.15, 0.2, 0.2]; D = [-0.05, 1, 0.1]; Z = [0, -0.1, 1]; left = -0.08; twist = -0.2; }
    else if(tool === 'bow'){ turn = -0.8; headY = 0.75; L = [0.08, 0.13, 0.27]; D = [0.35, 0.94, 0]; Z = [0.1, -0.35, 1]; H = null; draw = 0.1; }
    else { H = [-0.23, 0.17, 0.15]; D = [0.1, 0.65, 0.75]; Z = [0, -0.75, 0.65]; eR = [-1, -0.6, -0.4]; L = [0.17, 0.2, 0.22]; twist = 0.15; }
    eL = [1, -0.6, 0]; if(H === null || left !== null) eR = [-1, -0.3, -0.5]; };
  if(pose === 'ready') ready();
  if(pose === 'strike'){
    ready(); rate = 26; lift = 0; const u = (t % U.STRIKE[0])/U.STRIKE[0], run2 = K => { let i = 0; while(i < K.length-2 && u > K[i+1][0]) i++; const a = K[i], b = K[i+1], q = Math.min(1, (u-a[0])/(b[0]-a[0])), e = i === 1 ? q*q : q*q*(3-2*q); return j => typeof a[j] === 'number' ? a[j]+(b[j]-a[j])*e : mixv(a[j], b[j], e); };
    const h2 = tool === 'spear' ? [[-0.2, 0.15, -0.12], [0.18, 0.02, 1], 0.1, -0.7] : tool === 'dagger' ? [[-0.24, 0.18, -0.06], [0.1, 0.15, 1], 0.12, -0.5] : [[-0.14, 0.5, 0.0], [0.05, 0.6, -0.8], 0.0, -0.3], h3 = tool === 'spear' ? [[-0.08, 0.15, 0.26], [0.06, -0.05, 1], 0.42, 0.35] : tool === 'dagger' ? [[-0.05, 0.14, 0.34], [0.05, 0.0, 1], 0.42, 0.5] : [[-0.05, 0.08, 0.28], [0.05, -0.35, 1], 0.5, 0.3];
    const I = run2([[0, H, D, hunch, twist], [0.36, ...h2], [0.585, ...h3], [0.72, ...h3], [1, H, D, hunch, twist]]); H = I(1); D = I(2); hunch = I(3); twist = I(4); if(tool !== 'spear' && tool !== 'dagger'){ Z = [0, -D[2], D[1]]; if(left !== null) left *= 0.8; } else Z = [0, 1, 0]; headX = -0.12-hunch*0.25;
  }
  if(pose === 'draw'){ rate = 7; turn = -1.2; twist = -0.2; hunch = 0.02; headY = 1.3; headX = 0; spread = 0.15; draw = 1; L = [0.03, 0.27, 0.42]; D = [0.06, 1, 0]; Z = [0, 0, 1]; H = null; eL = [0.6, -1, 0]; eR = [-0.5, 0.25, -1]; }
  if(pose === 'cast'){ const a = Math.sin(t*2.2); hunch = 0.0; headX = -0.35; headY = 0.1*Math.sin(t*1.1); spread = 0.12; H = [-0.2, 0.36+0.03*a, 0.16]; D = [0.12, 1, 0.12+0.08*a]; eR = [-1, -0.8, -0.2]; L = [0.26+0.03*Math.sin(t*3), 0.42+0.04*Math.cos(t*3), 0.14]; eL = [1, -0.7, -0.2]; sway = 0.07*Math.sin(t*2.2); }
  if(pose === 'cheer'){ const u = Math.abs(Math.sin(t*4.2)); lift = 0.07*u*u; hunch = -0.02; headX = -0.3; headY = 0; spread = 0.12+0.1*u; L = [0.25, 0.42+0.06*u, 0.05]; eL = [1, -0.3, 0]; if(tool === 'bow'){ H = [-0.25, 0.42+0.05*u, 0.05]; D = [0.3, 1, 0]; Z = [0, 0, 1]; } else { H = [-0.23, 0.42+0.06*u, 0.06]; D = tool === 'staff' || tool === 'spear' ? [0.35, 1, 0.1] : [-0.15, 1, 0.1]; Z = [0, 0, 1]; } eR = [-1, -0.3, 0]; }
  if(dead){ L = [0.42, 0.2, -0.03]; H = [-0.42, 0.14, -0.03]; eL = [0, -1, 0]; eR = [0, 1, 0]; hunch = 0; headX = 0.1; headY = 0.5; spread = 0.17; sway = 0; }
  // ---- move toward it
  const nocked = tool === 'bow' && (pose === 'draw' || pose === 'ready'), want = {hunch, twist, headX, headY, turn, spread, sway, lift, L, H:H || [-0.1, 0.2, 0.1], eL, eR, D, Z, left:left || 0};
  const s = m.s || (m.s = Object.assign({two:0, nk:0, sp:[0.03, 0, 0.02], sn:[1, 0, 0.2]}, want)), e = first ? 1 : Math.min(1, dt*rate); for(const q in want) s[q] = typeof want[q] === 'number' ? s[q]+(want[q]-s[q])*e : mixv(s[q], want[q], e);
  s.two += ((left === null ? 0 : 1)-s.two)*(first ? 1 : Math.min(1, dt*10)); s.nk += ((nocked ? 1 : 0)-s.nk)*(first ? 1 : Math.min(1, dt*9)); m.draw += (draw-m.draw)*(first ? 1 : Math.min(1, dt*(draw > m.draw ? 3 : 24)));
  m.torso.rotation.set(s.hunch, s.twist, s.sway); m.head.rotation.set(s.headX-s.hunch*0.7, s.headY, 0);
  // ---- what is held is placed first, and the fists go to it
  const T = U.tmp, c0 = Math.cos(s.turn), s0 = Math.sin(s.turn), inn = v => [v[0]*c0-v[2]*s0, v[1], v[0]*s0+v[2]*c0], H0 = W.HIP, tm = P.tool;
  const lay = (o, y, z) => { const a = T.v[9].set(...y).normalize(), b = T.v[10].set(...z); b.addScaledVector(a, -a.dot(b)); if(b.lengthSq() < 1e-6) b.set(1, 0, 0); b.normalize(); o.quaternion.setFromRotationMatrix(T.m[0].makeBasis(T.v[11].crossVectors(a, b), a, b)); };
  const lying = dead && k.dead > 0.35, home = lying ? m.g : m.pv; if(tm.parent !== home) home.add(tm); if(P.shield && P.shield.parent !== home) home.add(P.shield);
  if(lying){
    tm.position.set(-0.4, tool === 'staff' ? 0.05 : tool === 'bow' ? 0.02 : 0.03, -0.25); lay(tm, [0.25, 0, -1], tool === 'staff' ? [0, 1, 0] : [1, 0, 0.25]); if(P.shield){ P.shield.position.set(0.42, 0.015, -0.12); lay(P.shield, [0.3, 0, 1], [0, 1, 0.02]); }
    U.reach(m, 0, s.L, s.eL); U.reach(m, 1, s.H, s.eR);
  } else if(tool === 'bow'){
    const l = U.reach(m, 0, inn(s.L), inn(s.eL)); tm.position.set(l[0], l[1]+H0, l[2]); lay(tm, inn(s.D), inn(s.Z));
  } else {
    const r = U.reach(m, 1, s.H, s.eR), dl = Math.hypot(...s.D) || 1; tm.position.set(r[0], r[1]+H0, r[2]); lay(tm, s.D, s.Z); U.reach(m, 0, mixv(s.L, r.map((v, i) => v+s.D[i]/dl*s.left), s.two), s.eL);
    if(P.shield){ const up = pose === 'ready' || pose === 'strike'; s.sp = mixv(s.sp, up ? [0, 0.01, 0.045] : [0.045, 0.02, 0.01], e); s.sn = mixv(s.sn, up ? [0.15, 0, 1] : [1, 0, 0.15], e); const f = T.v[8].set(0, -0.12, 0).applyQuaternion(m.fore[0].quaternion); f.y -= U.ARM; f.applyQuaternion(m.arms[0].quaternion).add(m.arms[0].position).applyQuaternion(m.torso.quaternion); P.shield.position.set(f.x+s.sp[0], f.y+s.sp[1]+H0, f.z+s.sp[2]); lay(P.shield, [0, 1, 0.05], s.sn); }
  }
  if(tool === 'bow'){                                                                                                    // the string, tip to tip by way of the fingers
    const w = m.draw, bend = 1+1.1*w, sh = 1-0.07*w, bs = U.BOW[R]/0.37, ty = U.BOW[R]*sh, tz = -U.BRACE*bs*bend, nz = tz-(U.PULL-U.BRACE*2.1)*bs*w; tm.children[0].scale.set(1, sh, bend); P.strings.forEach((q, i) => { const y = (i ? -1 : 1)*ty; q.position.set(0, 0, nz); q.scale.set(1, Math.hypot(y, tz-nz), 1); q.rotation.set(Math.atan2(tz-nz, y), 0, 0); });
    if(!lying){ const n = T.v[7].set(0, 0, nz).applyQuaternion(tm.quaternion).add(tm.position), N = [n.x, n.y-H0, n.z]; P.arrow.visible = nocked && s.nk > 0.8; if(P.arrow.visible){ P.arrow.position.copy(n); P.arrow.quaternion.copy(tm.quaternion); } U.reach(m, 1, mixv(inn(s.H), N, s.nk), inn(s.eR)); } else P.arrow.visible = false;
  }
  // ---- legs, and the feet on the ground
  const lx = A*s1*(1-fall), K = k.sit, stance = pose === 'strike' || pose === 'ready' ? 0.22 : 0; s.st = (s.st || 0)+(stance-(s.st || 0))*(first ? 1 : Math.min(1, dt*8));
  m.legs[0].rotation.set((lx-s.st)*(1-K)-1.45*K, 0, s.spread); m.legs[1].rotation.set((-lx+s.st)*(1-K)-1.45*K, 0, -s.spread); if(K > 0.01){ m.legs[0].rotation.y = 0.22*K; m.legs[1].rotation.y = -0.22*K; }
  const reach = l => { const a = l.rotation.x, c = Math.cos(a)*Math.cos(l.rotation.z), sn = Math.sin(a); return Math.min(-W.HIP*c-0.172*sn, -W.HIP*c+0.03*sn)-0.04*Math.abs(Math.sin(l.rotation.z)); };
  const standY = -W.HIP-Math.min(reach(m.legs[0]), reach(m.legs[1])); m.hips.rotation.set(-1.2*K, s.twist*0.3, 0); m.hips.scale.z = (1+0.8*A*Math.abs(s1))*(1-0.35*K);
  m.pv.rotation.set(-Math.PI/2*fall, s.turn*(1-fall), 0); m.pv.position.y = ((standY+s.lift)*(1-K)+(0.075-W.HIP)*K)*(1-fall)+U.LIE[R]*fall;
}
