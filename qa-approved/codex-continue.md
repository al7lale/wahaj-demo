# Wahj progression handoff

31 December 2026 · Local branch `feature/wahj-approved-progression` in `C:\Users\User\Wahaj_Approved`

## Local history

| Commit | Change |
| --- | --- |
| `73576eb`, `efcb4c0` | Existing hero unlock work |
| `06afdf2` | Starting Power & Challenge work in progress |
| `3f4c141` | Migrate existing heroes in one version 1 profile write, validate floor choice and include floor tests in npm test |
| `4dd8788` | One Power row per player, ordered by highest reached, highest won and highest solo win. Separate Adventure and earlier records |
| `57b3007` | Local merge of the fetched approved voices tip `3c707c8` |
| `ada11d3` | Integrate the prepared voice changes with Power and precache recordings in service worker cache 1425 |
| `4f2175b` | Match actual enemy health and damage to the curve, preserve skipped checkpoint rewards and retry refused saves before advancing |
| `bfc3dc6` | Exercise chest counts, Power loadouts and boss calls |
| `3ac3bb7` | Add offline browser coverage, assert exact alternate ultimate audio and set a known balance for the locked-hero test |
| `1e3e833` | Fit wallet, hero names and enlarged Power controls on phones. Exercise star purchases after Story |
| `c3d907e` | Fix the missing quest upgrade handler. Test both saved purchases and opening the list without spending coins |
| `e08a2a4` | WebKit phone and tablet coverage with the shipped camera defaults |

## Power & Challenge

The picker uses **الطابق / Floor**. A hero keeps its own sword, shield and highest floor. New wins add two points to each stat. A skip gives access without credit for a win. Old saves retain version 1 and keep the original items, currencies, chest inventory and records. A recorded solo or team win takes precedence over the checkpoint estimate. When those records are absent the migration estimates wins from the checkpoint minus one. Legacy saves do not identify every historical skip between recorded wins.

## Voices and offline play

| Additional MP3s | Arabic | English | Total |
| --- | ---: | ---: | ---: |
| Fallen teammate calls | 36 | 36 | 72 |
| Encouragement | 72 | 72 | 144 |
| Boss entrance | 24 | 24 | 48 |
| Boss fall | 24 | 24 | 48 |
| Ultimate names | 144 | 144 | 288 |
| Total | 300 | 300 | 600 |

All 18 heroes use the existing voice queue. Their signature ultimate in the first slot keeps its dedicated line. Other equipped powers use the recording for the power fired. Twelve named bosses have entrance and fall recordings. Unmatched bosses and low-health calls keep the shared voice. The service worker caches the module and all 600 files after the first successful install. The game loads the clips needed for the fight.

## Verification

- `npm test` passed 721 of 721 tests with zero skips. The separate ranks command also passed. See `qa-approved/codex-npm-verified.log`.
- `node --test tests/blackbox.mjs` passed seven tests. Floor and tactics coverage passed 30 tests together, including the actual spawn and attack curve and a migrated skip over a milestone.
- Browser scripts ran individually in sequence to collect all results, with one browser at a time. Logs and generated test evidence are isolated in `qa-approved/codex-browser/`. The chronological summary includes initial attempts.
- All 31 scripts in `test:browser` and four additional suites passed on their latest runs. The extras were `power-browser`, `blackbox-browser`, `podium-browser` and `webkit`. This makes **35 of 35** across the sequential runs and targeted reruns. The multi-browser party command and extended soak were outside this run.
- Initial failures in child progression and Story used outdated wallet assumptions. The corrected fixtures exercised both paths. The layout and translation runs exposed clipping and a missing quest upgrade handler. After fixes, all 408 translation and layout checks passed in Arabic and English at 100% and 130% text. The unlock checks also passed again.
- The first graphics resume test observed six extra geometries. A full repeat with the original threshold passed with 93 geometries and 41 textures both before and after. Keep this variation in mind for device profiling.
- The Power browser run averaged 60.02 fps across 600 solo frames and 60.04 fps across 360 four-hero frames. The 95th percentile frame intervals were 19.2 and 19.1 ms respectively on this Windows host.
- WebKit was initially missing. A local Playwright WebKit install in `qa-approved/browsers/` enabled the test. Its old 58° expectation was corrected to match the existing 63° third-person camera. WebKit 26.5 with WebGL 2 passed phone and tablet rotation, camera and reload checks. Tablet evidence is in `qa-approved/codex-browser/webkit-captures/`.
- The offline test counted all 600 extra files in Cache Storage. With the network disabled and the local server stopped, the game reloaded, decoded ten samples covering every group in each language, migrated a v1 profile, displayed separate Power records and started the hero's selected floor. Two local browser contexts also verified one leaderboard row per player.
- The final screenshot session reported no console or page errors. See `qa-approved/codex-shots.log`.

## Refreshed in-game screenshots

These are real game screens with test profiles in touch viewports. Files are under `qa-approved/screenshots/`.

| Screen | Arabic phone · 844 × 390 @2x | English tablet · 1180 × 820 |
| --- | --- | --- |
| Hero unlock screen | [Phone](screenshots/unlock-screen-phone-ar.jpg) | [Tablet](screenshots/unlock-screen-ipad-en.jpg) |
| Unlock confirmation | [Phone](screenshots/unlock-confirm-phone-ar.jpg) | [Tablet](screenshots/unlock-confirm-ipad-en.jpg) |
| Power picker | [Phone](screenshots/power-picker-phone-ar.jpg) | [Tablet](screenshots/power-picker-ipad-en.jpg) |

## Limits and workspace

- No physical S24 Ultra or iPad was used. The 60 fps device target and native iPad gameplay still need hardware verification. Browser timing on this shared Windows host cannot establish either result.
- Both shipping flags remain false. No approved model changes, permission changes, distribution, push or main branch merge.
- The eight pre-existing modified `evidence/forge-*.png` files were left untouched. No stashes were discarded.
- `graphify update .` succeeded with 10,360 nodes, 23,646 edges and 315 communities. The graph is local to this workspace.
