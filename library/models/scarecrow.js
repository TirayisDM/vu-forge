// ===== MODEL: scarecrow =====
// Six simple scarecrows to stand by a fisherman's hut or a garden: a cross of poles in old clothes stuffed with straw. Straw hat, pumpkin head, sackcloth, bonnet, sailcloth and pot head.
// Size: about 2.0 m (6.6 ft) tall and 1.5 m (4.9 ft) across the arms; the pole goes 0.35 m into the ground. Meshes: 1 each. Triangles: 820 to 1,370.
// Pivots: none (nothing moves). Poses: rest. Extra groups: none. +z is the front; the origin is on the ground at the pole's foot.
const SCARECROW = {HIGH:2.0, BAR:1.36, ARM:0.74, HEAD:1.66, SINK:0.35, KINDS:['straw', 'pumpkin', 'sack', 'bonnet', 'sail', 'pot'], cache:{}};
function scarecrowGeos(k){
  const K = SCARECROW; if(K.cache[k]) return K.cache[k];
  const n = Math.max(0, K.KINDS.indexOf(k)), rr = mulberry(4660+n*31), PI = Math.PI, S = (...a) => a.map(col), V = (x, y, z) => new THREE.Vector3(x, y, z), parts = [], j = q => (rr()-0.5)*q;
  const POLE = S('#6f5a42', '#64503a', '#7a654b'), ROPE = S('#b3a077', '#a29068'), STRAW = S('#d2b45c', '#c3a44e', '#dec272', '#b4953f'), SACK = S('#b79f74', '#ab9368', '#c1aa80'), INK = S('#2b221b'), EARTH = S('#6b5a43', '#63533d'), STONE = S('#8a857a', '#79746a');
  const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(V(x || 0, y || 0, z || 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), V(sx || 1, sy || 1, sz || 1));
  const put = (g, m, set) => parts.push([g, m, set]), box = (a, b, c) => new THREE.BoxGeometry(a, b, c), cyl = (a, b, h, q) => new THREE.CylinderGeometry(a, b, h, q || 7), ico = (r, d) => new THREE.IcosahedronGeometry(r, d || 0);
  const rod = (a, b, r0, r1, set, q) => { const A = V(...a), B = V(...b), d = B.clone().sub(A); put(new THREE.CylinderGeometry(r1, r0, d.length(), q || 5, 1, q === 3), new THREE.Matrix4().compose(A.add(B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1)), set); };
  const tuft = (x, y, z, dx, dy, dz, L, c) => { for(let i=0;i<(c || 7);i++) rod([x+j(0.05), y+j(0.05), z+j(0.05)], [x+dx*L+j(0.16)*(1-Math.abs(dx)*0.6), y+dy*L+j(0.16)*(1-Math.abs(dy)*0.6), z+dz*L+j(0.14)], 0.013, 0.005, STRAW, 3); };
  // ---- what every one of them is: a pole with a bar lashed across it, in a little heaped earth
  const B = K.BAR, H = K.HEAD, lean = j(0.03);
  rod([0, -K.SINK, 0], [0, H+0.08, 0], 0.042, 0.034, POLE, 6); rod([-K.ARM, B+lean, 0.03], [K.ARM, B-lean, 0.03], 0.028, 0.024, POLE, 6); put(box(0.11, 0.11, 0.12), M4(0, B, 0.015, 0, 0, PI/4), ROPE);
  put(ico(0.2, 1), M4(0, -0.03, 0, 0, 0, 0, 1, 0.42, 1), EARTH); for(let i=0;i<4;i++) put(ico(0.07), M4(Math.sin(i*1.7+n)*0.17, 0.02, Math.cos(i*1.7+n)*0.17, i, i*2), STONE);
  // a body on the pole, wide at the shoulder or at the hem, and sleeves along the bar with straw hands
  const body = (set, hem, wide, top) => put(cyl(top || 0.2, wide, B+0.07-hem, 9), M4(0, (B+0.07+hem)/2, 0, 0, 0.2, 0, 1.12, 1, 0.72), set);
  const sleeves = (set, L, r) => { for(const s of [1, -1]){ put(cyl(r || 0.1, 0.115, L, 7), M4(s*(0.1+L/2), B-0.02-0.03*s*lean, 0.02, 0, 0, s*-(PI/2-0.07)), set); tuft(s*(0.1+L), B-0.03, 0.03, s, -0.25, 0, 0.17); } };
  const patch = (x, y, w, h, set, z) => put(box(w, h, 0.012), M4(x, y, z, -0.06, x*1.2, j(0.3)), set);
  const face = (r, z, stitched) => { for(const s of [1, -1]){ if(stitched) for(const q of [1, -1]) put(box(0.062, 0.014, 0.012), M4(s*r*0.42, H+0.03, z, 0, s*0.3, q*PI/4), INK); else put(cyl(0.022, 0.022, 0.014, 6), M4(s*r*0.42, H+0.03, z, PI/2, 0, 0), INK); }
    put(box(r*0.95, 0.013, 0.012), M4(0, H-0.07, z-0.006, -0.1), INK); for(let i=-1;i<=1;i++) put(box(0.012, 0.045, 0.014), M4(i*r*0.3, H-0.07, z-0.004, -0.1), INK); };
  const sackHead = (set, r) => { put(ico(r || 0.15, 1), M4(0, H, 0, 0, 0.3, 0, 0.95, 1.12, 0.95), set); put(cyl(0.075, 0.13, 0.07, 8), M4(0, H-0.19, 0), set); put(cyl(0.082, 0.082, 0.025, 8), M4(0, H-0.155, 0), ROPE); };
  const hat = (set, band, r, crown) => { put(cyl(r*0.96, r, 0.022, 11), M4(0, H+0.1, -0.01, -0.07, 0, 0.05), set); put(cyl(crown*0.72, crown, 0.15, 9), M4(0.004, H+0.18, -0.015, -0.07, 0, 0.05), set); put(cyl(crown*0.97, crown*1.03, 0.035, 9), M4(0, H+0.125, -0.011, -0.07, 0, 0.05), band); };
  const trousers = (set, y0, y1) => { for(const s of [1, -1]){ put(cyl(0.1, 0.085, y1-y0, 7), M4(s*0.1, (y0+y1)/2, 0, 0, 0, s*0.05), set); tuft(s*0.12, y0+0.02, 0, 0, -1, 0, 0.17, 6); } };
  if(k === 'pumpkin'){                                                             // a brown coat over stuffed trousers, and a carved pumpkin
    const COAT = S('#5d4430', '#553d2a', '#664b36'), ORANGE = S('#d9772b', '#cf6c22', '#e28537'), GREEN = S('#5f7a34', '#557030'), GLOW = S('#3a1d0c');
    trousers(S('#4d5358', '#454b50'), 0.42, 0.86); body(COAT, 0.66, 0.26); sleeves(COAT, 0.5, 0.11); put(box(0.02, 0.62, 0.02), M4(0, 1.02, 0.17, -0.08), S('#34261b')); for(let i=0;i<3;i++) put(cyl(0.02, 0.02, 0.02, 6), M4(0.045, 0.86+i*0.16, 0.18, PI/2), S('#c8b27a'));
    for(let i=0;i<8;i++){ const a = i*PI/4; put(ico(0.13, 1), M4(Math.sin(a)*0.075, H+0.02, Math.cos(a)*0.075, 0, a, 0, 0.66, 1.06, 0.9), ORANGE); } put(cyl(0.018, 0.032, 0.1, 5), M4(0.01, H+0.19, 0, 0.1, 0, 0.25), GREEN); put(box(0.13, 0.008, 0.08), M4(0.08, H+0.155, 0.02, 0.1, 0.5, -0.35), GREEN);
    for(const s of [1, -1]) put(cyl(0.004, 0.042, 0.03, 3), M4(s*0.073, H+0.055, 0.176, PI/2, 0, 0), GLOW); for(let i=-2;i<=2;i++) put(box(0.04, 0.032, 0.03), M4(i*0.038, H-0.045+Math.abs(i)*0.013, 0.184-Math.abs(i)*0.012, 0, i*0.2, i*0.3), GLOW);
  } else if(k === 'sack'){                                                         // sackcloth from head to hem, tied with rope
    body(SACK, 0.55, 0.27); sleeves(SACK, 0.44, 0.1); sackHead(S('#c7b184', '#bba577')); face(0.15, 0.145, true); put(cyl(0.222, 0.228, 0.045, 9), M4(0, 0.98, 0, 0, 0.2, 0, 1.12, 1, 0.74), ROPE); rod([0.06, 0.97, 0.18], [0.09, 0.72, 0.21], 0.014, 0.011, ROPE);
    for(let i=0;i<9;i++){ const a = i*0.7; tuft(Math.sin(a)*0.26, 0.57, Math.cos(a)*0.17, 0, -1, 0, 0.14, 2); } tuft(0, H+0.13, 0, 0, 1, -0.1, 0.16, 9); patch(-0.1, 1.17, 0.13, 0.12, S('#8c6a45'), 0.165); patch(0.11, 0.78, 0.14, 0.13, S('#7a7f58'), 0.19);
  } else if(k === 'bonnet'){                                                       // an old dress with an apron, and a bonnet
    const DRESS = S('#7d4a5c', '#744354', '#875266'), WHITE = S('#ddd3bd', '#d1c6ae'); put(cyl(0.16, 0.4, 0.72, 11), M4(0, 0.68, 0, 0, 0, 0, 1, 1, 0.85), DRESS); body(DRESS, 0.96, 0.17, 0.19); sleeves(DRESS, 0.42, 0.115);
    put(box(0.3, 0.56, 0.014), M4(0, 0.7, 0.262, -0.285), WHITE); put(cyl(0.178, 0.186, 0.06, 11), M4(0, 1.03, 0, 0, 0, 0, 1.06, 1, 0.88), WHITE); sackHead(SACK); face(0.15, 0.145);
    put(new THREE.SphereGeometry(0.185, 9, 6, 0, PI*2, 0, PI*0.62), M4(0, H+0.02, -0.035, -0.62), WHITE); put(new THREE.TorusGeometry(0.175, 0.03, 4, 11, PI*1.25), M4(0, H+0.01, 0.07, -0.15, 0, -PI*0.125), DRESS); for(const s of [1, -1]) tuft(s*0.12, H-0.02, 0.1, s*0.2, -1, 0.1, 0.17, 5);
  } else if(k === 'sail'){                                                         // for a fisherman: a smock of old sail, a scrap of net with floats, and a string of fish bones
    const SAIL = S('#cfc3a4', '#c4b797', '#d9ceb1'), NET = S('#7e7b65', '#6d6a56'), FLOAT = S('#b5502f', '#c05c38'), BONE = S('#e6dfcb'), BLUE = S('#4f6b7c', '#486272');
    trousers(BLUE, 0.4, 0.8); body(SAIL, 0.7, 0.28); sleeves(SAIL, 0.48, 0.115); for(let i=0;i<2;i++) put(cyl(0.231+i*0.022, 0.236+i*0.022, 0.05, 9), M4(0, 1.08-i*0.2, 0, 0, 0.2, 0, 1.12, 1, 0.74), BLUE); sackHead(SACK); face(0.15, 0.145, true); hat(S('#3f4a4f', '#384246'), ROPE, 0.25, 0.14);
    const P = (i, q) => [0.1+i*0.11, B-0.06-q*0.115-0.03*Math.sin(i*1.2), 0.15-i*0.012]; for(let i=0;i<5;i++) for(let q=0;q<5;q++){ if(i<4 && q<4){ rod(P(i, q), P(i+1, q+1), 0.006, 0.006, NET, 3); rod(P(i+1, q), P(i, q+1), 0.006, 0.006, NET, 3); } if(q === 4 && i%2 === 0) put(ico(0.035), M4(...P(i, q)), FLOAT); }
    rod([-0.58, B-0.02, 0.05], [-0.58, B-0.52, 0.05], 0.006, 0.006, ROPE, 3); for(let f=0;f<2;f++){ const y = B-0.2-f*0.24; put(box(0.055, 0.05, 0.02), M4(-0.58, y+0.07, 0.06), BONE); rod([-0.58, y+0.06, 0.06], [-0.58, y-0.09, 0.06], 0.007, 0.005, BONE, 3); for(let i=0;i<3;i++) put(box(0.07-i*0.014, 0.01, 0.01), M4(-0.58, y+0.025-i*0.033, 0.06), BONE); put(box(0.05, 0.03, 0.01), M4(-0.58, y-0.1, 0.06), BONE); }
  } else if(k === 'pot'){                                                          // the barest: a pot on a pole, and strips of rag that hang from the bar
    const IRON = S('#4a4c4f', '#414346', '#55585b'), RAG = [S('#8d3b32', '#813429'), S('#c9a24a', '#bb9540'), S('#4f6b7c', '#486272'), S('#cfc3a4', '#c4b797'), S('#5f7a4a', '#567042')];
    put(cyl(0.15, 0.125, 0.24, 10), M4(0, H+0.03, 0, 0.05, 0, 0.06), IRON); put(cyl(0.165, 0.165, 0.025, 10), M4(0, H-0.085, 0, 0.05, 0, 0.06), IRON); put(new THREE.TorusGeometry(0.13, 0.009, 4, 9, PI), M4(0, H+0.15, 0, 0.05, 0.3, 0.06), IRON); for(const s of [1, -1]) put(cyl(0.028, 0.028, 0.01, 7), M4(s*0.055, H+0.04, 0.142, PI/2), S('#d8d0b8'));
    const scarf = RAG[0]; put(cyl(0.09, 0.13, 0.09, 8), M4(0, H-0.15, 0), scarf); put(box(0.09, 0.34, 0.016), M4(0.07, H-0.34, 0.1, -0.12, 0, 0.1), scarf);
    for(let i=0;i<13;i++){ const x = -0.69+i*0.115, L = 0.34+rr()*0.3, set = RAG[(i*3+1)%5]; if(Math.abs(x) < 0.06) continue; put(box(0.085, L, 0.012), M4(x, B-L/2+0.02, 0.035+j(0.03), j(0.3), j(0.5), j(0.12)), set); put(box(0.09, 0.05, 0.075), M4(x, B, 0.03, 0, 0, j(0.2)), set); }
    for(const s of [1, -1]) tuft(s*K.ARM, B, 0.03, s, 0.1, 0, 0.13, 5);
  } else {                                                                         // the plain one: a blue shirt, patched, brown trousers and a straw hat
    const SHIRT = S('#56738a', '#4e6a80', '#5f7d95'); trousers(S('#6e5638', '#654e31', '#785f40'), 0.4, 0.82); body(SHIRT, 0.74, 0.22); sleeves(SHIRT, 0.48); patch(0.1, 1.12, 0.12, 0.13, S('#a8472a'), 0.158); patch(-0.09, 0.88, 0.13, 0.12, S('#c9a24a'), 0.165);
    sackHead(SACK); face(0.15, 0.145); hat(STRAW, S('#8d3b32'), 0.3, 0.15); tuft(0, B+0.1, 0.1, 0, 0.1, 1, 0.1, 7);
  }
  const pos = [], cl = [];
  for(const [g0, m, set] of parts){ const g = g0.index ? g0.toNonIndexed() : g0, Q = g.applyMatrix4(m).attributes.position; for(let i=0;i<Q.count;i+=3){ const c = set[(rr()*set.length)|0]; for(let q=0;q<3;q++){ pos.push(Q.getX(i+q), Q.getY(i+q), Q.getZ(i+q)); cl.push(c.r, c.g, c.b); } } g.dispose(); if(g !== g0) g0.dispose(); }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); o.computeVertexNormals(); o.userData.shared = true; return K.cache[k] = {body:o};
}
function buildScarecrow(seed, kind){
  const K = SCARECROW, k = K.KINDS.includes(kind) ? kind : K.KINDS[((seed|0)%K.KINDS.length+K.KINDS.length)%K.KINDS.length], g = new THREE.Group(), mesh = new THREE.Mesh(scarecrowGeos(k).body, chickMat);
  mesh.castShadow = mesh.receiveShadow = true; g.add(mesh); return {g, mesh, seed, variant:k};
}
function poseScarecrow(){}                                                         // it only stands there
