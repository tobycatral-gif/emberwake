// Chapter 3 maps: The Ledger Stacks as shelf-top galleries above rivers of ink. usage: node tools/mapgen/ch3.mjs [--print]
// Long galleries are stacked like the shelves of one bookcase; the way up is a switchback: right, up, left, up, right.
import { writeMaps } from './lib.mjs'; import { Terraces } from './terraces.mjs'; import { settle } from './settle23.mjs'; import { dress } from './ch3_dress.mjs';
const base = { tileset: 'ch3', terrain: 'ch3', music: 'hollow3', dark: 0, liquid: 'w', low: 'wh', ambient: 'foam' };

// ================================================================= ch3_a: 60 x 56
const a = new Terraces(60, 56, 91), G = { amp: 1, round: 2.6 };
a.court(4, 42, 21, 10, G);                                   // returns desk (start)
a.court(33, 39, 22, 12, { ...G, seed: 1 });                  // first gallery: Blotlings
a.up(31, 26, 24, 10, { ...G, seed: 2 });                     // weighing floor: first Waxward
a.court(4, 26, 21, 12, { ...G, seed: 3 });                   // copyists' gallery: first Quillback, behind an ink basin
a.up(3, 12, 22, 11, { ...G, seed: 4 });                      // paper drifts
a.court(32, 10, 23, 12, { ...G, seed: 5 });                  // tally gallery (exit)
a.up(5, 1, 14, 8, { ...G, seed: 6 });                        // the bindery (chest)
a.tidy();
a.rect(23, 45, 12, 3, 'm'); a.rect(46, 35, 4, 6, 's'); a.rect(23, 30, 10, 3, 'm'); a.rect(8, 22, 4, 6, 's'); a.rect(13, 8, 3, 6, 's'); a.rect(23, 16, 11, 3, 'm');
a.rect(53, 15, 5, 3, 'm'); a.rect(57, 15, 3, 3, 'D'); a.rect(8, 50, 4, 4, 'm'); a.rect(8, 53, 4, 3, 'D');
a.patch(15, 31, 6, 6, 'w', '.', 1).patch(35, 46, 6, 4, 'w', '.', 2).patch(41, 11, 8, 4, 'w', '.', 3).patch(14, 17, 6, 4, 'w', '.', 4);
a.patch(17, 43, 6, 5, 'p', '.', 10).patch(4, 42, 4, 5, 'p', '.', 11).patch(48, 44, 7, 6, 'p', '.', 12).patch(33, 27, 6, 5, 'p', '.', 13).patch(4, 32, 6, 5, 'p', '.', 14).patch(4, 13, 6, 5, 'p', '.', 15).patch(18, 12, 6, 4, 'p', '.', 16).patch(47, 17, 7, 5, 'p', '.', 17).patch(6, 2, 5, 5, 'p', '.', 18).patch(33, 10, 5, 4, 'p', '.', 19);
a.patch(33, 39, 4, 3, 'h', '.p', 30).patch(52, 47, 3, 3, 'h', '.p', 31).patch(52, 26, 3, 3, 'h', '.p', 32).patch(3, 35, 4, 3, 'h', '.p', 33).patch(3, 19, 4, 3, 'h', '.p', 34).patch(22, 12, 3, 3, 'h', '.p', 35).patch(52, 20, 3, 2, 'h', '.p', 36).patch(4, 49, 3, 3, 'h', '.p', 37);
a.patch(41, 41, 3, 2, 'o', '.', 40).patch(46, 32, 3, 2, 'o', '.', 41).patch(21, 27, 3, 2, 'o', '.', 42).patch(38, 18, 4, 2, 'o', '.', 43).patch(13, 48, 3, 2, 'o', '.', 44);
a.patch(24, 34, 3, 3, 'F', '.', 50).patch(50, 11, 4, 3, 'F', '.', 51).patch(18, 20, 4, 2, 'F', '.', 52);
a.path([[9, 49], [9, 45], [22, 45]], 2, ':', '.,p').path([[34, 45], [34, 44], [47, 44], [47, 41]], 2, ':', '.,p').path([[47, 34], [47, 30], [32, 30]], 2, ':', '.,p').path([[22, 30], [9, 30], [9, 28]], 2, ':', '.,p').path([[9, 21], [9, 16], [22, 16]], 2, ':', '.,p').path([[14, 15], [14, 14]], 2, ':', '.,p').path([[33, 16], [52, 16]], 2, ':', '.,p');
a.rims();
const A = { ground: a.rows(), props: [], strings: [] };

// ================================================================= ch3_b: 60 x 52
const b = new Terraces(60, 52, 117);
b.court(3, 36, 15, 12, { ...G, seed: 1 });                   // closed stacks (chest)
b.up(3, 20, 14, 13, { ...G, seed: 2 });                      // the Tenders' Roll (midpoint)
b.court(22, 34, 20, 14, { ...G, seed: 3 });                  // ink weir
b.up(22, 18, 20, 13, { ...G, seed: 4 });                     // sorting hall
b.court(46, 30, 12, 18, { ...G, seed: 5 });                  // wax court
b.up(45, 11, 13, 16, { ...G, seed: 6 });                     // reading room
b.court(4, 7, 15, 6, { ...G, seed: 7 }); b.court(24, 5, 17, 6, { ...G, seed: 8 });   // far shelf tops, out of reach
b.tidy();
b.rect(0, 24, 5, 3, '.').rect(0, 24, 2, 3, 'D'); b.rect(15, 24, 9, 3, 'm'); b.rect(7, 32, 4, 6, 's'); b.rect(16, 41, 8, 3, 'm'); b.rect(29, 30, 4, 6, 's'); b.rect(40, 40, 8, 3, 'm'); b.rect(50, 26, 4, 6, 's'); b.rect(49, 5, 4, 8, 'm'); b.rect(49, 2, 4, 3, 'D');
b.patch(24, 20, 6, 4, 'w', '.', 1).patch(23, 37, 5, 4, 'w', '.', 2).patch(34, 43, 6, 4, 'w', '.', 3).patch(11, 38, 5, 3, 'w', '.', 4).patch(47, 42, 5, 4, 'w', '.', 5).patch(35, 25, 5, 4, 'w', '.', 6);
b.patch(4, 27, 6, 5, 'p', '.', 10).patch(11, 20, 5, 4, 'p', '.', 11).patch(34, 18, 7, 5, 'p', '.', 12).patch(23, 26, 5, 4, 'p', '.', 13).patch(33, 34, 8, 5, 'p', '.', 14).patch(23, 43, 7, 5, 'p', '.', 15).patch(4, 42, 6, 5, 'p', '.', 16).patch(53, 32, 5, 6, 'p', '.', 17).patch(46, 12, 4, 6, 'p', '.', 18).patch(53, 20, 5, 5, 'p', '.', 19).patch(6, 7, 6, 4, 'p', '.', 20).patch(30, 5, 8, 4, 'p', '.', 21);
b.patch(30, 21, 2, 3, 'h', '.p', 30).patch(39, 18, 3, 3, 'h', '.p', 31).patch(3, 30, 3, 3, 'h', '.p', 32).patch(39, 46, 3, 3, 'h', '.p', 33).patch(3, 45, 3, 3, 'h', '.p', 34).patch(55, 45, 3, 3, 'h', '.p', 35).patch(55, 12, 3, 3, 'h', '.p', 36);
b.patch(6, 23, 3, 2, 'o', '.', 40).patch(33, 40, 3, 2, 'o', '.', 41).patch(54, 39, 3, 2, 'o', '.', 42).patch(12, 44, 3, 2, 'o', '.', 43).patch(47, 21, 3, 2, 'o', '.', 44).patch(12, 29, 3, 3, 'F', '.', 50).patch(28, 45, 4, 3, 'F', '.', 51).patch(53, 14, 4, 3, 'F', '.', 52);
b.path([[3, 24], [14, 24]], 2, ':', '.,p').path([[23, 24], [31, 24], [31, 29]], 2, ':', '.,p').path([[30, 36], [30, 40], [39, 40]], 2, ':', '.,p').path([[8, 30], [8, 25]], 2, ':', '.,p').path([[8, 38], [8, 41], [15, 41]], 2, ':', '.,p').path([[48, 40], [51, 40], [51, 32]], 2, ':', '.,p').path([[51, 25], [51, 17], [50, 17], [50, 13]], 2, ':', '.,p');
b.rims();
const Bm = { ground: b.rows(), props: [], strings: [] };

// ================================================================= ch3_boss: 34 x 31
const c = new Terraces(34, 31, 59);
c.court(6, 8, 23, 17, { amp: 0.5, round: 2.6 }); c.up(5, 3, 25, 4, { seed: 3, tall: 2, amp: 0.4 });
c.rect(15, 24, 4, 5, 'm'); c.rect(15, 28, 4, 2, 'D'); c.tidy();
for (let x = 0; x < 34; x++) for (let y = 9; y < 14; y++) if (c.get(x, y) === 'T') c.set(x, y, '.');
c.patch(5, 8, 4, 4, 'h', '.', 1).patch(26, 8, 4, 4, 'h', '.', 2).patch(5, 22, 4, 4, 'h', '.', 3).patch(26, 22, 4, 4, 'h', '.', 4);
for (let y = 0; y < 31; y++) for (let x = 0; x < 34; x++) { const d = Math.max(Math.abs(x - 16.5) / 1.35, Math.abs(y - 16.5)); if (c.get(x, y) === '.' && ((d > 4 && d < 5.4) || d < 1.8)) c.set(x, y, ':'); }   // brass weighing plate
const Cm = { ground: c.rows(), props: [], strings: [] };

dress(A, Bm, Cm);
const sp = s => s.split(';').map(v => v.trim()).filter(Boolean).flatMap(v => { const [t, ...at] = v.split(/\s+/); return at.map(p => { const [x, y] = p.split(',').map(Number); return { t, x, y }; }); });
const ch3_a = { name: 'The Ledger Stacks', sub: 'Fourth Bell, the Reckoner', ...base, ...A,
  waylamps: [{ id: 'ch3_door', x: 13, y: 47, label: 'The Hollow door' }], chests: [{ id: 'ch3_c1', x: 9, y: 4 }],
  signs: [{ x: 20, y: 44, text: 'Blotlings leap two at a time. Flare Arc sweeps the whole gang.' }, { x: 50, y: 33, text: "A Waxward's brass seal stops every blow in front. Get behind it." }, { x: 21, y: 29, text: 'A Quillback fires three quills in a fan. Step between them or close in.' }],
  spawns: sp(`blotling 39,43 41,45 43,42 44,46; waxward 38,29; quillback 13,33; blotling 7,31 11,33 12,28; waxward 6,28; quillback 12,18; waxward 18,15; quillback 20,19; blotling 36,14 38,19 41,18; quillback 45,20; waxward 47,14; quillback 51,13; waxward 13,5`),
  exits: [{ x: 8, y: 53, w: 4, h: 2, to: 'town', tx: 20, ty: 7, face: 'down' }, { x: 58, y: 15, w: 2, h: 3, to: 'ch3_b', tx: 3, ty: 25, face: 'right' }], triggers: [], start: { x: 9, y: 48 } };
const ch3_b = { name: 'The River Desks', sub: 'The Ledger Stacks', ...base, ...Bm,
  waylamps: [{ id: 'ch3_mid', x: 11, y: 22, label: "The Tenders' Roll" }, { id: 'ch3_pre', x: 54, y: 17, label: 'The reading room' }], chests: [{ id: 'ch3_c2', x: 5, y: 22 }, { id: 'ch3_c3', x: 6, y: 44 }, { id: 'ch3_c4', x: 47, y: 15 }],
  signs: [{ x: 13, y: 27, text: 'U or the skill icon: swap to Wickguard. It turns quills back on their owners.' }, { x: 48, y: 18, text: 'Rest at the lamp. The vault is past the door. It goes dark in there.' }],
  spawns: sp(`quillback 38,21; blotling 34,25 36,23 33,20; quillback 25,28; quillback 36,37; waxward 32,38; blotling 7,40 10,43 5,39; waxward 12,43; quillback 15,45; waxward 54,41; waxward 49,36; quillback 55,35; blotling 49,33 53,37 55,43 50,39; quillback 54,23`),
  exits: [{ x: 0, y: 24, w: 2, h: 3, to: 'ch3_a', tx: 55, ty: 16, face: 'left' }, { x: 49, y: 2, w: 4, h: 2, to: 'ch3_boss', tx: 16, ty: 26, face: 'up' }],
  triggers: [{ id: 'mid', x: 6, y: 20, w: 3, h: 13, once: true, run: 'midpoint' }], start: { x: 3, y: 25 } };
const ch3_boss = { name: "The Reckoner's Vault", sub: "The Reckoner's Keeper", ...base, terrain: 'ch3_boss', ...Cm, spawns: [], exits: [{ x: 15, y: 28, w: 4, h: 2, to: 'ch3_b', tx: 50, ty: 6, face: 'down' }],
  triggers: [{ id: 'boss', x: 6, y: 8, w: 23, h: 14, once: false, run: 'bossIntro' }, { id: 'boss', x: 14, y: 22, w: 7, h: 3, once: false, run: 'bossIntro' }], arena: { x: 7, y: 10, w: 21, h: 14 }, boss: { x: 17, y: 15 }, start: { x: 11, y: 22 } };
for (const d of [ch3_a, ch3_b, ch3_boss]) settle(d.ground, d, { walk: '.,Fop', fly: ['c3_boat_float', 'c3_page_float', 'c3_book_gate', 'c3_bell', 'c3_high_desk'] });
if (process.argv.includes('--print')) { const m = d => [...d.props.map(p => [p.x, p.y, '#']), ...d.spawns.map(s => [s.x, s.y, '!']), ...(d.waylamps || []).map(s => [s.x, s.y, 'L']), ...(d.chests || []).map(s => [s.x, s.y, 'C']), ...(d.signs || []).map(s => [s.x, s.y, '?']), [d.start.x, d.start.y, '@']]; a.print(m(ch3_a)); b.print(m(ch3_b)); c.print(m(ch3_boss)); }
writeMaps('ch3.js', `EMBERWAKE - Chapter 3 maps: The Ledger Stacks. GENERATED by tools/mapgen/ch3.mjs (galleries) and ch3_dress.mjs (props). Edit those, then rerun.
Shelf-top galleries over rivers of ink. ' ' = open drop, T = ledge, s = steps, m = plank bridge, p = loose pages, h = paper heap, w = ink basin, o = spill, ':' = main path.
Spawn counts follow BALANCE.spawnBudget[3] over areas a + b.
ch3_a climbs a switchback and teaches one Rimed at a time: a Blotling gang, one Waxward on the weighing floor, one Quillback by the ink
basin, then mixes them; the bindery at the very top hides a chest. ch3_b: the Tenders' Roll (midpoint, Wickguard, chest), sorting hall, closed
stacks (chest), ink weir, wax court, reading room (chest).`, { ch3_a, ch3_b, ch3_boss });
