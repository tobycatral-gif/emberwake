// SIX DROWNED BELLS smoke test (lead engineer). Boots the game in headless Chrome and plays the critical path with debug hooks:
// title -> new game -> town -> ch1_a -> ch1_b (midpoint) -> ch1_boss -> settle the Bellkeeper -> chapter 2 begins ->
// reload -> Continue from the autosave. Also checks the manifest, map data, script text fit and music loop lengths.
// usage: node tools/smoke.mjs [--port 8140]      exit code 1 on any page error, console error or failed assertion.
import { createRequire } from 'node:module';
import { spawn, spawnSync } from 'node:child_process';
import path from 'node:path'; import { pathToFileURL } from 'node:url';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const args = process.argv.slice(2); const port = +(args[args.indexOf('--port') + 1] || 8140) || 8140;
let fails = 0; const log = [];
const ok = (cond, msg) => { if (cond) console.log('  ok   ' + msg); else { fails++; console.log('  FAIL ' + msg); } };
const tool = (name) => { const r = spawnSync('node', [path.join(root, 'tools', name)], { encoding: 'utf8' }); return { code: r.status, out: (r.stdout || '') + (r.stderr || '') }; };

console.log('static checks');
ok(tool('manifest.mjs').code === 0, 'manifest regenerated');
{ const r = tool('check_maps.mjs'); ok(r.code === 0, 'maps valid' + (r.code ? '\n' + r.out : '')); }
{ const r = tool('check_text.mjs'); ok(r.code === 0, 'script lines fit the dialogue box' + (r.code ? '\n' + r.out : '')); }
{ const { MUSIC } = await import(pathToFileURL(path.join(root, 'src/data/music.js')).href);
  for (const need of ['title', 'town', 'hollow1', 'hollow2', 'hollow3', 'hollow4', 'hollow5', 'hollow6', 'boss', 'finalboss', 'victory', 'ending']) {
    const tr = MUSIC[need]; let steps = 0;
    if (tr) for (const p of tr.order) steps += Math.max(...['lead', 'harm', 'bass', 'drum'].map(k => (tr.patterns[p][k] || '.').trim().split(/\s+/).length));
    const sec = tr ? steps * 60 / tr.bpm / (tr.div || 4) : 0;
    ok(sec >= 60, `music "${need}" loops for ${sec.toFixed(1)}s (>= 60s)`);
  } }

console.log('browser run');
const srv = spawn('node', [path.join(root, 'tools/serve.mjs'), String(port)], { stdio: 'ignore' });
await new Promise(r => setTimeout(r, 400));
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
const ctx = await browser.newContext({ viewport: { width: 800, height: 480 }, deviceScaleFactor: 1 });
const page = await ctx.newPage(); let errs = 0;
page.on('console', m => { if (m.type() === 'error') { errs++; console.log('  [console.error] ' + m.text()); } });
page.on('pageerror', e => { errs++; console.log('  [pageerror] ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 4).join('\n')); });
page.on('requestfailed', r => { errs++; console.log('  [requestfailed] ' + r.url()); });
const S = () => page.evaluate('window.__game.debug.state()');
const D = (js) => page.evaluate(js);
const wait = (ms) => page.waitForTimeout(ms);
const until = async (fn, ms = 6000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn()) return true; await wait(100); } return false; };
const key = async (k, ms) => { if (ms) { await page.keyboard.down(k); await wait(ms); await page.keyboard.up(k); } else await page.keyboard.press(k, { delay: 50 }); await wait(90); };

try {
  await page.goto(`http://127.0.0.1:${port}/index.html?debug=1`);
  ok(await until(async () => (await D('window.__game && window.__game.state')) === 'title'), 'boots to the title screen');
  ok((await page.title()) === 'SIX DROWNED BELLS', 'the page title is SIX DROWNED BELLS');
  ok(await D('(() => { const A = window.__game.A; return A.SKILLS.emberwake.name === "Firsthearth" && A.SCRIPT.chapters[5].title === "Firsthearth" && !/emberwake/i.test(JSON.stringify([A.SCRIPT, A.ENDING, A.POSTGAME, A.CREDITS_NOTE])); })()'), 'no player-visible text uses the old name');
  ok((await D('getComputedStyle(document.getElementById("game")).imageRendering')) === 'pixelated', 'canvas is image-rendering: pixelated');
  ok((await S()).scale === 2, '800x480 viewport gives an integer scale of 2');
  await D('try { localStorage.clear() } catch (e) {}'); await page.reload(); await until(async () => (await D('window.__game && window.__game.state')) === 'title');

  await key('Enter');
  ok(await until(async () => (await S()).state === 'card'), 'New Game shows the chapter card');
  await wait(900); await key('Enter');
  ok(await until(async () => (await S()).state === 'dialogue'), 'chapter intro dialogue plays');
  await D('window.__game.debug.skipDialogue()'); await wait(200);
  let s = await S();
  ok(s.state === 'play' && s.map === 'town' && s.chapter === 1 && s.stage === 'town', 'intro ends in town, chapter 1');
  const x0 = s.player.x; await key('ArrowRight', 500); s = await S();
  ok(s.player.x > x0 + 20, 'Kes walks (x ' + x0 + ' -> ' + s.player.x + ')');
  await D('window.__game.debug.tp(328, 380)'); await key('ArrowDown', 2500); s = await S();
  ok(s.player.y > 400 && s.player.y <= 448, 'collision stops Kes at the end of the jetty (y ' + s.player.y + ')');

  await D('window.__game.debug.god(true)');
  await D('window.__game.G.pd.flags.kesTab = true');        // the first level-up would open the Kes tab by itself
  ok(await D('window.__game.debug.warp("ch1_a")'), 'warp to ch1_a'); await wait(300); s = await S();
  ok(s.map === 'ch1_a' && s.enemies === 20, 'ch1_a has 20 Rimed (' + s.enemies + ')');
  ok(s.skills.includes('flare_arc'), 'Flare Arc unlocked on entering the Hollow');
  ok(s.music === 'hollow1', 'Hollow music selected');
  ok(s.standins === 0, 'no stand-in art in use for town or chapter 1 (' + (await D('[...window.__game.A.standins].join(" ")')) + ')');
  const before = s.enemies; await D('(e => window.__game.debug.tp(e.x, e.y + 20))(window.__game.G.world.enemies[0])'); await wait(100);
  await key('ArrowUp', 60); for (let i = 0; i < 8; i++) { await key('j'); await wait(230); } s = await S();
  ok(s.enemies < before && s.player.xp > 0, 'the combo thaws a Sudskipper (xp ' + s.player.xp + ')');
  ok(await D('window.__game.debug.killAll()') >= 0, 'killAll runs');

  ok(await D('window.__game.debug.warp("ch1_b")'), 'warp to ch1_b'); await wait(200); await key('ArrowRight', 400);
  ok(await until(async () => (await S()).state === 'dialogue', 3000), 'midpoint dialogue triggers on entering ch1_b');
  await D('window.__game.debug.skipDialogue()'); await wait(300); s = await S();
  ok(s.state === 'play' && s.map === 'ch1_b', 'midpoint ends, play resumes in ch1_b');

  ok(await D('window.__game.debug.warp("ch1_boss")'), 'warp to ch1_boss'); await wait(200);
  await key('ArrowRight', 1100);
  ok(await until(async () => (await S()).state === 'dialogue', 3000), 'boss intro dialogue triggers');
  await D('window.__game.debug.skipDialogue()'); await wait(400); s = await S();
  ok(s.boss && s.boss.active && s.music === 'boss', 'Coppertub is active with boss music');
  ok((await D('window.__game.debug.bossHp(0.5)')) > 0, 'boss takes a hit at 50% HP'); await wait(300); s = await S();
  ok(s.boss.phase === 1, 'phase 2 begins at 50% HP');
  await wait(2500);
  await D('window.__game.debug.killAll(true)'); s = await S();
  ok(s.boss.dead, 'Coppertub settles');
  ok(await until(async () => (await S()).state === 'dialogue', 5000), 'defeat dialogue plays');
  await D('window.__game.debug.skipDialogue()');
  ok(await until(async () => { const t = await S(); return t.map === 'town' && t.state === 'dialogue'; }, 6000), 'outro plays back in town');
  await D('window.__game.debug.skipDialogue()'); await wait(300);
  await until(async () => { await D('window.__game.debug.skipDialogue()'); const t = await S(); return t.state === 'play'; }, 5000);
  s = await S();
  ok(s.chapter === 2 && s.stage === 'town', 'the chapter advances to 2');
  ok(s.tier === 'Copper', 'Copper licence granted');
  ok(s.player.level >= 2, 'boss XP levels Kes up (level ' + s.player.level + ')');
  await D('window.__game.debug.save()');
  const saved = await S();

  await page.reload();
  ok(await until(async () => (await D('window.__game && window.__game.state')) === 'title'), 'reload returns to the title');
  await key('Enter');
  ok(await until(async () => (await S()).state === 'play', 5000), 'Continue loads the autosave');
  s = await S();
  ok(s.chapter === 2 && s.map === 'town' && s.player.level === saved.player.level && s.player.coins === saved.player.coins && s.tier === 'Copper', 'saved progress is intact after reload');
  await wait(300);

  // late game: resume before the last boss, the long-press / Esc skip, credits, post-game town
  await D('(async () => { const g = window.__game; g.debug.setChapter(6); g.debug.giveLevel(29); g.G.pd.flags.kesTab = true; await g.debug.warp("ch6_boss"); g.debug.save(); })()');
  await page.reload(); await until(async () => (await D('window.__game && window.__game.state')) === 'title');
  await key('Enter'); await until(async () => (await S()).state === 'play', 5000); s = await S();
  ok(s.map === 'ch6_c', 'a save made in the last boss room resumes in ch6_c (' + s.map + ')');
  await D('(async () => { const g = window.__game; await g.debug.warp("ch6_boss", 9, 12); g.debug.killAll(true); })()');
  ok(await until(async () => (await S()).state === 'dialogue', 5000), 'Old Fathom settles and the defeat lines play');
  await D('window.__game.debug.skipDialogue()'); await until(async () => { const t = await S(); return t.map === 'town' && t.state === 'dialogue'; });
  await D('window.__game.G.top().skip()');
  ok(await until(async () => (await S()).stack.join().endsWith('ending,dialogue')), 'the ENDING lines begin');
  await wait(300); await key('Escape'); s = await S();
  ok(s.state === 'ending', 'Esc skips every ending line'); await wait(1100); await key('Enter');
  ok(await until(async () => (await D('window.__game.state')) === 'title'), 'credits return to the title');
  await key('Enter'); await until(async () => (await S()).state === 'play', 5000); s = await S();
  ok(s.map === 'town' && s.stage === 'end' && s.tier === 'Tender', 'Continue after the ending opens the town as a Tender');
  ok(await D('window.__game.G.world.npcs.some(n => n.id === "odile")'), 'Odile is home');
} catch (e) { fails++; console.log('  FAIL exception: ' + e.message); }
ok(errs === 0, 'zero page errors, console errors and failed requests (' + errs + ')');
await browser.close(); srv.kill();
console.log(fails ? `SMOKE FAILED: ${fails} problem(s)` : 'SMOKE PASSED');
process.exit(fails ? 1 : 0);
