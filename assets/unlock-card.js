// The window of a closed hero: what it costs, what earns the price, a question before anything is spent, and a
// short welcome. A tap on a hero never pays. All rules stand in tokens.js, all writing is done by the profile.
import {boost} from "./boost-art.js";
import {rich,tokenArt} from "./chest-art.js";
import {available} from "./progression.js";
import {balance,heroPrice,kinds,pays,rivals} from "./tokens.js";
import {women} from "./hype.js";
import {en,fillIn,tr} from "./locale.js";

const by=id=>document.getElementById(id);
const make=(parent,tag,cls="",text="")=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e};
// The tokens with their number, in words: Arabic counts one, two, 3 to 10 and more in four ways.
const nouns={
 flags:[tr("علمًا واحدًا"),tr("علمين"),tr("أعلام"),tr("علمًا")],
 skulls:[tr("جمجمة واحدة"),tr("جمجمتين"),tr("جماجم"),tr("جمجمة")],
 stars:[tr("نجمة واحدة"),tr("نجمتين"),tr("نجوم"),tr("نجمة")],
 gold:[tr("قطعة ذهب واحدة"),tr("قطعتي ذهب"),tr("قطع ذهب"),tr("قطعة ذهب")]
};
export function amount(kind,n){
 const [one,two,few,many]=nouns[kind];
 if(n===1)return one;
 if(en)return n+" "+few;
 if(n===2)return two;
 return n+" "+(n%100>=3&&n%100<=10?few:many);
}
export const kindName={flags:tr("أعلام"),skulls:tr("جماجم"),stars:tr("نجوم")};
// The three counters at the top of the hero windows.
export function tokenBar(parent,state){
 let bar=parent.querySelector(".token-bar");
 if(!bar){bar=make(parent,"span","token-bar");bar.setAttribute("role","img")}
 bar.replaceChildren();
 for(const kind of kinds)make(bar,"b","").innerHTML=tokenArt[kind]+'<span dir="ltr">'+balance(state,kind)+"</span>";
 bar.setAttribute("aria-label",kinds.map(kind=>kindName[kind]+" "+balance(state,kind)).join(" · "));
 return bar;
}
// Every way to earn a token, with what one win pays.
const ways={
 flags:[["tower",pays.tower,tr("زعيم في برج الزعماء")],["rush",pays.hunt,tr("صيد إضافي")],["team",pays.team,tr("معركة مع فريق")]],
 skulls:[["solo",pays.round,tr("جولة وحدك")],["boss",pays.boss,tr("زعيم وحدك")],["dodge",pays.dodge,tr("تفاديان متقنان")],["hammer",pays.forge,tr("فصل في المسبك")]],
 stars:[["book",pays.chapter,tr("فصل من القصة")],["shards",pays.memory,tr("ذكرى مخفية")],["chest",pays.chest,tr("صندوق")],["bolt",pays.skill,tr("مهارتك ٣ مرات")],["gift",pays.gift,tr("هدية اليوم","way")]]
};
const same={flags:tr("الأعلام نفسها تفتح {name} أيضًا. اختر واحدًا!"),skulls:tr("الجماجم نفسها تفتح {name} أيضًا. اختر واحدًا!"),stars:tr("النجوم نفسها تفتح {name} أيضًا. اختر واحدًا!")};

export function bindUnlock(game,{plan:planOf,classes,sigil,face,changed,play,go:visit}){
 const card=by("unlock-card");document.body.append(card);
 let key=null,timer=0;
 const close=()=>card.close();
 const button=(parent,cls,id,icon,text,fn)=>{
  const btn=make(parent,"button",cls);btn.type="button";btn.id=id;btn.innerHTML=icon&&boost(icon);make(btn,"span","",text);btn.onclick=fn;return btn;
 };
 // A second tap that belongs to the button before must never press the one that took its place.
 const rest=row=>{const list=[...row.children];for(const btn of list)btn.disabled=true;clearTimeout(timer);timer=setTimeout(()=>{for(const btn of list)btn.disabled=false;if(card.open)list[0].focus({preventScroll:true})},500)};
 function frame(step,heading,locked=true){
  clearTimeout(timer);
  card.dataset.step=step;card.dir=en?"ltr":"rtl";card.replaceChildren();card.setAttribute("aria-labelledby","lock-name");
  const x=make(card,"button","","×");x.type="button";x.id="lock-close";x.setAttribute("aria-label",tr("إغلاق"));x.onclick=close;
  const portrait=make(card,"div","unlock-hero");portrait.append(face(key));
  if(locked)make(portrait,"i","unlock-lock").innerHTML=boost("lock");
  make(card,"h2","",heading).id="lock-name";
 }
 const actions=()=>make(card,"div","unlock-actions");
 function look(){
  const plan=planOf(key),[kind]=heroPrice[key],state=game.account.state;
  frame("look",classes[key].name);
  const icons=make(card,"div");icons.id="lock-icons";icons.setAttribute("aria-hidden","true");icons.innerHTML=[0,1,2].map(slot=>sigil(key,slot)).join("");
  const goal=make(card,"div");goal.id="lock-goal";goal.dataset.kind=kind;
  make(goal,"i","unlock-mode").innerHTML=boost(plan.icon);
  const words=make(goal,"span","unlock-words");make(words,"small","",plan.mode);make(words,"strong","",plan.text);
  const meter=make(goal,"span","unlock-meter");
  meter.setAttribute("role","progressbar");meter.setAttribute("aria-label",kindName[kind]);meter.setAttribute("aria-valuemin","0");meter.setAttribute("aria-valuemax",plan.goal);meter.setAttribute("aria-valuenow",plan.have);
  // Small prices show one step for each token; large ones a single filling bar.
  if(plan.goal<=7)for(let i=0;i<plan.goal;i++)make(meter,"i",i<plan.have?"on":"");
  else{meter.classList.add("long");make(meter,"i").style.width=100*plan.have/plan.goal+"%"}
  make(goal,"b","unlock-count").innerHTML=tokenArt[kind]+'<span dir="ltr">'+plan.have+"/"+plan.goal+"</span>";
  const list=make(card,"div","unlock-ways");make(list,"small","",tr("تجمعها من:"));
  for(const [icon,reward,text] of ways[kind]){
   const way=make(list,"span","");way.innerHTML=boost(icon);make(way,"em","",text);rich(make(way,"b"),"+"+reward[kind]+" :"+kind+":");
  }
  const row=actions();
  if(plan.ready)button(row,"unlock-go","lock-open","key",tr("افتح البطل"),()=>ask(kind));
  const visitBtn=button(row,plan.ready?"":"unlock-go","lock-go","play",tr("العب الآن"),()=>{close();visit(key,plan)});
  visitBtn.dataset.target=plan.target;visitBtn.setAttribute("aria-label",tr("العب الآن")+" · "+plan.mode);
  if(plan.price){
   const buy=make(row,"button","unlock-buy");buy.type="button";buy.id="lock-buy";rich(buy,plan.price+" :coin:");
   buy.disabled=state.coins<plan.price;buy.setAttribute("aria-label",tr("اشترِ مقابل ")+plan.price+tr(" ذهب"));buy.onclick=()=>ask("gold");
  }
 }
 // `kind` is what pays: one of the tokens, or gold.
 function ask(kind){
  const gold=kind==="gold",state=game.account.refresh(),price=gold?planOf(key).price:heroPrice[key][1],have=gold?state.coins:balance(state,kind);
  if(available(game,key)||have<price)return look();
  frame("ask",fillIn(tr("هل تفتح {name}؟"),{name:classes[key].name}));
  const box=make(card,"div","unlock-ask");
  const cost=make(box,"p","unlock-cost");rich(make(cost,"b"),price+" "+(gold?":coin:":":"+kind+":"));
  make(cost,"span","",fillIn(tr("ستصرف {n}، ويبقى معك {m}"),{n:amount(kind,price),m:have-price}));
  const others=gold?[]:rivals(state,key);
  if(others.length){
   const note=make(box,"div","unlock-rival"),faces=make(note,"span");faces.append(...others.map(face));
   make(note,"p","",fillIn(same[kind],
    {name:others.map(job=>classes[job].name).join(tr(" أو "))}));
  }
  const status=make(box,"p","unlock-status");status.setAttribute("role","status");
  const row=actions();
  const yes=button(row,"unlock-go","lock-yes","done",tr("نعم، افتح"),()=>{
   if(yes.disabled)return;yes.disabled=true;
   const ok=gold?game.account.buy(key,price):game.account.unlock(key,price);
   if(ok&&available(game,key))return welcome();
   // Another window may have opened the hero or spent the tokens a moment ago.
   if(!game.account.blocked){changed();return available(game,key)?close():look()}
   status.textContent=tr("تعذّر الحفظ. حاول مرة أخرى.");rest(row);
  });
  button(row,"","lock-back","back",tr("رجوع"),look);
  rest(row);
 }
 function welcome(){
  changed();
  frame("done",classes[key].name,false);
  const shine=make(card.querySelector(".unlock-hero"),"i","unlock-shine");shine.setAttribute("aria-hidden","true");
  shine.innerHTML=Array.from({length:10},(_,i)=>'<b style="--a:'+i*36+'deg"></b>').join("");
  const line=make(card,"p","unlock-joined",women.includes(key)?tr("بطلة جديدة في فريقك!"):tr("بطل جديد في فريقك!"));line.setAttribute("role","status");
  const row=actions();
  button(row,"unlock-go","lock-play","play",women.includes(key)?tr("العب بها الآن"):tr("العب به الآن"),()=>{close();play(key)});
  button(row,"","lock-later","",tr("لاحقًا"),close);
  rest(row);
 }
 return job=>{
  if(available(game,job))return;
  key=job;game.account.refresh();look();
  if(!card.open)card.showModal();
  card.scrollTop=0;
 };
}
