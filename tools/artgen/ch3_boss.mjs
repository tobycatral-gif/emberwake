// FOOLSCAP, Bellkeeper of the Fourth Bell: an octopus clerk in a green eyeshade, a pen in every arm.
// 64x64 cell, feet anchor (32,58). Faces the camera. Rimed (slate grey, frost on the dome, ink-stained arm tips) while fighting;
// the `dead` pose is thawed: warm coral, visor pushed up, pens dropped, a slow blink.
// Anims: idle, move, tell1/atk1 (Quill Fan: five pens fanned overhead, then flung), tell2/atk2 (Ink Pools: inkwell hoisted, then tipped out),
//        tell3/atk3 (Stamp Slam: the great stamp raised, then brought down), hurt, phase, dead.
import { Cv, P, PW, ell, ball, stamp, anim, flipH, recolor, rnd, mod, prop, put, seg, limb, bez, bevel, rime, star, tint, putRot } from './c23lib.mjs';
const W = 64, H = 64, GY = 57;
const Ly = () => new Cv(W, H);
const skin = (nx, ny) => { const d = nx * 0.55 + ny * 0.8; return d > 0.6 ? '2' : d > 0.2 ? '3' : d < -0.5 ? '5' : '4'; };

// ---- pens. A quill: white vane behind the grip, brass ferrule and a dark nib ahead of it. A dip pen: wooden holder, brass, nib.
function pen(c, x, y, ang, kind = 'quill', o = {}) {
  const Pn = Ly(), ux = Math.cos(ang), uy = Math.sin(ang);
  for (let i = -6; i <= 7; i++) { const px = x + ux * i, py = y + uy * i;
    if (kind === 'quill') { if (i < 0) { Pn.set(px, py, '6'); Pn.set(px - uy, py + ux, i < -4 ? '5' : '6'); if (i > -5 && i < -1) Pn.set(px + uy, py - ux, '5'); } else Pn.set(px, py, i < 3 ? 'T' : i < 5 ? 'Y' : (o.flash ? 'L' : 'u')); }
    else { if (i < -1) Pn.set(px, py, i < -4 ? 'R' : 'r'); else Pn.set(px, py, i < 3 ? 'M' : i < 5 ? 'Y' : (o.flash ? 'L' : 'u')); if (i === -6) Pn.set(px - uy, py + ux, 'R'); } }
  stamp(c, Pn, '1');
  return [x + ux * 8, y + uy * 8];
}
// ---- one arm: root -> ctrl -> tip. Lit along its upper edge, shaded below, ink-stained at the tip, a pen (or nothing) held near the end.
function arm(c, a, o = {}) {
  const A = Ly();
  limb(A, a.root, a.ctrl, a.tip, 5.2, 2.6, (x, y, t) => (t > 0.86 ? 'U' : '4'));
  bevel(A, '4', '5', '3');
  // suckers along the underside
  for (let i = 2; i < 9; i++) { const [px, py] = bez(a.root, a.ctrl, a.tip, i / 10), q = bez(a.root, a.ctrl, a.tip, i / 10 + 0.02), nx = -(q[1] - py), ny = q[0] - px, n = Math.hypot(nx, ny) || 1, s = (ny / n > 0 ? 1 : -1); const sx = Math.round(px + nx / n * s * 1.2), sy = Math.round(py + ny / n * s * 1.2); if (A.get(sx, sy) !== '.' && i % 2 === 0) A.set(sx, sy, 'f'); }
  // curl at the tip
  if (a.curl) { const d = a.curl; put(A, [[a.tip[0] + d, a.tip[1] - 1, 'U'], [a.tip[0] + d * 2, a.tip[1] - 2, 'U'], [a.tip[0] + d, a.tip[1] - 3, 'U']].map(([x, y, s]) => [Math.round(x), Math.round(y), s])); }
  if (o.thaw) tint(A, { U: 'o', f: 'p' });
  stamp(c, A, '1', { soft: '2' });
  if (a.pen) { const pa = a.ang ?? Math.atan2(a.tip[1] - a.ctrl[1], a.tip[0] - a.ctrl[0]); pen(c, a.tip[0], a.tip[1], pa, a.pen, { flash: o.flash }); }
}
// default (idle) arm set: [root, ctrl, tip, pen, angle]. Index 0-3 left (top to bottom), 4-7 right (top to bottom).
function arms(bx, by, o = {}) {
  const s = o.sway || 0, up = o.raise || 0;
  const Lside = [
    { root: [bx - 9, by], ctrl: [bx - 24, by - 2], tip: [bx - 22 + s, by - 21 - up], pen: 'quill', ang: -1.9 },
    { root: [bx - 10, by + 1], ctrl: [bx - 22, by + 6], tip: [bx - 26, by - 6 + s], pen: 'dip', ang: -2.6 },
    { root: [bx - 8, by + 3], ctrl: [bx - 14, by + 16], tip: [bx - 25 - s, by + 11], pen: 'quill', ang: 2.7 },
    { root: [bx - 4, by + 4], ctrl: [bx - 5, by + 15], tip: [bx - 14, by + 17 + (o.step === 0 ? -2 : 0)], pen: 'dip', ang: 2.3 },
  ];
  const R = Lside.map((a, i) => ({ root: [2 * bx - a.root[0], a.root[1]], ctrl: [2 * bx - a.ctrl[0], a.ctrl[1]], tip: [2 * bx - a.tip[0] + (i === 0 ? -2 * s : i === 2 ? -2 * s : 0), a.tip[1] + (i === 3 ? (o.step === 0 ? 2 : 0) + (o.step === 1 ? -2 : 0) : 0)], pen: i % 2 ? 'quill' : 'dip', ang: Math.PI - a.ang }));
  return [...Lside, ...R];
}

/** pose composer.
 *  o.dy: body drop.  o.squash: head squashed (px).  o.tilt: head lean (px sideways at the top).  o.arms: override list (see arms()).
 *  o.eye: stern | wide | shut | happy | blink | glow.  o.visor: 0 normal, 1 pulled down, -1 pushed up.  o.cheeks.  o.thaw.  o.fx(c, anchors). */
function clerk(o = {}) {
  const c = Ly(), bx = 32 + (o.dx || 0), dy = o.dy || 0, hy = 23 + dy + (o.squash || 0) * 0.5, by = 38 + dy, tilt = o.tilt || 0;
  const al = o.arms || arms(bx, by, o), back = o.back || [0, 1, 4, 5], front = [0, 1, 2, 3, 4, 5, 6, 7].filter(i => !back.includes(i));
  for (const i of back) if (al[i]) arm(c, al[i], o);
  // ---- body sack and collar
  const B = Ly(); ell(B, bx, by, 11, 6, (x, y, nx, ny) => skin(nx, ny)); stamp(c, B, '1', { soft: '2' });
  // ---- the dome
  const Hd = Ly(); ell(Hd, bx + tilt * 0.5, hy, 15 + (o.squash || 0) * 0.6 + (o.puff || 0), 14 - (o.squash || 0), (x, y, nx, ny) => skin(nx, ny * 0.9));
  // freckles and frost cap
  put(Hd, [[bx - 9 + tilt, hy - 6, '3'], [bx - 7 + tilt, hy - 9, '3'], [bx + 8 + tilt, hy - 8, '3'], [bx + 5 + tilt, hy - 11, '4']].map(([x, y, s]) => [Math.round(x), Math.round(y), s]));
  if (!o.thaw) { rime(Hd, 0.8, 5); put(Hd, [[bx - 6 + tilt, hy - 11, 'FF6'], [bx - 8 + tilt, hy - 9, 'F6'], [bx - 3 + tilt, hy - 12, 'F']].map(([x, y, s]) => [Math.round(x), Math.round(y), s])); }
  stamp(c, Hd, '1', { soft: '2' });
  // ---- collar and tie (a proper clerk)
  put(c, [[bx - 6, by - 4, '66665'], [bx - 5, by - 3, '665'], [bx + 2, by - 4, '66665'], [bx + 3, by - 3, '665'], [bx - 1, by - 4, 'UbU'], [bx - 1, by - 3, 'UUu'], [bx, by - 2, 'U'], [bx - 1, by - 1, 'UbU'], [bx - 1, by, 'uUu']].map(([x, y, s]) => [Math.round(x), Math.round(y), s]));
  // ---- face: wide-set eyes with an octopus's flat pupils, heavy lids for the stern look
  const ey = Math.round(hy + 5), k = o.eye || 'stern', fx = Math.round(bx + tilt * 0.3);
  for (const [i, ex] of [[0, fx - 11], [1, fx + 4]]) {
    if (k === 'shut') put(c, i ? [[ex + 1, ey, '11'], [ex + 3, ey + 1, '11'], [ex + 5, ey + 2, '1'], [ex + 3, ey + 3, '11'], [ex + 1, ey + 4, '11']] : [[ex + 4, ey, '11'], [ex + 2, ey + 1, '11'], [ex + 1, ey + 2, '1'], [ex + 2, ey + 3, '11'], [ex + 4, ey + 4, '11']]);
    else if (k === 'happy') put(c, [[ex + 1, ey + 1, '11111'], [ex, ey + 2, '1.....1']]);
    else if (k === 'blink') put(c, [[ex, ey + 2, '1111111']]);
    else { put(c, [[ex + 1, ey - 1, '11111'], [ex, ey, '1666661'], [ex, ey + 1, '1666661'], [ex, ey + 2, '1666661'], [ex, ey + 3, '1655561'], [ex + 1, ey + 4, '11111']]);
      if (k === 'glow') put(c, [[ex + 1, ey, 'LLLLL'], [ex + 1, ey + 1, 'L666L'], [ex + 1, ey + 2, 'LLLLL'], [ex + 1, ey + 3, 'YYYYY']]);
      else if (k === 'wide') put(c, [[ex + 2, ey + 1, '000'], [ex + 2, ey + 2, '000']]);
      else { put(c, [[ex + 2, ey + 1, '0000'], [ex + 2, ey + 2, '0000']]); c.set(ex + 2, ey + 1, '6'); put(c, i ? [[ex, ey, '11111']] : [[ex + 2, ey, '11111']]); } }
  }
  if (o.cheeks) put(c, [[fx - 13, ey + 5, 'pp'], [fx + 12, ey + 5, 'pp']]);
  const my = ey + 6;
  if (o.mouth === 'o') put(c, [[fx - 1, my - 1, '111'], [fx - 2, my, '10001'], [fx - 2, my + 1, '10001'], [fx - 1, my + 2, '111']]);
  else if (o.mouth === 'smile') put(c, [[fx - 3, my - 1, '1'], [fx - 2, my, '11111'], [fx + 3, my - 1, '1']]);
  else put(c, [[fx - 2, my, '11111'], [fx - 3, my + 1, '1'], [fx + 3, my + 1, '1']]);
  // ---- the green eyeshade: a band round the brow and a translucent peak out over the eyes
  { const V = Ly(), vy = Math.round(hy - 3 + (o.visor > 0 ? 6 : o.visor < 0 ? -6 : 0)), vt = (o.visor < 0 ? tilt + 3 : tilt), hw = 15 + (o.squash || 0) * 0.6;
    for (let x = -hw; x <= hw; x++) { const u = x / hw, yy = vy - Math.round((1 - u * u) * 2) + Math.round(u * vt * 0.5); V.set(Math.round(bx + x), yy, u < -0.3 ? 'K' : 'g'); V.set(Math.round(bx + x), yy + 1, 'g'); }
    if (o.visor >= 0 || o.visor === undefined) for (let j = 0; j < 5; j++) { const w2 = 13 - j * 1.6; for (let x = -w2; x <= w2; x++) { const u = x / w2; V.set(Math.round(bx + x + vt * 0.3), vy + j, j === 4 ? 'g' : u < -0.55 ? 'G' : (Math.abs(x + 5 + j) < 1) ? 'l' : u > 0.6 ? 'g' : 'K'); } }
    else for (let j = 0; j < 4; j++) { const w2 = 12 - j * 2; for (let x = -w2; x <= w2; x++) V.set(Math.round(bx + x + vt), vy - 1 - j, j === 3 ? 'G' : x < -w2 * 0.4 ? 'G' : 'K'); }
    stamp(c, V, 'v');
    if (o.visor > 0 && k === 'glow') for (const ex of [fx - 9, fx + 5]) put(c, [[ex, vy + 1, 'lLLLl'], [ex, vy + 2, 'L666L'], [ex + 1, vy + 3, 'lLl']]); }   // eyes burning through the shade
  for (const i of front) if (al[i]) arm(c, al[i], o);
  if (o.thaw) tint(c, { '1': 'n', '2': 'r', '3': 'R', '4': 'o', '5': 'S', F: 'S', f: 'p' });
  if (o.fx) o.fx(c, { bx, by, hy, arms: al });
  return c.grid();
}

// ------------------------------------------------------------------ fx bits
function inkBlob(c, x, y, r) { const B = Ly(); ball(B, x, y, r, r * 0.9, ['u', 'U', 'b']); stamp(c, B, 'u'); c.set(Math.round(x - r * 0.4), Math.round(y - r * 0.4), 'B'); }
function inkwellPart(c, x, y, tip) { const I = Ly(); const part = P(`
    ...yYYYy....
    ...zyyyz....
    ..UUbbbUUU..
    .UUbBBbUUUu.
    UUbBbbUUUUuu
    UUbbUUUUUUuu
    UUbUUUUUUuuu
    UUUUUUUUuuuu
    .UUUUUUuuuu.
    ..UUuuuuuu..`); if (tip) putRot(I, part, x, y, tip, 6, 5); else I.put(part, x - 6, y - 5); stamp(c, I, 'u'); }
const STAMP = P(`
    .....nnnnn.....
    ....nMMWWwn....
    ....nMWWWwn....
    .....nMWwn.....
    .....nMWwn.....
    .....nMWwn.....
    zzzzzzzzzzzzzzz
    zLYYYYYYYYYyyyz
    zYYzzzzzzzzyyyz
    zYYyyyyyyyyyyzz
    zYyyyyyyyyyyzzz
    zzzzzzzzzzzzzzz
    mXXXXXXXXXXXXxm
    .mmmmmmmmmmmmm.`);

// ------------------------------------------------------------------ frames
const idle = [clerk({}), clerk({ dy: 1, sway: 1 })];
const move = [0, 1, 2, 3].map(i => clerk({ step: i % 2, dy: i % 2 ? 0 : -1, sway: [0, 1, 0, -1][i], tilt: [0, 1, 0, -1][i] }));
// tell1: five pens fanned out above the dome. Frame 2 the nibs flash.
const fanArms = (bx, by, f, flung) => { const a = arms(bx, by, {});
  const tips = [[-27, -22], [-15, -31], [0, -34], [15, -31], [27, -22]], idx = [1, 0, 2, 4, 5];
  idx.forEach((ai, k) => { const [tx, ty] = tips[k], side = tx < 0 ? -1 : tx > 0 ? 1 : (k % 2 ? 1 : -1), A = a[ai];
    if (!flung) { A.tip = [bx + tx, by + ty - f]; A.ctrl = [bx + tx * 1.15 + (tx === 0 ? -22 : side * 4), by - 6]; A.ang = Math.atan2(ty, tx * 0.8); if (tx === 0) { A.root = [bx - 9, by]; } }
    else { A.tip = [bx + tx * 0.95, by + 16 + Math.abs(tx) * -0.25 + f]; A.ctrl = [bx + tx * 1.2 + (tx === 0 ? -16 : 0), by + 2]; A.pen = null; A.curl = side; if (tx === 0) { A.root = [bx - 4, by + 4]; A.tip = [bx - 2, by + 19]; A.ctrl = [bx - 10, by + 12]; } } });
  return a; };
const tell1 = f => clerk({ dy: 1, eye: 'wide', arms: fanArms(32, 39, f, false), back: [0, 1, 2, 4, 5], flash: f, fx: c => { if (f) { star(c, 4, 6); star(c, 16, 1, 'Y'); star(c, 47, 1, 'Y'); star(c, 59, 6); } else put(c, [[5, 7, 'L'], [58, 7, 'L'], [31, 0, 'L']]); } });
// atk1: the five arms whipped down and forward, pens gone; five quills streak away toward the player
const atk1 = f => clerk({ dy: 2, squash: 1, eye: 'stern', arms: fanArms(32, 40, f, true), back: [], fx: c => {
    [[-1.15, 30], [-0.55, 26], [0, 24], [0.55, 26], [1.15, 30]].forEach(([a, r], k) => { const ang = Math.PI / 2 + a, d = r + f * 3, x = 32 + Math.cos(ang) * d * 1.0, y = 36 + Math.sin(ang) * d * 0.72; if (y < 62) pen(c, x, Math.min(60, y), ang, 'quill', {}); });
    put(c, f ? [[10, 50, '6'], [53, 50, '6'], [31, 52, '6']] : [[14, 46, '6'], [49, 46, '6']]); } });
// tell2: the big inkwell hoisted overhead in two arms, ink slopping over; cheeks puffed
const wellArms = (bx, by, f, tipped) => { const a = arms(bx, by, {});
  a[0].tip = [bx - 8 + (tipped ? 4 : 0), by - 33 + (tipped ? 6 : -f)]; a[0].ctrl = [bx - 27, by - 16]; a[0].pen = null; a[0].curl = 1;
  a[4].tip = [bx + 8 + (tipped ? 6 : 0), by - 33 + (tipped ? 9 : -f)]; a[4].ctrl = [bx + 27, by - 16]; a[4].pen = null; a[4].curl = -1;
  return a; };
const tell2 = f => clerk({ dy: 5, squash: 2, eye: 'wide', cheeks: true, puff: f, arms: wellArms(32, 43, f, false), back: [0, 1, 4, 5], fx: (c, an) => { inkwellPart(c, 32, 7 - f, 0); inkBlob(c, 22 - f, 12 + f * 2, 1.6); inkBlob(c, 43 + f, 13 + f, 1.4); if (f) { star(c, 20, 3); star(c, 45, 4, 'Y'); } } });
// atk2: tipped out: a spray of ink blobs arcing up and away
const atk2 = f => clerk({ dy: 5, squash: 3, eye: 'stern', mouth: 'o', arms: wellArms(32, 43, f, true), back: [1, 5], fx: c => { inkwellPart(c, 40, 15, 2.2);
    const pts = f ? [[6, 6, 3], [20, 1, 2.4], [56, 10, 3.2], [47, 2, 2], [3, 24, 2], [60, 28, 2.2]] : [[12, 10, 2.6], [24, 5, 2], [52, 12, 2.8], [45, 6, 1.8]];
    pts.forEach(([x, y, r]) => inkBlob(c, x, y, r)); put(c, f ? [[10, 14, 'U'], [51, 18, 'U'], [26, 8, 'b'], [58, 20, 'b']] : [[18, 15, 'U'], [47, 16, 'U']]); } });
// tell3: the great stamp held high in two arms
const stampArms = (bx, by, f, down) => { const a = arms(bx, by, {});
  if (!down) { a[0].tip = [bx - 8, by - 33 - f]; a[0].ctrl = [bx - 28, by - 15]; a[4].tip = [bx + 8, by - 33 - f]; a[4].ctrl = [bx + 28, by - 15]; }
  else { a[0].root = [bx - 6, by + 3]; a[0].tip = [bx - 5, by + 9]; a[0].ctrl = [bx - 16, by + 8]; a[4].root = [bx + 6, by + 3]; a[4].tip = [bx + 5, by + 9]; a[4].ctrl = [bx + 16, by + 8]; }
  a[0].pen = null; a[4].pen = null; a[0].curl = 1; a[4].curl = -1; return a; };
const tell3 = f => clerk({ dy: 5, squash: 2, eye: 'wide', arms: stampArms(32, 43, f, false), back: [0, 1, 4, 5], fx: c => { c.put(STAMP, 25, f ? 0 : 1); if (f) { star(c, 22, 4); star(c, 43, 3, 'Y'); put(c, [[20, 12, 'L'], [44, 11, 'L']]); } else put(c, [[23, 5, 'L'], [41, 4, 'L']]); } });
// atk3: slammed down in front; red ink and dust jump from the floor
const atk3 = f => clerk({ dy: 4, squash: 3, eye: 'stern', arms: stampArms(32, 42, f, true), back: [1, 5, 2, 6], fx: c => { c.put(STAMP, 25, 49);
    put(c, f ? [[18, 61, 'xX'], [44, 61, 'Xx'], [14, 58, 'x'], [49, 57, 'x'], [22, 56, '6'], [41, 55, '6'], [10, 62, 'm'], [53, 62, 'm']] : [[21, 60, 'X'], [42, 60, 'X'], [24, 57, '6'], [39, 57, '6']]);
    if (!f) { star(c, 20, 58); star(c, 44, 58); } } });
const hurt = clerk({ dy: 1, squash: 2, tilt: -3, eye: 'shut', mouth: 'o', visor: -1, sway: -2, fx: c => { star(c, 8, 8); star(c, 55, 12, 'Y'); put(c, [[50, 3, '6'], [12, 2, '6'], [58, 24, 'U'], [5, 26, 'U']]); } });
// phase: visor yanked down, eyes burning under it, every arm flung wide, ink boiling up around
const phase = f => clerk({ dy: f ? -1 : 0, eye: 'glow', visor: 1, raise: 3 + f * 2, sway: f ? 2 : 0, mouth: 'o', flash: f, fx: c => {
    inkBlob(c, 8, 50 - f * 3, 3 + f); inkBlob(c, 55, 51 - f * 3, 3 + f); inkBlob(c, 20, 59, 2 + f); inkBlob(c, 44, 60, 2 + f); inkBlob(c, 4, 38 - f * 4, 2); inkBlob(c, 60, 36 - f * 4, 2);
    if (f) { star(c, 31, 2); star(c, 3, 22); star(c, 60, 20); put(c, [[14, 44, 'U'], [50, 43, 'U'], [30, 61, 'b']]); } } });
// dead: thawed. Coral, visor pushed up, pens on the floor, a slow blink
const deadArms = (bx, by) => [
  { root: [bx - 9, by], ctrl: [bx - 22, by + 2], tip: [bx - 25, by + 10], curl: 1 }, { root: [bx - 10, by + 1], ctrl: [bx - 16, by + 12], tip: [bx - 26, by + 16], curl: 1 },
  { root: [bx - 8, by + 3], ctrl: [bx - 10, by + 14], tip: [bx - 18, by + 17], curl: 1 }, { root: [bx - 4, by + 4], ctrl: [bx - 4, by + 13], tip: [bx - 9, by + 17], curl: 1 },
  { root: [bx + 9, by], ctrl: [bx + 22, by + 2], tip: [bx + 25, by + 10], curl: -1 }, { root: [bx + 10, by + 1], ctrl: [bx + 16, by + 12], tip: [bx + 26, by + 16], curl: -1 },
  { root: [bx + 8, by + 3], ctrl: [bx + 10, by + 14], tip: [bx + 18, by + 17], curl: -1 }, { root: [bx + 4, by + 4], ctrl: [bx + 4, by + 13], tip: [bx + 9, by + 17], curl: -1 }];
const dead = f => clerk({ thaw: true, dy: 2, squash: 1, eye: f ? 'blink' : 'happy', mouth: 'smile', cheeks: true, visor: -1, tilt: 1, arms: deadArms(32, 40), back: [0, 4], fx: c => {
    pen(c, 10, 60, 0.15, 'quill'); pen(c, 53, 61, Math.PI - 0.2, 'dip'); pen(c, 30, 61, 0.05, 'dip');
    put(c, f ? [[4, 44, 'q'], [59, 46, 'q']] : [[5, 42, 'q'], [58, 44, 'q']]); } });

export const BOSS = {
  foolscap: prop(64, 64, 32, 58, null, {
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
