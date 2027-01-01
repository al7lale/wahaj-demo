# Free animation packs: a side preview

**Status: waiting for the owner. Nothing here is in the game.** Tried on 1 January 2027.

## للمالك، باختصار

- جرّبنا مكتبتين مجانيتين من الحركات على أبطالنا: KayKit وQuaternius. رخصتهما CC0، أي مجانية للاستعمال التجاري ومن دون ذكر المصدر.
- **التوصية: KayKit.** هيكل أبطالنا هو هيكلها نفسه، فتعمل حركاتها مباشرة. وفيها ما ينقصنا: رمي القوس، والاحتفال، والقفزة بالسيف، والتفادي إلى الجانبين.
- **Quaternius** حركاتها أقرب إلى الناس الكبار، وتحتاج إلى تحويل، فتبدو الانحناءات كبيرة على أبطال رؤوسهم كبيرة.
- لن يتغير شيء في اللعبة قبل موافقتك.

## What was compared

| | KayKit Character Animations 1.1 | Quaternius Universal Animation Library, Standard |
| --- | --- | --- |
| Page | https://kaylousberg.itch.io/kaykit-character-animations | https://quaternius.itch.io/universal-animation-library |
| Licence on the page | CC0 1.0 | CC0 1.0 |
| Licence file inside the download | `License.txt`: "Creative Commons Zero, CC0" | `License.txt`: "CC0 1.0 Universal" |
| Download | 14,858,957 bytes | 15,904,933 bytes |
| SHA-256 | `65882f31f905ad2e953819648a59287cdeab8f623908d5ef701971d3758be20f` | `cc73fc4e495b82958207316596317a3f40b9fa38065bde1027937452da537724` |
| Used here | 6 files `Rig_Medium_*.glb`, 5.1 MB | `UAL1_Standard.glb`, 7.6 MB |
| Moves | 95 clips in the six files, counting still poses. The pack has more, for tools and skeletons | 43 in the free version |
| Skeleton | 23 bones with **the same names and rest pose as ours** | 65 bones, another skeleton |
| Fits our heroes | At once, no conversion | Only after conversion, which this page does live |

A third download, KayKit Adventurers 1.0 (https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0, 6,141,833 bytes, SHA-256 `e19176d799036452bc783c00dd1036e158c66c5a43b7285ccbfea3466d6f57bf`, `LICENSE.txt`: CC0), was used to check where our present moves come from.

**Finding:** all 13 clips in `models/knight.glb` match clips of that pack: same names, and every rotation key we compared is equal. So the moves of today are KayKit moves under CC0. This was not written down before. The check covers the clips only, not the meshes, weapons or textures.

## Pictures

| | |
| --- | --- |
| Sword blow | ![Sword blow](../evidence/anim-preview/1-sword-blow.jpg) |
| Run | ![Run](../evidence/anim-preview/2-run.jpg) |
| Bow: today the archer uses the spell move | ![Bow](../evidence/anim-preview/4-bow.jpg) |

## What I saw

- **KayKit** keeps the short, bouncy look of our heroes. Worth taking first: `Ranged_Bow_Draw` and `Ranged_Bow_Release` (Archer has no bow move today), `Cheering` (our 13 clips have no cheer), `Melee_1H_Attack_Jump_Chop`, `Dodge_Left` and `Dodge_Right`.
- **Quaternius** moves are smooth and weighty, but made for tall adults. On a big-headed hero the sword blow bends almost to the floor and the roll hides the hero. The free version has one sword blow and no bow. In five sampled poses the converted body and arms point almost exactly as in the source (legs up to about 8 degrees off), so the lean belongs to the move.
- **Size, if approved:** one KayKit clip is about 7 to 29 KB before trimming. The six moves above come to about 93 KB. The packs themselves would never ship.
- **Limits of this preview:** it shows the three base bodies, not the finished costumes of the 18 heroes, and the raw clips. The game also softens its walk and run. Phone speed was not measured.
- **If approved:** a blow must still land at the same moment, so each new clip has to be fitted to the present timing. That is a separate task with its own tests.

## Run it

1. Download the two packs from their pages (free, "No thanks, just take me to the downloads").
2. Put the files here, outside the repository:

```
Wahaj_AnimPacks/kaykit-animations/files/Rig_Medium_*.glb
Wahaj_AnimPacks/quaternius-ual/files/UAL1_Standard.glb
```

3. The folder sits beside the repository. For another place, set `WAHJ_ANIM_PACKS`.
4. `node tools/anim-preview.cjs`, then open the address it prints. `--shots <folder>` saves the pictures instead.

## Why it cannot reach players

- The packs are not in the repository. Without them the page only shows the moves of today.
- The Android build copies `assets`, `models`, one icon, `index.html` and the manifest. `tools` is not among them.
- The offline cache lists every file it keeps, and none of these is in it. `tools/site-build.mjs` ships only that list. `tests/workflow.mjs` guards both.
- GitHub Pages serves the whole repository, so the empty page itself and three small pictures can be opened there by somebody who knows the address. No link leads to them, and the packs are not there.
