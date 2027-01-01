// The first batch of purely cosmetic pieces: what they are, what they cost and who wears them.
// Rules only, no DOM and no renderer. Their shapes live in cosmetic-art.js, their names and lines in words.js.
// Kept apart from the wardrobe catalogue on purpose: chests, gifts and daily deals draw from that one, and must never
// hand out a piece that is not on the shelves yet.
import {looks} from "./balance.js";

// Off until the owner approves the pieces. Turn this on to ship them to everyone.
export const SHIP_COSMETICS_BATCH1=false;
// ?previewCosmetics=1 in the address, or window.__wahjPreviewCosmetics=true, opens them for a look.
export function cosmeticsOn(){
 if(SHIP_COSMETICS_BATCH1)return true;
 const asked=globalThis.__wahjPreviewCosmetics;
 if(typeof asked==="boolean")return asked;
 return new URLSearchParams(globalThis.location?.search||"").get("previewCosmetics")==="1";
}

// `spot` is the one place a piece takes: the halo and the crown share the space over the head, so one replaces the other.
// `sparks` is the whole pool of moving lights a piece may ever show. It is made once and used again.
export const spots=["side","top","neck","ground","hands"];
const none=Object.freeze({});
export const cosmetics=[
 {id:"ember-wisp",spot:"side",price:looks.glow["ember-wisp"],rarity:2,name:"رفيق الوهج",line:"جمرة صغيرة ودودة تطفو قرب كتفك",base:"#ff7a24",trim:"#ffd277",sparks:10},
 {id:"star-halo",spot:"top",price:looks.glow["star-halo"],rarity:3,name:"هالة النجوم",line:"طوق من ضوء النجوم يحوم فوق رأسك",base:"#ffc94d",trim:"#fff3c9",sparks:6},
 {id:"wind-scarf",spot:"neck",price:looks.glow["wind-scarf"],rarity:1,name:"وشاح الريح",line:"وشاح خفيف يرفرف خلفك مع كل خطوة",base:"#11897f",trim:"#ffd36e",sparks:0},
 {id:"crescent-crown",spot:"top",price:looks.glow["crescent-crown"],rarity:2,name:"تاج الهلال",line:"تاج معدني لامع يعلوه هلال",base:"#c9892a",trim:"#ffe9a8",sparks:0},
 {id:"glow-steps",spot:"ground",price:looks.glow["glow-steps"],rarity:1,name:"أثر الأقدام المتوهج",line:"خطواتك تترك أثرًا مضيئًا ثم يخبو",base:"#ff9a2e",trim:"#ffe08a",sparks:38},
 {id:"spark-gloves",spot:"hands",price:looks.glow["spark-gloves"],rarity:1,name:"قفازات الشرر",line:"شرر ذهبي هادئ حول يديك يزداد مع ضرباتك",base:"#ffb52e",trim:"#fff0b0",sparks:36}
].map(item=>Object.freeze({...item,category:"glow",stats:none}));
const index=new Map(cosmetics.map(item=>[item.id,item]));
export const cosmetic=id=>index.get(id);
// What the shop may show right now.
export const shelf=()=>cosmeticsOn()?cosmetics:[];

const plain=o=>!!o&&typeof o==="object"&&!Array.isArray(o);
export const ownsCosmetic=(state,id)=>index.has(id)&&state?.cosmetics?.own?.[id]===true;
// The pieces this hero shows, one for each spot. Nothing at all while the batch is off, whatever a save holds.
// `trial` tries one piece on without buying it.
export function wornCosmetics(state,job,trial){
 if(!cosmeticsOn())return [];
 const wear=state?.cosmetics?.wear?.[job],tried=index.get(trial),list=[];
 for(const spot of spots){
  const item=tried?.spot===spot?tried:index.get(wear?.[spot]);
  if(item?.spot===spot&&(item===tried||ownsCosmetic(state,item.id)))list.push(item);
 }
 return list;
}
export const wearsCosmetic=(state,job,id)=>cosmeticsOn()&&ownsCosmetic(state,id)&&state.cosmetics.wear?.[job]?.[index.get(id).spot]===id;
// Keeps what can be trusted. Pieces bought during a preview stay in the save while the batch is off, only unseen.
export function tidyCosmetics(raw,jobs){
 const kept={own:{},wear:{}};
 if(!plain(raw))return kept;
 for(const {id} of cosmetics)if(raw.own?.[id]===true)kept.own[id]=true;
 if(plain(raw.wear))for(const job of Object.keys(raw.wear)){
  if(!Object.hasOwn(jobs,job)||!plain(raw.wear[job]))continue;
  for(const spot of spots){
   const id=raw.wear[job][spot];
   if(typeof id==="string"&&Object.hasOwn(kept.own,id)&&index.get(id)?.spot===spot)(kept.wear[job]??={})[spot]=id;
  }
 }
 return kept;
}
// buy, equip or remove for one hero. Bought once with gold, then every hero may wear it. The price is decided here;
// `quote` is only what the button showed, so an old screen never charges another amount.
export function tradeCosmetic(state,job,{type,id,quote}={}){
 const item=index.get(id);
 if(!item||!cosmeticsOn())return false;
 const own=ownsCosmetic(state,id),on=wearsCosmetic(state,job,id),now=state.cosmetics??{own:{},wear:{}};
 const put=(held,value)=>{
  const mine={...now.wear?.[job]};
  if(value)mine[item.spot]=value;else delete mine[item.spot];
  state.cosmetics={own:held,wear:{...now.wear,[job]:mine}};return true;
 };
 if(type==="buy"){
  if(own||quote!==item.price||!Number.isSafeInteger(state.coins)||state.coins<item.price)return false;
  state.coins-=item.price;return put({...now.own,[id]:true},id);
 }
 if(type==="equip")return own&&!on&&put(now.own,id);
 if(type==="remove")return on&&put(now.own,"");
 return false;
}
