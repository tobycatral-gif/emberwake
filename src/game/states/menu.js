// SIX DROWNED BELLS - pause menu. Tabs per docs/DESIGN.md: Kes (stats, points), Gear, Pack (quick slot), Lantern (skills, parts),
// Log (quests), Settings. Keyboard: left/right change tab, up/down move, Enter/J confirm, Esc/L back. Touch: tap anything.
import { A } from '../assets.js';
import { G, stats, gearStats, itemCount, saveGame, saveSettings, lightRadius, chapterScript } from '../game.js';
import { input } from '../../engine/input.js';
import { audio } from '../../engine/audio.js';
import { W, H, rect } from '../../engine/gfx.js';
import { text, wrap, fit, measure, FONT5 } from '../../engine/font.js';
import { panel, row, hint, hot, beginHot, runTaps, itemIcon, skillIcon, drawPortrait, C, RARITY_COL } from '../ui.js';
import { sideQuest } from '../quest.js';

const TABS = ['Kes', 'Gear', 'Pack', 'Lantern', 'Log', 'Settings'];
const SLOTS = [['pole', 'Pole'], ['coat', 'Coat'], ['charm', 'Charm']];
const STAT_ROWS = [['hp', 'HP'], ['atk', 'ATK'], ['def', 'DEF'], ['ember', 'Ember'], ['crit', 'Crit'], ['spd', 'Speed']];
const fmt = (k, v) => (k === 'crit' ? Math.round(v * 100) + '%' : String(Math.round(v)));
export const statLine = (it) => Object.entries(it.stats || {}).filter(([, v]) => v).map(([k, v]) => '+' + fmt(k, v) + ' ' + (k === 'ember' ? 'Ember' : k.toUpperCase())).join('  ');

/** Open the pause menu. tab = index to open on; note = one-line tip shown at the top of the Kes tab. */
export function menu(tab = 0, note = null) {
  let focus = note ? 1 : 0, sel = [0, 0, 0, 0, 0, 0], sub = null, subSel = 0, act = 0, quitArm = false;
  const pd = G.pd, pl = G.player, inTown = G.world && G.world.id === 'town';
  const close = () => { audio.sfx('menu_cancel'); pl.refresh(); G.pop(); saveGame(); };
  const consumables = () => Object.keys(A.ITEMS).filter(id => A.ITEMS[id].type === 'consumable' && (itemCount(id) > 0 || id === pd.quick));
  const ownedFor = (slot) => { const l = pd.owned.filter(id => A.ITEMS[id] && A.ITEMS[id].slot === slot); l.sort((a, b) => A.ITEMS[a].price - A.ITEMS[b].price); return slot === 'charm' ? [null].concat(l) : l; };
  const skillsList = () => A.SKILL_ORDER;
  const spend = (k) => { if (pd.points > 0) { pd.alloc[k]++; pd.points--; audio.sfx('menu_confirm'); const before = pl.st.hp; pl.refresh(); if (k === 'glass') pl.hp += pl.st.hp - before; } else audio.sfx('deny'); };
  const respec = () => { const n = pd.alloc.flame + pd.alloc.glass + pd.alloc.oil; if (!inTown || !n) { audio.sfx('deny'); return; } pd.points += n; pd.alloc = { flame: 0, glass: 0, oil: 0 }; pl.refresh(); audio.sfx('menu_confirm'); };
  const rowsCount = () => [4, 3, Math.max(1, consumables().length), skillsList().length, 0, 4][tab];
  const confirm = () => {
    const i = sel[tab];
    if (tab === 0) { if (i < 3) spend(['flame', 'glass', 'oil'][i]); else respec(); }
    else if (tab === 1) {
      if (!sub) { sub = SLOTS[i][0]; subSel = Math.max(0, ownedFor(sub).indexOf(pd.gear[sub])); audio.sfx('menu_confirm'); }
      else { const id = ownedFor(sub)[subSel]; pd.gear[sub] = id || null; audio.sfx('pickup'); pl.refresh(); sub = null; }
    }
    else if (tab === 2) { const id = consumables()[i]; if (!id) return; if (act === 0) { if (!pl.useItem(id)) return; } else { pd.quick = id; audio.sfx('menu_confirm'); G.toast(A.ITEMS[id].name + ' set as quick item'); } }
    else if (tab === 3) { const id = skillsList()[i]; if (pd.skills.includes(id)) { pd.skill = id; audio.sfx('menu_confirm'); } else audio.sfx('deny'); }
    else if (tab === 5) {
      if (i === 0) { G.settings.sound = !G.settings.sound; saveSettings(); audio.sfx('menu_confirm'); }
      else if (i === 1) { G.settings.shake = !G.settings.shake; saveSettings(); audio.sfx('menu_confirm'); }
      else if (i === 2) { close(); }
      else if (i === 3) { if (!quitArm) { quitArm = true; audio.sfx('menu_move'); } else { saveGame(); audio.sfx('menu_confirm'); G.toTitle(); } }
    }
  };
  const setTab = (t) => { if (t !== tab) { tab = t; sub = null; act = 0; quitArm = false; audio.sfx('menu_move'); } };

  return G.push({
    name: 'menu', overlay: false,
    update(dt) {
      runTaps();
      if (G.top().name !== 'menu') return;
      if (input.pressed('menu') || (input.cancel() && (focus === 0 || input.touchSeen) && !sub)) { close(); return; }
      if (input.cancel()) { audio.sfx('menu_cancel'); if (sub) sub = null; else focus = 0; quitArm = false; return; }
      const n = rowsCount();
      if (focus === 0) {
        if (input.repeat('left')) setTab((tab + TABS.length - 1) % TABS.length);
        if (input.repeat('right')) setTab((tab + 1) % TABS.length);
        if ((input.repeat('down') || input.confirm()) && n > 0) { focus = 1; audio.sfx('menu_move'); }
        return;
      }
      if (sub) {
        const list = ownedFor(sub);
        if (input.repeat('up')) { subSel = (subSel + list.length - 1) % list.length; audio.sfx('menu_move'); }
        if (input.repeat('down')) { subSel = (subSel + 1) % list.length; audio.sfx('menu_move'); }
        if (input.confirm()) confirm();
        return;
      }
      if (input.repeat('up')) { if (sel[tab] === 0) { focus = 0; } else sel[tab]--; audio.sfx('menu_move'); quitArm = false; }
      if (input.repeat('down') && n) { sel[tab] = Math.min(n - 1, sel[tab] + 1); audio.sfx('menu_move'); quitArm = false; }
      if (tab === 2) { if (input.repeat('left') || input.repeat('right')) { act = 1 - act; audio.sfx('menu_move'); } }
      else if (tab === 5 && sel[5] < 2) { if (input.repeat('left') || input.repeat('right')) confirm(); }
      else { if (input.repeat('left')) { setTab((tab + TABS.length - 1) % TABS.length); } if (input.repeat('right')) { setTab((tab + 1) % TABS.length); } }
      if (sel[tab] >= n) sel[tab] = Math.max(0, n - 1);
      if (input.confirm()) confirm();
    },
    draw(ctx) {
      beginHot();
      rect(ctx, 0, 0, W, H, C.ink);
      panel(ctx, 4, 4, W - 8, H - 8);
      // tab bar
      const tw = 62;
      TABS.forEach((t, i) => {
        const x = 14 + i * tw, on = i === tab;
        rect(ctx, x, 12, tw - 2, 15, on ? (focus === 0 ? C.gold : C.bronze) : C.navy);
        rect(ctx, x, 12, tw - 2, 1, on ? C.glint : C.blue);
        text(ctx, t, x + (tw - 2) / 2, 16, { color: on ? C.ink : C.pale, align: 'center' });
        if (i === 0 && pd.points > 0) rect(ctx, x + tw - 8, 14, 3, 3, C.red);
        hot(x, 10, tw - 2, 19, () => { setTab(i); focus = rowsCount() ? 1 : 0; });
      });
      rect(ctx, 12, 28, W - 24, 1, C.bronze);
      const st = stats(), f1 = focus === 1;
      const tapRow = (i) => () => { if (focus === 1 && sel[tab] === i && !sub) confirm(); else { focus = 1; sel[tab] = i; sub = null; audio.sfx('menu_move'); } };
      if (tab === 0) drawKes(ctx, st, f1, tapRow);
      else if (tab === 1) drawGear(ctx, st, f1, tapRow);
      else if (tab === 2) drawPack(ctx, st, f1, tapRow);
      else if (tab === 3) drawLantern(ctx, st, f1, tapRow);
      else if (tab === 4) drawLog(ctx);
      else drawSettings(ctx, f1, tapRow);
      hint(ctx, focus === 0 ? 'Left/Right: tab   Down: enter   Esc: close' : 'Enter: choose   Esc: back', 'Tap to choose.  BACK closes.', H - 19);
    },
  });

  function drawKes(ctx, st, f1, tapRow) {
    drawPortrait(ctx, 'Kes', 16, 34);
    text(ctx, 'Kes Marlow', 62, 37, { color: C.glint });
    text(ctx, pd.tier + ' licence', 62, 48, { color: C.pale });
    const need = A.BALANCE.xpForLevel(pd.level);
    text(ctx, 'Level ' + pd.level + (isFinite(need) ? '   XP ' + pd.xp + ' / ' + need : '   (max)'), 62, 59, { color: C.white });
    const rowsL = [['HP', Math.ceil(pl.hp) + ' / ' + st.hp], ['ATK', st.atk], ['DEF', st.def], ['Ember', Math.floor(pl.ember) + ' / ' + st.ember], ['Crit', Math.round(st.crit * 100) + '%'], ['Skill power', Math.round(st.skillPower * 100) + '%'], ['Coins', pd.coins]];
    rowsL.forEach((r, i) => { text(ctx, r[0], 18, 82 + i * 12, { color: C.frost }); text(ctx, String(r[1]), 176, 82 + i * 12, { color: C.white, align: 'right' }); });
    rect(ctx, 190, 34, 1, 170, C.bronzeD);
    text(ctx, 'Points to spend: ' + pd.points, 200, 37, { color: pd.points ? C.gold : C.pale });
    const E = A.BALANCE.statEffects, rowsR = [['FLAME', '+' + E.flame.atk + ' ATK', 'flame'], ['GLASS', '+' + E.glass.hp + ' HP, +' + E.glass.def + ' DEF', 'glass'], ['OIL', '+' + E.oil.ember + ' ember, +' + Math.round(E.oil.skillPower * 100) + '% skills', 'oil']];
    rowsR.forEach((r, i) => {
      const y = 52 + i * 30, on = sel[0] === i;
      row(ctx, 198, y, 186, r[0], { sel: on, focus: f1, right: pd.alloc[r[2]], h: 14, hit: 28, onTap: tapRow(i) });
      text(ctx, r[1], 206, y + 17, { color: C.light });
    });
    const n = pd.alloc.flame + pd.alloc.glass + pd.alloc.oil;
    row(ctx, 198, 146, 186, 'Take all points back', { sel: sel[0] === 3, focus: f1, dim: !inTown || !n, h: 14, hit: 26, onTap: tapRow(3) });
    text(ctx, inTown ? 'Free while you are in town.' : 'Only in town (free).', 206, 163, { color: C.light });
    if (note) { const l = wrap(note, 180); l.forEach((s, i) => text(ctx, s, 200, 180 + i * 11, { color: C.gold })); }
  }
  function drawGear(ctx, st, f1, tapRow) {
    SLOTS.forEach(([slot, label], i) => {
      const id = pd.gear[slot], it = id && A.ITEMS[id], y = 36 + i * 22;
      text(ctx, label, 18, y + 5, { color: C.frost });
      row(ctx, 54, y, 136, it ? it.name : '(none)', { sel: sel[1] === i, focus: f1 && !sub, icon: id || undefined, dim: !it, h: 18, color: it ? RARITY_COL[it.rarity] : C.mid, onTap: tapRow(i) });
    });
    rect(ctx, 196, 34, 1, 170, C.bronzeD);
    const slot = sub || SLOTS[sel[1]][0], list = ownedFor(slot);
    text(ctx, sub ? 'Choose a ' + slot + ':' : 'Owned ' + slot + 's:', 204, 37, { color: C.pale });
    const top = Math.max(0, Math.min(subSel - 3, list.length - 5));
    list.slice(top, top + 5).forEach((id, k) => {
      const i = top + k, it = id && A.ITEMS[id], y = 48 + k * 18;
      row(ctx, 202, y, 182, it ? it.name : '(nothing)', { sel: !!sub && subSel === i, focus: !!sub, icon: id || undefined, h: 18, right: pd.gear[slot] === id ? 'ON' : '', color: it ? RARITY_COL[it.rarity] : C.pale,
        onTap: () => { if (sub === slot && subSel === i) confirm(); else { focus = 1; sub = slot; subSel = i; audio.sfx('menu_move'); } } });
    });
    if (list.length > 5) text(ctx, (top + 1) + '-' + Math.min(list.length, top + 5) + ' of ' + list.length, 384, 37, { color: C.light, align: 'right' });
    // side-by-side comparison
    const cand = sub ? list[subSel] : pd.gear[slot], it = cand && A.ITEMS[cand];
    const now = st, then = sub ? stats({ [slot]: cand || null }) : st;
    text(ctx, sub ? 'Now  >  With this' : 'Your stats', 18, 110, { color: C.pale });
    STAT_ROWS.forEach(([k, label], i) => {
      const y = 122 + i * 11, a = now[k], b = then[k];
      text(ctx, label, 18, y, { color: C.frost }); text(ctx, fmt(k, a), 100, y, { color: C.white, align: 'right' });
      if (sub) { text(ctx, '>', 110, y, { color: C.light }); text(ctx, fmt(k, b), 150, y, { color: b > a ? C.green : b < a ? C.red : C.white, align: 'right' }); if (b !== a) text(ctx, (b > a ? '+' : '-') + fmt(k, Math.abs(b - a)), 156, y, { color: b > a ? C.green : C.red }); }
    });
    if (it) { text(ctx, (A.RARITY[it.rarity] ? A.RARITY[it.rarity].name + '  ' : '') + statLine(it), 204, 146, { color: RARITY_COL[it.rarity] }); wrap(it.desc, 178).slice(0, 3).forEach((l, i) => text(ctx, l, 204, 160 + i * 11, { color: C.white })); }
  }
  function drawPack(ctx, st, f1, tapRow) {
    const list = consumables();
    if (!list.length) { text(ctx, 'Your pack is empty.', 18, 40, { color: C.pale }); return; }
    list.forEach((id, i) => {
      const it = A.ITEMS[id], y = 36 + i * 19, on = sel[2] === i;
      row(ctx, 14, y, 180, it.name + (pd.quick === id ? '  (quick)' : ''), { sel: on, focus: f1, icon: id, h: 18, right: 'x' + itemCount(id), dim: !itemCount(id), onTap: tapRow(i) });
    });
    rect(ctx, 200, 34, 1, 170, C.bronzeD);
    const id = list[Math.min(sel[2], list.length - 1)], it = A.ITEMS[id];
    itemIcon(ctx, id, 208, 36); text(ctx, it.name, 228, 41, { color: C.glint });
    wrap(it.desc, 172).forEach((l, i) => text(ctx, l, 208, 58 + i * 11, { color: C.white }));
    text(ctx, 'Carry up to ' + ((A.BALANCE.carryCap || {})[id] || it.max), 208, 96, { color: C.light });
    ['Use', 'Set as quick item'].forEach((lab, k) => {
      const x = 208 + k * 62, w = k ? 112 : 56, on = f1 && act === k;
      rect(ctx, x, 116, w, 17, on ? C.gold : C.navy); rect(ctx, x, 116, w, 1, on ? C.glint : C.blueL);
      text(ctx, lab, x + w / 2, 121, { color: on ? C.ink : C.pale, align: 'center' });
      hot(x, 114, w, 21, () => { focus = 1; act = k; confirm(); });
    });
    wrap(input.touchSeen ? 'The round button beside the flame uses the quick item.' : 'Left/Right picks the action. H uses the quick item during play.', 172).forEach((l, i) => text(ctx, l, 208, 142 + i * 11, { color: C.light }));
  }
  function drawLantern(ctx, st, f1, tapRow) {
    skillsList().forEach((id, i) => {
      const sk = A.SKILLS[id], have = pd.skills.includes(id), y = 36 + i * 20;
      row(ctx, 14, y, 180, have ? sk.name : 'Not kindled yet', { sel: sel[3] === i, focus: f1, skill: have ? id : undefined, h: 19, dim: !have, right: pd.skill === id ? 'ON' : (have ? '' : 'Ch ' + sk.chapter), onTap: tapRow(i) });
    });
    rect(ctx, 200, 34, 1, 170, C.bronzeD);
    const id = skillsList()[sel[3]], sk = A.SKILLS[id], have = pd.skills.includes(id);
    if (have) {
      skillIcon(ctx, id, 208, 36); text(ctx, sk.name, 230, 41, { color: C.glint });
      wrap(sk.desc, 172).forEach((l, i) => text(ctx, l, 208, 58 + i * 11, { color: C.white }));
      text(ctx, 'Ember ' + sk.cost + '   Cooldown ' + (sk.cooldownMs / 1000) + 's', 208, 84, { color: C.frost });
    } else text(ctx, 'Kindles in chapter ' + sk.chapter + '.', 208, 41, { color: C.light });
    rect(ctx, 208, 100, 170, 1, C.bronzeD);
    text(ctx, 'Gleaner lantern', 208, 106, { color: C.glint });
    text(ctx, pd.tier + ' licence    Light ' + lightRadius() + ' px', 208, 118, { color: C.pale });
    if (!pd.parts.length) text(ctx, 'No parts fitted yet.', 208, 132, { color: C.light });
    pd.parts.forEach((p, i) => { const it = A.ITEMS[p]; itemIcon(ctx, p, 206, 126 + i * 14); text(ctx, fit(it.name + ' ' + statLine(it).replace(/ {2}/g, ' '), 164), 226, 131 + i * 14, { color: C.white }); });
  }
  function drawLog(ctx) {
    const cs = chapterScript(), sq = sideQuest(), q = pd.quest;
    if (!cs) { text(ctx, 'The bells are quiet.', 18, 40, { color: C.pale }); return; }
    text(ctx, 'CHAPTER ' + cs.id, 18, 38, { font: FONT5, color: C.frost });
    text(ctx, cs.title, 18, 47, { color: C.glint }); text(ctx, cs.bell, 384, 47, { color: C.pale, align: 'right' });
    rect(ctx, 18, 59, 366, 1, C.bronzeD);
    text(ctx, 'Main: ' + cs.quest.title, 18, 66, { color: C.gold });
    wrap(cs.quest.objective, 360).forEach((l, i) => text(ctx, l, 18, 78 + i * 11, { color: C.white }));
    if (sq) {
      const state = !q.accepted ? 'Ask ' + ({ shop: 'Dunna', smith: 'Ibb', mentor: 'Thrum', official: 'Vess', rival: 'Tavi', ferry: 'Bram', kid: 'Minnow' })[sq.giver] + ' in town.' : q.claimed ? 'Complete.' : q.done ? 'Done! Go and collect your reward.' : sq.objective + '   ' + Math.min(q.count, sq.count) + ' / ' + sq.count;
      text(ctx, 'Side: ' + (q.accepted ? sq.title : '???'), 18, 112, { color: q.claimed ? C.light : C.gold });
      wrap(state, 360).forEach((l, i) => text(ctx, l, 18, 124 + i * 11, { color: C.white }));
    }
    const m = Math.floor(pd.playMs / 60000);
    text(ctx, 'Time played: ' + Math.floor(m / 60) + 'h ' + (m % 60) + 'm', 18, 188, { color: C.light });
    text(ctx, 'Bells relit: ' + (pd.chapter - 1 + (pd.stage === 'end' ? 1 : 0)) + ' of 6', 384, 188, { color: C.light, align: 'right' });
  }
  function drawSettings(ctx, f1, tapRow) {
    const rowsS = [['Sound', G.settings.sound ? 'On' : 'Off'], ['Screen shake', G.settings.shake ? 'On' : 'Off'], ['Back to the game', ''], [quitArm ? 'Press again to save and quit' : 'Save and quit to title', '']];
    rowsS.forEach((r, i) => row(ctx, 14, 36 + i * 26, 170, r[0], { sel: sel[5] === i, focus: f1, right: r[1], h: 16, hit: 26, onTap: tapRow(i) }));
    rect(ctx, 192, 34, 1, 170, C.bronzeD);
    text(ctx, 'Controls', 200, 37, { color: C.glint });
    const kb = [['Move', 'Arrows / WASD'], ['Swing', 'J'], ['Lantern skill', 'K'], ['Dash', 'L'], ['Quick item', 'H'], ['Swap skill', 'U'], ['Menu', 'I / Esc'], ['Confirm', 'Enter'], ['Sound on/off', 'M']];
    const tc = [['Move', 'Left thumb, anywhere'], ['Swing', 'Big button'], ['Lantern skill', 'Flame button'], ['Dash', 'Teal button'], ['Quick item', 'Item button'], ['Swap skill', 'Two-arrow button'], ['Menu', 'Top-right button']];
    (input.touchSeen ? tc : kb).forEach((r, i) => { text(ctx, r[0], 200, 50 + i * 11, { color: C.frost }); text(ctx, r[1], 384, 50 + i * 11, { color: C.white, align: 'right' }); });
    wrap(A.CREDITS_NOTE || '', 180).slice(0, 4).forEach((l, i) => text(ctx, l, 200, 158 + i * 10, { color: C.light }));
  }
}
