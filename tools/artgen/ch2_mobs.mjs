// Chapter 2 Rimed (enemies). 24x24 cells, drawn facing RIGHT, anchor (12,20). Anims: move, tell, atk, hurt.
// Read at a glance:  thornurchin = round violet ball of frost-tipped spikes   |   kelp_creeper = tall shaggy green heap with eyes in the dark
//                    spitlily = pink anemone head on a green stalk             |   tells rear back, open wide eyes and flash gold.
import { Cv, P, PW, ell, ball, stamp, anim, rnd, mod, prop, put, seg, limb, rime, star, L } from './c23lib.mjs';

// eyes: a pair looking right. kinds: n (normal), wide, shut, mad
function eyes(c, x, y, kind, gap = 5, ink = '0') {
  for (const ex of [x, x + gap]) {
    if (kind === 'wide') put(c, [[ex, y - 1, '666'], [ex, y, '6' + ink + '6'], [ex, y + 1, '666']]);
    else if (kind === 'shut') put(c, [[ex, y - 1, ink], [ex + 1, y, ink], [ex, y + 1, ink]]);
    else if (kind === 'mad') put(c, [[ex, y - 1, ink + '6'], [ex, y, ink + ink], [ex, y + 1, ink + ink]]), c.set(ex + (ex === x ? 0 : 1), y - 1, ink), c.set(ex + (ex === x ? 1 : 0), y - 1, '6');
    else put(c, [[ex, y - 1, '6' + ink], [ex, y, ink + ink], [ex, y + 1, ink + ink]]);
  }
}

// =================================================================== THORNURCHIN (rolling charger)
// o: cx, cy, rx, ry (body), rot (spike rotation, radians), len (spike length), eye, flash, marks
function urchin(o = {}) {
  const c = L(24, 24), S = L(24, 24), cx = o.cx ?? 12, cy = o.cy ?? 12, rx = o.rx ?? 5.6, ry = o.ry ?? 5.6, len = o.len ?? 3.6, n = 10;
  for (let k = 0; k < n; k++) { const a = (o.rot || 0) + k * Math.PI * 2 / n, ux = Math.cos(a), uy = Math.sin(a);
    const l = len * (o.droop && uy < 0 ? 0.6 : 1), bx = cx + ux * (rx - 1), by = cy + uy * (ry - 1), tx = cx + ux * (rx + l), ty = cy + uy * (ry + l) + (o.droop ? 1.5 : 0);
    seg(S, bx, by, cx + ux * (rx + l * 0.45), cy + uy * (ry + l * 0.45), 2, 'i'); seg(S, cx + ux * (rx + l * 0.3), cy + uy * (ry + l * 0.3), tx, ty, 1, o.flash ? 'Y' : 'I');
    S.set(Math.round(tx), Math.round(ty), o.flash ? 'L' : (uy < 0.3 ? 'F' : 'f')); }
  stamp(c, S, 'h');
  const B = L(24, 24); ball(B, cx, cy, rx, ry, ['i', 'I', 'j']);
  put(B, [[Math.round(cx - rx * 0.45), Math.round(cy - ry * 0.62), 'F'], [Math.round(cx - rx * 0.45) + 1, Math.round(cy - ry * 0.62), 'j']]);
  stamp(c, B, 'h');
  // little stud spikes on the face of the ball
  for (const [dx, dy] of [[-3, 1], [0, -3], [-1, 3]]) { const x = Math.round(cx + dx * rx / 5.6), y = Math.round(cy + dy * ry / 5.6); c.set(x, y, 'j'); c.set(x + 1, y + 1, 'i'); }
  eyes(c, Math.round(cx) - 1 + (o.ex || 0), Math.round(cy) + (o.ey || 0), o.eye || 'n', 4, 'h');
  if (o.mouth === 'o') put(c, [[Math.round(cx) + 2, Math.round(cy) + 3, 'hh']]);
  else if (o.mouth !== false) put(c, [[Math.round(cx) + 1, Math.round(cy) + 3, 'h.h'], [Math.round(cx) + 2, Math.round(cy) + 2 + 2, '.']]);
  if (o.marks) put(c, o.marks);
  return c.grid();
}
const thornurchin = prop(24, 24, 12, 20, null, {
  move: anim(110, [0, 1, 2, 3].map(i => urchin({ rot: i * Math.PI / 20 * 1.0, cy: 12 - (i % 2) }))),
  // rears back: squashed onto its back spikes, the rest flared long, eyes wide; second frame flashes gold
  tell: anim(110, [
    urchin({ cx: 10, cy: 13, rx: 6.2, ry: 5, len: 4.6, rot: 0.15, eye: 'wide', mouth: 'o', marks: [[21, 4, '6'], [22, 16, '6']] }),
    urchin({ cx: 9, cy: 13, rx: 6.4, ry: 4.8, len: 5, rot: 0.15, eye: 'wide', mouth: 'o', flash: true, marks: [[22, 3, 'L'], [23, 10, 'L'], [21, 18, 'L'], [1, 2, 'L']] }),
  ]),
  // charge: stretched into the roll, spikes raked back, speed streaks behind
  atk: anim(70, [
    urchin({ cx: 14, cy: 12, rx: 6.6, ry: 5, len: 3, rot: 0.3, eye: 'mad', marks: [[0, 8, 'jj'], [1, 12, 'j6'], [0, 16, 'jj']] }),
    urchin({ cx: 14, cy: 13, rx: 6.6, ry: 5, len: 3, rot: 0.62, eye: 'mad', marks: [[0, 9, '6j'], [0, 13, 'jj'], [1, 17, 'j'], [3, 5, 'j']] }),
  ]),
  hurt: anim(0, [urchin({ cx: 11, cy: 14, rx: 6.4, ry: 4.6, len: 2.6, rot: 0.2, droop: true, eye: 'shut', mouth: 'o', marks: [[20, 3, '6'], [21, 4, 'F'], [2, 5, '6'], [19, 18, 'j']] })]),
});

// =================================================================== KELP CREEPER (slow grabber: a walking heap of kelp)
// o: h (height), w (half width at the base), lean, ph (hem phase), eye, arms: [[x,y],[x,y]] tips for the two tendrils (or 'down'), flash, squash
function creeper(o = {}) {
  const c = L(24, 24), H = L(24, 24), cx = 11 + (o.dx || 0), base = 20, h = o.h ?? 17, w = o.w ?? 7.5, lean = o.lean || 0, ph = o.ph || 0;
  // shaggy strands: wavy 3px ribbons, a dark gap between each, alternating green and olive
  for (let y = base - h; y <= base; y++) { const t = (base - y) / h, hw = w * Math.sqrt(Math.max(0, 1 - t ** 2.4)) + 0.3, off = lean * t * t;
    for (let x = Math.floor(cx + off - hw); x <= Math.ceil(cx + off + hw); x++) { const u = (x - cx - off) / (hw + 0.01); if (Math.abs(u) > 1) continue;
      const xs = x - off * 0.6 + Math.sin(y * 0.7 + ph * 1.5) * 0.9 + 60, strand = Math.floor(xs / 3), p = Math.floor(mod(xs, 3));
      const hem = base - (mod(strand + Math.round(ph), 3) === 0 ? 0 : mod(strand, 2) ? 1 : 3);
      if (y > hem) continue;
      const olive = mod(strand, 3) === 1;
      let col = p === 0 ? (t < 0.8 ? 'v' : 'g') : p === 1 ? (olive ? 'O' : u < 0.35 ? 'G' : 'K') : (olive ? 'g' : u > 0.45 ? 'g' : 'K');
      if (p === 1 && !olive && u < -0.3 && t > 0.45) col = 'l';
      H.set(x, y, col); } }
  rime(H, 1, 7); { const src = H.grid(); for (let x = 0; x < 24; x++) for (let y = 0; y < 23; y++) if (src[y][x] === 'F' && 'gKGOv'.includes(src[y + 1][x]) && Math.abs(x - cx) < 5) { H.a[y + 1][x] = 'f'; break; } }
  // arms (tendrils) behind or in front of the heap
  const A = L(24, 24), arms = o.arms || 'down', sh = [cx - w + 1 + lean * 0.4, base - h * 0.55], sh2 = [cx + w - 1 + lean * 0.4, base - h * 0.55];
  const tips = arms === 'down' ? [[sh[0] - 2, base - 1 - (o.swing || 0)], [sh2[0] + 2, base - 1 + (o.swing || 0) - 1]] : arms;
  const ctrl = (s, t) => arms === 'down' ? [s[0] + (s === sh ? -3 : 3), s[1] + 1] : [(s[0] + t[0]) / 2 + (o.curl ?? 0) * (s === sh ? -1 : 1), Math.min(s[1], t[1]) - (o.arch ?? 3)];
  limb(A, sh, ctrl(sh, tips[0]), tips[0], 3, 1.6, (x, y, t) => t > 0.85 ? (o.flash ? 'L' : 'l') : 'K');
  limb(A, sh2, ctrl(sh2, tips[1]), tips[1], 3, 1.6, (x, y, t) => t > 0.85 ? (o.flash ? 'L' : 'l') : 'g');
  stamp(c, A, 'v');
  stamp(c, H, 'v');
  if (o.armsFront) stamp(c, A, 'v');
  // face: eyes shining in a dark gap in the fringe
  const fx = Math.round(cx + lean * 0.5) + 1, fy = Math.round(base - h * 0.62);
  if (o.eye !== 'shut') { c.rect(fx - 1, fy - 2, 9, 4, 'v'); c.rect(fx, fy - 3, 7, 1, 'v'); }
  if (o.eye === 'wide') put(c, [[fx, fy - 2, 'LLL.LLL'], [fx, fy - 1, 'L0L.L0L'], [fx, fy, 'LLL.LLL']]);
  else if (o.eye === 'shut') put(c, [[fx, fy - 2, 'v...v'], [fx + 1, fy - 1, 'v...v'], [fx, fy, 'v...v']]);
  else put(c, [[fx + 1, fy - 2, 'L0..L0'], [fx + 1, fy - 1, 'Y0..Y0']]);
  if (o.marks) put(c, o.marks);
  return c.grid();
}
const kelp_creeper = prop(24, 24, 12, 20, null, {
  move: anim(170, [
    creeper({ ph: 0, lean: 0.5, swing: 0 }),
    creeper({ ph: 1, lean: 1.5, h: 16, swing: 1 }),
    creeper({ ph: 2, lean: 0.5, swing: 0 }),
    creeper({ ph: 3, lean: -0.5, h: 16, swing: -1 }),
  ]),
  // rears up tall and thin, both tendrils hoisted overhead; second frame the tips flash
  tell: anim(120, [
    creeper({ h: 18, w: 6.5, lean: -2, eye: 'wide', arms: [[3, 3], [19, 2]], arch: 2, curl: 3, armsFront: true }),
    creeper({ h: 19, w: 6, lean: -2.5, eye: 'wide', arms: [[2, 2], [20, 1]], arch: 2, curl: 3, armsFront: true, flash: true, marks: [[1, 0, 'L'], [21, 0, 'L'], [23, 3, 'L'], [0, 5, 'L'], [12, 0, 'L']] }),
  ]),
  // the grab: flops forward, tendrils whipping out low along the floor
  atk: anim(100, [
    creeper({ h: 13, w: 8, lean: 4, dx: 0, eye: 'n', arms: [[21, 12], [22, 17]], arch: 4, curl: 0, armsFront: true }),
    creeper({ h: 12, w: 8, lean: 5, dx: 0, eye: 'n', arms: [[23, 15], [23, 19]], arch: 1, curl: 0, armsFront: true, marks: [[23, 12, 'l'], [22, 21, 'l']] }),
  ], { loop: false }),
  hurt: anim(0, [creeper({ h: 11, w: 8.5, lean: -3, eye: 'shut', swing: 1, marks: [[19, 4, '6'], [20, 5, 'F'], [3, 6, 'l'], [18, 9, 'l']] })]),
});

// =================================================================== SPITLILY (rooted turret: anemone on a stalk)
// o: hx, hy (head centre), open (0 bud .. 1 wide), sway, eye, mouth ('', 'o', 'O'), flash, puff
function lily(o = {}) {
  const c = L(24, 24), hx = o.hx ?? 12, hy = o.hy ?? 9, open = o.open ?? 0.6, sway = o.sway || 0;
  ell(c, 11.5, 20, 6, 1.2, 'g');
  // stalk and base leaves
  const S = L(24, 24);
  limb(S, [12, 20], [12 + (hx - 12) * 0.2, 15], [hx, hy + 4], 3, 2.4, (x, y, t) => 'K');
  put(S, [[6, 19, 'gKK'], [5, 18, 'KG'], [4, 17, 'G'], [15, 19, 'KKg'], [17, 18, 'Kg'], [19, 17, 'g']]);
  stamp(c, S, 'v');
  put(c, [[11, 17, 'G'], [11, 14, 'G']]);
  // tentacle crown behind the head
  const T = L(24, 24), n = 7;
  for (let k = 0; k < n; k++) { const f = (k / (n - 1)) * 2 - 1, a = -Math.PI / 2 + f * (0.35 + open * 1.25) + sway * 0.12, len = 5 + (1 - Math.abs(f)) * 1.5 + (o.long || 0);
    const bx = hx + f * 4.2, by = hy - 2.5 + Math.abs(f) * 1.6, tx = bx + Math.cos(a) * len + sway * (1 - Math.abs(f)) * 0.8, ty = by + Math.sin(a) * len;
    limb(T, [bx, by], [bx + Math.cos(a) * len * 0.6 - sway * 0.5, by + Math.sin(a) * len * 0.5], [tx, ty], 2.4, 1.4, (x, y, t) => t > 0.75 ? (o.flash ? 'L' : 'F') : (k % 2 ? 'P' : 'p')); }
  stamp(c, T, 'm');
  // head bulb
  const B = L(24, 24); ball(B, hx, hy, 5.2 + (o.puff || 0), 4.2 + (o.puff || 0) * 0.6, ['Q', 'P', 'p']);
  stamp(c, B, 'm');
  eyes(c, Math.round(hx) - 1, Math.round(hy) - 1 + (o.ey || 0), o.eye || 'n', 4, 'm');
  const mx = Math.round(hx) + 2, my = Math.round(hy) + 2;
  if (o.mouth === 'O') put(c, [[mx, my - 1, 'mm'], [mx - 1, my, 'm00m'], [mx - 1, my + 1, 'm00m'], [mx, my + 2, 'mm']]);
  else if (o.mouth === 'o') put(c, [[mx, my, 'mm'], [mx, my + 1, 'mm']]);
  else put(c, [[mx - 1, my, 'm'], [mx, my + 1, 'mm'], [mx + 2, my, 'm']]);
  if (o.puff) put(c, [[Math.round(hx) - 4, Math.round(hy) + 1, 'p'], [Math.round(hx) + 4, Math.round(hy) + 1, 'X']]);
  if (o.marks) put(c, o.marks);
  return c.grid();
}
const spitlily = prop(24, 24, 12, 20, null, {
  move: anim(200, [lily({ sway: -1 }), lily({ sway: 0, hy: 10, open: 0.7 }), lily({ sway: 1 }), lily({ sway: 0, hy: 10, open: 0.5 })]),
  // gulps: crown shut to a bud, head leaned back and swollen, eyes wide; second frame flashes
  tell: anim(120, [
    lily({ hx: 10, hy: 10, open: 0.05, long: 1, eye: 'wide', mouth: 'o', puff: 0.8 }),
    lily({ hx: 9, hy: 10, open: 0, long: 1.5, eye: 'wide', mouth: 'o', puff: 1.4, flash: true, marks: [[3, 1, 'L'], [16, 0, 'L'], [19, 6, 'L'], [1, 8, 'L']] }),
  ]),
  // spits: head thrown forward, crown flung wide open, mouth a big O
  atk: anim(90, [
    lily({ hx: 14, hy: 10, open: 1, eye: 'mad', mouth: 'O', marks: [[21, 12, 'pP'], [20, 13, 'P']] }),
    lily({ hx: 15, hy: 11, open: 1.1, eye: 'mad', mouth: 'O', marks: [[22, 13, 'Pp'], [23, 11, 'p'], [22, 15, 'P']] }),
  ], { loop: false }),
  hurt: anim(0, [lily({ hx: 9, hy: 12, open: 0.9, sway: -2, eye: 'shut', mouth: 'o', marks: [[19, 4, '6'], [20, 6, 'p'], [2, 4, 'p']] })]),
});

export const MOBS = { thornurchin, kelp_creeper, spitlily };
