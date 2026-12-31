# SIX DROWNED BELLS — Research: why late-2000s mobile pixel action RPGs feel right

Craft principles only. Nothing here describes or permits copying any game's sprites, tiles, UI art, names or text.

Limits: text sources only (period reviews of the benchmark series, pixel-art and game-feel guides, platform guidelines). I could not inspect screenshots or footage, so no number is measured from the benchmark's art. **[S]** = stated in a source. **[D]** = derived by me for 400x240 and 16px tiles.

## 1. Visual read

- **Praised [S]:** cute, big-headed, anime-leaning cast; smooth animation; status effects readable at a glance; gear visibly changes the character; emote bubbles in dialogue, motion lines in combat.
- **Criticised [S]:** art looked soft once stretched onto sharper screens; many palette-swapped enemies; occasional wrong draw order behind scenery.
- **Camera [S]:** 3/4 top-down. Object fronts visible, depth runs up the Y axis. Sort draw order by feet Y.
- **Proportions:** head is 1/3 to 1/2 of total height at this size; realistic ratios read as stick figures. **[S]** Ours: 22px tall, head 9-10px, torso 7px, legs 5-6px, 12-14px wide, 24x24 cell, feet at bottom centre. **[D]**
- **Scale [D]:** hero 1.4 tiles tall; mobs 14-20px; elites 24-32px; bosses 48-64px.
- **Outlines:** 1px on every actor, in the darkest shade of the local material, never pure black, darker than both sprite and ground, lighter on lit top edges. Terrain gets none. That contrast separates actors from maps. **[S principle]**
- **Shading [D]:** 3 shades per material plus outline colour. Shadows shift cooler and more saturated, highlights warmer. Light from top-left. 32 colours or fewer overall.
- **Backgrounds [D]:** ground tiles stay within 35-65% lightness, under 15% step between neighbouring shades. Actors use the full value range and run 15-20% more saturated.
- **Ground shadows [D]:** flat dark ellipse (12x4px for the hero) under every actor, projectile and drop.
- **Map density [D]:** 10-20% of walkable tiles carry a decal, clustered. One landmark per screen. Combat lanes 3+ tiles wide.

## 2. Animation feel

| Action | Frames per facing | Timing |
|---|---|---|
| Idle | 2 | 1px bob, 500ms loop |
| Walk | 4 **[S]** | 110-130ms per frame |
| Attack | 4 | wind-up 50-70ms, smear 33-50ms, 2 recovery at 60-80ms |
| Hit | 1 | recoil + flash |
| Death | 3 + poof | 250-300ms |

Side view is mirrored, so three drawn directions.

- **Anticipation [S]:** typical wind-ups are 6-10 frames, boss attacks 15-25. Keep the hero's under 4 so input feels instant.
- **Slash trail:** one two-colour crescent smear per swing **[S]**; about 100 degrees, radius 20-24px, 2-3 frames **[D]**.
- **Hit-stop at 60fps [S]:** light 2-4 frames, heavy 6-10, boss finisher 12-18. Freeze attacker and target together. Over 20 reads as a bug.
- **Flash [S]:** 2 frames white, 4 on a crit; tint instead of white on bright scenes.
- **Knockback:** impulse decaying about 15% per frame over 200-400ms, never a teleport. **[S]** Ours: 8-12px light, 24-32px heavy. **[D]**
- **Shake [S]:** light 1-2px for 100ms, heavy 4px for 250ms, whole pixels, on-screen hits only, never stacked.
- **Particles [S]:** 6-12 per hit, 90-degree spray away from the attacker, 200-400ms life.
- **Damage numbers [D]:** rise 12-16px over 500-600ms. Enemy white, crit larger and yellow, player red.
- **Impact words [D]:** comic burst on crits and kills only, one at a time, 300ms.
- **Drops [D]:** pop 8-12px high, two bounces in 400ms, then bob. Auto-collect within 24px.

## 3. Combat design

- **Benchmark pattern [S]:** one attack button; repeated presses chain into a combo; hero turns toward the nearest enemy; skills and consumables in quick slots; melee and ranged classes.
- **Complaints [S]:** button mashing; auto-target picking wrongly; enemies that spot you from far off and fire from many angles; fast respawns; forced grinding of several levels before the next boss.
- **Combo [D]:** 3 hits at 280 / 280 / 420ms, third is heavy. 150ms input buffer. Each swing steps 3-4px forward.
- **Aim assist [D]:** snap only to targets within 45 degrees of stick direction and 28px. Never turn the player around.
- **Telegraphs [D]:** mobs 300-500ms wind-up with pose change and flash; bosses 500-800ms with a ground marker of the exact hit area.
- **Mobs [D]:** chaser, charger, ranged (one slow projectile, max 2 shooters active), swarm (4-6 weak). One new behaviour per chapter, not a recolour.
- **Bosses [D]:** 3 phases at 100 / 66 / 33% HP, each adding one pattern and 10-15% speed. Every big attack ends in a 1-1.5s punish window. Fight length 90-150s.
- **Skills and dash [D]:** skills cost Ember, cooldowns 3-12s shown as a clock wipe. Dash 48px in 160ms, 200ms invulnerable, 0.8s cooldown.
- **Difficulty [D]:** main path alone lands the player within 1 level of each boss. Expect 2-4 attempts. Death keeps XP.

## 4. RPG systems

- **Benchmark shape [S]:** stat and skill points per level; trees of actives and passives; main quest plus logged side quests; town hub with shops; day/night; friction systems (hunger tied to the skill resource, carry weight that slows you, gear durability, small bag, crafting that can fail and destroy materials).
- **Keep [S]:** stat points, small skill tree, visible gear, quest log, town-to-field loop, minimap (praised), side-by-side gear comparison (its removal was criticised).
- **Drop [S]:** hunger, weight, durability, failing crafts, unwanted prerequisite skills, kill-N and fetch filler. All drew repeated complaints.
- **Ours [D]:** level cap 30. XP to next = round(30 x L^1.5). 3 stat points and 1 skill point per level, free respec in town. 9-12 skills in 3 branches. 4 gear slots, 4 rarity colours. Potion cap 9, 1s shared cooldown. At most 3 side quests per chapter, each with a story beat or unique reward.

## 5. UI / HUD at 400x240

- **Convention [S]:** stick bottom-left, action button bottom-right with quick slots beside it, vitals and menu along the top; the benchmark let players move, resize and fade controls. Complaints: slots too small, controls too close, mis-taps.
- **Layout [D]:** portrait plus HP and Ember bars top-left (56x5px). XP as a 2px strip on the bottom edge. Minimap top-right 48x36px. Centre 60% kept clear.
- **Dialogue [D]:** bottom box 392x56px, 32x32 portrait, name tab, 3 lines of about 48 characters, 40 chars/s, tap to complete then advance.
- **Text:** 3x5 glyphs are the legibility floor and confuse M/N/W/H. **[S]** Sentences use a 5x7 bitmap font (7px cap, 10px line pitch); 5px caps for numerals and short labels only. **[D]**
- **Touch [S]:** frequent controls at least 44x44pt, minor 28x28pt, 8pt gaps, visible press state, stick appears where the thumb lands. These are CSS px, not game px.
- **Letterbox [D]:** a 19.5:9 phone showing a 5:3 game leaves about 150 CSS px of bar each side. Put controls mostly there.

## 6. Audio

- **Character [S]:** classic console arrangement of 2 pulse leads, triangle bass, noise percussion. Benchmark complaints: loops that repeat too soon, combat sounds out of sync.
- **Hit sound [S]:** transient on the hit-stop frame, attack under 10ms, 80-150ms total; noise burst plus falling pulse at 150-400Hz. Heavy hits add a 30-60ms low pre-thump. Whoosh 50-100ms before contact.
- **Ours [D]:** loops 60s+; town, field, Hollow and boss themes. Priority: hit confirm, player hurt, whoosh, pickup, level-up, UI blip, low-HP warning. Pitch varies 6% on repeats. 8 SFX voices max.

## 7. Modern pitfalls and fixes

- **Blur:** scale = floor(min(vw x dpr / 400, vh x dpr / 240)); backing store = 400 x scale; CSS size = backing / dpr; smoothing off. **[S principle, D formula]**
- **Mixels:** everything at 1 game px. No rotated or fractionally scaled sprites, no system fonts.
- **Camera jitter [S]:** keep floats, round the camera first, draw at round(world) minus round(camera).
- **Timing:** fixed 60Hz step so 120Hz phones do not run fast.
- **Browser:** block scroll, pinch-zoom, long-press menus and selection; respect notch safe areas; rotate prompt in portrait; pause on tab hide; audio starts on first tap.
- **Cheap tells [S]:** recolours as new content, out-of-sync SFX, instant respawns, identical hit-stop on every attack, typos.

## TOP 20 RULES FOR OUR BUILD

1. Render to a 400x240 buffer and present at a whole-number device-pixel scale; a screenshot must show every game pixel as an identical NxN block.
2. One pixel density: zero rotated, fractionally scaled or anti-aliased elements, including fonts and touch controls.
3. Draw at round(world) minus round(camera); the hero must never shimmer 1px against tiles while walking diagonally.
4. Step the simulation at a fixed 60Hz; walking 10 tiles takes the same time on 60Hz and 120Hz screens.
5. Hero is 22px tall with a 9-10px head, in a 24x24 cell, feet at bottom centre.
6. Every actor has a 1px outline in a dark colour of its own hue, no pure black; terrain has none.
7. Three shades per material, shadows cooler, highlights warmer, light from top-left, 32 colours or fewer in total.
8. Ground tiles stay within 35-65% lightness; a mid-grey test sprite must stay readable on every tile.
9. Every actor, projectile and drop has a ground shadow; depth-sort everything by feet Y.
10. Walk is 4 frames at 110-130ms; attack is 4 frames with the hitbox live under 70ms after the press.
11. Three-hit combo at 280 / 280 / 420ms with a 150ms input buffer; the third hit is visibly and audibly heavier.
12. Hit-stop 3 frames light, 8 heavy, 14 boss finisher, applied to both attacker and target.
13. Every landed hit fires five things within 1 frame of each other: flash (2 frames), knockback (8-32px), particles (6-12), damage number, sound.
14. Shake at most 2px for light and 4px for heavy hits, whole pixels only, with an off switch in settings.
15. Every enemy attack is telegraphed: 300ms+ for mobs, 500ms+ with a ground marker for bosses; no damage from off-screen sources.
16. Bosses change phase at 66% and 33% HP, each phase adds one pattern, each big attack is followed by a 1s+ punish window.
17. No hunger, weight, durability, failing crafts or filler kill-count quests; the main path alone keeps the player within 1 level of each boss.
18. Sentences use a 7px-cap bitmap font at 10px line pitch; nothing below 5px cap; dialogue is 3 lines of about 48 characters.
19. Touch: attack button at least 60 CSS px, others at least 48, gaps at least 8; floating stick on the left 40%; controls sit in the letterbox bars where they exist.
20. Audio: the hit transient lands on the hit-stop frame; music loops are 60s or longer; sound starts only after the first tap; mute is always reachable.

## Sources

- https://www.148apps.com/reviews/indepth-zenonia-2-review
- https://www.rpgfan.com/review/zenonia-2/
- https://www.pocketgamer.com/zenonia-2-lost-memories/review
- https://www.pocketgamer.com/zenonia-2-lost-memories/review-4592
- https://www.pocketgamer.com/zenonia/review/
- https://www.gamezebo.com/reviews/zenonia-2-the-lost-memories-review/
- https://www.gamesradar.com/zenonia-2-review
- https://appadvice.com/appnn/2010/04/review-zenonia-2
- https://gamespot.com/reviews/zenonia-review/1900-6231995/
- https://www.gamespot.com/zenonia/user-reviews/2200-481264/
- https://www.gamespot.com/zenonia/user-reviews/2200-12531960/
- https://www.Wikipedia.org/wiki/Zenonia_2
- https://www.slynyrd.com/blog/2019/10/21/pixelblog-22-top-down-character-sprites
- https://lospec.com/articles/category:articles
- https://pixnote.net/en/learn/character
- https://gamineai.com/blog/pixel-art-combat-fx-hitstop-smear-frames-impact-timing-2026
- https://freegamesprites.com/es/news/game-feel-2d-combat-juice-tricks
- https://gamejuice.pages.dev/articles/hit-stop-frame-trick
- https://developer.apple.com/design/human-interface-guidelines/game-controls.md
- https://www.oreilly.com/library/view/mastering-ui-development/9781787125520/2636e431-b06c-4d1c-bb3d-c1028ead2db3.xhtml
- https://cxong.github.io/2019/09/tips-for-legible-pixel-fonts
- https://developer.mozilla.org/en-US/docs/Games/Techniques/Crisp_pixel_art_look
- https://forum.kirupa.com/t/how-do-you-keep-pixel-art-sprites-crisp-while-the-camera-pans-smoothly/680486
- https://forum.kirupa.com/t/best-way-to-stop-subpixel-jitter-in-a-pixel-art-canvas-camera/681011
- https://www.manning.com/preview/classic-game-programming-on-the-nes/chapter-14
- https://clawhub.ai/aimwear23/sfx-synthesis
