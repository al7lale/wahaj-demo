import {openTrail,walk} from "./trail.js";
import {ie as Color,R as Vec} from "./three-runtime.js";
import {en} from "./locale.js";
import {plate} from "./dawn-scenes.js";
import {chip,dressCard} from "./boost-art.js";
const say=(ar,eng)=>en?eng:ar;
export const chapters=[
 ["gold",0,"rectangle","escort","القرية الخافتة","اتبع الماسة الذهبية بين الديار. افتح الطريق وأعد الطفلة إلى المنارة.","Dim village","Follow the diamond and guide the child to the beacon."],
 ["forest",2,"bridge","seals","غابة المرايا","اعبر الجسر واجمع ذكرى الطفلة لتهدّئ الحارس. الذهب يشفي والبنفسجي يسرّع المهارة.","Mirror forest","Cross the bridge and reclaim the memory to soothe the warden."],
 ["volcano",6,"square","crystal","مدينة الرماد","أنقذ العالقين ثم احمِ الملجأ ١٤ ثانية. تفادَ الجمر الساقط.","Ash city","Rescue the stranded. Avoid falling fire. Guard the shelter for 14 seconds."],
 ["cosmic",7,"cross","portals","قلب الشفق","وحّد شظايا الطريق وتفادَ مدارات الكسوف ثم واجه قيده.","Heart of dusk","Reunite the shards and dodge the orbits. Face the eclipse."]
];
const stories=[
 say("راوي المنارات — يا حارس الشفق، نسيت ابنتي وجهي حين خمدت المنارة. أتسمع صوتها في الظل؟","Keeper — My daughter forgot my face when the beacon died. Can you hear her in the shade?"),
 say("حارس المرآة — سأختبر يدك. لو محوتَ الظل، محوتَ آخر ما بقي من أهل الغابة.","Mirror warden — I will test your hand. Erase the shadow and you erase the forest folk."),
 say("راوي المنارات — وهب الحراس نصف نورهم لصدّ الحريق. سكن النصف الآخر ذكريات الناجين.","Keeper — We gave half our light to stop the fire. The rest lives in our memories."),
 say("حارس المرآة — اجتمع نورنا المفقود هنا. اكسر قيد الكسوف، ودع للّيل مكانًا.","Mirror warden — Our lost light converges here. Break the eclipse, leave room for night.")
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
 g.narrate?.(c[en?6:4],stories[g.wave-1],c[en?7:5]+" "+say("اتبع النبض الفيروزي للذكرى.","Find the turquoise memory."),[[say("انطلق","Begin"),()=>{}]]);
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
   g.banner(ok?"+10 ◆":say("تعذر الحفظ","Save failed"),say("راوي المنارات","Keeper"),memories[g.wave-1],3);
 }
 if(s.road)walk(g,s,h,dt);
}
export function mirror(g,boss){
 if(g.wave===4){boss.name=say("قيد الكسوف","Eclipse bond");return}
 if(g.wave!==2)return;
 boss.name=say("حارس المرآة","Mirror warden");
 if(!g.shard?.found)return;
 g.narrate?.(boss.name,say("أحرس آخر ذكرى لأختي. هل تعيدها إليّ؟","I guard my sister’s last memory. Will you return it?"),memories[1],[
 [say("هدّئه · درع الزمرد","Soothe · Emerald plate"),()=>{g.shard.peace=true;g.recruitBoss(boss)},{icon:"ally"}],
 [say("اقبل المبارزة","Duel"),()=>{},{icon:"attack"}]
 ]);
}
function scene(g,decision,onExit){
 if(!g.narrate)return onExit();
 const keeper=say("راوي المنارات","Keeper"),guardian=say("حارس المرآة","Mirror warden"),hero=say("حارس الشفق","Dusk guardian");
 const lines=[
  [[keeper,say("نادتني ابنتي باسمي! لكن ظلها سار وحده نحو الغابة.","My daughter knew my name! But her shadow walked into the forest alone.")],[hero,say("أرى أثرها على الجسر. سأعبر قبل أن تبرد الشعلة.","Her trail crosses the bridge. I will follow while the flame still burns.")]],
  [[guardian,decision==="peace"?say("أعدت إليّ ضحكة أختي. خذ درع الزمرد واحمِ من بقي.","You gave me her laughter back. Take the emerald plate and guard the others."):say("كسرتَ مرآتي. هل ترى الآن من كان يختبئ داخلها؟","You broke my mirror. Can you see who hid there?")],[hero,say("هذه وجوه أهل المدينة! الغبار يبتلع الملجأ. افتح الطريق.","These are the townspeople! Ash is swallowing their shelter. Open the road.")]],
  [[keeper,say("نجوا جميعًا. أترى أثر السواد على كفّي؟ دفعتُ نصف نوري ثمنًا لنجاتهم.","They survived. See this mark? I gave half my light to save them.")],[hero,say("لهذا يحمل الظل ذكرياتنا. سأفكّ قيد الكسوف كي يعود النصفان.","So our memories live in shadow. I will break the bond and reunite both halves.")]],
  decision==="watch"?[[guardian,say("سأحرس المرآة. هل تبقى لحراسة الليل؟","I will watch the mirror. Will you guard the night?")],[hero,say("حتى آخر نجمة. ما دام الليل آمنًا، سيعرف الفجر طريقه.","Until the last star. With the night safe, dawn will find its way.")]]:
  [[hero,say("أعطيت كل بيت شعلة صغيرة. لن ينطفئ العالم بسقوط منارة واحدة.","Each home has a spark now. No single beacon can take the world dark.")],[keeper,say("عادت ابنتي، وعاد ظلّها يركض خلفها. أخيرًا تذكّرتُ وجه أمّها.","My daughter is home, her shadow at her heels. At last I remember her mother’s face.")]]
 ][g.wave-1];
 const next=g.wave===4?say("الخاتمة","Epilogue"):say("إلى ","To ")+chapters[g.wave][en?6:4];
 function show(i){
   const actions=i?[[next,onExit]]:[[say("تابع","Continue"),()=>show(1)],[say("تخطَّ المشهد","Skip scene"),onExit]];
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
 g.narrate?.(say("عودة التوازن","Balance returns"),say("راوي المنارات — كيف نحفظ النصفين؟","Keeper — How shall we keep both halves?"),say("رجوع: وزّع النور","Back: share the light"),[
 [say("وزّع النور على البيوت","Share the light"),()=>done("share"),{icon:"sun"}],
 [say("احرس الليل مع المرآة","Guard the night"),()=>done("watch"),{icon:"night"}]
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
 by("dawn").textContent=say("✦ شظايا الفجر","✦ Dawn shards");
 by("dawn").onclick=()=>{
   const s=game.account.refresh();
   const options=chapters.slice(0,s.chapter).map((c,i)=>[(i+1)+" · "+c[en?6:4]+(s.cleared>i?" ✓":""),()=>start(i+1)]);
   options.push([say("عودة","Back"),()=>{}]);
   game.narrate(by("dawn").textContent,say("ابدأ بالقرية. افتح كل فصل بإنهاء السابق أو أعد فصلًا مكتملًا لجمع الذكريات.","Start at the village. Complete each chapter to open the next or replay one for memories."),
    memories.filter((_,i)=>s.memories&(1<<i)).join(" ")||say("٤ ذكريات تفتح وميض · ٢٥ جوهرة لأول إتمام لكل فصل","4 memories unlock Wameed · 25 gems per first clear"),options);
 };
}
