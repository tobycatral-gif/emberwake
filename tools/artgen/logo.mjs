// The SIX DROWNED BELLS title logo. Every letter is drawn here by hand: heavy stems with flared feet, like bell mouths.
// The last word slides down through the waterline, and a bell goes under beside it with its chain and bubbles.
import { Cv } from './lib.mjs';
const G = s => { const r = s.trim().split('\n').map(x => x.trim()); const w = Math.max(...r.map(x => x.length)); return r.map(x => x.padEnd(w, '.')); };
const rep = (row, n) => Array(n).fill(row).join('\n');
const SMALL = {
  S: G(`..XXXXX..\n.XXXXXXX.\nXXX...XX.\nXXX......\nXXXXXX...\n.XXXXXXX.\n...XXXXXX\n......XXX\n.XX...XXX\nXXXXXXXX.\n.XXXXXX..`),
  I: G(`XXXXX\n${rep('.XXX.', 9)}\nXXXXX`),
  X: G(`XXX..XXX\nXXX..XXX\n.XX..XX.\n.XXXXXX.\n..XXXX..\n..XXXX..\n..XXXX..\n.XXXXXX.\n.XX..XX.\nXXX..XXX\nXXX..XXX`),
  D: G(`XXXXXXX..\n.XXXXXXX.\n${rep('.XXX..XXX', 7)}\n.XXXXXXX.\nXXXXXXX..`),
  R: G(`XXXXXXX..\n.XXXXXXX.\n${rep('.XXX..XXX', 3)}\n.XXXXXXX.\n.XXXXXX..\n.XXXXXX..\n.XXX.XXX.\n.XXX.XXXX\nXXXXX.XXX`),
  O: G(`..XXXXX..\n.XXXXXXX.\n${rep('XXX...XXX', 7)}\n.XXXXXXX.\n..XXXXX..`),
  W: G(`${rep('XXX..XX..XXX', 5)}\n.XX.XXXX.XX.\n.XX.XXXX.XX.\n.XXXXXXXXXX.\n.XXXX..XXXX.\n..XXX..XXX..\n..XX....XX..`),
  N: G(`XXX...XXX\nXXXX..XXX\nXXXX..XXX\nXXXXX.XXX\nXXXXX.XXX\nXXX.XXXXX\nXXX.XXXXX\nXXX..XXXX\nXXX..XXXX\nXXX...XXX\nXXX...XXX`),
  E: G(`XXXXXXXX\n.XXXXXXX\n.XXX...X\n.XXX....\n.XXX.X..\n.XXXXX..\n.XXX.X..\n.XXX....\n.XXX...X\n.XXXXXXX\nXXXXXXXX`),
};
const BIG = {
  B: G(`XXXXXXXXXXX...\nXXXXXXXXXXXXX.\n..XXXXX..XXXXX\n${rep('..XXXXX...XXXX', 3)}\n..XXXXX..XXXX.\n..XXXXXXXXXX..\n..XXXXXXXXXXX.\n..XXXXX..XXXXX\n${rep('..XXXXX...XXXX', 4)}\n..XXXXX..XXXXX\nXXXXXXXXXXXXX.\nXXXXXXXXXXXX..`),
  E: G(`XXXXXXXXXXXXX\nXXXXXXXXXXXXX\n..XXXXX...XXX\n..XXXXX....XX\n..XXXXX......\n..XXXXX..XX..\n..XXXXX..XX..\n..XXXXXXXXX..\n..XXXXXXXXX..\n..XXXXX..XX..\n..XXXXX..XX..\n..XXXXX......\n..XXXXX....XX\n..XXXXX....XX\n..XXXXX...XXX\nXXXXXXXXXXXXX\nXXXXXXXXXXXXX`),
  L: G(`XXXXXXXXX....\nXXXXXXXXX....\n${rep('..XXXXX......', 10)}\n..XXXXX....XX\n..XXXXX....XX\n..XXXXX...XXX\nXXXXXXXXXXXXX\nXXXXXXXXXXXXX`),
  S: G(`...XXXXXXX.XX\n.XXXXXXXXXXXX\nXXXXX....XXXX\nXXXX......XXX\nXXXX.......XX\nXXXXXX.......\nXXXXXXXXXX...\n.XXXXXXXXXXX.\n..XXXXXXXXXXX\n....XXXXXXXXX\n........XXXXX\nXX.......XXXX\nXXX......XXXX\nXXXX.....XXXX\nXXXXX...XXXXX\nXXXXXXXXXXXX.\nXX.XXXXXXX...`),
};
const W = 150, H = 56, SEA = 41, wave = x => SEA + Math.round(Math.sin(x * 0.24) * 1.2 + Math.sin(x * 0.09 + 1) * 0.8);

export function logo() {
  const face = new Cv(W, H), wet = (x, y) => y > wave(x);
  const type = (word, font, x, y, gap, lift, ramp) => { for (const [n, ch] of [...word].entries()) { if (ch === ' ') { x += 8; continue; } const g = font[ch], dy = y + (lift[n] || 0);
    g.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === 'X') {
      const under = wet(x + i, dy + j), sway = under ? Math.round(Math.sin((dy + j) * 0.9) * 0.8) : 0, k = j / (g.length - 1);
      const edge = j === 0 || g[j - 1][i] !== 'X', side = i === 0 || row[i - 1] !== 'X';
      const c = under ? (side || edge ? 'F' : k < 0.92 ? 'f' : 'B') : edge ? '6' : side ? 'L' : ramp[Math.min(ramp.length - 1, Math.floor(k * ramp.length))];
      face.set(x + i + sway, dy + j, c); } }); x += g[0].length + gap; } return x; };
  type('SIX DROWNED', SMALL, 21, 3, 1, [], ['L', 'Y', 'Y', 'o']);
  type('BELLS', BIG, 16, 21, 2, [0, 1, 2, 4, 7], ['L', 'Y', 'Y', 'o', 'o', 'E']);
  // the bell: sampled from a tilted profile. u = across, v = down from the crown
  const bell = new Cv(W, H), bx = 113, by = 24, a = 0.42, ca = Math.cos(a), sa = Math.sin(a);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const dx = x - bx, dy = y - by, u = dx * ca + dy * sa, v = -dx * sa + dy * ca; if (v < -5 || v > 25) continue;
    if (v < 0) { const r = Math.hypot(u, v + 2); if (r < 3.4 && r > 1.3) bell.set(x, y, 'y'); continue; }
    if (v > 21) { if (Math.hypot(u, v - 22) < 2.4) bell.set(x, y, 'z'); continue; }
    const half = v < 3 ? 4 + v * 0.9 : v < 14 ? 6.7 + (v - 3) * 0.16 : 8.5 + (v - 14) * (v - 14) * 0.075; if (Math.abs(u) > half) continue; const s = u / half;
    let c = s < -0.7 ? 'Y' : s < -0.35 ? 'L' : s < 0.15 ? 'Y' : s < 0.6 ? 'y' : 'z'; if ((v > 4 && v < 5.2) || (v > 15 && v < 16.2)) c = s < 0.1 ? 'y' : 'z'; if (v > 19.6) c = s < 0 ? 'L' : 'y'; bell.set(x, y, c); }
  const sunk = { L: 'F', Y: 'f', y: 'B', z: 'b', o: 'B' };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = bell.get(x, y); if (c !== '.' ) face.set(x, y, wet(x, y) ? sunk[c] : c); }
  // outline and drop shadow
  const cv = new Cv(W, H), on = (x, y) => face.get(x, y) !== '.', near = (x, y) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (on(x + i, y + j)) return true; return false; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (near(x, y - 1) || near(x, y - 2)) cv.set(x, y, '0'); if (near(x, y)) cv.set(x, y, wet(x, y) ? 'u' : 'n'); }
  cv.put(face.grid());
  // the waterline, broken where it meets the letters, then ripples and bubbles
  for (let x = 4; x < W - 4; x++) { const y = wave(x), solid = on(x, y); if ((x * 7) % 23 < 19 || solid) cv.set(x, y, solid ? '6' : 'q'); if ((x * 5) % 17 < 9) cv.set(x, y + 1, solid ? 'F' : 'C'); }
  for (const [x, y, c] of [[136, 33, '6'], [139, 27, 'F'], [135, 23, 'f'], [138, 18, 'F'], [8, 47, 'q'], [9, 51, 'C'], [12, 34, 'F']]) { cv.set(x, y, c); if (c !== 'C') cv.set(x + 1, y, 'f'); }
  for (const [x, n] of [[6, 7], [22, 5], [44, 6], [134, 9], [139, 5]]) for (let i = 0; i < n; i++) cv.set(x + i, wave(x) + 6 + (x % 5), i === 0 || i === n - 1 ? 'c' : 'C');
  return cv.grid();
}
