// SIX DROWNED BELLS - items, shop stock, chests and quest rewards (game designer).
// type: 'consumable' | 'gear' | 'lantern'.  slot (gear only): 'pole' | 'coat' | 'charm'.
// rarity: 'plain' | 'fine' | 'rare' | 'bellcast'.  stats add straight onto the player sheet
// (atk, hp, def, ember = max ember, crit = chance 0..1, spd = px/s).
// price = shop price in coins; sell value = floor(price * BALANCE.sellFrac). unique items cannot be sold.
// icon = key for the UI artist (one small icon per key).

export const RARITY = {
  plain:    { name: 'Plain',    order: 1 },
  fine:     { name: 'Fine',     order: 2 },
  rare:     { name: 'Rare',     order: 3 },
  bellcast: { name: 'Bellcast', order: 4 },
};

const S = (o) => ({ atk: 0, hp: 0, def: 0, ember: 0, crit: 0, spd: 0, ...o });
const gear = (name, slot, rarity, chapter, price, stats, desc, icon, extra = {}) =>
  ({ name, type: 'gear', slot, rarity, chapter, price, stats: S(stats), desc, icon, ...extra });
const use = (name, chapter, price, effect, max, desc, icon) =>
  ({ name, type: 'consumable', slot: null, rarity: 'plain', chapter, price, stats: S({}), effect, max, desc, icon });
const lamp = (name, chapter, stats, desc) =>
  ({ name, type: 'lantern', slot: 'lantern', rarity: 'rare', chapter, price: 0, stats: S(stats), desc,
     icon: 'lamp_part', unique: true });

export const ITEMS = {
  // ---------------------------------------------------------------- consumables
  salt_toffee:  use('Salt Toffee', 1, 12, { healPct: 0.30 }, 9, 'Dunna\'s best. Restores 30% of your HP.', 'toffee'),
  dockside_pie: use('Dockside Pie', 2, 45, { healPct: 0.65 }, 5, 'Hot and heavy. Restores 65% of your HP.', 'pie'),
  oil_flask:    use('Oil Flask', 1, 20, { emberPct: 0.60 }, 5, 'Clean lamp oil. Restores 60% of your ember.', 'flask'),
  spare_wick:   use('Spare Wick', 2, 180, { revivePct: 0.40, auto: true }, 1, 'If you fall, relights you once at 40% HP.', 'wick'),

  // ---------------------------------------------------------------- lantern parts (fitted free by Ibb)
  copper_collar:    lamp('Copper Collar', 1, { atk: 3, ember: 10 }, 'Lantern part. Steadies the flame.'),
  iron_cage:        lamp('Iron Cage', 2, { atk: 4, def: 4 }, 'Lantern part. Guards the glass.'),
  silver_reflector: lamp('Silver Reflector', 3, { atk: 5, crit: 0.03 }, 'Lantern part. Throws the light wider.'),
  gold_wick:        lamp('Gold Wick', 4, { atk: 6, ember: 15 }, 'Lantern part. Drinks oil slowly, burns long.'),
  star_lens:        lamp('Star Lens', 5, { atk: 8, crit: 0.04 }, 'Lantern part. Gathers the flame to a point.'),

  // ---------------------------------------------------------------- chapter 1 gear
  carrying_pole: gear('Carrying Pole', 'pole', 'plain', 1, 20, { atk: 4 }, 'A porter\'s shoulder pole. Honest ash wood.', 'pole_wood'),
  patched_coat:  gear('Patched Coat', 'coat', 'plain', 1, 20, { def: 3 }, 'Teal once. Mostly patches now.', 'coat_cloth'),
  linen_prop:    gear('Linen Prop', 'pole', 'fine', 1, 45, { atk: 6, crit: 0.02 }, 'Forked pole for wash lines. Good reach.', 'pole_fork'),
  suds_slicker:  gear('Suds Slicker', 'coat', 'fine', 1, 40, { def: 5, hp: 12 }, 'Waxed wash-house coat. Foam slides off.', 'coat_oilskin'),
  lucky_peg:     gear('Lucky Peg', 'charm', 'plain', 1, 30, { crit: 0.03 }, 'A clothes peg on a string. Feels lucky.', 'charm_peg'),
  toffee_tin:    gear('Dunna\'s Toffee Tin', 'charm', 'rare', 1, 80, { hp: 25, ember: 6 }, 'Rattles kindly. Full of spare courage.', 'charm_tin', { unique: true }),

  // ---------------------------------------------------------------- chapter 2 gear
  kelp_hook:        gear('Kelp Hook', 'pole', 'plain', 2, 90, { atk: 9 }, 'Reef gardeners cut kelp with these.', 'pole_hook'),
  glasshouse_smock: gear('Glasshouse Smock', 'coat', 'plain', 2, 75, { def: 6, hp: 15 }, 'Thick canvas. Thorns think twice.', 'coat_cloth'),
  lemonwood_bead:   gear('Lemonwood Bead', 'charm', 'plain', 2, 70, { ember: 10 }, 'Smells of summer. The lamp likes it.', 'charm_bead'),
  pane_cutter:      gear('Pane Cutter', 'pole', 'fine', 2, 120, { atk: 11, crit: 0.03 }, 'A glazier\'s pole with a keen brass wheel.', 'pole_hook'),
  very_good_shell:  gear('Very Good Shell', 'charm', 'rare', 2, 130, { def: 4, hp: 20, spd: 4 }, 'Minnow swears it is the best one in the bay.', 'charm_shell', { unique: true }),

  // ---------------------------------------------------------------- chapter 3 gear
  tally_rod:         gear('Tally Rod', 'pole', 'plain', 3, 150, { atk: 15 }, 'Brass-shod counting rod. Never miscounts.', 'pole_metal'),
  clerks_greatcoat:  gear('Clerk\'s Greatcoat', 'coat', 'plain', 3, 125, { def: 10, hp: 30 }, 'Ink-stained, many pockets, very warm.', 'coat_long'),
  brass_paperweight: gear('Brass Paperweight', 'charm', 'plain', 3, 115, { def: 5 }, 'Heavy for its size. Keeps you grounded.', 'charm_weight'),
  inkproof_oilskin:  gear('Inkproof Oilskin', 'coat', 'fine', 3, 170, { def: 12, hp: 38, ember: 5 }, 'Black already, so ink cannot ruin it.', 'coat_oilskin'),
  reckoners_rule:    gear('Reckoner\'s Rule', 'pole', 'rare', 3, 230, { atk: 20, crit: 0.04 }, 'The old salt-price measure. Exact to a hair.', 'pole_metal', { unique: true }),

  // ---------------------------------------------------------------- chapter 4 gear
  stokers_rake:   gear('Stoker\'s Rake', 'pole', 'plain', 4, 230, { atk: 22 }, 'Long iron rake for dragging clinker.', 'pole_metal'),
  foundry_apron:  gear('Foundry Apron', 'coat', 'plain', 4, 190, { def: 14, hp: 50 }, 'Scorched leather. Sparks bounce off.', 'coat_leather'),
  clinker_charm:  gear('Clinker Charm', 'charm', 'plain', 4, 175, { atk: 4 }, 'A cooled lump from the first pour.', 'charm_stone'),
  mothlight_pin:  gear('Mothlight Pin', 'charm', 'fine', 4, 240, { crit: 0.05, ember: 10 }, 'Glows a little. Moths adore it.', 'charm_pin'),
  second_best_tongs: gear('Ibb\'s Second-Best Tongs', 'pole', 'rare', 4, 340, { atk: 29, crit: 0.03 }, 'He kept the best pair. These are close.', 'pole_tongs', { unique: true }),

  // ---------------------------------------------------------------- chapter 5 gear
  fleet_gaff:      gear('Fleet Gaff', 'pole', 'plain', 5, 320, { atk: 30 }, 'Hooked boat pole. Every deck has one.', 'pole_hook'),
  fog_oilskin:     gear('Fog Oilskin', 'coat', 'plain', 5, 270, { def: 19, hp: 70 }, 'Grey as the weather it was made for.', 'coat_oilskin'),
  net_float:       gear('Net Float', 'charm', 'plain', 5, 250, { hp: 40, spd: 4 }, 'Cork float. Keeps your spirits up too.', 'charm_float'),
  figurehead_spar: gear('Figurehead Spar', 'pole', 'fine', 5, 420, { atk: 35, crit: 0.03 }, 'Carved oak from a prow that stopped sailing.', 'pole_wood'),
  boat_cloak:      gear('Odile\'s Boat Cloak', 'coat', 'rare', 5, 480, { def: 25, hp: 95, ember: 10 }, 'Navy wool. Smells of salt and toffee.', 'coat_cloak', { unique: true }),
  seven_hook_chime: gear('Seven-Hook Chime', 'charm', 'bellcast', 5, 600, { atk: 8, ember: 20, crit: 0.05 }, 'A sliver of old bell bronze. It hums.', 'charm_chime', { unique: true }),

  harbour_knot:    gear('Harbour Knot', 'charm', 'fine', 5, 520, { def: 9, hp: 80, spd: 4 }, 'Tied by the ferry crews. It has never once slipped.', 'charm_bead'),

  // ---------------------------------------------------------------- chapter 6 gear
  whalebone_pole:   gear('Whalebone Pole', 'pole', 'plain', 6, 430, { atk: 39 }, 'Pale, light, and older than the terraces.', 'pole_bone'),
  tideproof_coat:   gear('Tideproof Coat', 'coat', 'plain', 6, 360, { def: 24, hp: 95 }, 'Tarred and double-sewn against the deep.', 'coat_long'),
  starless_pearl:   gear('Starless Pearl', 'charm', 'plain', 6, 330, { ember: 20, crit: 0.03 }, 'Black pearl from a pool with no sky in it.', 'charm_pearl'),
  soundings_lead:   gear('Soundings Lead', 'charm', 'fine', 6, 680, { atk: 12, hp: 40, crit: 0.07 }, 'It finds the bottom every time. So will you.', 'charm_weight'),
  whale_rib_coat:   gear('Whale-Rib Coat', 'coat', 'fine', 6, 520, { def: 29, hp: 115, ember: 8 }, 'Boned like an arch. Holds under pressure.', 'coat_leather'),
  wick_trimmer:     gear('Thrum\'s Wick Trimmer', 'charm', 'rare', 6, 560, { atk: 10, crit: 0.06 }, 'Old Silver issue. It still works.', 'charm_trimmer', { unique: true }),
  hearthkeepers_pole: gear('Hearthkeeper\'s Pole', 'pole', 'bellcast', 6, 900, { atk: 52, crit: 0.05, ember: 10 }, 'A founder\'s lamp pole, bronze-shod and warm.', 'pole_bronze', { unique: true }),
  tenders_mantle:   gear('Tender\'s Mantle', 'coat', 'bellcast', 6, 800, { def: 34, hp: 140, ember: 15 }, 'Worn by those who carried fire to the bells.', 'coat_cloak', { unique: true }),
};

// Dunna Pike's stock while each chapter is current (earlier gear stays on a "back shelf" tab).
export const SHOP = {
  1: ['salt_toffee', 'oil_flask', 'linen_prop', 'suds_slicker', 'lucky_peg'],
  2: ['salt_toffee', 'dockside_pie', 'oil_flask', 'spare_wick', 'kelp_hook', 'glasshouse_smock', 'lemonwood_bead'],
  3: ['salt_toffee', 'dockside_pie', 'oil_flask', 'spare_wick', 'tally_rod', 'clerks_greatcoat', 'brass_paperweight'],
  4: ['salt_toffee', 'dockside_pie', 'oil_flask', 'spare_wick', 'stokers_rake', 'foundry_apron', 'clinker_charm'],
  5: ['salt_toffee', 'dockside_pie', 'oil_flask', 'spare_wick', 'fleet_gaff', 'fog_oilskin', 'net_float', 'harbour_knot'],
  6: ['salt_toffee', 'dockside_pie', 'oil_flask', 'spare_wick', 'whalebone_pole', 'tideproof_coat', 'starless_pearl', 'soundings_lead'],
};

// Ibb Tace fits one lantern part for free when the chapter's bell is relit (key = chapter just cleared).
export const LANTERN_UPGRADES = {
  1: 'copper_collar', 2: 'iron_cage', 3: 'silver_reflector', 4: 'gold_wick', 5: 'star_lens',
};

// Gear the simulation treats as "expected" at each chapter's boss (shop pole + coat, no charm).
export const EXPECTED_GEAR = {
  1: ['carrying_pole', 'patched_coat'],
  2: ['kelp_hook', 'glasshouse_smock'],
  3: ['tally_rod', 'clerks_greatcoat'],
  4: ['stokers_rake', 'foundry_apron'],
  5: ['fleet_gaff', 'fog_oilskin'],
  6: ['whalebone_pole', 'tideproof_coat'],
};

// Chest suggestions for map teams. where: 'a' / 'b' = Hollow area, 'mid' = by the midpoint trigger,
// 'pre_boss' = beside the waylamp before the Bellkeeper. Chests stay open for good.
export const CHESTS = {
  1: [
    { id: 'ch1_c1', where: 'a',        coins: 25, items: ['salt_toffee', 'salt_toffee'] },
    { id: 'ch1_c2', where: 'b',        coins: 35, items: ['oil_flask'] },
    { id: 'ch1_c3', where: 'pre_boss', coins: 0,  items: ['salt_toffee', 'salt_toffee', 'oil_flask'] },
  ],
  2: [
    { id: 'ch2_c1', where: 'a',        coins: 50, items: ['salt_toffee', 'salt_toffee'] },
    { id: 'ch2_c2', where: 'b',        coins: 0,  items: ['pane_cutter'] },
    { id: 'ch2_c3', where: 'pre_boss', coins: 30, items: ['dockside_pie', 'oil_flask'] },
  ],
  3: [
    { id: 'ch3_c1', where: 'a',        coins: 0,  items: ['inkproof_oilskin'] },
    { id: 'ch3_c2', where: 'mid',      coins: 80, items: ['oil_flask', 'oil_flask'] },
    { id: 'ch3_c3', where: 'b',        coins: 0,  items: ['reckoners_rule'] },
    { id: 'ch3_c4', where: 'pre_boss', coins: 40, items: ['dockside_pie', 'salt_toffee', 'salt_toffee'] },
  ],
  4: [
    { id: 'ch4_c1', where: 'a',        coins: 110, items: ['salt_toffee', 'salt_toffee'] },
    { id: 'ch4_c2', where: 'b',        coins: 0,   items: ['mothlight_pin'] },
    { id: 'ch4_c3', where: 'pre_boss', coins: 60,  items: ['dockside_pie', 'oil_flask', 'oil_flask'] },
  ],
  5: [
    { id: 'ch5_c1', where: 'a',        coins: 0,   items: ['figurehead_spar'] },
    { id: 'ch5_c2', where: 'mid',      coins: 0,   items: ['seven_hook_chime'] },
    { id: 'ch5_c3', where: 'b',        coins: 160, items: ['oil_flask', 'oil_flask'] },
    { id: 'ch5_c4', where: 'pre_boss', coins: 80,  items: ['dockside_pie', 'dockside_pie', 'salt_toffee'] },
  ],
  6: [
    { id: 'ch6_c1', where: 'a',        coins: 0,   items: ['whale_rib_coat'] },
    { id: 'ch6_c2', where: 'a',        coins: 200, items: ['oil_flask', 'oil_flask'] },
    { id: 'ch6_c3', where: 'b',        coins: 0,   items: ['hearthkeepers_pole'] },
    { id: 'ch6_c4', where: 'mid',      coins: 0,   items: ['tenders_mantle'] },
    { id: 'ch6_c5', where: 'pre_boss', coins: 0,   items: ['dockside_pie', 'dockside_pie', 'spare_wick'] },
  ],
};

// Side quest payouts, matching each rewardText in script.js. xp is about a third of a level.
export const QUEST_REWARDS = {
  1: { coins: 40,  xp: 60,   items: ['toffee_tin'] },
  2: { coins: 70,  xp: 220,  items: ['very_good_shell'] },
  3: { coins: 150, xp: 450,  items: ['dockside_pie'] },
  4: { coins: 120, xp: 750,  items: ['second_best_tongs'] },
  5: { coins: 200, xp: 1100, items: ['boat_cloak'] },
  6: { coins: 0,   xp: 1400, items: ['wick_trimmer'] },
};
