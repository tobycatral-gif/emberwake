# SIX DROWNED BELLS Art Guide ("lantern-bright")

Chunky big-headed actors with coloured outlines on calm, outline-free ground. Colours: `src/art/palette.js`.

## Palette (57 keys; `e Z 7 8 9` reserved)
| Ramp, dark to light | Use |
|---|---|
| `0` #1a1528 `1` #2d2a45 `2` #4b4d6b `3` #747b96 `4` #a6aec2 `5` #d5dde6 `6` #fdfbf0 | ink, iron, stone, linen |
| `a` #3b3340 `A` #5a4f5c | charcoal |
| `N` #8c8072 `V` #b8ab94 | warm stone |
| `d` #c9785a `s` #f0b088 `S` #ffd9b0 | skin (dark: `w W M`) |
| `n` #4a1f24 `r` #8f3a26 `R` #c45a2e `o` #f39038 `E` #ee4f1c | russet, copper, flame |
| `w` #5e3d2e `W` #94683f `M` #b88a56 `t` #d8ae76 `T` #f4e0b4 | wood, leather, paper |
| `z` #6e4416 `y` #c2861c `Y` #f7c42e `L` #fff39a | bronze, gold |
| `k` #0f3540 `c` #1a6a70 `C` #27a69a `q` #78e2c6, ground `H` #568f92 `J` #7db5ae | teal, water |
| `u` #171d4a `U` #24337a `b` #2f55b0 `B` #4c8ae6 `f` #93d4ff `F` #dcf5ff | navy, frost |
| `v` #143a2a `g` #257a3c `K` #3f9c44 `G` #62c04a `l` #b6ea62, olive `O` #8a8c38 | plants, kelp |
| `m` #5c1228 `x` #b3202e `X` #ea4a3c `P` #f06aa6 `p` #ffb3b8, plum `Q` #a03478 | red, pink |
| `h` #2a1845 `i` #5a3496 `I` #9163d6 `j` #cfb0f7, ground `D` #8b8faa | violet, fog |

## Actors
- **Outline:** closed 1px line in the darkest key of the material's own ramp (`n` for hair, skin, leather, wood). Never `#000`. Between overlapping parts of one cloth use the shade key.
- **Shading:** shade, mid, light per material; no dithering or stray pixels. Light from the top-left: light key on top and left edges, shade on right and bottom.
- **Proportions:** 24x24 cell, anchor 12,22, feet on row 21. Head 12x10, torso 7 rows, legs 5, body 8-14 wide. Eyes: 2x2 dark blocks with a `6` glint top-left (elders 2x1).
- **Motion:** idle drops head and shoulders 1px; walk contact frames drop the body 1px and lift the trailing boot 2px; attacks lean back, then lunge 1px.
- **Mobs** 14-20px, elites 24-32, bosses 48-64. Rimed creatures carry `f`/`F` frost on top edges.

## Ground and biomes
Tiles: no outlines, neighbouring shades one ramp step apart. Keep `6`, `L`, `0` off floors.
| Chapter | Floor | Props | Accent |
|---|---|---|---|
| Town | `N V` | `w W M`, `2 3` | `C`, `Y` |
| 1 Wringing Yards | `H J` | linen `5 6`, water `c C q` | copper `r R o` |
| 2 Glasshouse Reef | `g K G` | iron `1 2`, kelp `v O` | lemon `Y L`, `l` |
| 3 Ledger Stacks | `W M t` | shelves `n w`, paper `T 5` | ink `u b`, brass `y Y` |
| 4 Cinder Vaults | `a A 2` | iron `0 1` | fire `E o`, frost `B f` |
| 5 Becalmed Fleet | `3 D 4` | decks `w W`, sails `r R` | violet `i I j` |
| 6 Undertide | `u U b` | masonry `1 2 N` | frost `f F`, gold `Y L` |

## FX
No outlines except pickups and projectiles. Hot effects run `6 L Y o E`, cold `6 F f B`. Slashes: one crescent, brightest on the leading rim, checker-faded tail, three frames, drawn facing right, anchored on the attacker's centre. Impact words: block font in `tools/artgen/fx.mjs`, three-band gradient, dark outline, letters bounced 1px. Thaw poofs: `F f` puffs ringed with `B`. Shadows: `0` ellipses at 30% alpha.

## UI
Bronze lantern frame around blue glass: outline `0`, bevel `L Y` top-left and `y z` bottom-right, fill `U` (menus) or `T` (dialogue), a `6` rivet per corner. `panel`, `panel_paper`: 24x24 nine-slice, 8px border. `portrait_frame`: 40x40 around a 32x32 portrait. `bar_frame` 62x9, fill 56x5 at 3,2: HP `p X x`, Ember `L Y o E`, XP `f B`. Skill icons: blue tile, bronze rim, warm glyph. Touch buttons: 32x32 discs, frame 1 pressed; attack red, skill gold, dash teal, menu slate.

## Workflow
Hero, FX, NPC, UI sources: `tools/artgen/*.mjs` (`node tools/artgen/build.mjs`). Always run `node tools/validate_art.mjs`, then look: `node tools/shot.mjs out.png --page tools/sheet.html --query "?mods=ch1" --full`.
