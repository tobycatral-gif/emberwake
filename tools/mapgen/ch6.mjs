// Chapter 6 maps: The Undertide as a city of terraces going down over black water. usage: node tools/mapgen/ch6.mjs [--print]
// Every area enters at the top and leaves at the bottom, so Kes always walks down; the great chain lies beside the path the whole way.
import { writeMaps } from './lib.mjs'; import { Terraces } from './terraces.mjs'; import { settle } from './ch6_settle.mjs'; import { FLAT } from '../artgen/ch6_set.mjs';
const P = s => s.split(';').map(v => v.trim()).filter(Boolean).flatMap(v => { const [t, ...at] = v.split(/\s+/); return at.map(a => { const [x, y, f] = a.split(','); return { t: 'c6_' + t, x: +x, y: +y, ...(f === 'pin' ? { pin: 1 } : {}) }; }); });
const show = process.argv.includes('--print');
const base = (name, sub, dark) => ({ name, sub, tileset: 'ch6', terrain: 'ch6', music: 'hollow6', dark, liquid: 'w', low: 'wS', ambient: 'foam' });
const spawns = o => Object.entries(o).flatMap(([t, l]) => l.map(([x, y]) => ({ t, x, y })));
// ---- helpers on top of the carver
/** retaining wall: fills the gap between an upper terrace and the one below it, so the drop reads as built stone */
const wall = (t, x0, x1, y0, y1) => { for (let x = x0; x <= x1; x++) { let u = -1, l = -1; for (let y = y0; y <= y1; y++) { const c = t.get(x, y); if (c !== ' ' && c !== 'T') { if (l < 0 && u >= 0 && t.get(x, y - 1) === ' ') { l = y; break; } u = y; } } if (u >= 0 && l > u) for (let y = u + 1; y < l; y++) t.set(x, y, 'T'); } return t; };
/** a flight of steps through whatever lies between two terraces */
const flight = (t, x, y, w, h) => t.rect(x, y - 2, w, h + 4, '.').rect(x, y, w, h, 's');
/** flat art from its top-left corner in px */
const flat = (name, n, w, X, Y) => Array.from({ length: n }, (_, i) => ({ t: `${name}_${i}`, x: (X + (w >> 1) - 8) / 16, y: (Y + i * 8 - 18) / 16 }));
const FLW = { h: 64, v: 24 };
/** great chain through tile points (axis-aligned, spans in multiples of 4 tiles) */
const chain = pts => { const o = []; for (let k = 1; k < pts.length; k++) { let [x0, y0] = pts[k - 1]; const [x1, y1] = pts[k]; if (y0 === y1) for (let x = Math.min(x0, x1); x < Math.max(x0, x1); x += 4) o.push(...flat('c6_fl_chain_h', FLAT.chainH, FLW.h, x * 16, y0 * 16)); else for (let y = Math.min(y0, y1); y < Math.max(y0, y1); y += 4) o.push(...flat('c6_fl_chain_v', FLAT.chainV, FLW.v, x0 * 16, y * 16)); }
  const [x, y] = pts[pts.length - 1], hz = pts[pts.length - 2][1] === y; o.push({ t: 'c6_anchor_stone', x: hz ? x - 0.2 : x + 0.25, y: hz ? y + 0.1 : y - 0.6, pin: 1 }); return o; };
const dialS = (x, y) => flat('c6_fl_dial_s', FLAT.dialS, 92, x * 16 - 46, y * 16 - 30), dialL = (x, y) => flat('c6_fl_dial_l', FLAT.dialL, 164, x * 16 - 82, y * 16 - 58);
/** which props also cut the darkness, and how far */
const LIGHT = { c6_twin_lamp: 52, c6_brazier: 46, c6_house_a: 34, c6_house_b: 0, c6_tower: 0, c6_great_arch: 0, c6_great_bell: 84, c6_rode: 40, c6_tender: 16, c6_anemone: 16 };
const lights = d => { for (const p of d.props) if (LIGHT[p.t] && p.light == null) p.light = LIGHT[p.t]; return d; };

// ================================================================= ch6_a: 54 x 66
const a = new Terraces(54, 66, 61);
a.court(14, 7, 22, 9, { amp: 1.2 });                                    // T1 landing under the great arch
a.court(5, 21, 31, 10, { seed: 1 });                                    // T2 Stillwisps
a.court(40, 19, 11, 13, { seed: 2, amp: 1.2 });                         // coral court (chest 1)
a.court(15, 37, 31, 11, { seed: 3 });                                   // T3 Rodelinks and the small tide dial
a.court(2, 36, 9, 13, { seed: 4, amp: 1 });                             // light-tower rock (chest 2)
a.court(10, 53, 34, 9, { seed: 5 });                                    // T4 mixed
a.rect(23, 2, 4, 7, '.').rect(23, 2, 4, 2, 'D');
wall(a, 5, 36, 12, 25); wall(a, 15, 46, 27, 41); wall(a, 10, 46, 44, 57);
flight(a, 21, 16, 6, 5); flight(a, 29, 31, 6, 6); flight(a, 20, 48, 6, 5); flight(a, 33, 61, 5, 3); a.rect(33, 64, 5, 2, 'D');
a.rect(35, 24, 7, 3, 'm'); a.rect(10, 41, 7, 3, 'm');
a.tidy();
a.patch(8, 23, 6, 4, 'w', '.', 1).patch(37, 39, 6, 5, 'w', '.', 2).patch(12, 56, 5, 4, 'w', '.', 3).patch(44, 22, 4, 4, 'w', '.', 4);
a.patch(30, 9, 5, 4, 'g', '.', 11).patch(14, 27, 5, 3, 'g', '.', 12).patch(41, 27, 5, 4, 'g', '.', 13).patch(41, 44, 4, 3, 'g', '.', 14).patch(3, 37, 4, 3, 'g', '.', 15).patch(27, 57, 4, 3, 'g', '.', 16);
a.patch(18, 12, 3, 2, 'p', '.', 21).patch(20, 28, 4, 2, 'p', '.', 22).patch(24, 45, 4, 2, 'p', '.', 23).patch(18, 58, 4, 2, 'p', '.', 24).patch(47, 29, 3, 2, 'p', '.', 25);
a.path([[23, 4], [23, 15]], 2, ':', '.Fgp').path([[23, 21], [23, 24], [31, 24], [31, 30]], 2, ':', '.Fgp').path([[31, 24], [36, 24]], 2, ':', '.Fgp').path([[31, 37], [31, 42], [22, 42], [22, 47]], 2, ':', '.Fgp').path([[22, 42], [16, 42]], 2, ':', '.Fgp').path([[22, 53], [22, 57], [34, 57], [34, 60]], 2, ':', '.Fgp');
a.rims();
const ch6_a = { ...base('The Undertide', 'First Bell, Firsthearth', 0.34), ground: a.rows(),
  props: [...chain([[25.5, 4], [25.5, 24]]), ...chain([[33.4, 25], [33.4, 41]]), ...chain([[24.4, 45], [24.4, 57]]), ...dialS(26.5, 41.6),
    ...P(`great_arch 24.5,11.4; tender 17,8.6 32,8.8; twin_lamp 20.4,7.4 29.4,7.4 16,13.6 33.4,13.6; coral_blue 34,10.4; kelp 15,11; urns 30.6,14; rubble 18.6,14.6;
      house_a 9,22.6; house_b 15.4,22; colonnade 31,22.4,pin; twin_lamp 19.4,22.2 27.4,23 34.4,28.4 7,28.6; brazier 12.6,29 28,29.4; kelp 6,26 14.6,24.4; coral_rose 17.4,29.4; anemone 7.4,24 14.4,26.6; shells 10,30; rubble 25.4,29.6; urns 35,22.4; column 20,29.6;
      coral_blue 41.4,28.4 49.6,24; coral_rose 43.4,30.4 48.6,20.6 41.6,21.6; anemone 47.6,27 43,20.4 49.6,28.6; twin_lamp 45.6,20 42.4,26.4; kelp 50,22 48,31; shells 46.4,30.6; tender 49.4,31;
      house_b 19,38.4; house_a 38,37.8; twin_lamp 23,38 36.6,42 18,46.6 43.6,45; brazier 28.8,38.4; rib 17,41 44.4,40.4; urns 27.6,47; column 20.4,46.4 30,47; rubble 34.6,46.6; coral_rose 43.4,42; anemone 36.4,44.6 40.4,45.6; kelp 44.6,46.6 16.6,45; shells 38.4,47;
      tower 6.6,38.6; twin_lamp 9.4,46; brazier 4,42.4; coral_blue 3.4,47; anemone 9.6,38.6; frost 8.4,48;
      house_a 14.6,54.6; house_b 38.6,54.4; colonnade 30.6,54.4; twin_lamp 19.6,54 26.4,54.2 41.6,58 11.6,58.6 31.4,60.4 38.6,60.6; brazier 24,60.4; tender 42.4,56.4; urns 20.6,60.6; coral_rose 16.4,60.6; coral_blue 28.4,60.6; anemone 12.4,60 17.6,56; shells 36.4,55.6; kelp 10.8,57 43.4,59.6; rubble 41,60.4;
      float_house 45,13 3,16; float_tower 41,12.4; float_ribs 50.6,38 5,64.6; float_chain 38.4,17 50.6,63; float_house 1,60.4 50,54;`)],
  waylamps: [{ id: 'ch6_door', x: 20, y: 10, label: 'The Hollow door' }],
  chests: [{ id: 'ch6_c1', x: 46, y: 28 }, { id: 'ch6_c2', x: 5, y: 45 }],
  signs: [{ x: 28, y: 13, text: 'Follow the great chain. It runs to every bell, and it only runs down.' }, { x: 20, y: 24, text: 'A Stillwisp drifts slowly and turns slowly. When it flares, step aside, then strike.' }, { x: 29, y: 39, text: 'A Rodelink hides behind its shield. Let it swing, then hit it from behind.' }],
  spawns: spawns({ stillwisp: [[17, 26], [27, 27], [33, 27], [45, 27], [6, 43], [17, 57]], rodelink: [[25, 44], [35, 45], [19, 43], [28, 58], [36, 58]] }),
  exits: [{ x: 23, y: 2, w: 4, h: 1, to: 'town', tx: 20, ty: 7, face: 'down' }, { x: 33, y: 64, w: 5, h: 2, to: 'ch6_b', tx: 26, ty: 5, face: 'down' }], triggers: [], start: { x: 24, y: 5 } };

// ================================================================= ch6_b: 54 x 70
const b = new Terraces(54, 70, 62);
b.court(16, 6, 22, 8, { amp: 1.1 });                                    // T1 landing
b.court(12, 19, 30, 9, { seed: 1, amp: 1.2 });                          // T2 first arch
b.court(10, 33, 34, 9, { seed: 2, amp: 1.3 });                          // T3 second arch
b.court(7, 47, 40, 7, { seed: 3, amp: 1.2 });                           // T4 the shore of the lake
b.court(39, 57, 11, 8, { seed: 4, amp: 1 }); b.court(20, 57, 13, 8, { seed: 5, amp: 1 }); b.court(3, 58, 10, 8, { seed: 6, amp: 1 });   // three islets
b.rect(25, 2, 4, 6, '.').rect(24, 4, 8, 4, '.').rect(25, 2, 4, 2, 'D');
wall(b, 12, 42, 10, 22); wall(b, 10, 44, 24, 37); wall(b, 7, 47, 38, 51);
flight(b, 23, 14, 8, 5); flight(b, 23, 28, 8, 5); flight(b, 23, 42, 8, 5);
b.rect(43, 52, 3, 7, 'm'); b.rect(31, 60, 10, 3, 'm'); b.rect(11, 60, 11, 3, 'm'); flight(b, 24, 64, 5, 3); b.rect(24, 67, 5, 3, 'D');
b.tidy();
b.patch(14, 21, 5, 4, 'w', '.', 1).patch(35, 21, 5, 4, 'w', '.', 2).patch(12, 35, 6, 4, 'w', '.', 3).patch(36, 35, 6, 4, 'w', '.', 4).patch(12, 48, 7, 4, 'w', '.', 5);
b.patch(33, 8, 4, 3, 'g', '.', 11).patch(33, 25, 4, 2, 'g', '.', 12).patch(17, 39, 4, 2, 'g', '.', 13).patch(35, 48, 4, 3, 'g', '.', 14).patch(4, 62, 4, 3, 'g', '.', 15).patch(21, 58, 4, 2, 'g', '.', 16);
b.patch(20, 11, 3, 2, 'p', '.', 21).patch(31, 22, 3, 2, 'p', '.', 22).patch(20, 36, 3, 2, 'p', '.', 23).patch(39, 50, 4, 2, 'p', '.', 24).patch(28, 62, 3, 2, 'p', '.', 25).patch(41, 58, 3, 2, 'p', '.', 26);
b.path([[25, 4], [25, 13]], 3, ':', '.Fgp').path([[25, 19], [25, 27]], 3, ':', '.Fgp').path([[25, 33], [25, 41]], 3, ':', '.Fgp').path([[25, 47], [25, 49], [43, 49], [43, 51]], 2, ':', '.Fgp').path([[43, 58], [43, 61], [40, 61]], 2, ':', '.Fgp').path([[31, 61], [25, 61], [25, 64]], 2, ':', '.Fgp').path([[22, 61], [25, 61]], 2, ':', '.Fgp');
b.rims();
const ch6_b = { ...base('The Rib Colonnade', 'The Undertide', 0.46), ground: b.rows(),
  props: [...chain([[28.6, 6], [28.6, 50]]), ...chain([[29, 51.2], [41, 51.2]]),
    ...P(`twin_lamp 21.4,6.6 32.4,6.6 18,12 35.6,12; tender 18.4,9.4 35.4,9; coral_blue 33.6,12.6; kelp 17,9; rubble 21.6,13; urns 32,12.8; anemone 36.4,11;
      great_arch 26.5,23.6; twin_lamp 20.6,20.6 33,20.6 18,26.4 36.4,26.4; house_b 15.6,20.4; house_b 38.4,20.4; rib 13,24.4 40.4,24.6; coral_rose 13.6,26.4 39,26.6; anemone 20,24.4 33.6,23; kelp 12.8,22.6 41,23; shells 21,27.4; column 33.4,27.4 16,27;
      great_arch 26.5,37.6; twin_lamp 20.4,34.6 33.4,34.6 17.6,40.4 36,40.6; colonnade 14.6,34.4; colonnade 39,34.4; brazier 21.4,40.6 32.4,40.6; tender 11.8,40 42,40; coral_blue 14.4,41 40,41; kelp 11,37.6 43,37.4; anemone 19,37.6 35,38.6; shells 37.6,41.4; urns 16.4,41.2;
      house_a 11,48.4; house_b 36.6,48; tower 41.6,48.4; twin_lamp 21,48 33,48.4 45,49 9.4,52.6 41.4,53; brazier 20.4,52 30.4,48.6; rib 8.6,50.6; column 18,53 34.4,53.2; frost 38,53; coral_rose 23.6,53 13.4,53; kelp 27,53.4; shells 36.4,52.8; urns 16,47.8;
      twin_lamp 40.6,58.4 48.6,59.4 47.4,64; coral_blue 48.6,62 41,64; anemone 45.6,64 47,58; kelp 49,61; rubble 43.4,64.4;
      twin_lamp 22,58.8 31.4,59 22,64 30.8,64.4; tender 26.8,58; anemone 29.4,58.4; coral_rose 20.8,60; kelp 32,63; frost 24,58.4;
      twin_lamp 10.6,59 5,60; brazier 10.4,64.6; coral_rose 4,62.4; coral_blue 6.4,65; anemone 8.4,65 12,63.4; kelp 3.6,64.6;
      float_ribs 48.6,16; float_tower 5.4,16; float_house 9,9.6 49,30; float_tower 49.6,43; float_house 3,31; float_ribs 1.6,44; float_chain 51.6,56 2,56; float_house 36,66.6; float_ribs 14.6,68.8 46,69;`)],
  waylamps: [{ id: 'ch6_ribs', x: 22, y: 9, label: 'The rib colonnade' }], chests: [{ id: 'ch6_c3', x: 7, y: 60 }],
  signs: [{ x: 31, y: 10, text: 'Hushfish swim where light does not reach. Watch for ripples. They must enter your light to bite.' }, { x: 41, y: 51, text: 'The way crosses the starless lake. Keep to the bone causeway.' }],
  spawns: spawns({ hushfish: [[22, 24], [19, 38], [23, 36], [32, 38], [14, 52], [31, 50], [38, 49], [44, 62], [29, 62]], stillwisp: [[36, 51], [46, 62], [8, 63]], rodelink: [[20, 50], [23, 62]] }),
  exits: [{ x: 25, y: 2, w: 4, h: 1, to: 'ch6_a', tx: 35, ty: 60, face: 'up' }, { x: 24, y: 68, w: 5, h: 2, to: 'ch6_c', tx: 43, ty: 5, face: 'down' }], triggers: [], start: { x: 26, y: 5 } };

// ================================================================= ch6_c: 62 x 66
const c = new Terraces(62, 66, 63);
c.court(33, 6, 22, 8, { amp: 1.1 });                                    // T1
c.court(27, 19, 31, 10, { seed: 1, amp: 1.2 });                         // T2 drowned square
c.court(3, 17, 19, 12, { seed: 2, amp: 1.3 });                          // west court over the drop
c.court(3, 35, 21, 11, { seed: 3, amp: 1.3 });                          // lower west court
c.court(29, 34, 29, 15, { seed: 4, amp: 0.8, round: 5 });               // the bell court
c.court(33, 54, 23, 8, { seed: 5, amp: 1 });                            // last landing
c.rect(42, 2, 4, 6, '.').rect(41, 4, 8, 5, '.').rect(42, 2, 4, 2, 'D');
wall(c, 27, 58, 10, 22); wall(c, 3, 24, 25, 39); wall(c, 27, 58, 26, 38); wall(c, 33, 56, 44, 58);
flight(c, 41, 14, 7, 5); flight(c, 10, 29, 6, 6); flight(c, 41, 49, 7, 5);
c.rect(20, 22, 9, 3, 'm'); c.rect(22, 40, 9, 3, 'm'); c.rect(54, 57, 5, 3, 'm'); c.rect(59, 57, 3, 3, 'D');
c.tidy();
c.patch(51, 22, 5, 4, 'w', '.', 1).patch(30, 25, 5, 3, 'w', '.', 2).patch(4, 19, 5, 4, 'w', '.', 3).patch(17, 37, 5, 3, 'w', '.', 4).patch(4, 41, 5, 4, 'w', '.', 5);
c.patch(50, 9, 4, 3, 'g', '.', 12).patch(36, 20, 4, 3, 'g', '.', 13).patch(17, 24, 4, 3, 'g', '.', 14).patch(50, 45, 5, 3, 'g', '.', 15).patch(35, 58, 4, 3, 'g', '.', 16);
c.patch(38, 11, 3, 2, 'p', '.', 21).patch(38, 26, 4, 2, 'p', '.', 22).patch(8, 25, 3, 2, 'p', '.', 23).patch(9, 37, 3, 2, 'p', '.', 24).patch(49, 58, 3, 2, 'p', '.', 25);
c.path([[43, 4], [43, 13]], 3, ':', '.Fgp').path([[43, 19], [43, 23], [27, 23]], 2, ':', '.Fgp').path([[20, 23], [12, 23], [12, 28]], 2, ':', '.Fgp').path([[12, 35], [12, 41], [23, 41]], 2, ':', '.Fgp').path([[30, 41], [36, 41]], 2, ':', '.Fgp').path([[43, 46], [43, 48]], 3, ':', '.Fgp').path([[43, 54], [43, 58], [54, 58]], 2, ':', '.Fgp');
c.rims();
const ch6_c = { ...base('The Last Terrace', 'The Undertide', 0.56), ground: c.rows(),
  props: [...chain([[46.2, 6], [46.2, 26]]), ...chain([[14.4, 26], [14.4, 42]]), ...chain([[15.4, 43.4], [19.4, 43.4]]), ...dialL(43.5, 43.4),
    { t: 'c6_great_bell', x: 43, y: 38.4, pin: 1 }, { t: 'c6_odile_kneel', x: 43, y: 41, light: 34, animAfter: { flag: 'mid6', anim: 'dark', light: 0 }, pin: 1 }, { t: 'c6_rode', x: 32.4, y: 36.6, pin: 1 },
    ...P(`great_arch 43.5,9.6; twin_lamp 38.4,7 49.4,7 35,12.6 52.6,12.6; tender 36.4,9; coral_blue 53,9.6; kelp 34,9.6; rubble 38.6,13; urns 50.6,13; anemone 52,11;
      colonnade 34,20.4; house_a 53,20.4; tower 48.4,20.6; twin_lamp 40.4,20.6 38.6,27 29,20.6 49.6,27.6 56.6,26.6; brazier 41.4,28; rib 28,26.4 57.4,24; coral_rose 36.4,28.4; coral_blue 55,28; anemone 35.4,25.4 50.6,25; kelp 29,28 57,28.2; column 47,28.6 32.6,28.6; shells 52.6,28.4; urns 44,28.8;
      house_b 9.4,18.4; house_a 16,18.2; twin_lamp 12.6,18.6 4.4,24.6 18.8,27.4 20.4,20.8; brazier 8.4,28; tender 5.6,27.4; coral_rose 6.6,24.4 17,28.4; anemone 9.6,20 16.4,21.4; kelp 3.6,22 21,26; column 19.4,25.6; shells 9.4,26.4;
      tower 6,36.6; house_b 19.4,36; twin_lamp 9.6,36.2 17.6,43.4 8.6,45.6 22.4,39.4; brazier 15.4,36.4; rib 4.4,40; coral_blue 10,45.4 21.4,44; coral_rose 5.4,45.8; anemone 9.4,42.4 16,38.6; kelp 3.6,43 22.6,45; rubble 12.6,46; column 19.6,45.4; frost 14.8,45.8;
      colonnade 53.4,36,pin; twin_lamp 31,45 38,47.6 49.6,47.6 56,45 36.6,36 50.6,38.4; tender 34.4,46.6 54,46.8; frost 36.4,39.4 52.4,40 31.6,43; column 30,39.4 57,41; anemone 33.4,48 53.6,43.6; coral_blue 30.4,47; coral_rose 56.4,47.6; shells 51.6,48.4; urns 36,48.4;
      house_a 37.4,55.4; house_b 51.6,55; twin_lamp 41.6,55.4 47.4,55.4 36,60.4 53.6,60.4 45.6,61; brazier 40,60.8; kelp 34,58.6; coral_rose 38.4,61.4; anemone 50.4,61; shells 48.4,61.6; tender 34.4,56.8; rubble 42.6,61.4;
      float_ribs 24.6,14.6; float_tower 14,12.6; float_house 27,9 59,14; float_ribs 27.6,33; float_chain 25.4,37 60.6,38; float_house 26.6,52; float_tower 14,54.6; float_house 7,51.6; float_ribs 21.4,62.4; float_house 30,64.6; float_tower 59,54.4;`)],
  waylamps: [{ id: 'ch6_last', x: 40, y: 10, label: 'The last terrace' }, { id: 'ch6_mid', x: 39, y: 44, label: 'Beside Odile' }, { id: 'ch6_pre', x: 46, y: 56, label: 'Before the First Bell' }],
  chests: [{ id: 'ch6_c4', x: 54, y: 41 }, { id: 'ch6_c5', x: 38, y: 58 }],
  signs: [{ x: 52, y: 57, text: 'Old Fathom tolls on a beat. Dash through each ring. When its bell gleams gold, a Tollring will break the toll.' }],
  spawns: spawns({ hushfish: [[48, 25], [37, 25], [52, 27], [10, 21], [17, 26], [6, 25], [8, 39], [15, 44], [20, 42]], stillwisp: [[33, 24], [14, 21], [7, 44]], rodelink: [[31, 22], [10, 26], [11, 40]] }),
  exits: [{ x: 42, y: 2, w: 4, h: 1, to: 'ch6_b', tx: 26, ty: 64, face: 'up' }, { x: 60, y: 57, w: 2, h: 3, to: 'ch6_boss', tx: 2, ty: 10, face: 'right' }],
  triggers: [{ id: 'mid', x: 30, y: 33, w: 2, h: 17, once: true, run: 'midpoint' }], start: { x: 44, y: 5 } };

// ================================================================= ch6_boss: 34 x 30. Arena, lamps and door keep the coordinates bosses/ch6.js uses.
const e = new Terraces(34, 30, 64);
e.court(5, 3, 22, 16, { amp: 0.5, round: 3 }); e.rect(6, 4, 20, 14, '.'); e.court(0, 5, 6, 9, { seed: 2, amp: 0.4, round: 2 }); e.rect(0, 9, 7, 3, '.'); e.rect(0, 9, 1, 3, 'D');
for (const [x, y] of [[7, 3], [24, 3], [15, 3], [16, 3], [9, 3], [22, 3]]) e.rect(x - 1, y, 3, 1, '.'); e.rect(5, 0, 23, 1, '.').rect(5, 1, 23, 2, 'T');
e.tidy(); e.patch(7, 15, 4, 2, 'p', '.', 1).patch(22, 5, 3, 2, 'p', '.', 2);
const ch6_boss = { ...base('The Hearth Floor', "Firsthearth's Keeper", 0.5), ground: e.rows(),
  props: [...dialL(16.5, 10.6), ...chain([[0.6, 12.2], [4.6, 12.2]]),
    ...[[7, 3], [6, 17], [12, 17], [24, 3], [25, 17], [19, 17]].map(([x, y]) => ({ t: 'c6_lamp', x, y, nosolid: true })), { t: 'c6_rode', x: 15.5, y: 3, nosolid: true },
    ...[[10.5, 3], [21, 3]].map(([x, y]) => ({ t: 'c6_tender', x, y, nosolid: true })), { t: 'c6_odile_kneel', x: 2, y: 7, anim: 'dark' },
    ...[['frost', 4, 6.2], ['coral_blue', 0.6, 5.8], ['urns', 3.4, 12.9], ['kelp', 5, 16.4], ['shells', 8.8, 17.4], ['coral_rose', 14.6, 17.6], ['anemone', 16.6, 17.4], ['shells', 22, 17.4], ['kelp', 26.3, 15.6], ['coral_blue', 26.2, 7.4], ['kelp', 26.4, 5.6], ['frost', 26.4, 11.6]].map(([t, x, y]) => ({ t: 'c6_' + t, x, y, nosolid: true })),
    ...P('float_tower 31,14; float_house 30.6,22; float_ribs 6,25; float_tower 13,28.6; float_ribs 24,28.6; float_chain 18.6,26.6; float_house 1.4,21')],
  waylamps: [], chests: [], signs: [], spawns: [], exits: [{ x: 0, y: 9, w: 1, h: 3, to: 'ch6_c', tx: 57, ty: 58, face: 'left' }],
  triggers: [{ id: 'boss', x: 7, y: 3, w: 2, h: 15, once: false, run: 'bossIntro' }], arena: { x: 6, y: 4, w: 20, h: 13 }, boss: { x: 16, y: 10 }, start: { x: 2, y: 10 } };

for (const d of [ch6_a, ch6_b, ch6_c]) { settle(d.ground, d, { fly: ['c6_great_arch', 'c6_great_bell', 'c6_odile_kneel'] }); lights(d); }
lights(ch6_boss); for (const p of ch6_boss.props) if (/anemone|tender|rode/.test(p.t)) delete p.light;   // no stray light on the arena floor: only the lamps say where it is safe
 for (const k of ['waylamps', 'chests', 'signs']) delete ch6_boss[k];
if (show) for (const [t, d] of [[a, ch6_a], [b, ch6_b], [c, ch6_c], [e, ch6_boss]]) t.print([...d.spawns.map(s => [s.x, s.y, '!']), ...(d.waylamps || []).map(s => [s.x, s.y, 'L']), ...(d.chests || []).map(s => [s.x, s.y, 'C']), [d.start.x, d.start.y, '@']]);
writeMaps('ch6.js', `SIX DROWNED BELLS - Chapter 6 maps: The Undertide. GENERATED by tools/mapgen/ch6.mjs. Edit that, then rerun.
A drowned city going down in terraces. ' ' = open black water, T = retaining wall, s = steps, m = whalebone causeway, ':' = main path, w = still pool.
The great chain (c6_fl_chain_*) lies beside the path all the way down to the First Bell. Spawn counts follow BALANCE.spawnBudget[6].
ch6_a teaches the Stillwisp, then the Rodelink. ch6_b teaches the Hushfish under the great ribs, then crosses the starless lake.
ch6_c mixes all three, then goes quiet: Odile kneels at the First Bell. ch6_boss is Old Fathom's floor.`, { ch6_a, ch6_b, ch6_c, ch6_boss });
