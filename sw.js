const PREFIX = "wahaj-ii:" + self.registration.scope + ":";
const CACHE = PREFIX + "1423";
const PRECACHE = [
  "./assets/chest-art.js", "./assets/chest-pick.js", "./assets/prizes.js", "./assets/portraits.js", "./assets/picks.js", "./assets/trail-world.js", "./assets/tasks.js", "./assets/freed.js", "./assets/quest.js", "./assets/menu.js", "./assets/tokens.js", "./assets/floors.js", "./assets/floor-hub.js", "./assets/floor-hub.css", "./assets/unlock-card.js", "./assets/treasure.css", "./assets/story.css", "./assets/menu.css",
  "./assets/player-panel.js", "./assets/guest-save.js", "./assets/home-board.js", "./assets/guide.js", "./assets/sun.js", "./assets/music.js", "./assets/seats.js", "./assets/hype.js", "./assets/cutin.js", "./assets/combos.js", "./assets/strokes.js", "./assets/takeover.js", "./assets/hype.css", "./assets/home.css",
  "./assets/team-vitals.js", "./assets/entry.js", "./assets/errlog.js", "./assets/back.js", "./assets/failure.js", "./assets/sigils.js", "./assets/boost-art.js", "./assets/gear-art.js", "./assets/cards.css", "./assets/gear.css", "./assets/skill-art.js", "./assets/action-hud.js", "./assets/hud.css", "./assets/market.css", "./assets/wares.js", "./assets/ware-art.js", "./assets/boons.js", "./assets/belt.js", "./assets/second.js", "./assets/finery.js", "./assets/cosmetics.js", "./assets/cosmetic-art.js", "./assets/style-sets.js", "./assets/style-set-data.js", "./assets/style-set-art.js",
  "./assets/store-service.js","./assets/coffers.js","./assets/armory.js","./assets/regalia.js","./assets/gear.js","./assets/loot.js","./assets/podium.js","./assets/raid-play.js","./assets/raid.js","./assets/bonus.js","./assets/rounds.js","./assets/power-menu.js","./assets/sanctums.js","./assets/pursuit.js",
  "./assets/legends.webp","./assets/falcon.webp","./assets/trials.js","./assets/marks.js","./assets/duels.js","./assets/squad.js",
  "./assets/bazaar.css","./assets/dawn-scenes.css","./assets/dawn-scenes.js","./assets/guild-small.webp","./assets/guild-portraits.webp","./assets/trail.js","./assets/dawn.js","./assets/dawn-heroes.js","./assets/spire.js","./assets/market.js","./assets/progression.js",
  "./assets/radiance.js", "./assets/shadow.js", "./assets/surfaces.js", "./assets/steady.js", "./assets/warmup.js", "./assets/minimap.js", "./assets/atmosphere.js", "./assets/rings.js", "./assets/impact.js",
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
  "./assets/voice-clips.js", "./assets/picker.js", "./assets/picker.css",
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

