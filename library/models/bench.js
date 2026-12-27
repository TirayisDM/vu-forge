// ===== MODEL: bench =====
// A low backless wooden bench for four: two thick wavy-edged planks on three pairs of splayed legs, tied by a long stretcher. Size: 2.74 m long x 0.38 m high x 0.40 m deep (9 x 1.25 x 1.3 ft). Meshes: 1. Triangles: 556.
// Pivots: none, it is rigid. The long side runs along x; people can sit facing +z or -z.
// Poses: rest. Extra groups: none.
const BENCH = {
  LENGTH:2.74, DEPTH:0.36, SEAT:0.38,                                          // the planks: length, front to back, and height of the sitting surface, m
  SEATS:[-1.02, -0.34, 0.34, 1.02],                                             // x of the middle of each of the four places, 0.68 m apart (a villager is 0.66 m across the arms)
  VARIANTS:3, cache:{}                                                         // 0 honey oak, 1 weathered grey, 2 dark stain
};
function benchGeos(v){
  v = v || 0; if(BENCH.cache[v]) return BENCH.cache[v];
  const B = BENCH, rr = mulberry(6113+v*97), rnd = (a, b) => a+(b-a)*rr();
  const TONES = [
    {plank:['#a47c4e', '#96703f', '#ad8658'], leg:['#7f5c38', '#755332', '#886440'], end:['#c49c69', '#b88f5c'], peg:['#5c4128']},
    {plank:['#a09787', '#938a7b', '#aaa192'], leg:['#7d7466', '#736a5d', '#867d6f'], end:['#b8ad9a', '#aca18e'], peg:['#5a5248']},
    {plank:['#7d5839', '#724f32', '#876141'], leg:['#5f4229', '#573b25', '#694a30'], end:['#94704a', '#896642'], peg:['#33231a']}][v];
  const pos = [], cl = [], one = set => col(set[(rr()*set.length) | 0]);
  const tri = (a, b, c, k) => { for(const p of [a, b, c]) pos.push(p[0], p[1], p[2]); cl.push(k.r, k.g, k.b, k.r, k.g, k.b, k.r, k.g, k.b); };
  // skins a run of matching rings of points into one closed timber; side(i, j) and cap give the colours
  const loft = (rings, side, cap) => {
    const start = pos.length, n = rings[0].length;
    for(let i=0;i<rings.length-1;i++) for(let j=0;j<n;j++){ const a = rings[i][j], b = rings[i][(j+1) % n], c = rings[i+1][(j+1) % n], d = rings[i+1][j], k = side(i, j); tri(a, b, c, k); tri(a, c, d, k); }
    const A = rings[0], Z = rings[rings.length-1]; for(let j=1;j<n-1;j++){ tri(A[0], A[j+1], A[j], cap); tri(Z[0], Z[j], Z[j+1], cap); }
    let vol = 0; for(let i=start;i<pos.length;i+=9){ const [ax, ay, az, bx, by, bz, cx, cy, cz] = pos.slice(i, i+9); vol += ax*(by*cz-bz*cy)+ay*(bz*cx-bx*cz)+az*(bx*cy-by*cx); }
    if(vol < 0) for(let i=start;i<pos.length;i+=9) for(let k=0;k<3;k++){ const s = pos[i+3+k]; pos[i+3+k] = pos[i+6+k]; pos[i+6+k] = s; }     // always faces outward
  };
  const slab = (x, y, z, w, d) => [[x-w/2, y, z-d/2], [x+w/2, y, z-d/2], [x+w/2, y, z+d/2], [x-w/2, y, z+d/2]];                              // a level rectangle
  const timber = (bottom, top, set) => { const c = one(set); loft([bottom, top], () => c, one(TONES.end)); };
  const beam = (x0, x1, y, z, h, d, set) => { const at = x => [[x, y-h/2, z-d/2], [x, y+h/2, z-d/2], [x, y+h/2, z+d/2], [x, y-h/2, z+d/2]], c = one(set); loft([at(x0), at(x1)], () => c, one(TONES.end)); };
  const cross = (x, y, len, h, w, set) => { const at = z => [[x-w/2, y-h/2, z], [x-w/2, y+h/2, z], [x+w/2, y+h/2, z], [x+w/2, y-h/2, z]], c = one(set); loft([at(-len/2), at(len/2)], () => c, one(TONES.end)); };
  // ---- the seat: two planks, straight where they meet, wavy and chamfered on the outside, a little uneven in length ----
  const TH = 0.065, GAP = 0.007, N = 10, ch = 0.016;
  for(const s of [1, -1]){
    const x0 = -B.LENGTH/2+(s < 0 ? 0.025 : 0), x1 = B.LENGTH/2-(s > 0 ? 0.03 : 0), rings = [], base = col(TONES.plank[s > 0 ? 0 : 1]), ph = rnd(0, 6);
    for(let i=0;i<=N;i++){
      const u = i/N, x = x0+(x1-x0)*u, out = B.DEPTH/2-0.012+0.012*Math.sin(u*7+ph)*(0.6+0.4*rr()), y = B.SEAT, b = y-TH-rnd(0, 0.006);
      rings.push([[x, y, s*GAP], [x, y, s*(out-ch)], [x, y-ch, s*out], [x, b+ch, s*(out-0.004)], [x, b, s*(out-ch*1.4)], [x, b, s*GAP]]);
    }
    const shade = Array.from({length:N}, () => rnd(0.95, 1.05)), lit = [1.06, 1.14, 0.94, 0.82, 0.76, 0.7];                                  // rubbed pale along the top edge, darker below
    loft(rings, (i, j) => base.clone().multiplyScalar(shade[i]*lit[j]), one(TONES.end));
  }
  // ---- three trestles: a batten under the planks, two splayed legs cut flat at the ground, and a low cross rail ----
  const under = B.SEAT-TH+0.004;
  for(const x of [-1.04, 0, 1.04]){
    const lean = Math.sign(x)*0.05;
    cross(x, under-0.025, 0.3, 0.055, 0.12, TONES.leg);
    for(const s of [1, -1]) timber(slab(x+lean, 0, s*0.165, 0.07, 0.066), slab(x, under-0.01, s*0.1, 0.09, 0.08), TONES.leg);
    cross(x+lean*0.6, 0.135, 0.33, 0.055, 0.045, TONES.leg);
    for(const s of [1, -1]) for(const dx of [-0.03, 0.03]) timber(slab(x+dx, B.SEAT-0.01, s*0.09, 0.024, 0.024), slab(x+dx, B.SEAT+0.003, s*0.09, 0.02, 0.02), TONES.peg);   // peg heads holding plank to batten
  }
  beam(-1.17, 1.17, 0.175, 0, 0.06, 0.045, TONES.leg);                                                                                        // the stretcher, resting on the cross rails
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
  out.computeVertexNormals(); out.userData.shared = true;
  return BENCH.cache[v] = {body:out};
}
function buildBench(seed){
  const variant = (((seed === undefined ? 1 : seed) >>> 0)+BENCH.VARIANTS-1) % BENCH.VARIANTS, g = new THREE.Group(), mesh = new THREE.Mesh(benchGeos(variant).body, chickMat);
  mesh.castShadow = true; mesh.receiveShadow = true; g.add(mesh);
  return {g, mesh, seed, variant};
}
function poseBench(m, pose, t, dt){ /* rigid: 'rest' is the only pose and nothing moves */ }
