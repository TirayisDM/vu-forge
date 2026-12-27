// Small pieces that go into an extracted model next to the game's own code. Library models may only use chickMat with
// per-vertex colour, so anything the game draws with other materials, instancing or painted tiles is baked down by these.

// What the game's functions expect of the meadow round them: flat empty ground.
const STUBS = {
  scene:'const scene = {add(){}, remove(){}};',
  surfH:'const surfH = () => 0;', walkH:'const walkH = () => 0;', groundH:'const groundH = () => 0;', natH:'const natH = () => 0;', rawH:'const rawH = () => 0;',
  tidyName:"const tidyName = () => '';", heldSeed:'const heldSeed = s => s;', heldName:"const heldName = () => '';",
  renderer:'const renderer = {capabilities:{getMaxAnisotropy:() => 1}};'
};

// The game paints its shingles, rubble and flags on canvases. gameCanvas() is a stand-in that takes the same drawing calls
// and keeps a small grid of colours, which bake() reads back, one flat colour to a shingle or a stone.
const PAINT = `const gameCanvas = () => {
  const cv = {width:256, height:256, getContext:() => ctx}, N = 64; let px = null, K = 1, W = 0, H = 0, path = [], clip = null; const saved = [];
  const start = () => { if(px) return; K = N/Math.max(cv.width, cv.height); W = Math.round(cv.width*K); H = Math.round(cv.height*K); px = new Float32Array(W*H*4); };
  const rgba = s => { if(s[0] === '#') return [1, 3, 5].map(i => parseInt(s.slice(i, i+2), 16)/255).concat(1); const n = s.match(/[\\d.]+/g).map(Number); return [n[0]/255, n[1]/255, n[2]/255, n.length > 3 ? n[3] : 1]; };
  const inside = (P, x, y) => { let c = false; for(let i=0, j=P.length-1; i<P.length; j=i++){ const a = P[i], b = P[j]; if((a[1] > y) !== (b[1] > y) && x < (b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]) c = !c; } return c; };
  const area = (x0, y0, x1, y1, hit, style) => { start(); const c = rgba(style), out = ctx.globalCompositeOperation === 'destination-out';
    for(let j=Math.max(0, Math.floor(y0*K)); j<Math.min(H, y1*K); j++) for(let i=Math.max(0, Math.floor(x0*K)); i<Math.min(W, x1*K); i++){
      const x = (i+0.5)/K, y = (j+0.5)/K; if(x < x0 || x > x1 || y < y0 || y > y1 || (hit && !inside(hit, x, y)) || (clip && !inside(clip, x, y))) continue;
      const o = (j*W+i)*4, a = c[3]; if(out){ px[o+3] *= 1-a; continue; } const A = a+px[o+3]*(1-a); for(let k=0;k<3;k++) px[o+k] = A ? (c[k]*a+px[o+k]*px[o+3]*(1-a))/A : 0; px[o+3] = A; } };
  const ctx = {fillStyle:'#000000', strokeStyle:'#000000', lineWidth:1, globalCompositeOperation:'source-over',
    fillRect(x, y, w, h){ area(x, y, x+w, y+h, null, ctx.fillStyle); },
    strokeRect(x, y, w, h){ const l = ctx.lineWidth/2; for(const q of [[x-l, y-l, x+w+l, y+l], [x-l, y+h-l, x+w+l, y+h+l], [x-l, y, x+l, y+h], [x+w-l, y, x+w+l, y+h]]) area(q[0], q[1], q[2], q[3], null, ctx.strokeStyle); },
    beginPath(){ path = []; }, moveTo(x, y){ path.push([x, y]); }, lineTo(x, y){ path.push([x, y]); }, arcTo(x, y){ path.push([x, y]); }, closePath(){},
    quadraticCurveTo(cx, cy, x, y){ const p = path[path.length-1]; path.push([p[0]/4+cx/2+x/4, p[1]/4+cy/2+y/4], [x, y]); },
    ellipse(x, y, rx, ry, turn){ for(let i=0;i<10;i++){ const a = i*Math.PI/5, u = Math.cos(a)*rx, v = Math.sin(a)*ry; path.push([x+u*Math.cos(turn)-v*Math.sin(turn), y+u*Math.sin(turn)+v*Math.cos(turn)]); } },
    arc(x, y, r){ ctx.ellipse(x, y, r, r, 0); },
    fill(){ if(path.length > 2){ const X = path.map(p => p[0]), Y = path.map(p => p[1]); area(Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y), path, ctx.fillStyle); } },
    clip(){ clip = path; }, save(){ saved.push([clip, ctx.globalCompositeOperation]); }, restore(){ [clip, ctx.globalCompositeOperation] = saved.pop(); },
    measureText:() => ({width:0}), fillText(){} };
  // the mean colour of a patch, in the canvas's own 0..1 from the top left: [r, g, b, a]
  cv.mean = (u0, v0, u1, v1, wrap) => { start(); const s = [0, 0, 0, 0]; let n = 0;
    for(let j=0;j<4;j++) for(let i=0;i<4;i++){ let x = Math.floor((u0+(u1-u0)*(i+0.5)/4)*W), y = Math.floor((v0+(v1-v0)*(j+0.5)/4)*H); if(wrap){ x = ((x%W)+W)%W; y = ((y%H)+H)%H; } else { x = Math.min(W-1, Math.max(0, x)); y = Math.min(H-1, Math.max(0, y)); }
      const o = (y*W+x)*4, a = px[o+3]; for(let k=0;k<3;k++) s[k] += px[o+k]*a; s[3] += a; n++; }
    return s[3] ? [s[0]/s[3], s[1]/s[3], s[2]/s[3], s[3]/n] : [0, 0, 0, 0]; };
  return cv;
};
const gameTile = cv => ({cv, wrapS:0});`;

// bake(root, leave): everything under root, as one geometry in root's own space with a colour on every vertex. Copies of an
// InstancedMesh are written out, two-sided materials get both sides, and painted tiles are cut into their shingles.
const BAKE = `const bake = (root, leave) => {
  const pos = [], cl = [], back = new THREE.Matrix4(), M = new THREE.Matrix4(), I = new THREE.Matrix4(), v = new THREE.Vector3(), tint = new THREE.Color(), tmp = new THREE.Color();
  root.updateMatrixWorld(true); back.copy(root.matrixWorld).invert();
  const flat = o => {                                                              // one mesh as [x, y, z, r, g, b] corners, three to a triangle, before it is placed
    const g = o.geometry, P = g.attributes.position, C = g.attributes.color, U = g.attributes.uv, X = g.index, n = X ? X.count : P.count, out = [], at = i => X ? X.getX(i) : i;
    const mats = Array.isArray(o.material) ? o.material : null, run = mats ? g.groups : [{start:0, count:n, materialIndex:0}];
    for(const G of run){ const mat = mats ? mats[G.materialIndex] : o.material, base = mat.color, two = mat.side === THREE.DoubleSide;
      const corner = i => [P.getX(i), P.getY(i), P.getZ(i)], put = (A, B, D, ca, cb, cd) => { const w = [[A, ca], [B, cb], [D, cd]]; for(const [p, c] of w) out.push([p[0], p[1], p[2], c.r, c.g, c.b]); if(two) for(const [p, c] of [w[0], w[2], w[1]]) out.push([p[0], p[1], p[2], c.r, c.g, c.b]); };
      const vc = i => { const c = base.clone(); if(mat.vertexColors && C) c.r *= C.getX(i), c.g *= C.getY(i), c.b *= C.getZ(i); return c; }, end = Math.min(n, G.start+G.count);
      for(let i=G.start;i+2<end;i+=3){
        const a = at(i), b = at(i+1), d = at(i+2);
        if(!mat.map){ put(corner(a), corner(b), corner(d), vc(a), vc(b), vc(d)); continue; }
        const wrap = mat.map.wrapS === THREE.RepeatWrapping, paint = (u0, w0, u1, w1) => { const q = mat.map.cv.mean(u0, 1-w1, u1, 1-w0, wrap); return q[3] < 0.5 ? null : new THREE.Color(q[0], q[1], q[2]).convertSRGBToLinear().multiply(base); };
        if(i+5 >= end || at(i+3) !== b || at(i+5) !== d){ const u = (U.getX(a)+U.getX(b)+U.getX(d))/3, w = (U.getY(a)+U.getY(b)+U.getY(d))/3, c = paint(u-0.06, w-0.06, u+0.06, w+0.06); if(c) put(corner(a), corner(b), corner(d), c, c, c); continue; }
        const e = at(i+4), Q = [a, b, e, d].map(corner), uv = k => [U.getX(k), U.getY(k)], A = uv(a), B = uv(b), D = uv(d); i += 3;      // a face of four corners: a, b, e, d in order round it
        const turned = Math.abs(D[1]-A[1]) > Math.abs(D[0]-A[0]), [u0, u1, w0, w1] = turned ? [A[0], B[0], A[1], D[1]] : [A[0], D[0], A[1], B[1]], NU = wrap ? 8 : 16, NW = 8;
        const cuts = (p, q, n, off) => { const lo = Math.min(p, q), hi = Math.max(p, q), L = [lo]; for(let k=Math.floor(lo*n-off)+1; (k+off)/n < hi-1e-4; k++) if((k+off)/n > lo+1e-4) L.push((k+off)/n); L.push(hi); return L; };
        const place = (u, w) => { const fu = u1 === u0 ? 0 : (u-u0)/(u1-u0), fw = w1 === w0 ? 0 : (w-w0)/(w1-w0), s = turned ? fw : fu, t = turned ? fu : fw; return [0, 1, 2].map(k => (Q[0][k]*(1-s)+Q[3][k]*s)*(1-t)+(Q[1][k]*(1-s)+Q[2][k]*s)*t); };
        const cw = cuts(w0, w1, NW, 0), same = ((u1-u0)*(w1-w0) < 0) !== turned;                       // same: a cell drawn u then w runs the way the face does
        for(let j=0;j+1<cw.length;j++){ const row = ((Math.floor((1-(cw[j]+cw[j+1])/2)*NW)%2)+2)%2, cu = cuts(u0, u1, NU, wrap && row ? 0.5 : 0);
          for(let k=0;k+1<cu.length;k++){ const c = paint(cu[k], cw[j], cu[k+1], cw[j+1]); if(!c) continue; const p = [place(cu[k], cw[j]), place(cu[k+1], cw[j]), place(cu[k+1], cw[j+1]), place(cu[k], cw[j+1])]; if(same) p.reverse(); put(p[0], p[1], p[2], c, c, c); put(p[0], p[2], p[3], c, c, c); } }
      } }
    return out;
  };
  const walk = o => {
    if(!o.visible || (leave && leave.includes(o))) return;
    if(o.isMesh){ const T = flat(o), n = o.isInstancedMesh ? o.count : 1;
      for(let i=0;i<n;i++){
        M.copy(back).multiply(o.matrixWorld); tint.setRGB(1, 1, 1); if(o.isInstancedMesh){ o.getMatrixAt(i, I); M.multiply(I); if(o.instanceColor) o.getColorAt(i, tint); }
        const flip = M.determinant() < 0; for(let k=0;k<T.length;k++){ const q = T[flip && k%3 ? k-(k%3)+3-(k%3) : k]; v.set(q[0], q[1], q[2]).applyMatrix4(M); pos.push(v.x, v.y, v.z); tmp.setRGB(q[3], q[4], q[5]).multiply(tint); cl.push(tmp.r, tmp.g, tmp.b); } } }
    for(const k of o.children) walk(k);
  };
  walk(root);
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); out.computeVertexNormals(); out.userData.shared = true; return out;
};
const solid = (geo, parent) => { const m = new THREE.Mesh(geo, chickMat); m.castShadow = true; m.receiveShadow = true; if(parent) parent.add(m); return m; };`;

// tidy(roots): a model made of the game's own meshes, with the few that use another material repainted for chickMat.
const TIDY = `const tidy = (...roots) => { for(const r of roots) r.traverse(o => { if(!o.isMesh) return; if(o.material !== chickMat){ const kids = o.children.slice(), up = o.parent; if(up) up.remove(o); const p = [o.position.clone(), o.quaternion.clone(), o.scale.clone()], seen = o.visible; o.position.set(0, 0, 0); o.quaternion.set(0, 0, 0, 1); o.scale.set(1, 1, 1); o.visible = true; o.updateMatrixWorld(true); o.geometry = bake(o, kids); o.material = chickMat; o.position.copy(p[0]); o.quaternion.copy(p[1]); o.scale.copy(p[2]); o.visible = seen; if(up) up.add(o); } o.castShadow = true; }); };`;

module.exports = {STUBS, PAINT, BAKE, TIDY};
