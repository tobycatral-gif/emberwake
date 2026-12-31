# Redesign team order: chapters 2-6 (binding, from the director)
Read BRIEF.md, REDESIGN.md, STORY.md and ART_KEY_CH<N>.md for your chapters, then study how town/ch1 were converted
(src/art/terrain.js, tools/mapgen/ch1.mjs, tools/artgen/setpieces.mjs, docs/preview/after_*.png).

ORIGINALITY: Six Drowned Bells has its own name, cast, world, look, levels and music. Design only from STORY.md and your own ideas.
Do not look up, open or imitate any other game's art, maps, characters or screens (nothing in /mnt/user-data/uploads).

Convert each chapter's maps to the terrain system with its own distinct layouts, palette mood and landmarks: organic terraces, layered depth
instead of void, dressed edges with clear centres, lamps, ambient motion, 3-5 set pieces and 6-8 small props per chapter.
Keep ids of chests, waylamps, triggers and exits; the spawn budget; the teach-then-mix order; and boss arenas that stay readable and fair.
Touch only your chapters' maps, art, generators and your own recipe in src/art/terrain.js (shared file: re-read right before each small
edit, never rewrite it whole). Sprite names keep the c<N>_ prefix. Save working versions often. Never commit or push.

Judge real in-game screenshots and do at least 3 critique-and-fix passes per chapter. Then pass check_maps, validate_art, walktest,
smoke.mjs, the boss bot at the expected level, and zero console errors, on your own ports. Save docs/preview/after_ch<N>_*.png.
Report in under 12 lines, including weak spots and what you did not verify.
