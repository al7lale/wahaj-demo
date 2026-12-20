# Initial baseline
Chrome headless SwiftShader WebGL2, touch emulation 844×390, DPR 1. The initial forty requestAnimationFrame intervals in live play at b4d1059 averaged 196.415 ms (5.09 FPS), longest 972.9 ms, navigation load event at 956.4 ms. This is a short startup workload on a CPU renderer. It cannot validate physical-device targets.
Target budgets are 16.7 ms at 60 FPS and 33.3 ms at 30 FPS. The existing auto-quality ladder now accepts a pixel cap and user scale independently of the camera. Low limits active particles to 45% of the 460 pooled entries. Hardware results, GPU memory, heat and 1% lows require longer device profiling.
## 30-minute stress sample
Initial integration at 480×270 Low, SwiftShader, headless Chrome. See evidence/soak-initial.jsonl for 30-second samples. 18,155 rendered animation callbacks over 1,814 seconds (10.0/s); 4,251 intervals exceeded 100 ms. Other software-rendered browser tests ran concurrently. The harness recorded 90 stage entries, 85 boss encounters and 396 view changes including run restarts. It held attack, skipped offers, used accelerated debug kills and replaced alternative goals with hunts, while running the actual render loop in real time. No captured JS error, crash or camera drift beyond 2.67e-15 units. JS heap samples fluctuated from 21 to 54 MiB (last 51); geometries 95–116, textures 25–141, calls 57–253 and triangles 18,370–105,591. No monotone resource increase observed. These samples cannot exclude leaks or measure GPU memory.
## Follow-up benchmark
A later run at the original 844×390 viewport, quality auto, gave 5.22 FPS over 40 intervals, mean 191.45 ms and worst 608.4 ms. 38 intervals exceeded 50 ms. The load event took 3,417.7 ms compared with 956.4 ms in the first run. Different random scenes and variable machine load limit the comparison. After adaptation the sampled frame had a 708×327 buffer, 90 calls, 38,872 triangles, 53 textures, 52 geometries, four enemies, zero active combat particles and 21.3 MiB JS heap. Reported orbit distance stayed 13 before and after rotation. No physical-device frame-rate claim follows from these numbers.
## Seed 2026, low-end rendering experiment
Chrome 844×390 with SwiftShader, auto quality, snow, same browser harness before and after the cleanup. The harness sampled 40 startup callbacks, then reset wave one through the local fixture with damage immunity and collected 200 live callbacks. The slowest 1% is the reciprocal of the mean of the two slowest intervals. These are single runs with variable combat rolls, CPU load and shader compilation times. No GPU time or phone hardware was measured.

| Metric | [Previous](evidence/profile/profile.json) | [Adaptive](evidence/adaptive/profile.json) |
|---|---:|---:|
| Load event ms | 986 | 2713 |
| Startup FPS | 5.44 | 5.73 |
| Mean steady FPS | 8.91 | 11.14 |
| Mean ms | 112.26 | 89.75 |
| Slowest 1% FPS | 2.67 | 2.67 |
| Worst interval ms | 535 | 436 |
| Over 50 ms | 198 | 195 |
| Final rendering buffer | 708×327 | 510×235 |
| Draw calls | 100 | 92 |
| Triangles | 38,242 | 37,698 |
| Textures / geometries | 51 / 41 | 51 / 41 |
| JS heap MiB | 17.10 | 17.11 |

Auto mode steps down beyond Low at sustained rates below 24 FPS and restores resolution after longer stable samples. Manual quality, thermal and safe modes retain explicit caps. Legacy hidden scenery creation and animation were removed from the live world. The tradeoff is softer 3D imagery with unchanged HTML controls. The slower load event needs repeated cold starts. Orbit and FOV remained stable through scaling and resize.
## Second real-time soak

Run at 2b6cc35 on the same PC. Headless Chrome, SwiftShader, Low, 480×270 CSS pixels, 403×226 rendering. See [60 samples](evidence/soak-current.jsonl). Automated attack, debug kills and skipped upgrade prompts. Objectives stayed enabled. This tests rendering and transitions, with the normal kill fallback still available. It does not prove unassisted completion of every objective. Two planned loops restarted after wave 32. No watchdog or defeat restart occurred.

| Measurement | Result |
| --- | --- |
| Elapsed | 1,800 seconds |
| Animation callbacks | 22,884, averaging 12.71/s |
| First 300 s and final 299 s | 11.91/s and 12.78/s |
| Intervals above 100 ms | 682 |
| Slowest 1% by sampling window | 1.49–9.23 FPS |
| Stage entries, bosses, camera changes | 81, 82, 396 |
| Camera deviation | ≤3.56e-15 including FOV checks |
| Sampled JS heap | 21–60 MiB, final 34 MiB |
| Textures and geometries | 33–129 and 87–131 |
| Draw calls and triangles | 63–266 and 24,378–94,870 |

All 15 layouts, ten worlds, two rare variants and 24 solo objective identifiers appeared. Runtime logs had no page or console errors. The last window showed no sustained decline relative to the opening window. JS heap fluctuated with progression. This does not rule out a GPU resource leak. The scripted soak precedes the world strike, close-view cue, keyboard test expansion and latest viewport changes. A Node suite overlapped startup. No other game browser suite ran during the soak.

## Transport sample with rescue seal

At 15 snapshots/s the accelerated ten-wave simulation logged approximately 55,301 / 59,765 / 64,784 / 69,755 serialized JSON bytes per second per client with one through four participants respectively. These are application payload estimates from the simulation test. They exclude transport overhead and are not a measured internet throughput requirement.
