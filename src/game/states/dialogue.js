// EMBERWAKE - dialogue overlay: typewriter text (40 chars/s), tap or confirm to complete, then advance.
import { G } from '../game.js';
import { input } from '../../engine/input.js';
import { audio } from '../../engine/audio.js';
import { drawDialogue, wrapDialogue } from '../ui.js';
import { W, H } from '../../engine/gfx.js';

/** lines: [{ who, text, name? }]. onDone runs after the last line. opts: { dim } */
export function dialogue(lines, onDone, opts = {}) {
  let i = 0, shown = 0, wrapped = null, total = 0, acc = 0;
  const load = () => { wrapped = wrapDialogue(lines[i]); total = wrapped.join(' ').length; shown = 0; acc = 0; };
  const st = {
    name: 'dialogue', overlay: true, lines,
    enter() { if (!lines.length) { G.pop(); onDone && onDone(); return; } load(); },
    skip() { i = lines.length; G.pop(); onDone && onDone(); },
    update(dt) {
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
      if (opts.dim) { ctx.globalAlpha = opts.dim; ctx.fillStyle = '#1a1528'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
      if (i < lines.length) drawDialogue(ctx, lines[i], wrapped, shown, shown >= total);
    },
  };
  return G.push(st);
}
