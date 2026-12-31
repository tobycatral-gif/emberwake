// Map validator: node tools/check_maps.mjs   (exit 1 on any problem)
// Checks every map in src/data/maps: equal row widths, known tile chars (against the stand-in tilesets, which define the
// full char list), start / spawns / chests / waylamps / signs / npcs on walkable tiles, every exit, trigger, chest and
// spawn reachable from the start, exits pointing at real maps, and chapter spawn counts against BALANCE.spawnBudget.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const imp = p => import(pathToFileURL(path.join(root, p)).href);
const { TILES } = await imp('src/_tmp/standins.js'); const { BALANCE } = await imp('src/data/balance.js'); const { ENEMIES } = await imp('src/data/enemies.js');
let real = {}; for (const f of fs.readdirSync(path.join(root, 'src/art'))) { if (!/^(town|ch\d+)\.js$/.test(f)) continue; const m = await imp('src/art/' + f); Object.assign(real, m.TILES || {}); }
let errs = 0; const err = m => { errs++; console.log('ERROR ' + m); };
const all = {}; const counts = {};
for (const f of fs.readdirSync(path.join(root, 'src/data/maps')).filter(f => f.endsWith('.js'))) Object.assign(all, (await imp('src/data/maps/' + f)).MAPS);
for (const [id, d] of Object.entries(all)) {
  const set = { ...(TILES[d.tileset] || {}), ...(real[d.tileset] || {}) }, h = d.ground.length, w = d.ground[0].length;
  if (!Object.keys(set).length) err(`${id}: unknown tileset ${d.tileset}`);
  d.ground.forEach((r, y) => { if (r.length !== w) err(`${id} row ${y}: width ${r.length} != ${w}`); for (const ch of r) if (ch !== ' ' && !set[ch]) { err(`${id} row ${y}: unknown tile '${ch}'`); break; } });
  const walk = (x, y) => { x = Math.floor(x); y = Math.floor(y); const ch = (d.ground[y] || '')[x]; return !!ch && ch !== ' ' && set[ch] && !set[ch].solid; };
  const seen = new Set(), q = [[d.start.x, d.start.y]]; if (!walk(d.start.x, d.start.y)) err(`${id}: start is not walkable`);
  while (q.length) { const [x, y] = q.pop(), k = x + ',' + y; if (seen.has(k) || !walk(x, y)) continue; seen.add(k); q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
  const reach = (x, y, what) => { if (!walk(x, y)) err(`${id}: ${what} at ${x},${y} is on a solid tile`); else if (!seen.has(Math.floor(x) + ',' + Math.floor(y))) err(`${id}: ${what} at ${x},${y} is unreachable`); };
  (d.spawns || []).forEach(s => { reach(s.x, s.y, 'spawn ' + s.t); if (!ENEMIES[s.t]) err(`${id}: unknown enemy ${s.t}`); const c = /^ch(\d+)_[a-c]$/.exec(id); if (c) { counts[c[1]] = counts[c[1]] || {}; counts[c[1]][s.t] = (counts[c[1]][s.t] || 0) + 1; } });
  (d.chests || []).forEach(s => reach(s.x, s.y + 1, 'chest ' + s.id)); (d.waylamps || []).forEach(s => reach(s.x, s.y + 1, 'waylamp ' + s.id));
  (d.signs || []).forEach(s => reach(s.x, s.y, 'sign')); (d.npcs || []).forEach(s => reach(s.x, s.y, 'npc ' + s.id));
  (d.props || []).forEach(p => { const x = Math.floor(p.x), y = Math.floor(p.y); if (!(d.ground[y] || '')[x]) err(`${id}: prop ${p.t} at ${p.x},${p.y} is outside the map`); });
  (d.exits || []).forEach(e => { let ok = false; for (let y = e.y; y < e.y + (e.h || 1); y++) for (let x = e.x; x < e.x + (e.w || 1); x++) if (seen.has(x + ',' + y)) ok = true; if (!ok) err(`${id}: exit to ${e.to} unreachable`);
    if (e.to !== 'hollow' && !all[e.to]) err(`${id}: exit to unknown map ${e.to}`); else if (all[e.to] && e.tx != null) { const t = all[e.to], ts = { ...(TILES[t.tileset] || {}), ...(real[t.tileset] || {}) }, ch = (t.ground[e.ty] || '')[e.tx]; if (!ch || ch === ' ' || ts[ch].solid) err(`${id}: exit to ${e.to} lands on a solid tile`); } });
  (d.triggers || []).forEach(t => { let ok = false; for (let y = t.y; y < t.y + (t.h || 1); y++) for (let x = t.x; x < t.x + (t.w || 1); x++) if (seen.has(x + ',' + y)) ok = true; if (!ok) err(`${id}: trigger ${t.id} unreachable`); });
  console.log(`${id}: ${w}x${h}, ${(d.spawns || []).length} spawns, ${(d.props || []).length} props, ${seen.size} walkable tiles`);
}
for (const [c, n] of Object.entries(counts)) { const want = BALANCE.spawnBudget[c] || {}; const tot = Object.values(n).reduce((a, b) => a + b, 0); console.log(`chapter ${c}: ${JSON.stringify(n)} total ${tot}`); for (const k of Object.keys(want)) if ((n[k] || 0) !== want[k]) err(`chapter ${c}: ${k} count ${n[k] || 0}, budget ${want[k]}`); }
console.log(errs ? `${errs} problem(s)` : 'maps ok'); process.exit(errs ? 1 : 0);
