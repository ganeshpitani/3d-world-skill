# 3d-world-skill

**3d-world-reel**: a Claude Code skill for 9:16 Tanglish voiceover history / explainer reels. It builds a fully procedural
three.js world (terrain, river, canal, paddy, trees, clouds, birds, interiors) with painted 2D paper cut-out characters,
floating 3D labels that auto-fit inside the frame, word-synced captions, spring camera moves and a beat every < 2 s,
then captures the film to MP4 in headless Chrome with your voice.

Built from the **Cotton Dora - Dowleswaram Anicut** reel (v3, 87.95 s, 32 shots).

- `SKILL.md`: the skill entry point
- `references/`: workflow, API, lessons (every error made on Cotton Dora v1 → v3 and its fix)
- `template/`: the project to copy for each new reel (boots with any script)
- `examples/cotton-dora/`: the reference film's script, timing, shots and contact sheet

Install: copy this folder to `~/.claude/skills/3d-world-reel`.

Third-party: three.js (MIT, `template/vendor/LICENSE-three.txt`), Inter and Caladea fonts (SIL Open Font License).
