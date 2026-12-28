import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

test("service worker precaches playable assets, limits cleanup to its own scope, and falls back offline", async () => {
  const scope = "https://fixture.invalid/second/";
  const origin = new URL(scope).origin;
  const handlers = {},
    cacheFiles = new Map(),
    deleted = [];
  let current;
  const localCache = {
    async addAll(names) {
      for (const name of names)
        cacheFiles.set(
          new URL(name, scope).href,
          await readFile(new URL(name === "./" ? "../index.html" : "../" + name, import.meta.url)),
        );
    },
    async match(req) {
      return cacheFiles.get(new URL(req.url || req, scope).href);
    },
  };
  const caches = {
    open: async (name) => {
      current = name;
      return localCache;
    },
    keys: async () => [
      current,
      "wahaj-visual-v11",
      "wahaj-ii:" + scope + ":old",
      "wahaj-ii:" + origin + "/another/:1",
    ],
    delete: async (key) => deleted.push(key),
  };
  const self = {
    registration: { scope },
    location: { origin },
    skipWaiting() {},
    clients: { claim() {} },
    addEventListener: (key, fn) => (handlers[key] = fn),
  };
  vm.runInNewContext(await readFile(new URL("../sw.js", import.meta.url), "utf8"), {
    caches,
    self,
    URL,
    Response,
    fetch: async () => {
      throw Error("offline");
    },
  });
  let pending;
  for (const type of ["install", "activate"]) {
    handlers[type]({ waitUntil: (p) => (pending = p) });
    await pending;
  }
  assert.deepEqual(deleted, ["wahaj-ii:" + scope + ":old"]);
  for (const file of [
    "models/knight.glb",
    "models/regalia.glb",
    "models/staff.glb",
    "assets/game.js",
    "assets/journey.js",
    "assets/champions.webp",
    "assets/elements.webp",
    "assets/arts.js",
    "assets/rooms.js",
    "assets/party.js", "assets/shadow.js", "assets/radiance.js",
    "assets/lan.js",
    "assets/peerjs.min.js",
    "assets/sunstone.webp",
    "assets/three-runtime.js",
    "missing/page",
  ]) {
    handlers.fetch({
      request: { url: scope + file, method: "GET", mode: file.startsWith("missing") ? "navigate" : "cors" },
      respondWith: (p) => (pending = p),
    });
    assert.ok((await pending).length > 100, file);
  }
  handlers.fetch({
    request: { url: origin + "/main/", method: "GET" },
    respondWith: () => assert.fail("cross-scope request"),
  });
});
