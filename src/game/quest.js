// SIX DROWNED BELLS - chapter flow: intro -> town -> Hollow areas -> midpoint -> boss -> outro -> next chapter.
// Also map entry (spawning), triggers, waylamps, chests, the side-quest counter and skill unlocks.
import { A, sprite } from './assets.js';
import { G, newPlayerData, chapterScript, saveGame, giveXp, giveItem, partDue, stats, rnd, rndInt } from './game.js';
import { World, prepareMap } from './world.js';
import { Player } from './player.js';
import { Enemy } from './enemy.js';
import { Boss } from './boss.js';
import { loadChapter, loadTown, mapDef, mapChapter, chapterAvailable, chapterNow } from './chapters.js';
import { audio } from '../engine/audio.js';
import { camFollow, TILE, drawSprite, shadow } from '../engine/gfx.js';
import { dialogue } from './states/dialogue.js';
import { card } from './states/card.js';
import { text } from '../engine/font.js';
import { stairScene } from './states/scenes.js';
import { ending } from './states/ending.js';

const NPC_NAMES = { shop: 'Dunna Pike', smith: 'Ibb Tace', mentor: 'Old Thrum', official: 'Assayer Vess', rival: 'Tavi Strand', ferry: 'Bram Oake', kid: 'Minnow', odile: 'Odile Marlow' };
const SHORT = { shop: 'Dunna', smith: 'Ibb', mentor: 'Thrum', official: 'Vess', rival: 'Tavi', ferry: 'Bram', kid: 'Minnow', odile: 'Odile' };

/** Skill id unlocked by a chapter at a given moment ('hollowEnter' | 'midpoint'), or null. */
export function chapterSkill(n, at) { for (const id of A.SKILL_ORDER) { const s = A.SKILLS[id]; if (s.chapter === n && (!at || s.unlockAt === at)) return id; } return null; }
export function unlockSkill(id) {
  const pd = G.pd; if (!id || pd.skills.includes(id)) return false;
  pd.skills.push(id); pd.skill = id; audio.sfx('levelup'); G.toast('Lantern skill: ' + A.SKILLS[id].name);
  return true;
}
/** One-line objective for the HUD. */
export function questLine() {
  const pd = G.pd, cs = chapterScript(); if (!cs || !G.world) return '';
  if (pd.stage === 'end') return '';
  const inTown = G.world.id === 'town';
  if (pd.flags.partReady && inTown) return 'Ibb Tace has a lantern part for you.';
  if (inTown) return cs.quest ? cs.quest.objective : '';
  if (G.world.id.endsWith('_boss')) return cs.bell ? 'Relight ' + cs.bell.split(', ').pop() + '.' : '';
  return cs.quest ? cs.quest.objective : '';
}

// ---------------------------------------------------------------- map entry
/** Build the world for a map id and put Kes at tile (tx, ty) or the map start. */
export function enterMap(id, tx, ty, opts = {}) {
  const def = mapDef(id); if (!def) { console.warn('[quest] unknown map ' + id); return false; }
  const pd = G.pd, w = new World(id, def), old = G.player;
  const sx = (tx != null ? tx : def.start.x) * TILE + 8, sy = (ty != null ? ty : def.start.y) * TILE + 12;
  const pl = new Player(opts.px != null ? opts.px : sx, opts.py != null ? opts.py : sy);
  if (old && !opts.fresh) { pl.hp = Math.min(old.hp, pl.st.hp); pl.ember = old.ember; pl.face = old.face; pl.cds = old.cds; pl.itemCd = old.itemCd; }
  else if (pd.hp != null && opts.fromSave) { pl.hp = Math.max(1, Math.min(pd.hp, pl.st.hp)); pl.ember = Math.min(pd.ember || 0, pl.st.ember); }
  if (opts.face) pl.face = opts.face;
  G.world = w; G.player = pl;
  const thawed = pd.thawed[id] || [];
  (def.spawns || []).forEach((s, i) => { if (thawed.includes(i) || !A.ENEMIES[s.t]) return; w.enemies.push(new Enemy(s.t, s.x * TILE + 8, s.y * TILE + 12, { idx: i })); });
  for (const n of (def.npcs || [])) w.npcs.push(makeNpc(n));
  if (id === 'town' && pd.stage === 'end' && A.POSTGAME.length) w.npcs.push(makeNpc({ id: 'odile', x: 20, y: 24 }));   // home again, by Bram's ferry
  for (const c of (def.chests || [])) w.chests.push(makeChest(c, w));
  for (const l of (def.waylamps || [])) w.waylamps.push(makeWaylamp(l, w));
  for (const s of (def.signs || [])) { const o = w.addProp({ t: 'sign', x: s.x, y: s.y }); w.signs.push({ x: o.x, y: o.y, text: s.text, y0: o.y, drawSelf() {} }); }
  for (const h of (def.hazards || [])) w.hazards.push(makeRoller(h));
  // boss room
  const ch = mapChapter(id), cn = ch ? chapterNow(ch) : null;
  if (id.endsWith('_boss') && cn && cn.boss && !pd.flags['boss' + ch]) {
    const b = def.boss || { x: Math.floor(w.w / 2), y: Math.floor(w.h / 2) };
    w.boss = new Boss(cn.boss, w, b.x * TILE + 8, b.y * TILE + 12);
  }
  camFollow(pl.x, pl.y - 8, w.pw, w.ph, true);
  audio.music(def.music || null);
  G.banner = { title: def.name || id, sub: def.sub || null, t: 0 };
  pd.map = id;
  if (!opts.noSave && !(w.boss)) { saveGame(); }
  prepareNext();
  return true;
}

function makeNpc(n) {
  const sh = sprite(n.id);
  return { npc: true, id: n.id, x: n.x * TILE + 8, y: n.y * TILE + 14, sh, name: NPC_NAMES[n.id] || n.id, t0: n.x * 53,
    drawSelf(ctx, cx, cy, world) {
      shadow(ctx, this.x - cx, this.y - cy, 12, 4);
      drawSprite(ctx, sh, sh.anims.idle_down ? 'idle_down' : Object.keys(sh.anims)[0], world.time + this.t0, this.x - cx, this.y - cy);
      const pd = G.pd, mark = (this.id === 'smith' && pd.flags.partReady) || (sideQuest() && sideQuest().giver === this.id && ((!pd.quest.accepted) || (pd.quest.done && !pd.quest.claimed)));
      if (mark && Math.floor(world.time / 400) % 2) text(ctx, '!', this.x - cx, this.y - cy - 34, { color: '#f7c42e', outline: '#1a1528', align: 'center' });
    } };
}
function makeChest(c, w) {
  const sh = sprite('chest'), x = c.x * TILE + 8, y = c.y * TILE + 15;
  const o = { chest: true, id: c.id, x, y, sh, get open() { return !!G.pd.chests[c.id]; },
    drawSelf(ctx, cx, cy) { drawSprite(ctx, sh, this.open ? 'open' : 'closed', 0, x - cx, y - cy); } };
  if (sh.solid) w.addRect(x + sh.solid[0], y + sh.solid[1], sh.solid[2], sh.solid[3]);
  return o;
}
function makeWaylamp(l, w) {
  const kind = l.t || 'waylamp', sh = sprite(kind), x = l.x * TILE + 8, y = l.y * TILE + 15;
  const o = { waylamp: true, id: l.id, label: l.label || 'Waylamp', tx: l.x, ty: l.y, x, y, sh, kind, get lit() { return kind !== 'waylamp' || !!G.pd.waylamps[l.id]; },
    drawSelf(ctx, cx, cy, world) { drawSprite(ctx, sh, sh.anims.lit ? (this.lit ? 'lit' : 'unlit') : 'idle', world.time, x - cx, y - cy); } };
  if (sh.solid) w.addRect(x + sh.solid[0], y + sh.solid[1], sh.solid[2], sh.solid[3]);
  return o;
}
function makeRoller(h) {
  const sh = sprite(h.sprite || 'foam_roller');
  const ax = h.x * TILE + 8, ay = h.y * TILE + 12, bx = h.tx * TILE + 8, by = h.ty * TILE + 12;
  return { hazard: true, lane: true, ax, ay, bx, by, x: ax, y: ay, k: 0, dir: 1, pause: 0, speed: h.speed || 46, atk: h.atk || 12, sh,
    update(dt, world, pl) {
      if (this.pause > 0) { this.pause -= dt; return; }
      const len = Math.hypot(bx - ax, by - ay); this.k += this.dir * this.speed * dt / 1000 / len;
      if (this.k >= 1) { this.k = 1; this.dir = -1; this.pause = 500; } else if (this.k <= 0) { this.k = 0; this.dir = 1; this.pause = 500; }
      this.x = ax + (bx - ax) * this.k; this.y = ay + (by - ay) * this.k;
      if (!pl.dead && pl.invuln <= 0 && Math.hypot(pl.x - this.x, pl.y - this.y) < 13) G.hurt(world, { atk: this.atk, x: this.x, y: this.y, knock: 26 });
    },
    drawSelf(ctx, cx, cy, world) { shadow(ctx, this.x - cx, this.y - cy, 18, 5); drawSprite(ctx, sh, 'idle', world.time * this.dir + 100000, this.x - cx, this.y - cy); } };
}

// ---------------------------------------------------------------- travel
/** Paint the next area quietly while the player explores this one (skipped on devices that are already short of frames). */
function prepareNext() {
  const w = G.world, ready = () => (G.world !== w ? null : G.fps >= 50);
  const go = id => { const d = mapDef(id); if (d) prepareMap(id, d, ready).catch(e => console.warn('[quest] prepare ' + id + ': ' + e.message)); };
  if (w.id === 'town') { const n = G.pd.chapter; if (chapterScript(n) && G.pd.stage !== 'end' && chapterAvailable(n)) loadChapter(n).then(c => { if (c.ok && G.world === w) go(`ch${n}_a`); }); }
  else { const ex = w.exits.find(e => e.to !== 'town' && e.to !== 'hollow' && e.to > w.id); if (ex) go(ex.to); }
}
/** Use an exit. Handles the Hollow door (to:"hollow"), chapters that are not built yet, and the walk back to town. */
export function useExit(ex) {
  const pd = G.pd;
  if (ex.to === 'hollow') {
    const n = pd.chapter;
    if (pd.stage === 'end' || !chapterScript(n)) { pushBack(); G.toastOnce('The bells are quiet.'); return; }
    G.fadeTo(async () => {
      const c = await loadChapter(n);
      if (!c.ok) { pushBack(); if (c.error) G.toastOnce('The Hollow did not load. Check your connection and try again.'); else toBeContinued(n); return; }
      pd.thawed = {};                                  // Rimed refreeze only on re-entry from town
      const first = !pd.flags['enter' + n];
      await prepareMap(`ch${n}_a`, mapDef(`ch${n}_a`));
      enterMap(`ch${n}_a`, null, null, { face: 'up' });
      lightWaylampsNear(true);
      if (first) {
        pd.flags['enter' + n] = true; G.world.cutscene = true;
        const cs = chapterScript(n);
        dialogue(named(cs.hollowEnter || []), () => { G.world.cutscene = false; unlockSkill(chapterSkill(n, 'hollowEnter')); saveGame(); });
      }
    }, 'door');
    return;
  }
  G.fadeTo(async () => {
    if (ex.to === 'town') await loadTown();
    await prepareMap(ex.to, mapDef(ex.to));
    enterMap(ex.to, ex.tx, ex.ty, { face: ex.face });
    if (ex.to !== 'town') lightWaylampsNear(false);
  }, 'door');
}
function pushBack() { const pl = G.player; pl.y += 10; pl.face = 'down'; }
export function toBeContinued(n) {
  const cs = chapterScript(n);
  card({ kicker: 'TO BE CONTINUED', title: cs ? 'Chapter ' + n + ': ' + cs.title : 'Chapter ' + n, sub: cs ? cs.hollowName : null,
    body: 'This Hollow has not opened yet. Your progress is saved in town.', bell: true });
}
function lightWaylampsNear(doorOnly) { for (const l of G.world.waylamps) if (l.kind === 'waylamp' && G.world.def.start && Math.hypot(l.tx - G.world.def.start.x, l.ty - G.world.def.start.y) < 5) G.pd.waylamps[l.id] = true; }

/** Speaker names as shown in the name tab. */
export function named(lines) { return lines.map(l => ({ ...l })); }

// ---------------------------------------------------------------- triggers and interactions
export function runTrigger(t) {
  const pd = G.pd, w = G.world, n = mapChapter(w.id) || pd.chapter, cs = chapterScript(n), key = 'trig_' + w.id + '_' + t.id;
  if (t.once !== false && pd.flags[key]) return;
  if (t.run === 'bossIntro') {
    if (!w.boss || w.boss.active || w.boss.dead) return;
    t.spent = true;
    const begin = () => { w.cutscene = false; w.boss.start(); audio.music(n === 6 ? 'finalboss' : 'boss'); G.banner = { title: w.boss.name, sub: 'Bellkeeper', t: 0 }; };
    w.cutscene = true; G.player.attack = null;
    if (!pd.flags[key]) { pd.flags[key] = true; dialogue(named(cs.bossIntro || []), begin); } else begin();
    return;
  }
  pd.flags[key] = true;
  if (cs && Array.isArray(cs[t.run])) {
    w.cutscene = true;
    dialogue(named(cs[t.run]), () => {
      w.cutscene = false;
      if (t.run === 'midpoint') { pd.flags['mid' + n] = true; unlockSkill(chapterSkill(n, 'midpoint')); for (const l of w.waylamps) if (Math.hypot(l.x - G.player.x, l.y - G.player.y) < 120) touchWaylamp(l, true); }
      saveGame();
    });
  } else if (t.run === 'toast' && t.text) G.toast(t.text);
}

const REST_TOFFEES = 3;
/** How many toffees the last lamp before a Bellkeeper still owes Kes (0 at every other lamp). */
export function toffeesShort(l) { return l.id.endsWith('_pre') ? Math.max(0, REST_TOFFEES - (G.pd.items.salt_toffee || 0)) : 0; }
export function touchWaylamp(l, quiet) {
  const pd = G.pd, pl = G.player, first = !pd.waylamps[l.id];
  pd.waylamps[l.id] = true; pl.hp = pl.st.hp;
  if (!quiet || first) { audio.sfx('save'); G.world.burst(l.x, l.y - 24, 12, ['#fff39a', '#f7c42e', '#f39038'], { min: 20, max: 70, g: -50, life: 600 }); }
  const short = toffeesShort(l); if (short) giveItem('salt_toffee', short);
  saveGame(); if (!quiet) G.toast(short ? 'HP restored. Toffees topped up to ' + REST_TOFFEES + '.' : first ? 'Waylamp lit. HP restored. Saved.' : 'HP restored. Saved.');
}
export function openChest(c) {
  const pd = G.pd; if (pd.chests[c.id]) return;
  pd.chests[c.id] = true; audio.sfx('chest');
  const ch = mapChapter(G.world.id), data = ((A.CHESTS[ch] || []).find(x => x.id === c.id)) || { coins: 15, items: [] };
  if (data.coins) G.world.drop('coin', c.x, c.y + 4, { n: data.coins });
  for (const id of (data.items || [])) { const it = A.ITEMS[id]; if (it && it.type === 'gear') { giveItem(id); G.toast('Found ' + it.name + '! (Gear menu)', id); } else G.world.drop('item', c.x, c.y + 4, { id }); }
  G.world.burst(c.x, c.y - 8, 10, ['#fff39a', '#f7c42e'], { min: 20, max: 80, up: 40 });
  saveGame();
}

export function sideQuest() {
  const cs = chapterScript(), q = G.pd.quest; if (!cs || !cs.quest) return null;
  return G.pd.stage === 'end' && !(q.done && !q.claimed) ? null : cs.quest.sideQuest;      // after the ending: only a finished task can still be paid out
}
/** Called for every thawed (non-summoned) enemy. */
G.onEnemyThawed = (e) => {
  const sq = sideQuest(), q = G.pd.quest;
  if (sq && q.accepted && !q.done && e.d.name === sq.enemy) { q.count++; if (q.count >= sq.count) { q.done = true; G.toast(sq.title + ': done! See ' + (SHORT[sq.giver] || 'the giver') + '.'); audio.sfx('pickup'); } }
};

/** Pay out chapter n's finished side quest. */
function paySideQuest(n) {
  G.pd.quest.claimed = true; const r = A.QUEST_REWARDS[n] || {};
  if (r.coins) G.pd.coins += r.coins; for (const id of (r.items || [])) { giveItem(id); G.toast('Received ' + A.ITEMS[id].name, id); } if (r.xp) giveXp(r.xp);
}
/** Talk to a town NPC: chapter lines, then side-quest hand-in / offer, then the shop or the smith. */
export function talkTo(npc, openShop, openSmith) {
  const pd = G.pd, cs = chapterScript(), end = pd.stage === 'end', cast = end ? A.POSTGAME : cs && cs.town && cs.town.npcs, entry = cast && cast.find(n => n.id === npc.id);
  const key = (end ? 'end_' : 'c' + pd.chapter + '_') + npc.id, first = !pd.talked[key];
  const who = SHORT[npc.id] || npc.name;
  let lines = entry ? entry.lines.map(tx => ({ who, name: npc.name, text: tx })) : [];
  if (!first && lines.length > 1) lines = [lines[lines.length - 1]];
  const sq = sideQuest(), q = pd.quest; let after = null;
  if (sq && sq.giver === npc.id) {
    if (!q.accepted) { lines = lines.concat([{ who: 'Narrator', text: 'New task: ' + sq.title + '. ' + sq.objective + '.' }]); after = () => { q.accepted = true; audio.sfx('pickup'); G.toast('Task added to your Log.'); }; }
    else if (q.done && !q.claimed) {
      lines = [{ who: 'Narrator', text: sq.title + ' is done. ' + sq.rewardText }];
      after = () => { paySideQuest(pd.chapter); audio.sfx('chest'); saveGame(); };
    }
  }
  const service = () => { if (after) after(); if (npc.id === 'shop') openShop(); else if (npc.id === 'smith') openSmith(); };
  pd.talked[key] = true;
  if ((npc.id === 'shop' || npc.id === 'smith') && !first && !after) { service(); return; }
  dialogue(lines, service);
}

// ---------------------------------------------------------------- chapter flow
/** Chapter title card, then the chapter intro narration. */
export function chapterIntro(done) {
  const pd = G.pd, cs = chapterScript();
  if (!cs) { done && done(); return; }
  card({ kicker: 'CHAPTER ' + cs.id, title: cs.title, sub: cs.bell, bell: true, onDone: () => dialogue(named(cs.intro || []), () => { pd.stage = 'town'; saveGame(); done && done(); }, { dim: 0.45 }) });
}
/** The Bellkeeper is settled: defeat scene, rewards, walk home, outro, next chapter. */
export function bossSettled(endingFn) {
  const pd = G.pd, w = G.world, n = mapChapter(w.id), cs = chapterScript(n), b = w.boss;
  w.cutscene = true; audio.music('victory');
  // the win is banked and saved before the talking starts: closing the game from here on resumes at the outro (stage 'outro')
  const data = b.data || {};
  pd.flags['boss' + n] = true; pd.stage = 'outro'; if (data.coins) pd.coins += data.coins; if (data.xp) giveXp(data.xp);
  saveGame();
  dialogue(named(cs.bossDefeat || []), () => walkHome(n, endingFn), { onLine: i => { b.settleLine = i; } });
}
/** Fade to town, play chapter n's outro, hand out the licence and lantern part, then begin the next chapter (or the ending). */
function walkHome(n, endingFn) {
    const pd = G.pd, cs = chapterScript(n);
    G.fadeTo(async () => {
      await loadTown();
      pd.thawed = {};
      await prepareMap('town', mapDef('town'));
      enterMap('town', null, null, { noSave: true });
      G.player.hp = G.player.st.hp; G.world.cutscene = true;
      dialogue(named(cs.outro || []), () => {
        G.world.cutscene = false;
        const up = cs.unlock || {};
        if (up.tier) { pd.tier = up.tier; G.toast(up.tier + ' licence granted'); }
        const part = partDue(n); if (part) pd.flags.partReady = part;
        audio.sfx('levelup');
        if (n >= A.SCRIPT.chapters.length) { pd.stage = 'end'; saveGame(); endingFn(); return; }
        if (pd.quest.done && !pd.quest.claimed) paySideQuest(n);      // finished on the way to the keeper: the task is over, the reward is not lost
        pd.chapter = n + 1; pd.stage = 'intro'; pd.quest = { count: 0, done: false, claimed: false }; pd.waylamps = {}; pd.paid = {};
        saveGame(); loadChapter(pd.chapter);
        chapterIntro(() => audio.music('town'));
      }, n >= A.SCRIPT.chapters.length ? { backdrop: stairScene } : {});
    }, 'bell');
}

/** Start a brand new game. */
export async function newGame(playState) {
  G.pd = newPlayerData(); G.player = null; G.world = null;
  await loadTown(); loadChapter(1); await prepareMap('town', mapDef('town'));
  G.set(playState()); enterMap('town', null, null, { fresh: true, noSave: true });
  G.world.cutscene = true;
  chapterIntro(() => { G.world.cutscene = false; });
}
/** Continue from the autosave. */
export async function continueGame(playState, pd) {
  G.pd = pd; G.player = null; G.world = null;
  { const due = partDue(pd.chapter - 1); if (due) pd.flags.partReady = due; }      // also returns parts that older saves lost by skipping Ibb
  if (pd.stage !== 'end' && pd.stage !== 'outro') delete pd.flags['boss' + pd.chapter];      // saves from before stage 'outro': the keeper can be met again
  if (pd.hp === 0 && mapChapter(pd.map)) { pd.map = `ch${mapChapter(pd.map)}_a`; pd.x = pd.hp = null; pd.ember = 0; }      // closed while fallen: wake at the Hollow door
  if (pd.stage === 'outro') { pd.map = 'town'; pd.x = pd.hp = null; }
  await loadTown(); const n = mapChapter(pd.map) || pd.chapter; const c = await loadChapter(n); if (n !== pd.chapter) loadChapter(pd.chapter);
  let id = pd.map, opts = { fresh: true, fromSave: true, noSave: true };
  if (!mapDef(id) || (mapChapter(id) && !c.ok)) { id = 'town'; } else if (pd.x != null) { opts.px = pd.x; opts.py = pd.y; }
  // saved in a Bellkeeper's room: resume by the last waylamp of the last area before it (chapter 6 has an area c)
  if (id.endsWith('_boss')) { id = ['_c', '_b', '_a'].map(s => id.replace('_boss', s)).find(mapDef); delete opts.px; delete opts.py; const d = mapDef(id); const wl = d && (d.waylamps || []).slice(-1)[0]; if (wl) { opts.px = wl.x * TILE + 8; opts.py = wl.y * TILE + 30; } }
  await prepareMap(id, mapDef(id));
  G.set(playState()); enterMap(id, null, null, opts);
  if (pd.stage === 'outro') { G.world.cutscene = true; walkHome(pd.chapter, () => ending()); return; }
  if (pd.stage === 'intro') { G.world.cutscene = true; chapterIntro(() => { G.world.cutscene = false; }); }
}
