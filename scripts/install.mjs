// Install / update this skill for Google Antigravity and/or Claude Code (cross-platform):
//   node scripts/install.mjs                     -> Antigravity global:   ~/.gemini/config/skills/3d-world-reel
//   node scripts/install.mjs --workspace <dir>   -> Antigravity workspace: <dir>/.agents/skills/3d-world-reel
//   node scripts/install.mjs --claude            -> Claude Code:          ~/.claude/skills/3d-world-reel
// Flags can be combined. Re-running replaces the old copy (the .git folder is never copied).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), NAME = '3d-world-reel';
const a = process.argv.slice(2), targets = [];
const wi = a.indexOf('--workspace');
if (wi >= 0) { if (!a[wi + 1]) { console.error('--workspace needs a folder'); process.exit(1); } targets.push(path.resolve(a[wi + 1], '.agents', 'skills', NAME)); }
if (a.includes('--claude')) targets.push(path.join(os.homedir(), '.claude', 'skills', NAME));
if (!targets.length || a.includes('--antigravity')) targets.push(path.join(os.homedir(), '.gemini', 'config', 'skills', NAME));
for (const to of targets) {
  if (path.resolve(to) === SKILL) { console.log(`skip ${to} (that is this copy)`); continue; }
  fs.rmSync(to, { recursive: true, force: true });
  fs.cpSync(SKILL, to, { recursive: true, filter: (src) => !/[\\/]\.git([\\/]|$)/.test(src.slice(SKILL.length)) });
  console.log(`installed ${to}`);
}
