# SIX DROWNED BELLS - Art requests for Town and Chapter 1 (from the lead engineer)

These are the exact names the maps and code use. They are stable. Until the art lands the game shows
stand-ins from `src/_tmp/`; the real files replace them with no code change.

## Files and exports
- `src/art/town.js`: `export const TILES = { town: { ... } }` and `export const SPRITES = { ...town props... }`
- `src/art/ch1.js`: `export const TILES = { ch1: { ... } }` and `export const SPRITES = { ...ch1 props, enemies, boss... }`
- (`PROPS` is accepted as a second export name and is merged with `SPRITES`; one shared namespace, so keep names unique.)
- After adding a file run `node tools/manifest.mjs` (it lists which optional files exist so the game never requests a missing one).
- Tile format per TECH.md: `{ grid:[16 rows of 16], solid:bool, anim:[grid2,...], ms:400 }`. The `solid` flag in the art is used as given below.
- Prop format: a sprite `{ w, h, ax, ay, solid:[x,y,w,h], anims:{ idle:{ ms, frames:[...] } } }`. Anchor (ax,ay) = centre of the base on the
  ground. `solid` is the footprint in px relative to the anchor (so x and y are usually negative). Omit `solid` for walk-through decor.
  The engine places a prop's anchor at the bottom-centre of its map tile, depth-sorts it by anchor Y and draws no shadow under props
  (paint a contact shadow into the sprite if wanted).
- Light comes from the top-left. Ground tiles: no outlines, low contrast (RESEARCH rules 7-8). Walls and props may be bolder.
- Camera is 3/4 top-down: walls show a dark top (cap) and a front face below it.

## Tileset `town` (Saltern's Lamp Quarter: a terraced harbour square at dusk-gold daylight)
| char | name | solid | animated | look |
|---|---|---|---|---|
| `.` | cobble | no | no | Warm stone cobbles, the base paving. Quiet, tileable in all directions. |
| `,` | cobble_moss | no | no | Same cobbles with a moss tuft or a cracked stone. Scattered as a decal, must blend with `.`. |
| `:` | flagstone | no | no | Larger, slightly lighter square paving. Marks the main walking route and the plaza centre. |
| `g` | grass | no | no | Short terrace grass. |
| `f` | grass_flowers | no | no | Grass with 3-4 small flowers (white / yellow). |
| `p` | dock_planks | no | no | Horizontal wooden jetty boards with nail dots and dark gaps. |
| `s` | stairs | no | no | Stone steps climbing up-screen (4 treads per tile, light tread top, dark riser). Tiles left-right into a wide flight. |
| `w` | water | yes | yes, 2-3 frames, 500ms | Harbour water, teal, slow diagonal glints. Tileable. |
| `q` | quay_edge | yes | optional | Stone quay lip seen from above: top 6px pale stone edge, below it wall face going down into water with a foam line. Sits directly below walkable paving. |
| `T` | terrace_wall | yes | no | Front face of a retaining wall (stone blocks, darker than cobbles, shadow at its foot). Stacks vertically 1-2 tiles. |
| `h` | balustrade | yes | no | Low stone railing seen from the front on a strip of cobble. Runs along terrace tops and the quay. |
| `B` | house_wall | yes | no | Plastered house wall, warm cream with a timber base board. |
| `W` | house_window | yes | optional 2 frames | The same wall with a small shuttered window, warm lamp glow inside. |
| `D` | house_door | yes | no | The same wall with a wooden door and a step. |
| `R` | roof | yes | no | Roof tiles (russet or slate) seen from above, rows running left-right. Tileable. |
| `r` | roof_eave | yes | no | Bottom row of the roof: tiles on the top half, a dark eave shadow and gutter line on the lower half. |

(Space ` ` = void outside the map; the engine paints it flat dark. No art needed.)

## Town props (in `SPRITES` of `src/art/town.js`)
| name | cell w x h | footprint `solid` [x,y,w,h] | animated | look |
|---|---|---|---|---|
| `lamp_post` | 16x44 | [-3,-4,6,4] | optional 2 frames (flame) | Iron street lamp with a warm flame. Thrum lights these. |
| `shop_stall` | 48x44 | [-23,-14,46,14] | no | Dunna Pike's chandlery stall: mustard striped awning, counter with rope coils, wick bundles, toffee tins. |
| `smith_forge` | 48x44 | [-23,-14,46,14] | optional 2 frames (coals) | Ibb Tace's lantern forge: brick hearth with glowing coals, anvil, lantern bodies hung on a rail. |
| `save_bell` | 24x36 | [-8,-6,16,6] | optional 2 frames (swing) | A small bronze quarter-bell hung in a wooden frame. The save point: must read as "ring me". |
| `hollow_door` | 32x48 | none (walk into it) | yes, 2-4 frames, 200ms | A doorway of frost standing free on the paving: bronze-rimmed arch, inside it a swirling pale teal/white Hollow. The entrance to every Hollow. |
| `notice_board` | 24x28 | [-10,-4,20,4] | no | Assay notice board with pinned papers and a wax seal. |
| `crate` | 16x18 | [-7,-8,14,8] | no | Wooden crate. |
| `barrel` | 16x20 | [-6,-7,12,7] | no | Barrel with iron hoops. |
| `bench` | 24x16 | [-11,-6,22,6] | no | Wooden bench. |
| `tree` | 32x48 | [-4,-5,8,5] | no | Round-topped terrace tree, lemon or olive. |
| `boat` | 48x24 | none (sits on water) | optional 2 frames (bob) | Small moored rowing ferry seen from above/side, oars shipped. Bram's ferry. |
| `net_rack` | 32x28 | [-14,-4,28,4] | no | Fishing nets drying on a wooden rack. |

Town NPC sprites come from `src/art/npcs.js` (shop, smith, mentor, official, rival, ferry, kid).

## Tileset `ch1` (The Wringing Yards: flooded wash courts; white, teal, copper; cold light)
| char | name | solid | animated | look |
|---|---|---|---|---|
| `.` | court_floor | no | no | Wet stone flags (palette ground pair H/J). The base floor. Tileable. |
| `,` | court_floor_frost | no | no | Same flags with a crack and a rim of frost. Decal, must blend with `.`. |
| `:` | court_tile | no | no | Pale teal-and-white inlaid tiles. Marks the main path through the courts so it must read clearly against `.`. |
| `m` | duckboard | no | no | Wooden slat walkway laid over the wet (horizontal slats). |
| `o` | puddle | no | yes, 2 frames, 450ms | Shallow puddle on the flags with a moving glint. Walkable. |
| `d` | drain | no | no | Round iron drain grate set in a flag. |
| `F` | frost_floor | no | no | Flags under a sheet of pale frost with a few sparkle pixels. |
| `w` | wash_water | yes | yes, 2-3 frames, 450ms | Deep teal wash-pool water with drifting soap flecks. Tileable. (The engine adds a shore shadow on the top row itself.) |
| `S` | suds_bank | yes | yes, 2 frames, 600ms | A heaped bank of white foam, bubbles catching teal light. Tileable into drifts; used as soft walls. |
| `X` | wall_top | yes | no | Top (cap) of a wash-house wall seen from above: dark slate-teal, flat, quiet. Tileable. |
| `W` | wall_face | yes | no | Front face of a wall: white plaster above a teal tiled wainscot, shadow at the foot. Sits below `X`. |
| `c` | wall_pipe | yes | no | `W` with a copper pipe running across and a tap. |
| `v` | wall_window | yes | no | `W` with a frosted, iced-over window. |
| `D` | archway | no | no | Dark doorway threshold on the floor (used at area exits). Walkable. |

## Chapter 1 props (in `SPRITES` of `src/art/ch1.js`)
| name | cell w x h | footprint `solid` | animated | look |
|---|---|---|---|---|
| `linen_line` | 48x36 | [-22,-3,44,4] | optional 2 frames (sway) | Two posts and a washing line with frost-stiff white sheets hanging from it. A wall you fight around. |
| `wash_tub` | 24x20 | [-10,-8,20,8] | no | Round wooden wash-tub with grey suds. |
| `mangle` | 24x32 | [-9,-6,18,6] | no | Cast-iron wringer with two rollers and a crank. |
| `pump` | 16x28 | [-5,-5,10,5] | no | Hand water pump with a copper spout, icicle on the spout. |
| `basket` | 16x16 | [-6,-6,12,6] | no | Wicker laundry basket heaped with linen. |
| `soap_crate` | 16x18 | [-7,-8,14,8] | no | Crate of soap bars. |
| `foam_pile` | 24x14 | none | optional 2 frames | Low drift of foam on the floor. Walk-through decor. |
| `wick_pack` | 16x16 | [-6,-5,12,5] | no | The crew's forgotten pack: canvas pack with wick bundles. |
| `warm_spring` | 24x26 | [-9,-7,18,7] | yes, 2-3 frames, 250ms | A copper basin of steaming warm water with an ember-orange glow. The waylamp (heal + save point) before the boss. Must read as safe and warm. |
| `tinpenny_bell` | 32x40 | [-12,-8,24,8] | optional | The Sixth Bell: a tarnished bronze bell half sunk in suds, a chain rising from it. Frosted (the engine never recolours it). |
| `sheet_hang` | 48x40 | none | optional 2 frames (sway) | A big frosted sheet hanging from above. Drops into the boss arena in phase 2 and is drawn OVER the ground markers. Opaque centre. |
| `waylamp` | 16x36 | [-4,-4,8,4] | anims `unlit` (1 frame) and `lit` (2 frames, 250ms) | Shared by every chapter. A short bronze waymark post with a cold, dark lamp-cup on top (`unlit`); when Kes touches it, it holds a small warm ember glow (`lit`). Heal + save + return point. Used at the Hollow door and the midpoint. |
| `sign` | 16x20 | [-5,-3,10,3] | no | Shared. A painted wash-house sign board on a short post (white board, teal border, a few dark "lettering" marks). The engine pops the tutorial text above it. |
| `foam_roller` | 24x24 (ax 12, ay 20) | none (moving hazard) | anim `idle`, 2-4 frames, 120ms (rolling) | A rolling ball of packed foam, about 20px across, that trundles across a yard. Dash through it. |
| `chest` | 16x16 | [-7,-7,14,7] | anims `closed` (1 frame) and `open` (1 frame) | Small bronze-banded chest. Shared by every chapter; if the art director already ships `chest` in another module, skip it here. |

## Chapter 1 enemies (sprite key = `ENEMIES[id].sprite` in `src/data/enemies.js`)
Format per TECH.md. The engine calls exactly these anims: `move` (2-4 frames), `tell` (1-2), `atk` (1-3), `hurt` (1). Drawn facing RIGHT; the engine mirrors.
- `sudskipper` (24x24 cell, about 16px tall): white foam crab. `tell` = rears up with claws wide.
- `peg_gull` (24x24, about 18px): gull with a clothes-peg beak, hovering. `tell` = pulls its head back, beak open. `atk` = stretched swoop.
- `billow` (24x24, about 20px): floating frosted sheet. `tell` = bunches up. `atk` = flicks open.
- Optional projectile `drip` (8x8 cell, anim `idle`, 1-2 frames): a frosty teal drip. A stand-in is used if it is missing.

## Chapter 1 boss `coppertub` (64x64 cell, feet anchor about ax:32, ay:58)
Giant hermit crab under a copper wash-tub, holding a paddle. Anims the boss script calls:
- `idle` (2 frames), `move` (2-4)
- `tell1` paddle raised high (Paddle Slam wind-up); `atk1` paddle down
- `tell2` paddle drawn back sideways, suds gathering (Suds Wave wind-up); `atk2` sweep
- `tell3` crouched low, legs braced (Tub Charge wind-up); `atk3` charging pose (legs tucked, tub forward)
- `hurt` (1), `phase` (1-2: tub lifts, steam bursts out), `dead` (1-2: frost gone, relaxed, blinking)
- Optional: `hide` (only the tub, eyes in the dark gap; used while it ricochets in phase 2; falls back to `atk3`) and
  `stun` (dizzy, tub askew; falls back to `hurt`).
