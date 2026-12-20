/* vu-forge checker: builds the model, runs every pose, measures it and renders four views.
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
    const measure = () => {
      let meshes = 0, tris = 0, low = Infinity; const box = new THREE.Box3(), v = new THREE.Vector3();
      scene.updateMatrixWorld(true);
      const bad = new Set();
      scene.traverseVisible(o => {
        if(!o.isMesh) return;
        meshes++;
        const ge = o.geometry, n = ge.index ? ge.index.count : ge.attributes.position.count;
        const dr = ge.drawRange, cnt = Math.min(n, dr.count === Infinity ? n : dr.count);
        tris += cnt / 3;
        if(o.material !== chickMat) bad.add('a mesh does not use chickMat');
        if(!o.castShadow) bad.add('a mesh has castShadow = false');
        const P = ge.attributes.position;
        for(let i = 0; i < P.count; i++){ v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); low = Math.min(low, v.y); box.expandByPoint(v); }
      });
      const size = box.getSize(new THREE.Vector3());
      return {meshes, triangles:Math.round(tris), lowestY:+low.toFixed(3), size:[+size.x.toFixed(2), +size.y.toFixed(2), +size.z.toFixed(2)], problems:[...bad]};
    };
    const poses = CFG.poses.length ? CFG.poses : ['stand'];
    for(const p of poses){
      let t = 0; const dt = 1/30;
      for(let i = 0; i < 90; i++){ poseFn(m, p, t, dt); t += dt; }      // 3 s so eased poses settle
      const r = measure(); R.poses[p] = r;
      r.problems.forEach(x => { if(!R.errors.includes(x)) fail(x); });
      if(Math.abs(r.lowestY) > CFG.lowestYTol) R.warnings.push('pose "' + p + '": lowest y is ' + r.lowestY + ' m (should be within ±' + CFG.lowestYTol + ')');
      if(r.meshes > CFG.maxMeshes) fail('pose "' + p + '": ' + r.meshes + ' meshes, budget is ' + CFG.maxMeshes);
      if(r.triangles > CFG.maxTriangles) fail('pose "' + p + '": ' + r.triangles + ' triangles, budget is ' + CFG.maxTriangles);
    }
    // put the first pose back and render front, side, back and three-quarter above, villager-sized post for scale
    { let t = 0; for(let i = 0; i < 90; i++){ poseFn(m, poses[0], t, 1/30); t += 1/30; } }
    const first = R.poses[poses[0]];
    const hemi = new THREE.HemisphereLight(col('#dcefff'), col('#7f9355'), 0.78); scene.add(hemi);
    const sun = new THREE.DirectionalLight(col('#ffe3b5'), 1.25); sun.castShadow = true;
    const span = Math.max(first.size[0], first.size[1], first.size[2], 1.8);
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, {left:-span*1.5, right:span*1.5, top:span*1.5, bottom:-span*1.5, near:1, far:span*12});
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
    sun.position.set(0.62, 0.62, 0.38).normalize().multiplyScalar(span*5); scene.add(sun, sun.target);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(span*8, span*8), new THREE.MeshStandardMaterial({color:col('#a8c46c'), roughness:1}));
    ground.rotation.x = -Math.PI/2; ground.receiveShadow = true; scene.add(ground);
    // 1.8 m grey post (a villager's height) beside the model's left side, for scale; the side view looks from the other side
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.8, 0.25), new THREE.MeshStandardMaterial({color:col('#8a8f96'), roughness:0.9}));
    scene.updateMatrixWorld(true);
    const mbox = new THREE.Box3(); roots.forEach(r => mbox.expandByObject(r));
    post.position.set(mbox.max.x + 0.5, 0.9, (mbox.min.z + mbox.max.z) / 2); post.castShadow = true; scene.add(post);
    scene.background = col('#eef0dc');
    const all = mbox.clone().expandByObject(post), c = all.getCenter(new THREE.Vector3()), radius = all.getSize(new THREE.Vector3()).length() / 2;
    const cam = new THREE.PerspectiveCamera(42, 1, 0.05, 600), d = radius / Math.sin(THREE.MathUtils.degToRad(21)) * 1.02;
    const views = [[0, 0, 1], [-1, 0, 0], [0, 0, -1], [0.62, 0.55, 0.56]];   // front (+z), left side (-x), back, three-quarter above
    renderer.setScissorTest(true);
    views.forEach((p, i) => {
      const x = (i % 2) * 512, y = (1 - (i >> 1)) * 512;
      cam.position.set(c.x + p[0]*d, c.y + p[1]*d, c.z + p[2]*d); cam.lookAt(c);
      renderer.setViewport(x, y, 512, 512); renderer.setScissor(x, y, 512, 512); renderer.render(scene, cam);
    });
    R.image = canvas.toDataURL('image/png');
    R.summary = first;
  } catch(e){
    // keep the message plus the first model.js line in the stack, so the model knows where it broke
    const at = String(e && e.stack || '').split('\n').find(l => l.includes('model.js'));
    fail(String(e && e.message || e) + (at ? ' at ' + at.trim().replace(/^at /, '').replace(/file:\/\/\S*\//, '') : ''));
  }
  R.ok = !R.errors.length;
  window.__result = R;
})();
