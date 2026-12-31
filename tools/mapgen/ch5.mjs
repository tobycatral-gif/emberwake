// Chapter 5 maps: The Becalmed Fleet, hulls lashed together on flat violet water. usage: node tools/mapgen/ch5.mjs [--print]
import { writeMaps } from './lib.mjs'; import { Terraces } from './terraces.mjs'; import { settle } from './settle45.mjs'; import { dress } from './ch5_dress.mjs';
const P = s => s.split(';').map(v => v.trim()).filter(Boolean).flatMap(v => { const [t, ...at] = v.split(/\s+/); return at.map(a => { const [x, y, f] = a.split(','); return { t: 'c5_' + t, x: +x, y: +y, ...(f === 'o' ? { over: true } : {}) }; }); });
const base = { tileset: 'ch5', terrain: 'ch5', music: 'hollow5', dark: 0, liquid: 'w', low: 'w', ambient: 'foam' };
const show = process.argv.includes('--print');
/** A hull seen from above: long sides nearly straight, a rounded stern, a bow that draws to a point. bow = 'l' | 'r' | '' (both ends blunt) */
function hull(g, x, y, w, h, bow = 'r', L = 9) {
  for (let i = 0; i < w; i++) {
    const fromBow = bow === 'l' ? i : bow === 'r' ? w - 1 - i : 99, fromStern = bow === 'l' ? w - 1 - i : bow === 'r' ? i : Math.min(i, w - 1 - i);
    let half = h / 2; if (fromBow < L) half *= 1 - ((L - fromBow - 0.4) / L) ** 2.2 * 0.8; if (fromStern < 2) half -= fromStern ? 0.5 : 1.3;
    for (let j = 0; j < h; j++) if (Math.abs(j + 0.5 - h / 2) <= half) g.set(x + i, y + j, '.');
  }
  return g;
}
/** Raised deck across the upper part of a hull, with a two-tile bulkhead under it. */
const raised = (g, x, y, w, h = 3, seed = 0) => g.up(x, y, w, h, { amp: 0.12, round: 1.6, tall: 2, seed });

// ================================================================= ch5_a: 58 x 46. Boat to boat: landing, rat boat, figurehead yard, net boat, the long lash, the packet
const a = new Terraces(58, 46, 101);
hull(a, 2, 31, 18, 10, 'l'); raised(a, 8, 28, 11, 3, 1);       // Bram's landing (start)
hull(a, 23, 31, 18, 11, 'r'); raised(a, 24, 28, 7, 3, 2);      // the rat boat
hull(a, 44, 33, 13, 8, 'r', 5); raised(a, 45, 30, 6, 3, 3);    // tender with the chest
hull(a, 21, 16, 23, 10, 'r'); raised(a, 23, 13, 8, 3, 4);      // the figurehead yard: Prowheads
hull(a, 2, 17, 15, 10, 'l'); raised(a, 8, 14, 8, 3, 5);        // the net boat: Netwrights
hull(a, 2, 4, 18, 9, 'l'); raised(a, 9, 1, 10, 3, 6);          // the long lash
hull(a, 25, 3, 28, 10, 'r'); raised(a, 27, 0, 18, 3, 7);       // the packet boat
hull(a, 47, 17, 10, 8, 'r', 5);                                // a drifting smack (scenery)
a.rect(9, 40, 4, 4, 'P'); a.rect(5, 43, 12, 3, '.'); a.rect(9, 43, 4, 3, 'D');
a.rect(19, 35, 5, 3, 'p'); a.rect(39, 36, 6, 3, 'p'); a.rect(31, 25, 4, 7, 'P'); a.rect(16, 21, 6, 3, 'p'); a.rect(9, 12, 4, 0, 'P');
a.rect(5, 12, 3, 7, 'P'); a.rect(19, 7, 7, 3, 'p'); a.rect(51, 7, 6, 3, 'p'); a.rect(56, 7, 2, 3, 'D');
a.patch(33, 34, 4, 3, 'w', '.', 1); a.patch(36, 20, 4, 3, 'w', '.', 2); a.patch(10, 22, 3, 3, 'w', '.', 3); a.patch(41, 8, 4, 3, 'w', '.', 4);
a.patch(3, 34, 4, 4, 'f', '.', 5).patch(24, 38, 5, 3, 'f', '.', 6).patch(22, 22, 5, 3, 'f', '.', 7).patch(4, 19, 3, 4, 'f', '.', 8).patch(14, 9, 5, 3, 'f', '.', 9).patch(45, 9, 4, 3, 'f', '.', 10).patch(49, 18, 5, 4, 'f', '.', 11).patch(51, 35, 3, 3, 'f', '.', 12);
a.patch(14, 37, 4, 3, 'o', '.', 20).patch(35, 38, 3, 3, 'o', '.', 21).patch(28, 21, 4, 3, 'o', '.', 22).patch(12, 24, 4, 3, 'o', '.', 23).patch(4, 8, 4, 3, 'o', '.', 24).patch(31, 9, 5, 3, 'o', '.', 25).patch(46, 36, 3, 3, 'o', '.', 26);
a.patch(15, 32, 4, 2, 'F', '.', 30).patch(38, 33, 2, 3, 'F', '.', 31).patch(38, 17, 3, 3, 'F', '.', 32).patch(12, 5, 4, 3, 'F', '.', 33).patch(47, 5, 4, 2, 'F', '.', 34);
a.path([[10, 40], [10, 35], [18, 35]]).path([[24, 35], [31, 35], [31, 32]]).path([[32, 24], [32, 21], [22, 21]]).path([[15, 21], [6, 21], [6, 19]]).path([[6, 11], [6, 7], [18, 7]]).path([[26, 7], [50, 7]]);
a.rims();
const A = { ground: a.rows(), props: [], strings: [] };

// ================================================================= ch5_b: 58 x 47. The oldest boat (midpoint), rat decks, the net-tender, the drying deck, the sloop, the lee boat
const b = new Terraces(58, 47, 131);
hull(b, 4, 31, 21, 11, ''); raised(b, 6, 28, 17, 3, 1);        // the oldest boat: the seven-hook frame
hull(b, 29, 32, 17, 11, 'r'); raised(b, 30, 29, 7, 3, 2);      // open deck: Tollring practice
hull(b, 48, 34, 9, 7, 'r', 4);                                 // dinghy with ch5_c4
hull(b, 22, 17, 21, 10, 'r'); raised(b, 27, 14, 9, 3, 3);      // the net-tender
hull(b, 2, 18, 15, 9, 'l'); raised(b, 8, 15, 8, 3, 4);         // ch5_c3
hull(b, 5, 4, 21, 9, 'l'); raised(b, 11, 1, 12, 3, 5);         // the drying deck
hull(b, 31, 3, 23, 9, 'r'); raised(b, 33, 0, 13, 3, 6);        // the figurehead sloop
hull(b, 45, 17, 12, 11, ''); raised(b, 51, 14, 6, 3, 7);       // the lee boat (pre-boss waylamp)
b.rect(0, 35, 5, 3, 'p'); b.rect(0, 35, 2, 3, 'D'); b.rect(24, 36, 6, 3, 'p'); b.rect(44, 36, 5, 3, 'p'); b.rect(37, 26, 3, 7, 'P'); b.rect(16, 21, 7, 3, 'p'); b.rect(23, 12, 3, 6, 'P'); b.rect(25, 7, 7, 3, 'p'); b.rect(46, 11, 3, 7, 'P'); b.rect(56, 22, 2, 3, 'D');
b.patch(16, 36, 4, 3, 'w', '.', 1); b.patch(34, 38, 4, 3, 'w', '.', 2); b.patch(28, 21, 5, 3, 'w', '.', 3); b.patch(38, 7, 4, 3, 'w', '.', 4); b.patch(12, 8, 4, 3, 'w', '.', 5);
b.patch(5, 38, 5, 3, 'f', '.', 6).patch(30, 39, 4, 3, 'f', '.', 7).patch(36, 19, 4, 3, 'f', '.', 8).patch(4, 21, 3, 4, 'f', '.', 9).patch(7, 6, 4, 4, 'f', '.', 10).patch(48, 5, 3, 4, 'f', '.', 11).patch(46, 24, 4, 3, 'f', '.', 12);
b.patch(20, 32, 4, 3, 'o', '.', 20).patch(40, 34, 3, 3, 'o', '.', 21).patch(23, 23, 4, 3, 'o', '.', 22).patch(11, 22, 4, 3, 'o', '.', 23).patch(19, 9, 4, 3, 'o', '.', 24).patch(33, 8, 4, 3, 'o', '.', 25).patch(52, 25, 4, 2, 'o', '.', 26);
b.patch(41, 38, 3, 3, 'F', '.', 31).patch(39, 22, 3, 3, 'F', '.', 32).patch(19, 5, 5, 2, 'F', '.', 33).patch(46, 19, 3, 3, 'F', '.', 34);
b.path([[5, 35], [22, 35], [22, 36], [23, 36]]).path([[30, 36], [37, 36], [37, 33], [38, 33]]).path([[43, 36], [38, 36]]).path([[37, 25], [37, 24], [34, 24], [34, 20], [23, 20], [23, 18]]).path([[23, 11], [23, 7]]).path([[32, 6], [47, 6], [47, 10]]).path([[47, 18], [47, 22], [55, 22]]);
b.rims();
const B = { ground: b.rows(), props: [], strings: [] };

// ================================================================= ch5_boss: 36 x 30. The flagship's open deck
const c = new Terraces(40, 30, 151);
hull(c, 8, 7, 20, 15, '', 9); c.rect(8, 9, 20, 12, '.'); raised(c, 9, 4, 18, 3, 1);
hull(c, 30, 8, 8, 14, 'r', 8);                                 // her bow, broken away
hull(c, 1, 18, 6, 4, ''); hull(c, 1, 8, 6, 4, '');             // two work rafts by the gangplank
c.rect(4, 13, 4, 3, 'p'); c.rect(3, 13, 2, 3, 'D');
c.patch(9, 19, 4, 2, 'f', '.', 2).patch(31, 10, 3, 4, 'f', '.', 3).patch(24, 19, 4, 2, 'o', '.', 4).patch(9, 9, 3, 2, 'o', '.', 5);
c.path([[8, 13], [10, 13]]);
const C = { ground: c.rows(), props: [], strings: [] };

dress(A, B, C, P);
const ch5_a = { name: 'The Becalmed Fleet', sub: 'Second Bell, Farewell', ...base, ...A,
  waylamps: [{ id: 'ch5_door', x: 13, y: 38, label: 'The Hollow door' }], chests: [{ id: 'ch5_c1', x: 49, y: 35 }],
  signs: [ { x: 25, y: 34, text: 'Bilgerats circle first, then two rush. Keep your back to a rail.' }, { x: 35, y: 23, text: 'A Prowhead rocks back, then charges dead straight. Rails and crates stop it cold.' }, { x: 14, y: 20, text: 'A Netwright lifts its net before the throw. Get caught and you wade.' } ],
  spawns: [ { t: 'bilgerat', x: 27, y: 34 }, { t: 'bilgerat', x: 29, y: 38 }, { t: 'bilgerat', x: 32, y: 39 }, { t: 'bilgerat', x: 37, y: 37 }, { t: 'bilgerat', x: 47, y: 35 }, { t: 'bilgerat', x: 50, y: 38 }, { t: 'bilgerat', x: 52, y: 36 }, { t: 'bilgerat', x: 48, y: 38 },
    { t: 'prowhead', x: 28, y: 20 }, { t: 'prowhead', x: 25, y: 23 }, { t: 'netwright', x: 8, y: 20 }, { t: 'netwright', x: 7, y: 24 }, { t: 'prowhead', x: 9, y: 9 }, { t: 'netwright', x: 16, y: 8 },
    { t: 'bilgerat', x: 29, y: 6 }, { t: 'bilgerat', x: 31, y: 10 }, { t: 'bilgerat', x: 34, y: 6 }, { t: 'bilgerat', x: 33, y: 9 }, { t: 'prowhead', x: 45, y: 7 }, { t: 'netwright', x: 38, y: 10 }, { t: 'netwright', x: 47, y: 10 } ],
  exits: [{ x: 9, y: 44, w: 4, h: 2, to: 'town', tx: 20, ty: 7, face: 'down' }, { x: 56, y: 7, w: 2, h: 3, to: 'ch5_b', tx: 3, ty: 36, face: 'right' }], triggers: [], start: { x: 10, y: 38 } };
const ch5_b = { name: 'The Oldest Boat', sub: 'The Becalmed Fleet', ...base, ...B,
  waylamps: [{ id: 'ch5_mid', x: 8, y: 33, label: 'The hold waylamp' }, { id: 'ch5_pre', x: 53, y: 20, label: 'The lee waylamp' }],
  chests: [{ id: 'ch5_c2', x: 21, y: 39 }, { id: 'ch5_c3', x: 6, y: 21 }, { id: 'ch5_c4', x: 52, y: 36 }],
  signs: [{ x: 33, y: 35, text: 'Tollring: ring the lamp when they crowd you. Everything it touches stands still.' }, { x: 53, y: 25, text: 'FLAGSHIP. Her rails are gone. Mind the edges when the wind gets up.' }],
  spawns: [ { t: 'bilgerat', x: 35, y: 34 }, { t: 'bilgerat', x: 39, y: 37 }, { t: 'bilgerat', x: 32, y: 38 }, { t: 'bilgerat', x: 39, y: 40 }, { t: 'prowhead', x: 41, y: 36 }, { t: 'netwright', x: 27, y: 24 }, { t: 'netwright', x: 37, y: 21 }, { t: 'prowhead', x: 26, y: 19 }, { t: 'netwright', x: 10, y: 21 },
    { t: 'bilgerat', x: 22, y: 9 }, { t: 'bilgerat', x: 18, y: 7 }, { t: 'bilgerat', x: 20, y: 6 }, { t: 'bilgerat', x: 17, y: 11 }, { t: 'netwright', x: 11, y: 7 }, { t: 'netwright', x: 14, y: 6 }, { t: 'prowhead', x: 37, y: 6 }, { t: 'prowhead', x: 44, y: 9 }, { t: 'netwright', x: 48, y: 6 }, { t: 'prowhead', x: 50, y: 38 } ],
  exits: [{ x: 0, y: 35, w: 2, h: 3, to: 'ch5_a', tx: 54, ty: 8, face: 'left' }, { x: 56, y: 22, w: 2, h: 3, to: 'ch5_boss', tx: 5, ty: 14, face: 'right' }], triggers: [{ id: 'mid', x: 11, y: 32, w: 3, h: 10, once: true, run: 'midpoint' }], start: { x: 3, y: 36 } };
const ch5_boss = { name: 'The Flagship', sub: "Farewell's Keeper", ...base, ...C, spawns: [], exits: [{ x: 3, y: 13, w: 1, h: 3, to: 'ch5_b', tx: 54, ty: 23, face: 'left' }],
  triggers: [{ id: 'boss', x: 10, y: 8, w: 2, h: 14, once: false, run: 'bossIntro' }], arena: { x: 8, y: 9, w: 20, h: 12 }, boss: { x: 21, y: 15 }, start: { x: 5, y: 14 } };
for (const d of [ch5_a, ch5_b, ch5_boss]) settle(d.ground, d, { walk: '.,Ffo', fly: ['c5_oar_arch', 'c5_bollard', 'c5_bell'] });
// Room for masts and roofs on the raised decks: every map gets extra open water above it.
const lower = (d, n) => { d.ground = [...Array(n).fill(' '.repeat(d.ground[0].length)), ...d.ground]; for (const k of ['props', 'spawns', 'chests', 'waylamps', 'signs', 'exits', 'triggers']) (d[k] || []).forEach(o => { o.y = Math.round((o.y + n) * 100) / 100; }); d.strings.forEach(s => { s.y0 += n; s.y1 += n; }); for (const o of [d.start, d.arena, d.boss]) if (o) o.y += n; };
const all = { ch5_a, ch5_b, ch5_boss }, DY = { ch5_a: 5, ch5_b: 5, ch5_boss: 4 };
if (show) { const m = d => [...d.spawns.map(s => [s.x, s.y, '!']), ...(d.waylamps || []).map(s => [s.x, s.y, 'L']), ...(d.chests || []).map(s => [s.x, s.y, 'C']), ...(d.signs || []).map(s => [s.x, s.y, '?']), ...d.props.map(p => [p.x, p.y, '#']), [d.start.x, d.start.y, '@']]; a.print(m(ch5_a)); b.print(m(ch5_b)); c.print(m(ch5_boss)); }
for (const [id, d] of Object.entries(all)) { lower(d, DY[id]); for (const e of d.exits) if (DY[e.to]) e.ty += DY[e.to]; }
writeMaps('ch5.js', `SIX DROWNED BELLS - Chapter 5 maps: The Becalmed Fleet. GENERATED by tools/mapgen/ch5.mjs (hulls) and ch5_dress.mjs (props). Edit those, then rerun.
Hulls lashed together on flat water. ' ' = open water, T = bulkhead under a raised deck, p / P = gangplank, w = flooded hold, ':' = main path, f = weed, o = wet deck.
ch5_a teaches Bilgerats (swarm), Prowheads (bait them into rails) and Netwrights (slowing nets) one boat at a time, then mixes them.
ch5_b opens on the oldest boat (midpoint, Tollring), then mixed decks up to the lee boat. ch5_boss: the flagship's open deck.`, all);
