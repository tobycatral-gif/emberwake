// Art validator.  usage: node tools/validate_art.mjs [mod ...]     (default: every .js in src/art except palette.js)
// Checks: palette has <=62 single-char [a-zA-Z0-9] keys; every sprite has w,h,ax,ay and anims; every frame
// (grid or {base,patch}) resolves to h rows of exactly w chars; every char is a PAL key; TILES grids are 16x16.
// Exit code 1 if anything is wrong.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const artDir = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../src/art');
const imp = f => import(pathToFileURL(path.join(artDir, f)).href + '?t=' + Date.now());
const { PAL } = await imp('palette.js');
let errors = 0, frames = 0, sprites = 0;
const err = m => { errors++; if (errors <= 60) console.log('ERROR ' + m); };

const keys = Object.keys(PAL).filter(k => k !== '.');
if (keys.length > 62) err(`palette has ${keys.length} keys (max 62)`);
for (const k of keys) { if (!/^[a-zA-Z0-9]$/.test(k)) err(`bad palette key "${k}"`); if (!/^#[0-9a-f]{6}$/i.test(PAL[k])) err(`bad colour for ${k}: ${PAL[k]}`); if (/^#000000$/i.test(PAL[k])) err(`pure black at ${k}`); }
if (PAL['.'] !== null) err(`'.' must be null`);

function resolve(f, where) {
  if (Array.isArray(f)) return f;
  if (!f || !f.base) { err(`${where}: frame is neither a grid nor {base,patch}`); return []; }
  const g = resolve(f.base, where).map(r => r.split(''));
  for (const p of (f.patch || [])) { const [x, y, frag] = p;
    if (!g[y] || x < 0 || x + frag.length > g[y].length) { err(`${where}: patch out of bounds ${JSON.stringify(p)}`); continue; }
    for (let i = 0; i < frag.length; i++) g[y][x + i] = frag[i]; }
  return g.map(r => r.join(''));
}
function checkGrid(g, w, h, where) {
  frames++;
  if (g.length !== h) err(`${where}: ${g.length} rows, expected ${h}`);
  g.forEach((row, y) => {
    if (typeof row !== 'string') return err(`${where} row ${y}: not a string`);
    if (row.length !== w) err(`${where} row ${y}: width ${row.length}, expected ${w}  "${row}"`);
    for (const ch of row) if (!(ch in PAL)) { err(`${where} row ${y}: "${ch}" is not a palette key`); break; }
  });
}
function checkSprite(name, sp, where) {
  sprites++;
  for (const k of ['w', 'h', 'ax', 'ay']) if (!Number.isInteger(sp[k])) err(`${where}.${name}: missing integer ${k}`);
  if (!sp.anims || !Object.keys(sp.anims).length) return err(`${where}.${name}: no anims`);
  for (const [an, a] of Object.entries(sp.anims)) {
    if (!Array.isArray(a.frames) || !a.frames.length) { err(`${where}.${name}.${an}: no frames`); continue; }
    a.frames.forEach((f, i) => checkGrid(resolve(f, `${where}.${name}.${an}[${i}]`), sp.w, sp.h, `${where}.${name}.${an}[${i}]`));
  }
}
const used = new Set();
const mods = process.argv.slice(2).length ? process.argv.slice(2).map(m => m.replace(/\.js$/, '') + '.js')
  : fs.readdirSync(artDir).filter(f => f.endsWith('.js') && f !== 'palette.js');
for (const f of mods) {
  let mod; try { mod = await imp(f); } catch (e) { err(`${f}: import failed: ${e.message}`); continue; }
  const before = [sprites, frames];
  for (const [exp, table] of Object.entries(mod)) {
    if (exp === 'TILES') { for (const [set, tiles] of Object.entries(table)) for (const [id, t] of Object.entries(tiles)) {
      if (id.length !== 1) err(`${f} TILES.${set}: tile id "${id}" must be one char`);
      [t.grid, ...(t.anim || [])].forEach((g, i) => checkGrid(g, 16, 16, `${f} TILES.${set}['${id}'][${i}]`)); } continue; }
    if (!table || typeof table !== 'object') continue;
    for (const [name, sp] of Object.entries(table)) if (sp && typeof sp === 'object' && ('anims' in sp || 'w' in sp)) checkSprite(name, sp, `${f} ${exp}`);
  }
  const src = fs.readFileSync(path.join(artDir, f), 'utf8'); for (const m of src.matchAll(/"([^"\n]*)"/g)) for (const ch of m[1]) used.add(ch);
  console.log(`${f}: ${sprites - before[0]} sprites, ${frames - before[1]} frames`);
}
console.log(`palette: ${keys.length} keys.  unused by checked modules: ${keys.filter(k => !used.has(k)).join(' ') || '(none)'}`);
console.log(errors ? `FAILED with ${errors} error(s)` : 'OK: all grids valid');
process.exit(errors ? 1 : 0);
