# Asset provenance

## New art for the upgrade

* `models/guardian.glb` is an original solar gate sentry designed for Wahaj in this workspace and built with Blender via Blender Game MCP. The source consists of 21 geometric parts with solid colors. No downloaded model, texture, motion, character reference or third-party art was used. The static export has 1,036 triangles, 21 source materials, no armature and no clips. The scene loader converts two instances into one vertex-colored batch with 2,072 triangles. The base sits at ground level. One local unit corresponds to one metre before arena scaling.
* `assets/horizon.js` builds original deterministic terrain, towers, vegetation, gates, environmental animation and skies with the existing Three.js runtime. No new external library or remote art dependency was added. The sky uses a reusable 1024 × 512 canvas. The undercroft repaints the original local canvas.
* `assets/insignia.js` contains original procedural clasps, layered shoulder armor, embroidery, tassels, boss heraldry and weapon fittings. These attach to the existing chest joint, mantle and weapon transform. The decoration uses shared geometry and instance-owned vertex-color materials. The added geometry totals 372–524 triangles for a single hero with one weapon and a visible cape, depending on class. The ninja normally hides the cape and carries a second star. The boss chest piece adds 310 triangles. The script uses the existing models' skeletons and mantle coordinates and brings in no new external source.
* The new work is provided as part of this project. No separate third-party attribution applies to these additions. No project-wide redistribution licence is asserted here.

## Inherited material

The baseline retains existing characters, weapons, animation clips, fonts, library code, images and textures. `tools/regalia.py` is the local Blender source for the inherited headgear. The bundled PeerJS licence is in [assets/peerjs-LICENSE.txt](assets/peerjs-LICENSE.txt). Retain these notices. Verify the original grants and required notices for artwork, GLBs, fonts and bundled code before external distribution. This upgrade did not establish new rights to those inherited files.

## Animation clips

Checked on 1 January 2027: the 13 clips inside `models/knight.glb` equal clips of KayKit Adventurers 1.0 by Kay Lousberg, in name and in every rotation key compared. That pack is CC0 1.0 (its `LICENSE.txt`; https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0). Credit is not required. This covers the clips only. Meshes, weapons and textures were not compared. See [docs/ANIMATION_PREVIEW.md](docs/ANIMATION_PREVIEW.md).

## Geometry checks

Counts below are generated landscape triangles only, excluding the sky, original arena, character models, VFX, portal and sentries. Low reduces distant structure and vegetation density. A separate one-shot boss arrival appears only at the first reported boss position.

| Landscape | Low | Standard |
| --- | ---: | ---: |
| Golden Kingdom | 6,424 | 8,552 |
| Frozen Kingdom and rare abyss | 4,950 | 7,846 |
| Volcanic Abyss | 4,017 | 6,780 |
| Enchanted Forest | 13,080 | 25,556 |
| Desert and rare mirage | 3,784 | 4,456 |
| Floating Sky Kingdom | 4,753 | 8,761 |
| Haunted Castle | 5,324 | 7,300 |
| Underwater City | 4,728 | 7,735 |
| Crystal Caverns | 4,644 | 7,190 |
| Celestial Realm | 1,998 | 3,691 |
The five additional solo and server realms are described by assets/realms.js. Their enemy ornament meshes and vertex colors are original procedural work created here. Materials are owned per actor and the five geometries are reused. No paid assets were imported.

## Eclipse Falcon and combat pass

The original Falcon portrait in assets/falcon.webp was generated using ImageGen for this project's roster. In-game clothing, weapons, boss ornaments, effects, seals and skill glyphs are implemented with local code and the existing character rigs. This pass introduced no downloaded model pack, new audio pack or paid game asset. The portable playtest embeds the offline bundle, including the inherited libraries. Keep their notices with the distribution.

## Lancer, Dark Knight and Watar portraits

The original three-panel illustration in assets/legends.webp was generated with the built-in ImageGen tool for this roster and encoded as a single 960 × 320 WebP atlas. The new headwear, costume and weapon details are procedural additions to the existing rigs. The older Watar vector is retained as source history and excluded from the playable bundle.
