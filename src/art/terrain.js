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
    light: { ambient: '#c6d0f2', warm: '#fff0dc', glow: [66, 30, 2], props: { washhouse_a: [-16, -16, 52, 14], washhouse_b: [8, -16, 52, 14], boiler: [-1, -13, 66, 20], hook_lamp: [3, -25, 62, 16], lamp_mast: [0, -52, 84, 22], tide_arch: [0, -34, 60, 16], brazier: [0, -16, 64, 18], tinpenny_bell: [0, -20, 70, 16], waylamp: [0, -24, 74, 18], warm_spring: [0, -8, 70, 18], lantern_float: [0, -6, 34, 12] } },
    decals: [PEBBLES, CRACK, SUDS, SUDS2, PEG, PETAL, BUBBLE, MOSS_C, D(DRAIN.grid.join('\n')), SOAP, WETSPOT, LINT, SUDS, CRACK, MOSS_C, PETAL], decalDensity: 0.27,
    shore: [ROCK, ROCK2, REEDS_F, PILE, ROCK], spout: SPOUT_C,
  },
};
