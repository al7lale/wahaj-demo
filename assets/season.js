import {en,tr} from "./locale.js";
import {rich} from "./chest-art.js";
const get = (id) => document.getElementById(id);
const month = () => new Date().toISOString().slice(0, 7);
const day = () => new Date().toISOString().slice(0, 10);
export function tier(w) {
  return ["برونزي", "فضي", "ذهبي", "ماسي", "أسطوري"][[5, 10, 20, 30].filter((v) => w >= v).length];
}
export function flag(c) {
  return /^[A-Z]{2}$/.test(c) && c !== "ZZ"
    ? Array.from(c, (x) => String.fromCodePoint(127397 + x.charCodeAt(0))).join("")
    : "";
}
export function alias(s) {
  return typeof s === "string"
    ? s
        .replace(/[^\p{L}\p{M}\p{N}_ -]/gu, "")
        .trim()
        .slice(0, 16)
    : "";
}
const key = "wahaj-season-1";
const fresh = () => ({
  month: month(),
  gems: 0,
  day: day(),
  free: 15,
  solo: null,
  team: null,
  country: "ZZ",
  friends: [],
  titles: [],
  reward: 0,
});
export function ledger() {
  let data = fresh();
  try {
    Object.assign(data, JSON.parse(localStorage.getItem(key)));
  } catch {}
  if (data.month !== month())
    data = { ...fresh(), gems: data.gems, country: data.country, secret: data.secret, friends: data.friends };
  if (data.day !== day()) {
    data.day = day();
    data.free = 15;
  }
  return data;
}
function persist(data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
export function continueGame(g) {
  if (g.mode !== "defeat" || g.training || g.party?.slot || g.possessed) return false;
  const data = ledger();
  if (data.free > 0) data.free--;
  else if (data.gems > 0) data.gems--;
  else return false;
  if (!persist(data)) return false;
  g.assisted = true;
  g.mode = "playing";
  g.paused = false;
  g.endDelay = 0;
  g.hitStop = 0;
  if (g.party) g.party.revive();
  else g.resetHero(g.active(), true);
  for (const h of g.friendlies())
    if (h.kind === "hero") {
      h.iFrame = 3;
      h.hp = h.maxHp;
    }
  g.banner("استكمال حر", "عودة الأبطال", "حماية ٣ ثوانٍ · خارج التصنيف", 1.5);
  return true;
}
export function record(g, winner = false) {
  if (
    g.trial || g.training ||
    g.assisted ||
    g.party?.players.some((p) => p.bot) ||
    g.season !== month() ||
    typeof window === "undefined" ||
    /[?&](debug|shot)(=|&|$)/.test(location.search)
  )
    return;
  const p = g.party?.players[g.party.slot],
    mode = p ? "team" : "solo";
  const d = ledger(),
    v = d[mode] || { wave: 0, kills: 0, saves: 0 };
  v.wave = Math.max(v.wave, g.wave);
  v.kills = Math.max(v.kills, p ? p.kills : g.defeated + g.recruited);
  v.saves = Math.max(v.saves, p?.revives || 0);
  d[mode] = v;
  const level = Math.floor((g.wave - (winner ? 0 : 1)) / 5);
  if (level > d.reward) {
    d.gems += level - d.reward;
    d.reward = level;
    g.notify(en?"Season reward: +1 :star: Revival Star":"مكافأة الموسم: +١ :star: نجمة إنقاذ");
  }
  if (v.saves >= 3 && !d.titles.includes("منقذ الفريق")) d.titles.push("منقذ الفريق");
  if (winner && g.wave % 5 === 0 && (!p || p.index === g.champion) && !d.titles.includes("صائد الزعماء"))
    d.titles.push("صائد الزعماء");
  persist(d);
}
export function showContinue(g) {
  const b = get("rally");
  if (!b || !b.hidden) return;
  const d = ledger();
  b.hidden = false;
  b.disabled = !!g.party?.slot || !!g.possessed || (!d.free && !d.gems);
  // One star, one more try. Shop gems are never spent here.
  rich(b, en && d.free && !g.party?.slot ? "Continue · "+d.free+" free today" : g.party?.slot
    ? tr("الاستكمال بيد المضيف")
    : d.free
      ? "استكمال حر · " + d.free + " مجاني اليوم"
      : d.gems
        ? (en?"Continue · 1 :star: Revival Star":"استكمال حر · :star: نجمة إنقاذ واحدة")
        : tr("انتهت المحاولات اليوم"));
}
export function setupSeason(g) {
  const dialog = get("league"),
    country = get("nation"),
    status = get("rank-status"),
    nick = get("nickname");
  const local=location.hostname==="appassets.androidplatform.net"||!!document.querySelector('meta[name="wahaj-lan"]');
  const regions = new Intl.DisplayNames([en?"en":"ar"], { type: "region" });
  const codes = "AE SA KW OM BH QA EG JO IQ SY LB PS YE SD LY TN DZ MA MR SO DJ KM".split(" ");
  for (let i = 0; i < 676; i++) {
    const c = String.fromCharCode(65 + Math.floor(i / 26), 65 + (i % 26));
    if (!codes.includes(c) && c !== "ZZ" && regions.of(c) !== c) codes.push(c);
  }
  for (const c of codes) country.add(new Option(flag(c) + " " + regions.of(c), c));
  const d = ledger();
  country.value = d.country;
  if (!d.secret)
    d.secret = Array.from(crypto.getRandomValues(new Uint8Array(24)), (x) =>
      x.toString(16).padStart(2, "0"),
    ).join("");
  persist(d);
  let pin = "";
  crypto.subtle?.digest("SHA-256", new TextEncoder().encode(d.secret)).then((buf) => {
    pin = Array.from(new Uint8Array(buf).slice(0, 5), (x) => x.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase();
    get("pin").textContent = pin;
  });
  const mode = () => get("rank-mode").value;
  function paint() {
    const d = ledger(),
      best = d[mode()] || { wave: 0, kills: 0, saves: 0 };
    rich(get("rank-me"), [
      tr(tier(best.wave)),
      (en?"Round ":"جولة ") + best.wave,
      (en?"Monsters ":"وحوش ") + best.kills,
      (en?"Revives ":"إنعاش ") + best.saves,
      ":star: " + (en?"Revival Stars ":"نجوم الإنقاذ ") + d.gems,
      ...d.titles.map(tr),
      ...(g.account?.state.gear?.hunts?[(en?"✦ Eclipse hunter":"✦ صيّاد الكسوف")+" ×"+g.account.state.gear.hunts]:[]),
    ].join(" · "));
    get("rank-me").dataset.tier = tier(best.wave);
    get("season-label").textContent = en ? "Season "+d.month+" · Free continues today "+d.free : "موسم " + d.month + " · " + d.free + " استكمال مجاني اليوم";
    get("unpublish").disabled=local;
    get("publish-score").disabled = local || !best.kills && !best.saves && best.wave < 2;
  }
  function save() {
    const d = ledger();
    d.country = country.value;
    persist(d);
    const input = get("hero-name");
    g.setProfile(!!g.avatarIndex, nick.value, g.heroWeapon, g.arenaSize);
    // Show the name that was really saved, here and on the home leaderboard.
    input.value = nick.value = g.heroName;
    input.dataset.touched = "1";
    g.paintHome?.();
  }
  let serial = 0;
  async function load() {
    const id = ++serial;
    paint();
    const d = ledger(),
      scope = get("rank-scope").value;
    const list = get("rank-list");
    list.replaceChildren();
    if(local){
      status.textContent=en?"Local game · Your results are saved on this device. Online standings are unavailable.":"لعب محلي · سجلك محفوظ على الجهاز. الترتيب العام غير متاح هنا.";
      return;
    }
    const params = new URLSearchParams({ mode: mode(), sort: get("rank-sort").value });
    if (scope === "country") {
      if (country.value === "ZZ") {
        status.textContent = tr("اختر علم دولتك أولًا");
        return;
      }
      params.set("country", country.value);
    }
    if (scope === "friends") params.set("friends", [pin, ...d.friends].join(","));
    status.textContent = tr("جارٍ تحميل الترتيب…");
    try {
      const r = await fetch("./ranks?" + params, { cache: "no-store" });
      const data = await r.json();
      if (id !== serial) return;
      status.textContent = data.rows.length
        ? tr("أفضل نتائج الموسم · جولة / وحوش / إنعاش")
        : tr("لا توجد نتائج منشورة هنا بعد");
      data.rows.forEach((row, i) => {
        const item = document.createElement("li");
        item.textContent =
          i +
          1 +
          " · " +
          flag(row.country) +
          " " +
          row.nickname +
          " · " +
          tr(tier(row.wave)) +
          " · " +
          [row.wave, row.kills, row.saves].join(" / ");
        item.title = row.pin;
        item.dataset.self = String(row.pin === pin);
        list.append(item);
      });
    } catch {
      if (id === serial) status.textContent = tr("الترتيب غير متاح حاليًا · سجلك على الجهاز");
    }
  }
  async function publish(method) {
    save();
    const d = ledger();
    if (!d.secret) return;
    get("publish-score").disabled = true;
    try {
      const r = await fetch("./ranks?mode=" + mode(), {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key: d.secret,
          nickname: get("hero-name").value,
          country: d.country,
          month: d.month,
          ...d[mode()],
        }),
      });
      if (!r.ok) throw Error();
      await load();
      status.textContent = method === "DELETE" ? tr("حُذفت نتائجك العامة") : tr("نُشرت نتيجتك في الموسم");
    } catch {
      status.textContent = tr("تعذّر تحديث الترتيب");
    } finally {
      paint();
    }
  }
  const title=local?(en?"My scores":"نتائجي"):(en?"Leaderboard":"الترتيب");
  dialog.querySelector("h2").textContent=title;
  if(local){
    for(const id of ["friend","publish-score","pin"])get(id).parentElement.hidden=true;
    for(const id of ["rank-scope","rank-sort"])get(id).hidden=true;
    get("publish-score").parentElement.previousElementSibling.hidden=true;
  }
  get("open-league").onclick = () => {
    nick.value = get("hero-name").value;
    dialog.showModal();
    load();
  };
  get("close-league").onclick = () => {
    save();
    dialog.close();
  };
  get("publish-score").onclick = () => publish("POST");
  get("unpublish").onclick = () => {
    if (confirm(tr("حذف كل نتائج هذا المعرّف من الترتيب العام؟"))) publish("DELETE");
  };
  get("add-pin").onclick = () => {
    const d = ledger(),
      v = get("friend").value.trim().toUpperCase();
    if (!/^[0-9A-F]{10}$/.test(v) || v === pin) {
      status.textContent = tr("تحقق من رمز صديقك");
      return;
    }
    d.friends = [v, ...d.friends.filter((x) => x !== v)].slice(0, 20);
    persist(d);
    get("rank-scope").value = "friends";
    load();
  };
  for (const id of ["rank-mode", "rank-sort", "rank-scope", "nation"]) get(id).onchange = load;
  get("rally").onclick = () => {
    if (continueGame(g)) {
      get("end").classList.remove("on");
      get("rally").hidden = true;
    }
  };
}
