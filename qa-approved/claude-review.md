# Independent review of the approved progression work

31 December 2026 · branch `feature/wahj-approved-progression` · reviewed from `ecd067a`

**Result:** the approved designs are built as written. Three genuine bugs were found and fixed, each with a regression test that failed before the fix. No hero, boss or shipping flag was changed.

## Bugs fixed

| Commit | Problem | Fix |
| --- | --- | --- |
| `6a33890` | **Old saves could be paid twice.** The old checkpoint stops at 31, so the move only recognised skipped milestones 10, 20 and 30. A hero who had skipped floor 40, 50, 60 and so on got its reward chests again after winning it. | The move also uses the furthest floor reached. A milestone that was started but not passed still pays normally. |
| `4749263` | **Weak phones met six monsters, not four.** The limit was set only after a fight existed. With Low quality or heat saving chosen before launch, the first fight ignored it. Reproduced in Chrome: 6 before, 4 after. | The game gets the limit as soon as quality is applied. |
| `2d3be52` | **Looking at the floor list changed the next hero.** Opening the list and closing it kept that floor as a request. A hero with fewer floors then showed "hasn't reached floor 12 yet", although nobody had asked for floor 12. | Only a floor that was really chosen is kept. Going back to the hero's own floor clears it. |
| `2b500e0` | Not a bug: offline cache 1425 → 1426, so installed copies receive these fixes. | |

## Checked and correct

| Area | What was checked |
| --- | --- |
| Hero unlocks | Prices, rewards, gold prices, one-time credit and the rival notice match `hero-unlock.md`. A tap spends nothing, and both answers rest for half a second against a double tap. A failed save spends nothing and says so. |
| Save migration | 4,000 random old saves: no lost hero, coin, gem, floor or checkpoint. The second start changed nothing, the spare copy matched, and no balance went below zero. Save version stays 1. |
| Sword, shield, floor | Kept for each of the 18 heroes. The curve, the 85% bots, the help after two losses and the two points for each floor match `power-challenge.md`. |
| Silent restart | Fixed for solo, bots, "again" and "change heroes". A closed floor asks the player. Rooms start on the highest floor everybody has reached and say so. |
| Voice files | 600 new files, all on disk, all different, all in the offline cache. Every help, encouragement, boss and power line matches the approved text. |
| Voice queue | Boss scream, own hero, boss, teammate. Help: 0.8 s, then every 12 s, three times at most, and it stops when somebody helps. Encouragement: below 30%, again only after 50%, 20 s apart. |
| Spoken ultimate | All 18 heroes × 8 powers × 2 places (288 cases): the voice names the power on the screen, with files in both languages. |

`SHIP_STYLE_SETS` and `SHIP_COSMETICS_BATCH1` are still false. Nothing under `android/` changed, so there are no new permissions.

## Tests

- `npm test` before any change: 721 of 721, and the ranks check passed.
- `npm test` after the fixes: **723 of 723**, none skipped, and the ranks check passed.
- Browser suites, one browser at a time, on the fixed code: **35 of 35**. These are the 31 in `test:browser` plus Power, blackbox, podium and WebKit. 34 passed on the first run. Podium first stopped because my runner lacked the built page it opens. It passed once the page was built from the current code. No uncaught page errors in the logs.
- The multi-browser party command (`test:party`) and the long soak were not run.

### Frame rate on this PC

| Version | One hero | Four heroes |
| --- | ---: | ---: |
| `ecd067a`, two runs | 59.4 and 60.1 fps | 57.8 and 57.4 fps |
| With the fixes, two runs | 60.0 and 60.0 fps | 59.0 and 57.6 fps |

The runs alternated between the two versions, with nothing else running. The fixes cost no speed. Four-hero fights ran slightly under the 60.04 fps in Codex's report, on both versions.

## Screenshots

Not refreshed. The fixes change no picture on the unlock screen, the unlock confirmation or the Power picker. The Arabic phone captures of all three were opened and are still correct.

## Still open

1. **Real devices.** Nothing was measured on an S24 Ultra or an iPad. 60 fps there is not proven. Test a four-hero Power fight first, because it is the slowest case here.
2. **Listening.** The files, texts and timing were checked by program. Nobody has listened to the 600 recordings in this review, so pronunciation needs an ear.
3. **A balance question, not changed.** In solo Power, the permanent damage upgrades from outside the mode (weapon strength in the market, blade edge in the tree) still multiply damage on top of the sword. The proposal does not mention them, but the curve was calculated without them, so upgraded players will find floors easier.
4. **Very rare.** If the save is erased in another browser tab during a Power fight, "Play again" stays on the results screen without a message. The home button works (tested). It cannot happen this way in the Android app.
5. **Very rare.** If a child goes back to an older app version, skips a milestone there and then returns, that milestone can still pay its chests again. The old version leaves no note of it.
