// TANGLECROWN, Bellkeeper of the Fifth Bell: a frost-white sea-stag (deer forequarters, fluked tail) whose antlers are kelp hung with broken glass.
// 64x64 cell, feet anchor (32,58). Faces the camera, hindquarters turned to the right. Rimed (white/ice blue, navy outline) while fighting;
// the `dead` pose is thawed: warm fawn coat, antlers in lemon blossom, lying down and blinking.
// Anims: idle, move, tell1/atk1 (Root Line: rear, then stamp), tell2/atk2 (Seedpods: pods swell in the antlers, then are tossed),
//        tell3/atk3 (Antler Sweep: head low to one side, then swung across), hurt, phase, dead.
import { Cv, P, PW, ell, ball, stamp, anim, flipH, recolor, rnd, mod, prop, put, seg, limb, bez, rime, star, tint } from './c23lib.mjs';
const W = 64, H = 64, GY = 57;
const Ly = () => new Cv(W, H);
const SOFT = { soft: 'B' };

// white coat shading, lit from the top-left
const coat = (nx, ny) => { const d = nx * 0.55 + ny * 0.8; return d > 0.62 ? 'B' : d > 0.22 ? 'f' : d < -0.5 ? '6' : 'F'; };
function blob(c, cx, cy, rx, ry, dark = 0) { const B = Ly(); ell(B, cx, cy, rx, ry, (x, y, nx, ny) => { const k = coat(nx, ny + dark); return k; }); stamp(c, B, 'u', SOFT); }

// glass shards hung in the antlers: 0 = big, 1 = small, 2 = sliver
const SHARD = [P(`
  ..b..
  .b6b.
  b66Fb
  bF6fb
  bFffb
  .bfb.
  .bfb.
  ..b..`), P(`
  .b.
  b6b
  bFb
  bfb
  .b.`), P(`
  bb..
  b6b.
  .bFb
  ..bb`)];
const POD = (big, hot) => big ? P(`
  .vvv.
  vlLLv
  vlLlv
  vOllv
  .vOv.
  ..v..`.replace(/L/g, hot ? '6' : 'L').replace(/l/g, hot ? 'L' : 'l')) : P(`
  .vv.
  vlLv
  vOlv
  .vv.`);
function tri(c, p0, p1, p2, col) { const minX = Math.floor(Math.min(p0[0], p1[0], p2[0])), maxX = Math.ceil(Math.max(p0[0], p1[0], p2[0])), minY = Math.floor(Math.min(p0[1], p1[1], p2[1])), maxY = Math.ceil(Math.max(p0[1], p1[1], p2[1]));
  const e = (a, b, x, y) => (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
  for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) { const w0 = e(p0, p1, x, y), w1 = e(p1, p2, x, y), w2 = e(p2, p0, x, y); if ((w0 >= 0 && w1 >= 0 && w2 >= 0) || (w0 <= 0 && w1 <= 0 && w2 <= 0)) c.set(x, y, typeof col === 'function' ? col(x, y) : col); } }

// one antler. side -1 (left) / +1 (right). ang tilts the whole antler (radians, + = clockwise on screen), sp scales its reach.
function antler(A, G, bx, by, side, ang, sp = 1, o = {}) {
  const cs = Math.cos(ang), sn = Math.sin(ang);
  const pt = (x, y) => { const lx = x * side * sp, ly = y * sp; return [bx + lx * cs - ly * sn, by + lx * sn + ly * cs]; };
  const col = (x, y, t) => (mod(x * 2 + y, 9) === 0 ? 'O' : 'K');
  limb(A, pt(0, 0), pt(2, -7), pt(9, -9), 4.2, 3.2, col); limb(A, pt(9, -9), pt(15, -9), pt(17, -14), 3.2, 2, col);
  const tines = [[pt(2, -5), pt(0, -10), pt(4, -15)], [pt(8, -9), pt(8, -13), pt(11, -16)], [pt(13, -9), pt(18, -6), pt(22, -9)]];
  for (const t of tines) limb(A, ...t, 3, 1.6, col);
  // broad kelp blades hanging from the beam
  const blade = (x, y, n, ph) => { const [sx, sy] = pt(x, y); for (let i = 0; i < n; i++) { const xx = Math.round(sx + Math.sin(i * 0.8 + ph + (o.sway || 0) * 0.7) * 1.3), yy = Math.round(sy + i), w = i > n - 3 ? 2 : 3;
      for (let k = 0; k < w; k++) A.set(xx + k, yy, i === n - 1 ? 'l' : k === 0 ? 'G' : k === 1 ? 'g' : 'g'); } };
  blade(5, -6, 6, 0.5); blade(15, -7, 5, 2);
  // glass in the tines, pods when asked
  if (!o.blossom) [[4, -16, 0], [17, -15, 0], [22, -10, 1], [11, -17, 1], [-1, -9, 2]].forEach(([x, y, k], i) => { const [sx, sy] = pt(x, y), part = SHARD[k]; if (o.pods && k === 0) return;
    G.put(part, Math.round(sx) - (k === 0 ? 2 : 1), Math.round(sy) - (k === 0 ? 3 : 1) + (o.jingle && i % 2 ? 1 : 0)); });
  if (o.pods) [[4, -15], [17, -15], [10, -11]].forEach(([x, y], i) => { const [sx, sy] = pt(x, y); G.put(POD(o.pods > 1, o.pods > 2), Math.round(sx) - 2, Math.round(sy) - 3); });
  if (o.blossom) [[4, -14], [11, -15], [21, -9], [17, -14], [8, -9], [14, -10]].forEach(([x, y], i) => { const [sx, sy] = pt(x, y), X = Math.round(sx), Y = Math.round(sy); put(G, i % 2 ? [[X, Y - 1, '6'], [X - 1, Y, '6Y6'], [X, Y + 1, '6']] : [[X, Y, 'LY'], [X - 1, Y + 1, 'YYY'], [X, Y + 2, 'yy']]); });
}

// leg: hip -> knee -> hoof. front = brighter. fin = fetlock fin side (-1/1)
function leg(c, hip, knee, foot, front, fin = 1) {
  const Lg = Ly(), a = front ? 'F' : 'f', b = front ? 'f' : 'B';
  seg(Lg, hip[0], hip[1], knee[0], knee[1], front ? 3.8 : 3.4, (x, y) => (x <= Math.min(hip[0], knee[0]) - 0.5 ? (front ? '6' : 'F') : x > Math.max(hip[0], knee[0]) + 0.5 ? b : a));
  seg(Lg, knee[0], knee[1], foot[0], foot[1] - 2, 2.6, (x, y) => (x < Math.min(knee[0], foot[0]) ? (front ? '6' : 'F') : x > Math.max(knee[0], foot[0]) ? b : a));
  const fx = Math.round(foot[0]), fy = Math.round(foot[1]);
  put(Lg, [[fx - 1, fy - 1, 'bbb'], [fx - 2, fy, 'ubbu'], [fx + fin * 2, fy - 5, 'f'], [fx + fin * 3, fy - 4, 'f'], [fx + fin * 2, fy - 4, 'F'], [fx + fin * 2, fy - 3, 'f']]);
  stamp(c, Lg, 'u', SOFT);
}

/** pose composer.
 *  o.dy: whole-body drop.  o.rear: forequarters lifted (px).  o.head: [dx,dy] head offset.  o.turn: muzzle turned (-2..2).
 *  o.ant: antler tilt (radians).  o.sp: antler spread scale.  o.legs: 'stand' | 0..3 walk phase | 'rear' | 'stomp' | 'brace' | 'fold'.
 *  o.eye: stern | wide | shut | happy | blink | glow.  o.mouth: '' | 'open'.  o.tail: tail tip lift.  o.thaw.  o.fx(c, anchors). */
function stag(o = {}) {
  const c = Ly(), dy = o.dy || 0, rear = o.rear || 0, bx = 29 + (o.dx || 0);
  const chest = [bx, 38 + dy - rear], hind = [bx + 10, 40 + dy - rear * 0.25];
  const hd = o.head || [0, 0], hx = chest[0] - 1 + hd[0], hy = chest[1] - 17 + hd[1], turn = o.turn || 0;
  const legs = o.legs ?? 'stand';
  // ---- tail (fluked), behind everything
  { const T = Ly(), tl = o.tail || 0, root = [hind[0] + 6, hind[1] - 1], tip = [hind[0] + 15 + (o.tailDx || 0), hind[1] - 12 - tl];
    limb(T, root, [hind[0] + 17, hind[1] + 5], tip, 7, 3, (x, y, t) => (mod(x + y * 2, 4) === 0 ? 'B' : x > hind[0] + 14 ? 'B' : 'f'));
    const fl = (x, y) => (mod(x + y, 3) === 0 ? 'B' : 'f');
    tri(T, [tip[0] - 1, tip[1] + 2], [tip[0] - 9, tip[1] - 5], [tip[0] + 1, tip[1] - 3], fl); tri(T, [tip[0] + 1, tip[1] + 2], [tip[0] + 6, tip[1] - 8], [tip[0] - 1, tip[1] - 3], fl);
    if (o.thaw) tint(T, { f: 'C', B: 'c', F: 'q' });
    stamp(c, T, o.thaw ? 'k' : 'u');
    put(c, [[tip[0] - 8, tip[1] - 5, o.thaw ? 'q' : 'F'], [tip[0] - 6, tip[1] - 4, o.thaw ? 'qq' : 'FF'], [tip[0] + 5, tip[1] - 7, o.thaw ? 'q' : 'F'], [tip[0] + 4, tip[1] - 5, o.thaw ? 'q' : 'F']].map(([x, y, s]) => [Math.round(x), Math.round(y), s])); }
  // ---- hind legs
  if (legs === 'fold') { leg(c, [hind[0] + 3, hind[1] + 4], [hind[0] + 9, hind[1] + 6], [hind[0] + 3, GY], false, 1); }
  else { const lift = legs === 1 ? 2 : 0, lift2 = legs === 3 ? 2 : 0, wide = legs === 'brace' || legs === 'stomp' ? 2 : 0;
    leg(c, [hind[0] - 1, hind[1] + 4], [hind[0] + 1, hind[1] + 10], [hind[0] - 1 - wide * 0.5, GY - lift2], false, -1);
    leg(c, [hind[0] + 5, hind[1] + 3], [hind[0] + 8, hind[1] + 9], [hind[0] + 7 + wide, GY - lift], false, 1); }
  // ---- dorsal fin, hindquarters, scale marks
  { const D = Ly(); tri(D, [hind[0] - 2, hind[1] - 5], [hind[0] + 3, hind[1] - 11], [hind[0] + 7, hind[1] - 4], (x, y) => (mod(x, 2) ? 'f' : 'B')); if (o.thaw) tint(D, { f: 'C', B: 'c' }); stamp(c, D, o.thaw ? 'k' : 'u'); c.set(Math.round(hind[0] + 3), Math.round(hind[1] - 11), o.thaw ? 'q' : 'F'); }
  blob(c, hind[0], hind[1], 9.5, 6.6, 0.15);
  put(c, [[hind[0] + 3, hind[1] - 2, 'f'], [hind[0] + 6, hind[1], 'f'], [hind[0] + 2, hind[1] + 2, 'f'], [hind[0] + 6, hind[1] - 3, 'F'], [hind[0] + 4, hind[1], 'F']].map(([x, y, s]) => [Math.round(x), Math.round(y), s]));
  // ---- front legs, chest
  const fl = { stand: [[-5, GY], [6, GY]], rear: [[-10, chest[1] + 5], [10, chest[1] + 3]], stomp: [[-8, GY], [9, GY]], brace: [[-7, GY], [8, GY]] };
  let feet = fl[legs] || fl.stand, kn = [[-5, 10], [6, 10]];
  if (typeof legs === 'number') { feet = [[-5 - (legs === 0 ? 1 : 0), GY - (legs === 0 ? 3 : 0)], [6 + (legs === 2 ? 1 : 0), GY - (legs === 2 ? 3 : 0)]]; }
  if (legs === 'rear') kn = [[-7, 10], [7, 10]];
  if (legs === 'stomp' || legs === 'brace') kn = [[-6, 10], [7, 10]];
  const footAbs = feet.map(([x, y]) => [chest[0] + x, y]);
  if (legs === 'fold') { leg(c, [chest[0] - 4, chest[1] + 6], [chest[0] - 9, GY - 2], [chest[0] - 3, GY], true, -1); leg(c, [chest[0] + 5, chest[1] + 6], [chest[0] + 10, GY - 2], [chest[0] + 4, GY], true, 1); }
  else { leg(c, [chest[0] - 5, chest[1] + 5], [chest[0] + kn[0][0], chest[1] + kn[0][1]], footAbs[0], true, -1);
    leg(c, [chest[0] + 5, chest[1] + 5], [chest[0] + kn[1][0], chest[1] + kn[1][1]], footAbs[1], true, 1); }
  blob(c, chest[0], chest[1], 9.2, 8.4);
  // ---- neck
  { const N = Ly(); limb(N, [chest[0], chest[1] - 4], [(chest[0] + hx) / 2 + turn, (chest[1] + hy) / 2], [hx, hy + 5], 9, 7.4, (x, y, t) => { const u = x - (chest[0] + (hx - chest[0]) * t); return u < -2.5 ? '6' : u > 2.5 ? 'f' : 'F'; });
    stamp(c, N, 'u', SOFT); }
  // ---- frost ruff down the chest
  { const R = Ly(), rx0 = Math.round((chest[0] * 2 + hx) / 3 + turn * 0.5), ry0 = Math.round(chest[1] - 7);
    for (let i = -6; i <= 6; i++) { const n = 9 - Math.abs(i) - (mod(i, 2) ? 3 : 0); for (let j = 0; j < n; j++) R.set(rx0 + i, ry0 + j, j >= n - 1 ? 'f' : (i < -1 || j < 2) ? '6' : 'F'); }
    stamp(c, R, 'B'); }
  // ---- antlers (behind the head)
  const A = Ly(), G = Ly(), ao = { pods: o.pods, sway: o.sway, jingle: o.jingle, blossom: o.thaw };
  antler(A, G, hx - 5 + turn * 0.5, hy - 4, -1, (o.ant || 0), o.sp || 1, ao);
  antler(A, G, hx + 5 + turn * 0.5, hy - 4, 1, (o.ant || 0), o.sp || 1, ao);
  { // light the upper side of every beam
    const src = A.grid(); for (let y = 1; y < H; y++) for (let x = 0; x < W; x++) if (src[y][x] === 'K' && src[y - 1][x] === '.') A.a[y][x] = 'G'; else if (src[y][x] === 'K' && y + 1 < H && src[y + 1][x] === '.') A.a[y][x] = 'g'; }
  if (!o.thaw) rime(A, 0.35, 3);
  stamp(c, A, 'v');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (G.get(x, y) !== '.') c.set(x, y, G.get(x, y));
  // ---- ears
  { const E = Ly(), ey = Math.round(hy + (o.earDy || 0)) - 1, lx = Math.round(hx + turn * 0.4), dn = o.earDown ? 2 : 0;
    put(E, [[lx - 12, ey - 1 + dn, 'FF'], [lx - 12, ey + dn, '6FFF'], [lx - 11, ey + 1 + dn * 0.5, 'FpFF'], [lx - 9, ey + 2, 'fFF']].map(([x, y, s]) => [x, Math.round(y), s]));
    put(E, [[lx + 11, ey - 1 + dn, 'ff'], [lx + 9, ey + dn, 'FFff'], [lx + 8, ey + 1 + dn * 0.5, 'FFpf'], [lx + 7, ey + 2, 'FFf']].map(([x, y, s]) => [x, Math.round(y), s]));
    stamp(c, E, 'u', SOFT); }
  // ---- head: skull, then muzzle
  { const Hd = Ly(); ell(Hd, hx + turn * 0.4, hy, 7.6, 6, (x, y, nx, ny) => coat(nx, ny * 0.8 - 0.1));
    ell(Hd, hx + turn, hy + 7, 4.6, 4.6, (x, y, nx, ny) => coat(nx * 0.9, ny * 0.5 - 0.3));
    stamp(c, Hd, 'u', SOFT);
    const mx = Math.round(hx + turn), my = Math.round(hy + 8);
    put(c, [[mx - 1, my, 'ubu'], [mx - 2, my + 1, 'uuuuu'], [mx, my + 2, 'u']]);                                // nose
    if (o.mouth === 'open') put(c, [[mx - 2, my + 2, 'u000u'], [mx - 2, my + 3, 'u0p0u'], [mx - 1, my + 4, 'uuu']]);
    put(c, [[mx - 4, my - 4, 'f'], [mx + 4, my - 4, 'f']]);                                                   // cheek hollows
    // eyes: 3x3 with a heavy lid
    const ecx = Math.round(hx + turn * 0.7), ex = [ecx - 6, ecx + 3], ey = Math.round(hy) - 1, k = o.eye || 'stern';
    ex.forEach((x, i) => {
      if (k === 'shut') put(c, i ? [[x, ey, 'u'], [x + 1, ey + 1, 'uu'], [x, ey + 2, 'u']] : [[x + 2, ey, 'u'], [x, ey + 1, 'uu'], [x + 2, ey + 2, 'u']]);
      else if (k === 'happy') put(c, [[x + 1, ey, 'u'], [x, ey + 1, 'u.u']]);
      else if (k === 'blink') put(c, [[x, ey + 1, 'uuu']]);
      else if (k === 'wide') put(c, [[x, ey - 1, 'uuu'], [x - 1, ey, 'u666u'], [x - 1, ey + 1, 'u606u'], [x - 1, ey + 2, 'u666u'], [x, ey + 3, 'uuu']]);
      else if (k === 'glow') put(c, [[x, ey - 1, 'uuu'], [x, ey, 'L6L'], [x, ey + 1, 'L6L'], [x, ey + 2, 'YLY']]);
      else put(c, i ? [[x - 1, ey - 1, 'uuuu'], [x, ey, '600'], [x, ey + 1, '000'], [x + 1, ey + 2, '0B']] : [[x, ey - 1, 'uuuu'], [x, ey, '600'], [x, ey + 1, '000'], [x, ey + 2, 'B0']]);
    });
    put(c, [[ecx - 1, Math.round(hy) - 5, '666'], [ecx, Math.round(hy) - 4, '6']]);                              // brow blaze
  }
  if (o.thaw) { tint(c, { '6': 'T', F: 't', f: 'M', B: 'W', b: 'w', u: 'n' });
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (G.get(x, y) !== '.') c.set(x, y, G.get(x, y)); }   // blossoms stay bright
  if (o.fx) o.fx(c, { hx, hy, chest, hind, feet: footAbs });
  return c.grid();
}

// ------------------------------------------------------------------ fx bits
function puff(c, x, y, r) { const Pf = Ly(); ball(Pf, x, y, r, r * 0.85, ['f', 'F', '6']); stamp(c, Pf, 'B'); }
function shardFx(c, x, y, k = 0) { c.put(SHARD[k], x, y); }
// thorn roots bursting out of the floor in a row: sharp spikes, frost at the tips
function roots(c, x0, x1, y, big) { const R = Ly(); for (let x = x0; x <= x1; x += 5) { const h = (big ? 8 : 4) + Math.round(rnd(x, y, 3) * 5), lean = rnd(x, y, 4) < 0.5 ? -1 : 1;
    for (let i = 0; i < h; i++) { const t = i / h, xx = x + Math.round(lean * i * 0.25), w = t < 0.45 ? 2 : 1; for (let k = 0; k < w; k++) R.set(xx + k, y - i, t > 0.75 ? 'F' : k === 0 ? 'M' : 'w'); } }
  stamp(c, R, 'n'); }

// ------------------------------------------------------------------ frames
const idle = [stag({}), stag({ dy: 1, head: [0, 0], tail: 1, sway: 1 })];
const move = [0, 1, 2, 3].map(i => stag({ legs: i, dy: i % 2 ? 0 : -1, head: [0, i % 2], tail: i % 2 ? 1 : 0, sway: i }));
// tell1: rears, forehooves high. Frame 2 the hooves flash.
const tell1 = f => stag({ rear: 6 + f, dy: 2, legs: 'rear', head: [-1, 5 + f], eye: 'wide', ant: -0.08, sp: 0.95, tail: 3, fx: (c, a) => { if (f) { star(c, a.feet[0][0], a.feet[0][1] + 1); star(c, a.feet[1][0], a.feet[1][1] + 1); put(c, [[4, 40, 'L'], [59, 36, 'L'], [30, 61, 'L']]); } else put(c, [[a.feet[0][0], a.feet[0][1] + 2, 'L'], [a.feet[1][0], a.feet[1][1] + 2, 'L']]); } });
// atk1: stamps down; roots and frost burst from the floor in front
const atk1 = f => stag({ dy: 2, legs: 'stomp', head: [0, 3], eye: 'stern', tail: -1, fx: c => { roots(c, f ? 4 : 14, f ? 60 : 50, 62, f); put(c, f ? [[2, 56, '6'], [61, 55, '6'], [10, 52, 'F'], [54, 51, 'F']] : [[12, 57, '6'], [50, 58, '6']]); if (!f) { star(c, 22, 60); star(c, 40, 60); } } });
// tell2: head thrown back, seedpods swelling in the antlers
const tell2 = f => stag({ dy: 2, head: [0, -1], eye: 'wide', pods: 2 + f, ant: 0, sp: 1.02, jingle: f, tail: 2, fx: c => { if (f) { star(c, 6, 8); star(c, 57, 9); star(c, 30, 1, 'Y'); } else put(c, [[8, 10, 'L'], [55, 11, 'L']]); } });
// atk2: head whipped forward and down; the pods fly up and out
const atk2 = f => stag({ dy: 1, head: [0, 6 + f], earDown: 1, eye: 'stern', sp: 1.06, ant: 0, legs: 'brace', tail: 0, fx: c => { const P1 = POD(true, false); const pts = f ? [[2, 2], [30, 0], [57, 4]] : [[8, 8], [30, 4], [52, 9]]; pts.forEach(([x, y]) => c.put(P1, x, y));
    put(c, f ? [[5, 9, 'l'], [7, 12, 'l'], [32, 7, 'l'], [56, 11, 'l'], [54, 14, 'l']] : [[11, 15, 'l'], [32, 11, 'l'], [51, 16, 'l']]); } });
// tell3: head low to the left, antlers cocked back for the sweep
const tell3 = f => stag({ dx: 3, dy: 1, head: [-8, 8], turn: -2, ant: -0.45, legs: 'brace', eye: 'stern', tail: 2, tailDx: -2, fx: c => { if (f) { star(c, 3, 22); star(c, 12, 10); put(c, [[1, 30, 'L'], [20, 6, 'L'], [6, 14, 'L']]); } else put(c, [[4, 20, 'L'], [13, 9, 'L']]); } });
// atk3: head swung hard across to the right, a wide crescent of frost and glass in its wake
function sweepArc(c, f) { const S = Ly(), a0 = Math.PI * 0.92, a1 = Math.PI * (f ? 0.06 : 0.42);
  for (let i = 0; i <= 120; i++) { const t = i / 120, a = a0 + (a1 - a0) * t, th = 1.6 + 3.4 * Math.sin(Math.min(1, t * 1.15) * Math.PI) * (0.4 + 0.6 * t), cx = 31 + Math.cos(a) * 30, cy = 47 + Math.sin(a) * 15;
    for (let k = 0; k < th; k++) S.set(Math.round(cx - Math.cos(a) * k), Math.round(cy - Math.sin(a) * k * 0.7), k === 0 ? '6' : k < 2 ? 'F' : 'f'); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (S.get(x, y) !== '.') c.set(x, y, S.get(x, y)); }
const atk3 = f => stag({ dx: -5, dy: 1, head: [6 + f, 9], turn: 2, ant: 0.4, legs: 'brace', eye: 'stern', tail: -1, fx: c => {
    sweepArc(c, f); shardFx(c, f ? 57 : 46, f ? 46 : 57, 1); shardFx(c, 3, 46, 2); if (f) { shardFx(c, 50, 58, 2); put(c, [[1, 56, '6'], [61, 55, '6'], [10, 62, 'F']]); } } });
const hurt = stag({ dx: -1, dy: 2, head: [-2, 0], turn: -1, earDown: 1, ant: -0.2, eye: 'shut', mouth: 'open', jingle: 1, legs: 'brace', tail: 3, fx: c => { star(c, 8, 26); star(c, 56, 22, 'Y'); shardFx(c, 3, 8, 1); shardFx(c, 58, 12, 2); put(c, [[50, 4, '6'], [12, 2, '6']]); } });
// phase: rears and bellows; frost bursts off the coat and glass shakes loose from the dome
const phase = f => stag({ rear: 6 + f * 2, dy: 2, legs: 'rear', head: [0, 5 + f * 2], eye: 'glow', mouth: 'open', sp: 1.0, jingle: f, tail: 4, fx: c => {
    puff(c, 8, 44 - f * 3, 3 + f); puff(c, 56, 46 - f * 3, 3 + f); puff(c, 14, 54, 2 + f); puff(c, 50, 56, 2 + f);
    shardFx(c, f ? 2 : 6, f ? 20 : 14, 0); shardFx(c, f ? 58 : 54, f ? 26 : 20, 0); shardFx(c, 20, f ? 0 : 1, 1); shardFx(c, 44, f ? 1 : 0, 2);
    if (f) { star(c, 30, 2); star(c, 4, 34); star(c, 60, 38); put(c, [[10, 30, '6'], [53, 32, '6']]); } } });
// dead: thawed. Lying down, warm fawn coat, antlers in blossom, a slow blink
const dead = f => stag({ thaw: true, dy: 11, legs: 'fold', head: [f ? -1 : -1, f ? 4 : 3], turn: -1, ant: -0.06, eye: f ? 'blink' : 'happy', tail: -6, tailDx: 1, fx: c => { put(c, f ? [[6, 52, 'q'], [58, 50, 'q'], [14, 60, 'qC'], [50, 61, 'q']] : [[5, 50, 'q'], [59, 52, 'q'], [12, 60, 'q'], [51, 61, 'qC']]); } });

export const BOSS = {
  tanglecrown: prop(64, 64, 32, 58, null, {
    idle: anim(480, idle),
    move: anim(150, move),
    tell1: anim(120, [tell1(0), tell1(1)]),
    atk1: anim(100, [atk1(0), atk1(1)], { loop: false }),
    tell2: anim(130, [tell2(0), tell2(1)]),
    atk2: anim(100, [atk2(0), atk2(1)], { loop: false }),
    tell3: anim(120, [tell3(0), tell3(1)]),
    atk3: anim(90, [atk3(0), atk3(1)], { loop: false }),
    hurt: anim(0, [hurt]),
    phase: anim(220, [phase(0), phase(1)]),
    dead: anim(900, [dead(0), dead(1)]),
  }),
};
