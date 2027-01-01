# Wahj (وهج): start here

Offline-first 3D action game for children. This page is the index. The rules below override any skill default, including skills that scaffold Vite or TypeScript.

| Look here | For |
| --- | --- |
| [docs/DECISIONS.md](docs/DECISIONS.md) | What was decided and why, and which ideas were turned down. Read it before proposing a change |
| [assets/balance.js](assets/balance.js) | Every balance number: damage, health, floors, rewards, prices, upgrades, monsters |
| [docs/WORKFLOW.md](docs/WORKFLOW.md) | Architecture, commands, version and cache, changing the balance, measuring speed, skills |
| [SUPERVISION.md](SUPERVISION.md) | Roles, review and the report format |
| [docs/ANIMATION_PREVIEW.md](docs/ANIMATION_PREVIEW.md) | Free animation packs, waiting for the owner |

## Commands

```
npm test                # must be green before anything is called done
npm run test:browser    # needs playwright on NODE_PATH and CHROMIUM_PATH, see docs/WORKFLOW.md
npm run bench           # speed of one fixed scene; -- --a <commit> --b <commit> compares two
npm run lan             # play it locally
```

## Hard rules

1. The in-game name is **وهج** / **Wahj**. Never add `2` or `II` to the visible name. The npm package name `wahaj-ii` is an internal id; do not surface it.
2. **100% free v1.** The in-game shop/market (سوق اللعبة) uses in-game gold and gameplay rewards only. Never add real-money IAP, a billing SDK, store checkout, or paid prompts.
3. Never name any outside game franchise as a reference anywhere: code, comments, UI, commits, or docs. Describe Wahj only in its own terms.
4. Full 3D, target 60 FPS on Samsung Galaxy S24 Ultra and iPad. Keep auto-quality scaling (floor 0.75) and the existing crisp touch controls and button layout.
5. Bilingual Arabic and English (`ar` / `en`). Arabic UI must stay RTL (`dir="rtl"`). Every new player-facing string needs both languages.
6. Keep modules separable so Phase 2 online multiplayer and voice chat can land later. Do not break offline play. Add no Android permission. Never lose a save.
7. Keep the visible version badge at the top inside the game. Do not put a private personal email in the Feedback UI.
8. Never declare the work done without running `npm test` and checking rendered Playwright screenshots with zero console or runtime errors.
9. Vanilla JavaScript modules and Three.js only: no Vite, TypeScript, React, Capacitor or new engine. A new runtime file goes into the `sw.js` list, and the cache suffix goes up.
10. Do not merge, publish, release or touch Google Play without the owner's explicit yes.

## Definition of done

Every change brings its evidence. A claim without evidence is not done.

| Change | Evidence |
| --- | --- |
| Bug fix or new behaviour | A test that **failed before** the change and passes after it. Name it in the report |
| Something visible | Screenshots before and after, Arabic and English if text changed, no console errors |
| Speed | `npm run bench` numbers of both builds. Say they are relative, not device numbers |
| Balance | The owner's yes, a line in `docs/DECISIONS.md`, and the diff of the balance references |
| Refactoring | The same results as before, compared by a test |

Always: `npm test` green with its count, only your own files committed, and what was not checked said openly.
