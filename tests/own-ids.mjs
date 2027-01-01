// The 3D library draws the number of every object it makes from Math.random, the same dice the fight rolls. Then a
// build that makes fewer objects plays another fight, although no rule changed. Here those numbers get dice of their
// own, so a seeded fight depends on the rules alone. Load this before the game: node --import ./tests/own-ids.mjs ...
import {registerHooks} from "node:module";
let n=7;
globalThis.idRandom=()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
registerHooks({load(url,context,next){
 const found=next(url,context);
 return url.endsWith("/assets/three-runtime.js")?{...found,source:String(found.source).replaceAll("Math.random()","idRandom()")}:found;
}});
