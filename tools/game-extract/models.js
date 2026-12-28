// Every model taken from the game: which of its functions build it, and which of its lines pose it.
//   code    the glue: must define geos(), build() and pose(). A function gets the game, to slice pose lines out of it.
//   first   glue that has to come before the game's code; nulls: parts of the game left out
//   bake, paint, tidy   which pieces of runtime.js it needs
//   kind, tags, needs   go to library.toml. example is false for all of them: they carry pieces of the game, so they are poor lessons for the LLM

// the lines of an updateX loop that move the figure, from the mark to the end of the loop
const poseLines = (G, fn, from, to) => { let s = G.slice(fn, from, to); if(!to) s = s.replace(/\s*\}\s*\}\s*$/, ''); return s; };

// An animal: made by the game's addX, moved by the game's own pose lines. moods: pose name -> the targets the game sets
// for it (v: speed in m/s, and whatever else its lines read).
function animal({add, args = '', from, update, locals, moods, before = '', after = ''}){
  return G => `const MOODS = {${Object.entries(moods).map(([k, v]) => `${k}:${v}`).join(', ')}};
const make = seed => ${add.replace('SEED', 'seed || 1')};
const geos = (() => { let G = null; return () => { if(!G){ G = {}; let n = 0; const m = make(1); m.g.traverse(o => { if(o.isMesh && !Object.values(G).includes(o.geometry)) G['part'+(++n)] = o.geometry; }); } return G; }; })();
const build = seed => { const c = make(seed); c.v = 0; c.ph = 0; c.yaw = 0; c.x = c.z = c.y = 0; c.g.visible = true; c.g.traverse(o => { if(o.isMesh) o.castShadow = true; }); pose(c, '${Object.keys(moods)[0]}', 0, 0); return c; };
function pose(c, name, t, dt){
  const now = t*1000, mood = Object.assign({v:0, state:''}, (MOODS[name] || MOODS.${Object.keys(moods)[0]})(now, c)), {${locals}} = mood, moving = mood.v > 0;
  c.state = mood.state; c.v += (mood.v-c.v)*Math.min(1, dt*6); c.x = c.z = c.yaw = 0;
  ${before}
  do {
${poseLines(G, update, from)}
  } while(false);
  ${after}
}`;
}
const mood = s => `(now, c) => (${s})`;

const BUILDINGS = 'farmhouse.js';
const M = [];
const add = m => M.push(m);

// ---------- wild and farm animals ----------
add({name:'chicken', about:'A hen that wanders, pecks and roosts, in five plumages: white, brown, black, buff and grey. Size: 0.4 m tall. Meshes: 4.', pivots:'g (at the feet), body, head (base of the neck), legL and legR (hips)',
  poses:['stand', 'walk', 'run', 'peck', 'roost'], kind:'creature', tags:['chicken', 'hen', 'bird', 'farm', 'poultry'],
  code:G => animal({add:'addChicken({x:0, z:0, seed:SEED})', update:'updateChickens', from:'// pose\n', locals:'run',
    before:"c.pop = 0; c.t = 3-t%3; if(moving) c.ph += Math.min(c.v, 1.1)*dt*26;",
    moods:{stand:mood("{state:'idle'}"), walk:mood("{state:'walk', v:0.42}"), run:mood("{state:'flee', v:2.4}"), peck:mood("{state:'peck'}"), roost:mood("{state:'roost'}")}})(G)});
for(const hawk of [false, true]) add({name:hawk ? 'hawk' : 'raven', about:hawk ? 'A hawk in mottled browns with a rust-red tail and broad wings, for soaring high over the meadow. Size: 1.3 m across the wings. Meshes: 4.' : 'A black raven that patrols overhead, walks about on the ground and roosts. Size: 1 m across the wings. Meshes: 4.',
  pivots:'g (at the feet), body, wl and wr (shoulders of the wings), legs', poses:['stand', 'walk', 'fly', 'glide', 'roost'], kind:'creature', tags:hawk ? ['hawk', 'bird', 'raptor', 'wings', 'fly'] : ['raven', 'bird', 'crow', 'wings', 'fly'],
  code:G => animal({add:`addRaven({x:0, z:0, seed:SEED, hawk:${hawk}})`, update:'updateRavens', from:'// pose: wings spread', locals:'flying, walking, roll',
    before:"const T = name === 'glide' ? (Math.PI/2-c.seed)/(c.hawk ? 0.3 : 0.45) : (-Math.PI/2-c.seed)/(c.hawk ? 0.3 : 0.45); c.vy = 0; c.y = 0;",
    after:"if(c.air > 0.01) c.g.position.y = 1.5*c.air;",
    moods:{stand:mood("{state:'ground', flying:false, walking:false, roll:0}"), walk:mood("{state:'ground', v:0.5, flying:false, walking:true, roll:0}"), fly:mood("{state:'fly', v:6, flying:true, walking:false, roll:0}"), glide:mood("{state:'fly', v:6, flying:true, walking:false, roll:Math.sin(now*0.0007)*0.35}"), roost:mood("{state:'roost', flying:false, walking:false, roll:0}")}})(G)});
add({name:'wolf', about:'A grey wolf that roams, stalks, drinks and lies up. Size: 1.5 m long, 0.9 m tall. Meshes: 7.', pivots:'g (at the feet), pv (hips: tips the whole body), rig, headG, tailG, legs[0..3] (front left, front right, hind left, hind right)',
  poses:['stand', 'walk', 'run', 'creep', 'drink', 'lie', 'howl'], note:'(howl is the head thrown back; the game itself has no howl)', kind:'creature', tags:['wolf', 'predator', 'wild', 'fur', 'quadruped'],
  code:G => animal({add:'addWolf({x:0, z:0, seed:SEED})', update:'updateWolves', from:'// ---- pose', locals:'lieT = 0, drinkT = 0, hX = 0.12, hY = 0, tX = -1, tY = 0, running = false', before:'c.leap = 0;',
    moods:{stand:mood("{hY:Math.sin(now*0.0011+c.seed)*0.7}"), walk:mood("{v:WOLF.walk}"), run:mood("{v:WOLF.run, running:true, tX:-0.3, hX:-0.15}"), creep:mood("{v:0.5, lieT:0.2, hX:0.62, tX:-1.2}"), drink:mood("{drinkT:1, hX:1.2+Math.sin(now*0.012)*0.05}"), lie:mood("{lieT:1, hX:-0.15, tX:-0.35, tY:0.9}"), howl:mood("{hX:-0.9}")}})(G)});
add({name:'rabbit', about:'A wild rabbit that hops, sits up to look round, grazes and freezes flat. Size: 0.35 m long. Meshes: 3.', pivots:'g (at the feet), body (haunches), headG, hind (hind legs)', poses:['sit', 'hop', 'run', 'graze', 'freeze'], kind:'creature', tags:['rabbit', 'hare', 'wild', 'small', 'burrow'],
  code:G => animal({add:'addRabbit({x:0, z:0, y:0, rabbits:[]}, SEED)', update:'updateRabbits', from:'// ---- pose', locals:'sitT = 0, nibT = 0, flatT = 0', 
    moods:{sit:mood('{sitT:1}'), hop:mood('{v:1.2}'), run:mood('{v:5}'), graze:mood('{nibT:1}'), freeze:mood('{flatT:1}')}})(G)});
add({name:'deer', about:'A red deer, one in five a buck with antlers, that grazes in a herd and bounds away. Size: 1.5 m long, 1.0 m at the shoulder. Meshes: 7 or 8.', pivots:'g (at the feet), pv (hips), rig, headG, tailG, legs[0..3] (front left, front right, hind left, hind right)', poses:['stand', 'walk', 'run', 'graze', 'drink', 'lie'], kind:'creature', tags:['deer', 'buck', 'doe', 'antlers', 'wild', 'herd'],
  code:G => animal({add:'addDeer({x:0, z:0, seed:SEED})', update:'updateDeer', from:'// ---- pose', locals:'lieT = 0, drinkT = 0, hX = 0.1, hY = 0, tX = 0',
    moods:{stand:mood('{hY:Math.sin(now*0.001+c.seed)*0.7}'), walk:mood('{v:DEER.walk, hX:0.2}'), run:mood('{v:8, hX:0.02, tX:-2.3}'), graze:mood('{hX:1.92+Math.sin(now*0.006+c.seed)*0.05}'), drink:mood('{drinkT:1, hX:1.86+Math.sin(now*0.011)*0.04}'), lie:mood('{lieT:1, hX:0.22, hY:Math.sin(now*0.0007+c.seed)*0.6}')}})(G)});
add({name:'goat', about:'A hill goat in one of three coats, three in ten a billy with big horns; its legs reach for the slope under each hoof. Size: 1 m long, 0.8 m tall. Meshes: 8.', pivots:'g (at the feet), pv (hips), rig, headG, tailG, legs[0..3]', poses:['stand', 'walk', 'run', 'eat', 'lie'], kind:'creature', tags:['goat', 'billy', 'horns', 'farm', 'mountain'],
  code:G => animal({add:'addGoat({x:0, z:0, seed:SEED})', update:'updateGoats', from:'// ---- pose', locals:'lieT = 0, hX = 0.12, hY = 0',
    moods:{stand:mood("{state:'idle', hY:Math.sin(now*0.0012+c.seed)*0.8}"), walk:mood("{state:'walk', v:GOAT.walk}"), run:mood("{state:'flee', v:GOAT.run, hX:-0.05}"), eat:mood("{state:'eat', hX:0.55+Math.sin(now*0.012+c.seed)*0.12}"), lie:mood("{state:'rest', lieT:1, hX:0.02}")}})(G)});
add({name:'sheep', about:'A woolly sheep: most are white, the rest black or brown. Size: 1.1 m long, 0.8 m tall. Meshes: 7.', pivots:'g (at the feet), pv (hips), rig, headG, tailG, legs[0..3]', poses:['stand', 'walk', 'run', 'graze', 'lie'], kind:'creature', tags:['sheep', 'wool', 'flock', 'farm', 'ewe'],
  nulls:['sheepUnstray'], first:'const sheepFlocks = () => {}, villagers = [];',
  code:G => animal({add:'addSheep({x:0, z:0, seed:SEED})', update:'updateSheep', from:'// ---- pose', locals:'lieT = 0, hX = 0.05, hY = 0',
    moods:{stand:mood("{state:'idle', hY:Math.sin(now*0.0012+c.seed)*0.8}"), walk:mood("{state:'move', v:SHEEP.walk}"), run:mood("{state:'flee', v:SHEEP.run, hX:-0.2}"), graze:mood("{state:'graze', hX:1.38+Math.sin(now*0.011+c.seed)*0.07}"), lie:mood("{state:'rest', lieT:1, hX:-0.05}")}})(G)});
add({name:'sheepdog', about:'A black and white collie that works sheep for a shepherd. Size: 1 m long, 0.6 m tall. Meshes: 7.', pivots:'g (at the feet), pv (hips), rig, headG, tailG, legs[0..3]', poses:['stand', 'walk', 'run', 'sit', 'lie'], kind:'creature', tags:['dog', 'sheepdog', 'collie', 'herding', 'farm'],
  first:'const villagers = [];',
  code:G => animal({add:'addDog({x:0, z:0, seed:SEED})', update:'updateDogs', from:'// ---- pose', locals:'wantSit = 0, wantLie = 0, wag = 0', before:'const look = null;',
    moods:{stand:mood('{wag:1}'), walk:mood('{v:DOG.walk}'), run:mood('{v:DOG.run}'), sit:mood('{wantSit:1}'), lie:mood('{wantLie:1}')}})(G)});
add({name:'draftHorse', about:'A heavy bay draft horse in collar and harness, with the timber skid it drags on a chain and the log on it. Size: 2.6 m long, 2.2 m to the ears. Meshes: up to 12 with the skid, log and chain.', pivots:'g (at the feet), rig, headG (base of the neck), tailG, legs[0..3], skid (draw ring), chain, harness and logM (hide them for a loose horse)', poses:['stand', 'walk', 'graze', 'haul', 'pull', 'bare'], note:'(haul: a log on the skid; pull: the skid empty; bare: no harness or bridle, as in the paddock)', kind:'large_creature', tags:['horse', 'draft', 'harness', 'logging', 'skid', 'farm'],
  first:'const villagers = [], houses = [];', nulls:['penStall', 'penRoom', 'closeCard', 'cardFor'],
  code:G => `const make = seed => addHorse({x:0, z:0, seed:seed || 1});
const geos = () => horseGeos();
const build = seed => { const c = make(seed); c.yaw = c.syaw = 0; c.wake = null; c.sx = 0; c.sz = -(HORSE.hitch*c.sc+HORSE.chain); c.extra = [c.skid, c.chain]; for(const r of [c.g, ...c.extra]) r.traverse(o => { if(o.isMesh) o.castShadow = true; }); pose(c, 'stand', 0, 0); return c; };
function pose(c, name, t, dt){
  const going = name === 'walk' || name === 'haul' || name === 'pull', bare = name === 'bare' || name === 'graze', rigged = name === 'haul' || name === 'pull';
  c.state = name === 'graze' ? 'graze' : 'stand'; c.load = name === 'haul' ? 1 : 0; c.v += ((going ? HORSE.walk : 0)-c.v)*Math.min(1, dt*4); c.ph += c.v*dt*2.6;
  c.hY += ((name === 'stand' || name === 'bare' ? Math.sin(t*0.6+c.seed)*0.35 : 0)-c.hY)*Math.min(1, dt*2);
  c.harness.visible = !bare; c.headM.geometry = bare ? horseGeos().headBare : horseGeos().head; c.skid.visible = c.chain.visible = rigged;
  poseHorse(c, dt, t*1000);
}`});
add({name:'fish', about:'A dark fish seen from above, a flat outline that lies on the surface of a pond. Size: 0.7 m long. Meshes: 1.', poses:['cruise', 'dart'], note:'(the game draws it unlit and slightly see-through)', kind:'creature', tags:['fish', 'pond', 'water', 'shoal'], bake:true,
  code:G => `const geos = (() => { let G = null; return () => { if(!G){ const m = new THREE.Mesh(fishGeo, new THREE.MeshBasicMaterial({color:0x0e1a17, side:THREE.DoubleSide})); G = {fish:bake(m)}; } return G; }; })();
const build = seed => { const g = new THREE.Group(), r = mulberry(seed || 1), body = solid(geos().fish, g); body.scale.setScalar(FISH.len*(0.8+r()*0.4)); body.position.y = FISH.lift; return {g, body, ph:r()*6}; };
const pose = (m, name, t, dt) => { m.ph += dt*(name === 'dart' ? 14 : 4); m.body.rotation.y = Math.sin(m.ph)*(name === 'dart' ? 0.22 : 0.1); };`});

// ---------- nests, burrows and what animals leave ----------
const still = (make, extra = '') => `const cache = {};
const geoOf = seed => cache[seed] || (cache[seed] = bake((${make})(seed)));
const geos = () => cache.all || (cache.all = {body:geoOf(1)});
const build = seed => { const g = new THREE.Group(); return {g, body:solid(geoOf(seed || 1), g)}; };
const pose = () => {};${extra}`;
add({name:'ravenNest', about:'A nest of twigs with a dark bowl, tucked into a tree. Size: 0.6 m across. Meshes: 1.', poses:['rest'], kind:'prop', tags:['nest', 'raven', 'bird', 'twigs', 'tree'], bake:true, nulls:['seatNestTree'], first:'const seatNest = () => {}, nestRaven = () => {};',
  code:still("seed => { const g = addNest({x:seed*0.37, z:seed*0.61}).group; g.position.set(0, 0.06, 0); const r = new THREE.Group(); r.add(g); return r; }")});
add({name:'rabbitBurrow', about:'A rabbit hole with a rim and a heap of dug earth to one side. Size: 0.9 m across. Meshes: 1.', poses:['rest'], kind:'prop', tags:['burrow', 'rabbit', 'hole', 'earth'], bake:true, first:'const addRabbit = () => {};',
  code:still("seed => { const g = addBurrow({x:seed*0.37, z:seed*0.61}).group; g.position.set(0, 0, 0); return g; }")});
add({name:'woolTuft', about:'A clump of wool lying where a wolf took a sheep: white, black or brown. Size: 0.5 m across. Meshes: 1.', poses:['rest'], kind:'prop', tags:['wool', 'tuft', 'sheep', 'remains'], bake:true,
  code:still("seed => { woolAt(seed*0.37, seed*0.61, (seed-1)%3); const g = wool.pop().g; g.position.set(0, 0, 0); return g; }")});

// ---------- people ----------
const TRADES = {
  villager:['A villager in a brown shirt, grey trousers and a short beard: the plain body every trade is built on.', "''", ['stand', 'walk', 'run', 'wave', 'pick', 'night'], [], 6],
  miner:['A miner in a leather cap, swinging a pick; carries stone in his arms with the pick slung on his back.', "'miner'", ['stand', 'walk', 'run', 'wave', 'dig', 'carry', 'sit', 'night'], ['miner', 'pick', 'quarry'], 8],
  hunter:['A hunter with a bow, who draws and looses.', "'hunter'", ['stand', 'walk', 'run', 'wave', 'draw', 'night'], ['hunter', 'bow', 'archer'], 7],
  fisher:['A fisherman with a long pole, float and line.', "'fisher'", ['stand', 'walk', 'run', 'wave', 'cast', 'fish', 'strike', 'night'], ['fisherman', 'pole', 'rod', 'fishing'], 9],
  shepherd:['A shepherd with a tall crook.', "'shepherd'", ['stand', 'walk', 'run', 'wave', 'tend', 'night'], ['shepherd', 'crook', 'staff', 'sheep'], 7],
  lumberjack:['A lumberjack in a red shirt with a felling axe.', "'lumberjack'", ['stand', 'walk', 'run', 'wave', 'chop', 'night'], ['lumberjack', 'axe', 'woodcutter', 'tree'], 7],
  carter:['A carter with a two-wheeled handcart that carries one block or thirty field stones.', "'carter'", ['stand', 'walk', 'wave', 'pull', 'haul', 'load', 'night'], ['carter', 'cart', 'handcart', 'hauling'], 12]
};
for(const [name, [about, job, poses, tags, n]] of Object.entries(TRADES)) add({name, about:about+' Size: 1.8 m tall. Meshes: '+n+' or so, plus a lantern after dark.', pivots:'g (at the feet), up (hips: bend and twist), armL and armR (shoulders), legL and legR (hips), lamp (in the left fist)'+(name === 'carter' ? ', cart.g (axle, on the ground), cart.tilt, cart.wl and cart.wr' : ''),
  poses, note:'(night: lantern lit; seeds divisible by three carry a torch)', kind:'creature', tags:['villager', 'person', 'man', ...tags], bake:true, tidy:true,
  first:`const SKY = {on:false, elev:1}, villagers = [], people = [], works = [], roadworks = [], houses = [], villMarks = () => {}, ownsFrom = () => '', houseDoor = () => ({x:0, z:0, yaw:0}), cellOf = () => 0, T = [0], D = [0];
const cartMove = c => { const K = c.cart; K.x = 0; K.z = -CART.hitch; K.y = 0; K.yaw = 0; K.pitch = K.held ? 0 : 0.2; cartDraw(c); };`,
  nulls:['buildSodCutter', 'buildDigger', 'buildMason', 'buildCarpenter', 'buildBlacksmith', 'buildUntgaroth', 'buildNyook', 'buildUntgar', 'buildForge', 'UNTGAR', 'ungRole', 'smithyOf', 'wagonMake', 'SMITH', 'WAGON', 'barrowMove', 'digsOf', 'crewOf', 'sodCartMake', 'minersOf', 'smithPose', 'raisePose', 'digPose', 'sodPose', 'SOD'],
  code:G => `const MOODS = {stand:{}, walk:{v:1.25}, run:{v:3.4, run:true}, wave:{waveT:1}, pick:{bendT:1}, night:{v:1.25, night:true}, dig:{digT:1}, carry:{v:1.0, arm:{n:3}}, sit:{sitT:1}, draw:{drawT:1, state:'aim'}, cast:{cast:true}, fish:{fishT:1, poleT:-0.55, state:'fish'}, strike:{fishT:2, poleT:-0.62, state:'strike'}, tend:{state:'tend'}, chop:{chopT:1}, pull:{v:1.25, held:true}, haul:{v:0.8, held:true, load:1}, load:{bendT:1, held:false, load:1, state:'load'}};
const make = seed => { const home = {x:0, z:0, rot:0}, c = addVillager({job:${job}, home, seed:seed || 1, light:(seed || 1)%3 === 0 ? 'torch' : 'lantern'}); if(c.dust) while(c.dust.children.length) c.dust.remove(c.dust.children[0]); return c; };
const geos = () => { const G = villagerGeos(), out = {}; for(const k in G) out[k] = G[k]; return geos.all || (geos.all = out); };
const build = seed => { const c = make(seed); c.x = c.z = 0; c.g.visible = true; c.extra = [c.cart && c.cart.g, c.rig && c.rig.fl, c.rig && c.rig.ln].filter(Boolean); if(c.rig) c.fs = {fx:0, fz:3.6}; tidy(c.g, ...c.extra); pose(c, 'stand', 0, 0); return c; };
function pose(c, name, t, dt){
  const now = t*1000, h = c.home, m = Object.assign({v:0, waveT:0, bendT:0, digT:0, sitT:0, drawT:0, poleT:-1.3, fishT:0, chopT:0, run:false}, MOODS[name] || {}), moving = m.v > 0;
  if(m.cast){ const u = t%1.4; m.poleT = u < 0.55 ? lerp(-1.3, -2.5, u/0.55) : u < 1 ? lerp(-2.5, -0.55, (u-0.55)/0.45) : -0.55; }
  let {waveT, bendT, digT, sitT, drawT, poleT, fishT, chopT, run} = m; SKY.on = !!m.night; SKY.elev = m.night ? -1 : 1;
  c.state = m.state || 'out'; c.sp = ''; c.arm = m.arm || null; c.v += (m.v-c.v)*Math.min(1, dt*6); c.x = c.z = c.yaw = 0;
  if(c.cart){ c.cart.held = !!m.held; c.load = m.load ? 1 : 0; if(moving && m.held) c.cart.roll += c.v*dt/0.45; }
  do {
${poseLines(G, 'updateVillagers', '// ---- pose\n')}
  } while(false);
  for(const r of [c.g, ...(c.extra || [])]) r.traverse(o => { if(o.isMesh) o.castShadow = true; });
}`});

// ---------- the trades that are models of their own, where the project's copy is an older one ----------
const kitPair = (inner) => `const geos = (...a) => ${inner}Geos(...a), build = (...a) => build${inner[0].toUpperCase()+inner.slice(1)}(...a), pose = (m, p, t, dt) => pose${inner[0].toUpperCase()+inner.slice(1)}(m, p, t, dt);`;
add({name:'sodCutterGame', about:'A sod cutter in work clothes and a straw hat with a turf spade, as the game now has him: newer than the project copy in sod-cutter.js, with run, wave, grab, carry and pull. Size: 1.8 m tall. Meshes: 6 and the roll in his arms.', pivots:'pv (whole body), up (hips), arms[0..1], legs[0..1], grip (spade socket), roll (the roll of sod he carries)', poses:['stand', 'walk', 'run', 'wave', 'chop', 'lift', 'roll', 'grab', 'carry', 'pull', 'dead'], kind:'creature', tags:['sod', 'turf', 'spade', 'villager', 'worker'], twin:'sod-cutter.js',
  code:kitPair('sodCutter')});
add({name:'sodPatchGame', about:'A 5 by 10 ft patch of meadow being stripped of its turf into three rolls, as the game now has it. Size: 1.5 x 3 m. Meshes: 7.', pivots:'g, strips[0..2], rolls[0..2]', poses:['progress'], kind:'prop', tags:['sod', 'turf', 'grass', 'roll', 'ground'], twin:'sod-cutter.js',
  code:"const geos = (...a) => sodPatchGeos(...a), build = seed => { const m = buildSodPatch(seed); m.progress = 0.6; poseSodPatch(m, 'progress', 0, 0); return m; }, pose = (m, p, t, dt) => poseSodPatch(m, p, t, dt);"});
add({name:'digger', about:'A digger in a felt hat, braces and neckerchief with a pick: he breaks ground, levers out field stones and carries them; also the game\'s pathmaker. Size: 1.8 m tall. Meshes: 7.', pivots:'pv (whole body), up (hips), arms[0..1], legs[0..1], grip (the pick), roll (the stones in his arms), back (where the pick is slung)', poses:['stand', 'walk', 'run', 'wave', 'swing', 'pry', 'grab', 'carry', 'dead'], kind:'creature', tags:['digger', 'pathmaker', 'pick', 'stones', 'villager', 'worker'],
  code:G => "const geos = () => diggerGeos(), build = seed => buildDigger(seed), pose = (m, p, t, dt) => { m.slot = p === 'carry' ? 'back' : ''; poseSodCutter(m, p, t, dt); };"});
add({name:'untgarothGame', about:"An Unt'garoth, the grey-skinned giant with a stone maul, as the game now has him: the same figure as untgaroth.js with run, slam and dead reworked. Size: 2.1 to 3 m tall. Meshes: 10.", pivots:'g (at the feet), torso, arms[0..1], legs[0..1], sock.handL and sock.handR', poses:['stand', 'walk', 'run', 'slam', 'roar', 'carry', 'dead'], kind:'large_creature', tags:['giant', 'untgaroth', 'maul', 'stone'], twin:'untgaroth.js', args:'seed, height', code:kitPair('untgaroth')});
add({name:'nyookGame', about:"A Ny'ook, the small courier folk with dagger and flute, as the game now has them: the same figure as nyook.js with every pose reworked, and tend added. Size: 0.9 to 1.2 m tall. Meshes: 10.", pivots:'g (at the feet), torso, arms[0..1], legs[0..1], sock.handL and sock.handR', poses:['stand', 'walk', 'run', 'sneak', 'dance', 'play', 'stab', 'tend', 'dead'], kind:'creature', tags:['nyook', 'small', 'flute', 'dagger', 'courier'], twin:'nyook.js', args:'seed, height', code:kitPair('nyook')});

// ---------- carts, stone, timber and worksites ----------
add({name:'handcart', about:"The carter's two-wheeled handcart, empty, with a rough-cut block, or heaped with field stones. Size: 1.1 m wide, 2 m long with its shafts. Meshes: 5.", pivots:'g (axle, on the ground), tilt (axle: the bed and shafts), wl and wr (wheels)', poses:['parked', 'pulled', 'block', 'stones'], kind:'prop', tags:['cart', 'handcart', 'wheel', 'wagon', 'stone'],
  first:'const houseDoor = () => ({x:0, z:0, yaw:0});',
  code:`const geos = () => { const G = villagerGeos(); return geos.all || (geos.all = {cart:G.cart, wheel:G.wheel, block:boulderGeo(1), stones:looseGeo()}); };
const build = seed => { const c = {seed:seed || 1, home:null, load:0, loose:0}; cartMake(c); const K = c.cart; K.x = K.z = K.y = K.yaw = 0; const m = Object.assign({c}, {g:K.g, tilt:K.tilt, wl:K.wl, wr:K.wr}); pose(m, 'parked', 0, 0); return m; };
function pose(m, name, t, dt){ const c = m.c, K = c.cart, out = name !== 'parked'; c.load = name === 'block' ? 1 : 0; c.loose = name === 'stones' ? DIG.cart : 0; K.pitch += ((out ? 0 : 0.2)-K.pitch)*Math.min(1, dt*8 || 1); if(name === 'pulled') K.roll += dt*1.25/0.45; cartDraw(c); }`});
add({name:'sodCart', about:"The sod cutter's flat cart with rails and a rack for his spade, carrying up to three rolls of sod. Size: 1.1 m wide, 2 m long with its shafts. Meshes: 3 and the rolls.", pivots:'g (axle, on the ground), tilt (axle), rolls[0..2], rack, wl and wr (wheels)', poses:['empty', 'loaded', 'pulled'], kind:'prop', tags:['cart', 'sod', 'turf', 'wheel'],
  code:`const geos = () => geos.all || (geos.all = {cart:sodCutterGeos().cart, wheel:sodCutterGeos().wheel, roll:sodPatchGeos().roll}), build = seed => { const m = buildSodCart(seed); pose(m, 'empty', 0, 0); return m; };
function pose(m, name, t, dt){ m.rolls.forEach(r => { r.visible = name !== 'empty'; }); m.tilt.rotation.x = name === 'pulled' ? 0 : 0.2; if(name === 'pulled') m.wl.rotation.x = m.wr.rotation.x += dt*1.14/0.45; }`});
add({name:'stoneBlock', about:'A rough-cut building block, six shapes, singly or stacked twelve to a course as at a build site. Size: about 0.6 x 0.4 x 0.5 m a block. Meshes: 1.', poses:['one', 'pile', 'stack'], note:'(pile: the five a miner stacks; stack: thirty)', kind:'prop', tags:['stone', 'block', 'boulder', 'stack', 'masonry'],
  code:`const STACK = {one:1, pile:5, stack:30}, cache = {};
const geoOf = (seed, n) => { const k = seed+':'+n; if(!cache[k]){ cache[k] = blockStack(n, seed, (i, rr) => n === 5 ? [[-0.66, 0, 0.66, -0.33, 0.33][i], 0.2+(i > 2 ? 0.42 : 0), 0, (rr()-.5)*0.5] : [n > 1 ? (i%4-1.5)*0.68 : 0, 0.22+((i/12)|0)*0.42, n > 1 ? (((i%12)/4|0)-1)*0.56 : 0, (rr()-.5)*0.3]); cache[k].userData.shared = true; } return cache[k]; };
const geos = () => geos.all || (geos.all = {one:geoOf(1, 1), pile:geoOf(1, 5), stack:geoOf(1, 30)});
const build = seed => { const g = new THREE.Group(), body = new THREE.Mesh(geoOf(seed || 1, 1), chickMat); body.castShadow = true; g.add(body); return {g, body, seed:seed || 1}; };
const pose = (m, name) => { m.body.geometry = geoOf(m.seed, STACK[name] || 1); };`});
const swap = (sizes, first, make) => `const SIZES = ${sizes}, cache = {};
const geoOf = (seed, name) => { const k = seed+':'+name; if(!cache[k]){ const g = cache[k] = (${make})(seed, SIZES[name] === undefined ? SIZES['${first}'] : SIZES[name]); g.userData.shared = true; } return cache[k]; };
const geos = () => geos.all || (geos.all = {body:geoOf(1, '${first}')});
const build = seed => { const g = new THREE.Group(), body = new THREE.Mesh(geoOf(seed || 1, '${first}'), chickMat); body.castShadow = true; g.add(body); return {g, body, seed:seed || 1}; };
const pose = (m, name) => { m.body.geometry = geoOf(m.seed, name); };`;
add({name:'fieldStones', about:'A heap of loose field stones, small, middling or large, and the same with ore showing. Size: 0.5 to 1.5 m across. Meshes: 1.', poses:['small', 'medium', 'large', 'coal', 'iron', 'copper', 'silver', 'gold'], kind:'prop', tags:['stones', 'heap', 'rubble', 'ore', 'pile'],
  code:swap("{small:[8], medium:[60], large:[300], coal:[80, 'coal'], iron:[80, 'iron'], copper:[80, 'copper'], silver:[80, 'silver'], gold:[80, 'gold']}", 'medium', "(seed, [n, ore]) => { const g = stoneHeap(n, seed, 0, 0, 0, 0, 0); return ore ? colourGeo(g, lodeOf(ore)[2].map(col), mulberry(seed+905), 0.62) : g; }")});
add({name:'sodRolls', about:'A stack of rolled turf as the sod cutters leave it. Size: up to 2.5 x 1.5 m. Meshes: 1.', poses:['few', 'half', 'full'], kind:'prop', tags:['sod', 'turf', 'rolls', 'stack'], nulls:['villagers'],
  code:swap('{few:5, half:18, full:36}', 'half', '(seed, n) => rollHeap(n, seed, 0, 0, 0, 0, 0)')});
add({name:'logPile', about:'Felled logs stacked four, three, two and one, as at a build site. Size: 3.9 m long, 2 m wide. Meshes: 1.', poses:['few', 'half', 'full'], kind:'prop', tags:['logs', 'timber', 'wood', 'stack'],
  code:swap('{few:3, half:7, full:10}', 'full', "(seed, n) => { const b = {x:0, z:0, seed, logs:n, turn:0, stage:0, timber:null, group:new THREE.Group()}; siteLogs(b); return b.timber.geometry.translate(0, 0, 2.55); }")});
add({name:'buildSite', about:'A roped-off build site: four stakes, a rope, trodden ground and the stone, logs, sod and field stones brought to it. Size: 3.8 x 2.8 m of rope. Meshes: 1.', poses:['empty', 'started', 'stocked'], kind:'prop', tags:['site', 'stakes', 'rope', 'stone', 'timber', 'construction'], bake:true, first:'const siteSide = () => 1;', nulls:['plotRopes'],
  code:swap("{empty:[0, 0, 0, 0], started:[8, 3, 6, 40], stocked:[30, 10, 30, 200]}", 'stocked', "(seed, [stones, logs, sod, loose]) => { const b = {x:0, z:0, seed, stones, logs, sod, loose, turn:0, stage:0, plot:null, group:null}; buildSite(b); return bake(b.group); }")});
add({name:'miningZone', about:"A miner's work zone: six stakes and a rope round broken ground, spoil heaps and rubble, with the blocks he has cut stacked beside it. Size: 7.6 m across. Meshes: 1.", poses:['new', 'worked', 'full'], kind:'building', tags:['quarry', 'mine', 'stakes', 'rope', 'rubble', 'stone'], bake:true,
  code:swap('{new:0, worked:3, full:5}', 'full', "(seed, stones) => { const q = {x:0, z:0, seed, stones, group:null, pile:[]}; buildQuarry(q); return bake(q.group); }")});
add({name:'sodWorksite', about:"The sod cutters' roped worksite: a field stripped patch by patch to bare earth, with field stones showing and rolls of turf stacked beside it. Size: 12.2 x 9.1 m. Meshes: 1.", poses:['new', 'half', 'stripped'], kind:'building', tags:['sod', 'field', 'rope', 'earth', 'dig', 'worksite'], bake:true,
  nulls:['pitMesh', 'orePile', 'mineField', 'drawHeap', 'openPatch'], first:'const villagers = [], dugOver = () => false;',
  code:swap('{new:0, half:12, stripped:24}', 'half', "(seed, n) => { const w = {x:0, z:0, turn:0, seed, cut:Array.from({length:SOD_N}, (_, i) => i < n ? 1 : 0), dug:Array(SOD_N).fill(0), roll:[4, 6], boulders:false, rolls:[n, n >> 1], stones:[0, n*4], heapsUp:[], lying:[], heaps:[null, null], stacks:[null, null], mine:null, group:null}; buildWork(w); return bake(w.group); }")});
add({name:'arrow', about:"A hunter's arrow with an iron point and pale fletching, lying as it fell or in flight. Size: 0.66 m long. Meshes: 1.", poses:['stuck', 'flight'], kind:'prop', tags:['arrow', 'bow', 'fletching', 'hunter'],
  code:`const geos = () => geos.all || (geos.all = {arrow:villagerGeos().arrow}), build = seed => { const g = new THREE.Group(), body = addShaft({x:0, z:0}).mesh; g.add(body); body.rotation.y = (seed || 1)*1.7; const m = {g, body, lean:body.rotation.clone()}; return m; };
const pose = (m, name) => { if(name === 'flight'){ m.body.rotation.set(-Math.PI/2, 0, 0); m.body.position.y = 1.2; } else { m.body.rotation.copy(m.lean); m.body.position.y = 0; } };`});
add({name:'handLights', about:'The torch and the lantern people carry after dark. Size: 0.5 m tall. Meshes: 2.', pivots:'g (on the ground), lamp (the fist), glow (the flame or glass)', poses:['torch', 'lantern'], note:'(the light itself is up to the page: LAMPS has its colour, reach and place)', kind:'prop', tags:['torch', 'lantern', 'light', 'flame', 'night'], bake:true, tidy:true,
  code:`const geos = () => { const G = guardGeos(); return geos.all || (geos.all = {torch:G.torch, lantern:G.lantern, flame:tone(G.flame, flameMat), glass:tone(G.glass, glassMat)}); };
const tone = (geo, mat) => bake(new THREE.Mesh(geo, mat));
const build = seed => { const g = new THREE.Group(), kinds = {}; for(const light of ['torch', 'lantern']){ const c = {light}, arm = new THREE.Group(); personLampMesh(c, arm); c.lamp.visible = true; arm.position.y = light === 'torch' ? 0.75 : 1.05; g.add(arm); kinds[light] = c; arm.visible = light === 'torch'; c.arm = arm; } tidy(g); return {g, kinds, seed:seed || 1, lights:LAMPS}; };
const pose = (m, name, t) => { for(const k in m.kinds) m.kinds[k].arm.visible = k === name; if(name === 'torch'){ const now = t*1000, f = 1+0.14*Math.sin(now*0.021+m.seed)+0.1*Math.sin(now*0.037+m.seed*1.7); m.kinds.torch.arm.children[0].children.forEach(o => { if(o.geometry !== guardGeos().torch) o.scale.set(0.8*f, 1.5*(2-f), 0.8*f); }); } };`});

// ---------- trees and plants ----------
const PLANTS = {tree:['broadleafTree', 'A broadleaf tree: a brown trunk and two rounded crowns of green.', 5, ['tree', 'oak', 'broadleaf', 'crown']], pine:['pineTree', 'A pine: a dark trunk and three tiers of needles.', 5.5, ['tree', 'pine', 'conifer', 'evergreen']], aspen:['aspenTree', 'An aspen: a tall pale trunk and a narrow yellow-green crown.', 7, ['tree', 'aspen', 'birch', 'tall']],
  apple:['appleTree', 'An apple tree with red fruit on its crown.', 3.6, ['tree', 'apple', 'orchard', 'fruit']], orange:['orangeTree', 'An orange tree with fruit on its crown.', 3.6, ['tree', 'orange', 'orchard', 'fruit']], blossom:['blossomTree', 'An orchard tree in white and pink blossom.', 3.8, ['tree', 'blossom', 'cherry', 'orchard', 'flowers']], bush:['plainBush', 'A plain green bush of three rounded clumps.', 1.2, ['bush', 'shrub', 'green']]};
for(const [k, [name, about, h, tags]] of Object.entries(PLANTS)) add({name, about:`${about} Size: about ${h} m tall. Meshes: 1.`, poses:k === 'bush' ? ['full', 'eaten'] : ['full', 'young', 'sapling'], note:k === 'bush' ? '(eaten: what a goat leaves of it)' : '(young and sapling are the same tree at 0.6 and 0.25 of its size, as the game grows them)', kind:'prop', tags, bake:true,
  first:'const plantOwner = {get:() => []}, MAX_PLANTS = 1, N_TREES = 1, plants = [], stumps = [], seatBushes = () => {}, fitBundles = () => {};',
  code:swap(k === 'bush' ? '{full:[1, false], eaten:[1, true]}' : '{full:[1], young:[0.6], sapling:[0.25]}', 'full', `(seed, [s, e]) => { plants.length = 0; plants.push({k:'${k}', x:0, z:0, s, e, seed}); for(const m of P_MESHES) m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(m.instanceMatrix.count*3), 3); seatPlants(); const g = new THREE.Group(); g.add(...P_MESHES.filter(m => m.count)); return bake(g); }`)});
add({name:'tallGrass', about:'A brushed-on dab of tall grass, weeds with seed heads, or both. Size: 1.6 m across, up to 1 m tall. Meshes: 1.', poses:['grass', 'weeds', 'mixed', 'cropped'], kind:'prop', tags:['grass', 'weeds', 'meadow', 'flowers'], bake:true,
  first:'const MAX_PLANTS = 1, DOTS_PER = 14, MAX_TUFTS = 60, onPath = () => false, fitBundles = () => {}; let grassEaten = 0;', effects:['bladeGeo'],
  code:swap('{grass:[0], weeds:[1], mixed:[2], cropped:[0, true]}', 'mixed', "(seed, [k, e]) => { tufts.length = 0; applyGrassDab([0, 0, 0.8, k, seed, 1]); for(const t of tufts) t.e = e; for(const m of [tBlades, tHeads]) m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(m.instanceMatrix.count*3), 3); seatTufts(); const g = new THREE.Group(); g.add(tBlades, tHeads); return bake(g); }")});
add({name:'meadowFlowers', about:'A loose drift of small meadow flowers in cream, yellow, pink, white or lilac. Size: 2.5 m across. Meshes: 1.', poses:['rest'], note:'(each flower is the game\'s; how they are scattered here follows its seatScenery)', kind:'prop', tags:['flowers', 'meadow', 'petals'], bake:true,
  first:'const N_FLOWERS = 12;',
  code:still("seed => { const rnd = mulberry(seed+4242), c = PETALS[(seed-1)%PETALS.length], d = new THREE.Object3D(); for(let i=0;i<N_FLOWERS;i++){ const s = 0.7+rnd()*0.8; d.position.set((rnd()-.5)*2.5, 0.05, (rnd()-.5)*2.5); d.scale.set(s, s*0.8, s); d.updateMatrix(); flowers.setMatrixAt(i, d.matrix); flowers.setColorAt(i, c); } flowers.count = N_FLOWERS; const g = new THREE.Group(); g.add(flowers); return g; }")});
add({name:'felledTree', about:'A tree cut down by the lumberjack: the stump, pale chips round it, and the trunk with its crown falling or lying. Seeds run through broadleaf, pine, aspen, apple, orange and blossom. Size: up to 6 m long. Meshes: 3.', pivots:'g (the stump), log (at the cut)', poses:['cut', 'falling', 'down', 'stump', 'rotten'], kind:'prop', tags:['tree', 'stump', 'log', 'felled', 'chips', 'lumberjack'],
  first:'const REVIVE = {secs:0}, isBush = d => d.k === \'bush\', closeCard = () => {}, rotStump = () => {};', nulls:['cardFor'],
  code:`const KINDS = ['tree', 'pine', 'aspen', 'apple', 'orange', 'blossom'], make = seed => addStump({x:0, z:0, k:KINDS[(seed-1)%6], q:1, seed, yaw:0, fall:0, dead:true});
const geos = () => { if(!geos.all){ const st = make(1); geos.all = {stump:st.foot.geometry, log:st.tip.children[0].geometry, chips:st.chips.geometry}; for(const k in geos.all) geos.all[k].userData.shared = true; } return geos.all; };
const build = seed => { const st = make(seed || 1), g = st.group; g.add(st.chips); g.traverse(o => { if(o.isMesh) o.castShadow = true; }); const m = {g, st, log:st.tip}; pose(m, 'cut', 0, 0); return m; };
function pose(m, name, t){ const st = m.st; st.tip.visible = name !== 'stump' && name !== 'rotten'; st.fall = name === 'cut' ? 0 : name === 'falling' ? (t%3)/2 : 1; poseLog(st); if(name === 'rotten'){ st.age = 1; greyStump(st); } else if(st.grey){ const C = st.foot.geometry.attributes.color; C.array.set(st.grey); C.needsUpdate = true; st.grey = false; st.age = 0; } }`});

// ---------- buildings ----------
const LOOK = ['new', 'livedin', 'weathered', 'derelict', 'ruin'];
add({name:'farmhouse', about:'A small farmhouse: natural stone below, weathered boards above, a shingle roof, plank door, shuttered windows and a stone chimney, in five conditions from new to ruin. Size: 7 x 5 m, 6.9 m to the chimney. Meshes: 1.', poses:LOOK, note:"(this file also holds the game's whole buildHouse, which the croft, cottage, shop, smithy, tower, keep, gate and watchtower files use)", kind:'building', tags:['house', 'farm', 'stone', 'timber', 'chimney', 'shingles', 'ruin'], bake:true, paint:true, effects:['UNIT_BOX', 'STYLES'],
  nulls:['lodgeGroup', 'paddockGroup', 'domeGroup', 'uhomeGroup', 'buildGarden'], first:'const N_TREES = 1;', exports:'make',
  code:`const AGES = {ruin:0, derelict:1, weathered:2, livedin:3, new:4};
// one kind of building: {geos, build, pose}. sign: the board over a shop door (its lettering is left off); floors: how many a tower or keep has
const make = (kind, sign) => {
  const cache = {}, geoOf = (seed, age, floors) => { const k = seed+':'+age+':'+floors; if(cache[k]) return cache[k];
    const G = buildHouse(age, seed, kind, sign || '', {floors}), flag = G.userData.flag || null, out = cache[k] = {body:null, flag:null, at:null}; out.body = bake(G, flag ? [flag] : null);
    if(flag){ out.at = flag.matrixWorld.clone(); out.flag = bake(flag); } return out; };
  let all = null; const wear = (m, age) => { const q = geoOf(m.seed, age, m.floors); m.body.geometry = q.body; if(m.flag){ m.flag.visible = !!q.flag; if(q.flag){ m.flag.geometry = q.flag; q.at.decompose(m.flag.position, m.flag.quaternion, m.flag.scale); m.flagY = m.flag.rotation.y; } } };
  return {geos:() => { if(!all){ const q = geoOf(1, 4, undefined); all = {body:q.body}; if(q.flag) all.flag = q.flag; } return all; },
    build:(seed, floors) => { const g = new THREE.Group(), q = geoOf(seed || 1, 4, floors), m = {g, body:solid(q.body, g), flag:q.flag ? solid(q.flag, g) : null, seed:seed || 1, floors}; wear(m, 4); return m; },
    pose:(m, name, t) => { wear(m, AGES[name] === undefined ? 4 : AGES[name]); if(m.flag && m.flag.visible) m.flag.rotation.y = m.flagY+(Math.sin(t*1.9)+0.5*Math.sin(t*4.3))*0.004*20; }};
};
const {geos, build, pose} = make('farm');`});
const HOUSES = {croft:['croft', 'A long, low stone croft under a turf roof held by weighted ropes, with a squat chimney on one gable.', '9 x 4.6 m', ['croft', 'cottage', 'sod', 'turf', 'stone', 'scottish']], cottage:['croft2', 'A small square stone cottage under a turf roof: two thirds of the croft.', '5.5 x 5 m', ['cottage', 'croft', 'sod', 'turf', 'stone', 'small']], shop:['shop', 'A village shop with a counter of goods under an awning and a sign over the street.', '6 x 8 m', ['shop', 'store', 'sign', 'goods', 'trade'], 'Shop'], smithy:['smithy', "A blacksmith's smithy: an open working bay with hearth, bellows, anvil and quench barrel, and a charcoal lean-to.", '9.5 x 7 m', ['smithy', 'forge', 'blacksmith', 'anvil', 'hearth'], 'Smithy'],
  stoneTower:['tower', 'A round stone tower of two to ten floors with arrow slits, a conical slate roof and a flag. build(seed, floors); four floors if not told.', '5 m across, 17 m tall at four floors', ['tower', 'castle', 'round', 'slate', 'flag']], stoutTower:['keep', 'A stout round keep with a battlemented roof deck, a hatch and a flag. build(seed, floors) takes one to three; two if not told.', '7.4 m across, 7 m tall', ['keep', 'tower', 'castle', 'parapet', 'flag', 'hatch']], gateTower:['gate', "A gate: a small two-man tower with a plank gate hung from it, closing on a timber latch post.", '8 m wide, 9.5 m tall', ['gate', 'tower', 'castle', 'door', 'entrance']], watchtower:['watch', 'A slim watchtower of two floors with arrow slits and a slate cone roof.', '3.5 m across, 9.5 m tall', ['watchtower', 'tower', 'guard', 'lookout']]};
for(const [name, [kind, about, size, tags, sign]] of Object.entries(HOUSES)) add({name, about:`${about} In five conditions from new to ruin. Size: ${size}. Meshes: ${/ower|keep/.test(name) && kind !== 'gate' && kind !== 'watch' ? '2' : '1'}.`, pivots:'g (the middle of the building, on the ground)'+(kind === 'tower' || kind === 'keep' ? ', flag (its pole)' : ''), poses:LOOK, note:'Needs farmhouse.js first.', kind:'building', tags, needs:[BUILDINGS],
  wrap:`const ${name.toUpperCase()} = FARMHOUSE.make('${kind}'${sign ? `, '${sign}'` : ''});
function ${name}Geos(){ return ${name.toUpperCase()}.geos(); }
function build${name[0].toUpperCase()+name.slice(1)}(seed, floors){ return ${name.toUpperCase()}.build(seed, floors); }
function pose${name[0].toUpperCase()+name.slice(1)}(m, pose, t, dt){ ${name.toUpperCase()}.pose(m, pose, t, dt); }`});
add({name:'gardenPatch', about:'A fenced garden plot with a gate left ajar: vegetables, corn or beans on trellises, from bare soil through sprouts to a full crop. Size: 5.6 x 9 m. Meshes: 1.', poses:['vegetables', 'corn', 'beans', 'sprouts', 'soil'], kind:'building', tags:['garden', 'crops', 'vegetables', 'corn', 'beans', 'fence', 'farm'], bake:true, effects:['bladeGeo', 'UNIT_BOX'],
  first:'const MAX_PLANTS = 1, MAX_TUFTS = 1, N_TREES = 1;',
  code:swap("{vegetables:['low', 2], corn:['corn', 2], beans:['beans', 2], sprouts:['low', 1], soil:['low', 0]}", 'vegetables', "(seed, [crop, stage]) => bake(buildGarden(crop, stage, seed, null, 1, 1))")});
add({name:'castleWall', about:'A curtain wall of cut stone, 10 ft thick, with a flagged walk between battlemented parapets; two to four storeys. Size: a 9 m run, 9 to 15 m tall. Meshes: 1.', pivots:'g (the middle of the run, on the ground; it runs along x)', poses:['low', 'middle', 'high', 'corner'], kind:'building', tags:['castle', 'wall', 'battlements', 'parapet', 'stone', 'fortification'], bake:true,
  code:swap("{low:[2], middle:[3], high:[4], corner:[3, true]}", 'middle', "(seed, [st, bend]) => { const w = {ctrl:bend ? [[-5, -3], [0, -3], [3, 0], [3, 5]] : [[-4.5, 0], [4.5, 0]], st, seed, group:null}; buildCWall(w); return bake(w.group); }")});
add({name:'bedrock', about:'An outcrop of stepped bedrock with moss on its treads, as brushed onto the land: ridge, crag or slab. Size: 6 to 9 m long, 1 to 4 m tall. Meshes: 1.', poses:['ridge', 'crag', 'slab'], kind:'prop', tags:['rock', 'bedrock', 'crag', 'cliff', 'stone', 'moss'], bake:true,
  first:'const rasterRock = () => {}, reseatWalls = () => {}, rebuildPathsIn = () => {}, landChanged = () => {}, addHex = () => {};',
  code:swap('{ridge:[2, 3.5, 3], crag:[4, 5, 2], slab:[1, 6, 1.5]}', 'ridge', "(seed, [h, d, L]) => { const r = {ctrl:[[-L, 0], [0, 0.4], [L, 0]], h, d, seed, cuts:[], moss:[], flats:[], mesh:null}; buildRock(r); return bake(r.mesh); }")});
for(const cart of [false, true]) add({name:cart ? 'cartBridge' : 'footbridge', about:cart ? 'A log cart bridge: four stringers, boards laid across and a low log rail each side. Size: 8 m long, 3.4 m wide. Meshes: 1.' : 'A plain log footbridge: two stringers with boards laid across and no rails. Size: 5 m long, 1.7 m wide. Meshes: 1.', pivots:'g (the middle of the span, at the water; the deck runs along x)', poses:['short', 'medium', 'long'], kind:'building', tags:['bridge', 'logs', 'boards', 'river', cart ? 'cart' : 'path'], bake:true,
  code:swap(cart ? '{short:5, medium:8, long:14}' : '{short:3, medium:5, long:9}', 'medium', `(seed, L) => { const b = {a:[-L/2, 0], b:[L/2, 0], y:0.65, seed, k:'${cart ? 'cart' : 'foot'}'}, g = new THREE.Group(); g.add(buildBridge(b)); return bake(g); }`)});
add({name:'springAndDrain', about:"The markers for where water comes and goes: a spring's pale bubble and a drain's dark iron plate. Size: 0.6 and 1 m across. Meshes: 1.", poses:['spring', 'drain'], kind:'prop', tags:['spring', 'drain', 'water', 'well'], bake:true,
  code:swap("{spring:0, drain:1}", 'spring', "(seed, k) => { const g = new THREE.Group(), m = new THREE.Mesh(k ? drainGeo : springGeo, k ? drainMat : springMat); m.position.y = k ? 0.03 : 0.05; g.add(m); return bake(g); }")});
add({name:'pitMine', about:'An open pit mine: three benched steps down to the floor with a ramp winding round, the lode showing at the bottom. Size: 15 m across, 9 m deep. Meshes: 1.', pivots:'g (the middle of the pit floor). In the game the rim is level with the land, so set g.position.y to minus the depth (9.144 m, or 4.572 half dug)', poses:['coal', 'iron', 'copper', 'silver', 'gold', 'half'], note:'(half: dug half way)', kind:'building', tags:['mine', 'pit', 'quarry', 'ore', 'ramp', 'dig'], bake:true,
  code:swap("{coal:[1, 'coal'], iron:[1, 'iron'], copper:[1, 'copper'], silver:[1, 'silver'], gold:[1, 'gold'], half:[0.5, '']}", 'iron', "(seed, [f, lode]) => { const w = {x:0, z:0, turn:0, seed, group:new THREE.Group(), mine:{d:PIT_FULL*f, level:0, lode, holds:1, out:0, ore:0, tools:0, slots:[]}}; pitMesh(w); w.group.position.y = w.mine.d; const up = new THREE.Group(); up.add(w.group); return bake(up); }")});
module.exports = M;
