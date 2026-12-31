// EMBERWAKE - full-screen story scenes drawn in code: the long stair (chapter 6 outro) and Saltern relit (ENDING, credits).
// People, lamps and the boat are the game's own sprites, so new art shows up here without changes.
// The dialogue box covers y 167..240, so everything that matters stays above that.
import { sprite } from '../assets.js';
import { W, H, rect, disc, drawSprite, shadow, hexRgb } from '../../engine/gfx.js';

const spr = (ctx, name, anim, t, x, y, o) => { const s = sprite(name); if (!s.placeholder) drawSprite(ctx, s, s.anims[anim] ? anim : Object.keys(s.anims)[0], t, Math.round(x), Math.round(y), o); };
const mix = (a, b, k) => { if (k <= 0) return a; if (k >= 1) return b; const p = hexRgb(a), q = hexRgb(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const glow = (ctx, x, y, r, c, a = 0.16) => { ctx.globalAlpha = a; disc(ctx, x, y, r, r * 0.8, c); disc(ctx, x, y, r * 0.55, r * 0.45, c); ctx.globalAlpha = 1; };

// ---------------------------------------------------------------- the long stair
const STEP_W = 20, STEP_H = 8, TOP_LINE = 5;     // the last outro line happens at the stair head
/** Kes climbs with Odile on their back while the sea rises behind; the last line reaches the harbour. */
export function stairScene(ctx, t, i) {
  if (i >= TOP_LINE) { stairHead(ctx, t); return; }
  rect(ctx, 0, 0, W, H, '#1a1528');
  // cut stone behind the stair, drifting down as Kes climbs
  const up = t * 0.011;
  for (let r = -1; r < 12; r++) for (let c = -1; c < 9; c++) {
    const y = Math.floor(r * 24 + (up * 0.5) % 48), x = c * 50 + (r & 1 ? 25 : 0);
    rect(ctx, x, y, 48, 22, '#171d4a'); rect(ctx, x, y, 48, 1, '#24337a');
  }
  // the chain that joins the bells, lit all the way up
  for (let k = -1; k < 14; k++) { const y = Math.floor(k * 20 + up % 20); rect(ctx, 333, y, 10, 13, '#6e4416'); rect(ctx, 335, y + 2, 6, 9, '#1a1528'); rect(ctx, 333, y, 10, 2, '#f7c42e'); rect(ctx, 337, y + 12, 2, 9, '#c2861c'); }
  // steps rise to the right; the pattern scrolls so the climbers stay in frame
  const s = up % STEP_H, sx = s / STEP_H * STEP_W, kx = 190, ky = 128;
  for (let n = -12; n < 14; n++) {
    const x = Math.round(kx - 8 + n * STEP_W - sx), y = Math.round(ky - n * STEP_H + s);
    rect(ctx, x, y, STEP_W + 1, H - y, '#2d2a45'); rect(ctx, x, y, STEP_W + 1, 2, '#747b96'); rect(ctx, x, y + 2, STEP_W + 1, 1, '#4b4d6b'); rect(ctx, x, y + 3, 1, 5, '#1a1528');
  }
  // warm sea following them up
  const sea = 146 - Math.round(Math.min(14, t / 2200)) + Math.round(Math.sin(t / 900));
  ctx.globalAlpha = 0.78; rect(ctx, 0, sea, W, H - sea, '#1a6a70'); ctx.globalAlpha = 1; rect(ctx, 0, sea, W, 1, '#78e2c6');
  for (let k = 0; k < 16; k++) rect(ctx, (k * 53 + Math.floor(t / 80)) % (W + 10) - 10, sea + 4 + (k * 7) % 24, 6 + k % 5, 1, k % 3 ? '#27a69a' : '#f7c42e');
  for (let k = 0; k < 14; k++) { const q = (t / 40 + k * 31) % 150; rect(ctx, (k * 61) % W, sea - q, 1, 1, k % 2 ? '#f39038' : '#fff39a'); }
  // Kes, with Odile carried behind the shoulder
  const bob = Math.floor(t / 260) % 2;
  glow(ctx, kx, ky - 12, 34, '#f39038');
  spr(ctx, 'c6_odile_kneel', 'dark', 0, kx - 8, ky - 7 - bob);
  spr(ctx, 'hero', 'walk_right', t * 0.7, kx, ky);
}
function stairHead(ctx, t) {
  rect(ctx, 0, 0, W, H, '#171d4a'); rect(ctx, 0, 84, W, 26, '#24337a'); rect(ctx, 0, 104, W, 6, '#5a3496');
  for (let i = 0; i < 40; i++) if ((Math.floor(t / 500) + i) % 6) rect(ctx, (i * 131 + 17) % W, (i * 47 + 5) % 92, 1, 1, i % 3 ? '#a6aec2' : '#fff39a');
  terraces(ctx, t, () => 0, '#1a1528', '#2d2a45', '#24337a');
  rect(ctx, 0, 110, W, 34, '#0f3540'); for (let i = 0; i < 14; i++) rect(ctx, (i * 71 + Math.floor(t / 90)) % W, 114 + (i * 5) % 27, 5 + i % 6, 1, '#1a6a70');
  quay(ctx, 142, '#4b4d6b', '#747b96', '#2d2a45');
  // the stair they came up
  rect(ctx, 86, 142, 46, 40, '#1a1528'); for (let k = 0; k < 5; k++) { rect(ctx, 88, 146 + k * 7, 42, 5, '#2d2a45'); rect(ctx, 88, 146 + k * 7, 42, 1, '#747b96'); }
  glow(ctx, 178, 152, 30, '#f39038');
  spr(ctx, 'bench', 'idle', 0, 214, 160); rect(ctx, 205, 149, 18, 5, '#8f3a26'); rect(ctx, 205, 149, 18, 1, '#f39038'); rect(ctx, 209, 150, 2, 4, '#f7c42e'); rect(ctx, 217, 150, 2, 4, '#f7c42e');   // a dry seat and a blanket
  shadow(ctx, 172, 162, 14, 4); spr(ctx, 'c6_odile_kneel', 'dark', 0, 182, 162); spr(ctx, 'hero', 'idle_right', t, 166, 163);
  spr(ctx, 'ferry', 'idle_down', t, 246, 160); spr(ctx, 'mentor', 'idle_down', t + 300, 272, 156);
  spr(ctx, 'kid', 'idle_down', t, 296, 162);
  for (let k = 0; k < 2; k++) { const q = (t / 22 + k * 40) % 80, x = 302 + q * 0.4 + Math.sin(q / 7) * 3, y = 140 - q * 0.5; ctx.globalAlpha = Math.min(1, (80 - q) / 30); rect(ctx, x, y, 2, 2, '#fff39a'); rect(ctx, x + 1, y - 4, 1, 4, '#fff39a'); ctx.globalAlpha = 1; }
}

// ---------------------------------------------------------------- Saltern, relit
function quay(ctx, y, mid, top, joint) {
  rect(ctx, 0, y, W, H - y, mid); rect(ctx, 0, y, W, 2, top);
  for (let r = 0; r < 9; r++) for (let c = 0; c < 14; c++) rect(ctx, c * 32 + (r & 1 ? 16 : 0), y + 4 + r * 11, 1, 9, joint);
  for (let r = 1; r < 9; r++) rect(ctx, 0, y + 2 + r * 11, W, 1, joint);
}
const ROOFS = ['#8f3a26', '#1a6a70', '#5a3496', '#94683f'];
/** Three terraces of houses. lit(n) = 0..1 for window n of 0..1 (position in the lamplighters' round). dim = silhouette tint. */
function terraces(ctx, t, lit, dark, wall, roofTint, kTint = 1) {
  for (let r = 0; r < 3; r++) {
    const base = 74 + r * 18, n = 15 - r;
    rect(ctx, 0, base - 1, W, 40, mix('#4b4d6b', dark, kTint)); rect(ctx, 0, base - 1, W, 1, mix('#a6aec2', wall, kTint));
    for (let i = 0; i < n; i++) {
      const w = 20 + ((i * 7 + r * 5) % 9), x = Math.round(i * (W + 20) / n) - 10, h = 13 + ((i * 11 + r * 7) % 12), y = base - h;
      const wc = mix(['#d8ae76', '#b8ab94', '#f4e0b4'][(i + r) % 3], wall, kTint), rc = mix(ROOFS[(i * 3 + r) % 4], roofTint, kTint);
      rect(ctx, x, y, w, h, wc); rect(ctx, x + w - 3, y, 3, h, mix(wc, dark, 0.35));
      for (let k = 0; k < 5; k++) rect(ctx, x - 1 + k, y - 1 - k, w + 2 - k * 2, 1, k ? rc : mix(rc, dark, 0.4));
      for (let k = 0; k < 2; k++) {
        const on = lit((i + k * 0.4) / n, r), wx = x + 4 + k * 9, wy = y + 4 + ((i + k) % 2) * 2; if (wx > x + w - 6) continue;
        rect(ctx, wx, wy, 3, 4, on > 0.5 ? ((Math.floor(t / 700) + i * 3 + k) % 11 ? '#f7c42e' : '#f39038') : mix('#2d2a45', dark, kTint * 0.6));
        if (on > 0.5) rect(ctx, wx, wy, 1, 1, '#fff39a');
      }
    }
  }
}
// skies: [top, middle, low, sea, sea light, tint 0 (day) .. 1 (night)]
const SKY = {
  dawn:  ['#24337a', '#5a3496', '#f39038', '#1a6a70', '#f0b088', 0.55],
  day:   ['#2f55b0', '#4c8ae6', '#93d4ff', '#27a69a', '#dcf5ff', 0],
  night: ['#1a1528', '#171d4a', '#24337a', '#0f3540', '#1a6a70', 0.92],
  dusk:  ['#24337a', '#a03478', '#f39038', '#1a6a70', '#f7c42e', 0.5],
};
const skyAt = i => (i < 0 || i > 16 ? 'night' : i < 4 ? 'dawn' : i < 8 ? 'day' : i < 12 ? 'night' : 'dusk');
const FOLK = [['mentor', 40], ['kid', 62], ['official', 98], ['smith', 126], ['shop', 154], ['rival', 262], ['ferry', 290], ['hero', 330], ['odile', 352]];
const WHO = { Vess: 'official', Tavi: 'rival', Odile: 'odile', Kes: 'hero', Dunna: 'shop' };
/** Saltern over the ENDING lines. s = { t, i, prev, since } : line index, the one before it, ms since it changed; who = speaker. */
export function salternScene(ctx, s, who) {
  const { t, i } = s, a = SKY[skyAt(s.prev)], b = SKY[skyAt(i)], k = Math.round(Math.min(1, s.since / 1200) * 12) / 12, c = n => mix(a[n], b[n], k), tint = a[5] + (b[5] - a[5]) * k;
  rect(ctx, 0, 0, W, H, c(0)); rect(ctx, 0, 24, W, 30, mix(c(0), c(1), 0.5)); rect(ctx, 0, 38, W, 40, c(1)); rect(ctx, 0, 52, W, 30, mix(c(1), c(2), 0.55)); rect(ctx, 0, 62, W, 40, c(2));
  if (tint > 0.4) for (let n = 0; n < 34; n++) if ((Math.floor(t / 500) + n) % 6) { ctx.globalAlpha = (tint - 0.4) / 0.6; rect(ctx, (n * 131 + 17) % W, (n * 47 + 5) % 44, 1, 1, n % 3 ? '#d5dde6' : '#fff39a'); ctx.globalAlpha = 1; }
  if (tint < 0.7) { const sy = skyAt(i) === 'day' ? 22 : 50; disc(ctx, 300, sy, 10, 10, '#f7c42e'); disc(ctx, 299, sy - 1, 7, 7, '#fff39a'); }
  for (let n = 0; n < 4; n++) { const x = (n * 127 + t / 260) % (W + 80) - 60, y = 12 + (n * 13) % 28; ctx.globalAlpha = 0.45 * (1 - tint * 0.7); rect(ctx, x, y, 44, 4, '#fdfbf0'); rect(ctx, x + 9, y - 3, 22, 3, '#fdfbf0'); ctx.globalAlpha = 1; }
  // windows: lit house by house at first; the nearest streets go dark to help on lines 9 to 11
  const lit = (x, r) => (i < 0 ? 1 : i === 0 ? (x < t / 5200 ? 1 : 0) : i >= 9 && i <= 11 ? (r === 0 && x < 0.45 ? 1 : 0) : 1);
  terraces(ctx, t, lit, mix('#4b4d6b', '#1a1528', tint), mix('#b8ab94', '#2d2a45', tint), mix('#8f3a26', '#24337a', tint), tint * 0.85);
  // the bay, and Bram's ferry
  rect(ctx, 0, 118, W, 40, c(3)); rect(ctx, 0, 118, W, 1, c(4));
  for (let n = 0; n < 26; n++) rect(ctx, (n * 71 + Math.floor(t / 90) * (1 + n % 2)) % W, 121 + (n * 11) % 24, 4 + n % 6, 1, n % 4 ? mix(c(3), c(4), 0.4) : c(4));
  for (let n = 0; n < 6; n++) { const on = i === 8 || i < 0 || i > 11; if (on) glow(ctx, 30 + n * 68, 130 + (n * 5) % 9, 8, '#f39038', 0.12 + 0.06 * ((Math.floor(t / 400) + n) % 2)); }
  const bx = (t / 45) % (W + 120) - 60; spr(ctx, 'boat', 'idle', t, bx, 137 + Math.round(Math.sin(t / 700)));
  // quay, lamps and the people of Saltern
  quay(ctx, 144, mix('#8c8072', '#2d2a45', tint * 0.8), mix('#b8ab94', '#747b96', tint * 0.8), mix('#5a4f5c', '#1a1528', tint * 0.8));
  const lampsOn = !(i >= 9 && i <= 11);
  for (const x of [16, 188, 236, 384]) { if (lampsOn) { if (tint > 0.3) glow(ctx, x, 126, 20, '#f7c42e', 0.15); spr(ctx, 'lamp_post', 'idle', t + x * 7, x, 164); } else spr(ctx, 'lamp_post', 'idle', 0, x, 164, { dark: true }); }
  if (i >= 9 && i <= 11 || i === 13) glow(ctx, 334, 154, 12 + (Math.floor(t / 300) % 2), '#f39038', 0.3);    // the old lamp, awake while the streets are dark
  for (const [name, x] of FOLK) {
    const talking = WHO[who] === name, hop = talking && s.since < 260 ? Math.round(Math.sin(s.since / 260 * Math.PI) * 3) : 0;
    shadow(ctx, x, 164, 12, 4); spr(ctx, name, 'idle_down', t + x * 13, x, 164 - hop);
  }
}
