import {openTrail,walk,guideOf} from "./trail.js";
import {ie as Color,R as Vec} from "./three-runtime.js";
import {en} from "./locale.js";
import {plate} from "./dawn-scenes.js";
import {boost,chip,dressCard} from "./boost-art.js";
import {rich} from "./chest-art.js";
const say=(ar,eng)=>en?eng:ar;
export const chapters=[
 ["gold",0,"rectangle","escort","القرية الخافتة","أعد النور والطفلة إلى القرية.","Dim village","Bring back the light and the girl."],
 ["forest",2,"bridge","seals","غابة المرايا","احمل ضوء المرآة إلى الحارس.","Mirror forest","Carry the mirror light to the warden."],
 ["volcano",6,"square","crystal","مدينة الرماد","أنقذ الناس من النار.","Ash city","Save everyone from the fire."],
 ["cosmic",7,"cross","portals","قلب الشفق","اجمع النور والظل واكسر الكسوف.","Heart of dusk","Join light and shadow. Break the eclipse."]
];
const stories=[
 say("انطفأ نور القرية! هل تساعدني؟","Our village went dark! Will you help me?"),
 say("ظلّ الطفلة ضاع في الغابة. لنتبع أثره!","The girl's shadow is lost in the woods. Follow it!"),
 say("النار تقترب! أنقذ كل من تراه.","The fire is close! Save everyone you see."),
 say("آخر خطوة: أعد الشمس إلى السماء!","One last step: bring back the sun!")
];
export const memories=[
 say("كانت الطفلة تضيء نوافذ القرية بخطواتها.","The child once lit the windows with her steps."),
 say("والدي هو من حمل المرآة فوق الجسر كي يعبر الصغار.","My father carried the mirror across the bridge for the children."),
 say("طيف أخفى الناجين في ظلّه حتى برد الرماد.","Tayf hid the survivors in shade until the ash cooled."),
 say("رأى وميض أول فجر من خلال شقّ في الظل.","Wameed saw dawn through a crack in the dark.")
];
const cyan=new Color("#65fff4"),gold=new Color("#ffce52"),violet=new Color("#af76ff");
export function beginChapter(g){
 const c=chapters[g.wave-1],v=new Vec(g.wave%2?4:-4,0,1);
 g.layout.clamp(v,1);
 g.shard={v,elapsed:0,pulse:0,peace:false,found:!!(g.account.state.memories&(1<<(g.wave-1)))};
 openTrail(g,g.shard);g.eventT=0;
 g.narrate?.(c[en?6:4],stories[g.wave-1],guideOf(g.wave).map(([icon,label])=>[icon,"",label]),[[say("انطلق","Begin"),()=>{}]],plate(g.wave));
}
export function dawnTick(g,dt){
 const s=g.shard,h=g.pilot();
 if(!s||g.mode!=="playing"||g.phase==="celebrate"||!h.alive)return;
 s.elapsed+=dt;s.pulse-=dt;
 const light=Math.floor(s.elapsed/5)%2===0;
 if(s.pulse<=0){
   s.pulse=.7;
   if(s.road&&!s.found){g.vfx.ring(s.v,cyan,.2,1.15,.78);g.vfx.burst(s.v,cyan,4,2)}
   if(g.wave===2)for(const x of [-4,4])g.vfx.ring(new Vec(x,0,0),(x>0)===light?gold:violet,1.7,2.9,.8);
 }
 if(g.wave===2 && Math.abs(Math.abs(h.pos.x)-4)<2.5&&Math.abs(h.pos.z)<2.3){
   if((h.pos.x>0)===light)h.hp=Math.min(h.maxHp,h.hp+dt*4);
   else h.cd=Math.max(0,h.cd-dt*.8);
 }
 if(s.road&&!s.found&&h.pos.distanceTo(s.v)<1.4){
   s.found=true;
   const ok=g.account.memory(g.wave);
   g.banner(ok?"+10 :gem:":say("تعذر الحفظ","Save failed"),say("راوي المنارات","Keeper"),memories[g.wave-1],3);
 }
 if(s.road)walk(g,s,h,dt);
}
export function mirror(g,boss){
 if(g.wave===4){boss.name=say("قيد الكسوف","Eclipse bond");return}
 if(g.wave!==2)return;
 boss.name=say("حارس المرآة","Mirror warden");
 if(!g.shard?.found)return;
 g.narrate?.(boss.name,say("هذه ذكرى أختي! هل نصبح أصدقاء؟","That is my sister’s memory! Shall we be friends?"),null,[
 [say("نعم، أصدقاء","Yes, friends"),()=>{g.shard.peace=true;g.recruitBoss(boss)},{icon:"ally"}],
 [say("مبارزة","Duel"),()=>{},{icon:"attack"}]
 ]);
}
function scene(g,decision,onExit){
 if(!g.narrate)return onExit();
 const keeper=say("راوي المنارات","Keeper"),guardian=say("حارس المرآة","Mirror warden"),hero=say("حارس الشفق","Dusk guardian");
 const lines=[
  [[keeper,say("ابنتي عادت! لكن ظلّها ركض إلى الغابة.","My girl is back! But her shadow ran to the woods.")],[hero,say("أرى أثره. سأعيده!","I see its trail. I will bring it back!")]],
  [[guardian,decision==="peace"?say("أعدت إليّ ضحكة أختي. خذ درع الزمرد!","You brought back my sister's laugh. Take the emerald plate!"):say("كسرتَ المرآة… والناس كانوا خلفها!","The mirror broke… and people were behind it!")],[hero,say("مدينتهم تحترق. سأنقذهم!","Their city is burning. I will save them!")]],
  [[keeper,say("نجا الجميع! شكرًا يا بطل.","Everyone is safe! Thank you, hero.")],[hero,say("بقي الكسوف. سأعيد الشمس!","Only the eclipse is left. I will free the sun!")]],
  decision==="watch"?[[guardian,say("سأحرس المرآة. هل تحرس الليل معي؟","I guard the mirror. Will you guard the night?")],[hero,say("نعم! الليل آمن، والفجر قادم.","Yes! The night is safe, and dawn is coming.")]]:
  [[hero,say("أعطيت كل بيت شعلة صغيرة.","Every home has its own little flame now.")],[keeper,say("لن تنطفئ قريتنا أبدًا!","Our village will never go dark again!")]]
 ][g.wave-1];
 const next=g.wave===4?say("النهاية","The end"):say("التالي: ","Next: ")+chapters[g.wave][en?6:4];
 function show(i){
   const actions=i?[[next,onExit]]:[[say("تابع","Continue"),()=>show(1)],[say("تخطي","Skip"),onExit]];
   g.narrate(lines[i][0],lines[i][1],g.storySaved?chapters[g.wave-1][en?6:4]+" · "+(i+1)+"/2":say("تعذّر الحفظ","Save failed"),actions,plate(g.wave,decision),onExit);
 }
 show(0);
}
export function finishChapter(g,skipScene=false){
 const done=(decision,skip=skipScene)=>{
   const ok=g.account.dawnWin(g.wave,decision);
   g.storySaved=ok;
   const exit=()=>{
   if(g.wave===4){
     g.ending=decision;g.phase="complete";g.mode="victory";g.endDelay=0;g.syncHud();
   }else{
     g.banner(ok?say("شظية جديدة","Shard found"):say("تعذر الحفظ","Save failed"),
       [say("عاد صوت ابنتي!","I hear her voice!"),say("انفتح طريق الرماد","The ash road opens"),say("نجا أهل المدينة","The city is safe")][g.wave-1],
       memories[g.wave-1],2.8);g.celebrateT=.45;
   }
   };
   if(skip)exit();else scene(g,decision,exit);
 };
 if(g.wave<4)return done(g.shard?.peace?"peace":"fight");
 g.narrate?.(say("عودة التوازن","Balance returns"),say("عادت الشمس! ماذا تفعل بنورها؟","The sun is back! What will you do with its light?"),null,[
 [say("أعطه للبيوت","Give it to every home"),()=>done("share"),{icon:"sun"}],
 [say("احرس به الليل","Guard the night"),()=>done("watch"),{icon:"night"}]
 ],null,()=>done("share",true));
}
export function bindDawn(game,start){
 const by=id=>document.getElementById(id),dialog=by("chronicle");
 document.body.append(dialog);
 // Button callbacks may open a second scene before the browser dispatches close.
 let current=null;
 function settle(action){
   if(!current)return;
   const dismiss=current.dismiss;
   current=null;
   game.reading=false;
   if(dialog.open)dialog.close();
   (action??dismiss)?.();
 }
 dialog.oncancel=e=>{e.preventDefault();settle()};
 dialog.onclose=()=>{if(!dialog.open)settle()};
 // An option may carry a look {icon,number,note,tint,small}: it becomes a picture card.
 // The goal line may be a list of chips [icon,value,label] instead of a sentence.
 game.narrate=(title,speech,goal,options,art,dismiss)=>{
   const page=current={dismiss};
   dialog.querySelector(":scope>svg")?.remove();dialog.classList.toggle("cinematic",!!art);
   dialog.classList.toggle("illustrated",options.some(o=>o[2]));
   if(art)dialog.insertAdjacentHTML("afterbegin",art);
   game.reading=true;
   by("chron-name").textContent=title;by("chron-speech").textContent=speech;
   by("chron-goal").replaceChildren(...Array.isArray(goal)?goal.map(x=>chip(...x)):goal?[goal]:[]);
   by("chron-actions").replaceChildren(...options.map(([label,fn,look])=>{
     const b=document.createElement("button");
     if(look){dressCard(b,look,label);b.classList.toggle("small",!!look.small);b.disabled=!!look.disabled}
     else b.textContent=label;
     b.onclick=()=>{if(page===current)settle(fn)};return b;
   }));
   dialog.showModal();dialog.scrollTop=0;
 };
 const title=say("طور القصّة","Story Mode"),lead=make("h2");
 lead.id="tale-title";lead.innerHTML=boost("book");lead.append(title);
 const menu=document.createElement("dialog"),list=make("div","tale-list"),foot=make("div","tale-foot"),close=make("button","tale-close","×");
 menu.id="tales";menu.className="forge-panel";menu.setAttribute("aria-labelledby","tale-title");
 close.type="button";close.setAttribute("aria-label",say("إغلاق","Close"));close.onclick=()=>menu.close();
 menu.append(close,lead,list,foot);document.body.append(menu);
 function make(tag,cls="",label=""){const e=document.createElement(tag);e.className=cls;e.textContent=label;return e}
 by("dawn").onclick=()=>{
   const s=game.account.refresh();
   list.replaceChildren(...chapters.map((c,i)=>{
     const card=make("button","tale-card"),n=i+1,open=n<=s.chapter,done=s.cleared>=n,name=c[en?6:4];
     card.type="button";card.disabled=!open;card.dataset.chapter=n;
     card.classList.toggle("next",open&&!done);card.classList.toggle("done",done);
     card.innerHTML=plate(n)+'<b class="tale-number" dir="ltr">'+n+"</b>";
     card.append(make("strong","",name));
     const row=make("span","tale-steps");
     // Five pictures tell the chapter: no reading needed.
     row.innerHTML=guideOf(n).map(([icon])=>boost(icon)).join("");card.append(row);
     const state=make("span","tale-state");
     if(!open){state.innerHTML=boost("lock");card.setAttribute("aria-label",name+" · "+say("أنهِ الفصل ","Finish chapter ")+i)}
     else if(done){state.innerHTML=boost("done");card.setAttribute("aria-label",name+" ✓")}
     else{state.innerHTML=boost("play");card.setAttribute("aria-label",say("العب ","Play ")+name)}
     card.append(state);
     card.onclick=()=>{menu.close();start(n)};
     return card;
   }));
   const found=memories.filter((_,i)=>s.memories&(1<<i)).length,gift=make("span","tale-gift");
   rich(gift,":gem: 25");foot.replaceChildren(chip("shards",found+"/4",say("ذكريات","Memories")),chip("done",Math.min(4,s.cleared)+"/4",say("فصول","Chapters")),gift);
   gift.title=say("لأول إنهاء لكل فصل","First time you finish a chapter");
   menu.showModal();menu.scrollTop=0;list.querySelector(".next")?.scrollIntoView({block:"nearest",inline:"nearest"});
 };
}
