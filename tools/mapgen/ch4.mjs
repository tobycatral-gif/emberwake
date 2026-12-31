// Chapter 4 maps: The Cinder Vaults as brick furnace ledges over a lake of blue bronze. usage: node tools/mapgen/ch4.mjs [--print]
import { writeMaps } from './lib.mjs'; import { Terraces } from './terraces.mjs'; import { settle } from './settle45.mjs'; import { dress } from './ch4_dress.mjs';
const P = s => s.split(';').map(v => v.trim()).filter(Boolean).flatMap(v => { const [t, ...at] = v.split(/\s+/); return at.map(a => { const [x, y, f] = a.split(','); return { t: 'c4_' + t, x: +x, y: +y, ...(f === 'o' ? { over: true } : {}) }; }); });
const base = { tileset: 'ch4', terrain: 'ch4', music: 'hollow4', dark: 0, liquid: 'w', low: 'wS' };
const show = process.argv.includes('--print');

// ================================================================= ch4_a: 58 x 48. A climb: loading bay, west over the first channel, up the slag bank, east by gantry, up to the bellows, west along the long pour
const a = new Terraces(58, 48, 61);
a.court(41, 33, 14, 10);                                   // loading bay (start)
a.court(21, 32, 15, 11, { seed: 1 });                      // first channel: Cindermoths
a.court(4, 34, 11, 9, { seed: 2, amp: 1.1 });              // chest ledge
a.court(7, 18, 18, 9, { seed: 3 });                        // slag bank: Slagsnails
a.court(31, 18, 10, 10, { seed: 4, amp: 1.1 });            // gantry west
a.court(45, 16, 10, 12, { seed: 5, amp: 1.1 });            // gantry east: Bellowbacks
a.court(38, 4, 17, 8, { seed: 6, amp: 1.2 });              // bellows gallery
a.court(9, 4, 22, 9, { seed: 7 });                         // the long pour
// higher ledges behind the courts, each with its own buildings
a.up(41, 30, 13, 3, { seed: 8 }); a.up(27, 29, 9, 3, { seed: 9 }); a.up(4, 31, 10, 3, { seed: 10 });
a.up(6, 15, 16, 3, { seed: 11 }); a.up(31, 15, 9, 3, { seed: 12 }); a.up(38, 1, 16, 3, { seed: 13 }); a.up(10, 1, 20, 3, { seed: 14 });
// links: iron gantries over the bronze, steps between ledges
a.rect(47, 41, 4, 4, 'm'); a.rect(43, 45, 12, 3, '.'); a.rect(47, 45, 4, 3, 'D');
a.rect(35, 37, 7, 3, 'm'); a.rect(14, 38, 8, 3, 'm');
a.rect(21, 25, 4, 9, '.'); a.rect(21, 28, 4, 4, 's');
a.rect(24, 21, 8, 3, 'm'); a.rect(40, 22, 6, 3, 'm');
a.rect(49, 11, 4, 7, '.'); a.rect(49, 12, 4, 4, 's');
a.rect(30, 7, 9, 3, 'm');
a.rect(1, 8, 9, 3, 'm'); a.rect(0, 8, 2, 3, 'D');
a.tidy();
a.patch(27, 34, 3, 5, 'w', '.', 1); a.patch(12, 21, 4, 3, 'w', '.', 2); a.patch(16, 6, 6, 3, 'w', '.', 3); a.patch(24, 9, 3, 2, 'w', '.', 4);
a.patch(43, 36, 4, 4, 'F', '.', 5).patch(5, 36, 4, 3, 'F', '.', 6).patch(18, 19, 5, 3, 'F', '.', 7).patch(32, 24, 4, 3, 'F', '.', 8).patch(51, 24, 4, 4, 'F', '.', 9).patch(40, 7, 4, 3, 'F', '.', 10).patch(10, 5, 4, 3, 'F', '.', 11).patch(27, 5, 4, 3, 'F', '.', 12);
a.patch(50, 34, 3, 3, 'g', '.', 20).patch(22, 39, 4, 3, 'g', '.', 21).patch(8, 23, 4, 3, 'g', '.', 22).patch(36, 19, 3, 3, 'g', '.', 23).patch(47, 18, 3, 3, 'g', '.', 24).patch(47, 6, 4, 3, 'g', '.', 25).patch(20, 10, 4, 2, 'g', '.', 26);
a.patch(53, 38, 3, 4, 'S', '.F', 30).patch(20, 34, 3, 3, 'S', '.F', 31).patch(3, 40, 4, 3, 'S', '.F', 32).patch(5, 18, 3, 4, 'S', '.F', 33).patch(38, 26, 3, 3, 'S', '.F', 34).patch(53, 17, 3, 4, 'S', '.F', 35).patch(8, 11, 4, 3, 'S', '.F', 36);
a.path([[48, 40], [48, 38], [42, 38]]).path([[34, 38], [31, 38], [31, 35], [22, 35]]).path([[22, 26], [22, 22], [16, 22]]).path([[22, 33], [22, 38], [21, 38]]).path([[31, 22], [40, 22]]).path([[46, 23], [50, 23], [50, 16]]).path([[50, 11], [50, 8], [38, 8]]).path([[30, 8], [24, 8]]).path([[15, 9], [9, 9]]);
a.rims();
const A = { ground: a.rows(), props: [], strings: [] };

// ================================================================= ch4_b: 58 x 48. A descent: vault, Coalstep hall, the ring-shaped crossings, cooling floor, casting shed
const b = new Terraces(58, 48, 77);
b.court(39, 5, 14, 10, { seed: 0 });                       // the heartcoal vault (midpoint)
b.court(35, 21, 19, 9, { seed: 1 });                       // Coalstep hall
b.court(9, 18, 20, 13, { seed: 2 });                       // the crossings
b.court(12, 4, 14, 7, { seed: 3, amp: 1.1 });              // chest ledge c2
b.court(4, 36, 16, 9, { seed: 4 });                        // cooling floor
b.court(27, 36, 14, 9, { seed: 5 });                       // casting shed (pre-boss waylamp)
b.court(46, 34, 9, 4, { seed: 6, amp: 0.8, round: 2 });    // chest ledge c3
b.up(38, 2, 15, 3, { seed: 7 }); b.up(47, 18, 8, 3, { seed: 8 }); b.up(33, 18, 7, 3, { seed: 17 }); b.up(8, 15, 7, 3, { seed: 9 }); b.up(21, 15, 8, 3, { seed: 10 }); b.up(12, 1, 13, 3, { seed: 11 }); b.up(26, 33, 14, 3, { seed: 12 }); b.up(3, 33, 6, 3, { seed: 13 });
b.rect(51, 8, 6, 3, 'm'); b.rect(56, 8, 2, 3, 'D');
b.rect(38, 13, 10, 3, '.'); b.rect(41, 13, 4, 10, '.'); b.rect(41, 16, 4, 4, 's');
b.rect(28, 24, 8, 3, 'm');
b.rect(16, 10, 4, 9, 'm');
b.rect(11, 29, 4, 9, '.'); b.rect(11, 32, 4, 4, 's');
b.rect(19, 40, 9, 3, 'm');
b.rect(40, 41, 17, 3, 'm'); b.rect(56, 41, 2, 3, 'D'); b.rect(49, 37, 3, 5, 'm');
b.tidy();
b.patch(16, 22, 7, 5, 'w', '.', 1); b.patch(46, 25, 4, 3, 'w', '.', 2); b.patch(11, 40, 4, 3, 'w', '.', 3); b.patch(48, 12, 4, 2, 'w', '.', 4);
b.patch(39, 11, 3, 3, 'F', '.', 5).patch(36, 26, 4, 3, 'F', '.', 6).patch(50, 23, 4, 3, 'F', '.', 7).patch(10, 26, 4, 4, 'F', '.', 8).patch(25, 20, 4, 3, 'F', '.', 9).patch(13, 5, 4, 3, 'F', '.', 10).patch(16, 41, 4, 3, 'F', '.', 11).patch(5, 37, 4, 3, 'F', '.', 12).patch(36, 41, 4, 3, 'F', '.', 13).patch(52, 35, 3, 3, 'F', '.', 14);
b.patch(41, 6, 4, 3, 'g', '.', 20).patch(38, 22, 3, 3, 'g', '.', 21).patch(10, 20, 4, 3, 'g', '.', 22).patch(23, 27, 4, 3, 'g', '.', 23).patch(21, 6, 3, 3, 'g', '.', 24).patch(6, 41, 4, 3, 'g', '.', 25).patch(29, 41, 4, 3, 'g', '.', 26);
b.patch(37, 11, 3, 4, 'S', '.F', 30).patch(53, 27, 3, 3, 'S', '.F', 31).patch(33, 21, 3, 3, 'S', '.F', 32).patch(7, 23, 3, 4, 'S', '.F', 33).patch(27, 28, 3, 3, 'S', '.F', 34).patch(24, 4, 3, 4, 'S', '.F', 35).patch(2, 39, 3, 4, 'S', '.F', 36).patch(39, 36, 3, 3, 'S', '.F', 37);
b.path([[52, 8], [42, 8], [42, 14]]).path([[42, 20], [42, 24], [36, 24]]).path([[27, 24], [24, 24], [24, 19], [14, 19], [14, 28], [24, 28], [24, 24]]).path([[12, 28], [12, 31]]).path([[12, 36], [12, 38], [16, 38], [16, 40], [19, 40]]).path([[27, 41], [40, 41]]);
b.rims();
const B = { ground: b.rows(), props: [], strings: [] };

// ================================================================= ch4_boss: 38 x 29. The casting floor: three lanes of six tiles, ember grates between them, the bell on its own ledge
const c = new Terraces(42, 29, 91);
c.court(4, 7, 28, 16, { amp: 0.7, round: 3 }); c.rect(5, 8, 26, 14, '.'); c.up(7, 4, 22, 3, { seed: 3, tall: 2, amp: 0.5, round: 2 });
c.court(35, 11, 5, 7, { seed: 5, amp: 0.4, round: 2.4 });
c.rect(3, 14, 3, 3, '.'); c.rect(3, 14, 2, 3, 'D'); c.tidy();
c.rect(6, 9, 2, 13, 'w').rect(28, 9, 2, 13, 'w'); c.rect(6, 14, 2, 3, 'm');   // bronze channels bound the lanes on both sides
for (const y of [12, 13, 17, 18]) c.rect(1, y, 5, 1, ' ');                      // the doorstep stands apart from the side ledges
for (const x of [6, 28]) c.rect(x, 7, 2, 2, 'S').rect(x, 21, 2, 3, 'S');       // drifts close the ends of the channels
c.patch(16, 20, 4, 2, 'g', '.', 5).patch(24, 20, 4, 2, 'g', '.', 7);
c.rect(14, 8, 1, 14, ':').rect(21, 8, 1, 14, ':');
const C = { ground: c.rows(), props: [], strings: [] };

dress(A, B, C, P);
const ch4_a = { name: 'The Cinder Vaults', sub: 'Third Bell, Brazen Nan', ...base, ...A,
  waylamps: [{ id: 'ch4_door', x: 51, y: 38, label: 'The Hollow door' }], chests: [{ id: 'ch4_c1', x: 7, y: 36 }],
  signs: [ { x: 33, y: 35, text: 'Cindermoths come to a lit lamp, and bronze will not stop them. Two at a time, though.' }, { x: 20, y: 24, text: 'A Slagsnail leaves clinker behind it. Do not stand in its road. Hit, step off, hit.' },
    { x: 38, y: 20, text: 'Bellowbacks swell, then blow. Cross the gantry while one catches its breath.' }, { x: 13, y: 11, text: 'VAULT ACCESS. Gold licence and written reason only.' } ],
  spawns: [ { t: 'cindermoth', x: 26, y: 37 }, { t: 'cindermoth', x: 25, y: 33 }, { t: 'cindermoth', x: 24, y: 41 }, { t: 'cindermoth', x: 30, y: 41 }, { t: 'slagsnail', x: 10, y: 39 },
    { t: 'slagsnail', x: 17, y: 20 }, { t: 'slagsnail', x: 9, y: 21 }, { t: 'bellowback', x: 48, y: 22 }, { t: 'bellowback', x: 51, y: 20 },
    { t: 'cindermoth', x: 34, y: 20 }, { t: 'cindermoth', x: 35, y: 25 }, { t: 'cindermoth', x: 48, y: 26 }, { t: 'cindermoth', x: 52, y: 25 },
    { t: 'slagsnail', x: 45, y: 7 }, { t: 'bellowback', x: 41, y: 9 }, { t: 'bellowback', x: 24, y: 6 }, { t: 'bellowback', x: 13, y: 8 },
    { t: 'cindermoth', x: 28, y: 9 }, { t: 'cindermoth', x: 23, y: 11 }, { t: 'cindermoth', x: 18, y: 10 }, { t: 'cindermoth', x: 14, y: 7 } ],
  exits: [{ x: 47, y: 46, w: 4, h: 2, to: 'town', tx: 20, ty: 7, face: 'down' }, { x: 0, y: 8, w: 2, h: 3, to: 'ch4_b', tx: 54, ty: 9, face: 'left' }],
  triggers: [], start: { x: 48, y: 39 } };
const ch4_b = { name: 'The Heartcoal Vault', sub: 'The Cinder Vaults', ...base, ...B,
  waylamps: [{ id: 'ch4_mid', x: 50, y: 7, label: 'The vault waylamp' }, { id: 'ch4_pre', x: 38, y: 39, label: 'The casting-floor waylamp' }],
  chests: [{ id: 'ch4_c2', x: 15, y: 7 }, { id: 'ch4_c3', x: 52, y: 35 }],
  signs: [{ x: 45, y: 22, text: 'Coalstep: dash THROUGH a swarm. The trail does the rest.' }, { x: 37, y: 43, text: 'CASTING FLOOR. Three lanes pour. Red grates between them stay dry.' }],
  spawns: [ { t: 'cindermoth', x: 39, y: 23 }, { t: 'cindermoth', x: 40, y: 27 }, { t: 'cindermoth', x: 43, y: 27 }, { t: 'cindermoth', x: 44, y: 24 }, { t: 'slagsnail', x: 50, y: 24 }, { t: 'slagsnail', x: 37, y: 27 },
    { t: 'bellowback', x: 25, y: 22 }, { t: 'bellowback', x: 13, y: 25 }, { t: 'bellowback', x: 12, y: 20 }, { t: 'cindermoth', x: 20, y: 20 }, { t: 'cindermoth', x: 25, y: 28 }, { t: 'cindermoth', x: 18, y: 28 }, { t: 'cindermoth', x: 15, y: 21 },
    { t: 'slagsnail', x: 18, y: 8 }, { t: 'bellowback', x: 21, y: 7 }, { t: 'slagsnail', x: 8, y: 38 }, { t: 'slagsnail', x: 16, y: 40 }, { t: 'bellowback', x: 14, y: 43 }, { t: 'bellowback', x: 7, y: 42 } ],
  exits: [{ x: 56, y: 8, w: 2, h: 3, to: 'ch4_a', tx: 3, ty: 9, face: 'right' }, { x: 56, y: 41, w: 2, h: 3, to: 'ch4_boss', tx: 5, ty: 15, face: 'right' }],
  triggers: [{ id: 'mid', x: 46, y: 5, w: 2, h: 10, once: true, run: 'midpoint' }], start: { x: 54, y: 9 } };
const ch4_boss = { name: 'The Casting Floor', sub: "Brazen Nan's Keeper", ...base, terrain: 'ch4_boss', ...C, spawns: [],
  exits: [{ x: 3, y: 14, w: 1, h: 3, to: 'ch4_b', tx: 54, ty: 42, face: 'left' }], triggers: [{ id: 'boss', x: 10, y: 8, w: 2, h: 14, once: false, run: 'bossIntro' }],
  arena: { x: 8, y: 9, w: 20, h: 12 }, boss: { x: 21, y: 15 }, start: { x: 5, y: 15 } };
for (const d of [ch4_a, ch4_b, ch4_boss]) settle(d.ground, d, { walk: '.,Fgfe', fly: ['c4_arch', 'c4_bollard', 'c4_sluice', 'c4_bell'] });
// Room for the tall buildings on the back ledges: every map gets extra open bronze above it.
const lower = (d, n) => { d.ground = [...Array(n).fill(' '.repeat(d.ground[0].length)), ...d.ground]; for (const k of ['props', 'spawns', 'chests', 'waylamps', 'signs', 'exits', 'triggers']) (d[k] || []).forEach(o => { o.y = Math.round((o.y + n) * 100) / 100; }); d.strings.forEach(s => { s.y0 += n; s.y1 += n; }); for (const o of [d.start, d.arena, d.boss]) if (o) o.y += n; };
const all = { ch4_a, ch4_b, ch4_boss }, DY = { ch4_a: 4, ch4_b: 4, ch4_boss: 3 };
if (show) { const m = d => [...d.spawns.map(s => [s.x, s.y, '!']), ...(d.waylamps || []).map(s => [s.x, s.y, 'L']), ...(d.chests || []).map(s => [s.x, s.y, 'C']), ...(d.signs || []).map(s => [s.x, s.y, '?']), ...d.props.map(p => [p.x, p.y, '#']), [d.start.x, d.start.y, '@']]; a.print(m(ch4_a)); b.print(m(ch4_b)); c.print(m(ch4_boss)); }
for (const [id, d] of Object.entries(all)) { lower(d, DY[id]); for (const e of d.exits) if (DY[e.to]) e.ty += DY[e.to]; }
writeMaps('ch4.js', `SIX DROWNED BELLS - Chapter 4 maps: The Cinder Vaults. GENERATED by tools/mapgen/ch4.mjs (ledges) and ch4_dress.mjs (props). Edit those, then rerun.
Brick furnace ledges over a lake of blue bronze. ' ' = open drop, T = ledge under a higher terrace, s = steps, m = iron gantry, ':' = main path, w = bronze channel.
ch4_a teaches Cindermoths (they fly over the channel), Slagsnails (clinker trail), Bellowbacks (gusts at a gantry), then mixes them.
ch4_b opens on the heartcoal vault (midpoint, Coalstep), a swarm to dash through, the ring-shaped crossings, the cooling floor, the casting shed.
ch4_boss: three floor lanes, each under its own sluice; the ember grates (':') between them are never flooded.`, { ch4_a, ch4_b, ch4_boss });
