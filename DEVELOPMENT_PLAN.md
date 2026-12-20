# Wahaj V2 production upgrade

Use this order for integration. [Progress](PROGRESS.md) tracks actual completion by milestone. [Recovery](RECOVERY.md) and [next steps](NEXT_STEPS.md) identify the active work.

| Milestones | Check before accepting |
| --- | --- |
| 01 baseline and recovery, 02 tools and original build | Verify repository and baseline, preserve edits, run original game and store before images |
| 03 zoom, 04 locked distance and FOV, 05 perspectives, 06 mobile | Check actual transforms across attacks, touch gestures, switching and resizing, then physical phones |
| 07 original worlds, 08 geometry, 09 objectives | Verify ground, routing, pickups, warnings, boss clearance, replay and recovery |
| 10 authoritative rooms, 11 separation and reunion, 12 independent clients | Exercise the fifteen scenarios in MULTIPLAYER.md, then remove fixture assistance for normal play validation |
| 13 late worlds, 14 actors, 15 animation and effects, 16 interface | Compare screenshots, validate hit timing and readability in both languages and all views |
| 17 performance, 18 regression and endurance, 19 fixes | Measure loading and frames on device, inspect memory and complete the current build soak |
| 20 delivery | Local branch, evidence, reproducible launch, accurate limitations and Arabic report |

Keep original solo play and peer rooms available. Use the separate server path for authoritative rooms. Keep camera preferences local. Retest affected paths at each checkpoint. No publishing, paid generation or replacement of production code.
