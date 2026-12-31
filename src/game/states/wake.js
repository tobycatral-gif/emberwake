// SIX DROWNED BELLS - falling in a Hollow (docs/DESIGN.md "Falling"): Kes wakes at the Hollow door with full HP and zero ember.
// Nothing else is lost; thawed Rimed stay thawed. The door offers a walk to any lit waylamp, or home to the Lamp Quarter.
import { A } from '../assets.js';
import { G, saveGame } from '../game.js';
import { input } from '../../engine/input.js';
import { audio } from '../../engine/audio.js';
import { W, H, cover, rect, TILE } from '../../engine/gfx.js';
import { text } from '../../engine/font.js';
import { panel, row, hint, beginHot, runTaps, C } from '../ui.js';
import { prepareMap } from '../world.js';
import { enterMap } from '../quest.js';
import { mapDef, mapChapter, loadTown } from '../chapters.js';

export function wake() {
  const pd = G.pd, ch = mapChapter(G.world.id) || pd.chapter;
  const spots = [{ label: 'The Hollow door', map: `ch${ch}_a`, start: true }];
  for (const suffix of ['a', 'b', 'c']) { const d = mapDef(`ch${ch}_${suffix}`); if (!d) continue; for (const l of (d.waylamps || [])) { const nearStart = Math.hypot(l.x - d.start.x, l.y - d.start.y) < 5 && suffix === 'a'; if (pd.waylamps[l.id] && !nearStart) spots.push({ label: l.label || 'Waylamp', map: `ch${ch}_${suffix}`, x: l.x, y: l.y + 1 }); } }
  let sel = spots.length - 1, t = 0;
  spots.push({ label: 'Lamp Quarter (town)', map: 'town', start: true });      // never the default: the shop is one choice away
  const go = () => {
    const s = spots[sel]; audio.sfx('wake'); G.pop();
    G.fadeTo(async () => {
      if (s.map === 'town') await loadTown();
      await prepareMap(s.map, mapDef(s.map));
      enterMap(s.map, s.start ? null : s.x, s.start ? null : s.y, { fresh: true, noSave: true, face: 'down' });
      G.player.hp = G.player.st.hp; G.player.ember = 0; G.player.invuln = 1200; saveGame();
    });
  };
  return G.push({
    name: 'wake', overlay: true,
    skip() { go(); },
    update(dt) {
      t += dt; runTaps(); if (G.top().name !== 'wake' || t < 500) return;
      if (input.repeat('up')) { sel = (sel + spots.length - 1) % spots.length; audio.sfx('menu_move'); }
      if (input.repeat('down')) { sel = (sel + 1) % spots.length; audio.sfx('menu_move'); }
      if (input.confirm()) go();
    },
    draw(ctx) {
      beginHot();
      ctx.globalAlpha = 0.8; cover(ctx, C.ink); ctx.globalAlpha = 1;
      const h = 76 + spots.length * 16, y = (H - h) >> 1;
      panel(ctx, 70, y, W - 140, h);
      text(ctx, 'The cold caught you.', W / 2, y + 12, { color: C.glint, align: 'center' });
      text(ctx, 'The lamp gutters, then catches again.', W / 2, y + 25, { color: C.white, align: 'center' });
      text(ctx, 'You keep everything but your ember.', W / 2, y + 36, { color: C.pale, align: 'center' });
      text(ctx, 'Wake at:', 84, y + 52, { color: C.frost });
      spots.forEach((s, i) => row(ctx, 82, y + 62 + i * 16, W - 164, s.label, { sel: sel === i, h: 15, onTap: () => { if (t < 500) return; sel = i; go(); } }));
      if (t > 500) hint(ctx, 'Enter: wake', 'Tap a place to wake there.', y + h + 6);
    },
  });
}
