// SIX DROWNED BELLS - lantern skills (game designer). One unlocks per chapter (see script.js `unlock`).
// Skill damage = BALANCE.damage(player.atk, power * player.skillPower, target.def). Skills do not crit.
// cost = ember spent, cooldownMs = per-skill cooldown (HUD clock wipe). Distances in px, hitstop in frames.
// K casts the selected skill; the player cycles unlocked skills with the swap control (see DESIGN.md).

export const SKILLS = {
  flare_arc: {
    name: 'Flare Arc', chapter: 1, unlockAt: 'hollowEnter',
    cost: 8, cooldownMs: 2500, power: 2.0,
    desc: 'Sweep a wide arc of flame in front of Kes.',
    params: { kind: 'cone', range: 40, spreadDeg: 120, castMs: 180, knock: 18, hitstop: 5, maxTargets: 8 },
  },
  ember_lob: {
    name: 'Ember Lob', chapter: 2, unlockAt: 'midpoint',
    cost: 12, cooldownMs: 4000, power: 3.0,
    desc: 'Throw a coal that bounces once, then bursts.',
    params: { kind: 'lob', speed: 150, firstDist: 72, bounceDist: 36, burstRadius: 28, castMs: 200,
              knock: 14, hitstop: 5 },
  },
  wickguard: {
    name: 'Wickguard', chapter: 3, unlockAt: 'midpoint',
    cost: 10, cooldownMs: 8000, power: 1.5,
    desc: 'Brief shield: blocks one hit and turns back shots.',
    params: { kind: 'shield', durationMs: 2000, blocks: 1, reflect: true, reflectSpeedMult: 1.5,
              iframesAfterBlockMs: 400, castMs: 0 },
  },
  coalstep: {
    name: 'Coalstep', chapter: 4, unlockAt: 'midpoint',
    cost: 10, cooldownMs: 5000, power: 1.2,
    desc: 'Dash through foes and leave a burning trail.',
    params: { kind: 'dash', dist: 72, ms: 200, invulnMs: 260, passThrough: true, knock: 0, hitstop: 3,
              trailMs: 1800, trailTickMs: 300, trailPower: 0.4, trailWidth: 14 },
  },
  tollring: {
    name: 'Tollring', chapter: 5, unlockAt: 'midpoint',
    cost: 16, cooldownMs: 10000, power: 1.0,
    desc: 'Ring the lamp. The ring stuns all it touches.',
    params: { kind: 'ring', radius: 88, speed: 220, width: 8, stunMs: 1800, bossStaggerMs: 600,
              cancels: ['toll'], cancelWindowMs: 500, castMs: 250, knock: 6, hitstop: 5 },
  },
  emberwake: {
    name: 'Firsthearth', chapter: 6, unlockAt: 'midpoint',
    cost: 20, cooldownMs: 15000, power: 0.22,
    desc: 'Spend all ember in one great burst around Kes.',
    // cost is the minimum needed to cast; the cast spends ALL stored ember.
    // total power = power * emberSpent (60 ember = 13.2x ATK). Then apply skillPower as usual.
    params: { kind: 'burst', spendAll: true, minEmber: 20, radius: 72, castMs: 350, knock: 32,
              hitstop: 14, shake: 3 },
  },
};

// Order used by the swap control and the skills menu.
export const SKILL_ORDER = ['flare_arc', 'ember_lob', 'wickguard', 'coalstep', 'tollring', 'emberwake'];
