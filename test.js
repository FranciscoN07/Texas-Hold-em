const { eval5, compareHands, bestHand, handName } = require('./script.js');
const c = (s) => s.split(' ').map(x => { const r = x.slice(0,-1), su = {s:'♠',h:'♥',d:'♦',c:'♣'}[x.slice(-1)];
  return { rank: {J:11,Q:12,K:13,A:14}[r] || +r, suit: su }; });
let fail = 0;
function expect(label, got, want) { const ok = got === want; if (!ok) fail++; console.log((ok?'PASS':'FAIL'), label, '->', got, ok?'':'(wanted '+want+')'); }

expect('royal', handName(bestHand(c('Ah Kh Qh Jh 10h 2c 3d'))), 'Royal Flush');
expect('straight flush', handName(bestHand(c('9s 8s 7s 6s 5s Ac Kd'))), 'Straight Flush');
expect('quads', handName(bestHand(c('7s 7h 7d 7c 2s 9d Kc'))), 'Four of a Kind');
expect('full house', handName(bestHand(c('Ks Kh Kd 4c 4s 9d 2c'))), 'Full House');
expect('flush', handName(bestHand(c('As 9s 7s 4s 2s Kd Kc'))), 'Flush');
expect('straight', handName(bestHand(c('5s 6h 7d 8c 9s Kd 2c'))), 'Straight');
expect('wheel', handName(bestHand(c('As 2h 3d 4c 5s Kd 9c'))), 'Straight');
expect('trips', handName(bestHand(c('Qs Qh Qd 4c 8s 9d 2c'))), 'Three of a Kind');
expect('two pair', handName(bestHand(c('Js Jh 4d 4c 8s 9d 2c'))), 'Two Pair');
expect('pair', handName(bestHand(c('Js Jh 5d 4c 8s 9d 2c'))), 'Pair');
expect('high card', handName(bestHand(c('As Jh 5d 4c 8s 9d 2c'))), 'High Card');
// comparisons
const cmp = (a,b) => Math.sign(compareHands(bestHand(c(a)), bestHand(c(b))));
expect('flush beats straight', cmp('As 9s 7s 4s 2s Kd Kc','5s 6h 7d 8c 9s Kd 2c'), 1);
expect('higher pair wins', cmp('Ks Kh 5d 4c 8s 9d 2c','Qs Qh 5d 4c 8s 9d 2c'), 1);
expect('kicker decides', cmp('As Ah Kd 4c 8s 9d 2c','Ac Ad Qd 4h 8h 9c 2d'), 1);
expect('wheel loses to 6-high straight', cmp('As 2h 3d 4c 5s Kd 9c','2s 3h 4d 5c 6s Kd 9c'), -1);
expect('exact tie', cmp('As Kh Qd Jc 9s 4d 2c','Ac Kd Qh Js 9h 4c 2d'), 0);
console.log(fail === 0 ? 'ALL TESTS PASSED' : fail + ' FAILED');
