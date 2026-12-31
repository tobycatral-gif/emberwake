// SIX DROWNED BELLS - dialogue overlay: typewriter text (40 chars/s), tap or confirm to complete, then advance.
import { G } from '../game.js';
import { input } from '../../engine/input.js';
import { audio } from '../../engine/audio.js';
import { drawDialogue, wrapDialogue, chip, C } from '../ui.js';
import { W, H, VX, VW, rect, edges } from '../../engine/gfx.js';
import { text, measure } from '../../engine/font.js';

const SKIP_MS = 900;
/** lines: [{ who, text, name? }]. onDone runs after the last line.
 *  opts: { dim, backdrop(ctx, t, i) draws a full scene instead of the world, onLine(i), skipAll: Esc or a long press ends every line } */
export function dialogue(lines, onDone, opts = {}) {
  let i = 0, shown = 0, wrapped = null, total = 0, acc = 0, t = 0, armed = false;
  const load = () => { wrapped = wrapDialogue(lines[i]); total = wrapped.join(' ').length; shown = 0; acc = 0; if (opts.onLine) opts.onLine(i); };
  const st = {
    name: 'dialogue', overlay: true, lines, get index() { return i; },
    enter() { if (!lines.length) { G.pop(); onDone && onDone(); return; } load(); },
    skip() { i = lines.length; G.pop(); onDone && onDone(); },
    update(dt) {
      t += dt;
      if (opts.skipAll) {
        if (!input.holdMs) armed = true;           // a press that began before this scene does not count
        if (input.pressed('cancel') || (armed && input.holdMs >= SKIP_MS)) { audio.sfx('menu_cancel'); st.skip(); return; }
      }
      if (shown < total) {
        acc += dt * 40 / 1000; const n = Math.floor(acc); if (n) { acc -= n; shown = Math.min(total, shown + n); if (shown % 3 === 0) audio.sfx('text'); }
      }
      const go = input.confirm() || input.taps.length > 0 || input.pressed('skill');
      if (go) {
        if (shown < total) shown = total;
        else { i++; if (i >= lines.length) { audio.sfx('menu_confirm'); G.pop(); onDone && onDone(); } else { audio.sfx('menu_move'); load(); } }
      }
    },
    draw(ctx) {
      if (opts.backdrop) opts.backdrop(ctx, t, Math.min(i, lines.length - 1));
      if (opts.dim) { ctx.globalAlpha = opts.dim; ctx.fillStyle = '#1a1528'; ctx.fillRect(-VX, 0, VW, H); ctx.globalAlpha = 1; }
      if (i < lines.length) drawDialogue(ctx, lines[i], wrapped, shown, shown >= total);
      if (opts.skipAll) drawSkip(ctx, armed ? Math.min(1, Math.max(0, input.holdMs - 200) / (SKIP_MS - 200)) : 0);
    },
  };
  return G.push(st);
}
/** Small corner prompt; its bar fills during a long press. */
function drawSkip(ctx, k) {
  const s = input.touchSeen ? 'Hold: skip all' : 'Esc: skip all', w = measure(s) + 12, x = edges().r - w - 6;
  chip(ctx, x, 6, w, 15, 0.7); text(ctx, s, x + 6, 10, { color: k > 0 ? C.glint : C.pale });
  if (k > 0) rect(ctx, x + 2, 18, Math.round((w - 4) * k), 2, C.gold);
}
