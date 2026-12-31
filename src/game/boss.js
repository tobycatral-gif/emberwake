// SIX DROWNED BELLS - Bellkeeper (boss) runtime and the boss scripting API from docs/TECH.md.
//
// A chapter team writes src/game/bosses/ch<N>.js:
//   export default { id:"coppertub", name:"Coppertub", sprite:"coppertub", hp:6400, rad:22,
//     phases:[ { until:0.5, patterns:["slam","wave","charge"] }, { until:0, patterns:[...] } ],
//     patterns:{ slam: function*(boss, api){ yield* api.tell(boss,"tell1",600); api.circle({...}); yield* api.wait(900); } },
//     onPhase: function*(boss, api, phaseIndex){ ... },  // optional, runs during the phase-change roar
//     onSettle: function*(boss, api){ ... }              // optional, runs once the keeper settles and on through the defeat lines
//   };
// hp / def / patternDmg are overridden by A.BOSSES[id] (game designer's numbers) when present.
// Patterns are generators; `yield* api.wait(ms)` etc. advance with game time (hit-stop and pauses freeze them).
// Every damage zone shows a ground marker for its delay (at least BALANCE.bossTelegraphMinMs) before it hits.
import { A, sprite } from './assets.js';
import { G, rnd, clamp, giveXp } from './game.js';
import { drawSprite, shadow, shake, TILE } from '../engine/gfx.js';
import { audio } from '../engine/audio.js';
import { hurtPlayer } from './combat.js';
import { Enemy } from './enemy.js';

export class Boss {
  constructor(def, world, x, y) {
    const data = A.BOSSES[def.id] || {};
    this.script = def; this.data = data; this.world = world; this.id = def.id; this.name = data.name || def.name;
    this.sh = sprite(def.sprite || def.id);
    this.x = x; this.y = y; this.hx = x; this.hy = y; this.maxHp = data.hp || def.hp || 1000; this.hp = this.maxHp; this.def = data.def != null ? data.def : (def.def || 0);
    // body size comes from the sprite's own cell and anchor (bosses are 48 to 80 px wide), unless the script overrides it
    const sh = this.sh;
    this.rad = def.rad || Math.round(sh.w * 0.34); this.hw = def.hw || Math.round(sh.w * 0.22);
    this.top = sh.ay; this.cy = Math.round(sh.ay * 0.4); this.isBoss = true; this.face = 1; this.anim = 'idle'; this.at = 0; this.flash = 0;
    this.active = false; this.dead = false; this.invuln = true; this.phase = 0; this.speed = 1; this.gen = null; this.bag = []; this.last = null;
    this.stunned = 0; this.staggerMs = 0; this.emberNext = 1 - ((A.BALANCE.emberRegen.bossChunk || {}).everyHpFrac || 0.1); this.flags = {}; this.summons = [];
    this.api = makeApi(this, world); this.pending = null; this.deadT = 0; this.hidden = false; this.shownHp = this.maxHp;
  }

  /** Start the fight (called after the intro dialogue). */
  start() { this.active = true; this.invuln = false; audio.sfx('boss_roar'); shake(3, 400); this.world.locked = true; this.gen = restGen(this, 900); }

  /** Called by combat on every hit. Returns true on a phase break or the settling blow (finisher hit-stop). */
  onDamaged(dmg) {
    const B = A.BALANCE, w = this.world, frac = Math.max(0, this.hp) / this.maxHp, chunk = B.emberRegen.bossChunk || { everyHpFrac: 0.1, ember: 10 };
    while (this.emberNext > 0 && frac <= this.emberNext + 1e-6) { let em = chunk.ember; while (em > 0) { const n = Math.min(em, 4); w.drop('ember', this.x + rnd(-10, 10), this.y, { n }); em -= n; } this.emberNext -= chunk.everyHpFrac; }
    if (this.hp <= 0) { this.hp = 0; this.settle(); return true; }
    const ph = this.script.phases; let idx = 0; while (idx < ph.length - 1 && frac <= ph[idx].until) idx++;
    if (idx > this.phase) { this.phase = idx; this.pending = 'phase'; return true; }
    return false;
  }
  onToll(p) { if (this.flags.cancelable && p.cancels && p.cancels.includes(this.flags.cancelable)) { this.flags.cancelled = true; } this.staggerMs = p.bossStaggerMs || 600; }

  settle() {
    this.dead = true; this.active = false; this.invuln = true; this.anim = 'dead'; this.at = 0; this.deadT = 0; this.endPattern();
    const w = this.world; w.zones = w.zones.filter(z => z.side !== 'enemy'); w.shots = []; w.pools = []; w.locked = false;
    this.settleLine = -1; this.gen = null;
    this.settleGen = this.script.onSettle ? this.script.onSettle(this, this.api) : easeDark(w, w.def.dark || 0, 1000);
    for (const e of w.enemies) if (!e.dead) { e.summoned = true; e.hp = 0; e.die(w); }
    w.enemies = w.enemies.filter(e => !e.dead);
    audio.music(null);
    w.burst(this.x, this.y - this.cy, 40, ['#fdfbf0', '#dcf5ff', '#93d4ff', '#fff39a'], { min: 40, max: 200, g: -30, life: 900, big: 0.6 });
  }
  /** Runs the settle script (or the default: the room eases back to its own light). Also ticks while the defeat lines are up. */
  settleTick(dt) {
    if (!this.settleGen || !this.settleGen.next) return;
    try { if (this.settleGen.next(dt).done) this.settleGen = null; } catch (e) { this.settleGen = null; console.error(e); }
  }
  endPattern() { if (this.gen) { try { this.gen.return(); } catch (e) { /* */ } this.gen = null; } this.flags = {}; }

  update(dt, world, pl) {
    this.at += dt; if (this.flash > 0) this.flash--;
    this.shownHp += (this.hp - this.shownHp) * 0.12;
    if (this.dead) { this.deadT += dt; this.settleTick(dt); return; }
    if (!this.active) return;
    // Kes cannot walk through the Bellkeeper
    const dx = pl.x - this.x, dy = pl.y - this.y, d = Math.hypot(dx, dy), min = this.rad - 4;
    if (d < min && d > 0.01 && !this.passable) world.move(pl, dx / d * (min - d) * 0.5, dy / d * (min - d) * 0.5);
    if (this.pending === 'phase') { this.pending = null; this.endPattern(); world.zones = world.zones.filter(z => z.side !== 'enemy'); this.gen = phaseGen(this); }
    if (this.staggerMs > 0) { this.staggerMs -= dt; this.anim = this.sh.anims.stun ? 'stun' : 'hurt'; return; }
    if (!this.gen) this.gen = this.nextPattern();
    const r = this.gen.next(dt);
    if (r.done) { this.gen = null; }
  }
  nextPattern() {
    const ph = this.script.phases[this.phase], self = this;
    if (!this.bag.length) { this.bag = ph.patterns.slice().sort(() => Math.random() - 0.5); if (this.bag.length > 1 && this.bag[0] === this.last) this.bag.push(this.bag.shift()); }
    const name = this.bag.shift(); this.last = name; this.current = name;
    const fn = this.script.patterns[name];
    return (function* () {
      if (fn) yield* fn(self, self.api);
      self.flags = {}; self.passable = false;
      yield* restGen(self, A.BALANCE.bossPunishWindowMs || 1100);   // punish window after every pattern
    })();
  }
  setAnim(name) { const a = this.sh.anims[name] ? name : ({ hide: 'atk3', stun: 'hurt' })[name] || 'idle'; if (this.anim !== a) { this.anim = a; this.at = 0; } }

  drawSelf(ctx, cx, cy, world) {
    const x = this.x - cx, y = this.y - cy;
    const big = sprite('shadow_l'), sw = Math.round(this.sh.w * 0.7);
    if (!big.placeholder && Math.abs(big.w - sw) <= 6) drawSprite(ctx, big, 'idle', 0, x, y - 1); else shadow(ctx, x, y, sw, Math.max(6, Math.round(sw * 0.27)));
    const blink = this.telling && Math.floor(this.at / 90) % 2 === 0;
    drawSprite(ctx, this.sh, this.anim, this.at, x, y - Math.round(this.z || 0), { flip: this.face < 0, flash: this.flash > 0 || blink });
  }
}

function* easeDark(w, to, ms) { const from = w.dark; let t = 0; while (t < ms) { t += yield; w.dark = from + (to - from) * Math.min(1, t / ms); } }
function* restGen(boss, ms) { boss.setAnim('idle'); let t = 0; while (t < ms / boss.speed) t += yield; }
function* phaseGen(boss) {
  const w = boss.world, data = boss.data;
  boss.invuln = true; boss.setAnim('phase'); audio.sfx('phase'); shake(4, 500);
  w.burst(boss.x, boss.y - boss.cy, 30, ['#fdfbf0', '#93d4ff', '#f39038'], { min: 60, max: 200, life: 800, big: 0.6 });
  boss.speed = boss.phase >= 1 ? (data.phase2SpeedMult || 1.1) : 1;
  let t = 0; while (t < 1300) t += yield;
  if (boss.script.onPhase) yield* boss.script.onPhase(boss, boss.api, boss.phase);
  boss.invuln = false; boss.bag = [];
}

/** Build the scripting API handed to boss patterns. All coordinates are world px; angles in radians; times in ms. */
export function makeApi(boss, world) {
  const B = A.BALANCE, minTell = B.bossTelegraphMinMs || 500;
  const pl = () => G.player;
  const api = {
    /** Telegraph pose: plays `anim`, blinks the boss, waits ms (never less than 500). */
    *tell(b, anim, ms) { b.setAnim(anim); b.telling = true; audio.sfx('tell', { pitch: 0.6 }); let t = 0; const dur = Math.max(minTell, ms / b.speed); while (t < dur) t += yield; b.telling = false; },
    /** Wait ms of game time (scaled by the phase speed). */
    *wait(ms) { let t = 0; while (t < ms / boss.speed) t += yield; },
    /** Wait exactly ms, ignoring phase speed (use for marker delays so the hit lines up). */
    *hold(ms) { let t = 0; while (t < ms) t += yield; },
    /** Walk to (x, y) at speed px/s. */
    *moveTo(b, x, y, speed) {
      b.setAnim('move'); let guard = 0;
      while (guard++ < 600) {
        const dx = x - b.x, dy = y - b.y, d = Math.hypot(dx, dy); if (d < 2) break;
        const dt = yield, step = Math.min(d, speed * b.speed * dt / 1000);
        b.face = dx >= 0 ? 1 : -1; const r = world.move(b, dx / d * step, dy / d * step, true); if (r.hitX && r.hitY) break;
      }
      b.setAnim('idle');
    },
    /** Dash along `angle` for `dist` px at `speed` px/s; hurts Kes on contact (dmg = ATK value) within opts.radius
     *  (default rad - 2, so a lane marker of width 2 * radius shows the exact hit area). Returns { hitWall, hit }. */
    *dash(b, angle, dist, speed, dmg, opts) {
      const o = opts || {}; let moved = 0, hit = false, hitWall = false;
      b.face = Math.cos(angle) >= 0 ? 1 : -1;
      while (moved < dist) {
        const dt = yield, step = speed * b.speed * dt / 1000;
        const r = world.move(b, Math.cos(angle) * step, Math.sin(angle) * step, true); moved += step;
        const p = pl();
        if (!hit && dmg && Math.hypot(p.x - b.x, p.y - 3 - (b.y - 4)) < (o.radius || b.rad - 2)) { hit = hurtPlayer(world, { atk: dmg, x: b.x - Math.cos(angle) * 10, y: b.y - Math.sin(angle) * 10, heavy: true, knock: 30 }); }
        if (Math.random() < 0.6) world.parts.push({ x: b.x + rnd(-12, 12), y: b.y - 2, vx: -Math.cos(angle) * 30, vy: -Math.sin(angle) * 30 - 10, life: 0, max: 300, c: '#d5dde6', s: 2, g: 0 });
        // the arena rect counts as a wall, so charges stop at the edge of the fighting floor
        const a = world.arenaRect, m = b.hw; let ox = false, oy = false;
        if (b.x < a.x + m) { b.x = a.x + m; ox = Math.cos(angle) < 0; } else if (b.x > a.x + a.w - m) { b.x = a.x + a.w - m; ox = Math.cos(angle) > 0; }
        if (b.y < a.y + 10) { b.y = a.y + 10; oy = Math.sin(angle) < 0; } else if (b.y > a.y + a.h - 2) { b.y = a.y + a.h - 2; oy = Math.sin(angle) > 0; }
        const wx = (r.hitX || ox) && Math.abs(Math.cos(angle)) > 0.3, wy = (r.hitY || oy) && Math.abs(Math.sin(angle)) > 0.3;
        if (wx || wy) { hitWall = true; api.wallHit = { x: wx, y: wy }; break; }
      }
      return { hitWall, hit };
    },
    /** Marker only (no damage): any zone shape, e.g. { kind:'line', x, y, angle, len, width, delay } to show a charge lane. */
    marker(o) { return world.zone({ kind: 'line', width: 16, ...o, visual: true, mark: true }); },
    /** Marked circle that hits after `delay`. */
    circle(o) { return world.zone({ kind: 'circle', atk: o.dmg, heavy: true, ...o, delay: Math.max(minTell, o.delay || minTell) }); },
    /** Marked rectangle starting at (x, y), pointing along angle. */
    line(o) { return world.zone({ kind: 'line', atk: o.dmg, heavy: true, width: 16, ...o, delay: Math.max(minTell, o.delay || minTell) }); },
    /** Marked wedge. spread in radians. */
    cone(o) { return world.zone({ kind: 'cone', atk: o.dmg, heavy: true, ...o, delay: Math.max(minTell, o.delay || minTell) }); },
    /** Expanding ring (dash through it). o: { x, y, speed, dmg, width, maxR } */
    ring(o) { audio.sfx('wave'); return world.zone({ kind: 'ring', atk: o.dmg, r: o.r || boss.rad, width: 8, maxR: 260, delay: 0, ...o }); },
    /** Rolling line hazard: a bar `len` wide travels `dist` px along `angle` after a marked `delay`. */
    wave(o) { return world.zone({ kind: 'wave', atk: o.dmg, width: 12, len: 64, dist: 200, speed: 120, pos: 0, ...o, delay: Math.max(minTell, o.delay || minTell) }); },
    /** One projectile. */
    shoot(o) { audio.sfx('shoot'); return world.shoot({ atk: o.dmg, life: 3000, sprite: 'orb', r: 5, ...o }); },
    /** count projectiles spread over spreadDeg around angle. */
    fan(o) { const n = o.count || 5, sp = (o.spreadDeg || 60) * Math.PI / 180; audio.sfx('shoot'); for (let i = 0; i < n; i++) world.shoot({ atk: o.dmg, life: 3000, sprite: 'orb', r: 5, ...o, angle: o.angle + (n > 1 ? -sp / 2 + sp * i / (n - 1) : 0) }); },
    /** Spawn a regular enemy (gives ember only). Returns it, or null if the cap is reached. */
    summon(type, x, y) {
      if (!A.ENEMIES[type]) return null;
      const max = (boss.data.params && boss.data.params.summonMax) || 4; if (world.enemies.filter(e => e.summoned && !e.dead).length >= max) return null;
      const e = new Enemy(type, x, y, { summoned: true }); e.aggro = true; world.enemies.push(e); world.fx('poof', x, y - 6); return e;
    },
    player() { const p = pl(); return { x: p.x, y: p.y }; },
    rand() { return Math.random(); },
    /** Walkable arena rect in px: { x, y, w, h, cx, cy } */
    arena() { const a = world.arenaRect; return { ...a, cx: a.x + a.w / 2, cy: a.y + a.h / 2 }; },
    setDark(v) { world.dark = clamp(v, 0, 1); },
    /** Ease the darkness to v over ms (generator). */
    easeDark(v, ms) { return easeDark(world, clamp(v, 0, 1), ms); },
    /** Map props with this sprite name (set p.anim, p.light, p.hidden on them). */
    props(name) { return world.props.filter(p => p.t === name); },
    /** onSettle only: index of the bossDefeat line on screen, -1 before the first. */
    settleLine() { return boss.settleLine; },
    shake(px, ms) { shake(px, ms || 250); },
    sfx(name) { audio.sfx(name); },
    // ---- extras
    anim(b, name) { b.setAnim(name); },
    face(b, x) { b.face = x >= b.x ? 1 : -1; },
    angleTo(x, y) { return Math.atan2(y - boss.y, x - boss.x); },
    /** ATK value for a named pattern from A.BOSSES[id].patternDmg (falls back to boss atk). */
    dmg(name) { const d = boss.data.patternDmg || {}; return d[name] != null ? d[name] : (boss.data.atk || 20); },
    param(name, dflt) { const p = boss.data.params || {}; return p[name] != null ? p[name] : dflt; },
    /** Self-stun (dizzy pose): an extra-long punish window. */
    *stun(b, ms) { b.setAnim('stun'); audio.sfx('stun'); b.dizzy = true; let t = 0; while (t < ms) t += yield; b.dizzy = false; b.setAnim('idle'); },
    /** Add / remove a prop at tile coords, e.g. hanging sheets. over:true draws above everything on the ground. */
    prop(t, tx, ty, opts) { return world.addProp({ t, x: tx, y: ty, ...(opts || {}) }); },
    removeProp(p) { world.removeProp(p); },
    burst(x, y, n, colors, o) { world.burst(x, y, n, colors, o); },
    /** Slowing puddle on the floor for ms. slow = speed multiplier (0.55 = 45% slower). No damage. */
    pool(o) { const p = { x: o.x, y: o.y, r: o.r || 14, life: o.ms || 3000, slow: o.slow || 0.6, color: o.color || '#24337a' }; world.pools.push(p); return p; },
    /** Shove Kes along `angle` by dist px over ms (no damage, ignores i-frames from dashing only if force is true). */
    push(o) { const p = pl(); if (p.dead || (p.invuln > 0 && !o.force)) return false; const v = (o.dist || 40) / ((o.ms || 280) / 1000); p.pushV = { x: Math.cos(o.angle) * v, y: Math.sin(o.angle) * v, ms: o.ms || 280 }; audio.sfx('dash'); return true; },
    /** Mark the current pattern as cancellable by Tollring (boss.flags.cancelled becomes true). */
    cancelable(tag) { boss.flags.cancelable = tag; },
    phase() { return boss.phase; },
  };
  return api;
}

/** Zones: advance timers, resolve hits on Kes (enemy side) or on the Rimed (player rings). */
export function updateZones(world, pl, dt, hitEnemyFn) {
  for (const z of world.zones) {
    z.t += dt;
    const px = pl.x, py = pl.y - 3;
    if (z.kind === 'ring') {
      z.r += z.speed * dt / 1000;
      if (z.r >= (z.maxR || 200)) { z.done = true; continue; }
      if (z.side === 'player') { for (const e of pl.targets) if (!e.dead && !z.hitSet.has(e) && Math.abs(Math.hypot(e.x - z.x, e.y - z.y) - z.r) < 8 + (e.rad || 8)) { z.hitSet.add(e); hitEnemyFn(world, e, { mult: z.power, knock: z.p.knock, hitstop: z.p.hitstop, canCrit: false, skill: true, area: true, fromX: z.x, fromY: z.y }); if (!e.dead && e.stunFor) e.stunFor(z.p.stunMs); } }
      else if (!z.hit && pl.invuln <= 0 && zoneHit(z, px, py)) { z.hit = true; hurtPlayer(world, { atk: z.atk, x: z.x, y: z.y, heavy: true, slow: z.slow }); }
      continue;
    }
    if (z.kind === 'wave') {
      if (z.t < z.delay) continue;
      if (!z.started) { z.started = true; audio.sfx('wave'); }
      z.pos += z.speed * dt / 1000;
      if (Math.random() < 0.5) { const ca = Math.cos(z.angle), sa = Math.sin(z.angle), o = rnd(-z.len / 2, z.len / 2); world.parts.push({ x: z.x + ca * z.pos - sa * o, y: z.y + sa * z.pos + ca * o, vx: -ca * 20, vy: -sa * 20 - 15, life: 0, max: 350, c: Math.random() < 0.5 ? '#fdfbf0' : '#78e2c6', s: 1, g: 0 }); }
      if (!z.hit && pl.invuln <= 0 && zoneHit(z, px, py)) { z.hit = true; hurtPlayer(world, { atk: z.atk, angle: z.angle, x: z.x, y: z.y, heavy: true }); }
      if (z.pos >= z.dist) z.done = true;
      continue;
    }
    if (z.t >= z.delay && !z.fired) {
      z.fired = true;
      if (z.visual) { /* skill flash only */ }
      else if (z.side === 'enemy') {
        if (zoneHit(z, px, py)) hurtPlayer(world, { atk: z.atk, x: z.x, y: z.y, heavy: z.heavy, slow: z.slow, root: z.root });
        if (world.onScreen(z.x, z.y, 60)) { audio.sfx(z.sfx || 'slam'); shake(z.kind === 'circle' && z.r > 20 ? 3 : 2, 180); }
        if (z.kind === 'circle') world.burst(z.x, z.y, 14, z.colors || ['#fdfbf0', '#d5dde6', '#78e2c6'], { min: 40, max: 130, up: 40, life: 500 });
        if (z.onFire) z.onFire(z);
      }
    }
    if (z.t >= z.delay + (z.mark ? 0 : z.visual ? 90 : 130)) z.done = true;
  }
  world.zones = world.zones.filter(z => !z.done);
  for (const p of world.pools) p.life -= dt;
  world.pools = world.pools.filter(p => p.life > 0);
}
import { zoneHits } from './world.js';
function zoneHit(z, px, py) { return zoneHits(z, px, py, 5); }
