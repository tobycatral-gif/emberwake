// SIX DROWNED BELLS master palette. One global palette for every sprite, tile and UI piece.
// Keys are single chars; '.' is transparent. 57 of 62 keys used.
// Reserved (do not use without asking the art director): e Z 7 8 9
// Each ramp is listed dark -> light. Outline = the first key of the ramp. See docs/ART.md.
export const PAL = {
  '.': null,

  // INK + SLATE: iron, stone, fog, steel, linen, white hair. Outline: 0 or 1
  '0': '#1a1528', // ink: darkest colour in the game (text, eyes, deepest outline). Never use #000
  '1': '#2d2a45', // slate outline / black iron / black hair
  '2': '#4b4d6b', // slate shade / trousers
  '3': '#747b96', // slate mid / iron / grey hair
  '4': '#a6aec2', // slate light / fog / steel
  '5': '#d5dde6', // pale: linen shade, white hair shade, paper snow shade
  '6': '#fdfbf0', // white: highlights, foam, linen, eye glints

  // WARM CHARCOAL: ch4 floors, soot, furnace iron
  a: '#3b3340',
  A: '#5a4f5c',

  // WARM STONE: town cobbles and terraces, ch6 drowned masonry, bone
  N: '#8c8072',
  V: '#b8ab94',

  // SKIN (outline with n). Dark skin uses the wood ramp w W t
  d: '#c9785a', // skin shade
  s: '#f0b088', // skin mid
  S: '#ffd9b0', // skin light

  // RUSSET / COPPER / EMBER: Kes and Odile hair, copper, rust, low flame. Outline: n
  n: '#4a1f24', // warm outline (hair, skin, leather, wood, copper)
  r: '#8f3a26', // russet shade / rust
  R: '#c45a2e', // russet mid / copper
  o: '#f39038', // orange: copper light, flame body
  E: '#ee4f1c', // ember red-orange: hot coal, flame edge

  // WOOD / LEATHER / SEPIA: packs, boots, decks, shelves, ch3 floors. Outline: n
  w: '#5e3d2e',
  W: '#94683f',
  M: '#b88a56',
  t: '#d8ae76',
  T: '#f4e0b4', // parchment, paper, UI paper panels

  // GOLD / BRASS / BRONZE: lanterns, UI frames, coins, lemons, flame top. Outline: z
  z: '#6e4416',
  y: '#c2861c',
  Y: '#f7c42e',
  L: '#fff39a', // flame core, gold glint

  // TEAL: Kes's coat, ch1 water. Outline: k.   H J = ch1 wet-stone ground pair
  k: '#0f3540',
  c: '#1a6a70',
  C: '#27a69a',
  q: '#78e2c6',
  H: '#568f92',
  J: '#7db5ae',

  // BLUE / FROST: navy cloth, ink rivers, ch6 deeps, ice, cold fire. Outline: u
  u: '#171d4a',
  U: '#24337a', // deep blue: ch6 ground, UI panel fill
  b: '#2f55b0',
  B: '#4c8ae6',
  f: '#93d4ff', // frost
  F: '#dcf5ff', // ice white

  // GREEN: ch2 plants, oilskin. Outline: v.   g K G = ground steps, O = olive/kelp/moss
  v: '#143a2a',
  g: '#257a3c',
  K: '#3f9c44',
  G: '#62c04a',
  l: '#b6ea62',
  O: '#8a8c38',

  // RED / PINK / PLUM: Tavi's coat, wax, HP, anemones, Thrum's shawl. Outline: m
  m: '#5c1228',
  x: '#b3202e',
  X: '#ea4a3c',
  P: '#f06aa6',
  p: '#ffb3b8', // pink light, blush
  Q: '#a03478', // plum

  // VIOLET: ch5 fog and sails, urchins, magic. Outline: h.   D = ch5 fog-violet ground
  h: '#2a1845',
  i: '#5a3496',
  I: '#9163d6',
  j: '#cfb0f7',
  D: '#8b8faa',
};
