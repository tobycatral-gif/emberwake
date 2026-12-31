// SIX DROWNED BELLS engine - WebAudio: synthesised sound effects and a small 4-channel tracker.
// Nothing plays until audio.start() is called from the first key press or tap.
// Music data lives in src/data/music.js (see the format note there).

let ac = null, master = null, sfxBus = null, musBus = null, noiseBuf = null, pulse25 = null;
let voices = [];
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** "C4", "F#3", "Bb2" -> Hz */
export function noteHz(n) {
  let i = 1, semi = NOTE[n[0]];
  if (n[i] === '#') { semi++; i++; } else if (n[i] === 'b') { semi--; i++; }
  const oct = +n.slice(i);
  return 440 * Math.pow(2, (semi - 9 + (oct - 4) * 12) / 12);
}

function env(g, t, a, peak, d) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
}
function tone(type, f0, f1, dur, vol, t0, bus, attack = 0.004) {
  const o = ac.createOscillator(), g = ac.createGain();
  if (type === 'pulse') o.setPeriodicWave(pulse25); else o.type = type;
  o.frequency.setValueAtTime(f0, t0);
  if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
  env(g, t0, attack, vol, dur);
  o.connect(g).connect(bus || sfxBus); o.start(t0); o.stop(t0 + dur + attack + 0.03);
  return o;
}
function noise(dur, vol, t0, type, f0, f1, q, bus) {
  const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter();
  s.buffer = noiseBuf; s.loop = true;
  f.type = type || 'lowpass'; f.frequency.setValueAtTime(f0 || 4000, t0); f.Q.value = q || 0.8;
  if (f1) f.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
  env(g, t0, 0.003, vol, dur);
  s.connect(f).connect(g).connect(bus || sfxBus); s.start(t0, Math.random() * 0.5); s.stop(t0 + dur + 0.05);
}

// name -> function(t, p)  where p is a pitch multiplier with a little random variance
const SFX = {
  swing:      (t, p) => noise(0.09, 0.22, t, 'bandpass', 700 * p, 2600 * p, 1.2),
  swing_heavy:(t, p) => { noise(0.14, 0.3, t, 'bandpass', 420 * p, 2000 * p, 1.0); tone('triangle', 180 * p, 90, 0.1, 0.12, t); },
  hit_light:  (t, p) => { noise(0.05, 0.34, t, 'highpass', 1800); tone('square', 330 * p, 160 * p, 0.09, 0.2, t, null, 0.002); },
  hit_heavy:  (t, p) => { tone('sine', 95, 45, 0.07, 0.55, t, null, 0.002); noise(0.1, 0.42, t + 0.012, 'lowpass', 5200, 700);
                           tone('square', 250 * p, 85 * p, 0.15, 0.24, t + 0.012, null, 0.002); },
  crit:       (t, p) => { SFX.hit_heavy(t, p); tone('square', 1760, 2640, 0.1, 0.1, t + 0.02); },
  finisher:   (t, p) => { SFX.hit_heavy(t, 0.8); noise(0.4, 0.35, t + 0.03, 'lowpass', 3000, 200); tone('sine', 70, 35, 0.4, 0.5, t + 0.02); },
  block:      (t, p) => { tone('triangle', 1900 * p, 1500 * p, 0.06, 0.25, t, null, 0.001); tone('square', 2900 * p, 2900 * p, 0.03, 0.08, t); },
  hurt:       (t, p) => { tone('sawtooth', 300 * p, 110 * p, 0.18, 0.26, t); noise(0.09, 0.3, t, 'lowpass', 2400, 500); },
  dash:       (t, p) => noise(0.12, 0.2, t, 'highpass', 500 * p, 3800 * p, 0.7),
  pickup:     (t, p) => { tone('square', 880 * p, 880 * p, 0.05, 0.12, t); tone('square', 1320 * p, 1320 * p, 0.08, 0.12, t + 0.05); },
  coin:       (t, p) => { tone('square', 1245 * p, 1245 * p, 0.04, 0.1, t); tone('square', 1660 * p, 1660 * p, 0.1, 0.1, t + 0.04); },
  ember:      (t, p) => tone('triangle', 620 * p, 1240 * p, 0.09, 0.16, t),
  heal:       (t) => { [523, 659, 784].forEach((f, i) => tone('triangle', f, f, 0.12, 0.18, t + i * 0.07)); },
  levelup:    (t) => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone('pulse', f, f, 0.16, 0.16, t + i * 0.085));
                        tone('triangle', 262, 262, 0.6, 0.2, t); },
  menu_move:  (t) => tone('square', 700, 700, 0.03, 0.07, t),
  menu_confirm:(t) => { tone('square', 660, 660, 0.05, 0.09, t); tone('square', 990, 990, 0.08, 0.09, t + 0.05); },
  menu_cancel:(t) => { tone('square', 500, 500, 0.05, 0.08, t); tone('square', 370, 370, 0.08, 0.08, t + 0.05); },
  deny:       (t) => { tone('square', 180, 180, 0.07, 0.12, t); tone('square', 150, 150, 0.1, 0.12, t + 0.08); },
  text:       (t, p) => tone('square', 950 * p, 950 * p, 0.014, 0.035, t, null, 0.001),
  door:       (t) => { noise(0.3, 0.3, t, 'lowpass', 300, 1400); tone('sine', 120, 60, 0.25, 0.35, t + 0.22); },
  chest:      (t) => { noise(0.06, 0.2, t, 'lowpass', 900); [659, 784, 988, 1319].forEach((f, i) => tone('pulse', f, f, 0.12, 0.13, t + 0.08 + i * 0.07)); },
  tell:       (t, p) => tone('square', 520 * p, 780 * p, 0.07, 0.07, t),
  shoot:      (t, p) => tone('square', 760 * p, 300 * p, 0.09, 0.1, t),
  thaw:       (t, p) => { tone('triangle', 1320 * p, 660 * p, 0.2, 0.13, t); noise(0.18, 0.1, t, 'highpass', 3000); },
  flare:      (t, p) => { noise(0.28, 0.34, t, 'bandpass', 500, 3200, 0.8); tone('sawtooth', 160 * p, 520 * p, 0.22, 0.14, t); },
  burst:      (t) => { noise(0.5, 0.45, t, 'lowpass', 4000, 150); tone('sine', 110, 40, 0.45, 0.5, t); },
  ring:       (t) => SFX.bell(t, 1.5),
  shield:     (t) => { tone('triangle', 440, 880, 0.18, 0.16, t); tone('triangle', 660, 1320, 0.18, 0.1, t + 0.03); },
  splash:     (t, p) => noise(0.16, 0.2, t, 'bandpass', 1200 * p, 500, 0.9),
  slam:       (t) => { tone('sine', 85, 38, 0.3, 0.7, t, null, 0.002); noise(0.22, 0.45, t, 'lowpass', 2600, 240); },
  wave:       (t) => noise(0.6, 0.28, t, 'bandpass', 400, 1500, 0.6),
  stun:       (t) => { tone('triangle', 900, 500, 0.12, 0.14, t); tone('triangle', 800, 420, 0.12, 0.14, t + 0.12); },
  boss_roar:  (t) => { const o = tone('sawtooth', 120, 52, 0.75, 0.34, t, null, 0.04); const l = ac.createOscillator(), lg = ac.createGain();
                        l.frequency.value = 17; lg.gain.value = 14; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + 0.8);
                        noise(0.7, 0.28, t, 'lowpass', 900, 300); tone('square', 60, 42, 0.7, 0.16, t); },
  bell:       (t, p) => { const f = 392 * (p || 1); [[1, 0.3, 1.8], [2.0, 0.16, 1.3], [2.76, 0.12, 0.9], [5.4, 0.06, 0.5]]
                        .forEach(([m, v, d]) => tone('sine', f * m, f * m, d, v, t, null, 0.003)); noise(0.03, 0.12, t, 'highpass', 3000); },
  save:       (t) => { SFX.bell(t, 2); tone('triangle', 1047, 1047, 0.3, 0.1, t + 0.25); },
  fall:       (t) => { tone('triangle', 520, 130, 0.7, 0.22, t); tone('sine', 260, 65, 0.9, 0.2, t + 0.1); },
  wake:       (t) => { [330, 392, 494, 659].forEach((f, i) => tone('triangle', f, f, 0.3, 0.14, t + i * 0.14)); },
  phase:      (t) => { SFX.boss_roar(t); noise(0.9, 0.3, t, 'highpass', 800, 5000); },
};

// ---------------------------------------------------------------- tracker
let MUSIC = {}, cur = null, timer = null;
function parseTrack(tr) {
  if (tr._parsed) return tr._parsed;
  const pats = {};
  for (const [name, p] of Object.entries(tr.patterns)) {
    const ch = {}; let len = 0;
    for (const k of ['lead', 'harm', 'bass', 'drum']) { ch[k] = (p[k] || '.').trim().split(/\s+/); len = Math.max(len, ch[k].length); }
    pats[name] = { ch, len };
  }
  let steps = 0; for (const n of tr.order) steps += pats[n].len;
  tr._parsed = { pats, steps, stepDur: 60 / tr.bpm / (tr.div || 4) };
  return tr._parsed;
}
/** Loop length of a track in seconds (used by tools to check the 60s rule). */
export function trackSeconds(tr) { const p = parseTrack(tr); return p.steps * p.stepDur; }

function schedStep(c, pat, step, t) {
  const tr = c.tr, sd = c.p.stepDur, vol = tr.vol || {};
  for (const k of ['lead', 'harm', 'bass']) {
    const arr = pat.ch[k], tok = arr[step % arr.length];
    if (tok === '.' || tok === '-' || !tok) continue;
    let n = 1; while (n < 64 && (step + n) < pat.len && arr[(step + n) % arr.length] === '-') n++;
    const dur = n * sd, f = noteHz(tok);
    const o = ac.createOscillator(), g = ac.createGain();
    const wave = (tr.wave && tr.wave[k]) || (k === 'bass' ? 'triangle' : k === 'lead' ? 'pulse' : 'square');
    if (wave === 'pulse') o.setPeriodicWave(pulse25); else o.type = wave;
    o.frequency.setValueAtTime(f, t);
    const v = (vol[k] != null ? vol[k] : (k === 'bass' ? 0.34 : k === 'lead' ? 0.15 : 0.075));
    const rel = Math.min(0.06, dur * 0.3);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.006);
    if (k !== 'bass') g.gain.linearRampToValueAtTime(v * 0.62, t + Math.min(0.09, dur * 0.5));
    g.gain.setValueAtTime(k === 'bass' ? v : v * 0.62, t + dur - rel); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.bus); o.start(t); o.stop(t + dur + 0.02);
  }
  const d = pat.ch.drum, dt = d[step % d.length], dv = (vol.drum != null ? vol.drum : 1);
  if (dt === 'k') { tone('sine', 130, 45, 0.11, 0.5 * dv, t, c.bus, 0.002); }
  else if (dt === 's') { noise(0.1, 0.2 * dv, t, 'bandpass', 1900, 1200, 0.7, c.bus); tone('triangle', 200, 120, 0.05, 0.12 * dv, t, c.bus); }
  else if (dt === 'h') noise(0.03, 0.08 * dv, t, 'highpass', 7000, null, 0.8, c.bus);
  else if (dt === 'o') noise(0.12, 0.08 * dv, t, 'highpass', 6000, null, 0.8, c.bus);
  else if (dt === 't') tone('sine', 190, 110, 0.12, 0.3 * dv, t, c.bus, 0.002);
}
function pump() {
  if (!cur || !ac || ac.state !== 'running') return;
  const c = cur;
  while (c.nextT < ac.currentTime + 0.18) {
    const pat = c.p.pats[c.tr.order[c.oi]];
    schedStep(c, pat, c.step, c.nextT);
    c.nextT += c.p.stepDur;
    if (++c.step >= pat.len) { c.step = 0; c.oi = (c.oi + 1) % c.tr.order.length; }
  }
}

export const audio = {
  started: false, muted: false, musicName: null, wanted: null, sfxCount: 0, lastSfx: null,
  setMusicData(m) { MUSIC = m || {}; },
  /** Create the context. Must be called from a user gesture. */
  start() {
    if (this.started) { if (ac && ac.state === 'suspended') ac.resume(); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ac = new AC();
      master = ac.createGain(); master.gain.value = this.muted ? 0 : 0.9;
      const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6;
      master.connect(comp).connect(ac.destination);
      sfxBus = ac.createGain(); sfxBus.gain.value = 0.8; sfxBus.connect(master);
      musBus = ac.createGain(); musBus.gain.value = 0.55; musBus.connect(master);
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const n = 24, re = new Float32Array(n), im = new Float32Array(n);
      for (let i = 1; i < n; i++) im[i] = (2 / (i * Math.PI)) * Math.sin(i * Math.PI * 0.25);
      pulse25 = ac.createPeriodicWave(re, im);
      this.started = true;
      timer = setInterval(pump, 40);
      if (ac.state === 'suspended') ac.resume();
      if (this.wanted) { const w = this.wanted; this.musicName = null; this.music(w); }
    } catch (e) { this.started = false; }
  },
  setMuted(m) { this.muted = !!m; if (master) master.gain.setTargetAtTime(m ? 0 : 0.9, ac.currentTime, 0.02); },
  suspend() { if (ac && ac.state === 'running') ac.suspend(); },
  resume() { if (ac && ac.state === 'suspended' && this.started) ac.resume(); },
  /** Play a sound effect by name. opts: { pitch, vary:false } */
  sfx(name, opts) {
    this.sfxCount++; this.lastSfx = name;
    if (!this.started || !ac || this.muted || !SFX[name]) return;
    const now = ac.currentTime;
    voices = voices.filter(v => v > now);
    if (voices.length >= 8 && name === 'text') return;
    if (voices.length >= 10) return;
    voices.push(now + 0.12);
    const vary = opts && opts.vary === false ? 1 : 1 + (Math.random() * 2 - 1) * 0.06;
    try { SFX[name](now + 0.001, ((opts && opts.pitch) || 1) * vary); } catch (e) { /* ignore */ }
  },
  /** Switch the looping music track (short fade). null stops the music. */
  music(name) {
    this.wanted = name;
    if (name === this.musicName) return;
    this.musicName = name;
    if (!this.started || !ac) return;
    if (cur) { const b = cur.bus; b.gain.setTargetAtTime(0, ac.currentTime, 0.12); setTimeout(() => { try { b.disconnect(); } catch (e) { /* */ } }, 900); cur = null; }
    const tr = MUSIC[name]; if (!tr) return;
    const bus = ac.createGain(); bus.gain.value = 0.0001; bus.gain.setTargetAtTime(1, ac.currentTime + 0.25, 0.1); bus.connect(musBus);
    cur = { tr, p: parseTrack(tr), bus, oi: 0, step: 0, nextT: ac.currentTime + 0.3 };
  },
  sfxNames() { return Object.keys(SFX); },
};
