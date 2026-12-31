// SIX DROWNED BELLS engine - graphics: palette baking, sprite drawing, pixel primitives, 9-slice, camera, display.
// Everything is drawn at 1 game pixel into a buffer 240 high and 400 to 520 wide, presented at a whole-number device-pixel scale.
// W is the width menus, dialogue and the HUD centre are laid out in; VW is the width of the world on screen (wide phones see more);
// VX is the margin on each side of the W column. States draw in column space (x from -VX to W + VX); the world draws in view space.

export const W = 400, H = 240, TILE = 16, VMAX = 520;
export let VW = W, VX = 0;

export const buf = document.createElement('canvas');
buf.width = W; buf.height = H;
export const g = buf.getContext('2d');
g.imageSmoothingEnabled = false;

// ---------------------------------------------------------------- palette + baking
const rgbCache = new Map();
export function hexRgb(hex) {
  let c = rgbCache.get(hex);
  if (!c) { const n = parseInt(hex.slice(1), 16); c = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; rgbCache.set(hex, c); }
  return c;
}

let defaultPal = { '.': null };
export function setPalette(p) { defaultPal = p; }
export function pal(k) { return defaultPal[k] || '#ff00ff'; }

const resolved = new WeakMap();
/** A frame is a grid (array of row strings) or { base, patch:[[x,y,"frag"],...] }. Returns the grid. */
export function resolveFrame(f) {
  if (Array.isArray(f)) return f;
  let r = resolved.get(f);
  if (r) return r;
  const rows = resolveFrame(f.base).map(s => s.split(''));
  for (const [x, y, frag] of (f.patch || [])) {
    if (!rows[y]) continue;
    for (let i = 0; i < frag.length; i++) if (x + i >= 0 && x + i < rows[y].length) rows[y][x + i] = frag[i];
  }
  r = rows.map(a => a.join(''));
  resolved.set(f, r);
  return r;
}

const bakeCache = new WeakMap();   // grid array -> { variant: canvas }
/**
 * Bake a palette-indexed grid to a canvas (cached).
 * variant: 'n' normal, 'f' mirrored, 'w' white flash, 'fw' mirrored white, 'k' dark silhouette, 'fk'.
 */
export function bake(frame, palette, variant = 'n') {
  const grid = resolveFrame(frame);
  let set = bakeCache.get(grid);
  if (!set) { set = {}; bakeCache.set(grid, set); }
  if (set[variant]) return set[variant];
  const p = palette || defaultPal;
  const h = grid.length, w = grid[0] ? grid[0].length : 1;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  const img = x.createImageData(w, h); const d = img.data;
  const flip = variant[0] === 'f';
  const white = variant.endsWith('w'), dark = variant.endsWith('k');
  for (let yy = 0; yy < h; yy++) {
    const row = grid[yy];
    for (let xx = 0; xx < w; xx++) {
      const hex = p[row[flip ? w - 1 - xx : xx]];
      if (!hex) continue;
      const i = (yy * w + xx) * 4;
      if (white) { d[i] = 253; d[i + 1] = 251; d[i + 2] = 240; }
      else if (dark) { d[i] = 26; d[i + 1] = 21; d[i + 2] = 40; }
      else { const rgb = hexRgb(hex); d[i] = rgb[0]; d[i + 1] = rgb[1]; d[i + 2] = rgb[2]; }
      d[i + 3] = 255;
    }
  }
  x.putImageData(img, 0, 0);
  set[variant] = c;
  return c;
}

/** Frame index of an anim at time t (ms). Non-looping anims hold their last frame. */
export function animIndex(anim, t) {
  const n = anim.frames.length;
  if (n <= 1) return 0;
  const i = Math.floor(t / (anim.ms || 150));
  return anim.loop === false ? Math.min(n - 1, i) : ((i % n) + n) % n;
}
export function animDone(anim, t) { return t >= (anim.ms || 150) * anim.frames.length; }

/** Resolve an anim on a sheet. "x_left" falls back to mirrored "x_right". Returns { anim, flip } or null. */
export function getAnim(sheet, name) {
  const a = sheet.anims;
  if (a[name]) return { anim: a[name], flip: false };
  if (name.endsWith('_left')) { const r = a[name.slice(0, -5) + '_right']; if (r) return { anim: r, flip: true }; }
  return null;
}

/**
 * Draw one sprite frame with its anchor at (x, y) (whole pixels).
 * opts: { flip, flash, dark, alpha }
 */
export function drawSprite(ctx, sheet, animName, t, x, y, opts) {
  let r = getAnim(sheet, animName);
  if (!r) { const k = Object.keys(sheet.anims)[0]; r = { anim: sheet.anims[k], flip: false }; }
  const o = opts || {};
  const flip = !!o.flip !== r.flip;
  const idx = o.frame != null ? Math.min(o.frame, r.anim.frames.length - 1) : animIndex(r.anim, t);
  const img = bake(r.anim.frames[idx], sheet.pal, (flip ? 'f' : '') + (o.flash ? 'w' : o.dark ? 'k' : flip ? '' : 'n'));
  const dx = Math.round(x) - (flip ? sheet.w - sheet.ax : sheet.ax), dy = Math.round(y) - sheet.ay;
  if (o.alpha != null && o.alpha < 1) { ctx.globalAlpha = o.alpha; ctx.drawImage(img, dx, dy); ctx.globalAlpha = 1; }
  else ctx.drawImage(img, dx, dy);
}

// ---------------------------------------------------------------- pixel primitives (no anti-aliasing)
/** Cover the whole view (all of VW) from column space. */
export function cover(ctx, color) { ctx.fillStyle = color; ctx.fillRect(-VX, 0, VW, H); }
/** Left and right edges of the view in column px, inside the phone's notch area. */
export function edges() { return { l: -VX + Math.max(0, view.safe.l - view.gx), r: W + VX - Math.max(0, view.safe.r - (view.sw - view.gx - VW)) }; }
export function rect(ctx, x, y, w, h, color) { ctx.fillStyle = color; ctx.fillRect(x | 0, y | 0, w | 0, h | 0); }
export function frame(ctx, x, y, w, h, color) {
  ctx.fillStyle = color; x |= 0; y |= 0; w |= 0; h |= 0;
  ctx.fillRect(x, y, w, 1); ctx.fillRect(x, y + h - 1, w, 1); ctx.fillRect(x, y + 1, 1, h - 2); ctx.fillRect(x + w - 1, y + 1, 1, h - 2);
}
/** Filled circle/ellipse from horizontal spans. */
export function disc(ctx, cx, cy, rx, ry, color) {
  if (ry == null) ry = rx;
  ctx.fillStyle = color; cx = Math.round(cx); cy = Math.round(cy);
  for (let y = -Math.floor(ry); y <= ry; y++) {
    const hw = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + 0.01))) + 0.5);
    ctx.fillRect(cx - hw, cy + y, hw * 2 + 1, 1);
  }
}
/** 1px circle/ellipse outline. */
export function ring(ctx, cx, cy, rx, ry, color, thick = 1) {
  if (ry == null) ry = rx;
  ctx.fillStyle = color; cx = Math.round(cx); cy = Math.round(cy);
  const steps = Math.max(12, Math.ceil(Math.max(rx, ry) * 6.4));
  let px = null, py = null;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const x = Math.round(cx + Math.cos(a) * rx), y = Math.round(cy + Math.sin(a) * ry);
    if (x !== px || y !== py) ctx.fillRect(x, y, thick, thick);
    px = x; py = y;
  }
}
export function line(ctx, x0, y0, x1, y1, color, thick = 1) {
  ctx.fillStyle = color;
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx - dy, n = 0;
  while (n++ < 2000) {
    ctx.fillRect(x0, y0, thick, thick);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 > -dy) { err -= dy; x0 += sx; }
    if (e2 < dx) { err += dx; y0 += sy; }
  }
}
/** Filled convex polygon by scanlines. pts = [[x,y],...] */
export function poly(ctx, pts, color) {
  ctx.fillStyle = color;
  let minY = Infinity, maxY = -Infinity;
  for (const p of pts) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
  minY = Math.ceil(minY); maxY = Math.floor(maxY);
  for (let y = minY; y <= maxY; y++) {
    let a = Infinity, b = -Infinity;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      if ((p[1] <= y && q[1] >= y) || (q[1] <= y && p[1] >= y)) {
        const t = q[1] === p[1] ? 0 : (y - p[1]) / (q[1] - p[1]);
        const x = p[0] + (q[0] - p[0]) * t;
        a = Math.min(a, x); b = Math.max(b, x);
        if (q[1] === p[1]) { a = Math.min(a, q[0]); b = Math.max(b, q[0]); }
      }
    }
    if (b >= a) ctx.fillRect(Math.round(a), y, Math.round(b) - Math.round(a) + 1, 1);
  }
}

const shadowCache = {};
/** Flat ground shadow ellipse centred at (x, y). */
export function shadow(ctx, x, y, w = 12, h = 4) {
  const key = w + 'x' + h;
  let c = shadowCache[key];
  if (!c) {
    c = document.createElement('canvas'); c.width = w + 2; c.height = h + 2;
    const x2 = c.getContext('2d');
    disc(x2, (w + 2) >> 1, (h + 2) >> 1, w / 2, h / 2, '#1a1528');
    shadowCache[key] = c;
  }
  ctx.globalAlpha = 0.32;
  ctx.drawImage(c, Math.round(x) - ((w + 2) >> 1), Math.round(y) - ((h + 2) >> 1));
  ctx.globalAlpha = 1;
}

/** 9-slice a baked image: corners fixed, edges and centre tiled (never stretched). b = border px. */
export function nine(ctx, img, x, y, w, h, b) {
  x |= 0; y |= 0; w |= 0; h |= 0;
  const iw = img.width, ih = img.height, cw = iw - 2 * b, ch = ih - 2 * b;
  const tile = (sx, sy, sw, sh, dx, dy, dw, dh) => {
    for (let yy = 0; yy < dh; yy += sh) for (let xx = 0; xx < dw; xx += sw) {
      const pw = Math.min(sw, dw - xx), ph = Math.min(sh, dh - yy);
      ctx.drawImage(img, sx, sy, pw, ph, dx + xx, dy + yy, pw, ph);
    }
  };
  tile(b, b, cw, ch, x + b, y + b, w - 2 * b, h - 2 * b);
  tile(b, 0, cw, b, x + b, y, w - 2 * b, b); tile(b, ih - b, cw, b, x + b, y + h - b, w - 2 * b, b);
  tile(0, b, b, ch, x, y + b, b, h - 2 * b); tile(iw - b, b, b, ch, x + w - b, y + b, b, h - 2 * b);
  ctx.drawImage(img, 0, 0, b, b, x, y, b, b); ctx.drawImage(img, iw - b, 0, b, b, x + w - b, y, b, b);
  ctx.drawImage(img, 0, ih - b, b, b, x, y + h - b, b, b); ctx.drawImage(img, iw - b, ih - b, b, b, x + w - b, y + h - b, b, b);
}

// ---------------------------------------------------------------- camera
export const cam = { x: 0, y: 0, rx: 0, ry: 0, shakeMs: 0, shakePx: 0, sx: 0, sy: 0 };
/** Centre the camera on (x,y) clamped to the map; rounds to whole pixels (rx, ry). */
export function camFollow(x, y, mapW, mapH, snap) {
  let tx = x - VW / 2, ty = y - H / 2;
  tx = mapW <= VW ? (mapW - VW) / 2 : Math.max(0, Math.min(mapW - VW, tx));
  ty = mapH <= H ? (mapH - H) / 2 : Math.max(0, Math.min(mapH - H, ty));
  if (snap) { cam.x = tx; cam.y = ty; } else { cam.x += (tx - cam.x) * 0.18; cam.y += (ty - cam.y) * 0.18; }
  if (Math.abs(tx - cam.x) < 0.05) cam.x = tx;
  if (Math.abs(ty - cam.y) < 0.05) cam.y = ty;
  cam.rx = Math.round(cam.x) + cam.sx; cam.ry = Math.round(cam.y) + cam.sy;
}
/** Screen shake in whole pixels; never stacks (the stronger one wins). */
export function shake(px, ms) { if (px >= cam.shakePx || cam.shakeMs <= 0) { cam.shakePx = px; cam.shakeMs = ms; } }
export function camTick(dt, enabled) {
  if (cam.shakeMs > 0) {
    cam.shakeMs -= dt;
    if (enabled && cam.shakeMs > 0) {
      cam.sx = Math.round((Math.random() * 2 - 1) * cam.shakePx); cam.sy = Math.round((Math.random() * 2 - 1) * cam.shakePx);
    } else { cam.sx = cam.sy = 0; }
    if (cam.shakeMs <= 0) { cam.shakePx = 0; cam.sx = cam.sy = 0; }
  }
}

// ---------------------------------------------------------------- display (integer device-pixel scaling)
export const view = { scale: 1, dpr: 1, ox: 0, oy: 0, gx: 0, gy: 0, ux: 0, sw: W, sh: H, devW: W, devH: H, cssPerPx: 1,
  safe: { l: 0, r: 0, t: 0, b: 0 }, portrait: false };
let canvas = null, out = null, dctx = null;
export const screen = document.createElement('canvas');   // full-viewport buffer in game-pixel units (game + letterbox)
export const sg = screen.getContext('2d');

export function setupDisplay(cv) {
  // #game spans the window and takes the input; it is never painted. The picture is a small canvas on top of it, one canvas
  // pixel per game pixel, that the browser scales by a whole number of device pixels. Painting millions of upscaled pixels
  // by hand every frame cost about 10 ms on a 3x phone screen.
  canvas = cv; out = document.createElement('canvas'); out.id = 'view'; cv.after(out);
  out.style.cssText = 'position:absolute;display:block;pointer-events:none;image-rendering:crisp-edges;image-rendering:pixelated';
  dctx = out.getContext('2d', { alpha: false });
  resize();
  addEventListener('resize', resize);
  addEventListener('orientationchange', () => setTimeout(resize, 120));
  if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);
}
/** Size the visible canvas to w x h game px, drawn k device px per game px with its corner at device px (x, y). */
let placed = '', behind = '';
function backdrop(c) { if (c !== behind) { behind = c; canvas.style.background = c; } }
function place(w, h, k, x, y) {
  const key = [w, h, k, x, y, view.dpr].join(); if (key === placed) return; placed = key;
  out.width = w; out.height = h; const st = out.style, d = view.dpr;
  st.left = x / d + 'px'; st.top = y / d + 'px'; st.width = w * k / d + 'px'; st.height = h * k / d + 'px';
}
export function resize() {
  const dpr = window.devicePixelRatio || 1;
  const cw = window.innerWidth, chh = window.innerHeight;
  const devW = Math.max(1, Math.round(cw * dpr)), devH = Math.max(1, Math.round(chh * dpr));
  const scale = Math.max(1, Math.floor(Math.min(devW / W, devH / H)));
  canvas.width = devW; canvas.height = devH;
  canvas.style.width = (devW / dpr) + 'px'; canvas.style.height = (devH / dpr) + 'px';
  // give spare width at the sides to the world, an even number of px so the column stays centred
  const vw = Math.max(W, Math.min(VMAX, Math.floor(devW / scale))) & ~1;
  if (vw !== VW) { VW = vw; VX = (vw - W) / 2; buf.width = vw; g.imageSmoothingEnabled = false; }
  const ox = Math.max(0, Math.floor((devW - VW * scale) / 2)), oy = Math.max(0, Math.floor((devH - H * scale) / 2));
  const gx = Math.ceil(ox / scale), gy = Math.ceil(oy / scale);
  const sw = gx + VW + Math.ceil((devW - ox - VW * scale) / scale), sh = gy + H + Math.ceil((devH - oy - H * scale) / scale);
  screen.width = Math.max(VW, sw); screen.height = Math.max(H, sh);
  sg.imageSmoothingEnabled = false;
  Object.assign(view, { scale, dpr, ox, oy, gx, gy, ux: gx + VX, sw: screen.width, sh: screen.height, devW, devH, cssPerPx: scale / dpr,
    portrait: chh > cw });
  const s = document.getElementById('safe');
  if (s) {
    const cs = getComputedStyle(s), f = v => Math.ceil((parseFloat(v) || 0) * dpr / scale);
    view.safe = { l: f(cs.paddingLeft), r: f(cs.paddingRight), t: f(cs.paddingTop), b: f(cs.paddingBottom) };
  }
}
/** Client (CSS px) -> screen-buffer px (sx, sy) and column px (gx, gy; the world view spans gx -VX to W + VX). */
export function clientToScreen(cx, cy) {
  const dx = cx * view.dpr, dy = cy * view.dpr;
  const sx = (dx - (view.ox - view.gx * view.scale)) / view.scale, sy = (dy - (view.oy - view.gy * view.scale)) / view.scale;
  return { sx, sy, gx: sx - view.ux, gy: sy - view.gy };
}
/** Copy the game buffer into the screen buffer, let `overlay(sg, view)` draw letterbox UI, then scale to the display. */
export function present(overlay) {
  sg.fillStyle = '#000'; sg.fillRect(0, 0, screen.width, screen.height);
  sg.drawImage(buf, view.gx, view.gy);
  if (overlay) overlay(sg, view);
  backdrop('#000'); place(screen.width, screen.height, view.scale, view.ox - view.gx * view.scale, view.oy - view.gy * view.scale);
  dctx.drawImage(screen, 0, 0);
}

// ---------------------------------------------------------------- 90-degree rotations (pixel exact, used for slash arcs)
const rotCache = new WeakMap();
/** Rotate a grid by quarter turns clockwise (1 = right->down, 2 = 180, 3 = right->up). Cached. */
export function rotGrid(frame, q) {
  const grid = resolveFrame(frame);
  if (!q) return grid;
  let set = rotCache.get(grid); if (!set) { set = {}; rotCache.set(grid, set); }
  if (set[q]) return set[q];
  const h = grid.length, w = grid[0].length; let out = [];
  if (q === 2) out = grid.slice().reverse().map(r => r.split('').reverse().join(''));
  else for (let y = 0; y < w; y++) { let s = ''; for (let x = 0; x < h; x++) s += q === 1 ? grid[h - 1 - x][y] : grid[x][w - 1 - y]; out.push(s); }
  set[q] = out; return out;
}
/** Draw a right-facing fx sheet pointing in a facing ('right','left','down','up') with its anchor at (x,y). */
export function drawDir(ctx, sheet, animName, t, x, y, dir, alpha) {
  const a = sheet.anims[animName] || sheet.anims[Object.keys(sheet.anims)[0]];
  const f = a.frames[animIndex(a, t)];
  x = Math.round(x); y = Math.round(y);
  let img, dx, dy;
  if (dir === 'left') { img = bake(f, sheet.pal, 'f'); dx = x - (sheet.w - sheet.ax); dy = y - sheet.ay; }
  else if (dir === 'down') { img = bake(rotGrid(f, 1), sheet.pal); dx = x - (sheet.h - sheet.ay); dy = y - sheet.ax; }
  else if (dir === 'up') { img = bake(rotGrid(f, 3), sheet.pal); dx = x - sheet.ay; dy = y - (sheet.w - sheet.ax); }
  else { img = bake(f, sheet.pal); dx = x - sheet.ax; dy = y - sheet.ay; }
  if (alpha != null && alpha < 1) { ctx.globalAlpha = alpha; ctx.drawImage(img, dx, dy); ctx.globalAlpha = 1; } else ctx.drawImage(img, dx, dy);
}

/** Full-screen card drawn at its own whole-number scale (used for the "turn your phone" hint, where the 400x240 view would be tiny).
 *  draw(ctx, w, h) paints a w x h buffer that is centred on a cleared display. */
export function presentCard(w, h, draw) {
  const k = Math.max(1, Math.floor(Math.min(view.devW / w, view.devH / h)));
  backdrop('#1a1528'); place(w, h, k, Math.floor((view.devW - w * k) / 2), Math.floor((view.devH - h * k) / 2));
  dctx.imageSmoothingEnabled = false; draw(dctx, w, h);
}
