// SIX DROWNED BELLS - Chapter 6 Bellkeeper: OLD FATHOM. Scripting API: src/game/boss.js. Story: docs/STORY.md. Art: docs/ART_KEY_CH6.md.
// An island-sized turtle, frozen through, with the First Bell grown into its shell.
//   Phase 1: Toll (three shockwave rings on a steady beat: dash through each), Frost Breath (a cone that sweeps across Kes),
//            Flipper Sweep (half the floor is slammed; the drowned lamps light on the safe side).
//   Phase 2 (50% HP): the light shrinks to the lantern; tolls run longer, but a Tollring rung while the bell gleams gold
//            cancels them and stuns the keeper; the breath sweeps back; the flippers fall left then right;
//            Still pools spread over the floor and Stillwisps drift in.
// Damage comes from BOSSES.old_fathom.patternDmg (api.dmg). Every marker shows the exact hit area.

const FROST = ['#fdfbf0', '#dcf5ff', '#93d4ff'], GOLD = ['#fff39a', '#f7c42e', '#f39038'];
// drowned street lamps standing round the floor in ch6_boss (tile coords, same spots as the map props)
const LAMPS = { left: [[7, 3], [6, 17], [12, 17]], right: [[24, 3], [25, 17], [19, 17]] };

/** Lumber closer when Kes is far away, staying clear of the arena rim. */
function* approach(boss, api, want) {
  const a = api.arena(), p = api.player(), d = Math.hypot(p.x - boss.x, p.y - boss.y);
  if (d <= want) return;
  const k = (d - want * 0.7) / d;
  const x = Math.max(a.x + 44, Math.min(a.x + a.w - 44, boss.x + (p.x - boss.x) * k)), y = Math.max(a.y + 52, Math.min(a.y + a.h - 20, boss.y + (p.y - boss.y) * k));
  yield* api.moveTo(boss, x, y, 58);
}

// ---------------------------------------------------------------- Toll
/** One beat: the floor under the shell reddens for `ms`, then the bell swings and a ring rolls out. Returns true if cancelled. */
function* beat(boss, api, ms, canCancel) {
  const m = api.marker({ kind: 'circle', x: boss.x, y: boss.y - 4, r: 42, delay: ms });
  api.anim(boss, 'tell1');
  let t = 0, open = false;
  while (t < ms) {
    t += yield;
    if (canCancel && !open && t >= ms - 550) { open = true; api.cancelable('toll'); }      // the bell gleams: ring now
    if (open && Math.random() < 0.5) api.burst(boss.x + (api.rand() - 0.5) * 18, boss.y - 44, 1, GOLD, { min: 20, max: 60, up: 30, g: -30, life: 420, big: 1 });
    if (boss.flags.cancelled) { m.done = true; return true; }
  }
  api.cancelable(null);
  api.anim(boss, 'atk1'); api.sfx('bell'); api.shake(2, 180);
  api.ring({ x: boss.x, y: boss.y - 4, r: 24, speed: 118, width: 8, maxR: 330, dmg: api.dmg('toll') });
  return false;
}
function* tollRun(boss, api, n, canCancel) {
  yield* approach(boss, api, 120);
  boss.flags.cancelled = false;
  api.face(boss, api.player().x);
  const gap = api.param('tollBeatMs', 900);
  for (let i = 0; i < n; i++) {
    if (yield* beat(boss, api, i ? gap : 1000, canCancel)) {
      api.cancelable(null); boss.flags.cancelled = false;
      api.burst(boss.x, boss.y - 40, 26, GOLD, { min: 50, max: 170, up: 30, life: 700, big: 0.6 }); api.shake(4, 300);
      yield* api.stun(boss, api.param('tollCancelStaggerMs', 2500));
      return;
    }
  }
  yield* api.wait(500);
}
function* toll(boss, api) { yield* tollRun(boss, api, 3, false); }
function* tollLong(boss, api) { yield* tollRun(boss, api, 4, true); }

// ---------------------------------------------------------------- Frost Breath
/** Five wedges light up one after another across Kes, then freeze in the same order. */
function* breathOnce(boss, api, dir, lead) {
  const base = api.angleTo(api.player().x, api.player().y), n = 5, step = 0.44, zs = [];
  api.face(boss, api.player().x);
  for (let i = 0; i < n; i++) {
    const ang = base + dir * (i - 2) * step;
    zs.push(api.cone({ x: boss.x, y: boss.y - 4, angle: ang, spread: step + 0.04, len: 148, dmg: api.dmg('frost_breath'), delay: lead + i * 230, slow: { mult: 0.7, ms: 900 },
      onFire: () => { for (const d of [50, 95, 135]) api.burst(boss.x + Math.cos(ang) * d, boss.y - 6 + Math.sin(ang) * d, 6, FROST, { angle: ang, spread: 0.7, min: 30, max: 110, g: 0, life: 520, big: 0.6 }); } }));
  }
  yield* api.tell(boss, 'tell2', lead - 60);
  while (!zs[0].fired) yield;
  api.anim(boss, 'atk2');
  while (!zs[n - 1].fired) yield;
}
function* breath(boss, api) {
  yield* approach(boss, api, 96);
  yield* breathOnce(boss, api, api.rand() < 0.5 ? 1 : -1, 850);
  yield* api.wait(600);
}
function* breathBack(boss, api) {
  yield* approach(boss, api, 96);
  const dir = api.rand() < 0.5 ? 1 : -1;
  yield* breathOnce(boss, api, dir, 850);
  yield* api.hold(250);
  yield* breathOnce(boss, api, -dir, 800);
  yield* api.wait(700);
}

// ---------------------------------------------------------------- Flipper Sweep
/** Slam the half of the floor on side `s` (1 = right, -1 = left). The lamps on the other side burn gold: stand there. */
function* slamSide(boss, api, s, delay) {
  const a = api.arena(), edge = s > 0 ? a.x + a.w + 16 - boss.x : boss.x - a.x + 84;       // reaches the rim (and the entrance bay)
  const lit = LAMPS[s > 0 ? 'left' : 'right'].map(([x, y]) => api.prop('c6_lamp', x, y, { nosolid: true, anim: 'lit', light: 34 }));
  const z = api.line({ x: boss.x, y: a.cy, angle: s > 0 ? 0 : Math.PI, len: edge, width: a.h + 32, dmg: api.dmg('flipper_sweep'), delay });
  boss.face = s;
  for (const l of lit) api.burst(l.x, l.y - 34, 6, GOLD, { min: 15, max: 60, g: -50, life: 700 });
  let t = 0;
  try {
    boss.telling = true; api.anim(boss, 'tell3'); api.sfx('tell');
    while (!z.fired) {
      t += yield;
      if (api.rand() < 0.5) api.burst(boss.x - s * (10 + api.rand() * 26), api.player().y + (api.rand() - 0.5) * 90, 1, GOLD, { angle: s > 0 ? Math.PI : 0, spread: 0.2, min: 50, max: 90, g: 0, life: 520, big: 1 });   // sparks stream toward safety
      if (api.rand() < 0.35) { const l = lit[(api.rand() * lit.length) | 0]; api.burst(l.x, l.y - 34, 1, GOLD, { min: 8, max: 30, g: -40, life: 600, big: 1 }); }
    }
    boss.telling = false;
    api.anim(boss, 'atk3'); api.shake(5, 380);
    for (let i = 1; i <= 4; i++) api.burst(boss.x + s * i * 34, boss.y + 4, 7, FROST, { min: 40, max: 130, up: 50, life: 600, big: 0.6 });
    yield* api.hold(200);
  } finally { boss.telling = false; for (const l of lit) api.removeProp(l); }
}
const sideOf = (boss, api) => (api.player().x >= boss.x ? 1 : -1);
function* toCentre(boss, api) { const a = api.arena(); yield* api.moveTo(boss, a.cx, a.cy + 14, 74); }
function* sweep(boss, api) {
  yield* toCentre(boss, api);
  yield* slamSide(boss, api, sideOf(boss, api), 1500);
  yield* api.wait(900);
}
function* sweepBoth(boss, api) {
  yield* toCentre(boss, api);
  const s = sideOf(boss, api);
  yield* slamSide(boss, api, s, 1450);
  yield* slamSide(boss, api, -s, 1250);
  yield* api.wait(1000);
}

// ---------------------------------------------------------------- Still pools and Stillwisps (phase 2)
function* pools(boss, api) {
  const a = api.arena(), p = api.player(), spots = [[p.x, p.y]];
  for (let g = 0; g < 60 && spots.length < 5; g++) {
    const x = a.x + 28 + api.rand() * (a.w - 56), y = a.y + 24 + api.rand() * (a.h - 48);
    if (spots.every(q => Math.hypot(q[0] - x, q[1] - y) > 62) && Math.hypot(x - boss.x, y - boss.y) > 48) spots.push([x, y]);
  }
  const zs = spots.map(([x, y], i) => api.circle({ x, y, r: 24, dmg: api.dmg('still_pool'), delay: 950 + i * 130, colors: FROST,
    onFire: () => api.pool({ x, y, r: 30, ms: 9000, slow: api.param('poolSlowMult', 0.6), color: '#0d0a1a' }) }));
  yield* api.tell(boss, 'phase', 900);
  while (!zs[zs.length - 1].fired) yield;
  const far = p.x < a.cx ? a.x + a.w - 24 : a.x + 24;
  const kind = api.param('summon', 'stillwisp');
  api.summon(kind, far, a.y + 26); api.summon(kind, far, a.y + a.h - 26);
  yield* api.wait(500);
}

/** Phase 2 begins: the dark closes in to the edge of Kes's lantern. The markers stay readable through it. */
function* onPhase(boss, api, idx) {
  if (idx !== 1) return;
  const to = 0.8 * api.param('phase2Dark', 1); let t = 0;
  api.sfx('wave');
  while (t < 900) { t += yield; api.setDark(0.5 + (to - 0.5) * Math.min(1, t / 900)); }
}

/** Settled: the dark draws back at once; at the line "Firsthearth catches" the drowned lamps light in turn and the floor is bright. */
const CATCH_LINE = 4;                                             // index in chapter 6 bossDefeat
function* onSettle(boss, api) {
  yield* api.easeDark(0.5, 900);
  while (api.settleLine() < CATCH_LINE) yield;
  api.sfx('bell'); api.burst(boss.x, boss.y - 44, 40, GOLD, { min: 40, max: 170, up: 40, g: -40, life: 1100, big: 0.7 });
  const lamps = api.props('c6_lamp').sort((a, b) => Math.hypot(a.x - boss.x, a.y - boss.y) - Math.hypot(b.x - boss.x, b.y - boss.y));
  for (const l of lamps) {
    l.anim = 'lit'; l.light = 40; api.burst(l.x, l.y - 34, 8, GOLD, { min: 15, max: 60, g: -50, life: 700 });
    yield* api.easeDark(Math.max(0, 0.5 - 0.5 * (lamps.indexOf(l) + 1) / lamps.length), 260);
  }
  const rode = api.props('c6_rode')[0]; let t = 0;
  while (rode) { t += yield; if (t > 120) { t = 0; api.burst(rode.x, rode.y - 8, 2, GOLD, { angle: -Math.PI / 2, spread: 0.2, min: 60, max: 130, g: -40, life: 900, big: 0.6 }); } }   // light runs up the Rode
}

export default {
  id: 'old_fathom', name: 'Old Fathom', sprite: 'old_fathom', hp: 42500, rad: 28, hw: 18,
  phases: [
    { until: 0.5, patterns: ['toll', 'breath', 'sweep'] },
    { until: 0, patterns: ['tollLong', 'breathBack', 'sweepBoth', 'pools'] },
  ],
  patterns: { toll, tollLong, breath, breathBack, sweep, sweepBoth, pools },
  onPhase, onSettle,
};
