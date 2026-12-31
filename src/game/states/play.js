// SIX DROWNED BELLS - the play state: runs the world, handles interaction, exits, triggers, fades, HUD.
import { A } from '../assets.js';
import { G, DT, saveGame, clamp, DIRS, stats } from '../game.js';
import { input } from '../../engine/input.js';
import { audio } from '../../engine/audio.js';
import { W, H, VW, VX, cover, g, cam, camFollow, camTick, rect, TILE } from '../../engine/gfx.js';
import { text, FONT5, measure } from '../../engine/font.js';
import { hitEnemy, hurtPlayer } from '../combat.js';
import { updateShots } from '../enemy.js';
import { updateZones } from '../boss.js';
import { updateSkillFx, drawSkillFx } from '../skills.js';
import { drawHud, drawBanner, drawToasts, chip, C, beginHot, runTaps } from '../ui.js';
import { useExit, runTrigger, touchWaylamp, toffeesShort, openChest, talkTo, questLine, bossSettled, enterMap } from '../quest.js';
import { menu } from './menu.js';
import { shop, smith } from './shop.js';
import { wake } from './wake.js';
import { ending } from './ending.js';

G.hurt = hurtPlayer;
let fade = null;   // { t, phase:'out'|'wait'|'in', fn }
/** Fade to black, run fn (may be async), fade back in. */
G.fadeTo = (fn, sfx) => { if (fade) return; fade = { t: 0, phase: 'out', fn }; if (sfx) audio.sfx(sfx); if (G.player) { G.player.attack = null; } };
G.fading = () => !!fade;

function stepFade(dt) {
  if (!fade) return;
  fade.t += dt;
  if (fade.phase === 'out' && fade.t >= 220) { fade.phase = 'wait'; const f = fade; Promise.resolve().then(() => f.fn()).catch(e => console.error(e)).then(() => { f.phase = 'in'; f.t = 0; }); }
  else if (fade.phase === 'in' && fade.t >= 220) fade = null;
}
/** Shown while the next map is painted: three embers that light up in turn. */
function drawLoading(ctx, t) {
  text(ctx, 'Lighting the way...', W / 2, H / 2 - 4, { color: C.gold, align: 'center' });
  for (let i = 0; i < 3; i++) rect(ctx, W / 2 - 11 + i * 9, H / 2 + 11, 4, 4, Math.floor(t / 220) % 3 === i ? C.glint : C.bronzeD);
}
function nearest(pl, list, max) { let best = null, bd = max; for (const o of list) { const d = Math.hypot(o.x - pl.x, (o.y - 4) - pl.y); if (d < bd) { bd = d; best = o; } } return best; }
/** An awake Rimed within a few steps: the swing button swings (Enter still opens and rests). */
const inFight = (w, pl) => w.enemies.some(e => e.aggro && !e.dead && Math.hypot(e.x - pl.x, e.y - pl.y) < 56);
function findInteract(w, pl) {
  const n = nearest(pl, w.npcs, 26); if (n) return { o: n, label: 'TALK', kind: 'npc' };
  const c = nearest(pl, w.chests.filter(c => !c.open), 22); if (c) return { o: c, label: 'OPEN', kind: 'chest' };
  const l = nearest(pl, w.waylamps, 24); if (l) return { o: l, label: 'REST', kind: 'lamp' };
  const p = nearest(pl, w.props.filter(p => p.use), 30); if (p) return { o: p, label: p.use === 'save' ? 'RING' : p.use === 'shop' ? 'SHOP' : 'SMITH', kind: p.use };
  return null;
}

export function play() {
  let amb = [], act = null, bossDone = false;
  const st = {
    name: 'play',
    /** Runs while a dialogue covers the world: keep idle animation and effects alive. */
    idleTick(dt) { stepFade(dt); const w = G.world; if (!w) return; w.time += dt; w.updateFx(dt); if (w.boss && w.boss.dead) w.boss.settleTick(dt); camTick(dt, G.settings.shake); if (G.player) { G.player.at += dt; if (!G.player.dead) G.player.setAnim('idle_' + G.player.face); camFollow(G.player.x, G.player.y - 8, w.pw, w.ph); } },
    update(dt) {
      const w = G.world, pl = G.player; if (!w || !pl) return;
      G.pd.playMs += dt;
      stepFade(dt);
      if (fade && fade.phase !== 'in') return;
      runTaps();
      camTick(dt, G.settings.shake);
      if (w.hitstop > 0) { w.hitstop--; w.updateFx(dt * 0.25); camFollow(pl.x, pl.y - 8, w.pw, w.ph); return; }
      w.time += dt;
      pl.frozen = !!w.cutscene || !!fade;
      // interaction takes the confirm / attack press when something is in reach
      act = (!w.cutscene && !pl.dead && !pl.attack && !pl.dash) ? findInteract(w, pl) : null;
      if (act && ((input.pressed('attack') && !inFight(w, pl)) || input.pressed('confirm')) && !fade) {
        input.buffered('attack', 400); this.interact(act);
        if (G.top() !== st) return;
      }
      if (act && inFight(w, pl)) act = null;       // no prompt while the button means "swing"
      w.promptActive = !!act;
      pl.update(dt, w);
      for (const e of w.enemies) e.update(dt, w, pl);
      w.enemies = w.enemies.filter(e => !e.dead);
      if (w.boss) w.boss.update(dt, w, pl);
      updateShots(w, pl, dt, hitEnemy);
      updateZones(w, pl, dt, hitEnemy);
      updateSkillFx(w, pl, dt);
      for (const hz of w.hazards) hz.update(dt, w, pl);
      w.updatePickups(dt, pl);
      w.updateFx(dt);
      camFollow(pl.x, pl.y - 8, w.pw, w.ph);
      if (!fade && !pl.dead && !w.cutscene) {
        // waylamps light and heal on touch
        for (const l of w.waylamps) if (!l.touched && Math.hypot(l.x - pl.x, l.y - pl.y) < 20) { l.touched = true; if (!l.lit || pl.hp < pl.st.hp || toffeesShort(l)) touchWaylamp(l); } else if (l.touched && Math.hypot(l.x - pl.x, l.y - pl.y) > 40) l.touched = false;
        const tx = pl.x / TILE, ty = (pl.y - 3) / TILE;
        if (!w.locked) for (const ex of w.exits) if (tx >= ex.x && tx < ex.x + (ex.w || 1) && ty >= ex.y && ty < ex.y + (ex.h || 1)) { useExit(ex); break; }
        for (const t of w.triggers) if (!t.spent && tx >= t.x && tx < t.x + (t.w || 1) && ty >= t.y && ty < t.y + (t.h || 1)) { runTrigger(t); if (G.top() !== st) return; }
        if (input.pressed('menu') || input.pressed('cancel')) { audio.sfx('menu_confirm'); menu(); return; }
        // first level-up opens the Kes tab once things are calm
        if (G.pd.points > 0 && !G.pd.flags.kesTab && !w.enemies.some(e => e.aggro) && !(w.boss && w.boss.active)) { st.calm = (st.calm || 0) + dt; if (st.calm > 900) { G.pd.flags.kesTab = true; menu(0, 'You levelled up. Spend your points here.'); return; } } else st.calm = 0;
      }
      if (pl.dead && pl.deadT > 1500 && !fade && G.top() === st) { wake(); return; }
      if (w.boss && w.boss.dead && w.boss.deadT > 1700 && !bossDone) { bossDone = true; bossSettled(() => ending()); return; }
      if (!w.boss) bossDone = false;
      if (G.wantSave && !(w.boss && w.boss.active)) { G.wantSave = false; saveGame(); }
      if (input.pressed('mute')) { G.settings.sound = !G.settings.sound; audio.setMuted(!G.settings.sound); G.toast(G.settings.sound ? 'Sound on' : 'Sound off'); }
    },
    interact(a) {
      const pl = G.player, w = G.world;
      if (a.kind === 'npc') { const dx = a.o.x - pl.x, dy = a.o.y - pl.y; pl.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); audio.sfx('menu_confirm'); talkTo(a.o, shop, smith); }
      else if (a.kind === 'chest') openChest(a.o);
      else if (a.kind === 'lamp') touchWaylamp(a.o);
      else if (a.kind === 'save') { pl.hp = pl.st.hp; saveGame(); audio.sfx('save'); G.toast('The quarter-bell rings. Game saved.'); w.burst(a.o.x, a.o.y - 20, 10, ['#fff39a', '#f7c42e'], { min: 20, max: 60, g: -40, life: 600 }); }
      else if (a.kind === 'shop') shop(); else if (a.kind === 'smith') smith();
    },
    draw(ctx) {
      const w = G.world, pl = G.player; if (!w || !pl) { cover(ctx, C.ink); return; }
      beginHot();
      ctx.save(); ctx.translate(-VX, 0);            // the world is drawn in view space, the HUD in column space
      w.draw(ctx, pl);
      drawSkillFx(ctx, w, cam.rx, cam.ry);
      // ambient drifting foam
      if (w.def.ambient) {
        if (amb.length < 26) amb.push({ x: Math.random() * VW, y: Math.random() * H, v: 6 + Math.random() * 10, p: Math.random() * 6 });
        for (const a of amb) { const x = Math.round((a.x - cam.rx * 0.3 + Math.sin(w.time / 900 + a.p) * 6 + 4000) % VW), y = Math.round((a.y + w.time * a.v / 1000 - cam.ry * 0.3 + 4000) % H); ctx.globalAlpha = 0.55; rect(ctx, x, y, a.p > 3 ? 2 : 1, 1, C.white); ctx.globalAlpha = 1; }
      }
      ctx.restore();
      const top = G.top();
      const hudOn = top === st || top.name === 'dialogue';
      if (hudOn && !(w.cutscene && top.name === 'dialogue')) {
        drawHud(ctx, pl, w, { questLine: questLine(), skillHint: !G.pd.flags.usedSkill });
        if (act && top === st && !pl.dead) {
          const o = act.o, x = Math.round(o.x - cam.rx) - VX, y = Math.round(o.y - cam.ry) - (o.sh ? o.sh.ay : 24) - 12, lw = measure(act.label, FONT5) + 8;
          chip(ctx, x - (lw >> 1), y, lw, 9, 0.85); text(ctx, act.label, x, y + 2, { font: FONT5, color: C.glint, align: 'center' });
        }
        if (G.banner) { G.banner.t += DT; if (G.banner.t < 2600) drawBanner(ctx, G.banner.title, G.banner.sub, G.banner.t); else G.banner = null; }
        drawToasts(ctx, DT);
      }
      if (pl.dead) { const k = clamp((pl.deadT - 500) / 1000, 0, 1); ctx.globalAlpha = Math.round(k * 5) / 5 * 0.8; cover(ctx, C.ink); ctx.globalAlpha = 1; }
      if (fade) { const k = fade.phase === 'out' ? fade.t / 220 : fade.phase === 'in' ? 1 - fade.t / 220 : 1; ctx.globalAlpha = Math.round(clamp(k, 0, 1) * 5) / 5; cover(ctx, C.ink); ctx.globalAlpha = 1; if (fade.phase === 'wait' && fade.t > 420) drawLoading(ctx, fade.t); }
      if (G.debug) {
        const s = `FPS ${G.fps}  E ${w.enemies.length}  P ${w.parts.length}  Z ${w.zones.length}  ${w.id} ${Math.round(pl.x)},${Math.round(pl.y)}`;
        chip(ctx, 2, H - 16, measure(s, FONT5) + 8, 9, 0.8); text(ctx, s, 6, H - 14, { font: FONT5, color: C.green });
      }
    },
  };
  return st;
}
