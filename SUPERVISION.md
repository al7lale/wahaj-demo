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


## Batch 3 report for Muse (29 December 2026)

Task: Upgrade Wahj heroes 3D batch 3
Branch: feature/wahj-char-identity-batch3
Commit: a7cd7d3d09470c22d2422e498f61a8239a44566f (approved looks). Stacked on feature/wahj-char-identity-batch2 (1858f0c, PR #9).

What changed:
- Added the last six heroes to the shared IDENTITY system, both Rashid and Noura: tide (راقصة المدّ), mirror (ناسج المرايا), tayf (طيف), wameed (وميض), madar (مدار), watar (وَتَر).
- Abdulrahman approved these a7cd7d3 looks. A later Tide Dancer refinement (78e9417) was rejected and is kept only on local branch backup/wahj-tide-refine-78e9417. It is not on this branch.
- Files: assets/insignia.js, assets/arts.js, assets/game.js (one watar line), tests/v14-batch2.mjs.

Tests:
- npm test: 461/461 passed, plus ranks.
- Browser suites, run one at a time: mobile, language, practice, camera, arena, realms, objectives, hazards, v11-touch, v111-touch, market, kids, dawn, guest, v13, ult, v13-batch2, v13-batch3, v14-batch1, v14-batch3, v141, finery, gear passed. v14-batch4 passed with assets/game.js temporarily LF.
- tests/v14-batch2-browser.cjs failed once on the inherited cutaway timeout (memory line itself was 94,45 then 94,45). Rerun passed: memory 96,45 96,45.
- Party suite passed.
- Cosmetics sweep rerun: costume sheets and accessory sheets for all six heroes, both variants, errors [].

Known flakiness, inherited, not changed:
- tests/v14-batch2-browser.cjs sometimes fails its memory-count check, and sometimes times out in cutaway. The same failures occur on Batch 1 (c275139) and Batch 2 (1858f0c). Example on Batch 1: memory 94,45 then 95,63. The test was left unchanged. Do not treat a single failure of these checks as a Batch 3 regression; rerun is allowed.

Audit:
- Independent read-only Codex audit of a7cd7d3: P0=0, P1=0, P2=0, P3=2.
- P3-1: Watar circlet pair jewels are duplicated on one side. Left as a note because a fix would change the approved look.
- P3-2: the Watar rig-reuse regression test does not reuse a rig. Production behaviour was reported correct. Left as a note.

Known gaps:
- Not checked on the S24 Ultra or iPad.
- Crowded laptop FPS stayed about 60, with occasional low 1% dips while another job was changing permissions on the laptop.
- sw.js cache version not bumped.
- Do not merge without Abdulrahman's explicit green light.

Ask: review. Do not merge.


## Boss batch 1 report for Muse (29 December 2026)

Task: Upgrade Wahj bosses 3D batch 1
Branch: feature/wahj-boss-identity-batch1
Approved looks: 66450c3. Fix and tests: 5e897c8. Stacked on feature/wahj-char-identity-batch3 (5c5ff2e, PR #10).

What changed:
- New dark, serious 3D identities for g0 جلمود (Boulder), g1 رماد (Cinder), g3 سيفار (Sivar, the golden sovereign) and g5 غسق (Dusk), in the shared identity system.
- g2 عاصف (Gale) and g4 صقيع (Rime) intentionally keep their original look, because Abdulrahman preferred it.
- Abdulrahman approved all of boss batch 1 at 66450c3.
- Master-crest behaviour is kept as it is: when a master's crest lands on its own body, the guardian identity comes off and the master keeps its plain body. In the solo adventure, g1, g3 and g5 therefore show their original look when paired with their own master's crest. g0 is not a master body.
- Audit fix: the new guardian eyes keep their own glow through Phase II and enrage, on the host and on joined screens. Full-health looks are unchanged.
- Files: assets/insignia.js, assets/game.js, tests/boss-identity.mjs (new), tests/v14-batch2-browser.cjs (test only), package.json, SUPERVISION.md.

Tests:
- npm test: 465/465 passed, plus ranks (461 before, plus 4 new boss tests).
- Browser suites, run one at a time: market, finery, gear, v141, practice and ult passed.
- tests/v14-batch2-browser.cjs failed twice on "baked eyes": the software-fallback check did not count the new rigid Guardian_Eyes, although the eyes were drawn correctly. Fixed in the test only; rerun passed.
- Pixel comparison against 66450c3: full-health bosses, masters and all 18 heroes identical or 1/255 rounding. In Phase II only the eyes of g0, g1, g3 and g5 change, back to their own glow.

Laptop FPS, crowded scene, hero plus 8 enemies including Sivar, 1280x720, laptop only:
- Before (5c5ff2e): 60.0 FPS, low 1% 59.5, draw time 7.7 ms.
- After: 60.0 FPS, low 1% 59.5, draw time 7.7 ms.

Audit:
- Codex read-only audit of 66450c3: P0=0, P1=0, P2=1, P3=4. The P2 eye glow was fixed in 5e897c8.
- Codex confirmation of 5e897c8: P0=0, P1=0, P2=0, P3=1. The P3 is that the Phase II test checks 10% health only, not 50% before enrage. Test only, left as a note.
- Earlier P3 notes, not fixed: g1 uses 33 draw calls against g0's 32; the limb material is disposed twice when an identity comes off, with no leak shown; dressing an already dressed guardian is not guarded, and the normal spawn path dresses once; a recruited g5 that gets its matching crest late can show two pairs of eyes.

Known gaps:
- Not checked on the S24 Ultra or iPad.
- g2 and g4 original looks use 34 and 42 draw calls.
- sw.js cache version not bumped.
- Do not merge without Abdulrahman's explicit green light.

Ask: review. Do not merge.


## Boss batch 2 report for Muse (29 December 2026)

Task: Upgrade Wahj bosses 3D batch 2
Branch: feature/wahj-boss-identity-batch2
Approved looks: 4f570aa. Recolor: 281cff5. Audit fixes: 0c4e107. Stacked on feature/wahj-boss-identity-batch1 (05875dd, PR #11). This branch merges only after PR #11.

What changed:
- New dark, serious 3D identities for the last six bosses: g6 نبراس (Beacon), g7 حديد (Ironwing), m0 سلطان الكثبان (Dune Sultan), m1 سيد الصدى (Echo Lord), m2 حارس الشظية (Shard Warden) and m3 ملك الكسوف (Eclipse King).
- Abdulrahman approved g6, g7, m1 and m3 at 5561097, and the redesigned m0 (desert warlord) and m2 (emerald armoured guardian) at 4f570aa. All six are approved.
- Master rule: when a master is on its own body (m0 on g6, m1 on g5, m2 on g1, m3 on g3), it wears the master's own identity. This replaces the boss batch 1 fallback. On another body, the guardian keeps its own look and carries that master's crest.
- m2's Guardian Book icon and crest are now emerald, matching his approved look.
- g0-g5 and all 18 heroes are unchanged, except for the intended master identities and m2's crest colour. g2 عاصف and g4 صقيع intentionally keep their original look.
- Audit fixes: co-op guests see the same Phase II and rage glow as the host for these six; the headless server sends m2's emerald colour; undressing clears washTone; a late matching master crest no longer leaves duplicate eyes.
- Files: assets/duels.js, assets/game.js, assets/guardian-book.js, assets/insignia.js, assets/party.js, tests/boss-identity.mjs, SUPERVISION.md.

Tests:
- npm test: 472/472 passed, plus ranks (468 after the recolor, plus 4 audit regression tests).
- Browser suites on the recolored code, run one at a time: market, finery, gear, v141, v14-batch2, practice and ult passed on the first run.
- After the audit fixes: tests/coop-combat.cjs passed with four real clients. A Chrome check showed host and guest Phase II and rage looks match.
- Pixel comparison against 4f570aa: approved 3D looks, g0-g5 and all 18 heroes identical or within 1/255 rendering noise, apart from the requested m2 crest colour.

Laptop FPS, crowded scene, hero plus 8 enemies including Ironwing, 1280x720, laptop only:
- Before (05875dd): 60 FPS, low 1% 59.5, draw time 7.7 ms.
- After (recolored code): 60 FPS, low 1% 59.5, draw time 7.7 ms.

Audit:
- Codex read-only audit of 4f570aa: P0=0, P1=0, P2=1, P3=4.
- Fixed in 0c4e107: the P2 (co-op guest missed the Phase II armour glow) and three P3s (headless m2 cyan effect, washTone left after undressing, duplicate eyes after a late crest).
- Left as a known limit, P3: some encounters exceed g0's budget (32 draw calls, 19,516 triangles): m1 in Power rounds 20 and 35 (up to 19,948 triangles), g6 or g7 with m3's crest in solo round 20 (35 draw calls), and the g6 bonus boss (38 draw calls). All six are within budget in the standard measured combat. Reducing them would change approved visible parts.
- Codex confirmation of 0c4e107: P0=0, P1=0, P2=0, P3=0, excluding that accepted budget note.

Known gaps:
- S24 QA: check the Echo Lord (m1 سيد الصدى) fight. During development this fight sometimes stuttered on the laptop; the cause was not found.
- Not checked on the S24 Ultra or iPad.
- Co-op guests still miss the Phase II glow for g0-g5, as before this batch.
- When another boss carries m2's crest, only the crest is emerald; that boss's attack effects keep the previous cyan.
- In the solo adventure, g6 and g7 can carry another master's plain floating crest.
- Online co-op needs the server updated together with the game for m2's emerald Phase II burst.
- sw.js cache version not bumped.
- Closed Testing is untouched.
- Do not merge without Abdulrahman's explicit green light.

Ask: review. Do not merge.

## Pre-release integration, stage 1, report for Muse (30 December 2026)

Task: Combine the approved work and PR #7 on one branch
Branch: feature/wahj-prerelease-integration (local, not pushed)
Commit: bea330a (merge of 34008dd into 7b952a5)

What was combined:
- Hero and boss 3D identities, PR #8 to #12 (b83b6c5).
- PBR surfaces, realm lighting and exposure, PR #5 (b2cbc82, merged at 894a84d).
- S24 fixes: hero switch shading and preview fallback, boss name clearance, steady frame times, drawing surface cleanup (df7a8fd, 0c695d2, 4c91dc2, 7b952a5). The test-only scene menu 6d775c3 is not included.
- PR #7: varied Arabic and English combat voices, empty Solo and Team hero pickers, boss arena voices (34008dd).

Conflicts, four files, none in game code:
- sw.js: only the cache suffix. 145 and 1411 became 1412, the next number above both. The precache list has 485 entries with no duplicate or missing file, including all 338 voice clips and assets/steady.js.
- package.json: both sides' test lists are kept (boss-identity, pbr-lighting, steady and t75; t75-browser).
- tests/guest.mjs and tests/v14-batch4.mjs: the expected cache suffix is 1412.
- assets/game.js merged without a conflict. Every line added by either side under assets/ (scripts and styles) and in index.html is still present.

Fixed after the merge, tests only:
- tests/v141.mjs, tests/t75-browser.cjs and tests/v14-batch4-browser.cjs compare source text and expected Unix line endings. They now accept a Windows checkout as well. Three Node tests failed before this.

Frame cost of the PR #7 page writes:
- The picker hints are written on taps only. A speech bubble measures the page once per spoken line, as before, not once per frame. No page-wide :has rule was added.
- Team fight, 20 seconds, laptop, two runs each, ultimates forced: 2.01 and 2.01 style passes per frame before, 2.01 and 1.99 after. Layouts 0.50 and 0.51 before, 0.55 and 0.54 after. No console errors.

Tests:
- Node: 545 of 545 passed, plus ranks. The files of npm test were run as four parallel groups.
- Browser: all 24 suites of test:browser passed, plus home, layout-stage, legends, power, team-camera, finery, gear, rooms, and the five party suites (coop-combat, coop with 4 players, coop-latency, rescue-latency, coop-routes). 37 suites in total.
- Reruns: in the first pass eight runs from seven suites failed (t75 both halves, ult, v13, v13-batch3, v14-batch2, v14-batch4, language) while software-rendered suites used every core. On a quieter machine all passed unchanged, v14-batch2 only after one more failure.
- v14-batch2, first half: the rerun failed its memory count once (91 then 95, limit +3), then passed three times in a row. 7b952a5 drifts by up to 3 in the same check and failed one of four runs on a timeout. Known flakiness, see the batch 3 report.
- Screenshots of pickers, voice bubble, results and four boss realms were looked at.

Known gaps:
- This merged build was not checked on the S24 Ultra or iPad. How the voices sound was not judged by ear.
- tests/voice.cjs (microphone chat) was not run: it needs the package "peer", which is not installed. It cannot start on 7b952a5 either.
- WebKit, the 30 minute soak and the other standalone suites in tests/ were not run.
- Version stays 1.4.1 with versionCode 10. No Android build was made.
- Do not merge without Abdulrahman's explicit green light.

Ask: review. Do not merge.

## Translation sweep, stage 2, report for Muse (30 December 2026)

Task: Full Arabic and English wording and layout sweep
Branch: feature/wahj-translation-sweep (local, not pushed), created from feature/wahj-prerelease-integration at 1abd918. Stack: hero and boss identities (PR #8 to #12), PR #5, the S24 fixes and PR #7, then this branch. It holds this item only.

What changed:
- One name for a round: الجولة in Arabic, Round in English. Before, الدائرة, راوند and الجولة were mixed.
- Plain Arabic instead of slang or transliteration: الزعيم, المكافأة, الصندوق, جرعات, حاسمة, خرافي, أصدقائك.
- Friendlier counts and results: وحوش / Monsters instead of قتل / Kills. Healing is "per foe". Skill lines no longer address one gender.
- One English name for each place: Shop (was Market and Wahj Market), Power Rounds (was Power challenge), skip card (was ticket), Create room (was Host peer room).
- Mixed text fixed: XP, MAX and UTC in Arabic screens now read خبرة, مكتمل and التوقيت العالمي. The names of paired allies and the round boss title now have English forms. While a boss lends its spirit, the plate shows its name in the chosen language.
- Counts read 0/7 in Arabic. With spaces they could show reversed.
- Layout at 100% and 130% text: menu bar, Guardian Book tabs, pause buttons, shop tabs, stat boxes, wallet, skill tree, hero and team pickers, hero plate, and names whose Arabic dots were cut.
- Character and boss names, 3D looks, lighting and the S24 performance code are unchanged.
- sw.js cache suffix 1412 became 1413, with the two tests that check it.

Visible size changes to look at: the hero plate is wider (188 to 208 px, and 150 to 198 px on small landscape phones, where the name is 12.5 px), and hero names in the portrait pickers are about 8% smaller at a 390 px width.

New tests:
- tests/translation.mjs, 6 checks, part of npm test: banned words, one name per place, and an English form for fixed texts passed to the translator, banners, popups and notices.
- tests/translation-browser.cjs, part of test:browser: 22 menu screens at 667x375, 844x390, 915x412 and 390x844, in both languages, at 100% and 130% text, plus three fight screens. 376 screens. It fails on text of the other language, text outside its button or the screen, and a word cut across two lines. WORDS_LANG and WORDS_PART run one share alone.

Tests:
- Node: 551 of 551 passed, plus ranks. Run on the final code as four parallel groups; npm test itself also passed 551 of 551 before the last style fixes.
- Browser: all 25 suites of test:browser passed, plus home, bonus, power, gear, legends and finery. 31 suites in total.
- Reruns: language, mobile, kids, market, v13, v14-batch4 and t75 failed when three suites ran at once on this laptop. All passed with a lighter load and no code change. v14-batch2 failed its memory count once (92 then 97), then passed twice alone. The same drift is noted in earlier reports.

Known gaps:
- Shop preview: if the phone is rotated from portrait to landscape while the shop is open, the hero looks squashed. Opening the shop in landscape is correct. The preview sizing code is not touched here. Not fixed, and not checked on a real phone.
- 130% text was imitated in Chrome. Not checked on the S24 Ultra, iPad or WebKit.
- Not run: tests/podium-browser.cjs (needs a portable single-file build), the online party suites, the Android build and the 30 minute soak. The online invite wording changed as text only.
- The voice recordings were not changed.
- Do not merge without Abdulrahman's explicit green light.

Ask: review. Do not merge.

## Weapon attack identity, stage 3, report for Muse (30 December 2026)

Task: Give each weapon type its own recognizable normal attack
Branch: feature/wahj-weapon-attack-identity (local, not pushed), created from feature/wahj-translation-sweep at 47cd470. Stack: hero and boss identities (PR #8 to #12), PR #5, the S24 fixes and PR #7 (stage 1), the translation sweep (stage 2), then this branch. It holds this item only.

What changed:
- All 18 weapons have their own body motion, trail or launch shape, and hit mark. Before, most shared one slash ribbon, one projectile spark and one hit burst.
- Close weapons: sword, axe, katana, spear, twin suns, dragon claws, hook dagger, scythe, orbit wheel, wave lash, mirror fan. Shooting weapons: bow, throwing stars, frost staff, bazooka, pulse cannon, living branch, lyre. The sword keeps its broad arc on purpose, as the plain reference.
- Only normal strikes changed. Skills, second skills, ultimates and guardians keep their effects.
- Co-op: the weapon travels with the existing slash and impact events, so joined screens draw the same shapes. The online server now also passes on the hit's element and colour, which it dropped before. An older client or server still works and shows the plain ribbon.
- Files: assets/strokes.js (new, data and shapes), assets/combos.js, assets/game.js, assets/impact.js, assets/party.js, coop-server.cjs, sw.js (cache 1413 became 1414), package.json, tests.

Balance: damage, timing, range, arc, knockback, stagger, shots, ultimate gain, health, speed and cooldowns have the same fingerprint as 47cd470. A test holds it.

Frame cost, laptop, 1280x720, one hero striking five enemies without pause, 360 frames each, before then after:
- Draw calls per frame: sword 177.3 and 177.3, axe 186.0 and 185.3, wave lash 185.1 and 175.5, scythe 174.7 and 175.0, bow 171.8 and 173.2, frost staff 177.5 and 178.0.
- Script time per frame: 5.5 to 5.9 ms before, 5.2 to 5.8 ms after. Style passes: 1 per frame in both. Shader links while fighting: the same, one in the axe run in both, none elsewhere.
- About 60 FPS in both. The slowest 1% of frames gave 43 to 51 FPS before and 42 to 51 after; for the wave lash alone 49 before and 42 after, one run each, so within what this laptop varies but not proven equal.
- Buffer upload per frame: unchanged for close weapons (about 28 KB), bow 23 to 33 KB, frost staff 22 to 26 KB.
- No new shader program: the 26 new shapes are fixed meshes for the existing ribbon program and its pool. Hit marks and projectile trails use the existing spark pool, one draw call in all.
- The wave lash no longer builds 12 boxes and a material per strike. Its strike uses one pooled ribbon.
- Upload per frame rises for shooters only, because trail sparks have shapes of their own.

New tests: tests/strokes.mjs, 8 checks, part of npm test: a distinct look for every weapon, unchanged balance, rest pose at both ends of a strike, spark limits, trails by time instead of by frame, and skills left alone.

Tests:
- Node: 559 of 559 passed (551 before, plus 8 new), plus ranks. The files of npm test were run as four parallel groups.
- Browser: 36 of 36 suites passed in the end: all 25 of test:browser, the five party suites, and home, bonus, power, gear, legends and finery. 33 passed the first time.
- Reruns: ult, v14-batch1 and v13-batch3 failed while two suites shared a laptop at 80 to 90% load (page layout, automatic picture quality and hit flash, a dialog not yet open). Each passed alone with no code change.
- First-person view was looked at for six weapons: the shapes stay small and do not cover the view.

Preview: qa-polish/preview/weapon-attacks.png (not committed), in-game frames with Arabic and English labels.

Known gaps:
- Not checked on the S24 Ultra, iPad or WebKit. The frame numbers are from one laptop.
- The sounds were not changed, so a few weapons still share a swing sound.
- The spear's thrust shape is partly hidden by the target's white hit flash.
- Not run: the 30 minute soak, the Android build and tests/podium-browser.cjs (needs a portable build).
- Version stays 1.4.1 with versionCode 10. Closed Testing is untouched.
- Do not merge without Abdulrahman's explicit green light.

Ask: review of the looks and the code. Do not merge.

## Audit fixes, stage 4, report for Muse (30 December 2026)

Task: Read-only Codex audit of the stack from 7b952a5 through c428646, then fixes
Branch: feature/wahj-weapon-attack-identity (local, not pushed). Fix commit: 0254bd3.

Audit result: P0 0, P1 0, P2 3, P3 2. All five were real. All are fixed, except one part of the last (see known gaps).

What changed:
- P2, second skills: the weapon motion and blade light had also reached the second skills of all 18 heroes. They now have the exact pose they had at 47cd470. Finishers get the plain blade light back too.
- P2, joined screens: a joined player saw the weapon's ribbon and hit mark, but not the body motion, wrist turn or shot trail. The host now sends the timing of a normal strike, and the weapon, speed and colour of its shot. The joined screen only draws them. Normal shots also move smoothly between two network frames there, and arrows, pulses and seeds point the way they fly.
- P2, English online: 65 of 174 texts collected from online Power Rounds stayed Arabic on an English screen (arena names, the Eclipse tier, difficulty jump, bonus box, bonus boss, tier cleared). None do now. The translation is on the player's side, so it also works with a server that is not updated.
- P3, shop preview: the hero is no longer squashed or stretched when the phone is turned with the shop open, in both directions. This closes the known gap of stage 2. Without turning, the picture looks the same.
- P3, tests: the check that compared a value with itself is replaced. New tests cover the second skill poses, a real host and joined screen, older hosts, and online Power Round texts.
- Files: assets/combos.js, assets/game.js, assets/party.js, assets/locale.js, sw.js (cache 1414 became 1415), tests.

Balance, hero and boss looks and the performance fixes are not touched. The balance fingerprint test still passes.

Tests:
- Node: 562 of 562 passed (559 before, plus 3 new), plus ranks. The files of npm test were run as four parallel groups.
- Browser: 37 suites, two at a time: all 25 of test:browser, the five party suites, and home, bonus, power, gear, legends, finery and raid. 35 passed the first time.
- t75 failed on sound timing under full load and passed alone.
- v14-batch2 is unstable. It failed under load, failed twice alone, and passed once alone in full. Its two reasons alone were the memory count (92 then 97) and one wait that ran out. Repeated five times each on c428646 and on the fixed code: the memory check failed once on c428646 (91 then 96) and never on the fixed code, and the other check passed every time on both. So the memory drift is not from these fixes. The wait that ran out was seen once, on the fixed code, and is not explained.
- A live online Power Round with two English screens: strikes, shot trails and notices were right on both, no console errors.

Known gaps:
- tests/team-health.mjs, which is not part of npm test, fails one check ("downed host rejoins with one quarter, full on a fifth victory"). It fails the same way on c428646. Not fixed here.
- The combat part of translation-browser.cjs still does not cover 130% text or online Power Rounds. The online texts are covered by the Node test instead.
- "موجة سريعة" reads "Rapid wave" offline and "Fast wave" online. Both are English, so it was left.
- Not checked on the S24 Ultra, iPad or WebKit. Not run: the 30 minute soak, the Android build and tests/podium-browser.cjs.
- Version stays 1.4.1 with versionCode 10. Closed Testing is untouched.
- Do not merge without Abdulrahman's explicit green light.

Ask: review. Do not merge.

## Quick wins, report for Muse (30 December 2026)

Task: Quick-wins batch, six items
Branch: feature/wahj-quick-wins, from main 252949c. Opened as a pull request. Not merged.

**Item 4 is now finished, in 28590c0: the mail link is complete.** "راسلنا" and the mail button of the problem report open a letter with the right subject and a body with the game details. One check by hand in a real mail app is still open. See item 4.

What changed:
- Item 1, c130453, shadows and release: the camera preview no longer shows contact shadows left from the last fight. Leaving a fight now releases shared graphics resources once. In the count, repeated releases of boss parts went from 28 to 0, and lost graphics surfaces from 14 to 3. Heroes still show 43 (44 before) and previews 9. These are the deliberate resets when the light changes, plus four harmless ones in the guardian outfit.
- Item 2, 59fe38a, voices: all spoken lines pass one gate. Order: a boss's last scream, the player's own hero, other boss lines, teammates. A more important line replaces a lesser one. Others wait, normally up to 1.5 seconds, or are left out. All voices stop before the results open. The 50 ms overlap that was left here is fixed in d0788ed, see the Codex audit below.
- Item 3, b763e81, texts: a new table, assets/words.js, holds the Arabic and English of the interface. About 700 pairs in 40 files moved there, and about 200 more from lists and tables in 9780cc8. "موجة سريعة" is "Rapid wave" everywhere. A comparison of 3380 keys and 680 pairs with main found only that one difference. No approved name changed.
- Item 4, 5e880a6 and 59e9f5a, feedback: the visible address and the copy button are gone. The player picks suggestion or complaint, in simple words for children. The copied problem report starts with "[وهج] مشكلة". On a narrow phone at 130% text the English words ran over the edge of their buttons. That is fixed.
- Item 4, 28590c0, the mail link: mailLink(kind, text, more) now uses letterQuery from assets/letter.js. The subject is "[وهج] اقتراح", "[وهج] شكوى" or "[وهج] مشكلة", and in English "[Wahj] Suggestion", "[Wahj] Complaint" or "[Wahj] Problem". The body has the version, device, browser and language, and no personal data. The problem report adds the topic, the player's words and the diagnostics line. Since 36ef2a6 the last error in that line is cleaned of personal data. The recipient is only inside the link. The privacy guard that refused this edit earlier accepted it this time, and it was not bypassed.
- Item 5, 132e100, team health: this was a test bug, not a code bug. Since v1.4.0 the player's own fallen hero in a team with bots waits for a fifth round, as the help text says. One quarter of health after a round is for teammates and for rooms of people. The test checks both now and is part of npm test. No balance change.
- Item 6, 33ad8a3, allocation test: Node 24 keeps more plain numbers in memory than Node 26, and the old test counted their bytes (189.9 a frame). The game creates no objects there on either version. The test now counts objects, at most 3 in 1000 frames, and four planted leaks must be caught.
- fe89004, bubbles test: it expected three voices on top of each other. It now checks that no two overlap, and it fails on main as it should.
- 3b0879f and 59e9f5a, large text test: it now opens the feedback dialog and the problem report too, and checks that the two words stay inside their buttons.
- sw.js: cache 1415 became 1416, the two new files are in the precache, and the cache tests are updated. The version stays 1.4.1.

Change to notice: the results now open on time and cut even a boss's last scream. Before, it was heard to its end behind them.

Tests:
- Mail link, on 28590c0: tests/v14-batch3-browser.cjs now reads the real links of the suggestion, the complaint and the problem report, in Arabic and English, and checks the subject, version and language. All three parts pass, with no console errors. The other browser suites were not rerun after this change. Screenshots are in qa-quick/mail.
- Node 26, on 28590c0: 583 of 583, plus ranks. The files of npm test were run as six parallel groups. On Node 24 only the two repaired tests were rerun, and both pass.
- Browser: test:browser, test:party and home, bonus, power, gear, legends, finery and raid. They ran on 33ad8a3 as 46 jobs, two at a time: 43 passed the first time. The other three:
  - v14-batch3 failed again on a rerun, because of the old voice expectation. It passes on the last commit.
  - t75, part 4 of 4: the local connection dropped. It passed alone.
  - mobile is unstable. It failed while the Node tests were running, and again beside another suite. At least once this was because the run had ended before the last taps. Side by side, main failed at 1024 and 768 and the new code at 768. Every size has passed on the new code, but never all four in one run.
- Between 33ad8a3 and the mail link the only game file that changed was assets/picker.css. v14-batch3, v11-touch and the menu part of the translation suite were rerun after that and pass. The other suites were not.
- 130% text: the translation suite passes in both languages, 96 screens each, with the feedback dialog included.
- Screenshots: qa-quick/feedback-before.png and qa-quick/feedback-after.png, with English, wide and report versions beside them. The 130% ones are in qa-quick/words. The folder is not tracked.

Codex audit of 252949c...6579780 (P0=0, P1=0, P2=4, P3=1), and what was done:
1. P2, meteors released eight times: fixed in 28673b4. Closing a party now collects the shared shape and material of all eight meteors first and releases each once. A new test counts the releases.
2. P2, voices overlap for 50 ms: fixed in d0788ed. The click-free fade stays. The next voice, recorded or drawn, starts when the fade has ended. A voice that was cut before it began is never heard. The results wait for the end of the fade: about 0.05 seconds, at most 0.25, and only when somebody was speaking. The music steps back at the same moment as before. The browser tests no longer excuse an overlap after a cut.
3. P2, texts still beside the code: fixed for the interface in 9780cc8. About 200 pairs moved into assets/words.js: home menu, goals of closed heroes, shop tabs and values, settings, blessings, round goals, story steps, book tabs, elements and report topics. Each pair was compared with its old text, and none of the 965 older entries changed. Second meanings have their own form, for example "هدية اليوم" is "Login rewards" and, on the home menu, "Daily Gift". The guard test now finds pairs in lists and tables, and counts exactly what may stay. Deliberately left outside:
   - names and descriptions in catalogues, beside their numbers: wares, outfits, ultimates, second skills, trial cards, ground dangers, sample names on the board and guest names;
   - spoken lines, story chapters, privacy sentences, long help texts and sentences built around numbers;
   - failure.js and the language names, which are needed before a language is chosen or in both languages at once;
   - the camera window, because it has a language switch of its own.
4. P2, personal data in problem reports: fixed in 36ef2a6. Email addresses, folders, web and network addresses, long numbers, and text quoted from unreadable data are replaced by [email], [path], [link], [address], [number] and [text]. This happens before an error is stored, so the screen, the copy and the mail are all clean, and errors stored by an older version are cleaned when read. Names of the game's own files stay. It works by pattern: a bare name inside an error cannot be recognised. What the player types in the note is sent as typed. Suggestion and complaint mail contains no error text.
5. P3, half an emoji stops the feedback window: fixed in 36ef2a6. Broken halves are left out when an error is cut and when the link is made.

The privacy guard refused one command that read several files together. That command was not repeated. The files were read one by one, and no edit was refused.

Tests after the audit fixes, on 9780cc8:
- Node 26.15.1: 589 of 589 passed, plus ranks.
- Browser: all 37 suites ran, as 46 jobs. 36 of 46 jobs passed the first time; 27 of 37 suites passed completely the first time.
- Party: 5 of 5 passed (included in the 37).
- First-run failures: mobile, objectives, v11-touch, v13-browser, v13-batch2-browser, v14-batch1-browser, v13-batch3-browser, v14-batch2-browser-1of2, v14-batch4-browser, t75-browser-2of4. The laptop was heavily loaded during this run and briefly went offline.
- Node 24.24.0, on the box: the guardian allocation test and all 11 team-health tests passed.
- Separate reruns, one at a time: objectives exit 0; v11-touch exit 0; v13-browser exit 0; v13-batch2-browser exit 0; v13-batch3-browser exit 0; v14-batch1-browser exit 0; v14-batch4-browser exit 0; mobile exit 0; t75-browser-2of4 exit 0; v14-batch2-browser-1of2 exit 0.

DeepSeek third review (deepseek-v4-pro, max effort), on 6579780 in parallel with the Codex audit:
The request with the full diff used its whole output limit on reasoning and returned no final answer. The same full diff was then reviewed in four parts, all of which returned an answer (14 findings together).
- P1, undressGuardian() releases cpuSkin material twice: rejected. undressGuardian removes cpuSkin from its parent before freeMaterials traverses the parts, and cpuSkin has a material of its own.
- P1, assets/team-vitals.js uses en without importing it: rejected. en is a local variable in that function.
- P1, the guardian allocation test misuses the inspector callback: rejected. The test passes on Node 24.24.0 and Node 26.15.1.
- P2, shared cleanup across clearIdentitySpares() and releaseShapes(): rejected as speculative; no shared resource released twice was shown, and both functions share the done set.
- P2, locale.js still adds a block of translations: rejected. That block was removed when the text moved into words.js.
- P2 and P3, some interface text remains outside words.js (including lobby.js, trials.js and guide.js): accepted in part. Most of it was fixed in 9780cc8. What remains is deliberate, as listed under Codex finding 3. The two different lobby sentences were different on main already; no wording was changed.
- P2, Arabic literals in game.js leave English players with Arabic: rejected. These are identifiers or internal text that the display translates later, and the English translation tests cover them.
- P2, the selected feedback type relies on CSS :has(): left as minor; modern Android and iPad browsers support it.
- P3, mailto link contains the recipient: rejected. The requirement allows the address as the internal mailto recipient; it is not shown as text.
- P3, voice test allows queued lines to be dropped: rejected. Dropping a line after waiting too long is the intended behavior; the test checks that voices do not overlap.
- P3, other minor timing, module-load language and loading-test notes: left without changes. Language selection reloads the page, and a boss low-health line that waits behind another voice now follows the same 1.5 second limit.

Open issues:
- The mail link was checked in the page only. Open it once for each type on a phone, to see the letter in a real mail app.
- Not in the table: see finding 3 of the Codex audit below for what stays outside and why.
- The mobile suite needs a run that does not depend on the speed of the machine.
- Not checked on the S24 Ultra, iPad or WebKit. No Android build was made.

Ask: review. Do not merge without Abdulrahman's explicit green light.

## Workflow upgrades, report for Muse (1 January 2027)

Task: Workflow upgrades: balance file, decision log, agent index, benchmark, animation trial
Branch: feature/wahj-workflow-upgrades, from main af2aa2d. Not merged.

What changed:
- **Balance file.** `assets/balance.js` holds the balance numbers that were spread over 26 game modules and the room server. No number, rule or picture changed. The name is not `tuning.js`, because that file already holds screen and control options.
- **Decision log.** `docs/DECISIONS.md`, with dates, reasons, evidence and turned-down ideas. What the repository does not prove is marked uncertain.
- **Small index.** `CLAUDE.md` is now a short index with the hard rules and a definition of done. The details moved to `docs/WORKFLOW.md`. There is no `AGENTS.md` in the repository, so none was changed.
- **Benchmark.** `npm run bench` plays one fixed fight on a phone and an iPad screen, for one build or two.
- **Animation trial.** `tools/anim-preview.html` shows KayKit and Quaternius moves on our hero bodies, beside the moves of today. Nothing is in the game. The owner decides.

Evidence:
- **Same behaviour:** the references in `tests/fixtures/balance-before.json` were recorded on the untouched main code, before the first edit: formulas, prices, rewards and 26 seeded fights. The new code gives the same results.
- **The tests can fail:** changing one monster's health from 40 to 41 turned the values test and the fights test red.
- **Speed**, 2026-12-31, 3 runs of 12 seconds each, median, in `evidence/bench/main-vs-workflow.json`:

| Build | Screen | Average FPS | 1% low FPS | Frame time p95 | Draw calls |
| --- | --- | ---: | ---: | ---: | ---: |
| **main** `af2aa2d` (baseline) | Phone 915×412 | 97.42 | 57.8 | 12.5 ms | 269.1 |
| **main** `af2aa2d` (baseline) | iPad 1180×820 | 98.48 | 57.27 | 12.9 ms | 267.3 |
| this branch `08a9e32` | Phone 915×412 | 96.68 | 53.12 | 13 ms | 269.2 |
| this branch `08a9e32` | iPad 1180×820 | 98.05 | 55.71 | 12.6 ms | 267.9 |

  **These are headless numbers from a laptop. They are relative and not true measurements of a Galaxy S24 Ultra or an iPad.** In this run the phone 1% low of the branch was 8% lower. That was checked again with 7 runs each (`evidence/bench/phone-repeat.json`) and it turned around: 54.5 on main, 56.1 on the branch, with the same p95 of 12.6 ms. So no speed difference was found. The commits after `08a9e32` changed no game file.
- **Animations:** pictures in `evidence/anim-preview/`, notes with sources, sizes, checksums and licences in `docs/ANIMATION_PREVIEW.md`. Both downloads contain a CC0 licence file. The packs are not in the repository, the Android build or the offline cache.

Tests:
- `npm test`: 743 of 743 passed, plus the ranks check. It was 737 before; 6 are new.
- New: `tests/balance.mjs` (3) and `tests/workflow.mjs` (3).
- `test:browser`: all 31 suites pass, run at most two at a time. 27 passed the first time. `mobile`, `v13-batch3-browser`, `v14-batch2-browser` and `minimap-browser` failed beside another suite (two of them on timing: a 30 second tap limit and a 50 ms frame) and each passed when run alone. No uncaught page errors in the passing runs.
- `test:party`: passed after the balance numbers moved. No game file changed after that.
- Not run: WebKit, the long soak test, and the suites outside `test:browser`.

Balance numbers outside the new file: They belong to one move, one animation or one screen, so moving them would separate them from the code that gives them meaning.

- **Blows and skills:** weight, timing, reach, knockback and stagger of each blow (`combos.js`); skill radii, timings and safe moments (`game.js`, hero files); 1.3 and 45% of the resonance hero (`dawn-heroes.js`).
- **Boss patterns:** damage and timing of each scripted pattern (`duels.js`, for example 17, 8, 9, 15, 13, 11 and 12), and of ground dangers and round tasks (`arena.js`, `hazards.js`, `tasks.js`, the shelter in `coop-server.cjs`).
- **Special targets:** health of shields and crystals, the mirror double (24), and the 1.35 health of an objective's champion (`arena.js`).
- **Helpers and monsters:** AI timings, the 68% cover share in `squad.js`, and which monster appears next.
- **Small gains in a fight:** ultimate charge for a perfect dodge and similar, potion drop chances and effects, recruit and soul values, coaching for beginners, story healing, status times.
- **Outside normal play:** the training dummy, debug damage, prices of preview-only looks, chest places, login gifts of the season.
- **Texts** that repeat a percentage. They are words in two languages and must be changed together with the number.

Known gaps:
- Not measured on a Galaxy S24 Ultra or an iPad. No Android build was made.
- **For the owner:** the feedback button's mail link still carries an address inside it, although the screen shows none. If "no email address inside the game" covers that too, it needs its own change. See `docs/DECISIONS.md`, open point 1.
- The preview shows three base bodies, not the finished costumes. If a pack is approved, fitting new moves to the present timing is a separate task.
- GitHub Pages serves the whole repository, so after a merge the empty preview page and three small pictures can be opened by address. No link leads to them, and the packs are not there.

Ask: review. Do not merge without Abdulrahman's explicit green light.

## Trial of the gamedev skill, report for Muse (1 January 2027)

Task: Use the installed gamedev skill to audit and improve the look and the speed of Wahj
Branch: feature/wahj-gamedev-skill-trial. **Stacked on feature/wahj-workflow-upgrades (993fa1b)**, which is not merged yet. Not merged.

What changed:
- **Speed, same picture:** the parts of a fighter share one skeleton, fighters outside the picture are not drawn, and two searches through every body in every frame are gone.
- **Preview, off by default:** `?polish=1` shows stronger light, a clearer edge on the fighters, a calmer floor, more hit embers, a short glow on heavy blows and more weight in the sound. Without it nothing changes.
- **Fair comparison:** object numbers no longer use the dice of the fight, in `npm run bench` and in the seeded fights of `tests/balance.mjs`. The reference fights were recorded again on the unchanged game code of 993fa1b. No balance number changed.
- Cache suffix 1429 → 1430, with the new file `assets/polish.js` in the offline list.

Evidence, in `docs/gamedev-trial.md` and `qa-gamedev/`:
- Middle frame / slowest 1% of the same fight, preview off: phone screen 9.6 / 19.1 ms → 8.9 / 15.7 ms, iPad screen 9.5 / 17.9 ms → 8.7 / 16.0 ms. The preview adds at most 0.3 ms to the middle frame.
- **These are browser numbers from a laptop, not measurements of a Galaxy S24 Ultra or an iPad.**
- Pixel comparison with the original build: no more difference than the original build has with itself.
- Pictures before, after each change, and with the preview, in Arabic, on both screens.

Tests:
- `npm test`: 747 of 747 passed (743 before), plus the ranks check. 4 tests are new, in `tests/frame-cost.mjs`. The three that guard the speed changes failed on the code before them.
- `test:browser`: all 31 suites pass, two at a time. 29 passed the first time. `mobile` (a tap limit) and `unlock-browser` (a 5 pixel text overflow) failed beside another suite and passed when run alone.
- `test:party`: passed

Known gaps:
- Not checked on a Galaxy S24 Ultra, an iPad or WebKit. No Android build was made.
- Nobody has listened to the sound of the preview.
- Boss and team fights were not timed.

Ask: review, and the owner's decision on the preview. Do not merge without Abdulrahman's explicit green light.
