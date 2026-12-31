// SIX DROWNED BELLS full playthrough (gameplay audit). A bot walks every area with the Rimed alive, using only key events, and carries one save.
// usage: node tools/playthrough.mjs [--port 8600] [--root DIR] [--real] [--until N] [--cfg '{"react":230}'] [--load save.json] [--out DIR] [--max minutes]
// Default clock: the page's own 60 Hz loop driven as fast as the machine allows (same fixed step; drawing skipped). --real uses the true clock.
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path';
const require = createRequire('/opt/npm-tools/node_modules/'); const { chromium } = require('playwright');
const a = process.argv.slice(2), opt = (n, d) => { const i = a.indexOf('--' + n); return i >= 0 ? a[i + 1] : d; }, has = n => a.includes('--' + n);
const here = path.dirname(new URL(import.meta.url).pathname), root = opt('root', path.resolve(here, '..')), port = +opt('port', 8600), out = opt('out', '/tmp/audit/run'); fs.mkdirSync(out, { recursive: true });
const cfg = JSON.parse(opt('cfg', '{}')); if (opt('until')) cfg.stopAt = +opt('until');
const srv = spawn('node', [path.join(root, 'tools/serve.mjs'), String(port)], { stdio: 'ignore' }); await new Promise(r => setTimeout(r, 400));
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
const ctx = await browser.newContext({ viewport: { width: 800, height: 480 } }), page = await ctx.newPage(); const errs = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') { errs.push(`[${m.type()}] ${m.text()}`); console.log(errs.at(-1)); } });
page.on('pageerror', e => { errs.push('[pageerror] ' + e.stack); console.log(errs.at(-1)); }); page.on('requestfailed', r => { errs.push('[requestfailed] ' + r.url()); console.log(errs.at(-1)); });
if (opt('load')) await ctx.addInitScript(s => { if (!sessionStorage.seeded) { sessionStorage.seeded = 1; localStorage.setItem('emberwake.save.v1', s); } }, fs.readFileSync(opt('load'), 'utf8'));
await ctx.addInitScript(({ cfg, real }) => {
  window.__BCFG = cfg; window.__saves = []; window.__err = [];
  const set0 = Storage.prototype.setItem; let last = '';
  Storage.prototype.setItem = function (k, v) { if (k === 'emberwake.save.v1' && v !== last) { last = v; window.__saves.push(v); } return set0.call(this, k, v); };
  if (real) { const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = cb => raf(t => { window.__B && window.__B.tick(); cb(t); }); return; }
  let cbs = [], vt = 0; const rn = performance.now.bind(performance); performance.now = () => vt; window.requestAnimationFrame = cb => { cbs.push(cb); return cbs.length; };
  window.__drawEvery = 0; const ch = new MessageChannel(); let fr = 0;
  const frame = () => { vt += 1000 / 60; const B = window.__B; if (B) B.tick(); const gm = window.__game; if (gm && gm.G) for (const s of gm.G.stack) if (!s.__d) { s.__d = s.draw; s.draw = c => { if (window.__show) s.__d(c); }; } fr++; const c = cbs; cbs = []; for (const f of c) f(vt); };
  ch.port1.onmessage = () => { const t0 = rn(); let n = 0; do { if (window.__pause) break; frame(); n++; } while (rn() - t0 < 14 && !(window.__game && window.__game.G && (window.__game.G.fading && window.__game.G.fading()))); if (window.__game && window.__game.G && window.__game.G.fading && window.__game.G.fading() || window.__pause) setTimeout(() => ch.port2.postMessage(0), 4); else ch.port2.postMessage(0); };
  window.__warp = rn; ch.port2.postMessage(0);
}, { cfg, real: has('real') });
await ctx.addInitScript({ path: path.join(here, 'playthrough_bot.js') });
await page.goto(`http://127.0.0.1:${port}/index.html`); await page.waitForTimeout(1200);
await page.evaluate(() => { window.__B.on = true; });
const t0 = Date.now(), max = +opt('max', 30) * 60000; let s = null, nEv = 0, chSeen = 0, lastNow = -1, frozen = 0;
const saves = [];
while (Date.now() - t0 < max) {
  await page.waitForTimeout(1000); let r; try { r = await page.evaluate(n => ({ s: window.__B.summary(), ev: window.__B.events.slice(n), sv: window.__saves.splice(0) }), nEv); } catch (e) { console.log('eval failed ' + e.message); break; }
  s = r.s; nEv += r.ev.length; saves.push(...r.sv.map(v => ({ now: s.now, v })));
  for (const e of r.ev) { const { type, ms, ch, map, x, y, lv, coins, hp, max: mx, ...rest } = e; console.log(`${(ms / 60000).toFixed(1)}m ${type} ch${ch} ${map} ${x},${y} L${lv} ${coins}c ${hp}/${mx} ${Object.keys(rest).length ? JSON.stringify(rest) : ''}`); if (type === 'chapter' && ch !== chSeen) { chSeen = ch; const last = saves.at(-1); if (last) fs.writeFileSync(path.join(out, `save_ch${ch}.json`), last.v); } }
  if (s.now === lastNow) { if (++frozen > 20) { console.log('FROZEN'); break; } } else frozen = 0; lastNow = s.now;
  if (s.done) break;
}
if (!has('real')) { await page.evaluate(() => { window.__show = true; }); await page.waitForTimeout(200); }
await page.screenshot({ path: path.join(out, 'end.png') });
fs.writeFileSync(path.join(out, 'result.json'), JSON.stringify({ s, errs }, null, 1)); fs.writeFileSync(path.join(out, 'saves.json'), JSON.stringify(saves));
console.log('\nDONE', s.done, 'game min', (s.now / 60).toFixed(1), 'wall', Math.round((Date.now() - t0) / 1000) + 's', 'saves', saves.length, 'errors', errs.length);
for (const c of s.chapters.concat(s.done === 'credits' ? [] : [s.cur])) console.log(JSON.stringify(c));
console.log('at', JSON.stringify(s.at)); const agg = {}; for (const q of s.stuck) { const k = `${q.map} ${q.x >> 4},${q.y >> 4} -> ${q.goal} (${q.why})`; agg[k] = (agg[k] || 0) + 1; } console.log('stuck', JSON.stringify(agg, null, 1)); console.log('failed', s.failed.map(q => JSON.stringify(q)).join('\n'));
await browser.close(); srv.kill(); process.exit(errs.length || !['credits', 'stopAt'].includes(s.done) ? 1 : 0);
