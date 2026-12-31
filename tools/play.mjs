// Scripted playtest driver (lead engineer). Like shot.mjs but with taps, JS steps and device scale.
// usage: node tools/play.mjs "<steps>" [--w 800 --h 480] [--touch] [--dsf 3] [--query "?debug=1"] [--port 8131]
// steps are separated by ';' :
//   Key            tap a key            Key:ms        hold a key for ms
//   wait:ms        wait                 shot:/path    screenshot
//   js:<expr>      evaluate in the page and print the JSON result
//   tap:gx:gy      tap at GAME pixel (0..400, 0..240)        tapc:x:y   tap at client pixel
//   hold:x:y:ms    touch and hold at client pixel            drag:x0:y0:x1:y1:ms  touch drag (stick)
// Exit code 1 on any page error or console error.
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
import { spawn } from 'node:child_process';
const args = process.argv.slice(2); const steps = args[0] || '';
const opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const W = +opt('w', 800), H = +opt('h', 480), touch = args.includes('--touch'), port = +opt('port', 8131), dsf = +opt('dsf', 1);
const srv = spawn('node', [new URL('./serve.mjs', import.meta.url).pathname, String(port)], { stdio: 'ignore' });
await new Promise(r => setTimeout(r, 400));
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: touch, isMobile: touch, deviceScaleFactor: dsf });
const page = await ctx.newPage(); let errs = 0;
page.on('console', m => { if (m.type() === 'error') { errs++; console.log('[console.error]', m.text()); } else if (m.type() === 'warning') console.log('[warning]', m.text()); });
page.on('pageerror', e => { errs++; console.log('[pageerror]', e.message, '\n', e.stack?.split('\n').slice(0, 5).join('\n')); });
page.on('requestfailed', r => console.log('[requestfailed]', r.url()));
await page.goto(`http://127.0.0.1:${port}/index.html${opt('query', '')}`); await page.waitForTimeout(+opt('boot', 800));
const cdp = touch ? await ctx.newCDPSession(page) : null;
const tp = async (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((p, i) => ({ x: p[0], y: p[1], id: i + 1 })) });
const g2c = async (gx, gy) => page.evaluate(([gx, gy]) => { const c = document.getElementById('game'), r = c.getBoundingClientRect(); const dpr = devicePixelRatio; const sc = Math.max(1, Math.floor(Math.min(c.width / 400, c.height / 240))); const ox = Math.floor((c.width - 400 * sc) / 2), oy = Math.floor((c.height - 240 * sc) / 2); return [(ox + (gx + 0.5) * sc) / dpr, (oy + (gy + 0.5) * sc) / dpr]; }, [gx, gy]);
const tapAt = async (x, y, ms = 60) => { if (touch) { await tp('touchStart', [[x, y]]); await page.waitForTimeout(ms); await tp('touchEnd', []); } else { await page.mouse.move(x, y); await page.mouse.down(); await page.waitForTimeout(ms); await page.mouse.up(); } await page.waitForTimeout(90); };
for (const raw of steps.split(';').map(s => s.trim()).filter(Boolean)) {
  const i = raw.indexOf(':'), key = i < 0 ? raw : raw.slice(0, i), rest = i < 0 ? '' : raw.slice(i + 1);
  if (key === 'wait') await page.waitForTimeout(+rest);
  else if (key === 'shot') await page.screenshot({ path: rest });
  else if (key === 'js') { try { console.log('[js]', JSON.stringify(await page.evaluate(rest))); } catch (e) { errs++; console.log('[jserror]', e.message.split('\n')[0]); } }
  else if (key === 'tap') { const [gx, gy] = rest.split(':').map(Number); const [x, y] = await g2c(gx, gy); await tapAt(x, y); }
  else if (key === 'tapc') { const [x, y] = rest.split(':').map(Number); await tapAt(x, y); }
  else if (key === 'hold') { const [x, y, ms] = rest.split(':').map(Number); await tapAt(x, y, ms); }
  else if (key === 'drag') { const [x0, y0, x1, y1, ms] = rest.split(':').map(Number); await tp('touchStart', [[x0, y0]]); await page.waitForTimeout(50); await tp('touchMove', [[x1, y1]]); await page.waitForTimeout(ms); await tp('touchEnd', []); await page.waitForTimeout(60); }
  else if (rest) { await page.keyboard.down(key); await page.waitForTimeout(+rest); await page.keyboard.up(key); await page.waitForTimeout(60); }
  else { await page.keyboard.press(key, { delay: 60 }); await page.waitForTimeout(110); }
}
await browser.close(); srv.kill(); process.exit(errs ? 1 : 0);
