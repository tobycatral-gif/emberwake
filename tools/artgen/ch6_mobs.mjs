// Chapter 6 Rimed (enemies). 24x24 cells, drawn facing RIGHT, anchor (12,20). Anims: move, tell, atk, hurt.
// Read at a glance:  stillwisp = round pale-blue light with a sleepy face and a tail     |  tell: it flares into a spiked star
//                    rodelink  = low rusty chain-link body behind one big round shield   |  tell: shield hauled back and up, eye wide
//                    hushfish  = ink-black eel, blue rim-light, pale eyes and spot row   |  tell: coils back with its pale mouth open
import { Cv, P, ell, ball, stamp, anim, still, rnd, prop } from './envlib.mjs';
import { M, mdisc, mell, mrect, mline, mget, mset, shade, fill, rime, clone, blit, put } from './ch6_lib.mjs';

// =================================================================== STILLWISP (homing cold orb, flies)
function wisp(o) {
  const { cx = 12, cy = 10, rx = 5.2, ry = 5.2, face = 'calm', tail = 0, rays = 0, ramp = ['B', 'f', 'F'], sparks = 0, streak = 0, bits = 0 } = o;
  const c = new Cv(24, 24), L = new Cv(24, 24);
  // tail: a tapering wisp behind (left of) the orb, swaying
  const tl = [[-5, 3], [-7, 5], [-8, 7], [-8, 9]];
  if (!streak) tl.forEach(([dx, dy], i) => { const sw = Math.round(Math.sin((i + 1) * 0.9 + tail * 2.1) * (i * 0.7)); const x = Math.round(cx + dx + sw), y = Math.round(cy + dy);
    if (i < 2) { L.set(x, y, ramp[1]); L.set(x + 1, y, ramp[1]); L.set(x, y - 1, ramp[2]); L.set(x + 1, y - 1, ramp[1]); } else if (i === 2) { L.set(x, y, ramp[1]); L.set(x + 1, y - 1, ramp[1]); } else L.set(x, y, ramp[0]); });
  else for (let i = 0; i < 4; i++) { const y = cy - 3 + i * 2, len = [5, 8, 7, 4][i]; for (let k = 0; k < len; k++) L.set(cx - rx - 1 - k, y, k > len - 3 ? ramp[0] : ramp[1]); }
  // rays (tell): a spiked star of cold light
  if (rays) for (let a = 0; a < 8; a++) { const ang = a * Math.PI / 4 + (rays > 1 ? Math.PI / 8 : 0), len = (a % 2 ? 2 : 3.2) + rays;
    for (let k = 0; k <= len; k++) L.set(cx + Math.cos(ang) * (rx + k), cy + Math.sin(ang) * (ry + k), k > len - 1.2 ? ramp[1] : ramp[2]); }
  ell(L, cx, cy, rx, ry, (x, y, nx, ny) => { const d = nx * 0.6 + ny * 0.8, r = Math.hypot(nx, ny); return r > 0.86 && d > 0.1 ? ramp[0] : (r < 0.62 || d < -0.2) ? ramp[2] : ramp[1]; });
  L.set(Math.round(cx - rx * 0.5), Math.round(cy - ry * 0.55), '6'); L.set(Math.round(cx - rx * 0.5) + 1, Math.round(cy - ry * 0.55), '6');
  stamp(c, L, 'b');
  // face (looks right)
  const ex = Math.round(cx), ey = Math.round(cy);
  if (face === 'calm') put(c, [[ex - 1, ey - 1, 'B'], [ex + 2, ey - 1, 'B'], [ex - 1, ey, 'B'], [ex + 2, ey, 'B'], [ex, ey + 2, 'BB']]);
  if (face === 'blink') put(c, [[ex - 1, ey, 'BB'], [ex + 2, ey, 'BB'], [ex, ey + 2, 'BB']]);
  if (face === 'angry') put(c, [[ex - 2, ey - 2, 'U'], [ex - 1, ey - 1, 'UU'], [ex - 1, ey, 'Ub'], [ex + 3, ey - 2, 'U'], [ex + 2, ey - 1, 'UU'], [ex + 2, ey, 'bU'], [ex, ey + 2, 'UUU'], [ex, ey + 3, 'UbU'], [ex, ey + 4, 'UUU']]);
  if (face === 'bite') put(c, [[ex, ey - 2, 'UU'], [ex + 3, ey - 2, 'UU'], [ex + 1, ey, 'UUUU'], [ex + 1, ey + 1, 'UbbU'], [ex + 1, ey + 2, 'UUUU']]);
  if (face === 'ouch') put(c, [[ex - 2, ey - 2, 'U'], [ex - 1, ey - 1, 'U'], [ex - 2, ey, 'U'], [ex + 4, ey - 2, 'U'], [ex + 3, ey - 1, 'U'], [ex + 4, ey, 'U'], [ex, ey + 2, 'UUU']]);
  // drifting motes
  const mo = [[[3, 4], [20, 14], [17, 2]], [[2, 9], [19, 5], [21, 17]], [[5, 2], [21, 10], [16, 18]]][sparks % 3];
  if (!bits) mo.forEach(([x, y], i) => c.set(x, y, i ? 'f' : 'F'));
  else put(c, [[2, 5, 'f'], [3, 4, 'F'], [20, 3, 'F'], [21, 4, 'f'], [19, 17, 'f'], [4, 16, 'B'], [22, 11, 'B']]);
  return c.grid();
}
const DIM = ['b', 'B', 'f'];
const stillwisp = prop(24, 24, 12, 20, null, {
  move: anim(200, [wisp({ cy: 10, tail: 0, sparks: 0 }), wisp({ cy: 9, ry: 5.4, rx: 5.0, tail: 1, sparks: 1, face: 'calm' }), wisp({ cy: 10, tail: 2, sparks: 2, face: 'blink' })]),
  tell: anim(110, [wisp({ rx: 5.8, ry: 5.8, face: 'angry', rays: 1, tail: 1 }), wisp({ rx: 6.2, ry: 6.2, face: 'angry', rays: 2, tail: 2, sparks: 1 })]),
  atk: anim(90, [wisp({ cx: 14, rx: 6.6, ry: 4.4, face: 'bite', streak: 1 }), wisp({ cx: 15, rx: 6.0, ry: 4.8, face: 'bite', streak: 1, sparks: 2 })], { loop: false }),
  hurt: still(wisp({ cx: 11, cy: 11, rx: 5.6, ry: 4.2, face: 'ouch', ramp: DIM, bits: 1, tail: 1 })),
});

// =================================================================== RODELINK (shielded chain crawler)
const IRON = ['1', '2', '3'];
function rodelink(o) {
  const { b1 = 0, b2 = 0, legs = 0, sh = [0, 0], shield = 'up', eye = 'open', squash = 0, lines = 0, spark = 0, tailUp = 0 } = o;
  const c = new Cv(24, 24);
  const rustify = (L, s) => { for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) { const k = L.a[y][x]; if ((k === '2' || k === '3') && rnd(x, y, s) < 0.2) L.a[y][x] = k === '3' ? 'R' : 'r'; } return L; };
  const ring = (cx, cy, rx, ry, s) => { const m = M(24, 24); mell(m, cx, cy, rx, ry); mell(m, cx, cy - 0.2, rx - 2.3, ry - 2.3, false); const L = new Cv(24, 24); shade(L, m, IRON); rustify(L, s);
    for (let x = 0; x < 24; x++) for (let y = 0; y < 24; y++) if (L.a[y][x] !== '.' && (y === 0 || L.a[y - 1][x] === '.') && y < cy - ry + 1.6) L.a[y][x] = 'F'; stamp(c, L, '0'); };
  const bar = (x, y, w, s) => { const L = new Cv(24, 24); for (let i = 0; i < w; i++) { L.set(x + i, y, rnd(x + i, y, s) < 0.3 ? 'R' : '3'); L.set(x + i, y + 1, rnd(x + i, y, s + 1) < 0.3 ? 'r' : '2'); } stamp(c, L, '0'); };
  // hooked feet under the links (three, stepping)
  const foot = (x, y, up) => put(c, up ? [[x, y - 2, '00'], [x, y - 1, '020'], [x + 1, y, '00']] : [[x, y - 1, '00'], [x, y, '0200'], [x, y + 1, '0000']]);
  const gy = 18 - squash;
  foot(4, gy + 1, legs === 0); foot(9, gy + 1, legs === 1); foot(13, gy + 1, legs === 0);
  // tail link (edge-on), two flat rings joined by an edge-on bar
  bar(1, 13 + b1 - tailUp + squash, 4, 3);
  ring(6.5, 14 + b1 + squash, 3.8, 3.6, 5);
  bar(9, 13 + Math.round((b1 + b2) / 2) + squash, 4, 7);
  ring(13, 13.5 + b2 + squash, 3.8, 3.8, 9);
  // eye: one pale lamp of an eye on a stub above the front ring
  const ex = 13 + (shield === 'back' ? -1 : 0), ey = 7 + b2 + squash + (shield === 'back' ? 0 : 0);
  put(c, [[ex, ey - 1, '000'], [ex - 1, ey, '0' + (eye === 'wide' ? '666' : eye === 'shut' ? '222' : 'F6F') + '0'], [ex - 1, ey + 1, '0' + (eye === 'wide' ? '606' : eye === 'shut' ? '000' : 'F0f') + '0'], [ex - 1, ey + 2, '0' + (eye === 'wide' ? '666' : '2r2') + '0'], [ex, ey + 3, '020']]);
  // the shield: a great round plate carried in front
  const S = new Cv(24, 24), m = M(24, 24);
  if (shield === 'flat') { mell(m, 13 + sh[0], 5 + sh[1], 6.2, 3.0); }                     // knocked up and over
  else if (shield === 'back') { mell(m, 17.5 + sh[0], 10 + sh[1], 3.6, 6.6); for (let y = 0; y < 24; y++) { const s = Math.round((12 - y) * 0.28); if (s) { const row = m[y].slice(); for (let x = 0; x < 24; x++) m[y][x] = row[x + s] || false; } } }
  else mell(m, 18.4 + sh[0], 11.6 + sh[1], 3.8, 7.6);
  shade(S, m, ['2', '3', '4']);
  for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) { const k = S.a[y][x]; if (k === '.') continue;
    if (rnd(x, y, 13) < (y > 13 + sh[1] ? 0.3 : 0.05) && k !== '4') S.a[y][x] = k === '3' ? 'R' : 'r';
    if (y === 0 || S.a[y - 1][x] === '.') { if (shield !== 'flat' ? y < 9 + sh[1] : true) S.a[y][x] = 'F'; } }
  stamp(c, S, '0');
  // boss and rivets on the plate
  if (shield === 'flat') put(c, [[12 + sh[0], 4 + sh[1], '1431'], [12 + sh[0], 5 + sh[1], '1321']]);
  else { const bx = (shield === 'back' ? 17 : 18) + sh[0], by = (shield === 'back' ? 9 : 11) + sh[1]; put(c, [[bx, by - 1, '11'], [bx - 1, by, '1432'], [bx - 1, by + 1, '1321'], [bx, by + 2, '11'], [bx, by - 4, '2'], [bx, by + 5, '2']]); }
  if (spark) put(c, [[21, 2, 'L'], [20, 3, 'L6L'], [21, 4, 'L'], [16, 1, 'Y'], [23, 7, 'Y']]);
  if (lines) put(c, [[0, 10, '44'], [0, 14, '444'], [1, 17, '44'], [23, 9, 'F'], [23, 15, 'F']]);
  return c.grid();
}
const rodelinkSp = prop(24, 24, 12, 20, null, {
  move: anim(170, [rodelink({ b1: 0, b2: 0, legs: 0 }), rodelink({ b1: -1, b2: 0, legs: 1, sh: [0, -1] }), rodelink({ b1: 0, b2: -1, legs: 0, tailUp: 1 }), rodelink({ b1: 0, b2: 0, legs: 1, sh: [0, 1] })]),
  tell: anim(140, [rodelink({ shield: 'back', eye: 'wide', b1: 1, b2: 0, squash: 0, tailUp: 2 }), rodelink({ shield: 'back', eye: 'wide', b1: 1, b2: 0, sh: [-1, -1], spark: 1, tailUp: 3, legs: 1 })]),
  atk: anim(100, [rodelink({ sh: [1, 0], b1: 0, b2: 0, lines: 1, legs: 1, tailUp: -1 }), rodelink({ sh: [1, 1], b1: 0, b2: 1, legs: 0 })], { loop: false }),
  hurt: still(rodelink({ shield: 'flat', sh: [-1, 0], eye: 'shut', squash: 1, b1: 1, b2: 1, tailUp: -1 })),
});

// =================================================================== HUSHFISH (lurking eel; only drawn inside lantern light). 32x24 cell, anchor (16,20)
function hushfish(o) {
  const { ph = 0, amp = 2.4, x0 = 4, len = 24, cy = 13, waves = 1.35, jaw = 0, eye = 'open', spots = 'f', headUp = 0, kink = 0, streak = 0, coil = 0 } = o;
  const FW = 32, c = new Cv(FW, 24), m = M(FW, 24), pts = [], N = 90;
  for (let i = 0; i <= N; i++) { const t = i / N; let x = x0 + len * t, y = cy + Math.sin(t * Math.PI * 2 * waves + ph) * amp * (1 - t * 0.7) - headUp * t * t * t;
    if (coil) { x = x0 + len * t - Math.sin(t * Math.PI * 2 * waves + ph + 1.2) * coil * (1 - t); }
    if (kink) y = cy + ((Math.floor(t * 6) % 2) ? -2.2 : 2.2) * (1 - t * 0.6);
    const r = t < 0.1 ? 0.7 + t * 9 : t < 0.74 ? 1.6 + (t - 0.1) * 0.5 : t < 0.9 ? 1.9 + Math.sin((t - 0.74) / 0.16 * Math.PI / 2) * 0.9 : 2.8 - (t - 0.9) * 13;
    pts.push([x, y, r]); mdisc(m, x, y, Math.max(0.6, r)); }
  const [hx, hy] = pts[N - 8];
  // open jaw: a wedge cut out of the snout
  if (jaw) for (let k = 0; k <= 6; k++) for (let j = -Math.round(k * jaw * 0.42); j <= Math.round(k * jaw * 0.42); j++) mset(m, Math.round(hx + k), Math.round(hy + 1 + j), false);
  const L = new Cv(FW, 24);
  for (let y = 0; y < 24; y++) for (let x = 0; x < FW; x++) if (m[y][x]) L.set(x, y, (!mget(m, x, y - 1) && mget(m, x, y + 1)) ? '1' : '0');
  // tail fin, and a pale ribbon fin along the back
  const [tx, ty] = pts[0], TX = Math.round(tx), TY = Math.round(ty);
  put(L, [[TX - 2, TY - 2, 'B'], [TX - 1, TY - 1, 'Bb'], [TX - 2, TY, 'bb'], [TX - 1, TY + 1, 'Bb'], [TX - 2, TY + 2, 'B']]);
  for (let i = 12; i < N - 22; i += 2) { const [x, y, r] = pts[i]; const X = Math.round(x), Y = Math.round(y - r - 0.7); if (L.get(X, Y) === '.') L.set(X, Y, (i >> 1) % 3 === 0 ? 'f' : 'B'); }
  stamp(c, L, 'b');
  // pale spot row down the flank
  for (const i of [14, 24, 34, 44, 54, 64]) { const [x, y] = pts[i]; c.set(Math.round(x), Math.round(y + 0.5), i === 14 ? 'B' : spots); }
  // teeth and a cold throat
  if (jaw) { const X = Math.round(hx), Y = Math.round(hy + 1), g = Math.max(1, Math.round(jaw * 1.1));
    put(c, [[X + 2, Y - g, 'F'], [X + 4, Y - g - (jaw > 1 ? 1 : 0), 'F'], [X + 2, Y + g, 'F'], [X + 4, Y + g + (jaw > 1 ? 1 : 0), 'F'], [X, Y, jaw > 1 ? 'fF' : 'f']]); }
  // eye: big, pale, cold
  const EX = Math.round(hx - 2), EY = Math.round(hy - 2);
  if (eye === 'open') put(c, [[EX, EY, 'F6'], [EX, EY + 1, 'fF']]);
  if (eye === 'flare') put(c, [[EX, EY - 1, '66'], [EX - 1, EY, 'F666'], [EX - 1, EY + 1, 'f66F'], [EX, EY + 2, 'fF']]);
  if (eye === 'shut') put(c, [[EX - 1, EY, 'B.B'], [EX, EY + 1, 'B'], [EX - 1, EY + 2, 'B.B']]);
  if (streak) put(c, [[0, cy - 4, 'bbb'], [1, cy + 4, 'bbbb'], [0, cy + 1, 'bb'], [5, cy - 5, 'b']]);
  return c.grid();
}
const hushfishSp = prop(32, 24, 16, 20, null, {
  move: anim(120, [0, 1, 2, 3].map(i => hushfish({ ph: -i * Math.PI / 2 }))),
  tell: anim(120, [hushfish({ x0: 6, len: 15, amp: 4.6, waves: 1.6, ph: 0.9, jaw: 1, eye: 'flare', headUp: 4, coil: 3 }), hushfish({ x0: 5, len: 15, amp: 5.0, waves: 1.6, ph: 0.6, jaw: 2, eye: 'flare', headUp: 5, spots: '6', coil: 3.5 })]),
  atk: anim(90, [hushfish({ x0: 5, len: 25, amp: 0.7, jaw: 2, eye: 'flare', streak: 1, spots: '6' }), hushfish({ x0: 6, len: 23, amp: 1.2, jaw: 0, eye: 'open', ph: 1 })], { loop: false }),
  hurt: still(hushfish({ amp: 4.2, waves: 2.3, ph: 1.4, x0: 6, len: 19, eye: 'shut', spots: 'B' })),
});

export const MOBS = { stillwisp, rodelink: rodelinkSp, hushfish: hushfishSp };
