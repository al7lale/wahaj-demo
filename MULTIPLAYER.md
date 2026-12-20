# خادم وهج التعاوني المحلي

استخدم Node 22.13 أو أحدث مع الاعتماد المثبت من ملف القفل. شغّل `node lan.cjs` وافتح عنوان الشبكة المحلية الظاهر من أجهزة اللاعبين على شبكة موثوقة. لتجربة محلية على جهاز واحد استخدم PowerShell.

```powershell
$env:HOST="127.0.0.1"
$env:PORT="3140"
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

The first wave is shared. Subsequent hunt phases use a seed per room and wave with weights of 60 shared, 20 individual, 10 two-team and 10 rescue. Set `localServer({weights:{shared:60,individual:20,teams:10,rescue:10}})` programmatically to tune. A solo participant and the stage following a split force shared play. This increases observed shared frequency. The seed controls formations, while the existing server simulation rolls combat and biomes. A full deterministic replay is not provided.

Challenges are bounded circular areas of a single large arena. Solo zones, alternating teams and a one-versus-rest rescue layout use the same combat rules. Completed zones open to help others. When all defenders fall or disconnect their zone opens. After 28 seconds the remaining hunt continues together. Remaining enemies must still be defeated. The boss transition gathers everyone and surviving recruited allies in one physical space before spawning one boss. No room leader command, per-player boss or client damage packet exists.

## Limits and deployment

* Private LAN development only. No public endpoint, account service, TLS or persistent authoritative storage is included. Bind only to trusted interfaces. Production hosting requires a long-running Node process with WebSocket upgrade support, HTTPS/WSS and matching secure origin validation, connection limits, authenticated identities, a credential recovery policy, private session storage, monitoring and load testing. Static hosting alone cannot run the dedicated simulation.
* The new mode uses base stats, shared legendary equipment and session rewards, without persistent shared inventory, client upgrade imports or paid revivals. A disconnected hero remains vulnerable. Full anti-idle replacement, rollback, simulated adverse-network verification, all nine formation types, varied terrain in dedicated mode and cosmetic parity remain open. Barriers constrain movement but permit ranged assistance across zones.
* `node --test tests/coop-simulation.cjs` accelerates ten stages for each party size. `node tests/coop.cjs` uses Playwright and installed Chromium via CHROMIUM_PATH. Set CAPTURES to a directory for screenshots. Supply 1, 2 or 3 as a command-line argument to change player count. Tests use direct in-process fixtures to accelerate hunt kills, set a stationary high-HP boss, prevent early wipes, extend the split timer for captures, disconnect sockets and force transitions. Damage checks use actual independent browser inputs. The fixtures are not accessible through the server protocol.


## Local acceptance evidence

* Integrated with the existing class, Party, LAN, WebSocket, settings and game-loop code. In four isolated Chrome contexts, all four players independently attacked the same server boss and observed HP fall from 10,000 to 9,566 in one fixture run. Camera modes were classic, third person, first person and classic, respectively. This verifies shared damage and distinct local perspectives. It is not a natural difficulty or remote WAN playthrough.
* The first browser tests exposed an overly strict HP assertion during ongoing attacks, then a mistaken assumption that the legacy debug ally counter excluded human teammates. Current tests wait for input release and read the actual number of living recruited units in snapshots. Four simultaneous software-rendered games also caused 65-second timeouts during concurrent browser benchmarks. The multi-client test now requests safe mode, caps automated animation callbacks to at most 8 Hz, and uses scaled viewports to limit test-machine contention. It cannot be used for FPS evaluation.
* The accelerated ten-stage simulations passed for each player count with a forced shared boss gate, one living recruited ally and no consecutive splits. Approximate outgoing JSON per client in that fixture was 52, 57, 61 and 67 kB/s respectively, excluding transport overhead. Five thousand formation rolls at seed 123 yielded 3,605 shared, 661 individual, 376 teams and 358 rescue after anti-repeat and first-stage protections. Those results are simulated, not browser endurance.

* Final four-browser run of `node tests/coop.cjs` passed with no captured client errors. The host used a touch-enabled mobile viewport and the other three contexts desktop input. Each contributed to one boss. All read the same 10,000 initial and 9,638 final HP after input release, swing completion and projectile resolution. The first recruitment and stage-two split were visible in all contexts. The test severed one socket and observed automatic recovery, downed a teammate, staggered the zone clears, verified convergence to one second boss, killed the recruited ally and reconnected again. All four replicas reported zero living recruited allies. These are local Chrome profiles on one machine, not four physical devices.
* See [lobby](evidence/coop/room.png), [shared spawn](evidence/coop/shared.png), [boss](evidence/coop/boss.png), [first](evidence/coop/challenge-1.png), [second](evidence/coop/challenge-2.png), [third](evidence/coop/challenge-3.png) and [fourth challenge](evidence/coop/challenge-4.png), [convergence](evidence/coop/convergence.png) and [second boss](evidence/coop/reunited-boss.png). The split capture timer was extended to 180 s for the software GPU. The small teammate compass can partly cover the original ally names in short viewports. The final captures show a downed teammate, with the remaining players in the shared boss arena.
* All six accelerated test cases passed in the final simulation run, including a non-browser protocol test for repeated sequence rejection, stale command clearing, host disconnect, slot recovery and forced reunion after the normal 28-second period of inactivity.

