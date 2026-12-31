// SIX DROWNED BELLS - Kes: 8-way movement, 3-hit combo, dash with i-frames, lantern skills, quick item, hurt, falling.
import { A, sprite } from './assets.js';
import { G, DT, stats, clamp, rnd, angDiff, DIRS, DIR_ANGLE, itemCount, giveItem, lightRadius } from './game.js';
import { input } from '../engine/input.js';
import { audio } from '../engine/audio.js';
import { drawSprite, shadow, getAnim, animIndex, shake, disc, ring } from '../engine/gfx.js';
import { hitEnemy } from './combat.js';
import { castSkill, updateSkillFx } from './skills.js';

export class Player {
  constructor(x, y) {
    this.x = x; this.y = y; this.hw = 5; this.face = 'down'; this.sh = sprite('hero');
    const st = stats();
    this.hp = st.hp; this.ember = 0; this.st = st;
    this.anim = 'idle_down'; this.at = 0; this.kx = 0; this.ky = 0;
    this.attack = null; this.combo = 0; this.comboT = 0; this.dash = null; this.dashCd = 0; this.invuln = 0; this.flash = 0; this.hurtT = 0;
    this.cast = null; this.cds = {}; this.itemCd = 0; this.root = 0; this.rootImmune = 0; this.slow = null; this.pushV = null; this.shield = null;
    this.dead = false; this.deadT = 0; this.moving = false; this.lowHpT = 0; this.stepT = 0; this.frozen = false; this.regenAcc = 0;
  }
  refresh() { const st = stats(); this.st = st; this.hp = Math.min(this.hp, st.hp); this.ember = Math.min(this.ember, st.ember); }
  get targets() { const w = G.world; return w.boss && w.boss.active && !w.boss.dead ? w.enemies.concat([w.boss]) : w.enemies; }

  update(dt, world) {
    const B = A.BALANCE; this.st = stats(); const st = this.st;
    this.at += dt;
    if (this.flash > 0) this.flash--;
    for (const k of ['invuln', 'hurtT', 'dashCd', 'itemCd', 'root', 'rootImmune']) if (this[k] > 0) this[k] = Math.max(0, this[k] - dt);
    for (const k in this.cds) if (this.cds[k] > 0) this.cds[k] = Math.max(0, this.cds[k] - dt);
    if (this.slow) { this.slow.ms -= dt; if (this.slow.ms <= 0) this.slow = null; }
    if (this.shield) { this.shield.ms -= dt; if (this.shield.ms <= 0) this.shield = null; }
    if (this.dead) { this.deadT += dt; this.anim = 'dead'; return; }
    // slow ember regen while in a Hollow
    if (world.def.tileset !== 'town' && this.ember < st.ember) { this.regenAcc += st.emberRegen * dt / 1000; if (this.regenAcc >= 1) { this.ember = Math.min(st.ember, this.ember + 1); this.regenAcc -= 1; } }
    // knockback (decays 15% a frame) and forced pushes
    if (Math.abs(this.kx) + Math.abs(this.ky) > 4) { world.move(this, this.kx * dt / 1000, this.ky * dt / 1000); this.kx *= 0.85; this.ky *= 0.85; } else this.kx = this.ky = 0;
    if (this.pushV) { world.move(this, this.pushV.x * dt / 1000, this.pushV.y * dt / 1000); this.pushV.ms -= dt; if (this.pushV.ms <= 0) this.pushV = null; }
    if (this.frozen) { this.setAnim('idle_' + this.face); return; }

    const ax = input.axis(); const moving = !!(ax.x || ax.y);
    // ---- dash
    if (this.dash) {
      const d = this.dash; const step = d.speed * dt / 1000;
      const r = world.move(this, d.dx * step, d.dy * step);
      d.t += dt; d.ghostT -= dt;
      if (d.ghostT <= 0) { d.ghostT = 40; const fr = this.frameInfo(); world.ghosts.push({ sheet: this.sh, anim: fr.name, frame: fr.idx, flip: false, x: this.x, y: this.y, life: 160, sortBias: -1 }); }
      if (d.trail) d.trail(this, world);
      if (d.t >= d.ms) this.dash = null;
      this.setAnim('walk_' + this.face);
      return;
    }
    if (input.buffered('dash') && this.dashCd <= 0 && this.root <= 0) { this.startDash(ax, B.dash); return; }
    // ---- casting a skill
    if (this.cast) { this.cast.t += dt; this.setAnim(this.sh.anims.cast ? 'cast' : 'atk_' + this.face); if (!this.cast.fired && this.cast.t >= this.cast.ms) { this.cast.fired = true; this.cast.fire(); } if (this.cast.t >= this.cast.ms + 140) this.cast = null; return; }
    if (input.buffered('skill')) { if (castSkill(this, world)) return; }
    if (input.pressed('swap')) this.swapSkill();
    if (input.buffered('potion', 100)) this.useQuick(world);
    // ---- attack combo
    if (this.attack) {
      const a = this.attack; a.t += dt;
      if (!a.live && a.t >= 40) { a.live = true; }
      if (a.live && a.t <= 150) this.swingHits(world, a);
      if (a.t >= a.ms) {
        this.attack = null; this.comboT = B.attack.comboResetMs;
        if (input.buffered('attack', B.attack.bufferMs)) this.startAttack(world, ax);
      } else { this.setAnim('atk_' + this.face, true); if (a.t < 90) world.move(this, a.dx * B.attack.stepPx * dt / 90, a.dy * B.attack.stepPx * dt / 90); return; }
    } else {
      if (this.comboT > 0) { this.comboT -= dt; if (this.comboT <= 0) this.combo = 0; }
      if (input.buffered('attack', B.attack.bufferMs)) { this.startAttack(world, ax); return; }
    }
    // ---- walk
    if (moving && this.root <= 0) {
      let spd = st.spd * (this.slow ? this.slow.mult : 1);
      // puddles are drawn as an ellipse 0.7 as tall as wide; slow only on the ink you can see
      for (const p of world.pools) if (p.slow && Math.hypot(this.x - p.x, (this.y - p.y) / 0.7) < p.r) { spd *= p.slow; break; }
      world.move(this, ax.x * spd * dt / 1000, ax.y * spd * dt / 1000);
      this.setFacing(ax);
      this.setAnim('walk_' + this.face);
      this.stepT += dt;
    } else this.setAnim('idle_' + this.face);
    this.moving = moving;
  }

  setFacing(ax) {
    const horiz = ax.x > 0 ? 'right' : ax.x < 0 ? 'left' : null, vert = ax.y > 0 ? 'down' : ax.y < 0 ? 'up' : null;
    if (horiz && vert) { if (this.face !== horiz && this.face !== vert) this.face = horiz; }
    else this.face = horiz || vert || this.face;
  }
  setAnim(name, restartOk) { if (this.anim !== name) { this.anim = name; this.at = 0; } }
  frameInfo() { const r = getAnim(this.sh, this.anim) || getAnim(this.sh, 'idle_down'); return { name: this.anim, idx: animIndex(r.anim, this.at) }; }

  startAttack(world, ax) {
    const B = A.BALANCE;
    if (ax.x || ax.y) this.setFacing(ax);
    const i = this.combo % B.combo.length, c = B.combo[i];
    // aim assist: lean toward the nearest target within 45 degrees and 28 px of the swing, never turn around
    let ang = DIR_ANGLE[this.face], best = null, bd = 1e9;
    for (const e of this.targets) {
      if (e.dead || e.hidden) continue;
      const d = Math.hypot(e.x - this.x, e.y - this.y) - (e.rad || 8);
      const a = Math.atan2(e.y - this.y, e.x - this.x);
      if (d < B.attack.aimAssistPx && Math.abs(angDiff(a, ang)) <= B.attack.aimAssistDeg * Math.PI / 180 && d < bd) { best = a; bd = d; }
    }
    if (best != null) ang = best;
    const [dx, dy] = DIRS[this.face];
    this.attack = { i, t: 0, ms: c.ms, ang, dx, dy, hit: new Set(), live: false, c };
    this.combo = i + 1; this.at = 0; this.anim = 'atk_' + this.face;
    audio.sfx(i === 2 ? 'swing_heavy' : 'swing');
    world.fx('slash' + (i + 1), 0, 0, { dir: this.face, follow: this, ox: dx * 4, oy: -10 + dy * 4 });
  }
  swingHits(world, a) {
    const B = A.BALANCE, reach = B.attack.reach + (a.i === 2 ? 4 : 0), half = (B.attack.arcDeg / 2) * Math.PI / 180;
    for (const e of this.targets) {
      if (e.dead || a.hit.has(e)) continue;
      const dx = e.x - this.x, dy = (e.y - Math.min(8, e.cy || 4)) - (this.y - 4), d = Math.hypot(dx, dy), rad = e.rad || 8;
      if (d > reach + rad) continue;
      if (d > rad + 6 && Math.abs(angDiff(Math.atan2(dy, dx), a.ang)) > half) continue;
      a.hit.add(e);
      hitEnemy(world, e, { mult: a.c.mult, knock: a.c.knock, hitstop: a.c.hitstop, heavy: a.i === 2, fromX: this.x, fromY: this.y - 4 });
    }
  }
  startDash(ax, d, extra) {
    let dx = ax.x, dy = ax.y;
    if (!dx && !dy) { [dx, dy] = DIRS[this.face]; } else this.setFacing(ax);
    const len = Math.hypot(dx, dy) || 1;
    this.dash = { dx: dx / len, dy: dy / len, t: 0, ms: d.ms, speed: d.dist / (d.ms / 1000), ghostT: 0, ...(extra || {}) };
    this.invuln = Math.max(this.invuln, d.invulnMs); this.dashCd = d.cooldownMs != null ? d.cooldownMs : A.BALANCE.dash.cooldownMs;
    this.attack = null; this.kx = this.ky = 0;
    audio.sfx('dash');
    G.world.burst(this.x, this.y - 2, 5, ['#d5dde6', '#a6aec2'], { min: 10, max: 40, g: 0, life: 260 });
  }
  swapSkill() {
    const pd = G.pd, order = A.SKILL_ORDER.filter(s => pd.skills.includes(s));
    if (order.length < 2) return;
    pd.skill = order[(order.indexOf(pd.skill) + 1) % order.length];
    audio.sfx('menu_move'); G.toast(A.SKILLS[pd.skill].name);
  }
  useQuick(world) {
    const pd = G.pd, id = pd.quick, it = A.ITEMS[id];
    if (!it || !itemCount(id)) { audio.sfx('deny'); return false; }
    return this.useItem(id, world);
  }
  /** Use a consumable. Returns true if it was used. */
  useItem(id, world = G.world) {
    const it = A.ITEMS[id], st = this.st; if (!it || it.type !== 'consumable' || !itemCount(id) || this.dead) return false;
    if (this.itemCd > 0) { audio.sfx('deny'); return false; }
    const ef = it.effect || {};
    if (ef.auto) { audio.sfx('deny'); G.toast('The Spare Wick works by itself.'); return false; }
    if (ef.healPct && this.hp >= st.hp) { audio.sfx('deny'); G.toast('HP is already full.'); return false; }
    if (ef.emberPct && !ef.healPct && this.ember >= st.ember) { audio.sfx('deny'); G.toast('Ember is already full.'); return false; }
    G.pd.items[id]--; this.itemCd = A.BALANCE.potionCooldownMs;
    if (ef.healPct) { const n = Math.round(st.hp * ef.healPct); this.hp = Math.min(st.hp, this.hp + n); world.num(this.x, this.y - 28, '+' + n, '#62c04a', true); world.burst(this.x, this.y - 10, 8, ['#62c04a', '#b6ea62', '#fdfbf0'], { min: 20, max: 60, g: -60, life: 500 }); }
    if (ef.emberPct) { const n = Math.round(st.ember * ef.emberPct); this.ember = Math.min(st.ember, this.ember + n); world.num(this.x, this.y - 28, '+' + n, '#f39038', true); world.burst(this.x, this.y - 10, 8, ['#f39038', '#f7c42e'], { min: 20, max: 60, g: -60, life: 500 }); }
    audio.sfx('heal');
    return true;
  }
  collect(p) {
    const world = G.world;
    if (p.kind === 'coin') { G.pd.coins += p.n; audio.sfx('coin'); world.num(this.x, this.y - 26, '+' + p.n, '#f7c42e'); }
    else if (p.kind === 'ember') { this.ember = Math.min(this.st.ember, this.ember + p.n); audio.sfx('ember'); }
    else if (p.kind === 'item') { const got = giveItem(p.id, p.n); audio.sfx('pickup'); G.toast(got ? A.ITEMS[p.id].name : A.ITEMS[p.id].name + ' (pack full)', p.id); }
  }
  onLevelUp(n) {
    const st = stats(); this.st = st; this.hp = st.hp; this.ember = st.ember;
    audio.sfx('levelup'); G.world.fx('levelup', 0, 0, { follow: this });
    G.world.num(this.x, this.y - 34, 'LEVEL UP', '#f7c42e', true);
    G.toast('Level ' + G.pd.level + '!  ' + G.pd.points + ' points to spend (menu)');
    G.pd.flags.levelHint = (G.pd.flags.levelHint || 0) + 1;
    G.wantSave = true;
  }
  /** HP reached zero: a Spare Wick relights Kes once, otherwise Kes falls. */
  fall() {
    const world = G.world;
    const wick = Object.keys(G.pd.items).find(id => G.pd.items[id] > 0 && A.ITEMS[id] && A.ITEMS[id].effect && A.ITEMS[id].effect.revivePct);
    if (wick) {
      G.pd.items[wick]--; this.hp = Math.round(this.st.hp * A.ITEMS[wick].effect.revivePct); this.invuln = 1500;
      audio.sfx('wake'); G.toast('The Spare Wick relights you!', wick); world.burst(this.x, this.y - 10, 16, ['#f7c42e', '#fff39a', '#f39038'], { min: 30, max: 100, g: -40, life: 600 });
      return;
    }
    this.dead = true; this.deadT = 0; this.anim = 'dead'; this.at = 0; this.attack = null; this.dash = null; this.cast = null;
    audio.sfx('fall'); audio.music(null);
  }

  drawSelf(ctx, cx, cy, world) {
    const x = this.x - cx, y = this.y - cy;
    shadow(ctx, x, y, 12, 4);
    if (this.root > 0) { ctx.fillStyle = '#257a3c'; for (let i = 0; i < 4; i++) ctx.fillRect(Math.round(x - 6 + i * 4), Math.round(y - 3 - (i % 2) * 2), 2, 4); }
    const blink = this.invuln > 0 && !this.dash && !this.dead && this.hurtT <= 0 && Math.floor(this.invuln / 60) % 2 === 0;
    const anim = this.hurtT > 0 && this.sh.anims.hurt && !this.dead ? 'hurt' : this.anim;
    if (!blink) drawSprite(ctx, this.sh, anim, this.at, x, y, { flash: this.flash > 0 });
    if (this.shield) { const r = 13 + (Math.floor(world.time / 120) % 2); ctx.globalAlpha = 0.8; ring(ctx, x, y - 10, r, r, '#f7c42e'); ctx.globalAlpha = 0.4; ring(ctx, x, y - 10, r - 2, r - 2, '#fff39a'); ctx.globalAlpha = 1; }
  }
}
