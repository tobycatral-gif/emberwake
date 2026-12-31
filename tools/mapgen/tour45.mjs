// Browser check for chapters 4 and 5: walks a flood fill with the real collision (props included) and takes room screenshots.
// usage: node tools/mapgen/tour45.mjs <mapId> <port> <outPrefix> [x,y x,y ...]   (tile positions to photograph; none = whole map)
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process';
const { chromium } = createRequire('/opt/npm-tools/node_modules/')('playwright');
const [id, port, out, ...pts] = process.argv.slice(2), ch = +id[2];
const srv = spawn('node', [new URL('../serve.mjs', import.meta.url).pathname, port], { stdio: 'ignore' }); await new Promise(r => setTimeout(r, 400));
const br = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const page = await (await br.newContext({ viewport: { width: 800, height: 480 } })).newPage(); let errs = 0;
page.on('console', m => { if (/error|warning/.test(m.type())) { errs++; console.log('[' + m.type() + ']', m.text()); } }); page.on('pageerror', e => { errs++; console.log('[pageerror]', e.message); });
await page.goto(`http://127.0.0.1:${port}/index.html`); await page.waitForTimeout(700); await page.keyboard.press('Enter'); await page.waitForTimeout(900);
await page.evaluate(async ([id, ch]) => { const d = window.__game.debug; d.skipDialogue(); d.setChapter(ch); d.skipDialogue(); d.god(true); window.__game.G.pd.flags.kesTab = true; await d.warp(id); d.skipDialogue(); }, [id, ch]);
const rep = await page.evaluate(() => {
  const G = window.__game.G, w = G.world, S = 4, W = w.pw / S, st = w.def.start, seen = new Uint8Array(W * w.ph / S), q = [[(st.x * 16 + 8) / S, (st.y * 16 + 12) / S]];
  while (q.length) { const [x, y] = q.pop(), k = y * W + x; if (x < 0 || y < 0 || x >= W || y >= w.ph / S || seen[k] || w.blocked(x * S, y * S - 3, 5, 3)) continue; seen[k] = 1; q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
  const near = (px, py, r) => { for (let y = 0; y < w.ph / S; y++) for (let x = 0; x < W; x++) if (seen[y * W + x] && Math.hypot(x * S - px, y * S - py) <= r) return true; return false; };
  const bad = []; for (const e of w.enemies) { if (!near(e.hx, e.hy, 6)) bad.push(`spawn ${e.type} ${(e.hx - 8) / 16},${(e.hy - 12) / 16}`); if (w.blocked(e.hx, e.hy - 3, e.hw, 3, e.fly)) bad.push(`stuck ${e.type} ${(e.hx - 8) / 16},${(e.hy - 12) / 16}`); }
  for (const c of w.chests) if (!near(c.x, c.y - 4, 18)) bad.push('chest ' + c.id); for (const l of w.waylamps) if (!near(l.x, l.y - 4, 18)) bad.push('lamp ' + l.id);
  for (const e of w.exits) { if (!near((e.x + (e.w || 1) / 2) * 16, (e.y + (e.h || 1) / 2) * 16, 10)) bad.push('exit ' + e.to); }
  // isolated walkable tiles (trapped by props)
  let iso = []; for (let y = 0; y < w.h; y++) for (let x = 0; x < w.w; x++) if (!w.solid[y * w.w + x] && !near(x * 16 + 8, y * 16 + 11, 7)) iso.push(x + ',' + y);
  // props overlapping solid walls or each other
  const ov = []; const ps = w.props.filter(p => p.rect); ps.forEach((p, i) => ps.slice(i + 1).forEach(o => { const a = p.rect, b = o.rect; if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h) ov.push(p.t + '/' + o.t + '@' + p.def.x + ',' + p.def.y); }));
  return { bad, iso: iso.join(' '), ov };
}); console.log(id, JSON.stringify(rep));
if (!pts.length) {
  await page.evaluate(() => { const w = window.__game.G.world, c = document.createElement('canvas'); c.width = w.pw; c.height = w.ph; c.id = 'full'; });
  const url = await page.evaluate(async () => {
    const g = window.__game, w = g.G.world, gfx = await import('./src/engine/gfx.js'), c = document.createElement('canvas'); c.width = w.pw; c.height = w.ph; const x = c.getContext('2d'); const s = document.createElement('canvas'); s.width = 400; s.height = 240; const sx = s.getContext('2d'); sx.imageSmoothingEnabled = false;
    const ox = gfx.cam.rx, oy = gfx.cam.ry; for (let Y = 0; Y < w.ph; Y += 240) for (let X = 0; X < w.pw; X += 400) { gfx.cam.rx = X; gfx.cam.ry = Y; w.draw(sx, null); x.drawImage(s, X, Y); } gfx.cam.rx = ox; gfx.cam.ry = oy; return c.toDataURL();
  });
  (await import('node:fs')).writeFileSync(out + '.png', Buffer.from(url.split(',')[1], 'base64'));
} else for (const [i, s] of pts.entries()) { const [x, y] = s.split(',').map(Number); await page.evaluate(([x, y]) => window.__game.debug.tp(x * 16 + 8, y * 16 + 12), [x, y]); await page.waitForTimeout(900); await page.screenshot({ path: `${out}_${i}.png` }); }
await br.close(); srv.kill(); process.exit(errs ? 1 : 0);
