// COPPERTUB, Bellkeeper of the Sixth Bell: a giant hermit crab under an upturned copper wash-tub, carrying a wash paddle.
// 64x64 cell, feet anchor (32,58). Faces the camera. Rimed (frost-blue crab, iced tub) while fighting; the `dead` pose is thawed:
// warm coral crab, clean copper, relaxed and blinking.
// Anims: idle, move, tell1/atk1 (Paddle Slam), tell2/atk2 (Suds Wave), tell3/atk3 (Tub Charge), hurt, phase, dead, hide, stun.
import { Cv, P, PW, ell, ball, stamp, anim, flipH, recolor, rnd, mod, prop } from './envlib.mjs';
const W = 64, H = 64;
const put = (c, list) => { for (const [x, y, s] of list) for (let i = 0; i < s.length; i++) c.set(x + i, y, s[i]); return c; };
const L = () => new Cv(W, H);

// ------------------------------------------------------------------ the tub (truncated cone, open side down)
// o: cx, ry (rim centre y), h (height), tilt (top shifted sideways), et (top ellipse y-radius), frost
function drawTub(c, o) {
  const T = L(), cx = o.cx, ry = o.ry, h = o.h ?? 22, tilt = o.tilt || 0, rb = 21, eb = 5.2, rt = 14.5, et = o.et ?? 4.4, tcx = cx + tilt, tcy = ry - h;
  for (let s = 0; s <= 260; s++) { const t = s / 260, w = rt + (rb - rt) * t, e = et + (eb - et) * t, ccx = tcx + (cx - tcx) * t, cy = tcy + (ry - tcy) * t;
    for (let k = -160; k <= 160; k++) { const u = k / 160, x = Math.round(ccx + u * w), y = Math.round(cy + e * Math.sqrt(1 - u * u));
      let col = u < -0.86 ? 'R' : u < -0.5 ? 'o' : u < 0.3 ? 'R' : 'r';
      if (u > 0.86) col = 'n';
      if (u > -0.74 && u < -0.62 && t > 0.3 && t < 0.62) col = 'L';                       // specular streak
      if (u > -0.74 && u < -0.66 && t > 0.08 && t < 0.14) col = 'Y';
      const band = (t > 0.2 && t < 0.27) || (t > 0.72 && t < 0.79);
      if (band) col = u < -0.5 ? 'L' : u < 0.3 ? 'Y' : u < 0.86 ? 'y' : 'z';              // brass hoops
      if (t > 0.94) col = u < -0.4 ? 'Y' : u < 0.4 ? 'o' : 'R';                           // rolled lip
      if (!band && t > 0.36 && t < 0.42 && Math.abs(mod(k, 40) - 20) < 3 && u > -0.4) col = 'r';   // rivet row
      T.set(x, y, col); } }
  // dents
  put(T, [[Math.round(cx + 6), ry - 9, 'rr'], [Math.round(cx + 5), ry - 8, 'r'], [Math.round(cx - 3 + tilt / 2), ry - 13, 'r']]);
  // top face (the tub's bottom)
  ell(T, tcx, tcy, rt, et, (x, y, nx, ny) => { const d = nx * nx + ny * ny, lit = nx * 0.5 + ny * 0.85; return d > 0.72 ? (lit > 0.2 ? 'R' : 'Y') : lit > 0.35 ? 'R' : 'o'; });
  if (o.frost) {
    ell(T, tcx - 1.5, tcy - 0.4, rt - 3, Math.max(1.5, et - 1.4), (x, y, nx, ny) => (nx * 0.5 + ny * 0.9 > 0.55 ? 'f' : nx * 0.6 + ny * 0.8 < -0.45 ? '6' : 'F'));   // ice cap: lit rim, blue shade
    put(T, [[Math.round(tcx + 2), Math.round(tcy), 'ff'], [Math.round(tcx + 4), Math.round(tcy) - 1, 'f'], [Math.round(tcx - 6), Math.round(tcy) + 1, 'f']]);
    for (const [u, n] of [[-0.9, 3], [-0.62, 5], [-0.3, 2], [0.05, 4], [0.42, 3], [0.8, 2]]) { const x = Math.round(tcx + u * rt), y0 = Math.round(tcy + et * Math.sqrt(1 - u * u));
      for (let i = 0; i < n; i++) T.set(x + (tilt ? Math.round(-tilt * i / h) : 0), y0 + i, i === n - 1 ? 'f' : 'F'); }                        // melt-runs frozen down the side
    put(T, [[Math.round(cx - 13), ry - 6, 'F'], [Math.round(cx - 14), ry - 5, 'FF'], [Math.round(cx + 9), ry - 15, 'F'], [Math.round(cx + 12), ry - 4, 'f']]);
  }
  // side handles
  const hy = Math.round(ry - h * 0.5), hwid = rt + (rb - rt) * 0.5, hc = (tcx + cx) / 2;
  const Hn = L();
  for (const s of [-1, 1]) { const hx = Math.round(hc + s * (hwid + 1)); put(Hn, [[hx - (s < 0 ? 1 : 0), hy - 2, 'YY'], [hx + (s < 0 ? -2 : 2), hy - 1, 'Y'], [hx + (s < 0 ? -2 : 2), hy, 'y'], [hx + (s < 0 ? -2 : 2), hy + 1, 'y'], [hx - (s < 0 ? 1 : 0), hy + 2, 'yy']]); }
  stamp(c, Hn, 'z');
  stamp(c, T, 'n');
  if (o.frost) for (const [u, n] of [[-0.78, 3], [-0.5, 2], [0.55, 4], [0.8, 2], [-0.2, 2]]) { const x = Math.round(cx + u * rb), y0 = Math.round(ry + eb * Math.sqrt(1 - u * u)) + 1;
    for (let i = 0; i < n; i++) c.set(x, y0 + i, i === n - 1 ? 'f' : 'F'); }                                                                  // icicles on the rim
}

// ------------------------------------------------------------------ crab parts (frost-blue: u outline, b/B/f/F)
const CLAW = PW(16, `
  ...uuuu....uuu..
  ..ufFfBu..uBBbu.
  .ufFffBBu.uBBBbu
  .ufffBBBu.uBBBbu
  ufffBBBBBuBBBBbu
  uBfBBBBBBBBBBbbu
  uBBBBBBBBBBBBbbu
  uBBBBBBBBBBBbbbu
  .uBBBBBBBBBbbbu.
  ..uBBBBBBbbbbu..
  ...ubbbbbbbbu...
  ....uuuuuuuu....`);
const CLAW_GRIP = PW(16, `
  ...uuuuuuuuuu...
  ..ufFfBBBBBBbu..
  .ufFffBBBBBBBbu.
  .ufffBBBuBBBBbu.
  ufffBBBBuBBBBBbu
  uBfBBBBBBBBBBbbu
  uBBBBBBBBBBBBbbu
  uBBBBBBBBBBBbbbu
  .uBBBBBBBBBbbbu.
  ..uBBBBBBbbbbu..
  ...ubbbbbbbbu...
  ....uuuuuuuu....`);
const CLAW_OPEN = PW(16, `
  ..uuu......uuu..
  .ufFBu....uBBbu.
  ufFfBBu..uBBBBbu
  uffBBBu..uBBBbbu
  ufBBBBBuuBBBBbbu
  uBfBBBBBBBBBBbbu
  uBBBBBBBBBBBBbbu
  uBBBBBBBBBBBbbbu
  .uBBBBBBBBBbbbu.
  ..uBBBBBBbbbbu..
  ...ubbbbbbbbu...
  ....uuuuuuuu....`);
// eye, 8x8, drawn for the viewer's-left eye and mirrored for the other. kinds: angry, wide, shut, happy, blink, dizzy
const EYES = {
  angry: P(`
    ..uuuu..
    .uBBBBu.
    uuuBBBBu
    u66uuBBu
    u6666uuu
    u660066u
    .u6006u.
    ..uuuu..`),
  wide: P(`
    ..uuuu..
    .u6666u.
    u666666u
    u660066u
    u660066u
    u666666u
    .u6556u.
    ..uuuu..`),
  happy: P(`
    ..uuuu..
    .u6666u.
    u666666u
    u660006u
    u660606u
    u660006u
    .u6556u.
    ..uuuu..`),
  blink: P(`
    ..uuuu..
    .uffffu.
    uffffffu
    uffffffu
    uuffffuu
    ufuuuufu
    .uffffu.
    ..uuuu..`),
  shut: P(`
    ..uuuu..
    .uffffu.
    ufuffffu
    uffuuffu
    uffffuuu
    uffuuffu
    .uufffu.
    ..uuuu..`),
  dizzy: P(`
    ..uuuu..
    .u6666u.
    u6uuuu6u
    u6u66u6u
    u6u6uu6u
    u6u6666u
    .u6uuuu.
    ..uuuu..`),
};
function eye(c, x, y, kind, look = [0, 0], right = false) {
  let g = EYES[kind] || EYES.angry;
  if ((kind === 'wide' || kind === 'happy') && (look[0] || look[1])) {      // slide the pupil
    const a = EYES[kind].map(r => r.split('')), pup = [];
    for (let j = 1; j < 7; j++) for (let i = 1; i < 7; i++) if (a[j][i] === '0') { pup.push([i, j]); a[j][i] = '6'; }
    for (const [i, j] of pup) { const ni = i + look[0], nj = j + look[1]; if (a[nj] && (a[nj][ni] === '6' || a[nj][ni] === '5')) a[nj][ni] = '0'; }
    if (kind === 'happy') { const [i, j] = pup[0]; a[j + look[1]][i + look[0]] = '6'; a[j + 1 + look[1]][i + 1 + look[0]] = '0'; }
    g = a.map(r => r.join(''));
  }
  c.put(right ? flipH(g) : g, x, y);
}
// wash paddle from the gripping hand (hx,hy) along angle ang (degrees, 0 = right, -90 = up)
function paddle(c, hx, hy, ang, frost = true) {
  const Pd = L(), a = ang * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), HL = 12, BL = 17, BW = 5.2;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const dx = x - hx, dy = y - hy, al = dx * ux + dy * uy, ac = -dx * uy + dy * ux;
    if (al >= -3 && al <= HL && Math.abs(ac) <= 1.0) Pd.set(x, y, ac < -0.2 || (ac <= 0.2 && uy > 0.5) ? 'M' : 'W');
    else if (al > HL && al <= HL + BL) { const e = Math.min(al - HL, HL + BL - al); if (Math.abs(ac) <= BW - (e < 1.2 ? 1.2 : 0)) {
      const side = ac * (Math.abs(ux) > 0.7 ? 1 : -ux * 0 + 1), lit = (-uy * ac * -1 + ux * ac) ;   // across-axis direction relative to the light (top-left)
      const nx = -uy, ny = ux, d = ac * (nx * 0.6 + ny * 0.8);                                      // >0 = toward the shaded side
      let col = d > BW * 0.45 ? 'W' : d < -BW * 0.5 ? 'T' : 't';
      if (Math.abs(Math.abs(ac) - 2) < 0.6 && al > HL + 3 && al < HL + BL - 4 && Math.round(al) % 5 < 3) col = 'M';   // drain slots
      if (frost && al > HL + BL - 4 && rnd(x, y, 8) < 0.6) col = (x + y) % 3 ? 'F' : '6';
      Pd.set(x, y, col); } } }
  stamp(c, Pd, 'n');
}
// thick limb segment
function seg(Lr, x0, y0, x1, y1, th, col) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
  for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n); Lr.rect(x, y, th, th, col); } }
function puff(c, x, y, r) { const Pf = L(); ball(Pf, x, y, r, r * 0.85, ['5', '6', '6']); stamp(c, Pf, '4'); }
function star(c, x, y, col = 'L') { put(c, [[x, y - 1, col], [x - 1, y, col + '6' + col], [x, y + 1, col]]); }

// ------------------------------------------------------------------ pose composer
// o: dx, tubDy, bodyDy, tilt, et, h, legs (-1 still | 0/1 walk phase | 'wide' | 'tuck'), eye, look, eyeDy, mouth, clawL/clawR [x,y] (+Part),
//    paddle {hx,hy,ang,over,loose} | null, thaw, headBehind, hide, fx(c,cx,ry)
function boss(o = {}) {
  const c = L(), cx = 30 + (o.dx || 0), ry = 35 + (o.tubDy || 0), bd = o.bodyDy || 0, GY = 57, frost = !o.thaw, hy = ry + 9 + bd;
  const tint = lay => { if (!o.thaw) return lay; const t = L(); t.put(recolor(lay.grid(), { u: 'm', b: 'x', B: 'X', f: 'p', F: 'p' })); return t; };
  const tubO = { cx, ry, h: o.h, tilt: o.tilt, et: o.et, frost };
  if (o.hide) {                                              // only the tub: eyes glint in a dark gap under the front lip
    drawTub(c, tubO);
    const G = L(); ell(G, cx, ry + 6, 12, 6, 'u'); for (let x = 0; x < W; x++) for (let y = ry + 6; y < H; y++) G.clr(x, y);
    stamp(c, G, 'n');
    for (const ex of [cx - 8, cx + 3]) put(c, [[ex, ry + 1, '666'], [ex, ry + 2, '606'], [ex, ry + 3, '606'], [ex, ry + 4, '666']]);
    put(c, [[cx - 8, ry + 1, 'u'], [cx + 5, ry + 1, 'u']]);
    if (o.fx) o.fx(c, cx, ry);
    return c.grid();
  }
  const body = L();
  // legs: two a side, knee out then a pointed foot on the ground
  if (o.legs !== 'tuck') {
    const wide = o.legs === 'wide' ? 4 : o.legs === 'brace' ? 7 : 0, ph = typeof o.legs === 'number' ? o.legs : -1, ly = ry + bd;
    const defs = [[-1, 0, cx - 13, ly + 5, cx - 22 - wide, ly + 9, cx - 25 - wide], [-1, 1, cx - 10, ly + 8, cx - 17 - wide, ly + 13, cx - 19 - wide],
      [1, 0, cx + 13, ly + 5, cx + 22 + wide, ly + 9, cx + 25 + wide], [1, 1, cx + 10, ly + 8, cx + 17 + wide, ly + 13, cx + 19 + wide]];
    for (const [s, k, hx, hyy, kx, ky0, fx] of defs) { const up = (ph >= 0 && (k + (s > 0 ? 1 : 0)) % 2 === ph) ? 2 : 0, Lg = L(), ky = Math.min(ky0, GY - 6) - up;
      seg(Lg, hx, hyy, kx, ky, 3, 'B'); seg(Lg, kx, ky, fx - s * up, GY - 2 - up, 2, 'b'); Lg.set(kx, ky, 'f'); Lg.set(kx + 1, ky, 'f'); Lg.set(fx - s * up + (s > 0 ? 1 : 0), GY - up, 'b');
      stamp(body, Lg, 'u'); }
  }
  // soft abdomen between the rim and the head (shows when the tub lifts)
  const ab = L(); for (let y = ry; y <= hy; y++) { const hw = 13.5 - (y - ry) * 0.3; for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) ab.set(x, y, (y - ry) % 4 === 3 ? 'b' : x < cx - 6 ? 'f' : x < cx + 4 ? 'B' : 'b'); }
  stamp(body, ab, 'u');
  stamp(c, tint(body), null);
  // shadow cast by the rim into the cavity
  for (let k = -100; k <= 100; k++) { const u = k / 100, x = Math.round(cx + u * 19), y = Math.round(ry + 5.2 * Math.sqrt(1 - u * u)); for (let i = 1; i <= 3; i++) if (!(i > 2 && Math.abs(u) > 0.8)) c.set(x, y + i, o.thaw ? 'm' : 'u'); }
  // head
  const head = L(), hd = L();
  ball(hd, cx, hy, 9.5, 6.5, ['b', 'B', 'f']);
  put(hd, [[cx - 5, hy - 4, 'F'], [cx - 6, hy - 3, 'F']]);
  if (o.mouth === 'smile') put(hd, [[cx - 4, hy + 1, 'u'], [cx - 3, hy + 2, 'u'], [cx - 2, hy + 3, 'uuuu'], [cx + 2, hy + 2, 'u'], [cx + 3, hy + 1, 'u'], [cx - 8, hy, 'ff'], [cx + 6, hy, 'ff'], [cx - 8, hy + 1, 'ff'], [cx + 6, hy + 1, 'ff']]);
  else if (o.mouth === 'o') put(hd, [[cx - 1, hy + 1, 'uu'], [cx - 2, hy + 2, 'u00u'], [cx - 2, hy + 3, 'u00u'], [cx - 1, hy + 4, 'uu']]);
  else put(hd, [[cx - 3, hy + 3, 'uu'], [cx - 1, hy + 2, 'uu'], [cx + 1, hy + 3, 'uu'], [cx - 2, hy + 4, 'b'], [cx + 1, hy + 4, 'b']]);
  stamp(head, hd, 'u');
  const ek = o.eye || 'angry', eyY = ry - 4 + bd + (o.eyeDy || 0), exL = cx - 10, exR = cx + 2;
  const st = L(); for (const ex of [exL, exR]) { st.rect(ex + 3, eyY + 7, 3, Math.max(0, hy - 4 - eyY - 6), 'B'); st.rect(ex + 3, eyY + 7, 1, Math.max(0, hy - 4 - eyY - 6), 'f'); }
  stamp(head, st, 'u');
  if (o.headBehind) stamp(c, tint(head), null);
  drawTub(c, tubO);
  if (!o.headBehind) stamp(c, tint(head), null);
  // arms + claws.  clawL / clawR = top-left corner of the 16x12 claw part
  const cl = o.clawL || [cx - 29, ry + 7 + bd], cr = o.clawR || [cx + 13, ry + 7 + bd];
  const arms = L(); seg(arms, cx - 14, ry + 6 + bd, cl[0] + 9, cl[1] + 7, 3, 'B'); seg(arms, cx + 12, ry + 6 + bd, cr[0] + 5, cr[1] + 7, 3, 'b');
  const armsO = L(); stamp(armsO, arms, 'u'); stamp(c, tint(armsO), null);
  { const t = L(); t.put(o.clawLPart || CLAW, cl[0], cl[1]); stamp(c, tint(t), null); }
  // eyes last on the head so the whites stay white when thawed
  { const ey = L(), lk = o.look || [0, 0]; eye(ey, exL, eyY, ek, lk, false); eye(ey, exR, eyY, ek, [-lk[0], lk[1]], true);
    const t = L(); t.put(o.thaw ? recolor(ey.grid(), { u: 'm', f: 'p', B: 'X' }) : ey.grid()); stamp(c, t, null); }
  // paddle, then the gripping claw over its handle
  const pd = o.paddle === undefined ? { hx: cr[0] + 8, hy: cr[1] + 4, ang: -90 } : o.paddle;
  if (pd && !pd.over) paddle(c, pd.hx, pd.hy, pd.ang, frost);
  { const t = L(); t.put(o.clawRPart || (pd && !pd.loose ? flipH(CLAW_GRIP) : flipH(CLAW)), cr[0], cr[1]); stamp(c, tint(t), null); }
  if (pd && pd.over) paddle(c, pd.hx, pd.hy, pd.ang, frost);
  if (frost) put(c, [[cl[0] + 3, cl[1] + 8, 'F'], [cr[0] + 11, cr[1] + 3, 'F']]);
  if (o.fx) o.fx(c, cx, ry);
  return c.grid();
}

// ------------------------------------------------------------------ frames
const idle0 = boss({ legs: -1 });
const idle1 = boss({ tubDy: 1, clawL: [1, 43], clawR: [43, 43] });
const move = [0, 1, 0, 1].map((ph, i) => boss({ legs: ph, tubDy: i % 2 ? 0 : -1, tilt: i === 1 ? 1 : i === 3 ? -1 : 0, clawL: [1, 42 + (i % 2)], clawR: [43, 42 + ((i + 1) % 2)] }));

// tell1 (Paddle Slam wind-up): reared up on straight legs, paddle hoisted high overhead, eyes wide; frame 2 flashes
const tell1 = f => boss({ tubDy: -4, tilt: -2, eye: 'wide', look: [0, -1], legs: 'wide', clawL: [0, 33], clawLPart: CLAW_OPEN, clawR: [40, 24], paddle: { hx: 48, hy: 29, ang: -113 }, mouth: 'o',
  fx: c => { if (f) { star(c, 28, 2); star(c, 59, 12); star(c, 50, 4, 'Y'); put(c, [[4, 28, 'L'], [1, 31, 'L'], [61, 24, 'L'], [14, 3, 'L']]); } else { star(c, 56, 6, 'Y'); put(c, [[24, 3, 'L'], [60, 16, 'L']]); } } });
// atk1: paddle slammed flat on the ground in front, body lurched down after it
const atk1 = f => boss({ tubDy: 3, bodyDy: 1, tilt: 2, eye: 'angry', legs: 'wide', clawL: [0, 44], clawR: [36, 45], paddle: { hx: 44, hy: 52, ang: 172, over: true },
  fx: c => { put(c, f ? [[8, 48, '6'], [4, 51, '66'], [12, 62, '66'], [1, 58, '6'], [26, 63, '5'], [36, 61, 'L']] : [[10, 47, 'L'], [5, 50, 'L6'], [14, 62, 'L'], [2, 57, 'L'], [26, 63, '6'], [34, 62, 'L']]); if (!f) { star(c, 6, 46); star(c, 30, 61, 'Y'); } } });
// tell2 (Suds Wave wind-up): paddle drawn back sideways, suds gathering on the blade
const tell2 = f => boss({ dx: -3, tubDy: -1, tilt: 3, eye: 'wide', look: [1, 0], clawL: [0, 42], clawR: [32, 38], paddle: { hx: 40, hy: 43, ang: -45 }, legs: -1,
  fx: c => { puff(c, 57, 24, 3 + f); puff(c, 61, 30, 2); puff(c, 52, 21, 2 + f); puff(c, 60, 18, 2); put(c, f ? [[55, 14, 'q'], [62, 25, 'F'], [48, 25, 'q'], [57, 12, 'L'], [63, 15, 'L'], [46, 18, 'L']] : [[56, 15, 'F'], [62, 34, 'q'], [49, 26, 'F']]); } });
// atk2: the sweep. Paddle whipped across the front, a crescent of suds flung ahead of it
const atk2 = f => boss({ dx: 1, tubDy: 1, tilt: -2, eye: 'angry', clawL: [3, 41], clawR: f ? [30, 45] : [34, 43], paddle: f ? { hx: 38, hy: 50, ang: 195, over: true } : { hx: 42, hy: 48, ang: 160, over: true }, legs: 'wide',
  fx: c => { const pts = f ? [[60, 42], [58, 49], [53, 55], [45, 59], [36, 61], [27, 62], [18, 60], [10, 56], [4, 50]] : [[61, 34], [60, 41], [57, 48], [52, 54], [44, 59]];
    pts.forEach(([x, y], i) => { put(c, [[x, y, i % 3 === 0 ? '6F' : '66'], [x, y + 1, i % 2 ? 'q' : '6']]); }); if (f) { puff(c, 4, 44, 2); puff(c, 9, 39, 2); put(c, [[1, 40, '6'], [13, 36, 'q']]); } else puff(c, 14, 62, 2); } });
// tell3 (Tub Charge wind-up): crouched low, legs braced wide, glaring
const tell3 = f => boss({ dx: f ? 1 : 0, tubDy: 7, bodyDy: -3, et: 5.4, eye: 'angry', legs: 'brace', h: 21, clawL: [6, 46], clawR: [38, 46], paddle: { hx: 50, hy: 50, ang: -70 },
  fx: c => { puff(c, 3, 60, 2); puff(c, 60, 60, 2); put(c, f ? [[0, 55, '5'], [63, 56, '5'], [14, 18, 'L'], [46, 17, 'L'], [30, 13, 'L'], [7, 57, '6'], [56, 57, '6']] : [[1, 56, '6'], [62, 55, '6']]);
    if (f) { star(c, 23, 41); star(c, 39, 41); star(c, 31, 8, 'Y'); } } });
// atk3: charging. Legs tucked away, tub pitched forward over the head, paddle carried crosswise, speed streaks
const atk3 = f => boss({ tubDy: 9, et: 8, h: 16, headBehind: true, eyeDy: 6, eye: 'angry', legs: 'tuck', clawL: [3, 47], clawR: [41, 47], paddle: { hx: 47, hy: 58, ang: 180, over: true },
  fx: c => { put(c, f ? [[0, 22, '666'], [1, 32, '66'], [60, 26, '666'], [61, 36, '66'], [3, 42, '6'], [59, 18, '6'], [6, 62, '55'], [52, 63, '55']] : [[1, 24, '66'], [0, 34, '666'], [61, 24, '66'], [60, 38, '666'], [58, 44, '6'], [4, 16, '6'], [10, 63, '55'], [48, 62, '55']]); } });
const hurt = boss({ tubDy: -3, tilt: -3, dx: -1, eye: 'shut', mouth: 'o', legs: 'wide', clawL: [-1, 36], clawLPart: CLAW_OPEN, clawR: [45, 35], clawRPart: flipH(CLAW_OPEN), paddle: { hx: 51, hy: 40, ang: -80, loose: true },
  fx: c => { star(c, 6, 12); star(c, 58, 52, 'Y'); put(c, [[4, 20, '6'], [61, 30, '6'], [44, 4, '6'], [12, 5, 'L']]); } });
// phase: the tub lifts off the crab and steam bursts out from under the rim
const phase = f => boss({ tubDy: f ? -9 : -6, bodyDy: f ? 9 : 6, eye: 'angry', mouth: 'o', legs: 'wide', clawL: [0, 40], clawLPart: CLAW_OPEN, clawR: [44, 38], paddle: { hx: 52, hy: 42, ang: -80 },
  fx: (c, cx, ry) => { const y = ry + 6; puff(c, cx - 22, y, 3 + f); puff(c, cx - 27, y - 4, 2 + f); puff(c, cx + 21, y, 3 + f); puff(c, cx + 26, y - 5, 2 + f); puff(c, cx - 15, y + 3, 2); puff(c, cx + 14, y + 3, 2);
    if (f) { puff(c, cx - 30, y - 10, 2); puff(c, cx + 30, y - 12, 2); put(c, [[cx - 11, y + 2, 'E'], [cx + 10, y + 2, 'E'], [cx - 4, y + 3, 'Y'], [cx + 3, y + 3, 'o'], [cx - 7, y + 1, 'o'], [cx + 7, y + 1, 'Y']]); }
    put(c, [[cx - 20, y - 9, '6'], [cx + 19, y - 10, '6'], [cx - 25, y + 6, '5'], [cx + 25, y + 5, '5']]); } });
// dead: thawed. Warm coral crab, clean copper tub tipped back, paddle laid down, blinking with a small smile, meltwater drops
const dead = f => boss({ thaw: true, tubDy: 2, tilt: -3, eye: f ? 'blink' : 'happy', mouth: 'smile', legs: 'wide', clawL: [1, 46], clawR: [43, 46], clawRPart: flipH(CLAW), paddle: { hx: 19, hy: 58, ang: 0, loose: true, over: true },
  fx: c => { put(c, f ? [[5, 30, 'q'], [58, 34, 'q'], [8, 62, 'qC'], [54, 62, 'q'], [56, 20, 'o'], [6, 22, 'Y']] : [[4, 28, 'q'], [59, 36, 'q'], [7, 62, 'q'], [55, 62, 'qC'], [57, 18, 'Y'], [5, 24, 'o']]); } });
const hide = f => boss({ hide: true, tubDy: 16 + f, fx: c => { put(c, f ? [[2, 50, '66'], [59, 52, '66'], [4, 58, '5'], [58, 59, '5']] : [[3, 52, '6'], [58, 50, '6'], [1, 57, '55'], [60, 58, '55']]); } });
const stun = f => boss({ tubDy: 1, tilt: f ? 4 : -4, eye: 'dizzy', mouth: 'o', legs: 'wide', clawL: [0, 45], clawLPart: CLAW_OPEN, clawR: [44, 46], clawRPart: flipH(CLAW_OPEN), paddle: { hx: 20, hy: 58, ang: 0, loose: true, over: true },
  fx: c => { const pts = f ? [[14, 6], [30, 2], [46, 7]] : [[20, 3], [38, 3], [50, 10]]; pts.forEach(([x, y], i) => star(c, x, y, i % 2 ? 'Y' : 'L')); } });

export const BOSS = {
  coppertub: prop(64, 64, 32, 58, null, {
    idle: anim(450, [idle0, idle1]),
    move: anim(150, move),
    tell1: anim(120, [tell1(0), tell1(1)]),
    atk1: anim(90, [atk1(0), atk1(1)], { loop: false }),
    tell2: anim(120, [tell2(0), tell2(1)]),
    atk2: anim(90, [atk2(0), atk2(1)], { loop: false }),
    tell3: anim(120, [tell3(0), tell3(1)]),
    atk3: anim(80, [atk3(0), atk3(1)]),
    hurt: anim(0, [hurt]),
    phase: anim(220, [phase(0), phase(1)]),
    dead: anim(700, [dead(0), dead(0), dead(0), dead(1)]),
    hide: anim(100, [hide(0), hide(1)]),
    stun: anim(200, [stun(0), stun(1)]),
  }),
};
