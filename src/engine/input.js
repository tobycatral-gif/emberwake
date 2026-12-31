// SIX DROWNED BELLS engine - input. Keyboard and touch are unified into named actions.
// Actions: up down left right attack skill dash potion swap menu confirm cancel mute
// - held(a)            is the action down right now
// - pressed(a)         went down since the last tick (edge)
// - buffered(a, ms)    went down within the last ms (default 150); consumes the press
// - repeat(a)          edge, or auto-repeat while held (menu navigation)
// - axis()             movement vector, 8-way, normalised
// - holdMs             how long any finger, the mouse or the confirm key has been held (long press)
// - taps               [{x,y}] pointer taps in game px this tick (touch or mouse on the game view)
import { clientToScreen, view, W, H, VX } from './gfx.js';
import { touchLayout, hitButton } from './touch.js';

const KEYS = {
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  KeyJ: 'attack', KeyZ: 'attack', Space: 'attack', KeyK: 'skill', KeyX: 'skill', KeyL: 'dash', KeyC: 'dash', ShiftLeft: 'dash',
  KeyH: 'potion', KeyF: 'potion', KeyU: 'swap', KeyQ: 'swap', KeyI: 'menu', Tab: 'menu', Enter: 'confirm',
  Escape: 'cancel', Backspace: 'cancel', KeyM: 'mute',
};
const NAMES = ['up', 'down', 'left', 'right', 'attack', 'skill', 'dash', 'potion', 'swap', 'menu', 'confirm', 'cancel', 'mute'];
const st = {};
for (const n of NAMES) st[n] = { down: 0, fresh: false, at: -1e9, used: false, rep: 0 };

export const input = {
  taps: [], holdMs: 0, pointers: 0, any: false, touchSeen: typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches, touchAt: -1e9, uiMode: false, now: 0,
  noBack: false, tapOnly: false,   // set by main.js: BACK does nothing here / the whole screen is one button (dialogue, cards)
  stick: { active: false, id: null, ox: 0, oy: 0, x: 0, y: 0, dx: 0, dy: 0 },
  pressedBtn: {},            // touch button id -> true while held (for drawing)
  onFirstInput: null,
  held(a) { return st[a].down > 0; },
  pressed(a) { return st[a].fresh; },
  buffered(a, ms = 150) {
    const s = st[a];
    if (!s.used && this.now - s.at <= ms) { s.used = true; return true; }
    return false;
  },
  repeat(a) { return st[a].fresh || st[a].repFire; },
  /** confirm = Enter or attack; cancel = Esc, Backspace or dash. */
  confirm() { return st.confirm.fresh || st.attack.fresh; },
  cancel() { return st.cancel.fresh || st.dash.fresh; },
  axis() {
    let x = (st.right.down > 0 ? 1 : 0) - (st.left.down > 0 ? 1 : 0), y = (st.down.down > 0 ? 1 : 0) - (st.up.down > 0 ? 1 : 0);
    if (x && y) { x *= 0.7071; y *= 0.7071; }
    return { x, y };
  },
  clear() { for (const n of NAMES) { st[n].fresh = false; st[n].used = true; } this.taps.length = 0; },
  /** Call once per simulation tick, after the game has read input. */
  endTick(dt) {
    this.now += dt;
    this.holdMs = this.pointers > 0 || st.confirm.down > 0 || st.attack.down > 0 ? this.holdMs + dt : 0;
    for (const n of NAMES) {
      const s = st[n]; s.fresh = false; s.repFire = false;
      if (s.down > 0) { s.rep += dt; if (s.rep > 320) { s.rep -= 110; s.repFire = true; } } else s.rep = 0;
    }
    this.taps.length = 0; this.any = false;
  },
};

function press(a) {
  const s = st[a];
  if (s.down === 0) { s.fresh = true; s.at = input.now; s.used = false; s.rep = 0; }
  s.down++;
  first();
}
function release(a) { const s = st[a]; s.down = Math.max(0, s.down - 1); }
/** Test hook: hold or release an action as if a key were pressed (used by tools/bot.mjs through window.__game.debug.act). */
export function simulate(action, down) { if (!st[action]) return false; if (down) { if (!st[action].sim) { st[action].sim = true; press(action); } } else if (st[action].sim) { st[action].sim = false; release(action); } return true; }
function first() { input.any = true; if (input.onFirstInput) { const f = input.onFirstInput; input.onFirstInput = null; f(); } }

const keyDown = new Set();
export function initInput(canvas) {
  addEventListener('keydown', e => {
    const a = KEYS[e.code];
    if (!a) { if (!e.metaKey && !e.ctrlKey && !e.altKey) first(); return; }
    if (e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    if (keyDown.has(e.code)) return;
    keyDown.add(e.code); press(a);
  });
  addEventListener('keyup', e => {
    const a = KEYS[e.code];
    if (a && keyDown.has(e.code)) { keyDown.delete(e.code); release(a); }
  });
  addEventListener('blur', releaseAll);

  // ---- touch
  const touches = new Map();   // id -> { kind:'stick'|'btn'|'tap', btn }
  const opts = { passive: false };
  const stickDirs = { up: false, down: false, left: false, right: false };
  const setStickDirs = (dx, dy) => {
    const dead = 6, want = { up: false, down: false, left: false, right: false };
    const len = Math.hypot(dx, dy);
    if (len > dead) {
      const a = Math.atan2(dy, dx), oct = Math.round(a / (Math.PI / 4));
      const o = ((oct % 8) + 8) % 8;
      want.right = o === 0 || o === 1 || o === 7; want.left = o === 3 || o === 4 || o === 5;
      want.down = o === 1 || o === 2 || o === 3; want.up = o === 5 || o === 6 || o === 7;
    }
    for (const k in want) if (want[k] !== stickDirs[k]) { stickDirs[k] = want[k]; if (want[k]) press(k); else release(k); }
  };
  canvas.addEventListener('touchstart', e => {
    e.preventDefault(); input.touchSeen = true; input.touchAt = performance.now();
    const L = touchLayout();
    for (const t of e.changedTouches) {
      const p = clientToScreen(t.clientX, t.clientY);
      const b = hitButton(L, p.sx, p.sy, input.uiMode, input);
      if (b) { touches.set(t.identifier, { kind: 'btn', btn: b }); input.pressedBtn[b.id] = true; press(b.action); continue; }
      const pad = input.uiMode ? 0 : VX, inGame = p.gx >= -pad && p.gx < W + pad && p.gy >= 0 && p.gy < H;   // the HUD uses the full view, menus the column
      const leftSide = p.sx < view.sw * 0.4;
      if ((!input.uiMode && leftSide || input.uiMode && !input.tapOnly && !inGame && leftSide) && !input.stick.active) {
        touches.set(t.identifier, { kind: 'stick' });
        Object.assign(input.stick, { active: true, id: t.identifier, ox: p.sx, oy: p.sy, x: p.sx, y: p.sy, dx: 0, dy: 0 });
        first(); continue;
      }
      touches.set(t.identifier, { kind: 'tap' });
      if (inGame || input.tapOnly) input.taps.push({ x: p.gx, y: p.gy });
      first();
    }
    input.pointers = touches.size;
  }, opts);
  canvas.addEventListener('touchmove', e => {
    e.preventDefault();
    for (const t of e.changedTouches) {
      const rec = touches.get(t.identifier);
      if (rec && rec.kind === 'stick') {
        const p = clientToScreen(t.clientX, t.clientY), s = input.stick, max = touchLayout().stickR;
        let dx = p.sx - s.ox, dy = p.sy - s.oy; const len = Math.hypot(dx, dy);
        if (len > max) { dx = dx / len * max; dy = dy / len * max; }
        s.dx = dx; s.dy = dy; s.x = s.ox + dx; s.y = s.oy + dy;
        setStickDirs(dx, dy);
      }
    }
  }, opts);
  const end = e => {
    if (e.cancelable) e.preventDefault();     // a touchcancel cannot be prevented
    input.touchAt = performance.now();
    for (const t of e.changedTouches) {
      const rec = touches.get(t.identifier); if (!rec) continue;
      touches.delete(t.identifier);
      if (rec.kind === 'btn') { delete input.pressedBtn[rec.btn.id]; release(rec.btn.action); }
      else if (rec.kind === 'stick') { input.stick.active = false; setStickDirs(0, 0); }
    }
    input.pointers = touches.size;
  };
  canvas.addEventListener('touchend', end, opts);
  canvas.addEventListener('touchcancel', end, opts);
  // ---- mouse (desktop menus)
  canvas.addEventListener('mousedown', e => {
    if (performance.now() - input.touchAt < 800) return;   // a mouse event emulated from a touch
    input.touchSeen = false;
    const p = clientToScreen(e.clientX, e.clientY); input.pointers = 1;
    if (p.gx >= -VX && p.gx < W + VX && p.gy >= 0 && p.gy < H) input.taps.push({ x: p.gx, y: p.gy });
    first();
  });
  addEventListener('mouseup', () => { if (!touches.size) input.pointers = 0; });
  for (const ev of ['contextmenu', 'gesturestart', 'gesturechange', 'dblclick', 'selectstart'])
    document.addEventListener(ev, e => e.preventDefault(), opts);
  document.addEventListener('touchmove', e => e.preventDefault(), opts);
  addEventListener('wheel', e => { if (e.ctrlKey) e.preventDefault(); }, opts);

  function releaseAll() {
    keyDown.clear(); touches.clear(); input.pointers = 0; input.stick.active = false;
    for (const k in stickDirs) stickDirs[k] = false;
    for (const k in input.pressedBtn) delete input.pressedBtn[k];
    for (const n of NAMES) st[n].down = 0;
  }
  input.releaseAll = releaseAll;
}
