// Chapter 5 Rimed (enemies), drawn facing RIGHT. Anims: move, tell, atk, hurt.
// Read at a glance:  bilgerat = small low ink-dark rat with a pink tail (16x16)     |   prowhead = upright block of carved wood with a gilt horn and a rust collar
//                    netwright = tiny violet body slung high between long thin legs  |   tells rear back, open wide eyes and flash gold.
import { Cv, P, PW, ell, ball, stamp, anim, rnd, mod, prop, put, seg, limb, tone, poly, star, rime, shear, shift } from './c45lib.mjs';

// =================================================================== BILGERAT (16x16, anchor 8,14)
const R_BODY = PW(12, `
  .......PP...
  ..3F33.Pp2..
  .3222232260.
  32222222222p
  22222222224.
  .12211221...`);
const R_BODY_BITE = PW(12, `
  .......PP...
  ..3F33.Pp22.
  .32222322602
  32222222266.
  2222222221..
  .122112226p.`);
const R_BODY_HURT = PW(12, `
  .......PP...
  ..3F33.Pp2..
  .3222232211.
  32222222222p
  22222222224.
  .12211221...`);
const R_REAR = PW(9, `
  .....PP..
  ....3Pp2.
  ...322602
  ...32222p
  ..3222266
  ..3F222..
  .3222221.
  .322222..
  3222222..
  3222222..
  .122221..`);
const R_REAR_FLASH = R_REAR.map((r, i) => i === 2 ? '...322L02' : i === 4 ? '..32222LL' : r);
// tails: lists of pixels relative to the rump
const TAILS = [[[0, 0], [-1, 0], [-2, -1], [-2, -2]], [[0, 0], [-1, 1], [-2, 1], [-3, 0]], [[0, 0], [-1, 0], [-2, 1], [-3, 1]], [[0, 0], [-1, -1], [-2, -1], [-3, -2]]];
function rat(o = {}) {
  const c = new Cv(16, 16), dx = o.dx || 0, dy = o.dy || 0, bx = 3 + dx, by = 6 + dy;
  // tail first
  const tl = TAILS[o.tail || 0]; for (const [tx, ty] of tl) c.set(bx - 1 + tx, by + 3 + ty, 'P'); c.set(bx - 1 + tl[tl.length - 1][0], by + 3 + tl[tl.length - 1][1], 'p');
  // legs: [x, step, length] back and front, per phase
  const Lg = new Cv(16, 16), ph = o.legs ?? 0;
  const legs = [[[2, 0, 2], [8, 0, 2]], [[3, 1, 1], [7, -1, 1]], [[1, -1, 2], [9, 1, 2]], [[3, 0, 1], [8, 0, 1]]][ph];
  for (const [lx, sx, n] of legs) { for (let i = 0; i < n; i++) Lg.set(bx + lx + (i ? sx : 0), by + 6 + i, '1'); Lg.set(bx + lx + sx + (sx >= 0 ? 1 : -1), by + 5 + n, 'p'); }
  stamp(c, Lg, '0');
  const B = new Cv(16, 16); B.put(o.body || R_BODY, bx, by); stamp(c, B, '0');
  if (o.marks) put(c, o.marks);
  return c.grid();
}
function ratRear(f) {
  const c = new Cv(16, 16);
  for (const [x, y] of [[4, 13], [3, 13], [2, 12], [1, 11], [1, 10]]) c.set(x, y, 'P'); c.set(1, 9, 'p');
  const Lg = new Cv(16, 16); put(Lg, [[6, 13, '11p'], [10, 13, '1p'], [12, 8, 'p'], [12, 10, 'p']]); stamp(c, Lg, '0');
  const B = new Cv(16, 16); B.put(f ? R_REAR_FLASH : R_REAR, 5, 2 - f); stamp(c, B, '0');
  if (f) put(c, [[15, 1, 'L'], [15, 9, 'L'], [2, 3, 'L'], [8, 0, 'L'], [0, 7, 'L']]);
  return c.grid();
}
const bilgerat = prop(16, 16, 8, 14, null, {
  move: anim(80, [rat({ legs: 0, tail: 0 }), rat({ legs: 1, dy: -1, tail: 1 }), rat({ legs: 2, tail: 2 }), rat({ legs: 3, dy: -1, tail: 3 })]),
  // up on its hind legs, teeth bared, eyes flashing
  tell: anim(100, [ratRear(0), ratRear(1)]),
  // a flat leap with the mouth open
  atk: anim(80, [
    rat({ legs: 2, dx: 0, dy: -2, tail: 2, body: R_BODY_BITE, marks: [[0, 6, '4'], [1, 12, '4']] }),
    rat({ legs: 2, dx: 0, dy: -1, tail: 2, body: R_BODY_BITE, marks: [[0, 5, '44'], [0, 11, '4'], [15, 12, '6']] }),
  ], { loop: false }),
  hurt: anim(0, [rat({ legs: 3, dx: -1, dy: 1, tail: 3, body: R_BODY_HURT, marks: [[14, 3, '6'], [12, 2, '5'], [1, 4, '6']] })]),
});

// =================================================================== PROWHEAD (24x24, anchor 12,20)
// A carved ram-headed figurehead come loose from its bow: gilt horn, glass eye lit violet, rust-painted collar, rocking on its scroll.
const PROW = PW(19, `
  ......yYYy.........
  ....yYLYYYyFF......
  ...yYYyzzyYYtFtt...
  ...yYyzMMzyYMMMMt..
  ...yYzMtMzyYMhhMMt.
  ...yYyzzzyYMMhIjMMt
  ....yYYYYYMMMhihMMM
  .....yyyyWMMMMMwwwW
  ......WWWMMMMMMMWW.
  .....yYYYYYWWWWW...
  .wW..yLYLYLYy......
  wWMWWzyyyyyyz......
  .wWWWRrRRrRRr......
  ..wWRRrRRrRRr......
  ...rRRrRMrRrr......
  ..rrRRrRRrrrnn.....
  .rRRRRRRMRRRRrn....
  rRMRRrrrrrRRMRrn...
  rRRRrnYYYnrRRRrn...
  .rrrrrnnnnrrrrn....`);
const lit = g => g.map(r => r.replace('hIj', 'L6L').replace('hih', 'LYL').replace('hh', 'LL'));
const shutEye = g => g.map(r => r.replace('hIj', 'hhh').replace('hih', 'MMM').replace('MhhMMt', 'MMMMMt'));
function prow(o = {}) {
  const c = new Cv(24, 24), B = new Cv(24, 24);
  let g = o.part || PROW;
  if (o.lean) g = shear(g.map(r => '....' + r + '....'), y => o.lean * (1 - y / 19)).map(r => r);
  else g = g.map(r => '....' + r + '....');
  B.put(g, -2 + (o.dx || 0), 0 + (o.dy || 0));
  stamp(c, B, 'n');
  if (o.marks) put(c, o.marks);
  return c.grid();
}
const prowhead = prop(24, 24, 12, 20, null, {
  // rocks along on its scroll: forward, up, back, down
  move: anim(170, [prow({}), prow({ lean: 1, dy: -1 }), prow({ dy: -1, dx: 1 }), prow({ lean: -1, dx: 1 })]),
  // tips right back on its heel, the eye blazes
  tell: anim(120, [
    prow({ lean: -3, dx: -1 }),
    prow({ lean: -4, dx: -1, part: lit(PROW), marks: [[22, 2, 'L'], [23, 8, 'L'], [1, 1, 'L'], [20, 12, 'L'], [12, 0, 'L']] }),
  ]),
  // the lunge: thrown flat forward horn-first, splinters and speed lines behind
  atk: anim(90, [
    prow({ lean: 4, dx: 1, dy: 1, part: lit(PROW), marks: [[0, 8, 'tt'], [0, 13, 't'], [1, 4, 'T']] }),
    prow({ lean: 5, dx: 1, dy: 1, part: lit(PROW), marks: [[0, 7, 'TTT'], [0, 12, 'tt'], [1, 16, 't'], [2, 3, 'T']] }),
  ]),
  hurt: anim(0, [prow({ lean: -2, dx: -2, dy: 1, part: shutEye(PROW), marks: [[21, 3, '6'], [22, 10, 'T'], [20, 15, 't'], [2, 2, '6'], [23, 6, 't']] })]),
});

// =================================================================== NETWRIGHT (24x24, anchor 12,20)
// o: by (body y), bdx, legs phase 0..3 | 'splay', eye, net 'hold'|'up'|'throw'|'none', marks
function crab(o = {}) {
  const c = new Cv(24, 24), bx = 12 + (o.bdx || 0), by = 8 + (o.by || 0), GY = 19;
  // legs: three a side, thin, kneed high above the body
  const ph = o.legs ?? 0;
  const defs = [[-1, 0, 5, -6, 8], [-1, 1, 8, -4, 10], [-1, 2, 9, -1, 11], [1, 1, 5, -6, 8], [1, 0, 8, -4, 10], [1, 2, 9, -1, 11]];
  for (const [s, k, kx, ky, fx] of defs) { const up = (ph !== 'splay' && (ph % 2 === k % 2) && k < 2) ? 2 : 0, sp = ph === 'splay' ? 1 : 0;
    const hx = bx + s * 3, hy = by + 1, knx = bx + s * (kx + sp * 2), kny = Math.max(1, by + ky + sp * 5), fxx = Math.max(0, Math.min(23, 12 + s * (fx + (up ? 1 : 0) + sp))), fy = GY - up;
    c.line(hx, hy, knx, kny, 'i'); c.line(knx, kny, fxx, fy, 'i'); c.set(knx, kny, 'I'); c.set(fxx, fy, 'h'); c.set(Math.round((knx + fxx) / 2), Math.round((kny + fy) / 2), 'I'); }
  // the net
  const net = o.net || 'hold';
  if (net === 'hold') { const N = new Cv(24, 24); ball(N, bx, by + 7.5, 2.6, 2.2, ['4', '5', '6']); put(N, [[bx - 1, by + 7, '4'], [bx + 1, by + 8, '4'], [bx, by + 6, '4']]); stamp(c, N, '2');
    c.line(bx - 2, by + 3, bx - 2, by + 6, 'I'); c.line(bx + 2, by + 3, bx + 2, by + 6, 'I'); }
  // body: a small spiny carapace
  const B = new Cv(24, 24); ball(B, bx, by, 4.4, 3.4, ['i', 'I', 'j']);
  put(B, [[bx - 3, by - 4, 'I'], [bx + 3, by - 4, 'I'], [bx, by - 4, 'j']]);
  rime(B, bx - 4, bx + 1, 7, 0.9);
  stamp(c, B, 'h');
  // eyes on short stalks, mouth
  for (const ex of [bx - 2, bx + 2]) {
    if (o.eye === 'wide') put(c, [[ex - 1, by - 2, '666'], [ex - 1, by - 1, '606'], [ex - 1, by, '666']]);
    else if (o.eye === 'shut') put(c, [[ex - 1, by - 1, 'hhh']]);
    else put(c, [[ex - 1, by - 1, '60'], [ex - 1, by, '00']]); }
  put(c, [[bx - 1, by + 2, 'hh']]);
  if (net === 'up') { const N = new Cv(24, 24); ball(N, bx, by - 8, 3, 2.4, ['4', '5', '6']); put(N, [[bx - 1, by - 8, '4'], [bx + 1, by - 7, '4'], [bx, by - 9, '4']]); stamp(c, N, o.flash ? 'L' : '2');
    c.line(bx - 3, by - 3, bx - 3, by - 6, 'I'); c.line(bx + 3, by - 3, bx + 3, by - 6, 'I'); put(c, [[bx - 4, by - 7, 'jI'], [bx + 3, by - 7, 'Ij']]); }
  if (net === 'throw') { c.line(bx + 3, by + 1, bx + 7, by + 3, 'I'); c.line(bx + 3, by + 3, bx + 6, by + 6, 'I');
    const x0 = bx + 6 + (o.reach || 0); for (let i = 0; i < 6; i++) for (let j = -i - 1; j <= i + 1; j++) { const x = x0 + i, y = by + 5 + j; if (x > 23) continue; const a = mod(i + j, 3), b = mod(i - j, 3); if (Math.abs(j) === i + 1) c.set(x, y, '4'); else if (a === 0 || b === 0) c.set(x, y, a === 0 && b === 0 ? '6' : '5'); } }
  if (o.marks) put(c, o.marks);
  return c.grid();
}
const netwright = prop(24, 24, 12, 20, null, {
  move: anim(150, [crab({ legs: 0 }), crab({ legs: 1, by: -1 }), crab({ legs: 2, by: 0 }), crab({ legs: 3, by: -1 })]),
  // stands tall and hoists the balled net overhead; second frame the net flashes
  tell: anim(120, [
    crab({ legs: 2, by: 2, eye: 'wide', net: 'up' }),
    crab({ legs: 2, by: 1, eye: 'wide', net: 'up', flash: true, marks: [[1, 1, 'L'], [22, 2, 'L'], [20, 10, 'L'], [3, 11, 'L'], [12, 0, 'L']] }),
  ]),
  // casts: the net opens as it leaves the claws
  atk: anim(100, [
    crab({ legs: 0, by: 1, bdx: -1, net: 'throw', reach: 0 }),
    crab({ legs: 0, by: 2, bdx: -2, net: 'throw', reach: 3, marks: [[0, 9, 'j']] }),
  ], { loop: false }),
  hurt: anim(0, [crab({ legs: 'splay', by: 5, eye: 'shut', net: 'none', marks: [[20, 4, '6'], [3, 6, 'F'], [18, 1, 'j'], [12, 4, '6']] })]),
});

// =================================================================== NET (netwright's shot; 12x12, anchor 6,6, anim `fly`)
// a small cast net spinning open, glass-float weights on its rim
function netShot(f) {
  const c = new Cv(12, 12), N = new Cv(12, 12);
  ell(N, 5.5, 5.5, 4.2, 4.2, (x, y) => { const a = mod(x + y + f, 3), b = mod(x - y + f * 2, 3); return a === 0 && b === 0 ? '6' : (a === 0 || b === 0) ? '5' : '3'; });
  stamp(c, N, '2');
  put(c, f ? [[5, 0, 'I'], [11, 5, 'I'], [6, 11, 'I'], [0, 6, 'I']] : [[1, 1, 'I'], [10, 1, 'I'], [10, 10, 'I'], [1, 10, 'I']]);
  return c.grid();
}
const net = prop(12, 12, 6, 6, null, { fly: anim(110, [netShot(0), netShot(1)]) });

export const MOBS = { bilgerat, prowhead, netwright, net };
