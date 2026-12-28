# Wahj (وهج) — Claude Code guide

Offline-first 3D action game. Read this before editing. The rules below override any skill default, including skills that scaffold Vite or TypeScript.

## Architecture (keep it)

- Vanilla JavaScript ES modules + Three.js r170 (`assets/three-runtime.js`). No bundler, no transpiler, no TypeScript. The site serves `index.html` directly.
- Entry: `index.html` loads `assets/entry.js` (language gate), which imports `assets/game.js`.
- `assets/game.js`: simulation, GLB loader, pooled effects, AI, classes, equipment, checkpoints, input, animation loop.
- Rendering and world: `camera.js`, `viewmodel.js`, `horizon.js`, `arena.js`, `arts.js`, `hazards.js`, `danger.js`.
- UI and meta: `lobby.js`, `journey.js`, `embers.js`, `season.js`, `locale.js`, `market.js`, `armory.js`, `gear.js`, `player-panel.js`, `control-layout.js`, `tuning.js`.
- Audio: `voice.js` and the existing Web Audio cues. Prefer procedural Web Audio. Do not add paid audio APIs.
- Network (existing, keep working): `rooms.js`, `lan.js`, `coop.js`, `coop-server.cjs`, `party.js`. See `MULTIPLAYER.md`.
- Android: native WebView wrapper in `android/` (`com.wahjstudio.wahj`, `Duel.java`), Gradle 8.13, SDK 36, JDK 21. This is not Capacitor. Do not introduce Capacitor.
- Version string lives in one place: `export const version` in `assets/guest-save.js`. The lobby and combat badges (`.build-badge`) and the Android `versionName` read it.
- `sw.js` precaches shipped files. If you add a runtime file under `assets/`, `models/`, or `icons/`, add it to the `sw.js` precache list and bump the cache suffix.
- Older hashed bundles (`assets/index-CUwd7Cxh.js`) are not the active entry. Do not edit them.

Do not rewrite the project into Vite, TypeScript, React, or a new engine. Do not delete existing modes, classes, saves, or menus.

## Commands

```
npm test                         # node simulation suite + node tests/ranks.mjs
node tests/ranks.mjs             # ranks / storage checks
npm run test:browser             # Playwright mobile, language, touch (includes tests/v11-touch.cjs)
node tests/v11-touch.cjs
node tests/v111-touch.cjs
npm run lan                      # local server: node lan.cjs
node tools/capture-store.cjs --draft
gradle -p android assembleDebug  # Android debug APK, if Gradle is on PATH
```

Playwright is not a project dependency. Browser tests do `require("playwright")` and launch `process.env.CHROMIUM_PATH`. On this PC:

```
$env:NODE_PATH = "C:\Users\User\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules"
$env:CHROMIUM_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"
```

Refresh PATH from the User and Machine registry before running tools if a command is not found.

## Hard rules

1. The in-game name is **وهج** / **Wahj**. Never add `2` or `II` to the visible name. The npm package name `wahaj-ii` is an internal id; do not surface it.
2. **100% free v1.** The in-game shop/market (سوق اللعبة) uses in-game gold and gameplay rewards only. Never add real-money IAP, a billing SDK, store checkout, or paid prompts.
3. Never name any outside game franchise as a reference anywhere: code, comments, UI, commits, or docs. Describe Wahj only in its own terms.
4. Full 3D, target 60 FPS on Samsung Galaxy S24 Ultra and iPad. Keep auto-quality scaling (floor 0.75) and the existing crisp touch controls and button layout.
5. Bilingual Arabic and English (`ar` / `en`). Arabic UI must stay RTL (`dir="rtl"`). Every new player-facing string needs both languages.
6. Keep modules separable so Phase 2 online multiplayer and voice chat can land later. Do not break offline play.
7. Keep the visible version badge at the top inside the game. Do not put a private personal email in the Feedback UI.
8. Never declare the work done without running `npm test` and checking rendered Playwright screenshots with zero console or runtime errors.

## Skills

Global Claude skills are in `C:\Users\User\.claude\skills\`:

- Use `threejs-game-director`, `threejs-aaa-graphics-builder`, `threejs-aaa-vfx-builder`, `threejs-game-ui-designer`, `threejs-gameplay-systems`, `threejs-debug-profiler`, `threejs-qa-release`.
- `threejs-gameplay-systems` may suggest a Vite/TS scaffold. Ignore that. Stay on the existing vanilla modules.
- `threejs-3d-generator`, `threejs-image-generator`, and `threejs-audio-generator` call paid external APIs (Tripo, Gemini, ElevenLabs). Do not use them and do not add API keys. Use procedural geometry, canvas/SVG art, and Web Audio.

## Planned overhaul (branch `feature/wahj-v1.2-claude-overhaul`)

Backup tag `v1.1.2-backup` points at `290e5a1`. Do not push or publish.

- Phase A: lighting, atmosphere, combat feel, and ground rings — white under the player, orange under regular monsters, red under bosses, blue under a boss that joined as an ally, plus a distinct join animation and celebratory sound.
- Phase B: custom drawn SVG/canvas skill icons for every skill of every playable character, and a polished bilingual mobile HUD.
- Phase C: overhaul the in-game shop/market with gold-only purchases, categories, rarity, before/after stats, and visible gameplay impact.

Commit after each green phase. Baseline screenshots: `qa-screenshots/before/`. After screenshots: `qa-screenshots/after/`.
