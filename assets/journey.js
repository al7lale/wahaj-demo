// Local calendar days avoid resetting a streak around UTC midnight or daylight saving.
export function dayNumber(now = new Date()) {
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000;
}
export function daily(state, day = dayNumber()) {
  const claimed = state.lastDay >= day;
  const streak = claimed ? state.streak : state.lastDay === day - 1 ? state.streak + 1 : 1;
  const slot = (streak - 1) % 7;
  return { claimed, streak, slot, amount: [1, 1, 2, 1, 2, 2, 4][slot] };
}
export function claim(state, day = dayNumber()) {
  const prize = daily(state, day);
  if (prize.claimed) return false;
  state.points += prize.amount;
  state.streak = prize.streak;
  state.lastDay = day;
  return true;
}
// Shop IDs are negative so they can never collide with wave rewards.
export const wardrobe = [
  {id:-1,name:"ريش العنقاء",en:"Phoenix plumes",color:"#eb4525",trim:"#ffcf53",shape:1,coins:80},
  {id:-2,name:"حارس المرجان",en:"Coral sentinel",color:"#008f99",trim:"#ff9578",shape:3,coins:120},
  {id:-3,name:"تاج الشفق",en:"Aurora crown",color:"#4845df",trim:"#50ffdb",shape:2,gems:150,coins:180},
  {id:-4,name:"أجنحة الكسوف",en:"Eclipse wings",color:"#551584",trim:"#ffb846",shape:4,gems:250,coins:260},
  {id:-5,name:"درع الزمرد",en:"Emerald plate",color:"#076946",trim:"#d9fb75",shape:2,gems:150,coins:180},
  {id:-6,name:"ملاك الصقيع",en:"Frost seraph",color:"#238de8",trim:"#f3fcff",shape:4,gems:250,coins:260}
];
export function costume(index) {
  if(index<0)return wardrobe.find(item=>item.id===index)??costume(0);
  if (!index) return { name: "الزي الأصلي", color: "#dfb885", trim: "#fff6d5", shape: 0 };
  const shape = 1 + ((index - 1) % 4);
  const name = ["", "أجنحة الفجر", "تاج الجليد", "درع العقيق", "هالة الليل"][shape];
  const tier = Math.ceil(index / 4);
  const hue = ([0, 164, 212, 348, 270][shape] + (tier - 1) * 137) % 360;
  return {
    shape,
    name: tier === 1 ? name : name + " · " + tier,
    color: "hsl(" + hue + ",78%,54%)",
    trim: "hsl(" + ((hue + 48) % 360) + ",90%,78%)",
  };
}
export function milestone(state, wave) {
  const index = Math.floor(wave / 3);
  if (index <= state.unlocked) return null;
  state.unlocked = index;
  return costume(index);
}
export const elements = ["bolt", "wind", "fire", "ice", "gravity", "dark", "quake", "volcano"];
export function icon(el, id) {
  const index = elements.indexOf(id);
  el.classList.add("element-icon");
  el.setAttribute("aria-hidden", "true");
  el.style.backgroundPosition = ((index % 4) * 100) / 3 + "% " + (index < 4 ? 0 : 100) + "%";
}
