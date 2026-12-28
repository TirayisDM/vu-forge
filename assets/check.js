/* vu-forge checker: builds the model, runs every pose, measures it and renders four views of each pose.
   Writes the result to window.__result. Config comes from window.__CFG (set in cfg.js). */
(function(){
  const CFG = window.__CFG, R = {ok:false, errors:window.__errors.slice(), warnings:[], poses:{}, geos:{}};
  window.__result = null;
  const fail = msg => { R.errors.push(msg); };
  const look = n => { try { return (0, eval)(n); } catch(e){ return undefined; } };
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
    for(const s of [2, 3, 17]) buildFn(s);                       // other seeds must build too
    const m = buildFn(1);
    if(!m || !m.g || !m.g.isGroup) throw new Error('build' + Name + '(1) must return {g: THREE.Group, ...}');
    const roots = [m.g, ...(m.extra || [])];
    const scene = new THREE.Scene(); roots.forEach(r => scene.add(r));
    // name every group the build returned (m.bucket, m.legs[2]...) so meshes can be reported by part
    for(const [k, v] of Object.entries(m)){
      if(v && v.isObject3D && !v.name) v.name = k;
      if(Array.isArray(v)) v.forEach((x, i) => { if(x && x.isObject3D && !x.name) x.name = k + '[' + i + ']'; });
    }
    const meshList = [];
    roots.forEach(r => r.traverse(o => { if(o.isMesh) meshList.push(o); }));
    const label = (o, i) => { for(let p = o; p; p = p.parent){ if(p.name && p.name !== 'g') return p.name; } return 'body'; };   // meshes straight in m.g are the static body
    const labels = meshList.map((o, i) => label(o, i));
    labels.forEach((l, i) => { if(labels.indexOf(l) !== i) labels[i] = l + '#' + i; });

    const v = new THREE.Vector3();
    const meshBox = o => {   // world-space box of a mesh's own vertices (exact, unlike Box3.setFromObject in r128)
      const b = new THREE.Box3(), P = o.geometry.attributes.position;
      const n = Math.min(P.count, o.geometry.drawRange.count === Infinity ? P.count : o.geometry.drawRange.count);
      for(let i = 0; i < n; i++){ v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); b.expandByPoint(v); }
      return b;
    };
    const visible = o => { for(let p = o; p; p = p.parent){ if(!p.visible) return false; } return true; };
    const measure = () => {
      roots.forEach(r => r.updateMatrixWorld(true));
      let meshes = 0, tris = 0; const box = new THREE.Box3(), bad = new Set(), boxes = [];
      meshList.forEach((o, i) => {
        if(!visible(o)) { boxes.push(null); return; }
        meshes++;
        const ge = o.geometry, n = ge.index ? ge.index.count : ge.attributes.position.count;
        tris += Math.min(n, ge.drawRange.count === Infinity ? n : ge.drawRange.count) / 3;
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
              problems:[...bad], floating, boxes, matrices:meshList.map(o => o.matrixWorld.clone())};
    };
    const settle = p => { let t = 0; for(let i = 0; i < 90; i++){ poseFn(m, p, t, 1/30); t += 1/30; } };   // 3 s so eased poses settle

    const poses = CFG.poses.length ? CFG.poses : ['stand'];
    settle(poses[0]);
    const first = measure();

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
    const shown = poses.slice(0, CFG.renderPoses || 6), CELL = 300, LBL = 26;
    const sheet = document.createElement('canvas'); sheet.width = CELL*4; sheet.height = shown.length*(CELL+LBL);
    const sx = sheet.getContext('2d'); sx.fillStyle = '#ffffff'; sx.fillRect(0, 0, sheet.width, sheet.height);
    const small = document.createElement('canvas'); small.width = small.height = 768;
    R.images = {};

    for(const p of poses){
      settle(p);
      const r = measure(); R.poses[p] = r;
      r.problems.forEach(x => { if(!R.errors.includes(x)) fail(x); });
      if(Math.abs(r.lowestY) > CFG.lowestYTol) R.warnings.push('pose "' + p + '": lowest y is ' + r.lowestY + ' m (should be within ±' + CFG.lowestYTol + ')');
      if(r.meshes > CFG.maxMeshes) fail('pose "' + p + '": ' + r.meshes + ' meshes, budget is ' + CFG.maxMeshes);
      if(r.triangles > CFG.maxTriangles) fail('pose "' + p + '": ' + r.triangles + ' triangles, budget is ' + CFG.maxTriangles);
      if(r.floating.length) R.warnings.push('pose "' + p + '": not touching the ground or the rest of the model: ' + r.floating.join('; '));
      // which parts moved compared with the first pose (by world matrix), so a reviewer can see what follows what
      r.moved = meshList.map((o, i) => {
        const a = first.matrices[i].elements, b = r.matrices[i].elements;
        return a.some((x, k) => Math.abs(x - b[k]) > 0.01) ? labels[i] : null;
      }).filter(Boolean);
      if(shown.includes(p)){
        render();
        const row = shown.indexOf(p);
        sx.fillStyle = '#333'; sx.font = 'bold 18px sans-serif'; sx.fillText('pose: ' + p, 8, row*(CELL+LBL) + 19);
        for(let i = 0; i < 4; i++) sx.drawImage(canvas, (i % 2)*512, (i >> 1)*512, 512, 512, i*CELL, row*(CELL+LBL) + LBL, CELL, CELL);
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
    fail(String(e && e.message || e) + (at ? ' at ' + at.trim().replace(/^at /, '').replace(/file:\/\/\S*\//, '') : ''));
  }
  R.ok = !R.errors.length;
  window.__result = R;
})();
