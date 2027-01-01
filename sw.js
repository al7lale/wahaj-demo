const PREFIX = "wahaj-ii:" + self.registration.scope + ":";
const CACHE = PREFIX + "1430";
const PRECACHE = [
  "./assets/chest-art.js", "./assets/chest-pick.js", "./assets/prizes.js", "./assets/portraits.js", "./assets/picks.js", "./assets/trail-world.js", "./assets/tasks.js", "./assets/freed.js", "./assets/quest.js", "./assets/menu.js", "./assets/tokens.js", "./assets/floors.js", "./assets/floor-hub.js", "./assets/floor-hub.css", "./assets/unlock-card.js", "./assets/treasure.css", "./assets/story.css", "./assets/menu.css",
  "./assets/player-panel.js", "./assets/guest-save.js", "./assets/home-board.js", "./assets/guide.js", "./assets/sun.js", "./assets/music.js", "./assets/seats.js", "./assets/hype.js", "./assets/cutin.js", "./assets/combos.js", "./assets/strokes.js", "./assets/takeover.js", "./assets/hype.css", "./assets/home.css",
  "./assets/team-vitals.js", "./assets/entry.js", "./assets/errlog.js", "./assets/back.js", "./assets/failure.js", "./assets/sigils.js", "./assets/boost-art.js", "./assets/gear-art.js", "./assets/cards.css", "./assets/gear.css", "./assets/skill-art.js", "./assets/action-hud.js", "./assets/hud.css", "./assets/market.css", "./assets/wares.js", "./assets/ware-art.js", "./assets/boons.js", "./assets/belt.js", "./assets/second.js", "./assets/finery.js", "./assets/cosmetics.js", "./assets/cosmetic-art.js", "./assets/style-sets.js", "./assets/style-set-data.js", "./assets/style-set-art.js",
  "./assets/store-service.js","./assets/coffers.js","./assets/armory.js","./assets/regalia.js","./assets/gear.js","./assets/loot.js","./assets/podium.js","./assets/raid-play.js","./assets/raid.js","./assets/bonus.js","./assets/rounds.js","./assets/power-menu.js","./assets/sanctums.js","./assets/pursuit.js",
  "./assets/legends.webp","./assets/falcon.webp","./assets/trials.js","./assets/marks.js","./assets/duels.js","./assets/squad.js",
  "./assets/bazaar.css","./assets/dawn-scenes.css","./assets/dawn-scenes.js","./assets/guild-small.webp","./assets/guild-portraits.webp","./assets/trail.js","./assets/dawn.js","./assets/dawn-heroes.js","./assets/spire.js","./assets/market.js","./assets/progression.js",
  "./assets/radiance.js", "./assets/polish.js", "./assets/shadow.js", "./assets/surfaces.js", "./assets/steady.js", "./assets/warmup.js", "./assets/minimap.js", "./assets/atmosphere.js", "./assets/rings.js", "./assets/impact.js",
  "./",
  "./index.html",
  "./models/axe.glb",
  "./models/barbarian.glb",
  "./models/blade.glb",
  "./models/knight.glb",
  "./models/regalia.glb",
  "./models/mage.glb",
  "./models/skeleton-mage.glb",
  "./models/skeleton-minion.glb",
  "./models/skeleton-warrior.glb",
  "./models/staff.glb",
  "./assets/cairo-arabic-400-normal-DN15VWMM.woff2",
  "./assets/cairo-arabic-700-normal-D3nDedWX.woff2",
  "./assets/cairo-arabic-900-normal-DNm2WYV7.woff2",
  "./assets/cairo-latin-400-normal-Dh7otpdh.woff2",
  "./assets/cairo-latin-700-normal-C3GYtKbV.woff2",
  "./assets/cairo-latin-900-normal-CZYZHNME.woff2",
  "./assets/camera.js",
  "./assets/viewmodel.js",
  "./assets/view.css",
  "./assets/tuning.js",
  "./assets/balance.js",
  "./assets/insignia.js",
  "./assets/realms.js",
  "./assets/locale.js",
  "./assets/words.js",
  "./assets/letter.js",
  "./assets/control-layout.js",
  "./assets/horizon.js",
  "./assets/coop.js",
  "./assets/hazards.js",
  "./assets/danger.js",
  "./assets/arena.js", "./assets/game.js",
  "./models/guardian.glb",
  "./assets/season.js",
  "./assets/voice.js",
  "./assets/journey.js",
  "./assets/champions.webp",
  "./assets/elements.webp",
  "./assets/arts.js",
  "./assets/party.js",
  "./assets/lan.js",
  "./assets/rooms.js",
  "./assets/peerjs.min.js",
  "./assets/three-runtime.js",
  "./assets/embers.js",
  "./assets/lobby.js",
  "./assets/embers.css",
  "./assets/eclipse.webp",
  "./assets/sunstone.webp",
  "./assets/index-Bvnx6QnO.css",
  "./assets/wahaj-visual-v1.css",
  "./manifest.webmanifest",
  "./icons/icon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./assets/aim.js", "./assets/boss-cues.js", "./assets/blessings.js", "./assets/coach.js", "./assets/guardian-book.js", "./assets/guardian.css",
  "./assets/voice-clips.js", "./assets/voice-extra.js", "./assets/picker.js", "./assets/picker.css",
  "./assets/vc-warrior-down-ar.mp3", "./assets/vc-warrior-down-ar-2.mp3", "./assets/vc-warrior-encourage-ar.mp3", "./assets/vc-warrior-encourage-ar-2.mp3", "./assets/vc-warrior-encourage-ar-3.mp3", "./assets/vc-warrior-encourage-ar-4.mp3", "./assets/vc-warrior-ult-bolt-ar.mp3", "./assets/vc-warrior-ult-fire-ar.mp3", "./assets/vc-warrior-ult-ice-ar.mp3", "./assets/vc-warrior-ult-wind-ar.mp3", "./assets/vc-warrior-ult-dark-ar.mp3", "./assets/vc-warrior-ult-quake-ar.mp3", "./assets/vc-warrior-ult-volcano-ar.mp3", "./assets/vc-warrior-ult-gravity-ar.mp3",
  "./assets/vc-warrior-down-en.mp3", "./assets/vc-warrior-down-en-2.mp3", "./assets/vc-warrior-encourage-en.mp3", "./assets/vc-warrior-encourage-en-2.mp3", "./assets/vc-warrior-encourage-en-3.mp3", "./assets/vc-warrior-encourage-en-4.mp3", "./assets/vc-warrior-ult-bolt-en.mp3", "./assets/vc-warrior-ult-fire-en.mp3", "./assets/vc-warrior-ult-ice-en.mp3", "./assets/vc-warrior-ult-wind-en.mp3", "./assets/vc-warrior-ult-dark-en.mp3", "./assets/vc-warrior-ult-quake-en.mp3", "./assets/vc-warrior-ult-volcano-en.mp3", "./assets/vc-warrior-ult-gravity-en.mp3",
  "./assets/vc-ninja-down-ar.mp3", "./assets/vc-ninja-down-ar-2.mp3", "./assets/vc-ninja-encourage-ar.mp3", "./assets/vc-ninja-encourage-ar-2.mp3", "./assets/vc-ninja-encourage-ar-3.mp3", "./assets/vc-ninja-encourage-ar-4.mp3", "./assets/vc-ninja-ult-bolt-ar.mp3", "./assets/vc-ninja-ult-fire-ar.mp3", "./assets/vc-ninja-ult-ice-ar.mp3", "./assets/vc-ninja-ult-wind-ar.mp3", "./assets/vc-ninja-ult-dark-ar.mp3", "./assets/vc-ninja-ult-quake-ar.mp3", "./assets/vc-ninja-ult-volcano-ar.mp3", "./assets/vc-ninja-ult-gravity-ar.mp3",
  "./assets/vc-ninja-down-en.mp3", "./assets/vc-ninja-down-en-2.mp3", "./assets/vc-ninja-encourage-en.mp3", "./assets/vc-ninja-encourage-en-2.mp3", "./assets/vc-ninja-encourage-en-3.mp3", "./assets/vc-ninja-encourage-en-4.mp3", "./assets/vc-ninja-ult-bolt-en.mp3", "./assets/vc-ninja-ult-fire-en.mp3", "./assets/vc-ninja-ult-ice-en.mp3", "./assets/vc-ninja-ult-wind-en.mp3", "./assets/vc-ninja-ult-dark-en.mp3", "./assets/vc-ninja-ult-quake-en.mp3", "./assets/vc-ninja-ult-volcano-en.mp3", "./assets/vc-ninja-ult-gravity-en.mp3",
  "./assets/vc-samurai-down-ar.mp3", "./assets/vc-samurai-down-ar-2.mp3", "./assets/vc-samurai-encourage-ar.mp3", "./assets/vc-samurai-encourage-ar-2.mp3", "./assets/vc-samurai-encourage-ar-3.mp3", "./assets/vc-samurai-encourage-ar-4.mp3", "./assets/vc-samurai-ult-bolt-ar.mp3", "./assets/vc-samurai-ult-fire-ar.mp3", "./assets/vc-samurai-ult-ice-ar.mp3", "./assets/vc-samurai-ult-wind-ar.mp3", "./assets/vc-samurai-ult-dark-ar.mp3", "./assets/vc-samurai-ult-quake-ar.mp3", "./assets/vc-samurai-ult-volcano-ar.mp3", "./assets/vc-samurai-ult-gravity-ar.mp3",
  "./assets/vc-samurai-down-en.mp3", "./assets/vc-samurai-down-en-2.mp3", "./assets/vc-samurai-encourage-en.mp3", "./assets/vc-samurai-encourage-en-2.mp3", "./assets/vc-samurai-encourage-en-3.mp3", "./assets/vc-samurai-encourage-en-4.mp3", "./assets/vc-samurai-ult-bolt-en.mp3", "./assets/vc-samurai-ult-fire-en.mp3", "./assets/vc-samurai-ult-ice-en.mp3", "./assets/vc-samurai-ult-wind-en.mp3", "./assets/vc-samurai-ult-dark-en.mp3", "./assets/vc-samurai-ult-quake-en.mp3", "./assets/vc-samurai-ult-volcano-en.mp3", "./assets/vc-samurai-ult-gravity-en.mp3",
  "./assets/vc-lancer-down-ar.mp3", "./assets/vc-lancer-down-ar-2.mp3", "./assets/vc-lancer-encourage-ar.mp3", "./assets/vc-lancer-encourage-ar-2.mp3", "./assets/vc-lancer-encourage-ar-3.mp3", "./assets/vc-lancer-encourage-ar-4.mp3", "./assets/vc-lancer-ult-bolt-ar.mp3", "./assets/vc-lancer-ult-fire-ar.mp3", "./assets/vc-lancer-ult-ice-ar.mp3", "./assets/vc-lancer-ult-wind-ar.mp3", "./assets/vc-lancer-ult-dark-ar.mp3", "./assets/vc-lancer-ult-quake-ar.mp3", "./assets/vc-lancer-ult-volcano-ar.mp3", "./assets/vc-lancer-ult-gravity-ar.mp3",
  "./assets/vc-lancer-down-en.mp3", "./assets/vc-lancer-down-en-2.mp3", "./assets/vc-lancer-encourage-en.mp3", "./assets/vc-lancer-encourage-en-2.mp3", "./assets/vc-lancer-encourage-en-3.mp3", "./assets/vc-lancer-encourage-en-4.mp3", "./assets/vc-lancer-ult-bolt-en.mp3", "./assets/vc-lancer-ult-fire-en.mp3", "./assets/vc-lancer-ult-ice-en.mp3", "./assets/vc-lancer-ult-wind-en.mp3", "./assets/vc-lancer-ult-dark-en.mp3", "./assets/vc-lancer-ult-quake-en.mp3", "./assets/vc-lancer-ult-volcano-en.mp3", "./assets/vc-lancer-ult-gravity-en.mp3",
  "./assets/vc-heavy-down-ar.mp3", "./assets/vc-heavy-down-ar-2.mp3", "./assets/vc-heavy-encourage-ar.mp3", "./assets/vc-heavy-encourage-ar-2.mp3", "./assets/vc-heavy-encourage-ar-3.mp3", "./assets/vc-heavy-encourage-ar-4.mp3", "./assets/vc-heavy-ult-bolt-ar.mp3", "./assets/vc-heavy-ult-fire-ar.mp3", "./assets/vc-heavy-ult-ice-ar.mp3", "./assets/vc-heavy-ult-wind-ar.mp3", "./assets/vc-heavy-ult-dark-ar.mp3", "./assets/vc-heavy-ult-quake-ar.mp3", "./assets/vc-heavy-ult-volcano-ar.mp3", "./assets/vc-heavy-ult-gravity-ar.mp3",
  "./assets/vc-heavy-down-en.mp3", "./assets/vc-heavy-down-en-2.mp3", "./assets/vc-heavy-encourage-en.mp3", "./assets/vc-heavy-encourage-en-2.mp3", "./assets/vc-heavy-encourage-en-3.mp3", "./assets/vc-heavy-encourage-en-4.mp3", "./assets/vc-heavy-ult-bolt-en.mp3", "./assets/vc-heavy-ult-fire-en.mp3", "./assets/vc-heavy-ult-ice-en.mp3", "./assets/vc-heavy-ult-wind-en.mp3", "./assets/vc-heavy-ult-dark-en.mp3", "./assets/vc-heavy-ult-quake-en.mp3", "./assets/vc-heavy-ult-volcano-en.mp3", "./assets/vc-heavy-ult-gravity-en.mp3",
  "./assets/vc-archer-down-ar.mp3", "./assets/vc-archer-down-ar-2.mp3", "./assets/vc-archer-encourage-ar.mp3", "./assets/vc-archer-encourage-ar-2.mp3", "./assets/vc-archer-encourage-ar-3.mp3", "./assets/vc-archer-encourage-ar-4.mp3", "./assets/vc-archer-ult-bolt-ar.mp3", "./assets/vc-archer-ult-fire-ar.mp3", "./assets/vc-archer-ult-ice-ar.mp3", "./assets/vc-archer-ult-wind-ar.mp3", "./assets/vc-archer-ult-dark-ar.mp3", "./assets/vc-archer-ult-quake-ar.mp3", "./assets/vc-archer-ult-volcano-ar.mp3", "./assets/vc-archer-ult-gravity-ar.mp3",
  "./assets/vc-archer-down-en.mp3", "./assets/vc-archer-down-en-2.mp3", "./assets/vc-archer-encourage-en.mp3", "./assets/vc-archer-encourage-en-2.mp3", "./assets/vc-archer-encourage-en-3.mp3", "./assets/vc-archer-encourage-en-4.mp3", "./assets/vc-archer-ult-bolt-en.mp3", "./assets/vc-archer-ult-fire-en.mp3", "./assets/vc-archer-ult-ice-en.mp3", "./assets/vc-archer-ult-wind-en.mp3", "./assets/vc-archer-ult-dark-en.mp3", "./assets/vc-archer-ult-quake-en.mp3", "./assets/vc-archer-ult-volcano-en.mp3", "./assets/vc-archer-ult-gravity-en.mp3",
  "./assets/vc-dragon-down-ar.mp3", "./assets/vc-dragon-down-ar-2.mp3", "./assets/vc-dragon-encourage-ar.mp3", "./assets/vc-dragon-encourage-ar-2.mp3", "./assets/vc-dragon-encourage-ar-3.mp3", "./assets/vc-dragon-encourage-ar-4.mp3", "./assets/vc-dragon-ult-bolt-ar.mp3", "./assets/vc-dragon-ult-fire-ar.mp3", "./assets/vc-dragon-ult-ice-ar.mp3", "./assets/vc-dragon-ult-wind-ar.mp3", "./assets/vc-dragon-ult-dark-ar.mp3", "./assets/vc-dragon-ult-quake-ar.mp3", "./assets/vc-dragon-ult-volcano-ar.mp3", "./assets/vc-dragon-ult-gravity-ar.mp3",
  "./assets/vc-dragon-down-en.mp3", "./assets/vc-dragon-down-en-2.mp3", "./assets/vc-dragon-encourage-en.mp3", "./assets/vc-dragon-encourage-en-2.mp3", "./assets/vc-dragon-encourage-en-3.mp3", "./assets/vc-dragon-encourage-en-4.mp3", "./assets/vc-dragon-ult-bolt-en.mp3", "./assets/vc-dragon-ult-fire-en.mp3", "./assets/vc-dragon-ult-ice-en.mp3", "./assets/vc-dragon-ult-wind-en.mp3", "./assets/vc-dragon-ult-dark-en.mp3", "./assets/vc-dragon-ult-quake-en.mp3", "./assets/vc-dragon-ult-volcano-en.mp3", "./assets/vc-dragon-ult-gravity-en.mp3",
  "./assets/vc-shadow-down-ar.mp3", "./assets/vc-shadow-down-ar-2.mp3", "./assets/vc-shadow-encourage-ar.mp3", "./assets/vc-shadow-encourage-ar-2.mp3", "./assets/vc-shadow-encourage-ar-3.mp3", "./assets/vc-shadow-encourage-ar-4.mp3", "./assets/vc-shadow-ult-bolt-ar.mp3", "./assets/vc-shadow-ult-fire-ar.mp3", "./assets/vc-shadow-ult-ice-ar.mp3", "./assets/vc-shadow-ult-wind-ar.mp3", "./assets/vc-shadow-ult-dark-ar.mp3", "./assets/vc-shadow-ult-quake-ar.mp3", "./assets/vc-shadow-ult-volcano-ar.mp3", "./assets/vc-shadow-ult-gravity-ar.mp3",
  "./assets/vc-shadow-down-en.mp3", "./assets/vc-shadow-down-en-2.mp3", "./assets/vc-shadow-encourage-en.mp3", "./assets/vc-shadow-encourage-en-2.mp3", "./assets/vc-shadow-encourage-en-3.mp3", "./assets/vc-shadow-encourage-en-4.mp3", "./assets/vc-shadow-ult-bolt-en.mp3", "./assets/vc-shadow-ult-fire-en.mp3", "./assets/vc-shadow-ult-ice-en.mp3", "./assets/vc-shadow-ult-wind-en.mp3", "./assets/vc-shadow-ult-dark-en.mp3", "./assets/vc-shadow-ult-quake-en.mp3", "./assets/vc-shadow-ult-volcano-en.mp3", "./assets/vc-shadow-ult-gravity-en.mp3",
  "./assets/vc-gunner-down-ar.mp3", "./assets/vc-gunner-down-ar-2.mp3", "./assets/vc-gunner-encourage-ar.mp3", "./assets/vc-gunner-encourage-ar-2.mp3", "./assets/vc-gunner-encourage-ar-3.mp3", "./assets/vc-gunner-encourage-ar-4.mp3", "./assets/vc-gunner-ult-bolt-ar.mp3", "./assets/vc-gunner-ult-fire-ar.mp3", "./assets/vc-gunner-ult-ice-ar.mp3", "./assets/vc-gunner-ult-wind-ar.mp3", "./assets/vc-gunner-ult-dark-ar.mp3", "./assets/vc-gunner-ult-quake-ar.mp3", "./assets/vc-gunner-ult-volcano-ar.mp3", "./assets/vc-gunner-ult-gravity-ar.mp3",
  "./assets/vc-gunner-down-en.mp3", "./assets/vc-gunner-down-en-2.mp3", "./assets/vc-gunner-encourage-en.mp3", "./assets/vc-gunner-encourage-en-2.mp3", "./assets/vc-gunner-encourage-en-3.mp3", "./assets/vc-gunner-encourage-en-4.mp3", "./assets/vc-gunner-ult-bolt-en.mp3", "./assets/vc-gunner-ult-fire-en.mp3", "./assets/vc-gunner-ult-ice-en.mp3", "./assets/vc-gunner-ult-wind-en.mp3", "./assets/vc-gunner-ult-dark-en.mp3", "./assets/vc-gunner-ult-quake-en.mp3", "./assets/vc-gunner-ult-volcano-en.mp3", "./assets/vc-gunner-ult-gravity-en.mp3",
  "./assets/vc-falcon-down-ar.mp3", "./assets/vc-falcon-down-ar-2.mp3", "./assets/vc-falcon-encourage-ar.mp3", "./assets/vc-falcon-encourage-ar-2.mp3", "./assets/vc-falcon-encourage-ar-3.mp3", "./assets/vc-falcon-encourage-ar-4.mp3", "./assets/vc-falcon-ult-bolt-ar.mp3", "./assets/vc-falcon-ult-fire-ar.mp3", "./assets/vc-falcon-ult-ice-ar.mp3", "./assets/vc-falcon-ult-wind-ar.mp3", "./assets/vc-falcon-ult-dark-ar.mp3", "./assets/vc-falcon-ult-quake-ar.mp3", "./assets/vc-falcon-ult-volcano-ar.mp3", "./assets/vc-falcon-ult-gravity-ar.mp3",
  "./assets/vc-falcon-down-en.mp3", "./assets/vc-falcon-down-en-2.mp3", "./assets/vc-falcon-encourage-en.mp3", "./assets/vc-falcon-encourage-en-2.mp3", "./assets/vc-falcon-encourage-en-3.mp3", "./assets/vc-falcon-encourage-en-4.mp3", "./assets/vc-falcon-ult-bolt-en.mp3", "./assets/vc-falcon-ult-fire-en.mp3", "./assets/vc-falcon-ult-ice-en.mp3", "./assets/vc-falcon-ult-wind-en.mp3", "./assets/vc-falcon-ult-dark-en.mp3", "./assets/vc-falcon-ult-quake-en.mp3", "./assets/vc-falcon-ult-volcano-en.mp3", "./assets/vc-falcon-ult-gravity-en.mp3",
  "./assets/vc-mirror-down-ar.mp3", "./assets/vc-mirror-down-ar-2.mp3", "./assets/vc-mirror-encourage-ar.mp3", "./assets/vc-mirror-encourage-ar-2.mp3", "./assets/vc-mirror-encourage-ar-3.mp3", "./assets/vc-mirror-encourage-ar-4.mp3", "./assets/vc-mirror-ult-bolt-ar.mp3", "./assets/vc-mirror-ult-fire-ar.mp3", "./assets/vc-mirror-ult-ice-ar.mp3", "./assets/vc-mirror-ult-wind-ar.mp3", "./assets/vc-mirror-ult-dark-ar.mp3", "./assets/vc-mirror-ult-quake-ar.mp3", "./assets/vc-mirror-ult-volcano-ar.mp3", "./assets/vc-mirror-ult-gravity-ar.mp3",
  "./assets/vc-mirror-down-en.mp3", "./assets/vc-mirror-down-en-2.mp3", "./assets/vc-mirror-encourage-en.mp3", "./assets/vc-mirror-encourage-en-2.mp3", "./assets/vc-mirror-encourage-en-3.mp3", "./assets/vc-mirror-encourage-en-4.mp3", "./assets/vc-mirror-ult-bolt-en.mp3", "./assets/vc-mirror-ult-fire-en.mp3", "./assets/vc-mirror-ult-ice-en.mp3", "./assets/vc-mirror-ult-wind-en.mp3", "./assets/vc-mirror-ult-dark-en.mp3", "./assets/vc-mirror-ult-quake-en.mp3", "./assets/vc-mirror-ult-volcano-en.mp3", "./assets/vc-mirror-ult-gravity-en.mp3",
  "./assets/vc-wameed-down-ar.mp3", "./assets/vc-wameed-down-ar-2.mp3", "./assets/vc-wameed-encourage-ar.mp3", "./assets/vc-wameed-encourage-ar-2.mp3", "./assets/vc-wameed-encourage-ar-3.mp3", "./assets/vc-wameed-encourage-ar-4.mp3", "./assets/vc-wameed-ult-bolt-ar.mp3", "./assets/vc-wameed-ult-fire-ar.mp3", "./assets/vc-wameed-ult-ice-ar.mp3", "./assets/vc-wameed-ult-wind-ar.mp3", "./assets/vc-wameed-ult-dark-ar.mp3", "./assets/vc-wameed-ult-quake-ar.mp3", "./assets/vc-wameed-ult-volcano-ar.mp3", "./assets/vc-wameed-ult-gravity-ar.mp3",
  "./assets/vc-wameed-down-en.mp3", "./assets/vc-wameed-down-en-2.mp3", "./assets/vc-wameed-encourage-en.mp3", "./assets/vc-wameed-encourage-en-2.mp3", "./assets/vc-wameed-encourage-en-3.mp3", "./assets/vc-wameed-encourage-en-4.mp3", "./assets/vc-wameed-ult-bolt-en.mp3", "./assets/vc-wameed-ult-fire-en.mp3", "./assets/vc-wameed-ult-ice-en.mp3", "./assets/vc-wameed-ult-wind-en.mp3", "./assets/vc-wameed-ult-dark-en.mp3", "./assets/vc-wameed-ult-quake-en.mp3", "./assets/vc-wameed-ult-volcano-en.mp3", "./assets/vc-wameed-ult-gravity-en.mp3",
  "./assets/vc-madar-down-ar.mp3", "./assets/vc-madar-down-ar-2.mp3", "./assets/vc-madar-encourage-ar.mp3", "./assets/vc-madar-encourage-ar-2.mp3", "./assets/vc-madar-encourage-ar-3.mp3", "./assets/vc-madar-encourage-ar-4.mp3", "./assets/vc-madar-ult-bolt-ar.mp3", "./assets/vc-madar-ult-fire-ar.mp3", "./assets/vc-madar-ult-ice-ar.mp3", "./assets/vc-madar-ult-wind-ar.mp3", "./assets/vc-madar-ult-dark-ar.mp3", "./assets/vc-madar-ult-quake-ar.mp3", "./assets/vc-madar-ult-volcano-ar.mp3", "./assets/vc-madar-ult-gravity-ar.mp3",
  "./assets/vc-madar-down-en.mp3", "./assets/vc-madar-down-en-2.mp3", "./assets/vc-madar-encourage-en.mp3", "./assets/vc-madar-encourage-en-2.mp3", "./assets/vc-madar-encourage-en-3.mp3", "./assets/vc-madar-encourage-en-4.mp3", "./assets/vc-madar-ult-bolt-en.mp3", "./assets/vc-madar-ult-fire-en.mp3", "./assets/vc-madar-ult-ice-en.mp3", "./assets/vc-madar-ult-wind-en.mp3", "./assets/vc-madar-ult-dark-en.mp3", "./assets/vc-madar-ult-quake-en.mp3", "./assets/vc-madar-ult-volcano-en.mp3", "./assets/vc-madar-ult-gravity-en.mp3",
  "./assets/vc-mage-down-ar.mp3", "./assets/vc-mage-down-ar-2.mp3", "./assets/vc-mage-encourage-ar.mp3", "./assets/vc-mage-encourage-ar-2.mp3", "./assets/vc-mage-encourage-ar-3.mp3", "./assets/vc-mage-encourage-ar-4.mp3", "./assets/vc-mage-ult-bolt-ar.mp3", "./assets/vc-mage-ult-fire-ar.mp3", "./assets/vc-mage-ult-ice-ar.mp3", "./assets/vc-mage-ult-wind-ar.mp3", "./assets/vc-mage-ult-dark-ar.mp3", "./assets/vc-mage-ult-quake-ar.mp3", "./assets/vc-mage-ult-volcano-ar.mp3", "./assets/vc-mage-ult-gravity-ar.mp3",
  "./assets/vc-mage-down-en.mp3", "./assets/vc-mage-down-en-2.mp3", "./assets/vc-mage-encourage-en.mp3", "./assets/vc-mage-encourage-en-2.mp3", "./assets/vc-mage-encourage-en-3.mp3", "./assets/vc-mage-encourage-en-4.mp3", "./assets/vc-mage-ult-bolt-en.mp3", "./assets/vc-mage-ult-fire-en.mp3", "./assets/vc-mage-ult-ice-en.mp3", "./assets/vc-mage-ult-wind-en.mp3", "./assets/vc-mage-ult-dark-en.mp3", "./assets/vc-mage-ult-quake-en.mp3", "./assets/vc-mage-ult-volcano-en.mp3", "./assets/vc-mage-ult-gravity-en.mp3",
  "./assets/vc-watar-down-ar.mp3", "./assets/vc-watar-down-ar-2.mp3", "./assets/vc-watar-encourage-ar.mp3", "./assets/vc-watar-encourage-ar-2.mp3", "./assets/vc-watar-encourage-ar-3.mp3", "./assets/vc-watar-encourage-ar-4.mp3", "./assets/vc-watar-ult-bolt-ar.mp3", "./assets/vc-watar-ult-fire-ar.mp3", "./assets/vc-watar-ult-ice-ar.mp3", "./assets/vc-watar-ult-wind-ar.mp3", "./assets/vc-watar-ult-dark-ar.mp3", "./assets/vc-watar-ult-quake-ar.mp3", "./assets/vc-watar-ult-volcano-ar.mp3", "./assets/vc-watar-ult-gravity-ar.mp3",
  "./assets/vc-watar-down-en.mp3", "./assets/vc-watar-down-en-2.mp3", "./assets/vc-watar-encourage-en.mp3", "./assets/vc-watar-encourage-en-2.mp3", "./assets/vc-watar-encourage-en-3.mp3", "./assets/vc-watar-encourage-en-4.mp3", "./assets/vc-watar-ult-bolt-en.mp3", "./assets/vc-watar-ult-fire-en.mp3", "./assets/vc-watar-ult-ice-en.mp3", "./assets/vc-watar-ult-wind-en.mp3", "./assets/vc-watar-ult-dark-en.mp3", "./assets/vc-watar-ult-quake-en.mp3", "./assets/vc-watar-ult-volcano-en.mp3", "./assets/vc-watar-ult-gravity-en.mp3",
  "./assets/vc-roots-down-ar.mp3", "./assets/vc-roots-down-ar-2.mp3", "./assets/vc-roots-encourage-ar.mp3", "./assets/vc-roots-encourage-ar-2.mp3", "./assets/vc-roots-encourage-ar-3.mp3", "./assets/vc-roots-encourage-ar-4.mp3", "./assets/vc-roots-ult-bolt-ar.mp3", "./assets/vc-roots-ult-fire-ar.mp3", "./assets/vc-roots-ult-ice-ar.mp3", "./assets/vc-roots-ult-wind-ar.mp3", "./assets/vc-roots-ult-dark-ar.mp3", "./assets/vc-roots-ult-quake-ar.mp3", "./assets/vc-roots-ult-volcano-ar.mp3", "./assets/vc-roots-ult-gravity-ar.mp3",
  "./assets/vc-roots-down-en.mp3", "./assets/vc-roots-down-en-2.mp3", "./assets/vc-roots-encourage-en.mp3", "./assets/vc-roots-encourage-en-2.mp3", "./assets/vc-roots-encourage-en-3.mp3", "./assets/vc-roots-encourage-en-4.mp3", "./assets/vc-roots-ult-bolt-en.mp3", "./assets/vc-roots-ult-fire-en.mp3", "./assets/vc-roots-ult-ice-en.mp3", "./assets/vc-roots-ult-wind-en.mp3", "./assets/vc-roots-ult-dark-en.mp3", "./assets/vc-roots-ult-quake-en.mp3", "./assets/vc-roots-ult-volcano-en.mp3", "./assets/vc-roots-ult-gravity-en.mp3",
  "./assets/vc-tide-down-ar.mp3", "./assets/vc-tide-down-ar-2.mp3", "./assets/vc-tide-encourage-ar.mp3", "./assets/vc-tide-encourage-ar-2.mp3", "./assets/vc-tide-encourage-ar-3.mp3", "./assets/vc-tide-encourage-ar-4.mp3", "./assets/vc-tide-ult-bolt-ar.mp3", "./assets/vc-tide-ult-fire-ar.mp3", "./assets/vc-tide-ult-ice-ar.mp3", "./assets/vc-tide-ult-wind-ar.mp3", "./assets/vc-tide-ult-dark-ar.mp3", "./assets/vc-tide-ult-quake-ar.mp3", "./assets/vc-tide-ult-volcano-ar.mp3", "./assets/vc-tide-ult-gravity-ar.mp3",
  "./assets/vc-tide-down-en.mp3", "./assets/vc-tide-down-en-2.mp3", "./assets/vc-tide-encourage-en.mp3", "./assets/vc-tide-encourage-en-2.mp3", "./assets/vc-tide-encourage-en-3.mp3", "./assets/vc-tide-encourage-en-4.mp3", "./assets/vc-tide-ult-bolt-en.mp3", "./assets/vc-tide-ult-fire-en.mp3", "./assets/vc-tide-ult-ice-en.mp3", "./assets/vc-tide-ult-wind-en.mp3", "./assets/vc-tide-ult-dark-en.mp3", "./assets/vc-tide-ult-quake-en.mp3", "./assets/vc-tide-ult-volcano-en.mp3", "./assets/vc-tide-ult-gravity-en.mp3",
  "./assets/vc-tayf-down-ar.mp3", "./assets/vc-tayf-down-ar-2.mp3", "./assets/vc-tayf-encourage-ar.mp3", "./assets/vc-tayf-encourage-ar-2.mp3", "./assets/vc-tayf-encourage-ar-3.mp3", "./assets/vc-tayf-encourage-ar-4.mp3", "./assets/vc-tayf-ult-bolt-ar.mp3", "./assets/vc-tayf-ult-fire-ar.mp3", "./assets/vc-tayf-ult-ice-ar.mp3", "./assets/vc-tayf-ult-wind-ar.mp3", "./assets/vc-tayf-ult-dark-ar.mp3", "./assets/vc-tayf-ult-quake-ar.mp3", "./assets/vc-tayf-ult-volcano-ar.mp3", "./assets/vc-tayf-ult-gravity-ar.mp3",
  "./assets/vc-tayf-down-en.mp3", "./assets/vc-tayf-down-en-2.mp3", "./assets/vc-tayf-encourage-en.mp3", "./assets/vc-tayf-encourage-en-2.mp3", "./assets/vc-tayf-encourage-en-3.mp3", "./assets/vc-tayf-encourage-en-4.mp3", "./assets/vc-tayf-ult-bolt-en.mp3", "./assets/vc-tayf-ult-fire-en.mp3", "./assets/vc-tayf-ult-ice-en.mp3", "./assets/vc-tayf-ult-wind-en.mp3", "./assets/vc-tayf-ult-dark-en.mp3", "./assets/vc-tayf-ult-quake-en.mp3", "./assets/vc-tayf-ult-volcano-en.mp3", "./assets/vc-tayf-ult-gravity-en.mp3",
  "./assets/vc-g0-enter-ar.mp3", "./assets/vc-g0-enter-ar-2.mp3", "./assets/vc-g0-fall-ar.mp3", "./assets/vc-g0-fall-ar-2.mp3",
  "./assets/vc-g0-enter-en.mp3", "./assets/vc-g0-enter-en-2.mp3", "./assets/vc-g0-fall-en.mp3", "./assets/vc-g0-fall-en-2.mp3",
  "./assets/vc-g1-enter-ar.mp3", "./assets/vc-g1-enter-ar-2.mp3", "./assets/vc-g1-fall-ar.mp3", "./assets/vc-g1-fall-ar-2.mp3",
  "./assets/vc-g1-enter-en.mp3", "./assets/vc-g1-enter-en-2.mp3", "./assets/vc-g1-fall-en.mp3", "./assets/vc-g1-fall-en-2.mp3",
  "./assets/vc-g2-enter-ar.mp3", "./assets/vc-g2-enter-ar-2.mp3", "./assets/vc-g2-fall-ar.mp3", "./assets/vc-g2-fall-ar-2.mp3",
  "./assets/vc-g2-enter-en.mp3", "./assets/vc-g2-enter-en-2.mp3", "./assets/vc-g2-fall-en.mp3", "./assets/vc-g2-fall-en-2.mp3",
  "./assets/vc-g3-enter-ar.mp3", "./assets/vc-g3-enter-ar-2.mp3", "./assets/vc-g3-fall-ar.mp3", "./assets/vc-g3-fall-ar-2.mp3",
  "./assets/vc-g3-enter-en.mp3", "./assets/vc-g3-enter-en-2.mp3", "./assets/vc-g3-fall-en.mp3", "./assets/vc-g3-fall-en-2.mp3",
  "./assets/vc-g4-enter-ar.mp3", "./assets/vc-g4-enter-ar-2.mp3", "./assets/vc-g4-fall-ar.mp3", "./assets/vc-g4-fall-ar-2.mp3",
  "./assets/vc-g4-enter-en.mp3", "./assets/vc-g4-enter-en-2.mp3", "./assets/vc-g4-fall-en.mp3", "./assets/vc-g4-fall-en-2.mp3",
  "./assets/vc-g5-enter-ar.mp3", "./assets/vc-g5-enter-ar-2.mp3", "./assets/vc-g5-fall-ar.mp3", "./assets/vc-g5-fall-ar-2.mp3",
  "./assets/vc-g5-enter-en.mp3", "./assets/vc-g5-enter-en-2.mp3", "./assets/vc-g5-fall-en.mp3", "./assets/vc-g5-fall-en-2.mp3",
  "./assets/vc-g6-enter-ar.mp3", "./assets/vc-g6-enter-ar-2.mp3", "./assets/vc-g6-fall-ar.mp3", "./assets/vc-g6-fall-ar-2.mp3",
  "./assets/vc-g6-enter-en.mp3", "./assets/vc-g6-enter-en-2.mp3", "./assets/vc-g6-fall-en.mp3", "./assets/vc-g6-fall-en-2.mp3",
  "./assets/vc-g7-enter-ar.mp3", "./assets/vc-g7-enter-ar-2.mp3", "./assets/vc-g7-fall-ar.mp3", "./assets/vc-g7-fall-ar-2.mp3",
  "./assets/vc-g7-enter-en.mp3", "./assets/vc-g7-enter-en-2.mp3", "./assets/vc-g7-fall-en.mp3", "./assets/vc-g7-fall-en-2.mp3",
  "./assets/vc-m0-enter-ar.mp3", "./assets/vc-m0-enter-ar-2.mp3", "./assets/vc-m0-fall-ar.mp3", "./assets/vc-m0-fall-ar-2.mp3",
  "./assets/vc-m0-enter-en.mp3", "./assets/vc-m0-enter-en-2.mp3", "./assets/vc-m0-fall-en.mp3", "./assets/vc-m0-fall-en-2.mp3",
  "./assets/vc-m1-enter-ar.mp3", "./assets/vc-m1-enter-ar-2.mp3", "./assets/vc-m1-fall-ar.mp3", "./assets/vc-m1-fall-ar-2.mp3",
  "./assets/vc-m1-enter-en.mp3", "./assets/vc-m1-enter-en-2.mp3", "./assets/vc-m1-fall-en.mp3", "./assets/vc-m1-fall-en-2.mp3",
  "./assets/vc-m2-enter-ar.mp3", "./assets/vc-m2-enter-ar-2.mp3", "./assets/vc-m2-fall-ar.mp3", "./assets/vc-m2-fall-ar-2.mp3",
  "./assets/vc-m2-enter-en.mp3", "./assets/vc-m2-enter-en-2.mp3", "./assets/vc-m2-fall-en.mp3", "./assets/vc-m2-fall-en-2.mp3",
  "./assets/vc-m3-enter-ar.mp3", "./assets/vc-m3-enter-ar-2.mp3", "./assets/vc-m3-fall-ar.mp3", "./assets/vc-m3-fall-ar-2.mp3",
  "./assets/vc-m3-enter-en.mp3", "./assets/vc-m3-enter-en-2.mp3", "./assets/vc-m3-fall-en.mp3", "./assets/vc-m3-fall-en-2.mp3",
  "./assets/vc-warrior-call-ar.mp3", "./assets/vc-warrior-call-ar-2.mp3", "./assets/vc-warrior-call-ar-3.mp3", "./assets/vc-warrior-cheer-ar.mp3", "./assets/vc-warrior-cheer-ar-2.mp3", "./assets/vc-warrior-cheer-ar-3.mp3", "./assets/vc-warrior-hype-ar.mp3", "./assets/vc-warrior-hype-ar-2.mp3", "./assets/vc-warrior-ult-ar.mp3",
  "./assets/vc-warrior-call-en.mp3", "./assets/vc-warrior-call-en-2.mp3", "./assets/vc-warrior-call-en-3.mp3", "./assets/vc-warrior-cheer-en.mp3", "./assets/vc-warrior-cheer-en-2.mp3", "./assets/vc-warrior-cheer-en-3.mp3", "./assets/vc-warrior-hype-en.mp3", "./assets/vc-warrior-hype-en-2.mp3", "./assets/vc-warrior-ult-en.mp3",
  "./assets/vc-ninja-call-ar.mp3", "./assets/vc-ninja-call-ar-2.mp3", "./assets/vc-ninja-call-ar-3.mp3", "./assets/vc-ninja-cheer-ar.mp3", "./assets/vc-ninja-cheer-ar-2.mp3", "./assets/vc-ninja-cheer-ar-3.mp3", "./assets/vc-ninja-hype-ar.mp3", "./assets/vc-ninja-hype-ar-2.mp3", "./assets/vc-ninja-ult-ar.mp3",
  "./assets/vc-ninja-call-en.mp3", "./assets/vc-ninja-call-en-2.mp3", "./assets/vc-ninja-call-en-3.mp3", "./assets/vc-ninja-cheer-en.mp3", "./assets/vc-ninja-cheer-en-2.mp3", "./assets/vc-ninja-cheer-en-3.mp3", "./assets/vc-ninja-hype-en.mp3", "./assets/vc-ninja-hype-en-2.mp3", "./assets/vc-ninja-ult-en.mp3",
  "./assets/vc-samurai-call-ar.mp3", "./assets/vc-samurai-call-ar-2.mp3", "./assets/vc-samurai-call-ar-3.mp3", "./assets/vc-samurai-cheer-ar.mp3", "./assets/vc-samurai-cheer-ar-2.mp3", "./assets/vc-samurai-cheer-ar-3.mp3", "./assets/vc-samurai-hype-ar.mp3", "./assets/vc-samurai-hype-ar-2.mp3", "./assets/vc-samurai-ult-ar.mp3",
  "./assets/vc-samurai-call-en.mp3", "./assets/vc-samurai-call-en-2.mp3", "./assets/vc-samurai-call-en-3.mp3", "./assets/vc-samurai-cheer-en.mp3", "./assets/vc-samurai-cheer-en-2.mp3", "./assets/vc-samurai-cheer-en-3.mp3", "./assets/vc-samurai-hype-en.mp3", "./assets/vc-samurai-hype-en-2.mp3", "./assets/vc-samurai-ult-en.mp3",
  "./assets/vc-lancer-call-ar.mp3", "./assets/vc-lancer-call-ar-2.mp3", "./assets/vc-lancer-call-ar-3.mp3", "./assets/vc-lancer-cheer-ar.mp3", "./assets/vc-lancer-cheer-ar-2.mp3", "./assets/vc-lancer-cheer-ar-3.mp3", "./assets/vc-lancer-hype-ar.mp3", "./assets/vc-lancer-hype-ar-2.mp3", "./assets/vc-lancer-ult-ar.mp3",
  "./assets/vc-lancer-call-en.mp3", "./assets/vc-lancer-call-en-2.mp3", "./assets/vc-lancer-call-en-3.mp3", "./assets/vc-lancer-cheer-en.mp3", "./assets/vc-lancer-cheer-en-2.mp3", "./assets/vc-lancer-cheer-en-3.mp3", "./assets/vc-lancer-hype-en.mp3", "./assets/vc-lancer-hype-en-2.mp3", "./assets/vc-lancer-ult-en.mp3",
  "./assets/vc-heavy-call-ar.mp3", "./assets/vc-heavy-call-ar-2.mp3", "./assets/vc-heavy-call-ar-3.mp3", "./assets/vc-heavy-cheer-ar.mp3", "./assets/vc-heavy-cheer-ar-2.mp3", "./assets/vc-heavy-cheer-ar-3.mp3", "./assets/vc-heavy-hype-ar.mp3", "./assets/vc-heavy-hype-ar-2.mp3", "./assets/vc-heavy-ult-ar.mp3",
  "./assets/vc-heavy-call-en.mp3", "./assets/vc-heavy-call-en-2.mp3", "./assets/vc-heavy-call-en-3.mp3", "./assets/vc-heavy-cheer-en.mp3", "./assets/vc-heavy-cheer-en-2.mp3", "./assets/vc-heavy-cheer-en-3.mp3", "./assets/vc-heavy-hype-en.mp3", "./assets/vc-heavy-hype-en-2.mp3", "./assets/vc-heavy-ult-en.mp3",
  "./assets/vc-archer-call-ar.mp3", "./assets/vc-archer-call-ar-2.mp3", "./assets/vc-archer-call-ar-3.mp3", "./assets/vc-archer-cheer-ar.mp3", "./assets/vc-archer-cheer-ar-2.mp3", "./assets/vc-archer-cheer-ar-3.mp3", "./assets/vc-archer-hype-ar.mp3", "./assets/vc-archer-hype-ar-2.mp3", "./assets/vc-archer-ult-ar.mp3",
  "./assets/vc-archer-call-en.mp3", "./assets/vc-archer-call-en-2.mp3", "./assets/vc-archer-call-en-3.mp3", "./assets/vc-archer-cheer-en.mp3", "./assets/vc-archer-cheer-en-2.mp3", "./assets/vc-archer-cheer-en-3.mp3", "./assets/vc-archer-hype-en.mp3", "./assets/vc-archer-hype-en-2.mp3", "./assets/vc-archer-ult-en.mp3",
  "./assets/vc-dragon-call-ar.mp3", "./assets/vc-dragon-call-ar-2.mp3", "./assets/vc-dragon-call-ar-3.mp3", "./assets/vc-dragon-cheer-ar.mp3", "./assets/vc-dragon-cheer-ar-2.mp3", "./assets/vc-dragon-cheer-ar-3.mp3", "./assets/vc-dragon-hype-ar.mp3", "./assets/vc-dragon-hype-ar-2.mp3", "./assets/vc-dragon-ult-ar.mp3",
  "./assets/vc-dragon-call-en.mp3", "./assets/vc-dragon-call-en-2.mp3", "./assets/vc-dragon-call-en-3.mp3", "./assets/vc-dragon-cheer-en.mp3", "./assets/vc-dragon-cheer-en-2.mp3", "./assets/vc-dragon-cheer-en-3.mp3", "./assets/vc-dragon-hype-en.mp3", "./assets/vc-dragon-hype-en-2.mp3", "./assets/vc-dragon-ult-en.mp3",
  "./assets/vc-shadow-call-ar.mp3", "./assets/vc-shadow-call-ar-2.mp3", "./assets/vc-shadow-call-ar-3.mp3", "./assets/vc-shadow-cheer-ar.mp3", "./assets/vc-shadow-cheer-ar-2.mp3", "./assets/vc-shadow-cheer-ar-3.mp3", "./assets/vc-shadow-hype-ar.mp3", "./assets/vc-shadow-hype-ar-2.mp3", "./assets/vc-shadow-ult-ar.mp3",
  "./assets/vc-shadow-call-en.mp3", "./assets/vc-shadow-call-en-2.mp3", "./assets/vc-shadow-call-en-3.mp3", "./assets/vc-shadow-cheer-en.mp3", "./assets/vc-shadow-cheer-en-2.mp3", "./assets/vc-shadow-cheer-en-3.mp3", "./assets/vc-shadow-hype-en.mp3", "./assets/vc-shadow-hype-en-2.mp3", "./assets/vc-shadow-ult-en.mp3",
  "./assets/vc-gunner-call-ar.mp3", "./assets/vc-gunner-call-ar-2.mp3", "./assets/vc-gunner-call-ar-3.mp3", "./assets/vc-gunner-cheer-ar.mp3", "./assets/vc-gunner-cheer-ar-2.mp3", "./assets/vc-gunner-cheer-ar-3.mp3", "./assets/vc-gunner-hype-ar.mp3", "./assets/vc-gunner-hype-ar-2.mp3", "./assets/vc-gunner-ult-ar.mp3",
  "./assets/vc-gunner-call-en.mp3", "./assets/vc-gunner-call-en-2.mp3", "./assets/vc-gunner-call-en-3.mp3", "./assets/vc-gunner-cheer-en.mp3", "./assets/vc-gunner-cheer-en-2.mp3", "./assets/vc-gunner-cheer-en-3.mp3", "./assets/vc-gunner-hype-en.mp3", "./assets/vc-gunner-hype-en-2.mp3", "./assets/vc-gunner-ult-en.mp3",
  "./assets/vc-falcon-call-ar.mp3", "./assets/vc-falcon-call-ar-2.mp3", "./assets/vc-falcon-call-ar-3.mp3", "./assets/vc-falcon-cheer-ar.mp3", "./assets/vc-falcon-cheer-ar-2.mp3", "./assets/vc-falcon-cheer-ar-3.mp3", "./assets/vc-falcon-hype-ar.mp3", "./assets/vc-falcon-hype-ar-2.mp3", "./assets/vc-falcon-ult-ar.mp3",
  "./assets/vc-falcon-call-en.mp3", "./assets/vc-falcon-call-en-2.mp3", "./assets/vc-falcon-call-en-3.mp3", "./assets/vc-falcon-cheer-en.mp3", "./assets/vc-falcon-cheer-en-2.mp3", "./assets/vc-falcon-cheer-en-3.mp3", "./assets/vc-falcon-hype-en.mp3", "./assets/vc-falcon-hype-en-2.mp3", "./assets/vc-falcon-ult-en.mp3",
  "./assets/vc-mirror-call-ar.mp3", "./assets/vc-mirror-call-ar-2.mp3", "./assets/vc-mirror-call-ar-3.mp3", "./assets/vc-mirror-cheer-ar.mp3", "./assets/vc-mirror-cheer-ar-2.mp3", "./assets/vc-mirror-cheer-ar-3.mp3", "./assets/vc-mirror-hype-ar.mp3", "./assets/vc-mirror-hype-ar-2.mp3", "./assets/vc-mirror-ult-ar.mp3",
  "./assets/vc-mirror-call-en.mp3", "./assets/vc-mirror-call-en-2.mp3", "./assets/vc-mirror-call-en-3.mp3", "./assets/vc-mirror-cheer-en.mp3", "./assets/vc-mirror-cheer-en-2.mp3", "./assets/vc-mirror-cheer-en-3.mp3", "./assets/vc-mirror-hype-en.mp3", "./assets/vc-mirror-hype-en-2.mp3", "./assets/vc-mirror-ult-en.mp3",
  "./assets/vc-wameed-call-ar.mp3", "./assets/vc-wameed-call-ar-2.mp3", "./assets/vc-wameed-call-ar-3.mp3", "./assets/vc-wameed-cheer-ar.mp3", "./assets/vc-wameed-cheer-ar-2.mp3", "./assets/vc-wameed-cheer-ar-3.mp3", "./assets/vc-wameed-hype-ar.mp3", "./assets/vc-wameed-hype-ar-2.mp3", "./assets/vc-wameed-ult-ar.mp3",
  "./assets/vc-wameed-call-en.mp3", "./assets/vc-wameed-call-en-2.mp3", "./assets/vc-wameed-call-en-3.mp3", "./assets/vc-wameed-cheer-en.mp3", "./assets/vc-wameed-cheer-en-2.mp3", "./assets/vc-wameed-cheer-en-3.mp3", "./assets/vc-wameed-hype-en.mp3", "./assets/vc-wameed-hype-en-2.mp3", "./assets/vc-wameed-ult-en.mp3",
  "./assets/vc-madar-call-ar.mp3", "./assets/vc-madar-call-ar-2.mp3", "./assets/vc-madar-call-ar-3.mp3", "./assets/vc-madar-cheer-ar.mp3", "./assets/vc-madar-cheer-ar-2.mp3", "./assets/vc-madar-cheer-ar-3.mp3", "./assets/vc-madar-hype-ar.mp3", "./assets/vc-madar-hype-ar-2.mp3", "./assets/vc-madar-ult-ar.mp3",
  "./assets/vc-madar-call-en.mp3", "./assets/vc-madar-call-en-2.mp3", "./assets/vc-madar-call-en-3.mp3", "./assets/vc-madar-cheer-en.mp3", "./assets/vc-madar-cheer-en-2.mp3", "./assets/vc-madar-cheer-en-3.mp3", "./assets/vc-madar-hype-en.mp3", "./assets/vc-madar-hype-en-2.mp3", "./assets/vc-madar-ult-en.mp3",
  "./assets/vc-mage-call-ar.mp3", "./assets/vc-mage-call-ar-2.mp3", "./assets/vc-mage-call-ar-3.mp3", "./assets/vc-mage-cheer-ar.mp3", "./assets/vc-mage-cheer-ar-2.mp3", "./assets/vc-mage-cheer-ar-3.mp3", "./assets/vc-mage-hype-ar.mp3", "./assets/vc-mage-hype-ar-2.mp3", "./assets/vc-mage-ult-ar.mp3",
  "./assets/vc-mage-call-en.mp3", "./assets/vc-mage-call-en-2.mp3", "./assets/vc-mage-call-en-3.mp3", "./assets/vc-mage-cheer-en.mp3", "./assets/vc-mage-cheer-en-2.mp3", "./assets/vc-mage-cheer-en-3.mp3", "./assets/vc-mage-hype-en.mp3", "./assets/vc-mage-hype-en-2.mp3", "./assets/vc-mage-ult-en.mp3",
  "./assets/vc-watar-call-ar.mp3", "./assets/vc-watar-call-ar-2.mp3", "./assets/vc-watar-call-ar-3.mp3", "./assets/vc-watar-cheer-ar.mp3", "./assets/vc-watar-cheer-ar-2.mp3", "./assets/vc-watar-cheer-ar-3.mp3", "./assets/vc-watar-hype-ar.mp3", "./assets/vc-watar-hype-ar-2.mp3", "./assets/vc-watar-ult-ar.mp3",
  "./assets/vc-watar-call-en.mp3", "./assets/vc-watar-call-en-2.mp3", "./assets/vc-watar-call-en-3.mp3", "./assets/vc-watar-cheer-en.mp3", "./assets/vc-watar-cheer-en-2.mp3", "./assets/vc-watar-cheer-en-3.mp3", "./assets/vc-watar-hype-en.mp3", "./assets/vc-watar-hype-en-2.mp3", "./assets/vc-watar-ult-en.mp3",
  "./assets/vc-roots-call-ar.mp3", "./assets/vc-roots-call-ar-2.mp3", "./assets/vc-roots-call-ar-3.mp3", "./assets/vc-roots-cheer-ar.mp3", "./assets/vc-roots-cheer-ar-2.mp3", "./assets/vc-roots-cheer-ar-3.mp3", "./assets/vc-roots-hype-ar.mp3", "./assets/vc-roots-hype-ar-2.mp3", "./assets/vc-roots-ult-ar.mp3",
  "./assets/vc-roots-call-en.mp3", "./assets/vc-roots-call-en-2.mp3", "./assets/vc-roots-call-en-3.mp3", "./assets/vc-roots-cheer-en.mp3", "./assets/vc-roots-cheer-en-2.mp3", "./assets/vc-roots-cheer-en-3.mp3", "./assets/vc-roots-hype-en.mp3", "./assets/vc-roots-hype-en-2.mp3", "./assets/vc-roots-ult-en.mp3",
  "./assets/vc-tide-call-ar.mp3", "./assets/vc-tide-call-ar-2.mp3", "./assets/vc-tide-call-ar-3.mp3", "./assets/vc-tide-cheer-ar.mp3", "./assets/vc-tide-cheer-ar-2.mp3", "./assets/vc-tide-cheer-ar-3.mp3", "./assets/vc-tide-hype-ar.mp3", "./assets/vc-tide-hype-ar-2.mp3", "./assets/vc-tide-ult-ar.mp3",
  "./assets/vc-tide-call-en.mp3", "./assets/vc-tide-call-en-2.mp3", "./assets/vc-tide-call-en-3.mp3", "./assets/vc-tide-cheer-en.mp3", "./assets/vc-tide-cheer-en-2.mp3", "./assets/vc-tide-cheer-en-3.mp3", "./assets/vc-tide-hype-en.mp3", "./assets/vc-tide-hype-en-2.mp3", "./assets/vc-tide-ult-en.mp3",
  "./assets/vc-tayf-call-ar.mp3", "./assets/vc-tayf-call-ar-2.mp3", "./assets/vc-tayf-call-ar-3.mp3", "./assets/vc-tayf-cheer-ar.mp3", "./assets/vc-tayf-cheer-ar-2.mp3", "./assets/vc-tayf-cheer-ar-3.mp3", "./assets/vc-tayf-hype-ar.mp3", "./assets/vc-tayf-hype-ar-2.mp3", "./assets/vc-tayf-ult-ar.mp3",
  "./assets/vc-tayf-call-en.mp3", "./assets/vc-tayf-call-en-2.mp3", "./assets/vc-tayf-call-en-3.mp3", "./assets/vc-tayf-cheer-en.mp3", "./assets/vc-tayf-cheer-en-2.mp3", "./assets/vc-tayf-cheer-en-3.mp3", "./assets/vc-tayf-hype-en.mp3", "./assets/vc-tayf-hype-en-2.mp3", "./assets/vc-tayf-ult-en.mp3",
  "./assets/vc-boss-enter-ar.mp3", "./assets/vc-boss-enter-ar-2.mp3", "./assets/vc-boss-enter-ar-3.mp3", "./assets/vc-boss-low-ar.mp3", "./assets/vc-boss-low-ar-2.mp3", "./assets/vc-boss-fall-ar.mp3", "./assets/vc-boss-fall-ar-2.mp3",
  "./assets/vc-boss-enter-en.mp3", "./assets/vc-boss-enter-en-2.mp3", "./assets/vc-boss-enter-en-3.mp3", "./assets/vc-boss-low-en.mp3", "./assets/vc-boss-low-en-2.mp3", "./assets/vc-boss-fall-en.mp3", "./assets/vc-boss-fall-en-2.mp3",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key.startsWith(PREFIX) && key !== CACHE).map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if(new URL(req.url).pathname.endsWith("/ranks"))return;
  if (req.method !== "GET") return;
  let url;
  try {
    url = new URL(req.url);
  } catch {
    return;
  }
  if (
    url.origin !== self.location.origin ||
    !url.pathname.startsWith(new URL(self.registration.scope).pathname)
  )
    return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok && res.type === "basic") {
          const copy = res.clone();
          event.waitUntil(
            caches
              .open(CACHE)
              .then((cache) => cache.put(req, copy))
              .catch(() => {}),
          );
        }
        return res;
      })
      .catch(async () => {
        const hit = await (await caches.open(CACHE)).match(req);
        if (hit) return hit;
        if (req.mode === "navigate") {
          const home = await (await caches.open(CACHE)).match("./index.html");
          if (home) return home;
        }
        return new Response("", { status: 504, statusText: "offline" });
      }),
  );
});

