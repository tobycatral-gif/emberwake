# SIX DROWNED BELLS - Game Design

Numbers: `src/data/*.js`. Proof: `node tools/balance_sim.mjs` (exit 1 on a miss).

## Core loop
Town (shop, smith, points) -> Hollow door -> area A -> midpoint (story, skill) -> area B -> waylamp -> Bellkeeper -> town (licence, lantern part). 15-25 minutes and 40 Rimed per chapter (`BALANCE.spawnBudget`).

## Controls
Move: stick / arrows / WASD. J attack. K lantern skill. L dash. I or Esc menu. Enter confirm.
Proposed: U / skill icon swaps skill; H / toffee icon uses the quick item.

## Combat
- **Damage (every hit in the game):** `round(ATK x mult x 100 / (100 + DEF))`, minimum 1, +/-8% variance.
- **Combo:** 280 / 280 / 420 ms, mult 1.0 / 1.0 / 1.5, 150 ms buffer, 4 px step, 24 px reach, 100 degree arc.
- **Crit:** 5% base (+gear, cap 40%), x1.5, 4-frame flash. Skills never crit.
- **Hit-stop (frames):** light 3, heavy 8 (third hit), finisher 14 (phase break, boss settled), Kes hurt 6; crit +2.
- **Knockback:** 10 px light, 28 px heavy, scaled by enemy `knockResist`; bosses immune.
- **Dash:** 48 px in 160 ms, 200 ms invulnerable, 0.8 s cooldown, free.
- **Hurt:** 800 ms i-frames, 20 px knockback. Only telegraphed attacks hurt (mobs 300 ms+, bosses 500 ms+ with marker). Two shooters at most.
- **Bosses:** two phases, change at 50% HP; 1.1 s punish window after each big pattern.

## Stats and levels
Cap 30. Per level: +8 HP, +2 ATK, 2 points, full refill. Free respec in town.
- **FLAME:** +2 ATK.
- **GLASS:** +8 HP, +1 DEF.
- **OIL:** +4 max ember, +2% skill power, +0.02 ember/s.

Base: HP 100, ATK 20, DEF 2, ember 40, speed 88 px/s.
XP to next level = `round(30 x L^1.5)`. Bosses pay about 1.1 levels. Thirty-five kills plus the boss reach every exit level; 45 plus the side quest overshoot by one at most.

## Ember
Max 40 + gear + OIL. Sources: thawed Rimed (2-8 each), 0.6/s regen, 8 per 10% of boss HP removed. Skills cost 8-16, cooldowns 2.5-15 s; Firsthearth spends everything (0.22 x ATK per ember). Skill damage uses ATK x power x skill power.

## Falling
Kes wakes at the Hollow door with full HP and zero ember. Everything else is kept, thawed Rimed included. The wake screen offers any lit waylamp, or the Lamp Quarter. The lamp before a Bellkeeper tops Salt Toffees up to 3. A Spare Wick relights Kes once at 40% HP instead. Rimed refreeze only on re-entry from town, and a second thaw in the same chapter gives ember and drops but no XP or coins.

## Shop and smith
- **Dunna (shop):** Salt Toffee (30% HP, carry 9), Dockside Pie (65%, 5), Oil Flask (60% ember, 5), Spare Wick (1), plus that chapter's Pole, Coat and Charm. Shared 2 s cooldown. Sell at 40%. A chapter's coins buy the next Pole and Coat plus supplies.
- **Ibb (smith):** fits one free lantern part per relit bell: Copper Collar (+3 ATK, +10 ember), Iron Cage (+4 ATK, +4 DEF), Silver Reflector (+5 ATK, +3% crit), Gold Wick (+6 ATK, +15 ember), Star Lens (+8 ATK, +4% crit). Light radius grows 56 to 86 px.

## Gear
Slots: Pole (ATK), Coat (DEF, HP), Charm (mixed). Rarities: Plain (shop), Fine (chests), Rare (side quests), Bellcast (three late chests). 36 pieces, compared side by side when equipping.

## Menu
Pause tabs: Kes (stats, points), Gear, Pack (quick slot), Lantern (skills, parts), Log (quests), Settings (sound, shake, controls). Title: Continue, New, Settings.

## Saving
Autosave on map change, waylamp, purchase, level-up and boss settle. Waylamps (Hollow door, midpoint, before the boss) refill HP.

## First three minutes
Prompts are painted wash-house signs.
1. 0:00 town: "Stick or arrows: walk" on the way to Suds Row.
2. 0:40 lamp catches; one lone Sudskipper blocks a linen line: "J: swing".
3. 1:15 a slow foam roller crosses a narrow yard: "L: dash through".
4. 1:45 Flare Arc granted; three Sudskippers huddle, ember bar pulses: "K: Flare Arc".
5. 2:30 first Peg Gull: "It rears before it dives." First level-up opens the Kes tab; HP under 50% flashes the toffee icon.

## Difficulty curve (simulation output)
Build 40/40/20 FLAME/GLASS/OIL, shop Pole and Coat, no Charm. Mobs checked at entry and boss level; boss at exit minus one, 60% attack uptime.

| Ch | Level | Mob HP | Mob ATK | Thaw hits | Kes takes | Boss | HP | Seconds basic/+skills | XP path/needed |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1>5 | 50-72 | 13-16 | 2-3 | 6.7-11.7 | Coppertub | 6900 | 126/100 | 561/511 |
| 2 | 5>10 | 110-200 | 23-28 | 2-5 | 6.8-11.3 | Tanglecrown | 13200 | 134/103 | 3142/2821 |
| 3 | 10>15 | 110-250 | 34-48 | 2-4 | 6.6-11.6 | Foolscap | 20400 | 138/104 | 6945/6267 |
| 4 | 15>20 | 150-360 | 48-60 | 2-5 | 7.6-11.3 | Coldforge | 26500 | 142/107 | 11675/10542 |
| 5 | 20>25 | 200-440 | 62-95 | 2-4 | 6.5-11.6 | Mournsail | 36500 | 146/109 | 17170/15502 |
| 6 | 25>30 | 420-540 | 95-120 | 3-5 | 6.7-9.4 | Old Fathom | 42500 | 148/108 | 23350/21066 |

Boss patterns take 12-23% of Kes's HP. All checks pass.
