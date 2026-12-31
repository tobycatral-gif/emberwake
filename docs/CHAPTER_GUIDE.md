# SIX DROWNED BELLS - How to add a chapter (lead engineer)

Chapter 1 is the worked example: `src/data/maps/ch1.js`, `src/game/bosses/ch1.js`, `src/art/ch1.js`.
SIX DROWNED BELLS is an original game: every name, map, sprite and tune you add must be our own (see docs/BRIEF.md).

## 1. The files
| File | Exports | Notes |
|---|---|---|
| `src/data/maps/ch<N>.js` | `export const MAPS = { ch<N>_a, ch<N>_b, (ch<N>_c), ch<N>_boss }` | map format below |
| `src/game/bosses/ch<N>.js` | `export default { id, name, sprite, phases, patterns, onPhase? }` | boss API below |
| `src/art/ch<N>.js` | `TILES = { ch<N>: {...} }`, `SPRITES = { props, enemies, boss, projectiles }` | already delivered for ch1-ch6 |

Then run `node tools/manifest.mjs`. The game imports only files the manifest lists, so nothing 404s. If the maps or
the boss script of the current chapter are missing, the Hollow door shows a "to be continued" card and the save stays safe in town.
Check your work: `node tools/check_maps.mjs` (walkability, reachability, spawn budget), `node tools/validate_art.mjs`, `node tools/smoke.mjs`.

Enemy stats, boss HP / damage, skills, items and chests come from `src/data/*.js` (game designer). Do not copy numbers into maps or boss scripts;
read them with `api.dmg(name)` and `api.param(name, default)`.

## 2. Map fields
```js
ch2_a: {
  name: "The Glasshouse Reef", sub: "Fifth Bell, Mossmouth",   // banner title and subtitle
  tileset: "ch2", music: "hollow2", dark: 0,                   // dark 0..1; 1 = only the lantern's light radius is visible
  liquid: "w",          // tile chars that are liquid: the engine paints a shore shadow on their top edge
  low: "wh",            // solid tile chars that block walking but let shots and flying enemies pass (defaults to liquid)
  ambient: "foam",      // optional drifting white specks
  ground: [ "rows of tile chars" ],        // all rows the same width; ' ' = void (solid, dark). 16 px tiles
  props:  [ { t:"c2_planter", x:10, y:6 } ],   // tile coords, may be fractional; anchor = bottom-centre of the tile
                                              // optional: use:"shop"|"smith"|"save", over:true (drawn above actors), nosolid:true
  spawns: [ { t:"thornurchin", x:14, y:9 } ],  // keys of ENEMIES; follow BALANCE.spawnBudget[N] over areas a + b
  chests: [ { id:"ch2_c1", x:7, y:3 } ],       // ids from CHESTS[N] in src/data/items.js; stay open for good
  waylamps: [ { id:"ch2_door", x:9, y:31, label:"The Hollow door" },          // heal + save + wake point; t:"waylamp" (default)
              { id:"ch2_pre", x:46, y:4, t:"warm_spring", label:"..." } ],    // or any prop sprite (always lit)
  signs:  [ { x:8, y:22, text:"One or two short lines." } ],                   // text pops up when Kes stands next to it
  hazards: [ { t:"roller", x:15, y:13.25, tx:22, ty:13.25, speed:44, atk:12 } ],  // moving hazard between two tile points; optional sprite:"c4_coal_cart" (default foam_roller)
  npcs:   [ { id:"shop", x:11, y:15 } ],       // town only
  exits:  [ { x:49, y:9, w:1, h:3, to:"ch2_b", tx:2, ty:18, face:"right" } ],  // to:"town" returns to the Lamp Quarter (tx 20, ty 7)
  triggers: [ { id:"mid", x:3, y:16, w:2, h:4, once:true, run:"midpoint" } ],
  arena: { x:3, y:4, w:20, h:13 },   // boss room only: tile rect the Bellkeeper stays inside (api.arena())
  boss:  { x:16, y:10 },              // boss room only: where the Bellkeeper waits
  start: { x:6, y:32 } }              // where Kes appears when no exit target is given
```
Tiles may carry `name`, `anim:[grids]` + `ms`, and `variants:[grids]` (the engine picks a variant per cell by hash).
Sprites are used with their own `w / h / ax / ay`; hit radius, shadow and label positions are derived from them
(a boss script may set `rad` and `hw` to override). Projectile sprites live in the shared sprite namespace and use anim `fly`
(`ENEMIES[..].params.projectile` or `api.shoot({ sprite })`); unknown names fall back to a plain orb.
The first waylamp of `ch<N>_a` must stand within 5 tiles of `start` (it is the wake point "The Hollow door").

## 3. Story hooks (all text is in `src/data/script.js`; never write dialogue in maps)
| Moment | How it fires |
|---|---|
| chapter card + `intro` | automatically when the chapter begins (after the previous outro, or New Game) |
| `town.npcs` lines | talking to an NPC; the side-quest giver offers and pays out the side quest |
| `hollowEnter` | the first time Kes walks through the Hollow door into `ch<N>_a`; unlocks the skill whose `unlockAt` is `hollowEnter` |
| `midpoint` | a map trigger with `run:"midpoint"`; unlocks the skill whose `unlockAt` is `midpoint`, lights waylamps within 120 px, saves |
| any other script key | `run:"<key>"` plays `chapter[key]` once if it is an array of lines; `run:"toast", text:"..."` shows a toast |
| `bossIntro` | a boss-room trigger with `run:"bossIntro"`, `once:false`; plays once, then starts the fight (boss music, exits lock) |
| `bossDefeat`, `outro` | automatic when the Bellkeeper's HP reaches 0: defeat lines, XP + coins from BOSSES, walk to town, outro, licence tier, lantern part ready at Ibb, next chapter card |
| ending | after chapter 6's outro: `ENDING` lines over `src/game/states/scenes.js` (Esc or a long press skips all), then one credits screen |
| after the ending | town NPCs use `POSTGAME` in `script.js`; Odile stands on the jetty |
Falling: Kes wakes at the Hollow door or any lit waylamp with full HP and zero ember; thawed Rimed stay thawed until Kes re-enters from town.

## 4. Boss script API (`src/game/boss.js`)
```js
export default { id:"tanglecrown", name:"Tanglecrown", sprite:"tanglecrown",
  phases: [ { until:0.5, patterns:["roots","pods","sweep"] }, { until:0, patterns:["cross","panes","sweep"] } ],
  patterns: { roots: function* (boss, api) { ... } },
  onPhase: function* (boss, api, phaseIndex) { ... },         // optional, runs during the phase-change roar
  onSettle: function* (boss, api) { ... } };                  // optional, runs once the keeper settles, and on through the bossDefeat lines
```
Patterns are generators. The engine picks them from a shuffled bag, runs one at a time, and adds a 1.1 s punish window after each.
HP, DEF and damage come from `BOSSES[id]`. Phase 2 speeds waits and moves by `phase2SpeedMult`. Bosses ignore knockback.
All positions are world px, angles radians, times ms, `dmg` is an ATK value (use `api.dmg`).

Generators (call with `yield*`):
- `api.tell(boss, anim, ms)` telegraph pose + blink + sound; never shorter than 500 ms
- `api.wait(ms)` wait, scaled by phase speed; `api.hold(ms)` wait exactly ms
- `api.moveTo(boss, x, y, speed)` walk to a point (px/s)
- `api.dash(boss, angle, dist, speed, dmg, { radius })` -> `{ hitWall, hit }`; stops at walls and the arena edge; `api.wallHit = { x, y }` says which side
- `api.stun(boss, ms)` dizzy pose: a long punish window

Damage zones (each draws its exact hit area on the ground for `delay`, minimum 500 ms, then hits once; returns the zone:
read `z.t`, `z.delay`, `z.fired`):
- `api.circle({ x, y, r, dmg, delay })`
- `api.line({ x, y, angle, len, width, dmg, delay })`
- `api.cone({ x, y, angle, spread, len, dmg, delay })`
- `api.ring({ x, y, speed, dmg, width, maxR })` expanding ring to dash through
- `api.wave({ x, y, angle, len, width, dist, speed, dmg, delay })` a bar `len` wide that rolls `dist` px after its lane marker
- `api.marker({ kind:"line"|"circle"|"cone", ...shape, delay })` marker only, no damage (show a dash lane before `api.dash`)
- optional zone fields: `slow:{ mult, ms }`, `root: ms`, `sfx`, `colors`, `onFire(z)`

Other calls:
- `api.shoot({ x, y, angle, speed, dmg, sprite })`, `api.fan({ x, y, angle, count, spreadDeg, speed, dmg, sprite })`
- `api.summon(type, x, y)` (capped by `params.summonMax`; summoned Rimed give ember only)
- `api.pool({ x, y, r, ms, slow, color })` slowing puddle; `api.push({ angle, dist, ms })` shove Kes
- `api.prop(name, tileX, tileY, { over:true })` -> prop (set `prop.dy` to animate a drop), `api.removeProp(prop)`
- `api.player()` -> `{ x, y }`, `api.arena()` -> `{ x, y, w, h, cx, cy }`, `api.rand()`, `api.phase()`
- `api.anim(boss, name)`, `api.face(boss, x)`, `api.angleTo(x, y)`
- `api.dmg(patternName)`, `api.param(name, default)` read `BOSSES[id].patternDmg` / `.params`
- `yield* api.easeDark(0..1, ms)`, `api.props(name)` -> map props with that sprite (set `anim`, `hidden`)
- in `onSettle`: `api.settleLine()` = index of the bossDefeat line on screen (-1 before the first). Without `onSettle` the room eases back
  to the map's own `dark` in 1 s; with it, the script owns the light. Pools always clear. Example: `src/game/bosses/ch6.js`
- `api.setDark(0..1)`, `api.shake(px, ms)`, `api.sfx(name)`, `api.burst(x, y, n, colors, opts)`
- `api.cancelable(tag)`: Tollring sets `boss.flags.cancelled = true` when the skill's `cancels` list contains `tag`

Fields a boss script may set directly (stable): `boss.z` (height in px, the shadow stays on the ground), `boss.hidden` (not drawn), `boss.invuln`,
`boss.passable` (Kes can walk through; reset after each pattern), `boss.telling` (blink). On a prop from `api.prop`: `x`, `y` (world px), `sortBias`
(negative = drawn earlier), `dy`, `anim`, `hidden`, `alpha` and `light` (both need docs/WORLD_PATCHES.md). Undo them in a `finally` block.

Boss sprite anims used: `idle`, `move`, `tell1..3`, `atk1..3`, `hurt`, `phase`, `dead`; optional `hide` (falls back to `atk3`) and `stun` (falls back to `hurt`).
Rules that reviewers check: every attack is marked on the ground before it hits, the marker matches the hit area, and each big pattern leaves an opening.

## 5. Debug and test helpers
`window.__game` has `state`, `player`, `map`, `chapter`, and `debug`:
`warp(mapId, tx?, ty?)` (async), `setChapter(n)`, `god(bool)`, `killAll(alsoBoss?)`, `giveLevel(n)`, `skipDialogue()`, `state()` (JSON snapshot),
`bossHp(frac)`, `spawn(enemyType, dx?, dy?)` (async), `give(itemId, n?)`, `coins(n)`, `oneHit(bool)`, `tp(x, y)`, `save()`, `maps()`, `act(action, down)`.
`?debug=1` shows FPS and entity counts.
Tools: `node tools/play.mjs "<steps>"` (scripted keys, taps, screenshots; see its header), `node tools/shot.mjs`,
`node tools/bot.mjs --chapter N --level L` (a simple bot fights the boss and reports time and damage taken),
`node tools/smoke.mjs` (must pass before you report).
