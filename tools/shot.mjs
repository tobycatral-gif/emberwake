// Headless playtest helper.
// usage: node tools/shot.mjs <out.png> [--keys "Enter,wait:500,ArrowRight:800,j,j"] [--eval "js"] [--w 800 --h 480] [--touch]
//        [--page tools/sheet.html --query "?mods=hero"] [--full] [--port 8123]   (--page defaults to index.html; --full = whole scrollable page)
// key syntax: "Key" = tap, "Key:ms" = hold for ms, "wait:ms" = wait. Prints console errors and page errors. Exit code 1 if any page error.
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
import { spawn } from 'node:child_process';
const args = process.argv.slice(2); const out = args[0];
const opt = (n,d)=>{const i=args.indexOf('--'+n);return i>=0?args[i+1]:d};
const W=+opt('w',800), H=+opt('h',480), keys=opt('keys',''), ev=opt('eval',''), touch=args.includes('--touch'), port=+opt('port',8123);
const srv = spawn('node',[new URL('./serve.mjs',import.meta.url).pathname,String(port)],{stdio:'ignore'});
await new Promise(r=>setTimeout(r,400));
const browser = await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
const ctx = await browser.newContext({viewport:{width:W,height:H},hasTouch:touch,isMobile:touch,deviceScaleFactor:1});
const page = await ctx.newPage(); let errs=0;
page.on('console',m=>{ if(m.type()==='error'||m.type()==='warning') console.log('['+m.type()+']',m.text()); });
page.on('pageerror',e=>{errs++;console.log('[pageerror]',e.message,'\n',e.stack?.split('\n').slice(0,4).join('\n'));});
page.on('requestfailed',r=>console.log('[requestfailed]',r.url()));
await page.goto(`http://127.0.0.1:${port}/${opt('page','index.html')}${opt('query','')}`); await page.waitForTimeout(+opt('boot',800));
for (const k of keys.split(',').map(s=>s.trim()).filter(Boolean)) {
  const [key,ms]=k.split(':');
  if (key==='wait') await page.waitForTimeout(+ms);
  else if (key==='shot') await page.screenshot({path:ms});
  else if (ms) { await page.keyboard.down(key); await page.waitForTimeout(+ms); await page.keyboard.up(key); await page.waitForTimeout(60); }
  else { await page.keyboard.press(key,{delay:60}); await page.waitForTimeout(120); }
}
if (ev) { try { console.log('[eval]', JSON.stringify(await page.evaluate(ev))); } catch(e){ errs++; console.log('[evalerror]',e.message); } }
if (out) await page.screenshot({path:out,fullPage:args.includes('--full')});
await browser.close(); srv.kill(); process.exit(errs?1:0);
