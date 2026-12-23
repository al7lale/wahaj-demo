import {ie as Color,R as Vec} from "./three-runtime.js";
import {en} from "./locale.js";
const say=(ar,eng)=>en?eng:ar;
export const chapters=[
 ["gold",0,"circle","hold","القرية الخافتة","حرّك العصا وهاجم. ابقَ في حلقة المنارة سبع ثوانٍ.","Dim village","Move and attack. Stand in the beacon for seven seconds."],
 ["forest",2,"bridge","seals","غابة المرايا","المس الأختام الأربعة. الذهب يشفي والبنفسجي يسرّع المهارة.","Mirror forest","Touch four seals. Gold heals, violet recharges skills."],
 ["volcano",6,"square","crystal","مدينة الرماد","احمِ ملجأ السكان في الوسط ١٤ ثانية. أبعد الوحوش عن البلورة.","Ash city","Protect the shelter for 14 seconds. Keep enemies off the crystal."],
 ["cosmic",7,"octagon","hunt","قلب الشفق","اهزم الحرس ثم تفادَ مدارات الكسوف. احفظ الضوء والظل معًا.","Heart of dusk","Clear the sentries and dodge the eclipse orbits. Save both halves."]
];
const stories=[
 say("راوي المنارات — يا حارس الشفق، نسيت ابنتي وجهي حين خمدت المنارة. أتسمع صوتها في الظل؟","Keeper — My daughter forgot my face when the beacon died. Can you hear her in the shade?"),
 say("حارس المرآة — سأختبر يدك. لو محوتَ الظل، محوتَ آخر ما بقي من أهل الغابة.","Mirror warden — I will test your hand. Erase the shadow and you erase the forest folk."),
 say("راوي المنارات — وهب الحراس نصف نورهم لصدّ الحريق. سكن النصف الآخر ذكريات الناجين.","Keeper — We gave half our light to stop the fire. The rest lives in our memories."),
 say("حارس المرآة — اجتمع نورنا المفقود هنا. اكسر قيد الكسوف، ودع للّيل مكانًا.","Mirror warden — Our lost light converges here. Break the eclipse, leave room for night.")
];
export const memories=[
 say("كانت سنا تضيء نوافذ القرية بخطواتها.","Sana once lit the windows with her steps."),
 say("صخر هو من حمل المرآة فوق الجسر كي يعبر الصغار.","Sakhr carried the mirror across the bridge for the children."),
 say("طيف أخفى الناجين في ظلّه حتى برد الرماد.","Tayf hid the survivors in shade until the ash cooled."),
 say("رأى وميض أول فجر من خلال شقّ في الظل.","Wameed saw dawn through a crack in the dark.")
];
const cyan=new Color("#65fff4"),gold=new Color("#ffce52"),violet=new Color("#af76ff");
export function beginChapter(g){
 const c=chapters[g.wave-1],v=new Vec(g.wave%2?4:-4,0,1);
 g.layout.clamp(v,1);
 g.shard={v,elapsed:0,pulse:0,peace:false,found:!!(g.account.state.memories&(1<<(g.wave-1)))};
 g.eventT=0;
 g.narrate?.(c[en?6:4],stories[g.wave-1],c[en?7:5]+" "+say("اتبع النبض الفيروزي للذكرى.","Find the turquoise memory."),[[say("انطلق","Begin"),()=>{}]]);
}
export function dawnTick(g,dt){
 const s=g.shard,h=g.pilot();
 if(!s||g.mode!=="playing"||g.phase==="celebrate"||!h.alive)return;
 s.elapsed+=dt;s.pulse-=dt;
 const light=Math.floor(s.elapsed/5)%2===0;
 if(s.pulse<=0){
   s.pulse=.7;
   if(!s.found){g.vfx.ring(s.v,cyan,.2,1.15,.78);g.vfx.burst(s.v,cyan,4,2)}
   if(g.wave===2)for(const x of [-4,4])g.vfx.ring(new Vec(x,0,0),(x>0)===light?gold:violet,1.7,2.9,.8);
 }
 if(g.wave===2 && Math.abs(Math.abs(h.pos.x)-4)<2.5&&Math.abs(h.pos.z)<2.3){
   if((h.pos.x>0)===light)h.hp=Math.min(h.maxHp,h.hp+dt*4);
   else h.cd=Math.max(0,h.cd-dt*.8);
 }
 if(!s.found&&h.pos.distanceTo(s.v)<1.4){
   s.found=true;
   const ok=g.account.memory(g.wave);
   g.banner(ok?"+10 ◆":say("تعذر الحفظ","Save failed"),say("راوي المنارات","Keeper"),memories[g.wave-1],3);
 }
}
export function mirror(g,boss){
 if(g.wave===4){boss.name=say("قيد الكسوف","Eclipse bond");return}
 if(g.wave!==2)return;
 boss.name=say("حارس المرآة","Mirror warden");
 if(!g.shard?.found)return;
 g.narrate?.(boss.name,say("أحرس آخر ذكرى لأختي. هل تعيدها إليّ؟","I guard my sister’s last memory. Will you return it?"),memories[1],[
 [say("هدّئه · درع الزمرد","Soothe · Emerald plate"),()=>{g.shard.peace=true;g.recruitBoss(boss)}],
 [say("اقبل المبارزة","Duel"),()=>{}]
 ]);
}
export function finishChapter(g){
 const done=decision=>{
   const ok=g.account.dawnWin(g.wave,decision);
   g.storySaved=ok;
   if(g.wave===4){
     g.ending=decision;g.phase="complete";g.mode="victory";g.endDelay=0;g.syncHud();
   }else{
     g.banner(ok?say("شظية جديدة","Shard found"):say("تعذر الحفظ","Save failed"),
       [say("عاد صوت ابنتي!","I hear her voice!"),say("انفتح طريق الرماد","The ash road opens"),say("نجا أهل المدينة","The city is safe")][g.wave-1],
       memories[g.wave-1],2.8);g.celebrateT=2.9;
   }
 };
 if(g.wave<4)return done(g.shard?.peace?"peace":"fight");
 g.narrate?.(say("عودة التوازن","Balance returns"),say("راوي المنارات — كيف نحفظ النصفين؟","Keeper — How shall we keep both halves?"),say("اختر عهد الفجر","Choose a covenant"),[
 [say("وزّع النور على البيوت","Share the light"),()=>done("share")],
 [say("احرس الليل مع المرآة","Guard the night"),()=>done("watch")]
 ]);
}
export function bindDawn(game,start){
 const by=id=>document.getElementById(id),dialog=by("chronicle");
 document.body.append(dialog);
 dialog.oncancel=e=>e.preventDefault();
 game.narrate=(title,speech,goal,options)=>{
   game.reading=true;
   by("chron-name").textContent=title;by("chron-speech").textContent=speech;by("chron-goal").textContent=goal;
   by("chron-actions").replaceChildren(...options.map(([label,fn])=>{
     const b=document.createElement("button");b.textContent=label;
     b.onclick=()=>{dialog.close();game.reading=false;fn()};return b;
   }));
   dialog.showModal();
 };
 by("dawn").textContent=say("✦ شظايا الفجر","✦ Dawn shards");
 by("dawn").onclick=()=>{
   const s=game.account.refresh();
   const options=chapters.slice(0,s.chapter).map((c,i)=>[(i+1)+" · "+c[en?6:4]+(s.cleared>i?" ✓":""),()=>start(i+1)]);
   options.push([say("عودة","Back"),()=>{}]);
   game.narrate(by("dawn").textContent,say("احمل لقب حارس الشفق ببطلك المختار. كل فصل يفتح من بدايته.","Take up the dusk mantle with your hero. Resume from chapter start."),
    memories.filter((_,i)=>s.memories&(1<<i)).join(" ")||say("٤ ذكريات تفتح وميض · ٢٥ جوهرة لأول إتمام لكل فصل","4 memories unlock Wameed · 25 gems per first clear"),options);
 };
}
