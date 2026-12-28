// ===== MODEL: fence =====
// Modular post-and-rail wooden fence, lifted from the horse paddock's fencing, that follows the ground: posts stand dead upright at every point, and the three rails run from post to post at the ground's own slope, so on a hill the rails tilt while the posts stay plumb. Draw it along any path of points over any ground.
// Size: 1.4 m (4.6 ft) tall above the ground at each post, posts 0.16 m (6.3 in) square every 2.5 m (8.2 ft) or closer where the ground bumps, sunk 0.35 m (1.1 ft) into the ground so a slope never leaves one floating. Rails 0.05 x 0.14 m at 0.45, 0.85 and 1.25 m above the ground, nailed to one face of the posts. Same timber, rail heights and spacing as the paddock. Meshes: 1 (the whole run, merged). Triangles: 12 a post + 36 a span (a 10 m straight run: 204).
// Origin: the path's own frame. Path points are [x, z] in the fence group's local space; ground(x, z) gives the ground height there in the same space (default: flat at 0).
// Pivots: none (nothing moves). Poses: rest, build (posts go in, then rails, as m.progress runs 0 to 1). Extra groups: none.
const FENCE = {
  HEIGHT:1.4, SPAN:2.5, MIN_SPAN:0.9, RAILS:[0.45, 0.85, 1.25],               // m: height above ground, longest span between posts, shortest span a bump may split down to, rail heights above ground
  POST:0.16, TOP:0.05, SINK:0.35, RAIL:[0.05, 0.14], OVER:0.06,                // m: post square, post above the top of the fence, post below ground, rail thickness and depth, how far a rail runs past a post's centre
  TOL:0.12,                                                                    // m: if the ground between two posts rises or dips more than this off the straight line, a post goes in there
  WOOD:[['#8a6f52', '#7f664b', '#957a5b'], ['#9a958a', '#8e897e', '#a6a196'], ['#5c4634', '#523f2f', '#664e3a']],   // natural, weathered grey, dark stained (the paddock's)
  RAILC:[null, null, ['#e8e2d4', '#ddd6c6', '#f0ebdf']],                                                              // the dark-stained fence has whitewashed rails
  VARIANTS:['natural wood', 'weathered grey', 'dark stain, whitewashed rails']
};
// The geometry for one run: path [[x, z], ...], ground(x, z) -> y, opts {closed, side, startPost, endPost}. Returns {body, posts, spans}.
// Not cached: every run has its own shape. Each run's geometry is its own (userData.shared is false), so the game may dispose it with the run.
function fenceGeos(v, path, ground, o){
  const F = FENCE, S = a => a.map(col), WD = S(F.WOOD[v]), RL = F.RAILC[v] ? S(F.RAILC[v]) : WD;
  const gy = ground || (() => 0), rr = mulberry(7717+v*29+path.length*131);
  o = Object.assign({closed:false, side:1, startPost:true, endPost:true}, o || {});
  // ---- where the posts go: every corner, evenly between corners at no more than SPAN, and more where the ground bumps ----
  const pts = path.map(p => [p[0], p[1]]); if(o.closed && pts.length > 2) pts.push(pts[0]);
  const posts = [], P = (x, z) => ({x, z, y:gy(x, z)});
  for(let s=0;s<pts.length-1;s++){
    const [x0, z0] = pts[s], [x1, z1] = pts[s+1], len = Math.hypot(x1-x0, z1-z0); if(len < 1e-3) continue;
    const n = Math.max(1, Math.ceil(len/F.SPAN-0.05));
    for(let i=(posts.length ? 1 : 0);i<=n;i++) posts.push(Object.assign(P(x0+(x1-x0)*i/n, z0+(z1-z0)*i/n), {seg:s}));
  }
  if(o.closed && posts.length > 1) posts.pop();                               // the loop's last post is its first
  const split = (A, B, out, depth) => {                                       // the rails run straight, so a hump or hollow between two posts gets a post of its own
    const len = Math.hypot(B.x-A.x, B.z-A.z); if(len < 2*F.MIN_SPAN || depth > 6) return;
    let worst = 0, wt = 0;
    for(let k=1;k<8;k++){ const t = k/8, d = Math.abs(gy(A.x+(B.x-A.x)*t, A.z+(B.z-A.z)*t)-(A.y+(B.y-A.y)*t)); if(d > worst){ worst = d; wt = t; } }
    if(worst <= F.TOL) return;
    wt = Math.min(1-F.MIN_SPAN/len, Math.max(F.MIN_SPAN/len, wt));
    const M = Object.assign(P(A.x+(B.x-A.x)*wt, A.z+(B.z-A.z)*wt), {seg:A.seg, extra:true});
    split(A, M, out, depth+1); out.push(M); split(M, B, out, depth+1);
  };
  const all = [], N = posts.length, spanCount = o.closed ? N : N-1;
  for(let i=0;i<N;i++){ all.push(posts[i]); if(i < spanCount) split(posts[i], posts[(i+1) % N], all, 0); }
  // ---- build: one post each, three sheared rails each span ----
  const parts = [], spans = [], up = new THREE.Vector3(0, 1, 0);
  const M4 = (x, y, z, ry) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry || 0, 0)), new THREE.Vector3(1, 1, 1));
  const dirAt = i => {                                                        // a post faces along the fence (the average of its two spans at a corner)
    const a = all[(i-1+all.length) % all.length], b = all[(i+1) % all.length], open = !o.closed;
    const p = open && i === 0 ? all[0] : a, q = open && i === all.length-1 ? all[i] : b;
    return Math.atan2(q.x-p.x, q.z-p.z);
  };
  const postH = F.HEIGHT+F.TOP+F.SINK, sc = all.length > 1 ? (o.closed ? all.length : all.length-1) : 0;
  for(let i=0;i<all.length;i++){
    if(!o.closed && ((i === 0 && !o.startPost) || (i === all.length-1 && !o.endPost))) continue;      // joining an existing fence: its post is already there
    const p = all[i]; parts.push([new THREE.BoxGeometry(F.POST, postH, F.POST), M4(p.x, p.y-F.SINK+postH/2, p.z, dirAt(i)+(rr()-0.5)*0.15), WD, 'post']);   // dead upright: turned a little, never leaned
  }
  const off = (F.POST+F.RAIL[0])/2*o.side;
  for(let i=0;i<sc;i++){
    const A = all[i], B = all[(i+1) % all.length], dx = B.x-A.x, dz = B.z-A.z, len = Math.hypot(dx, dz), ux = dx/len, uz = dz/len, slope = (B.y-A.y)/len;
    const nx = -uz*off, nz = ux*off;                                          // to the side the rails are nailed on (side 1: the right hand, walking the path)
    spans.push({a:A, b:B, length:len, slope});
    for(const h of F.RAILS){
      const j = (rr()-0.5)*0.03, a = new THREE.Vector3(A.x+nx-ux*F.OVER, A.y+h+j-slope*F.OVER, A.z+nz-uz*F.OVER), b = new THREE.Vector3(B.x+nx+ux*F.OVER, B.y+h+j+slope*F.OVER, B.z+nz+uz*F.OVER);
      // a unit box mapped so its ends stand plumb against the posts and its depth is measured straight up: it shears with the slope instead of tipping
      const ax = new THREE.Vector3(uz, 0, -ux).multiplyScalar(F.RAIL[0]), ay = up.clone().multiplyScalar(F.RAIL[1]), az = b.clone().sub(a), c = a.clone().add(b).multiplyScalar(0.5);
      if(ax.clone().cross(ay).dot(az) < 0) ax.negate();                       // keep the faces turned outward
      const m = new THREE.Matrix4().set(ax.x, ay.x, az.x, c.x, ax.y, ay.y, az.y, c.y, ax.z, ay.z, az.z, c.z, 0, 0, 0, 1);
      parts.push([new THREE.BoxGeometry(1, 1, 1), m, RL, 'rail']);
    }
  }
  // ---- merge, posts first, then rails (so 'build' can show them going in) ----
  const pos = [], cl = []; let postTris = 0;
  for(const [g0, m, set, kind] of parts){ const g = g0.toNonIndexed(); g.applyMatrix4(m); const Q = g.attributes.position;
    for(let i=0;i<Q.count;i+=3){ const c = set[(rr()*set.length)|0]; for(let k=0;k<3;k++){ pos.push(Q.getX(i+k), Q.getY(i+k), Q.getZ(i+k)); cl.push(c.r, c.g, c.b); } if(kind === 'post') postTris++; }
    g.dispose(); g0.dispose(); }
  const body = new THREE.BufferGeometry(); body.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); body.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
  body.computeVertexNormals(); body.userData.shared = false; body.userData.postTris = postTris;
  return {body, posts:all.map(p => ({x:p.x, y:p.y, z:p.z, extra:!!p.extra})), spans};
}
// seed picks the timber (1 natural, 2 weathered grey, 3 dark stain with whitewashed rails). path: [[x, z], ...] at least 2 points. ground(x, z) -> y.
// opts: closed (true: last point joins the first), side (1 or -1: which face of the posts the rails go on), startPost / endPost (false: leave out the end post,
// when this run starts or ends on a post that is already standing, so modules chain without doubled posts).
function buildFence(seed, path, ground, opts){
  const v = ((seed || 1)-1+300) % 3, geo = fenceGeos(v, path || [[-5, 0], [5, 0]], ground, opts), g = new THREE.Group();
  const mesh = new THREE.Mesh(geo.body, chickMat); mesh.castShadow = true; mesh.receiveShadow = true; g.add(mesh);
  const length = geo.spans.reduce((s, sp) => s+sp.length, 0), P = geo.posts, last = P[P.length-1], prev = P[P.length-2] || last;
  // ends: where a following module should start, and which way this one was heading, so the game can chain runs (start the next with startPost:false)
  const ends = {start:{x:P[0].x, y:P[0].y, z:P[0].z}, end:{x:last.x, y:last.y, z:last.z, dir:Math.atan2(last.x-prev.x, last.z-prev.z)}};
  return {g, mesh, seed, variant:FENCE.VARIANTS[v], posts:P, spans:geo.spans, ends, length, tris:geo.body.attributes.position.count/3, postTris:geo.body.userData.postTris, progress:1};
}
function poseFence(m, pose, t, dt){
  // rest: all there. build: posts go in first (the first 60%), then the rails, by drawing more of the merged mesh; the game drives m.progress 0 to 1.
  const p = pose === 'build' ? Math.max(0, Math.min(1, m.progress)) : 1, pt = m.postTris, rt = m.tris-pt;
  const tris = p < 0.6 ? Math.floor(pt*p/0.6/12)*12 : pt+Math.floor(rt*(p-0.6)/0.4/12)*12;
  m.mesh.geometry.setDrawRange(0, (p >= 1 ? m.tris : tris)*3);
}
