// Text-fit check: every script line must wrap to at most 3 lines in the dialogue box (4 is the hard limit the box can draw).
// usage: node tools/check_text.mjs      exit 1 if any line needs more than 3 lines or a word is wider than the box.
import path from 'node:path'; import { pathToFileURL } from 'node:url';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const imp = p => import(pathToFileURL(path.join(root, p)).href);
const { wrap, measure } = await imp('src/engine/font.js'); const { SCRIPT, ENDING, POSTGAME } = await imp('src/data/script.js');
const W = 400, BOX = W - 8, NARR = BOX - 26, TALK = BOX - 62;
let bad = 0, n = 0, max = 0;
const check = (l, where) => { n++; const w = (!l.who || l.who === 'Narrator') ? NARR : TALK; const ls = wrap(l.text, w); max = Math.max(max, ls.length);
  if (ls.length > 3 || ls.some(s => measure(s) > w)) { bad++; console.log(`TOO LONG (${ls.length} lines) ${where}: ${l.text}`); } };
for (const c of SCRIPT.chapters) {
  for (const k of ['intro', 'hollowEnter', 'midpoint', 'bossIntro', 'bossDefeat', 'outro']) (c[k] || []).forEach((l, i) => check(l, `ch${c.id}.${k}[${i}]`));
  for (const npc of c.town.npcs) npc.lines.forEach((t, i) => check({ who: npc.id, text: t }, `ch${c.id}.town.${npc.id}[${i}]`));
  const sq = c.quest.sideQuest; if (sq) { check({ who: 'Narrator', text: 'New task: ' + sq.title + '. ' + sq.objective + '.' }, `ch${c.id}.side.offer`); check({ who: 'Narrator', text: sq.title + ' is done. ' + sq.rewardText }, `ch${c.id}.side.reward`); }
  if (measure(c.quest.objective) > 236) console.log(`note: ch${c.id} objective is shortened with ".." on the HUD (${measure(c.quest.objective)} px): full text is in the Log tab`);
}
for (const p of POSTGAME) p.lines.forEach((t, i) => { check({ who: p.id, text: t }, `postgame.${p.id}[${i}]`); if (t.length > 110 || /[^ -~]/.test(t)) { bad++; console.log(`over 110 characters or not ASCII postgame.${p.id}[${i}]`); } });
ENDING.forEach((l, i) => check(l, `ending[${i}]`));
console.log(`${n} lines checked, longest wraps to ${max} lines, ${bad} too long`); process.exit(bad ? 1 : 0);
