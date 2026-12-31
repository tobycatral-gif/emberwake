# UI, phone, performance and originality audit

31 Dec 2026. Headless Chrome with emulated touch, no graphics card, on a busy machine. Smoke test passes after the fixes.
Views: 844x390 @3, 667x375 @2, 915x412 @2.6, tablet 1024x768 @2, desktop 1280x800.

## Open: needs a decision
**Update:** O1 to O5 are done. The game is SIX DROWNED BELLS, the First Bell, chapter 6 and last skill are Firsthearth, the credits are reworded, Blotling and the title are redrawn, and the world now extends up to 520 px wide (844x390 fills 67%). No trademark check has been made.

| # | Severity | Finding | Suggested change |
|---|---|---|---|
| O1 | **Critical** | **The title "Emberwake" is already used by several games.** A pixel-art one with RPG tags is on sale on [Steam](https://store.steampowered.com/app/3239340/Emberwake/) (Nov 2024). itch.io has a [top-down action RPG](https://kuchris.itch.io/emberwake) and a [lantern-keeper survival game](https://ltd-creator.itch.io/emberwake) whose boss is the "Hollow Warden" (we have Hollows, wardens and lanterns). | Rename before publishing: logo, page title, chapter 6, First Bell, last skill, credits. A quick search found no game called "Six Drowned Bells" or "Bells of Saltern". That is not a trademark check. |
| O2 | High | The credits and Settings say every name was written for this game. With the current title that claim is unsafe. | Reword when renaming. |
| O3 | Medium | Blotling (ch3) is a small blue teardrop blob with two eyes: close to the Dragon Quest slime. | Ink-black body, uneven splat outline, drips, one eye or a nib. |
| O4 | Medium | Black bars. The game fills 52% of an 844x390 screen, 60% of 915x412, 86% of 667x375, 76% of the tablet. | See "Screen use". |
| O5 | Medium | The title backdrop is plain rectangles that read as a modern skyline, far below the ending's painted Saltern. | Use a night version of the ending scene, without the cast. |
| O6 | Low | Bram's green cap and tunic faintly recall Zelda's Link; the beard and oar help. | Yellow or navy oilskin. |
| O7 | Low | Shop, gear and skill rows are 24-27 CSS px tall on an 844 phone (44 is comfortable). | Taller rows, fewer per page. |
| O8 | Low | Two of the same item show two identical messages. The quest text covers the top-left of the view. | Merge as "x2"; fade the text after a few seconds. |

No game or character match was found for Kes Marlow, Coppertub, Tanglecrown, Foolscap, Coldforge, Mournsail or Old Fathom. "Foolscap" is an ordinary word.
Script, items, skills, other creatures, bosses and interface: nothing else recognisable, and none of the brief's banned terms. The music was checked by reading some of the notes, not by ear.

## Fixed
| Severity | Finding | Fix |
|---|---|---|
| High | Entering a new area froze the game: up to 2.6 s unthrottled, about 4 s with the processor slowed 4x. | Maps are painted in short slices behind an animated "Lighting the way..." screen, and the next area is prepared quietly during play. Longest pause seen at 4x: 0.7 s. |
| High | The full-resolution picture was repainted by hand every frame. | The browser now does the enlarging (new `#view` canvas over `#game`). |
| High | Late-game shop: touch players could not scroll past the first 8 of 22 goods. | Up and Down buttons. |
| Medium | BACK and OK covered dialogue text on 667x375. | Hidden there; a tap anywhere advances. BACK is hidden where it does nothing. |
| Medium | Tablet: the menu button covered the quick item, and "BACK" spilled out of its button. | Moved into the top bar; smaller lettering. |
| Medium | First title screen on a phone showed keyboard hints. | Touch is detected at start. |
| Medium | BACK needed two presses to close the menu; title and waking choices needed two taps. | One each. |
| Low | An interrupted touch logged a browser error. | Fixed. |
| Low | Settings named a "flask button" that does not exist and left out the swap button. | Corrected. |
| Low | Lantern part stats were cut off; disabled and selected text was hard to read. | Fixed. |
| Low | Small tap areas on title, Settings and stat rows. | Enlarged. |
| Low | Touch controls showed on touchscreen laptops used with a mouse. | They follow the last input used. |
| Low | Blank page while the first files load. | "Lighting the lamp..." text. |

## Performance
| 844x390 @3 | Before | After |
|---|---|---|
| Main-thread work per frame, title | 6.5 ms | 1.6 ms |
| Town | 8.2 ms | 3.7 ms |
| Chapter 1 / chapter 2 area | 7.9 / 6.8 ms | 2.7 / 3.6 ms |
| Chapter 5 boss | 7.0 ms | 2.6 ms |

- At 60 fps a frame has 16.7 ms. Four times the town figure is about 15 ms, so roughly 60 fps is **estimated**, not measured.
- Measured frame rates at 4x were poor because other tests were loading the machine: 7-11 fps before, 10-34 after. **The 50 fps target at 4x is unconfirmed.** Test on a real mid-range phone.
- First load to the title at 4x: 3.3 s from a local server (before the fixes).
- Download: 3.5 MB of code for everything, about 0.46 MB if the host compresses it. The title screen needs about 0.6 MB uncompressed.

## Screen use
The scale must be a whole number, so 844x390 @3 gets 4x where 4.9x would fit. 5x would cut 6 rows (health bar or XP strip) and leave side bars too narrow for the notch plus the buttons, so it was not changed. Options:
1. **Recommended:** draw the world into the side bars and keep the interface in the 400x240 centre. No scaling compromise, but arenas and the camera need testing.
2. Allow in-between scales on sharp (2x and up) screens: about 77% and 75% of the two wide phones filled, with slightly uneven pixels. This breaks the brief's whole-number rule.

## Checked and fine
Walking while attacking, dash (62 px against 34 px walking in the same time), skill, swap, quick item, all six menu tabs, shop, smith, waking, every boss's opening and second phase, ending and credits by touch. Main buttons are 48-60 CSS px. Notch spacing (47 px sides), portrait hint and pause, no page scroll or zoom, controls released when the tab is hidden. No stand-in art in use.

## Not tested
Real phones, Safari, Firefox, sound by ear, screen readers, slow networks, a full unassisted playthrough (areas and bosses were reached with test shortcuts), trademark registers.
