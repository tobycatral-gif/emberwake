// Carves the Cinder Vaults maps: node tools/mapgen/ch4.mjs  -> src/data/maps/ch4.js (plain data)
import { Grid, hash, write } from './lib45.mjs';
const base = { tileset: 'ch4', music: 'hollow4', dark: 0, liquid: 'w', low: 'wS' };
const faces = (x, y) => { const k = (x + y * 3) % 11; return k === 2 ? 'v' : k === 6 || k === 7 ? 'c' : k === 9 ? 'i' : 'W'; };
const p = (t, x, y, o) => ({ t, x, y, ...(o || {}) });

// ------------------------------------------------------------------ area A
const a = new Grid(50, 38);
a.rect(35, 27, 13, 8, '.').rect(41, 35, 2, 3, 'D');               // loading bay (start)
a.rect(29, 30, 6, 3, '.');                                         // passage west
a.rect(13, 26, 16, 9, '.');                                        // the first channel: Cindermoths
a.rect(10, 30, 3, 2, '.').rect(2, 28, 8, 7, '.');                  // pocket: ch4_c1
a.rect(15, 22, 4, 4, '.');                                         // stair north
a.rect(2, 14, 19, 8, '.');                                         // slag bank: Slagsnails
a.rect(21, 17, 3, 3, '.');
a.rect(24, 13, 24, 10, '.');                                       // gantry hall: Bellowbacks over two channels
a.rect(43, 10, 3, 3, '.');
a.rect(34, 3, 14, 7, '.');                                         // bellows gallery
a.rect(30, 5, 4, 3, '.');
a.rect(8, 3, 22, 8, '.');                                          // the long pour
a.rect(1, 6, 7, 3, '.').rect(0, 6, 1, 3, 'D');
// bronze
a.rect(20, 26, 2, 9, 'w').rect(20, 30, 2, 2, 'm');
a.rect(30, 13, 2, 10, 'w').rect(30, 17, 2, 2, 'm');
a.rect(39, 13, 2, 10, 'w').rect(39, 20, 2, 2, 'm');
a.rect(22, 3, 2, 5, 'w').rect(14, 6, 2, 5, 'w').rect(24, 3, 2, 2, 'w');
a.rect(2, 20, 6, 2, 'w');
// main path (2 wide)
a.over(41, 31, 2, 4, ':').over(16, 30, 27, 2, ':').over(16, 22, 2, 9, ':').over(16, 17, 2, 6, ':').over(16, 17, 16, 2, ':');
a.over(35, 17, 2, 5, ':').over(32, 17, 5, 2, ':').over(35, 20, 9, 2, ':').over(43, 8, 2, 14, ':').over(28, 6, 17, 2, ':').over(26, 6, 2, 4, ':').over(18, 8, 10, 2, ':').over(18, 4, 2, 6, ':').over(12, 4, 8, 2, ':').over(11, 4, 2, 5, ':').over(1, 7, 12, 2, ':');
// slag, grates, cinders, frost, rails
a.over(8, 14, 2, 3, 'S').over(6, 14, 2, 1, 'S').over(10, 19, 3, 3, 'S').over(2, 14, 1, 3, 'S').over(12, 14, 2, 1, 'S');
a.over(13, 26, 2, 2, 'S').over(27, 26, 2, 1, 'S').over(13, 34, 3, 1, 'S').over(47, 27, 1, 2, 'S').over(35, 34, 2, 1, 'S').over(2, 33, 2, 2, 'S').over(9, 28, 1, 1, 'S');
a.over(24, 22, 2, 1, 'S').over(33, 13, 3, 1, 'S').over(46, 22, 2, 1, 'S').over(34, 3, 1, 1, 'S').over(8, 3, 2, 1, 'S').over(28, 10, 2, 1, 'S');
a.over(24, 28, 3, 1, 'g').over(24, 33, 3, 2, 'g').over(5, 17, 4, 2, 'g').over(25, 20, 3, 2, 'g').over(33, 20, 2, 2, 'g').over(42, 14, 1, 3, 'g').over(38, 4, 3, 2, 'g').over(8, 9, 2, 2, 'g').over(18, 10, 4, 1, 'g');
a.over(35, 29, 6, 1, 't').over(2, 32, 7, 1, 't').over(32, 15, 7, 1, 't').over(26, 8, 4, 1, 't');
a.over(38, 32, 2, 2, 'F').over(4, 30, 2, 1, 'F').over(18, 15, 2, 1, 'F').over(36, 8, 2, 2, 'F').over(45, 17, 2, 2, 'F').over(18, 33, 1, 2, 'F');
a.scatter(',', 12, 1).scatter('e', 26, 2).walls(faces);

// ------------------------------------------------------------------ area B
const b = new Grid(50, 38);
b.rect(35, 3, 14, 8, '.').rect(49, 6, 1, 3, 'D');                  // the heartcoal vault (midpoint)
b.rect(37, 11, 3, 5, '.');
b.rect(29, 16, 19, 9, '.');                                        // Coalstep hall
b.rect(25, 19, 4, 3, '.');
b.rect(4, 14, 21, 11, '.');                                        // the crossings
b.rect(12, 9, 3, 5, '.').rect(6, 3, 14, 6, '.');                   // pocket: ch4_c2
b.rect(6, 25, 3, 3, '.');
b.rect(2, 28, 18, 8, '.');                                         // cooling floor
b.rect(20, 31, 4, 3, '.');
b.rect(24, 28, 14, 8, '.');                                        // antechamber (pre-boss waylamp)
b.rect(38, 31, 11, 3, '.').rect(49, 31, 1, 3, 'D').rect(41, 28, 6, 3, '.');   // pocket: ch4_c3
// bronze
b.rect(38, 23, 10, 2, 'w').rect(29, 16, 3, 2, 'w');
b.rect(4, 18, 21, 2, 'w').rect(14, 14, 2, 11, 'w');
b.rect(20, 18, 2, 2, 'm').rect(8, 18, 2, 2, 'm').rect(14, 21, 2, 2, 'm').rect(14, 15, 2, 2, 'm');
b.rect(10, 28, 2, 8, 'w').rect(10, 32, 2, 2, 'm');
b.rect(24, 35, 14, 1, 'w');
// main path
b.over(38, 7, 11, 2, ':').over(38, 7, 2, 14, ':').over(20, 20, 20, 2, ':').over(20, 21, 2, 2, ':').over(7, 21, 15, 2, ':').over(7, 21, 2, 12, ':').over(7, 32, 42, 2, ':');
b.over(20, 16, 2, 4, ':').over(8, 16, 2, 5, ':').over(8, 15, 14, 2, ':').over(13, 8, 1, 7, ':');
// dressing
b.over(47, 16, 1, 3, 'S').over(29, 24, 2, 1, 'S').over(4, 14, 1, 2, 'S').over(23, 24, 2, 1, 'S').over(24, 14, 1, 2, 'S').over(4, 24, 2, 1, 'S').over(6, 3, 2, 1, 'S').over(19, 3, 1, 2, 'S').over(2, 28, 1, 2, 'S').over(2, 34, 2, 2, 'S').over(18, 35, 2, 1, 'S').over(35, 10, 2, 1, 'S');
b.over(42, 18, 3, 2, 'g').over(33, 22, 3, 2, 'g').over(17, 23, 3, 1, 'g').over(10, 23, 3, 1, 'g').over(15, 5, 2, 2, 'g').over(14, 29, 3, 2, 'g').over(4, 30, 2, 2, 'g').over(27, 30, 3, 1, 'g');
b.over(2, 34, 8, 1, 't').over(32, 18, 6, 1, 't').over(6, 7, 6, 1, 't');
b.over(43, 9, 3, 2, 'F').over(44, 5, 2, 1, 'F').over(9, 4, 2, 1, 'F').over(17, 33, 1, 2, 'F').over(34, 29, 2, 2, 'F').over(45, 21, 2, 1, 'F');
b.scatter(',', 12, 3).scatter('e', 26, 4).walls(faces);

// ------------------------------------------------------------------ boss room: three lanes under three sluices
const c = new Grid(30, 21);
c.rect(4, 4, 20, 2, 'w').rect(4, 6, 20, 12, '.').rect(1, 11, 3, 3, '.').rect(0, 11, 1, 3, 'D');
c.rect(10, 6, 1, 12, 'g').rect(17, 6, 1, 12, 'g');                 // ember grates: always-safe strips between the lanes
c.rect(24, 4, 1, 14, 'w').rect(25, 4, 4, 14, '.').rect(25, 4, 4, 5, 'S').rect(25, 14, 4, 4, 'S').rect(25, 9, 1, 5, 'F').rect(28, 9, 1, 5, 'F');
c.over(1, 12, 6, 1, ':');
c.scatter(',', 11, 5).scatter('e', 30, 6).walls((x, y) => y === 3 ? (['v', 'W', 'W', 'c', 'c', 'W', 'i'][(x - 4 + 70) % 7]) : faces(x, y));

const maps = {
  ch4_a: { name: 'The Cinder Vaults', sub: 'Third Bell, Brazen Nan', ...base, ground: a.rows(),
    props: [
      p('c4_furnace', 45, 27.4), p('c4_bellows', 42, 27), p('c4_coal_cart', 37, 29), p('c4_ingots', 36, 33), p('c4_ingots', 46, 33), p('c4_chain_hook', 39, 30, { over: true }), p('c4_anvil', 36, 27),
      p('c4_crucible', 24, 26.6), p('c4_ingots', 28, 33), p('c4_chain_hook', 18, 28, { over: true }), p('c4_anvil', 14, 33), p('c4_bellows', 17, 26, { nosolid: false }),
      p('c4_coal_cart', 4, 32), p('c4_ingots', 8, 29), p('c4_crucible', 2.5, 29),
      p('c4_furnace', 5, 15.4 ), p('c4_anvil', 19, 20), p('c4_crucible', 14, 15), p('c4_ingots', 20, 14), p('c4_chain_hook', 11, 17, { over: true }),
      p('c4_crucible', 28, 14), p('c4_ingots', 25, 14), p('c4_coal_cart', 35, 15), p('c4_bellows', 34, 22), p('c4_furnace', 46, 14.4), p('c4_chain_hook', 37, 19, { over: true }), p('c4_anvil', 45, 20),
      p('c4_furnace', 36.5, 4.4), p('c4_bellows', 42, 3.2), p('c4_bellows', 46, 3.2), p('c4_crucible', 46, 8), p('c4_ingots', 40, 8), p('c4_anvil', 35, 8),
      p('c4_coal_cart', 28, 8.6), p('c4_crucible', 17, 3.4), p('c4_ingots', 20, 3), p('c4_anvil', 10, 3.6), p('c4_ingots', 12, 10), p('c4_chain_hook', 25, 7, { over: true }), p('c4_ingots', 28, 4),
    ],
    waylamps: [{ id: 'ch4_door', x: 44, y: 32, label: 'The Hollow door' }],
    chests: [{ id: 'ch4_c1', x: 5, y: 28 }],
    signs: [
      { x: 27, y: 29, text: 'Cindermoths come to a lit lamp, and bronze will not stop them. Two at a time, though.' },
      { x: 14, y: 20, text: 'A Slagsnail leaves clinker behind it. Do not stand in its road. Hit, step off, hit.' },
      { x: 26, y: 16, text: 'Bellowbacks swell, then blow. Cross the gantry while one catches its breath.' },
      { x: 9, y: 5, text: 'VAULT ACCESS. Gold licence and written reason only.' },
    ],
    spawns: [
      { t: 'cindermoth', x: 17, y: 28 }, { t: 'cindermoth', x: 18, y: 33 }, { t: 'cindermoth', x: 15, y: 29 }, { t: 'cindermoth', x: 15, y: 32 },
      { t: 'slagsnail', x: 7, y: 31 },
      { t: 'slagsnail', x: 12, y: 17 }, { t: 'slagsnail', x: 5, y: 18 },
      { t: 'bellowback', x: 35, y: 17 }, { t: 'bellowback', x: 45, y: 21 },
      { t: 'cindermoth', x: 42, y: 15 }, { t: 'cindermoth', x: 45, y: 16 }, { t: 'cindermoth', x: 43, y: 18 }, { t: 'cindermoth', x: 46, y: 18 },
      { t: 'slagsnail', x: 41, y: 6 }, { t: 'bellowback', x: 36, y: 7 },
      { t: 'bellowback', x: 19, y: 6 }, { t: 'bellowback', x: 10, y: 7 },
      { t: 'cindermoth', x: 25, y: 9 }, { t: 'cindermoth', x: 21, y: 9 }, { t: 'cindermoth', x: 18, y: 8 }, { t: 'cindermoth', x: 20, y: 5 },
    ],
    exits: [{ x: 41, y: 36, w: 2, h: 2, to: 'town', tx: 20, ty: 7, face: 'down' }, { x: 0, y: 6, w: 1, h: 3, to: 'ch4_b', tx: 47, ty: 7, face: 'left' }],
    triggers: [], start: { x: 41, y: 33 } },
  ch4_b: { name: 'The Heartcoal Vault', sub: 'The Cinder Vaults', ...base, ground: b.rows(),
    props: [
      p('c4_coal_vault', 42, 3.4), p('c4_ingots', 46, 3), p('c4_anvil', 36, 5), p('c4_chain_hook', 45, 5, { over: true }), p('c4_ingots', 47, 10),
      p('c4_furnace', 42, 16.6), p('c4_bellows', 45.4, 16.3), p('c4_coal_cart', 34, 18), p('c4_crucible', 30, 22), p('c4_ingots', 36, 24), p('c4_anvil', 31, 19), p('c4_chain_hook', 40, 22, { over: true }),
      p('c4_crucible', 23, 17), p('c4_ingots', 18, 14), p('c4_anvil', 5, 17), p('c4_bellows', 6, 14.2), p('c4_ingots', 13, 24), p('c4_crucible', 17, 24), p('c4_chain_hook', 18, 21, { over: true }), p('c4_anvil', 5, 21), p('c4_ingots', 23, 23),
      p('c4_furnace', 9.5, 4.4), p('c4_coal_cart', 7, 7), p('c4_ingots', 18, 7), p('c4_bellows', 18, 3.2),
      p('c4_coal_cart', 4, 34), p('c4_crucible', 15, 28.4), p('c4_ingots', 17, 34), p('c4_anvil', 18, 29), p('c4_bellows', 4, 28.2), p('c4_chain_hook', 13, 31, { over: true }),
      p('c4_furnace', 27, 29.4), p('c4_anvil', 25, 34), p('c4_ingots', 36, 28), p('c4_crucible', 36, 34), p('c4_ingots', 42, 28), p('c4_ingots', 46, 29),
    ],
    waylamps: [{ id: 'ch4_mid', x: 39, y: 4, label: 'The vault waylamp' }, { id: 'ch4_pre', x: 32, y: 29, label: 'The casting-floor waylamp' }],
    chests: [{ id: 'ch4_c2', x: 13, y: 3 }, { id: 'ch4_c3', x: 44, y: 28 }],
    signs: [
      { x: 36, y: 18, text: 'Coalstep: dash THROUGH a swarm. The trail does the rest.' },
      { x: 34, y: 31, text: 'CASTING FLOOR. Three lanes pour. Red grates between them stay dry.' },
    ],
    spawns: [
      { t: 'cindermoth', x: 36, y: 21 }, { t: 'cindermoth', x: 34, y: 20 }, { t: 'cindermoth', x: 37, y: 23 }, { t: 'cindermoth', x: 40, y: 20 }, { t: 'slagsnail', x: 44, y: 21 }, { t: 'slagsnail', x: 32, y: 23 },
      { t: 'bellowback', x: 18, y: 16 }, { t: 'bellowback', x: 11, y: 22 }, { t: 'bellowback', x: 11, y: 16 },
      { t: 'cindermoth', x: 17, y: 21 }, { t: 'cindermoth', x: 18, y: 23 }, { t: 'cindermoth', x: 10, y: 21 }, { t: 'cindermoth', x: 12, y: 24 },
      { t: 'slagsnail', x: 12, y: 6 }, { t: 'bellowback', x: 16, y: 5 },
      { t: 'slagsnail', x: 6, y: 31 }, { t: 'slagsnail', x: 14, y: 33 }, { t: 'bellowback', x: 15, y: 31 }, { t: 'bellowback', x: 4, y: 33 },
    ],
    exits: [{ x: 49, y: 6, w: 1, h: 3, to: 'ch4_a', tx: 2, ty: 7, face: 'right' }, { x: 49, y: 31, w: 1, h: 3, to: 'ch4_boss', tx: 2, ty: 12, face: 'right' }],
    triggers: [{ id: 'mid', x: 43, y: 3, w: 2, h: 8, once: true, run: 'midpoint' }], start: { x: 47, y: 7 } },
  ch4_boss: { name: 'The Casting Floor', sub: "Brazen Nan's Keeper", ...base, ground: c.rows(),
    props: [p('c4_sluice', 6.5, 5.3), p('c4_sluice', 13.5, 5.3), p('c4_sluice', 20.5, 5.3), p('c4_bell', 26.5, 12)],
    spawns: [], exits: [{ x: 0, y: 11, w: 1, h: 3, to: 'ch4_b', tx: 47, ty: 32, face: 'left' }],
    triggers: [{ id: 'boss', x: 6, y: 6, w: 2, h: 12, once: false, run: 'bossIntro' }],
    arena: { x: 4, y: 6, w: 20, h: 12 }, boss: { x: 17, y: 12 }, start: { x: 2, y: 12 } },
};
write(new URL('../../src/data/maps/ch4.js', import.meta.url).pathname, `// EMBERWAKE - Chapter 4 maps: The Cinder Vaults. Plain data, carved by tools/mapgen/ch4.mjs. Tile key: docs/ART_KEY_CH4.md.
// ch4_a teaches Cindermoths (they fly over the bronze), Slagsnails (clinker trail), Bellowbacks (gusts at a gantry), then mixes them.
// ch4_b opens on the heartcoal vault (midpoint, Coalstep), a swarm to dash through, the four-way crossings, the cooling floor, the waylamp.
// ch4_boss: three floor lanes, each under its own sluice; the ember grates between them are never flooded.
`, maps);
