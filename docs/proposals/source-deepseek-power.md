## Proposal: Redesign of القوة والتحدي (Power & Challenge)

### 1. Rule set in plain words

Each hero has two derived numbers shown publicly: **Sword** (attack) and **Shield** (defense). Both are integers, start at 0, and are never shared between heroes. They are computed only from that hero’s worn gear (5 slots: crown, armour, gloves, boots, weapon). Let the hero’s eight capped attribute percentages be: `A` = attack (including weapon bonus), `C` = crit, `S` = speed, `K` = skill cooldown, `H` = health, `D` = defence, `R` = damage reduction, `G` = dodge regen.

- **Sword** = floor(A × 25 + C × 12 + S × 10 + K × 12)
- **Shield** = floor(H × 20 + D × 25 + R × 30 + G × 10)

Empty hero: 0 / 0. Perfect max-capped gear gives about 1775 / 1740. These numbers are the “ingredient” view: in this mode, the eight old attributes stop acting separately and only feed Sword or Shield (no double-counting). Adventure mode keeps the old `loadout()` power system untouched.

**From Sword/Shield to battle (soft capped):**

Let `E(x)` be the effective value:  
`E(x) = x` if x ≤ 400;  
`E(x) = 400 + (x−400)/2` if 400 < x ≤ 800;  
`E(x) = 600 + (x−800)/4` if x > 800.

- Damage dealt multiplier = `1 + E(sword) / 150`
- Damage taken fraction = `150 / (150 + E(shield))`

Examples (recommended gear at each floor):

| Floor | Sword/Shield | Eff. Sword | Dealt × | Eff. Shield | Taken × |
|---:|---:|---:|---:|---:|---:|
| 1 | 0 / 0 | 0 | 1.00 | 0 | 1.00 |
| 5 | 42 | 42 | 1.28 | 42 | 0.78 |
| 10 | 102 | 102 | 1.68 | 102 | 0.60 |
| 20 | 247 | 247 | 2.65 | 247 | 0.38 |
| 30 | 424 | 412 | 3.75 | 412 | 0.27 |
| 50 | 874 | 618.5 | 5.12 | 618.5 | 0.20 |
| 100 | 2558 | 1039.5 | 7.93 | 1039.5 | 0.13 |

**Bots:** marked bots get Sword/Shield = the player’s best hero ±15 % (random per bot), so they feel real but beatable, never above the player’s best plus one floor’s worth.

### 2. Endless difficulty curve

Recommended Sword/Shield at floor f:  
`S_r(f) = floor( (f−1) × (10 + 0.16 × (f−1)) )`

Enemy life:  
`L(f) = floor( 45 × (1 + 0.4(f−1)) × (1 + (f−1)^1.08 / 50) )`

Enemy damage:  
`D(f) = floor( 18 × (1 + 0.36(f−1)) × (1 + (f−1)^1.05 / 80) )`

Speed cap:  
`V(f) = 1 + 0.20 × (1 − e^(−(f−1)/35))` — approaches 1.2, never exceeds it.

Boss life: every 5th floor is a mini-boss: `L(f) × 3`; every 10th floor is a main boss: `L(f) × 6`.

Table:

| Floor | Rec. Sword/Shield | Enemy Life | Enemy Damage | Speed Cap | Boss Life | Expected Clear |
|---:|---:|---:|---:|---:|---:|---:|
| 1 | 0 | 45 | 18 | 1.00 | — | 15–25 s |
| 5 | 42 | 127 | 46 | 1.02 | 381 | 35–50 s |
| 10 | 102 | 251 | 85 | 1.05 | 1,506 | 50–70 s |
| 20 | 247 | 573 | 179 | 1.08 | 3,438 | 1.5–2.5 min |
| 30 | 424 | 997 | 294 | 1.11 | 5,982 | 2–3 min |
| 50 | 874 | 2,167 | 585 | 1.15 | 13,002 | 2.5–3.5 min |
| 100 | 2,558 | 7,048 | 1,686 | 1.19 | 42,288 | 4–6 min |

The curve never flattens: the `^1.08` and `^1.05` terms plus the quadratic recommended growth keep every floor strictly harder, but the soft caps keep it fair at high gear levels. Mobile limit: at most **8 enemies alive**, **3 waves per floor**, **12 total** per floor.

### 3. Chests, gear income, pity

- First clear of any floor: 2 gear boxes for that hero. Re-clearing an already conquered floor: 1 box. Boxes are never shared.
- Each box drops one wearable item; slot is weighted toward the hero’s currently worn slots; rank and level follow `floor(f/10)` and random level, with a 25 % chance of +1 rank.
- **Pity rule:** every hero counts boxes that did **not** raise Sword or Shield by at least 1. After 5 such boxes, the next box is a “glow box” containing an item with at least +1 rank or +1 level above the hero’s best worn item, in a different slot. This guarantees a visible upgrade every 6 boxes, so no child ever hits a hard wall.
- Soft pity for stuck children: if a hero loses 8 runs in a row without a new best floor, the next run starts with enemy health reduced 5 % for that hero only (shown as “training glow”). This is automatic and never consumes currency.

Average 9-year-old pace: because recommended gear rises with the curve, a child will re-run the last unlocked checkpoint 1–2 times for boxes, then push the next new floor, giving roughly one new floor every **3–5 minutes** of play.

### 4. Start-floor rules (no silent restart)

The floor selector shows only that hero’s checkpoints (1, 5, 10, 15, …). A run saves the first time it reaches a floor divisible by 5, even if the player leaves mid-run.

Exact texts (short for children):

- AR: «ستبدأ من الطابق {X}» / EN: “You will start from floor {X}”
- AR: «أفضل طابق لهذا البطل: {Y}» / EN: “This hero’s best floor: {Y}”
- AR: «لا يوجد حفظ للطابق {X} عند هذا البطل. ابدأ من الطابق 1» / EN: “No save for floor {X} for this hero. Starting at floor 1.”
- AR: «ابدأ من الطابق {X}؟» / EN: “Start at floor {X}?”
- AR: «تم الحفظ في الطابق {X}» / EN: “Saved at floor {X}.”
- AR: «لم تصل لنقطة حفظ بعد. ستبدأ من الطابق {X}» / EN: “No checkpoint yet. You will start from floor {X}.”

If the player leaves at floor 9, the UI says the last line with `{X} = 5`. Switching heroes resets the selector to the new hero’s best checkpoint, never silently to floor 1.

### 5. Leaderboard

One entry per player, showing the strongest hero’s best floor. The board displays: hero avatar, hero Arabic/English name, Sword, Shield, Best floor. Tie-breaks in order:

1. Higher floor wins.
2. If equal, lower Sword+Shield total wins (less gear = more skill).
3. If equal, fewer deaths on that best run.
4. If equal, earliest date achieved.

Old records: existing adventure records (`soloBest/teamBest`, `onlineBest` and the adventure leaderboard) stay exactly as they are in Adventure mode. Old Power-mode rounds records are archived as a “legacy” profile line (not on the new board), shown dimmed, and never mixed with the new floors.

### 6. Safe migration of old saves

Migration is **idempotent** and only additive. On first boot after update:

- Read every existing hero gear object, item, wear slot, checkpoint, `highest`, `solo/team` exactly as stored.
- Compute Sword and Shield from the worn slots; store under new keys `sword` and `shield` per hero. Do not modify anything else.
- For older builds: if `sword`/`shield` keys exist already, recompute from gear and overwrite — never delete or reset.
- The new `powerBestFloor` key is set to the max of the archived old Power-mode record and 0. Adventure records are never touched.
- If any internal migration error occurs, the run continues with computed Sword/Shield from gear and a fallback best floor of 0, and the old save remains untouched.

### 7. Picker card layout

**Phone landscape:** horizontal scroll of compact hero cards, each 112 × 72 dp. Card shows hero avatar, Arabic name (right) above English name (left), a sword icon with the value, a shield icon with the value, and a small tower icon with the best floor. Selected card grows by 8 dp and shows larger numerals.

**iPad:** 4 cards per row, bigger avatar, numbers 24 pt. Same data.

**Accessibility:** every card is a single button with `aria-label` in both languages, e.g., “المحارب. السيف ٤٥. الدرع ٣١. أفضل طابق ٧” / “Warrior. Sword 45. Shield 31. Best floor 7.” VoiceOver/TalkBack reads the label; RTL mirrors layout for Arabic automatically. Numbers up to 4 digits use tabular digits, no abbreviations (never 1.2K). Color contrast: 4.5:1 minimum.

### 8. Naming

The mode keeps its name «القوة والتحدي» / “Power & Challenge”. Its floors are always called **Challenge Floor** / «طابق التحدي» in player-facing text. The existing 30-floor boss unlock tower is renamed to «برج الأبطال» / “Hero Tower” in all new text, so the two never share the word “tower”/«برج» in this mode.

### 9. Tests, risks, build phases

**Build phases:**

1. **Design freeze:** approve formulas, texts, migration plan (no files changed).
2. **Unit and simulation build:** implement formulas in test harness; run 1,000 simulated runs per floor; validate child pace.
3. **Feature build:** stat derivation, difficulty, picker, leaderboard, migration, pity.
4. **QA:** offline, old-save import, RTL/EN, low-end Android, iPad layouts.
5. **Owner approval:** show recorded gameplay, then release.

**Tests:**

- Formula assertions at floors 1, 5, 10, 20, 30, 50, 100 against the table above.
- Idempotent migration: run twice on old saves, byte-identical result.
- Regression: Adventure rounds and Hero Tower records unchanged; hero looks and boss looks unchanged.
- Accessibility: TalkBack/VoiceOver reads Arabic and English labels correctly.

**Risks:**

- Curve may feel slow for advanced kids or steep for younger ones; mitigate with playtests of 9-year-olds and adjust the `0.16` coefficient by ±0.02.
- Soft cap may make late gear feel weak; show a small “soft” tag next to Sword/Shield above 400.
- Old-save quirks could corrupt; migration is strictly only-additive and never deletes items.
- Performance on old phones: enemy count is hard-capped; only 5 gear stats recomputed on picker open, not every frame.