# خادم وهج التعاوني المحلي

استخدم Node 22.13 أو أحدث مع الاعتماد المثبت من ملف القفل. شغّل `node lan.cjs` وافتح عنوان الشبكة المحلية الظاهر من أجهزة اللاعبين على شبكة موثوقة. لتجربة محلية على جهاز واحد استخدم PowerShell.

```powershell
$env:HOST="127.0.0.1"
$env:PORT="3141"
node lan.cjs
```

1. من كل متصفح اختر الفئة والاسم ثم «لعب جماعي» ثم **مغامرة الخادم · ١–٤**.
2. يختار أحد اللاعبين «إنشاء غرفة خاصة» ويرسل الرمز للآخرين. يستخدم الباقون «انضمام» داخل «مغامرة الخادم». لا تخلط بين رموز الغرفة العادية وهذه الغرفة.
3. انتظر اكتمال القائمة قبل الضغط على «جاهز». تبدأ اللعبة بمجرد جاهزية كل الموجودين، ولو كان اللاعب وحده.
4. تستمر المعركة عند فتح قائمة الإيقاف. إعادة الاتصال تلقائية عند انقطاع قصير. بعد تحديث الصفحة افتح «مغامرة الخادم» من نفس التبويب واختر «استعادة الاتصال». مغادرة الجولة عمداً تلغي مفتاح الاسترجاع.
5. خلال التفرق، اهزم خصومك في الدائرة الذهبية. حين تفتح الدائرة تستطيع مساعدة زملائك. تعني علامة ✓ أن الدائرة مفتوحة. يجتمع الكل قبل ظهور الزعيم. لا تتطلب العودة قارئاً للرمز أو موافقة قائد المجموعة.

## Which transport is running?

* **Server adventure** is available only with the Node LAN server. Use the same URL and port in 1–4 isolated browser contexts. Select Play together, then Server adventure, create a private room, join with the eight-character code and mark ready after everyone joins. The last ready starts play. All clients are replicas, including the creator.
* The existing regular room remains peer-hosted through PeerJS on static sites or a local relay on LAN. Its host disconnect behavior and progress rules have not been upgraded. Bots remain a separate explicitly labeled choice.
* Shared origin WebSocket path `/team` distinguishes dedicated sessions via the first message. The server generates the invite and a separate private reconnect capability per player. It retains disconnected slots in a live game. The last disconnect pauses time, releasing the entire room after 60 seconds. Lobby departures remove the slot. The room cannot survive a Node restart.

## Runtime

`coop-server.cjs` uses the existing Wx and Party simulation, Three.js skeletons and GLBs. Only GPU work, bitmap decoding and local storage are omitted. Thirty simulation ticks per second and fifteen snapshots per second are targets. Replicas interpolate units. Inputs have sequence numbers and bounded movement. The server validates role, slot, invite capacity and payload size, rate-limits messages, drops duplicate commands, clears stale controls and computes hit timing, damage, health, warning zones, charge, equipment, loot, revivals, enemies, shared boss recruitment and permanent ally loss. Clients send actions and cosmetic choices only. No camera or graphics settings travel on the wire.

The first wave is shared. Subsequent hunt phases use a seed per room and wave with weights of 60 shared, 20 individual, 10 two-team and 10 rescue. Set `localServer({weights:{shared:60,individual:20,teams:10,rescue:10}})` programmatically to tune. A solo participant and the stage following a split force shared play. This increases observed shared frequency. The room seed drives formations, environment selection, boss bags and composition. Combat rolls remain live. A full deterministic replay is not provided.

Challenges are bounded circular areas within one battlefield. The current director selects shared combat, timed survival or a moving shelter for shared hunts. Individual hunts can use circles, corners, islands or paths. Alternating teams share a bridge and rescue uses a one-versus-rest split. These variants use the same combat rules. Completed zones open to help others. When all defenders fall or disconnect their zone opens. After 28 seconds the remaining hunt continues together. Remaining enemies must still be defeated. The boss transition gathers everyone and surviving recruited allies in one physical space before spawning one boss. No room leader command, per-player boss or client damage packet exists.

## Limits and deployment

* Private LAN development only. No public endpoint, account service, TLS or persistent authoritative storage is included. Bind only to trusted interfaces. Production hosting requires a long-running Node process with WebSocket upgrade support, HTTPS/WSS and matching secure origin validation, connection limits, authenticated identities, a credential recovery policy, private session storage, monitoring and load testing. Static hosting alone cannot run the dedicated simulation.
* The new mode uses base stats, per-player legendary equipment and session rewards, without persistent shared inventory, client upgrade imports or paid revivals. A disconnected hero remains vulnerable. Full anti-idle replacement, rollback, WAN and packet-loss verification, distinct noncombat objectives for each challenge and cosmetic parity remain open. Barriers constrain movement but permit ranged assistance across zones.
* `node --test tests/coop-simulation.cjs` accelerates ten stages for each party size. `node tests/coop.cjs` uses Playwright and installed Chromium via CHROMIUM_PATH. Set CAPTURES to a directory for screenshots. Supply 1, 2 or 3 as a command-line argument to change player count. Tests use direct in-process fixtures to accelerate hunt kills, set a stationary high-HP boss, prevent early wipes, extend the split timer for captures, disconnect sockets and force transitions. Damage checks use actual independent browser inputs. The fixtures are not accessible through the server protocol.


## Local acceptance evidence

* Integrated with the existing class, Party, LAN, WebSocket, settings and game-loop code. In four isolated Chrome contexts, all four players independently attacked the same server boss and observed HP fall from 10,000 to 9,566 in one fixture run. Camera modes were classic, third person, first person and classic, respectively. This verifies shared damage and distinct local perspectives. It is not a natural difficulty or remote WAN playthrough.
* The first browser tests exposed an overly strict HP assertion during ongoing attacks, then a mistaken assumption that the legacy debug ally counter excluded human teammates. Current tests wait for input release and read the actual number of living recruited units in snapshots. Four simultaneous software-rendered games also caused 65-second timeouts during concurrent browser benchmarks. The multi-client test now requests safe mode, caps automated animation callbacks to at most 8 Hz, and uses scaled viewports to limit test-machine contention. It cannot be used for FPS evaluation.
* The accelerated ten-stage simulations passed for each player count with a forced shared boss gate, one living recruited ally and no consecutive splits. Approximate outgoing JSON per client in that fixture was 52, 57, 61 and 67 kB/s respectively, excluding transport overhead. Five thousand formation rolls at seed 123 yielded 3,605 shared, 661 individual, 376 teams and 358 rescue after anti-repeat and first-stage protections. Those results are simulated, not browser endurance.

* An earlier four-browser run of `node tests/coop.cjs` passed with no captured client errors. The host used a touch-enabled mobile viewport and the other three contexts desktop input. Each contributed to one boss. All read the same 10,000 initial and 9,638 final HP after input release, swing completion and projectile resolution. The first recruitment and stage-two split were visible in all contexts. The test severed one socket and observed automatic recovery, downed a teammate, staggered the zone clears, verified convergence to one second boss, killed the recruited ally and reconnected again. All four replicas reported zero living recruited allies. These are local Chrome profiles on one machine, not four physical devices.
* See [lobby](evidence/coop/room.png), [shared spawn](evidence/coop/shared.png), [boss](evidence/coop/boss.png), [first](evidence/coop/challenge-1.png), [second](evidence/coop/challenge-2.png), [third](evidence/coop/challenge-3.png) and [fourth challenge](evidence/coop/challenge-4.png), [convergence](evidence/coop/convergence.png) and [second boss](evidence/coop/reunited-boss.png). The split capture timer was extended to 180 s for the software GPU. The compact display now measures the player plate and folds teammate indicators into pairs on short viewports. The final captures show a downed teammate, with the remaining players in the shared boss arena.
* All six accelerated test cases passed in the final simulation run, including a non-browser protocol test for repeated sequence rejection, stale command clearing, host disconnect, slot recovery and forced reunion after the normal 28-second period of inactivity.


## Multiplayer QA matrix

The browser fixtures use a local server and independent Chrome profiles. The standard fixture is `node tests/coop.cjs N` where N is the number of players. The extended fixture is `node tests/coop-latency.cjs`. An accelerated check exercises protocol and simulation behavior with scripted setup or kills. It does not establish balance, a natural unassisted clear or WAN performance.

| # | Acceptance scenario | Evidence and limits |
|---|---|---|
| 1 | Four players start and clear shared combat | Four replicas entered one stage and sent attacks. The server fixture accelerated hunt kills. |
| 2 | Four temporary arenas | The same four sockets received a stage-two challenge in four separate bounded zones. |
| 3 | Staggered clears and reunion | Zone kills were triggered in sequence and the server advanced to convergence without a leader command. |
| 4 | One boss health pool | All four keyboard attacks contributed to the same boss. Its settled HP was identical on all clients. |
| 5 | Disconnect during split | The fixture terminated the fourth socket in wave two. The challenge remained available to the others. |
| 6 | State recovery | A new socket reclaimed the slot and the browser received wave two. The server simulation separately tested host recovery and stale input clearing. |
| 7 | Defeat during split | A forced knockout in a four-player split allowed the survivors to continue into one boss fight. |
| 8 | Camera isolation | Four clients simultaneously used classic, third person, first person and classic views. The frame protocol carries no camera state. |
| 9 | Joint boss clearance and next wave | All four reached wave two and the first recruitment. The standard test accelerates the final blow. |
| 10 | Extended alternating progression | See the extended fixture below. |
| 11 | Recruited boss | All four saw one living recruited unit after the first transition. |
| 12 | Permanent loss | A recruited ally fell. Another socket reconnect left every replica with zero recruited units. |
| 13 | Smaller groups | Standard browser runs with 1, 2 and 3 players reported settled boss HP of 9,901, 9,891 and 9,681 in their respective 10,000-HP fixtures. Splits allocated 2 and 3 zones respectively. The overridden HP does not assess difficulty. |
| 14 | Latency and duplication | See the extended fixture below. |
| 15 | Mixed screen sizes | The four-player stage transition used one emulated touch viewport at 844×390 and three desktop-style viewports at 640×360. Attacks were driven by keyboard on all four. |

The smaller-group figures are from earlier runs. Four clients were retested after the formation and rendering changes, with 9,552 shared boss HP after attack resolution. The compact UI did not intersect the tested hero, legend, quota or wave plates at the sampled transitions.


Current formation coverage is split between browser and Node tests. `node --test tests/formations.cjs` passed in three simulated party sizes, exercising all nine variants, zone containment, a moving-shelter damage pulse and two consecutive calls to the boss gate. Each simulation created one shared boss. Dedicated rooms use the original worlds, rare encounters and all five late realms from wave six. Solo trial goals stay isolated from dedicated formation rules.

## Extended two-browser run
The fixture fixed the seed to 114, applied 120 ms of client-send delay and resent each command 40 ms later. It closed a socket during the first boss attack and checked input release after recovery. The run observed 351 delayed sends and 350 duplicate sends. Both clients saw the same twelve unique boss identities and matching origins for the five late-world bosses. The server awarded 26 boss embers, matching one rare and eleven normal encounters. Wave 13 began after shared, individual, team and rescue hunts. The earlier run before enabling late worlds had two rare encounters and 28 embers. The server fast-forwarded selected kills and protected health in this fixture. This covers outgoing command delay, duplicate filtering and reconnect on loopback. It does not model a full WAN.
## Normal combat and loading
In tests/coop-combat.cjs, four isolated Chrome profiles join with seed 114. A browser-side script reads replica diagnostics, sends keyboard events and releases movement keys near enemies. There are no server bots, forced kills, altered HP, invincibility overrides or injected rewards. The harness keeps the earlier software-rendering frame limit. This validates the opening shared combat path. It is automated on one PC and is not a human WAN playthrough.

One early run showed health loss while the test waited for all first frames. The server now sends previews while waiting for each connected browser to acknowledge drawing the initial scene. It waits at most 12 seconds once at startup. A later disconnect or reconnect cannot restart the clock. The repeat started at 168 / 132 / 90 / 118 HP. One teammate fell, the remaining players cleared the boss, and all four received round two and the recruitment by the 30-second sample. See [combat](evidence/combat/natural-boss.png) and [next wave](evidence/combat/natural-next.png).

## Extended normal combat

On the later four-profile run with seed 114, the first boss fell by 26 seconds. By 29 seconds, four distinct challenges appeared on the client HUD, each player over six world units from the others. All clients reported the next shared boss by 33 seconds and the third wave at the 47-second sample. This fixture used normal health and keyboard combat, the low automated rendering rate, local connections, and no forced kills or server shortcuts. Its different CPU and combat timing may affect survival. The test checks separation and progression. Precise shared damage accounting and a cooperative rescue are tested separately in tests/coop.cjs with controlled positions.

Run in PowerShell after setting the browser paths in RUN_GUIDE.md.

~~~powershell
$env:EXTENDED_COMBAT='1'
$env:CAPTURES='evidence/combat-repeat'
node tests/coop-combat.cjs
Remove-Item Env:EXTENDED_COMBAT
~~~

## Rescue and shelter

In rescue hunts the first player fights alone. The rest of the group can hold the violet seal for a total of 1.5 seconds to rally early. The server tracks at most one unit of progress per 30 Hz tick across all living, connected supporters. A direction arrow and shared percentage appear on the HUD. The team may still clear its enemies, and the 28-second release, disconnect recovery and unconditional boss gathering remain in effect. The seal awards no loot or extra lives. Other formations have no seal.

Use the following independent browser cases one at a time after setting the paths in RUN_GUIDE.md.

~~~powershell
$env:CAPTURES="evidence/party-objectives-repeat"
$env:COOP_OBJECTIVE="rescue"
node tests/coop-combat.cjs
$env:COOP_OBJECTIVE="shelter"
node tests/coop-combat.cjs
Remove-Item Env:COOP_OBJECTIVE
~~~

The rescue run uses seed 13 with three clients. In the recorded run the support team charged the seal, and all three observed the server's unsealed flag and shared second boss at 42 seconds. The automation reads replicated state and sends normal key events. The independent CPU test verifies partial charge retention, the 45-tick threshold with multiple heroes, no kill credit from the rally, a missing support team, a timer release and one boss even when the gate is called twice.

The two-client shelter case used seed 8 with the same normal combat rules. Both followed the moving shelter, observed the countdown and reported a single second boss with the shelter cleared at the 44-second sample. This is local Windows Chrome automation.

Run `node tests/rescue-latency.cjs` after the browser environment setup to exercise partial progress and two-way message delay. A different connected supporter keeps the rescue eligible during interruption. All supporters leaving still frees the isolated hero. See [partial progress](evidence/link/partial.png) and [gathering](evidence/link/reunited.png).

## Individual escape objectives

Island players can land two independent attack strikes while inside their pink crystal ring. Path players can cross cyan rings in order, first outward and then back toward the center. Each player sees their own marker and the party's counts. A completed challenge frees the player to help. Defeating the zone enemies is still valid. Players are never awarded extra kills or coins for shortcuts. The server checks actual simulation positions, live connections, attack timing and swing identity in coop-objectives.cjs. The shared hunt continues with survivors after convergence. The original 28-second deadline and shared boss gate still apply.
