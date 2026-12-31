// SIX DROWNED BELLS - UI drawing: panels (9-slice from src/art/ui.js), HUD, dialogue box, toasts, banners, tap regions.
// Look follows docs/ART.md: bronze lantern frame around blue glass (menus) or paper (dialogue).
import { A, sprite } from './assets.js';
import { G, stats, itemCount, chapterScript } from './game.js';
import { W, H, VW, VX, edges, bake, nine, drawSprite, rect, frame, disc } from '../engine/gfx.js';
import { text, measure, wrap, fit, FONT5, FONT7 } from '../engine/font.js';
import { input } from '../engine/input.js';

export const C = { ink: '#1a1528', slate: '#2d2a45', mid: '#747b96', haze: '#8b8faa', light: '#a6aec2', pale: '#d5dde6', white: '#fdfbf0', gold: '#f7c42e', glint: '#fff39a',
  bronze: '#c2861c', bronzeD: '#6e4416', navy: '#171d4a', blue: '#24337a', blueL: '#4c8ae6', frost: '#93d4ff', red: '#ea4a3c', redD: '#b3202e',
  green: '#62c04a', orange: '#f39038', paper: '#f4e0b4', paperD: '#d8ae76', teal: '#27a69a', pink: '#ffb3b8', plum: '#a03478', violet: '#cfb0f7' };
export const RARITY_COL = { plain: C.white, fine: '#78e2c6', rare: '#4c8ae6', bellcast: C.gold };

const img = (name) => { const s = A.sprites[name]; if (!s) return null; const a = s.anims[Object.keys(s.anims)[0]]; return bake(a.frames[0], s.pal); };

/** Bronze-framed panel. style 'glass' (blue, menus) or 'paper' (dialogue). */
export function panel(ctx, x, y, w, h, style = 'glass') {
  const s = A.sprites[style === 'paper' ? 'panel_paper' : 'panel'];
  if (s && w >= 16 && h >= 16) { nine(ctx, img(style === 'paper' ? 'panel_paper' : 'panel'), x, y, w, h, s.slice || 8); return; }
  rect(ctx, x, y, w, h, C.ink); rect(ctx, x + 1, y + 1, w - 2, h - 2, C.bronze); rect(ctx, x + 2, y + 2, w - 4, h - 4, C.ink);
  rect(ctx, x + 3, y + 3, w - 6, h - 6, style === 'paper' ? C.paper : C.blue);
}
let weave = null;
/** Behind full-screen menus: dark water with faint ripples, so the margins of a wide screen are not empty. */
export function menuBack(ctx) {
  if (!weave) { weave = document.createElement('canvas'); weave.width = 32; weave.height = 16; const x = weave.getContext('2d'); rect(x, 0, 0, 32, 16, C.ink);
    for (const [ox, oy] of [[0, 3], [16, 11]]) [[2, 1, 2], [4, 0, 6], [10, 1, 2], [12, 2, 3]].forEach(([a, b, n]) => rect(x, ox + a, oy + b, n, 1, C.navy)); }
  for (let y = 0; y < H; y += 16) for (let x = -VX - ((-VX % 32) + 32) % 32; x < W + VX; x += 32) ctx.drawImage(weave, x, y);
}
/** Small dark chip behind HUD text. */
export function chip(ctx, x, y, w, h, alpha = 0.6) { ctx.globalAlpha = alpha; rect(ctx, x + 1, y, w - 2, h, C.ink); rect(ctx, x, y + 1, w, h - 2, C.ink); ctx.globalAlpha = 1; }

// ---------------------------------------------------------------- tap regions (touch / mouse)
let regions = [];
/** Register a tappable rectangle for this frame. fn runs when it is tapped. */
export function hot(x, y, w, h, fn) { regions.push({ x, y, w, h, fn }); }
export function beginHot() { regions = []; }
/** Dispatch this tick's taps to the regions registered during the last draw. Returns true if one was hit. */
export function runTaps() {
  let hit = false;
  for (const t of input.taps) for (let i = regions.length - 1; i >= 0; i--) { const r = regions[i]; if (t.x >= r.x && t.x < r.x + r.w && t.y >= r.y && t.y < r.y + r.h) { r.fn(t); hit = true; break; } }
  return hit;
}

// ---------------------------------------------------------------- icons
const ICON_MAP = { toffee: 'item_potion', pie: 'item_tonic', flask: 'item_lamp_oil', wick: 'item_key', lamp_part: 'item_collar' };
const GEN = { pole: ['#94683f', '#d8ae76'], coat: ['#1a6a70', '#27a69a'], charm: ['#a03478', '#f06aa6'], wick: ['#d5dde6', '#f39038'] };
/** 16x16 item icon at (x, y). Uses src/art/ui.js art ("item_<icon>") when present, else a neat generic glyph by type. */
export function itemIcon(ctx, id, x, y) {
  const it = A.ITEMS[id]; const key = it ? it.icon : id;
  const name = A.sprites['item_' + id] ? 'item_' + id : A.sprites['item_' + key] ? 'item_' + key : A.sprites['icon_' + key] ? 'icon_' + key : (ICON_MAP[key] && A.sprites[ICON_MAP[key]]) ? ICON_MAP[key] : null;
  x = Math.round(x); y = Math.round(y);
  if (name) { const s = A.sprites[name]; ctx.drawImage(img(name), x + ((16 - s.w) >> 1), y + ((16 - s.h) >> 1)); return; }
  const base = String(key).split('_')[0], c = GEN[base] || ['#747b96', '#d5dde6'], k = C.ink;
  if (base === 'pole') { for (let i = 0; i < 11; i++) { rect(ctx, x + 2 + i, y + 12 - i, 3, 3, k); } for (let i = 0; i < 11; i++) rect(ctx, x + 3 + i, y + 13 - i, 1, 1, i > 7 ? c[1] : c[0]); rect(ctx, x + 11, y + 2, 3, 3, k); rect(ctx, x + 12, y + 3, 1, 1, C.gold); }
  else if (base === 'coat') { rect(ctx, x + 3, y + 2, 10, 12, k); rect(ctx, x + 1, y + 3, 14, 6, k); rect(ctx, x + 4, y + 3, 8, 10, c[0]); rect(ctx, x + 2, y + 4, 2, 4, c[0]); rect(ctx, x + 12, y + 4, 2, 4, c[0]); rect(ctx, x + 4, y + 3, 3, 2, c[1]); rect(ctx, x + 7, y + 3, 2, 3, k); rect(ctx, x + 8, y + 7, 1, 6, k); }
  else { rect(ctx, x + 7, y + 1, 2, 4, k); rect(ctx, x + 4, y + 5, 8, 9, k); rect(ctx, x + 3, y + 7, 10, 5, k); rect(ctx, x + 5, y + 6, 6, 7, c[0]); rect(ctx, x + 4, y + 8, 8, 3, c[0]); rect(ctx, x + 6, y + 7, 2, 2, c[1]); }
}
export function skillIcon(ctx, id, x, y) {
  const name = 'skill_' + id;
  if (A.sprites[name]) { ctx.drawImage(img(name), Math.round(x), Math.round(y)); return; }
  rect(ctx, x, y, 16, 16, C.ink); rect(ctx, x + 1, y + 1, 14, 14, C.blue); rect(ctx, x + 6, y + 4, 4, 8, C.orange); rect(ctx, x + 7, y + 3, 2, 4, C.gold);
}
function coinIcon(ctx, x, y) { rect(ctx, x, y + 1, 7, 5, C.bronzeD); rect(ctx, x + 1, y, 5, 7, C.bronzeD); rect(ctx, x + 1, y + 1, 5, 5, C.gold); rect(ctx, x + 2, y + 2, 1, 3, C.glint); }

// ---------------------------------------------------------------- portraits
const WHO = { kes: 'kes', tavi: 'rival', thrum: 'mentor', vess: 'official', dunna: 'shop', ibb: 'smith', bram: 'ferry', minnow: 'kid', odile: 'odile',
  'dunna pike': 'shop', 'ibb tace': 'smith', 'old thrum': 'mentor', 'assayer vess': 'official', 'tavi strand': 'rival', 'bram oake': 'ferry' };
/** Returns { img (32x32 canvas) } or { sheet } for a speaker name, or null (narrator, unknown). */
export function portraitFor(who) {
  if (!who || who === 'Narrator') return null;
  const key = WHO[who.toLowerCase()] || who.toLowerCase().replace(/\s+/g, '_');
  const p = A.portraits[key] || A.portraits[who];
  if (p) {
    const grid = Array.isArray(p) ? p : p.grid ? p.grid : p.frames ? p.frames[0] : p.anims ? p.anims[Object.keys(p.anims)[0]].frames[0] : null;
    if (grid) return { img: bake(grid, p.pal) };
  }
  const sh = A.sprites[key === 'kes' ? 'hero' : key] || A.sprites[key];
  if (sh && sh.anims && (sh.anims.idle_down || sh.anims.idle)) return { sheet: sh };
  return null;
}
export function drawPortrait(ctx, who, x, y) {
  const fr = A.sprites.portrait_frame;
  if (fr) ctx.drawImage(img('portrait_frame'), x, y); else { rect(ctx, x, y, 40, 40, C.ink); rect(ctx, x + 2, y + 2, 36, 36, C.bronze); rect(ctx, x + 4, y + 4, 32, 32, C.navy); }
  const p = portraitFor(who), ix = x + 4, iy = y + 4;
  if (!p) return;
  if (p.img) ctx.drawImage(p.img, ix + ((32 - p.img.width) >> 1), iy + ((32 - p.img.height) >> 1));
  else { const sh = p.sheet, an = sh.anims.idle_down ? 'idle_down' : sh.anims.idle ? 'idle' : sh.anims.move ? 'move' : Object.keys(sh.anims)[0]; const im = bake(sh.anims[an].frames[0], sh.pal); const sw = Math.min(32, sh.w), shh = Math.min(32, sh.h); ctx.drawImage(im, (sh.w - sw) >> 1, 0, sw, shh, ix + ((32 - sw) >> 1), iy + ((32 - shh) >> 1) + (sh.h <= 24 ? 2 : 0), sw, shh); }
}

// ---------------------------------------------------------------- HUD
function bar(ctx, x, y, frac, kind, pulse) {
  const fr = A.sprites.bar_frame, fill = A.sprites['bar_' + kind];
  if (fr && fill) {
    ctx.drawImage(img('bar_frame'), x, y);
    const f = fr.fill || [3, 2, 56, 5], w = Math.round(f[2] * Math.max(0, Math.min(1, frac)));
    if (w > 0) ctx.drawImage(img('bar_' + kind), 0, 0, w, f[3], x + f[0], y + f[1], w, f[3]);
    if (pulse) { ctx.globalAlpha = 0.5; rect(ctx, x + f[0], y + f[1], f[2], f[3], C.white); ctx.globalAlpha = 1; }
    return;
  }
  rect(ctx, x, y, 62, 9, C.ink); rect(ctx, x + 1, y + 1, 60, 7, C.bronze); rect(ctx, x + 2, y + 2, 58, 5, C.ink);
  rect(ctx, x + 3, y + 2, Math.round(56 * Math.max(0, Math.min(1, frac))), 5, kind === 'hp' ? C.red : C.orange);
}
/** Clock-wipe overlay on a 16x16 slot: frac = part still on cooldown (1 = just used). */
function wipe(ctx, x, y, frac) {
  if (frac <= 0) return;
  ctx.globalAlpha = 0.72; ctx.fillStyle = C.ink;
  for (let yy = 0; yy < 16; yy++) for (let xx = 0; xx < 16; xx++) {
    let a = Math.atan2(xx - 7.5, -(yy - 7.5)); if (a < 0) a += Math.PI * 2;
    if (a / (Math.PI * 2) >= 1 - frac) ctx.fillRect(x + xx, y + yy, 1, 1);
  }
  ctx.globalAlpha = 1;
}
function slot(ctx, x, y) { rect(ctx, x - 2, y - 2, 20, 20, C.ink); rect(ctx, x - 1, y - 1, 18, 18, C.bronze); rect(ctx, x, y, 16, 16, C.navy); }

export function drawHud(ctx, pl, world, o = {}) {
  const pd = G.pd, st = pl.st, t = G.time, B = A.BALANCE;
  // vitals, top-left. The corners follow the edges of the view; the boss bar, banners and toasts stay centred.
  const E = edges(); ctx.save(); ctx.translate(E.l, 0);
  chip(ctx, 2, 2, 112, 24, 0.45);
  const hi = A.sprites.icon_heart, fi = A.sprites.icon_flame;
  if (hi) ctx.drawImage(img('icon_heart'), 4, 4); if (fi) ctx.drawImage(img('icon_flame'), 4, 15);
  const low = pl.hp / st.hp < 0.3 && Math.floor(t / 250) % 2 === 0;
  bar(ctx, 15, 4, pl.hp / st.hp, 'hp', low);
  bar(ctx, 15, 15, st.ember ? pl.ember / st.ember : 0, 'ember', (G.hudPulse > 0 && Math.floor(t / 100) % 2 === 0));
  text(ctx, 'LV ' + pd.level, 80, 6, { font: FONT5, color: C.glint, outline: C.ink });
  coinIcon(ctx, 80, 15); text(ctx, pd.coins, 90, 16, { font: FONT5, color: C.white, outline: C.ink });
  text(ctx, Math.ceil(pl.hp) + '/' + st.hp, 46, 4, { font: FONT5, color: C.white, outline: C.ink, align: 'center' });
  // quest line
  // quest tracker: up to two lines, 200 px wide, hidden while the area banner or a toast is up
  const q = o.questLine;
  if (q && !G.banner && !G.toasts.length) {
    const ls = wrap(q, 200); if (ls.length > 2) { ls[1] = fit(ls.slice(1).join(' '), 200); ls.length = 2; }
    chip(ctx, 2, 28, Math.max(...ls.map(l => measure(l))) + 12, 1 + ls.length * 10, 0.4); rect(ctx, 5, 32, 3, 3, C.gold);
    ls.forEach((l, i) => text(ctx, l, 10, 30 + i * 10, { color: C.white, outline: C.ink }));
  }
  ctx.restore();
  // skill + quick item, top-right
  const sx = E.r - 46, qx = E.r - 22, sy = 5;
  slot(ctx, sx, sy);
  if (pd.skill && A.SKILLS[pd.skill]) {
    const sk = A.SKILLS[pd.skill], cd = pl.cds[pd.skill] || 0;
    skillIcon(ctx, pd.skill, sx, sy);
    const need = (sk.params && sk.params.minEmber) || sk.cost;
    if (pl.ember < need) { ctx.globalAlpha = 0.6; rect(ctx, sx, sy, 16, 16, C.ink); ctx.globalAlpha = 1; }
    wipe(ctx, sx, sy, cd / sk.cooldownMs);
    if (cd <= 0 && pl.ember >= need && o.skillHint && Math.floor(t / 300) % 2 === 0) frame(ctx, sx - 2, sy - 2, 20, 20, C.glint);
    hot(sx - 3, sy - 3, 22, 22, () => pl.swapSkill());
  }
  slot(ctx, qx, sy);
  const qn = itemCount(pd.quick);
  if (pd.quick && A.ITEMS[pd.quick]) {
    if (!qn) ctx.globalAlpha = 0.35;
    itemIcon(ctx, pd.quick, qx, sy); ctx.globalAlpha = 1;
    wipe(ctx, qx, sy, pl.itemCd / B.potionCooldownMs);
    text(ctx, qn, qx + 16, sy + 11, { font: FONT5, color: qn ? C.white : C.red, outline: C.ink, align: 'right' });
    if (qn && pl.hp / st.hp < 0.5 && Math.floor(t / 250) % 2 === 0) frame(ctx, qx - 2, sy - 2, 20, 20, C.glint);
    hot(qx - 3, sy - 3, 22, 22, () => pl.useQuick(world));
  }
  if (!input.touchSeen) { text(ctx, 'K', sx + 8, sy + 20, { font: FONT5, color: C.pale, outline: C.ink, align: 'center' }); text(ctx, 'H', qx + 8, sy + 20, { font: FONT5, color: C.pale, outline: C.ink, align: 'center' }); }
  // XP strip along the bottom edge
  const need = B.xpForLevel(pd.level), xf = isFinite(need) ? pd.xp / need : 1;
  rect(ctx, -VX, H - 3, VW, 3, C.ink); rect(ctx, -VX, H - 2, VW, 2, C.navy);
  const xw = Math.round(VW * xf); if (xw > 0) { rect(ctx, -VX, H - 2, xw, 2, C.blueL); rect(ctx, -VX, H - 2, xw, 1, C.frost); }
  // boss bar
  const b = world.boss;
  if (b && (b.active || (b.dead && b.deadT < 1200))) {
    const bw = 200, bx = (W - bw) >> 1, by = H - 18;
    rect(ctx, bx - 3, by - 2, bw + 6, 10, C.ink); rect(ctx, bx - 2, by - 1, bw + 4, 8, C.bronze); rect(ctx, bx - 1, by, bw + 2, 6, C.ink);
    const f1 = Math.max(0, b.shownHp / b.maxHp), f2 = Math.max(0, b.hp / b.maxHp);
    rect(ctx, bx, by + 1, Math.round(bw * f1), 4, C.glint); rect(ctx, bx, by + 1, Math.round(bw * f2), 4, C.red); rect(ctx, bx, by + 1, Math.round(bw * f2), 1, C.pink); rect(ctx, bx, by + 4, Math.round(bw * f2), 1, C.redD);
    for (const ph of b.script.phases) if (ph.until > 0) rect(ctx, bx + Math.round(bw * ph.until), by, 1, 6, C.ink);
    text(ctx, b.name, W / 2, by - 12, { color: C.white, outline: C.ink, align: 'center' });
  }
  if (G.hudPulse > 0) G.hudPulse -= 16;
}

/** Area name banner. k = 0..1 progress of its life. */
export function drawBanner(ctx, title, sub, ms, total = 2600) {
  const w = Math.max(120, measure(title) + 36), x = (W - w) >> 1;
  const slide = ms < 200 ? Math.round((1 - ms / 200) * -30) : ms > total - 200 ? Math.round(((ms - (total - 200)) / 200) * -30) : 0;
  const y = 40 + slide, h = sub ? 30 : 20;
  panel(ctx, x, y, w, h);
  text(ctx, title, W / 2, y + 6, { color: C.glint, align: 'center' });
  if (sub) text(ctx, sub, W / 2, y + 17, { color: C.pale, align: 'center' });
}

export function drawToasts(ctx, dt) {
  let y = G.banner ? 76 : 44;
  for (const t of G.toasts) {
    t.t += dt;
    const w = measure(t.text) + 14 + (t.icon ? 18 : 0), x = (W - w) >> 1;
    chip(ctx, x, y, w, 15, 0.8);
    if (t.icon) itemIcon(ctx, t.icon, x + 4, y - 1);
    text(ctx, t.text, x + 7 + (t.icon ? 18 : 0), y + 4, { color: C.white });
    y += 17;
  }
  G.toasts = G.toasts.filter(t => t.t < 2600);
}

// ---------------------------------------------------------------- dialogue box
export const DLG = { x: 4, y: H - 62, w: W - 8, h: 58, textW: W - 8 - 62 };
/** Draw the dialogue box. shown = characters revealed so far, done = line fully shown. */
export function drawDialogue(ctx, line, lines, shown, done) {
  const d = DLG, narr = !line.who || line.who === 'Narrator';
  panel(ctx, d.x, d.y, d.w, d.h, 'paper');
  let tx = d.x + 12;
  if (!narr) {
    drawPortrait(ctx, line.who, d.x + 8, d.y + 9);
    tx = d.x + 54;
    const nm = line.name || line.who, nw = measure(nm) + 14;
    panel(ctx, d.x + 6, d.y - 11, Math.max(nw, 34), 17);
    text(ctx, nm, d.x + 6 + Math.max(nw, 34) / 2, d.y - 6, { color: C.glint, align: 'center' });
  }
  let left = shown;
  for (let i = 0; i < lines.length && i < 4; i++) {
    const n = Math.min(lines[i].length, Math.max(0, left));
    if (n > 0) text(ctx, lines[i], tx, d.y + (lines.length > 3 ? 9 : 13) + i * (lines.length > 3 ? 10 : 11), { color: narr ? '#4a1f24' : C.ink, max: n });
    left -= lines[i].length + 1;
  }
  if (done) {
    const ar = A.sprites.dialogue_arrow;
    if (ar) drawSprite(ctx, ar, 'idle', G.time, d.x + d.w - 16, d.y + d.h - 14);
    else if (Math.floor(G.time / 300) % 2) { rect(ctx, d.x + d.w - 16, d.y + d.h - 13, 7, 2, C.ink); rect(ctx, d.x + d.w - 15, d.y + d.h - 11, 5, 2, C.ink); rect(ctx, d.x + d.w - 13, d.y + d.h - 9, 1, 1, C.ink); }
  }
}
/** Wrap a script line for the dialogue box (narrator lines use the full width). */
export function wrapDialogue(line) { const narr = !line.who || line.who === 'Narrator'; return wrap(line.text, narr ? DLG.w - 26 : DLG.textW); }

// ---------------------------------------------------------------- list helpers for menus
/** A selectable row. Returns nothing; registers a tap region that selects (or confirms if already selected). */
export function row(ctx, x, y, w, label, o = {}) {
  const h = o.h || 13;
  if (o.sel) { rect(ctx, x, y, w, h, o.focus === false ? '#2f55b0' : C.blueL); rect(ctx, x, y, w, 1, C.frost); if (o.focus !== false && Math.floor(G.time / 350) % 2) rect(ctx, x + 2, y + ((h - 5) >> 1), 2, 5, C.glint); }
  let lx = x + 7;
  if (o.icon) { itemIcon(ctx, o.icon, x + 5, y + ((h - 16) >> 1)); lx += 17; }
  if (o.skill) { skillIcon(ctx, o.skill, x + 5, y + ((h - 16) >> 1)); lx += 19; }
  text(ctx, fit(label, w - (lx - x) - (o.right ? measure(String(o.right)) + 10 : 4)), lx, y + ((h - 7) >> 1), { color: o.dim ? (o.sel ? C.pale : C.haze) : (o.sel ? C.white : (o.color || C.white)) });
  if (o.right != null) text(ctx, String(o.right), x + w - 5, y + ((h - 7) >> 1), { color: o.sel && o.dim ? C.pale : (o.rightColor || (o.dim ? C.haze : C.glint)), align: 'right' });
  if (o.onTap) hot(x, y, w, Math.max(h, o.hit || 0), o.onTap);   // hit = taller tap area than the drawn row
}
/** Footer hint line that adapts to keyboard or touch. */
export function hint(ctx, kb, touch, y = H - 13) { text(ctx, input.touchSeen ? touch : kb, W / 2, y, { color: C.light, align: 'center' }); }
