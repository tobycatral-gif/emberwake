// EMBERWAKE - ending and credits (after the sixth bell).
import { A } from '../assets.js';
import { G } from '../game.js';
import { input } from '../../engine/input.js';
import { audio } from '../../engine/audio.js';
import { W, H, rect } from '../../engine/gfx.js';
import { text, wrap } from '../../engine/font.js';
import { C } from '../ui.js';
import { dialogue } from './dialogue.js';

const CREDITS = ['EMBERWAKE', '', 'Story and script', 'Art direction and pixel art', 'Game design and balance', 'Engine and level design', 'Music and sound', '', 'Made by a small studio of AI agents', 'for one very patient director.', '', 'Thank you for playing.'];
export function ending() {
  let t = 0, phase = 0;
  const st = G.push({
    name: 'ending', overlay: false,
    enter() { audio.music('victory'); },
    skip() { G.toTitle(); },
    update(dt) {
      t += dt;
      if (phase === 0 && t > 600) { phase = 1; dialogue(A.ENDING.map(l => ({ ...l })), () => { phase = 2; t = 0; }); }
      else if (phase === 2 && (t > 26000 || (t > 1500 && (input.confirm() || input.taps.length)))) G.toTitle();
    },
    draw(ctx) {
      rect(ctx, 0, 0, W, H, C.ink);
      for (let i = 0; i < 40; i++) { const x = (i * 97) % W, y = (i * 53 + Math.floor(t / 60) * (1 + i % 3)) % H; rect(ctx, x, H - y, 1, 1, i % 4 ? C.bronze : C.gold); }
      if (phase < 2) return;
      const note = wrap(A.CREDITS_NOTE || '', 300), lines = CREDITS.concat([''], note), y0 = H - Math.floor(t / 45);
      lines.forEach((l, i) => { const y = y0 + i * 14; if (y > -10 && y < H) text(ctx, l, W / 2, y, { color: i === 0 ? C.gold : (i % 2 ? C.white : C.pale), align: 'center' }); });
      if (y0 + lines.length * 14 < 60) text(ctx, 'The end.', W / 2, H / 2, { color: C.glint, align: 'center' });
    },
  });
  return st;
}
