// ===== MODEL: homeSeason =====
// Every home in the library, dressed for spring, summer, autumn or winter: the nine originals and their four new designs each. It builds the home with its own build function and adds a seasonal dressing on top; the home itself is not changed.
// Size: the home's own; ground props stay inside its plot, a wood pile may reach 0.25 m past it under the eaves. Meshes: the home's own plus 1, or plus 2 to 3 in winter. Triangles: the home's own plus about 400 to 4,800.
// Pivots: g, and whatever the home itself has, in m.home. props, snow, ground: the dressing's meshes (snow and ground in winter only).
// Poses: any pose of the home it is built on. Extra groups: none. Needs dressing.js and the file of the home: farmhouse.js with croft.js or cottage.js, water-tender-house.js, tent.js, yurt.js, hide-lodge.js, nyook-house.js, untgar-home.js, and for the new designs house-designs.js, camp-designs.js or hill-designs.js.
const HOMESEASON = {
  HOMES:['farm', 'croft', 'cottage', 'water', 'tent', 'yurt', 'lodge', 'nyook', 'untgar'], SEASONS:['spring', 'summer', 'autumn', 'winter'],
  KIT:{farm:'house', croft:'house', cottage:'house', water:'house', tent:'camp', yurt:'camp', lodge:'camp', nyook:'hill', untgar:'hill'},
  // where the dressing goes on the originals, in their own frames (see DRESSING.SITE); the new designs carry their own in m.site
  SITES:{
    farm:{pad:{x0:-4.35, x1:3.9, z0:-2.95, z1:2.95}, doors:[{x:-0.5, y:0, z:2.66, yaw:0, w:1.15, h:2.12}], windows:[{x:1.75, y:2.05, z:2.6, yaw:0, w:1.0, h:0.9}, {x:-2.45, y:2.05, z:2.6, yaw:0, w:0.75, h:0.9}, {x:1.6, y:2.05, z:-2.6, yaw:Math.PI, w:0.9, h:0.9}, {x:-1.6, y:2.05, z:-2.6, yaw:Math.PI, w:0.9, h:0.9}, {x:3.6, y:2.05, z:0.9, yaw:Math.PI/2, w:0.8, h:0.9}],
      wood:[{x:3.55, z:-0.9, yaw:Math.PI/2, len:1.8, h:1.1}], beds:[{x:1.9, z:2.7, yaw:0, len:1.9}, {x:-2.5, z:2.7, yaw:0, len:1.3}], eaves:[[-3.8, 2.72, 3.22, 3.8, 2.72, 3.22]]},
    croft:{pad:{x0:-4.9, x1:4.9, z0:-2.7, z1:2.7}, doors:[{x:-1.2, y:0, z:2.36, yaw:0, w:0.95, h:1.5, lift:0.26}], windows:[{x:1.9, y:1.08, z:2.38, yaw:0, w:0.68, h:0.6, box:false}], wood:[{x:1.6, z:-2.45, yaw:Math.PI, len:2.0, h:0.9}], beds:[{x:3.3, z:2.5, yaw:0, len:1.7}, {x:0.4, z:2.5, yaw:0, len:1.3}, {x:-3.2, z:2.5, yaw:0, len:1.8}], eaves:[[-4.5, 1.55, 2.52, 4.5, 1.55, 2.52]], turf:true},
    cottage:{pad:{x0:-3.15, x1:3.15, z0:-2.9, z1:2.9}, doors:[{x:-0.95, y:0, z:2.56, yaw:0, w:0.95, h:1.5, lift:0.26}], windows:[{x:1.25, y:1.08, z:2.58, yaw:0, w:0.68, h:0.6, box:false}], wood:[{x:0.4, z:-2.65, yaw:Math.PI, len:1.7, h:0.9}], beds:[{x:1.6, z:2.68, yaw:0, len:1.8}], eaves:[[-2.8, 1.58, 2.72, 2.8, 1.58, 2.72]], turf:true},
    water:{pad:{x0:-3.6, x1:3.6, z0:-3.9, z1:4.0}, doors:[{x:0, y:0, z:3.28, yaw:0, w:1.1, h:2.06}], windows:[{x:-2.0, y:1.325, z:3.22, yaw:0, w:0.7, h:0.71}, {x:2.0, y:1.325, z:3.22, yaw:0, w:0.7, h:0.71}, {x:-3.22, y:1.325, z:1.5, yaw:-Math.PI/2, w:0.6, h:0.71}, {x:-1.62, y:1.325, z:-1.6, yaw:-Math.PI/2, w:0.6, h:0.71}], wood:[{x:-2.45, z:-0.25, yaw:Math.PI, len:1.2, h:1.0}], beds:[{x:-2.0, z:3.25, yaw:0, len:1.7}, {x:1.8, z:3.25, yaw:0, len:1.3}], eaves:[[-3.4, 2.08, 3.55, 3.4, 2.08, 3.55]], turf:true},
    tent:{pad:{x0:-1.95, x1:1.95, z0:-2.5, z1:2.5}, steep:1.9, doors:[{x:0, y:0, z:1.54, yaw:0, w:0.9, h:1.75, lift:0.05, hang:[0.55, 1.52]}], windows:[], wood:[{x:-1.32, z:0, yaw:-Math.PI/2, len:0.8, h:0.5}], beds:[], spots:[{x:1.35, z:2.0, yaw:-0.3}]},
    yurt:{pad:{x0:-2.9, x1:2.9, z0:-2.9, z1:3.1}, doors:[{x:0, y:0.08, z:2.6, yaw:0, w:0.95, h:1.55}], windows:[], wood:[{x:-1.79, z:-1.79, yaw:Math.PI*1.25, len:1.2, h:0.9}], beds:[]},
    lodge:{pad:{x0:-5.3, x1:5.3, z0:-5.3, z1:5.3}, doors:[{x:0, y:0, z:4.6, yaw:0, w:1.7, h:3.2, lift:0.2}], windows:[], wood:[{x:0, z:-4.55, yaw:Math.PI, len:1.6, h:1.2}], beds:[], spots:[{x:2.4, z:4.72, yaw:0.2}, {x:-2.4, z:4.72, yaw:-0.2}]},
    nyook:{pad:{x0:-2.5, x1:2.5, z0:-3, z1:3}, steep:1.0, doors:[{x:0, y:0, z:2.27, yaw:0, w:0.9, h:1.3, lift:0.08}], windows:[0.95, -0.95].map(a => ({x:Math.sin(a)*2.02, y:1.35, z:Math.cos(a)*2.02, yaw:a, w:0.36, h:0.32, box:false})), wood:[{x:-1.98, z:-0.4, yaw:-Math.PI/2, len:0.7, h:0.6}], beds:[], turf:true},
    untgar:{pad:{x0:-4.5, x1:4.5, z0:0.1, z1:2.2}, area:{x0:-4.6, x1:4.6, z0:-7.6, z1:2.2}, low:0.12, steep:2.0, doors:[{x:0, y:0.05, z:0.12, yaw:0, w:1.05, h:1.8, lift:0.12}], windows:[-1.08, 1.08].map(x => ({x, y:1.16, z:0.09, yaw:0, w:0.42, h:0.42, round:true})), wood:[{x:3.45, z:0.15, yaw:0, len:1.2, h:0.9}], beds:[], spots:[{x:-3.2, z:0.95, yaw:0.3}], turf:true}
  },
  // the originals: how each is built and posed. The game's three have ages instead of open and closed
  ORIGINALS:{farm:() => [buildFarmhouse, poseFarmhouse, 'new'], croft:() => [buildCroft, poseCroft, 'new'], cottage:() => [buildCottage, poseCottage, 'new'], water:() => [buildWaterHouse, poseWaterHouse], tent:() => [buildTent, poseTent], yurt:() => [buildYurt, poseYurt], lodge:() => [buildHideLodge, poseHideLodge], nyook:() => [buildNyookHouse, poseNyookHouse], untgar:() => [buildUntgarHome, poseUntgarHome]},
  DESIGNED:{house:() => [buildHouseDesign, poseHouseDesign], camp:() => [buildCampDesign, poseCampDesign], hill:() => [buildHillDesign, poseHillDesign]},
  cache:{}
};
// the dressing's geometry for one built home; kept, so a second copy of the same home, seed and season costs nothing. fresh: true when the home was fitted to its own ground, so nothing is kept
function homeSeasonGeos(m, home, design, season, seed, fresh){
  home = home || 'farm'; season = season || 'winter'; if(!m){ m = buildHomeSeason(seed || 1, home, design, season); return m.geo; }
  const key = [home, design || 0, season, seed, m.stage || 0, m.yardOf ? 1 : 0].join('_'), C = HOMESEASON.cache; if(!fresh && C[key]) return C[key];
  const site = m.site || HOMESEASON.SITES[home], geo = dressingGeos(season, site, m, seed, [m.door, m.back, m.front, m.flap, m.hinge, m.yard, m.yardOf && m.yardOf.yard, home === 'nyook' ? m.berries : null].filter(o => o && o.isObject3D)); if(!fresh) C[key] = geo; return geo;
}
// home: one of HOMESEASON.HOMES. design: 0 for the original, 1 to 4 or a design's name for a new one. season: spring, summer, autumn, winter. opts go to the home's own build function; opts.age picks the condition of the game's three (new, livedin, weathered)
function buildHomeSeason(seed, home, design, season, opts){
  seed = seed || 1; home = home || 'farm'; season = season || 'winter'; const H = HOMESEASON, o = opts || {}, [build, pose, first] = design ? H.DESIGNED[H.KIT[home]]() : H.ORIGINALS[home](), m = design ? build(seed, home, design, o) : build(seed, first ? undefined : o), rest = first ? o.age || first : 'closed'; pose(m, rest, 0, 0.1);
  const geo = homeSeasonGeos(m, home, first ? rest : m.design || 0, season, seed, !!o.ground || !!o.tall), out = {g:m.g, home:m, kind:home, design:design || 0, season, seed, rest, geo, posing:pose, door:m.door || m.front || null};
  for(const k in geo){ const x = new THREE.Mesh(geo[k], chickMat); x.castShadow = x.receiveShadow = true; x.userData.dressing = true; m.g.add(x); out[k] = x; }
  if(home === 'nyook' && m.berries) m.berries.visible = season === 'summer' || season === 'autumn';                                                                   // no berries to pick in spring or winter
  return out;
}
function poseHomeSeason(m, pose, t, dt){ m.home.night = m.night || false; m.posing(m.home, m.rest === 'closed' ? pose : m.rest, t, dt); }
