// SIX DROWNED BELLS - Chapter 5 Bellkeeper: MOURNSAIL. A sail-winged albatross, grey with frost. API: src/game/boss.js. Story: docs/STORY.md.
//   Phase 1: Wing Gust (shoves Kes toward a deck edge where a marked swell breaks), Dive (a shadow follows Kes, locks, then the marked
//            landing), Feather Darts (seven-way fan inside a marked wedge).
//   Phase 2 (50% HP): fog; two decoy shadows per Dive (only the true one gets a red ring); a second, offset fan of darts;
//            dropped anchors whose chains bar the deck for a while (each is a short straight run, so there is always a way round).
// The fighting floor (ch5_boss) has no rails. Damage numbers: BOSSES.mournsail in src/data/enemies.js.
const T = 16, WIND = ['#fdfbf0', '#dcf5ff', '#a6aec2'], SPRAY = ['#fdfbf0', '#a6aec2', '#93d4ff'];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const inside = (a, x, y, mx = 34, my = 30) => ({ x: clamp(x, a.x + mx, a.x + a.w - mx), y: clamp(y, a.y + my, a.y + a.h - 14) });

// ---------------------------------------------------------------- Wing Gust
function* gusts(boss, api, pulses) {
  const a = api.arena(), p0 = api.player();
  // stand upwind of Kes; the wind blows across the deck, away from the Bellkeeper
  const right = p0.x >= boss.x, at = inside(a, boss.x, p0.y);
  if (Math.abs(at.y - boss.y) > 24) yield* api.moveTo(boss, at.x, at.y, 70);
  const ang = right ? 0 : Math.PI, strip = 40, x = right ? a.x + a.w - strip / 2 : a.x + strip / 2, gap = 620;
  api.face(boss, boss.x + (right ? 10 : -10));
  const z = api.line({ x, y: a.y, angle: Math.PI / 2, len: a.h, width: strip, dmg: api.param('edgeFallDmg', 60), delay: 800 + pulses * gap + 700, sfx: 'wave' });
  yield* api.tell(boss, 'tell1', 800);
  for (let i = 0; i < pulses; i++) {
    api.anim(boss, 'tell1'); yield* api.hold(120); api.anim(boss, 'atk1');
    const p = api.player();
    api.push({ angle: ang, dist: api.param('gustPushDist', 56), ms: 360 });
    for (let k = 0; k < 30; k++) api.burst(p.x + (right ? -1 : 1) * (20 + (k % 6) * 22), p.y - 60 + k * 4, 2, WIND, { angle: ang, spread: 0.04, min: 170, max: 280, g: 0, life: 620, big: 0.6 });
    yield* api.hold(gap - 120);
  }
  api.anim(boss, 'idle');
  while (!z.fired) yield;
  for (let k = 0; k < 12; k++) api.burst(x, a.y + 8 + k * (a.h - 16) / 11, 5, SPRAY, { min: 20, max: 90, up: 70, life: 600 });
  yield* api.wait(300);
}
function* gust(boss, api) { yield* gusts(boss, api, 2); }
function* gale(boss, api) { yield* gusts(boss, api, 3); }

// ---------------------------------------------------------------- Dive
function shadowProp(api, x, y) {
  const s = api.prop('mournsail', x / T, y / T, { anim: 'shadow', nosolid: true }); s.sortBias = -4000; s.alpha = 0.4; s.x = x; s.y = y; return s;
}
function* dives(boss, api, times, decoys) {
  const a = api.arena(); let shades = [];
  yield* api.tell(boss, 'tell2', 600);
  try {
    boss.invuln = true; boss.passable = true; api.sfx('dash');
    let t = 0; while (t < 320) { t += yield; boss.z = Math.min(230, (t / 320) * (t / 320) * 230); }
    boss.hidden = true;
    for (let n = 0; n < times; n++) {
      // the true shadow glides after Kes; decoys glide beside it at the same height
      const start = api.player(), base = api.rand() * Math.PI * 2, real = { x: boss.x, y: boss.y };
      shades = []; for (let i = 0; i <= decoys; i++) shades.push(shadowProp(api, boss.x, boss.y));
      t = 0; const follow = decoys ? 700 : 600;
      while (t < follow) {
        const dt = yield; t += dt; const p = api.player(), k = Math.min(1, dt / 150);
        shades.forEach((s, i) => {
          const an = base + i * Math.PI * 2 / 3, off = i ? 74 : 0, g = inside(a, p.x + Math.cos(an) * off, p.y + Math.sin(an) * off * 0.8);
          s.x += (g.x - s.x) * k; s.y += (g.y - s.y) * k;
        });
      }
      real.x = shades[0].x; real.y = shades[0].y;
      const z = api.circle({ x: real.x, y: real.y, r: 32, dmg: api.dmg('dive'), delay: decoys ? 800 : 750, colors: WIND });
      while (z.t < z.delay - 190) yield;
      boss.x = real.x; boss.y = real.y; api.face(boss, api.player().x); api.anim(boss, 'atk2'); boss.hidden = false;
      while (!z.fired) { boss.z = Math.max(0, (z.delay - z.t) / 190 * 170); yield; }
      boss.z = 0; for (const s of shades) api.removeProp(s); shades = []; api.shake(4, 260);
      if (n < times - 1) {                         // skim the deck, then climb again
        boss.invuln = false; yield* api.hold(420); api.anim(boss, 'tell2'); boss.invuln = true;
        t = 0; while (t < 260) { t += yield; boss.z = (t / 260) * (t / 260) * 230; } boss.hidden = true;
      }
    }
  } finally { for (const s of shades) api.removeProp(s); boss.hidden = false; boss.invuln = boss.dead; boss.passable = false; boss.z = 0; }
  yield* api.stun(boss, 2000);                     // a hard landing: the long opening
}
function* dive(boss, api) { yield* dives(boss, api, 1, 0); }
function* decoyDive(boss, api) { yield* dives(boss, api, 2, api.param('decoyShadows', 2)); }

// ---------------------------------------------------------------- Feather Darts
const SPREAD = 96;
function* volley(boss, api, shift, delay) {
  const p = api.player(), n = api.param('fanCount', 7), y = boss.y - 6, sp = SPREAD * Math.PI / 180, ang = Math.atan2(p.y - 4 - y, p.x - boss.x) + shift * sp / (n - 1); api.face(boss, p.x);
  const m = api.marker({ kind: 'cone', x: boss.x, y, angle: ang, spread: sp + 0.16, len: 150, delay });
  yield* api.tell(boss, 'tell3', delay * 0.9); while (m.t < m.delay) yield;
  api.anim(boss, 'atk3'); api.fan({ x: boss.x, y, angle: ang, count: n, spreadDeg: SPREAD, speed: 125, dmg: api.dmg('feather_dart'), sprite: 'quill' });
}
function* stepBack(boss, api) {                    // darts need room to spread: open up to about 70 px first
  const a = api.arena(), p = api.player(), d = Math.hypot(p.x - boss.x, p.y - boss.y) || 1; if (d > 60) return;
  const s = p.x < a.cx ? 1 : -1, g = inside(a, p.x + s * 72, clamp(boss.y, p.y - 30, p.y + 30)); yield* api.moveTo(boss, g.x, g.y, 110);
}
function* darts(boss, api) { yield* stepBack(boss, api); yield* volley(boss, api, 0, 800); yield* api.wait(250); }
function* dartsTwice(boss, api) { yield* stepBack(boss, api); yield* volley(boss, api, 0, 800); yield* api.hold(250); yield* volley(boss, api, 0.5, 650); yield* api.wait(300); }

// ---------------------------------------------------------------- Anchors (phase 2)
/** Is Kes standing where a solid piece would appear? Then the piece stays decoration, so nobody is ever pinned. */
const onKes = (api, x, y, w) => { const p = api.player(); return Math.abs(p.x - x) < w / 2 + 9 && p.y > y - 14 && p.y < y + 9; };
function clearAnchors(boss, api) { for (const q of boss.anchors || []) api.removeProp(q); boss.anchors = []; }
function* anchors(boss, api) {
  const a = api.arena(), p = api.player(); clearAnchors(boss, api);
  api.face(boss, p.x);
  // two anchors on different rows, each with two spans of chain a side (86 px on a 320 px deck): both ends stay open
  const y1 = clamp(p.y, a.y + 50, a.y + a.h - 40), y2 = y1 > a.cy ? y1 - 72 : y1 + 72, half = 66;
  const x1 = clamp(p.x, a.x + half + 24, a.x + a.w - half - 24), x2 = clamp(x1 + (x1 > a.cx ? -1 : 1) * (70 + api.rand() * 50), a.x + half + 24, a.x + a.w - half - 24);
  yield* api.tell(boss, 'tell1', 600); api.anim(boss, 'atk1');
  const drop = [];
  for (const [x, y] of [[x1, y1], [x2, y2]]) {
    drop.push({ x, y, z: api.circle({ x, y, r: 20, dmg: api.dmg('anchor_drop'), delay: 1000, colors: SPRAY }) });
    api.marker({ kind: 'line', x: x - 44, y: y - 2, angle: 0, len: 88, width: 8, delay: 1000 });
    yield* api.hold(350);
  }
  for (const d of drop) {
    const an = api.prop('c5_anchor', 0, 0, { over: true, nosolid: true }); an.x = d.x; an.y = d.y; an.dy = -240;
    while (!d.z.fired) { an.dy = -240 * clamp((d.z.delay - d.z.t) / 260, 0, 1); yield; }
    api.removeProp(an); api.shake(4, 260);
    const put = (t, x, w) => boss.anchors.push(api.prop(t, (x - 8) / T, (d.y - 16) / T, { nosolid: onKes(api, x, d.y, w) }));
    put('c5_anchor', d.x, 22); for (const o of [-35, -19, 19, 35]) put('c5_chain', d.x + o, 16);
  }
  // an unseen zone far off the map works as the timer that hauls the chains up again
  const mine = boss.anchors; api.circle({ x: -900, y: -900, r: 1, dmg: 0, delay: api.param('chainBarrierMs', 6000), onFire: () => { for (const q of mine) { api.burst(q.x, q.y - 4, 3, SPRAY, { min: 15, max: 50, up: 30 }); api.removeProp(q); } } });
  yield* api.wait(500);
}

/** Phase 2 begins: fog rolls over the deck. */
function* onPhase(boss, api, idx) {
  if (idx !== 1) return;
  api.sfx('wave'); let t = 0; while (t < 900) { t += yield; api.setDark(0.5 * Math.min(1, t / 900)); }
}

/** Settled: the chains are hauled up and the fog lifts. */
function* onSettle(boss, api) { clearAnchors(boss, api); yield* api.easeDark(0, 1200); }

export default {
  id: 'mournsail', name: 'Mournsail', sprite: 'mournsail', hp: 36500, rad: 21, hw: 14,
  phases: [ { until: 0.5, patterns: ['gust', 'dive', 'darts'] }, { until: 0, patterns: ['gale', 'decoyDive', 'dartsTwice', 'anchors'] } ],
  patterns: { gust, gale, dive, decoyDive, darts, dartsTwice, anchors },
  onPhase, onSettle,
};
