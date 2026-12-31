// SIX DROWNED BELLS - debug / test hooks required by docs/TECH.md: window.__game and ?debug=1.
import { A, loadArt } from './assets.js';
import { Enemy } from './enemy.js';
import { G, giveXp, saveGame, stats } from './game.js';
import { enterMap, unlockSkill, chapterSkill } from './quest.js';
import { loadChapter, loadTown, mapDef, mapChapter, MAPS } from './chapters.js';
import { hitEnemy } from './combat.js';
import { audio } from '../engine/audio.js';
import { view } from '../engine/gfx.js';
import { simulate } from '../engine/input.js';
import { zoneHits, prepareMap } from './world.js';

export function installDebug() {
  const dbg = {
    /** Jump to a map (loads its chapter if needed). Returns a promise. */
    async warp(mapId, tx, ty) {
      if (!G.pd) return false;
      await loadTown(); const n = mapChapter(mapId); if (n) { const c = await loadChapter(n); if (!c.ok) return false; }
      if (!mapDef(mapId)) return false;
      await prepareMap(mapId, mapDef(mapId));
      while (G.stack.length > 1) G.pop();
      if (n && !G.pd.flags['enter' + n]) { G.pd.flags['enter' + n] = true; unlockSkill(chapterSkill(n, 'hollowEnter')); }
      const ok = enterMap(mapId, tx, ty, { noSave: true }); if (G.world) G.world.cutscene = false; return ok;
    },
    /** Set the current chapter (1..6) and return to town state for it. */
    setChapter(n) { if (!G.pd) return false; G.pd.chapter = n; G.pd.stage = 'town'; G.pd.quest = { count: 0, done: false, claimed: false }; loadChapter(n); return true; },
    god(on = true) { G.god = !!on; return G.god; },
    /** Thaw every regular enemy on the map; with boss=true also settle the Bellkeeper. */
    killAll(boss) {
      const w = G.world; if (!w) return 0; let n = 0;
      for (const e of w.enemies.slice()) { if (!e.dead) { e.hp = 0; e.die(w); n++; } }
      w.enemies = w.enemies.filter(e => !e.dead);
      if (boss && w.boss && !w.boss.dead) { if (!w.boss.active) { w.cutscene = false; w.boss.start(); } w.boss.invuln = false; w.boss.hp = 1; hitEnemy(w, w.boss, { mult: 99, fromX: G.player.x, fromY: G.player.y }); n++; }
      return n;
    },
    /** Raise Kes to level n (grants the points). */
    giveLevel(n) { const pd = G.pd; if (!pd) return 0; while (pd.level < Math.min(n, A.BALANCE.levelCap)) giveXp(A.BALANCE.xpForLevel(pd.level) - pd.xp); return pd.level; },
    /** Close every dialogue / card on the stack (runs their completion callbacks). */
    skipDialogue() { let n = 0; while (n < 40 && G.top() && G.top().skip) { G.top().skip(); n++; } return n; },
    /** JSON-safe snapshot for automated tests. */
    state() {
      const pl = G.player, w = G.world, pd = G.pd, b = w && w.boss;
      return { state: G.top() ? G.top().name : null, stack: G.stack.map(s => s.name), map: w ? w.id : null, chapter: pd ? pd.chapter : null, stage: pd ? pd.stage : null,
        player: pl ? { x: Math.round(pl.x), y: Math.round(pl.y), hp: Math.round(pl.hp), maxHp: pl.st.hp, ember: Math.round(pl.ember), level: pd.level, xp: pd.xp, points: pd.points, coins: pd.coins, dead: pl.dead, face: pl.face, atk: pl.st.atk, def: pl.st.def } : null,
        enemies: w ? w.enemies.length : 0, boss: b ? { hp: Math.round(b.hp), maxHp: b.maxHp, phase: b.phase, active: b.active, dead: b.dead, pattern: b.current || null } : null,
        skills: pd ? pd.skills : [], skill: pd ? pd.skill : null, gear: pd ? pd.gear : null, items: pd ? pd.items : null, quest: pd ? pd.quest : null, tier: pd ? pd.tier : null, parts: pd ? pd.parts : null,
        zones: w ? w.zones.length : 0, shots: w ? w.shots.length : 0, standins: [...A.standins].length, music: audio.musicName, sfxCount: audio.sfxCount, scale: view.scale, fading: G.fading ? G.fading() : false, toasts: G.toasts.map(t => t.text) };
    },
    /** Set the Bellkeeper to frac of its HP and land one normal hit (crosses phase lines honestly). */
    bossHp(frac) { const w = G.world, b = w && w.boss; if (!b || !b.active) return false; b.hp = Math.max(1, Math.round(b.maxHp * frac)); hitEnemy(w, b, { mult: 1, fromX: G.player.x, fromY: G.player.y }); return Math.round(b.hp); },
    /** Spawn a regular enemy of any chapter next to Kes (loads that chapter's art first). Returns a promise. */
    async spawn(type, dx = 40, dy = 0) { const d = A.ENEMIES[type]; if (!d || !G.world) return false; await loadArt('ch' + d.chapter); const e = new Enemy(type, G.player.x + dx, G.player.y + dy, {}); e.sh = A.sprites[d.sprite] || e.sh; e.aggro = true; G.world.enemies.push(e); return true; },
    /** Hold (true) or release (false) an input action from a test script. */
    act(action, down) { return simulate(action, down); },
    zoneHits,
    save() { return saveGame(); },
    give(id, n = 1) { const it = A.ITEMS[id]; if (!it) return false; if (it.type === 'consumable') G.pd.items[id] = (G.pd.items[id] || 0) + n; else if (!G.pd.owned.includes(id)) G.pd.owned.push(id); return true; },
    coins(n) { G.pd.coins += n; return G.pd.coins; },
    oneHit(on = true) { G.oneHit = !!on; return G.oneHit; },
    tp(x, y) { G.player.x = x; G.player.y = y; return true; },
    maps() { return Object.keys(MAPS); },
  };
  window.__game = {
    get state() { return G.top() ? G.top().name : 'boot'; },
    get player() { const pl = G.player; return pl ? { x: pl.x, y: pl.y, hp: pl.hp, maxHp: pl.st.hp, ember: pl.ember, level: G.pd.level, xp: G.pd.xp, coins: G.pd.coins, face: pl.face, dead: pl.dead } : null; },
    get map() { return G.world ? G.world.id : null; },
    get chapter() { return G.pd ? G.pd.chapter : null; },
    debug: dbg, G, A,
  };
}
