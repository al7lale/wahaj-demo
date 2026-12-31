# Wahj (وهج) — Hero Unlock Redesign

**Proposal only · No code or file changes**

## 1. Core rule

Players earn three kinds of tokens through play and spend them to unlock any hero they can afford, in any order. Unlocking a hero permanently deducts the required tokens, so the player collects more for the next hero.

### Three simple currencies

| Token | Earned through | Used for |
|---|---|---|
| 🚩 أعلام / Flags | Tower, hunts, team battles | Tide, Falcon, Madar |
| 💀 جماجم / Skulls | Solo battles, dodges, forge | Dragon, Shadow, Gunner |
| ⭐ نجوم / Stars | Story, skills, memories, chests, gifts | Mirror, Tayf, Roots, Wameed, Archer |

Every activity within a group earns the same currency. Children can follow a hero's suggested activity or choose another way to earn it.

**Spendable:** Flags, skulls, stars and existing gold.

**Permanent milestones:** Highest floor, best solo round, completed chapters, discovered memories, guardian book, mastery, achievements and lifetime statistics.

Store cumulative earned and spent amounts separately.

```js
flags: { earned: 17, spent: 10 }
```

Available balance = 17 − 10 = **7 flags**. The highest tower floor remains unchanged. Replaying completed floors earns fresh flags.

## 2. All 11 locked heroes

The task shown is the recommended earning route. The cost is what the player spends.

| Hero | المهمة / Task | Reward | Cost | Spends? | Minutes | Why it fits |
|---|---|---:|---:|:---:|---:|---|
| راقصة المدّ / Tide Dancer | اجتز طابقًا في البرج / Clear a tower floor | 🚩1 | 🚩5 | Yes | 8–12 | Rising waves |
| صقر الكسوف / Eclipse Falcon | أكمل صيدًا إضافيًا / Finish a bonus hunt | 🚩2 | 🚩10 | Yes | 15–25 | Hunting and speed |
| مدار / Madar | فز بمعركة جماعية / Win a team battle | 🚩2 | 🚩30 | Yes | 45–60 | Coordinated movement |
| قرصان التنين / Dragon Pirate | اهزم زعيمًا في اللعب الفردي / Beat a solo boss | 💀3 | 💀10 | Yes | 15–25 | Pirate treasure and bosses |
| فارس الظلام / Dark Knight | تفادَ الضربات بإتقان مرتين / Dodge perfectly twice | 💀1 | 💀15 | Yes | 25–35 | Precision and timing |
| رامي البازوكا / Gunner | أكمل فصلًا في الحدادة / Finish a forge chapter | 💀4 | 💀12 | Yes | 20–30 | Forged weapons |
| ناسج المرايا / Mirror Weaver | أكمل فصلًا من القصة / Finish a story chapter | ⭐3 | ⭐6 | Yes | 12–18 | Story discoveries |
| طيف / Tayf | افتح صندوقًا / Open a chest | ⭐1 | ⭐9 | Yes | 18–27 | Hidden surprises |
| حارسة الجذور / Root Warden | استخدم مهارتك ثلاث مرات / Use your skill three times | ⭐1 | ⭐12 | Yes | 24–36 | Growing magical power |
| وميض / Wameed | اكتشف ذكرى مخفية / Find a hidden memory | ⭐3 | ⭐12 | Yes | 25–40 | Glimpses of the past |
| رامي السهام / Archer | احصل على هدية اليوم / Collect today's gift | ⭐1 | ⭐7 | Yes | 14–21* | Patience and accuracy |

*Archer takes seven gift days or approximately 14–21 active minutes through other star activities. Missing a day loses nothing.*

### Earning rules

- Ordinary solo victories award 💀1. Boss victories award 💀3 total.
- Dodge and skill challenges pay once per completed battle. Quitting gives no reward.
- Each memory pays once. Story and tower victories remain repeatable.
- Each legitimate reward event pays once. Different actions in the same battle can earn separate rewards.
- Keep Archer's 150 gold and Dark Knight's 350 gold shortcuts. Choosing gold consumes no tokens.

Times are proposed balancing targets for a nine-year-old starting with an empty wallet. They require playtesting.

All seven starting heroes remain free. Approved character appearances remain unchanged.

## 3. Unlock screen

Keep the existing hero picker. Add three small wallet counters at the top, mirrored for Arabic RTL.

### Step 1 — Choose

Each locked card shows its hero portrait, cost and available balance.

| العربية | English |
|---|---|
| اختر بطلك | Choose your hero |
| أبطالي | My heroes |
| جاهز للفتح | Ready to unlock |
| كيف أجمع المزيد؟ | How do I earn more? |
| العب الآن | Play now |
| افتح بالذهب | Unlock with gold |

Tapping a locked hero opens their task, reward and alternative earning routes. **Nothing is spent by tapping a portrait.**

### Step 2 — Show the choice

A child has 🚩10.

| Hero | Display |
|---|---|
| راقصة المدّ / Tide Dancer | 🚩 10/5 ✓ |
| صقر الكسوف / Eclipse Falcon | 🚩 10/10 ✓ |
| مدار / Madar | 🚩 10/30 |

Both affordable heroes glow gently.

**الأعلام نفسها تفتح أيًّا منهما. اختر واحدًا!**  
**Both use your flags. Pick one!**

### Step 3 — Confirm

| العربية | English |
|---|---|
| هل تفتح راقصة المدّ؟ | Unlock Tide Dancer? |
| ستنفق ٥ أعلام | Spend 5 flags |
| سيتبقى لديك ٥ أعلام | You'll have 5 flags left |
| ستحتاج إلى ٥ أعلام أخرى لفتح صقر الكسوف | You'll need 5 more flags for Eclipse Falcon |
| افتح البطل | Unlock hero |
| رجوع | Go back |

Show the impact warning only when another currently affordable hero would become unaffordable. Gold uses the same confirmation pattern.

### Step 4 — Celebrate

**انضمّت راقصة المدّ إلى فريقك!**  
**Tide Dancer joined your team!**

**العب بها الآن / Play as her now**

Tide becomes permanently available. Falcon immediately updates to 🚩5/10. Use gender-aware Arabic and English for each hero.

## 4. Safe save migration

**Keep profile version 1.** Introduce a separate, profile-specific localStorage entry, `wahaj-hero-wallet-v1`, containing balances, migration status, permanent token purchases and processed reward receipts.

1. **Read existing data.** Load the original profile and `wahaj-forge-v1` before changing unlock evaluation.
2. **Protect ownership.** Run the original unlock checks once, including peak, solo, chapters, memories, gifts and forge. Combine these results with existing true unlock flags. Never remove ownership.
3. **Credit unfinished progress.** Give a one-time starting balance for each source that still has an associated locked hero.

| Existing progress | Starting credit |
|---|---|
| Highest tower floor | 🚩1 per floor |
| Best solo round | 💀1 per round |
| Completed forge chapters, if recorded | 💀4 each |
| Completed story chapters | ⭐3 each |
| Discovered memories | ⭐3 each |
| Current gift streak | ⭐1 per day, maximum 7 |

Count each source once, regardless of how many heroes use it. For example, floor 7 keeps Tide and grants seven flags toward Falcon. This deliberately gives returning children a small advantage.

4. **Commit migration once.** Write the complete wallet, protected ownership and migration marker together in one atomic storage write. On reload, restore missing profile flags from the wallet. Never repeat starting credits.
5. **Retire automatic unlocks.** Future records earn rewards through actual gameplay events. Loading a save or viewing a record awards nothing.
6. **Protect purchases.** Serialize purchases across tabs, reread balances and ownership, then commit the deduction and permanent ownership together in one wallet write. Mirror ownership into `state.unlocks` afterward. A crash between writes is repaired on reload.
7. **Protect rewards.** Persist a unique pending reward receipt with each completed result. Apply it once and clear it after successful wallet storage. Retrying a receipt cannot duplicate rewards.
8. **Keep gold transactions atomic.** Save the gold deduction and ownership together in the original profile. Reconcile ownership on subsequent loads.

If `wahaj-forge-v1` equals `"won"` during migration, grant Gunner immediately. Preserve the key. If partial forge progress was never stored, there is no reliable history to reconstruct.

**Older builds:** They can still read profile version 1. Preserve any additional heroes they grant when returning to the newer build, without repeating migration. Older builds may still automatically grant heroes under their original rules. Preventing that completely would require modifying those builds.

Never silently reset a corrupt wallet or deduct anything after a failed storage write.

**تعذّر الحفظ. حاول مجددًا. / Couldn't save. Try again.**

## 5. Edge cases and acceptance tests

| Test | Expected result |
|---|---|
| Fresh installation | Seven starters, eleven locked, empty wallets |
| Existing fully unlocked save | Every hero retained |
| Floor 7 migration | Tide retained, seven flags credited once |
| Ten flags, choose Falcon first | Zero flags, Tide remains locked |
| Ten flags, choose Tide first | Five flags remain |
| Finish floor 30, restart tower | Peak preserved, new floors still pay |
| Replay story after completion | Earn stars again |
| Revisit discovered memory | No duplicate reward |
| Miss a gift day | Existing stars remain |
| Double tap or simultaneous tabs | One purchase, one deduction |
| Crash during purchase or reward | Ownership and balance recover consistently |
| Reload or migrate repeatedly | No repeated starting credits |
| Forge already won | Gunner retained |
| Gold shortcut | Correct gold deducted, tokens untouched |
| Storage full, offline, airplane mode | No lost funds, offline play preserved |
| Arabic and English layouts | Correct direction, numbers, plurals and button placement |

Also test profile reset, multiple profiles and returning from an older build.

## 6. Second choice — One universal currency

Every activity earns **شرارات / Sparks**. All eleven heroes spend sparks from one shared balance.

This is easier to explain and gives complete freedom. I rank it second because children could repeatedly choose the easiest activity and overlook the tower, story, forge and combat challenges.

Three currencies encourage exploration while keeping meaningful choices.

## 7. Risks

- **Excessive grinding.** Test with children and adjust payouts before increasing costs.
- **Easy farming.** Cap repeatable challenges per battle and validate completed results.
- **Choice regret.** Always show the remaining balance before confirmation.
- **Confusing currencies.** Use distinct shapes, icons and names alongside colors.
- **Legacy save conflicts.** Preserve ownership permanently and keep migration credits strictly one-time.
- **Storage loss.** Offline localStorage cannot guarantee recovery after device data is erased.

**Recommendation:** Approve the three-currency design for playtesting, with permanent ownership, repeatable earning routes, no streak penalties and no automatic spending.