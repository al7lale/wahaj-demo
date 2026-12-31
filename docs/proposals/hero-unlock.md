# فتح الأبطال: اقتراح جديد / Hero unlocks: a new design

**الحالة / Status:** اقتراح فقط، لم يُبنَ شيء. / Proposal only, nothing is built. Sources: `source-codex-unlock.md`, `source-deepseek-unlock.md`.

## الخلاصة بالعربية

- اليوم أبطال كثيرون يقرأون العدّاد نفسه، فطابق البرج رقم 30 يفتح ثلاثة أبطال معًا.
- الاقتراح: اللعب يعطيك **أعلامًا** و**جماجم** و**نجومًا**. كل بطل له ثمن، والفتح **يصرف** الثمن، ثم تجمع من جديد للبطل التالي **بأي ترتيب تريده**.
- كل بطل له مهمة مختلفة مقترحة، ويمكن جمع الرمز نفسه من أكثر من طريق.
- كل بطل مفتوح في الحفظ القديم **يبقى مفتوحًا**، والتقدّم الناقص يتحول إلى رصيد بداية.
- لا يُصرف شيء بمجرد اللمس: توجد نافذة تأكيد تقول كم سيبقى معك.
- كل شيء مجاني، ومن اللعب فقط.

## The problem today

| Counter | Heroes that read it (assets/menu.js, `unlocks`) | What happens |
|---|---|---|
| Highest tower floor | Tide Dancer 5, Eclipse Falcon 10, Madar 30 | One climb to floor 30 opens all three |
| Best solo round | Dragon Pirate 10, Dark Knight 15 | Round 15 opens both |
| Finished chapters | Mirror Weaver 2, Tayf 3, Root Warden 4 | One story opens all three |

Nothing is spent, so there is no choice to make. Wameed (4 memories), Archer (7 gift days, or 150 gold) and Gunner (the forge) stand alone.

## Recommended design

Three tokens. Codex proposed three, DeepSeek six. Three fit on one line of a phone screen and a child can remember them.

| Token | Earned by |
|---|---|
| 🚩 أعلام / Flags | A beaten tower boss 1, a finished bonus hunt 2, a won team battle 2 |
| 💀 جماجم / Skulls | A won solo round 1, a beaten solo boss 3, two perfect dodges in one won battle 1, a finished forge chapter 4 |
| ⭐ نجوم / Stars | A finished story chapter 3, a found memory 3 (once each), an opened chest 1, three skills in one won battle 1, today's gift 1 |

| البطل / Hero | المهمة المقترحة / Suggested task | Price |
|---|---|---:|
| راقصة المدّ / Tide Dancer | اهزم زعيمًا في البرج / Beat a tower boss | 🚩 5 |
| صقر الكسوف / Eclipse Falcon | أكمل صيدًا إضافيًا / Finish a bonus hunt | 🚩 10 |
| مدار / Madar | فز بمعركة مع فريق / Win a team battle | 🚩 20 |
| قرصان التنين / Dragon Pirate | اهزم زعيمًا وحدك / Beat a boss in solo play | 💀 10 |
| رامي البازوكا / Gunner | أنهِ فصلًا في المسبك / Finish a forge chapter | 💀 12 |
| فارس الظلام / Dark Knight | تفادَ بإتقان مرتين / Dodge perfectly twice | 💀 15 |
| ناسج المرايا / Mirror Weaver | أنهِ فصلًا من القصة / Finish a story chapter | ⭐ 6 |
| رامي السهام / Archer | خذ هدية اليوم / Take today's gift | ⭐ 7 |
| طيف / Tayf | افتح الصناديق / Open chests | ⭐ 9 |
| حارسة الجذور / Root Warden | استخدم مهارتك ثلاث مرات / Use your skill three times | ⭐ 12 |
| وميض / Wameed | اكتشف ذكرى مخفية / Find a hidden memory | ⭐ 12 |

Codex suggested 30 flags for Madar. I propose 20: with 30 it would cost as much as all other flag heroes twice over. The prices and Codex's time targets (10 to 60 minutes for each hero) are **estimates** and need a play test with children.

- The gold prices of Archer (150) and Dark Knight (350) stay. Gold spends no tokens.
- Milestones are never spent: highest tower floor, best round, chapters, memories, achievements.
- A missed gift day loses nothing. No timers and no real money.
- Rewards count only for a finished battle, once each, so leaving and restarting gives nothing.

## On the screen

1. The hero window shows three small counters. A closed hero shows its price and what you have: 🚩 3/5.
2. A tap on a closed hero shows its task, other ways to earn the token and the button «العب الآن / Play now». The tap spends nothing.
3. With enough tokens the button is «افتح البطل / Unlock hero». It asks first: «ستصرف ٥ أعلام، ويبقى معك ٥» / "This uses 5 flags. You keep 5."
4. When the same tokens could open somebody else: «الأعلام نفسها تفتح صقر الكسوف أيضًا. اختر واحدًا!» / "The same flags could open Eclipse Falcon too. Pick one!"
5. Then a short celebration and «العب به الآن / Play now».

## Old saves

- Stays inside the present save (`state.wallet`), and the save version stays 1. Codex wanted a second storage key. One record is safer, because the hero, the gold and the tokens are then written together or not at all, and the spare copy of the save covers them too.
- First start, once only: work out the open heroes with the rules of today and keep every one of them for good. Then credit progress towards heroes that are still closed: 1 flag for each tower floor, 1 skull for each solo round, 3 stars for each chapter and memory, 1 star for each gift day up to 7.
- Example: a save at floor 7 keeps Tide Dancer and starts with 7 flags towards Eclipse Falcon.
- After that the automatic unlocks in `parse()` stop for saves with a wallet. `spent` can never be more than `earned`.
- If a child goes back to an older version of the app, all heroes stay open. That older version may still open heroes by its old rules. Those stay open as well.
- A failed save spends nothing and says so.

## Tests before release

A fresh save, a full save, floor 7, 10 flags with Falcon first and with Tide first, double tap, two open tabs, storage full, reload during migration, migration twice, gold purchase, forge already won, both languages.

## Second choice

One token, «شرارات / Sparks», for all heroes. It is the easiest to explain, and both reviewers put it second: children would repeat the quickest activity and skip the rest of the game.

## Questions for approval

1. Three tokens, or one?
2. Are the prices right, above all Madar 20?
3. Do Archer and Dark Knight keep their gold prices?
