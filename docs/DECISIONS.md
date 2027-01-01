# Decision log

What was decided, when, why, and what was turned down. Newest first inside each part. Read this before proposing a change, and add a line when the owner decides something.

**How to read it.** A date is the day of the commit or document that shows the decision; the decision itself may be older. The hash or file is the evidence. **Uncertain** marks a date, reason or status that the repository does not prove. Reasons are quoted from commits and documents. Where none was written down, the table says so.

## Standing rules

| Date | Decision | Reason | Evidence |
| --- | --- | --- | --- |
| 25 Dec 2026 | Version 1 is **free**. Only gold and rewards earned by playing. No purchases, billing code or adverts. | Owner's rule. Reason not written down. | `CLAUDE.md` rule 2 (12a9f1f); `README.md` |
| 25 Dec 2026 | The game works **offline**. Rooms and online play are extras. | Owner's rule. Reason not written down. | `CLAUDE.md`; `sw.js` keeps every file |
| 28 Dec 2026 | The Android app asks for **zero permissions**. | Stated in the privacy policy. The first day of this rule is **uncertain**. | 19e3f66; `android/src/main/AndroidManifest.xml` has none |
| 25 Dec 2026 | Target **60 fps on Galaxy S24 Ultra**, and the game **must work on iPad**. Quality lowers itself, never below 0.75. | Owner's rule. **Not proven on the devices**: every number so far comes from a PC. | `CLAUDE.md` rule 4; `KNOWN_ISSUES.md` |
| Uncertain; applied by 30 Dec 2026 | **Kid first**: big buttons, short words, one clear choice at a time, a warning before anything is lost or spent. | The players are children. Named as a hard rule in the owner's task notes of 31 Dec. | f06e256, 348060f, 73576eb |
| 30 Dec 2026 | **No email address inside the game.** Player feedback goes through Google Play. | The commit speaks of friendly words for children. A fuller reason was not written down. | 5e880a6. See "Open points" 1 |
| 25 Dec 2026 | Full 3D. Vanilla JavaScript modules and Three.js, no bundler. No rewrite to Vite, TypeScript, React, Capacitor or another engine. | Keep what works. A longer reason was not written down. | `CLAUDE.md` (12a9f1f) |
| 25 Dec 2026 | The visible name is **وهج / Wahj**, without a number. | Owner's rule. Reason not written down. | `CLAUDE.md` rule 1 |
| 25 Dec 2026 | No outside game is named anywhere as a reference. | Wahj is described in its own terms. | `CLAUDE.md` rule 3 |
| 25 Dec 2026 | Every text for players exists in Arabic (right to left) and English. | The game is bilingual. | `CLAUDE.md` rule 5 |
| 25 Dec 2026 | No paid art, model or audio services and no keys. | Reason not written down. | `CLAUDE.md`, skills section |
| 28 Dec 2026 | The owner alone approves merges and releases. Google Play goes to internal testing first. | Nothing goes public without a play test and a clear yes. | `SUPERVISION.md` (91e9799) |
| 24 to 31 Dec 2026 | Old saves are never dropped. New fields are added beside old ones. | A child must not lose progress. | cd9e0c0, 3f4c141; `docs/proposals/hero-unlock.md` |

## Power & Challenge and upgrades

| Date | Decision | Reason | Evidence |
| --- | --- | --- | --- |
| 31 Dec 2026 | Only the **hero's Sword and Shield** make a hero stronger there. | One upgrade system for each mode, so a child always knows what to improve. | 8b0a15a, befb79f |
| 31 Dec 2026 | All **account upgrades are disabled** there: shop weapons and relics, skill speed, the upgrade tree, hero training. Looks stay. | The floor curve was calculated without them. Upgraded players found floors easier. | befb79f; `qa-approved/claude-review.md`, open point 3 |
| 31 Dec 2026 | **Potions are allowed in solo.** | Approved by the owner with the line "and potions help you". A reason was not written down. | befb79f, 6feab6d |
| 31 Dec 2026 | The account upgrades are called **ترقيات كل الأبطال / All-Hero Upgrades**, and the shop says where they rest. | So nobody buys something for the wrong mode. | ac143f1 |
| 31 Dec 2026 | Each hero has an own sword, shield and floor. Floors never end, and each is harder than the last. | One power number of 100 told a new player nothing, and difficulty stopped growing around round 112. | `docs/proposals/power-challenge.md`; 4f2175b |
| 31 Dec 2026 | Every floor is saved. A floor that is not open asks the player instead of starting lower. | The old mode lowered the round silently. | `docs/proposals/power-challenge.md`; 3f4c141 |
| 31 Dec 2026 | At most six enemies at once, four on weak phones. | Speed on weak phones. | 4749263 |

## Heroes, looks, sound and play

| Date | Decision | Reason | Evidence |
| --- | --- | --- | --- |
| 31 Dec 2026 | Closed heroes cost flags, skulls or stars, and the player picks the order. | Before, one climb opened three heroes, so there was no choice to make. | `docs/proposals/hero-unlock.md`; 73576eb |
| 31 Dec 2026 | Opening a hero asks first and says what stays. | Nothing is spent by one tap. | 73576eb |
| 30 and 31 Dec 2026 | The new looks (batch 1 and style sets) stay **preview only**. | They wait for approval. | e6c96ee, 6a69d32; `SHIP_COSMETICS_BATCH1`, `SHIP_STYLE_SETS` are false |
| 30 Dec 2026 | One voice at a time, and quiet results. | Voices were heard on top of each other. | 59fe38a, d0788ed |
| 30 Dec 2026 | Floors 39% wider, with attacks and camera measured as before. | Reason not written in the commit. | 7f428e5 |
| 30 Dec 2026 | "Resume" means the saved run only, with a warning before it is lost. | Clearer for children. | 348060f |
| 28 and 29 Dec 2026 | Heroes and bosses are drawn by code and follow their portraits. Approved looks are not changed. | The 3D figure should match its picture. | 21dee37 to 4f570aa; `SUPERVISION.md` |

## Turned down

| Date | Idea | Why not | Evidence |
| --- | --- | --- | --- |
| 31 Dec 2026 | **Merge the account upgrades and the hero's Sword and Shield into one system.** | The owner chose one upgrade system for each mode after testing. The full text of the merged option is not in the repository, so its details are **uncertain**. | The owner's task for 8b0a15a |
| 31 Dec 2026 | Save version 2 for the new floors. | An older app would refuse the save, and a child who goes back would be locked out. | `docs/proposals/power-challenge.md` |
| 31 Dec 2026 | A second storage key for the hero tokens. | One record is written together or not at all. | `docs/proposals/hero-unlock.md` |
| 31 Dec 2026 | Six tokens, or one token for all heroes. | Six are hard to remember. With one, children would repeat the quickest activity. | `docs/proposals/hero-unlock.md` |
| 31 Dec 2026 | Two other difficulty curves for the floors. | One hit on floor 100 took more health than a hero has. The other made floor 100 easier than floor 50. | `docs/proposals/power-challenge.md` |
| 29 Dec 2026 | A later refinement of Tide Dancer. | Rejected by the owner. Reason not written down. | `SUPERVISION.md`, batch 3 |
| 29 Dec 2026 | New looks for Gale and Rime in the first boss batch. | The originals were restored. Reason not written down. | 66450c3 |

## How we work

| Date | Decision | Reason | Evidence |
| --- | --- | --- | --- |
| 1 Jan 2027 | Balance numbers live in `assets/balance.js`. | They were spread over 26 files. One place makes a change easy to see and test. | a911b69 |
| 1 Jan 2027 | "Done" needs evidence: a test that failed before, a picture, or numbers before and after. | Owner-approved. | `CLAUDE.md` |
| 1 Jan 2027 | Speed is compared with one fixed scene (`npm run bench`). | Two builds can be compared fairly. | `docs/WORKFLOW.md` |
| 1 Jan 2027 | A richer look and sound is shown behind `?polish=1` first. It is off by default. | Waiting for the owner. **Not decided.** | `docs/gamedev-trial.md` |
| 1 Jan 2027 | Free animation packs are shown on a side page first. | Waiting for the owner. **Not decided.** | `docs/ANIMATION_PREVIEW.md` |

## Open points

1. **Mail in the feedback window.** The game shows no address. The button that opens the player's mail app still carries one inside its link, and the privacy policy page shows one. A review on 30 December accepted the link ("the requirement allows the address as the internal mailto recipient"). If "no email address inside the game" covers this link too, the button needs a change. It was not changed here.
2. **Real devices.** No speed has been measured on a Galaxy S24 Ultra or an iPad.
3. **Prices of closed heroes** are estimates until children have played (`docs/proposals/hero-unlock.md`).
4. **Hosting for online rooms** has no decision (`NOTES_AND_PLAN.md`, task 5).
