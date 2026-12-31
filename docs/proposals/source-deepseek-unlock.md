**Proposal only — no files changed.**

## 1) Core rule

Locked heroes are bought with six spendable kid-friendly tokens earned from play; a purchase spends tokens, so one big record never silently opens several heroes. Milestones such as top tower floor, top solo round, chapter clears, memory count, daily streak, and forge win stay as non-spendable records; each wallet is saved as `earned` and `spent`, so `available = earned - spent`, leaving the best record untouched.

Spendable counters: Tower Stars, Solo Trophies, Story Keys, Memory Embers, Sun Drops, Forge Cores.  
Milestones: `state.peak`, best solo round, `state.cleared`, memories found, daily streak, forge `"won"`.

## 2) Unlock table

| Hero | AR task | EN task | Icon | Amount | Spends? | Expected | Why it fits |
|---|---|---|---|---|---|---|---|
| Tide | اجمع نجمة برج واحدة من البرج | Earn 1 Tower Star in tower | Star over tower | 1 | Yes | 15–20 min | Rising floors move like a tide |
| Falcon | اجمع نجمتي برج من البرج | Earn 2 Tower Stars in tower | Winged tower star | 2 | Yes | 30–40 min | Falcon climbs high tower nests |
| Madar | اجمع ٣ نجوم برج من البرج | Earn 3 Tower Stars in tower | Orbit star | 3 | Yes | 45–90 min | Orbit theme fits high tower |
| Dragon | اجمع كأسين من جولات الأبطال | Earn 2 Solo Trophies in solo | Skull cup | 2 | Yes | 20–30 min | Dragon hunts strong solo bosses |
| Shadow | اجمع ٣ كؤوس من جولات الأبطال | Earn 3 Solo Trophies in solo | Dark skull cup | 3 | Yes | 40–60 min | Dark knight earns solo dark wins |
| Mirror | اجمع مفتاح قصة من الفصول | Earn 1 Story Key in chapters | Gold book key | 1 | Yes | 20–30 min | Mirror opens chapter reflections |
| Tayf | اجمع مفتاح قصة من الفصول | Earn 1 Story Key in chapters | Pale key | 1 | Yes | 40–50 min | Tayf passes through story veil |
| Roots | اجمع مفتاح قصة من الفصول | Earn 1 Story Key in chapters | Root-wrapped key | 1 | Yes | 60–70 min | Roots grow with chapter clears |
| Wameed | اجمع ٤ جمرات ذاكرة من الفصول | Earn 4 Memory Embers in chapters | Small lantern | 4 | Yes | 60–90 min | Wameed is fueled by memory light |
| Archer | اجمع ٧ شموس هدايا يومية | Earn 7 Sun Drops from gifts | Smiling sun drop | 7 | Yes | 7 real days, 5–10 min/day | Patient daily training fits a bow |
| Gunner | اربح ٣ قلوب مصنع من المصنع | Earn 3 Forge Cores in forge | Gear-flame core | 3 | Yes | 45–60 min | Gunner builds heavy weapon power |

To make tasks more varied, each token may also come from existing systems: Tower Stars from power rounds/hunts/hazards; Solo Trophies from team battles/revives; Story Keys from chests/guardian allies; Memory Embers from S ranks/daily quests; Sun Drops from daily gifts/quests; Forge Cores from gear upgrades/forge wins.

## 3) Unlock screen flow

1. Child taps a locked hero card.
2. Screen shows hero art, cost in one token color, available balance, and how to earn more.
3. If balance is enough: button says **فتح / Unlock**.
4. Tapping opens confirm, never instant:
   - AR: **تفتح {heroAr} الآن؟**  
   - EN: **Unlock {heroEn} now?**
   - AR: **ستُصرف {amount} {tokenAr}.**  
   - EN: **Uses {amount} {tokenEn}.**
   - Buttons: **فتح / Unlock** and **إلغاء / Cancel**.
5. On confirm, the hero animates, `unlocks[hero]=true`, `spent` increases once, and one save is written.

When two heroes can use the same tokens, e.g. Mirror, Tayf, and Roots with 1 Story Key:

- Header: **اختر بطلاً واحدًا / Choose one hero**
- Subtext: **كلاهما يستعمل نفس {tokenAr}. يمكنك جمع المزيد لاحقًا. / Both use the same {tokenEn}. You can earn more later.**
- All eligible hero cards glow. The child taps the chosen hero. Only that hero opens confirm. After spending, if the shared balance is too low for the others, they gray out with: **اجمع المزيد / Earn more**.

Insufficient balance text:

- AR: **تحتاج {amount} {tokenAr}. اجمعها من: {taskAr}**
- EN: **You need {amount} {tokenEn}. Earn it from: {taskEn}**

## 4) Safe save migration

1. Keep profile `version: 1`; old builds refuse version 2. Add new `state.wallet` with:
   - `towerStars.earned = floor(peak / 5)`
   - `soloTrophies.earned = floor(bestSoloRound / 5)`
   - `storyKeys.earned = number of cleared chapters 2–4`
   - `memoryEmbers.earned = number of memories found`
   - `dailySuns.earned = current dailyStreak`
   - `forgeCores.earned = 3 if "wahaj-forge-v1" === "won"`
2. Compute `spent` from current `unlocks`:
   - tower: tide 1 + falcon 2 + madar 3
   - solo: dragon 2 + shadow 3
   - story: mirror/tayf/roots 1 each
   - memory: wameed 4
   - daily: archer 7
   - forge: gunner 3
3. If `spent > earned`, set `earned = spent`; this keeps all already-unlocked heroes valid and never shows negative.
4. Write one `localStorage` profile update. Keep the original save as `wahaj-profile-v1-pre-wallet` backup. Do not delete gunner’s separate key.
5. Set `wallet.migrated = 1`. Running migration again sees this and does nothing; recompute only repairs clamps.
6. Purchases are one atomic write: check lock, check `available >= cost`, set `unlocks[hero]=true`, then add `cost` to that wallet’s `spent`. No separate partial state.

Going back to an older build works because `version` stays `1` and `unlocks[hero]` is still true. Older code ignores `wallet`. Old unlock recomputations must be monotonic: they may set false to true, never true to false.

Half-way example: peak 8, solo 6, chapter 2 cleared, 1 memory, daily streak 3, forge not won. Migration gives tower `earned 1, spent 1`; solo `earned 1, spent 0`; story `earned 1, spent 0`; memory `earned 1, spent 0`; daily `earned 3, spent 0`; forge `0/0`. The child has one useful token toward the next choice.

## 5) Edge cases and test list

- All 11 old heroes unlocked: migration sets every wallet `spent = earned`; no extra balance, no negative.
- Half-way save: shown above.
- Same-token choice: Mirror/Tayf/Roots sharing one Story Key.
- Double-tap Unlock: second call sees `unlocks[hero]===true` and returns.
- Crash after tap: single-key write; restore backup if readback fails.
- Corrupt save: repair only `version: 1`; never downgrade a newer version.
- `spent > earned`: clamp; do not change `peak`.
- Gunner key missing but gunner unlocked: grant `3/3` from flag.
- Replayed forge chapters after gunner is unlocked: no extra Forge Cores; normal rewards only.
- Missed day after earning Sun Drops: balance stays; streak record may reset, but earned suns never disappear.
- Tower loop after floor 30: `peak` remains 30; a new `towerLaps` counter may add stars later, never lowering peak.
- Old build reopened: version 1, `unlocks` true, wallet ignored.

## 6) Alternative design

Single universal **Wahj Sparks** wallet earned by all modes, with every hero costing one spark amount. It is easier to explain and needs fewer currencies. I rank it second because hero-specific tokens preserve the old hero fantasy, make migration cleaner, and avoid global inflation where one spark price fits too many unrelated heroes.

## 7) Risks

- Six wallets may feel noisy for children; mitigate by showing only the selected hero’s token and color.
- Migration could over-grant or under-grant from odd old saves; mitigate with backup and clamping.
- Older builds may recompute unlocks from old milestones; mitigate by keeping flags sticky and never writing a new version.
- Shared-token choices may confuse; mitigate with a clear “choose one” screen and confirm.
- Daily Suns still require real days; this preserves Archer’s original habit but may feel slow.
- Balance might need tuning after playtests; costs above are starting numbers only.