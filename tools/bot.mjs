// SIX DROWNED BELLS balance bot (lead engineer). Plays the chapter boss with a simple, honest strategy through the normal
// input actions: walk to the Bellkeeper, swing, step or dash out of marked areas, eat a toffee under 40% HP, cast the
// skill when ember allows. It never reads hidden state a player could not see (only on-screen markers).
// Kit: EXPECTED_GEAR of the chapter, the lantern parts and skills earned before its boss, 5 toffees (--gear start = starting kit).
// It dashes through expanding rings and walks out of wide lines by the nearest open edge (sides, ends or behind).
// usage: node tools/bot.mjs [--level 4] [--chapter 1] [--react 250] [--gear start] [--runs 3] [--shot /tmp/bot.png]
// react = ms the bot waits before reacting to a new marker (human-like). Prints time, damage taken, potions used.
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import path from 'node:path';
const require = createRequire('/opt/npm-tools/node_modules/'); const { chromium } = require('playwright');
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const a = process.argv.slice(2), opt = (n, d) => { const i = a.indexOf('--' + n); return i >= 0 ? a[i + 1] : d; };
const level = +opt('level', 4), chapter = +opt('chapter', 1), react = +opt('react', 250), runs = +opt('runs', 3), port = +opt('port', 8150), shot = opt('shot', '');
const { pathToFileURL } = await import('node:url'), imp = f => import(pathToFileURL(path.join(root, 'src/data', f)).href);
const { EXPECTED_GEAR, LANTERN_UPGRADES } = await imp('items.js'), { SKILLS, SKILL_ORDER } = await imp('skills.js');
const kit = opt('gear', '') === 'start' ? null : { gear: EXPECTED_GEAR[chapter], parts: Object.entries(LANTERN_UPGRADES).filter(([n]) => +n < chapter).map(e => e[1]), skills: SKILL_ORDER.filter(s => SKILLS[s].chapter <= chapter) };
const srv = spawn('node', [path.join(root, 'tools/serve.mjs'), String(port)], { stdio: 'ignore' }); await new Promise(r => setTimeout(r, 400));
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
let errs = 0, wins = 0;
for (let run = 1; run <= runs; run++) {
  const page = await (await browser.newContext({ viewport: { width: 800, height: 480 } })).newPage();
  page.on('pageerror', e => { errs++; console.log('[pageerror]', e.message); }); page.on('console', m => { if (m.type() === 'error') { errs++; console.log('[console.error]', m.text()); } });
  await page.goto(`http://127.0.0.1:${port}/index.html`); await page.waitForTimeout(700);
  await page.evaluate('try{localStorage.clear()}catch(e){}'); await page.reload(); await page.waitForTimeout(700);
  await page.keyboard.press('Enter'); await page.waitForTimeout(1000); await page.keyboard.press('Enter'); await page.waitForTimeout(300);
  await page.evaluate(`(async (level, chapter, kit) => {
    const g = window.__game, d = g.debug; d.skipDialogue(); g.G.pd.flags.kesTab = true;
    d.giveLevel(level); const pts = g.G.pd.points; g.G.pd.alloc = { flame: Math.round(pts * 0.4), glass: Math.round(pts * 0.4), oil: pts - Math.round(pts * 0.4) * 2 }; g.G.pd.points = 0;
    if (kit) { const pd = g.G.pd; [pd.gear.pole, pd.gear.coat] = kit.gear; pd.owned.push(...kit.gear.filter(x => !pd.owned.includes(x))); pd.parts = kit.parts; pd.skills = kit.skills; pd.skill = 'flare_arc'; pd.items.salt_toffee = 5; }
    await d.warp('ch' + chapter + '_boss'); g.G.player.refresh(); g.G.player.hp = g.G.player.st.hp; g.G.player.ember = 0;
  })(${level}, ${chapter}, ${JSON.stringify(kit)})`);
  await page.keyboard.down('ArrowRight'); await page.waitForTimeout(1100); await page.keyboard.up('ArrowRight'); await page.waitForTimeout(300);
  await page.evaluate('window.__game.debug.skipDialogue()');
  await page.evaluate(`((react) => {
    const g = window.__game, G = g.G, d = g.debug; const B = window.__bot = { t0: performance.now(), dmg: 0, potions: 0, casts: 0, lastHp: G.player.hp, seen: new Map(), done: null };
    const dirs = ['up', 'down', 'left', 'right']; let atkT = 0;
    const move = (x, y) => { d.act('left', x < -0.3); d.act('right', x > 0.3); d.act('up', y < -0.3); d.act('down', y > 0.3); };
    const tap = (a) => { d.act(a, true); setTimeout(() => d.act(a, false), 50); };
    B.timer = setInterval(() => {
      const w = G.world, pl = G.player, b = w && w.boss; if (!w || !pl) return;
      if (pl.hp < B.lastHp) { B.dmg += B.lastHp - pl.hp; const k = (b && b.current || '?') + (b && b.phase ? '2' : ''); B.by = B.by || {}; B.by[k] = (B.by[k] || 0) + 1; } B.lastHp = pl.hp;
      if (pl.dead || !b || b.dead) { move(0, 0); clearInterval(B.timer); B.done = { win: !!(b && b.dead), sec: (performance.now() - B.t0) / 1000, dmg: Math.round(B.dmg), potions: B.potions, casts: B.casts, rings: B.rings || 0, by: B.by, hpLeft: Math.round(pl.hp), maxHp: pl.st.hp, bossHp: b ? Math.round(b.hp) : 0 }; return; }
      if (G.top().name !== 'play') return;
      const now = performance.now(), px = pl.x, py = pl.y - 3, ar = w.arenaRect; let flee = null, ringNear = false, calm = false;
      // rings: dash through toward the centre just before the edge arrives; keep the dash ready while one is on its way
      for (const z of w.zones) if (z.kind === 'ring' && z.side === 'enemy' && !z.hit) {
        if (!B.seen.has(z)) B.seen.set(z, now);
        const dx = z.x - px, dy = z.y - py, d = Math.hypot(dx, dy) || 1, gap = d - z.r;
        if (gap < -8) continue;
        ringNear = true;
        if (gap < 22 && pl.dashCd <= 0 && !pl.dash && now - B.seen.get(z) > Math.min(react, 60)) { move(dx / d, dy / d); tap('dash'); B.rings = (B.rings || 0) + 1; return; }
      }
      for (const z of w.zones) {
        if (z.side !== 'enemy' && !z.mark) continue;
        if (!B.seen.has(z)) B.seen.set(z, now);
        if (now - B.seen.get(z) < react) continue;                         // human reaction delay
        let inside = false, away = null;
        if (z.kind === 'circle') { inside = Math.hypot(px - z.x, py - z.y) < z.r + 12; away = [px - z.x, py - z.y]; }
        else if (z.kind === 'line' || z.kind === 'wave') {
          const ca = Math.cos(z.angle), sa = Math.sin(z.angle), along = (px - z.x) * ca + (py - z.y) * sa, across = -(px - z.x) * sa + (py - z.y) * ca;
          const half = (z.kind === 'wave' ? z.len : z.width) / 2 + 14, far = z.kind === 'wave' ? z.dist : z.len;
          inside = Math.abs(across) < half && along > (z.kind === 'wave' ? z.pos - 10 : -10) && along < far + 10;
          // every way out: both sides, past the far end, back behind the origin; take the shortest that stays on the floor
          const outs = [[half - across, -sa, ca], [half + across, sa, -ca]]; if (z.kind === 'line') outs.push([along + 14, -ca, -sa], [far + 14 - along, ca, sa]);
          const open = outs.filter(([d, ux, uy]) => { const x = px + ux * d, y = py + uy * d; return x > ar.x && x < ar.x + ar.w && y > ar.y && y < ar.y + ar.h; });
          const best = (open.length ? open : outs).sort((p, q) => p[0] - q[0])[0]; away = [best[1], best[2]];
        } else if (z.kind === 'cone') { inside = d.zoneHits(z, px, py, 16); away = [px - z.x, py - z.y]; }
        if (inside) { flee = away; calm = z.kind === 'circle' && !!z.mark; break; }      // a harmless marker: walk, save the dash for the ring that follows
      }
      const st = pl.st;
      if (pl.hp < st.hp * 0.4 && pl.itemCd <= 0 && (G.pd.items[G.pd.quick] || 0) > 0 && now - (B.potT || 0) > 500) { tap('potion'); B.potions++; B.potT = now; }
      if (flee) {
        const l = Math.hypot(flee[0], flee[1]) || 1; let fx = flee[0] / l, fy = flee[1] / l;
        const bx = b.x - px, by = b.y - py, bd = Math.hypot(bx, by) || 1;        // the Bellkeeper is in the way: walk round it
        if (bd < b.rad + 14 && (fx * bx + fy * by) / bd > 0.4) { const s = fx * by - fy * bx > 0 ? -1 : 1; const tx = -by / bd * s, ty = bx / bd * s; fx = fx * 0.4 + tx; fy = fy * 0.4 + ty; }
        move(fx, fy); if (pl.dashCd <= 0 && !pl.dash && !ringNear && !calm) tap('dash'); return;
      }
      const dx = b.x - px, dy = (b.y - 6) - py, dist = Math.hypot(dx, dy);
      if (dist > b.rad + 14) { move(dx / dist, dy / dist); return; }
      // in reach: face the boss with a short step, then swing
      if (Math.abs(dx) > Math.abs(dy)) move(Math.sign(dx), 0); else move(0, Math.sign(dy));
      const sk = g.A.SKILLS[G.pd.skill];
      if (sk && pl.ember >= sk.cost && !(pl.cds[G.pd.skill] > 0) && now - atkT > 120) { tap('skill'); B.casts++; atkT = now; return; }
      if (now - atkT > 140) { tap('attack'); atkT = now; }
    }, 16);
  })(${react})`);
  let res = null; const t0 = Date.now();
  while (!res && Date.now() - t0 < 400000) { await page.waitForTimeout(1000); res = await page.evaluate('window.__bot.done'); if (shot && run === 1 && Date.now() - t0 > 20000 && Date.now() - t0 < 21100) await page.screenshot({ path: shot }); }
  console.log(`run ${run}: ` + (res ? `${res.win ? 'WIN ' : 'LOSS'} in ${res.sec.toFixed(0)}s, took ${res.dmg} dmg (max HP ${res.maxHp}), toffees ${res.potions}, casts ${res.casts}, ring dashes ${res.rings}, HP left ${res.hpLeft}, boss HP left ${res.bossHp}, hits by pattern ${JSON.stringify(res.by || {})}` : 'timeout'));
  if (res && res.win) wins++;
  await page.close();
}
await browser.close(); srv.kill();
console.log(`level ${level}, reaction ${react} ms: ${wins}/${runs} wins`); process.exit(errs ? 1 : 0);
