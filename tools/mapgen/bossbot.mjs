// tools/bot.mjs with the EXPECTED_GEAR, lantern parts and skills a player really has at that chapter's boss
// (the plain bot fights in starting gear). Same flags. usage: node tools/mapgen/bossbot.mjs --chapter 2 --level 9 --port 8411
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..'), args = process.argv.slice(2), ch = +(args[args.indexOf('--chapter') + 1] || 1);
const { EXPECTED_GEAR, LANTERN_UPGRADES } = await import(pathToFileURL(path.join(root, 'src/data/items.js')).href); const { SKILLS } = await import(pathToFileURL(path.join(root, 'src/data/skills.js')).href);
const [pole, coat] = EXPECTED_GEAR[ch], parts = Object.entries(LANTERN_UPGRADES).filter(([n]) => +n < ch).map(e => e[1]), skills = Object.keys(SKILLS).filter(s => SKILLS[s].chapter <= ch);
const patch = `g.G.pd.gear.pole='${pole}'; g.G.pd.gear.coat='${coat}'; g.G.pd.owned.push('${pole}','${coat}'); g.G.pd.parts=${JSON.stringify(parts)}; g.G.pd.skills=${JSON.stringify(skills)}; g.G.pd.skill='flare_arc'; g.G.pd.items.salt_toffee=5; await d.warp(`;
let src = fs.readFileSync(path.join(root, 'tools/bot.mjs'), 'utf8').replace('await d.warp(', () => patch).replace(/const root = [^\n]+/, () => `const root = ${JSON.stringify(root)};`);
const f = `/tmp/bossbot_${process.pid}.mjs`; fs.writeFileSync(f, src); const r = spawnSync('node', [f, ...args], { stdio: 'inherit' }); fs.unlinkSync(f); process.exit(r.status);
