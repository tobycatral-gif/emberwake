// EMBERWAKE art: terrain recipes for src/game/terrain.js. One recipe per biome; a map opts in with `terrain:"<name>"`.
// Values are palette keys unless noted. Field by field explanation: docs/REDESIGN.md.
const g = s => { const r = s.split('\n').map(v => v.trim()).filter(Boolean), w = Math.max(...r.map(v => v.length)); return r.map(v => v.padEnd(w, '.')); };
const D = (s, o = {}) => ({ grid: g(s), ...o });

// ---- small decals, painted once onto the floor
const PEBBLES = D(`.3..\n343.\n.2.4\n...2`), CRACK = D(`c......\n.cc....\n...c.c.\n....c..\n....cc.\n......c`), SUDS = D(`.66..\n6F66.\n.55.6\n...65`);
const SUDS2 = D(`6..\n.66\n.5F`), PEG = D(`..tM\n.tM.\ntM..`), PETAL = D(`F.f\n.6.\nf.F`), BUBBLE = D(`.F6.\nF..6\nq..F\n.qF.`);
const MOSS_C = D(`.c.C..\ncCcCc.\n.CqCcc\n..c.c.`), DRAIN = D(`..2222..\n.233332.\n23111132\n23333332\n21111112\n23333332\n.211112.\n..2222..`), SOAP = D(`.TT6.\nTTTTt\n.tttt`), WETSPOT = D(`..cc..\n.cCCc.\ncCCqCc\n.cCCc.`), LINT = D(`5.66\n.65.`);
const TUFT = D(`G...G.\n.K.G..\n.KGK.G\ngKgKg.`), TUFT2 = D(`..G..\nG.K.G\n.KgK.`), DAISY = D(`.T.\nTYT\n.T.\n.g.`), BELLFLOWER = D(`j.\nIj\n.g\n.g`), POPPY = D(`oX.\nXxo\n.g.\n.g.`);
const LEAF = D(`o.\n.R`), LEAF2 = D(`.Y\ny.`), GRIT = D(`.N.\nN.A\n..N`), CRACK_T = D(`A.....\n.AA...\n...A.A\n....A.`), MOSS_T = D(`..O.K..\n.OKOKO.\nOKGKOK.\n..OKO..`), WAX = D(`.TT.\nT6Tt\n.tt.`), FISH = D(`..34.4\n.34543\n..3.33`), GRATE = D(`.222222.\n21212122\n21212122\n21212122\n21212122\n.222222.`), COIL = D(`.tMt.\ntM.Mt\nM.t.M\ntM.Mt\n.MtM.`);
const ROCK = g(`...344..\n..34443.\n.3344332\n23333322\n22c3cc2c\nccqccqcc`), ROCK2 = g(`..34.\n.3443\n23332\n2c2cc\ncqccq`), REEDS = g(`G...l.\nK.G.K.\nK.K.Kl\ngGK.KK\ngKgGgK\nvKgKgv\nccqccc`), PILE = g(`nnnn\nntMn\nntMn\nnMWn\nnMWn\nnWwn\nnWwn\nkwwk\ncqqc`), REEDS_F = g(`F...f.\nq.F.q.\nq.C.qF\nCqC.CC\ncCcqcC\nkCcCck\nccqccc`);
const SPOUT_C = g(`.nnnnnnnn.\nnRoooooRrn\nnR000000rn\nnR000000rn\nnrRRRRRrrn\n.nCqqqqCn.`), SPOUT_T = g(`.aaaaaaaa.\naVVVVVVNAa\naV000000Na\naV000000Na\naNNNNNNNAa\n.aCqqqqCa.`);

// chapter 4 decals and shore pieces
const R4 = { CINDER: D(`.E..\n1a1.\n.1Eo\n..a.`), CLINK: D(`.11.\n1231\n.a1a`), SPARKS: D(`o..\n..E\n.r.`), RIVET: D(`.3333.\n322221\n324421\n324421\n322221\n.1111.`), CRACK: D(`1......\n.11....\n...1.1.\n....1..\n....11.\n......1`), HOT: D(`r......\n.Er....\n...o.r.\n....E..\n....rE.\n......r`), FROST: D(`F.f\n.6.\nf.F`), RIME: D(`..fF.\n.F6Ff\nfFFf.\n..f..`), VENT: D(`.111111.\n13131313\n1rErrEr1\n13131313\n1ErrErr1\n.111111.`), NAIL: D(`..34\n.32.\n12..`), SOOT: D(`..11..\n.1111.\n111111\n.1111.`),
  SLAG: g(`....22...\n..23322..\n.2332211.\n221111122\nBfBBfBBfB`), SLAG2: g(`..33..\n.3322.\n322211\nfBBfBB`), RIME_ROCK: g(`...6F...\n..FFf2..\n.F33221.\n23322111\nfBfBBfBf`), HOOKS: g(`n..4.n\nn.4..n\nn4..4n\nn.44.n\nnR..Rn\nnrRRrn\nBfBBfB`), SPOUT: g(`.00000000.\n0344444430\n030uuuu020\n030uuuu020\n0322222210\n.0fFFFFf0.`) };

export const TERRAIN = {
  // The Lamp Quarter: warm cobbles, gardens and a stone quay over the evening tide
  town: {
    seed: 11, wobble: 0.24, drift: 0.30, drop: 30,
    chars: { path: ':', turf: 'gf', bridge: 'p', stairs: 's', ledge: 'T', pool: 'w' },
    floor: { pattern: 'cobbles', base: 'V', joint: 'N', odd: 't', tone: 0.17, warm: 't', cool: 'D' },
    path: { pattern: 'slabs', stone: 8, base: [208, 186, 150], joint: [160, 134, 104], tone: 0.16 },
    turf: { light: 'G', mid: 'K', dark: 'g' },
    steps: { light: 'T', tread: 'V', riser: 'A', dark: 'N' },
    kerb: { outline: 'A', light: 'T', mid: 'V', dark: 'N' },
    face: { course: 7, light: 'V', mid: 'N', shade: 'A', moss: 'O' },
    pool: { deep: 'c', mid: 'C', edge: 'q', bank: 6 },
    bridge: { light: 't', mid: 'M', dark: 'W', outline: 'n', shadow: 'k' },
    sea: { top: [44, 118, 138], mid: [26, 80, 104], deep: [18, 50, 80], glint: 'q', foam: 'F', haze: 0.34, roofs: { wall: 'N', wallDark: 'A', colors: ['r', 'R', '2', 'i', 'c'], edge: 't', outline: '0', stone: 'A', sail: 'R' } },
    light: { ambient: '#b3afdc', warm: '#fbeadc', glow: [44, 20, 0], props: { lamp_post: [0, -36, 78, 20], smith_forge: [-6, -14, 66, 22], shop_stall: [0, -20, 60, 14], save_bell: [0, -16, 54, 14], house_a: [-12, -14, 50, 14], house_b: [2, -14, 46, 14], house_c: [0, -16, 46, 14], bell_tower: [0, -52, 96, 26], lamp_mast: [0, -52, 84, 22], hollow_door: [0, -20, 48, 10], brazier: [0, -16, 64, 18], boat: [16, -14, 44, 14], lantern_float: [0, -6, 34, 12] } },
    decals: [LEAF, LEAF2, GRIT, CRACK_T, MOSS_T, GRIT, LEAF, WAX, D(FISH.grid.join('\n'), { edge: 26 }), COIL.grid ? D(COIL.grid.join('\n'), { edge: 24 }) : LEAF, GRATE, MOSS_T, TUFT2, D(TUFT.grid.join('\n'), { on: 'turf' }), D(DAISY.grid.join('\n'), { on: 'turf' }), D(BELLFLOWER.grid.join('\n'), { on: 'turf' }), D(POPPY.grid.join('\n'), { on: 'turf' }), D(DAISY.grid.join('\n'), { on: 'turf' }), D(TUFT.grid.join('\n'), { on: 'turf' })], decalDensity: 0.34,
    shore: [ROCK, ROCK2, REEDS, PILE, REEDS], spout: SPOUT_T,
  },
  // The Wringing Yards: wet slabs, rime and suds, standing over a cold tide
  ch1: {
    seed: 5, wobble: 0.26, drift: 0.34, drop: 26, kerbRime: true,
    chars: { path: ':', wet: 'o', rime: 'F,', suds: 'S', bridge: 'm', stairs: 's', ledge: 'T', pool: 'w' },
    floor: { pattern: 'slabs', base: 'J', joint: 'H', tone: 0.15, warm: '4', cool: 'C' },
    path: { stone: 8, a: '5', b: 'J', joint: 'H', mark: 'C' },
    wet: { deep: 'c', mid: 'C', edge: 'q' },
    steps: { light: '6', tread: '4', riser: 'c', dark: 'H', wear: '5' },
    kerb: { outline: 'k', light: '5', mid: '4', dark: 'H' },
    face: { course: 7, light: 'H', mid: 'c', shade: 'k', moss: 'C' },
    pool: { deep: 'c', mid: 'C', edge: 'q', bank: 7 },
    bridge: { light: 't', mid: 'M', dark: 'W', outline: 'n', shadow: 'u', rime: 'F' },
    sea: { top: [40, 124, 134], mid: [24, 88, 104], deep: [16, 58, 78], glint: 'f', foam: 'F', haze: 0.3, roofs: { wall: '4', wallDark: '3', colors: ['3', 'c', 'b', '3', 'H'], edge: 'F', outline: '0', stone: 'H', sail: '5' } },
    light: { ambient: '#c6d0f2', warm: '#fff0dc', glow: [80, 36, 0], props: { washhouse_a: [-16, -16, 52, 14], washhouse_b: [8, -16, 52, 14], boiler: [-1, -13, 66, 20], hook_lamp: [3, -25, 62, 16], lamp_mast: [0, -52, 84, 22], tide_arch: [0, -34, 60, 16], brazier: [0, -16, 64, 18], tinpenny_bell: [0, -20, 70, 16], waylamp: [0, -24, 74, 18], warm_spring: [0, -8, 70, 18], lantern_float: [0, -6, 34, 12] } },
    decals: [PEBBLES, CRACK, SUDS, SUDS2, PEG, PETAL, BUBBLE, MOSS_C, D(DRAIN.grid.join('\n')), SOAP, WETSPOT, LINT, SUDS, CRACK, MOSS_C, PETAL], decalDensity: 0.27,
    shore: [ROCK, ROCK2, REEDS_F, PILE, ROCK], spout: SPOUT_C,
  },
  // The Cinder Vaults: soot-dark flags on firebrick ledges, frost and ember light, over a lake of blue bronze
  ch4: {
    seed: 23, wobble: 0.24, drift: 0.30, drop: 28, kerbRime: true,
    chars: { path: ':', wet: 'g', rime: 'F', suds: 'S', bridge: 'm', stairs: 's', ledge: 'T', pool: 'w' },
    floor: { pattern: 'slabs', base: [116, 100, 110], joint: [80, 67, 80], tone: 0.17, warm: [150, 112, 104], cool: [100, 104, 140] },
    path: { stone: 8, a: [126, 134, 172], b: [96, 102, 140], joint: [62, 60, 92], mark: 'o' },
    wet: { deep: [54, 42, 62], mid: [74, 58, 78], edge: [170, 92, 70] },
    steps: { light: '4', tread: [140, 128, 150], riser: 'a', dark: 'A' },
    kerb: { outline: '0', light: '4', mid: '3', dark: '2' },
    face: { course: 6, light: [178, 86, 62], mid: [132, 58, 50], shade: [70, 32, 44], moss: 'b' },
    pool: { deep: [14, 104, 246], mid: [54, 176, 255], edge: 'f', bank: 7 },
    bridge: { light: '4', mid: '3', dark: '2', outline: '1', shadow: 'u', rime: 'F' },
    sea: { top: [200, 244, 255], mid: [78, 158, 255], deep: [30, 66, 184], glint: '6', foam: 'F', haze: 0.22, roofs: { wall: 'r', wallDark: 'n', colors: ['1', '2', 'a', '1', 'n'], edge: 'f', outline: '0', stone: 'a', sail: '2' } },
    light: { ambient: '#b2a6d0', warm: '#ecd4c4', glow: [48, 14, 0], props: { c4_foundry: [0, -14, 92, 26], c4_smithy: [-2, -12, 70, 20], c4_tipple: [-10, -10, 50, 14], c4_blast: [-1, -14, 74, 18], c4_crane: [0, -40, 50, 12], c4_arch: [0, -38, 70, 16], c4_stack: [0, -10, 52, 14], c4_hook_lamp: [9, -26, 66, 17], c4_brazier: [0, -16, 70, 20], c4_coal_heap: [0, -8, 44, 12], c4_furnace: [0, -12, 50, 12], c4_ice: [0, -7, 34, 9], c4_bell: [0, -8, 70, 16], c4_coal_vault: [0, -18, 84, 24], c4_moulds: [14, -10, 30, 8], waylamp: [0, -24, 74, 18] } },
    decals: [R4.CINDER, R4.CLINK, R4.CRACK, R4.SPARKS, R4.RIVET, R4.HOT, R4.FROST, R4.RIME, R4.VENT, R4.NAIL, R4.SOOT, R4.CINDER, R4.CRACK, R4.FROST], decalDensity: 0.25,
    shore: [R4.SLAG, R4.SLAG2, R4.RIME_ROCK, R4.HOOKS, R4.SLAG], spout: R4.SPOUT,
  },
  // --end ch4
};
TERRAIN.ch4_boss = { ...TERRAIN.ch4, wobble: 0.2, path: { stone: 8, a: [214, 92, 48], b: [150, 54, 44], joint: [48, 26, 40], mark: 'L' } };   // casting floor: the dry strips are ember grates
// ==== ch2 recipe
// chapter 2 decals: lemon blossom, glass slivers, clover, windfall lemon, floor grille, kelp at the waterline
const R2 = { PETALS: D(`6..6\n.6L.\n..6.`), BLOSSOM: D(`.6.\n6Y6\n.6.`), SLIVER: D(`..F.\n.Ff.\nFf.f\n..f.`), CLOVER: D(`.GG...\nGKG.G.\n.g.GKG\n....g.`), LEMON: D(`.LYG\nYYYK\n.yy.`), GRATE2: D(`11111111\n13131313\n12121212\n13131313\n12121212\n11111111`), KELP: g(`..G...G.\n.GK..GK.\n.K.G.K..\nGK.KGK.G\n.KGK.KGK\n.gK.gK.g\ncqccqccq`) };
// The Glasshouse Reef: sunlit lemon decks in black iron, over kelp water
TERRAIN.ch2 = {
  seed: 23, wobble: 0.2, drift: 0.36, drop: 28,
  chars: { path: ':', turf: 'g', wet: 'o', rime: 'F', bridge: 'm', stairs: 's', ledge: 'T', pool: 'w' },
  floor: { pattern: 'slabs', base: [172, 176, 122], joint: [120, 132, 90], tone: 0.15, warm: [226, 208, 116], cool: [104, 150, 116] },
  path: { pattern: 'cobbles', base: [220, 204, 150], joint: [164, 150, 104], tone: 0.14 },
  turf: { light: 'G', mid: 'K', dark: 'g' },
  wet: { deep: 'c', mid: 'C', edge: 'q' },
  steps: { light: '5', tread: '4', riser: '2', dark: '1', wear: '3' },
  kerb: { outline: '0', light: '3', mid: '2', dark: '1' },
  face: { course: 9, light: 'C', mid: 'c', shade: '1', moss: 'O' },
  pool: { deep: 'k', mid: 'c', edge: 'G', bank: 7 },
  bridge: { light: '4', mid: '3', dark: '1', outline: '1', shadow: 'k' },
  sea: { top: [104, 190, 118], mid: [52, 142, 104], deep: [24, 92, 86], glint: 'l', foam: 'q', haze: 0.42, roofs: { wall: 'q', wallDark: 'c', colors: ['C', 'c', 'K', 'C'], edge: 'F', outline: '1', stone: '2', sail: 'Y' } },
  light: { ambient: '#e6ead0', warm: '#fff8d2', glow: [46, 34, 0], props: { c2_lemon_house: [0, -20, 92, 16], c2_palm_dome: [0, -16, 84, 14], c2_lamp: [0, -32, 74, 18], c2_cloche: [0, -9, 30, 9], c2_fountain: [0, -20, 70, 8], c2_lemon_tree: [0, -26, 44, 8], c2_bell: [0, -20, 70, 16], c2_dome_window: [0, -26, 70, 16], waylamp: [0, -24, 74, 18] } },
  decals: [R2.PETALS, R2.SLIVER, CRACK_T, R2.CLOVER, R2.GRATE2, LEAF2, R2.LEMON, MOSS_T, R2.CLOVER, R2.SLIVER, D(R2.CLOVER.grid.join('\n'), { on: 'turf' }), D(DAISY.grid.join('\n'), { on: 'turf' }), D(R2.BLOSSOM.grid.join('\n'), { on: 'turf' }), D(TUFT.grid.join('\n'), { on: 'turf' }), D(DAISY.grid.join('\n'), { on: 'turf' })], decalDensity: 0.3,
  shore: [REEDS, R2.KELP, ROCK, R2.KELP, REEDS], spout: SPOUT_C,
};
TERRAIN.ch2_boss = { ...TERRAIN.ch2, floor: { pattern: 'slabs', base: [140, 156, 108], joint: [102, 120, 84], tone: 0.14, warm: [178, 170, 92], cool: [96, 140, 112] },   // dome floor: darker, so white attacks read
  path: { stone: 8, a: [184, 162, 72], b: [122, 146, 82], joint: [92, 108, 74], mark: 'C' }, wobble: 0.16 };
// ==== end ch2 recipe
// ==== ch6 recipe
// ---- ch6 decals: barnacles, shells, a fallen star, rime ferns, a scrap of chain; rocks and drowned stumps at the black waterline
const CRACK_U = D(`u......\n.uu....\n...u.u.\n....u..\n....uu.\n......u`), BARN_U = D(`.3...\n3u4..\n.2.3.\n..3u4\n...2.`), SHELL_U = D(`.VT.\nVNTN\n.NN.`), STAR_U = D(`..r..\nrRrRr\n.rRr.\n.r.r.`), FROST_U = D(`..b..\n.bfb.\nbfFfb\n.bfb.\n..b..`), CHAIN_U = D(`.33.....33.\n3..2333r..2\n2..1222r..1\n.21.....21.`), FROND_U = D(`q...q.\n.J.J..\n.HJH.J\ncHcHcH`);
const ROCK_U = g(`...22...\n..2A21..\n.2A2211.\n1221111u\nu1uubuuu`), STUMP_U = g(`.NVA..\n.VNa..\n.NAa..\n.VNa..\n.NAa2.\nu1uu1u\n.bBbb.`), RIB_U = g(`...VN\n..VN.\n.VN..\n.VA..\n.NA..\nubbbu`), SPOUT_U = g(`.aaaaaaaa.\naNVVNNAAaa\naV000000Aa\naN000000Aa\naAAAAAAaaa\n.aFfFfBfa.`);
  // The Undertide: blue drowned flags on high rimed terraces over black starless water; the only warmth is lamplight
TERRAIN.ch6 = {
    seed: 66, wobble: 0.24, drift: 0.36, drop: 46, kerbRime: true,
    chars: { path: ':', wet: 'p', rime: 'F', turf: 'g', bridge: 'm', stairs: 's', ledge: 'T', pool: 'w' },
    floor: { pattern: 'slabs', base: [82, 98, 160], joint: [48, 58, 112], tone: 0.2, warm: 'D', cool: 'U' },
    path: { pattern: 'slabs', base: [152, 162, 204], joint: [92, 102, 156], tone: 0.18 },
    turf: { light: [66, 138, 160], mid: [38, 96, 128], dark: [22, 58, 92] },
    wet: { deep: 'u', mid: 'U', edge: 'B' },
    steps: { light: '5', tread: [140, 150, 192], riser: [58, 64, 112], dark: 'u', wear: 'V' },
    kerb: { outline: '0', light: 'V', mid: 'N', dark: 'a' },
    face: { course: 8, light: 'N', mid: 'A', shade: '0', moss: 'c' },
    pool: { deep: '0', mid: 'u', edge: 'b', bank: 9 },
    bridge: { light: 'T', mid: 'V', dark: 'N', outline: 'a', shadow: '0', rime: 'F' },
    sea: { top: [26, 38, 84], mid: [17, 23, 58], deep: [11, 12, 34], glint: 'B', foam: 'b', haze: 0.5, roofs: { wall: '2', wallDark: '1', colors: ['U', 'c', 'U', '2', 'H'], edge: 'f', outline: '0', stone: '2', sail: 'U' } },
    light: { ambient: '#a6aee6', warm: '#ffe6bc', glow: [76, 30, -20], props: { c6_twin_lamp: [0, -40, 84, 20], c6_brazier: [0, -18, 80, 22], c6_house_a: [-10, -14, 60, 16], c6_house_b: [-9, -38, 40, 12], c6_tower: [0, -112, 60, 24], c6_great_arch: [0, -104, 96, 20], c6_great_bell: [0, -54, 150, 40], c6_rode: [0, -62, 60, 24], c6_tender: [-11, -24, 34, 10] } },
    decals: [CRACK_U, BARN_U, SHELL_U, CRACK_U, FROST_U, BARN_U, CRACK_U, BARN_U, STAR_U, CRACK_U, SHELL_U, D(CHAIN_U.grid.join('\n'), { edge: 30 }), SHELL_U, FROST_U, D(FROND_U.grid.join('\n'), { on: 'turf' }), D(FROND_U.grid.join('\n'), { on: 'turf' })], decalDensity: 0.2,
    shore: [ROCK_U, STUMP_U, ROCK_U, RIB_U], spout: SPOUT_U,
  };
// ==== end ch6 recipe
