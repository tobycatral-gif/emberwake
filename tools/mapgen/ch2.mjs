// Carves src/data/maps/ch2.js (The Glasshouse Reef). Run: node tools/mapgen/ch2.mjs
import { Carver, writeMaps, props, spawns, hash } from './lib.mjs';
const face = (x, y, s) => {
  if (x % 5 === 2) return 'I';
  if (s > 1) return 'G';
  const r = hash(x, y, 7); return r < 0.14 ? 'b' : r < 0.28 ? 'k' : r < 0.4 ? 'l' : 'W';
};
const opt = { floor: '.', cap: 'X', face, tall: 2 };
const deco = [[',', 0.09], ['o', 0.015], ['s', 0.012]];
const base = { tileset: 'ch2', music: 'hollow2', dark: 0, liquid: 'w', low: 'wh', ambient: 'foam' };

// ---------------------------------------------------------------- ch2_a
const a = new Carver(50, 36, opt);
a.rect(20, 27, 11, 7).rect(24, 34, 3, 2, 'D');                       // R1 potting shed (Hollow door)
a.rect(3, 25, 14, 9).rect(17, 29, 3, 3);                             // R2 lemon walk
a.rect(3, 14, 13, 7).rect(7, 21, 3, 4);                              // R3 kelp hall
a.rect(3, 4, 11, 6).rect(5, 10, 3, 4);                               // R4 seed house
a.rect(17, 4, 15, 6).rect(14, 6, 3, 3);                              // R5 tide pool house
a.rect(20, 14, 14, 9).rect(26, 10, 3, 4);                            // R6 glass-split hall
a.rect(38, 19, 10, 14).rect(34, 19, 4, 3);                           // R7 long planting hall
a.rect(37, 4, 11, 10).rect(42, 14, 3, 5).rect(48, 8, 2, 3);          // R8 east porch
// main path
a.path([[24, 32], [24, 30], [8, 30], [8, 18], [6, 18], [6, 7], [27, 7], [27, 20], [43, 20], [43, 9], [47, 9]], 2).rect(48, 8, 1, 3, ':').rect(49, 8, 1, 3, 'D').rect(24, 32, 3, 2, ':');
// planting beds, pools, hedges, glass partitions
a.rect(4, 27, 3, 2, 't').rect(11, 26, 5, 2, 't').rect(28, 28, 2, 2, 't');
a.rect(11, 15, 4, 2, 'w').rect(12, 17, 3, 1, 'w').rect(3, 14, 1, 2, 'h').rect(3, 20, 2, 1, 'h');
a.rect(10, 4, 3, 2, 't').rect(3, 9, 2, 1, 'h').rect(12, 9, 2, 1, 'h');
a.rect(18, 5, 7, 4, 'w').rect(18, 7, 7, 2, 'm').rect(29, 4, 3, 2, 'h');
a.stamp(23, 14, ['#', '#', '#', ' ', ' ', '#', '#', '#', '#']).stamp(30, 14, ['#', '#', '#', '#']).rect(20, 14, 2, 1, 'h').rect(20, 20, 2, 2, 't').rect(31, 14, 3, 2, 't');
a.rect(38, 24, 4, 4, 'w').rect(38, 28, 3, 1, 'h').rect(45, 24, 3, 2, 't').rect(45, 28, 3, 2, 't').rect(38, 32, 2, 1, 'h').rect(46, 32, 2, 1, 'h');
a.rect(37, 4, 2, 2, 'h').rect(38, 11, 3, 2, 't').rect(46, 4, 2, 1, 'h').rect(46, 13, 2, 1, 'h');
a.scatter(deco, 21);

// ---------------------------------------------------------------- ch2_b
const b = new Carver(50, 36, opt);
b.rect(3, 4, 10, 9).rect(0, 7, 3, 3);                                // B1 chalk wall
b.rect(17, 4, 15, 9).rect(13, 7, 4, 3);                              // B2 hedge rows
b.rect(19, 18, 15, 14).rect(24, 13, 3, 5);                           // B3 drowned palm hall
b.rect(3, 18, 12, 13).rect(15, 24, 4, 3);                            // B4 kelp cellar (chest)
b.rect(38, 21, 10, 12).rect(34, 27, 4, 3);                           // B5 urchin court
b.rect(37, 5, 11, 9).rect(42, 14, 3, 7).rect(41, 4, 3, 1, 'D');      // B6 lemon court (pre-boss)
b.path([[1, 8], [25, 8], [25, 28], [43, 28], [43, 8], [42, 8], [42, 5]], 2).rect(0, 7, 1, 3, 'D').rect(41, 5, 3, 2, ':');
b.rect(3, 12, 2, 1, 'h').rect(9, 11, 3, 2, 't').rect(11, 4, 2, 1, 'h');
b.rect(18, 6, 5, 1, 'h').rect(27, 6, 4, 1, 'h').rect(18, 11, 5, 1, 'h').rect(28, 11, 4, 1, 'h').rect(17, 4, 2, 1, 't');
b.rect(20, 20, 13, 5, 'w').rect(25, 20, 2, 5, 'm').rect(20, 22, 13, 1, 'm').rect(22, 26, 1, 1, '.').rect(29, 30, 4, 2, 't').rect(19, 31, 2, 1, 'h');
b.rect(5, 20, 4, 3, 'w').rect(9, 27, 4, 2, 'w').rect(3, 18, 2, 1, 'h').rect(12, 18, 3, 2, 't').rect(3, 26, 3, 1, 'h').rect(3, 30, 1, 1, 'h');
b.rect(38, 21, 2, 2, 'h').rect(46, 32, 2, 1, 'h').rect(38, 31, 3, 2, 't').rect(46, 23, 2, 3, 't');
b.rect(37, 5, 2, 1, 'h').rect(37, 12, 3, 2, 't').rect(47, 5, 1, 2, 'h').rect(46, 13, 2, 1, 'h');
b.scatter(deco, 5);

// ---------------------------------------------------------------- ch2_boss
const c = new Carver(27, 21, opt);
c.rect(2, 3, 23, 14).rect(12, 17, 3, 4).rect(12, 20, 3, 1, 'D');
c.path([[4, 5], [20, 5], [20, 14], [4, 14], [4, 5]], 2).rect(12, 16, 3, 4, ':').rect(6, 7, 14, 7, '.').rect(4, 5, 18, 1, ':');
c.rect(2, 3, 2, 1, 'h').rect(23, 3, 2, 1, 'h').rect(2, 16, 2, 1, 'h').rect(23, 16, 2, 1, 'h');
c.scatter([[',', 0.07], ['s', 0.035]], 3);

writeMaps('ch2.js', `EMBERWAKE - Chapter 2 maps: The Glasshouse Reef (level team). Carved by tools/mapgen/ch2.mjs; plain data, safe to hand edit.
Tile chars and props: docs/ART_KEY_CH2.md. Brick tiles ":" mark the main path. Spawns over a + b follow BALANCE.spawnBudget[2].
ch2_a teaches one Rimed at a time: Thornurchin in the lemon walk (bait it into a wall), Kelp Creeper in the kelp hall,
Spitlily in the seed house, then mixes them over the tide pool, the glass-split hall and the planting hall (chest).
ch2_b opens on Odile's chalk (midpoint, Ember Lob), gives the new coal hedges to fly over, then the drowned palm hall
with its catwalks, a kelp cellar (chest), the urchin court and the lemon court before the great door.`, {
  ch2_a: { name: 'The Glasshouse Reef', sub: 'Fifth Bell, Mossmouth', ...base, ground: a.finish(),
    props: props(`lemon_tree 21,28 13,28 4,32 15,32 40,13 47,7; planter 22,33 5,26 46,12; pot 29,30 20,32 16,25 10,20 13,5 33,17 47,22;
      can 23,28 5,29 45,30 38,6; lemons 20.6,29 14,30 4.5,31.2 33,21.4 46,8; trellis 13,33 11,18.6 22,18.6 41,30.6 40,8;
      kelp 10,15 10,16.6 15,18 14.6,14 4,15 17.4,5 25,5 25,9 42,24 42,27 38,29.6 42,28.4; pane 5,33 31,18.4 46,26.6`, 'c2_'),
    waylamps: [{ id: 'ch2_door', x: 28, y: 32, label: 'The Hollow door' }],
    chests: [{ id: 'ch2_c1', x: 43, y: 31 }],
    signs: [{ x: 15, y: 28, text: 'A Thornurchin rolls straight. Let it hit a wall, then strike.' },
      { x: 7, y: 23, text: 'Kelp Creepers root your boots. Step back when they rear up.' }, { x: 9, y: 9, text: 'A Spitlily shuts its bud before it spits. Walk around the shot.' }],
    spawns: spawns(`thornurchin 11,30; thornurchin 3,30 6,31; kelp_creeper 9,19 4,16; thornurchin 14,18; spitlily 4,5 12,5
      ; spitlily 28,5 21,4 ; kelp_creeper 30,8 ; thornurchin 25,16 32,20 ; kelp_creeper 21,17 ; spitlily 32,17
      ; spitlily 47,27 ; thornurchin 40,22 ; kelp_creeper 43,30 ; thornurchin 45,11 ; spitlily 39,10`),
    exits: [{ x: 24, y: 34, w: 3, h: 2, to: 'town', tx: 20, ty: 7, face: 'down' }, { x: 49, y: 8, w: 1, h: 3, to: 'ch2_b', tx: 2, ty: 8, face: 'right' }],
    triggers: [], start: { x: 25, y: 32 } },
  ch2_b: { name: 'The Palm House Walk', sub: 'The Glasshouse Reef', ...base, ground: b.finish(),
    props: props(`chalk_notes 7,4; lemon_tree 4,6 12,12 31,5 20,18.4 33,19 47,30 47,10; planter 10,6 29,10 21,30 41,22 38,8; pot 3,10 22,5 17,12 28,18 46,21 46,12; can 11,10 32,26 40,30;
      lemons 5,11 30,8 46,10 33,29; trellis 22,27.4 9,24 44.5,31.6; kelp 19.4,20 33,24 23.6,18.6 4,21 9,22 6,19 13,27 8.4,28 9,30 14,22; pane 32,27 6,29 39,25`, 'c2_'),
    waylamps: [{ id: 'ch2_mid', x: 9, y: 5, label: 'Odile\'s chalk wall' }, { id: 'ch2_pre', x: 45, y: 7, label: 'The lemon court' }],
    chests: [{ id: 'ch2_c2', x: 4, y: 28 }, { id: 'ch2_c3', x: 38, y: 10 }],
    signs: [{ x: 15, y: 7, text: 'U or the skill icon: swap to Ember Lob. A coal flies over hedges and water.' }, { x: 40, y: 7, text: 'Rest at the lamp. Beyond the great door the keeper is waiting.' }],
    spawns: spawns(`spitlily 20,5 30,12; thornurchin 27,8 29,9; spitlily 22,19 31,25; kelp_creeper 24,26; thornurchin 23,30 31,28
      ; kelp_creeper 10,20 6,25 ; spitlily 13,29 ; thornurchin 41,25 45,27 40,29 ; spitlily 46,22 ; kelp_creeper 41,30
      ; spitlily 38,6 ; kelp_creeper 43,16 ; thornurchin 41,11`),
    exits: [{ x: 0, y: 7, w: 1, h: 3, to: 'ch2_a', tx: 47, ty: 9, face: 'left' }, { x: 41, y: 4, w: 3, h: 1, to: 'ch2_boss', tx: 13, ty: 18, face: 'up' }],
    triggers: [{ id: 'mid', x: 5, y: 4, w: 3, h: 9, once: true, run: 'midpoint' }], start: { x: 2, y: 8 } },
  ch2_boss: { name: 'The Great Palm House', sub: 'Mossmouth\'s Keeper', ...base, ground: c.finish(),
    props: props('dome_window 13,2; bell 13,4; lemon_tree 3,5 23,5 3,15 23,15; kelp 2,9 24,11; lemons 4,12 22,8', 'c2_'),
    spawns: [], exits: [{ x: 12, y: 20, w: 3, h: 1, to: 'ch2_b', tx: 42, ty: 6, face: 'down' }],
    triggers: [{ id: 'boss', x: 2, y: 4, w: 23, h: 12, once: false, run: 'bossIntro' }, { id: 'boss', x: 11, y: 16, w: 14, h: 1, once: false, run: 'bossIntro' }],
    arena: { x: 3, y: 4, w: 21, h: 13 }, boss: { x: 13, y: 9 }, start: { x: 8, y: 16 } },
});
