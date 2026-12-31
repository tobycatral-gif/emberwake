// SIX DROWNED BELLS - shared game object: state stack, persistent player data, derived stats, saving.
import { A } from './assets.js';
import { save } from '../engine/save.js';
import { audio } from '../engine/audio.js';

export const DT = 1000 / 60;

export const G = {
  stack: [],            // state objects; the last one has focus
  pd: null,             // persistent player data (what is saved)
  world: null, player: null,
  settings: { sound: true, shake: true },
  time: 0, debug: false, god: false, fps: 60,
  toasts: [],           // small messages at the top of the screen
  top() { return this.stack[this.stack.length - 1]; },
  push(s) { this.stack.push(s); if (s.enter) s.enter(); return s; },
  pop() { const s = this.stack.pop(); if (s && s.exit) s.exit(); return s; },
  /** Replace the whole stack with one state. */
  set(s) { while (this.stack.length) this.pop(); this.push(s); },
  has(name) { return this.stack.some(s => s.name === name); },
  toast(text, icon) { this.toasts.push({ text, icon, t: 0 }); if (this.toasts.length > 3) this.toasts.shift(); },
  /** Like toast, but a message that is already up stays up instead of stacking. */
  toastOnce(text, icon) { const o = this.toasts.find(x => x.text === text); if (o) o.t = Math.min(o.t, 400); else this.toast(text, icon); },
};

/** Fresh save data for a new game. */
export function newPlayerData() {
  const B = A.BALANCE;
  const gear = { pole: null, coat: null, charm: null, ...(B.startingGear || {}) };
  return {
    v: 1, chapter: 1, stage: 'intro', level: 1, xp: 0, alloc: { flame: 0, glass: 0, oil: 0 }, points: 0,
    coins: B.startingCoins || 0, items: { ...(B.startingItems || {}) }, gear, owned: Object.values(gear).filter(Boolean),
    parts: [], skills: [], skill: null, quick: 'salt_toffee', tier: 'Tin',
    flags: {}, chests: {}, waylamps: {}, thawed: {}, paid: {}, talked: {},
    quest: { count: 0, done: false, claimed: false }, map: 'town', x: null, y: null, hp: null, ember: 0, playMs: 0,
  };
}

/** Summed stats of equipped gear and fitted lantern parts. */
export function gearStats(pd = G.pd, override) {
  const sum = { atk: 0, hp: 0, def: 0, ember: 0, crit: 0, spd: 0 };
  const eq = { ...pd.gear, ...(override || {}) };
  const ids = [eq.pole, eq.coat, eq.charm, ...pd.parts];
  for (const id of ids) { const it = id && A.ITEMS[id]; if (it && it.stats) for (const k in sum) sum[k] += it.stats[k] || 0; }
  return sum;
}
/** The player's full stat sheet (BALANCE.playerStats). override = { slot: itemId } to preview gear. */
export function stats(override) { return A.BALANCE.playerStats(G.pd.level, G.pd.alloc, gearStats(G.pd, override)); }
/** The oldest lantern part earned from chapters 1..upTo that is not fitted yet, or null (parts never overwrite each other). */
export function partDue(upTo, pd = G.pd) { for (let n = 1; n <= upTo; n++) { const id = A.LANTERN_UPGRADES[n]; if (id && !pd.parts.includes(id)) return id; } return null; }
export function lightRadius() { const r = A.BALANCE.lightRadius; return r[Math.min(r.length - 1, G.pd.parts.length)]; }
export function chapterScript(n = G.pd.chapter) { return A.SCRIPT.chapters[n - 1] || null; }

export function itemCount(id) { return G.pd.items[id] || 0; }
export function carryCap(id) { const c = A.BALANCE.carryCap || {}; return c[id] != null ? c[id] : (A.ITEMS[id] && A.ITEMS[id].max) || 9; }
/** Add an item. Gear goes to the owned list; consumables are capped. Returns how many were added. */
export function giveItem(id, n = 1) {
  const it = A.ITEMS[id]; if (!it) return 0;
  if (it.type === 'gear') { if (!G.pd.owned.includes(id)) G.pd.owned.push(id); return 1; }
  if (it.type === 'lantern') { if (!G.pd.parts.includes(id)) G.pd.parts.push(id); return 1; }
  const have = itemCount(id), add = Math.max(0, Math.min(n, carryCap(id) - have));
  if (add) G.pd.items[id] = have + add;
  return add;
}

/** Grant XP; handles level-ups (points, full refill). Returns levels gained. */
export function giveXp(n) {
  const B = A.BALANCE, pd = G.pd; let ups = 0;
  pd.xp += n;
  while (pd.level < B.levelCap && pd.xp >= B.xpForLevel(pd.level)) {
    pd.xp -= B.xpForLevel(pd.level); pd.level++; pd.points += (B.levelUp && B.levelUp.points) || B.perLevel.points || 2; ups++;
  }
  if (pd.level >= B.levelCap) pd.xp = 0;
  if (ups && G.player) G.player.onLevelUp(ups);
  return ups;
}

/** Autosave the current run (position, map, everything in pd). */
export function saveGame() {
  const pd = G.pd; if (!pd) return false;
  if (G.player && G.world) {
    pd.hp = G.player.hp; pd.ember = G.player.ember;
    // Saving mid-Hollow resumes at the last waylamp or door, never inside a boss fight.
    const w = G.world;
    if (w.boss && w.boss.active) { /* keep the previous position */ }
    else { pd.map = w.id; pd.x = Math.round(G.player.x); pd.y = Math.round(G.player.y); }
  }
  return save.write(pd);
}
export function loadGame() {
  const d = save.load(); if (!d || d.v !== 1) return null;
  const base = newPlayerData();
  if (!d.paid) d.paid = JSON.parse(JSON.stringify(d.thawed || {}));      // saves from before `paid`: what is thawed now was paid for
  return { ...base, ...d, alloc: { ...base.alloc, ...d.alloc }, gear: { ...base.gear, ...d.gear }, quest: { ...base.quest, ...d.quest } };
}
export function applySettings() { audio.setMuted(!G.settings.sound); }
export function loadSettings() { Object.assign(G.settings, save.loadSettings()); applySettings(); }
export function saveSettings() { save.writeSettings(G.settings); applySettings(); }

export const rnd = (a, b) => a + Math.random() * (b - a);
export const rndInt = (a, b) => Math.floor(rnd(a, b + 1));
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const angDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; };
export const DIRS = { right: [1, 0], left: [-1, 0], down: [0, 1], up: [0, -1] };
export const DIR_ANGLE = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };
