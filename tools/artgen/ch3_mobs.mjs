// Chapter 3 Rimed (enemies). Drawn facing RIGHT. Anims: move, tell, atk, hurt.
// Read at a glance:  blotling (16x16, anchor 8,14) = tipped inkwell scuttling on pen nibs, one round label eye, ink jagging out behind
//                    quillback (24x24, anchor 12,20) = grey fish hovering, a fan of white quills down its back
//                    waxward (24x24, anchor 12,20) = red wax blob behind a big brass seal held out in FRONT (the facing side); soft back.
import { Cv, P, PW, ell, ball, stamp, anim, rnd, mod, prop, put, seg, limb, rime, star, L, putRot } from './c23lib.mjs';

// =================================================================== BLOTLING (swarm)
// A tipped-over inkwell: square slate glass lying on its side, brass collar pointing BACK (left) with ink jagging out of it,
// a round paper label for its one eye, and three thin steel pen nibs for legs.
const WELL = PW(10, `
  .00000000.
  0FF5433320
  0422222320
  0322222210
  0322222210
  0322222210
  0222222110
  0222211110
  .00000000.`);
const COLLAR = PW(3, `
  .00
  0YY
  0Ly
  0yz
  .00`);
const LABEL = {
  n:    PW(5, '.TTT.\nTT00T\nTT60T\nTT00T\n.tTT.'),
  wide: PW(5, '.TTT.\nT666T\nT606T\nT666T\n.tTT.'),
  mad:  PW(5, '.000.\nT000T\nTT60T\nTT00T\n.tTT.'),
  shut: PW(5, '.TTT.\nT0T0T\nTT0TT\nT0T0T\n.tTT.'),
};
const NIB = PW(2, '45\n36\n.1'), NIB_LONG = PW(2, '34\n45\n36\n.1');
// the splash: spikes [dx, dy, len] thrown back from the collar; '.' gaps between spikes keep the edge ragged
const SPLASH = [
  [[0, -2, 3], [0, -1, 1], [0, 0, 4], [0, 1, 2], [0, 2, 3], [0, 4, 1]],
  [[0, -3, 1], [0, -2, 2], [0, -1, 4], [0, 0, 2], [0, 1, 4], [0, 2, 1], [0, 3, 3]],
  [[0, -3, 2], [0, -1, 3], [0, 0, 1], [0, 1, 3], [0, 2, 4], [0, 3, 1]],
];
// o: x, y (body corner), legs [[dx, up], ...], long (rearing), splash (0..2), eye, marks
function well(o = {}) {
  const c = L(16, 16), x = o.x ?? 6, y = o.y ?? 3;
  for (const [dx, dy, n] of SPLASH[o.splash || 0]) for (let i = 0; i < n + (o.gush || 0); i++) c.set(x - 3 - i + dx, y + 4 + dy + Math.sign(dy) * (i >> 1), i === 0 ? 'b' : i === 1 ? 'U' : 'u');
  (o.legs || [[0, 0], [3, 0], [6, 0]]).forEach(([dx, up]) => c.put(o.long ? NIB_LONG : NIB, x + 1 + dx, y + 9 - up));
  c.put(COLLAR, x - 2, y + 2); c.put(WELL, x, y); c.put(LABEL[o.eye || 'n'], x + 2, y + 2);
  if (o.flash) put(c, [[x + 1, y + 1, 'LLL']]);
  if (o.marks) put(c, o.marks);
  return c.grid();
}
const blotling = prop(16, 16, 8, 14, null, {
  // scuttle: the outer nibs and the middle nib step in turn
  move: anim(110, [
    well({ legs: [[-1, 0], [3, 1], [6, 0]], splash: 0 }),
    well({ y: 2, legs: [[0, 0], [3, 0], [5, 0]], splash: 1 }),
    well({ legs: [[0, 1], [3, 0], [6, 1]], splash: 2 }),
    well({ y: 2, legs: [[0, 0], [2, 0], [6, 0]], splash: 1 }),
  ]),
  // rears up on its nibs, eye wide; second frame the glass flashes
  tell: anim(100, [
    well({ x: 5, y: 1, long: true, eye: 'wide', splash: 1 }),
    well({ x: 5, y: 1, long: true, eye: 'wide', splash: 2, flash: true, marks: [[15, 1, 'L'], [15, 5, 'L'], [2, 0, 'L'], [15, 12, 'L']] }),
  ]),
  // jabs to the right, ink gushing out behind
  atk: anim(80, [
    well({ x: 6, y: 4, legs: [[-1, 1], [2, 1], [7, 1]], eye: 'mad', splash: 1, gush: 1 }),
    well({ x: 6, y: 4, legs: [[-2, 1], [2, 1], [7, 1]], eye: 'mad', splash: 2, gush: 2, marks: [[1, 2, 'b'], [0, 12, 'u'], [3, 13, 'b']] }),
  ], { loop: false }),
  hurt: anim(0, [well({ x: 5, y: 5, legs: [[-2, 1], [3, 1], [7, 1]], eye: 'shut', splash: 1, marks: [[12, 2, 'b'], [14, 3, 'u'], [3, 3, 'u'], [8, 1, '6'], [1, 14, 'b']] })]),
});

// =================================================================== QUILLBACK (ranged: flings quills)
// a quill: white feather with an ink-dipped point, drawn from the root outward at an angle
function quill(Q, x, y, ang, len, tip) { const ux = Math.cos(ang), uy = Math.sin(ang);
  for (let i = 0; i <= len; i++) { const px = x + ux * i, py = y + uy * i; Q.set(px, py, i >= len - 1 ? tip : i < 2 ? '4' : '6'); if (i > 1 && i < len - 1) Q.set(px - uy * 1, py + ux * 1, '5'); } }
// o: bob, tilt (body pitched up, px), fan (quill spread 0..1.4), qlen, eye, tail (0/1), flash, shed (quills flying), marks
function fish(o = {}) {
  const c = L(24, 24), cx = 12.5 + (o.dx || 0), cy = 13 + (o.bob || 0), tilt = o.tilt || 0;
  // quills behind the body
  const Q = L(24, 24), n = 5, fan = o.fan ?? 0.8, ql = o.qlen ?? 6;
  if (!o.shed) for (let k = 0; k < n; k++) { const f = k / (n - 1), a = -Math.PI / 2 - 0.75 * fan + f * 1.5 * fan + (o.qang || 0), bx = cx - 5 + f * 9, by = cy - 4 + Math.abs(f - 0.5) * 2 - tilt * (f - 0.5) * 2; quill(Q, bx, by, a, ql + (k === 2 ? 1 : 0), o.flash ? 'L' : 'b'); }
  else for (let k = 0; k < 3; k++) quill(Q, 15 + k * 2, 5 + k * 5 + (o.shed > 1 ? 0 : 1), 0.12 * (k - 1), 6, 'b');
  stamp(c, Q, '1');
  // tail fin
  const T = L(24, 24), tw = o.tail ? 1 : 0;
  put(T, [[cx - 11, cy - 3 + tw + tilt, '34'], [cx - 11, cy - 2 + tw + tilt, '234'], [cx - 10, cy - 1 + tilt * 0.5, '23'], [cx - 10, cy + tilt * 0.5, '23'], [cx - 11, cy + 1 - tw + tilt * 0.5, '223'], [cx - 11, cy + 2 - tw + tilt * 0.5, '22']].map(([x, y, s]) => [Math.round(x), Math.round(y), s]));
  stamp(c, T, '1');
  // body
  const B = L(24, 24);
  ell(B, cx, cy, 7.2, 4.8, (x, y, nx, ny) => { const yy = ny + nx * tilt * -0.12; return yy > 0.45 ? '5' : yy < -0.55 ? '3' : nx > 0.75 ? '3' : '4'; });
  stamp(c, B, '1');
  // scales, belly, fins, rime along the back
  put(c, [[cx - 4, cy - 1, '3'], [cx - 2, cy, '3'], [cx - 5, cy + 1, '3'], [cx - 1, cy - 2, '3']].map(([x, y, s]) => [Math.round(x), Math.round(y), s]));
  const Fn = L(24, 24); put(Fn, [[cx - 1, cy + 3, '32'], [cx - 2, cy + 4, '32'], [cx - 3, cy + 5, '2']].map(([x, y, s]) => [Math.round(x), Math.round(y), s])); stamp(c, Fn, '1');
  put(c, [[cx - 5, cy - 5, 'F'], [cx - 3, cy - 5, 'fF'], [cx + 1, cy - 5, 'F'], [cx + 3, cy - 4, 'F']].map(([x, y, s]) => [Math.round(x), Math.round(y), s]));
  // face
  const ex = Math.round(cx) + 3, ey = Math.round(cy) - 2 - Math.round(tilt * 0.5), k = o.eye || 'n';
  if (k === 'wide') put(c, [[ex - 1, ey - 1, '1111'], [ex - 1, ey, '1666'], [ex - 1, ey + 1, '1606'], [ex - 1, ey + 2, '1666']]);
  else if (k === 'shut') put(c, [[ex, ey, '1'], [ex + 1, ey + 1, '11'], [ex, ey + 2, '1']]);
  else put(c, [[ex - 1, ey - 1, k === 'mad' ? '111' : '.11'], [ex, ey, '66'], [ex, ey + 1, '60']]);
  const mx = Math.round(cx) + 5, my = Math.round(cy) + 2 - Math.round(tilt * 0.5);
  put(c, o.mouth === 'o' ? [[mx, my - 1, '11'], [mx, my, '10']] : [[mx - 1, my, '11'], [mx + 1, my - 1, '1']]);
  if (o.marks) put(c, o.marks);
  return c.grid();
}
const quillback = prop(24, 24, 12, 20, null, {
  move: anim(150, [fish({ bob: 0, tail: 0 }), fish({ bob: -1, tail: 1, fan: 0.75 }), fish({ bob: 0, tail: 0, fan: 0.85 }), fish({ bob: 1, tail: 1, fan: 0.75 })]),
  // arches its back: every quill stands up long and fanned, eyes wide; second frame the tips flash
  tell: anim(110, [
    fish({ bob: 1, tilt: 1.5, fan: 1.25, qlen: 8, eye: 'wide', mouth: 'o', dx: -1 }),
    fish({ bob: 1, tilt: 2, fan: 1.35, qlen: 9, eye: 'wide', mouth: 'o', dx: -1, flash: true, marks: [[1, 1, 'L'], [22, 2, 'L'], [23, 9, 'L'], [12, 0, 'L']] }),
  ]),
  // the flick: body snaps flat, the quills are away to the right
  atk: anim(90, [
    fish({ bob: 0, tilt: -1, dx: -2, fan: 0.5, qlen: 5, qang: 0.9, eye: 'mad', mouth: 'o' }),
    fish({ bob: 0, tilt: -1.5, dx: -3, shed: 2, eye: 'mad', mouth: 'o', marks: [[13, 4, '5'], [14, 11, '5'], [16, 16, '5']] }),
  ], { loop: false }),
  hurt: anim(0, [fish({ bob: 2, tilt: 2, dx: -1, fan: 1.1, qlen: 4, eye: 'shut', mouth: 'o', tail: 1, marks: [[20, 3, '6'], [21, 5, '5'], [2, 4, '6'], [19, 17, '5']] })]),
});

// =================================================================== WAXWARD (shielded from the front)
// The shield is a great brass seal-matrix held out on the facing (right) side; the body behind it is soft red wax with a frozen wick.
// o: dx, dy, sx, sy (shield offset), stilt (shield tilt, radians), eye, flash, lean, marks
const SEAL = PW(9, `
  ..zzzzz..
  .zYLYYyz.
  zYLYYYyyz
  zLYzzzYyz
  zYYzYzyyz
  zYYzzzyyz
  zYYzYzyyz
  zYYzYzyyz
  zYYYYYyyz
  zYyYYyyzz
  zyYYyyyyz
  zyyyyyyzz
  .zyyyyzz.
  ..zzzzz..`);
function wax(o = {}) {
  const c = L(24, 24), dx = o.dx || 0, dy = o.dy || 0, cx = 8.5 + dx, cy = 13 + dy;
  // feet
  const Ft = L(24, 24); put(Ft, [[cx - 4 + (o.step === 1 ? -1 : 0), 19 - (o.step === 1 ? 1 : 0), 'xx'], [cx + 2 + (o.step === 2 ? 1 : 0), 19 - (o.step === 2 ? 1 : 0), 'xx']].map(([x, y, s]) => [Math.round(x), Math.round(y), s])); stamp(c, Ft, 'm');
  // body: a slumped blob of sealing wax, drips at the hem
  const B = L(24, 24);
  ell(B, cx, cy, 6.2 + (o.squash || 0), 6.4 - (o.squash || 0), (x, y, nx, ny) => { const d = nx * 0.6 + ny * 0.8; return d > 0.45 ? 'x' : d < -0.5 ? 'p' : 'X'; });
  put(B, [[cx - 5, cy + 6, 'x'], [cx - 1, cy + 6, 'Xx'], [cx + 3, cy + 6, 'x']].map(([x, y, s]) => [Math.round(x), Math.round(y), s]));
  stamp(c, B, 'm');
  // the soft spot on its back: a pale thumbprint dent (hit me here)
  put(c, [[cx - 6, cy - 1, 'p'], [cx - 6, cy, 'pP'], [cx - 6, cy + 1, 'p'], [cx - 5, cy + 2, 'P']].map(([x, y, s]) => [Math.round(x), Math.round(y), s]));
  // frozen wick on top
  const wx = Math.round(cx) - 1 + (o.lean || 0), wy = Math.round(cy - 7 + (o.squash || 0));
  put(c, [[wx, wy - 3, 'F'], [wx, wy - 2, 'fF'], [wx, wy - 1, 'Bf'], [wx, wy, '1']]);
  put(c, [[Math.round(cx) - 3, wy + 1, 'FF'], [Math.round(cx) + 1, wy + 1, 'F']]);
  // eyes, looking over the rim of the seal
  const ex = Math.round(cx) + (o.ex || 0), ey = Math.round(cy) - 2 + (o.ey || 0), k = o.eye || 'n';
  for (const x of [ex - 2, ex + 2]) {
    if (k === 'shut') put(c, [[x, ey, 'm'], [x + 1, ey + 1, 'm'], [x, ey + 2, 'm']]);
    else if (k === 'wide') put(c, [[x - 1, ey - 1, '666'], [x - 1, ey, '606'], [x - 1, ey + 1, '666']]);
    else put(c, [[x, ey - 1, k === 'mad' ? 'mm' : '..'], [x, ey, '60'], [x, ey + 1, '00']]);
  }
  // arm and the seal shield
  const sx = 13 + dx + (o.sx || 0), sy = 5 + dy + (o.sy || 0);
  const A = L(24, 24); seg(A, cx + 4, cy + 2, sx + 2, sy + 8, 2.4, 'x'); stamp(c, A, 'm');
  const S = L(24, 24);
  if (o.stilt) putRot(S, SEAL, Math.round(sx + 4), Math.round(sy + 7), o.stilt, 4, 7); else S.put(SEAL, Math.round(sx), Math.round(sy));
  if (o.flash) for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) { const k2 = S.get(x, y); if (k2 === 'Y') S.a[y][x] = 'L'; else if (k2 === 'y') S.a[y][x] = 'Y'; else if (k2 === 'L') S.a[y][x] = '6'; }
  for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) if (S.get(x, y) !== '.') c.set(x, y, S.get(x, y));
  put(c, [[Math.round(sx) + 2, Math.round(sy), 'FF'], [Math.round(sx) + 5, Math.round(sy), 'F']]);          // rime on the top of the seal
  if (o.marks) put(c, o.marks);
  return c.grid();
}
const waxward = prop(24, 24, 12, 20, null, {
  move: anim(160, [wax({ step: 0 }), wax({ step: 1, dy: -1, sy: 1 }), wax({ step: 0 }), wax({ step: 2, dy: -1, sy: 1 })]),
  // winds up: leans back, the seal hauled up and back over its head, eyes wide; second frame the brass flashes
  tell: anim(110, [
    wax({ dx: -1, sx: -3, sy: -4, stilt: -0.5, eye: 'wide', lean: -1 }),
    wax({ dx: -2, sx: -3, sy: -5, stilt: -0.7, eye: 'wide', lean: -1, flash: true, marks: [[20, 1, 'L'], [22, 6, 'L'], [3, 2, 'L'], [16, 0, 'L']] }),
  ]),
  // the bash: seal punched out ahead, body stretched after it
  atk: anim(90, [
    wax({ dx: 1, sx: 1, sy: 1, eye: 'mad', squash: 0.6 }),
    wax({ dx: 2, sx: 0, sy: 1, eye: 'mad', squash: 1, marks: [[23, 4, 'L'], [23, 18, 'L'], [0, 11, 'p'], [1, 15, 'p']] }),
  ], { loop: false }),
  hurt: anim(0, [wax({ dx: 1, dy: 1, sx: 1, sy: 2, stilt: 0.5, eye: 'shut', squash: 1, lean: 1, marks: [[1, 5, '6'], [2, 7, 'p'], [4, 2, 'p'], [19, 2, '6']] })]),
});

export const MOBS = { blotling, quillback, waxward };
