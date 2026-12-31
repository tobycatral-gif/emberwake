// Carves the Becalmed Fleet maps: node tools/mapgen/ch5.mjs  -> src/data/maps/ch5.js (plain data)
import { Grid, write } from './lib45.mjs';
const base = { tileset: 'ch5', music: 'hollow5', dark: 0, liquid: 'w', low: 'wru[]S', ambient: 'foam' };
const p = (t, x, y, o) => ({ t, x, y, ...(o || {}) });
/** A hull: a deck rectangle with stepped corners. bow = 'l' | 'r' | 'b' tapers that end. */
function hull(g, x, y, w, h, bow = '') {
  g.rect(x, y, w, h, '.');
  const cut = (cx, cy, cw, ch) => g.rect(cx, cy, cw, ch, 'w');
  if (bow.includes('l')) { cut(x, y, 2, 1); cut(x, y + 1, 1, 1); cut(x, y + h - 1, 2, 1); cut(x, y + h - 2, 1, 1); }
  if (bow.includes('r')) { cut(x + w - 2, y, 2, 1); cut(x + w - 1, y + 1, 1, 1); cut(x + w - 2, y + h - 1, 2, 1); cut(x + w - 1, y + h - 2, 1, 1); }
}
/** A closed cabin: tarred roof with a front wall. */
function cabin(g, x, y, w, h) { g.rect(x, y, w, h - 1, 'X'); for (let i = 0; i < w; i++) g.set(x + i, y + h - 1, ['W', 'c', 'W', 'W', 'v', 'W', 'c', 'W'][i % 8]); }

// ------------------------------------------------------------------ area A
const a = new Grid(52, 38, 'w');
hull(a, 3, 27, 15, 8, 'l');                 // Bram's landing (start)
hull(a, 21, 25, 14, 11);                    // the rat boat
hull(a, 38, 27, 12, 8, 'r');                // pocket: ch5_c1
hull(a, 17, 13, 20, 8, 'r');                // the figurehead yard
hull(a, 2, 13, 12, 9);                      // the net boat
hull(a, 2, 3, 15, 8, 'l');                  // the long lash
hull(a, 21, 2, 28, 10, 'r');                // the packet boat
hull(a, 41, 15, 9, 9); hull(a, 0, 23, 0, 0);
cabin(a, 34, 2, 10, 4); a.rect(38, 5, 2, 1, 'D');
cabin(a, 3, 13, 5, 3); cabin(a, 23, 25, 5, 3); cabin(a, 43, 15, 5, 4);
a.rails();
a.plank(10, 35, 2, 2, 'P').rect(10, 37, 2, 1, 'D');
a.plank(18, 30, 3, 2, 'p').plank(35, 30, 3, 1, 'p').plank(29, 21, 2, 4, 'P').plank(14, 17, 3, 2, 'p').plank(9, 11, 2, 2, 'P').plank(17, 6, 4, 2, 'p');
// main path
a.over(10, 30, 2, 5, ':').over(10, 30, 21, 2, ':').over(29, 24, 2, 8, ':').over(29, 16, 2, 5, ':').over(16, 17, 15, 2, ':').over(9, 17, 5, 2, ':').over(9, 13, 2, 6, ':').over(9, 6, 2, 5, ':').over(9, 6, 8, 2, ':').over(21, 6, 6, 2, ':').over(25, 6, 2, 4, ':').over(25, 8, 15, 2, ':').over(38, 6, 2, 4, ':');
a.over(24, 33, 2, 2, 'g').over(31, 27, 2, 2, 'g').over(5, 29, 2, 2, 'g').over(21, 15, 2, 2, 'g').over(33, 16, 2, 2, 'g').over(44, 8, 2, 2, 'g').over(5, 5, 2, 2, 'g').over(43, 30, 2, 2, 'g').over(4, 18, 2, 2, 'g');
a.over(14, 32, 2, 1, 'n').over(22, 29, 1, 1, 'n').over(7, 19, 2, 1, 'n').over(12, 15, 1, 2, 'n').over(29, 4, 3, 1, 'n').over(13, 9, 2, 1, 'n').over(47, 31, 1, 2, 'n').over(44, 21, 3, 1, 'n').over(25, 18, 2, 1, 'n');
a.over(24, 14, 2, 1, 'S').over(24, 19, 2, 1, 'S').over(33, 14, 1, 1, 'S').over(27, 33, 2, 1, 'S').over(4, 7, 1, 1, 'S').over(22, 3, 2, 1, 'S').over(32, 10, 2, 1, 'S').over(39, 28, 2, 1, 'S').over(33, 34, 1, 1, 'S');
a.scatter(',', 11, 11);

// ------------------------------------------------------------------ area B
const b = new Grid(52, 38, 'w');
hull(b, 1, 23, 31, 14);                     // the oldest boat: the hold (midpoint) and its open deck
b.rect(2, 24, 18, 14, 'X').rect(4, 28, 14, 7, '.').rect(9, 35, 2, 2, '.').rect(9, 37, 2, 1, 'D').rect(18, 31, 2, 2, '.');
for (let i = 4; i < 18; i++) b.set(i, 27, 'WcWWvWWWWvWWcW'[i - 4]); b.rect(18, 30, 2, 1, 'W');
hull(b, 19, 12, 17, 9);                     // the net-tender
hull(b, 2, 12, 13, 9, 'l');                 // pocket: ch5_c3
hull(b, 18, 2, 17, 8, 'l');                 // the drying deck
hull(b, 39, 2, 11, 12);                     // the figurehead sloop
hull(b, 39, 17, 11, 9);                     // the lee boat (pre-boss waylamp)
hull(b, 35, 29, 14, 7, 'l');                // pocket: ch5_c4
cabin(b, 41, 2, 7, 4); cabin(b, 21, 12, 5, 3); cabin(b, 4, 12, 5, 3); cabin(b, 40, 17, 4, 3);
b.rails((x, y) => y > 34 && x > 7 && x < 13);
b.rect(8, 35, 1, 3, 'X').rect(11, 35, 1, 3, 'X');
b.plank(26, 21, 2, 2, 'P').plank(15, 16, 4, 1, 'p').plank(29, 10, 2, 2, 'P').plank(35, 6, 4, 2, 'p').plank(45, 14, 2, 3, 'P').plank(42, 26, 1, 3, 'P').plank(50, 21, 1, 2, 'p').rect(51, 21, 1, 2, 'D');
b.over(9, 31, 2, 6, ':').over(9, 31, 19, 2, ':').over(26, 23, 2, 10, ':').over(26, 17, 2, 4, ':').over(26, 17, 5, 2, ':').over(29, 12, 2, 7, ':').over(29, 6, 2, 4, ':').over(29, 6, 6, 2, ':').over(39, 6, 8, 2, ':').over(45, 6, 2, 8, ':').over(45, 17, 2, 6, ':').over(45, 21, 5, 2, ':');
b.over(5, 33, 3, 1, 'g').over(14, 29, 2, 2, 'g').over(22, 27, 2, 2, 'g').over(28, 34, 2, 1, 'g').over(32, 15, 2, 2, 'g').over(6, 17, 2, 2, 'g').over(21, 5, 2, 2, 'g').over(41, 9, 2, 2, 'g').over(41, 23, 2, 1, 'g').over(44, 32, 2, 2, 'g');
b.over(21, 34, 3, 1, 'n').over(23, 18, 2, 1, 'n').over(24, 4, 3, 1, 'n').over(32, 8, 2, 1, 'n').over(11, 14, 2, 1, 'n').over(47, 11, 2, 1, 'n').over(40, 30, 2, 1, 'n').over(47, 23, 2, 1, 'n');
b.over(4, 28, 2, 1, 'S').over(4, 34, 2, 1, 'S').over(17, 34, 1, 1, 'S').over(21, 25, 1, 1, 'S').over(29, 26, 2, 1, 'S').over(29, 30, 1, 2, 'S').over(20, 19, 2, 1, 'S').over(33, 13, 2, 1, 'S').over(12, 19, 2, 1, 'S').over(20, 8, 2, 1, 'S').over(40, 12, 2, 1, 'S').over(43, 10, 1, 1, 'S').over(39, 34, 2, 1, 'S');
b.scatter(',', 11, 12);

// ------------------------------------------------------------------ boss room: the flagship's open deck (no rails on the fighting floor)
const c = new Grid(30, 22, 'w');
c.rect(5, 6, 20, 12, '.').rect(12, 3, 6, 3, '.');
c.rails((x, y) => y > 5);
c.rect(0, 11, 5, 2, 'p').over(5, 11, 3, 2, ':');
c.over(13, 11, 4, 2, 'g').over(8, 7, 1, 2, 'n').over(21, 15, 2, 1, 'n');
c.scatter(',', 10, 13);

const maps = {
  ch5_a: { name: 'The Becalmed Fleet', sub: 'Second Bell, Farewell', ...base, ground: a.rows(),
    props: [
      p('c5_mast', 7, 32), p('c5_fog_lamp', 16, 29), p('c5_fish_crate', 9, 28), p('c5_capstan', 6, 28.5), p('c5_fish_crate', 13, 33),
      p('c5_mast', 32.6, 29), p('c5_fog_lamp', 33, 32), p('c5_net_rack', 31, 33), p('c5_fish_crate', 22, 34), p('c5_dinghy', 24, 32),
      p('c5_mast', 43, 32.6), p('c5_net_rack', 47, 28.6), p('c5_fish_crate', 45, 33),
      p('c5_mast', 22, 15.4), p('c5_capstan', 34, 18.6), p('c5_fog_lamp', 27, 14), p('c5_fish_crate', 19, 14),
      p('c5_net_rack', 5, 17), p('c5_net_rack', 11, 20), p('c5_fog_lamp', 12, 14), p('c5_fish_crate', 3, 20), p('c5_mast', 7, 20),
      p('c5_mast', 13, 5.6), p('c5_dinghy', 6, 9), p('c5_fog_lamp', 15, 9), p('c5_fish_crate', 6, 4), p('c5_net_rack', 13, 9),
      p('c5_mast', 28, 6), p('c5_capstan', 23, 10), p('c5_fog_lamp', 36, 7), p('c5_fog_lamp', 41, 7), p('c5_net_rack', 31, 5), p('c5_fish_crate', 45, 6), p('c5_fish_crate', 24, 3), p('c5_mast', 46, 10), p('c5_dinghy', 29, 10),
      p('c5_mast', 45, 21), p('c5_capstan', 47, 21.6), p('c5_fish_crate', 43, 20),
    ],
    waylamps: [{ id: 'ch5_door', x: 13, y: 29, label: 'The Hollow door' }],
    chests: [{ id: 'ch5_c1', x: 41, y: 29 }],
    signs: [
      { x: 22, y: 28.6, text: 'Bilgerats circle first, then two rush. Keep your back to a rail.' },
      { x: 31, y: 19, text: 'A Prowhead rocks back, then charges dead straight. Rails and crates stop it cold.' },
      { x: 12, y: 19, text: 'A Netwright lifts its net before the throw. Get caught and you wade.' },
    ],
    spawns: [
      { t: 'bilgerat', x: 25, y: 29 }, { t: 'bilgerat', x: 28, y: 29 }, { t: 'bilgerat', x: 27, y: 32 }, { t: 'bilgerat', x: 31, y: 32 },
      { t: 'bilgerat', x: 41, y: 31 }, { t: 'bilgerat', x: 45, y: 31 }, { t: 'bilgerat', x: 44, y: 29 }, { t: 'bilgerat', x: 46, y: 32 },
      { t: 'prowhead', x: 27, y: 16 }, { t: 'prowhead', x: 19, y: 16 },
      { t: 'netwright', x: 5, y: 19 }, { t: 'netwright', x: 11, y: 15 },
      { t: 'prowhead', x: 5, y: 8 }, { t: 'netwright', x: 14, y: 7 },
      { t: 'bilgerat', x: 28, y: 8 }, { t: 'bilgerat', x: 31, y: 7 }, { t: 'bilgerat', x: 33, y: 9 }, { t: 'bilgerat', x: 30, y: 9 }, { t: 'prowhead', x: 42, y: 9 }, { t: 'netwright', x: 26, y: 4 }, { t: 'netwright', x: 44, y: 7 },
    ],
    exits: [{ x: 10, y: 36, w: 2, h: 2, to: 'town', tx: 20, ty: 7, face: 'down' }, { x: 38, y: 5, w: 2, h: 1, to: 'ch5_b', tx: 9, ty: 34, face: 'up' }],
    triggers: [], start: { x: 10, y: 32 } },
  ch5_b: { name: 'The Oldest Boat', sub: 'The Becalmed Fleet', ...base, ground: b.rows(),
    props: [
      p('c5_bell_frame', 9.5, 28.3), p('c5_fog_lamp', 14, 28), p('c5_fish_crate', 16, 33), p('c5_dinghy', 14, 34),
      p('c5_mast', 21.6, 30), p('c5_capstan', 29, 28.4), p('c5_fog_lamp', 25, 24.4), p('c5_net_rack', 23, 25.6), p('c5_fish_crate', 28, 33), p('c5_fish_crate', 21, 33),
      p('c5_mast', 33, 18.4), p('c5_net_rack', 24, 16), p('c5_fog_lamp', 28, 19), p('c5_fog_lamp', 32, 13), p('c5_capstan', 22, 17.6), p('c5_fish_crate', 27, 13),
      p('c5_mast', 9, 18.6), p('c5_net_rack', 11, 15.6), p('c5_fish_crate', 5, 18), p('c5_fog_lamp', 13, 17),
      p('c5_mast', 27, 5.6), p('c5_net_rack', 22, 4), p('c5_net_rack', 25, 8), p('c5_fog_lamp', 33, 5), p('c5_capstan', 20, 5.4), p('c5_fish_crate', 32, 3),
      p('c5_mast', 42, 12), p('c5_fog_lamp', 48, 6), p('c5_fog_lamp', 44, 12), p('c5_capstan', 48, 9.6), p('c5_fish_crate', 40, 5.6),
      p('c5_fog_lamp', 44, 24), p('c5_fog_lamp', 48, 20), p('c5_net_rack', 47, 24), p('c5_fish_crate', 40, 24),
      p('c5_mast', 40, 33), p('c5_dinghy', 45, 34), p('c5_fish_crate', 47, 31),
    ],
    waylamps: [{ id: 'ch5_mid', x: 6, y: 29, label: 'The hold waylamp' }, { id: 'ch5_pre', x: 42, y: 21, label: 'The lee waylamp' }],
    chests: [{ id: 'ch5_c2', x: 16, y: 28 }, { id: 'ch5_c3', x: 4, y: 16 }, { id: 'ch5_c4', x: 38, y: 31 }],
    signs: [
      { x: 25, y: 29, text: 'Tollring: ring the lamp when they crowd you. Everything it touches stands still.' },
      { x: 44, y: 20, text: 'FLAGSHIP. Her rails are gone. Mind the edges when the wind gets up.' },
    ],
    spawns: [
      { t: 'bilgerat', x: 23, y: 29 }, { t: 'bilgerat', x: 28, y: 29 }, { t: 'bilgerat', x: 27, y: 27 }, { t: 'bilgerat', x: 25, y: 33 }, { t: 'prowhead', x: 27, y: 25 },
      { t: 'netwright', x: 23, y: 19 }, { t: 'netwright', x: 31, y: 18 }, { t: 'prowhead', x: 31, y: 14 },
      { t: 'netwright', x: 7, y: 16 },
      { t: 'bilgerat', x: 28, y: 7 }, { t: 'bilgerat', x: 25, y: 6 }, { t: 'bilgerat', x: 31, y: 5 }, { t: 'bilgerat', x: 32, y: 7 }, { t: 'netwright', x: 23, y: 7 }, { t: 'netwright', x: 30, y: 4 },
      { t: 'prowhead', x: 42, y: 7 }, { t: 'prowhead', x: 46, y: 10 }, { t: 'netwright', x: 47, y: 8 },
      { t: 'prowhead', x: 42, y: 33 },
    ],
    exits: [{ x: 9, y: 36, w: 2, h: 2, to: 'ch5_a', tx: 38, ty: 7, face: 'down' }, { x: 51, y: 21, w: 1, h: 2, to: 'ch5_boss', tx: 2, ty: 11, face: 'right' }],
    triggers: [{ id: 'mid', x: 4, y: 30, w: 14, h: 2, once: true, run: 'midpoint' }], start: { x: 9, y: 34 } },
  ch5_boss: { name: 'The Flagship', sub: "Farewell's Keeper", ...base, ground: c.rows(),
    props: [p('c5_bell', 14.5, 4.6), p('c5_mast', 9, 5.8), p('c5_mast', 20, 5.8)],
    spawns: [], exits: [{ x: 0, y: 11, w: 1, h: 2, to: 'ch5_b', tx: 48, ty: 21, face: 'left' }],
    triggers: [{ id: 'boss', x: 7, y: 6, w: 2, h: 12, once: false, run: 'bossIntro' }],
    arena: { x: 5, y: 6, w: 20, h: 12 }, boss: { x: 18, y: 12 }, start: { x: 2, y: 11 } },
};
write(new URL('../../src/data/maps/ch5.js', import.meta.url).pathname, `// EMBERWAKE - Chapter 5 maps: The Becalmed Fleet. Plain data, carved by tools/mapgen/ch5.mjs. Tile key: docs/ART_KEY_CH5.md.
// Separate railed decks joined by gangplanks. ch5_a teaches Bilgerats (swarm), Prowheads (bait them into rails and crates) and
// Netwrights (slowing nets) one boat at a time. ch5_b opens in the oldest boat's hold (midpoint, Tollring), then mixed decks.
// ch5_boss: the flagship's deck; the fighting floor has no rails.
`, maps);
