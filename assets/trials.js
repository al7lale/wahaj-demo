import {tierLabel,tierSays,skipCount,roundGold} from "./gear.js";
import {en,fillIn,tr} from "./locale.js";
import {returnRound} from "./party.js";
import {isRoute} from "./rounds.js";
import {daily,floors,trials} from "./balance.js";
const say=(ar,eng)=>en?eng:ar;
export const cards={
 // [picture, number, Arabic, English, full sentence in Arabic and English]
 heal:["mend","+8%","لكل وحش تهزمه","Per foe beaten","ينبوع · +٨٪ صحة مع كل وحش تهزمه","Spring · heal 8% per foe beaten"],
 tempo:["tempo","+25%","ضربات أسرع","Faster hits","إيقاع · كومبو أسرع ٢٥٪","Tempo · 25% faster combo"],
 chain:["chain","×2","برق يقفز لوحش آخر","Lightning jumps","موصل · برق يصيب جار الهدف","Conduit · chain lightning"],
 mine:["trail","","تفادَ ثم بوم!","Dodge, then boom!","أثر · انفجار بعد المراوغة","Trail · dodge leaves a mine"],
 crest:["crown","+20%","للقاضية كل موجة","Ultimate each wave","شروق · +٢٠٪ شحنة عند العبور","Rise · +20% charge each wave"],
 ward:["ward","−15%","ضرر أقل عليك","Less damage","ستار · ضرر أقل ١٥٪","Veil · 15% damage reduction"],
 feast:["feast","+25%","صحة الآن","Health now","مؤونة · استرد ٢٥٪ صحة الآن","Supply · heal 25% now"],
 impulse:["pulse","100%","القاضية جاهزة","Ultimate ready","نبضة · اشحن القاضية الآن","Pulse · fill ultimate now"],
 reset:["breeze","+10%","صحة ومهارة جاهزة","Health + skill ready","نسمة · صحة ١٠٪ وتجديد المهارة","Breeze · 10% HP and reset skill"]
};
export function draw(t,rng=Math.random){
 const keys=Object.keys(cards).filter(k=>!t.perks[k]);
 const choices=[];
 while(choices.length<3)choices.push(keys.splice(Math.floor(rng()*keys.length),1)[0]);
 return choices;
}
export function grade(time,harm){
 const cost=time+harm*trials.grade.harm;
 return cost<=trials.grade.S?"S":cost<=trials.grade.A?"A":cost<=trials.grade.B?"B":"C";
}
export function startTrial(id){
 return {id,...(isRoute(id)?{power:true,tier:0,loot:[],count:0,found:[]}:{}),...(/^farm[0-3]$/.test(id)?{tier:Number(id[4]),loot:[],count:0}:{}),damage:0,time:0,perks:{},mines:[],chainAt:0,grade:""};
}
export function claim(g,key){
 const t=g.trial,h=g.active();
 if(!t?.choices?.includes(key))return false;
 t.choices=null;g.reading=false;
 if(key==="feast"||key==="reset"){
   h.hp=Math.min(h.maxHp,h.hp+h.maxHp*(key==="reset"?trials.perks.reset:trials.perks.feast));
   if(key==="reset")h.cd=0;
 }else if(key==="impulse")g.ultCharge[0]=100;
 else t.perks[key]=true;
 next(g);return true;
}
export function next(g,skip=0){
 const t=g.trial,h=g.active(),cleared=g.wave;
 if(skip&&skipHeld(g))skip=0;
 g.clearCombat(true);t.mines=[];g.wave+=1+skip;g.phase="hunt";g.kills=0;g.killGoal=g.goalFor(g.wave);
 g.burn.clear();g.chill.clear();g.frost.clear();g.shock.clear();
 h.reflection=null;h.iFrame=.8;
 // Challenge rounds flow into each other: the hero keeps running from the same spot.
 if(!t.power||g.authoritative){h.vel.set(0,0,0);h.pos.set(0,0,0);h.yaw=-3*Math.PI/4}
 if(t.id==="rush")h.hp=Math.min(h.maxHp,h.hp+trials.rushHeal*h.maxHp);
 if(t.perks.crest)g.ultCharge[0]=Math.min(100,g.ultCharge[0]+trials.perks.crest);
 if(t.power){
   if(g.party)g.party.finishRound(cleared);
   else h.hp=Math.min(h.maxHp,h.hp+h.maxHp*(g.wave%10===1?1:floors.heal));
   g.reading=false;
 }
 g.applyRound(g.wave);
 if(t.power&&!g.authoritative)g.clampPos(h.pos,h.radius);
 if(t.id==="rush"||(!t.power&&g.wave%3===0))g.beginBoss();
 else g.fillMobs();
}
// Pays the round that was just won. A failed save leaves the round owed, so it can be tried again.
export function payWave(g){
 const t=g.trial;if(t.owed!==g.wave)t.tokens=g.takeReward?.();
 const before=t.owed===g.wave?t.before:t.saved;
 t.paid=g.account.gear(g.discipline,{type:"round",wave:g.wave,cleared:true,squad:!!g.party,double:t.mod==="double"},t.tokens);
 t.owed=t.paid?0:g.wave;t.before=before;t.saved=t.paid?before:false;
 if(t.paid){g.notifyScore?.();g.showReward?.(t.tokens)}
 return t.paid;
}
export function finishWave(g){
 const t=g.trial;if(g.phase==="celebrate")return;
 if(t.power&&g.payRound)g.payRound();
 else if(t.power)payWave(g);
 else g.payTokens?.();
 g.phase="celebrate";g.celebrateT=1.05;
 for(const a of g.telegraphs)if(a)a.done=true;
 for(const p of g.projectiles)p.life=0;
 for(const u of g.enemies){u.alive=false;u.dying=1.1;g.cancelThreats(u.uid)}
 if(t.power&&g.wave%10)g.banner("✦",tr("الطابق ")+g.wave+" ✓",t.paid?"+"+roundGold(g.wave)*(t.mod==="double"?2:1)+" :coin:":"",.95,"done");
 else if(t.power)g.banner("✦",tr(tierSays.cleared[t.tier]),"",1.05,"cup");
 if(t.id==="survival"){
  if(!g.account.survived(g.wave))g.feedback(g.active(),"تعذّر الحفظ",155);
  g.banner("✦",tr("نجوت!"),String(g.wave),.84,"survive");
 }else if(t.id==="rush"&&g.wave===4){
  t.grade=grade(t.time,t.damage);g.mode="victory";g.endDelay=.6;
  t.saved=g.account.rushWin(t.grade);
  if(["A","S"].includes(t.grade))g.bounty("rank");
 }
}
export const skipFits=wave=>wave%10>0&&wave%10<=7;
// The milestone round a skip would jump over while the player's own hero waits for it, or 0 when the way is free.
export function skipHeld(g,wave=g.wave){
 const team=g.party,due=returnRound(wave);
 return team?.waits(team.players[team.slot])&&due>wave&&due<=wave+3?due:0;
}
export const heldText=due=>fillIn(tr("احتفظنا ببطاقة التخطي: بطلك يرجع بعد الطابق {n}"),{n:due});
// The tenth round is down: open the reward chests, then hand control back to the menu.
function finishTier(g){
 const t=g.trial,cleared=g.wave;
 if(!g.tierReward)return next(g);
 g.reading=true;
 g.tierReward(()=>{
   if(g.trial!==t||!g.reading||g.wave!==cleared)return false;
   next(g);return true;
 });
}
export function choose(g){
 const t=g.trial;
 if(t.tier!=null){

   if(t.power){
     const cleared=g.wave;
     if(g.authoritative){
       g.reading=true;
       g.roundSummary?.(()=>{
         if(g.trial!==t||!g.reading||g.wave!==cleared)return false;
         next(g);return true;
       });
       return;
     }
     // A failed floor payout must be resolved before advancing, including before spending a skip.
     if(t.owed===cleared){
       g.reading=true;
       return g.holdFloor?.(()=>{if(g.trial===t&&g.wave===cleared){g.reading=false;choose(g)}});
     }
     // Ten rounds run without a stop. An armed skip card jumps three of them.
     if(cleared%10){
       const v=g.account.state.gear,held=t.skip&&skipHeld(g);
       // The promise comes first. The card is not spent, and it has to be armed again.
       if(held){t.skip=false;g.notify(heldText(held))}
       const jump=t.skip&&skipFits(cleared)&&skipCount(v)&&g.account.gear(g.discipline,{type:"skip",wave:cleared,receipt:v.spent||0,held:!!skipHeld(g,cleared)});
       if(jump)t.skip=false;
       if(!jump||(cleared+3)%10)return next(g,jump?3:0);
       g.wave=cleared+3;
     }
     return finishTier(g);
   }
   if(g.wave<3)return next(g);
   t.grade=tierLabel(t.tier,en)+" · "+tr("مفتاح");
   g.mode="victory";g.endDelay=.5;return;
 }
 if(t.id==="rush")return next(g);
 if(t.choices)return;
 t.choices=draw(t);g.reading=true;
 const fallback=t.choices[0];
 g.narrate?.(tr("اختر هديتك!","pick-your-gift"),"",[["survive",g.wave+1,tr("الموجة")]],
  t.choices.map(k=>{
    const [icon,number,ar,eng]=cards[k];
    return [say(ar,eng),()=>claim(g,k),{icon,number}];
  }),null,()=>claim(g,fallback));
}
export function bindTrials(g,launch){
 const btn=document.getElementById("trials");
 const title=tr("تحديات اليوم");
 btn.onclick=()=>{
  const s=g.account.refresh();
  // Today's three tasks: picture, progress, short name. Each one pays gems and a blade colour.
  const task=(icon,key,goal,name)=>{const n=Math.min(goal,s.daily[key]||0);return [icon,n+"/"+goal,name,n>=goal?"done":""]};
  g.narrate(title,"",[
    task("dodge","dodge",daily.bounties.dodge,tr("تفادٍ مثالي")),
    task("breaker","break",daily.bounties.break,tr("كسر درع")),
    task("medal","rank",daily.bounties.rank,tr("تقييم A")),
    ["gems","+"+daily.bountyGems,tr("لكل مهمة"),"prize"]],[
    [tr("اصمد أمام الموجات"),()=>launch("survival"),{icon:"survive",number:s.survival?"★ "+s.survival:"",note:tr("هدية بعد كل موجة")}],
    [tr("سباق الزعماء"),()=>launch("rush"),{icon:"rush",number:"×4",note:s.badge||s.bestRank?tr("أفضل تقييم ")+(s.badge?"S":s.bestRank):tr("اهزمهم بسرعة")}],
    [tr("لون سلاحك"),()=>tints(g,s),{icon:"brush",number:Object.keys(s.tints||{}).length+"/4"}],
    [tr("رجوع"),()=>{},{icon:"back",small:true}]]);
 };
}
export const colors={dodge:"#7effd8",break:"#ff5884",rank:"#af8aff",champion:"#ffeb72"};
function tints(g,s){
 const list=[["",tr("لون الزي")],["dodge",tr("زمرد")],["break",tr("ياقوت")],["rank",tr("جمشت")],["champion",tr("ذهبي")]];
 const how={dodge:["dodge","5"],break:["breaker","3"],rank:["medal","A"],champion:["medal","S"]};
 g.narrate(tr("لون سلاحك"),"","",
 list.map(([k,name])=>{
   const open=!k||!!s.tints?.[k],on=(s.tint||"")===k;
   // A closed colour shows what earns it.
   return open?[name,()=>g.account.tint(k),{icon:"brush",tint:colors[k]||"#ffc56b",number:on?"✓":""}]
     :[name,()=>{},{icon:how[k][0],number:how[k][1],note:tr("🔒 حقق المهمة"),disabled:true}];
 }));
}
