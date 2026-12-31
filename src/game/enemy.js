// SIX DROWNED BELLS - the Rimed (regular enemies). All eleven AI archetypes from docs/TECH.md; every attack has a telegraph
// (pose + blink + "!" + where useful a ground lane) of at least BALANCE.mobTelegraphMinMs.
import { A, sprite } from './assets.js';
import { G, rnd, rndInt, clamp, angDiff, lightRadius, giveXp, giveItem } from './game.js';
import { drawSprite, shadow, line, ring, disc } from '../engine/gfx.js';
import { text, FONT5 } from '../engine/font.js';
import { audio } from '../engine/audio.js';
import { hurtPlayer } from './combat.js';

const RANGED = { ranged: 1, turret: 1, gust: 1 };

export class Enemy {
  /** type = key in ENEMIES; opts: { idx (spawn index for thaw memory), summoned } */
  constructor(type, x, y, opts = {}) {
    const d = A.ENEMIES[type];
    this.type = type; this.d = d; this.p = d.params || {}; this.ai = d.ai; this.sh = sprite(d.sprite || type);
    this.x = x; this.y = y; this.hx = x; this.hy = y; this.hp = d.hp; this.maxHp = d.hp; this.def = d.def || 0;
    this.state = 'idle'; this.t = 0; this.cd = rnd(200, 900); this.face = 1; this.fa = Math.PI / 2; this.aim = 0;
    this.kx = 0; this.ky = 0; this.flash = 0; this.stagger = 0; this.aggro = false; this.dead = false; this.at = rnd(0, 400);
    this.fly = !!this.p.flying; this.rad = Math.max(7, Math.round(this.sh.w / 3)); this.hw = Math.max(5, Math.round(this.sh.w / 5));
    this.top = this.sh.ay; this.cy = Math.round(this.sh.ay * 0.45); this.idx = opts.idx; this.summoned = !!opts.summoned;
    this.orbit = rnd(0, Math.PI * 2); this.orbitDir = Math.random() < 0.5 ? -1 : 1; this.trailAcc = 0; this.vang = rnd(0, 6.28); this.hpShow = 0; this.strafe = Math.random() < 0.5 ? 1 : -1;
    this.isBoss = false; this.turnLock = 0; this.didHit = false; this.stun = 0; this.spawnT = opts.summoned ? 350 : 0;
  }

  /** shielded: is a hit coming from (fx, fy) blocked? Area bursts and stuns are never blocked. */
  blocks(fx, fy, o) {
    if (this.ai !== 'shielded' || this.stun > 0 || (o && o.area)) return false;
    const a = Math.atan2(fy - this.y, fx - this.x), arc = ((this.p.shieldArcDeg || 150) / 2) * Math.PI / 180;
    return Math.abs(angDiff(a, this.fa)) <= arc;
  }
  onHit(o, killed) {
    this.aggro = true; this.hpShow = 2200;
    if (killed) return;
    const res = this.p.knockResist || 0;
    if (res < 0.6 && this.state !== 'atk') { this.stagger = 170; if (this.state === 'tell') { this.state = 'chase'; this.t = 0; this.cd = Math.max(this.cd, 350); } }
  }
  stunFor(ms) { this.stun = ms; this.state = 'chase'; this.t = 0; }

  die(world) {
    this.dead = true;
    const pd = G.pd, d = this.d, R = A.BALANCE.summonedRewards || {};
    audio.sfx('thaw');
    world.fx('poof', this.x, this.y - 6);
    world.burst(this.x, this.y - this.cy, 10, ['#fdfbf0', '#dcf5ff', '#93d4ff'], { min: 20, max: 80, g: -30, life: 500 });
    world.ghosts.push({ sheet: this.sh, anim: 'move', frame: 0, flip: this.face < 0, x: this.x, y: this.y, life: 420 });
    const full = !this.summoned;
    if (full || R.ember) { let em = d.ember || 0; while (em > 0) { const n = Math.min(em, 3); world.drop('ember', this.x, this.y, { n }); em -= n; } }
    if (full) {
      // XP and coins are paid once per Rimed per chapter; after a refreeze the same one gives ember (and drops) only
      const paid = pd.paid[world.id] = pd.paid[world.id] || [], again = this.idx != null && paid.includes(this.idx);
      if (!again) { giveXp(d.xp || 0); if (this.idx != null) paid.push(this.idx); }
      const c = d.coins && !again ? rndInt(d.coins[0], d.coins[1]) : 0;
      if (c > 0) { const k = c > 6 ? 3 : c > 2 ? 2 : 1; let left = c; for (let i = 0; i < k; i++) { const n = i === k - 1 ? left : Math.floor(c / k); world.drop('coin', this.x, this.y, { n }); left -= n; } }
      for (const dr of (d.drops || [])) if (Math.random() < dr.chance) world.drop('item', this.x, this.y, { id: dr.item });
      if (this.idx != null) { (pd.thawed[world.id] = pd.thawed[world.id] || []).push(this.idx); }
      G.onEnemyThawed && G.onEnemyThawed(this);
    }
  }

  update(dt, world, pl) {
    if (this.flash > 0) this.flash--;
    if (this.hpShow > 0) this.hpShow -= dt;
    this.at += dt;
    if (this.spawnT > 0) { this.spawnT -= dt; return; }
    if (Math.abs(this.kx) + Math.abs(this.ky) > 4) { world.move(this, this.kx * dt / 1000, this.ky * dt / 1000, this.fly); this.kx *= 0.85; this.ky *= 0.85; } else this.kx = this.ky = 0;
    if (this.stun > 0) { this.stun -= dt; return; }
    if (this.stagger > 0) { this.stagger -= dt; return; }
    if (this.cd > 0) this.cd -= dt;
    if (this.turnLock > 0) this.turnLock -= dt;
    const p = this.p, dx = pl.x - this.x, dy = pl.y - this.y, d = Math.hypot(dx, dy) || 0.001;
    const seen = !pl.dead && world.onScreen(this.x, this.y, 8);
    if (!this.aggro) {
      if (seen && d < (p.aggro || 90) && (this.fly || world.clearLine(this.x, this.y - 3, pl.x, pl.y - 3))) { this.aggro = true; this.cd = Math.max(this.cd, 400); }
      else { this.idle(dt, world); return; }
    } else if (pl.dead || (Math.hypot(this.x - this.hx, this.y - this.hy) > (p.leash || 170) && d > (p.aggro || 90))) { this.aggro = false; this.state = 'idle'; return; }
    this.t += dt;
    if (this.state === 'idle') { this.state = 'chase'; this.t = 0; }
    if (this.state === 'chase' && this.ai !== 'shielded') this.face = dx >= 0 ? 1 : -1;
    (AI[this.ai] || AI.chaser)(this, dt, world, pl, dx, dy, d);
    // gentle separation so groups do not stack
    for (const o of world.enemies) { if (o === this || o.dead) continue; const ex = this.x - o.x, ey = this.y - o.y, ed = Math.hypot(ex, ey); if (ed < 12 && ed > 0.01) world.move(this, ex / ed * 0.4, ey / ed * 0.4, this.fly); }
  }
  idle(dt, world) {
    // drift back toward the spawn point, otherwise bob in place
    const dx = this.hx - this.x, dy = this.hy - this.y, d = Math.hypot(dx, dy);
    if (d > 6 && this.d.spd) { this.go(world, dx / d, dy / d, this.d.spd * 0.5, dt); this.face = dx >= 0 ? 1 : -1; }
  }
  go(world, nx, ny, spd, dt) { return world.move(this, nx * spd * dt / 1000, ny * spd * dt / 1000, this.fly); }
  startTell(world, pl, ms) {
    this.state = 'tell'; this.t = 0; this.aim = Math.atan2(pl.y - this.y, pl.x - this.x); this.didHit = false;
    this.tellMs = Math.max(A.BALANCE.mobTelegraphMinMs || 300, ms || this.p.telegraphMs || 400);
    if (this.ai !== 'shielded') this.face = Math.cos(this.aim) >= 0 ? 1 : -1;
    if (world.onScreen(this.x, this.y)) audio.sfx('tell');
  }
  /** Melee strike in front: hits Kes once if within reach and roughly along the aim. */
  strike(world, pl, reach, extra) {
    if (this.didHit) return false;
    const dx = pl.x - this.x, dy = pl.y - this.y, d = Math.hypot(dx, dy);
    if (d <= reach && (d < 10 || Math.abs(angDiff(Math.atan2(dy, dx), this.aim)) < 1.1)) {
      this.didHit = true;
      return hurtPlayer(world, { atk: this.d.atk * (this.p.dmgMult || 1), x: this.x, y: this.y, ...(extra || {}) });
    }
    return false;
  }

  drawSelf(ctx, cx, cy, world) {
    const x = this.x - cx, y = this.y - cy, pl = G.player;
    let alpha = 1;
    if (this.ai === 'lurker' && pl) {
      const d = Math.hypot(pl.x - this.x, pl.y - this.y), lit = d <= lightRadius() + 6 || this.state === 'tell' || this.state === 'atk' || this.flash > 0 || this.stun > 0;
      if (!lit) {
        if (this.p.rippleHint && Math.floor((world.time + this.at) / 500) % 3 === 0) { ctx.globalAlpha = 0.35; ring(ctx, x, y - 1, 6, 3, '#93d4ff'); ctx.globalAlpha = 1; }
        return;
      }
    }
    if (this.spawnT > 0) alpha = 0.5;
    const hover = this.fly ? Math.round(Math.sin((world.time + this.at) / 220) * 2) : 0;
    shadow(ctx, x, y, Math.round(this.sh.w / 2) - (this.fly ? 2 : 0), 4);
    if (this.ai === 'shielded' && this.stun <= 0) {   // shield arc on the ground, in front
      const arc = ((this.p.shieldArcDeg || 150) / 2) * Math.PI / 180; ctx.fillStyle = this.turnLock > 0 ? '#747b96' : '#d5dde6';
      for (let a = -arc; a <= arc; a += 0.22) ctx.fillRect(Math.round(x + Math.cos(this.fa + a) * 12), Math.round(y - 2 + Math.sin(this.fa + a) * 8), 2, 2);
    }
    let anim = 'move', t = this.at;
    if (this.state === 'tell') { anim = 'tell'; t = this.t; } else if (this.state === 'atk') { anim = 'atk'; t = this.t; }
    if (this.stagger > 0 || this.stun > 0) anim = 'hurt';
    const blink = this.state === 'tell' && Math.floor(this.t / 70) % 2 === 0;
    drawSprite(ctx, this.sh, anim, t, x, y - (this.fly ? 6 : 0) + hover, { flip: this.face < 0, flash: this.flash > 0 || blink, alpha });
    if (this.state === 'tell') {
      text(ctx, '!', x, y - this.sh.ay - (this.fly ? 10 : 4), { color: '#f7c42e', outline: '#1a1528', align: 'center' });
      if (this.ai === 'charger' || this.p.lineMarker) { const L = this.p.dashDist || 80; ctx.globalAlpha = 0.5; for (let s = 10; s < L; s += 8) { ctx.fillStyle = '#ea4a3c'; ctx.fillRect(Math.round(x + Math.cos(this.aim) * s), Math.round(y - 2 + Math.sin(this.aim) * s), 3, 2); } ctx.globalAlpha = 1; }
      if (this.ai === 'homing') { ctx.globalAlpha = 0.6; ring(ctx, x, y - 2, 16, 10, '#ea4a3c'); ctx.globalAlpha = 1; }
    }
    if (this.stun > 0) { const k = Math.floor(world.time / 120) % 3; ctx.fillStyle = '#f7c42e'; ctx.fillRect(Math.round(x - 6 + k * 5), Math.round(y - this.sh.ay - 2), 2, 2); ctx.fillRect(Math.round(x + 4 - k * 4), Math.round(y - this.sh.ay - 4), 2, 2); }
    if (this.hpShow > 0 && this.hp < this.maxHp) {
      const w = Math.max(16, Math.round(this.sh.w * 0.66)), bx = Math.round(x - w / 2), by = Math.round(y + 3);
      ctx.fillStyle = '#1a1528'; ctx.fillRect(bx - 1, by - 1, w + 2, 4); ctx.fillStyle = '#5c1228'; ctx.fillRect(bx, by, w, 2);
      ctx.fillStyle = '#ea4a3c'; ctx.fillRect(bx, by, Math.max(1, Math.round(w * this.hp / this.maxHp)), 2);
    }
  }
}

// one function per archetype: (e, dt, world, pl, dx, dy, d)
const melee = (extraOnHit) => (e, dt, world, pl, dx, dy, d) => {
  const p = e.p, range = p.range || 18;
  if (e.state === 'chase') {
    if (d > range - 2) e.go(world, dx / d, dy / d, e.d.spd, dt);
    if (d <= range + 2 && e.cd <= 0 && (!p.attacksOnlyWhenLit || d <= lightRadius())) e.startTell(world, pl);
  } else if (e.state === 'tell') { if (e.t >= e.tellMs) { e.state = 'atk'; e.t = 0; audio.sfx('swing', { pitch: 0.8 }); } }
  else if (e.state === 'atk') {
    const L = p.lungeDist || 8;
    if (e.t < 130) e.go(world, Math.cos(e.aim), Math.sin(e.aim), L / 0.13, dt);
    e.strike(world, pl, range + 8, extraOnHit ? extraOnHit(e) : null);
    if (e.t >= 260) { e.state = 'chase'; e.t = 0; e.cd = p.cooldownMs || 1300; if (e.ai === 'shielded') e.turnLock = p.turnLockAfterAtkMs || 900; }
  }
};
function shooters(world) { let n = 0; for (const o of world.enemies) if (!o.dead && RANGED[o.ai] && (o.state === 'tell' || o.state === 'atk')) n++; return n; }
const ranged = (kind) => (e, dt, world, pl, dx, dy, d) => {
  const p = e.p, range = p.range || 96, keep = p.keepAway || 0;
  if (e.state === 'chase') {
    if (e.d.spd) {
      if (d < keep) { const r = e.go(world, -dx / d, -dy / d, e.d.spd, dt); if (r.hitX || r.hitY) e.go(world, -dy / d * e.strafe, dx / d * e.strafe, e.d.spd, dt); }
      else if (d > range - 8) e.go(world, dx / d, dy / d, e.d.spd, dt);
      else { const r = e.go(world, -dy / d * e.strafe, dx / d * e.strafe, e.d.spd * 0.4, dt); if (r.hitX || r.hitY) e.strafe *= -1; }
    }
    if (e.cd <= 0 && d <= range + 8 && world.onScreen(e.x, e.y, -8) && shooters(world) < (A.BALANCE.maxActiveShooters || 2)) e.startTell(world, pl);
  } else if (e.state === 'tell') {
    if (e.t >= e.tellMs) {
      e.state = 'atk'; e.t = 0; audio.sfx(kind === 'gust' ? 'dash' : 'shoot');
      const n = p.volley || 1, spread = (p.volleySpreadDeg || 0) * Math.PI / 180;
      for (let i = 0; i < n; i++) {
        const a = e.aim + (n > 1 ? -spread / 2 + spread * i / (n - 1) : 0);
        world.shoot({ x: e.x + Math.cos(a) * 8, y: e.y - 2 + Math.sin(a) * 4, angle: a, speed: p.projSpeed || 90, life: p.projLifeMs || 1500, atk: e.d.atk * (p.dmgMult || 1),
          sprite: p.projectile || 'drip', r: kind === 'gust' ? (p.gustWidth || 20) / 2 : 4,
          slow: p.slowMult && kind !== 'gust' ? { mult: p.slowMult, ms: p.slowMs || 1200 } : null,
          push: kind === 'gust' ? { angle: a, dist: p.pushDist || 40, ms: p.pushMs || 280 } : null, gust: kind === 'gust' });
      }
    }
  } else if (e.state === 'atk') { if (e.t >= 300) { e.state = 'chase'; e.t = 0; e.cd = p.cooldownMs || 2400; } }
};

const AI = {
  chaser: melee(),
  lurker: melee(),
  grabber: melee(e => ({ root: e.p.rootMs || 900, rootImmune: e.p.rootImmuneMs || 2500, knock: 0 })),
  shielded(e, dt, world, pl, dx, dy, d) {
    if (e.turnLock <= 0 && e.state !== 'atk') { const want = Math.atan2(dy, dx), diff = angDiff(want, e.fa), max = (e.p.turnDegPerSec || 110) * Math.PI / 180 * dt / 1000; e.fa += clamp(diff, -max, max); }
    e.face = Math.cos(e.fa) >= 0 ? 1 : -1;
    melee()(e, dt, world, pl, dx, dy, d);
    if (e.state === 'tell') e.aim = e.fa;
  },
  trail(e, dt, world, pl, dx, dy, d) {
    const bx = e.x, by = e.y;
    melee()(e, dt, world, pl, dx, dy, d);
    e.trailAcc += Math.hypot(e.x - bx, e.y - by);
    if (e.trailAcc >= (e.p.trailEveryPx || 12)) { e.trailAcc = 0; world.pools.push({ x: e.x, y: e.y - 1, r: (e.p.trailWidth || 12) / 2 + 3, life: e.p.trailMs || 3000, slow: e.p.slowMult || 0.6, color: '#2d2a45' }); }
  },
  swarm(e, dt, world, pl, dx, dy, d) {
    const p = e.p, range = p.range || 14;
    if (e.state === 'chase') {
      e.orbit += e.orbitDir * dt / 1000 * 1.6;
      const od = p.orbitDist || 30, tx = pl.x + Math.cos(e.orbit) * od, ty = pl.y + Math.sin(e.orbit) * od * 0.7, ox = tx - e.x, oy = ty - e.y, o = Math.hypot(ox, oy) || 1;
      const r = e.go(world, ox / o, oy / o, e.d.spd * (o > 6 ? 1 : 0.3), dt); if (r.hitX || r.hitY) e.orbitDir *= -1;
      let attackers = 0; for (const s of world.enemies) if (s !== e && !s.dead && s.ai === 'swarm' && (s.state === 'tell' || s.state === 'atk')) attackers++;
      if (e.cd <= 0 && d < od + 14 && attackers < (p.maxAttackers || 2)) e.startTell(world, pl);
    } else if (e.state === 'tell') { if (e.t >= e.tellMs) { e.state = 'atk'; e.t = 0; e.aim = Math.atan2(pl.y - e.y, pl.x - e.x); } }
    else if (e.state === 'atk') {
      if (e.t < 200) e.go(world, Math.cos(e.aim), Math.sin(e.aim), 190, dt);
      e.strike(world, pl, range + 4);
      if (e.t >= 320) { e.state = 'chase'; e.t = 0; e.cd = (p.cooldownMs || 1100) + rnd(0, 500); }
    }
  },
  charger(e, dt, world, pl, dx, dy, d) {
    const p = e.p, range = p.range || 84;
    if (e.state === 'chase') {
      if (d > range) e.go(world, dx / d, dy / d, e.d.spd, dt);
      else if (d < range * 0.45) e.go(world, -dx / d, -dy / d, e.d.spd * 0.6, dt);
      else { const r = e.go(world, -dy / d * e.strafe, dx / d * e.strafe, e.d.spd * 0.5, dt); if (r.hitX || r.hitY) e.strafe *= -1; }
      if (e.cd <= 0 && d <= range + 6) e.startTell(world, pl);
    } else if (e.state === 'tell') { if (e.t >= e.tellMs) { e.state = 'atk'; e.t = 0; e.moved = 0; audio.sfx('dash', { pitch: 0.8 }); } }
    else if (e.state === 'atk') {
      const sp = p.dashSpeed || 220, step = sp * dt / 1000;
      const r = world.move(e, Math.cos(e.aim) * step, Math.sin(e.aim) * step, e.fly && false);
      e.moved += step;
      if (!e.didHit && Math.hypot(pl.x - e.x, pl.y - e.y) < 13) { e.didHit = true; hurtPlayer(world, { atk: e.d.atk * (p.dmgMult || 1), x: e.x - Math.cos(e.aim) * 6, y: e.y - Math.sin(e.aim) * 6 }); }
      const wall = (r.hitX && Math.abs(Math.cos(e.aim)) > 0.4) || (r.hitY && Math.abs(Math.sin(e.aim)) > 0.4);
      if (wall) { e.stunFor(p.stunOnWallMs || 700); e.cd = p.cooldownMs || 2000; audio.sfx('stun'); world.burst(e.x, e.y - 8, 6, ['#fdfbf0', '#f7c42e'], { min: 30, max: 80 }); }
      else if (e.moved >= (p.dashDist || 88)) { e.state = 'rest'; e.t = 0; }
    } else if (e.state === 'rest') { if (e.t >= (p.recoverMs || 500)) { e.state = 'chase'; e.t = 0; e.cd = p.cooldownMs || 2000; } }
  },
  ranged: ranged('shot'),
  turret: ranged('shot'),
  gust: ranged('gust'),
  homing(e, dt, world, pl, dx, dy, d) {
    const p = e.p, want = Math.atan2(dy, dx);
    if (e.state === 'chase' || e.state === 'tell') {
      const max = (p.turnDegPerSec || 100) * Math.PI / 180 * dt / 1000; e.vang += clamp(angDiff(want, e.vang), -max, max);
      e.go(world, Math.cos(e.vang), Math.sin(e.vang), e.d.spd * (e.state === 'tell' ? 0.6 : 1), dt);
      if (e.state === 'chase' && e.cd <= 0 && d < 30) e.startTell(world, pl);
      else if (e.state === 'tell' && e.t >= e.tellMs) { e.state = 'atk'; e.t = 0; }
    } else if (e.state === 'atk') {
      e.go(world, Math.cos(e.vang), Math.sin(e.vang), e.d.spd * 1.6, dt);
      if (!e.didHit && d < (p.range || 10) + 9) { e.didHit = true; hurtPlayer(world, { atk: e.d.atk, x: e.x, y: e.y, slow: p.slowMult ? { mult: p.slowMult, ms: p.slowMs || 1000 } : null }); }
      if (e.t >= 450 || e.didHit) { e.state = 'back'; e.t = 0; }
    } else if (e.state === 'back') {
      e.go(world, -dx / d, -dy / d, e.d.spd, dt); e.vang = want + Math.PI;
      if (e.t >= (p.backOffMs || 900)) { e.state = 'chase'; e.t = 0; e.cd = p.cooldownMs || 1500; }
    }
  },
};
export const ARCHETYPES = Object.keys(AI);

/** Projectiles: move, hit Kes or (if reflected / thrown by Kes) the Rimed. */
export function updateShots(world, pl, dt, hitEnemyFn) {
  for (const s of world.shots) {
    s.t += dt; s.x += s.vx * dt / 1000; s.y += s.vy * dt / 1000;
    if (s.t >= s.life || world.tileAt(s.x, s.y) === 1 || !world.onScreen(s.x, s.y, 12)) { s.done = true; if (world.onScreen(s.x, s.y)) world.burst(s.x, s.y - s.z, 4, ['#93d4ff', '#fdfbf0'], { min: 15, max: 50, life: 250 }); continue; }
    if (s.side === 'enemy') {
      if (pl.dead) continue;
      if (Math.hypot(pl.x - s.x, pl.y - 4 - s.y) < s.r + 5) {
        if (pl.shield && pl.shield.reflect && !s.gust) {
          s.side = 'player'; s.vx *= -pl.shield.mult; s.vy *= -pl.shield.mult; s.t = 0; s.power = pl.shield.power; pl.shield.blocks--; if (pl.shield.blocks <= 0) pl.shield.ms = Math.min(pl.shield.ms, 200);
          audio.sfx('block'); world.fx('hit_spark', s.x, s.y - s.z); continue;
        }
        if (pl.invuln > 0 && !s.gust) continue;       // dashes pass through shots
        const landed = hurtPlayer(world, { atk: s.atk, x: s.x - s.vx * 0.05, y: s.y - s.vy * 0.05, slow: s.slow, push: s.push, noDamage: s.gust && !s.atk, heavy: s.heavy });
        if (landed || !s.gust) s.done = true;
      }
    } else {
      for (const e of pl.targets) if (!e.dead && Math.hypot(e.x - s.x, e.y - 6 - s.y) < s.r + (e.rad || 8)) { hitEnemyFn(world, e, { mult: s.power || 1, knock: 10, canCrit: false, skill: true, fromX: s.x - s.vx, fromY: s.y - s.vy }); s.done = true; break; }
    }
  }
  world.shots = world.shots.filter(s => !s.done);
}
