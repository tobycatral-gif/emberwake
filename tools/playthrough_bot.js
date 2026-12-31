// SIX DROWNED BELLS audit bot (in-page half of tools/playthrough.mjs). Plays through the normal key bindings only: every action is a
// keydown / keyup DOM event on window. It reads the world to see what a player sees; it never writes game state.
(() => {
  const CODE = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', attack: 'KeyJ', skill: 'KeyK', dash: 'KeyL', potion: 'KeyH', swap: 'KeyU', menu: 'KeyI', confirm: 'Enter', cancel: 'Escape' };
  const held = {}, DTT = 1000 / 60;
  const key = (a, down) => { if (!!held[a] === !!down) return; held[a] = down; window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code: CODE[a], bubbles: true })); };
  const tapQ = []; // {a, up}
  const B = window.__B = { on: false, cfg: Object.assign({ react: 230, side: true, stopAt: null, maxMs: 9e9, claimSide: false }, window.__BCFG || {}), now: 0, log: [], chapters: [], events: [], stuck: [], failed: [], done: null, phase: '' };
  const ev = (type, o) => { const s = snap(); B.events.push({ type, ms: Math.round(B.now), ...s, ...(o || {}) }); };
  let g, G, A;
  const snap = () => { const pd = G && G.pd, w = G && G.world, pl = G && G.player; return pd ? { ch: pd.chapter, map: w && w.id, x: pl && Math.round(pl.x), y: pl && Math.round(pl.y), lv: pd.level, coins: pd.coins, hp: pl && Math.round(pl.hp), max: pl && pl.st.hp } : {}; };
  const move = (x, y) => { key('left', x < -0.38); key('right', x > 0.38); key('up', y < -0.38); key('down', y > 0.38); };
  const tap = (a) => { if (held[a] && !['up','down','left','right'].includes(a)) return false; if (tapQ.some(t => t.a === a)) return false; key(a, false); key(a, true); tapQ.push({ a, n: 3 }); return true; };
  const top = () => (G.top() || {}).name;

  // ---------------------------------------------------------------- navigation: Dijkstra on a 4 px grid with Kes's hit box
  const S = 4;
  let gridFor = null, grid = null, exitsOpen = null;
  function buildGrid(w, openExit) {
    const cw = Math.ceil(w.pw / S), ch = Math.ceil(w.ph / S), free = new Uint8Array(cw * ch);
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      const px = x * S + 2, py = y * S + 2; let ok = !w.blocked(px, py - 3, 5, 3, false);
      if (ok) for (const e of w.exits) if (e !== openExit) { const tx = px / 16, ty = (py - 3) / 16; if (tx >= e.x - 0.3 && tx < e.x + (e.w || 1) + 0.3 && ty >= e.y - 0.3 && ty < e.y + (e.h || 1) + 0.3) ok = false; }
      free[y * cw + x] = ok ? 1 : 0;
    }
    const cost = new Float32Array(cw * ch);
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { let c = 1; for (const [i, j, k] of [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [2, 0, .5], [-2, 0, .5], [0, 2, .5], [0, -2, .5]]) { const a = x + i, b = y + j; if (a < 0 || b < 0 || a >= cw || b >= ch || !free[b * cw + a]) c += k; } cost[y * cw + x] = c; }
    return { cw, ch, free, cost };
  }
  const getGrid = (openExit = null) => { const w = G.world; if (gridFor !== w || exitsOpen !== openExit || grid.nr !== w.rects.length) { grid = buildGrid(w, openExit); grid.nr = w.rects.length; gridFor = w; exitsOpen = openExit; } return grid; };
  function field(gr, seeds) {
    const { cw, ch, free, cost } = gr, d = new Float32Array(cw * ch).fill(1e9), bk = []; const push = (c, v) => { const k = v | 0; (bk[k] || (bk[k] = [])).push(c); };
    for (const s of seeds) { d[s] = 0; push(s, 0); }
    for (let k = 0; k < bk.length; k++) { const q = bk[k]; if (!q) continue; for (let i = 0; i < q.length; i++) { const c = q[i], v = d[c]; if ((v | 0) !== k) continue; const x = c % cw, y = (c / cw) | 0;
      for (let j = -1; j <= 1; j++) for (let m = -1; m <= 1; m++) { if (!j && !m) continue; const a = x + m, b = y + j; if (a < 0 || b < 0 || a >= cw || b >= ch) continue; const n = b * cw + a; if (!free[n] || (j && m && (!free[y * cw + a] || !free[b * cw + x]))) continue; const nv = v + cost[n] * (j && m ? 1.414 : 1); if (nv < d[n] - 1e-3) { d[n] = nv; push(n, nv); } } } bk[k] = null; }
    return d;
  }
  const cellOf = (gr, x, y) => { let cx = Math.floor(x / S), cy = Math.floor(y / S); const at = (a, b) => a >= 0 && b >= 0 && a < gr.cw && b < gr.ch && gr.free[b * gr.cw + a]; if (at(cx, cy)) return cy * gr.cw + cx; for (let r = 1; r < 6; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (at(cx + i, cy + j)) return (cy + j) * gr.cw + cx + i; return -1; };
  const cellsNear = (gr, x, y, r) => { const o = []; for (let py = y - r; py <= y + r; py += S) for (let px = x - r; px <= x + r; px += S) { if (Math.hypot(px - x, py - y) > r) continue; const cx = Math.floor(px / S), cy = Math.floor(py / S); if (cx < 0 || cy < 0 || cx >= gr.cw || cy >= gr.ch) continue; const c = cy * gr.cw + cx; if (gr.free[c] && !o.includes(c)) o.push(c); } return o; };

  // ---------------------------------------------------------------- threats a player can see, after a reaction delay
  const seen = new WeakMap(); let lastBoss = null, bossV = { x: 0, y: 0 };
  const known = (o, tag) => { let m = seen.get(o); if (!m) seen.set(o, m = {}); if (m[tag] == null) { m = Object.assign(m, {}); m[tag] = B.now; m.miss = Math.random() < (B.cfg.miss || 0); } if (m.miss) return false; return B.now - m[tag] >= B.cfg.react; };
  const forget = (o) => { if (seen.has(o)) seen.set(o, {}); };
  /** Returns list of f(tms, x, y) -> danger 0..1 */
  function threats(w, pl) {
    const L = [];
    for (const z of w.zones) {
      if (z.side === 'player' || (z.visual && !z.mark)) continue; if (!known(z, 'z')) continue;
      const zh = g.debug.zoneHits;
      if (z.kind === 'ring') { L.push({ k: 'ring', z, f: (t, x, y) => { const r = z.r + z.speed * t / 1000; return !z.hit && r < (z.maxR || 200) && Math.abs(Math.hypot(x - z.x, y - 3 - z.y) - r) < (z.width || 8) / 2 + 6 ? 1 : 0; } }); continue; }
      if (z.kind === 'wave') { L.push({ k: 'wave', z, f: (t, x, y) => { if (z.hit) return 0; const T = z.t + t - z.delay; if (T < 0) return 0; const pos = z.t < z.delay ? z.speed * T / 1000 : z.pos + z.speed * t / 1000; if (pos > z.dist) return 0; const ca = Math.cos(z.angle), sa = Math.sin(z.angle), dx = x - z.x, dy = y - 3 - z.y; return Math.abs(dx * ca + dy * sa - pos) < z.width / 2 + 7 && Math.abs(-dx * sa + dy * ca) < z.len / 2 + 5 ? 1 : 0; } }); continue; }
      const left = z.delay - z.t; if (z.fired) continue;
      L.push({ k: 'zone', z, left, f: (t, x, y) => (z.mark ? (t >= left && t < left + 500) : (t >= left - 9 && t < left + 25)) && zh(z, x, y - 3, 16) ? (z.mark ? 0.7 : 1) : 0, inside: (x, y) => zh(z, x, y - 3, 16) });
    }
    for (const s of w.shots) if (s.side === 'enemy' && known(s, 's')) L.push({ k: 'shot', f: (t, x, y) => t + s.t < s.life && Math.hypot(s.x + s.vx * t / 1000 - x, s.y + s.vy * t / 1000 - (y - 4)) < s.r + 7 ? 1 : 0 });
    for (const h of w.hazards) { const vx = (h.bx - h.ax), vy = (h.by - h.ay), len = Math.hypot(vx, vy) || 1; if (Math.hypot(h.x - pl.x, h.y - pl.y) < 90) L.push({ k: 'haz', f: (t, x, y) => { if (h.pause > t) return Math.hypot(h.x - x, h.y - y) < 15 ? 1 : 0; let q = h.k + h.dir * h.speed * (t - Math.max(0, h.pause)) / 1000 / len; q = q > 1 ? 1 : q < 0 ? 0 : q; return Math.hypot(h.ax + vx * q - x, h.ay + vy * q - y) < 15 ? 1 : 0; } }); }
    for (const e of w.enemies) {
      if (e.dead || Math.hypot(e.x - pl.x, e.y - pl.y) > 190) continue;
      if (e.state !== 'tell' && e.state !== 'atk') { forget(e); if (e.ai === 'homing' && e.state === 'chase') continue; continue; }
      if (!known(e, 'e')) continue; const p = e.p, left = e.state === 'tell' ? e.tellMs - e.t : 0;
      if (e.ai === 'charger') { const v = p.dashSpeed || 220, D = p.dashDist || 88, ca = Math.cos(e.aim), sa = Math.sin(e.aim), m0 = e.state === 'atk' ? e.moved || 0 : 0; if (e.state === 'atk' && e.didHit) continue; L.push({ k: 'charge', f: (t, x, y) => { if (t < left) return 0; const m = v * (t - left) / 1000; if (m + m0 > D) return 0; return Math.hypot(e.x + ca * m - x, e.y + sa * m - y) < 16 ? 1 : 0; } }); }
      else if (['ranged', 'turret', 'gust'].includes(e.ai)) { if (e.state === 'tell' && left < 400) { const v = p.projSpeed || 90, n = p.volley || 1, sp = (p.volleySpreadDeg || 0) * Math.PI / 180; for (let i = 0; i < n; i++) { const a = e.aim + (n > 1 ? -sp / 2 + sp * i / (n - 1) : 0); L.push({ k: 'preshot', f: (t, x, y) => t > left && Math.hypot(e.x + Math.cos(a) * (8 + v * (t - left) / 1000) - x, e.y + Math.sin(a) * (4 + v * (t - left) / 1000) - (y - 4)) < 12 ? 0.8 : 0 }); } } }
      else if (e.ai === 'homing') { L.push({ k: 'home', f: (t, x, y) => { const a = e.vang, v = e.d.spd * 1.6, tt = Math.max(0, t - left); return !e.didHit && t >= left && tt < 450 && Math.hypot(e.x + Math.cos(a) * v * tt / 1000 - x, e.y + Math.sin(a) * v * tt / 1000 - y) < (p.range || 10) + 12 ? 1 : 0; } }); }
      else if (e.ai === 'swarm') { L.push({ k: 'swarm', f: (t, x, y) => { if (e.didHit) return 0; const tt = t - left; if (tt < 0 || tt > 300) return 0; const a = e.state === 'atk' ? e.aim : Math.atan2(pl.y - e.y, pl.x - e.x), m = Math.min(tt, 200) * 0.19; return Math.hypot(e.x + Math.cos(a) * m - x, e.y + Math.sin(a) * m - y) < (p.range || 14) + 6 ? 0.8 : 0; } }); }
      else { const reach = (p.range || 18) + 10, lu = p.lungeDist || 8; L.push({ k: 'melee', f: (t, x, y) => { if (e.didHit) return 0; const tt = t - left; if (tt < 0 || tt > 260 - (e.state === 'atk' ? e.t : 0)) return 0; const m = Math.min(1, tt / 130) * lu, dx = x - (e.x + Math.cos(e.aim) * m), dy = y - (e.y + Math.sin(e.aim) * m), d = Math.hypot(dx, dy); if (d > reach) return 0; let q = Math.atan2(dy, dx) - e.aim; while (q > Math.PI) q -= 2 * Math.PI; while (q < -Math.PI) q += 2 * Math.PI; return d < 10 || Math.abs(q) < 1.25 ? 1 : 0; } }); }
    }
    const b = w.boss; if (b && b.active) { if (lastBoss && lastBoss.b === b) { bossV = { x: (b.x - lastBoss.x) * 60, y: (b.y - lastBoss.y) * 60 }; } lastBoss = { b, x: b.x, y: b.y }; const v = { ...bossV }; if (Math.hypot(v.x, v.y) > 110) L.push({ k: 'bossdash', f: (t, x, y) => t < 700 && Math.hypot(b.x + v.x * t / 1000 - x, b.y + v.y * t / 1000 - y) < b.rad + 4 ? 1 : 0 }); }
    return L;
  }
  const D8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, y]) => { const l = Math.hypot(x, y); return [x / l, y / l]; });
  /** Simulated risk of an action over the next 750 ms. */
  function risk(w, pl, L, dx, dy, dash, still) {
    let x = pl.x, y = pl.y, r = 0; const spd = pl.st.spd * (pl.slow ? pl.slow.mult : 1) * (pl.root > 0 ? 0 : 1); let inv = Math.max(pl.invuln, dash ? 200 : 0);
    for (let t = 0; t <= 750; t += 25) {
      if (t) { const v = dash && t <= 160 ? 300 : still && t < 280 ? 0 : spd, nx = x + dx * v * 0.025, ny = y + dy * v * 0.025; if (!w.blocked(nx, y - 3, 5, 3, false)) x = nx; if (!w.blocked(x, ny - 3, 5, 3, false)) y = ny; }
      if (t >= inv) for (const q of L) { const h = q.f(t, x, y); if (h) r = Math.max(r, h * (1 - t / 1500)); }
    }
    // standing in a marked area that will fire later still counts a little
    for (const q of L) if (q.inside && q.left > 700 && q.inside(x, y)) r = Math.max(r, 0.3);
    return r;
  }
  /** Carry out a wish {x,y,attack,skill}; override it to dodge. */
  function act(w, pl, wish, L) {
    L = L || threats(w, pl); const stay = !wish.x && !wish.y || wish.attack || wish.skill;
    const l = Math.hypot(wish.x, wish.y) || 1, wx = wish.x / l, wy = wish.y / l;
    if (L.length && !pl.dash) {
      const r0 = risk(w, pl, L, stay ? 0 : wx, stay ? 0 : wy, false, stay && wish.attack);
      if (r0 > 0.25) {
        let best = null;
        for (const [x, y] of D8.concat([[0, 0]])) { const r = risk(w, pl, L, x, y, false, false), s = r * 10 - (x * wx + y * wy) * 0.3 + Math.random() * 0.05; if (!best || s < best.s) best = { s, r, x, y }; }
        if (best.r > 0.25 && pl.dashCd <= 0 && pl.root <= 0) for (const [x, y] of D8) { const r = risk(w, pl, L, x, y, true, false), s = r * 10 + 1 - (x * wx + y * wy) * 0.3; if (s < best.s) best = { s, r, x, y, dash: true }; }
        // imminent ring: keep walking inward until the dash timing works
        if (best.r < r0 - 0.02 || best.r <= 0.25) { move(best.x, best.y); if (best.dash) tap('dash'); B.dodges = (B.dodges || 0) + 1; return 'dodge'; }
      }
    }
    if (wish.skill) { move(wish.fx || 0, wish.fy || 0); tap('skill'); return 'skill'; }
    if (wish.attack) { move(wish.fx || 0, wish.fy || 0); tap('attack'); return 'attack'; }
    move(wish.x, wish.y); return 'move';
  }

  // ---------------------------------------------------------------- one play tick of fighting
  const need = { potT: 0, swapT: 0, blockT: 0 };
  function heal(w, pl) {
    const it = G.pd.items, q = G.pd.quick, frac = pl.hp / pl.st.hp;
    if (frac < 0.45 && pl.itemCd <= 0 && (it[q] || 0) > 0 && B.now - need.potT > 400) { if (tap('potion')) { need.potT = B.now; B.cur && (B.cur.potions++); } }
  }
  function wantSkill() {
    const pd = G.pd, have = pd.skills, ch = pd.chapter; if (B.cfg.noSkill) return pd.skill;
    if (have.includes('emberwake') && G.world.boss && G.world.boss.active) return 'emberwake';
    return have.includes('flare_arc') ? 'flare_arc' : pd.skill;
  }
  function fightWish(w, pl, e) {
    const dx = e.x - pl.x, dy = (e.y - Math.min(8, e.cy || 4)) - (pl.y - 4), d = Math.hypot(dx, dy), rad = e.rad || 8, reach = 24 + rad - 3;
    if (e.blocks && e.stun <= 0) { // shielded: get round behind, or strike while its turn is locked
      if (e.blocks(pl.x, pl.y - 4, {})) { const behind = e.fa + Math.PI, a = Math.atan2(pl.y - e.y, pl.x - e.x); let q = behind - a; while (q > Math.PI) q -= 2 * Math.PI; while (q < -Math.PI) q += 2 * Math.PI; const s = Math.sign(q) || 1, R = 26, na = a + s * 0.9; const tx = e.x + Math.cos(na) * R, ty = e.y + Math.sin(na) * R; return { x: tx - pl.x, y: ty - pl.y }; }
    }
    const horiz = Math.abs(dx) > Math.abs(dy), fx = horiz ? Math.sign(dx) : 0, fy = horiz ? 0 : Math.sign(dy);
    if (d < reach) {
      const sk = A.SKILLS[G.pd.skill], p = sk && sk.params;
      if (sk && pl.ember >= (p.minEmber || sk.cost) && !(pl.cds[G.pd.skill] > 0) && !pl.attack && !pl.cast) {
        const near = w.enemies.filter(o => !o.dead && Math.hypot(o.x - pl.x, o.y - pl.y) < 40).length;
        if (p.kind === 'cone' && (near >= 2 || e.isBoss || e.hp > pl.st.atk * 2.5) || p.kind === 'burst' && (pl.ember >= pl.st.ember * 0.8) || !['cone', 'burst'].includes(p.kind) && e.isBoss) return { x: 0, y: 0, fx, fy, skill: true };
      }
      if (pl.attack && pl.attack.ms - pl.attack.t > 140) return { x: 0, y: 0 };
      return { x: 0, y: 0, fx, fy, attack: true };
    }
    return null; // caller walks closer
  }
  // chase through the nav grid when the straight way is blocked
  let chase = { e: null, f: null, at: 0, w: null };
  function stepToward(w, pl, x, y, openExit) {
    const straight = (() => { const n = Math.ceil(Math.hypot(x - pl.x, y - pl.y) / 4); for (let i = 1; i <= n; i++) if (w.blocked(pl.x + (x - pl.x) * i / n, pl.y + (y - pl.y) * i / n - 3, 5, 3, false)) return false; return true; })();
    if (straight) return { x: Math.abs(x - pl.x) < 1.5 ? 0 : x - pl.x, y: Math.abs(y - pl.y) < 1.5 ? 0 : y - pl.y };
    return null;
  }
  function follow(gr, f, pl) {
    const w = G.world; let c = cellOf(gr, pl.x, pl.y); if (c < 0 || f[c] >= 1e9) return null; let last = c;
    for (let i = 0; i < 9; i++) { const x = c % gr.cw, y = (c / gr.cw) | 0; let b = -1, bv = f[c]; for (let j = -1; j <= 1; j++) for (let m = -1; m <= 1; m++) { const a = x + m, q = y + j; if (a < 0 || q < 0 || a >= gr.cw || q >= gr.ch) continue; const n = q * gr.cw + a; if (!gr.free[n] || (j && m && (!gr.free[y * gr.cw + a] || !gr.free[q * gr.cw + x]))) continue; if (f[n] < bv) { bv = f[n]; b = n; } } if (b < 0) break; c = b; const tx = (c % gr.cw) * S + 2, ty = ((c / gr.cw) | 0) * S + 2; if (i > 2 && !stepToward(w, pl, tx, ty)) break; last = c; }
    const dx = (last % gr.cw) * S + 2 - pl.x, dy = ((last / gr.cw) | 0) * S + 2 - pl.y; return { x: Math.abs(dx) < 1.2 ? 0 : dx, y: Math.abs(dy) < 1.2 ? 0 : dy };
  }
  /** 8-way heading for a wish; when the main direction is blocked by a corner, take the other axis first (what a thumb does). */
  const steer = (w, pl, v) => { if (!v) return { x: 0, y: 0 }; const q = quant(v), hx = Math.sign(v.x), hy = Math.sign(v.y); const bx = hx && w.blocked(pl.x + hx * 1.6, pl.y - 3, 5, 3, false), by = hy && w.blocked(pl.x, pl.y - 3 + hy * 1.6, 5, 3, false); if (bx && !by && hy) return { x: 0, y: hy }; if (by && !bx && hx) return { x: hx, y: 0 }; return q; };
  const quant = (v) => { if (!v) return { x: 0, y: 0 }; const l = Math.hypot(v.x, v.y) || 1; return { x: v.x / l, y: v.y / l }; };

  // ---------------------------------------------------------------- script (generators; one yield = one tick)
  function* waitT(n) { for (let i = 0; i < n; i++) yield; }
  function* press(a, n = 7) { move(0, 0); tap(a); yield* waitT(n); }
  /** Handle anything that is not plain play. */
  function* settle() {
    let guard = 0;
    while (true) {
      const t = top(), w = G.world;
      if (t === 'play' && !G.fading() && !(w && w.cutscene) && !G.player.dead) return;
      if (t !== 'play' || !w) move(0, 0);
      if (t === 'dialogue') { const s = G.top(), ln = s.lines[s.index]; if (!ln) { yield; continue; } const ms = B.cfg.skim ? 60 : ln.text.length / 40 * 1000 + 500; yield* waitT(Math.ceil(ms / DTT)); if (G.top() === s) yield* press('confirm', 5); }
      else if (t === 'card') { yield* waitT(70); if (top() === 'card') yield* press('confirm', 8); }
      else if (t === 'wake') { yield* waitT(50); ev('wake'); if (B.cfg.homeEvery && B.cur && B.cur.bossTries % B.cfg.homeEvery === 0 && B.wentHome !== B.cur.bossTries) { B.wentHome = B.cur.bossTries; B.townDone = null; ev('chooseTown'); yield* press('down', 8); } yield* press('confirm', 40); }
      else if (t === 'menu') { yield* spendAndEquip(true); }
      else if (t === 'shop' || t === 'smith') { yield* press('cancel', 8); }
      else if (t === 'ending') { B.sawEnding = true; yield* waitT(100); if (top() === 'ending') yield* press('confirm', 20); }
      else if (t === 'title') { return; }
      else yield;
      if (++guard > 20000) { ev('SOFTLOCK', { top: t, fading: G.fading(), cut: w && w.cutscene }); B.done = 'softlock'; return; }
    }
  }
  const alloc = () => { const a = G.pd.alloc, m = B.cfg.alloc || [2, 2, 1], k = ['flame', 'glass', 'oil']; let b = 0, bv = 1e9; k.forEach((n, i) => { const v = (a[n] + 0.5) / (m[i] || 0.001); if (v < bv) { bv = v; b = i; } }); return b; };
  const score = (it) => it ? it.stats.atk * 3 + it.stats.def * 2 + it.stats.hp * 0.5 + it.stats.ember * 0.4 + it.stats.crit * 200 + it.stats.spd : -1;
  const bestOwned = (slot) => G.pd.owned.filter(id => A.ITEMS[id].slot === slot).sort((p, q) => score(A.ITEMS[q]) - score(A.ITEMS[p]))[0] || null;
  function* spendAndEquip(isOpen) {
    if (!isOpen) { const need = G.pd.points > 0 || ['pole', 'coat', 'charm'].some(s => bestOwned(s) && bestOwned(s) !== G.pd.gear[s]) || quickWish() !== G.pd.quick; if (!need) return; yield* press('menu', 10); }
    if (top() !== 'menu') return;
    // normalise: close and reopen if the first-level-up note opened it on the points list
    yield* press('cancel', 8); if (top() === 'menu') yield* press('cancel', 8); if (top() !== 'play') return; yield* waitT(4); yield* press('menu', 10); if (top() !== 'menu') return;
    let row = 0; if (G.pd.points > 0) { yield* press('down', 6); let g0 = 0; while (G.pd.points > 0 && g0++ < 80) { const t = alloc(); while (row < t) { yield* press('down', 5); row++; } while (row > t) { yield* press('up', 5); row--; } const p0 = G.pd.points; yield* press('confirm', 5); if (G.pd.points === p0) { ev('MENU_SPEND_FAILED'); break; } } yield* press('cancel', 6); }
    yield* press('right', 6); // Gear
    for (const [i, slot] of ['pole', 'coat', 'charm'].entries()) {
      const want = bestOwned(slot), cur = G.pd.gear[slot]; if (!want || want === cur) continue;
      const list = G.pd.owned.filter(id => A.ITEMS[id].slot === slot).sort((a, b) => A.ITEMS[a].price - A.ITEMS[b].price); if (slot === 'charm') list.unshift(null);
      yield* press('down', 6); for (let k = 0; k < i; k++) yield* press('down', 5); yield* press('confirm', 6);
      let at = Math.max(0, list.indexOf(cur)); const to = list.indexOf(want); while (at < to) { yield* press('down', 5); at++; } while (at > to) { yield* press('up', 5); at--; } yield* press('confirm', 6);
      if (G.pd.gear[slot] !== want) ev('EQUIP_FAILED', { slot, want, got: G.pd.gear[slot] }); else ev('equip', { item: want });
      // sel stays on row i: go back to the tab bar and re-enter from the top
      yield* press('cancel', 6); if (top() !== 'menu') return; yield* press('cancel', 8); if (top() === 'menu') yield* press('cancel', 8); yield* waitT(3); yield* press('menu', 10); yield* press('right', 6);
    }
    const q = quickWish(); if (q !== G.pd.quick && top() === 'menu') { yield* press('right', 6); const list = Object.keys(A.ITEMS).filter(id => A.ITEMS[id].type === 'consumable' && ((G.pd.items[id] || 0) > 0 || id === G.pd.quick)); yield* press('down', 6); for (let k = 0; k < list.indexOf(q); k++) yield* press('down', 5); yield* press('right', 5); yield* press('confirm', 6); if (G.pd.quick !== q) ev('QUICK_FAILED', { q, got: G.pd.quick }); }
    for (let k = 0; k < 4 && top() === 'menu'; k++) yield* press('cancel', 8);
    if (top() === 'menu') yield* press('menu', 8);
  }
  function quickWish() { const it = G.pd.items; return (it.salt_toffee || 0) > 0 ? 'salt_toffee' : (it.dockside_pie || 0) > 0 ? 'dockside_pie' : G.pd.quick; }

  /** Walk to a spot, fighting whatever attacks on the way. until() ends it early. Returns 'ok' | 'map' | 'died' | 'stuck' | 'unreachable'. */
  function* walkTo(goal) {
    const w0 = G.world; let gr = getGrid(goal.exit || null), f = field(gr, cellsNear(gr, goal.x, goal.y, goal.r || 4));
    let still = 0, lx = G.player.x, ly = G.player.y, stucks = 0, t0 = B.now, ignore = new Set(), tgt = null, tgtT = 0, tgtHp = 0;
    { const c = cellOf(gr, G.player.x, G.player.y); if (c < 0 || f[c] >= 1e9) return 'unreachable'; }
    while (true) {
      if (G.player && G.player.dead) { yield* onDeath(); return 'died'; }
      if (top() !== 'play' || G.fading() || G.world.cutscene) { yield* settle(); if (B.done) return 'done'; if (G.world !== w0) return 'map'; }
      if (G.world !== w0) return 'map';
      const w = G.world, pl = G.player; if (pl.dead) continue;
      if (goal.until && goal.until()) { move(0, 0); return 'ok'; }
      if (B.now - t0 > 240000) { move(0, 0); B.failed.push({ ...snap(), goal: goal.name, why: 'timeout' }); return 'stuck'; }
      heal(w, pl);
      if (G.pd.skill !== wantSkill() && G.pd.skills.length > 1 && B.now - need.swapT > 350 && !pl.cast && !pl.attack && !pl.dash) { tap('swap'); need.swapT = B.now; }
      const L = threats(w, pl);
      // pick a target: the goal enemy, or anything awake close by
      let e = null, ed = 1e9;
      for (const o of w.enemies) { if (o.dead || ignore.has(o)) continue; const d = Math.hypot(o.x - pl.x, o.y - pl.y); if ((o.aggro && d < 130 || d < 45) && d < ed && (B.cfg.rush ? d < 30 : true)) { if (o.ai === 'lurker' && d > 90) continue; if (o.fly && d > 100) continue; ed = d; e = o; } }
      if (e) {
        if (tgt !== e || e.hp < tgtHp) { tgt = e; tgtT = B.now; tgtHp = e.hp; } else if (B.now - tgtT > 9000) { ignore.add(e); setTimeout0(() => 0); e = null; }
      }
      if (e) {
        let wish = fightWish(w, pl, e);
        if (!wish) { let v = stepToward(w, pl, e.x, e.y); if (!v) { if (chase.e !== e || B.now - chase.at > 500 || chase.w !== w) { const g2 = getGrid(goal.exit || null); chase = { e, w, at: B.now, gr: g2, f: field(g2, cellsNear(g2, e.x, e.y, 20)) }; } v = follow(chase.gr, chase.f, pl); if (!v) { ignore.add(e); } } wish = steer(w, pl, v); }
        act(w, pl, wish, L); still = 0; lx = pl.x; ly = pl.y; yield; continue;
      }
      if (grid !== gr || grid.nr !== w.rects.length) { gr = getGrid(goal.exit || null); f = field(gr, cellsNear(gr, goal.x, goal.y, goal.r || 4)); }
      const v = follow(gr, f, pl);
      if (v && !v.x && !v.y) { const c = cellOf(gr, pl.x, pl.y); if (f[c] < 0.5) { move(0, 0); return 'ok'; } }
      if (!v) { const c = cellOf(gr, pl.x, pl.y); if (c < 0 || f[c] >= 1e9) { B.stuck.push({ ...snap(), goal: goal.name, why: 'off-grid' }); if (++stucks > 5) return 'stuck'; for (let i = 0; i < 20; i++) { const [x, y] = D8[(Math.random() * 8) | 0]; move(x, y); yield; } continue; } }
      const did = act(w, pl, steer(w, pl, v), L);
      if (did === 'move') { if (Math.hypot(pl.x - lx, pl.y - ly) > 5) { still = 0; lx = pl.x; ly = pl.y; } else if (++still > 100 && !(pl.root > 0) && !pl.pushV) { still = 0; stucks++; B.stuck.push({ ...snap(), goal: goal.name, why: 'no progress', px: pl.x, py: pl.y, v, dir: { l: held.left, r: held.right, u: held.up, d: held.down }, froz: pl.frozen, slow: pl.slow, fr: D8.slice(0, 4).map(([x, y]) => w.blocked(pl.x + x * 1.5, pl.y - 3 + y * 1.5, 5, 3, false)) }); if (stucks > 5) { move(0, 0); return 'stuck'; } for (let i = 0; i < 25; i++) { const [x, y] = D8[(i / 9 + Math.random()) * 3 % 8 | 0]; move(x, y); yield; } } }
      yield;
    }
  }
  const setTimeout0 = () => 0;
  let lastDmg = [];
  function* onDeath() {
    const w = G.world; B.cur && B.cur.deaths++; ev('death', { boss: w.boss && w.boss.active ? w.boss.id + ' ' + Math.round(w.boss.hp / w.boss.maxHp * 100) + '% ' + w.boss.current : null, near: w.enemies.filter(e => e.aggro).map(e => e.type).join(','), items: { ...G.pd.items } });
    move(0, 0); let n = 0; while (top() !== 'wake' && n++ < 400) yield; yield* settle();
    if (B.cur && B.cur.bossTries > 25) { ev('GAVE_UP'); B.done = 'gave up on boss'; }
  }
  const fieldFromKes = (openExit) => { const gr = getGrid(openExit || null), c = cellOf(gr, G.player.x, G.player.y); return { gr, f: c < 0 ? null : field(gr, [c]) }; };
  const pathLen = (F, x, y, r) => { let b = 1e9; if (!F.f) return b; for (const c of cellsNear(F.gr, x, y, r)) if (F.f[c] < b) b = F.f[c]; return b; };

  // ---------------------------------------------------------------- town
  function* talk(id) {
    const n = G.world.npcs.find(o => o.id === id); if (!n) { ev('NO_NPC', { id }); return false; }
    const r = yield* walkTo({ name: 'npc ' + id, x: n.x, y: n.y + 2, r: 21 }); if (r !== 'ok') { ev('NPC_' + r, { id }); return false; }
    yield* waitT(4); yield* press('confirm', 6);
    if (top() === 'play') { yield* press('confirm', 6); }
    if (top() === 'play') { ev('TALK_FAILED', { id }); return false; }
    return true;
  }
  function* closeAll() { for (let i = 0; i < 60 && top() !== 'play'; i++) { if (top() === 'dialogue' || top() === 'card') { yield* settle1(); } else yield* press('cancel', 8); } }
  function* settle1() { const t = top(); if (t === 'dialogue') { const s = G.top(), ln = s.lines[s.index]; yield* waitT(Math.ceil((B.cfg.skim ? 60 : (ln ? ln.text.length : 0) / 40 * 1000 + 500) / DTT)); if (G.top() === s) yield* press('confirm', 5); } else yield* press('confirm', 60); }
  function* throughDialogue() { while (top() === 'dialogue') yield* settle1(); }
  const stockList = () => { const pd = G.pd, cur = A.SHOP[pd.chapter] || [], back = []; for (let c = 1; c < pd.chapter; c++) for (const id of A.SHOP[c]) if (!cur.includes(id) && !back.includes(id) && A.ITEMS[id].type === 'gear') back.push(id); return cur.concat(back); };
  function* shopping() {
    if (!(yield* talk('shop'))) return; yield* throughDialogue(); if (top() !== 'shop') { ev('SHOP_NOT_OPEN'); return; }
    const pd = G.pd, st = stockList(); let sel = 0; const bought = [], start = pd.coins;
    const buy = function* (id) { const to = st.indexOf(id); if (to < 0) return false; while (sel < to) { yield* press('down', 5); sel++; } while (sel > to) { yield* press('up', 5); sel--; } const c0 = pd.coins; yield* press('confirm', 6); if (pd.coins < c0) { bought.push(id); return true; } return false; };
    const toff = () => pd.items.salt_toffee || 0;
    if (!B.cfg.noShop) {
      while (toff() < 3 && pd.coins >= 12) if (!(yield* buy('salt_toffee'))) break;
      const wish = st.filter(id => A.ITEMS[id].type === 'gear' && !pd.owned.includes(id)).filter(id => { const it = A.ITEMS[id], cur = pd.gear[it.slot] && A.ITEMS[pd.gear[it.slot]]; return score(it) > score(cur); }).sort((a, b) => ({ pole: 0, coat: 1, charm: 2 })[A.ITEMS[a].slot] - ({ pole: 0, coat: 1, charm: 2 })[A.ITEMS[b].slot]);
      B.cur.shopWish = wish.map(id => id + ':' + A.ITEMS[id].price);
      for (const slot of ['pole', 'coat', 'charm']) { const id = wish.filter(i => A.ITEMS[i].slot === slot && A.ITEMS[i].price <= pd.coins).sort((p, q) => score(A.ITEMS[q]) - score(A.ITEMS[p]))[0]; if (id) yield* buy(id); }
      if (pd.chapter > 1 && !(pd.items.spare_wick > 0) && pd.coins > 300) yield* buy('spare_wick');
      while (toff() < 9 && pd.coins >= 12) if (!(yield* buy('salt_toffee'))) break;
      while (pd.chapter > 1 && (pd.items.dockside_pie || 0) < 5 && pd.coins >= 145) if (!(yield* buy('dockside_pie'))) break;
    }
    B.cur.bought = (B.cur.bought || []).concat(bought); B.cur.spent = (B.cur.spent || 0) + start - pd.coins; ev('shop', { start, bought: bought.join(',') });
    yield* closeAll();
  }
  function* townChores() {
    const pd = G.pd, key = 'town' + pd.chapter + pd.stage;
    if (B.townDone === key) return; B.townDone = key;
    const talkers = G.world.npcs.map(n => n.id).filter(id => id !== 'shop' && id !== 'smith');
    for (const id of talkers) { if (yield* talk(id)) yield* closeAll(); }
    if (!B.cfg.skipSmith) { const before = pd.parts.length, ready = pd.flags.partReady; if (yield* talk('smith')) { yield* throughDialogue(); if (top() === 'smith') { for (let k = 0; k < 6 && pd.flags.partReady; k++) { yield* press('confirm', 10); } yield* closeAll(); } else ev('SMITH_NOT_OPEN'); if (ready && pd.parts.length <= before) ev('PART_NOT_FITTED', { ready }); else if (ready) ev('fitted', { part: ready }); } }
    yield* shopping(); yield* spendAndEquip(false); yield* settle();
    const sq = questNow(); if (sq && !pd.quest.accepted) ev('QUEST_NOT_ACCEPTED');
    // ring the save bell
    const sv = G.world.props.find(p => p.use === 'save'); if (sv) { const r = yield* walkTo({ name: 'save bell', x: sv.x, y: sv.y + 4, r: 24 }); if (r === 'ok') { yield* waitT(3); yield* press('confirm', 8); } else ev('SAVEBELL_' + r); }
  }
  const questNow = () => { const cs = A.SCRIPT.chapters[G.pd.chapter - 1]; return cs && cs.quest && cs.quest.sideQuest; };

  // ---------------------------------------------------------------- chapter plan
  const fails = {}; const visited = {};
  function newChapter() {
    const pd = G.pd; if (B.cur && B.cur.n === pd.chapter) return; if (B.cur) endChapter();
    B.cur = { n: pd.chapter, inLv: pd.level, inXp: pd.xp, inCoins: pd.coins, t0: B.now, play0: pd.playMs, deaths: 0, potions: 0, bossTries: 0, kills0: 0 };
    ev('chapter'); if (B.onChapter) B.onChapter(pd.chapter);
  }
  function endChapter() { const c = B.cur, pd = G.pd; c.outLv = pd.level; c.outCoins = pd.coins; c.min = +((B.now - c.t0) / 60000).toFixed(1); c.playMin = +((pd.playMs - c.play0) / 60000).toFixed(1); c.chests = Object.keys(pd.chests).filter(k => k.startsWith('ch' + c.n)).length; c.chestsOf = A.CHESTS[c.n].length; c.gear = { ...pd.gear }; c.parts = pd.parts.length; B.chapters.push(c); ev('chapterEnd', { quest: c.quest }); }
  function* boss() {
    const w = G.world, b = w.boss; if (!b) return;
    B.cur.bossTries++; B.cur.bossLv = G.pd.level; B.cur.bossAtk = G.player.st.atk; B.cur.bossDef = G.player.st.def; B.cur.quest = { ...G.pd.quest }; B.cur.bossCoins = G.pd.coins; let t0 = B.now, noHit = 0, prevHp = b.hp, prevP = G.player.hp, dmg = 0; const hits = {};
    ev('bossTry', { boss: b.id, atk: G.player.st.atk, def: G.player.st.def, items: { ...G.pd.items }, tryNo: B.cur.bossTries });
    while (G.world === w && !b.dead) {
      if (G.player.dead) { B.cur.bossHits = hits; yield* onDeath(); return; }
      if (top() !== 'play' || G.fading() || w.cutscene) { yield* settle(); if (B.done) return; t0 = B.now; continue; }
      const pl = G.player, L = threats(w, pl); heal(w, pl);
      if (pl.hp < prevP) { const k = (b.current || '?') + (b.phase ? '2' : ''); hits[k] = (hits[k] || 0) + 1; dmg += prevP - pl.hp; } prevP = pl.hp;
      if (b.hp < prevHp) { prevHp = b.hp; noHit = B.now; }
      if (noHit && B.now - noHit > 60000) { noHit = B.now; ev('BOSS_NO_PROGRESS', { cur: b.current }); }
      if (G.pd.skill !== wantSkill() && B.now - need.swapT > 350 && !pl.cast && !pl.attack && !pl.dash) { tap('swap'); need.swapT = B.now; }
      if (!b.active) { const t = w.triggers.find(t => t.run === 'bossIntro'); const v = stepToward(w, pl, b.x, b.y) || { x: b.x - pl.x, y: b.y - pl.y }; act(w, pl, quant(v), L); yield; continue; }
      let e = b; for (const o of w.enemies) if (!o.dead && Math.hypot(o.x - pl.x, o.y - pl.y) < 40) e = o;
      if (b.invuln || b.hidden) { const c = { x: w.arenaRect.x + w.arenaRect.w / 2, y: w.arenaRect.y + w.arenaRect.h / 2 }; act(w, pl, e !== b ? (fightWish(w, pl, e) || quant({ x: e.x - pl.x, y: e.y - pl.y })) : { x: 0, y: 0 }, L); yield; continue; }
      let wish = fightWish(w, pl, e);
      if (!wish) { let v = stepToward(w, pl, e.x, e.y); if (!v) { if (!chase.bt || B.now - chase.bt > 400 || chase.w !== w) { const g2 = getGrid(null); chase = { e, w, bt: B.now, at: 0, gr: g2, f: field(g2, cellsNear(g2, e.x, e.y, 24)) }; } v = follow(chase.gr, chase.f, pl) || { x: e.x - pl.x, y: e.y - pl.y }; } wish = steer(w, pl, v); }
      act(w, pl, wish, L); yield;
    }
    if (b.dead) { B.cur.bossSec = Math.round((B.now - t0) / 1000); B.cur.bossHits = hits; B.cur.bossDmg = Math.round(dmg); ev('bossWin', { sec: B.cur.bossSec, hits, dmg: Math.round(dmg), items: { ...G.pd.items } }); }
    // walk home, outro, next chapter
    let n = 0; while (!(G.world && G.world.id === 'town' && top() === 'play' && !G.fading() && !G.world.cutscene) && n++ < 60000) { if (top() === 'title') return; if (top() === 'play') { move(0, 0); yield; } else yield* settle(); if (B.done) return; }
  }
  function nextGoal() {
    const w = G.world, pd = G.pd, F = fieldFromKes(), list = [], fk = (k) => w.id + ':' + k;
    for (const c of w.chests) if (!c.open && !(fails[fk(c.id)] >= 2)) list.push({ kind: 'chest', key: fk(c.id), name: 'chest ' + c.id, x: c.x, y: c.y - 4, r: 16, o: c, d: pathLen(F, c.x, c.y - 4, 20) * 0.8 });
    if (!B.cfg.rush) for (const e of w.enemies) if (!e.dead && !(fails[fk('e' + e.idx)] >= 2)) list.push({ kind: 'enemy', key: fk('e' + e.idx), name: e.type + '#' + e.idx, x: e.x, y: e.y, r: 24, o: e, d: pathLen(F, e.x, e.y, 28) });
    for (const l of w.waylamps) if (!visited[l.id + pd.chapter] && !(fails[fk(l.id)] >= 2)) list.push({ kind: 'lamp', key: fk(l.id), name: 'waylamp ' + l.id, x: l.x, y: l.y, r: 18, o: l, d: pathLen(F, l.x, l.y, 18) });
    for (const s of w.signs) { const k = 'sign' + s.x + ',' + s.y; if (!visited[w.id + k] && !(fails[fk(k)] >= 1)) list.push({ kind: 'sign', key: fk(k), name: k, x: s.x, y: s.y, r: 22, vk: w.id + k, d: pathLen(F, s.x, s.y, 22) + 30 }); }
    for (const x of list) if (x.d >= 1e8) { fails[x.key] = 9; B.failed.push({ ...snap(), goal: x.name, why: 'unreachable', at: [Math.round(x.x), Math.round(x.y)] }); }
    return list.filter(x => x.d < 1e8).sort((a, b) => a.d - b.d)[0] || null;
  }
  const ORDER = ['a', 'b', 'c', 'boss'];
  function nextExit() { const w = G.world, id = w.id; if (B.backing && id !== 'town') { const cur = ORDER.indexOf(id.split('_')[1]); return w.exits.find(e => e.to === 'town') || w.exits.find(e => ORDER.indexOf(e.to.split('_')[1]) < cur); } if (id === 'town') return w.exits.find(e => e.to === 'hollow'); const cur = ORDER.indexOf(id.split('_')[1]); return w.exits.filter(e => ORDER.indexOf((e.to.split('_')[1])) > cur)[0]; }
  function* leave(ex) { const w = G.world; const r = yield* walkTo({ name: 'exit ' + ex.to, x: (ex.x + (ex.w || 1) / 2) * 16, y: (ex.y + (ex.h || 1) / 2) * 16 + 3, r: 10, exit: ex }); if (G.world === w && r !== 'died') { for (let i = 0; i < 60 && G.world === w; i++) { const e = ex, dx = (e.x + (e.w || 1) / 2) * 16 - G.player.x, dy = (e.y + (e.h || 1) / 2) * 16 + 3 - G.player.y; move(Math.abs(dx) > 3 ? dx : 0, Math.abs(dy) > 3 ? dy : 0); yield; } } return r; }
  function* main() {
    while (true) {
      if (top() === 'title') { if (B.started) { B.done = B.sawEnding ? 'credits' : 'title?'; return; } B.started = true; yield* waitT(40); yield* press('confirm', 30); let n = 0; while (top() === 'title' && n++ < 2000) yield; continue; }
      B.started = true; yield* settle(); if (B.done) return; if (top() === 'title') continue;
      newChapter(); if (B.cfg.stopAt && G.pd.chapter >= B.cfg.stopAt) { B.done = 'stopAt'; return; }
      const w = G.world;
      if (w.id === 'town') { if (B.backing) { B.backing = false; B.townDone = null; ev('backInTown', { quest: { ...G.pd.quest } }); } yield* townChores(); if (G.world !== w) continue; const r = yield* leave(nextExit()); if (r === 'stuck' || r === 'unreachable') { ev('EXIT_' + r); B.done = r; return; } continue; }
      if (w.boss && !w.boss.dead) { yield* boss(); continue; }
      if (G.pd.points > 0 && !w.enemies.some(e => e.aggro)) { yield* spendAndEquip(false); }
      if (['pole', 'coat', 'charm'].some(s => bestOwned(s) && bestOwned(s) !== G.pd.gear[s]) && !w.enemies.some(e => e.aggro)) yield* spendAndEquip(false);
      if (quickWish() !== G.pd.quick && !w.enemies.some(e => e.aggro)) yield* spendAndEquip(false);
      const go = B.backing ? null : nextGoal();
      if (go) {
        const r = yield* walkTo({ ...go, until: go.kind === 'enemy' ? () => go.o.dead || (go.d > 200 && Math.hypot(go.o.x - go.x, go.o.y - go.y) > 40) : null }); if (B.done) return;
        if (G.world !== w) continue;
        if (r === 'ok') {
          if (go.kind === 'chest') { yield* waitT(3); if (!go.o.open) yield* press('confirm', 8); if (go.o.open) ev('chest', { id: go.o.id, spare: { ...G.pd.items } }); else { fails[go.key] = (fails[go.key] || 0) + 1; ev('CHEST_NOT_OPENED', { id: go.o.id, chest: [go.o.x, go.o.y], d: Math.hypot(go.o.x - G.player.x, go.o.y - 4 - G.player.y), top: top(), atk: !!G.player.attack, cast: !!G.player.cast }); } yield* waitT(40); }
          else if (go.kind === 'lamp') { yield* waitT(6); visited[go.o.id + G.pd.chapter] = 1; if (!go.o.lit) ev('LAMP_UNLIT', { id: go.o.id }); else ev('lamp', { id: go.o.id }); }
          else if (go.kind === 'sign') visited[go.vk] = 1;
          else if (!go.o.dead) { B.eTry = (B.eTry || 0) + 1; const k = go.key; if (!G.world.enemies.includes(go.o)) continue; fails[k] = (fails[k] || 0) + 0.25; const v = stepToward(w, G.player, go.o.x, go.o.y); let n = 0; while (!go.o.dead && n++ < 90 && G.world === w && !G.player.dead && top() === 'play') { const wish = fightWish(w, G.player, go.o) || quant({ x: go.o.x - G.player.x, y: go.o.y - G.player.y }); act(w, G.player, wish); yield; } if (fails[k] >= 2) B.failed.push({ ...snap(), goal: go.name, why: 'could not reach to hit', at: [Math.round(go.o.x), Math.round(go.o.y)] }); }
        } else if (r !== 'died') { fails[go.key] = (fails[go.key] || 0) + 1; if (fails[go.key] >= 2) B.failed.push({ ...snap(), goal: go.name, why: r, at: [Math.round(go.x), Math.round(go.y)] }); }
        continue;
      }
      const ex = nextExit(); if (!ex) { B.done = 'no exit'; return; }
      if (ex.to.endsWith('_boss')) { ev('preboss', { quest: { ...G.pd.quest }, left: w.enemies.length }); if (B.cfg.back && B.backed !== G.pd.chapter) { B.backed = G.pd.chapter; B.backing = true; continue; } }
      const r = yield* leave(ex); if ((r === 'stuck' || r === 'unreachable') && G.world === w) { ev('EXIT_' + r); B.exitFail = (B.exitFail || 0) + 1; if (B.exitFail > 4) { B.done = 'exit ' + r; return; } }
    }
  }
  let it = null;
  B.reset = () => { for (const a in held) held[a] = false; tapQ.length = 0; };
  B.tick = () => {
    if (!B.on || B.done) return; g = window.__game; if (!g) return; G = g.G; A = g.A; if (!G.top()) return; B.now += DTT;
    for (const t of tapQ.slice()) if (--t.n <= 0) { key(t.a, false); tapQ.splice(tapQ.indexOf(t), 1); }
    // cfg.hide: switch to another tab every so many ms of play (the game autosaves wherever Kes is), then come straight back
    if (B.cfg.hide && B.now - (B.hidT || 0) > B.cfg.hide) { B.hidT = B.now; Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); B.reset(); }
    if (!it) it = main();
    try { if (it.next().done && !B.done) B.done = 'script ended'; } catch (e) { B.done = 'bot error ' + e.stack; }
    if (B.now > B.cfg.maxMs) B.done = 'time limit';
    if (B.done) { for (const a in CODE) key(a, false); }
  };
  B.summary = () => JSON.parse(JSON.stringify({ now: Math.round(B.now / 1000), done: B.done, cur: B.cur, at: g && G ? { ...snap(), top: G.top() && G.top().name, xp: G.pd && G.pd.xp, items: G.pd && G.pd.items, quest: G.pd && G.pd.quest } : null, chapters: B.chapters, stuck: B.stuck, failed: B.failed }));
})();
