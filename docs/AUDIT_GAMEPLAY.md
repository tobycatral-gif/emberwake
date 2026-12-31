# SIX DROWNED BELLS (Emberwake) gameplay audit, 31 Dec 2026

Bot audit in two rounds: find, then fix. Tool: `node tools/playthrough.mjs` (options in its header; in-page half `tools/playthrough_bot.js`).
It plays from New Game to the credits on one save, using only key events. No teleport, no god mode, Rimed alive.

**How far to trust it.** The bot reads enemies and markers from memory and dodges after a delay. Its presses are DOM key events, not a hand
on a keyboard. Runs use a fast clock with drawing skipped (same fixed 60 Hz step); chapter 1 was also played once on the real clock, in
round one, with the same timings. The runs show what is possible, not how the game feels.

## Main run (after all fixes)
300 ms reaction, misses 35% of threats. Credits in 43 minutes: 0 deaths, 0 console errors, 0 stuck spots, 22/22 chests, 5/5 lantern parts.
Side quests 1-5 paid out; the sixth is claimed from Thrum after the credits (checked in round one).
Minutes include reading at typewriter speed; "play" is movement and fighting only.

| Ch | Level in / boss / out | DESIGN | Coins in > out (spent) | Minutes (play) | Heal presses | Boss seconds |
|---|---|---|---|---|---|---|
| 1 | 1 / 4 / 5 | 1 / 4 / 5 | 60 > 255 (57) | 6.6 (4.3) | 13 | 101 |
| 2 | 5 / 9 / 10 | 5 / 9 / 10 | 255 > 358 (255) | 7.1 (4.8) | 6 | 92 |
| 3 | 10 / 14 / 16 | 10 / 14 / 15 | 358 > 854 (323) | 6.9 (4.5) | 6 | 93 |
| 4 | 16 / 20 / 21 | 15 / 19 / 20 | 854 > 1397 (451) | 6.3 (4.0) | 14 | 92 |
| 5 | 21 / 25 / 26 | 20 / 24 / 25 | 1397 > 1539 (1170) | 7.3 (4.9) | 2 | 117 |
| 6 | 26 / 30 / 30 | 25 / 29 / 30 | 1539 > 1138 (1482) | 8.1 | 5 | 72 |

Other runs after the fixes, 0 console errors in each:

| Run | Result |
|---|---|
| Walks back to town before every boss | Credits, 62 min, 0 deaths. Boss levels 4/9/15/20/25/30 (were 5/12/18/25/30/30) |
| Weak: misses 85%, 450 ms, but shops, uses the skill, and picks "Lamp Quarter" after every third boss try | Credits, 56 min, 6 deaths, all at Tanglecrown |
| Weakest: same, but never shops, never visits Ibb, never uses a skill | Still stops at Coppertub: 26 falls, best try 15% boss HP left, typical try about 47% |

## Fixed
| # | Severity | Problem | Fix |
|---|---|---|---|
| F1 | High | Side-quest reward lost (chapters 1-5) if the boss was beaten before returning to the giver | Paid out when the chapter ends |
| F2 | High | Skipping Ibb for a chapter lost that lantern part for good | Ibb offers every part still owed; old saves get theirs back |
| F3 | High | Closing the game after a boss win undid the win, and its rewards could be paid again | Win saved the moment the boss settles; Continue resumes at the outro (`stage: 'outro'`) |
| F4 | Medium | One dropped connection shut the chapter door until a page reload | The door retries and says so |
| F5 | Low | Closing the tab while fallen resumed at 1 HP | Wakes at the Hollow door, full HP, no ember |
| O1 | High | Walking back to town refroze all 40 Rimed and paid twice, up to 6 levels over | A second thaw in a chapter gives ember and item drops, no XP or coins (`pd.paid` in the save; old saves load) |
| O2 | High | Out of toffees at a boss, with the shop two areas away | Wake screen offers "Lamp Quarter (town)"; the lamp before each boss tops toffees up to 3 |
| O4 | Medium | Starting coins (20) bought no gear | Start with 60 |
| O5 | Medium | Late coins had no use | Two charms at Dunna's: Harbour Knot (ch 5, 520 coins: +80 HP, +9 DEF, +4 speed), Soundings Lead (ch 6, 680 coins: +12 ATK, +40 HP, +7% crit) |
| O6 | Low | Kes stopped dead on the last pixels of a corner | Slides round overlaps of up to 4 px when walking or dashing (`World.walk`) |
| O7 | Low | Two gaps with 3 px of play | Props moved in the generators and maps; now at least 7 px. **Round one named the wrong props.** The real ones were the pump, lamp and bucket near (28, 16) in ch1_b, and an ice block and a lamp in the south-west room of ch4_b |
| O8 | Low | Swing opened or rested beside a chest or lamp during a fight | With an awake Rimed within 56 px the swing button swings; Enter still opens and rests |

`smoke.mjs`, `balance_sim.mjs`, `check_maps.mjs` (via smoke) and `validate_art.mjs` pass. `walktest.mjs`: all 20 maps in round one, the two edited maps again after.

## Still open
- **O3:** about 7 minutes a chapter for the bot, against 15-25 in DESIGN. Left as is by the director; DESIGN still says 15-25.
- Coins earned inside chapter 6 can only be spent by going back to town before Old Fathom; about 1,100 are left at the end.
- A player who ignores both the shop and the skill can still be stopped by Coppertub. The toffees help (typical try 47% boss HP left, was about 72%).
- Levels run one over DESIGN from chapter 3 on, because side quests now always pay. DESIGN allows one.

## Checked
- Saves: all 606 autosaves recorded in two full runs (399 new, 207 from before the fixes) were loaded with Continue: right map, stats, gear and exits reachable, no errors. Saves made just after a boss win resume in town at the outro, as intended.
- Closing at: fall, wake screen, mid-boss, defeat lines, walk home, outro, next chapter card, midpoint lines. All resume correctly.
- One by one: second thaw pays nothing, toffee top-up, swing beside a lamp, waking in town, corner slide at 1-8 px.

## Not tested
- A human player, difficulty feel, a real phone. Touch got one short check in round one (menu tap, stick walking).
- Selling, respec, Oil Flasks, using items from the Pack, sound, frame rate, browsers other than Chrome.
- Ember Lob, Wickguard, Coalstep and Tollring in real fights: the bot used Flare Arc, plus Emberwake on the last boss.
