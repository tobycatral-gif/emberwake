// EMBERWAKE - combat resolution. One damage rule (BALANCE.damage) for every hit; every landed hit fires
// flash + knockback + particles + damage number + sound + hit-stop on the same frame.
import { A } from './assets.js';
import { G, stats, rnd } from './game.js';
import { shake } from '../engine/gfx.js';
import { audio } from '../engine/audio.js';

const FROST = ['#fdfbf0', '#dcf5ff', '#93d4ff'], WARM = ['#fff39a', '#f7c42e', '#f39038'];
const WORDS = ['word_crack', 'word_wham', 'word_krong'];

/**
 * Player hits an enemy or boss.
 * o: { mult, knock, hitstop, heavy, canCrit, fromX, fromY, skill, fixed (flat ATK value instead of player ATK) }
 * Returns damage dealt (0 if blocked or immune).
 */
export function hitEnemy(world, e, o) {
  if (e.dead || e.invuln) return 0;
  const B = A.BALANCE, st = stats();
  const ang = Math.atan2(e.y - o.fromY, e.x - o.fromX);
  if (e.blocks && e.blocks(o.fromX, o.fromY, o)) {
    audio.sfx('block'); world.burst(e.x - Math.cos(ang) * 8, e.y - 10, 5, ['#fdfbf0', '#a6aec2'], { angle: ang + Math.PI, spread: 0.9, min: 40, max: 90 });
    world.fx('hit_spark', e.x - Math.cos(ang) * 8, e.y - (e.cy || 10)); world.hitstop = Math.max(world.hitstop, 2);
    world.num(e.x, e.y - (e.top || 20) - 2, 'BLOCK', '#a6aec2');
    return 0;
  }
  const atk = o.fixed != null ? o.fixed : st.atk;
  const roll = o.canCrit === false ? { dmg: Math.max(1, Math.round(B.damage(atk, o.mult, e.def || 0) * rnd(0.92, 1.08))), crit: false }
    : B.rollDamage(atk, o.mult, e.def || 0, st.crit);
  const dmg = G.oneHit ? e.hp : roll.dmg;
  const heavy = !!o.heavy || roll.crit;
  e.hp -= dmg;
  const killed = e.hp <= 0;
  // 1 flash
  e.flash = roll.crit ? B.crit.flashFrames : 2;
  // 2 knockback (decays about 15% per frame; resisted by knockResist; bosses immune)
  if (!e.isBoss) { const k = (o.knock || 0) * (1 - ((e.p && e.p.knockResist) || 0)) * 9; e.kx = Math.cos(ang) * k; e.ky = Math.sin(ang) * k; }
  // 3 particles
  world.burst(e.x, e.y - (e.cy || 9), heavy ? 12 : 7, o.skill ? WARM : FROST, { angle: ang, spread: 0.8, min: 40, max: heavy ? 150 : 100, up: 20 });
  world.fx('hit_spark', e.x - Math.cos(ang) * 4, e.y - (e.cy || 10));
  // 4 number
  world.num(e.x, e.y - (e.top || 20) - (e.isBoss ? -8 : 4), dmg, roll.crit ? '#f7c42e' : '#fdfbf0', roll.crit);
  // 5 sound + hit-stop + shake, same frame
  let stop = (o.hitstop != null ? o.hitstop : heavy ? B.hitstop.heavy : B.hitstop.light) + (roll.crit ? B.crit.extraHitstop : 0);
  let fin = false;
  if (e.isBoss && e.onDamaged) fin = e.onDamaged(dmg);       // true on a phase break or the settling blow
  if (fin) { stop = B.hitstop.finisher; audio.sfx('finisher'); shake(4, 300); world.say('word_krong', e.x, e.y - (e.top || 44) + 4); }
  else {
    audio.sfx(roll.crit ? 'crit' : heavy ? 'hit_heavy' : 'hit_light');
    shake(heavy ? B.shake.heavy : B.shake.light, heavy ? B.shake.heavyMs : B.shake.lightMs);
    if (roll.crit || (killed && heavy)) world.say(WORDS[(Math.random() * 2) | 0], e.x, e.y - (e.top || 20) - 10);
  }
  world.hitstop = Math.max(world.hitstop, stop);
  if (e.onHit) e.onHit(o, killed);
  if (killed && !e.isBoss) e.die(world);
  return dmg;
}

/**
 * Something hurts Kes. src: { atk (ATK value), x, y, knock, heavy, root, slow:{mult,ms}, push:{angle,dist,ms}, noDamage }
 * Returns true if the hit landed.
 */
export function hurtPlayer(world, src) {
  const pl = G.player, B = A.BALANCE;
  if (!pl || pl.dead || pl.invuln > 0 || G.god || world.cutscene) return false;
  if (pl.shield && pl.shield.blocks > 0) {
    pl.shield.blocks--; pl.invuln = Math.max(pl.invuln, pl.shield.iframes || 400); if (pl.shield.blocks <= 0) pl.shield.ms = Math.min(pl.shield.ms, 150);
    audio.sfx('block'); world.fx('hit_spark', pl.x, pl.y - 12); world.num(pl.x, pl.y - 26, 'GUARD', '#f7c42e'); world.hitstop = Math.max(world.hitstop, 3);
    return false;
  }
  const st = stats();
  if (!src.noDamage) {
    const dmg = Math.max(1, Math.round(B.damage(src.atk, 1, st.def) * rnd(0.92, 1.08)));
    pl.hp = Math.max(0, pl.hp - dmg);
    world.num(pl.x, pl.y - 26, dmg, '#ea4a3c', true);
    pl.flash = 3; pl.invuln = B.iframesMs; pl.hurtT = 220;
    world.hitstop = Math.max(world.hitstop, B.hitstop.playerHurt);
    audio.sfx('hurt'); shake(src.heavy ? B.shake.heavy : 2, src.heavy ? B.shake.heavyMs : 140);
    world.burst(pl.x, pl.y - 10, 8, ['#ea4a3c', '#ffb3b8', '#fdfbf0'], { min: 40, max: 110, up: 20 });
  }
  const ang = src.angle != null ? src.angle : Math.atan2(pl.y - src.y, pl.x - src.x);
  const k = (src.knock != null ? src.knock : B.knockback.playerHurt) * 9;
  pl.kx = Math.cos(ang) * k; pl.ky = Math.sin(ang) * k;
  if (src.root && pl.rootImmune <= 0) { pl.root = src.root; pl.rootImmune = src.root + (src.rootImmune || 2500); world.num(pl.x, pl.y - 34, 'ROOTED', '#62c04a'); }
  if (src.slow) { pl.slow = { mult: src.slow.mult, ms: src.slow.ms }; }
  if (src.push) { const v = src.push.dist / (src.push.ms / 1000); pl.pushV = { x: Math.cos(src.push.angle) * v, y: Math.sin(src.push.angle) * v, ms: src.push.ms }; }
  pl.attack = null; pl.combo = 0;
  if (pl.hp <= 0 && !src.noDamage) pl.fall();
  return true;
}
