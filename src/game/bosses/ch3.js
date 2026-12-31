// SIX DROWNED BELLS - Chapter 3 Bellkeeper: FOOLSCAP (level team). Scripting API: src/game/boss.js. Story: docs/STORY.md.
// An octopus clerk with eight pens who fights from its desk. Coppertub charges and Tanglecrown tends the floor; Foolscap
// is a duel of reading: find the gap in a ruled fan of quills, stay out of wet ink, and see where the great stamp will fall.
//   Phase 1: Quill Fan (five ruled aim lines, then quills down them, three volleys with shifting gaps),
//            Ink Pools (puddles poured under Kes that slow; the clerk is empty-handed afterwards),
//            Stamp Slam (marks a square, then hits it; Foolscap has to tug the stamp loose: the long opening).
//   Phase 2 (50% HP): ink floods the lamps so only lantern light shows, Blotlings are called, stamps come in pairs.
// Damage numbers come from BOSSES.foolscap.patternDmg; the ink itself never hurts.
const INK = ['#24337a', '#93d4ff', '#1a1528'], PAPER = ['#fdfbf0', '#d5dde6', '#f7c42e'];
const inside = (a, x, y, m = 16) => ({ x: Math.max(a.x + m, Math.min(a.x + a.w - m, x)), y: Math.max(a.y + m, Math.min(a.y + a.h - 8, y)) });
const tile = (x, y) => [(x - 8) / 16, (y - 16) / 16];

/** Distance from (x, y) along angle g to the edge of the floor (one tile past the arena rect at the sides and top). */
function toWall(a, x, y, g) {
  const c = Math.cos(g), s = Math.sin(g), tx = c > 0 ? (a.x + a.w + 16 - x) / c : c < 0 ? (a.x - 16 - x) / c : 999, ty = s > 0 ? (a.y + a.h - y) / s : s < 0 ? (a.y - 16 - y) / s : 999;
  return Math.max(20, Math.min(230, tx, ty));
}
/** Foolscap keeps a clerk's distance: it glides to a spot `want` px from Kes, on the side nearer the middle of the room. */
function* takeStation(boss, api, want, speed) {
  const a = api.arena(), p = api.player(), d = Math.hypot(boss.x - p.x, boss.y - p.y) || 1;
  if (d > want - 14 && d < want + 26) return;
  const cx = a.cx - p.x, cy = a.cy - p.y, c = Math.hypot(cx, cy) || 1, ux = d < 30 ? cx / c : (boss.x - p.x) / d, uy = d < 30 ? cy / c : (boss.y - p.y) / d;
  const t = inside(a, p.x + ux * want, p.y + uy * want, 34);
  if (Math.hypot(t.x - boss.x, t.y - boss.y) > 10) yield* api.moveTo(boss, t.x, t.y, speed);
}

function* fan(boss, api) {
  yield* takeStation(boss, api, 84, 70);
  const n = api.param('fanCount', 5), spread = 76, step = spread / (n - 1) * Math.PI / 180, volleys = api.phase() ? 2 : 3;
  for (let v = 0; v < volleys; v++) {
    const p = api.player(); api.face(boss, p.x);
    // odd volleys aim straight at Kes, even ones straddle: standing still is right every other time
    const ang = Math.atan2(p.y - 4 - (boss.y - 8), p.x - boss.x) + (v % 2 ? step / 2 : 0), sx = boss.x, sy = boss.y - 8;
    let m = null;
    for (let i = 0; i < n; i++) {
      const g = ang + (i - (n - 1) / 2) * step, x = sx + Math.cos(g) * 18, y = sy + 4 + Math.sin(g) * 18;
      m = api.marker({ kind: 'line', x, y, angle: g, len: toWall(api.arena(), x, y, g), width: 9, delay: v ? 620 : 800 });
    }
    yield* api.tell(boss, 'tell1', v ? 500 : 700);
    while (m.t < m.delay) yield;
    api.anim(boss, 'atk1');
    // quills fly at head height (z 9): start them 4 px low so they run along the ruled lines
    api.fan({ x: sx, y: sy + 4, angle: ang, count: n, spreadDeg: spread, speed: 165, dmg: api.dmg('quill_fan'), sprite: 'quill', r: 4, life: 1700 });
    yield* api.hold(260);
  }
  yield* api.wait(300);
}

function* ink(boss, api) {
  const count = api.phase() ? 5 : 4, slow = api.param('inkSlowMult', 0.55), ms = api.param('inkPoolMs', 4000) + 1500, a = api.arena();
  yield* api.tell(boss, 'tell2', 700);
  api.anim(boss, 'atk2');
  let last = null;
  for (let i = 0; i < count; i++) {
    const p = api.player(), c = inside(a, p.x, p.y, 12);
    last = api.marker({ kind: 'circle', x: c.x, y: c.y, r: 26, delay: 600 }); let t = 0;
    const m = last; while (t < 430) { t += yield; if (m.t >= m.delay && !m.poured) pour(api, m, ms, slow); }
    yield* until(m, api, ms, slow);
  }
  // the inkwell is dry: Foolscap turns it over and shakes it
  yield* api.stun(boss, 1100);
}
function pour(api, m, ms, slow) { m.poured = true; api.pool({ x: m.x, y: m.y, r: 26, ms, slow, color: INK[0] }); api.burst(m.x, m.y - 2, 9, INK, { min: 20, max: 80, up: 30, life: 420 }); api.sfx('wave'); }
function* until(m, api, ms, slow) { while (m.t < m.delay) yield; if (!m.poured) pour(api, m, ms, slow); }

/** One stamp: a square of side `s` is ruled on the floor, the great stamp drops into it. */
function* stampOnce(boss, api, s, delay, dmg, lead) {
  const a = api.arena(), p = api.player(), q = boss.lastSeen || p, vx = lead ? Math.max(-26, Math.min(26, (p.x - q.x) * lead)) : 0, vy = lead ? Math.max(-26, Math.min(26, (p.y - q.y) * lead)) : 0;
  const c = inside(a, p.x + vx, p.y - 3 + vy, 20); api.face(boss, c.x);
  const z = api.line({ x: c.x - s / 2, y: c.y, angle: 0, len: s, width: s, dmg, delay, sfx: 'slam' });
  boss.stamp = api.prop('c3_stamp', ...tile(c.x, c.y + 10), { over: true, nosolid: true }); boss.stamp.dy = -260;
  api.anim(boss, 'tell3'); boss.telling = true; api.sfx('tell');
  while (!z.fired) { const k = z.t / z.delay; boss.stamp.dy = k < 0.7 ? -260 + Math.min(1, k / 0.35) * 190 : -70 * (1 - Math.pow((k - 0.7) / 0.3, 2)); boss.lastSeen = api.player(); yield; }
  boss.telling = false; boss.stamp.dy = 0; api.anim(boss, 'atk3'); api.shake(5, 300);
  api.burst(c.x, c.y, 16, ['#ea4a3c', '#ffb3b8', '#fdfbf0'], { min: 50, max: 150, up: 30, life: 450 });
  return c;
}
function dropStamp(boss, api) { boss.telling = false; if (boss.stamp) { api.removeProp(boss.stamp); boss.stamp = null; } }
function* lift(boss, api, ms) { let t = 0; while (t < ms) { t += yield; boss.stamp.dy = -260 * Math.pow(t / ms, 2); } dropStamp(boss, api); }

function* stamp(boss, api) {
  try {
    yield* takeStation(boss, api, 62, 74);
    yield* api.tell(boss, 'tell3', 500);
    yield* stampOnce(boss, api, 60, 950, api.dmg('stamp_slam'), 0);
    yield* api.hold(250);
    yield* api.stun(boss, 1300);                         // the stamp has stuck to the floor
    yield* lift(boss, api, 260);
  } finally { dropStamp(boss, api); }
}
function* doubleStamp(boss, api) {
  try {
    yield* takeStation(boss, api, 62, 80);
    yield* api.tell(boss, 'tell3', 500);
    yield* stampOnce(boss, api, 60, 900, api.dmg('double_stamp'), 0);
    yield* api.hold(200); yield* lift(boss, api, 200);
    yield* stampOnce(boss, api, 68, 850, api.dmg('double_stamp'), 0);
    yield* api.hold(250);
    yield* api.stun(boss, 1600);
    yield* lift(boss, api, 260);
  } finally { dropStamp(boss, api); }
}

/** Phase 2: the clerk calls the small ink. They gather round it first, so there is time to see them. */
function* blots(boss, api) {
  const a = api.arena(); yield* api.tell(boss, 'tell2', 700); api.anim(boss, 'phase');
  for (let i = 0; i < 3; i++) {
    const ang = Math.PI * 2 * i / 3 + api.rand(), t = inside(a, boss.x + Math.cos(ang) * 40, boss.y + Math.sin(ang) * 32);
    api.burst(t.x, t.y - 2, 8, INK, { min: 20, max: 70, up: 40 }); api.summon(api.param('summon', 'blotling'), t.x, t.y); yield* api.hold(160);
  }
  yield* api.wait(500);
}

/** Phase 2 begins: ink climbs the lamps. The room keeps a trace of light so shapes stay readable outside the lantern. */
function* onPhase(boss, api, idx) {
  if (idx !== 1) return;
  const full = DARK * api.param('phase2Dark', 1); let t = 0; api.sfx('wave');
  while (t < 900) { t += yield; api.setDark(full * Math.min(1, t / 900)); }
}
const DARK = 0.8;

export default {
  id: 'foolscap', name: 'Foolscap', sprite: 'foolscap', rad: 21, hw: 14,
  phases: [
    { until: 0.5, patterns: ['fan', 'ink', 'stamp'] },
    { until: 0, patterns: ['fan', 'doubleStamp', 'blots', 'ink'] },
  ],
  patterns: { fan, ink, stamp, doubleStamp, blots },
  onPhase,
};
