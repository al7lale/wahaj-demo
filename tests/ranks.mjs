import { DatabaseSync } from "node:sqlite";
import { ranks } from "../worker/index.js";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const db = new DatabaseSync(":memory:");
db.exec(readFileSync("drizzle/0000_ranks.sql", "utf8"));
const env = {
  prepare(sql) {
    const p = db.prepare(sql);
    return {
      bind(...args) {
        return { run: () => p.run(...args), all: () => ({ results: p.all(...args) }) };
      },
    };
  },
};
const url = "https://test.invalid";
const send = (method, data, query = "") =>
  ranks(
    new Request(url + "/ranks?" + query, {
      method,
      headers: { origin: url, "content-type": "application/json" },
      body: JSON.stringify(data),
    }),
    env,
  );
const data = {
  month: new Date().toISOString().slice(0, 7),
  nickname: "راشد",
  key: "a".repeat(48),
  country: "AE",
  wave: 5,
  kills: 30,
  saves: 0,
};
const { pin } = await (await send("POST", data)).json();
assert.equal(pin.length, 10);
await send("POST", { ...data, kills: 4 });
assert.equal((await send("POST", { ...data, kills: 400 })).status, 400);
assert.equal((await send("POST", { ...data, nickname: "<bad>" })).status, 400);
await send("POST", { ...data, key: "b".repeat(48), country: "SA", kills: 39 });
const rows = async (q) => (await (await send("GET", undefined, q)).json()).rows;
assert.equal((await rows("sort=kills"))[0].kills, 39);
assert.equal((await rows("friends=" + pin))[0].kills, 30);
assert.equal((await rows("country=AE")).length, 1);
assert.equal((await rows("mode=team")).length, 0);
await send("DELETE", data);
assert.equal((await rows("country=AE")).length, 0);
console.log("Season, pin, filters, best score, validation and withdrawal passed");
