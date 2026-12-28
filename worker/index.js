// Public opt-in, pseudonymous playtest results. The client still simulates combat.
export async function ranks(request, db) {
  const u = new URL(request.url),
    q = u.searchParams,
    month = new Date().toISOString().slice(0, 7);
  const reply = (body, status = 200) =>
    Response.json(body, { status, headers: { "cache-control": "no-store" } });
  const mode = q.get("mode") === "team" ? "team" : "solo";
  if (request.method === "GET") {
    const country = q.get("country") || "";
    const friends = (q.get("friends") || "")
      .split(",")
      .filter((x) => /^[A-F0-9]{10}$/.test(x))
      .slice(0, 21);
    const sort =
      { kills: "kills", saves: "saves" }[
        q.get("sort") === "kills" ? "kills" : q.get("sort") === "saves" ? "saves" : ""
      ] || "wave";
    const sql =
      "SELECT pin,nickname,country,wave,kills,saves FROM rankings WHERE season=? AND mode=?" +
      (country ? " AND country=?" : "") +
      (friends.length ? " AND pin IN (" + friends.map(() => "?").join(",") + ")" : "") +
      " ORDER BY " +
      sort +
      " DESC,wave DESC,kills DESC,saves DESC,pin LIMIT 50";
    const rows = await db
      .prepare(sql)
      .bind(month, mode, ...(country ? [country] : []), ...friends)
      .all();
    return reply({ month, rows: rows.results });
  }
  if (
    !["POST", "DELETE"].includes(request.method) ||
    request.headers.get("origin") !== u.origin ||
    request.headers.get("content-type") !== "application/json" ||
    Number(request.headers.get("content-length")) > 1024
  )
    return reply({}, 403);
  const data = await request.json().catch(() => null);
  if (!data || !/^[0-9a-f]{48}$/.test(data.key)) return reply({}, 400);
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(data.key));
  const pin = Array.from(new Uint8Array(digest).slice(0, 5), (x) => x.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
  if (request.method === "DELETE") {
    await db.prepare("DELETE FROM rankings WHERE pin=?").bind(pin).run();
    return reply({ pin });
  }
  const { nickname, country, wave, kills, saves } = data;
  if (
    data.month !== month ||
    typeof nickname !== "string" ||
    !/^([\p{L}\p{M}\p{N}_ -]){1,16}$/u.test(nickname) ||
    !nickname.trim() ||
    typeof country !== "string" ||
    !/^[A-Z]{2}$/.test(country) ||
    ![wave, kills, saves].every(Number.isSafeInteger) ||
    wave < 1 ||
    wave > 100000 ||
    kills < 0 ||
    kills > 60 * wave ||
    saves < 0 ||
    saves > 6 * wave ||
    (!kills && !saves && wave === 1) ||
    (mode === "solo" && saves)
  )
    return reply({}, 400);
  await db
    .prepare(
      "INSERT INTO rankings VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(season,mode,pin) DO UPDATE SET nickname=excluded.nickname,country=excluded.country,wave=max(wave,excluded.wave),kills=max(kills,excluded.kills),saves=max(saves,excluded.saves)",
    )
    .bind(month, pin, nickname, country, wave, kills, saves, mode)
    .run();
  return reply({ pin });
}
export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === "/ranks") return ranks(request, env.DB);
    const file = files[path === "/" ? "/index.html" : path];
    if (!Array.isArray(file)) return new Response("Missing", { status: 404 });
    const [mime, base] = file;
    return new Response(
      request.method === "HEAD" ? null : Uint8Array.from(atob(base), (c) => c.charCodeAt(0)),
      { headers: { "content-type": mime, "cache-control": "no-cache", "x-content-type-options": "nosniff" } },
    );
  },
};
