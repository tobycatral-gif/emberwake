// Chapter 3 props (The Ledger Stacks). Outlines: n (wood, leather, paper), z (brass, bronze), u (ink, glass), v (green glass). Contact shadow: W.
import { Cv, P, PW, ell, ball, stamp, anim, still, rnd, mod, prop, put, seg, limb, bevel, rime, star, L } from './c23lib.mjs';
import { bellBody } from './ch2_props.mjs';
const SH = 'W';

// a closed ledger seen from the front-side: w wide, h tall, cover colours [light, dark], page edge on the right
function ledger(T, x, y, w, h, cv) { T.rect(x, y, w, h, cv[1]); T.rect(x, y, w, 1, cv[0]); T.rect(x + w - 2, y + 1, 2, h - 2, 'T'); if (h > 3) T.rect(x + w - 2, y + h - 2, 2, 1, 't'); T.set(x + 1, y + Math.floor(h / 2), 'y'); }
const COVERS = [['R', 'r'], ['b', 'U'], ['M', 'W'], ['K', 'g'], ['Q', 'm']];

// ------------------------------------------------------------------ c3_scale 32x40: brass balance, one pan weighed down with ledgers
function scale() {
  const c = L(32, 40), B = L(32, 40), S = L(32, 40);
  ell(c, 15.5, 37.4, 9, 1.8, SH);
  // plinth and column
  B.rect(9, 34, 14, 3, 'y'); B.rect(9, 34, 14, 1, 'Y'); B.rect(11, 31, 10, 3, 'y'); B.rect(11, 31, 10, 1, 'Y'); B.rect(19, 32, 2, 2, 'z'); B.rect(20, 35, 3, 2, 'z');
  B.rect(15, 8, 2, 23, 'y'); B.rect(15, 8, 1, 23, 'Y'); B.rect(14, 18, 4, 2, 'Y'); B.rect(14, 27, 4, 2, 'y');
  put(B, [[15, 3, 'YY'], [14, 4, 'YLYy'], [14, 5, 'YYyy'], [15, 6, 'yy'], [15, 7, 'Yy']]);                 // finial
  // beam, tilted: left end low
  for (let x = 3; x <= 28; x++) { const y = Math.round(10.5 - (x - 15.5) * 0.14); B.set(x, y, 'Y'); B.set(x, y + 1, 'y'); }
  put(B, [[2, 11, 'Y'], [2, 12, 'y'], [29, 8, 'Y'], [29, 9, 'y']]);
  stamp(c, B, 'z');
  // chains (the near ones; the ledgers hide the rest)
  for (let i = 0; i < 11; i++) c.set(Math.round(2 - i * 0.18), 13 + i, i % 2 ? 'z' : 'y');
  for (let i = 0; i < 4; i++) c.set(Math.round(3 + i * 0.9), 13 + i, i % 2 ? 'y' : 'z');
  for (let i = 0; i < 9; i++) { c.set(Math.round(28 - i * 0.5), 10 + i, i % 2 ? 'y' : 'z'); c.set(Math.round(29 + i * 0.25), 10 + i, i % 2 ? 'z' : 'y'); }
  // pans
  const pan = (x, y) => { const Pn = L(32, 40); Pn.rect(x, y, 10, 1, 'Y'); Pn.rect(x + 1, y + 1, 8, 1, 'y'); Pn.rect(x + 2, y + 2, 6, 1, 'z'); Pn.set(x + 1, y, 'L'); stamp(c, Pn, 'z'); };
  // left pan: two ledgers; right pan: a single white feather
  ledger(S, 1, 19, 8, 3, COVERS[0]); ledger(S, 2, 16, 7, 3, COVERS[1]); stamp(c, S, 'n');
  pan(0, 23); pan(23, 18);
  put(c, [[25, 16, '66'], [26, 15, '665'], [27, 14, '65'], [28, 17, '5'], [24, 17, '4']]);
  // rime
  put(c, [[4, 10, 'FF'], [9, 9, 'F'], [20, 8, 'FF'], [26, 7, 'F'], [15, 2, 'F'], [9, 33, 'F'], [12, 30, 'FF'], [22, 33, 'f']]);
  return c.grid();
}

// ------------------------------------------------------------------ c3_bell 32x40: "the Reckoner", the Fourth Bell. Tall, tally-banded, snowed under with paper, an ink run down one side.
function bell(f) {
  const c = L(32, 40), B = L(32, 40), S = L(32, 40);
  ell(c, 15.5, 37, 13, 2.2, SH);
  for (let y = 0; y < 6; y++) c.set(15 + (y % 2), y, y % 2 ? '3' : '4'), c.set(16 - (y % 2), y, '2');
  put(B, [[13, 4, 'yYYyzz'], [12, 5, 'yY..yz'], [12, 6, 'yY..yz'], [13, 7, 'yYyyzz']]);
  bellBody(B, 15.5, 8, 28, [[0, 4.5], [0.1, 7], [0.3, 7.6], [0.7, 8.4], [0.88, 10], [1, 11.5]], { bands: [0.22, 0.5, 0.56] });
  // tally marks engraved between the bands
  for (let x = 9; x <= 22; x += 2) { if ((x - 9) % 10 === 8) continue; B.set(x, 18, 'z'); B.set(x, 19, 'z'); B.set(x, 20, 'z'); }
  B.rect(8, 21, 0, 0, 'z');
  stamp(c, B, 'z');
  put(c, [[7, 36, 'nnnnnnnnnnnnnnnnnn'], [9, 37, 'nnnnnnnnnnnnnn']]);
  // ink run from the shoulder
  put(c, [[19, 11, 'U'], [19, 12, 'Ub'], [20, 13, 'U'], [20, 14, 'U'], [20, 15, 'Ub'], [21, 16, 'U'], [21, 17, 'u'], [21, 24, 'U'], [21, 25, 'U'], [22, 26, 'u']]);
  // paper snow on the crown and drifted at the foot
  put(S, [[11, 8, '666665'], [10, 9, '66T6665T'], [9, 10, '5'], [18, 10, '5'], [1, 33, '666'], [0, 34, '6T665'], [0, 35, '56665T'], [1, 36, '5T55'], [25, 34, '6665'], [24, 35, '66T665'], [25, 36, '55T5'], [13, 35, '665'], [12, 36, '6T65']]);
  stamp(c, S, 'n');
  put(c, [[2, 35, '4'], [26, 35, '4'], [12, 9, '4'], [15, 9, '44']]);
  put(c, [[12, 3, 'FF'], [14, 3, 'F'], [8, 12, 'F'], [7, 30, 'F'], [7, 31, 'f'], [23, 31, 'F']]);
  if (f) star(c, 9, 15, 'L'); else put(c, [[9, 15, '6']]);
  return c.grid();
}

// ------------------------------------------------------------------ c3_tenders_roll 24x32: the Tenders' Roll open on a lectern; one page cut out
function roll(f) {
  const c = L(24, 32), W_ = L(24, 32), Bk = L(24, 32);
  ell(c, 11.5, 29.6, 8, 1.6, SH);
  // lectern: foot, post, sloped top
  W_.rect(5, 27, 14, 2, 'W'); W_.rect(5, 27, 14, 1, 'M'); W_.rect(8, 25, 8, 2, 'W'); W_.rect(8, 25, 8, 1, 'M');
  W_.rect(10, 15, 4, 10, 'W'); W_.rect(10, 15, 1, 10, 'M'); W_.rect(13, 15, 1, 10, 'w'); W_.rect(9, 19, 6, 1, 'y');
  W_.rect(2, 12, 20, 3, 'W'); W_.rect(2, 12, 20, 1, 't'); W_.rect(2, 14, 20, 1, 'w');
  stamp(c, W_, 'n');
  // the book: red leather, two pages tipped toward us
  Bk.rect(2, 3, 20, 9, 'x'); Bk.rect(2, 3, 20, 1, 'X'); Bk.rect(2, 11, 20, 1, 'm');
  Bk.rect(3, 4, 8, 7, 'T'); Bk.rect(13, 4, 8, 7, 'T'); Bk.rect(3, 4, 8, 1, '6'); Bk.rect(13, 4, 8, 1, '6'); Bk.rect(11, 4, 2, 7, 't');
  stamp(c, Bk, 'n');
  // writing on the left page; the right page is a cut stub with a clean blank beneath
  put(c, [[4, 6, 'MMMMMM'], [4, 8, 'MMMM.M'], [4, 9, 'MMMMM'], [13, 4, 'tt'], [13, 5, 'tM'], [13, 6, 'tt'], [13, 7, 'tM'], [13, 8, 'tt'], [13, 9, 'tM'], [13, 10, 'tt'], [15, 5, '666666'], [15, 6, '666666'], [15, 7, '666666'], [15, 8, '666666'], [15, 9, '666666']]);
  put(c, [[11, 11, 'X'], [11, 12, 'X'], [12, 13, 'X'], [11, 14, 'x']]);                                    // ribbon marker
  put(c, [[2, 2, 'FF'], [7, 2, 'F'], [19, 2, 'FFF'], [1, 11, 'F']]);
  if (f) { star(c, 7, 2, 'L'); put(c, [[18, 1, 'L']]); } else { star(c, 18, 1, 'L'); put(c, [[6, 1, 'L']]); }
  return c.grid();
}

// ------------------------------------------------------------------ c3_book_stack 16x20: ledgers stacked askew, paper snow on top
function bookStack() {
  const c = L(16, 20), T = L(16, 20);
  ell(c, 7.5, 18.2, 6.5, 1.3, SH);
  ledger(T, 1, 14, 13, 4, COVERS[2]); ledger(T, 2, 10, 12, 4, COVERS[1]); ledger(T, 1, 7, 11, 3, COVERS[0]); ledger(T, 3, 3, 10, 4, COVERS[3]);
  stamp(c, T, 'n');
  const S = L(16, 20); put(S, [[4, 2, '6665'], [5, 1, '665'], [9, 2, '5']]); stamp(c, S, 'n');
  put(c, [[2, 6, 'F'], [13, 9, 'f'], [5, 1, 'F']]);
  return c.grid();
}

// ------------------------------------------------------------------ c3_desk 32x24: a clerk's desk: inkwell, quill, a page mid-sum
function desk() {
  const c = L(32, 24), T = L(32, 24);
  c.rect(3, 22, 26, 1, SH); c.rect(1, 21, 30, 1, SH);
  T.rect(1, 7, 30, 4, 'M'); T.rect(1, 7, 30, 1, 't'); T.rect(1, 10, 30, 1, 'W');
  T.rect(2, 11, 28, 9, 'W'); T.rect(2, 11, 28, 1, 'w'); T.rect(2, 11, 1, 9, 'M'); T.rect(28, 12, 2, 8, 'w');
  T.rect(4, 13, 10, 5, 'M'); T.rect(4, 17, 10, 1, 'w'); T.rect(17, 13, 10, 5, 'M'); T.rect(17, 17, 10, 1, 'w');
  put(T, [[8, 15, 'Yy'], [21, 15, 'Yy']]);
  T.rect(2, 20, 3, 2, 'w'); T.rect(27, 20, 3, 2, 'w');
  stamp(c, T, 'n');
  // on the top: a page, an inkwell, a quill, a short stack
  const O = L(32, 24); put(O, [[5, 6, 'TTTTTTT'], [5, 7, '6T6666T'].slice(0, 7), [6, 8, 'TTTTTT']]); stamp(c, O, 'n');
  put(c, [[6, 7, 'MMM.M'], [6, 8, 'MM']]);
  const I = L(32, 24); put(I, [[15, 4, 'yy'], [14, 5, 'UbUU'], [14, 6, 'UUUu'], [14, 7, 'UUuu']]); stamp(c, I, 'u');
  const Q = L(32, 24); seg(Q, 16, 4, 20, 0, 1, '6'); put(Q, [[19, 1, '65'], [20, 0, '65'], [18, 2, '65']]); stamp(c, Q, '3');
  const S = L(32, 24); ledger(S, 22, 5, 8, 3, COVERS[0]); ledger(S, 23, 2, 7, 3, COVERS[2]); stamp(c, S, 'n');
  put(c, [[2, 6, 'FF'], [28, 6, 'F'], [24, 1, 'FF'], [11, 6, 'f']]);
  return c.grid();
}

// ------------------------------------------------------------------ c3_ladder 16x40: a rolling library ladder standing free
function ladder() {
  const c = L(16, 40), T = L(16, 40);
  c.rect(2, 38, 12, 1, SH); c.rect(4, 39, 8, 1, SH);
  for (let y = 1; y < 38; y++) { const sp = Math.round(3.4 - y * 0.035); T.set(sp, y, 't'); T.set(sp + 1, y, 'W'); T.set(15 - sp - 1, y, 'M'); T.set(15 - sp, y, 'w'); }
  for (let y = 5; y < 37; y += 5) { const sp = Math.round(3.4 - y * 0.035); for (let x = sp + 2; x < 15 - sp - 1; x++) { T.set(x, y, 't'); T.set(x, y + 1, 'W'); } }
  stamp(c, T, 'n');
  put(c, [[2, 37, '1'], [13, 37, '1'], [3, 0, 'F'], [4, 0, 'F'], [11, 0, 'F'], [6, 4, 'FF'], [8, 9, 'F']]);
  return c.grid();
}

// ------------------------------------------------------------------ c3_paper_pile 24x14: a low drift of loose pages (walk-through decor)
function paperPile(f) {
  const c = L(24, 14), T = L(24, 14);
  put(c, [[3, 12, 'WWWWWWWWWWWWWWWWWW'], [6, 13, 'WWWWWWWWWWWW']]);
  put(T, [[8, 5, '66665'], [5, 6, '6666T6665'], [3, 7, '66T6666665666'], [2, 8, '5666656T66666665'], [1, 9, '666T6665666656T6665'], [1, 10, '5T5566T5565T55T655T'], [2, 11, '555T5555T555T555']]);
  stamp(c, T, 'n');
  put(c, [[6, 8, '4'], [12, 7, '44'], [15, 9, '4'], [8, 10, '44'], [9, 6, '4']]);
  const F_ = L(24, 14); put(F_, f ? [[17, 1, '66'], [16, 2, '665'], [17, 3, '5']] : [[18, 3, '665'], [18, 4, '66'], [19, 5, '5']]); stamp(c, F_, 'n');   // one page lifting off
  return c.grid();
}

// ------------------------------------------------------------------ c3_inkwell 16x16: a floor-standing ink jar with a quill in it
function inkwell() {
  const c = L(16, 16), T = L(16, 16), Q = L(16, 16);
  ell(c, 7.5, 14.3, 5.5, 1.2, SH);
  seg(Q, 9, 6, 13, 0, 1, '6'); put(Q, [[12, 1, '65'], [11, 2, '665'], [10, 3, '65'], [13, 0, '6']]); stamp(c, Q, '3');
  ball(T, 7.5, 10, 5, 3.8, ['u', 'U', 'b']); T.rect(5, 5, 5, 2, 'y'); T.rect(5, 5, 5, 1, 'Y'); T.rect(6, 4, 3, 1, 'u');
  put(T, [[5, 8, 'B'], [4, 9, 'B']]);
  stamp(c, T, 'u');
  put(c, [[5, 5, 'z'], [9, 5, 'z'].slice(0, 3), [12, 13, 'U'], [13, 14, 'u'], [5, 4, 'F']]);
  return c.grid();
}

// ------------------------------------------------------------------ c3_lamp 16x32: brass reading lamp with a green glass shade
function lamp(f) {
  const c = L(16, 32), B = L(16, 32), G = L(16, 32);
  ell(c, 7.5, 30.2, 5, 1.3, SH);
  B.rect(4, 28, 8, 2, 'y'); B.rect(4, 28, 8, 1, 'Y'); B.rect(6, 26, 4, 2, 'y'); B.rect(7, 10, 2, 16, 'y'); B.rect(7, 10, 1, 16, 'Y'); B.rect(6, 17, 4, 1, 'Y');
  stamp(c, B, 'z');
  // glow under the shade, then the shade
  put(c, f ? [[5, 10, 'YLLLLY'], [6, 11, 'YLLY'], [7, 12, 'YY']] : [[5, 10, 'LL6LLL'], [5, 11, 'YLLLLY'], [6, 12, 'YLLY']]);
  for (let y = 3; y <= 9; y++) { const hw = 2 + (y - 3) * 0.75; for (let x = Math.ceil(7.5 - hw); x <= Math.floor(7.5 + hw); x++) { const u = (x - 7.5) / hw; G.set(x, y, u < -0.5 ? 'G' : u < 0.3 ? 'K' : 'g'); } }
  put(G, [[6, 4, 'l'], [5, 6, 'l'], [5, 7, 'l']]);
  stamp(c, G, 'v');
  put(c, [[7, 1, 'YY'], [6, 2, 'F'], [7, 2, 'yy'], [4, 4, 'F'], [3, 6, 'F']]);
  return c.grid();
}

// ------------------------------------------------------------------ c3_high_desk 48x48: Foolscap's towering desk (boss arena set piece)
function highDesk() {
  const c = L(48, 48), T = L(48, 48);
  c.rect(2, 46, 44, 1, SH); c.rect(5, 47, 38, 1, SH);
  // carcass
  T.rect(3, 16, 42, 30, 'W'); T.rect(3, 16, 1, 30, 'M'); T.rect(42, 17, 3, 29, 'w'); T.rect(3, 44, 42, 2, 'w');
  // panels
  for (const [x, w] of [[6, 10], [19, 10], [32, 10]]) { T.rect(x, 21, w, 20, 'w'); T.rect(x + 1, 22, w - 2, 18, 'W'); T.rect(x + 1, 22, w - 2, 1, 'M'); T.rect(x + 1, 22, 1, 18, 'M'); }
  // the sloped writing top and its brass rail
  T.rect(1, 11, 46, 5, 'M'); T.rect(1, 11, 46, 1, 't'); T.rect(1, 15, 46, 1, 'w');
  stamp(c, T, 'n');
  const Br = L(48, 48); Br.rect(2, 8, 44, 1, 'Y'); for (const x of [2, 12, 23, 34, 45]) { Br.rect(x, 8, 1, 3, 'y'); Br.set(x, 7, 'Y'); } stamp(c, Br, 'z');
  // brass scales emblem on the middle panel
  put(c, [[23, 25, 'YY'], [20, 26, 'YYYYYYYY'], [20, 27, 'y..yy..y'], [20, 28, 'y..yy..y'], [19, 29, 'yyy.yy.yyy'].slice(0, 3), [26, 29, 'yyy'], [23, 29, 'yy'], [23, 30, 'yy'], [23, 31, 'yy'], [22, 32, 'yyyy'], [21, 33, 'zyyyyz']]);
  put(c, [[9, 30, 'Yy'], [35, 30, 'Yy'], [10, 31, 'z'], [36, 31, 'z']]);                                      // drawer pulls
  // on the desk: a huge open ledger, ledger stacks, an inkwell with quills, a green visor lamp
  const Bk = L(48, 48); Bk.rect(14, 3, 20, 8, 'x'); Bk.rect(14, 3, 20, 1, 'X'); Bk.rect(15, 4, 8, 6, 'T'); Bk.rect(25, 4, 8, 6, 'T'); Bk.rect(15, 4, 8, 1, '6'); Bk.rect(25, 4, 8, 1, '6'); Bk.rect(23, 4, 2, 6, 't'); stamp(c, Bk, 'n');
  put(c, [[16, 6, 'MMMMM'], [16, 8, 'MMM.M'], [26, 6, 'MMMM'], [26, 7, 'UU'], [26, 8, 'MMMMM'], [30, 8, 'x']]);
  const S = L(48, 48); ledger(S, 2, 7, 10, 3, COVERS[1]); ledger(S, 3, 4, 9, 3, COVERS[2]); ledger(S, 2, 1, 9, 3, COVERS[0]); ledger(S, 37, 7, 9, 3, COVERS[3]); stamp(c, S, 'n');
  const I = L(48, 48); put(I, [[39, 2, 'yy'], [38, 3, 'UbUU'], [38, 4, 'UUUu'], [38, 5, 'UUuu'], [38, 6, 'uuuu']]); stamp(c, I, 'u');
  const Q = L(48, 48); seg(Q, 40, 2, 44, -2, 1, '6'); put(Q, [[43, 0, '65'], [42, 1, '65'], [41, 0, '6']]); stamp(c, Q, '3');
  // paper snow on the ledges, ink drips down the front, rime
  const Sn = L(48, 48); put(Sn, [[4, 0, '6665'], [5, 10, '66656'], [34, 10, '5666'], [28, 15, '665'], [8, 15, '5665']]); stamp(c, Sn, 'n');
  put(c, [[17, 16, 'U'], [17, 17, 'U'], [17, 18, 'u'], [30, 16, 'U'], [30, 17, 'U'], [30, 18, 'U'], [30, 19, 'u'], [41, 16, 'U'], [41, 17, 'u']]);
  put(c, [[1, 10, 'FF'], [44, 10, 'FFF'], [20, 7, 'F'], [2, 15, 'F'], [45, 15, 'f'], [13, 2, 'F'], [34, 2, 'FF']]);
  return c.grid();
}

// ------------------------------------------------------------------ c3_stamp 32x32: Foolscap's great stamp, standing on its inked face
function stampProp(f) {
  const c = L(32, 32), T = L(32, 32), B = L(32, 32);
  ell(c, 15.5, 29.6, 12, 2, SH);
  // knob and turned handle
  ball(T, 15.5, 5, 4.6, 3.8, ['w', 'W', 'M']); T.rect(13, 9, 5, 7, 'W'); T.rect(13, 9, 1, 7, 'M'); T.rect(17, 9, 1, 7, 'w'); T.rect(12, 12, 7, 1, 'M');
  stamp(c, T, 'n');
  // brass block
  B.rect(5, 16, 22, 10, 'y'); B.rect(5, 16, 22, 2, 'Y'); B.rect(5, 16, 2, 10, 'Y'); B.rect(24, 18, 3, 8, 'z'); B.rect(5, 24, 22, 2, 'z'); B.rect(9, 19, 13, 4, 'z'); B.rect(10, 20, 11, 2, 'y'); put(B, [[6, 17, 'L'], [11, 20, 'Y'], [14, 20, 'Y'], [17, 20, 'Y']]);
  stamp(c, B, 'z');
  // the inked rubber face and a ring of red ink round it
  c.rect(5, 27, 22, 2, 'x'); c.rect(5, 27, 22, 1, 'X'); c.rect(4, 26, 24, 1, 'm');
  put(c, f ? [[2, 29, 'x'], [28, 29, 'xX'], [1, 30, 'm'], [8, 30, 'x']] : [[3, 29, 'xx'], [29, 29, 'x'], [22, 30, 'x'], [30, 30, 'm']]);
  put(c, [[13, 1, 'FF'], [12, 2, 'F'], [6, 15, 'FFF'], [20, 15, 'FF'], [26, 15, 'f']]);
  return c.grid();
}

export const PROPS = {
  c3_scale: prop(32, 40, 16, 38, [-8, -6, 16, 6], { idle: still(scale()) }),
  c3_bell: prop(32, 40, 16, 38, [-12, -8, 24, 8], { idle: anim(600, [bell(0), bell(1)]) }),
  c3_tenders_roll: prop(24, 32, 12, 30, [-7, -5, 14, 5], { idle: anim(500, [roll(0), roll(1)]) }),
  c3_book_stack: prop(16, 20, 8, 18, [-6, -5, 12, 5], { idle: still(bookStack()) }),
  c3_desk: prop(32, 24, 16, 22, [-14, -8, 28, 8], { idle: still(desk()) }),
  c3_ladder: prop(16, 40, 8, 38, [-5, -3, 10, 3], { idle: still(ladder()) }),
  c3_paper_pile: prop(24, 14, 12, 12, null, { idle: anim(600, [paperPile(0), paperPile(1)]) }),
  c3_inkwell: prop(16, 16, 8, 14, [-5, -4, 10, 4], { idle: still(inkwell()) }),
  c3_lamp: prop(16, 32, 8, 30, [-4, -4, 8, 4], { idle: anim(300, [lamp(0), lamp(1)]) }),
  c3_high_desk: prop(48, 48, 24, 46, [-22, -10, 44, 10], { idle: still(highDesk()) }),
  c3_stamp: prop(32, 32, 16, 30, [-11, -6, 22, 6], { idle: anim(400, [stampProp(0), stampProp(1)]) }),
};
