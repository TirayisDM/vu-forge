// Reads the game's index.html (never writes to it) and answers "what does this piece of code need?".
const fs = require('fs'), path = require('path'), acorn = require('acorn'), scope = require('eslint-scope');
const { execFileSync } = require('child_process');

const PARSE = {ecmaVersion:2022, sourceType:'script', ranges:true, locations:true};
// what every library model may use without bringing it along
const GLOBALS = new Set(['THREE', 'col', 'mulberry', 'chickMat', ...Object.getOwnPropertyNames(globalThis)]);

// names a piece of code uses but doesn't define
function freeNames(code){
  const ast = acorn.parse(code, PARSE), top = scope.analyze(ast, {ecmaVersion:2022, sourceType:'script', ignoreEval:true}).globalScope;
  const own = new Set(top.variables.map(v => v.name));
  return new Set(top.through.map(r => r.identifier.name).filter(n => !own.has(n)));
}

// names a piece of code defines at its top level
function topNames(code){ return new Set(scope.analyze(acorn.parse(code, PARSE), {ecmaVersion:2022, sourceType:'script'}).globalScope.variables.map(v => v.name)); }

function loadGame(repo){
  const html = fs.readFileSync(path.join(repo, 'src/index.html'), 'utf8');
  const m = [...html.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)].sort((a, b) => b[1].length-a[1].length)[0];
  const src = m[1], line0 = html.slice(0, m.index+m[0].indexOf(src)).split('\n').length;
  const body = acorn.parse(src, PARSE).body.find(n => n.type === 'ExpressionStatement').expression.callee.body.body;
  const defs = new Map(), effects = [];
  const patNames = p => p.type === 'Identifier' ? [p.name] : p.type === 'ArrayPattern' ? p.elements.filter(Boolean).flatMap(patNames) : p.type === 'ObjectPattern' ? p.properties.flatMap(q => patNames(q.value || q.argument)) : p.type === 'AssignmentPattern' ? patNames(p.left) : [];
  body.forEach(n => {
    if(n.type === 'FunctionDeclaration') defs.set(n.id.name, {at:n.start, code:src.slice(n.start, n.end)});
    else if(n.type === 'VariableDeclaration') for(const d of n.declarations){ const e = {at:d.start, code:n.kind+' '+src.slice(d.start, d.end)+';'}; for(const x of patNames(d.id)) defs.set(x, e); }
    else if(n.type === 'ExpressionStatement'){ let r = n.expression; while(r.callee || r.object || r.left) r = r.callee || r.object || r.left; if(r.type === 'Identifier') effects.push({on:r.name, at:n.start, code:src.slice(n.start, n.end)}); }
    else if((n.type === 'ForInStatement' || n.type === 'ForOfStatement') && n.right.type === 'Identifier') effects.push({on:n.right.name, at:n.start, code:src.slice(n.start, n.end)});
  });
  const uses = new Map(), needs = d => { if(!uses.has(d)) uses.set(d, freeNames(d.code)); return uses.get(d); };
  let commit = ''; try { commit = execFileSync('git', ['-C', repo, 'rev-parse', '--short', 'HEAD']).toString().trim(); } catch(e){}
  const G = {src, html, line0, commit, defs, effects, needs, freeNames,
    lineOf: at => line0+src.slice(0, at).split('\n').length-1,
    // Every declaration `code` needs from the game, in the game's order. effects: names whose follow-up statements
    // (geometry.translate(...) and the like) must come along too.
    closure(code, {stubs = [], effects:fx = []} = {}){
      const skip = new Set([...GLOBALS, ...stubs]), got = new Set(), missing = new Set(), todo = [...freeNames(code)];
      const add = names => { for(const n of names) if(!skip.has(n)) todo.push(n); };
      add([]); const seen = new Set();
      while(todo.length){ const n = todo.pop(); if(skip.has(n) || seen.has(n)) continue; seen.add(n);
        const d = defs.get(n); if(!d){ missing.add(n); continue; }
        if(!got.has(d)){ got.add(d); add(needs(d)); }
        if(fx.includes(n)) for(const e of effects) if(e.on === n && !got.has(e)){ got.add(e); add(needs(e)); } }
      if(missing.size) throw new Error('not in the game: '+[...missing].join(', '));
      return {names:[...seen], list:[...got].sort((a, b) => a.at-b.at)};
    },
    fn(name){ const d = defs.get(name); if(!d) throw new Error('no '+name+' in the game'); return d.code; },
    // part of a function's body, word for word: from the text `from` up to (not including) the text `to`
    slice(name, from, to){ const c = G.fn(name), a = c.indexOf(from); if(a < 0) throw new Error(`"${from}" is no longer in ${name}`);
      const b = to === undefined ? c.length : c.indexOf(to, a+from.length); if(b < 0) throw new Error(`"${to}" is no longer in ${name}`); return c.slice(a, b); }
  };
  return G;
}
module.exports = {loadGame, freeNames, topNames, GLOBALS};
