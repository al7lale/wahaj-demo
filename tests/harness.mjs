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
// The browser loop keeps a quick tap alive through an impact freeze: endFrame(keepActions) holds
// every edge action until a frame the simulation actually runs. Mirror that here, per game.
const taps = ["light", "dodge", "skill", "second", "finisher"];
const latched = new WeakMap();
function frame(game, input) {
  const dt = 1 / 60,
    held = latched.get(game),
    next = { ...input };
  if (held) {
    for (const key of taps) next[key] ||= held[key];
    if (!(next.ult >= 0)) next.ult = held.ult;
  }
  game.hitStop = Math.max(0, game.hitStop - dt);
  // Same rule as the browser loop, judged before the update.
  const keep = game.hitStop > 0 && !game.shotHold && !game.paused && !game.party?.slot;
  game.update(game.hitStop ? 0 : dt * game.timeScale, dt, next);
  if (keep && (taps.some((key) => next[key]) || next.ult >= 0)) latched.set(game, next);
  else latched.delete(game);
}
function tick(game, frames, input = idle) {
  for (let i = 0; i < frames; i++) frame(game, input);
  // A tap on a frozen frame lands when the freeze ends, at most a few frames later.
  // Let it land before the caller inspects the result.
  while (latched.has(game)) frame(game, idle);
}
// Practice is only for heroes the player has. In memory only, nothing is saved.
const own=(g,...jobs)=>{for(const job of jobs)g.account.state.unlocks[job]=true;if(jobs.includes("gunner"))g.gunnerUnlocked=true;return g};
export {run,tick,saved,idle,Wx,own};
