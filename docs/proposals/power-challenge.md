# القوة والتحدي: سيف ودرع وطوابق لا تنتهي / Power & Challenge: sword, shield and endless floors

**الحالة / Status:** اقتراح فقط، لم يُبنَ شيء. / Proposal only, nothing is built. Mockup: `power-picker-mockup.html`. Sources: `source-codex-power.md`, `source-deepseek-power.md`.

## الخلاصة بالعربية

- لكل بطل **سيف** (هجوم) و**درع** (دفاع) و**أعلى طابق**، تبدأ كلها من صفر ولا يتشاركها الأبطال.
- الصناديق والعتاد ترفع السيف والدرع، وكل طابق جديد يفوز به البطل يزيده نقطتين في كل منهما.
- الطوابق لا تنتهي، وكل طابق أصعب من الذي قبله. حُسب ذلك حتى الطابق 10,000.
- مكان كل بطل يُحفظ في **كل طابق**، فلا عودة صامتة إلى الجولة 1 بعد اليوم.
- لوحة الصدارة تسجل أعلى طابق وصل إليه أقوى أبطالك.
- العتاد والذهب والسجلات القديمة تبقى كما هي.

## What the code does today (audit)

| Place | Finding |
|---|---|
| `assets/rounds.js:35-39` `entry()` | `Math.min(n, checkpoint)` lowers the chosen round **without telling the player**. An earlier fix made it stop at the hero's own checkpoint instead of round 1, but checkpoints exist only at 1, 11, 21 and 31 (`gear.js:67`). A hero who leaves in round 9 starts at round 1 again. Choosing round 21 and then a hero without that checkpoint also starts at that hero's lower one, with no message. In rooms the same change is announced (`rooms.js:206`). |
| `assets/gear.js:67` | The checkpoint never goes above 31. A hero at round 60 starts again at 31. |
| `assets/gear.js:188-201` | Gear is already kept for each hero. The single power number starts at 100, so a hero with nothing shows 100, not 0. |
| Gold, dust and keys | Shared by all heroes. So are `soloBest`, `teamBest` and `onlineBest`. |
| `assets/gear.js:155` | A skip raises `highest` by 4, so `highest` is not always a floor that was won. |
| `assets/rounds.js:28-32, 49` | Difficulty nearly stops growing: `climb` is constant after round 65 and `extra` is capped at 2, reached around round 112. |
| `assets/podium.js:13`, `assets/home-board.js:19` | Two boards that measure different things. The one on the home screen mixes endless adventure with Power rounds. |
| Names | «الطابق / Floor» already belongs to the 30 floors of the separate Boss Tower, which also opens heroes. |

## Recommended design

### Sword and shield

For each worn piece `V = [3, 5, 7, 9, 11, 14][rank] × (1 + 0.06 × level)`, the values of today.

| Piece | ⚔ Sword | 🛡 Shield |
|---|---:|---:|
| Weapon, gloves | 2V each | |
| Crown, armour | | 2V each |
| Boots | V | V |

Attack attributes and set bonuses add to the sword, defence attributes to the shield. Each floor a hero clears for the first time adds **+2 and +2 for good**. A hero with nothing shows 0 / 0 / 0.

In battle one rule serves both: `M(points) = √(1 + points / 50)`. Damage dealt is multiplied by `M(sword)`, damage taken is divided by `M(shield)`. At 50 points a hero hits 41% harder, at 150 twice as hard. Every point helps, and no point breaks the game. This replaces the hidden penalty for weak gear in this mode. Speed, cooldown and health bonuses keep their present limits. Bots get 85% of the suggested strength.

### Difficulty

I checked both proposals with numbers:

- **DeepSeek:** at its own suggested strength, one hit on floor 100 costs about 213 health. The Warrior has 132. Its suggested 2,558 points are also above its own maximum of about 1,775.
- **Codex:** fair, but it flattens out. A hero without gear would find floor 100 *easier* than floor 50.

So this is Codex's formula with a steady part added, and a smooth suggestion instead of a sudden stop. With `x = floor − 1`, `q = x / (x + 40)`:

- Suggested sword and shield `R = 2x + 80x / (x + 30)`
- Enemy life `100 × M(R) × (1 + 0.24q + 0.003x)`, enemy hit `20 × M(R) × (1 + 0.18q + 0.0022x)`
- Speed `1 + 0.25q`, so never above 1.25. A main boss has 10 times the life, a small boss 5 times.

| Floor | Suggested ⚔/🛡 | Enemy life | Enemy hit | At suggested strength: blows for one enemy | Health lost to one hit |
|---:|---:|---:|---:|---:|---:|
| 1 | 0 | 100 | 20 | 1.00 | 20.0 |
| 5 | 17 | 120 | 24 | 1.03 | 20.5 |
| 10 | 36 | 141 | 28 | 1.07 | 21.1 |
| 20 | 69 | 175 | 34 | 1.13 | 22.0 |
| 30 | 97 | 204 | 39 | 1.19 | 22.8 |
| 50 | 148 | 254 | 48 | 1.28 | 24.1 |
| 100 | 259 | 365 | 67 | 1.47 | 26.9 |
| 200 | 468 | 578 | 102 | 1.80 | 31.8 |

`power-curve-check.py` confirms that each floor up to 10,000 is harder than the one before, with the suggested strength, with the best gear of today and with no gear at all. This is arithmetic, not play. The feel needs a play test.

At most 6 enemies at once (4 on weak phones), 14 for each floor. A main boss every 10 floors, a small one on 25, 35, 45 and so on.

### Chests, and help for a stuck child

- The first win on a floor gives that hero one chest, bound to the hero. Repeats give coins and dust.
- After two losses in a row on the same floor: one free upgrade of the weaker side. With everything at its highest, 15% help until that floor is won.
- A full bag keeps the chest closed and safe.

### Start and continue (fixes the silent restart)

- Every floor is saved for every hero, at the start of the floor and again after the win.
- The button always shows hero and floor: «تابع من الطابق ٩ / Continue from floor 9». Changing the hero changes the number at once.
- If a chosen floor is not open: «لم يصل هذا البطل إلى الطابق ٢١ بعد» / "This hero hasn't reached floor 21 yet", with two buttons: the hero's own floor, or another hero. The game never picks another floor by itself.

### Leaderboard

One row for each player: the hero who came furthest, with picture, sword, shield and highest floor. The record counts the floor **reached**. Ties: highest floor won, then highest floor won alone. Endless adventure gets its own list, so the two no longer mix. Computer players stay marked.

### Old saves

- New fields are added beside the old ones in each hero's gear, and the save version stays 1. Codex suggested version 2, but older versions of the app refuse a higher number, and a child who goes back would be locked out of the save.
- Best floor = the highest of the hero's own records and checkpoint. Floors credited as won = own wins, or checkpoint minus 1. Floors that were only skipped give access but no strength.
- No item, coin, chest, skip or record is removed. Chests of old floors are not given twice. The change is worked out on a copy and written once, with the spare copy as a safety net.
- Shared old records that belong to no hero are shown as «رقم سابق / Earlier best».

## Order of work after approval

1. Save fields, sword and shield numbers, tests for all 18 heroes.
2. Continue on every floor, with the messages above.
3. Battle rule and difficulty, simulation, play test.
4. Picker, chests, help rule, leaderboard, both languages, phone and iPad.

## Questions for approval

1. Word for the levels: **طابق / Floor**, as in your request, or «جولة / Round» as today? With «طابق» the Boss Tower should always be called «برج الزعماء» so the two do not mix.
2. +2 / +2 for each new floor: agreed?
3. Is the mockup right: sword, shield and tower on each hero card?
4. May the silent restart be fixed first, before the rest of the design?
