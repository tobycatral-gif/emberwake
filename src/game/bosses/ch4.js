// SIX DROWNED BELLS - Chapter 4 Bellkeeper: COLDFORGE. A furnace-salamander burning blue. API: src/game/boss.js. Story: docs/STORY.md.
//   Phase 1: Hammer Ring (marked slam, then an expanding ring to dash through), Pour (one of three floor lanes floods),
//            Spark Rain (marked circles that walk after Kes).
//   Phase 2 (50% HP): rings in pairs, two lanes per Pour with a gust that shoves Kes toward the flood, blue fire that slows on touch.
// The arena (ch4_boss) is 20 tiles wide: lanes of six tiles under the sluices, with one-tile ember grates between them.
// The grates and at least one whole lane are always dry. Damage numbers: BOSSES.coldforge in src/data/enemies.js.
const T = 16, LANES = [11, 18, 25], GATE_Y = 11.32, LANE_W = 96;          // lane centres and gate row in tiles, see arena in tools/mapgen/ch4.mjs
// params.ringPairGapMs (1100) is longer than the 800 ms dash cooldown, so the second ring can be dashed too
const FIRE = ['#93d4ff', '#4a7fe0', '#fdfbf0'], BRONZE = '#4a7fe0';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** Walk until the Bellkeeper is within `near` px of Kes, staying well inside the floor. */
function* closeIn(boss, api, near, speed) {
  const a = api.arena(), p = api.player(), dx = p.x - boss.x, dy = p.y - boss.y, d = Math.hypot(dx, dy);
  if (d <= near) { api.face(boss, p.x); return; }
  const k = (d - near + 8) / d;
  yield* api.moveTo(boss, clamp(boss.x + dx * k, a.x + 34, a.x + a.w - 34), clamp(boss.y + dy * k, a.y + 40, a.y + a.h - 14), speed);
  api.face(boss, api.player().x);
}

// ---------------------------------------------------------------- Hammer Ring
function* slamRings(boss, api, count) {
  yield* closeIn(boss, api, 70, 62);
  const a = api.arena(), hx = clamp(boss.x - boss.face * 26, a.x + 10, a.x + a.w - 10), hy = boss.y - 2;   // the tail hammer lands behind it
  const z = api.circle({ x: hx, y: hy, r: 26, dmg: api.dmg('hammer_ring'), delay: 950, colors: FIRE });
  yield* api.tell(boss, 'tell1', 800);
  while (!z.fired) yield;
  api.anim(boss, 'atk1'); api.shake(4, 260);
  for (let i = 0; i < count; i++) {
    if (i) { api.anim(boss, 'tell1'); yield* api.hold(api.param('ringPairGapMs', 1100)); api.anim(boss, 'atk1'); api.sfx('slam'); api.shake(3, 200); api.burst(hx, hy, 12, FIRE, { min: 40, max: 120, up: 30 }); }
    api.ring({ x: hx, y: hy, r: 6, speed: 112, width: 8, maxR: 300, dmg: api.dmg('hammer_ring'), slow: count > 1 ? blue(api) : null });
  }
  yield* api.wait(900);
}
const blue = (api) => ({ mult: api.param('blueFireSlowMult', 0.6), ms: api.param('blueFireSlowMs', 1200) });
function* hammerRing(boss, api) { yield* slamRings(boss, api, 1); }
function* ringPair(boss, api) { yield* slamRings(boss, api, 2); }

// ---------------------------------------------------------------- Pour
const laneOf = (x) => { let b = 0; LANES.forEach((c, i) => { if (Math.abs(x - c * T) < Math.abs(x - LANES[b] * T)) b = i; }); return b; };
/** The three sluice gates over the lanes. Each script run stands in for the map's shut gate with a pouring one. */
function* flood(boss, api, lane, slow, delay) {
  const a = api.arena(), x = LANES[lane] * T;
  const gate = api.prop('c4_sluice', LANES[lane] - 0.5, GATE_Y, { anim: 'pour', nosolid: true });
  const z = api.line({ x, y: a.y, angle: Math.PI / 2, len: a.h, width: LANE_W, dmg: api.dmg('pour'), delay, slow, sfx: 'wave' });
  return { z, gate, x };
}
/** After the hit the bronze stays on the lane for a moment, then drains (phase 2: it slows Kes). */
function spread(api, f, ms, slow) {
  const a = api.arena();
  for (let r = 0, y = a.y + 12; y < a.y + a.h - 4; y += 12, r++) for (let c = 0; c < 3; c++) api.pool({ x: f.x - 31 + c * 31, y, r: 17, ms: ms + r * 32, slow: slow ? slow.mult : 1, color: BRONZE });
  for (let i = 0; i < 6; i++) api.burst(f.x - 40 + i * 16, a.y + 8 + i * 30, 5, FIRE, { min: 20, max: 80, up: 40 });
}
function* pour(boss, api) {
  const lane = laneOf(api.player().x); api.face(boss, LANES[lane] * T);
  const f = yield* flood(boss, api, lane, null, 1250);
  try {
    yield* api.tell(boss, 'tell2', 900);
    while (!f.z.fired) yield;
    api.anim(boss, 'atk2'); api.shake(3, 260); spread(api, f, 1300, null);
    yield* api.wait(1000);
  } finally { api.removeProp(f.gate); }
}
function* pourGust(boss, api) {
  // two of the three lanes flood; Coldforge's breath shoves Kes toward the nearer one while there is still time to walk back
  const own = laneOf(api.player().x), dry = own === 1 ? (api.rand() < 0.5 ? 0 : 2) : 1, slow = blue(api), fs = [];
  try {
    for (let i = 0; i < 3; i++) if (i !== dry) fs.push(yield* flood(boss, api, i, slow, 1900));
    api.face(boss, api.player().x);
    yield* api.tell(boss, 'tell2', 800);
    const p = api.player(), away = p.x < LANES[dry] * T ? Math.PI : 0;
    api.anim(boss, 'atk2');
    if (api.push({ angle: away, dist: api.param('gustPushDist', 40), ms: 320 })) for (let i = 0; i < 24; i++) api.burst(p.x - Math.cos(away) * (10 + (i % 4) * 18), p.y - 34 + i * 2.4, 2, ['#dcf5ff', '#fdfbf0', '#93d4ff'], { angle: away, spread: 0.05, min: 130, max: 230, g: 0, life: 620, big: 0.7 });
    while (!fs[0].z.fired) yield;
    api.shake(3, 300); for (const f of fs) spread(api, f, 1500, slow);
    yield* api.wait(1100);
  } finally { for (const f of fs) api.removeProp(f.gate); }
}

// ---------------------------------------------------------------- Spark Rain
function* rain(boss, api, n, gap, fire) {
  const a = api.arena(); api.face(boss, api.player().x);
  yield* api.tell(boss, 'tell3', 700);
  api.anim(boss, 'atk3'); let last = null;
  for (let i = 0; i < n; i++) {
    const p = api.player(), aim = i % 3 === 0, ang = api.rand() * Math.PI * 2, d = aim ? 0 : 38 + api.rand() * 50;
    last = api.circle({ x: clamp(p.x + Math.cos(ang) * d, a.x + 12, a.x + a.w - 12), y: clamp(p.y + Math.sin(ang) * d, a.y + 12, a.y + a.h - 8), r: 15, dmg: api.dmg('spark_rain'), delay: 850, slow: fire ? blue(api) : null, colors: fire ? FIRE : ['#f39038', '#f7c42e', '#fdfbf0'],
      onFire: fire && aim ? (z) => api.pool({ x: z.x, y: z.y, r: 15, ms: 2200, slow: api.param('blueFireSlowMult', 0.6), color: BRONZE }) : null });
    api.burst(boss.x - boss.face * 4, boss.y - 50, 4, fire ? FIRE : ['#f39038', '#f7c42e'], { min: 30, max: 90, up: 90 });
    yield* api.wait(gap);
  }
  while (!last.fired) yield;
  yield* api.wait(500);
}
function* sparkRain(boss, api) { yield* rain(boss, api, 10, 210, false); }
function* blueRain(boss, api) { yield* rain(boss, api, 13, 180, true); }

export default {
  id: 'coldforge', name: 'Coldforge', sprite: 'coldforge', hp: 26500, rad: 22, hw: 15,
  phases: [ { until: 0.5, patterns: ['hammerRing', 'pour', 'sparkRain'] }, { until: 0, patterns: ['ringPair', 'pourGust', 'blueRain'] } ],
  patterns: { hammerRing, ringPair, pour, pourGust, sparkRain, blueRain },
};
