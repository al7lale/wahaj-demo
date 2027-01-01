import { elementSigil } from "./sigils.js";
import { syncProgress } from "./embers.js";
import {looks} from "./balance.js";
// Local calendar days avoid resetting a streak around UTC midnight or daylight saving.
export function dayNumber(now = new Date()) {
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000;
}
// The day a player lands on after `missed` whole days away. The first missed day is free, each further
// one steps back a single tile, and a finished week is never taken away or paid twice.
export function nextDay(streak, missed) {
  const next = streak + 1, week = next - (next - 1) % 7;
  return Math.max(week, next - Math.max(0, missed - 1));
}
export function daily(state, day = dayNumber()) {
  const claimed = state.lastDay >= day;
  const streak = claimed ? state.streak : nextDay(state.streak, day - state.lastDay - 1);
  const slot = (streak - 1) % 7;
  return { claimed, streak, slot, amount: [1, 1, 2, 1, 2, 2, 4][slot] };
}
// Gift days already kept. One missed day costs nothing; a longer break steps back a little.
export function claimedDays(state, day = dayNumber()) {
  const { claimed, streak } = daily(state, day);
  return claimed ? streak : streak - 1;
}
export function claim(state, day = dayNumber()) {
  const prize = daily(state, day);
  if (prize.claimed) return false;
  state.points += prize.amount;
  state.streak = prize.streak;
  state.lastDay = day;
  return true;
}
// The gift lives in two records: gold and gems in the expedition save, embers and the streak in
// their own. The expedition save is written first and carries a note of the embers still owed,
// so a refused or interrupted second write can always be finished, today or on a later day.
export const giftOwed = (state, account) => account.state.gift?.day > state.lastDay ? account.state.gift : null;
// Another tab may have paid the note or moved on, so both records are read again first.
export function settleGift(state, account, save, sync = syncProgress) {
  account.refresh();
  const current = sync(state);
  const due = giftOwed(state, account);
  if (!due) return true;
  if (!current) return false;
  const { points, streak, lastDay } = state;
  state.points += due.embers;
  state.streak = due.streak;
  state.lastDay = due.day;
  if (save(state)) return true;
  Object.assign(state, { points, streak, lastDay });
  return false;
}
// True only when every part of today's gift is on the device.
export function claimGift(state, account, save, day = dayNumber(), sync = syncProgress) {
  if (!settleGift(state, account, save, sync)) return false;
  const prize = daily(state, day);
  if (prize.claimed) return true;
  if (account.login(prize.streak, prize.amount)) return settleGift(state, account, save, sync);
  if (account.blocked || account.state.login < day) return false;
  // An older release already paid today's gold but lost the embers. Finish that gift.
  const { points, streak, lastDay } = state;
  claim(state, day);
  if (save(state)) return true;
  Object.assign(state, { points, streak, lastDay });
  return false;
}
// Shop IDs are negative so they can never collide with wave rewards.
export const wardrobe = [
  {id:-11,name:"رحالة الصحراء",en:"Dune wanderer",color:"#b9622d",trim:"#4cfde3",shape:1,...looks.costumes[-11]},
  {id:-12,name:"رداء الياقوت",en:"Ruby robes",color:"#8a1458",trim:"#fff0c2",shape:3,...looks.costumes[-12]},
  {id:-13,name:"رائد السديم",en:"Nebula scout",color:"#342284",trim:"#eb85ff",shape:7,...looks.costumes[-13]},
  {id:-14,name:"رياح الزيتون",en:"Olive winds",color:"#234629",trim:"#caff54",shape:6,...looks.costumes[-14]},
  {id:-7,name:"درع الكسوف الملكي",en:"Royal eclipse",color:"#391549",trim:"#ffa02d",shape:5,...looks.costumes[-7]},
  {id:-8,name:"فارس السراب الذهبي",en:"Golden mirage",color:"#955917",trim:"#fff286",shape:6,...looks.costumes[-8]},
  {id:-9,name:"محارب البلور الليلي",en:"Midnight crystal",color:"#1c2078",trim:"#64efff",shape:7,...looks.costumes[-9]},
  {id:-10,name:"العاصفة النارية",en:"Firestorm",color:"#962723",trim:"#ff673c",shape:8,...looks.costumes[-10]},
  {id:-1,name:"ريش العنقاء",en:"Phoenix plumes",color:"#eb4525",trim:"#ffcf53",shape:1,...looks.costumes[-1]},
  {id:-2,name:"حارس المرجان",en:"Coral sentinel",color:"#008f99",trim:"#ff9578",shape:3,...looks.costumes[-2]},
  {id:-3,name:"تاج الشفق",en:"Aurora crown",color:"#4845df",trim:"#50ffdb",shape:2,...looks.costumes[-3]},
  {id:-4,name:"أجنحة الكسوف",en:"Eclipse wings",color:"#551584",trim:"#ffb846",shape:4,...looks.costumes[-4]},
  {id:-5,name:"درع الزمرد",en:"Emerald plate",color:"#076946",trim:"#d9fb75",shape:2,...looks.costumes[-5]},
  {id:-6,name:"ملاك الصقيع",en:"Frost seraph",color:"#238de8",trim:"#f3fcff",shape:4,...looks.costumes[-6]}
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
// For badges refreshed by the HUD loop: draw only when the element changes.
export function iconOnce(el, id) {
  if (el.dataset.icon === id) return;
  icon(el, id);
  el.dataset.icon = id;
}
export function icon(el, id) {
  el.classList.add("element-icon");
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = elementSigil(id);
}
