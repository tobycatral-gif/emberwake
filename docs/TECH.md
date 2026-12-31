# SIX DROWNED BELLS — Technical Contract (binding; written by the director)

Everyone builds against these formats so parallel work fits together. If something here blocks you,
note it in your final report instead of silently changing the contract.

## File ownership
- `src/main.js`, `src/engine/*`, `src/game/*`  -> lead engineer (others: report bugs, do not rewrite)
- `src/art/palette.js`, `src/art/hero.js`, `src/art/npcs.js`, `src/art/fx.js`, `src/art/ui.js` -> art director / animators
- `src/art/ch<N>.js` (tiles, props, enemies, boss sprites for chapter N) -> that chapter's team
- `src/data/script.js` -> writers (done). `src/data/balance.js`, `items.js`, `skills.js`, `enemies.js` -> game designer
- `src/data/maps/town.js`, `src/data/maps/ch<N>.js`, `src/game/bosses/ch<N>.js` -> that chapter's team

## Art format (palette-indexed text grids; no image files)
`src/art/palette.js`
```js
export const PAL = { '.': null, a:'#1b1b2f', b:'#...', ... };   // single-char keys [a-zA-Z0-9], '.' = transparent
```
One global palette, at most 62 keys. Every grid row is a string of palette keys.

Sprite sheet module shape (hero, npc, enemy, boss, prop, fx):
```js
export const SPRITES = {
  hero: { w:24, h:24, ax:12, ay:22,            // cell size and anchor (feet) in px
    anims: {
      idle_down:  { ms:400, frames:[ [ "24 chars", ... 24 rows ], [ ... ] ] },
      walk_down:  { ms:120, frames:[ f0, f1, f2, f3 ] },
      atk_down:   { ms:70,  frames:[ f0, f1, f2, f3 ], loop:false },
      // ..._up, ..._right ; "_left" is produced by the engine by mirroring "_right"
      hurt:{...}, dead:{...}
    } } ,
  sudskipper: { w:24, h:24, ax:12, ay:20, anims:{ move:{...}, tell:{...}, atk:{...}, hurt:{...} } },
};
```
- Enemies need only: `move` (2-4 frames), `tell` (telegraph pose, 1-2 frames), `atk` (1-3), `hurt` (1). Engine mirrors by facing.
- Bosses: w/h 48-64, anims `idle`, `move`, `tell1..tell3`, `atk1..atk3`, `hurt`, `phase` (transition), `dead`.
- Frames within an anim may be given as `{ base: grid, patch: [[x,y,"rowfragment"], ...] }` to avoid repeating a whole grid.

Tiles: `export const TILES = { ch1: { 'g': { grid:[16 rows of 16], solid:false }, 'W': { grid, solid:true, anim:[grid2], ms:400 }, ... } }`
Props (multi-tile decor, depth-sorted by feet): same as a sprite with `solid:[x,y,w,h]` footprint in px relative to anchor.

## Map format
```js
export const MAPS = {
  ch1_a: { name:"The Wringing Yards", tileset:"ch1", music:"hollow1", dark:0,    // dark 0..1 (1 = only lantern light)
    ground: [ "rows of tile chars", ... ],        // w x h, 16px tiles; typical 40x30 to 60x40
    props:  [ { t:"linen_line", x:10, y:6 } ],    // tile coords
    spawns: [ { t:"sudskipper", x:14, y:9 }, ... ],
    exits:  [ { x:39, y:12, w:1, h:3, to:"ch1_b", tx:1, ty:13 } ],
    triggers: [ { id:"mid", x:20, y:10, w:2, h:2, once:true, run:"midpoint" } ],   // run = script key or event name
    start: { x:2, y:12 } }
};
```
Each chapter: Hollow areas `ch<N>_a`, `ch<N>_b` (and optional `_c`) plus boss arena `ch<N>_boss`.
The town (`town`) is shared; NPC lines come from SCRIPT per chapter. The Hollow door in town leads to `ch<current>_a`.

## Enemy data and AI archetypes (engine implements all of these in Phase A)
`src/data/enemies.js`: `export const ENEMIES = { sudskipper: { name, sprite, ai:"chaser", hp, atk, def, spd, xp, ember, drop:[...], params:{...} } }`
Archetypes: `chaser`, `charger` (telegraph then line dash), `ranged` (keeps distance, shoots), `turret` (stationary shooter),
`swarm` (weak, fast, groups), `shielded` (immune from front), `grabber` (slow; roots player briefly on hit),
`trail` (leaves slowing trail), `gust` (pushes player), `homing` (slow homing orb body), `lurker` (invisible outside lantern light).

## Boss scripting API (engine provides; chapter teams write `src/game/bosses/ch<N>.js`)
```js
export default { id:"coppertub", name:"Coppertub", sprite:"coppertub", hp:..., 
  phases:[ { until:0.5, patterns:["slam","wave","charge"] }, { until:0, patterns:[...] } ],
  patterns:{ slam: function*(boss, api){ yield* api.tell(boss,"tell1",600); api.circle({x,y,r,dmg,delay}); yield* api.wait(900); } } };
```
`api` helpers (generators or calls): `tell(boss, anim, ms)`, `wait(ms)`, `moveTo(boss,x,y,speed)`, `dash(boss, angle, dist, speed, dmg)`,
`circle({x,y,r,dmg,delay})`, `line({x,y,angle,len,width,dmg,delay})`, `ring({x,y,speed,dmg,width})`, `cone({x,y,angle,spread,len,dmg,delay})`,
`shoot({x,y,angle,speed,dmg,sprite})`, `fan(...)`, `summon(type,x,y)`, `player()`, `rand()`, `arena()`, `setDark(v)`, `shake(px)`, `sfx(name)`.
All damage zones draw a ground marker for their `delay` before hitting (minimum 500ms for bosses).

## Engine rules (from research; engineer must meet them)
Buffer 240 high and 400 to 520 wide (menus and dialogue use the centred 400 px column `W`, the world uses `VW`), whole-number device-pixel scaling, `image-rendering: pixelated`, smoothing off, fixed 60Hz step,
draw at round(world) - round(camera), depth sort by feet Y, ground shadows, hit-stop/flash/knockback/particles/damage numbers/sfx on the same frame.
Bitmap font drawn from code (7px caps for sentences). No DOM text inside the game view.

## Debug/test hooks (required)
`window.__game` exposing: `state` (string), `player` ({x,y,hp,level,...}), `map` id, and methods
`debug.warp(mapId)`, `debug.setChapter(n)`, `debug.god(bool)`, `debug.killAll()`, `debug.giveLevel(n)`, `debug.skipDialogue()`.
URL query `?debug=1` enables an on-screen FPS/entity counter. Test with `node tools/shot.mjs out.png --keys "..." --eval "..."` (see file header).
