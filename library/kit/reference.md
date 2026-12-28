You write one function, `function make(s){ ... }`. It draws one building by calling methods of `s`. vu-forge wraps it, merges the shapes, adds the four seasons, hinges the doors and checks the result.

GROUND RULES
- Metres. y is up, the ground is y = 0, the front faces +z, +x is the viewer's right when looking at the front. (0, 0) is the middle of the plot.
- Below 2 m everything stays inside the plot. Eaves may hang up to 0.6 m over its edge. So make the house about 0.8 m narrower and 1.5 m shallower than the plot, and move it back (`z:-0.4`), to leave room in front for steps, barrels and flowers.
- A villager is 1.8 m. Doors 0.95 x 2.05, windows about 0.75 x 0.85 with their middle 1.4 to 1.5 above the floor, a storey 2.5 to 2.8.
- In scope: `s`, `C` (colour sets), `V(x, y, z)` (a point), `dim(set, 0.8)` (a darker set), `THREE`, `Math`. Colours are always sets such as C.STONE. For chance use `s.rnd(a, b)` and `s.any(list)`, never Math.random.
- `s.v` is 0, 1 or 2: a colour scheme. Use it as `[C.TILE, C.SLATE, C.SHINGLE][s.v]`.

COLOUR SETS (C.name)
stone STONE GREY SAND SLATESTONE PALE BRICK; roofs SLATE TILE SHINGLE THATCH COPPER; wood WOOD OAK DARK GREYWOOD PLANK LOG BARK CUT WHITE WICKER; paint RED GREEN BLUE GOLD PLASTER; IRON GLASS LIT PIT; ground DIRT MUD SOIL GRAVEL; STRAW HAY ROPE SACK FLEECE; plants LEAF GRASS HEDGE CROP EVER; WATER.

WHOLE HOUSE: draws foot, walls, openings, gables and roof in one go
const h = s.house({
  w:6, d:4.2, h:2.6,            // width (x), depth (z), wall height
  x:0, z:-0.4, y:0,             // middle of its floor
  walls:'stone',                // stone brick plaster timber boards logs turf
  set:C.SAND, trim:C.DARK,      // wall colour (left out: the usual one) and the colour of posts and frames
  foot:0.35, footSet:C.GREY,    // stone footing
  ridge:'x',                    // 'x': eaves at the front, gables left and right. 'z': the gable faces the front
  roof:{shape:'gable', cover:'tile', rise:2.0, over:0.35, end:0.3, set:C.TILE},   // shape: gable hip halfhip gambrel barrel. cover: tile slate shingle thatch turf copper boards. roof:false for none
  gable:'boards',               // wall kind of the gables if it differs
  upper:{h:2.3, walls:'timber', set:C.PLASTER, jetty:0.25},   // a second storey, standing out by jetty
  door:{side:'front', u:-1, w:0.95, h:2.05, set:C.BLUE, trim:C.PALE},
  windows:[['front', 1.2, 1.45], ['left', 0, 1.45, 0.7, 0.8], ['front', 0, 3.9]],   // [side, u, y, width, height]; y is the middle; above the first storey it goes in the upper one
  shut:C.BLUE,                  // shutters on every window with room for them
  shops:[{side:'front', u:1.2, w:2, a:C.RED, b:C.WHITE, goods:[C.RED, C.GOLD, C.CROP], hang:C.RED}],   // open counters with goods and a striped awning
  open:['front'],               // sides with posts instead of a wall
  quoins:C.PALE,                // cut corner stones
  before:F => {}                // cut arches or slits into the walls F[0] front, F[1] right, F[2] back, F[3] left
});
u is measured along a wall from its middle, to the right when you stand outside facing it. Keep windows, doors and shops 0.5 m or more apart: a shuttered window is twice as wide as its glass.
It returns h.front, h.right, h.back, h.left (walls to fix things to), h.top (ridge height), h.eave, h.roofAt(x, z). Call s.house twice for a wing or a tower beside the house; let the two overlap a little.

ADD TO A HOUSE
s.chimney(x, z, {set:C.BRICK, w:0.8, d:0.7, pots:1})           // finds the roof by itself; outside the walls it stands on the ground
s.dormer(h, 'front', u, {w:1.2, h:1.1})                        // on a slope: front or back with ridge 'x', left or right with ridge 'z'
s.porch(h.front, {u:0, w:3, d:1.4, h:2.6, cover:'shingle', wood:C.OAK, deck:0.3, rail:true, gap:0})   // roof on posts; gap is where one walks in
s.awning(h.front, u, y, w, {a:C.RED, b:C.WHITE, out:1})        s.sign(h.front, u, y, {shape:'round', set:C.BLUE, mark:C.GOLD})   // shape: board round shield
s.stairs(h.right, u, y, {dir:1, w:0.9})                        // steps along a wall up to height y
s.archway(f, u, w, h, {fill:C.PIT})                            // inside before: only; fill:false to walk through

OTHER BUILDINGS
s.drum(x, z, n, r0, r1, y0, y1)                                // a tower with n sides (4 to 12). const D = s.drum(...); then openings on D.fs[i] (0 faces the front), then D.lay(C.STONE, {ch:0.42, sl:0.8})
s.spire(x, z, n, r, y0, y1, 0.4, 0.5, 0.055, C.SLATE)          // its pointed roof        s.dome(x, z, n, r, y0, h, {cover:'copper'})
s.shed({x, z, w, d, h, h2, roof:'lean', walls:'boards', set:C.WOOD, roofSet:C.SHINGLE, front:[], posts:[-1.5, 1.5]})   // open farm shed: h front height, h2 back height; roof lean gable hip; front:[[from, to]] walls part of the front
s.battlement(f, y, C.STONE)     s.corbels([f, f2], y, 0.3, C.STONE)     s.deck(x, z, w, d, y, C.PLANK)     s.flag(x, y, z, h, C.RED, C.GOLD)     s.hatch(x, y, z)
s.fence([[x, z], [x, z], ...], 'rails')                        // rails wattle boards crossbuck roundpole logs picket paling iron hedge stone turfwall
s.gate(x, z, w, h, 'bars', C.WOOD)                             // hung at (x, z), reaching +x; bars planks hurdle poles pickets
s.waterwheel(x, y, z, r, w, yaw)     s.sails(x, y, z, r, yaw)  // turn in the pose "working"; yaw 0: the axle points to +z, Math.PI/2: to +x
WALLS BY HAND: s.faces(x, z, w, d) gives [front, right, back, left]; s.frame(x, z, yaw, len) one wall. First s.door(f, u, w, h, {set}), s.window(f, u, y, w, h), s.slit(f, u, y, h), then s.wall(f, y0, y1, 'stone', {set:C.SAND}).

YARD THINGS
s.barrel(x, 0, z)   s.crate(x, 0, z, {goods:C.RED})   s.sack(x, 0, z)   s.trough(x, z, yaw, len, 'wood')   s.hayRack(x, z, yaw, len)   s.tree(x, z, h, r, 'leaf')   s.patch(x, z, rx, rz, C.DIRT)   s.goods(x, y, z, yaw, w, d, [C.RED, C.GOLD])

PLAIN SHAPES
s.box(w, h, d, x, y, z, set, ry)   s.cyl(rTop, rBottom, h, x, y, z, set, sides, rx, ry, rz)   s.blob(x, y, z, rx, ry, rz, set)   s.beam(V(..), V(..), w, h, set)   s.rod(V(..), V(..), r, set)   // x, y, z is the middle
s.onBox(f, w, h, thick, u, y, out, set)                        // a box fixed to a wall: out is how far its middle stands off it

MOVING PARTS: doors and gates are hinged already. For another: s.pivot('lid', x, y, z, {axis:'x', open:-1.2}); draw it measured from the hinge; s.end(). axis x, y or z; open: how far it turns, in radians; or spin: speed in the pose "working".

SEASONS need no code: snow, leaves, icicles, window boxes, open windows, garlands and pots find the doors, windows and roof by themselves. You may choose places: s.places.wood.push({x, z, yaw, len:1.5}) (a wood pile against a wall), s.places.beds.push({x, z, yaw, len:1.4}) (flowers), s.places.spots.push({x, z, yaw:0}) (0.9 m clear, for a pumpkin stack or a snowman). Keep them inside the plot and off the path to the door.
