// SIX DROWNED BELLS - Chapter 1 Bellkeeper: COPPERTUB (lead engineer). Scripting API: src/game/boss.js. Story: docs/STORY.md.
// A giant hermit crab under a copper wash-tub, with a washing paddle.
//   Phase 1: Paddle Slam (marked circle), Suds Wave (rolling foam line), Tub Charge (straight dash; stuns itself on walls).
//   Phase 2 (50% HP): hides in the tub and ricochets three times; hanging sheets hide the markers; waves come in pairs.
// Damage numbers come from BOSSES.coppertub.patternDmg in src/data/enemies.js (api.dmg). Every attack shows its exact
// hit area on the ground first; the wall stun after a charge is the long punish window.

const clampTo = (a, x, y, m = 20) => ({ x: Math.max(a.x + m, Math.min(a.x + a.w - m, x)), y: Math.max(a.y + m, Math.min(a.y + a.h - 6, y)) });

function* slam(boss, api) {
  const a = api.arena(); let p = api.player();
  const d = Math.hypot(p.x - boss.x, p.y - boss.y);
  if (d > 84) { const k = (d - 60) / d, t = clampTo(a, boss.x + (p.x - boss.x) * k, boss.y + (p.y - boss.y) * k); yield* api.moveTo(boss, t.x, t.y, 64); }
  p = api.player(); api.face(boss, p.x);
  // the paddle reaches 70 px: aim at Kes, but not farther than the paddle
  const dx = p.x - boss.x, dy = p.y - boss.y, dd = Math.hypot(dx, dy) || 1, reach = Math.min(dd, 70);
  const z = api.circle({ x: boss.x + dx / dd * reach, y: boss.y + dy / dd * reach, r: 30, dmg: api.dmg('paddle_slam'), delay: 900 });
  yield* api.tell(boss, 'tell1', 700);
  while (!z.fired) yield;
  api.anim(boss, 'atk1'); api.shake(3, 220);
  yield* api.wait(380);
}

function* waveOnce(boss, api, delay) {
  const p = api.player(); api.face(boss, p.x);
  const ang = Math.atan2(p.y - boss.y, p.x - boss.x);
  return api.wave({ x: boss.x + Math.cos(ang) * 18, y: boss.y - 4 + Math.sin(ang) * 18, angle: ang, len: 68, width: 12, dist: 250, speed: 108, dmg: api.dmg('suds_wave'), delay });
}
function* wave(boss, api) {
  const z = yield* waveOnce(boss, api, 700);
  yield* api.tell(boss, 'tell2', 650);
  while (z.t < z.delay) yield;
  api.anim(boss, 'atk2');
  yield* api.wait(500);
}
function* wavePair(boss, api) {
  const gap = api.param('wavePairGapMs', 500);
  const z1 = yield* waveOnce(boss, api, 700);
  yield* api.tell(boss, 'tell2', 600);
  while (z1.t < z1.delay) yield;
  api.anim(boss, 'atk2');
  yield* api.hold(gap);
  const z2 = yield* waveOnce(boss, api, 700);
  api.anim(boss, 'tell2');
  while (z2.t < z2.delay) yield;
  api.anim(boss, 'atk2');
  yield* api.wait(500);
}

function* charge(boss, api) {
  const p = api.player(); api.face(boss, p.x);
  const ang = Math.atan2(p.y - boss.y, p.x - boss.x);
  const m = api.marker({ kind: 'line', x: boss.x, y: boss.y - 4, angle: ang, len: 360, width: 40, delay: 900 });
  yield* api.tell(boss, 'tell3', 900);
  while (m.t < m.delay) yield;                       // never leave before the lane marker has finished
  api.anim(boss, 'atk3'); api.sfx('dash');
  const r = yield* api.dash(boss, ang, 420, 235, api.dmg('tub_charge'), { radius: 20 });
  if (r.hitWall) { api.shake(4, 300); api.sfx('slam'); api.burst(boss.x, boss.y - 10, 14, ['#fdfbf0', '#f39038', '#c45a2e'], { min: 40, max: 140, up: 30 }); yield* api.stun(boss, api.param('wallStunMs', 1600)); }
  else yield* api.wait(400);
}

function* ricochet(boss, api) {
  const n = api.param('ricochets', 3);
  let p = api.player(); let ang = Math.atan2(p.y - boss.y, p.x - boss.x);
  api.face(boss, p.x);
  const m = api.marker({ kind: 'line', x: boss.x, y: boss.y - 4, angle: ang, len: 360, width: 40, delay: 900 });
  yield* api.tell(boss, 'tell3', 900);
  while (m.t < m.delay) yield;
  for (let i = 0; i < n; i++) {
    api.anim(boss, 'hide'); api.sfx('dash');
    const r = yield* api.dash(boss, ang, 460, 240, api.dmg('ricochet'), { radius: 20 });
    api.shake(3, 180); api.sfx('slam'); api.burst(boss.x, boss.y - 10, 10, ['#fdfbf0', '#f39038'], { min: 40, max: 120, up: 30 });
    if (i === n - 1) break;
    // bounce: mirror off the wall, then lean a little toward Kes; show the next lane before moving
    const w = api.wallHit || { x: true };
    let vx = Math.cos(ang), vy = Math.sin(ang); if (w.x) vx = -vx; if (w.y) vy = -vy;
    p = api.player(); const toP = Math.atan2(p.y - boss.y, p.x - boss.x), ref = Math.atan2(vy, vx);
    let diff = toP - ref; while (diff > Math.PI) diff -= Math.PI * 2; while (diff < -Math.PI) diff += Math.PI * 2;
    ang = ref + Math.max(-0.45, Math.min(0.45, diff));
    api.marker({ kind: 'line', x: boss.x, y: boss.y - 4, angle: ang, len: 360, width: 40, delay: 650 });
    boss.telling = true; yield* api.hold(650); boss.telling = false;
  }
  yield* api.stun(boss, api.param('wallStunMs', 1600) * 0.8);
}

/** Phase 2 begins: frosted sheets drop from the lines overhead and hide parts of the floor. */
function* onPhase(boss, api, idx) {
  if (idx !== 1) return;
  const a = api.arena(), tx = a.x / 16, ty = a.y / 16, tw = a.w / 16, th = a.h / 16;
  const spots = [[tx + tw * 0.22, ty + th * 0.42], [tx + tw * 0.74, ty + th * 0.36], [tx + tw * 0.38, ty + th * 0.86], [tx + tw * 0.82, ty + th * 0.9]];
  boss.sheets = [];
  for (const [x, y] of spots) { const s = api.prop('sheet_hang', Math.round(x), Math.round(y), { over: true }); s.dy = -200; boss.sheets.push(s); }
  api.sfx('wave');
  let t = 0; while (t < 500) { t += yield; for (const s of boss.sheets) s.dy = Math.min(0, -200 + t * 0.4); }
  for (const s of boss.sheets) s.dy = 0;
  api.shake(2, 200);
}

export default {
  id: 'coppertub', name: 'Coppertub', sprite: 'coppertub', hp: 6400, rad: 22, hw: 14,
  phases: [
    { until: 0.5, patterns: ['slam', 'wave', 'charge'] },
    { until: 0, patterns: ['slam', 'wavePair', 'ricochet'] },
  ],
  patterns: { slam, wave, wavePair, charge, ricochet },
  onPhase,
};
