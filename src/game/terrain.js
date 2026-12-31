// SIX DROWNED BELLS - terrain painter: turns a tile map into open terraces over water. Opt in with `terrain:"<recipe>"` on a map;
// maps without it keep the plain tile renderer. Recipes live in src/art/terrain.js, format in docs/REDESIGN.md.
//
// How transitions work: every meeting of two grounds is a "dual grid". For each square between four tile centres the four
// neighbours are read (1 = this ground, 0 = not), blended and cut at a threshold with seeded noise. That yields every edge,
// corner, inner corner and diagonal without index tables, and no two edges repeat. The painter then dresses the cut:
// kerb, frayed stones, bank, foam line, or a wall face with a real drop.
import { VW as W, VMAX, H, TILE, bake, hexRgb, pal } from '../engine/gfx.js';

const VOID = 0, LAND = 1, POOL = 2, LEDGE = 3;
export function hash(x, y, s = 0) { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
/** Smooth value noise, 0..1, feature size `c` px. */
function noise(x, y, c, s) {
  const fx = x / c, fy = y / c, ix = Math.floor(fx), iy = Math.floor(fy); let u = fx - ix, v = fy - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  const a = hash(ix, iy, s), b = hash(ix + 1, iy, s), d = hash(ix, iy + 1, s), e = hash(ix + 1, iy + 1, s);
  return a + (b - a) * u + (d - a) * v + (a - b - d + e) * u * v;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
const rgb = k => (typeof k === 'string' ? hexRgb(pal(k)) : k);     // recipes may give [r, g, b] where no palette key fits a broad surface
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
function canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; }

// ------------------------------------------------------------------------------------------------ floor patterns
// Each returns [rgb-key or rgb, tone multiplier] for a world pixel. Tones shift whole stones, never single pixels.
const LAYOUTS = [   // 32x32 blocks cut into slabs: [x, y, w, h]
  [[0, 0, 16, 10], [16, 0, 16, 10], [0, 10, 10, 12], [10, 10, 22, 12], [0, 22, 20, 10], [20, 22, 12, 10]],
  [[0, 0, 12, 16], [12, 0, 20, 8], [12, 8, 20, 12], [0, 16, 12, 16], [12, 20, 10, 12], [22, 20, 10, 12]],
  [[0, 0, 20, 12], [20, 0, 12, 20], [0, 12, 10, 10], [10, 12, 10, 10], [0, 22, 20, 10], [20, 20, 12, 12]],
  [[0, 0, 10, 10], [10, 0, 22, 14], [0, 10, 10, 14], [10, 14, 12, 18], [22, 14, 10, 10], [0, 24, 10, 8], [22, 24, 10, 8]],
  [[0, 0, 16, 16], [16, 0, 16, 8], [16, 8, 8, 14], [24, 8, 8, 14], [0, 16, 16, 8], [0, 24, 16, 8], [16, 22, 16, 10]],
];
const PATTERNS = {
  slabs(x, y, o) {
    const bx = x >> 5, by = y >> 5, lx = x & 31, ly = y & 31, L = LAYOUTS[Math.floor(hash(bx, by, 5) * LAYOUTS.length)];
    for (let i = 0; i < L.length; i++) { const [sx, sy, sw, sh] = L[i]; if (lx < sx || ly < sy || lx >= sx + sw || ly >= sy + sh) continue;
      const u = lx - sx, v = ly - sy, h = hash(bx * 8 + i, by, 6), tone = 1 + (h - 0.5) * o.tone;
      if (u === sw - 1 || v === sh - 1) return [o.joint, 1 + (hash(x >> 2, y >> 2, 7) - 0.5) * 0.1];
      if ((u === 0 && v === 0) || (u === sw - 2 && v === sh - 2)) return [o.joint, 1.08];
      if (v === 0 && hash(x >> 2, y, 8) < 0.7) return [o.base, tone * 1.09];
      if (u === 0 && hash(x, y >> 2, 8) < 0.5) return [o.base, tone * 1.06];
      if (v === sh - 2) return [o.base, tone * 0.94];
      if (h > 0.86 && Math.abs(u - v * 0.8 - 2 - ((v >> 1) & 1)) < 0.6 && v < sh - 3) return [o.joint, 1.04];     // a cracked slab
      return [o.base, tone];
    }
    return [o.base, 1];
  },
  cobbles(x, y, o) {
    const row = Math.floor(y / 7), v = y - row * 7, off = Math.floor(hash(row, 1, 11) * 40), px = x + off + 4000, blk = Math.floor(px / 30), lx = px - blk * 30;
    const cuts = [0, 8 + Math.floor(hash(blk, row, 12) * 4), 19 + Math.floor(hash(blk, row, 13) * 4), 30]; let i = 0; while (lx >= cuts[i + 1]) i++;
    const u = lx - cuts[i], w = cuts[i + 1] - cuts[i], h = hash(blk * 3 + i, row, 14), tone = 1 + (h - 0.5) * o.tone;
    if (v === 6 || u === w - 1) return [o.joint, 0.98 + 0.08 * hash(x >> 1, y >> 1, 15)];
    if ((u === 0 || u === w - 2) && (v === 0 || v === 5)) return [o.joint, 1.06];
    const base = h > 0.94 ? o.odd || o.base : o.base;
    if (v === 0) return [base, tone * 1.08];
    if (v === 5 || u === w - 2) return [base, tone * 0.93];
    return [base, tone];
  },
};

// ------------------------------------------------------------------------------------------------ the painter
/** Build all static layers for a World. Returns { ground, light, back, spots } used by World.draw. */
const cache = new Map();       // the last few painted maps, so walking back and forth does not repaint them
export function buildTerrain(world, R) {
  const hit = cache.get(world.def); if (hit) { cache.delete(world.def); cache.set(world.def, hit); hit.motes = []; return hit; }
  const job = paintTerrain(world, R); let s; do s = job.next(); while (!s.done);
  return keep(world.def, s.value);
}
function keep(def, T) { cache.set(def, T); if (cache.size > 3) cache.delete(cache.keys().next().value); return T; }
const jobs = new Map();        // def -> { gen, quiet, done }: maps being painted right now
/** Paint a map ahead of time in short slices, so the loading screen keeps moving and nothing freezes.
 *  ready() = background mode: about 3 ms per frame, and only in frames where ready() is true (null = give up). Asking again without it hurries the same job. */
export function prepareTerrain(world, R, ready) {
  const def = world.def; if (cache.has(def)) return Promise.resolve();
  let j = jobs.get(def); if (j) { if (!ready) j.ready = null; return j.done; }
  j = { gen: paintTerrain(world, R), ready }; jobs.set(def, j);
  j.done = (async () => {
    for (;;) {
      if (cache.has(def)) break;                       // painted in one go meanwhile
      const go = j.ready ? j.ready() : true; if (go === null) break;
      if (go) { const t0 = performance.now(), ms = j.ready ? 3 : 40; let s; do s = j.gen.next(); while (!s.done && performance.now() - t0 < ms); if (s.done) { keep(def, s.value); break; } }
      await new Promise(r => setTimeout(r, j.ready ? 16 : 0));
    }
  })().finally(() => jobs.delete(def));
  return j.done;
}
/** Generator: every `yield` is a point where the painter may pause. */
function* paintTerrain(world, R) {
  const { w, h, rows, pw, ph, set } = world, N = pw * ph, C = R.chars, ind = {};
  const tile = (x, y) => (rows[Math.max(0, Math.min(h - 1, y))] || '')[Math.max(0, Math.min(w - 1, x))] || ' ';
  const has = (list, c) => !!list && list.includes(c);
  const seed = R.seed || 1;
  // ---- 1. fields: one smooth 0..1 height map per ground group, cut with noise
  const field = test => {
    const F = new Float32Array(N), S = (x, y) => (test(tile(x, y)) ? 1 : 0);
    for (let ty = -1; ty < h; ty++) for (let tx = -1; tx < w; tx++) {
      const a = S(tx, ty), b = S(tx + 1, ty), c = S(tx, ty + 1), d = S(tx + 1, ty + 1); if (!(a || b || c || d)) continue;
      const x0 = tx * TILE + 8, y0 = ty * TILE + 8, flat = a && b && c && d;
      for (let j = 0; j < TILE; j++) { const y = y0 + j; if (y < 0 || y >= ph) continue; const v = (j + 0.5) / TILE;
        for (let i = 0; i < TILE; i++) { const x = x0 + i; if (x < 0 || x >= pw) continue; const u = (i + 0.5) / TILE;
          F[y * pw + x] = flat ? 1 : (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v; } }
    }
    return F;
  };
  yield;
  const isLand = c => c !== ' ' && !has(C.pool, c) && !has(C.ledge, c) && !has(C.bridge, c) && !!set[c];
  const land = field(isLand), poolF = C.pool ? field(c => has(C.pool, c)) : null, ledgeF = C.ledge ? field(c => has(C.ledge, c)) : null;
  const pathF = C.path ? field(c => has(C.path, c)) : null, turfF = C.turf ? field(c => has(C.turf, c)) : null;
  const wetF = C.wet ? field(c => has(C.wet, c)) : null, rimeF = C.rime ? field(c => has(C.rime, c)) : null, sudsF = C.suds ? field(c => has(C.suds, c)) : null;
  yield;
  // ---- 2. class per pixel
  const cls = new Uint8Array(N), wob = R.wobble == null ? 0.2 : R.wobble;
  for (let y = 0, k = 0; y < ph; y++) { if ((y & 15) === 0) yield; for (let x = 0; x < pw; x++, k++) {
    const f = land[k]; let c;
    if (f >= 0.999) c = LAND;
    else {
      const n = (noise(x, y, 13, seed + 3) - 0.5) * wob + (noise(x, y, 5, seed + 4) - 0.5) * wob * 0.45;
      if (f + n > 0.43) c = LAND;
      else { const p = poolF ? poolF[k] : 0, l = ledgeF ? ledgeF[k] : 0, v = 1 - f - p - l; c = l > 0 && l >= p && l + 0.12 >= v ? LEDGE : p > v ? POOL : VOID; }
    }
    cls[k] = c;
  } }
  yield;
  // ---- 3. distances: `up` = px below the nearest land edge above; dIn = depth of a land pixel behind a drop or bank; dOut = distance from land
  const up = new Uint16Array(N).fill(999), sinceLedge = new Uint8Array(N).fill(255), toLedge = new Uint8Array(N).fill(255);
  for (let x = 0; x < pw; x++) {
    let a = 999, b = 255;
    for (let y = 0, k = x; y < ph; y++, k += pw) { if (cls[k] === LAND) { a = 0; if (b < 255) b++; sinceLedge[k] = b; } else { if (a < 999) a++; up[k] = a; b = cls[k] === LEDGE ? 0 : 255; } }
    let c = 255; for (let y = ph - 1, k = (ph - 1) * pw + x; y >= 0; y--, k -= pw) { if (cls[k] === LEDGE) c = 0; else if (cls[k] === LAND) { if (c < 255) c++; toLedge[k] = c; } else c = 255; }
  }
  const chamfer = src => { const D = new Uint8Array(N); for (let k = 0; k < N; k++) D[k] = src(k) ? 0 : 60;
    for (let y = 0, k = 0; y < ph; y++) for (let x = 0; x < pw; x++, k++) { let d = D[k]; if (!d) continue; if (x) d = Math.min(d, D[k - 1] + 2); if (y) { d = Math.min(d, D[k - pw] + 2); if (x) d = Math.min(d, D[k - pw - 1] + 3); if (x < pw - 1) d = Math.min(d, D[k - pw + 1] + 3); } D[k] = d; }
    for (let y = ph - 1, k = N - 1; y >= 0; y--) for (let x = pw - 1; x >= 0; x--, k--) { let d = D[k]; if (!d) continue; if (x < pw - 1) d = Math.min(d, D[k + 1] + 2); if (y < ph - 1) { d = Math.min(d, D[k + pw] + 2); if (x < pw - 1) d = Math.min(d, D[k + pw + 1] + 3); if (x) d = Math.min(d, D[k + pw - 1] + 3); } D[k] = d; }
    return D; };
  yield; const dIn = chamfer(k => cls[k] === VOID || cls[k] === POOL); yield; const dOut = chamfer(k => cls[k] === LAND); yield;
  // ---- 4. paint
  const cv = canvas(pw, ph), cx = cv.getContext('2d'), img = cx.createImageData(pw, ph), D = img.data;
  const keyRgb = {}; const K = k => (typeof k === 'string' ? keyRgb[k] || (keyRgb[k] = rgb(k)) : k);
  const spots = { foam: [], glint: [], spout: [] };
  const floor = R.floor, pat = PATTERNS[floor.pattern] || PATTERNS.slabs, F = R.face, KB = R.kerb, drop = R.drop || 24;
  const hasPath = pathF && R.path;
  const stoneOn = (gx, gy, s) => { const X = Math.min(pw - 1, gx * s + (s >> 1)), Y = Math.min(ph - 1, gy * s + (s >> 1)); return pathF[Y * pw + X] + (hash(gx, gy, 31) - 0.5) * 0.55 > 0.42; };
  const face = (x, y, dy, tall, o) => {           // masonry of a drop: level courses, cut by the wandering edge above
    const course = Math.floor(y / o.course), v = y - course * o.course, off = (course & 1) * 7 + Math.floor(hash(course, 3, 41) * 5), u = (x + off) % 14, t = dy / tall;
    let c, m = 1 + (hash(Math.floor((x + off) / 14), course, 42) - 0.5) * 0.14;
    if (dy <= 1) return [o.shade, 0.9]; if (dy === 2) return [o.light, 1.05 * m];
    if (v === o.course - 1 || u === 13) c = o.shade; else if (v === 0) c = o.light; else c = o.mid;
    if (hash(x >> 1, 7, 43) < 0.12 && dy < tall * (0.4 + hash(x >> 1, 8, 44) * 0.6)) m *= 0.86;               // water stains
    return [c, m * (1 - t * 0.42)];
  };
  const bw = (pw >> 2) + 2, bigN = new Float32Array(bw * ((ph >> 2) + 2)); for (let j = 0, k = 0; j < (ph >> 2) + 2; j++) for (let i = 0; i < bw; i++, k++) bigN[k] = noise(i * 4, j * 4, 74, seed + 9) * 0.65 + noise(i * 4, j * 4, 27, seed + 10) * 0.35;
  const tallN = new Uint8Array(N); for (let k = N - pw - 1; k >= 0; k--) if (cls[k] === LEDGE) tallN[k] = Math.min(90, cls[k + pw] === LEDGE ? tallN[k + pw] + 1 : 1);
  for (let y = 0, k = 0; y < ph; y++) { if ((y & 7) === 0) yield; for (let x = 0; x < pw; x++, k++) {
    const c = cls[k], i = k * 4; let col = null, m = 1, a = 255;
    if (c === LAND) {
      const ch = tile(x >> 4, y >> 4), big = bigN[(y >> 2) * bw + (x >> 2)], dith = BAYER[(x & 3) + (y & 3) * 4];
      const patch = Math.floor((big - 0.5) * 9 + dith) / 9;                        // broad light and dark areas in dithered steps
      m = 1 + patch * (R.drift || 0.34);
      let r = pat(x, y, floor), wet = 0; col = K(r[0]); m *= r[1];
      if (patch > 0.1 && floor.warm) col = mix(col, K(floor.warm), 0.16); else if (patch < -0.1 && floor.cool) col = mix(col, K(floor.cool), 0.18);
      let covered = false;
      if (has(C.stairs, ch)) { const T = R.steps, sy = y & 7, sx = x + (y >> 3) * 5, jt = sx % 17 === 0; covered = true;       // broad worn steps between stone cheeks
        const ck = !has(C.stairs, tile((x - 5) >> 4, y >> 4)) ? (x & 15) : !has(C.stairs, tile((x + 5) >> 4, y >> 4)) ? 15 - (x & 15) : 9;
        if (ck < 5) { col = K(ck === 0 || ck === 4 ? T.dark : (y % 12) === 11 ? T.dark : ck === 1 ? T.light : T.tread); m = (x & 15) > 8 && ck > 1 ? 0.86 : 1; }
        else { col = K(sy === 0 ? T.light : sy >= 6 ? T.riser : jt ? T.dark : T.tread); m = (sy === 7 ? 0.8 : sy === 1 ? 1.06 : sy === 5 ? 0.94 : 1) * (1 + (hash(Math.floor(sx / 17), y >> 3, 65) - 0.5) * 0.14); if (sy < 6 && sy > 0 && noise(x, y, 9, 66) > 0.72 && T.wear) col = K(T.wear); } }
      else {
        if (hasPath && pathF[k] > 0.02) { const s = R.path.stone, gx = Math.floor(x / s), gy = Math.floor(y / s), u = x - gx * s, v = y - gy * s;
          if (R.path.pattern) {                                     // large paving with a worn, wandering rim instead of single mosaic stones
            const f = pathF[k] + (noise(x, y, 12, seed + 24) - 0.5) * 0.5, e = pathF[Math.min(N - 1, k + pw)] + (noise(x, y + 1, 12, seed + 24) - 0.5) * 0.5;
            if (f > 0.5) { covered = true; r = PATTERNS[R.path.pattern](x + 7, y + 5, R.path); col = mix(K(r[0]), K(floor.base), f < 0.62 && r[0] !== R.path.joint ? 0.5 : 0); m = r[1] * (1 + patch * 0.2); if (e <= 0.5) { col = K(R.path.joint); m = 0.9; } } else if (f > 0.46) { m *= 0.86; } }
          else if (stoneOn(gx, gy, s)) { const pale = (gx + gy) & 1, t = 1 + (hash(gx, gy, 32) - 0.5) * 0.16; covered = true;
            if (u === s - 1 || v === s - 1) { col = K(R.path.joint); m = 1; }
            else { const P = R.path, dia = Math.abs(u - (s >> 1) + 0.5 | 0) + Math.abs(v - (s >> 1) + 0.5 | 0); col = K(pale ? P.a : P.b); m = t * (v === 0 || u === 0 ? 1.07 : v === s - 2 ? 0.93 : 1);
              if (P.mark && dia === 0 && hash(gx, gy, 33) < 0.8) { col = K(pale ? P.mark : P.a); m = 1; }
              if (hash(gx, gy, 34) < 0.05 && u + v < 2) { col = K(P.joint); m = 1; } } }
          else if (stoneOn(gx, gy - 1, s) && v === 0) { col = K(R.path.joint); m = 0.95; } }
        if (turfF && turfF[k] > 0.05) { const T = R.turf, blade = Math.floor(hash(x, 0, 51) * 4), f = turfF[Math.min(N - 1, k + blade * -pw + (blade * -pw + k < 0 ? blade * pw : 0))], n = (noise(x, y, 9, seed + 12) - 0.5) * 0.42;
          if (f + n > 0.5) { covered = true; const s = noise(x, y, 15, seed + 13), g = hash(x, y >> 1, 52); col = K(s > 0.62 ? T.light : s < 0.34 ? T.dark : T.mid); m = 1 + patch * 0.25;
            if (g < 0.07) col = K(T.light); else if (g > 0.95) col = K(T.dark); if (f + n < 0.56) { col = K(T.dark); } }
          else if (f + n > 0.42) { m *= 0.82; } }
        if (rimeF && rimeF[k] > 0.05) { const f = rimeF[k] + (noise(x, y, 7, seed + 14) - 0.5) * 0.7 + (noise(x, y, 3, seed + 15) - 0.5) * 0.25;
          if (f > 0.62) { col = f < 0.7 ? K('f') : (r[0] === floor.joint && hash(x, y, 55) < 0.7) ? mix(K('f'), K('F'), 0.35) : K('F'); m = 0.99 + (hash(x >> 2, y >> 2, 56) - 0.5) * 0.04; covered = true; if (hash(x, y, 57) < 0.012) col = K('6'); }
          else if (f > 0.5) { col = mix(col, K('f'), 0.45); } }
        if (wetF && wetF[k] > 0.05) { const f = wetF[k] + (noise(x, y, 11, seed + 16) - 0.5) * 0.5; wet = f;
          if (f > 0.56) { const e = f - 0.56; covered = true; const above = wetF[Math.max(0, k - pw * 2)] + (noise(x, y - 2, 11, seed + 16) - 0.5) * 0.5 <= 0.56;
            col = above ? mix(col, K(R.wet.deep), 0.75) : e < 0.05 ? mix(col, K(R.wet.edge), 0.65) : mix(K(R.wet.mid), K(R.wet.deep), 0.25 + noise(x, y, 19, seed + 17) * 0.35); m = 1;
            if (!above && ((x + y * 3 + 40) % 23 < 4) && y % 5 === 1 && e > 0.1) col = K(R.wet.edge); if (e > 0.18 && hash(x, y, 58) < 0.012) spots.glint.push({ x, y, wet: 1 }); }
          else if (f > 0.44) m *= 0.86; }
      }
      // kerb along drops and banks
      const d = dIn[k];
      if (d <= 10 && !has(C.stairs, ch)) {
        const L = x ? cls[k - 1] : LAND, U = y ? cls[k - pw] : LAND, vert = Math.abs(dIn[Math.min(N - 1, k + 1)] - dIn[Math.max(0, k - 1)]) > Math.abs(dIn[Math.min(N - 1, k + pw)] - dIn[Math.max(0, k - pw)]);
        const s = vert ? y : x, blk = Math.floor((s + hash(vert ? x >> 5 : y >> 5, 2, 61) * 9) / 11), jo = Math.floor((s + 1 + hash(vert ? x >> 5 : y >> 5, 2, 61) * 9) / 11) !== blk, t = 1 + (hash(blk, vert ? 1 : 2, 62) - 0.5) * 0.2;
        if (d <= 8) { const outer = d <= 2;
          if (outer && (U === VOID || U === POOL || L === VOID)) { col = K(KB.outline); m = 1; }
          else if (outer) { col = K(KB.light); m = t; }
          else if (jo) { col = K(KB.dark); m = 1; }
          else { col = K(d <= 4 ? KB.light : KB.mid); m = t * (d <= 4 ? 0.97 : 1); }
          if (R.kerbRime && noise(x, y, 17, seed + 18) > 0.56 && d >= 3) { col = K(d <= 5 ? 'F' : 'f'); m = 1; } }
        else { col = mix(col, K(KB.dark), 0.55); }
      }
      const tl = toLedge[k];
      if (tl <= 4 && !has(C.stairs, ch)) { const jo = (x + (y >> 6)) % 13 === 0; col = K(tl === 1 ? KB.light : tl === 4 ? KB.dark : jo ? KB.dark : KB.mid); m = 1 + (hash(Math.floor(x / 13), 3, 63) - 0.5) * 0.16; if (R.kerbRime && tl < 4 && noise(x, y, 17, seed + 18) > 0.56) { col = K('F'); m = 1; } }
      const sl = sinceLedge[k]; if (sl <= 5 && !has(C.stairs, ch)) m *= sl <= 2 ? 0.66 : sl <= 4 ? 0.8 : 0.9;
      // soft bank of suds or snow standing on the floor
      if (sudsF && sudsF[k] > 0.02) { const puff = Math.max(0, Math.sin(x * 0.52 + noise(x, y, 11, 71) * 5) * Math.sin(y * 0.6 + noise(x, y, 9, 72) * 5)) * 0.24, f = sudsF[k] + puff + (noise(x, y, 6, 73) - 0.5) * 0.2, fb = y + 3 < ph ? sudsF[k + pw * 3] + puff : f, ft = y > 2 ? sudsF[k - pw * 2] + puff : f;
        if (f > 0.5) { const big2 = noise(x, y, 8, 74); col = K(fb < 0.5 ? (big2 > 0.5 ? 'f' : '4') : ft < 0.52 ? '6' : big2 > 0.72 ? '5' : big2 < 0.2 ? 'F' : '6'); m = 1; if (hash(x, y, 75) < 0.01) spots.glint.push({ x, y, suds: 1 }); }
        else if (f > 0.4) m *= 0.8; }
    } else {
      const u = up[k];
      if (c === LEDGE) { const tall = u + tallN[k]; if (u >= 900) { col = K(F.shade); m = 0.7; } else { const r = face(x, y, u, Math.max(18, tall), F); col = K(r[0]); m = r[1]; if (cls[Math.min(N - 1, k + pw)] === LAND) m *= 0.7; if (F.moss && tall - u < 7 && noise(x, u, 6, 76) > 0.55) { col = K(F.moss); m = 0.8; } if (R.kerbRime && u > 1 && u < 2 + hash(x, 5, 77) * 7 && hash(x >> 1, 6, 77) < 0.3) { col = K(u < 4 ? 'F' : 'f'); m = 1; } } }
      else if (c === POOL) {
        const q = R.pool, bank = q.bank || 7;
        if (u <= bank) { const r = face(x, y, u, bank * 1.6, F); col = K(r[0]); m = r[1] * 0.92; }
        else { const o = dOut[k] / 2, n = noise(x, y, 23, seed + 20); col = mix(K(q.mid), K(q.deep), Math.min(1, Math.max(0, (o - 4) / 16 + (n - 0.5) * 0.7)));
          col = mix(col, K(q.deep), u < bank + 5 ? 0.5 : 0); if (o < 1.6 && u > bank + 2) col = K(q.edge); else if (o < 3.2 && noise(x, y, 6, 21) > 0.5) col = mix(col, K(q.edge), 0.5);
          if (u === bank + 1) col = K(noise(x, y, 6, 22) > 0.45 ? q.edge : q.mid); const sw = (x + Math.round(Math.sin(y * 0.4) * 5) + y * 7) % 37; if (sw < 7 && y % 6 === 0) col = mix(col, K(q.edge), 0.28);
          if (hash(x, y, 23) < 0.008) spots.glint.push({ x, y }); }
      } else {                                     // open: wall face, waterline, then see-through to the backdrop
        const wl = drop + Math.round((noise(x, 9, 17, seed + 21) - 0.5) * 3);
        if (u <= wl) { const r = face(x, y, u, drop, F); col = K(r[0]); m = r[1]; const lowr = wl - u; if (lowr < 6 && F.moss && noise(x, u, 5, 78) > 0.42) { col = K(F.moss); m = 0.62; } if (lowr < 2) { col = K(F.shade); m = 0.7; } if (R.kerbRime && u > 1 && u < 2 + hash(x, 5, 77) * 8 && hash(x >> 1, 6, 77) < 0.3) { col = K(u < 5 ? 'F' : 'f'); m = 1; } }
        else if (u <= wl + 2 && noise(x, y, 5, 79) > 0.3) { col = K(R.sea.foam); m = 1; a = 235; if (x % 5 === 0) spots.foam.push({ x, y }); }
        else if (u <= wl + 13) { col = K(R.sea.deep); m = 0.7; a = BAYER[(x & 3) + (y & 3) * 4] < 1 - (u - wl) / 14 ? 150 : 60; }
        else { const o = dOut[k]; if (o <= 2) { col = K(KB.outline); m = 1; } else if (o <= 8) { col = K(R.sea.deep); m = 0.6; a = 130 - o * 8; } else if (o <= 11 && noise(x, y, 6, 80) > 0.58) { col = K(R.sea.foam); a = 120; } }
      }
    }
    if (col) { D[i] = Math.min(255, col[0] * m); D[i + 1] = Math.min(255, col[1] * m); D[i + 2] = Math.min(255, col[2] * m); D[i + 3] = a; }
  } }
  cx.putImageData(img, 0, 0); yield;
  // ---- 5. bridges, decals, spouts
  scatterDecals(cx, world, R, { tile, stairs: C.stairs || '', cls, dIn, up, toLedge, sinceLedge, pathF, turfF, wetF, rimeF, sudsF, spots, drop });
  yield; if (C.bridge) paintBridges(cx, world, C, R, tile, has, K);
  yield;
  if (R.light) bakeLight(cv, paintLight(world, R), rgb0(R.light.ambient), rgb0(R.light.warm), R.light.glow);
  yield; const back = yield* paintBackdrop(world, R);
  return { ground: cv, lit: !!R.light, back, spots, R, motes: [], drop };
}

function paintBridges(cx, world, C, R, tile, has, K) {
  const { w, h, set } = world, B = R.bridge, isB = (x, y) => x >= 0 && y >= 0 && x < w && y < h && has(C.bridge, tile(x, y));
  const run = (x, y, dx, dy) => { let n = 1; for (let i = 1; isB(x + dx * i, y + dy * i); i++) n++; for (let i = 1; isB(x - dx * i, y - dy * i); i++) n++; return n; };
  const solid = (x, y) => tile(x, y) !== ' ' && !has(C.pool, tile(x, y)) && !has(C.ledge, tile(x, y));
  const cells = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (isB(x, y)) cells.push([x, y]);
  // a bridge runs toward the ends that touch land
  const axis = (x, y) => { let l = x, r = x, u = y, d = y; while (isB(l - 1, y)) l--; while (isB(r + 1, y)) r++; while (isB(x, u - 1)) u--; while (isB(x, d + 1)) d++;
    const hz = (solid(l - 1, y) ? 1 : 0) + (solid(r + 1, y) ? 1 : 0), vt = (solid(x, u - 1) ? 1 : 0) + (solid(x, d + 1) ? 1 : 0); return hz === vt ? run(x, y, 1, 0) >= run(x, y, 0, 1) : hz > vt; };
  const put = (x, y, w2, h2, k, a = 1) => { cx.fillStyle = css(K(k), a); cx.fillRect(x, y, w2, h2); };
  for (const [x, y] of cells) { const px = x * TILE, py = y * TILE; if (!isB(x, y + 1)) { put(px, py + 16, 16, 9, B.shadow, 0.45); if (axis(x, y)) { put(px, py + 16, 16, 3, B.dark); put(px, py + 16, 16, 1, B.outline); if ((x & 1) === 0) { put(px + 5, py + 17, 5, 13, B.outline); put(px + 6, py + 17, 3, 12, B.dark); put(px + 6, py + 17, 1, 12, B.mid); put(px + 3, py + 29, 9, 1, R.sea.foam, 0.8); } } } if (!isB(x + 1, y) && !solid(x + 1, y)) put(px + 16, py + 4, 5, 14, B.shadow, 0.35); }
  for (const [x, y] of cells) { const px = x * TILE, py = y * TILE, hz = axis(x, y);
    const ext = 5, x0 = hz && !isB(x - 1, y) && solid(x - 1, y) ? -ext : 0, x1 = hz && !isB(x + 1, y) && solid(x + 1, y) ? 16 + ext : 16, y0 = !hz && !isB(x, y - 1) && solid(x, y - 1) ? -ext : 0, y1 = !hz && !isB(x, y + 1) && solid(x, y + 1) ? 16 + ext : 16;
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { const X = px + i, Y = py + j, s = hz ? X : Y, t = hz ? Y : X, bd = Math.floor(s / 5), v = s - bd * 5, hsh = hash(bd, hz ? y >> 2 : x >> 2, 91), hs2 = hash(bd, Math.floor(t / 16), 92);
      let k = v === 4 ? B.outline : v === 0 ? B.light : B.mid, m = 1 + (hsh - 0.5) * 0.24;
      if (v === 3 && hash(t >> 1, bd, 93) < 0.3) k = B.dark; if (hs2 < 0.05 && v < 4) k = B.dark; if (B.rime && noise(X, Y, 15, 95) > 0.7 && hash(t >> 1, bd, 94) < 0.8 && v < 3) { k = B.rime; m = 1; }
      const e0 = hz ? !isB(x, y - 1) && j < 2 : !isB(x - 1, y) && i < 2, e1 = hz ? !isB(x, y + 1) && j > 13 : !isB(x + 1, y) && i > 13; if (e0 || e1) { k = (hz ? j === 0 || j === 15 : i === 0 || i === 15) ? B.outline : B.light; m = e1 ? 0.85 : 1; }
      if ((hz && ((i === x0 && x0 < 0) || (i === x1 - 1 && x1 > 16))) || (!hz && ((j === y0 && y0 < 0) || (j === y1 - 1 && y1 > 16)))) k = B.outline;
      const c = K(k); cx.fillStyle = css([c[0] * m, c[1] * m, c[2] * m]); cx.fillRect(X, Y, 1, 1); } }
}

function scatterDecals(cx, world, R, f) {
  const { pw, ph } = world, spr = (g, x, y) => cx.drawImage(bake(g), Math.round(x), Math.round(y));
  const DC = R.decals || [], S = 11;
  if (DC.length) for (let gy = 1; gy < ph / S - 1; gy++) for (let gx = 1; gx < pw / S - 1; gx++) {
    const r = hash(gx, gy, 101); if (r > (R.decalDensity || 0.2)) continue;
    const d = DC[Math.floor(hash(gx, gy, 102) * DC.length)], x = Math.round(gx * S + hash(gx, gy, 103) * 7), y = Math.round(gy * S + hash(gx, gy, 104) * 7), gw = d.grid[0].length, gh = d.grid.length;
    let ok = true; for (const [ox, oy] of [[0, 0], [gw, 0], [0, gh], [gw, gh]]) { const k = (y + oy) * pw + x + ox; if (f.cls[k] !== LAND || f.stairs.includes(f.tile((x + ox) >> 4, (y + oy) >> 4)) || f.dIn[k] < 12 || f.toLedge[k] < 7 || (f.sudsF && f.sudsF[k] > 0.2)) ok = false;
      const p = f.pathF && f.pathF[k] > 0.25, t = f.turfF && f.turfF[k] > 0.3, w = f.wetF && f.wetF[k] > 0.2; if (w || (d.on === 'turf' ? !(f.turfF && f.turfF[k] > 0.85) : t) || (p && d.on !== 'any')) ok = false; }
    if (ok && d.edge && f.dIn[y * pw + x] > d.edge * 2 && f.sinceLedge[y * pw + x] > d.edge) ok = false;
    if (ok) spr(d.grid, x, y);
  }
  // along the foot of the drop: rocks and weed standing in the water, now and then a drain that spills
  const SD = R.shore || [];
  for (let x = 6; x < pw - 14; x++) { let y = -1; if (x % 9) continue;
    for (let yy = 2; yy < ph - 20; yy++) { if (f.cls[yy * pw + x] === LAND && f.cls[(yy + 1) * pw + x] === VOID) { y = yy; const w = f.drop; let clear = true; for (let q = 1; q < w + 8; q++) if (f.tile(x >> 4, (y + q) >> 4) !== ' ' && q > 9 || f.tile((x + 12) >> 4, (y + q) >> 4) !== ' ' && q > 9 || f.cls[(y + q) * pw + x] !== VOID || f.cls[(y + q) * pw + x + 10] !== VOID) { clear = false; break; }
      if (!clear) continue; const r = hash(x, yy, 111);
      if (SD.length && r < 0.42) { const g = SD[Math.floor(hash(x, yy, 112) * SD.length)]; spr(g, x + hash(x, yy, 113) * 5, y + w + 5 - g.length); }
      else if (R.spout && r > 0.955) { spr(R.spout, x, y + 5); f.spots.spout.push({ x: x + (R.spout[0].length >> 1) - 2, y: y + 5 + R.spout.length - 4, h: w - R.spout.length - 1 }); } } } }
}

/** Dusk layer: multiply colour over the scene, opened up around every lamp in stepped, dithered rings. */
function paintLight(world, R) {
  const L = R.light, { pw, ph } = world, S = 2, c = { width: Math.ceil(pw / S), height: Math.ceil(ph / S) };
  const src = []; for (const p of world.props) { const l = L.props[p.t]; if (l) src.push([p.x + l[0], p.y + l[1], l[2]]); } for (const w of (world.def.waylamps || [])) src.push([w.x * TILE + 8, w.y * TILE + 8, 74]);
  for (const s of (world.def.strings || [])) if (s.kind === 'lamps') { const n = Math.max(1, Math.round(Math.abs(s.x1 - s.x0) / 3)); for (let i = 0; i <= n; i++) src.push([(s.x0 + (s.x1 - s.x0) * i / n) * TILE, (s.y0 + (s.y1 - s.y0) * i / n) * TILE + 26, 40]); }
  const G = new Float32Array(c.width * c.height);
  for (const [sx, sy, r] of src) for (let j = Math.max(0, Math.floor((sy - r) / S)); j <= Math.min(c.height - 1, (sy + r) / S); j++) for (let i = Math.max(0, Math.floor((sx - r) / S)); i <= Math.min(c.width - 1, (sx + r) / S); i++) { const d = Math.hypot(i * S - sx, (j * S - sy) * 1.25) / r; if (d < 1) G[j * c.width + i] += (1 - d) * (1 - d) * 1.5 + (1 - d) * 0.25; }
  for (let k = 0; k < G.length; k++) { const i = k % c.width, j = (k / c.width) | 0; G[k] = Math.min(1, Math.floor(Math.min(1, G[k]) * 7 + BAYER[(i & 3) + (j & 3) * 4]) / 7); }
  return { G, w: c.width, S };
}
/** Dusk and lamplight go straight into the ground picture: no per-frame cost, and actors keep their full colour. */
function bakeLight(cv, L, A, W2, add = [60, 28, 2]) {
  const x = cv.getContext('2d'), im = x.getImageData(0, 0, cv.width, cv.height), D = im.data, w = cv.width;
  for (let k = 0, i = 0; k < D.length; k += 4, i++) { if (!D[k + 3]) continue; const g = L.G[((i / w | 0) >> 1) * L.w + ((i % w) >> 1)]; for (let c = 0; c < 3; c++) D[k + c] = Math.min(255, D[k + c] * (A[c] + (W2[c] - A[c]) * g) / 255 + add[c] * g); }
  x.putImageData(im, 0, 0);
}
const rgb0 = h => hexRgb(h);

// ------------------------------------------------------------------------------------------------ backdrop: tide, lower roofs, far lamps
export const PAR = 0.72;       // backdrop scroll speed relative to the ground
function* paintBackdrop(world, R) {
  const B = R.sea, bw = Math.ceil(VMAX + Math.max(0, world.pw - VMAX) * PAR) + 8, bh = Math.ceil(H + Math.max(0, world.ph - H) * PAR) + 8, cv = canvas(bw, bh), x = cv.getContext('2d'), im = x.createImageData(bw, bh), D = im.data, sd = (R.seed || 1) * 7;
  const top = rgb(B.top), mid = rgb(B.mid), deep = rgb(B.deep), hi = rgb(B.glint);
  for (let j = 0, k = 0; j < bh; j++) { if ((j & 15) === 0) yield; for (let i = 0; i < bw; i++, k += 4) {
    const n = noise(i, j * 1.9, 60, sd) * 0.65 + noise(i, j * 2.4, 21, sd + 1) * 0.35, v = Math.floor((n * 1.25 - 0.12) * 5 + BAYER[(i & 3) + (j & 3) * 4]) / 5; let c = v > 0.5 ? mix(mid, top, Math.min(1, (v - 0.5) * 2)) : mix(deep, mid, Math.max(0, v * 2));
    const arc = (i + Math.round(Math.sin(i * 0.21 + (j >> 3)) * 1.6) + (j >> 3) * 29) % 46; if ((j + Math.round(Math.sin(i * 0.28) * 1.2)) % 8 === 0 && arc < 9 && n > 0.45) c = mix(c, hi, 0.3);
    D[k] = c[0]; D[k + 1] = c[1]; D[k + 2] = c[2]; D[k + 3] = 255; } }
  x.putImageData(im, 0, 0);
  const lamps = [], glint = []; for (let i = 0; i < bw * bh / 700; i++) glint.push([Math.floor(hash(i, 1, sd) * bw), Math.floor(hash(i, 2, sd) * bh), hash(i, 3, sd) * 6.28]);
  const r = (a, b, w, h, k, al = 1) => { x.fillStyle = css(typeof k === 'string' ? rgb(k) : k, al); x.fillRect(Math.round(a), Math.round(b), w, h); };
  const V = B.roofs || {}, tint = (k, t = B.haze || 0.35) => mix(rgb(k), mid, t);
  const house = (hx, hy, hw, hh, s) => {        // a small roof seen from above and in front, dimmed by distance
    const wall = tint(V.wall), wd = tint(V.wallDark), roof = tint(V.colors[Math.floor(hash(s, 1, 201) * V.colors.length)]), rl = mix(roof, tint(V.edge), 0.45), rd = mix(roof, deep, 0.45), rh = Math.round(hw * 0.42) + 3, out = tint(V.outline, 0.15);
    r(hx - 1, hy - hh - rh - 1, hw + 2, hh + rh + 2, out); r(hx, hy - hh, hw, hh, wall); r(hx, hy - hh, hw, 2, wd); r(hx + hw - 3, hy - hh, 3, hh, wd);
    for (let j = 0; j < rh; j++) { const inx = j < 3 ? 3 - j : 0; r(hx - 2 + inx, hy - hh - rh + j, hw + 4 - inx * 2, 1, j === 0 ? rl : j % 4 === 3 ? rd : roof); } r(hx - 2, hy - hh, hw + 4, 1, rd); r(hx - 1, hy - hh - rh + 1, 2, rh - 2, rl);
    const nw = Math.max(1, Math.floor((hw - 4) / 8)); for (let i = 0; i < nw; i++) { const on = hash(s, i, 202) < 0.62, wx = hx + 4 + i * 8, wy = hy - hh + 4; r(wx - 1, wy - 1, 5, 6, wd); r(wx, wy, 3, 4, on ? 'o' : tint('2')); if (on) { r(wx, wy, 3, 2, 'Y'); lamps.push([wx + 1, wy + 2, 9, hash(s, i, 203) * 6]); } }
    if (hash(s, 5, 204) < 0.6) { const cx2 = hx + 3 + Math.floor(hash(s, 6, 205) * (hw - 9)); r(cx2 - 1, hy - hh - rh - 6, 6, 8, out); r(cx2, hy - hh - rh - 5, 4, 7, wd); r(cx2, hy - hh - rh - 5, 4, 1, rl); }
  };
  const quay = (qx, qy, qw, qh, s) => { const st = tint(V.stone), sl = mix(st, tint(V.edge), 0.3), sd2 = mix(st, deep, 0.5); r(qx - 2, qy + qh + 9, qw + 4, 3, deep, 0.6); r(qx - 1, qy, qw + 2, qh + 9, tint(V.outline, 0.15)); r(qx, qy + 1, qw, qh, st); r(qx + 1, qy + 1, qw - 2, 1, sl); r(qx, qy + qh, qw, 1, sl); r(qx, qy + qh + 1, qw, 7, sd2); for (let i = 3; i < qw; i += 9) r(qx + i, qy + qh + 2, 1, 5, deep, 0.5); r(qx - 2, qy + qh + 8, qw + 4, 1, B.foam, 0.55); };
  if (V.colors) { const GX = 118, GY = 84; for (let gy = 0; gy * GY < bh + GY; gy++) for (let gx = 0; gx * GX < bw + GX; gx++) {
    const s = gx * 57 + gy * 131, q = hash(gx, gy, 211); if (q < 0.16) continue; const qw = 46 + Math.floor(hash(gx, gy, 212) * 40), qx = Math.round((gx - 0.3) * GX + ((gy & 1) * GX) / 2 + hash(gx, gy, 213) * 26), qy = Math.round((gy - 0.1) * GY + hash(gx, gy, 214) * 30);
    quay(qx, qy, qw, 14, s); let hx = qx + 3; while (hx < qx + qw - 16) { const hw = 16 + Math.floor(hash(hx, s, 215) * 3) * 6; if (hx + hw > qx + qw - 1) break; house(hx, qy + 9 + Math.floor(hash(hx, s, 216) * 4), hw, 9 + Math.floor(hash(hx, s, 217) * 5), hx + s); hx += hw + 4 + Math.floor(hash(hx, s, 218) * 5); }
    if (hash(s, 1, 219) < 0.75) { const lx = qx + qw - 5, ly = qy + 14; r(lx, ly - 15, 1, 16, tint('0', 0.1)); r(lx - 1, ly - 18, 3, 4, 'Y'); r(lx, ly - 17, 1, 1, '6'); lamps.push([lx, ly - 16, 15, hash(s, 2, 220) * 6]); }
    if (hash(s, 3, 221) < 0.7) { const bx = qx + qw + 12, by = qy + 26; r(bx - 1, by, 17, 5, tint('0', 0.2)); r(bx, by, 15, 2, tint('M')); r(bx + 2, by + 2, 11, 2, tint('w')); r(bx + 5, by - 9, 1, 10, tint('n')); r(bx + 6, by - 7, 6, 5, tint(V.sail || 'r')); r(bx + 13, by - 3, 2, 3, 'Y'); lamps.push([bx + 14, by - 2, 10, hash(s, 4, 222) * 6]); r(bx - 3, by + 5, 21, 1, B.foam, 0.4); } } }
  if (R.light) { x.globalCompositeOperation = 'multiply'; x.fillStyle = R.light.ambient; x.fillRect(0, 0, bw, bh); x.globalCompositeOperation = 'source-over'; }
  return { cv, lamps, glint, w: bw, h: bh };
}

// ------------------------------------------------------------------------------------------------ per-frame drawing
const glows = {};
function glow(r, key) { const id = key + r; if (glows[id]) return glows[id]; const c = canvas(r * 2 + 1, r * 2 + 1), x = c.getContext('2d'), im = x.createImageData(c.width, c.height), C = rgb(key);
  for (let j = 0, k = 0; j < c.height; j++) for (let i = 0; i < c.width; i++, k += 4) { const d = Math.hypot(i - r, j - r) / r; let a = Math.max(0, 1 - d); a = Math.floor(a * a * 5 + BAYER[(i & 3) + (j & 3) * 4] * 0.9) / 5; im.data[k] = C[0]; im.data[k + 1] = C[1]; im.data[k + 2] = C[2]; im.data[k + 3] = Math.min(1, a) * 150; }
  x.putImageData(im, 0, 0); return (glows[id] = c); }
let mistCv = null;
function mist() { if (mistCv) return mistCv; const w = 512, h = 96, c = canvas(w, h), x = c.getContext('2d'), im = x.createImageData(w, h);
  for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k += 4) { const u = i / w, a = noise(i, j * 3, 64, 301) * (1 - u) + noise(i - w, j * 3, 64, 301) * u, b = noise(i, j * 3, 24, 302) * (1 - u) + noise(i - w, j * 3, 24, 302) * u, e = Math.sin(j / h * Math.PI), v = Math.max(0, (a * 0.7 + b * 0.3 - 0.42) * 2.4 * e); im.data[k] = 220; im.data[k + 1] = 236; im.data[k + 2] = 244; im.data[k + 3] = Math.floor(v * 4 + BAYER[(i & 3) + (j & 3) * 4]) / 4 * 80; }
  x.putImageData(im, 0, 0); return (mistCv = c); }

/** Backdrop, moving water, mist and the ground itself. Call first in World.draw. */
export function drawTerrain(ctx, T, cx, cy, time) {
  const B = T.back, S = T.R.sea, ox = Math.round(cx * PAR), oy = Math.round(cy * PAR); ctx.fillStyle = css(rgb(S.deep)); ctx.fillRect(0, 0, W, H); ctx.drawImage(B.cv, -ox, -oy);
  ctx.fillStyle = css(rgb(S.glint)); for (const g of B.glint) { const x = g[0] - ox, y = g[1] - oy; if (x < -6 || y < 0 || x > W || y > H) continue; const p = Math.sin(time / 700 + g[2]); if (p > 0.45) { const w = p > 0.8 ? 5 : 3; ctx.globalAlpha = p > 0.8 ? 0.55 : 0.32; ctx.fillRect(x - (w >> 1) + Math.round(time / 260 + g[2]) % 4, y, w, 1); } } ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'lighter'; for (const l of B.lamps) { const x = l[0] - ox, y = l[1] - oy; if (x < -20 || y < -20 || x > W + 20 || y > H + 20) continue; const m = glow(l[2], 'o'); ctx.globalAlpha = 0.5 + 0.14 * Math.sin(time / 420 + l[3]); ctx.drawImage(m, x - l[2], y - l[2]); } ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const m = mist(); for (let i = 0; i < 4; i++) { const y = ((i * 131 - cy * (0.82 + i * 0.05)) % (H + 200) + (H + 200) * 2) % (H + 200) - 98, x = -((time / (38 + i * 13) + cx * (0.8 + i * 0.06) + i * 170) % 512); ctx.drawImage(m, Math.round(x), Math.round(y)); ctx.drawImage(m, Math.round(x) + 512, Math.round(y)); }
  // where the camera sits inside the map only that window is copied
  const sx = Math.max(0, cx), sy = Math.max(0, cy), sw = Math.min(T.ground.width - sx, W + Math.min(0, cx)), sh = Math.min(T.ground.height - sy, H + Math.min(0, cy)); if (sw > 0 && sh > 0) ctx.drawImage(T.ground, sx, sy, sw, sh, sx - cx, sy - cy, sw, sh);
  const sp = T.spots; ctx.fillStyle = css(rgb(S.foam));
  for (const f of sp.foam) { const x = f.x - cx, y = f.y - cy; if (x < -4 || y < -4 || x > W || y > H) continue; const p = Math.sin(time / 480 + f.x * 0.13); ctx.globalAlpha = 0.45 + p * 0.3; ctx.fillRect(x - 1, y + (p > 0.2 ? 2 : 1), p > 0 ? 4 : 2, 1); }
  for (const f of sp.glint) { const x = f.x - cx, y = f.y - cy; if (x < -4 || y < -4 || x > W || y > H) continue; const p = Math.sin(time / 520 + f.x * 1.7 + f.y); if (p > 0.55) { ctx.globalAlpha = p > 0.85 ? 0.95 : 0.55; if (f.wet || f.suds) ctx.fillRect(x, y, f.suds ? 1 : 2, 1); else ctx.fillRect(x - (p > 0.85 ? 2 : 1), y, p > 0.85 ? 5 : 3, 1); } }
  ctx.globalAlpha = 1;
  for (const s of sp.spout) { const x = s.x - cx, y = s.y - cy; if (x < -8 || y < -40 || x > W || y > H) continue; ctx.fillStyle = css(rgb(S.top)); ctx.fillRect(x, y, 4, s.h); ctx.fillStyle = css(rgb(S.foam)); for (let j = 0; j < s.h; j++) if ((j - Math.floor(time / 45) + s.x * 3 + 6000) % 7 < 3) ctx.fillRect(x + 1 + ((j >> 2) & 1), y + j, 1, 1); const k = Math.floor(time / 130) % 3; ctx.fillRect(x - 2 - k, y + s.h, 8 + k * 2, 1); ctx.fillRect(x - 1, y + s.h - 1, 6, 1); ctx.globalAlpha = 0.5; ctx.fillRect(x - 4 - k, y + s.h + 2, 12 + k * 2, 1); ctx.globalAlpha = 1; }
}

/** Additive lamp cores and drifting lantern sparks. Call after actors, before numbers. */
export function drawLight(ctx, T, world, pl, cx, cy, time) {
  if (!T.lit) return; const P = T.R.light.props; ctx.globalCompositeOperation = 'lighter';
  const put = (x, y, r, a) => { if (x < -r || y < -r || x > W + r || y > H + r) return; ctx.globalAlpha = a; ctx.drawImage(glow(r, 'o'), Math.round(x) - r, Math.round(y) - r); };
  for (const p of world.props) { const l = P[p.t]; if (!l) continue; put(p.x + l[0] - cx, p.y + l[1] - cy, l[3] || 18, 0.42 + 0.07 * Math.sin(time / 170 + p.x)); if (Math.random() < 0.006 && T.motes.length < 30 && world.onScreen(p.x, p.y, 40)) T.motes.push({ x: p.x + l[0], y: p.y + l[1], t: 0, s: Math.random() * 6 }); }
  if (pl && !pl.dead) put(pl.x + (pl.face === 'left' ? 5 : -5) - cx, pl.y - 5 - cy, 26, 0.3 + 0.04 * Math.sin(time / 130));
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  for (const m of T.motes) { m.t += 16; const k = m.t / 2600, x = m.x + Math.sin(m.t / 420 + m.s) * 7 + m.t * 0.006 - cx, y = m.y - m.t * 0.016 - cy; ctx.globalAlpha = k > 0.7 ? 0.5 : 0.95; ctx.fillStyle = pal(k < 0.3 ? 'L' : k < 0.7 ? 'Y' : 'o'); ctx.fillRect(Math.round(x), Math.round(y), k < 0.4 ? 2 : 1, k < 0.4 ? 2 : 1); } ctx.globalAlpha = 1; T.motes = T.motes.filter(m => m.t < 2600);
}

/** Lines strung between masts: kind "lamps" (paper lanterns), "linen" (washing) or "flags". Drawn above actors. */
export function drawStrings(ctx, list, cx, cy, time) {
  for (const s of list) { const x0 = s.x0 * TILE - cx, y0 = s.y0 * TILE - cy, x1 = s.x1 * TILE - cx, y1 = s.y1 * TILE - cy; if (Math.max(x0, x1) < -10 || Math.min(x0, x1) > W + 10 || Math.max(y0, y1) < -40 || Math.min(y0, y1) > H + 10) continue;
    const n = Math.max(2, Math.round(Math.abs(x1 - x0))), sag = s.sag || 10, at = u => y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag; ctx.fillStyle = pal(s.kind === 'linen' ? 'w' : 'n'); for (let i = 0; i <= n; i++) { const u = i / n; ctx.fillRect(Math.round(x0 + (x1 - x0) * u), Math.round(at(u)), 1, 1); }
    if (s.kind === 'lamps') { const c = Math.max(1, Math.round(n / 26)); for (let i = 0; i < c; i++) { const u = (i + 0.5) / c, sw = Math.round(Math.sin(time / 620 + i * 1.3 + x0 * 0) * 1.4), X = Math.round(x0 + (x1 - x0) * u), Y = Math.round(at(u)); const col = [['r', 'o', 'Y'], ['c', 'C', 'q'], ['z', 'y', 'L']][(i + (s.seed || 0)) % 3];
      ctx.fillStyle = pal('n'); ctx.fillRect(X, Y, 1, 2); const lx = X + sw; ctx.fillRect(lx - 3, Y + 3, 7, 7); ctx.fillRect(lx - 2, Y + 2, 5, 9); ctx.fillStyle = pal(col[1]); ctx.fillRect(lx - 2, Y + 3, 5, 7); ctx.fillStyle = pal(col[0]); ctx.fillRect(lx + 2, Y + 4, 1, 5); ctx.fillRect(lx - 1, Y + 9, 3, 1); ctx.fillStyle = pal(col[2]); ctx.fillRect(lx - 1, Y + 4, 2, 4); ctx.fillStyle = pal('6'); ctx.fillRect(lx - 1, Y + 5, 1, 2); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.3; ctx.drawImage(glow(14, 'o'), lx - 14, Y - 8); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; } }
    else { let i = 4, q = s.seed || 0; while (i < n - 8) { const fl = s.kind === 'flags', w = fl ? 7 : 9 + Math.floor(hash(q, 1, 401) * 8), len = fl ? 8 : 11 + Math.floor(hash(q, 2, 402) * 9), pick = Math.floor(hash(q, 3, 403) * 5), C = fl ? [['o', 'R', 'r'], ['q', 'C', 'c'], ['T', 't', 'M'], ['Y', 'y', 'z'], ['p', 'X', 'x']][pick] : [['6', '5', '4'], ['6', '5', '4'], ['F', 'f', 'B'], ['q', 'C', 'c'], ['T', 't', 'M']][pick];
      for (let j = 0; j < w && i + j < n; j++) { const u = (i + j) / n, X = Math.round(x0 + (x1 - x0) * u), Y = Math.round(at(u)) + 1, wave = Math.sin(time / 330 + (i + j) * 0.34 + q), L = fl ? Math.round(len * (1 - Math.abs(j - (w - 1) / 2) / (w / 2 + 0.6))) + 1 : len + Math.round(wave * 1.3); if (X < -1 || X > W) continue;
        ctx.fillStyle = pal(C[2]); ctx.fillRect(X, Y, 1, L + 1); if (j > 0 && j < w - 1) { ctx.fillStyle = pal(wave > 0.35 ? C[0] : wave < -0.6 ? C[2] : wave < -0.1 ? C[1] : C[0]); ctx.fillRect(X, Y, 1, L); if (!fl) { ctx.fillStyle = pal(C[1]); ctx.fillRect(X, Y + L - 2, 1, 1); } } } i += w + (fl ? 3 : 3 + Math.floor(hash(q, 4, 404) * 5)); q++; } }
  }
}
