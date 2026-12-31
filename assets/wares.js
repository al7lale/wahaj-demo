// Market rules: goods, prices, equipping, daily deals and the stat sheet.
// Every price here is stage gold, which is only ever earned by playing.
// No DOM and no renderer, so the shop, the combat code and the tests share one source of truth.
import {classes} from "./embers.js";
import {loadout,plateGuard} from "./gear.js";

export const rarities=[
  {id:"common",ar:"عادي",en:"Common",color:"#b7c6da"},
  {id:"rare",ar:"نادر",en:"Rare",color:"#45a8ff"},
  {id:"epic",ar:"ملحمي",en:"Epic",color:"#c274ff"},
  {id:"legendary",ar:"أسطوري",en:"Legendary",color:"#ffb930"}
];
// atk, hp, speed, haste, guard and leech are fractions, crit is added chance,
// aura is flat damage for each pulse.
export const statKeys=["atk","hp","crit","speed","haste","guard","leech","aura"];
const goods=(kind,rows)=>rows.map(([id,rarity,price,ar,en,tint,stats,lineAr,lineEn,extra])=>
  Object.freeze({id,kind,rarity,price,ar,en,tint,stats:Object.freeze(stats),line:[lineAr,lineEn],...extra}));
export const wares=[
  ...goods("weapon",[
    ["cinder",0,60,"نصل الجمر","Cinder Edge","#ff8a3c",{atk:.06},"شرر دافئ على نصلك","A warm ember along the blade",{flow:0}],
    ["gale",1,150,"ناب العاصفة","Storm Fang","#4fd0ff",{atk:.08,crit:.03},"تيار يلاحق كل ضربة","A current chases every strike",{flow:1}],
    ["rime",1,150,"قسم الصقيع","Frost Oath","#a6f2ff",{atk:.07,haste:.05},"برودة تسرّع مهارتك","Cold focus readies your skill",{flow:2}],
    ["umbra",2,290,"حاصد الظل","Shade Reaver","#b56bff",{atk:.12,crit:.05},"ظل يبحث عن نقاط الضعف","A shadow that finds weak points",{flow:3}],
    ["magma",2,310,"قلب البركان","Volcano Heart","#ff5426",{atk:.14,hp:.05},"صخر منصهر حول السلاح","Molten stone wraps the weapon",{flow:0}],
    ["verdict",3,580,"حُكم الفجر","Dawn's Verdict","#ffd75a",{atk:.18,crit:.06,haste:.06},"ضوء أول صباح في قبضتك","First light, held in your hand",{flow:4}]
  ]),
  ...goods("relic",[
    ["heart",0,55,"قلب الرحّالة","Wanderer's Heart","#ff7d7d",{hp:.08},"نبض لا يتعب","A pulse that never tires"],
    ["anklet",0,55,"خلخال الريح","Wind Anklet","#7dffc8",{speed:.06},"خطوة أخف من الرمل","Lighter than drifting sand"],
    ["hawk",1,135,"عين الصقر","Hawk Eye","#ffd25e",{crit:.06},"ترى الفتحة قبل أن تنغلق","Sees the opening first"],
    ["sands",1,135,"رمل الزمن","Sands of Time","#8fc7ff",{haste:.09},"حبات تعيد لك لحظة","Grains that return a moment"],
    ["aegis",2,270,"درع الأسلاف","Ancestral Aegis","#8fb0ff",{guard:.09,hp:.05},"نقش قديم يخفف الضربات","Old runes soften each blow"],
    ["chalice",2,270,"كأس الجمر","Ember Chalice","#ff6a9a",{leech:.02,atk:.04},"كل خصم يسقط يداويك","Every fallen foe mends you"],
    ["sunrise",3,560,"تاج الشروق","Sunrise Crown","#ffcf4a",{hp:.1,atk:.06,crit:.04,haste:.05},"إرث أول حارس للفجر","Legacy of the first dawn warden"]
  ]),
  ...goods("aura",[
    ["embers",0,70,"هالة الجمر","Ember Halo","#ff8b34",{aura:8},"ألسنة لهب تحرق القريبين","Flames that scorch nearby foes",{style:0,trim:"#ffd98a"}],
    ["tides",1,150,"مدّ الفيروز","Turquoise Tide","#2fe0d0",{aura:11,speed:.03},"موج يدور تحت قدميك","Ripples circle your feet",{style:1,trim:"#d2fff6"}],
    ["oasis",1,150,"ربيع الواحة","Oasis Bloom","#7be85a",{aura:9,hp:.05},"بتلات تنبت حيث تقف","Petals open where you stand",{style:2,trim:"#f4ffb0"}],
    ["tempest",2,290,"تاج الصواعق","Tempest Crown","#5d8bff",{aura:16,crit:.03},"برق يحرس محيطك","Lightning guards your circle",{style:3,trim:"#dff3ff"}],
    ["eclipse",2,300,"حجاب الكسوف","Eclipse Veil","#a653ff",{aura:14,guard:.05},"ظلّ يمتص الضربات","A dark corona drinks the blows",{style:4,trim:"#ffb46a"}],
    ["royal",3,600,"هالة الفجر الملكي","Royal Dawn","#ffc23a",{aura:22,atk:.05,hp:.05},"شمس صغيرة تسير معك","A small sun walks with you",{style:5,trim:"#fff4c4"}]
  ]),
  ...goods("potion",[
    ["draught",0,18,"جرعة الحياة","Life Draught","#ff5a68",{},"تستعيد ٣٥٪ من صحتك","Restores 35% of your health",{heal:.35}],
    ["zephyr",1,26,"إكسير الريح","Zephyr Elixir","#58f0c4",{},"مهاراتك جاهزة وسرعة +٢٥٪ لمدة ٨ث","Skills ready, +25% speed for 8s",{time:8,speed:.25}],
    ["fury",1,30,"شراب الجمر","Ember Tonic","#ff9a34",{},"هجوم +٢٥٪ لمدة ١٠ث","+25% attack for 10s",{time:10,atk:.25}],
    ["stone",2,38,"جرعة الصخر","Stoneskin Brew","#b9a4ff",{},"ضرر أقل ٤٥٪ لمدة ٨ث","45% less damage for 8s",{time:8,guard:.45}],
    ["phoenix",3,90,"ريشة العنقاء","Phoenix Feather","#ffb52e",{},"تنهض تلقائيًا بنصف صحتك · مرة كل جولة لعب","Revives you at half health, once per run",{auto:true,heal:.5}]
  ])
];
const index=new Map(wares.map(w=>[w.id,w]));
export const ware=id=>index.get(id);
export const stockLimit=9;
export const rerollLimit=3;
export const rerollPrice=20;
const count=n=>Number.isSafeInteger(n)&&n>0?n:0;

// Relic slots are kept oldest first with no gap in front, so the next swap drops the right one.
const queue=ids=>{const kept=[...new Set(ids.filter(Boolean))];return [kept[0]||"",kept[1]||""]};
const blank=()=>({own:{},wear:{weapon:"",aura:"",relics:["",""]},stock:{},deals:null});
// Drop only what cannot be trusted. A damaged market entry never blocks the rest of the save.
export function tidy(raw){
  const m=blank();
  if(!raw||typeof raw!=="object"||Array.isArray(raw))return m;
  for(const w of wares){
    if(w.kind==="potion"){
      const n=Math.min(stockLimit,count(raw.stock?.[w.id]));
      if(n)m.stock[w.id]=n;
    }else if(raw.own?.[w.id]===true)m.own[w.id]=true;
  }
  // Property lookup turns ["cinder"] into "cinder", so insist on a real string first.
  const held=(id,kind)=>typeof id==="string"&&m.own[id]===true&&index.get(id)?.kind===kind?id:"";
  m.wear.weapon=held(raw.wear?.weapon,"weapon");
  m.wear.aura=held(raw.wear?.aura,"aura");
  const relics=Array.isArray(raw.wear?.relics)?raw.wear.relics:[];
  m.wear.relics=queue([held(relics[0],"relic"),held(relics[1],"relic")]);
  const d=raw.deals;
  if(d&&Number.isSafeInteger(d.day)&&Number.isSafeInteger(d.roll)&&d.roll>=0&&d.roll<=rerollLimit&&
    Array.isArray(d.list)&&d.list.length===3&&d.list.every(x=>index.has(x?.id)&&x.off>=20&&x.off<=40&&
      (index.get(x.id).kind==="potion"?x.count===3:x.count===1)))
    m.deals={day:d.day,roll:d.roll,list:d.list.map(({id,off,count,sold})=>({id,off,count,sold:sold===true}))};
  return m;
}
export const stall=s=>s.market??=blank();
export const wearOf=s=>s.market?.wear??blank().wear;
export const pieces=wear=>[wear.weapon,...wear.relics,wear.aura].map(id=>index.get(id)).filter(Boolean);
export const isWorn=(wear,id)=>!!id&&(wear.weapon===id||wear.aura===id||wear.relics.includes(id));
// What the loadout becomes after equipping. A third relic replaces the oldest one.
export function fitted(wear,id){
  const item=index.get(id),next={...wear,relics:[...wear.relics]};
  if(!item||item.kind==="potion"||isWorn(wear,id))return next;
  if(item.kind!=="relic")next[item.kind]=id;
  else next.relics=queue([...next.relics.filter(Boolean),id].slice(-2));
  return next;
}
export function removed(wear,id){
  return {weapon:wear.weapon===id?"":wear.weapon,aura:wear.aura===id?"":wear.aura,relics:queue(wear.relics.filter(x=>x!==id))};
}
export function totals(wear){
  const sum=Object.fromEntries(statKeys.map(k=>[k,0]));
  if(wear)for(const item of pieces(wear))for(const [k,v] of Object.entries(item.stats))sum[k]+=v;
  return sum;
}
// Adventure softens very high damage stacks. The game and the stat sheet share this curve.
export const soften=stack=>stack>1.55?1.55+(stack-1.55)*.36:stack;
export const baseCrit=.18;
// Exact numbers for the solo adventure, derived the same way as startRun.
export function sheet(s,job,{wear=wearOf(s),weapon=s.weapon||0,skill=s.skill||0,levels={},mastery=0}={}){
  const info=classes[job],t=totals(wear),kit=s.gear?.heroes?.[job],r=(n,p=10)=>Math.round(n*p)/p;
  // Combat applies the breastplate first, then the market guard on what is left.
  const plate=kit?plateGuard(loadout(kit).parts[1]):0;
  return {
    atk:Math.round(100*soften((1+t.atk)*(1+.07*weapon)*(1+.07*(levels.edge||0)))),
    hp:Math.round(Math.round(info.hp*(1+.08*(levels.heart||0)))*(1+t.hp)),
    crit:r(100*(baseCrit+t.crit)),
    speed:r(info.speed*(1+t.speed),100),
    cd:r(info.cd*(1-.08*(levels.echo||0))*(1-.06*skill)*(1-.03*mastery)*(1-t.haste),100),
    guard:r(100*(1-(1-plate)*(1-t.guard))),leech:r(100*t.leech),aura:t.aura
  };
}

function seeded(seed){
  let a=seed>>>0;
  return ()=>{
    a=(a+0x6d2b79f5)>>>0;
    let t=Math.imul(a^(a>>>15),a|1);
    t^=t+Math.imul(t^(t>>>7),t|61);
    return ((t^(t>>>14))>>>0)/4294967296;
  };
}
function drawDeals(m,day,roll){
  const rand=seeded(day*131+roll*7919+17),pick=list=>list.splice(Math.floor(rand()*list.length),1)[0];
  const gear=wares.filter(w=>w.kind!=="potion"&&!m.own[w.id]),potions=wares.filter(w=>w.kind==="potion");
  const list=[];
  // Lead with something special while the collection still has gaps.
  const special=gear.filter(w=>w.rarity>=2);
  if(special.length){const w=pick(special);gear.splice(gear.indexOf(w),1);list.push(w)}
  if(gear.length)list.push(pick(gear));
  while(list.length<3)list.push(pick(potions));
  return {day,roll,list:list.map(w=>({id:w.id,off:20+5*Math.floor(rand()*5),count:w.kind==="potion"?3:1,sold:false}))};
}
export function deals(s){
  const m=stall(s),day=s.day||0;
  if(m.deals?.day!==day)m.deals=drawDeals(m,day,0);
  return m.deals;
}
export const dealPrice=d=>Math.max(1,Math.round(index.get(d.id).price*d.count*(100-d.off)/100));

// One entry point for every change. Prices are resolved here. The button only sends the
// price it displayed, so a stale screen can never charge a different amount.
export function trade(s,action){
  const m=stall(s),item=index.get(action?.id);
  const today=deals(s);
  const pay=(price,quote)=>{
    if(price!==quote||!Number.isSafeInteger(s.coins)||s.coins<price)return false;
    s.coins-=price;return true;
  };
  const room=(w,n)=>w.kind==="potion"?(m.stock[w.id]||0)+n<=stockLimit:!m.own[w.id];
  const receive=(w,n)=>{
    if(w.kind==="potion")m.stock[w.id]=(m.stock[w.id]||0)+n;
    else{m.own[w.id]=true;m.wear=fitted(m.wear,w.id)}
  };
  switch(action?.type){
    case "buy":
      if(!item||!room(item,1)||!pay(item.price,action.quote))return false;
      receive(item,1);return true;
    case "deal":{
      const deal=today.list[action.index],w=deal&&index.get(deal.id);
      if(!w||deal.id!==action.id||deal.sold||!room(w,deal.count)||!pay(dealPrice(deal),action.quote))return false;
      deal.sold=true;receive(w,deal.count);return true;
    }
    case "reroll":
      if(today.roll>=rerollLimit||!pay(rerollPrice,action.quote))return false;
      m.deals=drawDeals(m,today.day,today.roll+1);return true;
    case "equip":
      if(!item||!m.own[item.id]||isWorn(m.wear,item.id))return false;
      m.wear=fitted(m.wear,item.id);return true;
    case "remove":
      if(!item||!isWorn(m.wear,item.id))return false;
      m.wear=removed(m.wear,item.id);return true;
    case "drink":
      if(item?.kind!=="potion"||!m.stock[item.id])return false;
      if(!--m.stock[item.id])delete m.stock[item.id];
      return true;
  }
  return false;
}
