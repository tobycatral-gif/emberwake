// SIX DROWNED BELLS - the Rimed (regular enemies) and the six Bellkeepers (game designer).
// Numbers are tuned by tools/balance_sim.mjs; change them there-first, not by feel.
//
// Damage to Kes = BALANCE.damage(enemy.atk * (params.dmgMult || 1), 1, player.def).
// Bodies do not hurt on touch unless params.contact is true; damage comes from the telegraphed attack.
// spd in px/s (Kes walks at 88). aggro / range / dashDist / pushDist in px. xp, ember, coins on thaw.
// knockResist 0..1 scales combo knockback down. A "defeated" enemy thaws: poof, then wanders off.

const T = 'salt_toffee', P = 'dockside_pie', O = 'oil_flask';

export const ENEMIES = {
  // ------------------------------------------------------------ 1  The Wringing Yards
  sudskipper: {
    name: 'Sudskipper', chapter: 1, sprite: 'sudskipper', ai: 'chaser',
    hp: 60, atk: 13, def: 0, spd: 56, xp: 6, ember: 4, coins: [2, 5],
    drops: [{ item: T, chance: 0.10 }],
    params: { aggro: 88, leash: 160, range: 18, telegraphMs: 400, cooldownMs: 1300, lungeDist: 10, knockResist: 0 },
  },
  peg_gull: {
    name: 'Peg Gull', chapter: 1, sprite: 'peg_gull', ai: 'charger',
    hp: 72, atk: 16, def: 0, spd: 46, xp: 9, ember: 5, coins: [3, 6],
    drops: [{ item: T, chance: 0.10 }, { item: O, chance: 0.04 }],
    params: { aggro: 104, leash: 176, range: 84, telegraphMs: 500, cooldownMs: 2000, dashDist: 88, dashSpeed: 220,
              stunOnWallMs: 700, recoverMs: 500, flying: true, knockResist: 0 },
  },
  billow: {
    name: 'Billow', chapter: 1, sprite: 'billow', ai: 'ranged',
    hp: 50, atk: 14, def: 0, spd: 38, xp: 8, ember: 5, coins: [3, 6],
    drops: [{ item: O, chance: 0.08 }],
    params: { aggro: 112, leash: 176, range: 96, keepAway: 52, telegraphMs: 450, cooldownMs: 2400,
              projectile: 'drip', projSpeed: 85, projLifeMs: 1600, knockResist: 0 },
  },

  // ------------------------------------------------------------ 2  The Glasshouse Reef
  thornurchin: {
    name: 'Thornurchin', chapter: 2, sprite: 'thornurchin', ai: 'charger',
    hp: 140, atk: 28, def: 5, spd: 44, xp: 55, ember: 5, coins: [5, 9],
    drops: [{ item: T, chance: 0.10 }],
    params: { aggro: 104, leash: 176, range: 92, telegraphMs: 450, cooldownMs: 1900, dashDist: 104, dashSpeed: 210,
              stunOnWallMs: 800, recoverMs: 450, knockResist: 0.3 },
  },
  kelp_creeper: {
    name: 'Kelp Creeper', chapter: 2, sprite: 'kelp_creeper', ai: 'grabber',
    hp: 200, atk: 23, def: 10, spd: 30, xp: 70, ember: 7, coins: [7, 12],
    drops: [{ item: T, chance: 0.12 }, { item: P, chance: 0.03 }],
    params: { aggro: 80, leash: 144, range: 24, telegraphMs: 550, cooldownMs: 2200, rootMs: 900, rootImmuneMs: 2500,
              knockResist: 0.6 },
  },
  spitlily: {
    name: 'Spitlily', chapter: 2, sprite: 'spitlily', ai: 'turret',
    hp: 110, atk: 24, def: 0, spd: 0, xp: 48, ember: 5, coins: [5, 8],
    drops: [{ item: O, chance: 0.08 }],
    params: { aggro: 120, range: 120, telegraphMs: 500, cooldownMs: 2400, projectile: 'spit', projSpeed: 95,
              projLifeMs: 1500, knockResist: 1 },
  },

  // ------------------------------------------------------------ 3  The Ledger Stacks
  blotling: {
    name: 'Blotling', chapter: 3, sprite: 'blotling', ai: 'swarm',
    hp: 110, atk: 34, def: 0, spd: 74, xp: 85, ember: 2, coins: [5, 9],
    drops: [{ item: T, chance: 0.05 }],
    params: { aggro: 96, leash: 176, range: 14, telegraphMs: 300, cooldownMs: 1100, groupSize: [4, 6],
              maxAttackers: 2, orbitDist: 30, knockResist: 0 },
  },
  quillback: {
    name: 'Quillback', chapter: 3, sprite: 'quillback', ai: 'ranged',
    hp: 210, atk: 42, def: 5, spd: 42, xp: 160, ember: 6, coins: [12, 18],
    drops: [{ item: T, chance: 0.10 }, { item: O, chance: 0.06 }],
    params: { aggro: 116, leash: 176, range: 100, keepAway: 56, telegraphMs: 500, cooldownMs: 2600,
              projectile: 'quill', projSpeed: 110, projLifeMs: 1400, volley: 3, volleySpreadDeg: 24, knockResist: 0.2 },
  },
  waxward: {
    name: 'Waxward', chapter: 3, sprite: 'waxward', ai: 'shielded',
    hp: 250, atk: 48, def: 20, spd: 36, xp: 195, ember: 7, coins: [14, 22],
    drops: [{ item: T, chance: 0.12 }, { item: P, chance: 0.04 }],
    params: { aggro: 88, leash: 160, range: 20, telegraphMs: 500, cooldownMs: 1700, shieldArcDeg: 150,
              turnDegPerSec: 110, turnLockAfterAtkMs: 900, knockResist: 0.6 },
  },

  // ------------------------------------------------------------ 4  The Cinder Vaults
  cindermoth: {
    name: 'Cindermoth', chapter: 4, sprite: 'cindermoth', ai: 'swarm',
    hp: 150, atk: 48, def: 0, spd: 78, xp: 150, ember: 2, coins: [9, 14],
    drops: [{ item: O, chance: 0.05 }],
    params: { aggro: 104, leash: 184, range: 14, telegraphMs: 300, cooldownMs: 1100, groupSize: [4, 6],
              maxAttackers: 2, orbitDist: 34, drawnToLight: true, flying: true, knockResist: 0 },
  },
  slagsnail: {
    name: 'Slagsnail', chapter: 4, sprite: 'slagsnail', ai: 'trail',
    hp: 360, atk: 60, def: 40, spd: 26, xp: 330, ember: 8, coins: [22, 32],
    drops: [{ item: T, chance: 0.14 }, { item: P, chance: 0.05 }],
    params: { aggro: 80, leash: 144, range: 20, telegraphMs: 550, cooldownMs: 2000, trailMs: 3000, trailEveryPx: 12,
              trailWidth: 12, slowMult: 0.6, knockResist: 0.8 },
  },
  bellowback: {
    name: 'Bellowback', chapter: 4, sprite: 'bellowback', ai: 'gust',
    hp: 320, atk: 50, def: 10, spd: 34, xp: 270, ember: 6, coins: [18, 26],
    drops: [{ item: T, chance: 0.10 }, { item: O, chance: 0.08 }],
    params: { aggro: 112, leash: 168, range: 104, keepAway: 48, telegraphMs: 600, cooldownMs: 2800,
              projectile: 'gust', projSpeed: 140, projLifeMs: 900, gustWidth: 20, pushDist: 44, pushMs: 280,
              knockResist: 0.5 },
  },

  // ------------------------------------------------------------ 5  The Becalmed Fleet
  bilgerat: {
    name: 'Bilgerat', chapter: 5, sprite: 'bilgerat', ai: 'swarm',
    hp: 200, atk: 62, def: 0, spd: 80, xp: 225, ember: 2, coins: [14, 20],
    drops: [{ item: T, chance: 0.05 }],
    params: { aggro: 104, leash: 184, range: 14, telegraphMs: 300, cooldownMs: 1000, groupSize: [4, 6],
              maxAttackers: 2, orbitDist: 28, knockResist: 0 },
  },
  prowhead: {
    name: 'Prowhead', chapter: 5, sprite: 'prowhead', ai: 'charger',
    hp: 440, atk: 95, def: 25, spd: 40, xp: 500, ember: 8, coins: [32, 44],
    drops: [{ item: T, chance: 0.12 }, { item: P, chance: 0.06 }],
    params: { aggro: 112, leash: 184, range: 108, telegraphMs: 600, cooldownMs: 2200, dashDist: 128, dashSpeed: 260,
              stunOnWallMs: 900, recoverMs: 600, lineMarker: true, knockResist: 0.7 },
  },
  netwright: {
    name: 'Netwright', chapter: 5, sprite: 'netwright', ai: 'ranged',
    hp: 400, atk: 70, def: 10, spd: 44, xp: 390, ember: 6, coins: [26, 36],
    drops: [{ item: O, chance: 0.10 }, { item: T, chance: 0.08 }],
    params: { aggro: 116, leash: 176, range: 100, keepAway: 60, telegraphMs: 550, cooldownMs: 2800,
              projectile: 'net', projSpeed: 100, projLifeMs: 1500, slowMult: 0.5, slowMs: 1500, knockResist: 0.3 },
  },

  // ------------------------------------------------------------ 6  The Undertide
  stillwisp: {
    name: 'Stillwisp', chapter: 6, sprite: 'stillwisp', ai: 'homing',
    hp: 480, atk: 110, def: 0, spd: 46, xp: 450, ember: 8, coins: [34, 46],
    drops: [{ item: O, chance: 0.12 }],
    params: { aggro: 120, leash: 200, range: 10, contact: true, turnDegPerSec: 100, telegraphMs: 300,
              cooldownMs: 1500, backOffMs: 900, slowMult: 0.7, slowMs: 1000, flying: true, knockResist: 0.2 },
  },
  rodelink: {
    name: 'Rodelink', chapter: 6, sprite: 'rodelink', ai: 'shielded',
    hp: 540, atk: 120, def: 50, spd: 38, xp: 560, ember: 8, coins: [40, 56],
    drops: [{ item: T, chance: 0.14 }, { item: P, chance: 0.08 }],
    params: { aggro: 88, leash: 160, range: 22, telegraphMs: 550, cooldownMs: 1800, shieldArcDeg: 180,
              turnDegPerSec: 90, turnLockAfterAtkMs: 1000, knockResist: 0.8 },
  },
  hushfish: {
    name: 'Hushfish', chapter: 6, sprite: 'hushfish', ai: 'lurker',
    hp: 420, atk: 95, def: 5, spd: 70, xp: 400, ember: 5, coins: [28, 40],
    drops: [{ item: T, chance: 0.10 }, { item: O, chance: 0.06 }],
    params: { aggro: 112, leash: 192, range: 18, telegraphMs: 400, cooldownMs: 1400, lungeDist: 14,
              revealByLight: true, hiddenAlpha: 0, rippleHint: true, attacksOnlyWhenLit: true, knockResist: 0.2 },
  },
};

// TECH.md names the drop list `drop`; keep both spellings pointing at the same array.
for (const e of Object.values(ENEMIES)) e.drop = e.drops;

// Bellkeepers. hp/def use the same damage rule as mobs. contactDmg and patternDmg values are ATK values:
// pass them as `dmg` to the boss api and resolve with BALANCE.damage(dmg, 1, player.def).
// A value of 0 means the pattern only pushes, slows or blocks. Phase 2 begins at phase2At of max HP.
// Summoned mobs give ember only (BALANCE.summonedRewards). Bosses ignore knockback and stun;
// Tollring staggers them for SKILLS.tollring.params.bossStaggerMs instead.
export const BOSSES = {
  coppertub: {
    name: 'Coppertub', chapter: 1, hp: 6900, atk: 26, def: 10, xp: 265, ember: 40, coins: 60,
    contactDmg: 16, phase2At: 0.5, phase2SpeedMult: 1.1,
    patternDmg: { paddle_slam: 34, suds_wave: 22, tub_charge: 28, ricochet: 30 },
    params: { wallStunMs: 1600, ricochets: 3, wavePairGapMs: 500 },
  },
  tanglecrown: {
    name: 'Tanglecrown', chapter: 2, hp: 13200, atk: 44, def: 8, xp: 890, ember: 50, coins: 120,
    contactDmg: 28, phase2At: 0.5, phase2SpeedMult: 1.1,
    patternDmg: { root_line: 40, seedpod: 34, antler_sweep: 58, pane_fall: 48, root_cross: 40 },
    params: { summon: 'thornurchin', summonMax: 3, podHatchMs: 1500 },
  },
  foolscap: {
    name: 'Foolscap', chapter: 3, hp: 20400, atk: 66, def: 6, xp: 1730, ember: 60, coins: 200,
    contactDmg: 42, phase2At: 0.5, phase2SpeedMult: 1.1,
    patternDmg: { quill_fan: 46, ink_pool: 0, stamp_slam: 90, double_stamp: 80 },
    params: { summon: 'blotling', summonMax: 4, inkSlowMult: 0.55, inkPoolMs: 4000, fanCount: 5, phase2Dark: 1 },
  },
  coldforge: {
    name: 'Coldforge', chapter: 4, hp: 26500, atk: 92, def: 14, xp: 2735, ember: 70, coins: 300,
    contactDmg: 60, phase2At: 0.5, phase2SpeedMult: 1.12,
    patternDmg: { hammer_ring: 90, pour: 122, spark_rain: 64, blue_fire: 40, gust: 0 },
    params: { lanes: 3, blueFireSlowMult: 0.6, blueFireSlowMs: 1200, gustPushDist: 40, ringPairGapMs: 1100 },
  },
  mournsail: {
    name: 'Mournsail', chapter: 5, hp: 36500, atk: 120, def: 8, xp: 3880, ember: 80, coins: 420,
    contactDmg: 80, phase2At: 0.5, phase2SpeedMult: 1.12,
    patternDmg: { wing_gust: 0, dive: 160, feather_dart: 84, anchor_drop: 130, chain_barrier: 0 },
    params: { gustPushDist: 56, fanCount: 7, decoyShadows: 2, chainBarrierMs: 6000, edgeFallDmg: 60 },
  },
  old_fathom: {
    name: 'Old Fathom', chapter: 6, hp: 42500, atk: 150, def: 18, xp: 5150, ember: 0, coins: 0,
    contactDmg: 100, phase2At: 0.5, phase2SpeedMult: 1.12,
    patternDmg: { toll: 150, frost_breath: 120, flipper_sweep: 205, still_pool: 60 },
    params: { summon: 'stillwisp', summonMax: 2, tollBeatMs: 900, tollCancelStaggerMs: 2500,
              poolSlowMult: 0.6, poolSlowMs: 1000, phase2Dark: 1 },
  },
};
