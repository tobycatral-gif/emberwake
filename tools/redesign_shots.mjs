// Matching before/after screenshots of town, ch1_a, ch1_b, ch1_boss and combat at real game scale.
// usage: node tools/redesign_shots.mjs <prefix, e.g. docs/preview/after_> [--port 8502] [--only town,combat] [--tour] [--overview]
//   --tour adds more camera spots per map; --overview adds a whole-map picture. Exit code 1 on any page or console error.
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import fs from 'node:fs';
const require = createRequire('/opt/npm-tools/node_modules/'); const { chromium } = require('playwright');
const args = process.argv.slice(2), prefix = args[0], opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const port = +opt('port', 8502), only = opt('only', '') ? opt('only', '').split(',') : null, tour = args.includes('--tour');
const want = n => !only || only.includes(n);
const srv = spawn('node', [new URL('./serve.mjs', import.meta.url).pathname, String(port)], { stdio: 'ignore' }); await new Promise(r => setTimeout(r, 400));
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
const page = await (await browser.newContext({ viewport: { width: 1200, height: 720 }, deviceScaleFactor: 1 })).newPage(); let errs = 0;
page.on('console', m => { if (m.type() === 'error') { errs++; console.log('[console.error]', m.text()); } }); page.on('pageerror', e => { errs++; console.log('[pageerror]', e.message, (e.stack || '').split('\n').slice(0, 3).join(' | ')); });
await page.goto(`http://127.0.0.1:${port}/index.html${opt('query', '')}`); await page.waitForTimeout(900);
const D = js => page.evaluate(js), wait = ms => page.waitForTimeout(ms), shot = n => page.screenshot({ path: prefix + n + '.png' });
await page.keyboard.press('Enter', { delay: 60 }); await wait(1200); await page.keyboard.press('Enter', { delay: 60 }); await wait(500);
await D('window.__game.debug.skipDialogue()'); await wait(400); await D('window.__game.debug.god(true); window.__game.G.pd.flags.kesTab = true; window.__game.G.pd.flags.mid1 = true; 1');
const calm = 'window.__game.G.world.enemies.forEach(e=>{e.p={...e.p,aggro:0};e.aggro=false}); window.__game.G.toasts.length=0; 1';
const go = async (map, tx, ty) => { await D(`window.__game.debug.warp("${map}",${tx},${ty})`); await D(calm); await wait(2600); await D('window.__game.G.toasts.length=0'); };
const SPOTS = {
  town: [['', 20, 16], ['_quay', 20, 23], ['_door', 20, 7], ['_west', 8, 17], ['_east', 32, 18]],
  ch1_a: [['', 12, 30], ['_mid', 31, 33], ['_top', 11, 14], ['_east', 49, 12], ['_foam', 33, 16], ['_se', 50, 29], ['_nook', 11, 6], ['_bridge', 21, 17]],
  ch1_b: [['', 24, 22], ['_warm', 50, 10], ['_south', 41, 32], ['_door', 7, 21], ['_nook', 25, 6], ['_n', 40, 10]],
  ch1_boss: [['', 13, 15], ['_r', 21, 18]],
};
for (const [map, spots] of Object.entries(SPOTS)) { if (!want(map)) continue;
  for (const [suf, x, y] of tour ? spots : spots.slice(0, 1)) { await go(map, x, y); await shot(map + suf); }
  if (args.includes('--overview')) { const d = await D(`(()=>{const w=window.__game.G.world,c=document.createElement('canvas');c.width=w.pw;c.height=w.ph;const x=c.getContext('2d');x.drawImage(w.ground,0,0);const L=w.props.slice().sort((a,b)=>a.y-b.y);return c.toDataURL()})()`); fs.writeFileSync(prefix + map + '_ground.png', Buffer.from(d.split(',')[1], 'base64')); }
}
if (want('combat')) {   // three hits on a tough target, one picture per hit
  await go('ch1_a', ...(opt('combatAt', '29,33').split(',').map(Number)));
  await D('window.__game.G.world.enemies.length=0; 1');
  for (const [i, dx, dy] of [[1, 20, 0], [2, 18, 14], [3, 20, -14]]) { await D(`window.__game.debug.spawn("sudskipper",${dx},${dy}).then(()=>{const L=window.__game.G.world.enemies;const e=L[L.length-1];e.hp=e.maxHp=9999;e.cd=99999;e.d={...e.d,spd:0};return 1})`); }
  await D('window.__game.G.player.face="right"; 1'); await wait(200);
  // freeze-frame helper: stop the world a few ticks after each hit lands
  for (const n of [1, 2, 3]) {
    const before = await D('window.__game.G.world.nums.length');
    await page.keyboard.down('j'); await page.waitForFunction(() => window.__game.G.world.hitstop > 0, null, { timeout: 3000, polling: 'raf' }).catch(() => console.log('no hit', n)); await page.keyboard.up('j');
    await wait(45); await shot('combat' + n);
    await wait(n === 3 ? 60 : 90); if (n === 3) await shot('combat3b');
  }
  await wait(900);
}
if (want('bossfight')) { await go('ch1_boss', 12, 11); await D('window.__game.G.world.cutscene=false; window.__game.G.world.boss.start(); 1'); await wait(1700); await shot('bossfight'); await wait(700); await shot('bossfight2'); }
const fps = await D(`new Promise(r=>{let n=0,t0=performance.now();const f=()=>{n++;performance.now()-t0<1500?requestAnimationFrame(f):r(Math.round(n/1.5))};requestAnimationFrame(f)})`); console.log('raf fps', fps, 'errors', errs);
await browser.close(); srv.kill(); process.exit(errs ? 1 : 0);
