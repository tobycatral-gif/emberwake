// Carves src/data/maps/ch6.js (plain data).  usage: node tools/mapgen/ch6.mjs
import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const H2 = (x, y) => { let n = (x * 374761393 + y * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
class M {
  constructor(w, h) { this.w = w; this.h = h; this.g = Array.from({ length: h }, () => Array(w).fill(' ')); this.props = []; this.fixed = new Set(); }
  get(x, y) { return (this.g[y] || [])[x] ?? ' '; }
  set(x, y, c, fix) { if (y >= 0 && y < this.h && x >= 0 && x < this.w) { this.g[y][x] = c; if (fix) this.fixed.add(x + ',' + y); } }
  rect(x, y, w, h, c = '.', fix) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, c, fix); }
  /** terrace edge: retaining wall along row y with a flight of steps (two rows deep) at sx..sx+sw-1 */
  ledge(y, x0, x1, sx, sw) { for (let x = x0; x <= x1; x++) this.set(x, y, 'W'); for (let x = sx; x < sx + sw; x++) { this.set(x, y, 's', 1); this.set(x, y + 1, 's', 1); } }
  steps(x, y, w, h) { this.rect(x, y, w, h, 's', 1); }
  /** two-wide main path through way points (top-left cell of the 2x2 brush) */
  path(pts) { this.walk(pts, (x, y) => { for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (this.get(x + i, y + j) === '.') this.set(x + i, y + j, ':'); }); }
  walk(pts, f) { for (let k = 0; k < pts.length - 1; k++) { let [x, y] = pts[k]; const [X, Y] = pts[k + 1]; f(x, y, k, X !== x); while (x !== X || y !== Y) { x += Math.sign(X - x); y += Math.sign(Y - y); f(x, y, k, pts[k][1] === Y); } } }
  /** the giant chain; bends are pinned under mooring stones */
  chain(pts, bend = 'c6_anchor_stone') {
    this.walk(pts, (x, y, k, horiz) => { const c = this.get(x, y); if ('.:s,'.includes(c) && c !== ' ') this.set(x, y, horiz ? 'c' : 'C', 1); });
    pts.slice(1, -1).forEach(([x, y]) => { this.set(x, y, '.', 1); this.props.push({ t: bend, x, y }); });
  }
  finish() {
    const floor = (x, y) => !' XWINR'.includes(this.get(x, y));
    const add = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (this.get(x, y) === ' ') {
      if (floor(x, y + 1) && y + 1 < this.h) { add.push([x, y, 'W']); continue; }
      let near = false; for (let j = -1; j <= 2; j++) for (let i = -1; i <= 1; i++) if (y + j < this.h && y + j >= 0 && x + i >= 0 && x + i < this.w && floor(x + i, y + j)) near = true;
      if (near) add.push([x, y, 'X']);
    }
    for (const [x, y, c] of add) this.set(x, y, c);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const c = this.get(x, y), r = H2(x + 7, y + 3);
      if (c === 'W') this.set(x, y, r < 0.16 ? 'I' : r < 0.26 ? 'N' : r < 0.35 ? 'R' : 'W');
      else if (c === '.' && !this.fixed.has(x + ',' + y)) {
        const wet = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => this.get(x + i, y + j) === 'w');
        if (wet ? r < 0.45 : r < 0.03) this.set(x, y, 'p'); else if (r > 0.92) this.set(x, y, ',');
      }
    }
    return this.g.map(r => r.join(''));
  }
}
const P = (t, ...xy) => xy.map(([x, y, o]) => ({ t, x, y, ...(o || {}) }));
const base = (name, sub, dark) => ({ name, sub, tileset: 'ch6', music: 'hollow6', dark, liquid: 'w', low: 'wS', ambient: 'foam' });
const LIT = { anim: 'lit', light: 34 };
const maps = {};

{ // ------------------------------------------------------------ a: the drowned terraces
  const m = new M(50, 39);
  m.rect(4, 4, 13, 7); m.rect(9, 2, 2, 2, 'D', 1); m.rect(4, 11, 13, 9); m.ledge(11, 4, 16, 9, 3);
  m.rect(17, 14, 6, 5);
  m.rect(23, 8, 15, 14); m.ledge(13, 23, 37, 27, 3); m.rect(31, 9, 5, 3, 'w'); m.set(35, 11, '.'); m.rect(24, 9, 2, 2, 'w'); m.rect(24, 19, 3, 2, 'w');
  m.rect(27, 5, 3, 3); m.rect(25, 2, 7, 3);                       // chest pocket
  m.rect(30, 22, 5, 5); m.steps(30, 23, 5, 2);
  m.rect(26, 27, 21, 10); m.rect(37, 33, 4, 3, 'w'); m.set(37, 33, '.'); m.rect(27, 35, 3, 1, 'S');
  m.rect(43, 24, 3, 3); m.steps(43, 24, 3, 2); m.rect(41, 14, 7, 10); m.rect(41, 14, 2, 3, 'w'); m.rect(46, 21, 2, 2, 'S');
  m.rect(20, 29, 6, 5);
  m.rect(4, 25, 16, 12); m.rect(11, 25, 5, 3, 'w'); m.set(11, 27, '.'); m.rect(4, 34, 4, 3, 'w'); m.set(7, 34, '.'); m.rect(16, 35, 4, 2, 'S'); m.rect(6, 23, 2, 2, '.', 1);
  m.path([[9, 4], [9, 16], [31, 16], [31, 31], [6, 31], [6, 25]]);
  m.chain([[11, 4], [11, 15], [33, 15], [33, 30], [8, 30], [8, 25]]);
  maps.ch6_a = { ...base('The Undertide', 'First Bell, Emberwake', 0.5), ground: m.finish(),
    props: [...m.props,
      ...P('c6_lamp', [15, 5, LIT], [12, 13, LIT], [22, 14, LIT], [29, 18, LIT], [34, 25, LIT], [28, 29, LIT], [21, 33, LIT], [10, 29, LIT], [4, 26], [36, 18], [46, 28], [44, 18]),
      ...P('c6_rib_arch', [18, 17, { x: 17.5 }], [21.5, 17], [23.5, 32]),
      ...P('c6_rib', [5, 14], [5, 17], [25, 18], [36, 21], [39, 28], [42, 28]),
      ...P('c6_column', [5, 9], [15, 9], [14, 18], [24, 12], [36, 12], [27, 33], [45, 35], [18, 27], [42, 21]),
      ...P('c6_frost', [15, 14], [34, 20], [26, 3], [31, 4], [46, 16], [13, 29], [18, 33], [40, 32]),
      { t: 'c6_stair', x: 6.5, y: 24 } ],
    waylamps: [{ id: 'ch6_door', x: 7, y: 5, label: 'The Hollow door' }],
    chests: [{ id: 'ch6_c1', x: 28, y: 3 }, { id: 'ch6_c2', x: 44, y: 15 }],
    signs: [
      { x: 7, y: 9, text: 'Follow the great chain. It runs to every bell, and it only runs down.' },
      { x: 13, y: 17, text: 'A Stillwisp drifts slowly and turns slowly. When it flares, step aside, then strike.' },
      { x: 29, y: 28, text: 'A Rodelink hides behind its shield. Let it swing, then hit it from behind.' } ],
    spawns: [
      { t: 'stillwisp', x: 7, y: 17 }, { t: 'stillwisp', x: 26, y: 15 }, { t: 'stillwisp', x: 35, y: 17 }, { t: 'stillwisp', x: 33, y: 12 },
      { t: 'rodelink', x: 32, y: 32 }, { t: 'rodelink', x: 42, y: 30 }, { t: 'stillwisp', x: 43, y: 35 }, { t: 'rodelink', x: 44, y: 20 },
      { t: 'rodelink', x: 15, y: 31 }, { t: 'stillwisp', x: 9, y: 34 }, { t: 'rodelink', x: 7, y: 28 } ],
    exits: [{ x: 9, y: 2, w: 2, h: 1, to: 'town', tx: 20, ty: 7, face: 'down' }, { x: 6, y: 23, w: 2, h: 1, to: 'ch6_b', tx: 8, ty: 5, face: 'down' }],
    triggers: [], start: { x: 9, y: 5 } };
}
{ // ------------------------------------------------------------ b: the rib colonnade and the starless lake
  const m = new M(50, 39);
  m.rect(3, 4, 13, 8); m.rect(7, 2, 2, 2, 'D', 1); m.rect(3, 12, 16, 10); m.ledge(12, 3, 18, 7, 3); m.rect(12, 9, 4, 3, 'w'); m.set(12, 9, '.'); m.rect(3, 19, 3, 3, 'w');
  m.rect(19, 15, 14, 6);
  m.rect(33, 6, 14, 19); m.rect(35, 11, 10, 5, 'w'); m.rect(35, 19, 9, 4, 'w'); m.set(35, 11, '.'); m.set(44, 11, '.'); m.set(43, 22, '.'); m.rect(36, 6, 2, 2, 'S'); m.rect(33, 23, 2, 2, 'S');
  m.rect(43, 25, 4, 5); m.steps(43, 26, 4, 2);
  m.rect(24, 30, 23, 7); m.rect(33, 35, 6, 2, 'w'); m.rect(27, 30, 4, 1, 'S');
  m.rect(19, 31, 5, 5);
  m.rect(4, 26, 15, 11); m.rect(4, 32, 3, 5, 'w'); m.set(6, 32, '.'); m.rect(12, 26, 4, 2, 'w'); m.rect(17, 26, 2, 2, 'S'); m.rect(8, 24, 2, 2, '.', 1);
  m.path([[7, 4], [7, 17], [44, 17], [44, 33], [8, 33], [8, 26]]);
  m.chain([[9, 4], [9, 16], [46, 16], [46, 32], [10, 32], [10, 26]]);
  maps.ch6_b = { ...base('The Rib Colonnade', 'The Undertide', 0.68), ground: m.finish(),
    props: [...m.props,
      ...P('c6_rib_arch', [20.5, 18], [24.5, 18], [28.5, 18], [32.5, 18], [21.5, 34]),
      ...P('c6_lamp', [6, 10, LIT], [11, 14, LIT], [18, 14, LIT], [26, 20, LIT], [34, 15, LIT], [34, 19, LIT], [43, 24, LIT], [42, 31, LIT], [30, 32, LIT], [18, 31, LIT], [12, 29, LIT], [4, 14], [16, 20], [39, 9], [25, 36]),
      ...P('c6_rib', [36, 9], [42, 9], [4, 17], [13, 20], [27, 36], [7, 28]),
      ...P('c6_column', [4, 6], [14, 6], [17, 15], [34, 8], [46, 10], [40, 31], [25, 31], [5, 29], [16, 35]),
      ...P('c6_frost', [13, 14], [30, 15], [45, 8], [36, 31], [41, 36], [14, 35], [22, 15]),
      { t: 'c6_stair', x: 8.5, y: 25 } ],
    waylamps: [{ id: 'ch6_ribs', x: 11, y: 5, label: 'The rib colonnade' }],
    chests: [{ id: 'ch6_c3', x: 40, y: 7 }],
    signs: [
      { x: 5, y: 8, text: 'Hushfish swim where light does not reach. Watch for ripples. They must enter your light to bite.' },
      { x: 34, y: 21, text: 'The path crosses the black pool. Wisps can drift over it. You cannot.' } ],
    spawns: [
      { t: 'hushfish', x: 13, y: 18 },
      { t: 'hushfish', x: 23, y: 19 }, { t: 'hushfish', x: 28, y: 16 }, { t: 'hushfish', x: 31, y: 19 },
      { t: 'stillwisp', x: 41, y: 10 }, { t: 'stillwisp', x: 39, y: 23 }, { t: 'rodelink', x: 40, y: 9 }, { t: 'hushfish', x: 34, y: 10 },
      { t: 'hushfish', x: 41, y: 34 }, { t: 'hushfish', x: 36, y: 33 }, { t: 'rodelink', x: 30, y: 34 },
      { t: 'hushfish', x: 15, y: 30 }, { t: 'hushfish', x: 9, y: 35 }, { t: 'stillwisp', x: 6, y: 30 } ],
    exits: [{ x: 7, y: 2, w: 2, h: 1, to: 'ch6_a', tx: 7, ty: 25, face: 'down' }, { x: 8, y: 24, w: 2, h: 1, to: 'ch6_c', tx: 41, ty: 5, face: 'down' }],
    triggers: [], start: { x: 8, y: 5 } };
}
{ // ------------------------------------------------------------ c: the last terrace, then the calm where Odile kneels
  const m = new M(50, 40);
  m.rect(34, 4, 13, 8); m.rect(40, 2, 2, 2, 'D', 1); m.rect(29, 12, 18, 10); m.rect(29, 12, 5, 1, ' '); m.ledge(12, 34, 46, 40, 3); m.rect(44, 18, 3, 4, 'w'); m.rect(31, 19, 4, 2, 'w');
  m.rect(24, 15, 5, 5);
  m.rect(4, 8, 20, 14); m.rect(14, 9, 5, 5, 'w'); m.set(14, 9, '.'); m.set(18, 13, '.'); m.rect(4, 8, 3, 4, 'w'); m.set(6, 11, '.'); m.rect(17, 20, 6, 2, 'w'); m.rect(4, 18, 3, 2, 'S');
  m.rect(9, 22, 5, 6); m.steps(9, 23, 5, 2);
  m.rect(4, 28, 16, 8); m.rect(4, 34, 5, 2, 'w'); m.rect(16, 28, 3, 2, 'w');
  m.rect(20, 29, 8, 5);
  m.rect(28, 26, 13, 11); m.rect(30, 26, 9, 1, 'w'); m.rect(29, 36, 4, 1, 'w'); m.rect(37, 36, 3, 1, 'w'); m.rect(32, 28, 5, 3, 'G', 1); for (const [x, y] of [[31, 28], [37, 28], [31, 30], [37, 30], [32, 31], [34, 31], [36, 31], [33, 27], [35, 27]]) m.set(x, y, 'F', 1);
  m.rect(41, 30, 2, 5); m.rect(43, 28, 6, 8); m.rect(49, 32, 1, 2, 'D', 1);
  m.path([[40, 4], [40, 16], [10, 16], [10, 31], [31, 31], [31, 32], [48, 32]]);
  m.chain([[42, 4], [42, 15], [12, 15], [12, 30], [29, 30], [29, 28]]);
  maps.ch6_c = { ...base('The Last Terrace', 'The Undertide', 0.85), ground: m.finish(),
    props: [...m.props, { t: 'c6_rode', x: 29, y: 27 },
      ...P('c6_rib_arch', [26.5, 17], [22.5, 32], [26.5, 32], [42, 33]),
      ...P('c6_lamp', [38, 7, LIT], [38, 14, LIT], [36, 18, LIT], [30, 14, LIT], [20, 18, LIT], [8, 15, LIT], [13, 25, LIT], [14, 33, LIT], [20, 30, LIT], [24, 33, LIT], [30, 33, LIT], [39, 31, LIT], [44, 34, LIT], [35, 6], [21, 9], [5, 30]),
      ...P('c6_rib', [36, 14], [33, 14], [8, 10], [11, 9], [15, 34], [5, 22, { y: 21 }]),
      ...P('c6_column', [45, 6], [45, 14], [22, 13], [7, 21], [18, 34], [29, 35], [40, 27], [48, 29]),
      ...P('c6_frost', [35, 9], [37, 20], [20, 12], [13, 19], [6, 32], [31, 27], [38, 28], [47, 35]),
      { t: 'c6_bell', x: 34, y: 29 }, { t: 'c6_odile_kneel', x: 34, y: 31, light: 34, animAfter: { flag: 'mid6', anim: 'dark', light: 0 } } ],
    waylamps: [{ id: 'ch6_last', x: 44, y: 5, label: 'The last terrace' }, { id: 'ch6_mid', x: 33, y: 34, label: 'Beside Odile' }, { id: 'ch6_pre', x: 46, y: 29, label: 'Before the First Bell' }],
    chests: [{ id: 'ch6_c4', x: 40, y: 34 }, { id: 'ch6_c5', x: 44, y: 29 }],
    signs: [{ x: 47, y: 31, text: 'Old Fathom tolls on a beat. Dash through each ring. When its bell gleams gold, a Tollring will break the toll.' }],
    spawns: [
      { t: 'hushfish', x: 37, y: 16 }, { t: 'hushfish', x: 33, y: 17 }, { t: 'hushfish', x: 43, y: 19, }, { t: 'stillwisp', x: 32, y: 14 },
      { t: 'rodelink', x: 20, y: 16 }, { t: 'hushfish', x: 16, y: 18 }, { t: 'hushfish', x: 20, y: 11 }, { t: 'hushfish', x: 11, y: 12 }, { t: 'stillwisp', x: 16, y: 14 }, { t: 'rodelink', x: 8, y: 17 },
      { t: 'hushfish', x: 8, y: 30 }, { t: 'hushfish', x: 14, y: 34 }, { t: 'hushfish', x: 17, y: 32 }, { t: 'rodelink', x: 11, y: 32 }, { t: 'stillwisp', x: 6, y: 33 } ],
    exits: [{ x: 40, y: 2, w: 2, h: 1, to: 'ch6_b', tx: 9, ty: 26, face: 'down' }, { x: 49, y: 32, w: 1, h: 2, to: 'ch6_boss', tx: 2, ty: 10, face: 'right' }],
    triggers: [{ id: 'mid', x: 28, y: 26, w: 2, h: 11, once: true, run: 'midpoint' }], start: { x: 41, y: 5 } };
}
{ // ------------------------------------------------------------ boss: the hearth floor
  const m = new M(28, 20);
  m.rect(5, 3, 22, 15); m.rect(1, 7, 4, 7); m.rect(0, 9, 1, 3, 'D', 1);
  for (const [x, y, w] of [[5, 3, 1], [10, 3, 3], [18, 3, 3], [26, 3, 1], [5, 17, 1], [8, 17, 3], [21, 17, 3], [26, 17, 1]]) m.rect(x, y, w, 1, 'w');
  for (const y of [5, 14]) m.rect(26, y, 1, 2, 'S'); m.rect(15, 17, 1, 1, 'S');
  m.rect(13, 8, 6, 5, 'G', 1); for (const [x, y] of [[12, 8], [12, 12], [19, 8], [19, 12], [14, 7], [17, 7], [14, 13], [17, 13], [11, 10], [20, 10]]) m.set(x, y, 'F', 1);
  m.path([[1, 9], [9, 9]]); m.chain([[1, 11], [12, 11]]);
  maps.ch6_boss = { ...base('The Hearth Floor', "Emberwake's Keeper", 0.5), ground: m.finish(),
    props: [...m.props, ...P('c6_lamp', [7, 3, { nosolid: true }], [6, 17, { nosolid: true }], [12, 17, { nosolid: true }], [24, 3, { nosolid: true }], [25, 17, { nosolid: true }], [19, 17, { nosolid: true }]),
      ...P('c6_rib', [9, 3, { nosolid: true }], [22, 3, { nosolid: true }]), ...P('c6_rode', [15.5, 3, { nosolid: true }]), ...P('c6_frost', [26, 9], [26, 12]),
      { t: 'c6_odile_kneel', x: 2, y: 7, anim: 'dark' }],
    spawns: [], exits: [{ x: 0, y: 9, w: 1, h: 3, to: 'ch6_c', tx: 47, ty: 33, face: 'left' }],
    triggers: [{ id: 'boss', x: 7, y: 3, w: 2, h: 15, once: false, run: 'bossIntro' }],
    arena: { x: 6, y: 4, w: 20, h: 13 }, boss: { x: 16, y: 10 }, start: { x: 2, y: 10 } };
}
// ------------------------------------------------------------ prop sanity: nothing in a wall, nothing solid on the main path
const { SPRITES } = await import('../../src/art/ch6.js');
for (const [id, d] of Object.entries(maps)) for (const p of d.props) {
  const c = d.ground[p.y][Math.round(p.x)], sp = SPRITES[p.t]; if (!sp) console.log(id, 'unknown prop', p.t);
  if (p.t !== 'c6_stair' && !p.nosolid && ' XWINRwS'.includes(c)) console.log(`${id}: ${p.t} at ${p.x},${p.y} stands on '${c}'`);
  if (sp.solid && !p.nosolid && c === ':') console.log(`${id}: ${p.t} at ${p.x},${p.y} blocks the path`);
}
// ------------------------------------------------------------ write
const J = o => JSON.stringify(o).replace(/"([a-zA-Z_]+)":/g, '$1: ').replace(/,(?=[a-z]+: )/g, ', ').replace(/^\{/, '{ ').replace(/\}$/, ' }');
let out = `// EMBERWAKE - Chapter 6 maps: The Undertide. Format: docs/TECH.md and docs/CHAPTER_GUIDE.md; tiles and props: docs/ART_KEY_CH6.md.
// Carved by tools/mapgen/ch6.mjs. The pale setts ":" are the main path and the giant chain (c, C) runs beside it to the bell.
//   ch6_a teaches the Stillwisp, then the Rodelink.  ch6_b teaches the Hushfish, then crosses the starless lake.
//   ch6_c mixes all three, then goes quiet: Odile kneels at the First Bell.  ch6_boss is Old Fathom's floor.
export const MAPS = {\n`;
for (const [id, d] of Object.entries(maps)) {
  out += `  ${id}: {\n`;
  for (const [k, v] of Object.entries(d)) {
    if (k === 'ground') out += `    ground: [\n${v.map(r => `      ${JSON.stringify(r)},`).join('\n')}\n    ],\n`;
    else if (Array.isArray(v) && v.length) out += `    ${k}: [\n${v.map(o => `      ${J(o)},`).join('\n')}\n    ],\n`;
    else out += `    ${k}: ${typeof v === 'object' && !Array.isArray(v) ? J(v) : JSON.stringify(v)},\n`;
  }
  out += '  },\n';
}
fs.writeFileSync(path.join(root, 'src/data/maps/ch6.js'), out + '};\n');
if (process.argv.includes('-v')) for (const [id, d] of Object.entries(maps)) console.log(id + '\n' + d.ground.map((r, y) => String(y).padStart(2) + ' ' + r).join('\n'));
