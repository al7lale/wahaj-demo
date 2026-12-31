# وهج | Wahj — Power & Challenge redesign
**القوة والتحدي | Proposal for owner approval**

The central idea is simple. **Every hero has their own strength, equipment and journey.** A child can immediately see how strong a hero is, where they stopped and what they can try next.

All 18 heroes keep their approved appearances and abilities. Everything remains free and playable offline.

## 1. Sword and shield

Every new hero begins with **⚔ 0 · 🛡 0 · 🏰 0**. The third number is their highest Challenge floor reached.

### How equipment contributes

Keep existing items, ranks, sets and levels. Calculate each worn item's value using today's formula.

`V = [3, 5, 7, 9, 11, 14][rank] × (1 + 0.06 × level)`

| Equipment | ⚔ Sword | 🛡 Shield |
|---|---:|---:|
| Crown | — | 2V |
| Armour | — | 2V |
| Gloves | 2V | — |
| Boots | V | V |
| Weapon | 2V | — |

Introduce **hero-specific strengthening** earned from Challenge chests. Each new floor cleared permanently adds two points to each side while that hero wears equipment. This continues beyond maximum gear rank.

Let `C` be the hero's highest credited clear and `T = 2C`.

- **Sword** = round(sum of sword contributions + attack bonuses + T).
- **Shield** = round(sum of shield contributions + defence and reduction bonuses + T).

Bonuses use existing weighted secondary attribute values and set bonuses, before percentage caps. Exclude main attributes already counted in the table. With nothing equipped, both numbers are zero. Strengthening stays saved when equipment changes.

Example — a hero with a rank-2 level-5 weapon, rank-0 boots and four cleared floors, ignoring secondary bonuses, has sword `round(18.2 + 3 + 8) = 29` and shield `3 + 8 = 11`.

### In battle

Use a diminishing-returns multiplier:

`M(p) = √(1 + p / 50)`

- Damage dealt = base damage × `M(sword)`.
- Damage taken = incoming damage ÷ `M(shield)`.

At 50 points, attack increases 41% or incoming damage falls 29%. At 150 points, attack doubles or incoming damage halves. Every additional point helps, with progressively smaller gains.

Remove the existing mixed power penalty, separate armour guard and duplicate attack, defence and reduction multipliers in this mode.

Keep health, movement speed, cooldown, critical chance and dodge recovery at their existing caps of 32%, 18%, 20%, 15% and 24%. Preserve their existing set effects.

### Worked battle examples

A reference hero equipped exactly at the recommended ratings, using a normal attack worth 100 base damage and receiving the enemy hit from section 2.

| Floor | ⚔ | 🛡 | Damage dealt | Damage taken |
|---:|---:|---:|---:|---:|
| 1 | 0 | 0 | 100.0 | 20.0 |
| 5 | 16 | 16 | 114.9 | 20.3 |
| 10 | 36 | 36 | 131.1 | 20.7 |
| 20 | 76 | 76 | 158.7 | 21.2 |
| 30 | 116 | 116 | 182.2 | 21.5 |
| 50 | 168 | 168 | 208.8 | 22.0 |
| 100 | 268 | 268 | 252.2 | 22.6 |

**Bots** receive temporary ratings equal to 85% of the floor recommendation, rounded down. Each ally adds 55% enemy life and 65% boss life. Enemy damage stays unchanged. Allow three allies maximum. Bots never consume equipment, gain permanent strength or earn personal records.

## 2. Endless difficulty

Keep Bronze, Silver, Gold and Eclipse as visual milestones. Remove sudden statistical jumps between them.

For floor `n`, define:

- `x = n − 1`
- `q = x / (x + 40)`
- Recommended sword and shield `R = 2x + min(2x, 70)`
- Enemy life `L = 100 × M(R) × (1 + 0.24q)`
- Enemy damage `D = 20 × M(R) × (1 + 0.18q)`
- Movement speed `= 1 + 0.25q`, capped at 1.25×.
- Main boss life `= 10L`. Mini-boss life `= 5L`.

Life and damage grow indefinitely. A properly equipped hero keeps pace, while enemies gradually become more demanding. Recommendations never block entry.

| Floor | Enemy HP | Hit | Speed | Boss HP | ⚔ / 🛡 | Clear time |
|---:|---:|---:|---:|---:|---:|---:|
| 1 | 100 | 20.0 | 1.00× | — | 0 / 0 | 1:55 |
| 5 | 117 | 23.4 | 1.02× | — | 16 / 16 | 1:57 |
| 10 | 137 | 27.1 | 1.05× | 1,369 | 36 / 36 | 1:59 |
| 20 | 171 | 33.6 | 1.08× | 1,710 | 76 / 76 | 2:03 |
| 30 | 201 | 39.2 | 1.11× | 2,006 | 116 / 116 | 2:05 |
| 50 | 236 | 45.9 | 1.14× | 2,364 | 168 / 168 | 2:08 |
| 100 | 295 | 56.9 | 1.18× | 2,953 | 268 / 268 | 2:12 |

**Encounter budget:** 14 ordinary enemies per floor. Every tenth floor replaces ten with one main boss. Floors 25, 35, 45 and onward replace five with a mini-boss.

Cap simultaneous enemies at six, including bosses, and four on low-end Android. Spawn replacements in waves. Cap simultaneous attackers at three and hostile projectiles at 24. Preserve readable attack warnings.

Times are mathematical estimates assuming 14 effective base damage per second, recommended equipment and 15 seconds of movement between encounters. Actual child playtests must validate them.

## 3. Chests and progression

Target one new floor every **2–4 minutes**, including rewards and occasional retries.

- Every first clear awards one free hero-bound chest and the permanent +2/+2 strengthening.
- Floors 1–30 cycle through boots, gloves, armour, weapon and crown. Each five-floor cycle raises guaranteed rank from 0 through 5.
- From floor 31, each first-clear chest offers a free level upgrade for a chosen worn item, up to level 10. At maximum level, grant bonus dust alongside permanent strengthening.
- Every tenth floor retains the existing milestone choices and bonus chest.
- Replays give ordinary coins and dust. They cannot duplicate first-clear strengthening.

**Pity rule:** After two consecutive defeats on the same floor, grant one free upgrade to the weaker side. If equipment is already maximised, grant a temporary 15% damage and protection boost until that floor is cleared. No stacking, payment or waiting.

Keep existing shared currencies. New strengthening, guaranteed rewards and pity counters belong exclusively to the selected hero. A full bag keeps rewards sealed until space is available.

| العربية | English |
|---|---|
| صندوق بطلك | Your hero’s chest |
| زادت قوتك! | You got stronger! |
| ارتدِ الأفضل | Equip best |
| هدية تساعدك على الفوز! | A gift to help you win! |
| حقيبتك ممتلئة. صندوقك محفوظ. | Bag full. Your chest is safe. |

## 4. Starting and continuing

**Save every floor for every hero.** Save the current floor before combat and unlock the next immediately upon victory.

- New hero starts at 1.
- Leaving or losing on 9 offers 9 next time.
- Winning 47 offers 48 next time.
- Earlier unlocked floors remain selectable.
- Changing heroes refreshes the available starting floors immediately.
- Never silently substitute a different floor.

| العربية | English |
|---|---|
| ابدأ الجولة ١ | Start round 1 |
| تابع من الجولة ٩ | Continue from round 9 |
| اختر جولة | Choose a round |
| لم يصل هذا البطل إلى الجولة ٢١ بعد. | This hero hasn’t reached round 21 yet. |
| ابدأ من الجولة ٥ | Start from round 5 |
| اختر بطلًا آخر | Choose another hero |
| حفظنا مكانك! | Your place is saved! |
| تعذّر الحفظ. حاول مرة أخرى. | Couldn’t save. Try again. |

Show the actual hero and starting number on the final play button. A failed save must never display a success message.

## 5. Leaderboard

The player's headline record is the **highest Challenge floor reached by any of their heroes**.

The strongest hero is determined by achievement. Changing equipment cannot erase or reduce their record.

Record a reached floor when combat begins. Keep completed floors separately for rewards and tie-breaks.

Rank heroes by:

1. Highest floor reached.
2. Highest floor completed.
3. Highest solo floor completed.
4. Fixed hero roster order for an exact tie.

Keep solo and team filters. Offline boards show the player's heroes and clearly marked computer opponents. Online remains disabled.

Separate the home leaderboard into **القوة والتحدي / Power & Challenge** and **المغامرة بلا نهاية / Endless Adventure**. Each reads only its own records. Preserve old account-wide records without an identifiable hero in a separate **رقم سابق / Previous best** row.

## 6. Safe migration

Introduce save version 2, with additive per-hero Challenge fields.

| New field | Initial value from existing save |
|---|---|
| Best reached | Maximum of highest, solo, team and valid unlocked checkpoint |
| Credited clear | Maximum of solo, team and checkpoint minus one |
| Continue floor | Maximum of 1, highest, checkpoint and credited clear + 1 |
| Pity counter | 0 |

An empty hero remains at best 0. Ignore the default checkpoint of 1 when calculating best reached.

Preserve all items, IDs, equipment, sealed boxes, reserves, picks, currencies, skips, checkpoints and historical records. Existing `highest` can include skips, so retain access without awarding unearned clear rewards.

Recalculate ratings from equipment. Grant existing heroes strengthening from credited clears once. Never replay chest rewards during migration.

Validate a migrated copy before committing, retain an untouched legacy backup and use a migration marker to prevent duplicate grants. Older builds already reject newer save versions. Keep that protection and prevent writes from outdated sessions.

## 7. Hero picker

Use the approved portrait, hero name and three equally prominent statistics.

**English — LTR**

```text
┌──────────────────────────┐
│      [Hero portrait]     │
│         Warrior          │
│  ⚔ 1248   🛡 1056   🏰 87 │
│    Continue round 88     │
└──────────────────────────┘
```

**العربية — RTL**

```text
┌──────────────────────────┐
│       [صورة البطل]       │
│          المحارب         │
│  🏰 ٨٧   🛡 ١٠٥٦   ⚔ ١٢٤٨ │
│       تابع الجولة ٨٨     │
└──────────────────────────┘
```

Phone landscape uses three visible cards with horizontal scrolling, falling back to two on narrow screens. iPad uses five columns and scrollable rows.

Use 48-pixel minimum touch targets, 16-pixel minimum statistics, tabular numerals and isolated number direction. Reserve space for four digits. Beyond 9,999, widen the selected statistics panel and retain the full number.

| Accessible label | English |
|---|---|
| السيف، قوة الهجوم | Sword, attack |
| الدرع، قوة الدفاع | Shield, defence |
| أعلى جولة وصلت إليها | Highest round reached |
| القوة المقترحة | Suggested strength |
| لاعب آلي | Computer player |

Announce the hero name, each statistic and its value. Never rely on colour alone.

## 8. Naming

| Purpose | العربية | English |
|---|---|---|
| Mode | القوة والتحدي | Power & Challenge |
| Endless progression | جولات التحدي | Challenge Rounds |
| Personal record | أعلى جولة | Best Round |
| Separate boss mode | برج الزعماء | Boss Tower |
| Boss tower progression | الطابق | Floor |

Use the requested tower icon for Challenge records with a small flag. Reserve numbered tower floors and hero unlocks for the existing 30-floor Boss Tower. Leave `state.peak` untouched.

## 9. Approval and build phases

| Phase | Work and acceptance |
|---|---|
| 1 | Save migration, rating calculations and hero isolation. Verify all 18 heroes and repeated migrations. |
| 2 | Battle scaling, bot balance and rewards. Simulate floors 1–10,000 and check continued growth. |
| 3 | Picker, bilingual messages, resume flow and separate leaderboards. |
| 4 | Offline Android, web and iPad testing, followed by supervised child playtests. |

**Critical tests:** hero switching at round 21, quitting at 9 and 147, full inventories, duplicate reward attempts, interrupted writes, corrupted primary saves, old backups, four-digit RTL values and equipment removal.

**Main risks:** early equipment advantages, excessive boss duration, bot-assisted difficulty and mobile performance. Tune against actual playtests, targeting a median first-clear time of 2–4 minutes and stable 30 FPS on supported low-end phones.

---

**Approval recommendation:** Adopt the per-hero sword, shield and best-round system, guaranteed chest progression and every-round saving together. The numerical balance is a proposed starting point pending playtesting.

**Proposal only. No files changed, no build created.**