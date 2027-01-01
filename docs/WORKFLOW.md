# Working on Wahj: the details

`CLAUDE.md` is the short index and holds the hard rules. This file holds everything that was too long for it.

## Architecture (keep it)

- Vanilla JavaScript ES modules + Three.js r170 (`assets/three-runtime.js`). No bundler, no transpiler, no TypeScript. The site serves `index.html` directly.
- Entry: `index.html` loads `assets/entry.js` (language gate), which imports `assets/game.js`.
- `assets/game.js`: simulation, GLB loader, pooled effects, AI, classes, equipment, checkpoints, input, animation loop.
- Balance numbers: `assets/balance.js`. Data only.
- Rendering and world: `camera.js`, `viewmodel.js`, `horizon.js`, `arena.js`, `arts.js`, `hazards.js`, `danger.js`.
- UI and meta: `lobby.js`, `journey.js`, `embers.js`, `season.js`, `locale.js`, `words.js`, `market.js`, `armory.js`, `gear.js`, `player-panel.js`, `control-layout.js`, `tuning.js` (screen, sound and control options, not balance).
- Audio: `voice.js` and the existing Web Audio cues. Prefer procedural Web Audio. Do not add paid audio APIs.
- Network (existing, keep working): `rooms.js`, `lan.js`, `coop.js`, `coop-server.cjs`, `party.js`. See `MULTIPLAYER.md`.
- Android: native WebView wrapper in `android/` (`com.wahjstudio.wahj`, `Duel.java`), Gradle 8.13, SDK 36, JDK 21. This is not Capacitor. Do not introduce Capacitor.
- Older hashed bundles (`assets/index-CUwd7Cxh.js`) are not the active entry. Do not edit them.
- Do not rewrite the project into Vite, TypeScript, React, or a new engine. Do not delete existing modes, classes, saves, or menus.

More: `ARCHITECTURE.md` (runtime map), `KNOWN_ISSUES.md`, `ASSET_LICENSES.md`, `SUPERVISION.md` (roles, review and report format).

## Version, badge and offline cache

- The version lives in one place: `export const version` in `assets/guest-save.js`. The lobby and combat badges (`.build-badge`) and the Android `versionName` read it.
- `sw.js` lists every shipped file. After adding a file under `assets/`, `models/` or `icons/`, add it to that list. After changing any listed file, raise the cache suffix, or installed copies keep the old one. Two tests name the suffix: `tests/guest.mjs` and `tests/v14-batch4.mjs`.

## Commands

```
npm test                         # node simulation suite + node tests/ranks.mjs
node tests/ranks.mjs             # ranks / storage checks
npm run test:browser             # Playwright: mobile, language, touch and more (includes tests/v11-touch.cjs)
npm run test:party               # several browsers in one room
node tests/v11-touch.cjs
node tests/v111-touch.cjs
npm run bench                    # fixed-scene speed, see below
npm run lan                      # local server: node lan.cjs
node tools/capture-store.cjs --draft
node tools/anim-preview.cjs      # side page for animation packs, see docs/ANIMATION_PREVIEW.md
gradle -p android assembleDebug  # Android debug APK, if Gradle is on PATH
```

Playwright is not a project dependency. Browser tests do `require("playwright")` and launch `process.env.CHROMIUM_PATH`. On this PC:

```
$env:NODE_PATH = "C:\Users\User\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules"
$env:CHROMIUM_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"
```

Refresh PATH from the User and Machine registry before running tools if a command is not found. Run at most two browser suites at once on the laptop. Some suites rewrite pictures under `evidence/`: restore the ones you did not mean to change.

## Changing the balance

1. The change needs the owner's yes. Add it to `docs/DECISIONS.md`.
2. Change the number in `assets/balance.js`. If a text on the screen repeats it, change the text in both languages.
3. Run `node --test tests/balance.mjs`. It must turn red: that is the proof that the number counts.
4. Write the new references, then read the diff. Only what you meant to change may differ:

```
node --import ./tests/own-ids.mjs tests/balance-probe.mjs tests/fixtures/balance-before.json
node tests/balance-probe.mjs --values tests/fixtures/balance-values.json
```

5. Raise the cache suffix in `sw.js`, and run `npm test`.

Some numbers still live beside their code, for example the timing and reach of each blow (`combos.js`) and the boss patterns (`duels.js`). They belong to one move and its animation.

## Measuring speed

`npm run bench` plays the same 12 seconds of one fight in headless Chrome, on a phone screen (915×412) and an iPad screen (1180×820). The map, the dice, the fight, the hero and the camera path are fixed. Each drawn frame moves the game by 1/60 of a second, however long it took to draw. It writes average FPS, 1% low FPS, the 95th percentile of the frame time and the draw calls to a JSON file.

```
npm run bench                                     # this folder
npm run bench -- --a af2aa2d --b HEAD             # two commits in turn
npm run bench -- --a main --b . --only phone --runs 5
```

- `--a` and `--b` take a commit, a branch or a folder. A commit is unpacked into a temporary folder and removed afterwards. No worktree is made.
- Results go to `bench-results/` (ignored by git) unless `--out` says otherwise. Numbers worth keeping go to `evidence/bench/`.
- **These numbers are relative.** They compare two builds on one computer. They are not the speed of a Galaxy S24 Ultra or an iPad. Two runs of the same build differ by several percent (1% low by more), so do not read a small difference as a result.
- Close other programs, and do not run tests at the same time.

## Skills

Global Claude skills are in `C:\Users\User\.claude\skills\`:

- Use `threejs-game-director`, `threejs-aaa-graphics-builder`, `threejs-aaa-vfx-builder`, `threejs-game-ui-designer`, `threejs-gameplay-systems`, `threejs-debug-profiler`, `threejs-qa-release`.
- `threejs-gameplay-systems` may suggest a Vite/TS scaffold. Ignore that. Stay on the existing vanilla modules.
- `threejs-3d-generator`, `threejs-image-generator`, and `threejs-audio-generator` call paid external APIs (Tripo, Gemini, ElevenLabs). Do not use them and do not add API keys. Use procedural geometry, canvas/SVG art, and Web Audio.

## History: the v1.2 overhaul

Planned on branch `feature/wahj-v1.2-claude-overhaul`; its three phases are in main (2c9c456, 42fdb0a, 18e535f). Backup tag `v1.1.2-backup` points at `290e5a1`. The plan was:

- Phase A: lighting, atmosphere, combat feel, and ground rings — white under the player, orange under regular monsters, red under bosses, blue under a boss that joined as an ally, plus a distinct join animation and celebratory sound.
- Phase B: custom drawn SVG/canvas skill icons for every skill of every playable character, and a polished bilingual mobile HUD.
- Phase C: overhaul the in-game shop/market with gold-only purchases, categories, rarity, before/after stats, and visible gameplay impact.

Pictures from then: `qa-screenshots/before/` and `qa-screenshots/after/`.
