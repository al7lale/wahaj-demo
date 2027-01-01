// V2 gameplay data. The first ultimate belongs to the discipline, not to the dropped relic.
import {dawn} from "./dawn-heroes.js";
import {adventure,heroes,tree as perks} from "./balance.js";
export const classes = {
  warrior: {
    name: "المحارب",
    weapon: "sword",
    ...heroes.warrior,
    ult: "bolt",
    color: "#ffae52",
    skill: "دوّامة السيف",
    line: "صدّ أمامي مع بداية الضربة ودوّامة تفكّ الحصار",
    icon: "M5 3l8 8-2 2-8-8V3h2Zm14 0h2v2L8 18l-2-2L19 3ZM3 14l7 7M14 21l7-7M4 20l2-2m12 0 2 2m-7-7 5 5 2-2-5-5",
  },
  ninja: {
    name: "النينجا",
    weapon: "star",
    ...heroes.ninja,
    ult: "dark",
    color: "#ac8afe",
    skill: "خطوة الظل",
    line: "نجوم دوّارة، وفي الضربة الثالثة ترمي ثلاثًا",
    icon: "M12 2l2 7 8 3-7 2-3 8-2-7-8-3 7-2Z M11 12a1 1 0 1 0 2 0 1 1 0 1 0-2 0M5 5l3 2m11 12-3-2M19 5l-2 3M5 19l2-3",
  },
  samurai: {
    name: "الساموراي",
    weapon: "katana",
    ...heroes.samurai,
    ult: "fire",
    color: "#ff6656",
    skill: "قطع الفجر",
    line: "اندفع مع كل قطع، وصدّ الهجوم لتقوية قطع الفجر",
    icon: "M3 7q9 6 18 0M5 9l1 9 6-3 6 3 1-9M6 13l-3 6 5 2m10-8 3 6-5 2M8 12l2 1m6-1-2 1M9 7l3-5 3 5",
  },
  mage: {
    name: "الساحر",
    weapon: "staff",
    ...heroes.mage,
    ult: "ice",
    color: "#66e6fc",
    skill: "ختم الصقيع",
    line: "كرات ثلج تجمّد الوحوش لثلاثة أرباع الثانية",
    icon: "M4 21l11-11m-3-3 5-5 5 5-5 5ZM10 5q-3 10 9 9M4 4v5M2 6.5h4M17 17v5m-2.5-2.5h5",
  },
  lancer: {
    name: "فارس الرمح",
    weapon: "spear",
    ...heroes.lancer,
    ult: "volcano",
    color: "#68f0b9",
    skill: "اختراق الصفوف",
    line: "اطعن لصدّ مقذوف أمامي واندفع لفكّ الحصار",
    icon: "M3 21l12-12M11 10l3-5 8-3-3 8-5 3ZM8 11l5 5M5 16l3 3",
  },
  heavy: {
    name: "المقاتل الثقيل",
    weapon: "axe",
    ...heroes.heavy,
    ult: "gravity",
    color: "#ffd866",
    skill: "زلزال الجبل",
    line: "فأس دوّار وقفزة زلزالية ودرع يخفّف القذائف",
    icon: "M4 20 18 6M10 3Q7 9 3 10l5 2 5-6ZM21 14q-6 3-7 7l-2-5 6-5ZM12 5l7 7M16 3l5 5",
  },
  archer:{name:"رامي السهام",weapon:"bow",...heroes.archer,ult:"wind",color:"#7bf6b2",skill:"مطر السهام",line:"سهمان متتابعان وتراجع سريع عند إطلاق المطر",icon:"M4 3Q22 4 21 21L4 3M2 22L21 3M15 3H21V9"},
  dragon:{name:"قرصان التنين",weapon:"fists",...heroes.dragon,ult:"fire",color:"#ff7548",skill:"زئير البحر",line:"قفّازا التنين • لكمة صاعدة وموجة بحرية واستدعاء تنين ناري",icon:"M2 14L7 5L11 9L18 3L16 10L22 14L12 20L4 18Z"},
  shadow:{name:"فارس الظلام",weapon:"pike",...heroes.shadow,ult:"dark",color:"#bd91ff",skill:"دوامة الأرواح",line:"منجل واسع • بعد الدوّامة تمتص ١٢٪ من الضرر كصحة لأربع ثوانٍ",icon:"M5 22L13 3M6 4Q20 1 22 17Q15 7 6 8Z"},
  gunner: {
    name:"رامي البازوكا", weapon:"bazooka",...heroes.gunner,ult:"volcano",color:"#ff9042",
    skill:"وابل الشهب",line:"قذائف تنفجر حول الهدف ومهارة تطلق ثلاث قذائف متفرقة",
    icon:"M2 10h15V7h4v10h-4v-3H2zM7 14v6h3v-6"
  },
};
Object.assign(classes,dawn);
export const tree = {
  heart: { name: "قلب الجمرة", effect: "صحة البطل +٨٪", cost: perks.cost.heart },
  edge: { name: "حدّ النصل", effect: "ضرر الهجمات +٧٪", cost: perks.cost.edge },
  bond: { name: "عهد الأرواح", effect: "صحة الحلفاء +١٥٪", cost: perks.cost.bond, requires: "heart" },
  forge: { name: "حدّاد الشمس", effect: "رتبة إضافية لكل سلاح أسطوري", cost: perks.cost.forge, requires: "edge" },
  echo: { name: "صدى الوقت", effect: "تقليص انتظار المهارة ٨٪", cost: perks.cost.echo, requires: "bond", also: "forge" },
};
const emberKey = "wahaj-ii-embers";
// The stored text each state was last read from or written as.
const known = new WeakMap();
export const count = (n, max = 1000000) => (Number.isSafeInteger(n) && n >= 0 && n <= max ? n : 0);
export function readProgress(store) {
  let raw, text;
  try {
    text = store.getItem(emberKey);
    raw = JSON.parse(text);
  } catch {}
  const points = raw?.points;
  const unlocked = count(raw?.unlocked);
  const state = {
    unlocked,
    suit: count(raw?.suit, unlocked),
    lastDay: count(raw?.lastDay),
    streak: count(raw?.streak),
    points: Number.isSafeInteger(points) && points >= 0 ? points : 0,
    secret: raw?.secret === true,
    levels: {},
  };
  for (const key of Object.keys(tree)) {
    const level = raw?.levels?.[key];
    state.levels[key] = Number.isInteger(level) && level >= 0 && level <= perks.most ? level : 0;
  }
  known.set(state, text);
  return state;
}
// Takes over what another tab has stored since this state was read. While the record is untouched,
// lost or damaged, memory stays: it may hold rewards the device refused. False: storage is unreadable.
export function syncProgress(state, store) {
  try {
    const text = (store ?? localStorage).getItem(emberKey);
    if (!text || text === known.get(state)) return true;
    try {
      if (!JSON.parse(text)?.levels) return true;
    } catch {
      return true;
    }
    Object.assign(state, readProgress({ getItem: () => text }));
    known.set(state, text);
    return true;
  } catch {
    return false;
  }
}
export function price(state, key) {
  const node = tree[key],
    rank = state.levels[key];
  if (!node || rank >= perks.most || [node.requires, node.also].some((parent) => parent && !state.levels[parent]))
    return null;
  return node.cost + rank * perks.step;
}
export function buy(state, key) {
  const cost = price(state, key);
  if (cost === null || cost > state.points) return false;
  state.points -= cost;
  state.levels[key]++;
  return true;
}
export function saveProgress(state, store) {
  try {
    const text = JSON.stringify(state);
    (store ?? localStorage).setItem(emberKey, text);
    known.set(state, text);
    return true;
  } catch {
    return false;
  }
}
// Unbounded health with a gentler slope after the first boss cycle. Speed has a hard ceiling.
export function difficulty(wave) {
  const w = Math.max(0, wave - 1), { life, hit, speed } = adventure;
  return {
    life: 1 + life.wave * w + life.early * Math.min(w, life.earlyWaves) + life.fifth * Math.floor(w / 5),
    power: 1 + hit.wave * w + hit.root * Math.sqrt(w) + hit.fifth * Math.floor(w / 5),
    speed: 1 + (speed.most * w) / (w + speed.half),
  };
}
export function rareRealm(wave, previous, roll = Math.random()) {
  if (wave < 3 || previous === "mirage" || previous === "abyss") return null;
  return roll < 0.055 ? "mirage" : roll < 0.11 ? "abyss" : null;
}
export function resonance(first, second) {
  const frost = ["ice", "crescent"],
    radiant = ["sun", "wings"];
  const kits = [first.kit, second.kit];
  if (kits.some((k) => frost.includes(k))) return "صقيع الغسق";
  if (kits.some((k) => radiant.includes(k))) return "شمس الشفاء";
  return "رعد الرماد";
}
