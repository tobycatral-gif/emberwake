// Forces each boss pattern in turn and builds a contact sheet. usage: node tools/mapgen/bosshots45.mjs <ch> <port> <outDir> <pattern[:x,y]>... [--times 500,1000,..] [--phase 1]
import { createRequire } from 'node:module'; import { spawn, execFileSync } from 'node:child_process';
const { chromium } = createRequire('/opt/npm-tools/node_modules/')('playwright');
const av = process.argv.slice(2), opt = (n, d) => { const i = av.indexOf('--' + n); if (i < 0) return d; const v = av[i + 1]; av.splice(i, 2); return v; };
const times = opt('times', '500,1000,1500,2000,2600,3200').split(',').map(Number), phase = +opt('phase', 0), [ch, port, out, ...pats] = av;
const srv = spawn('node', [new URL('../serve.mjs', import.meta.url).pathname, port], { stdio: 'ignore' }); await new Promise(r => setTimeout(r, 400));
const br = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); let errs = 0;
const page = await (await br.newContext({ viewport: { width: 800, height: 480 } })).newPage();
page.on('console', m => { if (/error|warning/.test(m.type())) { errs++; console.log('[' + m.type() + ']', m.text()); } }); page.on('pageerror', e => { errs++; console.log('[pageerror]', e.message); });
await page.goto(`http://127.0.0.1:${port}/index.html`); await page.waitForTimeout(700); await page.keyboard.press('Enter'); await page.waitForTimeout(900);
await page.evaluate(async ch => { const d = window.__game.debug; d.skipDialogue(); d.setChapter(+ch); d.god(true); window.__game.G.pd.flags.kesTab = true; await d.warp(`ch${ch}_boss`); d.skipDialogue(); }, ch);
await page.keyboard.down('ArrowRight'); await page.waitForTimeout(1500); await page.keyboard.up('ArrowRight'); await page.waitForTimeout(300); await page.evaluate('window.__game.debug.skipDialogue()'); await page.waitForTimeout(2800);
if (phase) { await page.evaluate('window.__game.debug.bossHp(0.5)'); for (let i = 0; i < 3; i++) { await page.waitForTimeout(1500); await page.screenshot({ path: `${out}/phase_${i}.png` }); } }
for (const s of pats) {
  const [n, pos] = s.split(':'), [x, y] = (pos || '8,12').split(',').map(Number);
  await page.evaluate(([n, x, y]) => { const w = window.__game.G.world, b = w.boss; b.endPattern(); w.zones = []; w.pools = []; b.hidden = false; b.z = 0; b.staggerMs = 0; b.x = b.hx; b.y = b.hy; b.bag = [n]; b.gen = null; window.__game.debug.tp(x * 16 + 8, y * 16 + 12); }, [n, x, y]);
  const t0 = Date.now(), fs = []; for (const t of times) { await page.waitForTimeout(Math.max(0, t - (Date.now() - t0))); const f = `${out}/${n}_${t}.png`; await page.screenshot({ path: f }); fs.push(f); }
  execFileSync('montage', [...fs, '-tile', '3x', '-geometry', '600x360+3+3', `${out}/${n}.png`]);
}
await br.close(); srv.kill(); process.exit(errs ? 1 : 0);
