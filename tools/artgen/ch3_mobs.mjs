// Chapter 3 Rimed (enemies). Drawn facing RIGHT. Anims: move, tell, atk, hurt.
// Read at a glance:  blotling (16x16, anchor 8,14) = small glossy ink drop with big eyes, always in a gang
//                    quillback (24x24, anchor 12,20) = grey fish hovering, a fan of white quills down its back
//                    waxward (24x24, anchor 12,20) = red wax blob behind a big brass seal held out in FRONT (the facing side); soft back.
import { Cv, P, PW, ell, ball, stamp, anim, rnd, mod, prop, put, seg, limb, rime, star, L, putRot } from './c23lib.mjs';

// =================================================================== BLOTLING (swarm)
// o: cx, cy, rx, ry, eye (n, wide, shut, mad), drip (top curl offset), marks
function blot(o = {}) {
  const c = L(16, 16), B = L(16, 16), cx = o.cx ?? 7.5, cy = o.cy ?? 9.5, rx = o.rx ?? 4.6, ry = o.ry ?? 4;
  ball(B, cx, cy, rx, ry, ['U', 'b', 'B']);
  // the drop's tail curling off the top
  const tx = Math.round(cx - 1 + (o.drip || 0)), ty = Math.round(cy - ry);
  if (o.tail !== false) put(B, [[tx, ty - 1, 'bB'], [tx + (o.drip || 0 ? 1 : 0), ty - 2, 'b']]);
  // feet: two drips
  if (o.feet !== false) put(B, [[Math.round(cx - 3), Math.round(cy + ry), 'U'], [Math.round(cx + 2), Math.round(cy + ry), 'U']]);
  stamp(c, B, 'u');
  put(c, [[Math.round(cx - rx * 0.5), Math.round(cy - ry * 0.6), 'F'], [Math.round(cx - rx * 0.5) + 1, Math.round(cy - ry * 0.6) - (ry > 3 ? 0 : 0), 'f']]);   // rimed glint
  const ex = Math.round(cx) - 1 + (o.ex || 0), ey = Math.round(cy) - 1 + (o.ey || 0), k = o.eye || 'n';
  for (const x of [ex, ex + 3]) {
    if (k === 'shut') put(c, [[x, ey, 'u'], [x + 1, ey + 1, 'u']]);
    else if (k === 'wide') put(c, [[x, ey - 1, '66'], [x, ey, '60'], [x, ey + 1, '66']]);
    else if (k === 'mad') put(c, [[x, ey, x === ex ? 'u6' : '6u'].slice(0, 3), [x, ey + 1, '60']]);
    else put(c, [[x, ey, '66'], [x, ey + 1, '60']]);
  }
  if (o.mouth) put(c, [[ex + 2, ey + 3, 'uu']]);
  if (o.marks) put(c, o.marks);
  return c.grid();
}
const blotling = prop(16, 16, 8, 14, null, {
  move: anim(110, [
    blot({}),
    blot({ cy: 10.5, rx: 5.4, ry: 3.2, drip: 1 }),
    blot({ cy: 7.5, rx: 4, ry: 4.6, feet: false, marks: [[4, 13, 'U'], [10, 14, 'U']] }),
    blot({ cy: 8.5, rx: 4.4, ry: 4.2, drip: -1, feet: false }),
  ]),
  // stretches up thin, eyes wide; second frame the tip flashes
  tell: anim(100, [
    blot({ cy: 8, rx: 3.6, ry: 5.4, eye: 'wide', ey: -1 }),
    blot({ cy: 7.5, rx: 3.4, ry: 5.8, eye: 'wide', ey: -1, marks: [[6, 0, 'L'], [7, 0, 'L'], [2, 2, 'L'], [13, 3, 'L'], [14, 9, 'L']] }),
  ]),
  // splat-lunge to the right, droplets flying
  atk: anim(80, [
    blot({ cx: 9, cy: 10, rx: 5.6, ry: 3.4, eye: 'mad', mouth: true, tail: false, marks: [[1, 8, 'b'], [0, 11, 'U'], [2, 12, 'b']] }),
    blot({ cx: 9.5, cy: 10.5, rx: 6, ry: 3, eye: 'mad', mouth: true, tail: false, marks: [[0, 9, 'U'], [1, 12, 'b'], [15, 6, 'b'], [15, 13, 'U']] }),
  ], { loop: false }),
  hurt: anim(0, [blot({ cx: 7, cy: 11, rx: 6, ry: 2.6, eye: 'shut', tail: false, feet: false, marks: [[13, 5, 'b'], [14, 7, 'B'], [2, 5, 'U'], [12, 3, '6']] })]),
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
