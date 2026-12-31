// SIX DROWNED BELLS - full-screen cards: chapter title, "to be continued", simple notices.
import { G } from '../game.js';
import { input } from '../../engine/input.js';
import { audio } from '../../engine/audio.js';
import { W, H, VX, VW, cover, rect } from '../../engine/gfx.js';
import { text, wrap, FONT5 } from '../../engine/font.js';
import { panel, C } from '../ui.js';

/** o: { kicker, title, sub, body, onDone, bell, minMs } */
export function card(o) {
  let t = 0;
  return G.push({
    name: 'card', overlay: false,
    enter() { if (o.bell) audio.sfx('bell'); },
    skip() { G.pop(); o.onDone && o.onDone(); },
    update(dt) { t += dt; if (t > (o.minMs || 700) && (input.confirm() || input.taps.length)) { audio.sfx('menu_confirm'); G.pop(); o.onDone && o.onDone(); } },
    draw(ctx) {
      cover(ctx, C.ink);
      // drifting embers
      for (let i = 0; i < 26; i++) { const x = (i * 67 + Math.floor(t / 40) * (1 + i % 3)) % VW - VX, y = H - ((i * 41 + Math.floor(t / 30) * (1 + i % 2)) % H); rect(ctx, x, y, 1 + (i % 2), 1, i % 3 ? C.bronze : C.orange); }
      const body = o.body ? wrap(o.body, 300) : [];
      const h = 58 + body.length * 11 + (o.sub ? 12 : 0), y = ((H - h) >> 1) - 6;
      panel(ctx, 40, y, W - 80, h);
      if (o.kicker) text(ctx, o.kicker, W / 2, y + 12, { font: FONT5, color: C.frost, align: 'center' });
      rect(ctx, W / 2 - 60, y + 21, 120, 1, C.bronze);
      text(ctx, o.title, W / 2, y + 27, { color: C.glint, align: 'center' });
      if (o.sub) text(ctx, o.sub, W / 2, y + 40, { color: C.pale, align: 'center' });
      body.forEach((l, i) => text(ctx, l, W / 2, y + 42 + (o.sub ? 12 : 0) + i * 11, { color: C.white, align: 'center' }));
      if (t > (o.minMs || 700) && Math.floor(t / 400) % 2) text(ctx, input.touchSeen ? 'Tap to continue' : 'Press Enter', W / 2, y + h + 8, { color: C.light, align: 'center' });
    },
  });
}
