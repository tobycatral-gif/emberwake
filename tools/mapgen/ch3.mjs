// Carves src/data/maps/ch3.js (The Ledger Stacks). Run: node tools/mapgen/ch3.mjs
import { Carver, writeMaps, props, spawns, hash } from './lib.mjs';
// cliff-high shelves: faces up to four rows tall, brass uprights every 6 columns, ladders run the whole height
const face = (x, y, s) => {
  if (x % 6 === 1) return 'e';
  if (x % 17 === 9) return 'l';
  const r = hash(x, y, 11); if (s === 1) return r < 0.2 ? 'c' : r < 0.32 ? 's' : 'W';
  return r < 0.14 ? 's' : 'W';
};
const opt = { floor: '.', cap: 'X', face, tall: 4 };
const deco = [[',', 0.085], ['o', 0.014], ['p', 0.012]];
const base = { tileset: 'ch3', music: 'hollow1', dark: 0, liquid: 'w', low: 'wh', ambient: 'foam' };

// ---------------------------------------------------------------- ch3_a: canyons run north-south, the ink runs east-west
const a = new Carver(50, 38, opt);
a.rect(3, 27, 11, 8).rect(7, 35, 3, 3, 'D');                          // R1 returns desk (Hollow door)
a.rect(5, 6, 8, 16).rect(7, 22, 3, 5);                                // R2 first canyon: blotlings
a.rect(17, 6, 9, 11).rect(13, 9, 4, 3);                               // R3 weighing room: first waxward
a.rect(17, 22, 9, 13).rect(20, 17, 3, 5);                             // R4 copyists' canyon: first quillback
a.rect(26, 29, 4, 3).rect(30, 22, 9, 13);                             // R5 ink landing
a.rect(30, 6, 9, 11).rect(33, 17, 3, 5);                              // R6 paper drifts
a.rect(43, 6, 6, 9).rect(39, 9, 4, 3).rect(49, 9, 1, 3);              // R7 tally gate (exit)
a.rect(43, 21, 5, 13).rect(39, 30, 4, 3);                             // R8 the bindery (chest)
a.path([[7, 33], [7, 9], [21, 9], [21, 30], [34, 30], [34, 9], [47, 9]], 2).rect(48, 9, 1, 2, ':').rect(49, 9, 1, 3, 'D');
a.rect(7, 34, 3, 1, ':');
// ink rivers with bridges
a.rect(5, 16, 8, 3, 'w').rect(7, 16, 3, 3, 'm');
a.rect(17, 25, 9, 3, 'w').rect(21, 25, 2, 3, 'm');
a.rect(30, 25, 9, 3, 'w').rect(34, 25, 2, 3, 'm');
a.rect(43, 28, 5, 2, 'w').rect(45, 28, 2, 2, 'm');
a.rect(30, 12, 3, 2, 'h').rect(37, 7, 2, 1, 'h').rect(36, 14, 3, 2, 'p').rect(30, 6, 2, 1, 'h');
a.rect(23, 12, 3, 3, 'b').rect(17, 14, 3, 2, 'p').rect(17, 6, 1, 2, 'h');
a.rect(3, 27, 2, 1, 'h').rect(11, 31, 3, 3, 'p').rect(3, 34, 2, 1, 'h').rect(5, 6, 1, 2, 'h').rect(10, 12, 3, 2, 'p').rect(12, 21, 1, 1, 'h');
a.rect(17, 34, 2, 1, 'h').rect(23, 31, 3, 3, 'p').rect(25, 22, 1, 2, 'h').rect(30, 34, 2, 1, 'h').rect(36, 31, 3, 2, 'p').rect(30, 22, 1, 2, 'h');
a.rect(43, 6, 1, 2, 'h').rect(45, 13, 4, 2, 'p').rect(43, 21, 1, 2, 'h').rect(47, 33, 1, 1, 'h').rect(45, 21, 3, 2, 'p');
a.scatter(deco, 31);

// ---------------------------------------------------------------- ch3_b: the Tenders' Roll, then the river works
const b = new Carver(50, 38, opt);
b.rect(3, 6, 11, 9).rect(0, 9, 3, 3);                                 // B1 the Roll (midpoint, chest)
b.rect(18, 6, 14, 10).rect(14, 9, 4, 3);                              // B2 the long sorting hall
b.rect(5, 22, 9, 13).rect(7, 15, 3, 7);                               // B3 closed stacks (chest)
b.rect(18, 22, 14, 13).rect(24, 16, 3, 6).rect(14, 28, 4, 3);         // B4 ink weir
b.rect(37, 21, 11, 14).rect(32, 28, 5, 3);                            // B5 wax court
b.rect(37, 7, 11, 8).rect(41, 15, 3, 6).rect(41, 6, 3, 1, 'D');       // B6 reading room (pre-boss)
b.path([[1, 9], [25, 9], [25, 28], [41, 28], [41, 8]], 2).rect(0, 9, 1, 3, 'D').rect(41, 7, 3, 2, ':').rect(41, 9, 2, 6, ':');
b.rect(3, 6, 1, 2, 'h').rect(12, 13, 2, 2, 'p').rect(3, 14, 2, 1, 'h');
b.rect(18, 13, 7, 3, 'w').rect(18, 12, 3, 1, '.').rect(27, 6, 5, 2, 'w').rect(28, 13, 4, 2, 'b').rect(18, 6, 1, 2, 'h').rect(20, 6, 3, 1, 'p');
b.rect(5, 26, 9, 2, 'w').rect(10, 26, 2, 2, 'm').rect(5, 22, 2, 1, 'h').rect(5, 34, 2, 1, 'h').rect(11, 32, 3, 3, 'p').rect(12, 22, 2, 1, 'h');
b.rect(18, 24, 14, 3, 'w').rect(25, 24, 2, 3, 'm').rect(18, 32, 5, 3, 'w').rect(28, 32, 4, 2, 'p').rect(18, 22, 2, 1, 'h').rect(30, 22, 2, 1, 'h');
b.rect(45, 21, 3, 2, 'h').rect(37, 21, 2, 1, 'h').rect(44, 25, 3, 3, 'b').rect(37, 32, 4, 3, 'w').rect(45, 33, 3, 2, 'p');
b.rect(37, 7, 1, 2, 'h').rect(47, 7, 1, 2, 'h').rect(45, 12, 3, 2, 'p').rect(37, 14, 2, 1, 'h');
b.scatter(deco, 12);

// ---------------------------------------------------------------- ch3_boss
const c = new Carver(27, 22, opt);
c.rect(2, 4, 23, 14).rect(12, 18, 3, 4).rect(12, 21, 3, 1, 'D');
c.path([[4, 6], [21, 6], [21, 15], [4, 15], [4, 6]], 2).rect(12, 17, 3, 4, ':').rect(6, 8, 15, 7, '.').rect(10, 9, 7, 5, 'b');
c.rect(2, 4, 2, 1, 'h').rect(23, 4, 2, 1, 'h').rect(2, 17, 2, 1, 'h').rect(23, 17, 2, 1, 'h');
c.scatter([[',', 0.07], ['o', 0.02], ['p', 0.03]], 9);

writeMaps('ch3.js', `EMBERWAKE - Chapter 3 maps: The Ledger Stacks (level team). Carved by tools/mapgen/ch3.mjs; plain data, safe to hand edit.
Tile chars and props: docs/ART_KEY_CH3.md. Parchment tiles ":" mark the main path; "m" bridges cross the ink rivers.
Spawns over a + b follow BALANCE.spawnBudget[3]. ch3_a teaches one Rimed at a time: a Blotling gang in the first canyon,
one Waxward on the weighing floor (circle to its back), one Quillback across the ink, then mixes them; the bindery
hides a chest over a bridge. ch3_b opens on the Tenders' Roll (midpoint, Wickguard) with a chest beside it, then the
sorting hall, the ink weir, the closed stacks (chest), the wax court and the reading room before the vault door.`, {
  ch3_a: { name: 'The Ledger Stacks', sub: 'Fourth Bell, the Reckoner', ...base, ground: a.finish(),
    props: props(`scale 5,13 24,13 37,33 47,12; lamp 5,31 12,28 6,9 24,7 17,31 31,29 38,9 43,12 47,24; ladder 9,6.4 18,22.4 37,22.4 47,21.4;
      desk 12,30 11,8 23,33.6 31,9.4 46,31.6; book_stack 4,29 12,19 5,20 18,12 17,23 25,30 32,33 37,16 45,8 43,26 47,26; inkwell 10,14 24,16 19,28 33,23.4 38,12 44,22;
      paper_pile 4,33 9,20 19,15 24,32 38,31 31,15 47,14 46,27; stamp 19,7 37,24 43,24`, 'c3_'),
    waylamps: [{ id: 'ch3_door', x: 11, y: 33, label: 'The Hollow door' }],
    chests: [{ id: 'ch3_c1', x: 46, y: 22 }],
    signs: [{ x: 10, y: 28, text: 'Blotlings leap two at a time. Flare Arc sweeps the whole gang.' }, { x: 17, y: 12, text: 'A Waxward\'s brass seal stops every blow in front. Get behind it.' },
      { x: 23, y: 23, text: 'A Quillback fires three quills in a fan. Step between them or close in.' }],
    spawns: spawns(`blotling 7,12 9,13 11,11 8,10; waxward 20,14; quillback 22,30; blotling 19,24 24,24 20,23; waxward 18,29
      ; quillback 38,29 ; waxward 33,32 ; quillback 32,23 ; blotling 33,12 36,10 37,12 ; quillback 36,13 ; quillback 45,24 ; waxward 44,31 ; waxward 46,11`),
    exits: [{ x: 7, y: 36, w: 3, h: 2, to: 'town', tx: 20, ty: 7, face: 'down' }, { x: 49, y: 9, w: 1, h: 3, to: 'ch3_b', tx: 2, ty: 10, face: 'right' }],
    triggers: [], start: { x: 8, y: 33 } },
  ch3_b: { name: 'The River Desks', sub: 'The Ledger Stacks', ...base, ground: b.finish(),
    props: props(`tenders_roll 7,8; scale 30,14 46,24 13,34; lamp 5,8 9,8 24,12 31,8.6 18,28 31,30 6,24 38,24 38,11 46,9; ladder 11,6.4 23,6.4 8,22.4 28,22.4 41,21.4;
      desk 6,13 20,8 12,24 22,30 45,30 39,13; book_stack 13,7 28,14 18,11 6,29 19,23 31,28 47,27 38,30 46,14; inkwell 11,12 26,14 13,30 23,28 38,22 44,33 47,11;
      paper_pile 9,13 27,12 7,31 29,33 43,24 46,13; stamp 22,12 8,33 30,31 39,26`, 'c3_'),
    waylamps: [{ id: 'ch3_mid', x: 10, y: 8, label: 'The Tenders\' Roll' }, { id: 'ch3_pre', x: 44, y: 9, label: 'The reading room' }],
    chests: [{ id: 'ch3_c2', x: 4, y: 12 }, { id: 'ch3_c3', x: 7, y: 33 }, { id: 'ch3_c4', x: 39, y: 9 }],
    signs: [{ x: 16, y: 9, text: 'U or the skill icon: swap to Wickguard. It turns quills back on their owners.' }, { x: 40, y: 11, text: 'Rest at the lamp. The vault is past the door. It goes dark in there.' }],
    spawns: spawns(`quillback 30,12; blotling 27,11 29,10 28,12; quillback 20,23 27,32; waxward 24,31; blotling 8,24 9,25 10,23; waxward 9,31; quillback 12,30
      ; waxward 45,28 39,24 ; quillback 46,31 ; blotling 40,30 42,31 43,32 41,33 ; quillback 46,12`),
    exits: [{ x: 0, y: 9, w: 1, h: 3, to: 'ch3_a', tx: 47, ty: 10, face: 'left' }, { x: 41, y: 6, w: 3, h: 1, to: 'ch3_boss', tx: 13, ty: 19, face: 'up' }],
    triggers: [{ id: 'mid', x: 5, y: 6, w: 3, h: 9, once: true, run: 'midpoint' }], start: { x: 2, y: 10 } },
  ch3_boss: { name: 'The Reckoner\'s Vault', sub: 'The Reckoner\'s Keeper', ...base, ground: c.finish(),
    props: props('high_desk 13,4.6; bell 21,6; scale 4,7 22,16; lamp 9,5 17,5 3,14 23,11; book_stack 3,9 23,14; paper_pile 5,17 19,17', 'c3_'),
    spawns: [], exits: [{ x: 12, y: 21, w: 3, h: 1, to: 'ch3_b', tx: 42, ty: 8, face: 'down' }],
    triggers: [{ id: 'boss', x: 2, y: 4, w: 23, h: 13, once: false, run: 'bossIntro' }, { id: 'boss', x: 11, y: 17, w: 12, h: 1, once: false, run: 'bossIntro' }],
    arena: { x: 3, y: 5, w: 21, h: 13 }, boss: { x: 13, y: 11 }, start: { x: 8, y: 17 } },
});
