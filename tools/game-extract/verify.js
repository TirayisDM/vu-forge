// node verify.js <villagers-united checkout> [--lib dir] [--only name,name]
// Builds every extracted model twice, once from its library file and once inside the running game's own page, and compares
// every corner and colour in every pose. The page is served from memory with one line added; the game is only read.
// Needs Playwright with Chromium.
const fs = require('fs'), path = require('path');
const acorn = require('acorn');
const { chromium } = require('playwright');
const R = require('./runtime.js');
const { MODELS, kebab } = require('./extract.js');
const { loadGame } = require('./game.js');

const ASSETS = path.join(__dirname, '../../assets');
const TIMES = [0, 0.4, 1.3];

// In the page: a number for each pose of a model, from the placed corners and their colours to a tenth of a millimetre.
const measure = `window.__measure = (kit, poses, times) => { const out = {}; for(const seed of [1, 2]){ const m = kit.build(seed), root = m.g || m.group; for(const p of poses) for(const t of times){
  kit.pose(m, p, t, 0.016); root.updateMatrixWorld(true); let h = 0, n = 0; const v = new THREE.Vector3();
  const add = x => { h = (Math.imul(h, 31)+Math.round(x*1e4))|0; };
  const seen = o => { if(!o.visible) return; if(o.isMesh && o.geometry){ const P = o.geometry.attributes.position, C = o.geometry.attributes.color; n += P.count; for(let i=0;i<P.count;i++){ v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); add(v.x); add(v.y); add(v.z); if(C){ add(C.getX(i)); add(C.getY(i)); add(C.getZ(i)); } } } o.children.forEach(seen); };
  seen(root); out[seed+' '+p+' '+t] = n+':'+h; } } return out; };`;

async function main(){
  const a = process.argv.slice(2), opt = k => { const i = a.indexOf(k); return i < 0 ? null : a.splice(i, 2)[1]; };
  const lib = opt('--lib') || path.join(__dirname, '../../library/models'), only = opt('--only');
  if(!a[0]){ console.error('usage: node verify.js <villagers-united checkout> [--lib dir] [--only name,name]'); process.exit(2); }
  const G = loadGame(a[0]), end = G.html.lastIndexOf('})();'), page0 = G.html.slice(0, end)+'\nwindow.__inside = s => eval(s);\n'+G.html.slice(end);
  const harness = fs.readFileSync(path.join(ASSETS, 'harness.html'), 'utf8'), kitCode = [...harness.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('chickMat'));
  const br = await chromium.launch({args:['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
  const open = async html => { const pg = await br.newPage(); await pg.addInitScript('window.requestAnimationFrame = () => 0;');
    await pg.route('**/*', r => { const u = new URL(r.request().url()).pathname; if(u === '/') return r.fulfill({body:html, contentType:'text/html'}); if(u.endsWith('three.min.js')) return r.fulfill({path:path.join(ASSETS, 'three.min.js')}); return r.abort(); });
    await pg.goto('http://game.test/'); await pg.evaluate(measure); return pg; };
  const todo = MODELS.filter(m => !only || only.split(',').includes(m.name)), n = todo.length; let bad = 0;
  const worker = async () => { const fresh = async () => { const pg = await open(page0); await pg.evaluate(s => { window.__inside(s); }, LEVEL); return pg; };
    let game = await fresh(); const ours = await open(`<canvas id="c"></canvas><script src="three.min.js"></script><script>${kitCode}</script>`);
  for(let m; (m = todo.shift()); ){
    // the game's house materials change a little with each kind of building made, so every building gets a page of its own
    if(m.paint || m.wrap){ await game.close(); game = await fresh(); }
    const needs = (m.needs || []).map(f => fs.readFileSync(path.join(lib, f), 'utf8')).join('\n'), U = m.name.toUpperCase();
    try {
      const mine = await ours.evaluate(([code, poses, times]) => window.__measure((0, eval)(code), poses, times), [`(() => { ${needs}\n${fs.readFileSync(path.join(lib, kebab(m.name)+'.js'), 'utf8')}\n return ${U}; })()`, m.poses, TIMES]);
      const theirs = await game.evaluate(([code, poses, times]) => window.__measure(window.__inside(code), poses, times), [inside(G, m), m.poses, TIMES]);
      const off = Object.keys(mine).filter(k => mine[k] !== theirs[k]);
      if(off.length) bad++;
      console.log(off.length ? `DIFFERS ${m.name}: ${off.length} of ${Object.keys(mine).length}, first "${off[0]}" library ${mine[off[0]]} game ${theirs[off[0]]}` : `same    ${m.name}`);
    } catch(e){ bad++; console.log(`FAILED  ${m.name}: ${e.message.split('\n').slice(0, 3).join(' | ')}`); }
  } };
  await Promise.all([1, 2, 3].map(worker));
  await br.close(); console.log(`${n-bad} of ${n} models match the game`); process.exit(bad ? 1 : 0);
}

// The library models stand on flat empty ground (STUBS in runtime.js), so the game's land is levelled for the comparison.
const LEVEL = 'baseH = natH = rawH = groundH = surfH = walkH = () => 0; houseDoor = () => ({x:0, z:0, yaw:0});';

// A spec's `first` replaces some of the game's names. Inside the game those have to be set, not declared beside it.
function firstInside(G, first){
  return acorn.parse(first, {ecmaVersion:'latest'}).body.flatMap(n => n.declarations.map(d => {
    const own = G.defs.get(d.id.name), init = first.slice(d.init.start, d.init.end);
    if(own && own.code.startsWith('function')) return `${d.id.name} = ${init};`;
    if(init === '[]') return `${d.id.name}.length = 0;`;
    if(own && d.init.type === 'ObjectExpression' && G.defs.has(d.id.name)) return `Object.assign(${d.id.name}, ${init});`;
    return `${n.kind} ${d.id.name} = ${init};`; })).join(' ');
}

// The model's own wrapper, run where the game's names are the game's.
function inside(G, m){
  if(m.wrap){ const F = MODELS.find(x => x.name === 'farmhouse'); return `(() => { const FARMHOUSE = ${inside(G, F)};\n${m.wrap}\n return ${m.name.toUpperCase()}; })()`; }
  const own = typeof m.code === 'function' ? m.code(G) : m.code, parts = [m.paint && R.PAINT, m.bake && R.BAKE, m.tidy && R.TIDY].filter(Boolean).join('\n');
  // the software canvas has to stand in for the real one while the game paints its tiles, since bake() reads it back
  const swap = m.paint ? "document.createElement = t => t === 'canvas' ? gameCanvas() : Document.prototype.createElement.call(document, t); THREE.CanvasTexture = function(cv){ return gameTile(cv); };\n" : '';
  return `(() => { ${firstInside(G, m.first || '')}\n${parts}\n${swap}${own}\n return {geos, build, pose${m.exports ? ', '+m.exports : ''}}; })()`;
}
main();
