// EMBERWAKE - world: tile map, collision, props, depth-sorted drawing, zones (ground markers), projectiles,
// pickups, particles, damage numbers, darkness. Map format: docs/TECH.md plus these optional map fields:
//   npcs:[{id,x,y}]  chests:[{id,x,y}]  waylamps:[{id,x,y,t}]  signs:[{x,y,text}]  hazards:[{t:'roller',x,y,tx,ty,speed}]
//   liquid:"w"  tile chars that are liquid: they get a shore shadow on their top edge
//   low:"wh"    solid tile chars that block walking but let shots and flying enemies pass (defaults to `liquid`)
//   ambient:"foam"  arena:{x,y,w,h} (tile rect, boss rooms)  props[].use:"shop"|"smith"|"save"  props[].over:true (drawn above actors)
import { A, sprite } from './assets.js';
import { G, DT, clamp, rnd, lightRadius } from './game.js';
import { W, H, TILE, g, cam, bake, drawSprite, getAnim, animIndex, disc, ring, line, poly, shadow, drawDir } from '../engine/gfx.js';
import { text, FONT5, FONT7, measure, wrap } from '../engine/font.js';
import { audio } from '../engine/audio.js';

const VOID = '#1a1528';
function cellHash(x, y) { let n = (x * 374761393 + y * 668265263) | 0; n = (n ^ (n >> 13)) * 1274126177 | 0; return (n ^ (n >> 16)) >>> 0; }

export class World {
  constructor(id, def) {
    this.id = id; this.def = def; this.name = def.name || id;
    this.rows = def.ground; this.h = this.rows.length; this.w = Math.max(...this.rows.map(r => r.length));
    this.pw = this.w * TILE; this.ph = this.h * TILE;
    this.set = A.tiles[def.tileset] || {};
    this.dark = def.dark || 0; this.time = 0; this.hitstop = 0;
    this.enemies = []; this.shots = []; this.pickups = []; this.zones = []; this.pools = []; this.parts = []; this.nums = [];
    this.fxs = []; this.ghosts = []; this.props = []; this.rects = []; this.npcs = []; this.chests = []; this.waylamps = [];
    this.signs = []; this.hazards = []; this.word = null; this.boss = null; this.locked = false;
    this.exits = def.exits || []; this.triggers = (def.triggers || []).map(t => ({ ...t }));
    const low = def.low || def.liquid || '';
    this.solid = new Uint8Array(this.w * this.h);
    this.animTiles = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const ch = this.rows[y][x] || ' ', t = this.set[ch];
      this.solid[y * this.w + x] = ch === ' ' || !t ? 1 : t.solid ? (low.includes(ch) ? 2 : 1) : 0;
      if (t && t.anim && t.anim.length) this.animTiles.push({ x, y, t });
    }
    for (const p of (def.props || [])) this.addProp(p);
    this.buildGround();
    const a = def.arena;
    this.arenaRect = a ? { x: a.x * TILE, y: a.y * TILE, w: a.w * TILE, h: a.h * TILE } : { x: TILE, y: TILE, w: this.pw - 2 * TILE, h: this.ph - 2 * TILE };
  }

  /** Add a prop at tile coords. Anchor = bottom-centre of the tile. Returns the prop object. */
  addProp(p) {
    const sh = sprite(p.t);
    const o = { t: p.t, sh, x: p.x * TILE + 8, y: p.y * TILE + 16, anim: p.anim || (sh.anims.idle ? 'idle' : Object.keys(sh.anims)[0]),
      use: p.use, over: !!p.over, t0: Math.round(p.x * 37 + p.y * 91) % 600, def: p, isProp: true };
    if (sh.solid && !p.nosolid) { o.rect = { x: o.x + sh.solid[0], y: o.y + sh.solid[1], w: sh.solid[2], h: sh.solid[3] }; this.rects.push(o.rect); }
    this.props.push(o);
    return o;
  }
  removeProp(o) { this.props = this.props.filter(p => p !== o); if (o.rect) this.rects = this.rects.filter(r => r !== o.rect); }
  addRect(x, y, w, h) { const r = { x, y, w, h }; this.rects.push(r); return r; }

  buildGround() {
    const c = document.createElement('canvas'); c.width = this.pw; c.height = this.ph;
    const x2 = c.getContext('2d'); x2.fillStyle = VOID; x2.fillRect(0, 0, this.pw, this.ph);
    const liq = this.def.liquid || '';
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const ch = this.rows[y][x] || ' ', t = this.set[ch];
      if (!t) continue;
      // base floors may ship `variants`; pick one by a cell hash so large floors do not look stamped
      let grid = t.grid;
      if (t.variants && t.variants.length) { const n = t.variants.length + 1, k = cellHash(x, y) % n; if (k) grid = t.variants[k - 1]; }
      x2.drawImage(bake(grid, t.pal), x * TILE, y * TILE);
    }
    this.ground = c; this.shore = [];
    if (liq) for (let y = 1; y < this.h; y++) for (let x = 0; x < this.w; x++)
      if (liq.includes(this.rows[y][x]) && !liq.includes(this.rows[y - 1][x] || ' ')) this.shore.push({ x, y });
    for (const s of this.shore) this.shoreAt(x2, s.x * TILE, s.y * TILE);
  }
  shoreAt(ctx, x, y) { ctx.fillStyle = 'rgba(15,53,64,0.55)'; ctx.fillRect(x, y, TILE, 2); ctx.fillStyle = 'rgba(15,53,64,0.28)'; ctx.fillRect(x, y + 2, TILE, 2); }

  // ------------------------------------------------------------ collision
  tileAt(px, py) { const tx = Math.floor(px / TILE), ty = Math.floor(py / TILE); return (tx < 0 || ty < 0 || tx >= this.w || ty >= this.h) ? 1 : this.solid[ty * this.w + tx]; }
  /** Is the box centred at (x, y) with half extents (hw, hh) blocked? fly = may cross low solids and props. */
  blocked(x, y, hw, hh, fly) {
    const x0 = x - hw, x1 = x + hw - 0.01, y0 = y - hh, y1 = y + hh - 0.01;
    for (const [px, py] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) { const s = this.tileAt(px, py); if (s === 1 || (s === 2 && !fly)) return true; }
    if (!fly) for (const r of this.rects) if (x1 > r.x && x0 < r.x + r.w && y1 > r.y && y0 < r.y + r.h) return true;
    return false;
  }
  /** Move an actor (feet at a.x, a.y) by (dx, dy) with sliding. Returns { hitX, hitY }. */
  move(a, dx, dy, fly) {
    const hw = a.hw || 5, hh = 3, res = { hitX: false, hitY: false };
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 4));
    for (let i = 0; i < steps; i++) {
      const sx = dx / steps, sy = dy / steps;
      if (sx) { if (!this.blocked(a.x + sx, a.y - 3, hw, hh, fly)) a.x += sx; else res.hitX = true; }
      if (sy) { if (!this.blocked(a.x, a.y - 3 + sy, hw, hh, fly)) a.y += sy; else res.hitY = true; }
    }
    return res;
  }
  /** Clear straight path between two points (walls only)? */
  clearLine(x0, y0, x1, y1) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6);
    for (let i = 1; i < n; i++) if (this.tileAt(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n) === 1) return false;
    return true;
  }
  onScreen(x, y, m = 16) { return x > cam.rx - m && x < cam.rx + W + m && y > cam.ry - m && y < cam.ry + H + m; }

  // ------------------------------------------------------------ spawners for effects
  burst(x, y, n, colors, o = {}) {
    for (let i = 0; i < n; i++) {
      const a = (o.angle != null ? o.angle + rnd(-(o.spread || 0.8), o.spread || 0.8) : rnd(0, Math.PI * 2)), sp = rnd(o.min || 30, o.max || 90);
      this.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (o.up || 0), life: 0, max: rnd(200, o.life || 400),
        c: colors[(Math.random() * colors.length) | 0], s: Math.random() < (o.big || 0.3) ? 2 : 1, g: o.g != null ? o.g : 120 });
    }
  }
  num(x, y, txt, color, big) { this.nums.push({ x: x + rnd(-4, 4), y, txt: String(txt), color, t: 0, big }); if (this.nums.length > 24) this.nums.shift(); }
  fx(name, x, y, o = {}) { const sh = sprite(name); if (sh.placeholder) return null; const f = { sh, anim: o.anim || 'play', x, y, t: 0, dir: o.dir, follow: o.follow, oy: o.oy || 0, ox: o.ox || 0 }; this.fxs.push(f); return f; }
  say(name, x, y) { this.word = { name, x, y, t: 0 }; }
  drop(kind, x, y, o = {}) {
    const a = rnd(0, Math.PI * 2), sp = rnd(15, 45);
    this.pickups.push({ kind, id: o.id, n: o.n || 1, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6, z: 2, vz: rnd(110, 150), bounces: 0, t: 0 });
  }
  shoot(o) {
    const s = { side: 'enemy', r: 4, life: 1600, z: 9, t: 0, sprite: 'drip', ...o };
    s.vx = Math.cos(o.angle) * o.speed; s.vy = Math.sin(o.angle) * o.speed;
    this.shots.push(s); return s;
  }
  /** Add a damage zone with a ground marker. See boss.js for the shapes. */
  zone(z) { const o = { side: 'enemy', t: 0, delay: 500, hit: false, ...z }; this.zones.push(o); return o; }

  // ------------------------------------------------------------ update (shared systems)
  updateFx(dt) {
    for (const p of this.parts) { p.life += dt; p.x += p.vx * dt / 1000; p.y += p.vy * dt / 1000; p.vy += p.g * dt / 1000; p.vx *= 0.97; }
    this.parts = this.parts.filter(p => p.life < p.max);
    if (this.parts.length > 260) this.parts.splice(0, this.parts.length - 260);
    for (const n of this.nums) n.t += dt;
    this.nums = this.nums.filter(n => n.t < 600);
    for (const f of this.fxs) f.t += dt;
    this.fxs = this.fxs.filter(f => { const a = f.sh.anims[f.anim] || f.sh.anims[Object.keys(f.sh.anims)[0]]; return f.t < (a.ms || 60) * a.frames.length; });
    for (const gh of this.ghosts) gh.life -= dt;
    this.ghosts = this.ghosts.filter(gh => gh.life > 0);
    if (this.word) { this.word.t += dt; if (this.word.t > 320) this.word = null; }
  }

  updatePickups(dt, pl) {
    for (const p of this.pickups) {
      p.t += dt;
      if (p.bounces < 2) {
        p.x += p.vx * dt / 1000; p.y += p.vy * dt / 1000; p.z += p.vz * dt / 1000; p.vz -= 900 * dt / 1000;
        if (this.tileAt(p.x, p.y) === 1) { p.x -= p.vx * dt / 1000; p.y -= p.vy * dt / 1000; p.vx = p.vy = 0; }
        if (p.z <= 0) { p.z = 0; p.bounces++; p.vz = p.bounces < 2 ? 85 : 0; p.vx *= 0.5; p.vy *= 0.5; }
      } else if (pl && !pl.dead) {
        const dx = pl.x - p.x, dy = pl.y - 4 - p.y, d = Math.hypot(dx, dy);
        if (d < 26 || p.kind === 'ember' && d < 80 || p.pull) { p.pull = true; const sp = Math.min(260, 90 + p.t * 0.25); p.x += dx / (d || 1) * sp * dt / 1000; p.y += dy / (d || 1) * sp * dt / 1000; }
        if (d < 7) { p.got = true; pl.collect(p); }
      }
    }
    this.pickups = this.pickups.filter(p => !p.got);
  }

  // ------------------------------------------------------------ draw
  draw(ctx, pl) {
    const cx = cam.rx, cy = cam.ry, t = this.time;
    ctx.fillStyle = VOID; ctx.fillRect(0, 0, W, H);
    ctx.drawImage(this.ground, -cx, -cy);
    for (const a of this.animTiles) {
      const px = a.x * TILE - cx, py = a.y * TILE - cy;
      if (px < -TILE || py < -TILE || px > W || py > H) continue;
      const n = a.t.anim.length + 1, i = Math.floor(t / (a.t.ms || 400)) % n;
      if (i) { ctx.drawImage(bake(a.t.anim[i - 1], a.t.pal), px, py); }
    }
    if (this.animTiles.length) for (const s of this.shore) { const px = s.x * TILE - cx, py = s.y * TILE - cy; if (px > -TILE && py > -TILE && px < W && py < H) this.shoreAt(ctx, px, py); }
    this.drawGroundFx(ctx, cx, cy);
    // depth-sorted things
    const list = [];
    for (const p of this.props) { if (p.over || p.hidden) continue; if (p.x < cx - 48 || p.x > cx + W + 48 || p.y < cy - 8 || p.y > cy + H + 72) continue; list.push(p); }
    for (const e of this.enemies) if (this.onScreen(e.x, e.y, 40)) list.push(e);
    if (this.boss && !this.boss.hidden) list.push(this.boss);
    for (const n of this.npcs) list.push(n);
    for (const c of this.chests) list.push(c);
    for (const w of this.waylamps) list.push(w);
    for (const s of this.signs) list.push(s);
    for (const h of this.hazards) list.push(h);
    for (const p of this.pickups) list.push(p);
    for (const s of this.shots) list.push(s);
    for (const gh of this.ghosts) list.push(gh);
    if (pl) list.push(pl);
    list.sort((a, b) => (a.y + (a.sortBias || 0)) - (b.y + (b.sortBias || 0)));
    for (const o of list) {
      if (o.isProp) { drawSprite(ctx, o.sh, o.anim, t + o.t0, o.x - cx, o.y - cy); continue; }
      if (o.drawSelf) { o.drawSelf(ctx, cx, cy, this); continue; }
      if (o.kind) this.drawPickup(ctx, o, cx, cy);
      else if (o.vx !== undefined && o.side) this.drawShot(ctx, o, cx, cy);
      else if (o.life !== undefined && o.sheet) drawSprite(ctx, o.sheet, o.anim, 0, o.x - cx, o.y - cy, { frame: o.frame, flip: o.flip, alpha: o.life > 80 ? 0.45 : 0.22 });
    }
    for (const p of this.props) if (p.over && !p.hidden) drawSprite(ctx, p.sh, p.anim, t + p.t0, p.x - cx, p.y - cy + Math.round(p.dy || 0));
    for (const f of this.fxs) {
      const x = (f.follow ? f.follow.x : f.x) + f.ox - cx, y = (f.follow ? f.follow.y : f.y) + f.oy - cy;
      if (f.dir) drawDir(ctx, f.sh, f.anim, f.t, x, y, f.dir); else drawSprite(ctx, f.sh, f.anim, f.t, x, y);
    }
    for (const p of this.parts) { ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x - cx), Math.round(p.y - cy), p.s, p.s); }
    if (this.dark > 0 && pl) this.drawDark(ctx, pl, cx, cy);
    for (const n of this.nums) {
      const y = n.y - cy - Math.round(Math.min(1, n.t / 550) * 15), a = n.t > 450 ? 0.5 : 1;
      if (a < 1) ctx.globalAlpha = a;
      text(ctx, n.txt, n.x - cx, y, { color: n.color, outline: '#1a1528', font: n.big ? FONT7 : FONT5, align: 'center' });
      ctx.globalAlpha = 1;
    }
    if (this.word) { const sh = sprite(this.word.name); if (!sh.placeholder) drawSprite(ctx, sh, 'idle', 0, this.word.x - cx, this.word.y - cy - Math.min(6, Math.round(this.word.t / 30))); }
    this.drawSigns(ctx, pl, cx, cy);
  }

  drawGroundFx(ctx, cx, cy) {
    for (const p of this.pools) {
      const a = p.life < 400 ? 0.25 : 0.5; ctx.globalAlpha = a;
      disc(ctx, p.x - cx, p.y - cy, p.r, p.r * 0.7, p.color || '#24337a'); ctx.globalAlpha = 1;
    }
    for (const z of this.zones) drawZone(ctx, z, cx, cy, this.time);
    for (const h of this.hazards) if (h.lane) { ctx.globalAlpha = 0.35; for (let i = 0; i <= 10; i++) { const x = h.ax + (h.bx - h.ax) * i / 10, y = h.ay + (h.by - h.ay) * i / 10; ctx.fillStyle = '#fdfbf0'; ctx.fillRect(Math.round(x - cx), Math.round(y - cy), 2, 1); } ctx.globalAlpha = 1; }
  }
  drawPickup(ctx, p, cx, cy) {
    const bob = p.bounces >= 2 ? Math.round(Math.sin(p.t / 180) * 1.2) : 0, x = p.x - cx, y = p.y - cy - Math.round(p.z) + bob;
    shadow(ctx, p.x - cx, p.y - cy + 1, 8, 3);
    if (p.kind === 'ember') { const sh = sprite('ember'); if (!sh.placeholder) return drawSprite(ctx, sh, 'idle', p.t, x, y); ctx.fillStyle = '#f39038'; ctx.fillRect(x - 2, y - 5, 4, 5); return; }
    if (p.kind === 'coin') {
      const sh = A.sprites.coin; if (sh) return drawSprite(ctx, sh, Object.keys(sh.anims)[0], p.t, x, y);
      const w = [5, 3, 1, 3][Math.floor(p.t / 110) % 4];
      ctx.fillStyle = '#6e4416'; ctx.fillRect(x - Math.ceil(w / 2) - 1, y - 7, w + 2, 7); ctx.fillStyle = '#f7c42e'; ctx.fillRect(x - Math.ceil(w / 2), y - 6, w, 5);
      ctx.fillStyle = '#fff39a'; ctx.fillRect(x - Math.ceil(w / 2), y - 6, 1, 2); return;
    }
    drawIcon(ctx, p.id, x - 8, y - 15);
  }
  drawShot(ctx, s, cx, cy) {
    shadow(ctx, s.x - cx, s.y - cy, 6, 3);
    const sh = A.sprites[s.sprite], x = s.x - cx, y = s.y - cy - s.z;
    if (sh) { const an = sh.anims.fly ? 'fly' : Object.keys(sh.anims)[0]; drawSprite(ctx, sh, an, s.t, x, y, { flip: s.vx < 0 }); return; }
    const c = s.side === 'player' ? ['#ee4f1c', '#f7c42e'] : ['#1a6a70', '#93d4ff'];
    disc(ctx, x, y, s.r, s.r, c[0]); disc(ctx, x, y, Math.max(1, s.r - 2), Math.max(1, s.r - 2), c[1]);
  }
  drawDark(ctx, pl, cx, cy) {
    const d = darkLayer(); const dc = d.getContext('2d');
    dc.globalCompositeOperation = 'source-over'; dc.clearRect(0, 0, W, H);
    dc.globalAlpha = Math.min(0.94, this.dark * 0.94); dc.fillStyle = '#0d0a1a'; dc.fillRect(0, 0, W, H); dc.globalAlpha = 1;
    dc.globalCompositeOperation = 'destination-out';
    const r = lightRadius() + Math.round(Math.sin(this.time / 160) * 1);
    const m = lightMask(r); dc.drawImage(m, Math.round(pl.x - cx) - (m.width >> 1), Math.round(pl.y - 10 - cy) - (m.height >> 1));
    for (const w of this.waylamps) if (w.lit) { const m2 = lightMask(28); dc.drawImage(m2, Math.round(w.x - cx) - (m2.width >> 1), Math.round(w.y - 24 - cy) - (m2.height >> 1)); }
    for (const z of this.zones) if (z.side === 'enemy' && z.kind === 'circle') { const m2 = lightMask(Math.min(40, z.r + 6)); dc.globalAlpha = 0.5; dc.drawImage(m2, Math.round(z.x - cx) - (m2.width >> 1), Math.round(z.y - cy) - (m2.height >> 1)); dc.globalAlpha = 1; }
    ctx.drawImage(d, 0, 0);
  }
  drawSigns(ctx, pl, cx, cy) {
    if (!pl || this.promptActive) return;       // an interaction prompt has priority over a sign's text
    for (const s of this.signs) {
      if (Math.hypot(pl.x - s.x, pl.y - s.y) > 40) continue;
      const lines = wrap(s.text, 150), w = Math.max(...lines.map(l => measure(l))) + 10, h = lines.length * 10 + 7;
      const x = clamp(Math.round(s.x - cx - w / 2), 2, W - w - 2), y = Math.max(2, Math.round(s.y - cy) - 26 - h);
      ctx.fillStyle = '#0f3540'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#fdfbf0'; ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
      ctx.fillStyle = '#27a69a'; ctx.fillRect(x + 1, y + 1, w - 2, 1); ctx.fillRect(x + 1, y + h - 2, w - 2, 1);
      lines.forEach((l, i) => text(ctx, l, x + 5, y + 4 + i * 10, { color: '#1a1528' }));
    }
  }
}

// ---------------------------------------------------------------- zones (markers + hit shapes)
const MARK = '#ea4a3c', MARK_HI = '#ffb3b8';
function zoneAlpha(z, time) { const left = z.delay - z.t; return left < 130 ? 0.6 : 0.2 + 0.1 * (Math.floor(time / 120) % 2); }
export function drawZone(ctx, z, cx, cy, time) {
  const x = z.x - cx, y = z.y - cy, k = clamp(z.t / z.delay, 0, 1);
  const friendly = z.side === 'player';
  if (z.kind === 'circle') {
    if (z.t >= z.delay) { ctx.globalAlpha = 0.7; disc(ctx, x, y, z.r, z.r, friendly ? '#fff39a' : '#fdfbf0'); ctx.globalAlpha = 1; return; }
    ctx.globalAlpha = zoneAlpha(z, time); disc(ctx, x, y, z.r, z.r, friendly ? '#f39038' : MARK);
    ctx.globalAlpha = 0.45; disc(ctx, x, y, z.r * k, z.r * k, friendly ? '#f7c42e' : MARK);
    ctx.globalAlpha = 0.9; ring(ctx, x, y, z.r, z.r, friendly ? '#fff39a' : MARK_HI); ctx.globalAlpha = 1;
  } else if (z.kind === 'line' || z.kind === 'cone') {
    const pts = zonePoly(z).map(p => [p[0] - cx, p[1] - cy]);
    if (z.t >= z.delay) { ctx.globalAlpha = 0.7; poly(ctx, pts, '#fdfbf0'); ctx.globalAlpha = 1; return; }
    ctx.globalAlpha = zoneAlpha(z, time) + 0.25 * k; poly(ctx, pts, friendly ? '#f39038' : MARK);
    ctx.globalAlpha = 0.9; for (let i = 0; i < pts.length; i++) { const q = pts[(i + 1) % pts.length]; line(ctx, pts[i][0], pts[i][1], q[0], q[1], MARK_HI); }
    ctx.globalAlpha = 1;
  } else if (z.kind === 'ring') {
    const c = friendly ? ['#f7c42e', '#fff39a'] : ['#93d4ff', '#fdfbf0'];
    ctx.globalAlpha = 0.85; ring(ctx, x, y, z.r, z.r, c[0], 2); ring(ctx, x, y, Math.max(1, z.r - 3), Math.max(1, z.r - 3), c[1], 1);
    if (z.r > 6) { ctx.globalAlpha = 0.4; ring(ctx, x, y, z.r + 3, z.r + 3, c[0], 1); } ctx.globalAlpha = 1;
  } else if (z.kind === 'wave') {
    const ca = Math.cos(z.angle), sa = Math.sin(z.angle), px = -sa, py = ca, hl = z.len / 2;
    if (z.t < z.delay) {   // lane marker
      const far = z.dist, pts = [[x + px * hl, y + py * hl], [x - px * hl, y - py * hl], [x - px * hl + ca * far, y - py * hl + sa * far], [x + px * hl + ca * far, y + py * hl + sa * far]];
      ctx.globalAlpha = zoneAlpha(z, time) * 0.8; poly(ctx, pts, MARK); ctx.globalAlpha = 0.8;
      for (let i = 0; i < 4; i++) { const q = pts[(i + 1) % 4]; line(ctx, pts[i][0], pts[i][1], q[0], q[1], MARK_HI); }
      // arrow chevrons showing travel direction
      for (let d = 12; d < far - 4; d += 28) { const mx = x + ca * d, my = y + sa * d; line(ctx, mx + px * 5 - ca * 4, my + py * 5 - sa * 4, mx, my, MARK_HI); line(ctx, mx - px * 5 - ca * 4, my - py * 5 - sa * 4, mx, my, MARK_HI); }
      ctx.globalAlpha = 1;
    } else {
      const wx = x + ca * z.pos, wy = y + sa * z.pos, n = Math.max(2, Math.round(z.len / 7));
      for (let i = 0; i <= n; i++) {
        const o = -hl + (z.len * i) / n, bx = wx + px * o, by = wy + py * o, r = z.width / 2 + ((i + Math.floor(time / 90)) % 2);
        disc(ctx, bx, by, r, r * 0.8, i % 2 ? '#d5dde6' : '#fdfbf0'); ctx.fillStyle = '#78e2c6'; ctx.fillRect(Math.round(bx - 2), Math.round(by - 2), 2, 1);
      }
    }
  }
}
/** Polygon of a line or cone zone in world px. */
export function zonePoly(z) {
  if (z.kind === 'line') {
    const ca = Math.cos(z.angle), sa = Math.sin(z.angle), px = -sa * z.width / 2, py = ca * z.width / 2;
    return [[z.x + px, z.y + py], [z.x - px, z.y - py], [z.x - px + ca * z.len, z.y - py + sa * z.len], [z.x + px + ca * z.len, z.y + py + sa * z.len]];
  }
  const pts = [[z.x, z.y]], n = Math.max(3, Math.ceil(z.spread / 0.3));
  for (let i = 0; i <= n; i++) { const a = z.angle - z.spread / 2 + (z.spread * i) / n; pts.push([z.x + Math.cos(a) * z.len, z.y + Math.sin(a) * z.len]); }
  return pts;
}
/** Is point (px, py) with radius pr inside the zone's hit shape right now? */
export function zoneHits(z, px, py, pr = 5) {
  const dx = px - z.x, dy = py - z.y;
  if (z.kind === 'circle') return Math.hypot(dx, dy) <= z.r + pr * 0.4;
  if (z.kind === 'line') { const ca = Math.cos(z.angle), sa = Math.sin(z.angle), along = dx * ca + dy * sa, across = -dx * sa + dy * ca; return along >= -pr * 0.4 && along <= z.len + pr * 0.4 && Math.abs(across) <= z.width / 2 + pr * 0.4; }
  if (z.kind === 'cone') { const d = Math.hypot(dx, dy); if (d > z.len + pr * 0.4) return false; if (d < 6) return true; let a = Math.atan2(dy, dx) - z.angle; while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return Math.abs(a) <= z.spread / 2; }
  if (z.kind === 'ring') return Math.abs(Math.hypot(dx, dy) - z.r) <= (z.width || 8) / 2 + pr * 0.5;
  if (z.kind === 'wave') { const ca = Math.cos(z.angle), sa = Math.sin(z.angle), along = dx * ca + dy * sa, across = -dx * sa + dy * ca; return Math.abs(along - z.pos) <= z.width / 2 + pr * 0.5 && Math.abs(across) <= z.len / 2 + pr * 0.4; }
  return false;
}

// ---------------------------------------------------------------- darkness helpers (hard-edged, dithered; no gradients)
let darkCv = null; const masks = {};
function darkLayer() { if (!darkCv) { darkCv = document.createElement('canvas'); darkCv.width = W; darkCv.height = H; } return darkCv; }
function lightMask(r) {
  r = Math.max(8, Math.round(r));
  if (masks[r]) return masks[r];
  const s = r * 2 + 1, c = document.createElement('canvas'); c.width = s; c.height = s;
  const x2 = c.getContext('2d'), img = x2.createImageData(s, s), d = img.data;
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    const dd = Math.hypot(x - r, y - r) / r; let a = 0;
    if (dd < 0.62) a = 255; else if (dd < 0.8) a = (x + y) % 2 ? 255 : 150; else if (dd < 1) a = (x + y) % 2 ? 150 : ((x % 2) && (y % 2) ? 150 : 0);
    d[(y * s + x) * 4 + 3] = a;
  }
  x2.putImageData(img, 0, 0); masks[r] = c; return c;
}

// ---------------------------------------------------------------- item icons
import { itemIcon } from './ui.js';
/** Draw a 16x16 item icon at (x, y) (same art as the menus). */
export function drawIcon(ctx, itemId, x, y) { itemIcon(ctx, itemId, x, y); }
