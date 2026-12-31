// Chapter 1 maps: The Wringing Yards as open wash courts over the tide. usage: node tools/mapgen/ch1.mjs [--print]
import { writeMaps } from './lib.mjs'; import { Terraces } from './terraces.mjs'; import { settle } from './settle.mjs';
const P = s => s.split(';').map(v => v.trim()).filter(Boolean).flatMap(v => { const [t, ...at] = v.split(/\s+/); return at.map(a => { const [x, y, f] = a.split(','); return { t, x: +x, y: +y, ...(f === 'o' ? { over: true } : {}) }; }); });
const base = { tileset: 'ch1', terrain: 'ch1', music: 'hollow1', dark: 0, liquid: 'w', low: 'wS', ambient: 'foam' };
const show = process.argv.includes('--print');

// ================================================================= ch1_a: 58 x 46
const a = new Terraces(58, 46, 21);
a.court(4, 26, 15, 13);                                 // landing court (start)
a.court(4, 11, 16, 10, { seed: 1 });                    // first swing, roller lane
a.court(6, 3, 11, 5, { seed: 2, amp: 1 });              // chest nook
a.court(25, 9, 15, 13, { seed: 3 });                    // three Sudskippers
a.court(23, 27, 20, 12, { seed: 4 });                   // the big wash court
a.court(47, 23, 9, 13, { seed: 5, amp: 1.2 });          // east stair court
a.court(43, 5, 12, 12, { seed: 6 });                    // top court
// higher terraces behind the courts
a.up(3, 22, 6, 4, { seed: 7 }).up(13, 22, 8, 4, { seed: 8 });
a.up(24, 5, 17, 4, { seed: 9 }); a.up(35, 23, 8, 4, { seed: 10 }); a.up(22, 24, 5, 3, { seed: 11 });
a.up(42, 2, 14, 3, { seed: 12 }); a.up(14, 9, 7, 3, { seed: 13 }); a.up(50, 20, 6, 3, { seed: 14 });
// links: stairs down between terraces, duckboards over open water
a.rect(9, 20, 4, 8, '.'); a.rect(9, 22, 4, 4, 's');
a.rect(9, 7, 4, 5, 'm');
a.rect(17, 16, 11, 3, 'm');
a.rect(30, 20, 4, 9, '.'); a.rect(30, 22, 4, 4, 's');
a.rect(41, 30, 8, 3, 'm');
a.rect(47, 16, 4, 9, '.'); a.rect(47, 19, 4, 4, 's');
a.rect(53, 11, 5, 3, 'D');
a.rect(9, 38, 4, 5, 'm'); a.rect(9, 43, 4, 2, 'D');
a.tidy();
// floor kinds
a.patch(33, 32, 6, 4, 'w', '.', 1); a.patch(49, 7, 4, 3, 'w', '.', 2); a.patch(14, 32, 4, 4, 'w', '.', 12);
a.patch(5, 3, 5, 4, 'F', '.', 3).patch(12, 5, 4, 3, 'F', '.', 4).patch(26, 27, 6, 3, 'F', '.', 5).patch(35, 10, 5, 4, 'F', '.', 6).patch(4, 33, 4, 5, 'F', '.', 7).patch(51, 26, 4, 4, 'F', '.', 8).patch(44, 12, 4, 4, 'F', '.', 9).patch(5, 13, 4, 3, 'F', '.', 10).patch(38, 34, 4, 4, 'F', '.', 11);
a.patch(6, 27, 3, 3, 'o', '.', 20).patch(27, 17, 3, 2, 'o', '.', 21).patch(29, 35, 5, 3, 'o', '.', 22).patch(15, 13, 3, 2, 'o', '.', 23).patch(51, 32, 3, 3, 'o', '.', 24).patch(36, 15, 3, 3, 'o', '.', 25);
a.patch(4, 11, 3, 3, 'S', '.F', 30).patch(38, 27, 4, 3, 'S', '.F', 31).patch(24, 34, 3, 4, 'S', '.F', 32).patch(42, 5, 4, 4, 'S', '.F', 33).patch(48, 34, 3, 3, 'S', '.F', 34).patch(4, 37, 3, 3, 'S', '.F', 35);
a.path([[10, 27], [10, 37]]).path([[10, 12], [10, 21]]).path([[12, 16], [16, 16]]).path([[28, 16], [31, 16], [31, 21]]).path([[31, 26], [31, 30], [40, 30]]).path([[49, 30], [49, 30], [48, 30], [48, 23]]).path([[48, 18], [48, 12], [52, 12]]);
a.rims();
const A = { ground: a.rows(), props: [], strings: [] };

// ================================================================= ch1_b: 58 x 46
const b = new Terraces(58, 46, 33);
b.court(4, 17, 11, 10); b.court(18, 14, 15, 16, { seed: 1 }); b.court(19, 3, 12, 6, { seed: 2, amp: 1 });
b.court(35, 20, 12, 20, { seed: 3 }); b.court(33, 4, 15, 11, { seed: 4 }); b.court(49, 5, 7, 11, { seed: 5, amp: 1 });
b.up(3, 14, 12, 4, { seed: 6 }); b.up(17, 11, 6, 4, { seed: 7 }); b.up(28, 11, 6, 4, { seed: 8 }); b.up(19, 1, 12, 3, { seed: 9 });
b.up(33, 1, 16, 3, { seed: 10 }); b.up(33, 17, 5, 3, { seed: 11 }); b.up(43, 17, 6, 3, { seed: 12 });
b.rect(0, 20, 6, 3, 'D'); b.rect(12, 20, 9, 3, 'm');
b.rect(23, 8, 4, 8, 'm'); b.rect(29, 24, 9, 3, 'm');
b.rect(38, 14, 4, 8, '.'); b.rect(38, 16, 4, 4, 's'); b.rect(46, 9, 5, 3, 'm'); b.rect(54, 9, 4, 3, 'D');
b.tidy();
b.patch(21, 16, 7, 4, 'w', '.', 1); b.patch(38, 32, 5, 4, 'w', '.', 2); b.patch(5, 23, 3, 3, 'o', '.', 13);
b.patch(20, 4, 6, 4, 'F', '.', 3).patch(4, 18, 4, 3, 'F', '.', 4).patch(28, 20, 4, 4, 'F', '.', 5).patch(43, 23, 4, 5, 'F', '.', 6).patch(36, 35, 4, 4, 'F', '.', 7).patch(34, 11, 4, 3, 'F', '.', 8).patch(50, 13, 4, 3, 'F', '.', 9).patch(19, 26, 4, 3, 'F', '.', 10);
b.patch(27, 27, 4, 2, 'o', '.', 21).patch(37, 28, 3, 3, 'o', '.', 22).patch(43, 12, 3, 2, 'o', '.', 23).patch(28, 5, 2, 2, 'o', '.', 24);
b.patch(18, 22, 3, 5, 'S', '.F', 30).patch(44, 34, 4, 5, 'S', '.F', 31).patch(45, 4, 3, 3, 'S', '.F', 32).patch(12, 24, 3, 3, 'S', '.F', 33).patch(29, 7, 3, 3, 'S', '.F', 34).patch(33, 6, 2, 4, 'S', '.F', 35);
b.path([[5, 20], [12, 20]]).path([[20, 20], [24, 20], [24, 24], [29, 24]]).path([[38, 24], [40, 24], [40, 20]]).path([[40, 14], [40, 9], [46, 9]]).path([[50, 9], [53, 9]]);
b.rims();
const Bm = { ground: b.rows(), props: [], strings: [] };

// ================================================================= ch1_boss: 34 x 28
const c = new Terraces(34, 28, 47);
c.court(6, 6, 23, 17, { amp: 0.8, round: 4 }); c.up(7, 3, 21, 3, { seed: 3, tall: 2, amp: 0.6 });
c.rect(3, 13, 6, 3, 'm'); c.rect(1, 13, 3, 3, 'D'); c.tidy();
c.patch(7, 8, 4, 3, 'F', '.', 1).patch(24, 18, 4, 3, 'F', '.', 2).patch(19, 8, 4, 3, 'o', '.', 3).patch(9, 18, 5, 3, 'o', '.', 4);
c.patch(5, 6, 4, 3, 'S', '.F', 6).patch(26, 6, 4, 4, 'S', '.F', 7).patch(5, 20, 4, 4, 'S', '.F', 8).patch(25, 21, 5, 3, 'S', '.F', 9);
c.path([[8, 13], [12, 13]]);
const Cm = { ground: c.rows(), props: [], strings: [] };

import { dress } from './ch1_dress.mjs'; dress(A, Bm, Cm, P);
const O = (list, dx, dy) => list.map(o => ({ ...o, x: o.x + dx, y: o.y + dy }));
const ch1_a = { name: 'The Wringing Yards', sub: 'Sixth Bell, Tinpenny', ...base, ...A,
  waylamps: [{ id: 'ch1_door', x: 13, y: 35, label: 'The Hollow door' }],
  chests: [{ id: 'ch1_c1', x: 11, y: 4 }],
  signs: [ { x: 13, y: 28, text: 'J or the big button: swing. Three swings make a combo.' }, { x: 16, y: 14, text: 'L or the arrow button: dash. Dash straight through the foam roller.' },
    { x: 29, y: 13, text: 'K or the flame button: Flare Arc. It burns ember; thawed Rimed give it back.' }, { x: 29, y: 29, text: 'A Peg Gull rears before it dives. Step aside, then strike.' }, { x: 47, y: 25, text: 'A Billow bunches up before it flicks a drip. Dash through, or close in.' } ],
  hazards: [{ t: 'roller', x: 18, y: 16.25, tx: 26, ty: 16.25, speed: 44, atk: 12 }],
  spawns: [ { t: 'sudskipper', x: 10, y: 21 }, { t: 'sudskipper', x: 13, y: 17 }, { t: 'sudskipper', x: 8, y: 15 }, { t: 'sudskipper', x: 34, y: 13 }, { t: 'sudskipper', x: 35, y: 15 }, { t: 'sudskipper', x: 34, y: 17 },
    { t: 'peg_gull', x: 36, y: 29 }, { t: 'sudskipper', x: 28, y: 32 }, { t: 'sudskipper', x: 39, y: 32 }, { t: 'sudskipper', x: 9, y: 6 }, { t: 'sudskipper', x: 13, y: 6 }, { t: 'peg_gull', x: 11, y: 7 },
    { t: 'peg_gull', x: 50, y: 28 }, { t: 'billow', x: 52, y: 31 }, { t: 'sudskipper', x: 49, y: 29 }, { t: 'peg_gull', x: 50, y: 33 }, { t: 'billow', x: 52, y: 14 }, { t: 'billow', x: 46, y: 9 }, { t: 'peg_gull', x: 47, y: 15 }, { t: 'sudskipper', x: 50, y: 12 } ],
  exits: [ { x: 9, y: 43, w: 4, h: 2, to: 'town', tx: 20, ty: 7, face: 'down' }, { x: 56, y: 11, w: 2, h: 3, to: 'ch1_b', tx: 3, ty: 21, face: 'right' } ],
  triggers: [], start: { x: 10, y: 37 } };
const ch1_b = { name: 'The Inner Courts', sub: 'The Wringing Yards', ...base, ...Bm,
  waylamps: [{ id: 'ch1_mid', x: 9, y: 19, label: 'The midpoint waylamp' }, { id: 'ch1_pre', x: 52, y: 7, t: 'warm_spring', label: 'The warm spring' }],
  chests: [{ id: 'ch1_c2', x: 22, y: 6 }, { id: 'ch1_c3', x: 53, y: 13 }],
  signs: [{ x: 50, y: 12, text: 'Warm water. Rest at the spring, then go and meet the Bellkeeper.' }],
  spawns: [ { t: 'billow', x: 30, y: 19 }, { t: 'billow', x: 20, y: 19 }, { t: 'sudskipper', x: 21, y: 24 }, { t: 'sudskipper', x: 28, y: 22 }, { t: 'peg_gull', x: 25, y: 27 }, { t: 'peg_gull', x: 24, y: 7 }, { t: 'peg_gull', x: 28, y: 6 }, { t: 'billow', x: 25, y: 6 },
    { t: 'sudskipper', x: 38, y: 26 }, { t: 'sudskipper', x: 43, y: 31 }, { t: 'peg_gull', x: 41, y: 22 }, { t: 'peg_gull', x: 39, y: 30 }, { t: 'billow', x: 44, y: 26 }, { t: 'billow', x: 42, y: 37 }, { t: 'sudskipper', x: 38, y: 12 }, { t: 'sudskipper', x: 43, y: 8 }, { t: 'peg_gull', x: 37, y: 7 }, { t: 'peg_gull', x: 45, y: 11 }, { t: 'billow', x: 36, y: 10 }, { t: 'billow', x: 43, y: 12 } ],
  exits: [ { x: 0, y: 20, w: 2, h: 3, to: 'ch1_a', tx: 54, ty: 12, face: 'left' }, { x: 56, y: 9, w: 2, h: 3, to: 'ch1_boss', tx: 4, ty: 14, face: 'right' } ],
  triggers: [{ id: 'mid', x: 5, y: 19, w: 2, h: 5, once: true, run: 'midpoint' }], start: { x: 3, y: 21 } };
const ch1_boss = { name: 'The Last Court', sub: "Tinpenny's Keeper", ...base, ...Cm, spawns: [],
  exits: [{ x: 1, y: 13, w: 2, h: 3, to: 'ch1_b', tx: 53, ty: 10, face: 'left' }], triggers: [{ id: 'boss', x: 9, y: 7, w: 2, h: 15, once: false, run: 'bossIntro' }],
  arena: { x: 7, y: 8, w: 21, h: 14 }, boss: { x: 20, y: 14 }, start: { x: 4, y: 14 } };
for (const d of [ch1_a, ch1_b, ch1_boss]) settle(d.ground, d, { fly: ['mooring', 'tide_arch', 'tinpenny_bell', 'foam_pile'] });
if (show) { const m = d => [...d.spawns.map(s => [s.x, s.y, '!']), ...(d.waylamps || []).map(s => [s.x, s.y, 'L']), ...(d.chests || []).map(s => [s.x, s.y, 'C']), ...(d.signs || []).map(s => [s.x, s.y, '?']), ...d.props.map(p => [p.x, p.y, '#']), [d.start.x, d.start.y, '@']]; a.print(m(ch1_a)); b.print(m(ch1_b)); c.print(m(ch1_boss)); }
writeMaps('ch1.js', `SIX DROWNED BELLS - Chapter 1 maps: The Wringing Yards. GENERATED by tools/mapgen/ch1.mjs (courts) and ch1_dress.mjs (props). Edit those, then rerun.
Open wash courts step down over the tide. ' ' = open drop, T = ledge under a higher terrace, s = steps, m = duckboard over water, ':' = main path.
Spawn counts follow BALANCE.spawnBudget[1] (18 Sudskippers, 12 Peg Gulls, 10 Billows over areas a + b).
ch1_a teaches in order: swing, dash (foam roller), Flare Arc, the charger tell, mixed groups, first Billow. ch1_b: midpoint lamp, pool court, chest nook, long court, warm spring.`, { ch1_a, ch1_b, ch1_boss });
