// Field test of a chapter with real play rules: fights every Rimed where it stands, opens every chest, lights lamps, fires the
// midpoint, walks through the exits, beats the keeper and checks the outro. usage: node tools/mapgen/fieldtest.mjs 2 --port 8414 [--shots /tmp/f_]
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const require = createRequire('/opt/npm-tools/node_modules/'); const { chromium } = require('playwright');
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..'); const A = process.argv.slice(2), opt = (n, d) => { const i = A.indexOf('--' + n); return i >= 0 ? A[i + 1] : d; };
const ch = +A[0], port = +opt('port', 8414), shots = opt('shots', ''); const { EXPECTED_GEAR, LANTERN_UPGRADES } = await import(pathToFileURL(path.join(root, 'src/data/items.js')).href);
const srv = spawn('node', [path.join(root, 'tools/serve.mjs'), String(port)], { stdio: 'ignore' }); await new Promise(r => setTimeout(r, 400));
const br = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const page = await br.newPage({ viewport: { width: 800, height: 480 } }); let errs = 0, fails = 0;
page.on('pageerror', e => { errs++; console.log('[pageerror]', e.message, e.stack.split('\n')[1]); }); page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') { errs++; console.log('[' + m.type() + ']', m.text()); } });
const E = (f, a) => page.evaluate(f, a), S = () => E('window.__game.debug.state()'), wait = ms => page.waitForTimeout(ms), ok = (c, m) => { if (!c) fails++; console.log((c ? '  ok   ' : '  FAIL ') + m); };
await page.goto(`http://127.0.0.1:${port}/index.html`); await wait(800); await page.keyboard.press('Enter'); await wait(900); await page.keyboard.press('Enter'); await wait(300);
await E(([ch, gear, parts]) => { const g = window.__game, d = g.debug, pd = g.G.pd; d.skipDialogue(); d.setChapter(ch); pd.flags.kesTab = true; d.giveLevel(ch * 5 - 5); const n = pd.points; pd.alloc = { flame: Math.round(n * .4), glass: Math.round(n * .4), oil: n - 2 * Math.round(n * .4) }; pd.points = 0; [pd.gear.pole, pd.gear.coat] = gear; pd.owned.push(...gear); pd.parts = parts; pd.skills = ['flare_arc', 'ember_lob', 'wickguard', 'coalstep', 'tollring'].slice(0, ch - 1); pd.skill = 'flare_arc'; },
  [ch, EXPECTED_GEAR[ch - 1], Object.entries(LANTERN_UPGRADES).filter(([n]) => +n < ch).map(e => e[1])]);
for (const m of ['a', 'b']) {
  await E(m => window.__game.debug.warp(m), `ch${ch}_${m}`); await wait(500); await E('window.__game.debug.skipDialogue()');
  const n = (await S()).enemies; const res = {};
  for (let i = 0; i < n; i++) {
    const r = await E(async () => {
      const g = window.__game, G = g.G, d = g.debug, w = G.world, pl = G.player, e = w.enemies[0]; if (!e) return null; const type = e.type;
      let spot = null; for (let r = 56; r >= 24 && !spot; r -= 8) for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8 + 0.2, x = e.x + Math.cos(a) * r, y = e.y + Math.sin(a) * r; if (!w.blocked(x, y - 3, 6, 4, false) && [...Array(12).keys()].every(i => !w.blocked(x + (e.x - x) * i / 14, y - 3 + (e.y - y) * i / 14, 5, 3, false))) { spot = [x, y]; break; } }
      if (!spot) return { type, bad: 'no spot' }; d.tp(...spot); pl.hp = pl.st.hp; const act = (x, y) => { d.act('left', x < -.3); d.act('right', x > .3); d.act('up', y < -.3); d.act('down', y > .3); };
      const t0 = performance.now(); let atk = 0, hp0 = pl.hp, dmg = 0, side = 1, lastd = 0, stuck = 0;
      while (!e.dead && !pl.dead && performance.now() - t0 < 30000) {
        await new Promise(r => setTimeout(r, 16)); if (G.top().name !== 'play') { d.skipDialogue(); continue; }
        if (pl.hp < hp0) dmg += hp0 - pl.hp; hp0 = pl.hp; const now = performance.now(); let dx = e.x - pl.x, dy = e.y - pl.y; const q = Math.hypot(dx, dy) || 1;
        let gx = dx / q, gy = dy / q;
        if (e.ai === 'shielded') { const bx = e.x - Math.cos(e.fa) * 18, by = e.y - Math.sin(e.fa) * 18, ang = Math.atan2(dy, dx), rel = Math.cos(Math.atan2(-dy, -dx) - e.fa); if (rel > -0.1) { gx = Math.cos(ang + 1.25); gy = Math.sin(ang + 1.25); if (q > 34) { gx = dx / q; gy = dy / q; } act(gx, gy); if (now - (pl._dt || 0) > 900 && q < 30) { pl._dt = now; d.act('dash', true); setTimeout(() => d.act('dash', false), 40); } continue; } }
        if (e.state === 'tell' && e.t > 200 && q < 40 && e.ai !== 'turret' && e.ai !== 'shielded') { act(-gy, gx); if (now - (pl._dt || 0) > 900) { pl._dt = now; d.act('dash', true); setTimeout(() => d.act('dash', false), 40); } continue; }
        if (q > 20) { if (Math.abs(q - lastd) < 0.2) stuck++; else stuck = Math.max(0, stuck - 1); lastd = q; if (stuck > 12) { side = Math.random() < .5 ? 1 : -1; stuck = -25; } if (stuck < 0) { stuck++; act(-gy * side + gx * .2, gx * side + gy * .2); } else act(gx, gy); }
        else { if (Math.abs(dx) > Math.abs(dy)) act(Math.sign(dx), 0); else act(0, Math.sign(dy)); if (now - atk > 130) { atk = now; d.act('attack', true); setTimeout(() => d.act('attack', false), 50); } }
      }
      act(0, 0); return { type, sec: (performance.now() - t0) / 1000, dmg: Math.round(dmg), dead: pl.dead, thawed: e.dead, at: [e.hx >> 4, e.hy >> 4] };
    });
    if (!r) break; const o = res[r.type] = res[r.type] || { n: 0, sec: 0, dmg: 0 }; o.n++; o.sec += r.sec || 0; o.dmg += r.dmg || 0;
    if (r.dead || !r.thawed) { ok(false, `fight ${JSON.stringify(r)}`); await E(m => { const w = window.__game.G.world; if (w.enemies[0]) { w.enemies[0].hp = 0; w.enemies[0].die(w); w.enemies = w.enemies.filter(e => !e.dead); } }); if (r.dead) { await wait(2500); await E('window.__game.debug.skipDialogue()'); await wait(800); await E(m => window.__game.debug.warp(m), `ch${ch}_${m}`); await wait(300); } }
  }
  for (const k in res) { res[k].sec = +(res[k].sec / res[k].n).toFixed(1); res[k].dmg = Math.round(res[k].dmg / res[k].n); } console.log(`ch${ch}_${m} fights (average seconds, damage):`, JSON.stringify(res), 'level now', (await S()).player.level);
  await wait(700); const things = await E(() => { const w = window.__game.G.world; return { c: w.chests.map(c => [c.x, c.y, c.id]), l: w.waylamps.map(c => [c.x, c.y, c.id]) }; });
  for (const [x, y, id] of things.c) { await E(([x, y]) => window.__game.debug.tp(x, y + 14), [x, y]); await wait(150); await page.keyboard.press('Enter', { delay: 50 }); await wait(250); ok(await E(id => !!window.__game.G.pd.chests[id], id), 'chest ' + id); }
  for (const [x, y, id] of things.l) { await E(([x, y]) => window.__game.debug.tp(x, y + 14), [x, y]); await wait(250); ok(await E(id => !!window.__game.G.pd.waylamps[id], id), 'waylamp ' + id); }
  if (m === 'b') { const t = await E(() => { const G = window.__game.G, t = G.world.def.triggers.find(t => t.run === 'midpoint'), p = G.world.def.start; window.__game.debug.tp(p.x * 16 + 8, p.y * 16 + 12); return t; }); for (let i = 0; i < 12 && (await S()).state === 'play'; i++) await page.keyboard.press('ArrowRight', { delay: 250 }); ok((await S()).state === 'dialogue', 'midpoint dialogue on the main path'); if (shots) await page.screenshot({ path: shots + 'mid.png' }); await E('window.__game.debug.skipDialogue()'); await wait(300); }
  if (m === 'b') ok(await E(n => !!window.__game.G.pd.flags['mid' + n], ch), 'midpoint fired; skills ' + (await S()).skills.join(','));
  const ex = await E(() => window.__game.G.world.exits.find(e => !['town'].includes(e.to) && e.to !== window.__game.G.world.id.replace('_b', '_a')));
  await E(e => window.__game.debug.tp((e.x + e.w / 2) * 16, (e.y + e.h / 2) * 16 + 3), ex); await wait(900); ok((await S()).map === ex.to, 'exit leads to ' + ex.to);
}
const hold = async (k, ms) => { await page.keyboard.down(k); await wait(ms); await page.keyboard.up(k); await wait(100); };
await hold('ArrowUp', 900); if ((await S()).state !== 'dialogue') await hold('ArrowRight', 1500); ok((await S()).state === 'dialogue', 'boss intro plays when walking in from the door');
if (shots) await page.screenshot({ path: shots + 'intro.png' });
await E('window.__game.debug.skipDialogue()'); await wait(1500); ok((await S()).boss.active, 'boss active'); await E('window.__game.debug.god(true);window.__game.debug.bossHp(0.5)'); await wait(12000); if (shots) await page.screenshot({ path: shots + 'phase2.png' });
const before = await E(() => window.__game.G.world.props.length); await E('window.__game.debug.killAll(true)'); await wait(1200); if (shots) await page.screenshot({ path: shots + 'settled.png' });
await wait(1500); ok((await S()).state === 'dialogue', 'defeat dialogue'); if (shots) await page.screenshot({ path: shots + 'defeat.png' });
for (let i = 0; i < 25 && (await S()).chapter === ch; i++) { await E('window.__game.debug.skipDialogue()'); await wait(400); } ok((await S()).chapter === ch + 1, 'chapter advances, licence ' + (await S()).tier);
ok(errs === 0, 'no page or console errors'); await br.close(); srv.kill(); console.log(fails ? fails + ' FAILED' : 'FIELD TEST PASSED'); process.exit(fails ? 1 : 0);
