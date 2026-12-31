// Chapter 2 maps: The Glasshouse Reef as broken conservatory decks over kelp water. usage: node tools/mapgen/ch2.mjs [--print]
// West side: terraces stacked one above the other. Middle and east: round decks joined by black iron catwalks.
import { writeMaps } from './lib.mjs'; import { Terraces } from './terraces.mjs'; import { settle } from './settle23.mjs'; import { dress } from './ch2_dress.mjs';
const base = { tileset: 'ch2', terrain: 'ch2', music: 'hollow2', dark: 0, liquid: 'w', low: 'w', ambient: 'foam' };

// ================================================================= ch2_a: 62 x 52
const a = new Terraces(62, 52, 61);
a.court(25, 37, 14, 9);                                      // potting deck (start)
a.court(3, 34, 16, 13, { seed: 1 });                         // lemon walk: Thornurchin alone
a.up(3, 18, 16, 13, { seed: 2, amp: 1.3, round: 3.4 });      // kelp hall, one terrace up
a.up(4, 4, 14, 11, { seed: 3, amp: 1.2, round: 3.2 });       // seed house, two terraces up
a.court(22, 19, 19, 14, { seed: 4, round: 6.5, amp: 0.8 });  // fountain rotunda
a.up(21, 4, 21, 13, { seed: 5, amp: 1.2, round: 3.6 });      // tide pool house
a.court(46, 20, 13, 21, { seed: 6 });                        // planting hall
a.up(45, 4, 14, 13, { seed: 7, amp: 1.2, round: 3.4 });      // east porch
a.court(26, 7, 11, 6, { seed: 8, c: ' ', amp: 0.7, round: 2.6 });   // the tide pool: the deck has fallen in
a.tidy();
a.rect(30, 5, 3, 9, 'm').rect(30, 5, 3, 2, '.').rect(30, 13, 3, 1, '.');
a.rect(17, 40, 10, 3, 'm'); a.rect(8, 30, 4, 5, 's'); a.rect(11, 14, 3, 5, 's'); a.rect(16, 8, 8, 3, 'm');
a.rect(30, 16, 4, 5, 's'); a.rect(39, 25, 9, 3, 'm'); a.rect(50, 16, 4, 5, 's'); a.rect(57, 9, 4, 3, 'm'); a.rect(60, 9, 2, 3, 'D');
a.rect(30, 44, 4, 5, 'm'); a.rect(30, 49, 4, 2, 'D');
// lawns, pools, frost
a.patch(3, 35, 7, 5, 'g', '.', 1).patch(12, 43, 7, 4, 'g', '.', 2).patch(26, 38, 5, 4, 'g', '.', 3).patch(4, 24, 5, 6, 'g', '.', 4).patch(12, 18, 6, 4, 'g', '.', 5).patch(4, 4, 6, 4, 'g', '.', 6).patch(23, 20, 6, 5, 'g', '.', 7).patch(35, 27, 6, 5, 'g', '.', 8).patch(35, 19, 5, 4, 'g', '.', 9).patch(23, 28, 6, 4, 'g', '.', 10).patch(37, 5, 5, 6, 'g', '.', 11).patch(47, 21, 5, 6, 'g', '.', 12).patch(54, 33, 5, 7, 'g', '.', 13).patch(53, 5, 6, 4, 'g', '.', 14).patch(45, 12, 5, 4, 'g', '.', 15).patch(35, 42, 4, 3, 'g', '.', 16);
a.patch(12, 24, 6, 5, 'w', '.g', 20).patch(52, 25, 5, 6, 'w', '.g', 21).patch(5, 41, 4, 4, 'w', '.g', 22);
a.patch(14, 8, 4, 4, 'F', '.', 30).patch(22, 12, 5, 4, 'F', '.', 31).patch(46, 35, 5, 5, 'F', '.', 32).patch(55, 11, 4, 4, 'F', '.', 33).patch(3, 20, 4, 3, 'F', '.', 34);
a.patch(8, 20, 3, 2, 'o', '.', 40).patch(25, 14, 3, 2, 'o', '.', 41).patch(47, 30, 3, 2, 'o', '.', 42).patch(33, 40, 3, 2, 'o', '.', 43).patch(52, 13, 3, 2, 'o', '.', 44);
a.path([[31, 43], [31, 40], [27, 40]]).path([[17, 40], [9, 40], [9, 35]]).path([[9, 29], [9, 22], [12, 22], [12, 19]]).path([[12, 13], [12, 8], [16, 8]]).path([[23, 8], [23, 6], [31, 6]]).path([[31, 13], [31, 15]]).path([[31, 21], [31, 21], [26, 23], [26, 27], [35, 27]], 1).path([[37, 25], [39, 25]]).path([[47, 25], [51, 25], [51, 21]]).path([[51, 15], [51, 9], [56, 9]]);
a.rims();
const A = { ground: a.rows(), props: [], strings: [] };

// ================================================================= ch2_b: 62 x 50
const b = new Terraces(62, 50, 83);
b.court(3, 14, 13, 13);                                      // Odile's chalk (midpoint)
b.court(17, 28, 28, 19, { seed: 1, round: 8, amp: 1 });      // drowned palm hall: a ring walk around open water
b.court(23, 33, 16, 10, { seed: 2, c: ' ', round: 5, amp: 0.6 });
b.court(27.5, 35, 7, 6, { seed: 3, round: 2.8, amp: 0.4 });  // the palm islet
b.up(19, 12, 22, 12, { seed: 4, amp: 1.1, round: 3.4 });     // hedge walk
b.court(2, 33, 11, 12, { seed: 5 });                         // kelp cellar
b.court(48, 25, 12, 17, { seed: 6 });                        // urchin court
b.up(46, 8, 14, 13, { seed: 7, amp: 1.1, round: 3.4 });      // lemon court
b.tidy();
b.rect(0, 19, 5, 3, 'D').rect(2, 19, 3, 3, '.'); b.rect(14, 18, 7, 3, 'm'); b.rect(29, 23, 4, 7, 's').rect(29, 27, 4, 3, '.'); b.rect(29, 24, 4, 4, 's');
b.rect(22, 37, 7, 3, 'm').rect(34, 37, 6, 3, 'm').rect(30, 32, 3, 4, 'm').rect(30, 40, 3, 4, 'm');
b.rect(11, 38, 8, 3, 'm'); b.rect(43, 35, 7, 3, 'm'); b.rect(52, 20, 4, 6, 's'); b.rect(51, 3, 4, 7, 'm'); b.rect(51, 1, 4, 3, 'D');
b.patch(4, 22, 6, 5, 'g', '.', 1).patch(10, 14, 5, 4, 'g', '.', 2).patch(19, 12, 6, 4, 'g', '.', 3).patch(33, 18, 7, 6, 'g', '.', 4).patch(20, 19, 6, 5, 'g', '.', 5).patch(34, 12, 6, 4, 'g', '.', 20).patch(18, 30, 6, 6, 'g', '.', 6).patch(38, 38, 6, 7, 'g', '.', 7).patch(36, 28, 7, 4, 'g', '.', 21).patch(19, 41, 6, 5, 'g', '.', 22).patch(28, 35, 6, 6, 'g', '.', 8).patch(3, 39, 5, 5, 'g', '.', 9).patch(49, 26, 4, 5, 'g', '.', 10).patch(54, 36, 6, 6, 'g', '.', 11).patch(47, 9, 5, 5, 'g', '.', 12).patch(55, 16, 5, 4, 'g', '.', 13);
b.patch(26, 17, 5, 4, 'w', '.g', 30).patch(3, 34, 5, 4, 'w', '.g', 31).patch(55, 30, 4, 4, 'w', '.g', 32);
b.patch(11, 23, 4, 4, 'F', '.', 40).patch(38, 32, 5, 4, 'F', '.', 41).patch(26, 43, 7, 3, 'F', '.', 42).patch(9, 41, 4, 4, 'F', '.', 43).patch(55, 9, 5, 4, 'F', '.', 44).patch(49, 38, 4, 4, 'F', '.', 45);
b.patch(21, 37, 2, 3, 'o', '.', 50).patch(5, 16, 3, 2, 'o', '.', 51).patch(52, 33, 3, 2, 'o', '.', 52).patch(47, 16, 3, 3, 'o', '.', 53);
b.path([[3, 19], [14, 19]]).path([[20, 18], [23, 18], [23, 15], [32, 15], [32, 20], [30, 20], [30, 23]]).path([[30, 27], [30, 31]]).path([[34, 30], [41, 30]], 1).path([[41, 35], [44, 35]]).path([[48, 35], [53, 35], [53, 26]]).path([[53, 19], [53, 13], [52, 13], [52, 9]]);
b.rims();
const Bm = { ground: b.rows(), props: [], strings: [] };

// ================================================================= ch2_boss: 34 x 31
const c = new Terraces(34, 31, 47);
c.court(6, 8, 23, 17, { amp: 0.7, round: 5 }); c.up(6, 3, 23, 4, { seed: 3, tall: 2, amp: 0.6 });
c.rect(15, 24, 4, 5, 'm'); c.rect(15, 28, 4, 2, 'D'); c.tidy();
c.patch(6, 9, 6, 5, 'g', '.', 1).patch(23, 9, 6, 5, 'g', '.', 2).patch(6, 19, 6, 6, 'g', '.', 3).patch(23, 19, 6, 6, 'g', '.', 4).patch(7, 3, 7, 3, 'g', '.', 5).patch(21, 3, 7, 3, 'g', '.', 6);
c.patch(6, 15, 3, 4, 'F', '.', 7).patch(26, 15, 3, 4, 'F', '.', 8); c.path([[16, 22], [16, 24]]);
for (let x = 0; x < 34; x++) for (let y = 9; y < 14; y++) if (c.get(x, y) === 'T') c.set(x, y, '.');
for (let y = 0; y < 31; y++) for (let x = 0; x < 34; x++) { const d = Math.hypot(x - 16.5, (y - 16) * 1.25), a = Math.atan2((y - 16) * 1.25, x - 16.5); if (c.get(x, y) === '.' && (d < 2.2 || (d > 4.6 && d < 6.4) || (d > 6 && d < 8.2 && Math.abs(Math.sin(a * 4)) < 0.2))) c.set(x, y, ':'); }   // the mosaic sun under the dome
const Cm = { ground: c.rows(), props: [], strings: [] };

dress(A, Bm, Cm);
const sp = s => s.split(';').map(v => v.trim()).filter(Boolean).flatMap(v => { const [t, ...at] = v.split(/\s+/); return at.map(p => { const [x, y] = p.split(',').map(Number); return { t, x, y }; }); });
const ch2_a = { name: 'The Glasshouse Reef', sub: 'Fifth Bell, Mossmouth', ...base, ...A,
  waylamps: [{ id: 'ch2_door', x: 35, y: 42, label: 'The Hollow door' }], chests: [{ id: 'ch2_c1', x: 52, y: 37 }],
  signs: [{ x: 16, y: 39, text: 'A Thornurchin rolls straight. Let it hit a wall, then strike.' }, { x: 7, y: 34, text: 'Kelp Creepers root your boots. Step back when they rear up.' }, { x: 15, y: 19, text: 'A Spitlily shuts its bud before it spits. Walk around the shot.' }],
  spawns: sp(`thornurchin 11,38 11,43 6,38; kelp_creeper 10,25 7,20; thornurchin 14,22; spitlily 8,6 15,12; spitlily 27,5 37,11; kelp_creeper 34,15; thornurchin 28,28 36,24; kelp_creeper 26,22; spitlily 36,29; spitlily 55,33; thornurchin 49,28; kelp_creeper 50,34; thornurchin 53,11; spitlily 47,8`),
  exits: [{ x: 30, y: 49, w: 4, h: 2, to: 'town', tx: 20, ty: 7, face: 'down' }, { x: 60, y: 9, w: 2, h: 3, to: 'ch2_b', tx: 3, ty: 20, face: 'right' }], triggers: [], start: { x: 31, y: 43 } };
const ch2_b = { name: 'The Palm House Walk', sub: 'The Glasshouse Reef', ...base, ...Bm,
  waylamps: [{ id: 'ch2_mid', x: 11, y: 17, label: "Odile's chalk wall" }, { id: 'ch2_pre', x: 56, y: 14, label: 'The lemon court' }], chests: [{ id: 'ch2_c2', x: 9, y: 35 }, { id: 'ch2_c3', x: 48, y: 13 }],
  signs: [{ x: 13, y: 22, text: 'U or the skill icon: swap to Ember Lob. A coal flies over hedges and water.' }, { x: 50, y: 11, text: 'Rest at the lamp. Beyond the great door the keeper is waiting.' }],
  spawns: sp(`spitlily 25,13 35,20; thornurchin 35,16 27,22; spitlily 28,36 40,33; kelp_creeper 21,34; thornurchin 25,44 36,44; kelp_creeper 10,42 6,38; spitlily 5,42; thornurchin 50,30 56,36 51,39; spitlily 57,28; kelp_creeper 54,39; spitlily 57,17; kelp_creeper 49,18; thornurchin 57,12`),
  exits: [{ x: 0, y: 19, w: 2, h: 3, to: 'ch2_a', tx: 58, ty: 10, face: 'left' }, { x: 51, y: 1, w: 4, h: 2, to: 'ch2_boss', tx: 16, ty: 26, face: 'up' }],
  triggers: [{ id: 'mid', x: 6, y: 15, w: 3, h: 12, once: true, run: 'midpoint' }], start: { x: 3, y: 20 } };
const ch2_boss = { name: 'The Great Palm House', sub: "Mossmouth's Keeper", ...base, terrain: 'ch2_boss', ...Cm, spawns: [], exits: [{ x: 15, y: 28, w: 4, h: 2, to: 'ch2_b', tx: 52, ty: 4, face: 'down' }],
  triggers: [{ id: 'boss', x: 6, y: 8, w: 23, h: 14, once: false, run: 'bossIntro' }, { id: 'boss', x: 14, y: 22, w: 7, h: 3, once: false, run: 'bossIntro' }], arena: { x: 7, y: 10, w: 21, h: 14 }, boss: { x: 17, y: 14 }, start: { x: 11, y: 22 } };
for (const d of [ch2_a, ch2_b, ch2_boss]) settle(d.ground, d, { walk: '.,Fogf', fly: ['c2_lily_float', 'c2_kelp_float', 'c2_rib_arch', 'c2_bell', 'c2_dome_window'] });
if (process.argv.includes('--print')) { const m = d => [...d.props.map(p => [p.x, p.y, '#']), ...d.spawns.map(s => [s.x, s.y, '!']), ...(d.waylamps || []).map(s => [s.x, s.y, 'L']), ...(d.chests || []).map(s => [s.x, s.y, 'C']), ...(d.signs || []).map(s => [s.x, s.y, '?']), [d.start.x, d.start.y, '@']]; a.print(m(ch2_a)); b.print(m(ch2_b)); c.print(m(ch2_boss)); }
writeMaps('ch2.js', `SIX DROWNED BELLS - Chapter 2 maps: The Glasshouse Reef. GENERATED by tools/mapgen/ch2.mjs (decks) and ch2_dress.mjs (props). Edit those, then rerun.
Broken conservatory decks over kelp water. ' ' = open drop, T = ledge, s = steps, m = iron catwalk, g = lawn, w = pool, F = frost, ':' = main path.
Spawn counts follow BALANCE.spawnBudget[2] over areas a + b.
ch2_a teaches one Rimed at a time: Thornurchin (lemon walk), Kelp Creeper (kelp hall), Spitlily (seed house), then mixes them around the
tide pool, the fountain rotunda and the planting hall (chest). ch2_b: Odile's chalk (midpoint, Ember Lob), hedge walk, the drowned palm hall
with its catwalks, kelp cellar (chest), urchin court, lemon court.`, { ch2_a, ch2_b, ch2_boss });
