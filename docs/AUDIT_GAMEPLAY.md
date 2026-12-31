# EMBERWAKE gameplay audit (31 Dec 2026)

Independent audit by bot. Tool: `node tools/playthrough.mjs` (header lists options; in-page half is `tools/playthrough_bot.js`).
It plays from New Game to the credits on one save, using only key events. No teleport, no god mode, Rimed alive.

**How far to trust it.** The bot reads enemy and marker data from memory and dodges after a delay (300 ms, misses 35% of threats in the
main run). Its key presses are DOM key events, not a hand on a keyboard. Most runs used a fast clock with drawing skipped (same fixed 60 Hz
step); chapter 1 was also played on the real clock and gave the same timings. Bot runs show what is possible, not what feels fair.

## Main run (final code, after the fixes)
One save, chapters 1-6, credits, 43 minutes, 0 deaths, 0 console errors, 0 stuck spots, 22/22 chests, 6/6 side quests, 5/5 lantern parts.
(The last quest was claimed from Thrum after the credits.) Minutes include reading at typewriter speed; "play" is movement and fighting only.

| Ch | Level in / boss / out | DESIGN in / boss / out | Coins in > out (spent) | Minutes (play) | Heals used | Boss seconds |
|---|---|---|---|---|---|---|
| 1 | 1 / 4 / 5 | 1 / 4 / 5 | 20 > 279 (12) | 6.6 (4.4) | 16 | 100 |
| 2 | 5 / 9 / 10 | 5 / 9 / 10 | 279 > 358 (267) | 7.0 (4.8) | 11 | 90 |
| 3 | 10 / 14 / 16 | 10 / 14 / 15 | 358 > 708 (347) | 6.9 (4.6) | 8 | 97 |
| 4 | 16 / 20 / 21 | 15 / 19 / 20 | 708 > 1136 (553) | 6.8 (4.4) | 12 | 94 |
| 5 | 21 / 25 / 26 | 20 / 24 / 25 | 1136 > 1489 (900) | 7.4 (5.0) | 2 | 107 |
| 6 | 26 / 30 / 30 | 25 / 29 / 30 | 1489 > 1948 (802) | about 8 | 9 | 74 |

Other full runs, all to the credits: near-perfect dodging (0 deaths); never buying anything (1 death, chapter 4); walking back to town
before every boss (0 deaths, 61 min). Two weak profiles gave up at Coppertub after 26 falls each (see O2).

## Fixed
| # | Severity | Problem | How to reproduce (old code) | Fix |
|---|---|---|---|---|
| F1 | High | **Side-quest reward lost.** Quests finish on the way to the boss, but beating it reset the quest, so the Rare item, coins and XP vanished (chapters 1-5) | Accept a task, finish it, beat the boss without walking back to town | Paid out automatically when the chapter ends (`quest.js`) |
| F2 | High | **Lantern part lost for good** if the player skips Ibb for one chapter; the next part overwrote it | Clear chapters 1 and 2 without visiting Ibb: only the Iron Cage is offered | Ibb offers every part still owed, one after another. Old saves get theirs back (`game.js`, `quest.js`, `shop.js`) |
| F3 | High | **Closing the game after a boss win undid the win**, and XP and coins could be paid again each time | Beat Coppertub, close during the defeat lines or outro, Continue | Win and rewards are saved the moment the boss settles; Continue resumes at the outro (new `stage: 'outro'`) |
| F4 | Medium | **One dropped connection locked the chapter** until a page reload, with a wrong "This Hollow has not opened yet" card | Block `ch2.js`, try the door, unblock, try again | The door retries and shows "The Hollow did not load. Check your connection and try again." (`chapters.js`, `assets.js`) |
| F5 | Low | Closing or hiding the tab while fallen resumed at 1 HP among the Rimed | Fall, switch tab, reload, Continue | Wakes at the Hollow door, full HP, no ember |

`smoke.mjs` passes after the last fix.

## Open (design decisions or map edits)
| # | Severity | Problem | How to reproduce | Suggestion |
|---|---|---|---|---|
| O1 | High | **Level drift for anyone who walks back to town.** All 40 Rimed refreeze, so the chapter pays twice. Boss levels became 5/12/18/25/30/30 and the cap came in chapter 5, one chapter early. DESIGN promises one level over at most | `--cfg '{"react":300,"miss":0.3,"back":true}'` | Keep Rimed thawed until the chapter ends, or pay little XP for a second thaw |
| O2 | High | **Running out of toffees at a boss is a wall for weak players.** Heals are not returned after a fall, and the shop is two areas away. One weak bot had Coppertub at 7% on try 1 with 9 toffees, then never got below about 64% in 25 more tries. Not a soft lock: the way back to town stays open | `--cfg '{"react":450,"miss":0.85,"noShop":true,"skipSmith":true,"noSkill":true}'` | Offer "Lamp Quarter" on the wake screen, or refill 3 toffees at the pre-boss lamp |
| O3 | Medium | **Chapters are short:** about 7 minutes each, against 15-25 in DESIGN. A person exploring will be slower | Main run | Decide whether DESIGN or the content changes |
| O4 | Medium | **Chapter 1 shop is close to useless.** Kes has 20 coins; the cheapest gear costs 30. By the next town visit, better chapter 2 gear is on sale | New Game, visit Dunna | Start with about 60 coins, or have the first chat give a discount |
| O5 | Medium | **Money stops mattering late.** 1,948 coins left at the end; a run that bought nothing still finished | `"noShop":true` | Something worth saving for in chapters 5-6 |
| O6 | Low | **No corner help.** Walking straight into a corner by 1-5 px stops Kes dead; an early bot that did not steer round corners snagged about 30 times in chapter 1 | Walk along any prop edge | Nudge up to 4 px sideways in `World.move` for Kes |
| O7 | Low | **Two tight gaps** with only 3 px of play. ch1_b: the way to chest `ch1_c2`, between the barrel (21.05, 7.25) and bucket (22.02, 7.68). ch4_b: beside the crane (14.05, 45.86) and ingots (7.86, 46.72), where two Bellowbacks stand | Measured on the real hit box | Move those props half a tile |
| O8 | Low | Next to a waylamp or closed chest, the swing button rests or opens instead of swinging; resting also heals fully mid-fight | Fight beside a lamp (read in code, not measured) | Ignore the prompt while a Rimed is awake nearby |

## Checked and fine
- All spawns, chests, waylamps, exits, townsfolk, shop, smith and save bell are reachable on the real hit box, all 20 maps (`walktest.mjs`).
- Talking, buying, equipping, spending points, quick item, skill swap, midpoints, all six bosses, both directions through every exit.
- Falling: over 50 falls, nearly all at Coppertub, each woke at the last lit lamp with progress kept.
- Saves: SAVE_LINE
- Closing at: fall, wake screen, mid-boss, defeat lines, walk home, outro, next chapter card, midpoint lines. All resume correctly now.

## Not tested
- A human player, difficulty feel, a real phone. Touch got one short check: menu tap and stick walking work.
- Selling, respec, Oil Flasks, manual use from the Pack, sound quality, frame rate, other browsers than Chrome.
- Ember Lob, Wickguard, Coalstep and Tollring in real fights: the bot used Flare Arc, plus Emberwake on the last boss.
- Chapters 3 and 5 as they stood at 13:42 and 13:52 on 31 Dec. Later map changes need a rerun: `node tools/playthrough.mjs --port 8600`.
