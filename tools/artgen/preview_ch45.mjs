// Quick PNG previews for the ch4 / ch5 generators (no browser needed). Reads the generators directly.
// usage: node tools/artgen/preview_ch45.mjs <what> [out.png]
//   tiles:<ch4|ch5>[:zoom]                  every tile as a 3x3 repeat (+ anim frames beside)
//   sprites:<ch4|ch5>[:filter[:zoom]]       every anim frame of sprites whose name contains filter (comma list), on the base floor
//   room:<ch4|ch5>[:frame[:zoom]]           the 25x15 sample room from tools/room_ch45_layout.js
import { Img, hexRgb, rnd } from './envlib.mjs';
import { PAL } from '../../src/art/palette.js';
import { SPRITES as HERO } from '../../src/art/hero.js';
import { ROOMS } from '../room_ch45_layout.js';
const [what, outArg] = process.argv.slice(2);
const [kind, a1, a2, a3] = (what || '').split(':');
const out = outArg || `/tmp/c45_${kind}_${a1}.png`;
const M = await import('./' + a1 + '.mjs');
const ALL = { ...M.SPRITES, ...HERO };
if (kind === 'tiles') {
  const tiles = Object.entries(M.TILES[a1]); const per = 6, cellW = 48 + 3 * 17 + 6, cellH = 52;
  const img = new Img(per * cellW + 4, Math.ceil(tiles.length / per) * cellH + 4);
  tiles.forEach(([id, t], n) => { const ox = 4 + (n % per) * cellW, oy = 4 + Math.floor(n / per) * cellH;
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) img.grid(t.grid, PAL, ox + i * 16, oy + j * 16);
    if (t.anim) t.anim.forEach((g, k) => { for (let j = 0; j < 2; j++) img.grid(g, PAL, ox + 50 + k * 17, oy + j * 16); });
  });
  img.scaled(+(a2 || 4)).save(out);
}
if (kind === 'sprites') {
  const filt = a2 ? a2.split(',') : null, z = +(a3 || 4);
  const items = [];
  for (const [n, sp] of Object.entries(M.SPRITES)) { if (filt && !filt.some(f => n.includes(f))) continue;
    for (const [an, a] of Object.entries(sp.anims)) if (!process.env.ANIM || process.env.ANIM.split(',').some(s => an.includes(s))) a.frames.forEach((g, i) => items.push({ n, an, i, g, sp })); }
  const base = M.TILES[a1]['.'].grid;
  const maxW = Math.floor(1560 / z); let x = 2, y = 2, rowH = 0; const pos = []; let last = null;
  for (const it of items) { if ((last && last !== it.n && it.sp.w >= 40) || x + it.sp.w + 2 > maxW) { x = 2; y += rowH + 2; rowH = 0; }
    pos.push([x, y]); x += it.sp.w + 2; rowH = Math.max(rowH, it.sp.h); last = it.n; }
  const img = new Img(maxW, y + rowH + 2, [60, 60, 70]);
  items.forEach((it, k) => { const [px, py] = pos[k];
    for (let j = 0; j < it.sp.h; j++) for (let i = 0; i < it.sp.w; i++) img.px(px + i, py + j, hexRgb(PAL[base[(py + j) & 15][(px + i) & 15]]));
    img.grid(it.g, PAL, px, py); });
  img.scaled(z).save(out);
}
if (kind === 'room') {
  const R = ROOMS[a1], T = M.TILES[a1], f = +(a2 || 0); const W = R.rows[0].length, H = R.rows.length;
  const img = new Img(W * 16, H * 16, hexRgb(PAL['0']));
  R.rows.forEach((row, ty) => [...row].forEach((ch, tx) => { const t = T[ch]; if (!t) { if (ch !== ' ') img.fill(tx * 16, ty * 16, 16, 16, [255, 0, 255]); return; }
    let g = t.grid; if (t.anim && f) g = [t.grid, ...t.anim][f % (t.anim.length + 1)];
    img.grid(g, PAL, tx * 16, ty * 16); }));
  // shore shadow like the engine's
  R.rows.forEach((row, ty) => [...row].forEach((ch, tx) => { if (ch === 'w' && ty > 0 && R.rows[ty - 1][tx] !== 'w') { for (let i = 0; i < 16; i++) { for (let j = 0; j < 4; j++) { const k = ((ty * 16 + j) * img.w + tx * 16 + i) * 3, a = j < 2 ? 0.55 : 0.28; img.d[k] = img.d[k] * (1 - a) + 15 * a; img.d[k + 1] = img.d[k + 1] * (1 - a) + 53 * a; img.d[k + 2] = img.d[k + 2] * (1 - a) + 64 * a; } } } }));
  const list = [];
  for (const [n, tx, ty, an] of R.props) { if (!ALL[n]) { console.log('missing prop', n); continue; } list.push({ n, an: an || 'idle', x: tx * 16 + 8, y: ty * 16 + 16, prop: true }); }
  for (const [n, an, tx, ty, flip] of R.actors) { if (!ALL[n]) { console.log('missing actor', n); continue; } list.push({ n, an, x: tx * 16 + 8, y: ty * 16 + 14, flip }); }
  list.sort((p, q) => p.y - q.y);
  for (const e of list) { const sp = ALL[e.n]; const a = sp.anims[e.an] || Object.values(sp.anims)[0]; const g = a.frames[f % a.frames.length];
    if (!e.prop && e.an !== 'shadow') { const r = e.n === 'hero' ? 6 : sp.w >= 48 ? 20 : sp.w <= 16 ? 5 : 7; img.shade(e.x, e.y, r, r >= 20 ? 5 : 2); }
    img.grid(g, PAL, e.x - (e.flip ? sp.w - sp.ax : sp.ax), e.y - sp.ay, !!e.flip); }
  img.scaled(+(a3 || 3)).save(out);
}
