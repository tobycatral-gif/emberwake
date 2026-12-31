# Level team order (binding, from the director)
Read first: BRIEF.md, CHAPTER_GUIDE.md (how to add a chapter, boss API, test tools), your chapters in STORY.md, DESIGN.md,
ART_KEY_CH<N>.md, then the worked example src/data/maps/ch1.js + src/game/bosses/ch1.js. Check ENEMIES/BOSSES (patternDmg, params),
BALANCE.spawnBudget, CHESTS[N], and the chapter's script (midpoint, bossIntro, unlock). Everything is our own original work: no maps,
rooms, attacks or text taken from an existing game.

Write ONLY src/data/maps/ch<N>.js and src/game/bosses/ch<N>.js for your chapters, then run `node tools/manifest.mjs`.
SAVE A FIRST WORKING VERSION OF EACH FILE TO DISK EARLY (within your first few steps), then improve it. Work kept only in your head is lost
if the session stops. A small generator script under tools/mapgen/ is welcome for carving rooms, as long as the shipped map file is plain data.

Maps: areas _a and _b about 50x36 tiles, plus _boss. A readable main path on `:`, 3-4 side pockets with chests, mixed rooms and corridors,
set-piece rooms, each enemy type taught alone before mixing, waylamps at door / midpoint / pre-boss, midpoint trigger at the story prop,
bell prop and `run:"bossIntro"` trigger in the boss room, `liquid`/`low` per the art key.
Boss: three patterns + phase 2 changes from STORY.md, only the documented API. Markers match hit areas; each big pattern leaves an opening.
Missing number names: use the closest existing one and report it. Never edit engine, shared data or art; instead append
"[ch<N>] ..." lines to docs/ENGINE_REQUESTS.md.

Test in the real browser on your own ports only, and LOOK at screenshots (the client rejects unpolished or buggy screens):
check_maps.mjs, play.mjs shots of every room, each enemy fought, midpoint and boss defeat fired, bot.mjs at the expected level
(aim 90-150 s), smoke.mjs passing, zero page/console errors.
Report in under 15 lines: files, enemy/chest counts, bot timings, what you did NOT verify, rough edges.
