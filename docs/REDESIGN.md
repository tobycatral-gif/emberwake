# SIX DROWNED BELLS redesign: terraces over the tide

Status: town and chapter 1 converted. Chapters 2-6 still use the old renderer, unchanged, until a map sets `terrain`.

## Rules
1. **No void.** `' '` is open tide: the engine shows water, lower roofs, lamps and mist there at 0.72 scroll speed.
2. **No straight rims.** Courts are irregular blobs. Built things (bridges, steps, houses) may be straight.
3. **Height reads downward.** Put a higher terrace behind a court with a two-tile ledge `T` under it; link levels with steps.
4. **Warm on cold.** Dusk is baked into the ground; only lamps open it. Every court needs 2-4 lamps. Actors, props and markers keep full colour.
5. **Dress edges, clear centres.** Clusters of 2-4 props on the rim; one tall set piece per screen. No pale floor in boss arenas (white attacks vanish).
6. **Blows climb.** Tap, cut, finisher: `world.impact(x, y, angle, tier)`. Lettering only on finishers, crits and boss breaks.

## Transition format
A recipe in `src/art/terrain.js` replaces edge tiles. At load, `src/game/terrain.js` reads the four neighbours around each tile corner, cuts the blend with seeded noise, and dresses the result, so all edges, corners and diagonals are automatic.

| Field | Meaning |
|---|---|
| `chars` | tile chars per ground: `path turf wet rime suds bridge stairs ledge pool`. Other walkable chars are floor |
| `floor` | `pattern: "slabs"/"cobbles"`, `base`, `joint`, `odd`, `warm`, `cool`, `tone` (stone variation) |
| `path` | `stone` size with `a b joint mark` (mosaic, frayed), or `pattern` for large paving |
| `kerb`, `face` | rim stones; masonry of drops (`course light mid shade moss`) |
| `drop`, `wobble`, `drift` | cliff height px; edge irregularity; strength of broad colour patches |
| `pool`, `wet`, `turf`, `steps`, `bridge` | colours of each ground |
| `sea` | `top mid deep glint foam`, `roofs` for the backdrop town |
| `light` | `ambient`, `warm`, `glow`, `props: { name: [dx, dy, radius, coreRadius] }` |
| `decals`, `decalDensity`, `shore`, `spout` | small grids scattered on floor, `{on:"turf"}`, `{edge:px}`; rocks at the waterline; drain spills |

Colours are palette keys, or `[r, g, b]` for broad surfaces.

Map fields: `terrain: "<recipe>"`, and `strings: [{ x0, y0, x1, y1, kind: "lamps"|"linen"|"flags", sag }]`.

## Converting a chapter
1. Copy the `ch1` recipe, rename it, set `chars` to that chapter's tiles and recolour. Give floor, kerb and face one ramp step between them.
2. Add `s` (steps) and `T` (solid ledge) tiles to the chapter's tileset if missing.
3. Copy `tools/mapgen/ch1.mjs`. Carve with `court`, `up`, `patch`, `path`, `rect`, then `tidy()` and `rims()`. Leave two open tiles between courts that must not connect.
4. Draw 3-5 set pieces and 6-8 small props (`tools/artgen/setpieces.mjs` has a building kit). Sprite names are global: keep the `c<N>_` prefix.
5. List props roughly; `settle()` moves them onto floor, away from spawns and each other.
6. Keep ids of chests, waylamps, triggers and exits. Update `tx, ty` in neighbouring maps.
7. Dark maps (ch6): check `dark` over the baked dusk, and raise `ambient` first.

Ideas: ch2 broken glasshouse decks over kelp water; ch3 shelf-top galleries above ink; ch4 furnace ledges over blue bronze; ch5 lashed hulls; ch6 drowned terraces over black pools.

## Check
`check_maps.mjs`, `validate_art.mjs`, `walktest.mjs [map]` (real collision, floating props), `redesign_shots.mjs <prefix> --tour`, `smoke.mjs`.
