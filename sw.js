const PREFIX = "wahaj-ii:" + self.registration.scope + ":";
const CACHE = PREFIX + "131";
const PRECACHE = [
  "./assets/chest-art.js", "./assets/chest-pick.js", "./assets/prizes.js", "./assets/portraits.js", "./assets/trail-world.js", "./assets/tasks.js", "./assets/freed.js", "./assets/quest.js", "./assets/menu.js", "./assets/treasure.css", "./assets/story.css", "./assets/menu.css",
  "./assets/player-panel.js", "./assets/guest-save.js", "./assets/home-board.js", "./assets/guide.js", "./assets/sun.js", "./assets/music.js", "./assets/seats.js", "./assets/hype.js", "./assets/cutin.js", "./assets/combos.js", "./assets/takeover.js", "./assets/hype.css", "./assets/home.css",
  "./assets/team-vitals.js", "./assets/entry.js", "./assets/errlog.js", "./assets/back.js", "./assets/failure.js", "./assets/sigils.js", "./assets/boost-art.js", "./assets/gear-art.js", "./assets/cards.css", "./assets/gear.css", "./assets/skill-art.js", "./assets/action-hud.js", "./assets/hud.css", "./assets/market.css", "./assets/wares.js", "./assets/ware-art.js", "./assets/boons.js", "./assets/belt.js", "./assets/second.js", "./assets/finery.js",
  "./assets/store-service.js","./assets/coffers.js","./assets/armory.js","./assets/regalia.js","./assets/gear.js","./assets/loot.js","./assets/podium.js","./assets/raid-play.js","./assets/raid.js","./assets/bonus.js","./assets/rounds.js","./assets/power-menu.js","./assets/sanctums.js","./assets/pursuit.js",
  "./assets/legends.webp","./assets/falcon.webp","./assets/trials.js","./assets/marks.js","./assets/duels.js","./assets/squad.js",
  "./assets/bazaar.css","./assets/dawn-scenes.css","./assets/dawn-scenes.js","./assets/guild-small.webp","./assets/guild-portraits.webp","./assets/trail.js","./assets/dawn.js","./assets/dawn-heroes.js","./assets/spire.js","./assets/market.js","./assets/progression.js",
  "./assets/radiance.js", "./assets/shadow.js", "./assets/atmosphere.js", "./assets/rings.js", "./assets/impact.js",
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

