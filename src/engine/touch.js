// SIX DROWNED BELLS engine - on-screen touch controls, drawn as pixel art in screen-buffer px (same density as the game).
// Sizes follow RESEARCH rule 19: attack >= 60 CSS px, others >= 48, gaps >= 8, controls in the letterbox bars where they exist.
import { view, disc, ring, bake, W, H, VW } from './gfx.js';
import { text, FONT5, FONT7, measure } from './font.js';

const ICONS = {
  attack: ['......##.', '.....##..', '....##...', '#..##....', '.###.....', '.##......', '#..#.....'],
  skill:  ['...#...', '..##...', '..###..', '.####..', '.##.##.', '##..##.', '##...##', '.##.##.', '..###..'],
  dash:   ['#..#..#..', '.#..#..#.', '..#..#..#', '.#..#..#.', '#..#..#..'],
  potion: ['.###.', '..#..', '.###.', '#####', '#.###', '#####', '.###.'],
  swap:   ['..#....', '.######', '..#....', '.......', '....#..', '######.', '....#..'],
  menu:   ['#######', '.......', '#######', '.......', '#######'],
};

let cache = { key: '', L: null };
/** Layout of the touch controls for the current view (cached). */
export function touchLayout() {
  const v = view, key = [v.sw, v.sh, v.scale, v.dpr, v.safe.l, v.safe.r, v.safe.b, v.safe.t].join(',');
  if (cache.key === key) return cache.L;
  const px = css => Math.ceil(css / v.cssPerPx);
  const A = Math.max(22, px(60)), o = Math.max(18, px(48)), gap = Math.max(3, px(8)), m = Math.max(4, px(10));
  const right = v.sw - v.safe.r - m, bottom = v.sh - v.safe.b - m;
  const ax = right - A / 2, ay = bottom - A / 2;
  const btn = (id, action, cx, cy, d, label) => ({ id, action, cx: Math.round(cx), cy: Math.round(cy), r: d / 2, label });
  const buttons = [
    btn('attack', 'attack', ax, ay, A, 'OK'),
    btn('dash', 'dash', ax - A / 2 - gap - o / 2, bottom - o / 2, o, 'BACK'),
    btn('skill', 'skill', right - o / 2, ay - A / 2 - gap - o / 2, o),
    btn('potion', 'potion', right - o - gap - o / 2 - (A - o) / 2, ay - A / 2 - gap - o / 2 + Math.round(o * 0.15), o),
    btn('swap', 'swap', right - o / 2, ay - A / 2 - gap - o - gap - o / 2, o),
    // without a wide bar on the right the menu button drops below the HUD slots instead of covering them
    btn('menu', 'menu', right - o / 2, (v.sw - v.gx - VW) < o + m + v.safe.r && v.gy < v.safe.t + o + m ? Math.max(v.safe.t + m, v.gy + 28) + o / 2 : v.safe.t + m + o / 2, o),
  ];
  const stickR = Math.max(16, px(46));
  const L = { buttons, stickR, knobR: Math.max(8, Math.round(stickR * 0.45)),
    hintX: v.safe.l + m + stickR + px(16), hintY: bottom - stickR - px(10) };
  cache = { key, L };
  return L;
}

/** UI mode shows OK and BACK only: no BACK where it does nothing, no OK where it would cover the dialogue text. */
function uiShows(b, o) {
  if (b.id === 'dash') return !o.noBack;
  return b.id === 'attack' && !(o.tapOnly && b.cx - b.r < view.ux + W && b.cy + b.r > view.gy && b.cy - b.r < view.gy + H);
}
/** Which button (if any) is under a screen-buffer point. In UI mode only OK / BACK exist. */
export function hitButton(L, sx, sy, uiMode, o = {}) {
  let best = null, bd = 1e9;
  for (const b of L.buttons) {
    if (uiMode && !uiShows(b, o)) continue;
    const d = Math.hypot(sx - b.cx, sy - b.cy);
    if (d <= b.r + 3 && d < bd) { best = b; bd = d; }
  }
  return best;
}

function icon(ctx, rows, cx, cy, color) {
  ctx.fillStyle = color;
  const w = rows[0].length, h = rows.length, x0 = Math.round(cx - w / 2), y0 = Math.round(cy - h / 2);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (rows[y][x] === '#') ctx.fillRect(x0 + x, y0 + y, 1, 1);
}

/**
 * Draw the controls. state: { input, uiMode, skillReady, hasSkill, potions, show }
 */
export function drawTouch(ctx, st) {
  const L = touchLayout(), inp = st.input;
  const ART = { attack: 'btn_attack', skill: 'btn_skill', dash: 'btn_dash', menu: 'btn_menu' };
  for (const b of L.buttons) {
    if (st.uiMode && !uiShows(b, inp)) continue;
    if (!st.uiMode && b.id === 'swap' && !st.canSwap) continue;
    const down = !!inp.pressedBtn[b.id];
    const dim = !st.uiMode && ((b.id === 'skill' && !st.hasSkill) || (b.id === 'potion' && !st.potions));
    // faint ring = the full touch target; the 32 px art disc sits in its centre when it fits
    ctx.globalAlpha = down ? 0.5 : 0.22; ring(ctx, b.cx, b.cy, b.r, b.r, down ? '#fff39a' : '#a6aec2');
    const sh = !st.uiMode && st.art && st.art[ART[b.id]];
    if (sh && b.r * 2 >= sh.w) {
      const fr = sh.anims[Object.keys(sh.anims)[0]].frames, img = bake(fr[down && fr.length > 1 ? 1 : 0], sh.pal);
      ctx.globalAlpha = dim ? 0.35 : down ? 1 : 0.85;
      ctx.drawImage(img, b.cx - (sh.w >> 1), b.cy - (sh.h >> 1));
      ctx.globalAlpha = 1; continue;
    }
    const r = Math.min(b.r, 16);
    ctx.globalAlpha = down ? 0.9 : dim ? 0.25 : 0.6;
    disc(ctx, b.cx, b.cy, r, r, down ? '#f7c42e' : '#2d2a45');
    ctx.globalAlpha = down ? 1 : dim ? 0.35 : 0.85;
    ring(ctx, b.cx, b.cy, r, r, down ? '#fff39a' : '#a6aec2');
    const col = down ? '#1a1528' : '#fdfbf0';
    if (st.uiMode) { const small = measure(b.label) > r * 2 - 4; text(ctx, b.label, b.cx + 1, b.cy - (small ? 2 : 3), { color: col, align: 'center', font: small ? FONT5 : FONT7 }); }
    else if (b.id === 'potion' && st.quickIcon) st.quickIcon(ctx, b.cx - 8, b.cy - 8);
    else icon(ctx, ICONS[b.id], b.cx, b.cy, col);
    ctx.globalAlpha = 1;
  }
  if (st.uiMode) return;
  const s = inp.stick;
  if (s.active) {
    ctx.globalAlpha = 0.35; disc(ctx, s.ox, s.oy, L.stickR, L.stickR, '#2d2a45');
    ctx.globalAlpha = 0.7; ring(ctx, s.ox, s.oy, L.stickR, L.stickR, '#a6aec2');
    ctx.globalAlpha = 0.85; disc(ctx, s.x, s.y, L.knobR, L.knobR, '#d5dde6'); ring(ctx, s.x, s.y, L.knobR, L.knobR, '#fdfbf0');
  } else {
    ctx.globalAlpha = 0.22; ring(ctx, L.hintX, L.hintY, L.stickR, L.stickR, '#a6aec2');
    ctx.globalAlpha = 0.3; disc(ctx, L.hintX, L.hintY, L.knobR, L.knobR, '#a6aec2');
  }
  ctx.globalAlpha = 1;
}

/** "Turn your phone" card for portrait phones. Draws into a small w x h buffer (see gfx.presentCard). */
export function drawRotateHint(ctx, w, h, t) {
  const cx = w >> 1, cy = h >> 1;
  ctx.fillStyle = '#1a1528'; ctx.fillRect(0, 0, w, h);
  const tilt = Math.floor(t / 700) % 2, pw = tilt ? 44 : 24, ph = tilt ? 24 : 44, py = cy - 34;
  ctx.fillStyle = '#f7c42e'; ctx.fillRect(cx - pw / 2, py - ph / 2, pw, ph);
  ctx.fillStyle = '#24337a'; ctx.fillRect(cx - pw / 2 + 2, py - ph / 2 + 2, pw - 4, ph - 4);
  ctx.fillStyle = '#f39038'; ctx.fillRect(cx - 2, py - 2, 4, 4);
  const lines = ['SIX DROWNED BELLS', 'Turn your phone', 'sideways to play.'];
  lines.forEach((s, i) => text(ctx, s, cx, cy + 6 + i * 12, { color: i ? '#fdfbf0' : '#f7c42e', align: 'center' }));
}
