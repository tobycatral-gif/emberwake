// Quick PNG previews without a browser. usage: node tools/artgen/ch6_preview.mjs tiles|sprites|icons out.png [filter] [zoom]
import { Img, hexRgb } from './envlib.mjs';
import { pathToFileURL } from 'node:url'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const imp = f => import(pathToFileURL(path.join(root, f)).href + '?t=' + Date.now());
const { PAL } = await imp('src/art/palette.js');
const [kind, out, filt, zz] = process.argv.slice(2); const z = +(zz || 4);
if (kind === 'tiles') {
  const { TILES } = await imp('src/art/ch6.js'); const ids = Object.keys(TILES.ch6);
  const img = new Img(ids.length * 52 + 4, 52 * 2 + 4, [20, 20, 26]);
  ids.forEach((id, i) => { const t = TILES.ch6[id]; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) img.grid(t.grid, PAL, 4 + i * 52 + a * 16, 4 + b * 16);
    const base = TILES.ch6['.'].grid; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) img.grid(a === 1 && b === 1 ? (t.anim ? t.anim[0] : t.grid) : base, PAL, 4 + i * 52 + a * 16, 56 + b * 16); });
  img.scaled(z).save(out);
} else {
  const mod = await imp(kind === 'icons' ? 'src/art/icons.js' : 'src/art/ch6.js'); const S = mod.SPRITES;
  const base = kind === 'icons' ? null : mod.TILES.ch6['.'].grid; const items = [];
  for (const [n, sp] of Object.entries(S)) { if (filt && filt !== '-' && !filt.split(',').some(f => n.includes(f))) continue;
    for (const [an, a] of Object.entries(sp.anims)) a.frames.forEach((g, i) => items.push({ n, an, g, sp })); }
  const maxW = Math.floor(1500 / z); let x = 2, y = 2, rowH = 0, last = null; const pos = [];
  for (const it of items) { if ((last && last !== it.n && it.sp.w >= 40) || x + it.sp.w + 2 > maxW) { x = 2; y += rowH + 2; rowH = 0; } pos.push([x, y]); x += it.sp.w + 2; rowH = Math.max(rowH, it.sp.h); last = it.n; }
  const H = y + rowH + 2, img = new Img(maxW, kind === 'icons' ? H * 2 : H, [60, 60, 70]);
  items.forEach((it, k) => { const [px, py] = pos[k];
    for (let j = 0; j < it.sp.h; j++) for (let i = 0; i < it.sp.w; i++) { img.px(px + i, py + j, hexRgb(base ? PAL[base[(py + j) & 15][(px + i) & 15]] : PAL.T)); if (!base) img.px(px + i, py + j + H, hexRgb(PAL.U)); }
    img.grid(it.g, PAL, px, py); if (!base) img.grid(it.g, PAL, px, py + H); });
  img.scaled(z).save(out);
}
