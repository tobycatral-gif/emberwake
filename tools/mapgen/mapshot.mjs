// Whole-map picture + pixel-exact reachability (props included). usage: node tools/mapgen/mapshot.mjs ch2_a,ch2_b /tmp/out_ [--port 8410]
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process';
const require = createRequire('/opt/npm-tools/node_modules/'); const { chromium } = require('playwright');
const [ids, out] = process.argv.slice(2), pi = process.argv.indexOf('--port'), port = pi > 0 ? +process.argv[pi + 1] : 8410;
const srv = spawn('node', [new URL('../serve.mjs', import.meta.url).pathname, String(port)], { stdio: 'ignore' }); await new Promise(r => setTimeout(r, 400));
const br = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const page = await br.newPage({ viewport: { width: 800, height: 480 } }); let errs = 0;
page.on('pageerror', e => { errs++; console.log('[pageerror]', e.message); }); page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') { errs++; console.log('[' + m.type() + ']', m.text()); } });
await page.goto(`http://127.0.0.1:${port}/index.html`); await page.waitForTimeout(800); await page.keyboard.press('Enter'); await page.waitForTimeout(900); await page.keyboard.press('Enter'); await page.waitForTimeout(300);
for (const id of ids.split(',')) {
  const r = await page.evaluate(async (id) => {
    const g = window.__game, d = g.debug; d.skipDialogue(); d.god(true); await d.warp(id); d.skipDialogue();
    const { drawSprite } = await import('/src/engine/gfx.js'); const w = g.G.world, c = document.createElement('canvas'); c.width = w.pw; c.height = w.ph; const x = c.getContext('2d');
    x.drawImage(w.ground, 0, 0);
    const list = [...w.props.filter(p => !p.over), ...w.enemies, ...w.chests, ...w.waylamps, ...(w.boss ? [w.boss] : []), g.G.player].sort((a, b) => a.y - b.y);
    for (const o of list) { if (o.isProp) drawSprite(x, o.sh, o.anim, 0, o.x, o.y); else if (o.drawSelf) o.drawSelf(x, 0, 0, w); }
    // flood in 4 px steps with Kes's real body
    const pl = g.G.player, hw = pl.hw || 5, S = 4, seen = new Set(), q = [[Math.round(pl.x / S), Math.round(pl.y / S)]], key = (a, b) => a + ',' + b;
    while (q.length) { const [a, b] = q.pop(), k = key(a, b); if (seen.has(k) || w.blocked(a * S, b * S - 3, hw, 3, false)) continue; seen.add(k); q.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); }
    const near = (px, py, m) => { for (let i = -m; i <= m; i += S) for (let j = -m; j <= m; j += S) if (seen.has(key(Math.round((px + i) / S), Math.round((py + j) / S)))) return true; return false; };
    const bad = [];
    w.enemies.forEach(e => { if (!near(e.x, e.y, 8)) bad.push(e.type + '@' + (e.x >> 4) + ',' + (e.y >> 4)); if (w.blocked(e.x, e.y - 3, e.hw, 3, e.fly)) bad.push('STUCK ' + e.type + '@' + (e.x >> 4) + ',' + (e.y >> 4)); });
    w.chests.forEach(e => { if (!near(e.x, e.y + 8, 8)) bad.push('chest ' + e.id); }); w.waylamps.forEach(e => { if (!near(e.x, e.y + 8, 8)) bad.push('lamp ' + e.id); });
    w.exits.forEach(e => { if (!near((e.x + e.w / 2) * 16, (e.y + e.h / 2) * 16, 8)) bad.push('exit ' + e.to); });
    // props standing on each other or on solid tiles
    w.props.forEach(p => { if (p.rect && !p.t.includes('window') && w.tileAt(p.x, p.y - 2)) bad.push('prop in wall ' + p.t + '@' + p.def.x + ',' + p.def.y); });
    return { url: c.toDataURL(), bad, reach: seen.size };
  }, id);
  (await import('node:fs')).writeFileSync(out + id + '.png', Buffer.from(r.url.split(',')[1], 'base64')); console.log(id, 'cells', r.reach, 'problems', JSON.stringify(r.bad));
}
await br.close(); srv.kill(); process.exit(errs ? 1 : 0);
