// A roofed timber footbridge over 5 m of water. The walk runs along x, 0.65 m above the water.
// Plot: 6.4 x 2.4
// Tags: bridge, footbridge, water, river, stream, dock, jetty, pier, landing, covered, crossing
function make(s){
  const wood = [C.OAK, C.GREYWOOD, C.LOG][s.v];
  s.places.afloat = true;                                 // the ground here is water: no beds, wood piles or snow on it
  for(const x of [-2.75, 2.75]) s.box(0.7, 0.62, 2.1, x, 0.24, 0, C.GREY);         // stone footings on the banks
  for(const z of [-0.7, 0.7]) s.beam(V(-3.0, 0.48, z), V(3.0, 0.48, z), 0.2, 0.24, wood);
  for(let i=0;i<20;i++) s.box(0.29, 0.07, 1.8, -2.9+i*0.305, 0.63, 0, C.PLANK);
  for(const z of [-0.85, 0.85]){
    for(let i=0;i<5;i++){ const x = -2.8+i*1.4; s.box(0.14, 2.3, 0.14, x, 1.75, z, wood); }
    for(const y of [1.05, 1.55]) s.beam(V(-2.8, y, z), V(2.8, y, z), 0.07, 0.1, wood);
    for(let i=0;i<4;i++) s.beam(V(-2.8+i*1.4, 0.75, z), V(-1.4+i*1.4, 1.5, z), 0.06, 0.08, wood);
    s.beam(V(-3.0, 2.9, z), V(3.0, 2.9, z), 0.16, 0.18, wood);
  }
  s.gable(0, 0, 1.7, 5.7, 2.95, 3.9, 0.36, 0.42, 0.055, [C.SHINGLE, C.SLATE, C.TILE][s.v], {turned:true, over:0.3, end:0.2});
}
