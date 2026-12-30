// The Guardian Book: every hero and every boss of Wahj on picture cards, with what this device has met, beaten and played.
import {en,tr} from "./locale.js";
import {boost} from "./boost-art.js";
import {heroFace} from "./portraits.js";
import {available} from "./progression.js";
import {unlockPlan} from "./menu.js";
import {masterName} from "./duels.js";
import {spire} from "./spire.js";
import {claimedDays,daily} from "./journey.js";
const say=(ar,eng)=>en?eng:ar;
const make=(parent,tag,cls="",text="")=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e};
export const bookKey="wahaj-book-v1";
export const guardianCount=8,masterCount=4;
export const bossIds=[...Array.from({length:guardianCount},(_,i)=>"g"+i),...Array.from({length:masterCount},(_,i)=>"m"+i)];
const whole=n=>Number.isSafeInteger(n)&&n>0?Math.min(n,1e6):0;
const only=(list,raw)=>Object.fromEntries(list.filter(k=>whole(raw?.[k])).map(k=>[k,whole(raw[k])]));
export function parseBook(raw,jobs){
 let old=null;try{old=JSON.parse(raw)}catch{}
 if(!old||typeof old!=="object"||old.v!==1)return null;
 const beat=only(bossIds,old.beat),met=only(bossIds,old.met);
 // Whoever was beaten was also met.
 for(const k of Object.keys(beat))met[k]=Math.max(met[k]||0,beat[k]);
 return {v:1,met,beat,played:only(jobs,old.played)};
}
// How many rounds of the solo adventure were surely reached. A saved run proves its own round. The best round of an
// older release was shared by every mode, so it counts only beyond what those other modes explain.
export const provenRound=({saved=0,best=0,others=[]}={})=>Math.max(saved,best>Math.max(4,...others)?best:0);
// The pages a player from an older release has already earned, read from the records that release kept.
// Only certain victories: `fought` says that chapter 2 ended in a duel and not in friendship.
export function pagesFrom({round=0,peak=0,cleared=0,fought=false,jobs=[]}={}){
 const book={v:1,met:{},beat:{},played:{}},won=id=>{book.met[id]??=1;book.beat[id]??=1};
 for(let i=0;i<Math.min(masterCount,Math.max(0,round-1));i++)won("m"+i);
 for(let floor=1;floor<=Math.min(30,peak);floor++)won("g"+spire(floor).body);
 // The duels of chapters 1 and 3 can be left out, so finishing those chapters proves nothing.
 if(cleared>=2&&fought){won("g5");won("m1")}
 if(cleared>=4){won("g3");won("m3")}
 for(const job of jobs)book.played[job]=1;
 return book;
}
// The two pages a boss fills: its body, and its master when it carries one.
export const pagesOf=unit=>unit?.prize?[]:[Number.isInteger(unit?.originBoss)?"g"+unit.originBoss:"",Number.isInteger(unit?.master)&&!unit.spire?"m"+unit.master:""].filter(id=>bossIds.includes(id));
// `current` tells whether the guest this book was opened for still owns the device.
export function guardianBook(storage,jobs,older=()=>({}),current=()=>true){
 const read=()=>{try{return parseBook(storage.getItem(bookKey),jobs)}catch{return null}};
 const write=()=>{if(!current())return false;try{storage.setItem(bookKey,JSON.stringify(data));return true}catch{return false}};
 let data=read(),kept=!!data;
 if(!data){data=pagesFrom(older());kept=write()}
 // Another tab may have written since: the larger count of every page wins, so nothing is ever lost.
 function add(page,ids){
  // After a reset in another tab the pages on the device are not ours to read either.
  const now=current()?read():null;
  if(now)for(const part of ["met","beat","played"])for(const [k,n] of Object.entries(now[part]))data[part][k]=Math.max(data[part][k]||0,n);
  for(const id of ids)data[page][id]=whole((data[page][id]||0)+1);
  return kept=write();
 }
 return {
  get saved(){return kept},
  count:(page,id)=>data[page][id]||0,
  meet(unit){const ids=pagesOf(unit);return !!ids.length&&add("met",ids)},
  beat(unit){const ids=pagesOf(unit);return !!ids.length&&add("beat",ids)},
  play(job){return jobs.includes(job)&&add("played",[job])},
  totals(open=()=>false){return {heroes:jobs.filter(open).length,allHeroes:jobs.length,bosses:bossIds.filter(id=>data.beat[id]).length,allBosses:bossIds.length}}
 };
}

// ------------------------------------------------------------- boss portraits
// One mask per boss. The crest above it is the same sign the boss wears in the arena.
const INK="#0b0718";
const path=(d,fill,w=2.6)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+INK+'" stroke-width="'+w+'"/>';
const line=(d,c,w=3)=>'<path d="'+d+'" fill="none" stroke="'+INK+'" stroke-width="'+(w+3)+'" stroke-linecap="round"/><path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/>';
const eyes=(c,y=36,s=1)=>[-1,1].map(k=>'<path d="M'+(32+k*4*s)+" "+(y+3)+"L"+(32+k*14*s)+" "+(y-3)+"L"+(32+k*12*s)+" "+(y+4)+'Z" fill="'+c+'" stroke="'+INK+'" stroke-width="1.6"/>').join("");
const helm=(b,t)=>path("M14 30Q14 14 32 14Q50 14 50 30V44Q44 58 32 60Q20 58 14 44Z",b)+path("M29 40H35L36 54L32 57L28 54Z",t,2);
const hood=(b,t)=>path("M32 6Q56 16 54 46Q48 60 32 60Q16 60 10 46Q8 16 32 6Z",b)+path("M32 20Q46 24 44 42Q40 54 32 54Q24 54 20 42Q18 24 32 20Z","#120a22",2)+path("M22 54L32 60L42 54L38 63H26Z",t,2);
const masks={
 pauldrons:(b,t,g)=>path("M2 46Q4 32 18 34L20 58H4Z",t)+path("M62 46Q60 32 46 34L44 58H60Z",t)+helm(b,t)+path("M14 24L4 8L22 17Z",t)+path("M50 24L60 8L42 17Z",t)+eyes(g),
 runes:(b,t,g)=>hood(b,t)+eyes(g,38,.8)+[[9,12],[55,12],[32,3]].map(([x,y])=>path("M"+x+" "+(y-6)+"L"+(x+5)+" "+y+"L"+x+" "+(y+6)+"L"+(x-5)+" "+y+"Z",t,2)).join(""),
 wind:(b,t,g)=>path("M12 34Q8 12 32 10Q56 12 52 34Q56 52 32 61Q8 52 12 34Z",b)+path("M14 22Q22 2 36 6Q28 10 30 16Q42 2 56 12Q44 14 44 22Z",t)+eyes(g)+line("M20 48Q32 56 44 48",t,3),
 halo:(b,t,g)=>'<circle cx="32" cy="28" r="26" fill="none" stroke="'+INK+'" stroke-width="7"/><circle cx="32" cy="28" r="26" fill="none" stroke="'+t+'" stroke-width="4"/>'+helm(b,t)+path("M29 6H35V20H29Z",t,2)+eyes("#e08a1a"),
 ice:(b,t,g)=>[[-18,16,-10],[0,2,0],[18,16,10]].map(([x,y,s])=>path("M"+(32+x-6)+" 28L"+(32+x+s*.6)+" "+y+"L"+(32+x+6)+" 28Z",t)).join("")+path("M12 28L32 18L52 28L46 50L32 62L18 50Z",b)+path("M32 44L36 52L32 60L28 52Z",t,2)+eyes("#1a7ae0",38),
 crescent:(b,t,g)=>path("M52 2A30 30 0 1 1 8 14A25 25 0 0 0 52 2Z",t)+hood(b,t)+eyes(g,38,.9),
 sun:(b,t,g)=>Array.from({length:12},(_,i)=>'<path transform="rotate('+i*30+' 32 33)" d="M27 8L32 -3L37 8Z" fill="'+t+'" stroke="'+INK+'" stroke-width="2"/>').join("")+path("M32 9A24 24 0 1 1 31.900 9Z",b)+eyes("#d8541a",32)+line("M23 44Q32 51 41 44",t,3),
 wings:(b,t,g)=>path("M14 32L-1 14L2 32L-1 36L6 44L4 50L16 48Z",t)+path("M50 32L65 14L62 32L65 36L58 44L60 50L48 48Z",t)+helm(b,t)+path("M32 6L37 20H27Z",g,2)+eyes(g)
};
const crests=[
 // Dune Sultan: turban and jewel. Echo Lord: rings of sound. Shard Warden: living crystal. Eclipse King: dark sun and crown.
 ()=>path("M10 30Q6 8 32 8Q58 8 54 30Q44 22 32 24Q20 22 10 30Z","#fff2d0")+path("M14 28Q32 18 50 28V44Q42 60 32 61Q22 60 14 44Z","#b9622d")+path("M20 46Q32 40 44 46Q42 60 32 62Q22 60 20 46Z","#3a1c12",2)+line("M12 22Q30 12 52 22","#ffbd54",3)+path("M32 9L38 17L32 25L26 17Z","#ff5a4a",2)+eyes("#ffe08a",37),
 ()=>[30,24].map((r,i)=>'<circle cx="32" cy="34" r="'+r+'" fill="'+["#2a1748","#4a2a7c"][i]+'" stroke="#c786ff" stroke-width="2"/>').join("")+path("M18 34Q18 18 32 18Q46 18 46 34Q46 52 32 56Q18 52 18 34Z","#6a3cb0")+eyes("#f2dcff",34,.9)+'<ellipse cx="32" cy="46" rx="5" ry="6" fill="#120a22" stroke="#c786ff" stroke-width="2"/>',
 ()=>path("M32 0L44 16L54 12L52 34L58 48L42 52L32 64L22 52L6 48L12 34L10 12L20 16Z","#0f7a48")+path("M32 0L44 16L32 26L20 16Z","#b8ffd9",2)+path("M12 34L20 16L32 26L26 46Z","#35e893",2)+path("M52 34L44 16L32 26L38 46Z","#1fb86c",2)+path("M26 46L32 26L38 46L32 64Z","#86f7bd",2)+eyes("#ffffff",38,.95),
 ()=>'<circle cx="32" cy="36" r="27" fill="#ff7a2a" opacity=".55"/><circle cx="32" cy="36" r="24" fill="#120a1e" stroke="#ff5030" stroke-width="3.4"/>'+path("M10 24L6 4L20 13L32 0L44 13L58 4L54 24Q32 14 10 24Z","#ffb02e")+path("M32 5L36 11L32 17L28 11Z","#ff3a2a",1.8)+eyes("#ff6a3a",36,1.05)+line("M22 49Q32 43 42 49","#ff5030",2.6)
];
export function bossFace(id,bosses){
 const n=Number(id.slice(1)),b=bosses[n];
 const art=id[0]==="m"?crests[n]():masks[b.kit](b.body,b.trim,b.glow);
 return '<svg class="boss-face" data-boss="'+id+'" aria-hidden="true" viewBox="-3 -5 70 72" stroke-linejoin="round">'+art+"</svg>";
}
export const bossTitle=(id,bosses)=>id[0]==="m"?masterName(Number(id.slice(1)),en):tr(bosses[Number(id.slice(1))].name);

// ------------------------------------------------------------- week of light
// Seven small suns. Days already kept are lit, today's gift shines, and nothing here ever scolds.
export function weekDots(state,today){
 const {slot,claimed}=daily(state,today);
 return Array.from({length:7},(_,i)=>i<slot||i===slot&&claimed?"got":i===slot?"today":"");
}

// The furthest a lost tower climb, survival trial or power challenge can have pushed the shared best round.
const otherRounds=s=>[Math.max(s.floor||0,s.peak||0),(s.survival||0)+3,(s.gear?.soloBest||0)+1,(s.gear?.teamBest||0)+1,(s.gear?.onlineBest||0)+1];
export function bindBook(g,{classes,bosses,storage}){
 const jobs=Object.keys(classes);
 const book=g.book=guardianBook(storage??{getItem:()=>null,setItem(){throw Error("no storage")}},jobs,()=>({
  round:provenRound({saved:g.checkpoint?.()?.wave,best:g.guest?.best("solo").round,others:otherRounds(g.account.state)}),
  peak:g.account.state.peak||0,cleared:g.account.state.cleared||0,fought:!g.account.state.owned?.[-5],
  jobs:jobs.filter(job=>(g.account.mastery(job).xp||g.account.mastery(job).rank||g.checkpoint?.()?.job===job)&&available(g,job))
 }),()=>g.guest?.current!==false);
 const btn=document.getElementById("open-book"),box=document.getElementById("guardian-book");
 btn.innerHTML='<i aria-hidden="true">'+boost("book")+"</i>";
 make(btn,"b","",say("سجل الحُرّاس","Guardian Book"));
 const pips=make(btn,"span","week-pips");pips.setAttribute("aria-hidden","true");
 const head=make(box,"header"),title=make(head,"h2","",say("سجل الحُرّاس","Guardian Book")),close=make(head,"button","sheet-close","×");
 title.id="book-heading";close.type="button";close.setAttribute("aria-label",say("إغلاق","Close"));close.onclick=()=>box.close();
 const week=make(box,"button");week.type="button";week.id="book-week";
 const tabs=make(box,"nav"),list=make(box,"div");tabs.id="book-tabs";list.id="book-list";
 let page="bosses";
 const buttons={};
 for(const [id,icon,ar,eng] of [["bosses","boss","الزعماء","Bosses"],["heroes","crown","الأبطال","Heroes"]]){
  const b=buttons[id]=make(tabs,"button");b.type="button";b.dataset.page=id;b.innerHTML=boost(icon);make(b,"span","",say(ar,eng));make(b,"strong").dir="ltr";
  b.onclick=()=>{page=id;draw();list.scrollTop=0};
 }
 const mark=(card,icon,text)=>{const m=make(card,"span","book-mark");m.innerHTML=boost(icon);if(text)make(m,"b","",text).dir="ltr"};
 function bossCard(id){
  const card=make(list,"div","book-card boss"),beat=book.count("beat",id),met=book.count("met",id),name=bossTitle(id,bosses);
  card.dataset.id=id;card.classList.add(beat?"beat":met?"met":"new");
  card.insertAdjacentHTML("beforeend",bossFace(id,bosses));
  make(card,"b","book-name",met?name:en?"?":"؟");
  if(beat)mark(card,"done","×"+beat);else if(met)mark(card,"eye","");else mark(card,"lock","");
  card.setAttribute("role","img");card.setAttribute("aria-label",(met?name:say("زعيم لم تلتقِ به","A boss you have not met"))+(beat?say(" · هزمته ×"," · Beaten ×")+beat:met?say(" · التقيت به"," · Met"):""));
 }
 function heroCard(job){
  const open=available(g,job),card=make(list,open?"div":"button","book-card hero "+(open?"open":"shut")),name=classes[job].name,n=book.count("played",job);
  card.dataset.id=job;card.append(heroFace(job));make(card,"b","book-name",name);
  if(open){mark(card,n?"play":"done",n?"×"+n:"");card.setAttribute("role","img");card.setAttribute("aria-label",name+(n?say(" · لعبت به ×"," · Played ×")+n:say(" · مفتوح"," · Unlocked")));return}
  const plan=unlockPlan(g,job);card.type="button";mark(card,plan.icon,plan.have+"/"+plan.goal);
  card.setAttribute("aria-label",name+say(" · مقفل · "," · Locked · ")+plan.text+" · "+plan.have+"/"+plan.goal);
  card.onclick=()=>g.showLock?.(job);
 }
 function dots(parent){parent.replaceChildren(...weekDots(g.progress).map(cls=>{const i=document.createElement("i");i.className=cls;return i}))}
 // The home button and the week follow every redraw of the menu.
 function paint(){
  dots(pips);
  const {claimed}=daily(g.progress),kept=claimedDays(g.progress),shown=kept?(kept-1)%7+1:0;
  btn.setAttribute("aria-label",say("سجل الحُرّاس · أيام الهدايا ","Guardian Book · Gift days ")+shown+"/7");
  week.replaceChildren();
  const row=make(week,"span","week-suns");
  weekDots(g.progress).forEach((cls,i)=>{const day=make(row,"span",cls);day.innerHTML=boost(cls==="got"?"done":i===6?"gems":cls==="today"?"gift":"sun");make(day,"b","",String(i+1))});
  week.classList.toggle("ready",!claimed);
  week.setAttribute("aria-label",say("هدايا الأسبوع · ","Week of gifts · ")+shown+"/7");
 }
 function draw(){
  const t=book.totals(job=>available(g,job));
  buttons.bosses.querySelector("strong").textContent=t.bosses+"/"+t.allBosses;buttons.heroes.querySelector("strong").textContent=t.heroes+"/"+t.allHeroes;
  for(const [id,b] of Object.entries(buttons))b.setAttribute("aria-pressed",String(id===page));
  list.replaceChildren();list.dataset.page=page;
  if(page==="bosses")bossIds.forEach(bossCard);else jobs.forEach(heroCard);
  paint();
 }
 btn.onclick=()=>{draw();if(!box.open)box.showModal();list.scrollTop=0};
 week.onclick=()=>{box.close();document.getElementById("open-gifts").click()};
 // A purchase can happen on top of the open book, so its cards and totals follow too.
 g.paintBook=()=>{
  if(!box.open)return paint();
  const at=list.scrollTop;draw();list.scrollTop=at;
 };
 paint();
 return book;
}
