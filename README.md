# 3d-world-skill

**3d-world-reel**: an agent skill (Google Antigravity and Claude Code) for 9:16 Tanglish voiceover history / explainer reels.
It builds a fully procedural three.js world (terrain, river, canal, paddy, trees, clouds, birds, interiors) with painted
2D paper cut-out characters, floating 3D labels that auto-fit inside the frame, word-synced captions, spring camera moves
and a beat every < 2 s, then captures the film to MP4 in headless Chrome with your voice.

Built from the **Cotton Dora - Dowleswaram Anicut** reel (v3, 87.95 s, 32 shots).

- `SKILL.md`: the skill entry point (name + description frontmatter, works in both agents)
- `references/`: workflow, API, lessons (every error made on Cotton Dora v1 → v3 and its fix)
- `template/`: the project to copy for each new reel (boots with any script)
- `examples/cotton-dora/`: the reference film's script, timing, shots and contact sheet
- `scripts/`: `install.mjs` (install / update), `new_reel.mjs` (start a reel from the template)

## Install

```bash
git clone https://github.com/ganeshpitani/3d-world-skill.git
cd 3d-world-skill
node scripts/install.mjs                          # Antigravity, all projects: ~/.gemini/config/skills/3d-world-reel
node scripts/install.mjs --workspace "D:/my reel"  # Antigravity, one project:  "D:/my reel/.agents/skills/3d-world-reel"
node scripts/install.mjs --claude                 # Claude Code:               ~/.claude/skills/3d-world-reel
```
Update later with `git pull` and the same install command. Restart the agent session so it re-reads the skills list.

Then ask the agent for a reel "in the 3D world style" / "like the Cotton Dora video", or give it a topic, a script or a voice.wav.

Requirements: Node 22+, ffmpeg + ffprobe on PATH, Google Chrome or Microsoft Edge, Python 3 with `faster_whisper`.
In Antigravity, commands that start Chrome (`tools/capture.mjs`) may need to run outside the terminal sandbox.

Third-party: three.js (MIT, `template/vendor/LICENSE-three.txt`), Inter and Caladea fonts (SIL Open Font License).
