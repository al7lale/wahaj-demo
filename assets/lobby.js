import { classes, tree, price, buy, saveProgress } from "./embers.js";
const get = (id) => document.getElementById(id);
export function setupLobby(game, ult, preferences, applyQuality, chime) {
  const state = game.progress;
  const remember = () => {
    try {
      localStorage.setItem("wahaj-ii-options", JSON.stringify(preferences));
    } catch {}
  };
  const select = (key) => {
    const choice = classes[key];
    game.discipline = key;
    preferences.job = key;
    for (const b of get("classes").children) b.setAttribute("aria-pressed", String(b.dataset.key === key));
    get("skill-name").textContent = choice.skill;
    get("ult-name").textContent = "القاضية · " + ult(choice.ult).name;
    get("class-line").textContent = choice.line;
    remember();
  };
  for (const [key, info] of Object.entries(classes)) {
    const card = document.createElement("button");
    card.type = "button";
    card.dataset.key = key;
    card.innerHTML =
      '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + info.icon + '"/></svg>' + info.name;
    card.onclick = () => {
      select(key);
      chime();
    };
    get("classes").append(card);
  }
  select(Object.hasOwn(classes, preferences.job) ? preferences.job : "warrior");
  function redraw() {
    get("points").textContent = state.points;
    get("wallet").textContent = "رصيد الجمر · " + state.points;
    get("secret").textContent = state.secret
      ? "رجع الزمن مفتوح · التفادي المثالي يعيد المهارة ويزيد الضرر"
      : "موهبة خفية · أتقن التفادي ثلاث مرات في محاولة واحدة";
    get("branches").replaceChildren();
    for (const [key, node] of Object.entries(tree)) {
      const choice = document.createElement("button");
      const cost = price(state, key),
        rank = state.levels[key];
      choice.disabled = cost === null || state.points < cost;
      const needs = [node.requires, node.also].filter((k) => k && !state.levels[k]).map((k) => tree[k].name);
      const status = rank === 3 ? "مكتمل" : needs.length ? "يتطلّب " + needs.join(" و ") : "الكلفة · " + cost;
      choice.innerHTML =
        node.name + " " + rank + "/3<small>" + node.effect + "</small><small>" + status + "</small>";
      choice.onclick = () => {
        if (!buy(state, key)) return;
        chime();
        redraw();
        if (!saveProgress(state)) get("wallet").textContent += " · تعذّر الحفظ الدائم";
      };
      get("branches").append(choice);
    }
  }
  redraw();
  for (const id of ["tree", "options"]) {
    const dialog = get(id);
    get("open-" + id).onclick = () => {
      redraw();
      dialog.showModal();
    };
    dialog.querySelector(".accept").onclick = () => dialog.close();
  }
  get("quality").value = preferences.quality;
  get("quality").onchange = (e) => {
    preferences.quality = e.target.value;
    applyQuality();
    remember();
  };
  for (const key of ["music", "motion", "fps-toggle"]) {
    const el = get(key);
    el.checked = preferences[key];
    el.onchange = () => {
      preferences[key] = el.checked;
      remember();
      get("fps").hidden = !preferences["fps-toggle"];
    };
  }
  get("fps").hidden = !preferences["fps-toggle"];
  get("start").textContent = "ابدأ القتال";
  get("start").disabled = false;
  return redraw;
}
