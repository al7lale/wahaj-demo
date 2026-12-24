import {tierLabel} from "./gear.js";
import {en} from "./locale.js";
const say=(ar,eng)=>en?eng:ar;
export const cards={
 heal:["ينبوع · +٨٪ صحة مع كل قتل","Spring · heal 8% per kill"],
 tempo:["إيقاع · كومبو أسرع ٢٥٪","Tempo · 25% faster combo"],
 chain:["موصل · برق يصيب جار الهدف","Conduit · chain lightning"],
 mine:["أثر · انفجار بعد المراوغة","Trail · dodge leaves a mine"],
 crest:["شروق · +٢٠٪ شحنة عند العبور","Rise · +20% charge each wave"],
 ward:["ستار · ضرر أقل ١٥٪","Veil · 15% damage reduction"],
 feast:["مؤونة · استرد ٢٥٪ صحة الآن","Supply · heal 25% now"],
 impulse:["نبضة · اشحن القاضية الآن","Pulse · fill ultimate now"],
 reset:["نسمة · صحة ١٠٪ وتجديد المهارة","Breeze · 10% HP and reset skill"]
};
export function draw(t,rng=Math.random){
 const keys=Object.keys(cards).filter(k=>!t.perks[k]);
 const choices=[];
 while(choices.length<3)choices.push(keys.splice(Math.floor(rng()*keys.length),1)[0]);
 return choices;
}
export function grade(time,harm){
 const cost=time+harm*.46;
 return cost<=105?"S":cost<=160?"A":cost<=240?"B":"C";
}
export function startTrial(id){
 return {id,...(/^power(1|11|21|31)$/.test(id)?{power:true,tier:0,loot:[],count:0,found:[]}:{}),...(/^farm[0-3]$/.test(id)?{tier:Number(id[4]),loot:[],count:0}:{}),damage:0,time:0,perks:{},mines:[],chainAt:0,grade:""};
}
export function claim(g,key){
 const t=g.trial,h=g.active();
 if(!t?.choices?.includes(key))return false;
 t.choices=null;g.reading=false;
 if(key==="feast"||key==="reset"){
   h.hp=Math.min(h.maxHp,h.hp+h.maxHp*(key==="reset"?.10:.25));
   if(key==="reset")h.cd=0;
 }else if(key==="impulse")g.ultCharge[0]=100;
 else t.perks[key]=true;
 next(g);return true;
}
export function next(g,skip=0){
 const t=g.trial,h=g.active(),cleared=g.wave;
 g.clearCombat();t.mines=[];g.wave+=1+skip;g.phase="hunt";g.kills=0;g.killGoal=g.goalFor(g.wave);
 g.burn.clear();g.chill.clear();g.frost.clear();g.shock.clear();
 h.vel.set(0,0,0);h.pos.set(0,0,0);h.reflection=null;h.yaw=-3*Math.PI/4;
 h.iFrame=.8;
 if(t.id==="rush")h.hp=Math.min(h.maxHp,h.hp+.18*h.maxHp);
 if(t.perks.crest)g.ultCharge[0]=Math.min(100,g.ultCharge[0]+20);
 if(t.power){
   if(g.party)g.party.finishRound(cleared);
   else h.hp=Math.min(h.maxHp,h.hp+h.maxHp*(g.wave%10===1?1:.18));
   g.reading=false;
 }
 g.applyRound(g.wave);
 if(t.id==="rush"||(!t.power&&g.wave%3===0))g.beginBoss();
 else g.fillMobs();
}
export function finishWave(g){
 const t=g.trial;if(g.phase==="celebrate")return;
 if(t.power&&g.payRound)g.payRound();
 else if(t.power){
   t.paid=g.account.gear(g.discipline,{type:"round",wave:g.wave,cleared:true,squad:!!g.party,double:t.mod==="double"});
   if(!t.paid)t.saved=false;
   else g.notifyScore?.();
 }
 g.phase="celebrate";g.celebrateT=1.05;
 for(const a of g.telegraphs)a.done=true;
 for(const p of g.projectiles)p.life=0;
 for(const u of g.enemies){u.alive=false;u.dying=1.1;g.cancelThreats(u.uid)}
 if(t.id==="survival"){
  if(!g.account.survived(g.wave))g.feedback(g.active(),"تعذّر الحفظ",155);
  g.banner("✦",say("نجوت!","Survived!"),String(g.wave),.84);
 }else if(t.id==="rush"&&g.wave===4){
  t.grade=grade(t.time,t.damage);g.mode="victory";g.endDelay=.6;
  t.saved=g.account.rushWin(t.grade);
  if(["A","S"].includes(t.grade))g.bounty("rank");
 }
}
export function choose(g){
 const t=g.trial;
 if(t.tier!=null){

   if(t.power){

     g.reading=true;
     const cleared=g.wave;
     g.roundSummary?.(receipt=>{
       if(g.trial!==t||!g.reading||g.wave!==cleared)return false;
       if(receipt!=null&&!g.account.gear(g.discipline,{type:"skip",wave:cleared,receipt}))return false;
       next(g,receipt==null?0:3);
       return true;
     });
     return;
   }
   if(g.wave<3)return next(g);
   t.grade=tierLabel(t.tier,en)+" · "+say("مفتاح","Key");
   g.mode="victory";g.endDelay=.5;return;
 }
 if(t.id==="rush")return next(g);
 if(t.choices)return;
 t.choices=draw(t);g.reading=true;
 const fallback=t.choices[0];
 g.narrate?.(say("بركة الفجر","Dawn blessing"),say("اختر بركة واحدة","Choose one blessing"),
  say("للمحاولة الحالية · موجة ","This run · wave ")+(g.wave+1)+say(" · رجوع يختار الأولى"," · Back picks the first"),
  t.choices.map(k=>[cards[k][en?1:0],()=>claim(g,k)]),null,()=>claim(g,fallback));
}
export function bindTrials(g,launch){
 const btn=document.getElementById("trials");
 btn.textContent=say("✧ تحديات الفجر","✧ Dawn trials");
 btn.onclick=()=>{
  const s=g.account.refresh();
  const daily=say("تفادٍ مثالي","Perfect dodge")+" "+(s.daily.dodge||0)+"/5 · "+say("كسر درع","Guard break")+" "+(s.daily.break||0)+"/3 · A+ "+(s.daily.rank||0)+"/1";
  g.narrate(btn.textContent,say("أعلى موجة ","Best wave ")+(s.survival||0)+" · "+(s.badge?"✦ S":s.bestRank||"—"),
    daily+say(" · ١٠ ◆ لكل مهمة ولون سلاح"," · 10 ◆ and a tint per bounty"),[
    [say("صمود الفجر · بركة كل موجة","Dawn survival"),()=>launch("survival")],
    [say("مطاردة الزعماء · ٤ على الوقت","Timed boss rush"),()=>launch("rush")],
    [say("وهج السلاح","Blade tint"),()=>tints(g,s)],
    [say("رجوع","Back"),()=>{}]]);
 };
}
export const colors={dodge:"#7effd8",break:"#ff5884",rank:"#af8aff",champion:"#ffeb72"};
function tints(g,s){
 const list=[["",say("لون الزي","Outfit")],["dodge","زمرد"],["break","ياقوت"],["rank","جمشت"],["champion","✦ S"]];
 g.narrate(say("وهج السلاح","Blade tint"),say("تفادَ، اكسر الدروع، واحصد تقييم A. الذهبي لتقييم S.","Dodge, break guards and earn rank A. Gold requires S."),"",
 list.filter(([k])=>!k||s.tints?.[k]).map(([k,name])=>[(s.tint===k?"✓ ":"")+name,()=>g.account.tint(k)]));
}
