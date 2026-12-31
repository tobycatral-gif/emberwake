// settle.mjs with the chapter 6 sprites: nudges props onto floor, clear of the path, spawns, doors and each other. Flat floor art,
// pieces that stand in the water and set pieces that must not move (opts.fly) pass through untouched.
import * as ch6 from '../../src/art/ch6.js';
const S = ch6.SPRITES;
export function settle(rows, d, opts = {}) {
  const fly = n => /_fl_|_float_/.test(n) || (opts.fly || []).includes(n), walk = opts.walk || '.,Fpg', keep = [], at = (x, y) => (rows[Math.floor(y)] || '')[Math.floor(x)] || ' ', placed = [], dropped = []; let moved = 0;
  const box = p => { const f = S[p.t].solid, X = p.x * 16 + 8, Y = p.y * 16 + 16; return f && [X + f[0], Y + f[1], X + f[0] + f[2], Y + f[1] + f[3]]; };
  const no = [...d.spawns.map(s => [s.x + 0.5, s.y + 0.6, 0.9]), ...d.chests.map(s => [s.x + 0.5, s.y + 1, 1.2]), ...d.waylamps.map(s => [s.x + 0.5, s.y + 1, 1.3]), ...d.signs.map(s => [s.x + 0.5, s.y + 0.8, 0.9]), [d.start.x + 0.5, d.start.y + 0.7, 1.2]];
  for (const p of d.props) { if (!S[p.t]) throw new Error('unknown prop ' + p.t); if (fly(p.t) || p.pin) { const b = !/_fl_|_float_/.test(p.t) && box(p); if (b) placed.push(b); } }
  for (const p of [...d.props].sort((a, b) => S[b.t].w - S[a.t].w)) {
    const s = S[p.t]; if (fly(p.t) || p.pin) { const { pin, ...q } = p; keep.push(q); continue; }
    const f = s.solid || [-s.w * 0.36, -5, s.w * 0.72, 5], big = s.w > 44;
    const ok = (px, py) => { const X = px * 16 + 8, Y = py * 16 + 16, x0 = X + f[0], x1 = x0 + f[2], y1 = Y + f[1] + f[3], y0 = big ? y1 - 8 : Y + f[1];
      for (let i = 0; i <= 4; i++) for (const yy of [y0, y1 + 2]) if (!walk.includes(at((x0 - 2 + (x1 - x0 + 4) * i / 4) / 16, yy / 16))) return false;
      for (const [nx, ny, r] of no) if (nx * 16 > x0 - r * 9 && nx * 16 < x1 + r * 9 && ny * 16 > y0 - r * 8 && ny * 16 < y1 + r * 10) return false;
      for (const q of placed) if (x0 < q[2] + 1 && x1 > q[0] - 1 && y0 < q[3] + 2 && y1 > q[1] - 2) return false; return [x0, y0 - (s.h > 30 && !big ? 13 : 0), x1, y1]; };
    let best = null; for (let r = 0; r <= (big ? 3 : 4) && !best; r += 0.25) for (let a = 0; a < 16 && !best; a++) { const x = p.x + Math.cos(a / 16 * 6.283) * r, y = p.y + Math.sin(a / 16 * 6.283) * r, b = ok(x, y); if (b) best = [Math.round(x * 100) / 100, Math.round(y * 100) / 100, b]; }
    if (!best) { dropped.push(`${p.t} ${p.x},${p.y}`); continue; } if (best[0] !== p.x || best[1] !== p.y) moved++; placed.push(best[2]); keep.push({ ...p, x: best[0], y: best[1] });
  }
  d.props = keep; if (dropped.length) console.log('  could not place: ' + dropped.join('; ')); console.log(`  settled ${keep.length} props, moved ${moved}`); return d;
}
