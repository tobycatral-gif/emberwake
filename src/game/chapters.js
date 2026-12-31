// SIX DROWNED BELLS - chapter registry and map loader.
//
// A chapter is three files (plus optional art):
//   src/data/maps/ch<N>.js      export const MAPS = { ch<N>_a, ch<N>_b, (ch<N>_c), ch<N>_boss }   (format: docs/TECH.md)
//   src/game/bosses/ch<N>.js    export default { id, name, sprite, phases, patterns, ... }           (API: src/game/boss.js)
//   src/art/ch<N>.js            export const TILES = { ch<N>: {...} }, SPRITES = { props, enemies, boss }
// After adding files run `node tools/manifest.mjs`. The registry only imports files the manifest lists, so a chapter
// whose files are missing never causes a failed request: the Hollow door shows a "to be continued" card instead.
import { MANIFEST } from '../data/manifest.js';
import { A, loadArt } from './assets.js';

const loaded = {};      // n -> Promise<{ ok, maps, boss }>
const tries = {};       // n -> failed attempts; a browser never refetches a module that failed, so a retry needs a new URL
export const MAPS = {}; // every map def loaded so far, by id

/** Does the manifest list both the maps and the boss script of chapter n? */
export function chapterAvailable(n) { return MANIFEST.maps.includes('ch' + n) && MANIFEST.bosses.includes('ch' + n); }

/** Load chapter n (maps, boss script, art). Resolves to { ok:false } when files are missing or fail to import. */
export function loadChapter(n) {
  if (loaded[n]) return loaded[n];
  const q = tries[n] ? '?retry=' + tries[n] : '';
  const p = loaded[n] = (async () => {
    if (!chapterAvailable(n)) return { ok: false };
    try {
      const [m, b] = await Promise.all([import(`../data/maps/ch${n}.js${q}`), import(`./bosses/ch${n}.js${q}`), loadArt('ch' + n)]);
      if (!A.mods['ch' + n]) throw new Error('art did not load');
      Object.assign(MAPS, m.MAPS);
      const res = { ok: !!(m.MAPS && m.MAPS[`ch${n}_a`] && b.default), maps: m.MAPS, boss: b.default };
      return res;
    } catch (e) { console.warn('[chapters] chapter ' + n + ' failed to load: ' + e.message); tries[n] = (tries[n] || 0) + 1; return { ok: false, error: e.message }; }
  })();
  p.then(v => { p.value = v; if (v.error && loaded[n] === p) delete loaded[n]; });      // a dropped connection may be tried again at the door
  return p;
}
/** Synchronous view of a chapter that has finished loading (or null). */
export function chapterNow(n) { return loaded[n] && loaded[n].value ? loaded[n].value : null; }

let townP = null;
export function loadTown() {
  if (!townP) townP = (async () => {
    if (!MANIFEST.maps.includes('town')) throw new Error('src/data/maps/town.js is missing');
    const m = await import('../data/maps/town.js'); Object.assign(MAPS, m.MAPS); return m.MAPS;
  })();
  return townP;
}
/** Map definition by id (must already be loaded). */
export function mapDef(id) { return MAPS[id] || null; }
/** Chapter number a map id belongs to, or 0 for the town. */
export function mapChapter(id) { const m = /^ch(\d+)_/.exec(id); return m ? +m[1] : 0; }
