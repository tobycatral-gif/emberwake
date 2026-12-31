// 32x32 dialogue portraits. One shared bust construction (so the cast looks like one family of drawings),
// with per-character hair, features, clothes and backdrop. Light from the top-left.
import { P, Cv, still } from './lib.mjs';

const HW = { 5: 5, 6: 7, 7: 8, 8: 9, 9: 9, 10: 10, 11: 10, 12: 10, 13: 10, 14: 10, 15: 10, 16: 10, 17: 10, 18: 10, 19: 9, 20: 9, 21: 8, 22: 7, 23: 6, 24: 4 };
const inHead = (x, y) => HW[y] !== undefined && x >= 16 - HW[y] && x <= 15 + HW[y];
const EYES = {
  big: P(`0000\n06e0\n0ee0\n.ee.`),
  small: P(`0000\n06e0\n.00.`),
  stern: P(`0000\n.6e0\n....`),
  closed: P(`....\n.00.\n0..0`),
  wink: P(`....\n0000\n....`),
};
const MOUTHS = {
  smile: P(`n....n\n.nnnn.`),
  smirk: P(`.....n\n.nnnn.`),
  flat: P(`......\n..nn..`),
  line: P(`......\n.nnnn.`),
  open: P(`nnnnnn\n.nXXn.\n..nn..`),
  grin: P(`nnnnnn\n.n66n.\n..nn..`),
  small: P(`......\n..dn..`),
};

function portrait(o) {
  const cv = new Cv(32, 32), sk = o.skin || ['n', 'd', 's', 'S'], H = o.hair;
  // backdrop: flat colour with a lighter top-left wedge
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) cv.set(x, y, (x + y < 22 || (x + y > 27 && x + y < 31)) ? o.bg[1] : o.bg[0]);
  if (o.behind) o.behind(cv);
  // shoulders
  const C = o.coat;   // [out, shade, mid, light]
  const SH = { 26: [9, 22], 27: [6, 25], 28: [4, 27], 29: [3, 28], 30: [2, 29], 31: [2, 29] };
  for (const [ys, [a, b]] of Object.entries(SH)) { const y = +ys;
    for (let x = a; x <= b; x++) cv.set(x, y, x - a < 2 + (y - 26) ? C[3] : x > b - 3 - (y - 26) ? C[1] : C[2]);
    cv.set(a - 1, y, C[0]); cv.set(b + 1, y, C[0]); }
  for (let x = 9; x <= 22; x++) cv.set(x, 25, C[0]); for (const [x, y] of [[8, 26], [7, 26], [23, 26], [24, 26], [5, 27], [26, 27], [3, 28], [28, 28]]) cv.set(x, y, C[0]);
  // neck
  for (let y = 23; y <= 27; y++) for (let x = 13; x <= 18; x++) cv.set(x, y, y < 26 ? sk[1] : sk[2]);
  cv.set(12, 25, sk[0]); cv.set(19, 25, sk[0]); cv.set(12, 26, sk[0]); cv.set(19, 26, sk[0]);
  if (o.clothes) o.clothes(cv);
  // head
  for (let y = 5; y <= 24; y++) for (let x = 0; x < 32; x++) if (inHead(x, y)) {
    const hw = HW[y], l = 16 - hw, r = 15 + hw;
    cv.set(x, y, x >= r - 1 ? sk[1] : (y >= 23) ? sk[1] : (x <= l + 6 && y >= 9 && y <= 19) || (y <= 11 && x <= 20) ? sk[3] : sk[2]); }
  for (let y = 4; y <= 25; y++) for (let x = 4; x < 28; x++) if (!inHead(x, y) && (inHead(x - 1, y) || inHead(x + 1, y) || inHead(x, y - 1) || inHead(x, y + 1))) cv.set(x, y, sk[0]);
  // ears
  if (!o.noEars) { cv.put([sk[0] + sk[0], sk[0] + sk[2], sk[0] + sk[1], sk[0] + sk[0]], 4, 14); cv.put([sk[0] + sk[0], sk[1] + sk[0], sk[1] + sk[0], sk[0] + sk[0]], 26, 14); }
  // features
  const ey = o.eyeY || 14, eye = EYES[o.eyes || 'big'].map(r => r.replace(/e/g, o.iris || 'k'));
  const put = (part, x, y) => part.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== '.') cv.set(x + i, y + j, row[i]); });
  put(eye, 9, ey); put(o.eyeR ? EYES[o.eyeR].map(r => r.replace(/e/g, o.iris || 'k')) : eye, 19, ey);
  const bw = o.brow || H.sh, by = ey - 2 + (o.browDy || 0);
  if (o.brows !== 'none') {
    if (o.brows === 'angry') { put([bw + bw + '..', '..' + bw + bw], 9, by); put(['..' + bw + bw, bw + bw + '..'], 19, by); }
    else if (o.brows === 'cocky') { put([bw + bw + bw + bw], 9, by + 1); put(['.' + bw + bw + bw, bw + '...'], 19, by - 1); }
    else if (o.brows === 'soft') { put(['.' + bw + bw + '.', bw + '..' + '.'], 9, by); put(['.' + bw + bw + '.', '...' + bw], 19, by); }
    else if (o.brows === 'thick') { put([bw + bw + bw + bw, bw + bw + bw + bw], 9, by); put([bw + bw + bw + bw, bw + bw + bw + bw], 19, by); }
    else { put([bw + bw + bw + bw], 9, by); put([bw + bw + bw + bw], 19, by); }
  }
  cv.set(16, 18, sk[1]); cv.set(16, 19, sk[1]); cv.set(15, 19, sk[2]);
  if (o.blush !== false) { cv.set(8, 19, 'p'); cv.set(9, 19, 'p'); cv.set(22, 19, 'p'); cv.set(23, 19, 'p'); }
  put(MOUTHS[o.mouth || 'smile'].map(r => r.replace(/n/g, sk[0]).replace(/d/g, sk[1])), 13, o.mouthY || 21);
  if (o.face) o.face(cv);
  // hair: everything inside the hair ellipse that is outside the face, above the fringe line, or hanging at the sides
  if (H && !H.none) {
    const cx = 15.5, cy = H.cy || 12, rx = H.rx || 11.6, ry = H.ry || 11.4, m = new Cv(32, 32);
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      const e = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2, f = H.fringe(x);
      const top = e <= 1 && y <= cy + 1 && (!inHead(x, y) || y < f);
      const side = !inHead(x, y) && y > cy && y <= (x < 16 ? H.sideL : H.sideR) && Math.abs(x - cx) <= rx - (y > cy + 6 ? (H.taper || 0) * (y - cy - 6) : 0) && Math.abs(x - cx) >= 8;
      const inner = inHead(x, y) && y >= f && y <= (x < 16 ? H.sideL : H.sideR) && (x <= 16 - HW[y] + (H.in || 0) - 1 || x >= 15 + HW[y] - (H.in || 0) + 1) && (H.in || 0) > 0;
      if (top || side || inner) m.set(x, y, 'h'); }
    if (H.shape) H.shape(m);
    const is = (x, y) => m.get(x, y) !== '.';
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) if (is(x, y)) {
      let c = H.mid;
      if (x >= 22 || (y > 14 && x >= 20)) c = H.sh;
      const arc = 4 + 0.045 * (x - 13) ** 2 + (H.shineDy || 0); if (x >= 7 && x <= 19 && y >= arc && y < arc + 2) c = H.li;
      if (!is(x, y + 1) && inHead(x, y + 1)) c = H.sh;                       // fringe edge casts onto the face
      if ((H.strands || []).some(([sx, y0, y1, k]) => y >= y0 && y <= y1 && x === Math.round(sx + (y - y0) * (k || 0)))) c = H.sh;
      cv.set(x, y, c); }
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) if (!is(x, y) && !inHead(x, y) && (is(x - 1, y) || is(x + 1, y) || is(x, y - 1) || is(x, y + 1))) cv.set(x, y, H.out);
    // inside-face boundary at the sides gets a soft shade line instead of an outline
  }
  if (o.over) o.over(cv);
  return { w: 32, h: 32, ax: 0, ay: 0, anims: { idle: still(cv.grid()) } };
}

const RUSSET = { out: 'n', sh: 'r', mid: 'R', li: 'o' };
const jag = (arr, x0 = 6) => x => arr[Math.max(0, Math.min(arr.length - 1, x - x0))];
const disc = (m, cx, cy, r, c = 'h') => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.7) m.set(cx + x, cy + y, c); };
const ell = (m, cx, cy, rx, ry, c = 'h') => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) m.set(x, y, c); };

export function buildPortraits() {
  const kes = portrait({
    bg: ['U', 'b'], coat: ['k', 'c', 'C', 'q'], iris: 'C', mouth: 'smirk', brows: 'soft',
    hair: { ...RUSSET, sideL: 15, sideR: 14, fringe: jag([13, 13, 12, 13, 11, 12, 13, 11, 10, 11, 12, 10, 11, 12, 11, 12, 13, 12, 13, 13]),
      strands: [[10, 5, 10, -0.2], [15, 4, 9, 0.2], [20, 5, 10, 0.3]],
      shape: m => { m.set(14, 0, 'h'); m.set(15, 0, 'h'); m.set(16, 0, 'h'); m.set(17, 1, 'h'); m.set(18, 0, 'h'); m.set(5, 16, 'h'); m.set(26, 15, 'h'); } },
    clothes: cv => {   // orange kerchief, pack straps
      cv.put(P(`.noooooon.\nnoRooooRon\n.nnRooRnn.\n...nRRn...\n....nn....`), 11, 26);
      for (let y = 27; y < 32; y++) { cv.set(6 + (y > 28 ? 0 : 1), y, 'W'); cv.set(5 + (y > 28 ? 0 : 1), y, 'w'); cv.set(25 - (y > 28 ? 0 : 1), y, 'W'); cv.set(26 - (y > 28 ? 0 : 1), y, 'w'); }
    },
    face: cv => { cv.set(21, 20, 'd'); cv.set(10, 20, 'd'); },   // freckles
  });
  const odile = portrait({
    bg: ['H', 'J'], coat: ['u', 'U', 'b', 'B'], iris: 'C', mouth: 'smile', brows: 'soft',
    hair: { ...RUSSET, sideL: 17, sideR: 20, fringe: x => Math.round(8 + (x - 6) * 0.32), strands: [[12, 4, 9, 0.5], [17, 4, 11, 0.5]],
      shape: m => { ell(m, 26.5, 23, 2.2, 3.5); } },
    clothes: cv => {
      cv.put(P(`.uYYYYYYu.\n.uByyyyBu.\n..uBBBBu..`), 11, 26); cv.set(15, 30, 'Y'); cv.set(16, 30, 'L'); cv.set(15, 31, 'y'); cv.set(16, 31, 'Y');
    },
    over: cv => {      // braid over the viewer's-right shoulder, tied with gold
      cv.put(P(`.nnn.\nnRoRn\nnrRrn\nnRoRn\nnrRrn\nnYLYn\n.nRn.\n..n..`), 23, 24);
    },
  });
  const shop = portrait({
    bg: ['c', 'C'], coat: ['u', 'b', 'B', 'f'], iris: '2', eyes: 'closed', mouth: 'smile', brow: '3', brows: 'soft', eyeY: 15,
    hair: { out: '1', sh: '3', mid: '4', li: '5', sideL: 13, sideR: 13, fringe: x => Math.round(7.5 + Math.abs(x - 15.5) * 0.42), strands: [[15, 3, 7, 0], [16, 3, 7, 0]],
      shape: m => { disc(m, 16, 2, 3); disc(m, 15, 2, 3); } },
    clothes: cv => {   // mustard apron bib and straps
      cv.put(P(`.zYYYYYYz.\n.zYLYYYyz.\n.zYYYYYyz.\n.zYYYYYyz.\n.zYYYYYyz.\n.zYYYYYyz.`), 11, 26);
      for (let y = 26; y < 29; y++) { cv.set(10 - (y - 26), y, 'y'); cv.set(21 + (y - 26), y, 'y'); }
    },
    face: cv => { cv.set(7, 19, 'p'); cv.set(24, 19, 'p'); cv.set(8, 20, 'p'); cv.set(23, 20, 'p'); cv.set(8, 12, 'd'); cv.set(23, 12, 'd'); },
  });
  const smith = portrait({
    bg: ['2', '3'], skin: ['n', 'w', 'W', 'M'], coat: ['1', '2', '3', '4'], iris: '0', eyes: 'small', mouth: 'flat', brow: '2', brows: 'thick', blush: false, eyeY: 14,
    hair: { none: true },
    clothes: cv => {   // leather apron
      cv.put(P(`.nRRRRRRn.\n.nRoRRRrn.\n.nRRRRRrn.\n.nRRRRRrn.\n.nRRRRRrn.\n.nRRRRRrn.`), 11, 26);
      for (let y = 26; y < 29; y++) { cv.set(10 - (y - 26), y, 'r'); cv.set(21 + (y - 26), y, 'r'); }
    },
    face: cv => {      // bald shine, big grey moustache
      cv.put(P(`.MtM.\nMttM.\n.MM..`), 9, 6); cv.put(P(`..445544..\n.44555444.\n445....444\n4........4`), 11, 20);
      cv.set(14, 23, 'n'); cv.set(15, 23, 'n'); cv.set(16, 23, 'n'); cv.set(17, 23, 'n');
    },
  });
  const mentor = portrait({
    bg: ['i', 'I'], coat: ['m', 'm', 'Q', 'P'], iris: '2', eyes: 'closed', mouth: 'small', brow: '4', brows: 'soft', eyeY: 15, mouthY: 21,
    hair: { out: '2', sh: '4', mid: '5', li: '6', sideL: 21, sideR: 21, taper: 0.5, fringe: x => Math.round(8 + Math.abs(x - 14) * 0.45), strands: [[14, 3, 8, 0], [8, 9, 18, -0.1], [23, 9, 18, 0.1]] },
    clothes: cv => { cv.put(P(`mQQQPQQQQQQm\n.mQQQPQQQQm.\n..mQQQPQQm..\n...mQQQQm...\n....mQQm....\n.....mm.....`), 10, 26); },
    face: cv => { cv.set(8, 18, 'd'); cv.set(9, 19, 'd'); cv.set(23, 18, 'd'); cv.set(22, 19, 'd'); cv.set(13, 11, 'd'); cv.set(14, 11, 'd'); cv.set(17, 11, 'd'); cv.set(18, 11, 'd'); },
  });
  const official = portrait({
    bg: ['N', 'V'], skin: ['n', 'd', 'S', 'S'], coat: ['1', '2', '3', '4'], iris: 'i', eyes: 'small', mouth: 'flat', brow: '0', brows: 'angry', blush: false, eyeY: 15, browDy: 0,
    hair: { out: '0', sh: '1', mid: '1', li: '3', sideL: 22, sideR: 22, in: 2, rx: 12, fringe: () => 12, strands: [[9, 6, 11, 0], [13, 5, 11, 0], [18, 5, 11, 0], [22, 6, 11, 0]], shineDy: 1 },
    clothes: cv => { cv.put(P(`zYYYYYYYYz\n.zYLYYYyz.\n..zyYYyz..\n...zLYz...\n...zYyz...\n....zz....`), 11, 26); },
  });
  const rival = portrait({
    bg: ['U', 'b'], coat: ['m', 'x', 'X', 'p'], iris: 'B', eyes: 'big', eyeR: 'big', mouth: 'grin', brow: 'y', brows: 'cocky',
    hair: { out: 'z', sh: 'y', mid: 'Y', li: 'L', sideL: 13, sideR: 13, fringe: x => Math.round(11 - (x - 6) * 0.22), strands: [[12, 2, 8, 0.6], [17, 1, 7, 0.6]], shineDy: -2,
      shape: m => { ell(m, 18, 2.5, 9, 3.2); ell(m, 23, 4, 4, 3.5); m.set(27, 2, 'h'); m.set(28, 1, 'h'); } },
    clothes: cv => { cv.put(P(`m66666666m\n.mX6666Xm.\n..mXYYXm..\n...mXXm...\n...mYLm...\n...mXXm...`), 11, 26); cv.put(P(`pp\nXp`), 5, 28); },
  });
  const ferry = portrait({
    bg: ['H', 'J'], skin: ['n', 'd', 's', 's'], coat: ['v', 'g', 'K', 'G'], iris: 'w', eyes: 'small', mouth: 'line', brow: 'n', brows: 'thick', blush: false, eyeY: 14,
    hair: { out: 'n', sh: 'n', mid: 'w', li: 'W', sideL: 24, sideR: 24, in: 2, fringe: () => 11, shineDy: 20,
      shape: m => { for (let y = 19; y <= 26; y++) for (let x = 6; x <= 25; x++) if (inHead(x, y) || (y > 23 && Math.abs(x - 15.5) < 8 - (y - 23) * 1.6)) if (!(y >= 20 && y <= 22 && x >= 13 && x <= 18)) m.set(x, y, 'h'); } },
    clothes: cv => { cv.put(P(`vGGv..vKKv\n.vGGvvKKv.\n..vGGKKv..`), 11, 27); cv.set(15, 30, 'Y'); cv.set(16, 30, 'Y'); },
    over: cv => {      // green oilskin sou'wester
      cv.put(P(`
        .......vvvvvvvvvvvv.......
        .....vvGGGGGGKKKKKKvv.....
        ....vGGlGGGGGKKKKKKKgv....
        ...vGGlGGGGGGKKKKKKKggv...
        ...vGGGGGGGGGKKKKKKKggv...
        ..vvGGGGGGGGKKKKKKKKggvv..
        .vKKvvvvvvvvvvvvvvvvvvggv.
        vKGGGGKKKKKKKKKKKKKKKggggv
        .vvvvvvvvvvvvvvvvvvvvvvvv.`), 3, 1);
      cv.put(P(`.wwww.\nwwwwww`), 13, 19); cv.set(12, 20, 'w'); cv.set(19, 20, 'w');   // moustache
    },
  });
  const kid = portrait({
    bg: ['B', 'f'], coat: ['z', 'y', 'Y', 'L'], iris: 'g', eyes: 'big', mouth: 'open', brow: 'M', brows: 'soft', eyeY: 15, mouthY: 21,
    hair: { out: 'w', sh: 'M', mid: 't', li: 'T', sideL: 17, sideR: 16, rx: 12.4, ry: 12, fringe: jag([14, 13, 14, 12, 13, 14, 12, 13, 11, 12, 13, 12, 13, 14, 12, 13, 14, 13, 14, 14]),
      strands: [[9, 4, 11, -0.2], [13, 3, 10, 0.1], [18, 3, 10, 0.2], [22, 5, 11, 0.3]],
      shape: m => { for (const [x, y] of [[9, 0], [10, 0], [13, 0], [14, 0], [19, 0], [20, 0], [22, 1], [4, 6], [3, 9], [27, 7], [28, 10], [4, 17], [27, 17], [5, 18]]) m.set(x, y, 'h'); } },
    clothes: cv => { cv.put(P(`.zLLYYYYz.\n..zzYYzz..`), 11, 26); },
    face: cv => { for (const [x, y] of [[11, 19], [13, 19], [12, 20], [19, 19], [21, 19], [20, 20]]) cv.set(x, y, 'd'); },
  });
  return { kes, odile, shop, smith, mentor, official, rival, ferry, kid };
}
