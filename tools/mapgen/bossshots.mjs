// Force each boss pattern and take a strip of screenshots. usage: node tools/mapgen/bossshots.mjs 2 roots,pods,sweep /tmp/p_ [--phase 1] [--port 8412] [--n 6] [--gap 350] [--first 300]
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process';
const require = createRequire('/opt/npm-tools/node_modules/'); const { chromium } = require('playwright');
const A = process.argv.slice(2), opt = (n, d) => { const i = A.indexOf('--' + n); return i >= 0 ? A[i + 1] : d; }; const [ch, pats, out] = A;
const port = +opt('port', 8412), n = +opt('n', 6), gap = +opt('gap', 350), first = +opt('first', 300), phase = +opt('phase', 0);
const srv = spawn('node', [new URL('../serve.mjs', import.meta.url).pathname, String(port)], { stdio: 'ignore' }); await new Promise(r => setTimeout(r, 400));
const br = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const page = await br.newPage({ viewport: { width: 400, height: 240 } }); let errs = 0;
page.on('pageerror', e => { errs++; console.log('[pageerror]', e.message, e.stack.split('\n')[1]); }); page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') { errs++; console.log('[' + m.type() + ']', m.text()); } });
await page.goto(`http://127.0.0.1:${port}/index.html`); await page.waitForTimeout(800); await page.keyboard.press('Enter'); await page.waitForTimeout(900); await page.keyboard.press('Enter'); await page.waitForTimeout(300);
await page.evaluate(async ch => { const g = window.__game, d = g.debug; d.skipDialogue(); d.setChapter(+ch); g.G.pd.flags.kesTab = true; d.giveLevel(5 * ch - 1); g.G.pd.points = 0; d.god(true); await d.warp('ch' + ch + '_boss'); const a = g.G.world.arenaRect; d.tp(a.x + a.w / 2 + 20, a.y + a.h - 40); }, ch);
await page.waitForTimeout(400); await page.evaluate('window.__game.debug.skipDialogue()'); await page.waitForTimeout(2700);
if (phase) { await page.evaluate('window.__game.debug.bossHp(0.5)'); await page.waitForTimeout(3600); }
for (const p of pats.split(',')) {
  await page.evaluate(p => { const w = window.__game.G.world, b = w.boss; b.endPattern(); w.zones = []; b.bag = [p, p]; b.telling = false; const a = w.arenaRect; window.__game.debug.tp(b.x + (b.x > a.x + a.w / 2 ? -70 : 70), Math.min(a.y + a.h - 20, b.y + 40)); }, p);
  await page.waitForTimeout(first); for (let i = 0; i < n; i++) { await page.screenshot({ path: `${out}${p}_${i}.png` }); await page.waitForTimeout(gap); }
}
console.log(JSON.stringify(await page.evaluate('window.__game.debug.state().boss'))); await br.close(); srv.kill(); process.exit(errs ? 1 : 0);
