// Preview renderer for the environment art (no browser needed).
// usage: node tools/artgen/preview_env.mjs <what> [out.png] [options]
//   tiles:<set>            every tile as a 3x3 repeat, 3x zoom (table order, 8 per row), animated tiles show frame 2 beside
//   room:<set>[:frame]     25x15 sample room (= one 400x240 game screen) at 3x with props, hero and enemies
//   sprites:<mod>[:filter[:zoom]]   every anim frame of sprites whose name contains filter (comma list)
import path from 'node:path';
import { Img, hexRgb, ROOT, rnd } from './envlib.mjs';
import { PAL } from '../../src/art/palette.js';
import { SPRITES as HERO } from '../../src/art/hero.js';
const [what, outArg] = process.argv.slice(2);
const [kind, a1, a2, a3] = (what || '').split(':');
const out = outArg || `/tmp/env_${kind}_${a1}.png`;
const mods = { town: await import('./town.mjs'), ch1: await import('./ch1.mjs').catch(e => { if (a1 === 'ch1') throw e; return { TILES: {}, SPRITES: {} }; }) };
const ALL = { ...mods.town.SPRITES, ...mods.ch1.SPRITES, ...HERO };

function drawSprite(img, name, an, fi, x, y, flip) { const sp = ALL[name]; if (!sp) return; const a = sp.anims[an] || Object.values(sp.anims)[0]; const g = a.frames[fi % a.frames.length];
  img.grid(g, PAL, x - (flip ? sp.w - sp.ax : sp.ax), y - sp.ay, flip); }

if (kind === 'tiles') {
  const tiles = Object.entries(mods[a1].TILES[a1]); const per = 8, cellW = 16 * 3 + 20 + 4, cellH = 52;
  const img = new Img(per * cellW + 4, Math.ceil(tiles.length / per) * cellH + 4);
  tiles.forEach(([id, t], n) => { const ox = 4 + (n % per) * cellW, oy = 4 + Math.floor(n / per) * cellH;
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const g = (t.variants && (i + j) % 2) ? t.variants[(i + j * 2) % t.variants.length] : t.grid; img.grid(g, PAL, ox + i * 16, oy + j * 16); }
    if (t.anim) t.anim.forEach((g, k) => img.grid(g, PAL, ox + 50, oy + k * 17));
  });
  img.scaled(+(a2 || 3)).save(out);
}

const ROOMS = {
  town: { rows: [
    'RRRRRRRRR,..:::..gfgTTTTT',
    'rrrrrrrrr...:::..ggghhhhh',
    'BWBDBBWBB...:::...gf.....',
    'BBBBBBBBB.,.:::..........',
    '....,.......:::......,...',
    '.....:::::::::::::::.....',
    '..,..:::::::::::::::..,..',
    '.....:::::::::::::::.....',
    'gg..........sss..........',
    'fgg....,....sss.....,....',
    'hhhhhhhhhhhhssshhhhhhhhhh',
    'TTTTTTTTTTTTsssTTTTTTTTTT',
    '...,......pp...pp........',
    'qqqqqqqqqqppqqqppqqqqqqqq',
    'wwwwwwwwwwppwwwppwwwwwwww' ],
    props: [['lamp_post', 10, 4], ['shop_stall', 20, 4], ['save_bell', 3, 7], ['hollow_door', 12, 3], ['notice_board', 17, 3], ['crate', 22, 6], ['barrel', 23, 6], ['barrel', 23, 7],
      ['bench', 8, 9], ['tree', 1, 9], ['tree', 18, 1], ['boat', 6, 14], ['net_rack', 20, 12], ['smith_forge', 3, 12 + 0], ['lamp_post', 16, 9], ['crate', 9, 12]],
    actors: [['hero', 'idle_down', 13, 6], ['hero', 'idle_right', 6, 5], ['hero', 'walk_down', 2, 9], ['hero', 'idle_up', 13, 12], ['hero', 'idle_down', 17, 12], ['hero', 'idle_down', 11, 13]] },
  ch1: { rows: [
    'XXXXXXXXXXXXXXXXXXXXXXXXX',
    'WWcWWvWWWWWDDWWWWvWWcWWWW',
    '..,....:::::::.....o....X',
    '.......:..d..:..,.......X',
    '..o....:.....:......FF..W',
    '.......:::::::.....FFFF..',
    '...,.......:.......,FF...',
    'mmmmmm.....:....SS.......',
    'wwwwwwww...:...SSSS...,..',
    'wwwwwwww...:....SS....o..',
    'wwwwwwww.,.:::::::::.....',
    'mmmmmmmm...........:..d..',
    '...........,.......:.....',
    'XXXXXXXXXX....o....:XXXXX',
    'XXXXXXXXXX.........:XXXXX' ],
    props: [['sheet_hang', 22, 13], ['linen_line', 3, 5], ['wash_tub', 16, 3], ['mangle', 22, 3], ['pump', 1, 3], ['basket', 17, 4], ['soap_crate', 9, 12], ['foam_pile', 13, 13], ['wick_pack', 23, 12],
      ['warm_spring', 16, 12], ['tinpenny_bell', 21, 9], ['waylamp', 10, 3], ['sign', 14, 6], ['foam_roller', 6, 13], ['chest', 2, 12], ['linen_line', 17, 6 + 0], ['waylamp', 12, 12, 'lit']],
    actors: [['hero', 'idle_down', 12, 4], ['sudskipper', 'move', 9, 6], ['peg_gull', 'move', 14, 9], ['billow', 'move', 21, 6], ['sudskipper', 'tell', 5, 3], ['hero', 'idle_right', 4, 12],
      ['billow', 'tell', 19, 5], ['peg_gull', 'tell', 2, 7], ['hero', 'idle_down', 9, 9], ['hero', 'idle_down', 21, 4], ['sudskipper', 'move', 13, 11], ['hero', 'idle_up', 16, 9]] },
};
ROOMS.town_read = { set: 'town', rows: ['...,,,:::gggfffpppsss', '...,,,:::gggfffpppsss', '...,,,:::gggfffpppsss'],
  props: [], actors: [0, 3, 6, 9, 12, 15, 18].map(x => ['hero', x % 2 ? 'idle_right' : 'idle_down', x + 1, 1]) };
ROOMS.ch1_read = { set: 'ch1', rows: ['...,,,:::mmmoooddddFFFDDD', '...,,,:::mmmoooddddFFFDDD', '...,,,:::mmmoooddddFFFDDD', '...,,,:::mmmoooddddFFFDDD', '...,,,:::mmmoooddddFFFDDD', '...,,,:::mmmoooddddFFFDDD'],
  props: [], actors: [0, 3, 6, 9, 12, 16, 19, 22].flatMap(x => [['hero', 'idle_down', x, 1], ['sudskipper', 'move', x + 2, 1], ['peg_gull', 'move', x, 3], ['billow', 'move', x + 2, 3], ['hero', 'idle_up', x + 1, 5]]) };
if (kind === 'room') {
  const R = ROOMS[a1], setName = R.set || a1, T = mods[setName].TILES[setName], f = +(a2 || 0); const W = R.rows[0].length, H = R.rows.length;
  const img = new Img(W * 16, H * 16, hexRgb(PAL['0']));
  R.rows.forEach((row, ty) => [...row].forEach((ch, tx) => { const t = T[ch]; if (!t) return;
    let g = t.grid; if (t.anim && f) g = [t.grid, ...t.anim][f % (t.anim.length + 1)];
    if (t.variants) { const k = Math.floor(rnd(tx, ty, 77) * (t.variants.length + 1)); if (k) g = t.variants[k - 1]; }
    img.grid(g, PAL, tx * 16, ty * 16); }));
  const list = [];
  for (const [n, tx, ty, an] of R.props) if (ALL[n]) list.push({ n, an: an || 'idle', x: tx * 16 + 8, y: ty * 16 + 16, prop: true });
  for (const [n, an, tx, ty] of R.actors) if (ALL[n]) list.push({ n, an, x: tx * 16 + 8, y: ty * 16 + 14 });
  list.sort((p, q) => p.y - q.y);
  for (const e of list) { if (!e.prop) { const sp = ALL[e.n]; const r = e.n === 'hero' ? 6 : sp.w >= 48 ? 20 : 7; img.shade(e.x, e.y, r, r >= 20 ? 5 : 2); }
    drawSprite(img, e.n, e.an, f, e.x, e.y, false); }
  img.scaled(+(a3 || 3)).save(out);
}
if (kind === 'sprites') {
  const S = mods[a1].SPRITES, filt = a2 ? a2.split(',') : null, z = +(a3 || 4);
  const items = [];
  for (const [n, sp] of Object.entries(S)) { if (filt && !filt.some(f => n.includes(f))) continue;
    for (const [an, a] of Object.entries(sp.anims)) if (!process.env.ANIM || process.env.ANIM.split(',').includes(an)) a.frames.forEach((g, i) => items.push({ n, an, i, g, sp })); }
  // rows: one per sprite (wraps at maxW); backgrounds: the set's base floor repeated
  const base = a1 === 'ch1' ? mods.ch1.TILES.ch1['.'].grid : mods.town.TILES.town['.'].grid;
  const maxW = Math.floor(1560 / z); let x = 2, y = 2, rowH = 0; const pos = [];
  let last = null;
  for (const it of items) { if ((last && last !== it.n && it.sp.w >= 40) || x + it.sp.w + 2 > maxW) { x = 2; y += rowH + 2; rowH = 0; }
    pos.push([x, y]); x += it.sp.w + 2; rowH = Math.max(rowH, it.sp.h); last = it.n; }
  const img = new Img(maxW, y + rowH + 2, [60, 60, 70]);
  items.forEach((it, k) => { const [px, py] = pos[k];
    for (let j = 0; j < it.sp.h; j++) for (let i = 0; i < it.sp.w; i++) img.px(px + i, py + j, hexRgb(PAL[base[(py + j) & 15][(px + i) & 15]]));
    img.grid(it.g, PAL, px, py); });
  img.scaled(z).save(out);
}
// map:<mapfile>:<mapid>[:zoom]   the real map from src/data/maps with props, spawns, waylamps, chests, signs, npcs, hero at start
//   optional env CROP="tx,ty,tw,th" (tiles)
if (kind === 'map') {
  const M = (await import(`../../src/data/maps/${a1}.js`)).MAPS[a2], set = M.tileset, T = mods[set === 'town' ? 'town' : 'ch1'].TILES[set];
  let NPC = {}; try { NPC = (await import('../../src/art/npcs.js')).SPRITES; } catch (e) {}
  Object.assign(ALL, NPC);
  const W = Math.max(...M.ground.map(r => r.length)), H = M.ground.length, f = +(process.env.FRAME || 0);
  const img = new Img(W * 16, H * 16, hexRgb(PAL['0']));
  M.ground.forEach((row, ty) => [...row].forEach((ch, tx) => { const t = T[ch]; if (!t) return; let g = t.grid; if (t.anim && f) g = [t.grid, ...t.anim][f % (t.anim.length + 1)];
    if (t.variants && process.env.VARIANTS !== '0') { const k = Math.floor(rnd(tx, ty, 77) * (t.variants.length + 1)); if (k) g = t.variants[k - 1]; }
    img.grid(g, PAL, tx * 16, ty * 16);
    if ((M.liquid || '').includes(ch) && ty > 0 && !(M.liquid || '').includes(M.ground[ty - 1][tx] || ' ')) { for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { const k = ((ty * 16 + j) * img.w + tx * 16 + i) * 3, a = j < 2 ? 0.55 : 0.28; img.d[k] = img.d[k] * (1 - a) + 15 * a; img.d[k + 1] = img.d[k + 1] * (1 - a) + 53 * a; img.d[k + 2] = img.d[k + 2] * (1 - a) + 64 * a; } } }));
  const list = [];
  for (const p of (M.props || [])) if (ALL[p.t]) list.push({ n: p.t, an: p.anim || (ALL[p.t].anims.idle ? 'idle' : Object.keys(ALL[p.t].anims)[0]), x: p.x * 16 + 8, y: p.y * 16 + 16, prop: true, over: p.over });
  for (const w of (M.waylamps || [])) list.push({ n: w.t || 'waylamp', an: w.t ? 'idle' : (process.env.LIT ? 'lit' : 'unlit'), x: w.x * 16 + 8, y: w.y * 16 + 16, prop: true });
  for (const c of (M.chests || [])) list.push({ n: 'chest', an: 'closed', x: c.x * 16 + 8, y: c.y * 16 + 16, prop: true });
  for (const s of (M.signs || [])) list.push({ n: 'sign', an: 'idle', x: s.x * 16 + 8, y: s.y * 16 + 16, prop: true });
  for (const h of (M.hazards || [])) list.push({ n: 'foam_roller', an: 'idle', x: h.x * 16 + 8, y: h.y * 16 + 16 });
  for (const s of (M.spawns || [])) list.push({ n: s.t, an: 'move', x: s.x * 16 + 8, y: s.y * 16 + 12, fly: s.t === 'peg_gull', fi: (s.x * 7 + s.y) % 4 });
  for (const s of (M.npcs || [])) list.push({ n: s.id, an: 'idle_down', x: s.x * 16 + 8, y: s.y * 16 + 12 });
  if (M.boss) list.push({ n: 'coppertub', an: process.env.BOSS || 'idle', x: M.boss.x * 16 + 8, y: M.boss.y * 16 + 12, fi: f });
  if (M.start) list.push({ n: 'hero', an: 'idle_down', x: M.start.x * 16 + 8, y: M.start.y * 16 + 12 });
  for (const e of (process.env.EXTRA || '').split(';').filter(Boolean)) { const [n, an, x, y, fi] = e.split(','); list.push({ n, an, x: +x * 16 + 8, y: +y * 16 + 12, fi: +(fi || 0), fly: n === 'peg_gull' }); }
  list.sort((p, q) => p.y - q.y);
  for (const e of list.filter(e => !e.over).concat(list.filter(e => e.over))) { const sp = ALL[e.n]; if (!sp) continue;
    if (!e.prop) img.shade(e.x, e.y, sp.w >= 48 ? 21 : e.n === 'hero' ? 6 : 6, sp.w >= 48 ? 5 : 2, 0.7);
    const a = sp.anims[e.an] || Object.values(sp.anims)[0]; img.grid(a.frames[(e.fi ?? f) % a.frames.length], PAL, e.x - sp.ax, e.y - sp.ay - (e.fly ? 6 : 0)); }
  let res = img;
  if (process.env.CROP) { const [cx, cy, cw, ch] = process.env.CROP.split(',').map(Number); res = new Img(cw * 16, ch * 16); for (let y = 0; y < ch * 16; y++) for (let x = 0; x < cw * 16; x++) { const k = ((cy * 16 + y) * img.w + cx * 16 + x) * 3; if (cx * 16 + x < img.w && cy * 16 + y < img.h) res.px(x, y, [img.d[k], img.d[k + 1], img.d[k + 2]]); } }
  res.scaled(+(a3 || 2)).save(out);
}
