// Plays one chapter's critical path in the browser: town door -> area a -> every enemy type fought with real inputs -> a's exit -> midpoint ->
// chests -> pre-boss lamp -> b's exit -> boss intro -> phase 2 -> defeat -> outro -> next chapter. usage: node tools/mapgen/flow45.mjs <ch> <port> [shotDir]
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process';
const { chromium } = createRequire('/opt/npm-tools/node_modules/')('playwright');
const [chs, port, dir] = process.argv.slice(2), ch = +chs; let fails = 0, errs = 0; const ok = (c, m) => { if (!c) fails++; console.log((c ? '  ok   ' : '  FAIL ') + m); };
const srv = spawn('node', [new URL('../serve.mjs', import.meta.url).pathname, port], { stdio: 'ignore' }); await new Promise(r => setTimeout(r, 400));
const br = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }), page = await (await br.newContext({ viewport: { width: 800, height: 480 } })).newPage();
page.on('console', m => { if (/error|warning/.test(m.type())) { errs++; console.log('[' + m.type() + ']', m.text()); } }); page.on('pageerror', e => { errs++; console.log('[pageerror]', e.message); }); page.on('requestfailed', r => { errs++; console.log('[requestfailed]', r.url()); });
const E = (f, a) => page.evaluate(f, a), wait = ms => page.waitForTimeout(ms), S = () => E('window.__game.debug.state()'), skip = () => E('window.__game.debug.skipDialogue()');
const until = async (f, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await f()) return true; await wait(100); } return false; };
const tp = (x, y) => E(([x, y]) => window.__game.debug.tp(x * 16 + 8, y * 16 + 12), [x, y]);
const hold = async (k, ms) => { await page.keyboard.down(k); await wait(ms); await page.keyboard.up(k); };
await page.goto(`http://127.0.0.1:${port}/index.html`); await wait(700); await page.keyboard.press('Enter'); await wait(900); await skip();
await E(async ch => { const g = window.__game, d = g.debug, pd = g.G.pd, m = await import('./src/data/items.js'), lv = g.A.BALANCE.chapterLevels[ch - 1].in; d.setChapter(ch); pd.flags.kesTab = true; d.giveLevel(lv);
  const n = pd.points; pd.alloc = { flame: Math.round(n * .4), glass: Math.round(n * .4), oil: n - 2 * Math.round(n * .4) }; pd.points = 0; for (const id of m.EXPECTED_GEAR[ch]) { pd.owned.push(id); pd.gear[m.ITEMS[id].slot] = id; } for (let c = 1; c < ch; c++) pd.parts.push(m.LANTERN_UPGRADES[c]); pd.skills = g.A.SKILL_ORDER.slice(0, ch - 1); pd.skill = 'flare_arc';
  pd.quest = { count: 0, done: false, claimed: false, accepted: true }; const town = await import('./src/data/maps/town.js'), ex = town.MAPS.town.exits.find(e => e.to === 'hollow'); await d.warp('town'); d.skipDialogue(); window.__ex = ex; }, ch);
await E(() => { const e = window.__ex; window.__game.debug.tp((e.x + (e.w || 1) / 2) * 16, (e.y + (e.h || 1) / 2) * 16 + 3); });
ok(await until(async () => (await S()).map === `ch${ch}_a`), 'the Hollow door leads to area a'); await wait(500); await skip(); await wait(300);
const types = await E(() => [...new Set(window.__game.G.world.enemies.map(e => e.type))]);
for (const t of types) {
  await E(() => { const G = window.__game.G; G.player.hp = G.player.st.hp; }); const before = (await S()).enemies;
  const r = await E(async t => { const g = window.__game, G = g.G, d = g.debug, w = G.world, e = w.enemies.find(e => e.type === t && !e.dead); let hp0 = G.player.hp, n = 0; const tells = { v: 0 };
    // step onto free floor beside it
    outer: for (let r = 26; r < 80; r += 6) for (let a = 0; a < 6.28; a += 0.4) { const x = e.x + Math.cos(a) * r, y = e.y + Math.sin(a) * r; if (!w.blocked(x, y - 3, 6, 4) && w.clearLine(x, y, e.x, e.y)) { d.tp(x, y); break outer; } }
    const t0 = performance.now(); let last = '';
    while (!e.dead && performance.now() - t0 < 40000 && !G.player.dead) { const p = G.player, dx = e.x - p.x, dy = e.y - p.y, dd = Math.hypot(dx, dy); if (e.state === 'tell' && last !== 'tell') tells.v++; last = e.state; d.act('left', dx < -5); d.act('right', dx > 5); d.act('up', dy < -5); d.act('down', dy > 5); if (dd < 32) { d.act('attack', true); await new Promise(r => setTimeout(r, 30)); d.act('attack', false); n++; } await new Promise(r => setTimeout(r, 40)); }
    for (const k of ['left', 'right', 'up', 'down']) d.act(k, false); return { thawed: e.dead, sec: ((performance.now() - t0) / 1000).toFixed(1), tells: tells.v, lost: Math.round(hp0 - G.player.hp) }; }, t);
  if (dir) await page.screenshot({ path: `${dir}/fight_${t}.png` }); ok(r.thawed, `${t} thawed with the pole ${JSON.stringify(r)}, Rimed ${before} -> ${(await S()).enemies}`);
}
await E(() => { window.__game.debug.god(true); window.__game.debug.killAll(); });
const go = async (to) => { await E(to => { const w = window.__game.G.world, e = w.exits.find(e => e.to === to); window.__game.debug.tp((e.x + (e.w || 1) / 2) * 16, (e.y + (e.h || 1) / 2) * 16 + 3); }, to); return until(async () => (await S()).map === to); };
const chests = async () => { for (const id of await E(() => window.__game.G.world.chests.map(c => c.id))) { await E(id => { const c = window.__game.G.world.chests.find(c => c.id === id); window.__game.debug.tp(c.x, c.y + 12); }, id); await wait(200); await page.keyboard.press('j', { delay: 60 }); await wait(500); ok(await E(id => !!window.__game.G.pd.chests[id], id), 'chest ' + id + ' opens'); } };
await chests(); ok(await go(`ch${ch}_b`), 'a exits to b'); await wait(500); let s = await S(); console.log('  b spawn', s.player.x / 16, s.player.y / 16);
ok(await E(() => { const p = window.__game.G.player; return !window.__game.G.world.blocked(p.x, p.y - 3, 5, 3); }), 'arrives on free floor in b');
// walk from the entry to the midpoint trigger with the arrow keys along a real-collision path
const walkTo = (sel) => E(async sel => { const g = window.__game, G = g.G, w = G.world, d = g.debug, S = 8, W = w.pw / S, H = w.ph / S, t = w.triggers.find(t => t.id === sel) || null, tgt = t ? [(t.x + t.w / 2) * 16, (t.y + t.h / 2) * 16] : sel; const key = (x, y) => y * W + x, st = [Math.round(G.player.x / S), Math.round(G.player.y / S)], prev = new Map([[key(...st), null]]), q = [st]; let end = null;
  while (q.length) { const [x, y] = q.shift(); const px = x * S, py = y * S - 3; if (t ? px >= t.x * 16 + 4 && px < (t.x + t.w) * 16 - 4 && py >= t.y * 16 && py < (t.y + t.h) * 16 : Math.hypot(px - tgt[0], py - tgt[1]) < 12) { end = [x, y]; break; } for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(x + i, y + j); if (prev.has(k) || w.blocked((x + i) * S, (y + j) * S - 3, 6, 4)) continue; prev.set(k, [x, y]); q.push([x + i, y + j]); } }
  if (!end) return 'no path'; const path = []; for (let c = end; c; c = prev.get(key(...c))) path.unshift(c); const t0 = performance.now(); let i = 1;
  while (i < path.length && performance.now() - t0 < 90000 && g.state === 'play') { const p = G.player, dx = path[i][0] * S - p.x, dy = path[i][1] * S - p.y; if (Math.hypot(dx, dy) < 4) { i++; continue; } d.act('left', dx < -1.5); d.act('right', dx > 1.5); d.act('up', dy < -1.5); d.act('down', dy > 1.5); await new Promise(r => setTimeout(r, 12)); }
  for (const k of ['left', 'right', 'up', 'down']) d.act(k, false); return `${path.length * S} px in ${((performance.now() - t0) / 1000).toFixed(1)}s`; }, sel);
console.log('  walk to midpoint:', await walkTo('mid')); ok(await until(async () => (await S()).state === 'dialogue', 2000), 'midpoint fires at the story prop'); await wait(400); if (dir) await page.screenshot({ path: `${dir}/midpoint.png` }); await skip(); await wait(600); s = await S();
ok(s.skills.length === ch && s.state === 'play', 'skill unlocked: ' + s.skill); ok(await E(() => { const w = window.__game.G.world; return !!window.__game.G.pd.waylamps[w.waylamps[0].id]; }), 'midpoint waylamp lit');
await E('window.__game.debug.killAll()'); const boss = await E(() => { const e = window.__game.G.world.exits.find(e => e.to.endsWith('_boss')); return [(e.x + (e.w || 1) / 2) * 16 , (e.y + (e.h || 1) / 2) * 16]; });
await chests(); const pre = await E(() => { const l = window.__game.G.world.waylamps.at(-1); return [l.x, l.y + 7]; }); console.log('  walk to pre-boss lamp:', await walkTo(pre)); await wait(300); ok(await E(() => !!window.__game.G.pd.waylamps[window.__game.G.world.waylamps.at(-1).id]), 'pre-boss waylamp lights on touch');
s = await S(); console.log('  side quest', JSON.stringify(s.quest), 'level', s.player.level); console.log('  walk to boss door:', await walkTo(boss)); ok(await until(async () => (await S()).map === `ch${ch}_boss`), 'boss room entered on foot'); await wait(700);
await walkTo('boss'); ok(await until(async () => (await S()).state === 'dialogue', 3000), 'boss intro fires'); await wait(300); if (dir) await page.screenshot({ path: `${dir}/bossintro.png` }); await skip(); await wait(500); ok((await S()).boss.active, 'Bellkeeper active');
await E('window.__game.debug.bossHp(0.5)'); await wait(500); ok((await S()).boss.phase === 1, 'phase 2'); await wait(9000); await E('window.__game.debug.killAll(true)'); await wait(900); if (dir) await page.screenshot({ path: `${dir}/settled.png` }); ok((await S()).boss.dead, 'Bellkeeper settles');
ok(await until(async () => (await S()).state === 'dialogue', 5000), 'defeat dialogue'); await skip(); ok(await until(async () => { const t = await S(); return t.map === 'town' && t.state === 'dialogue'; }), 'outro in town'); await until(async () => { await skip(); return (await S()).state === 'play'; }); s = await S(); ok(s.chapter === ch + 1, `chapter ${s.chapter} begins, licence ${s.tier}`);
ok(errs === 0, 'no console or page errors, no failed requests'); await br.close(); srv.kill(); console.log(fails ? 'FLOW FAILED' : 'FLOW PASSED'); process.exit(fails ? 1 : 0);
