// SIX DROWNED BELLS - the six lantern skills. Numbers come from src/data/skills.js; behaviour is keyed by params.kind.
import { A } from './assets.js';
import { G, stats, DIRS, DIR_ANGLE, angDiff, rnd } from './game.js';
import { audio } from '../engine/audio.js';
import { shake } from '../engine/gfx.js';
import { hitEnemy } from './combat.js';
import { input } from '../engine/input.js';

const FLAME = ['#fff39a', '#f7c42e', '#f39038', '#ee4f1c'];

/** Try to cast the selected skill. Returns true if a cast started. */
export function castSkill(pl, world) {
  const pd = G.pd, id = pd.skill, sk = A.SKILLS[id];
  if (!sk || !pd.skills.includes(id)) return false;
  if ((pl.cds[id] || 0) > 0) { audio.sfx('deny'); return false; }
  const p = sk.params || {}, need = p.minEmber || sk.cost;
  if (pl.ember < need) { audio.sfx('deny'); world.num(pl.x, pl.y - 28, 'NO EMBER', '#f39038'); G.hudPulse = 600; return false; }
  const spent = p.spendAll ? pl.ember : sk.cost;
  pl.ember -= spent; pl.cds[id] = sk.cooldownMs; pd.flags.usedSkill = true;
  const power = sk.power * pl.st.skillPower * (p.spendAll ? spent : 1);
  const fire = () => FIRE[p.kind] && FIRE[p.kind](pl, world, sk, p, power);
  if (p.castMs > 0) pl.cast = { t: 0, ms: p.castMs, fire, fired: false }; else fire();
  return true;
}

const each = (pl) => pl.targets.filter(e => !e.dead);
function hit(world, e, pl, power, p, extra) { return hitEnemy(world, e, { mult: power, knock: p.knock || 0, hitstop: p.hitstop, canCrit: false, skill: true, fromX: pl.x, fromY: pl.y - 4, heavy: (p.hitstop || 0) >= 8, ...(extra || {}) }); }

const FIRE = {
  // Flare Arc: a wide sweep of flame in front of Kes
  cone(pl, world, sk, p, power) {
    const ang = DIR_ANGLE[pl.face], half = (p.spreadDeg / 2) * Math.PI / 180; let n = 0;
    audio.sfx('flare'); shake(2, 120);
    for (let i = 0; i < 26; i++) { const a = ang + rnd(-half, half), d = rnd(8, p.range); world.parts.push({ x: pl.x + Math.cos(a) * d, y: pl.y - 6 + Math.sin(a) * d, vx: Math.cos(a) * 60, vy: Math.sin(a) * 60 - 20, life: 0, max: rnd(180, 420), c: FLAME[(Math.random() * 4) | 0], s: 2, g: -40 }); }
    world.fx('slash3', 0, 0, { dir: pl.face, follow: pl, ox: DIRS[pl.face][0] * 6, oy: -10 + DIRS[pl.face][1] * 6 });
    world.zone({ kind: 'cone', side: 'player', x: pl.x, y: pl.y - 4, angle: ang, spread: half * 2, len: p.range, delay: 1, t: 1, visual: true });
    for (const e of each(pl)) {
      if (n >= (p.maxTargets || 99)) break;
      const dx = e.x - pl.x, dy = e.y - 4 - (pl.y - 4), d = Math.hypot(dx, dy), rad = e.rad || 8;
      if (d > p.range + rad) continue;
      if (d > rad + 6 && Math.abs(angDiff(Math.atan2(dy, dx), ang)) > half) continue;
      hit(world, e, pl, power, p); n++;
    }
  },
  // Ember Lob: a coal that bounces once, then bursts
  lob(pl, world, sk, p, power) {
    const [dx, dy] = DIRS[pl.face];
    audio.sfx('shoot');
    world.lobs = world.lobs || [];
    world.lobs.push({ x: pl.x, y: pl.y - 2, dx, dy, t: 0, leg: 0, dist: p.firstDist, speed: p.speed, p, power, moved: 0 });
  },
  // Wickguard: blocks one hit and turns back shots
  shield(pl, world, sk, p, power) {
    pl.shield = { ms: p.durationMs, blocks: p.blocks || 1, reflect: p.reflect, mult: p.reflectSpeedMult || 1.5, iframes: p.iframesAfterBlockMs, power };
    audio.sfx('shield'); world.burst(pl.x, pl.y - 10, 10, ['#f7c42e', '#fff39a'], { min: 30, max: 60, g: 0, life: 300 });
  },
  // Coalstep: dash through foes, leave a burning trail
  dash(pl, world, sk, p, power) {
    const hitSet = new Set(); let last = { x: pl.x, y: pl.y };
    pl.startDash(input.axis(), { dist: p.dist, ms: p.ms, invulnMs: p.invulnMs, cooldownMs: 0 }, {
      trail(pl2, w) {
        for (const e of each(pl2)) if (!hitSet.has(e) && Math.hypot(e.x - pl2.x, e.y - pl2.y) < (e.rad || 8) + 10) { hitSet.add(e); hit(w, e, pl2, power, p); }
        if (Math.hypot(pl2.x - last.x, pl2.y - last.y) >= 8) { last = { x: pl2.x, y: pl2.y }; w.pools.push({ x: pl2.x, y: pl2.y - 1, r: p.trailWidth / 2 + 2, life: p.trailMs, color: '#ee4f1c', burn: { power: sk.power * pl2.st.skillPower * (p.trailPower / sk.power), tick: p.trailTickMs, t: 0 } }); }
      },
    });
    audio.sfx('flare');
  },
  // Tollring: an expanding ring that stuns
  ring(pl, world, sk, p, power) {
    audio.sfx('ring'); shake(2, 150);
    world.zone({ kind: 'ring', side: 'player', x: pl.x, y: pl.y - 4, r: 4, speed: p.speed, maxR: p.radius, width: p.width, delay: 0, hitSet: new Set(), p, power, sk });
    if (world.boss && world.boss.active) world.boss.onToll && world.boss.onToll(p);
  },
  // Firsthearth: everything at once
  burst(pl, world, sk, p, power) {
    audio.sfx('burst'); shake(p.shake || 3, 300);
    world.zone({ kind: 'circle', side: 'player', x: pl.x, y: pl.y - 4, r: p.radius, delay: 1, t: 1, visual: true });
    world.burst(pl.x, pl.y - 8, 40, FLAME, { min: 60, max: 220, g: -20, life: 700, big: 0.7 });
    for (const e of each(pl)) if (Math.hypot(e.x - pl.x, e.y - pl.y) <= p.radius + (e.rad || 8)) hit(world, e, pl, power, p, { heavy: true });
  },
};

/** Per-tick update for skill objects that live in the world (lobbed coals, player rings, burning trails). */
export function updateSkillFx(world, pl, dt) {
  if (world.lobs) {
    for (const l of world.lobs) {
      const step = l.speed * dt / 1000; l.x += l.dx * step; l.y += l.dy * step; l.moved += step; l.t += dt;
      l.z = Math.sin(Math.min(1, l.moved / l.dist) * Math.PI) * (l.leg ? 8 : 16);
      if (Math.random() < 0.5) world.parts.push({ x: l.x, y: l.y - l.z - 4, vx: 0, vy: -10, life: 0, max: 220, c: FLAME[(Math.random() * 4) | 0], s: 1, g: 0 });
      const wall = world.tileAt(l.x, l.y) === 1;
      if (l.moved >= l.dist || wall) {
        if (l.leg === 0 && !wall) { l.leg = 1; l.moved = 0; l.dist = l.p.bounceDist; audio.sfx('hit_light'); }
        else {
          l.done = true; audio.sfx('burst'); shake(2, 150);
          world.zone({ kind: 'circle', side: 'player', x: l.x, y: l.y, r: l.p.burstRadius, delay: 1, t: 1, visual: true });
          world.burst(l.x, l.y - 4, 18, FLAME, { min: 40, max: 140, g: -20, life: 500 });
          for (const e of each(pl)) if (Math.hypot(e.x - l.x, e.y - l.y) <= l.p.burstRadius + (e.rad || 8)) hitEnemy(world, e, { mult: l.power, knock: l.p.knock, hitstop: l.p.hitstop, canCrit: false, skill: true, area: true, fromX: l.x, fromY: l.y });
        }
      }
    }
    world.lobs = world.lobs.filter(l => !l.done);
  }
  for (const p of world.pools) {
    if (!p.burn) continue;
    p.burn.t -= dt;
    if (p.burn.t <= 0) { p.burn.t = p.burn.tick; for (const e of each(pl)) if (!e._burnT && Math.hypot(e.x - p.x, e.y - p.y) < p.r + (e.rad || 8)) { e._burnT = 1; hitEnemy(world, e, { mult: p.burn.power, knock: 0, hitstop: 0, canCrit: false, skill: true, area: true, fromX: p.x, fromY: p.y }); } }
  }
  for (const e of pl.targets) e._burnT = 0;
}

/** Draw lobbed coals (called from the play state after the world). */
export function drawSkillFx(ctx, world, cx, cy) {
  if (!world.lobs) return;
  for (const l of world.lobs) {
    const x = Math.round(l.x - cx), y = Math.round(l.y - cy);
    ctx.globalAlpha = 0.3; ctx.fillStyle = '#1a1528'; ctx.fillRect(x - 3, y - 1, 6, 2); ctx.globalAlpha = 1;
    const yy = y - Math.round(l.z) - 4;
    ctx.fillStyle = '#4a1f24'; ctx.fillRect(x - 3, yy - 3, 6, 6); ctx.fillStyle = '#ee4f1c'; ctx.fillRect(x - 2, yy - 2, 4, 4); ctx.fillStyle = '#fff39a'; ctx.fillRect(x - 1, yy - 2, 2, 2);
  }
}
