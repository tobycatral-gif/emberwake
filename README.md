# SIX DROWNED BELLS

An original top-down pixel action RPG for phones and desktop browsers. You play Kes Marlow, a porter whose lantern only burns when nobody else is near. Walk alone into six frozen Hollows, thaw the creatures inside, relight the drowned bells of Saltern and bring your sister home.

Six chapters, six bosses, six lantern skills, gear, a shop, side quests and an autosave. Plain JavaScript and canvas: no libraries, no build step, no image or sound files.

## Run it

Browsers block game modules opened straight from disk, so use a small web server:

```
node tools/serve.mjs 8640
```

Then open http://127.0.0.1:8640/. To publish it, upload `index.html` and the `src` folder to any static web host.

## Controls

| Action | Keyboard | Touch (hold the phone sideways) |
|---|---|---|
| Move | Arrows or WASD | Left thumb, anywhere on the left |
| Swing, talk, open | J, Z or Space | Big red button |
| Lantern skill | K or X | Flame button |
| Dash | L, C or Shift | Teal button |
| Quick item | H or F | Item button |
| Swap skill | U or Q | Two-arrow button |
| Menu | I, Tab or Esc | Top-right button |
| Confirm | Enter | Tap, or OK |
| Back | Esc or Backspace | BACK |
| Sound on or off | M | Menu, Settings |

Progress saves in the browser. Clearing the site's data erases it.

## Folders

| Path | Contents |
|---|---|
| `index.html` | The page that loads the game |
| `src/main.js` | Start-up and the 60 Hz loop |
| `src/engine` | Drawing, input, touch controls, fonts, sound, saving |
| `src/game` | World, combat, enemies, quests; `states` has the screens, `bosses` the six bosses |
| `src/data` | Story text, items, skills, enemies, balance, music, maps |
| `src/art` | Pixel art as text grids, mostly generated |
| `tools` | Local server, checks, and the art and map generators (`artgen`, `mapgen`) |
| `docs` | Story bible, art guide, design notes, audits |

Edit generated art and maps in `tools/artgen` and `tools/mapgen`, then rerun the generator named at the top of each file.

## Checks

```
node tools/check_text.mjs
node tools/check_maps.mjs
node tools/validate_art.mjs
node tools/smoke.mjs --port 8641
```

The smoke test needs Playwright and Google Chrome.

## Credits

Story, art, design, code and music by a small studio of AI agents, for one very patient director. SIX DROWNED BELLS is an original story, written and drawn for this game.
