// SIX DROWNED BELLS - Dunna's shop (buy / sell) and Ibb's lantern bench (fit the free part for each relit bell).
import { A } from '../assets.js';
import { G, stats, itemCount, carryCap, giveItem, saveGame, lightRadius, partDue } from '../game.js';
import { input } from '../../engine/input.js';
import { audio } from '../../engine/audio.js';
import { W, H, rect } from '../../engine/gfx.js';
import { text, wrap, fit, FONT5 } from '../../engine/font.js';
import { panel, row, hint, hot, beginHot, runTaps, itemIcon, drawPortrait, C, RARITY_COL } from '../ui.js';
import { statLine } from './menu.js';

const fmt = (k, v) => (k === 'crit' ? Math.round(v * 100) + '%' : String(Math.round(v)));
const sellValue = (it) => Math.floor(it.price * (A.BALANCE.sellFrac || 0.4));

export function shop() {
  const pd = G.pd, pl = G.player;
  let mode = 0, sel = 0, top = 0, msg = '';
  const stock = () => { const cur = A.SHOP[pd.chapter] || [], back = []; for (let c = 1; c < pd.chapter; c++) for (const id of (A.SHOP[c] || [])) if (!cur.includes(id) && !back.includes(id) && A.ITEMS[id].type === 'gear') back.push(id); return cur.concat(back); };
  const sellable = () => Object.keys(A.ITEMS).filter(id => { const it = A.ITEMS[id]; if (it.unique || it.type === 'lantern') return false; if (it.type === 'consumable') return itemCount(id) > 0; return pd.owned.includes(id) && !Object.values(pd.gear).includes(id); });
  const list = () => (mode === 0 ? stock() : sellable());
  const buy = (id) => {
    const it = A.ITEMS[id];
    if (it.type === 'gear' && pd.owned.includes(id)) { msg = 'You already own that.'; audio.sfx('deny'); return; }
    if (it.type === 'consumable' && itemCount(id) >= carryCap(id)) { msg = 'You cannot carry more of those.'; audio.sfx('deny'); return; }
    if (pd.coins < it.price) { msg = 'Not enough coins.'; audio.sfx('deny'); return; }
    pd.coins -= it.price; giveItem(id); audio.sfx('coin');
    if (it.type === 'gear') { pd.gear[it.slot] = id; pl.refresh(); msg = 'Bought and equipped ' + it.name + '.'; } else msg = 'Bought ' + it.name + '.';
    saveGame();
  };
  const sell = (id) => {
    const it = A.ITEMS[id]; if (!it) return;
    if (it.type === 'consumable') { pd.items[id]--; if (pd.quick === id && !pd.items[id]) { /* keep slot */ } } else pd.owned = pd.owned.filter(x => x !== id);
    pd.coins += sellValue(it); audio.sfx('coin'); msg = 'Sold ' + it.name + ' for ' + sellValue(it) + '.'; saveGame();
  };
  const confirm = () => { const id = list()[sel]; if (!id) { audio.sfx('deny'); return; } if (mode === 0) buy(id); else sell(id); };
  const close = () => { audio.sfx('menu_cancel'); G.pop(); };
  return G.push({
    name: 'shop', overlay: false,
    update() {
      runTaps(); if (G.top().name !== 'shop') return;
      if (input.cancel()) { close(); return; }
      const n = list().length;
      if (input.repeat('left') || input.repeat('right')) { mode = 1 - mode; sel = 0; top = 0; msg = ''; audio.sfx('menu_move'); }
      if (input.repeat('up') && n) { sel = (sel + n - 1) % n; audio.sfx('menu_move'); msg = ''; }
      if (input.repeat('down') && n) { sel = (sel + 1) % n; audio.sfx('menu_move'); msg = ''; }
      if (sel >= n) sel = Math.max(0, n - 1);
      if (input.confirm()) confirm();
    },
    draw(ctx) {
      beginHot(); rect(ctx, 0, 0, W, H, C.ink); panel(ctx, 4, 4, W - 8, H - 8);
      drawPortrait(ctx, 'Dunna', 12, 10);
      text(ctx, "Dunna Pike's Chandlery", 58, 14, { color: C.glint });
      text(ctx, 'Coins: ' + pd.coins, 384, 14, { color: C.gold, align: 'right' });
      ['Buy', 'Sell'].forEach((t, i) => { const x = 58 + i * 52, on = mode === i; rect(ctx, x, 28, 48, 15, on ? C.gold : C.navy); rect(ctx, x, 28, 48, 1, on ? C.glint : C.blueL); text(ctx, t, x + 24, 32, { color: on ? C.ink : C.pale, align: 'center' }); hot(x, 26, 48, 19, () => { if (mode !== i) { mode = i; sel = 0; top = 0; msg = ''; audio.sfx('menu_move'); } }); });
      const l = list(), vis = 8;
      if (sel < top) top = sel; if (sel >= top + vis) top = sel - vis + 1;
      if (!l.length) text(ctx, mode ? 'Nothing to sell.' : 'Sold out.', 20, 58, { color: C.pale });
      l.slice(top, top + vis).forEach((id, k) => {
        const i = top + k, it = A.ITEMS[id], owned = it.type === 'gear' ? pd.owned.includes(id) : false, price = mode === 0 ? it.price : sellValue(it);
        const cant = mode === 0 && (owned || pd.coins < it.price || (it.type === 'consumable' && itemCount(id) >= carryCap(id)));
        row(ctx, 12, 50 + k * 18, 190, it.name + (it.type === 'consumable' ? '  x' + itemCount(id) : ''), { sel: sel === i, icon: id, h: 17, right: owned && mode === 0 ? 'owned' : price, dim: cant, color: RARITY_COL[it.rarity], rightColor: cant ? C.mid : C.gold,
          onTap: () => { if (sel === i) confirm(); else { sel = i; msg = ''; audio.sfx('menu_move'); } } });
      });
      if (l.length > vis) [['Up', -vis], ['Down', vis]].forEach(([s, d], i) => { const x = 290 + i * 49; rect(ctx, x, 28, 45, 15, C.navy); rect(ctx, x, 28, 45, 1, C.blueL); text(ctx, s, x + 22, 32, { color: C.pale, align: 'center' });
        hot(x, 24, 47, 22, () => { sel = Math.max(0, Math.min(l.length - 1, sel + d)); top = Math.max(0, Math.min(l.length - vis, top + d)); msg = ''; audio.sfx('menu_move'); }); });
      if (l.length > vis) text(ctx, (top + 1) + '-' + Math.min(l.length, top + vis) + ' / ' + l.length, 200, 34, { font: FONT5, color: C.light, align: 'right' });
      rect(ctx, 208, 48, 1, 148, C.bronzeD);
      const id = l[sel], it = id && A.ITEMS[id];
      if (it) {
        itemIcon(ctx, id, 216, 50); text(ctx, fit(it.name, 150), 236, 55, { color: RARITY_COL[it.rarity] });
        wrap(it.desc, 166).slice(0, 3).forEach((s, i) => text(ctx, s, 216, 72 + i * 11, { color: C.white }));
        if (it.type === 'gear') {
          const now = stats(), then = stats({ [it.slot]: id }); let y = 112;
          text(ctx, (A.RARITY[it.rarity] || {}).name + ' ' + it.slot + '.  If equipped:', 216, y, { color: C.pale }); y += 12;
          for (const [k, lab] of [['atk', 'ATK'], ['hp', 'HP'], ['def', 'DEF'], ['ember', 'Ember'], ['crit', 'Crit'], ['spd', 'Speed']]) {
            if (now[k] === then[k]) continue; const up = then[k] > now[k];
            text(ctx, lab, 216, y, { color: C.frost }); text(ctx, fmt(k, now[k]) + ' > ' + fmt(k, then[k]), 300, y, { color: up ? C.green : C.red, align: 'right' });
            text(ctx, (up ? '+' : '-') + fmt(k, Math.abs(then[k] - now[k])), 308, y, { color: up ? C.green : C.red }); y += 11;
          }
          if (y === 124) text(ctx, 'Same as what you wear.', 216, y, { color: C.light });
        } else text(ctx, 'You carry ' + itemCount(id) + ' of ' + carryCap(id) + '.', 216, 112, { color: C.pale });
      }
      if (msg) text(ctx, msg, 216, 184, { color: C.gold });
      hint(ctx, 'Enter: ' + (mode ? 'sell' : 'buy') + '   Left/Right: buy or sell   Esc: leave', 'Tap twice to ' + (mode ? 'sell' : 'buy') + '.  BACK leaves.', H - 19);
    },
  });
}

export function smith() {
  const pd = G.pd, pl = G.player; let done = '';
  const fit_ = () => {
    const id = pd.flags.partReady; if (!id) { audio.sfx('deny'); return; }
    giveItem(id); delete pd.flags.partReady; const next = partDue(pd.chapter - 1); if (next) pd.flags.partReady = next; pl.refresh(); audio.sfx('save'); done = A.ITEMS[id].name + ' fitted. ' + statLine(A.ITEMS[id]); saveGame();
  };
  return G.push({
    name: 'smith', overlay: false,
    update() { runTaps(); if (G.top().name !== 'smith') return; if (input.cancel()) { audio.sfx('menu_cancel'); G.pop(); return; } if (input.confirm()) { if (pd.flags.partReady) fit_(); else { audio.sfx('menu_cancel'); G.pop(); } } },
    draw(ctx) {
      beginHot(); rect(ctx, 0, 0, W, H, C.ink); panel(ctx, 40, 24, W - 80, H - 62);
      drawPortrait(ctx, 'Ibb', 50, 32);
      text(ctx, "Ibb Tace's Lantern Bench", 96, 36, { color: C.glint });
      text(ctx, pd.tier + ' licence.  Light ' + lightRadius() + ' px.', 96, 48, { color: C.pale });
      text(ctx, 'One free part for every bell you relight.', 96, 60, { color: C.light });
      rect(ctx, 52, 78, W - 104, 1, C.bronzeD);
      text(ctx, 'Fitted parts', 52, 84, { color: C.frost });
      if (!pd.parts.length) text(ctx, 'None yet.', 60, 97, { color: C.light });
      pd.parts.forEach((p, i) => { itemIcon(ctx, p, 54, 92 + i * 15); text(ctx, A.ITEMS[p].name + '   ' + statLine(A.ITEMS[p]), 74, 97 + i * 15, { color: C.white }); });
      const id = pd.flags.partReady, y = 176;
      if (id) { row(ctx, 52, y - 18, W - 104, 'Fit the ' + A.ITEMS[id].name + '  (free)', { sel: true, icon: id, h: 18, right: statLine(A.ITEMS[id]), onTap: fit_ }); }
      else text(ctx, done || 'Nothing to fit. Relight a bell and come back.', W / 2, y - 12, { color: done ? C.gold : C.pale, align: 'center' });
      hint(ctx, id ? 'Enter: fit the part   Esc: leave' : 'Esc: leave', id ? 'Tap the part to fit it.  BACK leaves.' : 'BACK leaves.', H - 30);
    },
  });
}
