// ===== MODEL: fenceDesigns =====
// Four new designs for the wooden fence, on the same line and about the same height, and the original again, all with seasonal dressing: 1 woven wattle, 2 garden picket, 3 cross-braced, 4 slanted round poles tied between pairs of stakes. All follow the ground: posts stand plumb, rails take the slope. build(seed, design, path, ground): design 1 to 4, or 0 for the original; path [[x, z], ...] and ground(x, z) as in buildFence.
// Size: the sample is a 10 m run, 1.0 to 1.45 m tall and under 0.35 m thick. Meshes: 1, up to 3 dressed. Triangles for 10 m: about 250 to 1,050, up to 2,200 dressed.
// Origin: the path's own frame, as in fence.js; posts reach 0.2 to 0.3 m under the ground.
// Pivots: none.
// Poses: plain, spring, summer, autumn, winter, straight, corner, hill, state. Needs dressing.js, structure-kit.js and fence.js first. Extra groups: none.
const FENCEDESIGNS = (() => {
  const {C, S, family} = STRUCTUREKIT, lands = {flat:() => 0, hill:(x, z) => 0.7*Math.sin(x*0.55)+0.35*Math.sin(x*0.23+1)}, STRAIGHT = [[-5, 0], [5, 0]];
  const beds = path => { const out = []; for(let i=0;i+1<path.length;i++){ const [a, b] = [path[i], path[i+1]], l = Math.hypot(b[0]-a[0], b[1]-a[1]), n = Math.max(1, Math.floor(l/3)); for(let k=0;k<n;k++){ const t = (k+0.5)/n, yaw = Math.atan2(-(b[1]-a[1]), b[0]-a[0]); out.push({x:a[0]+(b[0]-a[0])*t+Math.sin(yaw)*0.12, z:a[1]+(b[1]-a[1])*t+Math.cos(yaw)*0.12, yaw, len:Math.min(1.5, l*0.5)}); } } return out; };
  const pad = path => { const xs = path.map(p => p[0]), zs = path.map(p => p[1]); return {x0:Math.min(...xs), x1:Math.max(...xs), z0:Math.min(...zs)-0.5, z1:Math.max(...zs)+0.6}; };
  const places = size => size.land === 'flat' ? {pad:pad(size.path), beds:beds(size.path)} : {pad:pad(size.path), drape:false, afloat:true};
  const kind = (id, label, name, wood) => ({id, label, make:(s, size) => { s.fence(size.path, name, Object.assign({gy:lands[size.land]}, wood ? {wood:wood[s.v]} : {})); Object.assign(s.places, places(size)); }}), flat = path => ({path, land:'flat'});
  const F = family({
    size:flat(STRAIGHT), sizes:{straight:flat(STRAIGHT), corner:flat([[-4, 2], [2, 2], [2, -3]]), hill:{path:STRAIGHT, land:'hill'}},
    original:{sized:true, build:(seed, size) => buildFence(seed, size.path, lands[size.land]), pose:m => poseFence(m, 'rest', 0, 0), plain:'rest', places:m => places(m.size)},
    designs:[kind('wattle', 'woven wattle', 'wattle'), kind('picket', 'garden picket', 'picket', [C.WHITE, C.GREYWOOD, S('#7f9a86', '#769080', '#88a38f')]), kind('crossbuck', 'cross-braced', 'crossbuck', [C.OAK, C.GREYWOOD, C.WHITE]), kind('roundpole', 'slanted round poles', 'roundpole')]
  }), build = F.build; let lots = 0;
  F.build = (seed, design, path, ground) => { if(!path) return build(seed, design); const land = ground ? 'own'+(++lots) : 'flat'; if(ground) lands[land] = ground; return build(seed, design, {path, land}); };
  return F;
})();
function fenceDesignsGeos(){ return FENCEDESIGNS.geos(); }
function buildFenceDesigns(seed, design, path, ground){ return FENCEDESIGNS.build(seed, design, path, ground); }
function poseFenceDesigns(m, pose, t, dt){ FENCEDESIGNS.pose(m, pose, t, dt); }
