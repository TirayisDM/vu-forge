// node extract.js <villagers-united checkout> [--out dir] [--only name,name]
// Copies the models out of the game's index.html into library files, and adds any new one to library.toml. The game is only read.
const fs = require('fs'), path = require('path');
const { loadGame, freeNames, topNames } = require('./game.js');
const R = require('./runtime.js');
const MODELS = require('./models.js');

const cap = s => s[0].toUpperCase()+s.slice(1), kebab = s => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const indent = s => s.replace(/^\s*\n/, '').trimEnd().split('\n').map(l => l.trim() ? '  '+l : '').join('\n');

// One library file's text.
function modelCode(G, m){
  if(m.wrap) return header(G, m)+m.wrap+'\n';
  const own = typeof m.code === 'function' ? m.code(G) : m.code, first = (m.first ? m.first+'\n' : ''), fix = m.fix || (s => s);
  const parts = [m.paint && R.PAINT, m.bake && R.BAKE, m.tidy && R.TIDY].filter(Boolean).join('\n');
  const mine = [...topNames(first+parts+'\n'+own), ...Object.keys(R.STUBS)];
  const nulls = m.nulls || [], canvas = m.paint ? ['document'] : [];
  const c = G.closure(first+parts+'\n'+own, {stubs:[...mine, ...nulls, ...canvas], effects:m.effects || []});
  let game = c.list.map(d => fix(d.code)).join('\n');
  if(m.paint) game = game.replace(/document\.createElement\('canvas'\)/g, 'gameCanvas()').replace(/new THREE\.CanvasTexture\(/g, 'gameTile(');
  const used = freeNames(first+parts+'\n'+game+'\n'+own), stubs = Object.keys(R.STUBS).filter(k => used.has(k) && !topNames(first+own).has(k)).map(k => R.STUBS[k]).join('\n');
  const body = [stubs, nulls.length ? `const ${nulls.map(n => n+' = null').join(', ')};                      // parts of the game this model does not use` : '', first.trim(), parts,
    `// ---- from the game, word for word${m.paint ? ' (but for the two canvas calls, which go to gameCanvas and gameTile)' : ''}`, game, '// ---- the same model behind the library\'s three functions', own.trim()].filter(Boolean).join('\n');
  const N = m.name, U = N.toUpperCase(), F = cap(N);
  return header(G, m)+`const ${U} = (() => {\n${indent(body)}\n  return {geos, build, pose${m.exports ? ', '+m.exports : ''}};\n})();\n`+
    `function ${N}Geos(...a){ return ${U}.geos(...a); }\nfunction build${F}(${m.args || 'seed'}){ return ${U}.build(${m.args || 'seed'}); }\nfunction pose${F}(m, pose, t, dt){ ${U}.pose(m, pose, t, dt); }\n`;
}
function header(G, m){
  return `// ===== MODEL: ${m.name} =====\n// ${m.about}\n// Pivots: ${m.pivots || 'g (the whole model, on the ground)'}.\n// Poses: ${m.poses.join(', ')}.${m.note ? ' '+m.note : ''}\n// Source: the villagers-united game at ${G.commit}, copied out by tools/game-extract; change it there, not here.\n`;
}
// Adds the models that library.toml does not list yet. Entries that are there already are left as they are.
function listModels(file, models){
  const old = fs.readFileSync(file, 'utf8'), q = a => '['+a.map(s => JSON.stringify(s)).join(', ')+']';
  const add = models.filter(m => !old.includes(`file = "${kebab(m.name)}.js"`)).map(m => `\n[[model]]\nfile = "${kebab(m.name)}.js"\nkind = "${m.kind}"\ntags = ${q(m.tags)}\n${m.needs ? `needs = ${q(m.needs)}\n` : ''}example = false\nsource = "game"\n`);
  if(add.length) fs.writeFileSync(file, old.trimEnd()+'\n'+add.join('')); return add.length;
}
module.exports = {modelCode, kebab, MODELS};

if(require.main === module){
  const a = process.argv.slice(2), opt = k => { const i = a.indexOf(k); return i < 0 ? null : a.splice(i, 2)[1]; };
  const out = opt('--out') || path.join(__dirname, '../../library/models'), only = opt('--only');
  if(!a[0]){ console.error('usage: node extract.js <villagers-united checkout> [--out dir] [--only name,name]'); process.exit(2); }
  const G = loadGame(a[0]); let bad = 0, n = 0; const done = [];
  for(const m of MODELS){ if(only && !only.split(',').includes(m.name)) continue;
    try { const code = modelCode(G, m); fs.writeFileSync(path.join(out, kebab(m.name)+'.js'), code); n++; done.push(m); if(only) console.log(kebab(m.name)+'.js', code.length); }
    catch(e){ bad++; console.error(m.name+': '+e.message); } }
  const toml = path.join(out, '../library.toml'); if(fs.existsSync(toml)) console.log(`${listModels(toml, done)} added to library.toml`);
  console.log(`${n} models written to ${out}${bad ? ', '+bad+' failed' : ''}`); process.exit(bad ? 1 : 0);
}
