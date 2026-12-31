// SIX DROWNED BELLS - ending and credits (after the sixth bell).
import { A, sprite } from '../assets.js';
import { G } from '../game.js';
import { input } from '../../engine/input.js';
import { audio } from '../../engine/audio.js';
import { W, H, rect, bake } from '../../engine/gfx.js';
import { text, wrap } from '../../engine/font.js';
import { C, panel } from '../ui.js';
import { dialogue } from './dialogue.js';
import { salternScene } from './scenes.js';

const FADE = 700;
/** The ENDING lines over Saltern (Esc or a long press skips them all), then one credits screen that waits for a press. */
export function ending() {
  let t = 0, phase = 0, dlg = null;
  const s = { t: 0, i: 0, prev: 0, since: 0 };
  const line = i => { s.prev = s.i; s.i = i; s.since = 0; };
  const tick = dt => { t += dt; s.t += dt; s.since += dt; };
  const st = {
    name: 'ending', overlay: false, idleTick: tick,
    enter() { G.toasts = []; audio.music('ending'); },
    skip() { G.toTitle(); },
    update(dt) {
      tick(dt);
      if (phase === 0 && t > FADE) { phase = 1; dlg = dialogue(A.ENDING.map(l => ({ ...l })), () => { phase = 2; t = 0; line(-1); }, { skipAll: true, onLine: i => { if (i) line(i); } }); }
      else if (phase === 2 && t > 900 && (input.confirm() || input.pressed('cancel') || input.pressed('dash') || input.taps.length)) { audio.sfx('menu_confirm'); G.toTitle(); }
    },
    draw(ctx) {
      salternScene(ctx, s, phase === 1 && dlg ? (dlg.lines[s.i] || {}).who : null);
      if (phase === 0) { ctx.globalAlpha = Math.round((1 - Math.min(1, t / FADE)) * 5) / 5; rect(ctx, 0, 0, W, H, C.ink); ctx.globalAlpha = 1; }
      if (phase === 2) credits(ctx, t);
    },
  };
  return G.push(st);
}

function credits(ctx, t) {
  ctx.globalAlpha = 0.45; rect(ctx, 0, 0, W, H, C.ink); ctx.globalAlpha = 1;
  panel(ctx, 50, 26, W - 100, 160);
  const logo = A.sprites.logo && sprite('logo');
  if (logo) ctx.drawImage(bake(logo.anims[Object.keys(logo.anims)[0]].frames[0], logo.pal), (W - logo.w) >> 1, 38);
  else text(ctx, 'SIX DROWNED BELLS', W / 2, 40, { color: C.gold, align: 'center' });
  let y = 38 + Math.max(24, logo ? logo.h : 24) + 8;
  const put = (s, color, gap = 12) => { text(ctx, s, W / 2, y, { color, align: 'center' }); y += gap; };
  rect(ctx, W / 2 - 60, y - 4, 120, 1, C.bronze); y += 4;
  put('Story, art, design, code and music', C.frost); put('by a small studio of AI agents,', C.white); put('for one very patient director.', C.white, 19);
  for (const l of wrap(A.CREDITS_NOTE || '', 250)) put(l, C.pale, 11);
  y += 8; put('Thank you for playing.', C.glint);
  if (t > 900) text(ctx, input.touchSeen ? 'Tap: back to the title' : 'Enter: back to the title', W / 2, H - 34, { color: Math.floor(t / 500) % 2 ? C.glint : C.white, outline: C.ink, align: 'center' });
}
