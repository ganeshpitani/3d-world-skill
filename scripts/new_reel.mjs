// Start a new reel project from this skill's template (cross-platform):
//   node <skill>/scripts/new_reel.mjs "<project folder>/reel"
// Refuses to overwrite an existing folder. Never work inside the skill folder itself.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dest = process.argv[2];
if (!dest) { console.error('usage: node scripts/new_reel.mjs "<project>/reel"'); process.exit(1); }
const to = path.resolve(dest);
if (fs.existsSync(to) && fs.readdirSync(to).length) { console.error(`${to} already exists and is not empty — pick a new folder`); process.exit(1); }
if (to.startsWith(SKILL)) { console.error('do not create the reel inside the skill folder'); process.exit(1); }
fs.cpSync(path.join(SKILL, 'template'), to, { recursive: true });
for (const d of ['data', 'work', 'review', 'renders']) fs.mkdirSync(path.join(to, d), { recursive: true });
console.log(`new reel at ${to}\nnext: cd into it, then node tools/prep_audio.mjs "../voice.wav" (or python tools/estimate.py work/script.txt for draft timing)`);
