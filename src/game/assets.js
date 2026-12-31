// SIX DROWNED BELLS - asset registry. The one place that knows where art and data come from.
//
// Stand-in art from src/_tmp/standins.js is registered first; every real module listed in src/data/manifest.js
// (regenerate with `node tools/manifest.mjs`) is then imported dynamically and overrides stand-ins by name.
// So real art and data drop in with no code change: add the file, rerun the manifest tool.
//
//   A.PAL                      palette
//   A.sprites[name]            sprite sheets, props, enemies, bosses, fx, ui (one namespace)
//   A.tiles[tileset][char]     { grid, solid, anim, ms, name, variants:[grids] }
//   A.portraits[name]          32x32 portrait grids / sheets
//   A.ENEMIES A.BOSSES A.SKILLS A.SKILL_ORDER A.ITEMS A.SHOP A.CHESTS A.LANTERN_UPGRADES A.QUEST_REWARDS A.RARITY A.BALANCE
//   A.SCRIPT A.ENDING A.POSTGAME A.CREDITS_NOTE A.MUSIC
//   A.standins                 Set of sprite / "tileset:char" names still served by stand-ins
import { MANIFEST } from '../data/manifest.js';
import { setPalette } from '../engine/gfx.js';

export const A = {
  PAL: { '.': null }, sprites: {}, tiles: {}, portraits: {}, mods: {}, standins: new Set(),
  ENEMIES: {}, BOSSES: {}, SKILLS: {}, SKILL_ORDER: [], ITEMS: {}, SHOP: {}, CHESTS: {}, LANTERN_UPGRADES: {}, QUEST_REWARDS: {},
  RARITY: {}, BALANCE: null, SCRIPT: { chapters: [] }, ENDING: [], POSTGAME: [], CREDITS_NOTE: '', MUSIC: {}, errors: [],
};

const has = (kind, name) => MANIFEST[kind] && MANIFEST[kind].includes(name);

function mergeArt(mod, standin) {
  for (const key of ['SPRITES', 'PROPS', 'UI', 'ICONS', 'FX']) {
    const t = mod[key]; if (!t || typeof t !== 'object') continue;
    for (const [n, s] of Object.entries(t)) {
      if (!s || typeof s !== 'object') continue;
      A.sprites[n] = s;
      if (standin) A.standins.add(n); else A.standins.delete(n);
    }
  }
  if (mod.TILES) for (const [set, tiles] of Object.entries(mod.TILES)) {
    A.tiles[set] = A.tiles[set] || {};
    for (const [ch, t] of Object.entries(tiles)) {
      A.tiles[set][ch] = t;
      if (standin) A.standins.add(set + ':' + ch); else A.standins.delete(set + ':' + ch);
    }
  }
  if (mod.PORTRAITS) Object.assign(A.portraits, mod.PORTRAITS);
}

async function tryImport(path, label) {
  try { return await import(path); } catch (e) { A.errors.push(label + ': ' + e.message); console.warn('[assets] could not load ' + label + ' - ' + e.message); return null; }
}

/** Load a real art module from src/art/<name>.js if the manifest lists it. Resolves true if it was merged.
 *  Safe to call many times and concurrently: each module is imported once. */
const artLoads = {};
const artTries = {};
export function loadArt(name) {
  if (artLoads[name]) return artLoads[name];
  artLoads[name] = (async () => {
    A.mods[name] = null;
    if (!has('art', name)) return false;
    const m = await tryImport(`../art/${name}.js${artTries[name] ? '?retry=' + artTries[name] : ''}`, 'art/' + name);
    if (!m) { artTries[name] = (artTries[name] || 0) + 1; delete artLoads[name]; return false; }
    if (m.PAL) { A.PAL = m.PAL; setPalette(m.PAL); }
    mergeArt(m, false);
    A.mods[name] = m;
    return true;
  })();
  return artLoads[name];
}

/** Boot-time load: stand-ins, then palette, shared art, data, script, music. */
export async function loadAssets() {
  const st = await import('../_tmp/standins.js');
  mergeArt(st, true);
  await loadArt('palette');
  // ch1 is loaded at boot because it also carries the props every chapter shares (waylamp, chest, sign);
  // later chapter art is merged on top by name when that chapter loads, so nothing is renamed.
  await loadArt('ch1');
  await Promise.all(['hero', 'fx', 'npcs', 'ui', 'icons', 'town'].map(loadArt));
  const data = async (name) => (has('data', name) ? tryImport(`../data/${name}.js`, 'data/' + name) : null);
  const [bal, en, sk, it, sc, mu] = await Promise.all(['balance', 'enemies', 'skills', 'items', 'script', 'music'].map(data));
  if (bal) A.BALANCE = bal.BALANCE;
  if (en) { A.ENEMIES = en.ENEMIES || {}; A.BOSSES = en.BOSSES || {}; }
  if (sk) { A.SKILLS = sk.SKILLS || {}; A.SKILL_ORDER = sk.SKILL_ORDER || Object.keys(A.SKILLS); }
  if (it) { for (const k of ['ITEMS', 'SHOP', 'CHESTS', 'LANTERN_UPGRADES', 'QUEST_REWARDS', 'RARITY']) if (it[k]) A[k] = it[k]; }
  if (sc) { A.SCRIPT = sc.SCRIPT; A.ENDING = sc.ENDING || []; A.POSTGAME = sc.POSTGAME || []; A.CREDITS_NOTE = sc.CREDITS_NOTE || ''; }
  if (mu) A.MUSIC = mu.MUSIC || {};
  if (!A.BALANCE || !en || !sk || !it || !sc) throw new Error('Missing game data: ' + A.errors.join('; '));
  return A;
}

const missing = {};
/** Sprite sheet by name. Unknown names get a small neutral placeholder so the game never crashes on art. */
export function sprite(name) {
  const s = A.sprites[name]; if (s) return s;
  if (!missing[name]) {
    const row = '.2222222222.', mid = '2444444444432';
    const g = []; for (let y = 0; y < 14; y++) g.push(y === 0 || y === 13 ? '..22222222..' : '.2' + (y % 2 ? '43434343' : '34343434') + '2.');
    missing[name] = { w: 12, h: 14, ax: 6, ay: 13, placeholder: true, anims: { idle: { ms: 300, frames: [g] } } };
    console.warn('[assets] missing sprite "' + name + '"');
  }
  return missing[name];
}
/** True while a sprite or "tileset:char" still comes from src/_tmp. */
export function isStandin(name) { return A.standins.has(name); }
