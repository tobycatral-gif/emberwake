// SIX DROWNED BELLS - boot and the fixed 60 Hz loop.
import { g, W, H, VX, cover, setupDisplay, present, presentCard, view, rect } from './engine/gfx.js';
import { text } from './engine/font.js';
import { input, initInput } from './engine/input.js';
import { audio } from './engine/audio.js';
import { drawTouch, drawRotateHint } from './engine/touch.js';
import { A, loadAssets } from './game/assets.js';
import { G, DT, loadSettings, saveGame, itemCount } from './game/game.js';
import { title } from './game/states/title.js';
import { installDebug } from './game/debug.js';
import { itemIcon } from './game/ui.js';

const canvas = document.getElementById('game');
setupDisplay(canvas);
initInput(canvas);
G.debug = /[?&]debug=1/.test(location.search);
G.toTitle = () => { G.world = null; G.player = null; G.god = false; G.set(title()); };
installDebug();

let bootError = null, ready = false;
input.onFirstInput = () => { audio.start(); };
addEventListener('keydown', () => audio.start(), { once: false });
canvas.addEventListener('touchend', () => audio.start());
canvas.addEventListener('mouseup', () => audio.start());

loadAssets().then(() => {
  audio.setMusicData(A.MUSIC);
  loadSettings();
  ready = true; hideBoot();
  G.set(title());
}).catch(e => { bootError = e; hideBoot(); console.error(e); });
function hideBoot() { const b = document.getElementById('boot'); if (b) b.remove(); }

document.addEventListener('visibilitychange', () => {
  if (document.hidden) { audio.suspend(); if (G.pd && G.world && G.top() && G.top().name === 'play') saveGame(); input.releaseAll && input.releaseAll(); }
  else { audio.resume(); last = performance.now(); acc = 0; }
});

let last = performance.now(), acc = 0, frames = 0, fpsT = 0;
function tick(dt) {
  const top = G.top(); if (!top) return;
  input.uiMode = top.name !== 'play';
  input.tapOnly = top.name === 'dialogue' || top.name === 'card' || top.name === 'ending'; input.noBack = input.tapOnly || top.name === 'title' || top.name === 'wake';
  G.time += dt;
  // states below an overlay keep their idle animation
  if (top.overlay) for (let i = G.stack.length - 2; i >= 0; i--) { const s = G.stack[i]; if (s.idleTick) s.idleTick(dt); if (!s.overlay) break; }
  top.update(dt);
}
function draw() { g.save(); g.translate(VX, 0); drawStates(); g.restore(); }
function drawStates() {
  if (bootError) { cover(g, '#1a1528'); text(g, 'SIX DROWNED BELLS could not start.', 12, 12, { color: '#f7c42e' }); text(g, String(bootError.message || bootError).slice(0, 60), 12, 28, { color: '#fdfbf0' }); return; }
  if (!ready) { cover(g, '#1a1528'); text(g, 'Lighting the lamp...', W / 2, H / 2 - 4, { color: '#f7c42e', align: 'center' }); return; }
  // draw from the lowest state that is not covered by an opaque one
  let start = G.stack.length - 1; while (start > 0 && G.stack[start].overlay) start--;
  for (let i = start; i < G.stack.length; i++) G.stack[i].draw(g);
}
function frame(now) {
  requestAnimationFrame(frame);
  let d = now - last; last = now;
  if (d > 250) d = 250;                       // tab was in the background: do not fast-forward
  const portraitPhone = view.portrait && (input.touchSeen || navigator.maxTouchPoints > 0) && Math.min(innerWidth, innerHeight) < 600;
  if (!portraitPhone) { acc += d; let n = 0; while (acc >= DT && n < 5) { tick(DT); input.endTick(DT); acc -= DT; n++; } if (n === 5) acc = 0; }
  else input.clear();
  frames++; fpsT += d; if (fpsT >= 500) { G.fps = Math.round(frames * 1000 / fpsT); frames = 0; fpsT = 0; }
  if (portraitPhone) { presentCard(132, 150, (c, w, h) => drawRotateHint(c, w, h, now)); return; }
  draw();
  present((sg) => {
    if (input.touchSeen) {
      const pl = G.player, pd = G.pd, top = G.top();
      drawTouch(sg, { input, uiMode: input.uiMode, hasSkill: !!(pd && pd.skill), potions: pd ? itemCount(pd.quick) : 0, canSwap: !!(pd && pd.skills.length > 1), state: top && top.name, art: A.sprites,
        quickIcon: pd && pd.quick ? (c, x, y) => itemIcon(c, pd.quick, x, y) : null });
    }
  });
}
requestAnimationFrame(frame);
