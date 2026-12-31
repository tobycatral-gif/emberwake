// SIX DROWNED BELLS - balance constants and formulas (game designer).
// Every number here matches docs/DESIGN.md and is checked by tools/balance_sim.mjs.
// Units: ms for time, px for distance, px/s for speed, frames (60 Hz) for hit-stop.

const LEVEL_CAP = 30;

// XP needed to go from level l to level l+1.
function xpForLevel(l) {
  if (l >= LEVEL_CAP) return Infinity;
  return Math.round(30 * Math.pow(l, 1.5));
}

// Total XP needed to reach level l from level 1.
function xpToReach(l) {
  let t = 0;
  for (let i = 1; i < l; i++) t += xpForLevel(i);
  return t;
}

const baseStats = { hp: 100, atk: 20, def: 2, ember: 40, crit: 0.05, spd: 88 };
const perLevel = { hp: 8, atk: 2, def: 0, ember: 0, points: 2 };

// One point of each player-raised stat gives:
const statEffects = {
  flame: { atk: 2 },
  glass: { hp: 8, def: 1 },
  oil: { ember: 4, skillPower: 0.02, emberRegen: 0.02 },
};

const crit = { base: 0.05, mult: 1.5, cap: 0.4, flashFrames: 4, extraHitstop: 2 };

// Final player sheet. alloc = { flame, glass, oil } points spent,
// gear = summed stats of equipped Pole, Coat, Charm and fitted lantern parts.
function playerStats(level, alloc = {}, gear = {}) {
  const f = alloc.flame || 0, g = alloc.glass || 0, o = alloc.oil || 0;
  const n = level - 1;
  return {
    level,
    hp: baseStats.hp + perLevel.hp * n + statEffects.glass.hp * g + (gear.hp || 0),
    atk: baseStats.atk + perLevel.atk * n + statEffects.flame.atk * f + (gear.atk || 0),
    def: baseStats.def + perLevel.def * n + statEffects.glass.def * g + (gear.def || 0),
    ember: baseStats.ember + perLevel.ember * n + statEffects.oil.ember * o + (gear.ember || 0),
    crit: Math.min(crit.cap, baseStats.crit + (gear.crit || 0)),
    spd: baseStats.spd + (gear.spd || 0),
    skillPower: 1 + statEffects.oil.skillPower * o,
    emberRegen: 0.6 + statEffects.oil.emberRegen * o,
  };
}

// The one damage rule, used for every hit in the game (player, mob, boss, skill).
// atk = attacker ATK (for mobs and bosses: the atk / patternDmg value), mult = combo or skill power.
// Each point of DEF is worth 1% more effective HP. Result is before variance and crit.
function damage(atk, mult, def) {
  return Math.max(1, Math.round((atk * mult * 100) / (100 + Math.max(0, def))));
}

// Same rule with the random parts. rand = function returning 0..1.
function rollDamage(atk, mult, def, critChance, rand = Math.random) {
  const isCrit = rand() < critChance;
  const variance = 0.92 + rand() * 0.16;
  const dmg = Math.max(1, Math.round(damage(atk, mult, def) * variance * (isCrit ? crit.mult : 1)));
  return { dmg, crit: isCrit };
}

export const BALANCE = {
  levelCap: LEVEL_CAP,
  xpForLevel,
  xpToReach,
  baseStats,
  perLevel,
  statEffects,
  playerStats,
  damage,
  rollDamage,
  damageVariance: 0.08,

  // Basic attack: 3-hit combo. hitstop in frames at 60 Hz, knock in px.
  combo: [
    { ms: 280, mult: 1.0, hitstop: 3, knock: 10 },
    { ms: 280, mult: 1.0, hitstop: 3, knock: 10 },
    { ms: 420, mult: 1.5, hitstop: 8, knock: 28 },
  ],
  attack: { reach: 24, arcDeg: 100, stepPx: 4, bufferMs: 150, comboResetMs: 500, hitboxLiveMs: 60,
            aimAssistDeg: 45, aimAssistPx: 28 },

  // Hit-stop tiers (frames). finisher = the hit that breaks a boss phase or settles the boss.
  hitstop: { light: 3, heavy: 8, finisher: 14, playerHurt: 6 },
  knockback: { light: 10, heavy: 28, playerHurt: 20, decayPerFrame: 0.15, bossImmune: true },
  shake: { light: 1, heavy: 3, lightMs: 100, heavyMs: 250 },

  dash: { dist: 48, ms: 160, invulnMs: 200, cooldownMs: 800, cost: 0 },
  iframesMs: 800,            // after Kes is hurt (sprite blinks)
  rootBreakPresses: 0,       // roots simply time out; no mashing

  // Ember (skill resource). Refills from thawed creatures (enemy.ember), slowly over time,
  // and from Bellkeepers: each 10% of boss HP removed sheds a mote worth bossChunk.ember.
  emberRegen: { perSec: 0.6, perOilPerSec: 0.02, bossChunk: { everyHpFrac: 0.1, ember: 8 } },
  summonedRewards: { xp: 0, coins: 0, ember: 1 },   // boss-summoned mobs: ember only (1 = full enemy.ember)

  crit,
  potionCooldownMs: 2000,    // shared by all consumables
  carryCap: { salt_toffee: 9, dockside_pie: 5, oil_flask: 5, spare_wick: 1 },

  // Falling in a Hollow: wake at the Hollow door. Nothing earned is ever lost except stored ember.
  deathPenalty: { respawn: 'hollow_door', emberKept: 0, hpRestored: 1, xpLost: 0, coinsLost: 0,
                  itemsLost: 0, keepThawed: true, keepChests: true, keepWaylamps: true },

  levelUp: { points: 2, fullHeal: true, fullEmber: true, freeRespecInTown: true },

  // Lantern light radius in px (dark rooms, lurkers). Index = number of lantern parts fitted (0..5).
  lightRadius: [56, 60, 64, 72, 78, 86],

  maxActiveShooters: 2,      // other ranged mobs wait their turn
  mobTelegraphMinMs: 300,
  bossTelegraphMinMs: 500,
  bossPunishWindowMs: 1100,  // minimum idle after each big boss pattern
  sellFrac: 0.4,
  startingCoins: 20,
  startingItems: { salt_toffee: 3 },
  startingGear: { pole: 'carrying_pole', coat: 'patched_coat', charm: null },

  // Expected level entering each chapter and after its boss. Boss is fought at out - 1.
  chapterLevels: [
    { in: 1, out: 5 },
    { in: 5, out: 10 },
    { in: 10, out: 15 },
    { in: 15, out: 20 },
    { in: 20, out: 25 },
    { in: 25, out: 30 },
  ],

  // Main-path spawn budget per chapter (areas a + b, boss room excluded). Map teams: place this many.
  // Each side quest count in script.js fits inside its budget, so quests finish on the main path.
  spawnBudget: {
    1: { sudskipper: 18, peg_gull: 12, billow: 10 },
    2: { thornurchin: 16, kelp_creeper: 10, spitlily: 14 },
    3: { blotling: 20, quillback: 11, waxward: 9 },
    4: { cindermoth: 20, slagsnail: 9, bellowback: 11 },
    5: { bilgerat: 20, prowhead: 9, netwright: 11 },
    6: { stillwisp: 12, rodelink: 10, hushfish: 18 },
  },
};
