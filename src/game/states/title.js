// SIX DROWNED BELLS - title screen: Continue, New, Settings (docs/DESIGN.md).
import { A } from '../assets.js';
import { G, loadGame, saveSettings } from '../game.js';
import { save } from '../../engine/save.js';
import { input } from '../../engine/input.js';
import { audio } from '../../engine/audio.js';
import { W, H, rect, bake, disc } from '../../engine/gfx.js';
import { text, wrap, measure, FONT5 } from '../../engine/font.js';
import { panel, row, hint, hot, beginHot, runTaps, C } from '../ui.js';
import { newGame, continueGame } from '../quest.js';
import { play } from './play.js';

export function title() {
  let t = 0, sel = 0, mode = 'main', confirmNew = false, busy = false, sSel = 0;
  const hasSave = () => !!loadGame();
  const items = () => (hasSave() ? ['Continue', 'New Game', 'Settings'] : ['New Game', 'Settings']);
  const choose = (label) => {
    if (busy) return;
    if (label === 'Continue') { busy = true; audio.sfx('menu_confirm'); continueGame(play, loadGame()).catch(e => { console.error(e); busy = false; }); }
    else if (label === 'New Game') {
      if (hasSave() && !confirmNew) { confirmNew = true; audio.sfx('menu_move'); return; }
      busy = true; audio.sfx('menu_confirm'); save.clear(); newGame(play).catch(e => { console.error(e); busy = false; });
    } else { mode = 'settings'; sSel = 0; audio.sfx('menu_confirm'); }
  };
  const toggle = (i) => { if (i === 0) G.settings.sound = !G.settings.sound; else if (i === 1) G.settings.shake = !G.settings.shake; else { mode = 'main'; } saveSettings(); audio.sfx('menu_confirm'); };
  return {
    name: 'title',
    enter() { audio.music('title'); },
    update(dt) {
      t += dt; runTaps(); if (G.top().name !== 'title' || busy) return;
      const n = mode === 'main' ? items().length : 3;
      if (mode === 'main') {
        if (input.repeat('up')) { sel = (sel + n - 1) % n; confirmNew = false; audio.sfx('menu_move'); }
        if (input.repeat('down')) { sel = (sel + 1) % n; confirmNew = false; audio.sfx('menu_move'); }
        if (sel >= n) sel = 0;
        if (input.confirm()) choose(items()[sel]);
      } else {
        if (input.cancel()) { mode = 'main'; audio.sfx('menu_cancel'); return; }
        if (input.repeat('up')) { sSel = (sSel + 2) % 3; audio.sfx('menu_move'); }
        if (input.repeat('down')) { sSel = (sSel + 1) % 3; audio.sfx('menu_move'); }
        if (input.confirm() || (sSel < 2 && (input.repeat('left') || input.repeat('right')))) toggle(sSel);
      }
    },
    draw(ctx) {
      beginHot();
      // night bay in flat bands, the drowned bells glowing under the water
      rect(ctx, 0, 0, W, H, C.ink);
      rect(ctx, 0, 0, W, 96, '#171d4a'); rect(ctx, 0, 60, W, 36, '#24337a'); rect(ctx, 0, 96, W, 144, '#0f3540'); rect(ctx, 0, 96, W, 2, '#1a6a70');
      for (let i = 0; i < 30; i++) { const x = (i * 131 + 17) % W, y = (i * 47 + 5) % 58; if ((Math.floor(t / 500) + i) % 5) rect(ctx, x, y, 1, 1, i % 3 ? C.pale : C.glint); }
      // terraced city silhouette with lit windows
      for (let i = 0; i < 14; i++) { const x = i * 30 - 6, h = 18 + ((i * 37) % 30), y = 96 - h; rect(ctx, x, y, 28, h, '#1a1528'); rect(ctx, x + 4, y - 5, 20, 5, '#1a1528'); for (let k = 0; k < 3; k++) if ((i + k) % 2) rect(ctx, x + 6 + k * 7, y + 6 + ((i + k) % 3) * 6, 2, 3, (Math.floor(t / 900) + i + k) % 7 ? C.gold : C.orange); }
      for (let i = 0; i < 6; i++) { const x = 46 + i * 62, y = 150 + ((i * 29) % 40), k = (Math.floor(t / 300) + i) % 4; ctx.globalAlpha = 0.25 + (k === 0 ? 0.2 : 0); disc(ctx, x, y, 9, 5, C.orange); ctx.globalAlpha = 0.8; rect(ctx, x - 3, y - 4, 6, 6, C.bronze); rect(ctx, x - 4, y + 1, 8, 2, C.bronzeD); rect(ctx, x - 1, y - 3, 1, 3, C.glint); ctx.globalAlpha = 1; }
      for (let i = 0; i < 24; i++) { const x = (i * 71 + Math.floor(t / 70) * (1 + i % 2)) % W, y = 100 + (i * 23) % 136; rect(ctx, x, y, 3 + (i % 3), 1, '#1a6a70'); }
      const logo = A.sprites.logo;
      const ly = 22 + Math.round(Math.sin(t / 700) * 1.5);
      if (logo) { const a = logo.anims[Object.keys(logo.anims)[0]]; ctx.drawImage(bake(a.frames[0], logo.pal), (W - logo.w) >> 1, ly); }
      else text(ctx, 'SIX DROWNED BELLS', W / 2, ly + 14, { color: C.gold, outline: C.ink, align: 'center' });
      text(ctx, 'A lantern, six drowned bells, and a long way down.', W / 2, ly + 48, { color: C.pale, outline: C.ink, align: 'center' });
      const y0 = 122;
      if (mode === 'main') {
        const it = items(); panel(ctx, 130, y0 - 8, 140, it.length * 21 + 11);
        it.forEach((s, i) => row(ctx, 138, y0 + i * 21, 124, s === 'New Game' && confirmNew ? 'Erase save? Again' : s, { sel: sel === i, h: 15, hit: 21, onTap: () => { if (sel !== i) { sel = i; confirmNew = false; } choose(s); } }));
      } else {
        panel(ctx, 110, y0 - 8, 180, 3 * 21 + 11);
        [['Sound', G.settings.sound ? 'On' : 'Off'], ['Screen shake', G.settings.shake ? 'On' : 'Off'], ['Back', '']].forEach((r, i) => row(ctx, 118, y0 + i * 21, 164, r[0], { sel: sSel === i, h: 15, hit: 21, right: r[1], onTap: () => { sSel = i; toggle(i); } }));
      }
      if (busy) text(ctx, 'Lighting the lamp...', W / 2, 200, { color: C.glint, outline: C.ink, align: 'center' });
      else hint(ctx, 'Arrows + Enter.   J swing, K skill, L dash, I menu.', 'Tap to choose.', H - 26);
      text(ctx, 'An original story. Sound starts on your first key or tap.', W / 2, H - 12, { color: C.light, align: 'center' });
    },
  };
}
