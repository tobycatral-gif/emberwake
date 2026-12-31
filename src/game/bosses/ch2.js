// SIX DROWNED BELLS - Chapter 2 Bellkeeper: TANGLECROWN (level team). Scripting API: src/game/boss.js. Story: docs/STORY.md.
// A frost-white sea-stag with kelp antlers full of glass. Coppertub was about dodging a charger; Tanglecrown is about
// tending the floor: thorn roots race along marked lanes, pods must be trodden on before they hatch, and in phase 2
// the fallen dome panes are the only cover from the root crosses.
//   Phase 1: Root Line (thorns travel outward, twice), Seedpods (three lobbed pods; tread on them or they hatch
//            Thornurchins), Antler Sweep (wide arc; afterwards the antlers are stuck in the turf: the long opening).
//   Phase 2 (50% HP): root lines become crosses, panes fall from the dome where shadows show, sweeps come both ways.
// Damage numbers come from BOSSES.tanglecrown.patternDmg. Every hit area is drawn on the ground first.
const GREEN = ['#62c04a', '#fdfbf0', '#dcf5ff'], GLASS = ['#fdfbf0', '#dcf5ff', '#93d4ff'];
const inside = (a, x, y, m = 14) => ({ x: Math.max(a.x + m, Math.min(a.x + a.w - m, x)), y: Math.max(a.y + m, Math.min(a.y + a.h - 6, y)) });
const tile = (x, y) => [(x - 8) / 16, (y - 16) / 16];

/** One root lane from the hooves: 22 px segments that burst one after another. Stops at the arena edge or a jammed pane. */
function rootLane(boss, api, ang, dmg, delay) {
  const a = api.arena(), L = 22, ca = Math.cos(ang), sa = Math.sin(ang), segs = [];
  for (let i = 0; i < 16; i++) {
    const d = 20 + i * L, x = boss.x + ca * d, y = boss.y - 4 + sa * d, mx = x + ca * L / 2, my = y + sa * L / 2;
    const ex = x + ca * L, ey = y + sa * L;              // the floor runs one tile past the arena rect on three sides
    if (ex < a.x - 16 || ex > a.x + a.w + 16 || ey < a.y - 16 || ey > a.y + a.h) break;
    const pane = (boss.panes || []).find(p => !p.gone && Math.hypot(p.px - mx, p.py - 5 - my) < 19);
    segs.push(api.line({ x, y, angle: ang, len: L, width: 22, dmg, delay: delay + i * 55, sfx: 'hit_heavy', onFire() {
      api.burst(mx, my, 5, GREEN, { min: 30, max: 90, up: 50, life: 380 });
      if (boss.roots) boss.roots.push({ p: api.prop('c2_kelp', ...tile(mx, my + 3), { nosolid: true }), t: 0 });
      if (pane) breakPane(boss, api, pane);
    } }));
    if (pane) break;                                     // glass is cover: the thorns spend themselves on it
  }
  return segs;
}
function breakPane(boss, api, p) { if (p.gone) return; p.gone = true; api.removeProp(p.prop); api.burst(p.px, p.py - 12, 14, GLASS, { min: 40, max: 130, up: 40, life: 500 }); api.sfx('hit_heavy'); boss.panes = boss.panes.filter(q => q !== p); }
/** Wait until every zone in the list has fired, sinking the kelp roots behind the wave. */
function* runRoots(boss, api, segs, tail) {
  const last = segs[segs.length - 1]; let t = 0;
  while ((last && !last.fired) || t < tail) {
    const dt = yield; if (!last || last.fired) t += dt;
    for (const r of boss.roots) { r.t += dt; if (r.t > 420) { api.removeProp(r.p); r.p = null; } }
    boss.roots = boss.roots.filter(r => r.p);
  }
  pullRoots(boss, api);
}
/** Clear every standing root; patterns call this in `finally`, so a phase break or the settling blow leaves none behind. */
function pullRoots(boss, api) { for (const r of boss.roots || []) if (r.p) api.removeProp(r.p); boss.roots = []; }

function* roots(boss, api) { try { yield* rootLines(boss, api); } finally { pullRoots(boss, api); } }
function* cross(boss, api) { try { yield* rootCrosses(boss, api); } finally { pullRoots(boss, api); } }
function* rootLines(boss, api) {
  boss.roots = [];
  for (let k = 0; k < 2; k++) {
    const p = api.player(); api.face(boss, p.x);
    const segs = rootLane(boss, api, api.angleTo(p.x, p.y - 3 + 4), api.dmg('root_line'), 750);
    yield* api.tell(boss, 'tell1', 700);
    while (segs[0] && !segs[0].fired) yield;
    api.anim(boss, 'atk1'); api.shake(2, 160);
    yield* runRoots(boss, api, segs, 250);
  }
}
function* rootCrosses(boss, api) {
  boss.roots = [];
  for (let k = 0; k < 2; k++) {
    const p = api.player(); api.face(boss, p.x);
    // the first cross points an arm at Kes; the second fills the gaps of the first
    boss.crossAng = k ? boss.crossAng + Math.PI / 4 : api.angleTo(p.x, p.y + 1);
    let segs = []; for (let i = 0; i < 4; i++) segs = segs.concat(rootLane(boss, api, boss.crossAng + i * Math.PI / 2, api.dmg('root_cross'), 850));
    segs.sort((u, v) => u.delay - v.delay);
    yield* api.tell(boss, 'tell1', 800);
    while (segs[0] && !segs[0].fired) yield;
    api.anim(boss, 'atk1'); api.shake(3, 200);
    yield* runRoots(boss, api, segs, 200);
  }
}

function* pods(boss, api) {
  const a = api.arena(), p = api.player(), n = 3, live = []; api.face(boss, p.x);
  yield* api.tell(boss, 'tell2', 700);
  api.anim(boss, 'atk2'); api.sfx('shoot');
  try {
    const base = api.rand() * Math.PI * 2;
    for (let i = 0; i < n; i++) {
      const g = api.angleTo(p.x, p.y), t = i === 0 ? inside(a, p.x, p.y) : inside(a, p.x + Math.cos(base + i * 2.1) * 62, p.y + Math.sin(base + i * 2.1) * 48);
      const x0 = boss.x + Math.cos(g) * 10, y0 = boss.y - 44, flight = 900 + i * 160;
      const z = api.circle({ x: t.x, y: t.y, r: 18, dmg: api.dmg('seedpod'), delay: flight, colors: GREEN });
      live.push({ z, x: t.x, y: t.y, x0, y0, prop: api.prop('c2_seedpod', ...tile(x0, y0), { over: true, nosolid: true }), t: 0 });
    }
    const hatch = api.param('podHatchMs', 1500) + 400; let left = n;
    while (left > 0) {
      const dt = yield, q = api.player();
      for (const s of live) {
        if (s.done) continue;
        s.t += dt; const k = Math.min(1, s.z.t / s.z.delay);
        if (!s.down) {
          s.prop.x = s.x0 + (s.x - s.x0) * k; s.prop.y = s.y0 + (s.y - s.y0) * k + 4; s.prop.dy = -Math.sin(k * Math.PI) * 46;
          if (s.z.fired) { s.down = true; s.t = 0; s.prop.over = false; s.prop.dy = 0; s.prop.y = s.y + 4; }
        } else if (s.t > 180 && Math.hypot(q.x - s.x, q.y - s.y) < 15) {        // trodden flat before it opens
          s.done = true; left--; api.removeProp(s.prop); api.sfx('pickup'); api.burst(s.x, s.y - 3, 10, ['#f7c42e', '#fff39a', '#62c04a'], { min: 30, max: 90, up: 30 });
        } else if (s.t > hatch) {
          s.done = true; left--; api.removeProp(s.prop); api.summon(api.param('summon', 'thornurchin'), s.x, s.y);
        }
      }
      if (live[n - 1].t > 300 && boss.anim === 'atk2') api.anim(boss, 'idle');
    }
  } finally { for (const s of live) if (!s.done) api.removeProp(s.prop); }
}

function* approach(boss, api, reach) {
  const p = api.player(), d = Math.hypot(p.x - boss.x, p.y - boss.y);
  if (d > reach) { const k = (d - reach + 8) / d, t = inside(api.arena(), boss.x + (p.x - boss.x) * k, boss.y + (p.y - boss.y) * k, 30); yield* api.moveTo(boss, t.x, t.y, 74); }
}
function* swing(boss, api, ang, delay) {
  const z = api.cone({ x: boss.x, y: boss.y - 6, angle: ang, spread: Math.PI * 1.1, len: 84, dmg: api.dmg('antler_sweep'), delay, sfx: 'swing' });
  yield* api.tell(boss, 'tell3', delay - 100);
  while (!z.fired) yield;
  api.anim(boss, 'atk3'); api.shake(3, 200);
  api.burst(boss.x + Math.cos(ang) * 50, boss.y - 6 + Math.sin(ang) * 50, 12, GLASS, { min: 40, max: 120, up: 20 });
}
function* sweep(boss, api) {
  yield* approach(boss, api, 56);
  const p = api.player(); api.face(boss, p.x);
  yield* swing(boss, api, api.angleTo(p.x, p.y), 950);
  yield* api.wait(320);
  yield* api.stun(boss, 1000);                           // antlers caught in the turf
}
function* sweepBoth(boss, api) {
  yield* approach(boss, api, 56);
  const p = api.player(); api.face(boss, p.x); const ang = api.angleTo(p.x, p.y);
  yield* swing(boss, api, ang, 900);
  yield* api.hold(220);
  boss.face = -boss.face;
  yield* swing(boss, api, ang + Math.PI, 800);           // and back across the other side
  yield* api.wait(320);
  yield* api.stun(boss, 1200);
}

function* panes(boss, api) {
  const a = api.arena(), drops = []; boss.panes = boss.panes || [];
  for (const p of boss.panes.slice()) breakPane(boss, api, p);       // old cover goes first
  yield* api.tell(boss, 'tell2', 700);
  api.anim(boss, 'phase'); api.shake(3, 500); api.sfx('wave');
  const n = 6;
  try {
    let t = 0, made = 0;
    while (made < n || drops.some(d => !d.done)) {
      t += yield;
      if (made < n && t > made * 330) {
        const p = api.player(), ang = api.rand() * Math.PI * 2, r = made % 2 ? 44 + api.rand() * 50 : 0, c = inside(a, p.x + Math.cos(ang) * r, p.y + Math.sin(ang) * r, 20);
        const z = api.circle({ x: c.x, y: c.y, r: 22, dmg: api.dmg('pane_fall'), delay: 1000, colors: GLASS });
        const prop = api.prop('c2_pane', ...tile(c.x, c.y + 6), { over: true, nosolid: true, anim: 'fall' }); prop.dy = -230;
        drops.push({ z, c, prop }); made++;
      }
      for (const d of drops) {
        if (d.done) continue;
        const k = Math.min(1, d.z.t / d.z.delay); d.prop.dy = -230 * (1 - k * k);
        if (d.z.fired) {
          d.done = true; api.removeProp(d.prop);
          // up to three panes stay jammed in the turf as cover, never on top of Kes, the keeper or each other
          const q = api.player(), clear = (x, y, m) => Math.hypot(x - d.c.x, y - d.c.y) > m;
          if (boss.panes.length < 3 && clear(q.x, q.y, 22) && clear(boss.x, boss.y, 40) && boss.panes.every(o => clear(o.px, o.py, 44))) boss.panes.push({ px: d.c.x, py: d.c.y + 5, prop: api.prop('c2_pane', ...tile(d.c.x, d.c.y + 5)) });
        }
      }
      if (made === n && boss.anim === 'phase') api.anim(boss, 'idle');
    }
  } finally { for (const d of drops) if (!d.done) api.removeProp(d.prop); }
}

/** Phase 2 begins: the keeper walks to the middle of the floor, under the cracked dome. */
function* onPhase(boss, api, idx) {
  if (idx !== 1) return;
  const a = api.arena(), t = inside(a, a.cx, a.cy);
  yield* api.moveTo(boss, t.x, t.y, 90);
  boss.panes = [];
}

export default {
  id: 'tanglecrown', name: 'Tanglecrown', sprite: 'tanglecrown', rad: 20, hw: 14,
  phases: [
    { until: 0.5, patterns: ['roots', 'pods', 'sweep'] },
    { until: 0, patterns: ['panes', 'cross', 'sweepBoth', 'pods'] },
  ],
  patterns: { roots, pods, sweep, cross, panes, sweepBoth },
  onPhase,
};
