// VU Forge window. Talks to the Rust side through Tauri commands; the Rust side does all the work.
const T = window.__TAURI__;
const invoke = (cmd, args) => T.core.invoke(cmd, args);
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));

const STATUS = {queued:'queued', working:'working', flagged:'stuck', done:'ready to review', approved:'approved', rejected:'rejected', cancelled:'cancelled'};
const STEP = {plan:'planning', design:'designing', gather:'putting the designs together', geos:'shaping parts', rig:'rigging and poses', review:'reviewing', pick:'picking the best version',
              revise:'revising', note:'writing notes', commit:'saving'};
const part = c => c.label ? `design ${c.candidate}, ${c.label}` : `version ${c.candidate}`;      // a design of a building, or a version of another model
let selected = null, selectedLib = null, running = false, tab = 'preview';

// ---------- log ----------
function log(line){
  const el = $('log'), atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 20;
  el.textContent += line + '\n';
  const lines = el.textContent.split('\n'); if(lines.length > 600) el.textContent = lines.slice(-500).join('\n');
  if(atEnd) el.scrollTop = el.scrollHeight;
}
$('log-clear').onclick = () => { $('log').textContent = ''; };
const fail = e => { log('problem: ' + e); return null; };

// ---------- pages ----------
function show(page){
  document.querySelectorAll('.page').forEach(p => p.classList.toggle('show', p.id === 'page-' + page));
  document.querySelectorAll('nav button[data-page]').forEach(b => b.classList.toggle('on', b.dataset.page === page));
  if(page === 'queue') refresh();
  if(page === 'library') loadLibrary();
  if(page === 'settings') loadSettings();
}
document.querySelectorAll('nav button[data-page]').forEach(b => b.onclick = () => show(b.dataset.page));

// ---------- preview (an iframe with the kit's renderer; the model code runs inside it) ----------
function preview(container, run){
  container.innerHTML = '';
  if(!run || !run.code){ container.innerHTML = '<div class="empty" style="padding:30px">No model file yet.</div>'; return; }
  const f = document.createElement('iframe'); f.src = 'preview.html';
  const onMsg = ev => { if(ev.source === f.contentWindow && ev.data && ev.data.previewReady){ f.contentWindow.postMessage(run, '*'); window.removeEventListener('message', onMsg); } };
  window.addEventListener('message', onMsg);
  container.appendChild(f);
}

// ---------- queue ----------
async function refresh(){
  const rows = await invoke('list_requests').catch(fail); if(!rows) return;
  const parents = rows.filter(r => !r.parent_id).reverse();       // newest first
  const kids = id => rows.filter(r => r.parent_id === id);
  $('requests').innerHTML = parents.length ? '' : '<div class="small" style="padding:8px">The queue is empty. Describe a model above and press Add to queue, then Start.</div>';
  for(const r of parents){
    const d = document.createElement('div'); d.className = 'req' + (r.id === selected ? ' sel' : '');
    const step = r.status === 'working' || r.status === 'queued' ? (STEP[r.step] || r.step || '') : '';
    d.innerHTML = `<div class="top"><span class="name">${esc(r.name || 'new model')}</span>
      <span class="badge b-${r.status}">${esc(STATUS[r.status] || r.status)}</span>
      ${step ? `<span class="small">${esc(step)}${r.attempts ? ' (try ' + (r.attempts + 1) + ')' : ''}</span>` : ''}
      <span class="grow"></span>${r.score != null ? `<span class="small">score ${Math.round(r.score)}</span>` : ''}</div>
      <div class="prompt" title="${esc(r.prompt)}">${esc(r.prompt)}</div>` +
      kids(r.id).map(k => `<div class="sub">${esc(part(k))}: ${esc(STATUS[k.status] || k.status)}${k.step && k.status !== 'done' ? ', ' + esc(STEP[k.step] || k.step) : ''}${k.score != null ? ', score ' + Math.round(k.score) : ''}</div>`).join('');
    d.onclick = () => { selected = r.id; refresh(); detail(r.id); };
    $('requests').appendChild(d);
  }
}

$('add').onclick = async () => {
  const id = await invoke('queue_request', {prompt:$('prompt').value, name:$('pname').value}).catch(fail);
  if(id){ $('prompt').value = ''; $('pname').value = ''; selected = id; refresh(); detail(id); }
};

async function detail(id, keepTab){
  const d = await invoke('request_detail', {id}).catch(fail); if(!d) return;
  const r = d.request, el = $('detail');
  if(!keepTab) tab = d.run ? 'preview' : (d.errors.length ? 'problems' : 'plan');
  const tabs = [['preview', 'Preview', d.run], ['views', 'All poses', d.sheet], ['review', 'Review', d.review], ['note', 'Notes', d.note],
                ['plan', 'Plan', d.plan], ['code', 'Code', d.run], ['problems', 'Problems', d.errors.length]].filter(t => t[2]);
  if(!tabs.some(t => t[0] === tab)) tab = tabs.length ? tabs[0][0] : 'plan';
  el.innerHTML = `<div class="dhead"><h2>${esc(r.name || 'new model')} <span class="badge b-${r.status}">${esc(STATUS[r.status] || r.status)}</span>
      ${r.score != null ? `<span class="small">review score ${Math.round(r.score)} of 100</span>` : ''}</h2>
      <div class="small">${esc(r.prompt)}</div>
      ${d.candidates.length ? `<div class="small">${d.candidates[0].label ? 'Designs' : 'Versions'}: ${d.candidates.map(c => `<a href="#" data-cand="${c.id}">${esc(part(c))}</a> (${esc(STATUS[c.status] || c.status)}${c.score != null ? ', ' + Math.round(c.score) : ''})`).join(' · ')}</div>` : ''}
      <div class="small">Files: <code>${esc(d.folder)}</code></div></div>
    <div class="tabs">${tabs.map(t => `<button data-tab="${t[0]}" class="${t[0] === tab ? 'on' : ''}">${t[1]}</button>`).join('')}</div>
    <div class="tabbody" id="tabbody"></div>
    <div class="actions" id="actions"></div>`;
  el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; detail(id, true); });
  el.querySelectorAll('[data-cand]').forEach(a => a.onclick = ev => { ev.preventDefault(); detail(+a.dataset.cand); });
  const body = $('tabbody');
  if(tab === 'preview') preview(body, d.run);
  if(tab === 'views') body.innerHTML = `<img src="${d.sheet}">`;
  if(tab === 'note') body.innerHTML = `<pre>${esc(d.note)}</pre>`;
  if(tab === 'code') body.innerHTML = `<pre class="mono">${esc(d.run.code)}</pre>`;
  if(tab === 'plan') body.innerHTML = `<pre class="mono">${esc(JSON.stringify(d.plan, null, 2))}</pre>`;
  if(tab === 'problems') body.innerHTML = `<pre>${d.errors.map(e => `[${esc(e.stage)}]\n${esc(e.message)}`).join('\n\n')}</pre>`;
  if(tab === 'review'){
    const checks = (d.review.checks || []).map(c => `<tr><td class="${c.pass ? 'pass' : 'fail'}">${c.pass ? '✓' : '✗'}</td><td><b>${esc(c.id)}</b></td><td>${esc(c.note)}</td></tr>`).join('');
    body.innerHTML = `<table class="checks">${checks}</table>` + ((d.review.issues || []).length ? `<pre><b>Issues raised</b>\n- ${d.review.issues.map(esc).join('\n- ')}</pre>` : '') +
      (d.report ? `<pre class="mono">${esc(d.report)}</pre>` : '');
  }
  // actions
  const a = $('actions'), isTop = !r.parent_id;
  let h = '';
  if(isTop && r.status === 'done') h += `<div class="row"><b>Happy with it?</b><input id="tags" class="grow" placeholder="tags for the library (optional)">
      <button id="approve" class="primary">Approve and add to library</button><button id="reject" class="danger">Reject</button></div>`;
  if(isTop && r.name && ['done', 'approved', 'rejected'].includes(r.status)) h += `<div class="row"><input id="notes" class="grow" placeholder="What should change? e.g. the rope should shorten when the bucket rises">
      <button id="revise">Revise</button></div>`;
  if(r.status === 'flagged') h += `<div class="row"><span class="small grow">A step failed 3 times. See Problems, then try again.</span><button id="retry">Try again</button></div>`;
  if(isTop && ['queued', 'working', 'flagged'].includes(r.status)) h += `<div class="row"><span class="grow"></span><button id="cancel" class="danger">Remove from queue</button></div>`;
  a.innerHTML = h; a.style.display = h ? '' : 'none';
  const on = (bid, fn) => { const b = $(bid); if(b) b.onclick = fn; };
  on('approve', async () => { const m = await invoke('judge_request', {id, approve:true, tags:$('tags').value}).catch(fail); if(m) log(m); refresh(); detail(id, true); });
  on('reject', async () => { const m = await invoke('judge_request', {id, approve:false, tags:''}).catch(fail); if(m) log(m); refresh(); detail(id, true); });
  on('revise', async () => { const ok = await invoke('revise_model', {name:r.name, notes:$('notes').value}).then(() => true).catch(fail); if(ok){ log('revision queued; press Start to run it'); refresh(); } });
  on('retry', async () => { await invoke('retry_request', {id}).catch(fail); refresh(); detail(id, true); });
  on('cancel', async () => { await invoke('cancel_request', {id}).catch(fail); refresh(); detail(id, true); });
}

// ---------- running ----------
function setRunning(on){
  running = on; $('runstate').textContent = on ? 'Running' : 'Idle'; $('runstate').className = on ? 'running' : 'idle';
  $('start').disabled = on; $('stop').disabled = !on;
}
$('start').onclick = async () => { await invoke('start_run', {until:$('until').value || null}).catch(fail); };
$('stop').onclick = () => invoke('stop_run');

// ---------- library ----------
const SOURCES = {game:'from the game', project:'project', both:'project, in the game'};
let library = [];
async function loadLibrary(){
  const list = await invoke('library_list').catch(fail); if(!list) return;
  library = list; drawLibrary();
}
// the file with more designs or the seasons of this one, if it is in the library
const moreOf = file => Object.keys(LOOK_FILES).find(f => LOOK_FILES[f].of.includes(file) && library.some(m => m.file === f));
function drawLibrary(){
  const find = $('lib-find').value.toLowerCase().split(/\s+/).filter(Boolean), kind = $('lib-show-kind').value, source = $('lib-show-source').value, designs = $('lib-show-designs').checked;
  const shown = library.filter(m => {
    const look = LOOK_FILES[m.file], text = [m.file, m.kind, ...m.names, ...m.tags, m.description, look ? look.say : ''].join(' ').toLowerCase();
    return find.every(w => text.includes(w)) && (!kind || m.kind.includes(kind)) && (!designs || !!look) &&
      (!source || (source === 'own' ? !m.source : m.source === source || m.source === 'both')); });
  $('lib-count').textContent = shown.length === library.length ? `${library.length} model files` : `${shown.length} of ${library.length} model files`;
  $('library').innerHTML = '';
  for(const m of shown){
    const d = document.createElement('div'); d.className = 'lib' + (m.file === selectedLib ? ' sel' : '');
    d.innerHTML = `<div class="top"><b>${esc(m.names.join(' + '))}</b> <span class="badge">${esc(m.kind)}</span>${LOOK_FILES[m.file] ? ` <span class="badge b-done">${esc(LOOK_FILES[m.file].say)}</span>` : ''}${SOURCES[m.source] ? ` <span class="badge">${SOURCES[m.source]}</span>` : ''}${m.example ? '' : ' <span class="small">(not shown as an example)</span>'}</div>
      <div class="d" title="${esc(m.description)}">${esc(m.description)}</div>`;
    d.onclick = () => openLib(m.file);
    $('library').appendChild(d);
  }
}
function openLib(file){ selectedLib = file; drawLibrary(); libDetail(file); }
for(const id of ['lib-find', 'lib-show-kind', 'lib-show-source', 'lib-show-designs']) $(id).oninput = drawLibrary;
async function libDetail(file){
  const m = await invoke('library_model', {file}).catch(fail); if(!m) return;
  const el = $('lib-detail'), more = moreOf(file);
  el.innerHTML = `<div class="dhead"><h2>${esc(m.file)} <span class="badge">${esc(m.kind)}</span></h2><div class="small">${esc(m.description)}</div>
      ${more ? `<div class="small"><a href="#" id="lib-more">See its other designs and seasons</a> (${esc(more)})</div>` : ''}</div>
    <div class="tabbody" id="lib-body"></div>
    <div class="actions">${m.vary ? `<div class="row"><input id="vary-notes" class="grow" placeholder="wishes for new designs (optional), e.g. one with a thatched roof">
      <button id="vary">${esc(m.designs)} new designs on the same ground</button></div>` : ''}
      <div class="row"><span class="grow"></span><button id="lib-remove" class="danger">Remove from library</button></div></div>`;
  preview($('lib-body'), m.run);
  if(more) $('lib-more').onclick = ev => { ev.preventDefault(); openLib(more); };
  if(m.vary) $('vary').onclick = async () => {
    const b = $('vary'); b.disabled = true;
    const id = await invoke('vary_model', {file, notes:$('vary-notes').value}).catch(fail);
    b.disabled = false; if(id){ log('new designs of ' + file + ' queued; press Start to run it'); selected = id; }
  };
  $('lib-remove').onclick = async () => {
    const b = $('lib-remove');
    if(!b.dataset.sure){ b.dataset.sure = '1'; b.textContent = 'Click again to remove ' + file; return; }
    await invoke('library_remove', {file}).catch(fail); selectedLib = null; el.innerHTML = '<div class="empty">Removed.</div>'; loadLibrary();
  };
}
$('lib-browse').onclick = async () => {
  const p = await T.dialog.open({multiple:false, filters:[{name:'Model', extensions:['js']}]}).catch(fail);
  if(p) $('lib-path').value = p;
};
$('lib-add').onclick = async () => {
  $('lib-msg').className = 'msg'; $('lib-msg').textContent = 'Checking the model…';
  try {
    const f = await invoke('library_add', {path:$('lib-path').value, kind:$('lib-kind').value, tags:$('lib-tags').value, force:false});
    $('lib-msg').textContent = 'Added as ' + f + '.'; $('lib-path').value = ''; $('lib-tags').value = ''; loadLibrary();
  } catch(e){ $('lib-msg').className = 'msg bad'; $('lib-msg').textContent = e; }
};

// ---------- settings ----------
const FIELDS = [
  ['ollama.model', 'LLM model (as in ollama list)'], ['ollama.fallback_model', 'Fallback model'], ['ollama.url', 'Ollama address'],
  ['ollama.num_ctx', 'Context size (tokens)'], ['ollama.think', 'Thinking (false, low, medium, high)'],
  ['generation.variants', 'Versions per model'], ['generation.examples_per_request', 'Library examples per request'],
  ['generation.building_kit', 'Make buildings with the building kit'], ['generation.designs', 'Designs per building'],
  ['checker.review_rounds', 'Review and fix rounds'], ['checker.max_retries', 'Tries per step before it is stuck'],
  ['checker.chrome', 'Chrome or Edge path (empty = find it)'],
  ['git.enabled', 'Commit finished models to git'], ['git.repo', 'Git repo folder'], ['git.push', 'Push each branch to GitHub'],
];
async function loadSettings(){
  const s = await invoke('get_settings').catch(fail); if(!s) return;
  $('set-path').textContent = 'Saved in ' + s.path;
  $('set-text').value = s.text;
  $('set-form').innerHTML = FIELDS.map(([k, label]) => {
    const v = s.form[k];
    return typeof v === 'boolean'
      ? `<label for="f-${k}">${label}</label><div><input type="checkbox" id="f-${k}" ${v ? 'checked' : ''}></div>`
      : `<label for="f-${k}">${label}</label><input id="f-${k}" value="${esc(v ?? '')}">`;
  }).join('');
}
$('set-save').onclick = async () => {
  const form = {};
  for(const [k] of FIELDS){ const el = $('f-' + k); form[k] = el.type === 'checkbox' ? el.checked : el.value; }
  try { await invoke('save_settings_form', {form}); $('set-msg').className = 'msg'; $('set-msg').textContent = 'Saved.'; loadSettings(); }
  catch(e){ $('set-msg').className = 'msg bad'; $('set-msg').textContent = e; }
};
$('set-save-text').onclick = async () => {
  try { await invoke('save_settings_text', {text:$('set-text').value}); $('set-msg').className = 'msg'; $('set-msg').textContent = 'Saved.'; loadSettings(); }
  catch(e){ $('set-msg').className = 'msg bad'; $('set-msg').textContent = e; }
};
$('set-doctor').onclick = async () => { $('set-msg').textContent = 'Checking Ollama, the model and Chrome (see Activity below)…'; await invoke('doctor').catch(fail); $('set-msg').textContent = 'Setup check finished; see Activity below.'; };
$('set-folder').onclick = () => { document.querySelectorAll('.page').forEach(p => p.classList.remove('show')); $('page-setup').classList.add('show'); };

// ---------- first run ----------
$('setup-browse').onclick = async () => { const p = await T.dialog.open({directory:true}).catch(fail); if(p) $('setup-dir').value = p; };
$('setup-go').onclick = async () => {
  $('setup-msg').textContent = 'Setting up…';
  try { await invoke('set_forge_dir', {dir:$('setup-dir').value}); $('setup-msg').textContent = ''; show('queue'); }
  catch(e){ $('setup-msg').className = 'msg bad'; $('setup-msg').textContent = e; }
};

// ---------- start ----------
(async () => {
  T.event.listen('log', e => log(e.payload));
  // keep the list live; leave an open 3D preview alone so it doesn't reset while you look at it
  T.event.listen('changed', () => { if($('page-queue').classList.contains('show')){ refresh(); if(selected && tab !== 'preview') detail(selected, true); } });
  T.event.listen('run-state', e => setRunning(!!e.payload));
  setRunning(await invoke('run_state'));
  const s = await invoke('get_setup');
  $('setup-dir').value = s.forge_dir || s.default_dir;
  if(s.ready) show('queue'); else $('page-setup').classList.add('show');
})();
