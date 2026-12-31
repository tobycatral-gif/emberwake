# SIX DROWNED BELLS - Art key for Chapter 6, The Undertide (for the map maker and boss scripter)

File: `src/art/ch6.js` exports `TILES = { ch6: {...} }` and `SPRITES` (props, enemies, boss). Sources: `tools/artgen/ch6_*.mjs`
(rebuild with `node tools/artgen/build_ch6.mjs`). Preview room: `tools/room_ch6.html` (`?dark=1` for lantern light).
Look: deep blue floors, frosted warm-stone walls, ink-black pools, gold only on the bell, the dais and Odile's lantern.

## Tileset `ch6` (map field `tileset:"ch6"`; suggested `liquid:"w"`, `low:"wS"`)
| char | name | solid | animated | use |
|---|---|---|---|---|
| `.` | flagstone | no | no | Base floor: dark blue drowned flags. |
| `,` | flagstone_barnacle | no | no | Floor decal: a crack, two barnacles, a frost fleck. Scatter about 1 in 12. |
| `:` | path_setts | no | no | Main path: paler blue setts. Reads clearly on `.` in lantern light. |
| `X` | wall_top | yes | no | Wall cap seen from above (slate blocks). Fill wall mass and room borders with it. |
| `W` | wall_face | yes | no | Front face: frost lip, warm stone courses, dark wet foot. One tile tall, directly below `X` (or below floor, as a terrace retaining wall). |
| `I` | wall_iced | yes | no | `W` under heavy rime with icicles. Mix into face runs. |
| `N` | wall_niche | yes | no | `W` with a dark niche holding a dead bronze lamp. |
| `R` | wall_ring | yes | no | `W` with a bronze mooring ring and barnacles. |
| `D` | threshold | no | no | Dark worn slab for exits. Same from every side. |
| `w` | still_pool | yes | 3 frames, 700 ms | Black still pool: ink with a sliding sheen and one frost glint. Impassable. The engine adds the shore shadow. |
| `s` | terrace_steps | no | no | Drowned steps climbing up-screen, 4 treads a tile. Tiles left-right into a flight; put beside a `W` retaining run. |
| `p` | barnacled_paving | no | no | Floor crusted with barnacles. Use near pools and walls. |
| `c` | chain_across | no | no | The giant chain lying on the floor, running left-right. Tiles into a continuous chain. Walkable. |
| `C` | chain_down | no | no | The same chain running up-down. Lead it to `c6_rode`. Walkable. |
| `S` | shell_heap | yes | no | Soft wall: heaped pale shells. Tiles into drifts. Low (shots and flyers may cross). |
| `F` | rimed_paving | no | no | Floor with frost in the joints. Use around frost crystals, the bell and the boss arena. |
| `G` | bell_dais | no | no | Floor with a bronze lattice inlay. A 3x3 (or larger) patch under the First Bell. |

Space ` ` is void. Walls are designed for a one-tile face; for taller walls stack `X` above, not `W` on `W`.

## Props (all in `SPRITES`; anchor = centre of the base; `solid` is [x, y, w, h] in px from the anchor)
| name | cell | anchor | solid | anims | use |
|---|---|---|---|---|---|
| `c6_rib_arch` | 48x56 | 24,54 | none | `idle` | Whale-rib arch, 3 tiles wide, walk-through gateway. Place its tile on the path; the feet sit one tile left and right. |
| `c6_rib` | 24x44 | 7,42 | [-5,-5,10,5] | `idle` | One standing rib curving to the right. Rows of these make colonnades. |
| `c6_column` | 16x30 | 8,28 | [-6,-6,12,6] | `idle` | Broken fluted column, rimed. |
| `c6_lamp` | 16x44 | 8,41 | [-3,-4,6,4] | `idle`, `lit` (2 f, 300 ms) | Drowned street lamp, dark and iced. `lit` is for the ending when the city relights. |
| `c6_rode` | 32x64 | 16,61 | [-11,-9,22,9] | `idle` (2 f, 700 ms) | The Rode: the giant chain standing up out of its anchor block, a warm spark climbing it. End a `C` run under it. |
| `c6_anchor_stone` | 24x20 | 12,18 | [-10,-7,20,7] | `idle` | Holed mooring stone with a chain through it, and a smaller stone. |
| `c6_frost` | 16x22 | 8,20 | [-6,-5,12,5] | `idle` (2 f, 500 ms) | Frost crystal cluster, twinkles. |
| `c6_bell` | 40x48 | 20,45 | [-17,-9,34,9] | `idle` (2 f, 650 ms), `lit` (2 f, 400 ms) | The First Bell: rimed bronze with a breathing ember core. `lit` = thawed, gold, glowing (ending). |
| `c6_odile_kneel` | 24x24 | 12,22 | [-7,-5,14,5] | `idle` (2 f, 520 ms), `dark` (1 f) | Odile kneeling over her gold lantern (head bowed). `dark` = lantern out, head up, eyes open. |
| `c6_stair` | 32x32 | 16,30 | none | `idle` | Stair down, kerbed on three sides, open at the bottom, an ember far below. Enter from below; put the exit on it. |

Shared props (`waylamp`, `chest`, `sign`) are drawn in `src/art/ch1.js`, not here. The engine loads only the current chapter's art file,
so ask the engineer to load `ch1` art as well (or the stand-ins show) when a save starts straight in chapter 6.

## Enemies (drawn facing right; engine anims `move`, `tell`, `atk`, `hurt`)
| key | cell | anchor | frames move/tell/atk/hurt | notes |
|---|---|---|---|---|
| `stillwisp` | 24x24 | 12,20 | 3 / 2 / 2 / 1 | Pale blue orb with a sleepy face and tail. Tell: flares into a spiked star with an angry face. |
| `rodelink` | 24x24 | 12,20 | 4 / 2 / 2 / 1 | Rusty chain-link crawler behind a big round shield (front = right). Tell: shield hauled back, eye wide, gold glint. Hurt: shield knocked up. |
| `hushfish` | 32x24 | 16,20 | 4 / 2 / 2 / 1 | Ink-black eel, blue rim-light, pale eye and spot row. Tell: coils with its head reared and mouth open. Atk: straight lunge. |

## Boss `old_fathom` (80x72 cell, anchor ax 40, ay 66; faces the camera)
Turtle with a slate shell rimmed in warm stone, the rimed First Bell grown into the crown, ember core showing.
| anim | frames, ms | pose |
|---|---|---|
| `idle` | 2, 520 | Breathing, bell core pulses. |
| `move` | 4, 200 | Front flippers alternate. |
| `tell1` / `atk1` | 2, 150 / 2, 140 | Toll: bell leans left, core swells, sparks gather / bell swings right and back with gold ring arcs. |
| `tell2` / `atk2` | 2, 150 / 2, 110 | Frost Breath: head drawn back up to the shell, eyes shut, cheeks puffed / head down, mouth wide, frost puffs toward the camera. |
| `tell3` / `atk3` | 2, 150 / 2, 120 (no loop) | Flipper Sweep: the flipper on the sprite's RIGHT raised high / slammed flat with an impact burst. Flip the boss (`face = -1`) to sweep the other side. |
| `hurt` | 1 | Head jerks back, wince. |
| `phase` | 2, 260 | Hunkers down, then frost spikes burst from the shell and the bell flares cold blue. |
| `dead` | 2, 600 | Thawed: warm stone shell with moss, eyes closed, smiling, bell relit gold with sparks. |

## Terrace redesign (31 Dec 2026): replaces the tile layout above for the maps
Maps use `terrain: "ch6"` (recipe at the end of `src/art/terrain.js`): `:` path, `p` wet, `g` drowned moss, `m` whalebone causeway, `s` steps, `T` retaining wall, `w` pool, `D` door.
Generators: `tools/mapgen/ch6.mjs` (+ `ch6_settle.mjs`), art in `tools/artgen/ch6_set.mjs`, built by `build_ch6.mjs`.
- Set pieces: `c6_great_arch`, `c6_great_bell`, `c6_rode` (now the 176 px standing chain), `c6_tower`, `c6_colonnade`, `c6_house_a/b`.
- Dressing: `c6_twin_lamp`, `c6_brazier`, `c6_tender`, `c6_urns`, `c6_coral_blue/rose`, `c6_anemone`, `c6_shells`, `c6_rubble`, `c6_kelp`.
- `c6_fl_*` is flat floor art in 8 px strips (great chain, tide dials). `c6_float_*` stands in the water below; walktest exempts "float" names.
- `c6_lamp` stays dark on the map: Old Fathom's script lights it on the safe side. The boss map must keep its coordinates (LAMPS in `bosses/ch6.js`).
