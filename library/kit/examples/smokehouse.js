// A brick butcher's shop with a hipped slate roof, a counter under an awning and a smoke tower behind.
// Plot: 7 x 8
// Tags: shop, butcher, bakery, store, counter, awning, sign, trade, market, brick, tower, smoke, goods
function make(s){
  const paint = [C.RED, C.GREEN, C.BLUE][s.v];
  const h = s.house({
    w:5.8, d:4.6, h:2.7, z:0.4, walls:'brick', quoins:C.PALE, trim:C.DARK,
    roof:{shape:'hip', cover:'slate', rise:2.2},
    door:{u:-1.9, set:paint},
    shops:[{u:0.8, w:2.4, a:paint, b:C.WHITE, goods:[C.RED, C.SACK, C.RED, C.GOLD], hang:C.RED}],
    windows:[['left', 1.2, 1.5], ['left', -1.0, 1.5], ['right', 0.9, 1.5]],
    shut:paint
  });
  // the smoke tower: a second, taller house behind, overlapping the first by a little
  s.house({w:2.4, d:2.2, h:5.6, x:1.5, z:-2.7, walls:'brick', quoins:C.PALE, roof:{shape:'hip', cover:'slate', rise:0.9, over:0.3},
    windows:[['back', 0, 2.2, 0.6, 0.8], ['right', 0, 4.8, 1.0, 0.5, {box:false, opens:false}], ['back', 0, 4.8, 1.0, 0.5, {box:false, opens:false}]]});
  s.chimney(-1.8, 0.2, {set:C.BRICK, pots:2});
  s.sign(h.front, -1.0, 2.75, {shape:'round', set:C.WHITE, mark:paint});
  s.barrel(-3.0, 0, 3.2);
  s.crate(2.9, 0, 3.3, {goods:C.RED});
  s.sack(2.3, 0, 3.4);
}
