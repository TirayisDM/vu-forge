/* vu-forge checker: builds the model, runs every pose, measures it and renders four views of each pose.
   Writes the result to window.__result. Config comes from window.__CFG (set in cfg.js). */
(function(){
  const CFG = window.__CFG, R = {ok:false, errors:window.__errors.slice(), warnings:[], poses:{}, geos:{}};
  window.__result = null;
  const fail = msg => { R.errors.push(msg); };
  const look = n => { try { return (0, eval)(n); } catch(e){ return undefined; } };
  // names the building kit doesn't have, used in the code the model wrote (CFG.kitCode): only looked at when something broke
  const kitHints = () => {
    const kit = look('STRUCTUREKIT'), parts = look('BUILDINGPARTS'); if(!CFG.kitCode || !kit || !parts) return;
    const s = parts.on(kit.site(1)), near = (n, list) => { const d = (a, b) => { const m = [...Array(b.length+1).keys()]; for(let i=1;i<=a.length;i++){ let p = m[0]; m[0] = i; for(let j=1;j<=b.length;j++){ const q = m[j]; m[j] = Math.min(m[j]+1, m[j-1]+1, p+(a[i-1].toLowerCase() === b[j-1].toLowerCase() ? 0 : 1)); p = q; } } return m[b.length]; }; return list.map(x => [d(n, x), x]).sort((a, b) => a[0]-b[0]).slice(0, 3).map(x => x[1]).join(', '); };
    const names = re => [...new Set([...CFG.kitCode.matchAll(re)].map(m => m[1]))], fns = Object.keys(s).filter(k => typeof s[k] === 'function');
    for(const n of names(/\bs\.(\w+)\s*\(/g)) if(!fns.includes(n)) fail('the building kit has no s.' + n + '(); the closest are ' + near(n, fns));
    for(const n of names(/\bC\.(\w+)/g)) if(!kit.C[n]) fail('there is no colour set C.' + n + '; the closest are ' + near(n, Object.keys(kit.C)));
  };
  try {
    if(R.errors.length) throw new Error('model.js did not load');
    const Name = CFG.name.charAt(0).toUpperCase() + CFG.name.slice(1);
    const geosFn = look(CFG.name + 'Geos'), buildFn = look('build' + Name), poseFn = look('pose' + Name);
    if(typeof geosFn !== 'function') throw new Error('missing function ' + CFG.name + 'Geos');
    // geometry: every entry should be a BufferGeometry with per-vertex colour and userData.shared.
    // Called with no arguments (the default variant); in full mode a geometry function that needs arguments is only a warning.
    let geos = null;
    try { geos = geosFn(); } catch(e){
      if(CFG.mode === 'geos') throw e;
      R.warnings.push(CFG.name + 'Geos() cannot be called with no arguments (' + e.message + '); geometry checks skipped, build checks still run');
    }
    let geoTris = 0;
    if(geos){
      for(const [k, ge] of Object.entries(geos)){
        if(!(ge && ge.isBufferGeometry)) continue;
        const tris = (ge.index ? ge.index.count : ge.attributes.position.count) / 3;
        geoTris += tris; R.geos[k] = tris;
        if(!ge.attributes.color) fail('geometry "' + k + '" has no color attribute (colour must be per-vertex)');
        if(!ge.userData.shared) R.warnings.push('geometry "' + k + '" is missing userData.shared = true');
      }
      if(!Object.keys(R.geos).length) fail(CFG.name + 'Geos() returned no BufferGeometry');
      if(geosFn() !== geos) R.warnings.push(CFG.name + 'Geos() is not cached (a second call built new geometry)');
    }
    R.geoTriangles = geoTris;
    if(CFG.mode === 'geos'){ R.ok = !R.errors.length; window.__result = R; return; }

    if(typeof buildFn !== 'function') throw new Error('missing function build' + Name);
    if(typeof poseFn !== 'function') throw new Error('missing function pose' + Name);
    const seeds = CFG.seeds && CFG.seeds.length ? CFG.seeds : [1];
    for(const s of [2, 3, 17]) if(!seeds.includes(s)) buildFn(s);   // other seeds must build too
    let m = buildFn(seeds[0]);
    if(!m || !m.g || !m.g.isGroup) throw new Error('build' + Name + '(1) must return {g: THREE.Group, ...}');
    const scene = new THREE.Scene();
    // the meshes are listed again for every pose, because a model may add some (snow, flowers) or swap them
    let roots = [], meshList = [], labels = [];
    const show = () => { roots.forEach(r => scene.remove(r)); roots = [m.g, ...(m.extra || [])]; roots.forEach(r => scene.add(r)); };
    const label = o => { for(let p = o; p; p = p.parent){ if(p.name && p.name !== 'g') return p.name; } return 'body'; };   // meshes straight in m.g are the static body
    const list = () => {
      // name every group the build returned (m.bucket, m.legs[2]...) so meshes can be reported by part
      for(const [k, v] of Object.entries(m)){
        if(v && v.isObject3D && !v.name) v.name = k;
        if(Array.isArray(v)) v.forEach((x, i) => { if(x && x.isObject3D && !x.name) x.name = k + '[' + i + ']'; });
      }
      meshList = []; roots.forEach(r => r.traverse(o => { if(o.isMesh) meshList.push(o); }));
      labels = meshList.map(label); labels.forEach((l, i) => { if(labels.indexOf(l) !== i) labels[i] = l + '#' + i; });
    };
    show();

    const v = new THREE.Vector3();
    const meshBox = o => {   // world-space box of a mesh's own vertices (exact, unlike Box3.setFromObject in r128)
      const b = new THREE.Box3(), P = o.geometry.attributes.position;
      const n = Math.min(P.count, o.geometry.drawRange.count === Infinity ? P.count : o.geometry.drawRange.count);
      const copies = o.isInstancedMesh ? o.count : 1, at = new THREE.Matrix4();
      for(let c = 0; c < copies; c++){ if(o.isInstancedMesh){ o.getMatrixAt(c, at); at.premultiply(o.matrixWorld); } else at.copy(o.matrixWorld); for(let i = 0; i < n; i++){ v.fromBufferAttribute(P, i).applyMatrix4(at); b.expandByPoint(v); } }
      if(P.count && !(isFinite(b.min.x + b.max.x) && isFinite(b.min.y + b.max.y) && isFinite(b.min.z + b.max.z)) && n) fail('part "' + label(o) + '" has corners that are not numbers (a missing or wrong argument somewhere)');
      return b;
    };
    const visible = o => { for(let p = o; p; p = p.parent){ if(!p.visible) return false; } return true; };
    const measure = () => {
      list();
      roots.forEach(r => r.updateMatrixWorld(true));
      let meshes = 0, tris = 0; const box = new THREE.Box3(), bad = new Set(), boxes = [];
      meshList.forEach((o, i) => {
        if(!visible(o)) { boxes.push(null); return; }
        meshes++;
        const ge = o.geometry, n = ge.index ? ge.index.count : ge.attributes.position.count;
        tris += Math.min(n, ge.drawRange.count === Infinity ? n : ge.drawRange.count) / 3 * (o.isInstancedMesh ? o.count : 1);
        if(o.material !== chickMat) bad.add('a mesh (' + labels[i] + ') does not use chickMat');
        if(!o.castShadow) bad.add('a mesh (' + labels[i] + ') has castShadow = false');
        const b = meshBox(o); boxes.push(b.isEmpty() ? null : b); if(!b.isEmpty()) box.union(b);
      });
      const size = box.getSize(new THREE.Vector3());
      // floating parts: group meshes whose boxes touch (2 cm slack); a group that doesn't reach the ground floats
      const parent = boxes.map((_, i) => i), find = i => parent[i] === i ? i : (parent[i] = find(parent[i]));
      boxes.forEach((a, i) => boxes.forEach((b, j) => { if(j > i && a && b && a.clone().expandByScalar(0.02).intersectsBox(b)) parent[find(i)] = find(j); }));
      const groups = {};
      boxes.forEach((b, i) => { if(b) (groups[find(i)] = groups[find(i)] || []).push(i); });
      const floating = Object.values(groups).filter(g => Math.min(...g.map(i => boxes[i].min.y)) > 0.05).map(g => g.map(i => labels[i]).join(' + '));
      return {meshes, triangles:Math.round(tris), lowestY:+box.min.y.toFixed(3), size:[+size.x.toFixed(2), +size.y.toFixed(2), +size.z.toFixed(2)],
              problems:[...bad], floating, boxes, matrices:new Map(meshList.map(o => [o, o.matrixWorld.clone()]))};
    };
    // the space the model takes on its plot: everything lower than 2 m, and everything (roofs may hang over)
    const plot = () => { const low = new THREE.Box3(), all = new THREE.Box3(); meshList.forEach(o => { if(!visible(o) || o.isInstancedMesh) return; const P = o.geometry.attributes.position; for(let i = 0; i < P.count; i++){ v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); all.expandByPoint(v); if(v.y < 2) low.expandByPoint(v); } }); return {low, all}; };
    // pieces of the static body that touch nothing which stands on the ground. A piece is a run of triangles that share corners; pieces are joined when their boxes meet (4 cm slack)
    const loose = () => {
      const o = meshList.find(o => !o.isInstancedMesh && label(o) === 'body'); if(!o || o.geometry.index) return [];
      const P = o.geometry.attributes.position.array, id = new Map(), up = [], find = i => { while(up[i] !== i) i = up[i] = up[up[i]]; return i; }, corner = [];
      for(let i = 0; i < P.length; i += 3){ const k = P[i].toFixed(3) + ',' + P[i+1].toFixed(3) + ',' + P[i+2].toFixed(3); if(!id.has(k)){ id.set(k, up.length); up.push(up.length); } corner.push(id.get(k)); }
      for(let i = 0; i < corner.length; i += 3){ up[find(corner[i+1])] = find(corner[i]); up[find(corner[i+2])] = find(corner[i]); }
      const boxes = new Map(); for(let i = 0; i < corner.length; i++){ const k = find(corner[i]); if(!boxes.has(k)) boxes.set(k, new THREE.Box3()); boxes.get(k).expandByPoint(v.set(P[i*3], P[i*3+1], P[i*3+2])); }
      const all = [...boxes.values()].sort((a, b) => a.min.x - b.min.x), done = new Uint8Array(all.length), queue = [], S = 0.04, wide = all.reduce((a, b) => Math.max(a, b.max.x - b.min.x), 0); all.forEach((b, i) => { if(b.min.y < 0.12){ done[i] = 1; queue.push(i); } });
      const first = x => { let a = 0, b = all.length; while(a < b){ const m = (a + b) >> 1; if(all[m].min.x < x) a = m + 1; else b = m; } return a; };
      while(queue.length){ const a = all[queue.pop()]; for(let j = first(a.min.x - S - wide); j < all.length && all[j].min.x <= a.max.x + S; j++){ const b = all[j]; if(done[j] || b.max.x < a.min.x - S || b.min.y > a.max.y + S || b.max.y < a.min.y - S || b.min.z > a.max.z + S || b.max.z < a.min.z - S) continue; done[j] = 1; queue.push(j); } }
      return all.filter((b, i) => !done[i]).map(b => { const c = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3()); return [c, z]; }).sort((a, b) => b[1].length() - a[1].length());
    };
    const settle = p => { let t = 0; for(let i = 0; i < 90; i++){ poseFn(m, p, t, 1/30); t += 1/30; } };   // 3 s so eased poses settle

    const poses = CFG.poses.length ? CFG.poses : ['stand'];
    settle(poses[0]);
    let first = measure();
    R.pivots = {}; for(const [k, o] of Object.entries(m)) if(k !== 'g' && o && o.isObject3D && o.children.length){ o.getWorldPosition(v); R.pivots[k] = [+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2)]; }

    // scene for pictures: lights, ground and a 1.8 m post (a villager's height) beside the model's left side
    const span = Math.max(first.size[0], first.size[1], first.size[2], 1.8);
    const hemi = new THREE.HemisphereLight(col('#dcefff'), col('#7f9355'), 0.78); scene.add(hemi);
    const sun = new THREE.DirectionalLight(col('#ffe3b5'), 1.25); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, {left:-span*1.5, right:span*1.5, top:span*1.5, bottom:-span*1.5, near:1, far:span*12});
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
    sun.position.set(0.62, 0.62, 0.38).normalize().multiplyScalar(span*5); scene.add(sun, sun.target);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(span*8, span*8), new THREE.MeshStandardMaterial({color:col('#a8c46c'), roughness:1}));
    ground.rotation.x = -Math.PI/2; ground.receiveShadow = true; scene.add(ground);
    const mbox = new THREE.Box3(); first.boxes.forEach(b => { if(b) mbox.union(b); });
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.8, 0.25), new THREE.MeshStandardMaterial({color:col('#8a8f96'), roughness:0.9}));
    post.position.set(mbox.max.x + 0.5, 0.9, (mbox.min.z + mbox.max.z) / 2); post.castShadow = true; scene.add(post);
    scene.background = col('#eef0dc');
    const all = mbox.clone().expandByObject(post), c = all.getCenter(new THREE.Vector3()), radius = all.getSize(new THREE.Vector3()).length() / 2;
    const cam = new THREE.PerspectiveCamera(42, 1, 0.05, 600), d = radius / Math.sin(THREE.MathUtils.degToRad(21)) * 1.02;
    const views = [[0, 0, 1], [-1, 0, 0], [0, 0, -1], [0.62, 0.55, 0.56]];   // front (+z), left side (-x), back, three-quarter above
    const render = () => {
      renderer.setScissorTest(true);
      views.forEach((p, i) => {
        const x = (i % 2) * 512, y = (1 - (i >> 1)) * 512;
        cam.position.set(c.x + p[0]*d, c.y + p[1]*d, c.z + p[2]*d); cam.lookAt(c);
        renderer.setViewport(x, y, 512, 512); renderer.setScissor(x, y, 512, 512); renderer.render(scene, cam);
      });
      renderer.setScissorTest(false);
    };
    // contact sheet: one row per pose, four views across, pose name on the left of each row
    const rows = []; seeds.forEach((seed, i) => poses.forEach((p, j) => rows.push({seed, p, turn:i, name:(CFG.seedNames && CFG.seedNames[i] ? CFG.seedNames[i] + ': ' : seeds.length > 1 ? 'seed ' + seed + ': ' : '') + p, shown:j < (CFG.renderPoses || 6)})));
    const shown = rows.filter(r => r.shown).map(r => r.name), CELL = 300, LBL = 26;
    const sheet = document.createElement('canvas'); sheet.width = CELL*4; sheet.height = shown.length*(CELL+LBL);
    const sx = sheet.getContext('2d'); sx.fillStyle = '#ffffff'; sx.fillRect(0, 0, sheet.width, sheet.height);
    const small = document.createElement('canvas'); small.width = small.height = 768;
    R.images = {};

    let turn = 0;
    for(const row of rows){
      if(row.turn !== turn){ turn = row.turn; m = buildFn(row.seed); show(); settle(poses[0]); first = measure(); }
      const p = row.name; settle(row.p);
      const r = measure(); R.poses[p] = r;
      if(row.p === poses[0]){                                       // the bare model: its plot, how much there is of it, and pieces hanging in the air
        const {low, all} = plot(), n = x => +x.toFixed(2); R.plot = low.isEmpty() ? null : {x0:n(low.min.x), x1:n(low.max.x), z0:n(low.min.z), z1:n(low.max.z)};
        if(CFG.plot && !all.isEmpty()){ const q = CFG.plot, out = []; for(const [b, over, what] of [[low, 0.12, 'below 2 m'], [all, 0.7, 'counting overhanging roofs']]){ if(b.isEmpty()) continue; const e = {'left (-x)':q.x0-b.min.x, 'right (+x)':b.max.x-q.x1, 'back (-z)':q.z0-b.min.z, 'front (+z)':b.max.z-q.z1}; for(const k in e) if(e[k] > over) out.push(k + ' by ' + e[k].toFixed(2) + ' m ' + what); }
          if(out.length) fail('pose "' + p + '": it reaches outside its plot (x ' + q.x0 + ' to ' + q.x1 + ', z ' + q.z0 + ' to ' + q.z1 + '): ' + out.join('; '));
          else if((low.max.x-low.min.x)*(low.max.z-low.min.z) < 0.4*(q.x1-q.x0)*(q.z1-q.z0)) R.warnings.push('pose "' + p + '": it covers less than half of its plot (x ' + q.x0 + ' to ' + q.x1 + ', z ' + q.z0 + ' to ' + q.z1 + ')'); }
        if(CFG.minTriangles && r.triangles < CFG.minTriangles) R.warnings.push('pose "' + p + '": only ' + r.triangles + ' triangles; finished models of this kind have at least ' + CFG.minTriangles + ', so it probably looks bare');
        if(CFG.loose){ const air = loose(); if(air.length) R.warnings.push('pose "' + p + '": ' + air.length + ' piece(s) of the body hang in the air, touching nothing: ' + air.slice(0, 4).map(([c, z]) => 'one ' + z.x.toFixed(2) + ' x ' + z.y.toFixed(2) + ' x ' + z.z.toFixed(2) + ' m at (' + c.x.toFixed(2) + ', ' + c.y.toFixed(2) + ', ' + c.z.toFixed(2) + ')').join('; ')); }
      }
      r.problems.forEach(x => { if(!R.errors.includes(x)) fail(x); });
      if(Math.abs(r.lowestY) > CFG.lowestYTol) R.warnings.push('pose "' + p + '": lowest y is ' + r.lowestY + ' m (should be within ±' + CFG.lowestYTol + ')');
      if(r.meshes > CFG.maxMeshes) fail('pose "' + p + '": ' + r.meshes + ' meshes, budget is ' + CFG.maxMeshes);
      if(r.triangles > CFG.maxTriangles) fail('pose "' + p + '": ' + r.triangles + ' triangles, budget is ' + CFG.maxTriangles);
      if(r.floating.length) R.warnings.push('pose "' + p + '": not touching the ground or the rest of the model: ' + r.floating.join('; '));
      // which parts moved compared with the first pose (by world matrix), so a reviewer can see what follows what
      r.moved = meshList.map((o, i) => {
        const was = first.matrices.get(o); if(!was) return labels[i] + ' (added)';
        const a = was.elements, b = r.matrices.get(o).elements;
        return a.some((x, k) => Math.abs(x - b[k]) > 0.01) ? labels[i] : null;
      }).filter(Boolean);
      if(shown.includes(p)){
        render();
        const at = shown.indexOf(p);
        sx.fillStyle = '#333'; sx.font = 'bold 18px sans-serif'; sx.fillText((seeds.length > 1 ? '' : 'pose: ') + p, 8, at*(CELL+LBL) + 19);
        for(let i = 0; i < 4; i++) sx.drawImage(canvas, (i % 2)*512, (i >> 1)*512, 512, 512, i*CELL, at*(CELL+LBL) + LBL, CELL, CELL);
        const s2 = small.getContext('2d'); s2.drawImage(canvas, 0, 0, 1024, 1024, 0, 0, 768, 768);
        R.images[p] = small.toDataURL('image/jpeg', 0.85);
      }
      delete r.boxes; delete r.matrices; delete r.problems;
    }
    R.parts = labels;
    R.image = sheet.toDataURL('image/png');
  } catch(e){
    // keep the message plus the first model.js line in the stack, so the model knows where it broke
    const at = String(e && e.stack || '').split('\n').find(l => l.includes('model.js'));
    const before = R.errors.length; try { kitHints(); } catch(e2){}
    if(R.errors.length === before || CFG.mode === 'full') fail(String(e && e.message || e) + (at ? ' at ' + at.trim().replace(/^at /, '').replace(/file:\/\/\S*\//, '') : ''));
  }
  R.ok = !R.errors.length;
  window.__result = R;
})();
