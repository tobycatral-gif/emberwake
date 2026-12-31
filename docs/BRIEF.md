# SIX DROWNED BELLS — Director's Brief (read first; binding on every agent)

## What we are making
An ORIGINAL top-down pixel action RPG for the browser (static site, GitHub Pages).
Six chapters, six bosses, one continuous story, playable start to finish on phone (touch) and desktop (keyboard).

## Originality rules (non-negotiable)
- Everything is our own: title, world, names, characters, plot, terms, sprites, UI art, music.
- Do NOT use names, characters, plot beats, dialogue, terms or signature devices from any existing
  anime, manhwa, novel or game. Specifically banned: a game-like "System" that picks one chosen person;
  quest/penalty pop-up windows as a story device; waking with powers after being left to die in a hidden
  dungeon; raising defeated enemies as an army of soldiers; "arise"; monarchs/rulers; letter ranks E-S;
  "hunters", "gates", "awakened", "guild master of X" style terms from that genre's best-known works.
- Do NOT copy any existing game's sprites, tiles, UI layouts-as-art, fonts, logos or characters.
  Genre conventions and general craft principles are fine. Specific designs are not.

## Premise (fixed; writers expand it)
- Setting: Saltern, a terraced tidal city. Seven bronze bells were sunk in the bay generations ago.
  When a drowned bell tolls, a HOLLOW opens somewhere in the city: a pocket place full of creatures.
- WARDENS clear Hollows. Every warden carries a LANTERN; its flame is their power.
  Licences are tiered by lantern metal: Tin, Copper, Iron, Silver, Gold, Star.
- Hero: KES MARLOW, 19, a Tin-tier porter who carries packs for warden crews. Kes's lantern has never
  shown more than a spark. Discovery in Chapter 1: it is an old GLEANER lantern. Other lanterns drown
  its flame; it only kindles (gains EMBER) in a Hollow where no other lantern burns. So Kes must go alone.
  This is the in-world reason for solo play and for leveling.
- Drive: Kes's older sister ODILE, a Gold warden, walked into the First Bell's Hollow a year ago and
  never came out.
- Each chapter = one bell, one Hollow biome, one BELLKEEPER boss. Chapter 6 is the finale below the bay.
- Tone: adventurous, warm, a little wry. No gore. Suitable for ages 10+.

## Tech (fixed)
- No build step. `index.html` + ES modules under `src/`. No external libraries, no network requests,
  no external fonts or images. All art is generated in code from palette-indexed pixel data.
  All audio is WebAudio synthesis.
- Internal resolution 400x240 (the world widens to 520 on wide screens), landscape, integer-scaled with nearest-neighbour. 16x16 tiles.
  Characters about 20-24 px tall. 4 facing directions.
- Input: keyboard (arrows/WASD, J attack, K skill, L dash, I/Esc menu, Enter confirm) AND touch
  (virtual stick left, action buttons right). Must be comfortable on a phone held sideways.
- Save to localStorage inside try/catch; game must work if storage is unavailable.
- Must run by opening via any static server; all paths relative.

## Folder
/home/claude/emberwake  (docs/ specs, src/ code, tools/ test scripts)
