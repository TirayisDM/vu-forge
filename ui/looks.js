/* What can be picked for a library model besides its seed: which model of a file that holds several, the design, the season, the kind of shop, the home, the trade.
   preview.html uses looksOf() to build the choices, app.js uses LOOK_FILES for the library list.
   Two kinds of files describe themselves and need nothing here:
     - structure families (STRUCTUREKIT.family / BUILDINGPARTS.family), which is also what VU Forge makes itself: NAME.designs, build(seed, design), m.season
     - work building styles (work-kit.js): NAME.DESIGNS, build(seed, design, season)
   Any other file with something to choose gets an entry in LOOKS. */
(function(){
  const SEASONS = ['spring', 'summer', 'autumn', 'winter'], AGES = ['new', 'livedin', 'weathered', 'derelict', 'ruin'], ORES = ['coal', 'iron', 'copper', 'silver', 'gold'];
  const look = n => { try { return (0, eval)(n); } catch(e){ return undefined; } };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const pick = (key, label, options) => ({key, label, options});            // options: [[value, what the person reads]], or a function of the other choices
  const same = list => list.map(v => [v, cap(v)]);
  const numbered = (first, names) => [[0, cap(first)], ...names.map((n, i) => [i + 1, (i + 1) + '. ' + cap(n)])];
  const SEASON = pick('season', 'Season', [['', 'No season'], ...same(SEASONS)]);

  // ---------- homes: the originals, their designs, and any of them in a season ----------
  const HOME = {farm:'Farmhouse', croft:'Sod croft', cottage:'Small sod house', water:"Water Tender's house", tent:'Tent', yurt:'Yurt', lodge:'Hide lodge', nyook:"Ny'ook house", untgar:"Unt'gar home"};
  const HOME_DESIGN = {timbered:'Timbered', log:'Log', thatched:'Thatched', gambrel:'Gambrel roof', blackhouse:'Blackhouse', cruck:'Cruck frame', gablerow:'Row of gables', stepped:'Stepped', hipped:'Hipped roof', boat:'Boat roof', halfhip:'Half-hipped roof', loft:'Loft',
    barrel:'Barrel roof', cistern:'Cistern', framed:'Framed', logturf:'Logs and turf', bell:'Bell tent', walled:'Walled tent', hooped:'Hooped tent', tipi:'Tipi', timber:'Timber', twotier:'Two tiers', domed:'Domed', banked:'Banked',
    tusk:'Tusks', twinpeak:'Twin peaks', greatcone:'Great cone', palisade:'Palisade', toadstool:'Toadstool', stump:'Tree stump', beehives:'Beehives', roundhut:'Round hut', pillared:'Pillared', shored:'Shored', megalith:'Megalith', coppered:'Coppered'};
  const homeNames = (kit, home) => look(kit).HOMES[home].map(n => HOME_DESIGN[n] || n);
  const designsOfHomes = (kit, build, pose) => ({
    choices:[pick('home', 'Home', () => Object.keys(look(kit).HOMES).map(h => [h, HOME[h] || h])), pick('design', 'Design', c => homeNames(kit, c.home).map((n, i) => [i + 1, (i + 1) + '. ' + n]))],
    build:(seed, c) => look(build)(seed, c.home, c.design), pose:() => look(pose)});
  const KIT = {house:'HOUSEDESIGN', camp:'CAMPDESIGN', hill:'HILLDESIGN'};
  const aged = c => !c.design && ['farm', 'croft', 'cottage'].includes(c.home);         // the game's three houses come in five conditions instead of open and closed
  const homeSeason = {
    choices:[pick('home', 'Home', () => look('HOMESEASON').HOMES.map(h => [h, HOME[h] || h])), pick('design', 'Design', c => numbered('The original', homeNames(KIT[look('HOMESEASON').KIT[c.home]], c.home))), SEASON],
    first:{season:'winter'},
    build(seed, c){ const H = look('HOMESEASON'); if(c.season) return buildHomeSeason(seed, c.home, c.design, c.season); return c.design ? H.DESIGNED[H.KIT[c.home]]()[0](seed, c.home, c.design) : H.ORIGINALS[c.home]()[0](seed); },
    pose(c){ const H = look('HOMESEASON'); return c.season ? poseHomeSeason : (c.design ? H.DESIGNED[H.KIT[c.home]]() : H.ORIGINALS[c.home]())[1]; },
    poses:c => aged(c) ? (c.season ? ['new'] : AGES) : ['closed', 'open']};

  // ---------- shops and stalls: design 0 is the first one, from its own file ----------
  const SHOP = {butcher:'Butcher', jeweller:'Jeweller', armory:'Armor and weapons', dairy:'Dairy', poultry:'Chickens and eggs', provisions:'General shop'};
  const gameShop = c => c.shop === 'provisions' && !c.design;
  const tradeShop = {
    choices:[pick('shop', 'Shop', () => Object.keys(look('TRADESHOP').DESIGNS).map(s => [s, SHOP[s] || s])), pick('design', 'Design', c => numbered(c.shop === 'provisions' ? "The game's shop" : 'The first shop', look('TRADESHOP').DESIGNS[c.shop])), SEASON],
    first:{design:1},
    build(seed, c){
      if(c.design) return buildTradeShop(seed, c.shop, c.design, c.season);
      const m = gameShop(c) ? buildShop(seed) : buildVillageShop(seed, c.shop); if(!m.seed) m.seed = seed;
      if(gameShop(c)) poseShop(m, 'new', 0, 0.1);
      look('TRADESHOP').dress(m, c.season, gameShop(c) ? 'shop' : c.shop); return m; },
    pose:c => c.design ? poseTradeShop : gameShop(c) ? poseShop : poseVillageShop,
    poses:c => gameShop(c) ? (c.season ? ['new'] : AGES) : ['open', 'closed']};
  const tradeStall = {
    choices:[pick('design', 'Design', () => numbered('The first stall', look('TRADESTALL').DESIGNS)), SEASON], first:{design:1},
    build(seed, c){ if(c.design) return buildTradeStall(seed, c.design, c.season); const m = buildMarketStall(seed); if(!m.seed) m.seed = seed; look('TRADESTALL').dress(m, c.season); return m; },
    pose:c => c.design ? poseTradeStall : poseMarketStall, poses:() => ['open', 'closed']};

  // ---------- one more argument ----------
  const one = (key, label, options, args, more) => Object.assign({choices:[pick(key, label, options)], args}, more);
  const ore = () => one('ore', 'Ore', same(ORES), c => [{ore:c.ore}], {first:{ore:'iron'}});
  const SPECIES = {human:'Human', untgar:"Unt'gar", untgaroth:"Unt'garoth", nyook:"Ny'ook"};
  const LOOKS = {
    tradeShop, tradeStall, homeSeason,
    houseDesign:designsOfHomes('HOUSEDESIGN', 'buildHouseDesign', 'poseHouseDesign'),
    campDesign:designsOfHomes('CAMPDESIGN', 'buildCampDesign', 'poseCampDesign'),
    hillDesign:designsOfHomes('HILLDESIGN', 'buildHillDesign', 'poseHillDesign'),
    villageShop:one('kind', 'Shop', () => Object.keys(look('VILLAGESHOP').KINDS).map(k => [k, SHOP[k] || k]), c => [c.kind]),
    dressing:one('season', 'Season', same(SEASONS), c => [c.season]),
    pitMineCrates:{choices:[pick('design', 'Design', () => numbered(look('PITMINESTYLE').DESIGNS[0], look('PITMINESTYLE').DESIGNS.slice(1))), SEASON], args:c => [c.design, c.season], drop:SEASONS},
    gobCamp:one('look', 'Skins', () => look('GOBCAMP').LOOKS.map((l, i) => [i, cap(l[0])]), c => [c.look]),
    scarecrow:one('kind', 'Scarecrow', [['straw', 'Straw hat'], ['pumpkin', 'Pumpkin head'], ['sack', 'Sackcloth'], ['bonnet', 'Bonnet'], ['sail', 'Sailcloth'], ['pot', 'Pot head']], c => [c.kind]),
    fisherHut:{choices:[pick('look', 'Curtain', () => look('FISHERHUT').LOOKS.map((l, i) => [i, cap(l[0])])), pick('folk', 'Fishermen', [[1, 'One'], [2, 'Two'], [3, 'Three']])], args:c => [c.look, c.folk]},
    streamMill:one('setting', 'Setting', [['bank', 'On a stream bank'], ['', 'The mill alone']], c => [c.setting]),
    priest:one('role', 'Figure', () => look('PRIEST').ROLES.map(r => [r, r === 'elder' ? 'Elder priest' : 'Acolyte']), c => [c.role]),
    gobDog:{choices:[pick('coat', 'Coat', () => look('GOBDOG').COAT_NAME.map((n, i) => [i, cap(n)])), pick('saddle', 'Saddle', [['', 'No saddle'], ['yes', 'Saddled']])], args:c => [{coat:c.coat, saddle:!!c.saddle}]},
    untgar:one('role', 'Figure', () => same(look('UNTGAR').ROLES), c => [c.role], {poses:c => look('UNTGAR').POSES[c.role]}),
    gobType:one('role', 'Figure', () => same(look('GOBTYPE').ROLES), c => [c.role], {poses:c => look('GOBTYPE').POSES[c.role]}),
    garType:one('role', 'Figure', () => same(look('GARTYPE').ROLES), c => [c.role], {poses:c => look('GARTYPE').POSES[c.role]}),
    mineWorker:{choices:[pick('job', 'Job', () => same(look('MINEWORKER').JOBS)), pick('ore', 'Ore', same(ORES))], first:{ore:'iron'}, args:c => [c.job, c.ore], poses:c => look('MINEWORKER').POSES[c.job]},
    mineCart:one('ore', 'Ore', same(ORES), c => [c.ore], {first:{ore:'iron'}}),
    mineYard:ore(), cliffMine:ore(), shaftMine:ore(), slopeMine:ore(),
    tender:one('species', 'Species', () => Object.keys(look('TENDER').RIG).map(s => [s, SPECIES[s] || s]), c => [c.species]),
    waterTender:one('species', 'Species', () => look('WATERTENDER').SPECIES.map(s => [s, SPECIES[s] || s]), c => [c.species]),
    guard:one('light', 'At night he carries', [['torch', 'A torch'], ['lantern', 'A lantern']], c => [c.light]),
    bush:one('kind', 'Kind', () => look('BUSH').KINDS.map((k, i) => [i, k.name]), c => [c.kind]),
    wallStone:one('style', 'Stone', () => same(Object.keys(look('WALLSTONE').STYLES)), c => [c.style], {first:{style:'boulder'}}),
    cow:one('coat', 'Coat', () => look('COW').COATS.map((k, i) => [i, cap(k)]), c => [c.coat])
  };

  // a file that describes its own designs
  function selfDescribed(name, code){
    const K = look(name.toUpperCase()); if(!K) return null;
    if(Array.isArray(K.designs) && typeof K.build === 'function'){
      const first = /\boriginal\s*:/.test(code) ? 0 : 1, names = K.designs.map((d, i) => [i, i ? i + '. ' + cap(d) : cap(d)]).slice(first);
      return {choices:[pick('design', 'Design', names), SEASON], first:{design:1}, drop:['plain', ...SEASONS], rest:'state',
              build(seed, c){ const m = look('build' + cap(name))(seed, c.design); m.season = c.season || 'plain'; return m; }};      // the pose shows whatever season is set
    }
    if(Array.isArray(K.DESIGNS) && look('WORKKIT')) return {choices:[pick('design', 'Design', numbered(K.DESIGNS[0], K.DESIGNS.slice(1))), SEASON], first:{design:1}, args:c => [c.design, c.season || undefined], drop:SEASONS,
      poses:name === 'smithyStyle' ? c => c.design || c.season ? ['new'] : AGES : null};
    return null;
  }

  /* The models of a loaded file. run: {code, prefix, poses, models:[{name, poses}]}, as the app sends it.
     Each has: name, title, choices(c) => [{key, label, options}] (and it puts anything c lacks, or that no longer fits, back to its first option), build(seed, c), pose(c) => the pose function, poses(c). */
  window.looksOf = function(run){
    const named = (run.models || []).filter(m => typeof look('build' + cap(m.name)) === 'function' && typeof look('pose' + cap(m.name)) === 'function');
    const models = named.length ? named : [{name:run.prefix, poses:run.poses || []}];
    return models.map(({name, poses}) => {
      const L = LOOKS[name] || selfDescribed(name, run.code) || {choices:[]}, build = 'build' + cap(name), pose = 'pose' + cap(name);
      return {
        name, title:cap(name.replace(/([A-Z])/g, ' $1').toLowerCase().replace(/ (style|designs?)$/, '')),
        choices(c){
          return L.choices.map(q => { const options = typeof q.options === 'function' ? q.options(c) : q.options;
            if(!options.some(o => o[0] === c[q.key])){ const first = (L.first || {})[q.key]; c[q.key] = options.some(o => o[0] === first) ? first : options[0][0]; }
            return {key:q.key, label:q.label, options}; }); },
        build:(seed, c) => L.build ? L.build(seed, c) : look(build)(seed, ...(L.args ? L.args(c) : [])),
        pose:c => L.pose ? L.pose(c) : look(pose),
        poses(c){ const own = (L.poses && L.poses(c)) || poses.filter(p => !(L.drop || []).includes(p)); return own.length ? own : [L.rest || 'stand']; }
      };
    });
  };

  // ---------- for the library list ----------
  // the file that holds more designs or the seasons of a model, and what the list says about it
  const more = (say, ...of) => ({say, of});
  window.LOOK_FILES = {
    'trade-shop.js':more('24 designs, seasons', 'village-shop.js', 'shop.js'), 'trade-stall.js':more('4 designs, seasons', 'market-stall.js'),
    'home-seasons.js':more('45 homes, seasons', 'farmhouse.js', 'croft.js', 'cottage.js', 'water-tender-house.js', 'tent.js', 'yurt.js', 'hide-lodge.js', 'nyook-house.js', 'untgar-home.js', 'house-designs.js', 'camp-designs.js', 'hill-designs.js'),
    'house-designs.js':more('16 designs'), 'camp-designs.js':more('12 designs'), 'hill-designs.js':more('8 designs'),
    'windmill-style.js':more('4 designs, seasons', 'windmill.js'), 'water-mill-style.js':more('4 designs, seasons', 'water-mill.js'), 'foundry-style.js':more('4 designs, seasons', 'foundry.js'),
    'forge-style.js':more('4 designs, seasons', 'blacksmith.js'), 'smithy-style.js':more('4 designs, seasons', 'smithy.js'), 'crane-style.js':more('4 designs, seasons', 'treadwheel-crane.js'),
    'well-style.js':more('4 designs, seasons', 'well.js'), 'fill-station-style.js':more('4 designs, seasons', 'filling-station.js'), 'untgar-mine-style.js':more('12 designs, seasons', 'untgar-mine.js'),
    'work-site-style.js':more('12 designs, seasons', 'pit-mine.js', 'mining-zone.js', 'sod-worksite.js'), 'pit-mine-crates.js':more('5 pits, seasons'),
    'horse-paddock-designs.js':more('4 designs, seasons', 'horse-paddock.js'), 'sheep-pen-designs.js':more('4 designs, seasons', 'sheep-pen.js'), 'garden-patch-designs.js':more('4 designs, seasons', 'garden-patch.js'),
    'graveyard-designs.js':more('4 designs, seasons', 'graveyard.js'), 'stone-tower-designs.js':more('4 designs, seasons', 'stone-tower.js'), 'stout-tower-designs.js':more('4 designs, seasons', 'stout-tower.js'),
    'gate-tower-designs.js':more('4 designs, seasons', 'gate-tower.js'), 'watchtower-designs.js':more('4 designs, seasons', 'watchtower.js'), 'castle-wall-designs.js':more('4 designs, seasons', 'castle-wall.js'),
    'footbridge-designs.js':more('4 designs, seasons', 'footbridge.js'), 'cart-bridge-designs.js':more('4 designs, seasons', 'cart-bridge.js'), 'fence-designs.js':more('4 designs, seasons', 'fence.js'),
    'wall-stone-designs.js':more('4 designs, seasons', 'wall-stone.js'),
    'village-shop.js':more('5 shops')
  };
})();
