# Wahj (وهج) — Supervision protocol

Set up 2026-12-28 at عبدالرحمن's request. This file is the shared operating agreement between عبدالرحمن, Muse (supervisor), and the other AIs that develop Wahj (غلا / Grok / Claude / GPT / Codex).

## Roles

- **عبدالرحمن — owner.** Final say on releases, Google Play promotion, spending, and any change to the game's identity or direction. Nothing is published or promoted without his explicit green light.
- **Muse — supervisor.** Writes tasks with acceptance criteria, reviews branches and pull requests, checks test evidence, tracks DEVELOPMENT_PLAN.md / NEXT_STEPS.md / KNOWN_ISSUES.md, and reports status to عبدالرحمن in Arabic. Muse does not merge to `main` or promote releases on its own.
- **Executing AIs (غلا / Grok / Claude / GPT / Codex).** Implement one task at a time on a feature branch, run the tests, and report with evidence (see Report format). Read CLAUDE.md before editing; its hard rules override everything here.

## Workflow

1. **Task** — Muse opens a GitHub Issue: goal, scope, out-of-scope, acceptance criteria, and the tests that must pass.
2. **Branch** — executor works on `feature/<task-slug>`. No direct commits to `main` except عبدالرحمن-approved merges and documentation like this file.
3. **Evidence** — before asking for review: `npm test` result, browser test result, screenshots for visual changes, and a short list of files changed. "Done" without evidence is not done (CLAUDE.md rule 8).
4. **Review** — Muse reviews the branch/PR against the acceptance criteria and replies: approved, or changes requested with specific points.
5. **Merge & release** — only after عبدالرحمن's green light. Version bumps follow CLAUDE.md (single version source in `assets/guest-save.js`, `sw.js` precache + cache suffix). Google Play: internal testing first, closed testing only after عبدالرحمن playtests and approves.

## Hard rules (summary — CLAUDE.md is authoritative)

- Visible name is وهج / Wahj. Never add `2` or `II`.
- 100% free v1: in-game gold only, no real-money IAP or billing SDKs.
- Never name any outside game franchise anywhere.
- Vanilla JS + Three.js, no Vite/TypeScript/React rewrite, no Capacitor.
- Arabic + English for every player-facing string; Arabic stays RTL.
- Offline play must keep working; target 60 FPS on Galaxy S24 Ultra and iPad.
- No paid generation APIs, no API keys in the repo.

## Report format (executor → supervisor)

```
Task: <issue # / title>
Branch: feature/<slug>  Commit: <sha>
What changed: <2-5 bullets>
Tests: npm test <pass/fail counts> · browser <pass/fail> · screenshots <path>
Known gaps: <anything unfinished or unverified>
Ask: review / merge approval / blocked on <what>
```

## Baseline (2026-12-28)

- `main` = v1.4.0 merged (commit ef3439a), versionCode 9.
- Google Play: v1.4.0 on **internal testing**; closed testing still on 1.2.1 (release 7), untouched.
- Next gate: عبدالرحمن playtests v1.4.0 internal build and gives the green light before any closed-testing promotion.

## Queue after the v1.4.0 playtest (from NEXT_STEPS.md / KNOWN_ISSUES.md)

1. Device QA on the S24 Ultra: FPS, thermals, touch, rotation, backgrounding.
2. Translation sweep: remaining untranslated combat/seasonal/boss text (ar/en must not mix).
3. Multiplayer M11–12: 3–4 client routes with normal movement, disconnect between gates.
4. Fresh rendered soak after the v1.4.0 changes; recheck the 12 s readiness deadline under load.
5. M14–16 polish: silhouettes, hit anticipation, captive-spirit rescue visuals.
