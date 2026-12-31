// SIX DROWNED BELLS balance simulation. usage: node tools/balance_sim.mjs [--md] [--builds]
// Imports the real data files, validates them, and prints one block per chapter:
//   player sheet at the expected level with expected gear, hits-to-thaw per mob, hits Kes can take,
//   boss time-to-settle at 60% attack uptime, and main-path XP versus XP needed for the exit level.
// Exit code 1 if any target is missed, so it can be used as a check.
//
// Assumptions (keep in step with docs/DESIGN.md):
//   build    : stat points split 40% FLAME / 40% GLASS / 20% OIL
//   gear     : EXPECTED_GEAR (shop pole + coat of the chapter, no charm) + lantern parts from earlier chapters
//   mobs     : checked at chapter entry level AND at boss level (out - 1); both must pass
//   boss     : fought at out - 1; player attacks 60% of the time; hit-stop time is counted;
//              skills (cooldowns stretched by the same 60%) are paid from start ember + regen + boss motes
//   XP       : spawnBudget kills (35 to 45) + boss; "lean" = 35 kills in budget proportions

import { BALANCE as B } from '../src/data/balance.js';
import { ENEMIES, BOSSES } from '../src/data/enemies.js';
import { SKILLS, SKILL_ORDER } from '../src/data/skills.js';
import { ITEMS, SHOP, CHESTS, EXPECTED_GEAR, LANTERN_UPGRADES, QUEST_REWARDS, RARITY } from '../src/data/items.js';
import { SCRIPT } from '../src/data/script.js';

const MD = process.argv.includes('--md');
const BUILDS = process.argv.includes('--builds');
const UPTIME = 0.6;
const TARGET = { mobHits: [2, 5], playerHits: [6, 12], bossTtk: [90, 150], killsLean: 35 };
const AI = ['chaser', 'charger', 'ranged', 'turret', 'swarm', 'shielded', 'grabber', 'trail', 'gust', 'homing', 'lurker'];
const ENEMY_KEYS = ['sudskipper', 'peg_gull', 'billow', 'thornurchin', 'kelp_creeper', 'spitlily', 'blotling', 'quillback',
  'waxward', 'cindermoth', 'slagsnail', 'bellowback', 'bilgerat', 'prowhead', 'netwright', 'stillwisp', 'rodelink', 'hushfish'];
const BOSS_KEYS = ['coppertub', 'tanglecrown', 'foolscap', 'coldforge', 'mournsail', 'old_fathom'];

const problems = [];
const bad = (msg) => problems.push(msg);
const within = (v, [lo, hi]) => v >= lo && v <= hi;

// ---------------------------------------------------------------- helpers
function alloc(level, mix = [0.4, 0.4, 0.2]) {
  const p = B.perLevel.points * (level - 1);
  const flame = Math.round(p * mix[0]);
  const glass = Math.min(p - flame, Math.round(p * mix[1]));
  return { flame, glass, oil: p - flame - glass };
}
function gearFor(ch) {
  const ids = [...EXPECTED_GEAR[ch]];
  for (let c = 1; c < ch; c++) ids.push(LANTERN_UPGRADES[c]);
  const s = {};
  for (const id of ids) for (const [k, v] of Object.entries(ITEMS[id].stats)) s[k] = (s[k] || 0) + v;
  return s;
}
const sheet = (ch, level, mix) => B.playerStats(level, alloc(level, mix), gearFor(ch));

// Basic swings (in combo order) needed to thaw a mob. No crits, no skills: the worst honest case.
function hitsToThaw(p, e) {
  let hp = e.hp, n = 0;
  while (hp > 0 && n < 99) { hp -= B.damage(p.atk, B.combo[n % B.combo.length].mult, e.def); n++; }
  return n;
}
// How many hits of this attack value empty Kes's HP bar (real ratio; 8.4 = falls on the 9th hit).
const hitsToFall = (p, atkValue) => p.hp / B.damage(atkValue, 1, p.def);

function comboStats(p, def) {
  const critAvg = 1 + p.crit * (B.crit.mult - 1);
  let dmg = 0, ms = 0;
  for (const h of B.combo) { dmg += B.damage(p.atk, h.mult, def) * critAvg; ms += h.ms + (h.hitstop * 1000) / 60; }
  return { dmg, ms, dps: dmg / (ms / 1000) };
}

// Boss fight stepped at 0.1 s. Returns seconds to settle the boss.
function bossTtk(p, boss, ch, useSkills) {
  const basicDps = comboStats(p, boss.def).dps * UPTIME;
  const rotation = [];
  if (useSkills) {
    const dmgSkills = { flare_arc: 1, ember_lob: 1, coalstep: 1, tollring: 1 }; // wickguard = defence, emberwake = see note
    for (const id of SKILL_ORDER) {
      const s = SKILLS[id];
      if (!dmgSkills[id] || s.chapter > ch) continue;
      let power = s.power;
      if (id === 'coalstep') power += 2 * s.params.trailPower; // boss stands in the trail for about two ticks
      rotation.push({ id, cost: s.cost, cd: s.cooldownMs / 1000 / UPTIME, ready: 0,
        dmg: B.damage(p.atk, power * p.skillPower, boss.def) });
    }
    rotation.sort((a, b) => b.dmg / b.cost - a.dmg / a.cost);
  }
  let hp = boss.hp, t = 0, ember = p.ember, nextChunk = 1 - B.emberRegen.bossChunk.everyHpFrac;
  const dt = 0.1;
  while (hp > 0 && t < 999) {
    t += dt;
    hp -= basicDps * dt;
    ember = Math.min(p.ember, ember + p.emberRegen * dt);
    for (const s of rotation) {
      if (t >= s.ready && ember >= s.cost) { ember -= s.cost; hp -= s.dmg; s.ready = t + s.cd; }
    }
    while (hp / boss.hp <= nextChunk && nextChunk > 0) {
      ember = Math.min(p.ember, ember + B.emberRegen.bossChunk.ember);
      nextChunk -= B.emberRegen.bossChunk.everyHpFrac;
    }
  }
  return t;
}

function levelAfter(startLevel, xp) {
  let l = startLevel, pool = xp;
  while (l < B.levelCap && pool >= B.xpForLevel(l)) { pool -= B.xpForLevel(l); l++; }
  return { level: l, left: pool, frac: l < B.levelCap ? pool / B.xpForLevel(l) : 0 };
}

// ---------------------------------------------------------------- data validation
function validate() {
  const ascii = (s) => /^[\x20-\x7e]*$/.test(s);
  const allText = [];
  for (const k of ENEMY_KEYS) {
    const e = ENEMIES[k];
    if (!e) { bad(`missing enemy ${k}`); continue; }
    if (e.sprite !== k) bad(`${k}: sprite must equal key`);
    if (!AI.includes(e.ai)) bad(`${k}: unknown ai ${e.ai}`);
    for (const f of ['hp', 'atk', 'def', 'spd', 'xp', 'ember']) if (typeof e[f] !== 'number') bad(`${k}: ${f} not a number`);
    if (!(Array.isArray(e.coins) && e.coins.length === 2 && e.coins[0] <= e.coins[1])) bad(`${k}: coins`);
    for (const d of e.drops) if (!ITEMS[d.item]) bad(`${k}: drop ${d.item} is not an item`);
    if (e.params.telegraphMs < B.mobTelegraphMinMs) bad(`${k}: telegraph under ${B.mobTelegraphMinMs} ms`);
    if (e.params.aggro > 120) bad(`${k}: aggro ${e.params.aggro} could fire from off-screen`);
    if (e.spd >= B.baseStats.spd) bad(`${k}: walks faster than Kes`);
    allText.push(e.name);
  }
  if (Object.keys(ENEMIES).length !== 18) bad(`expected 18 enemies, found ${Object.keys(ENEMIES).length}`);
  for (const k of BOSS_KEYS) {
    const b = BOSSES[k];
    if (!b) { bad(`missing boss ${k}`); continue; }
    if (b.phase2At !== 0.5) bad(`${k}: phase2At must be 0.5`);
    if (!Object.keys(b.patternDmg).length) bad(`${k}: no patternDmg`);
    allText.push(b.name);
  }
  for (const [id, s] of Object.entries(SKILLS)) {
    if (s.desc.length > 60) bad(`skill ${id}: desc ${s.desc.length} chars`);
    allText.push(s.name, s.desc);
  }
  if (SKILL_ORDER.length !== 6) bad('six skills expected');
  SCRIPT.chapters.forEach((c, i) => {
    const s = SKILLS[SKILL_ORDER[i]];
    if (c.unlock && c.unlock.skill !== s.name) bad(`ch${i + 1}: script unlocks ${c.unlock.skill}, data has ${s.name}`);
    if (c.unlock && c.unlock.skillAt !== s.unlockAt) bad(`ch${i + 1}: unlockAt mismatch`);
    const up = LANTERN_UPGRADES[i + 1];
    if (up && c.unlock && ITEMS[up].name !== c.unlock.upgrade) bad(`ch${i + 1}: lantern part name mismatch`);
    const q = c.quest && c.quest.sideQuest;
    if (q) {
      const key = q.enemy.toLowerCase().replace(/ /g, '_');
      const have = (B.spawnBudget[i + 1] || {})[key] || 0;
      if (have < q.count + 2) bad(`ch${i + 1}: side quest needs ${q.count} ${key}, budget has ${have}`);
      if (!QUEST_REWARDS[i + 1]) bad(`ch${i + 1}: no quest reward`);
    }
  });
  const slots = { pole: 0, coat: 0, charm: 0 }, rar = {};
  for (const [id, it] of Object.entries(ITEMS)) {
    if (it.desc.length > 60) bad(`item ${id}: desc ${it.desc.length} chars`);
    if (!RARITY[it.rarity]) bad(`item ${id}: rarity ${it.rarity}`);
    if (!it.icon) bad(`item ${id}: no icon`);
    if (it.type === 'gear') { slots[it.slot]++; rar[it.rarity] = (rar[it.rarity] || 0) + 1; }
    allText.push(it.name, it.desc);
  }
  for (const s of Object.keys(slots)) if (slots[s] < 6) bad(`fewer than 6 ${s} items`);
  if (Object.keys(rar).length !== 4) bad('gear must use all 4 rarities');
  for (const [ch, ids] of Object.entries(SHOP)) for (const id of ids) if (!ITEMS[id]) bad(`shop ${ch}: ${id} missing`);
  for (const [ch, list] of Object.entries(CHESTS)) for (const c of list) for (const id of c.items) if (!ITEMS[id]) bad(`chest ${c.id}: ${id} missing`);
  for (const [ch, q] of Object.entries(QUEST_REWARDS)) for (const id of q.items) if (!ITEMS[id]) bad(`quest ${ch}: ${id} missing`);
  for (const t of allText) if (!ascii(t)) bad(`non-ASCII text: ${t}`);
  for (let ch = 1; ch <= 6; ch++) {
    const mobs = ENEMY_KEYS.filter((k) => ENEMIES[k].chapter === ch);
    if (mobs.length !== 3) bad(`ch${ch}: needs 3 mobs`);
    for (const k of mobs) if (!(k in B.spawnBudget[ch])) bad(`ch${ch}: ${k} not in spawnBudget`);
  }
  if (B.combo.map((c) => c.ms).join('/') !== '280/280/420') bad('combo timing must be 280/280/420');
  return { slots, rar, gearCount: slots.pole + slots.coat + slots.charm };
}

// ---------------------------------------------------------------- per chapter
const pad = (s, n) => String(s).padEnd(n);
const lpad = (s, n) => String(s).padStart(n);
const out = [];
const say = (s = '') => out.push(s);
const summary = [];
const info = validate();

for (let ch = 1; ch <= 6; ch++) {
  const { in: lin, out: lout } = B.chapterLevels[ch - 1];
  const bossLvl = lout - 1;
  const pIn = sheet(ch, lin), pBoss = sheet(ch, bossLvl);
  const bossKey = BOSS_KEYS[ch - 1], boss = BOSSES[bossKey];
  const title = SCRIPT.chapters[ch - 1].hollowName;

  say(`CHAPTER ${ch}  ${title}   (enter L${lin}, boss at L${bossLvl}, exit L${lout})`);
  const row = (tag, p) => `  Kes ${pad(tag, 9)} L${lpad(p.level, 2)}  HP ${lpad(p.hp, 3)}  ATK ${lpad(p.atk, 3)}  DEF ${lpad(p.def, 2)}  EMBER ${lpad(p.ember, 3)}  crit ${(p.crit * 100).toFixed(0)}%  skill x${p.skillPower.toFixed(2)}`;
  say(row('at entry', pIn));
  say(row('at boss', pBoss) + `   gear: ${EXPECTED_GEAR[ch].map((id) => ITEMS[id].name).join(' + ')}`);
  say(`  ${pad('mob', 13)}${pad('ai', 9)}${lpad('HP', 4)} ${lpad('ATK', 4)} ${lpad('DEF', 4)}  ${pad('hits to thaw', 13)}${pad('hits Kes takes', 15)}${lpad('xp', 4)}  budget`);

  const mobs = ENEMY_KEYS.filter((k) => ENEMIES[k].chapter === ch);
  let xpBudget = 0, kills = 0, coinsBudget = 0;
  let mobHitRange = [99, 0], takeRange = [99, 0];
  for (const k of mobs) {
    const e = ENEMIES[k], n = B.spawnBudget[ch][k];
    const hA = hitsToThaw(pIn, e), hB = hitsToThaw(pBoss, e);
    const tA = hitsToFall(pIn, e.atk * (e.params.dmgMult || 1)), tB = hitsToFall(pBoss, e.atk * (e.params.dmgMult || 1));
    for (const h of [hA, hB]) { if (!within(h, TARGET.mobHits)) bad(`ch${ch} ${k}: ${h} hits to thaw`); mobHitRange = [Math.min(mobHitRange[0], h), Math.max(mobHitRange[1], h)]; }
    for (const t of [tA, tB]) { if (!within(t, TARGET.playerHits)) bad(`ch${ch} ${k}: Kes takes ${t.toFixed(1)} hits`); takeRange = [Math.min(takeRange[0], t), Math.max(takeRange[1], t)]; }
    xpBudget += e.xp * n; kills += n; coinsBudget += n * (e.coins[0] + e.coins[1]) / 2;
    say(`  ${pad(e.name, 13)}${pad(e.ai, 9)}${lpad(e.hp, 4)} ${lpad(e.atk, 4)} ${lpad(e.def, 4)}  ${pad(hA === hB ? hA : `${hA} -> ${hB}`, 13)}${pad(`${tA.toFixed(1)} -> ${tB.toFixed(1)}`, 15)}${lpad(e.xp, 4)}  x${n}`);
  }
  if (kills < 35 || kills > 45) bad(`ch${ch}: spawn budget ${kills} outside 35-45`);

  // Boss
  const ttkBasic = bossTtk(pBoss, boss, ch, false), ttkSkills = bossTtk(pBoss, boss, ch, true);
  for (const [tag, t] of [['basic only', ttkBasic], ['with skills', ttkSkills]]) if (!within(t, TARGET.bossTtk)) bad(`ch${ch} ${bossKey}: TTK ${tag} ${t.toFixed(0)} s`);
  const pats = Object.entries(boss.patternDmg).filter(([, v]) => v > 0);
  const patTxt = pats.map(([n, v]) => `${n} ${B.damage(v, 1, pBoss.def)}`).join(', ');
  const worst = Math.max(...pats.map(([, v]) => v)), least = Math.min(...pats.map(([, v]) => v));
  const bossHits = [hitsToFall(pBoss, worst), hitsToFall(pBoss, least)];
  if (bossHits[0] < 3.5) bad(`ch${ch} ${bossKey}: hardest pattern downs Kes in ${bossHits[0].toFixed(1)} hits`);
  say(`  BOSS ${boss.name}: HP ${boss.hp}  DEF ${boss.def}  settle time @60% uptime: ${ttkBasic.toFixed(0)} s basic only, ${ttkSkills.toFixed(0)} s with skills`);
  say(`       damage to Kes: contact ${B.damage(boss.contactDmg, 1, pBoss.def)}, ${patTxt}`);
  say(`       Kes falls after ${bossHits[0].toFixed(1)} (hardest) to ${bossHits[1].toFixed(1)} (lightest) pattern hits; a Salt Toffee restores ${Math.round(pBoss.hp * ITEMS.salt_toffee.effect.healPct)} HP`);

  // XP
  const need = B.xpToReach(lout) - B.xpToReach(lin);
  const lean = xpBudget * (TARGET.killsLean / kills);
  const preBoss = levelAfter(lin, xpBudget), full = levelAfter(lin, xpBudget + boss.xp);
  const leanEnd = levelAfter(lin, lean + boss.xp), leanPre = levelAfter(lin, lean);
  const greedy = levelAfter(lin, xpBudget * (45 / kills) + boss.xp + QUEST_REWARDS[ch].xp);
  if (full.level < lout) bad(`ch${ch}: main path XP ${xpBudget + boss.xp} does not reach L${lout} (need ${need})`);
  if (leanEnd.level < lout) bad(`ch${ch}: 35-kill path ends at L${leanEnd.level}, wants L${lout}`);
  if (leanPre.level < bossLvl - 1 || preBoss.level > bossLvl + 1) bad(`ch${ch}: boss level drift (lean L${leanPre.level}, full L${preBoss.level}, expected L${bossLvl})`);
  if (greedy.level > lout + 1) bad(`ch${ch}: 45 kills + quest overshoots to L${greedy.level}`);
  say(`  XP: ${kills} mobs ${xpBudget} + boss ${boss.xp} = ${xpBudget + boss.xp}  vs  ${need} needed for L${lin} -> L${lout}   => reach boss at L${preBoss.level}, leave at L${full.level} (+${(full.frac * 100).toFixed(0)}%)`);
  say(`      35 kills only: boss at L${leanPre.level}, leave at L${leanEnd.level}.  45 kills + side quest: leave at L${greedy.level} (+${(greedy.frac * 100).toFixed(0)}%)`);

  // Coins
  const chestCoins = CHESTS[ch].reduce((a, c) => a + c.coins, 0);
  const income = Math.round(coinsBudget + boss.coins + chestCoins);
  const nextGear = SHOP[ch + 1] ? SHOP[ch + 1].filter((id) => ITEMS[id].type === 'gear') : [];
  const nextCost = nextGear.reduce((a, id) => a + ITEMS[id].price, 0);
  const poleCoat = nextGear.filter((id) => ITEMS[id].slot !== 'charm').reduce((a, id) => a + ITEMS[id].price, 0);
  if (SHOP[ch + 1] && income < poleCoat + 100) bad(`ch${ch}: income ${income} cannot buy next pole + coat (${poleCoat}) and supplies`);
  say(`  COINS: mobs ${Math.round(coinsBudget)} + boss ${boss.coins} + chests ${chestCoins} = ${income} (+${QUEST_REWARDS[ch].coins} side quest)` +
      (SHOP[ch + 1] ? `;  next chapter's pole + coat cost ${poleCoat}, all three slots ${nextCost}` : ''));

  if (BUILDS) {
    for (const [name, mix] of [['all FLAME', [1, 0, 0]], ['all GLASS', [0, 1, 0]], ['all OIL', [0, 0, 1]]]) {
      const p = sheet(ch, bossLvl, mix);
      say(`      build ${pad(name, 9)}: ATK ${lpad(p.atk, 3)} HP ${lpad(p.hp, 3)} DEF ${lpad(p.def, 2)} EMBER ${lpad(p.ember, 3)} -> boss ${bossTtk(p, boss, ch, true).toFixed(0)} s, falls after ${hitsToFall(p, worst).toFixed(1)} hardest hits`);
    }
  }
  say();
  summary.push({ ch, lin, lout, bossLvl, mobHp: [Math.min(...mobs.map((k) => ENEMIES[k].hp)), Math.max(...mobs.map((k) => ENEMIES[k].hp))],
    mobAtk: [Math.min(...mobs.map((k) => ENEMIES[k].atk)), Math.max(...mobs.map((k) => ENEMIES[k].atk))],
    mobHitRange, takeRange, boss: boss.name, bossHp: boss.hp, ttkBasic, ttkSkills, xpHave: xpBudget + boss.xp, need, kills });
}

say('SUMMARY');
say(MD ? '| Ch | Lv in>out | Mob HP | Mob ATK | Hits to thaw | Hits Kes takes | Boss | Boss HP | Settle s (basic / +skills) | Path XP / needed |'
       : 'Ch  Lv in>out  Mob HP     Mob ATK   thaw  Kes takes   Boss         Boss HP  settle s basic/+skills  path XP / needed');
if (MD) say('|---|---|---|---|---|---|---|---|---|---|');
for (const s of summary) {
  const cells = [s.ch, `${s.lin}>${s.lout}`, `${s.mobHp[0]}-${s.mobHp[1]}`, `${s.mobAtk[0]}-${s.mobAtk[1]}`, `${s.mobHitRange[0]}-${s.mobHitRange[1]}`,
    `${s.takeRange[0].toFixed(1)}-${s.takeRange[1].toFixed(1)}`, s.boss, s.bossHp, `${s.ttkBasic.toFixed(0)} / ${s.ttkSkills.toFixed(0)}`, `${s.xpHave} / ${s.need}`];
  say(MD ? `| ${cells.join(' | ')} |`
         : `${pad(cells[0], 4)}${pad(cells[1], 11)}${pad(cells[2], 11)}${pad(cells[3], 10)}${pad(cells[4], 6)}${pad(cells[5], 12)}${pad(cells[6], 13)}${pad(cells[7], 9)}${pad(cells[8], 24)}${cells[9]}`);
}
say();
say(`Gear pieces: ${info.gearCount} (poles ${info.slots.pole}, coats ${info.slots.coat}, charms ${info.slots.charm}; ` +
    Object.entries(info.rar).map(([k, v]) => `${k} ${v}`).join(', ') + `).  Total XP to L${B.levelCap}: ${B.xpToReach(B.levelCap)}.`);
say(problems.length ? `FAILED ${problems.length} check(s):\n  - ` + problems.join('\n  - ')
                    : 'ALL CHECKS PASSED: mobs 2-5 hits, Kes takes 6-12 mob hits, boss 90-150 s, main path reaches every exit level.');
console.log(out.join('\n'));
process.exit(problems.length ? 1 : 0);
