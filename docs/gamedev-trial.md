# Trial of the gamedev skill

1 January 2027, branch `feature/wahj-gamedev-skill-trial`, from `feature/wahj-workflow-upgrades` (993fa1b).

**These are browser measurements on a laptop** (GTX 970M, headless Chrome, screens of 915×412 and 1180×820). They compare two builds. **They are not tests on a real Galaxy S24 Ultra or iPad**, and nothing here proves 60 fps on those devices.

## In short

- **Faster, same picture.** A frame of the same fight takes 0.7 to 0.8 ms less. The slowest 1% of frames went from 19.1 to 15.7 ms on the phone screen and from 17.9 to 16.0 ms on the iPad screen. The limit for 60 fps is 16.7 ms.
- **Before the changes the slowest 1% was already over that limit**, although the middle frame was well under it. So speed came first, and the preview was added after.
- **A richer look waits behind `?polish=1`.** Without it the game looks and sounds as before. It adds at most 0.3 ms to the middle frame. **Owner: please judge it, by eye and by ear.**

## Changes

Frame times in ms as middle frame / slowest 1%. Every row compares with the build just before it, measured in the same session, so the "before" of a row can differ a little from the "after" of the row above.

| Change | Track | Phone before → after | iPad before → after | Pictures |
| --- | --- | --- | --- | --- |
| **One skeleton for each body.** Every part of a fighter carried its own copy of the same bones. About 75 were worked out and sent to the graphics card in a frame, now 9 | (a) no visual change | 9.3 / 18.2 → 8.7 / 16.4 | 9.4 / 18.6 → 9.1 / 16.9 | [before](../qa-gamedev/0-before/), [after](../qa-gamedev/1-skeleton/) |
| **Fighters outside the picture are not drawn**, and the eyes and status sign of a body are looked for once instead of in every frame. Draw calls 252 → 246, behind the hero 241 → 227 | (a) no visual change | 8.9 / 17.3 → 8.6 / 14.8 | 8.8 / 18.3 → 8.9 / 16.1 | [before](../qa-gamedev/1-skeleton/), [after](../qa-gamedev/2-culling/) |
| **Preview `?polish=1`**: see below | (b) off by default | 8.8 / 16.0 → 9.1 / 15.8 | 8.6 / 15.3 → 8.6 / 15.6 | [off](../qa-gamedev/2-culling/), [on](../qa-gamedev/3-polish/), side by side: [phone](../qa-gamedev/default-beside-polish-phone.jpg), [iPad](../qa-gamedev/default-beside-polish-ipad.jpg) |
| **All together, preview off**, against 993fa1b | | 9.6 / 19.1 → 8.9 / 15.7 | 9.5 / 17.9 → 8.7 / 16.0 | |
| **All together, preview on**, against 993fa1b | | 9.5 / 18.6 → 8.7 / 15.6 | not measured against 993fa1b | |

Full numbers: [`qa-gamedev/bench/`](../qa-gamedev/bench/).

### What the preview holds

| Part | What it does |
| --- | --- |
| Light | The main light is 25% stronger and the even light weaker, so bodies have a lit and a shaded side |
| Edge | The outline light of the fighters is 2.5 times as strong |
| Floor | The tiles are darker, so fighters stand out from the pattern |
| Hits | More embers that fall to the floor. A heavy blow lights its surroundings for a fifth of a second, at most 2.5 times a second, and never with reduced motion |
| Sound | A low body under each hit, and one short, dark echo. The peak in a fight rose from 0.39 to 0.42, and 1.0 would be clipping |

It changes no character design, rule, number, text or button. It adds no shader, drawing pass or file to download besides `assets/polish.js`, which is in the offline list. The effect is restrained: compare the side by side pictures.

The five parts were measured and photographed together, not one by one. They share one switch.

## Proof that the picture did not change

The same fight was drawn twice and compared pixel by pixel ([`pixel-diff.txt`](../qa-gamedev/pixel-diff.txt)).

- Normal view, preview off, against 993fa1b: fewer than 0.02% of the pixels differ, by at most 10 of 255. The original build differs from itself by as much (up to 34 in earlier runs).
- Also compared: behind the hero, through the hero's eyes, and waves 5 and 10. In the view behind the hero the difference goes up to 45. The original build against itself goes up to 47.
- The sphere used for leaving out a fighter has a radius of 3.6. The farthest point of any pose in any clip is 2.5. A test checks every clip.

## Tried and dropped

| Idea | Why not |
| --- | --- |
| Stronger reflections (×1.3 and ×1.55) | They lit the dark ground too and turned it to haze |
| Stronger light from behind (×1.3 to ×1.7) | It grazed the floor and lifted the dark ground. The edge of the fighters does the work instead |
| Floor at 0.58 with a main light of ×1.5 | The two cancelled each other, so nothing was gained |
| Another tone mapping | Not tried. The game already develops each realm with its own exposure, and a change would shift all approved colours |
| Bloom and other passes over the whole picture | Not tried. Each costs pixels on every frame, which a phone can least afford |
| Merging the parts of a fighter into one draw call | Not tried. It would be the next large saving, but it touches every approved hero and boss |

## The tools were corrected too

The 3D library numbers its objects with the same dice the fight rolls. A build that makes fewer objects therefore played **another fight**, and comparing builds was not fair.

- `npm run bench` now gives those numbers their own dice.
- `tests/balance.mjs` failed for the same reason. The cause was proven first: with separate dice the old and the new game code give **identical** results in all 31 seeded fights. The fights in `tests/fixtures/balance-before.json` were then recorded again **on the old game code**. The formulas, prices and rewards in that file did not change, and no balance number changed.
- `qa-gamedev/tools/meter.cjs` measures the same frames of both builds and takes the middle value of several runs, which is steadier than averages. `capture.cjs`, `diff.py` and `pairs.py` make the pictures.

## Tests

- `npm test`: 747 of 747 passed (743 before), plus the ranks check. 4 tests are new, in `tests/frame-cost.mjs`. The three that guard the speed changes failed on the code before them.
- `test:browser`: all 31 suites pass, two at a time. 29 passed the first time. `mobile` (a tap limit) and `unlock-browser` (a 5 pixel text overflow) failed beside another suite and passed when run alone.
- `test:party`: passed

## Not verified

- No Galaxy S24 Ultra, no iPad, no Safari (WebKit). No Android build was made.
- Nobody has **listened** to the preview. Only its peak level was measured.
- Heat and battery over a long session were not measured.
- All times come from one fight (wave 6, up to ten enemies). Boss fights and team fights were not timed.
- The slowest 1% is under 16.7 ms by about 1 ms only. On a slower device it can be over.
- The laptop was on mains power with other programs open.

## Questions for the owner

1. Should the preview become the normal look? All of it, or only some parts?
2. Is the sound better with more weight, or too heavy for children?
