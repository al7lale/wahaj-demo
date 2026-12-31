import {openTrail,walk,guideOf,endTrail,resumeTrail} from "./trail.js";
import {arenaTick,armArena,clearArena,forget,mark,markOf,markSaved} from "./tasks.js";
import {celebrateFreed,freedTime} from "./freed.js";
import {ie as Color,R as Vec} from "./three-runtime.js";
import {en,tr} from "./locale.js";
import {plate} from "./dawn-scenes.js";
import {boost,chip,dressCard} from "./boost-art.js";
import {rich} from "./chest-art.js";
import {heroFace} from "./portraits.js";
import {arenaSpread} from "./arena.js";
import {pays} from "./tokens.js";
export const chapters=[
 ["gold",0,"rectangle","escort","القرية الخافتة","أعد النور والطفلة إلى القرية.","Dim village","Bring back the light and the girl."],
 ["forest",2,"bridge","seals","غابة المرايا","احمل ضوء المرآة إلى الحارس.","Mirror forest","Carry the mirror light to the warden."],
 ["volcano",6,"square","crystal","مدينة الرماد","أنقذ الناس من النار.","Ash city","Save everyone from the fire."],
 ["cosmic",7,"cross","portals","قلب الشفق","اجمع النور والظل واكسر الكسوف.","Heart of dusk","Join light and shadow. Break the eclipse."]
];
const stories=[
 tr("انطفأ نور القرية! هل تساعدني؟"),
 tr("ظلّ الطفلة ضاع في الغابة. لنتبع أثره!"),
 tr("النار تقترب! أنقذ كل من تراه."),
 tr("آخر خطوة: أعد الشمس إلى السماء!")
];
export const memories=[
 tr("كانت الطفلة تضيء نوافذ القرية بخطواتها."),
 tr("والدي هو من حمل المرآة فوق الجسر كي يعبر الصغار."),
 tr("طيف أخفى الناجين في ظلّه حتى برد الرماد."),
 tr("رأى وميض أول فجر من خلال شقّ في الظل.")
];
// The two lights of the mirror forest stand this far from the middle of the bridge.
const pool=4*arenaSpread;
const cyan=new Color("#65fff4"),gold=new Color("#ffce52"),violet=new Color("#af76ff");
export function beginChapter(g){
 endTrail(g);
 // A retry goes back to the last milestone. Every other start walks the whole chapter.
 const from=g.resumeStory?markOf(g,g.wave):0,ok=markSaved(g,g.wave);g.resumeStory=false;
 const c=chapters[g.wave-1],v=new Vec(g.wave%2?4:-4,0,1);
 g.layout.clamp(v,1);
 g.shard={v,elapsed:0,pulse:0,peace:false,found:!!(g.account.state.memories&(1<<(g.wave-1)))};
 openTrail(g,g.shard);g.eventT=0;
 if(from){
  g.shard.resumed=from;g.shard.kept={n:from,ok};resumeTrail(g,g.shard,from);
  if(from<5)g.banner(ok?tr("نقطة الحفظ"):tr("لم يُحفظ التقدّم"),tr("نكمل من هنا!"),c[en?6:4],1.6,ok?"flag":"play");
  return;
 }
 mark(g,0);
 g.narrate?.(c[en?6:4],stories[g.wave-1],guideOf(g.wave).map(([icon,label])=>[icon,"",label]),[[tr("انطلق"),()=>{}]],plate(g.wave));
}
export function dawnTick(g,dt){
 const s=g.shard,h=g.pilot();
 if(s?.freed){s.freed.tick(dt);if(s.freed?.done)s.freed=null}
 // The scene waits until the broken chains have been seen.
 if(s?.after&&(s.after.t-=dt)<=0){const {run}=s.after;s.after=null;run();return}
 if(!s||g.mode!=="playing"||g.phase==="celebrate"||!h.alive)return;
 s.elapsed+=dt;s.pulse-=dt;
 const light=Math.floor(s.elapsed/5)%2===0;
 if(s.pulse<=0){
   s.pulse=.7;
   if(s.road&&!s.found){g.vfx.ring(s.v,cyan,.2,1.15,.78);g.vfx.burst(s.v,cyan,4,2)}
   if(g.wave===2)for(const x of [-pool,pool])g.vfx.ring(new Vec(x,0,0),(x>0)===light?gold:violet,1.7,2.9,.8);
 }
 if(g.wave===2 && Math.abs(Math.abs(h.pos.x)-pool)<2.5&&Math.abs(h.pos.z)<2.3){
   if((h.pos.x>0)===light)h.hp=Math.min(h.maxHp,h.hp+dt*4);
   else h.cd=Math.max(0,h.cd-dt*.8);
 }
 if(s.road&&!s.found&&h.pos.distanceTo(s.v)<1.4){
   s.found=true;
   const ok=g.account.memory(g.wave);
   g.banner(ok?"+10 :gem:":tr("تعذّر الحفظ"),tr("راوي المنارات"),memories[g.wave-1],3);
 }
 if(s.road)walk(g,s,h,dt);
 else if(g.phase==="boss")arenaTick(g,dt);
}
export function mirror(g,boss){
 armArena(g,boss);
 if(g.wave===4){boss.name=tr("قيد الكسوف");return}
 if(g.wave!==2)return;
 boss.name=tr("حارس المرآة");
 if(!g.shard?.found)return;
 g.narrate?.(boss.name,tr("هذه ذكرى أختي! هل نصبح أصدقاء؟"),null,[
 [tr("نعم، أصدقاء"),()=>{g.shard.peace=true;g.recruitBoss(boss)},{icon:"ally"}],
 [tr("مبارزة"),()=>{},{icon:"attack"}]
 ]);
}
function scene(g,decision,onExit){
 if(!g.narrate)return onExit();
 const keeper=tr("راوي المنارات"),guardian=tr("حارس المرآة"),hero=tr("حارس الشفق");
 const lines=[
  [[keeper,tr("ابنتي عادت! لكن ظلّها ركض إلى الغابة.")],[hero,tr("أرى أثره. سأعيده!")]],
  [[guardian,decision==="peace"?tr("أعدت إليّ ضحكة أختي. خذ درع الزمرد!"):tr("كسرتَ المرآة… والناس كانوا خلفها!")],[hero,tr("مدينتهم تحترق. سأنقذهم!")]],
  [[keeper,tr("نجا الجميع! شكرًا يا بطل.")],[hero,tr("بقي الكسوف. سأعيد الشمس!")]],
  decision==="watch"?[[guardian,tr("سأحرس المرآة. هل تحرس الليل معي؟")],[hero,tr("نعم! الليل آمن، والفجر قادم.")]]:
  [[hero,tr("أعطيت كل بيت شعلة صغيرة.")],[keeper,tr("لن تنطفئ قريتنا أبدًا!")]]
 ][g.wave-1];
 const next=g.wave===4?tr("النهاية"):tr("التالي: ")+chapters[g.wave][en?6:4];
 function show(i){
   const actions=i?[[next,onExit]]:[[tr("تابع"),()=>show(1)],[tr("تخطي"),onExit]];
   g.narrate(lines[i][0],lines[i][1],g.storySaved?chapters[g.wave-1][en?6:4]+" · "+(i+1)+"/2":tr("تعذّر الحفظ"),actions,plate(g.wave,decision),onExit);
 }
 show(0);
}
// The chapter and the stars it pays, in one write.
function keep(g,decision){
 const reward=g.takeReward?.()??pays.chapter,ok=g.account.dawnWin(g.wave,decision,reward);
 if(ok)g.showReward?.(reward);
 return ok;
}
export function finishChapter(g,skipScene=false){
 const s=g.shard,boss=s?.arena?.boss,at=(boss?boss.pos:g.pilot().pos).clone();
 if(s)clearArena(g,s);
 // The road is won: keep it now, tell the story after the celebration.
 if(g.wave<4&&g.narrate){
  const decision=s?.peace?"peace":"fight",ok=keep(g,decision);
  s.won={decision,ok};forget(g,g.wave);
 }
 if(s)celebrateFreed(g,at);
 g.bannerT=0;
 // Without a page there is no scene to wait for.
 if(!g.narrate||!s)return tellEnding(g,skipScene);
 g.celebrateT=1e6;s.after={t:freedTime,run:()=>{g.hideFreed?.();tellEnding(g,skipScene)}};
}
function tellEnding(g,skipScene){
 const done=(decision,skip=skipScene)=>{
   const ok=g.shard?.won?g.shard.won.ok:keep(g,decision);
   g.storySaved=ok;forget(g,g.wave);
   const exit=()=>{
   if(g.wave===4){
     g.ending=decision;g.phase="complete";g.mode="victory";g.endDelay=0;g.syncHud();
   }else{
     g.banner(ok?tr("شظية جديدة"):tr("تعذّر الحفظ"),
       [tr("عاد صوت ابنتي!"),tr("انفتح طريق الرماد"),tr("نجا أهل المدينة")][g.wave-1],
       memories[g.wave-1],2.8);g.celebrateT=.45;
   }
   };
   if(skip)exit();else scene(g,decision,exit);
 };
 if(g.wave<4)return done(g.shard?.peace?"peace":"fight");
 g.narrate?.(tr("عودة التوازن"),tr("عادت الشمس! ماذا تفعل بنورها؟"),null,[
 [tr("أعطه للبيوت"),()=>done("share"),{icon:"sun"}],
 [tr("احرس به الليل"),()=>done("watch"),{icon:"night"}]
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
     // `hero` shows the face of a hero in place of the picture.
     if(look){dressCard(b,look,label);if(look.hero)b.firstElementChild.replaceWith(heroFace(look.hero));b.classList.toggle("small",!!look.small);b.disabled=!!look.disabled}
     else b.textContent=label;
     b.onclick=()=>{if(page===current)settle(fn)};return b;
   }));
   dialog.showModal();dialog.scrollTop=0;
 };
 const title=tr("طور القصّة"),lead=make("h2");
 lead.id="tale-title";lead.innerHTML=boost("book");lead.append(title);
 const menu=document.createElement("dialog"),list=make("div","tale-list"),foot=make("div","tale-foot"),close=make("button","tale-close","×");
 menu.id="tales";menu.className="forge-panel";menu.setAttribute("aria-labelledby","tale-title");
 close.type="button";close.setAttribute("aria-label",tr("إغلاق"));close.onclick=()=>menu.close();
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
     if(!open){state.innerHTML=boost("lock");card.setAttribute("aria-label",name+" · "+tr("أنهِ الفصل ")+i)}
     else if(done){state.innerHTML=boost("done");card.setAttribute("aria-label",name+" ✓")}
     else{state.innerHTML=boost("play");card.setAttribute("aria-label",tr("العب ")+name)}
     card.append(state);
     // A chapter left half way offers its milestone first.
     const kept=open?markOf(game,n):0,safe=markSaved(game,n);
     if(kept)card.dataset.kept=kept;
     // The flag means "saved". A place held only in memory can go on, but promises nothing.
     if(kept&&safe){const flag=make("span","tale-kept");flag.innerHTML=boost("flag");card.append(flag)}
     // The chapters stay open behind the choice of a hero, so Back returns to them.
     card.onclick=()=>{
       if(!kept)return start(n);
       game.narrate(name,safe?tr("هل نكمل من نقطة الحفظ؟"):tr("هل نكمل؟ لم يُحفظ تقدّمك على الجهاز."),null,[
        [tr("أكمل"),()=>start(n,true),{icon:safe?"flag":"play",number:Math.min(5,kept)+"/5"}],
        [tr("من البداية"),()=>start(n),{icon:"replay"}],
        [tr("عودة"),()=>{},{icon:"back",small:true}]],plate(n));
     };
     return card;
   }));
   const found=memories.filter((_,i)=>s.memories&(1<<i)).length,gift=make("span","tale-gift");
   rich(gift,":gem: 25");foot.replaceChildren(chip("shards",found+"/4",tr("ذكريات")),chip("done",Math.min(4,s.cleared)+"/4",tr("فصول")),gift);
   gift.title=tr("لأول إنهاء لكل فصل");
   menu.showModal();menu.scrollTop=0;list.querySelector(".next")?.scrollIntoView({block:"nearest",inline:"nearest"});
 };
}
