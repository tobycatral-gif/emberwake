// SIX DROWNED BELLS - title screen: Continue, New, Settings (docs/DESIGN.md).
import { A } from '../assets.js';
import { G, loadGame, saveSettings } from '../game.js';
import { save } from '../../engine/save.js';
import { input } from '../../engine/input.js';
import { audio } from '../../engine/audio.js';
import { W, H, bake } from '../../engine/gfx.js';
import { text, measure } from '../../engine/font.js';
import { panel, chip, row, beginHot, runTaps, C } from '../ui.js';
import { newGame, continueGame } from '../quest.js';
import { play } from './play.js';
import { titleScene } from './scenes.js';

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
      titleScene(ctx, t);
      const logo = A.sprites.logo, ly = 7 + Math.round(Math.sin(t / 900));
      if (logo) { const a = logo.anims[Object.keys(logo.anims)[0]]; ctx.drawImage(bake(a.frames[0], logo.pal), (W - logo.w) >> 1, ly); }
      else text(ctx, 'SIX DROWNED BELLS', W / 2, ly + 14, { color: C.gold, outline: C.ink, align: 'center' });
      const tag = 'A lantern, six drowned bells, and a long way down.', tw = measure(tag) + 12;
      chip(ctx, (W - tw) >> 1, 66, tw, 13, 0.6); text(ctx, tag, W / 2, 69, { color: C.white, align: 'center' });
      const y0 = 122;
      if (mode === 'main') {
        const it = items(); panel(ctx, 24, y0 - 8, 140, it.length * 21 + 11);
        it.forEach((s, i) => row(ctx, 32, y0 + i * 21, 124, s === 'New Game' && confirmNew ? 'Erase save? Again' : s, { sel: sel === i, h: 15, hit: 21, onTap: () => { if (sel !== i) { sel = i; confirmNew = false; } choose(s); } }));
      } else {
        panel(ctx, 14, y0 - 8, 180, 3 * 21 + 11);
        [['Sound', G.settings.sound ? 'On' : 'Off'], ['Screen shake', G.settings.shake ? 'On' : 'Off'], ['Back', '']].forEach((r, i) => row(ctx, 22, y0 + i * 21, 164, r[0], { sel: sSel === i, h: 15, hit: 21, right: r[1], onTap: () => { sSel = i; toggle(i); } }));
      }
      const tip = busy ? ['Lighting the lamp...'] : input.touchSeen ? ['Tap to choose.'] : ['Arrows + Enter to choose.', 'J swing, K skill, L dash, I menu.'];
      chip(ctx, 24, 197, Math.max(...tip.map(l => measure(l))) + 12, 4 + tip.length * 11, 0.6); tip.forEach((l, i) => text(ctx, l, 30, 201 + i * 11, { color: busy ? C.glint : C.pale }));
      text(ctx, 'An original story. Sound starts on your first key or tap.', W / 2, H - 10, { color: C.pale, outline: C.ink, align: 'center' });
    },
  };
}
