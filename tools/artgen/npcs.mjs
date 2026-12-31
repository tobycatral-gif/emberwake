// Town cast: 24x24 idle sprites + 32x32 portraits. Source for src/art/npcs.js (run tools/artgen/build.mjs npcs).
// All eight share Kes's build: 12x10 head on a short body, feet on row 21, light from the top-left.
import { P, Cv, anim, still } from './lib.mjs';
import { buildPortraits } from './portraits.mjs';

const W = (part, w, name) => { part.forEach((r, i) => { if (r.length !== w) throw new Error(`${name} row ${i} is ${r.length} wide, want ${w}: ${r}`); }); return part; };

// each: head (12 wide) at hx,hy; body (16 wide) at x=4,y=by; optional prop layers. Frame 2 = head and props 1px lower (breathing bob).
function npc({ head, body, hy = 0, by = 10, hx = 6, back = [], front = [], bobBody = 0 }) {
  W(head, 12, 'head'); W(body, 16, 'body');
  const f = (b) => { const cv = new Cv(24, 24);
    for (const [part, x, y, bobs] of back) cv.put(part, x, y + (bobs ? b : 0));
    cv.put(body, 4, by + (bobBody ? b : 0));
    cv.put(head, hx, hy + b);
    for (const [part, x, y, bobs] of front) cv.put(part, x, y + (bobs ? b : 0));
    return cv.grid(); };
  return { w: 24, h: 24, ax: 12, ay: 22, anims: { idle_down: anim(520, [f(0), f(1)]) } };
}

// ---------------------------------------------------------------- Dunna Pike, chandler: grey bun, mustard apron, toffee tin
const shop = npc({
  head: P(`
    ....1111....
    ...134431...
    ..11344311..
    .1344444431.
    134443344431
    1343sSSs3431
    13SSsSSsSs31
    13s00Ss00d31
    .npSsddsspn.
    ..nnddddnn..`),
  body: P(`
    ...ubbyYYybbu...
    ..ubBbyYYybBbu..
    ..uBBbYYYYbBBu..
    ..uBbmxXXxmbbu..
    ..usSmXLLxmSsu..
    ..unnmxxxxmnnu..
    ...uyYYYYYYyu...
    ..ubyYYYYYYybu..
    ..ubyYLYYYYybu..
    ..ubbyYYYYybbu..
    ..ubbbbbbbbbbu..
    ...unnuuuunnu...`),
});

// ---------------------------------------------------------------- Ibb Tace, lantern-smith: bald, leather apron, tongs
const smith = npc({
  head: P(`
    ....nnnn....
    ..nnMttMnn..
    .nMttMMMMWn.
    nMMtMMMMMMWn
    nMMMMMMMMMWn
    nMwwwMMwwwWn
    nWM00MM00WWn
    nWMMMWMMMWwn
    .nW444444wn.
    ..nn4444nn..`),
  body: P(`
    ..1334nRRn4331..
    .13443nRRn34431.
    .1MM3nRRRRn3WW1.
    .1MW3nRoRRn3WW1.
    .1MWnnRRRRnnWw1.
    .nMMnrRRRRrnMWn.
    ..nn.nrRRrn.nn..
    ....12nrrn21....
    ....12311231....
    ....nWWnnWWn....
    ....nMWnnMWn....
    ....nnnnnnnn....`),
  // tongs gripping a hot coal, held up in the viewer's-right hand
  front: [[P(`
    .rEr.
    rELor
    .2r2.
    .2.2.
    .121.
    ..2..
    ..2..`), 16, 7, true]],
});

// ---------------------------------------------------------------- Old Thrum, lamplighter: white hair, plum shawl, lamp pole
const mentor = npc({
  hy: 2, by: 11,
  head: P(`
    ....2222....
    ..22665522..
    .2566666552.
    256666666542
    256665566542
    2564sS4sS452
    24sSsSSsSs42
    24dnnSsnnd42
    .ndSsddssdn.
    ..nnddddnn..`),
  body: P(`
    ....mQQPPQQm....
    ...mQPPQQQQQm...
    ..mQPPQQQQQQQm..
    ..mQPQQmmQQQQm..
    .nsmQQm33mQQmm..
    .nnm.m3443m.m...
    ....234444332...
    ....234344332...
    ...22344443322..
    ...23444344332..
    ...1nn2222nn1...`),
  // lamp pole with a lit lamp on top, planted beside her
  back: [[P(`
    .zzz.
    zyYyz
    z6LYz
    zLLYz
    zyyyz
    .znz.
    .ntn.
    .ntn.
    .ntn.
    .ntn.
    .ntn.
    .ntn.
    .ntn.
    .ntn.
    .ntn.
    .ntn.
    .ntn.
    .ntn.
    .ntn.
    .ntn.
    .nMn.
    .nnn.`), 0, 0, false]],
  front: [[P(`
    nsn
    nnn`), 4, 15, false]],
});

// ---------------------------------------------------------------- Assayer Vess: black bob, slate robe, ledger
const official = npc({
  head: P(`
    ....0000....
    ..00122100..
    .0122221110.
    012221111110
    011111111110
    011111111110
    01S60SS60S10
    01s00Ss00d10
    01nSsnnssn10
    .00nddddn00.`),
  body: P(`
    ....1yYYYy1.....
    ...134YLY431....
    ..13443Y34431...
    ..1343nnnn331...
    ..13snTTTTns1...
    ..12nnTwwTnn1...
    ...13nTTTTn21...
    ...134nnnn321...
    ...1344343321...
    ...1344343321...
    ..134443433321..
    ..111111111111..`),
});

// ---------------------------------------------------------------- Tavi Strand, Iron warden: blond quiff, red coat, iron lantern
const rival = npc({
  head: P(`
    .....zzzzz..
    ...zzLLLYYz.
    ..zLLYYYYYyz
    .zLYYYYYYyyz
    zYYYYYYYYyz.
    zYyYYyYYyYyz
    zyS60SS60syz
    zys00Ss00dyz
    .nsSsdnnsdn.
    ..nnddddnn..`),
  body: P(`
    ...mXXp66pXxm...
    ..mXpXx66xXxxm..
    ..mXpXXYXXXxxm..
    ..mXXmXXXXmxxm..
    ..msSmXYXXmxsm..
    ..mnnm1111mnnm..
    ...mmXXxxXXmm...
    ....12211221....
    ....12311231....
    ....0220.0220...
    ....0230.0230...
    ....0000.0000...`),
  // iron lantern, shown off at arm's length
  front: [[P(`
    .111.
    13431
    1oLo1
    1LYo1
    12321
    .111.`), 16, 14, true]],
});

// ---------------------------------------------------------------- Bram Oake, ferryman: dark beard, green oilskin, oar
const ferry = npc({
  head: P(`
    ....vvvv....
    ..vvKGGKvv..
    .vKGGGKKKgv.
    vKGGKKKKKKgv
    vgggggggggggv
    nnwwwwwwwwnn
    nwsSsSSsSswn
    nws00Ss00dwn
    nwwwsddswwwn
    .nwwwwwwwwn.`.replace('vgggggggggggv', 'vvggggggggvv')),
  body: P(`
    ...vKnwwwwngv...
    ..vKGKnwwngKgv..
    ..vGGKKnnKKggv..
    ..vGKgKKYKKggv..
    ..vsSgKKKKKgsv..
    ..vnngKKYKKnnv..
    ...vKKKKKKKgv...
    ...vKKKKKgggv...
    ...vgKKgvgggv...
    ....nwwnnwwn....
    ....nWwnnWwn....
    ....nnnnnnnn....`),
  back: [[P(`
    .nnn.
    nMtMn
    nMttn
    nMttn
    nMtMn
    nMMMn
    .nMn.
    .ntn.
    .ntn.
    .ntn.
    .ntn.
    .ntn.
    .ntn.
    .ntn.
    .ntn.
    .ntn.
    .ntn.
    .ntn.
    .ntn.
    .ntn.
    .nMn.
    .nnn.`), 0, 0, false]],
  front: [[P(`
    nsn
    nnn`), 4, 14, false]],
});

// ---------------------------------------------------------------- Minnow, apprentice: sandy mop, yellow smock, kite
const kid = npc({
  hy: 4, by: 14, hx: 5,
  head: P(`
    ..ww.www.w..
    .wtTwtTtwtw.
    wtTTttTttttw
    wtTttttttttw
    wtttttttttMw
    wtMttMttMtMw
    wMS60SS60sMw
    wMs00Ss00dMw
    .npSsnnsspn.
    ..nnddddnn..`),
  body: P(`
    ...zYLYYYYz.....
    ..zYLYYYYYyzz...
    ..zsYYYLYYyYsn..
    ..nnYYYYYYyznn..
    ...zyYYYYyyz....
    ....nsnnsn......
    ....nWnnWn......
    ....nnnnnn......`),
  // kite on a string, bobbing above the raised hand
  front: [[P(`
    ..m..
    .mXm.
    mXpXm
    mxXCk
    .kCk.
    ..k..
    ..5..
    ...5.
    ...5.
    ....5`), 15, 0, true], [P(`5`), 20, 10, false], [P(`5`), 20, 11, false], [P(`5`), 19, 12, false], [P(`5`), 19, 13, false], [P(`5`), 18, 14, false], [P(`5`), 18, 15, false]],
});

// ---------------------------------------------------------------- Odile Marlow, Gold warden: russet braid, navy coat, dented gold lantern
const odile = npc({
  head: P(`
    ....nnnn....
    ..nnRooRnn..
    .nRRooRRRRn.
    nRRoRRRRRRrn
    nRRRRRRRRRrn
    nRrRRRrRRrrn
    nrS6kSS6ksrn
    nrskkSskkdrn
    .nsSsddssdrn
    ..nnddddnnRn`),
  body: P(`
    ...ubBYbbYbunRn.
    ..ubBbBbbbbUurn.
    ..uBBbBYbbbUunRn
    ..uBbubbbbuUUuYn
    ..usSubYbbuUsurn
    ..unnuyyYyunnun.
    ...ubBbbbbUUu...
    ...ubBbbbUUUu...
    ....12211221....
    ....nWWnnWWn....
    ....nMWnnMWn....
    ....nnnnnnnn....`),
  // dented gold lantern hanging from the viewer's-left hand
  front: [[P(`
    .zzz.
    zYLYz
    z6LLz
    zLYzz
    zyYyz
    .zzz.`), 1, 15, true]],
});

export const SPRITES = { shop, smith, mentor, official, rival, ferry, kid, odile };
export const PORTRAITS = buildPortraits();
