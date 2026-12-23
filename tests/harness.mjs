import { readFile } from "node:fs/promises";
import { Wx, ox } from "../assets/game.js";
import { w_ as GLTFLoader, M0 as Scene, Qe as Group } from "../assets/three-runtime.js";

// Exercise the actual skeletons, animation mixers, game simulation and AI without a GPU.
// Only bitmap decoding, visual effects and persistent browser storage are stubbed.
const saved = new Map();
globalThis.localStorage = {
  getItem: (key) => saved.get(key),
  setItem: (key, value) => saved.set(key, value),
};
globalThis.self = globalThis;
globalThis.createImageBitmap = async () => ({ width: 1, height: 1 });
const library = await ox(async (file) => {
  const buffer = await readFile(new URL("../models/" + file, import.meta.url));
  return new GLTFLoader().parseAsync(
    buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength),
    "",
  );
});
const visual = { dispose() {}, update() {}, set() {} };
const effects = new Proxy(
  { makeOrb: () => new Group() },
  { get: (target, name) => target[name] ?? (() => visual) },
);
const idle = { x: 0, y: 0, ult: -1 };
function run(job = "warrior") {
  const game = new Wx(new Scene(), effects, library);
  game.boxRandom=()=>1; // Keep optional timed hunts deterministic unless explicitly requested.
  game.discipline = job;
  game.startRun();
  return game;
}
function tick(game, frames, input = idle) {
  for (let i = 0; i < frames; i++) {
    const dt = 1 / 60;
    game.hitStop = Math.max(0, game.hitStop - dt);
    game.update(game.hitStop ? 0 : dt * game.timeScale, dt, input);
  }
}
export {run,tick,saved,idle,Wx};
