// The approved extra lines: a fallen teammate calls for help, teammates encourage a player in the red, each boss has words
// and a voice of its own, and every ultimate is called by its name. No page and no audio here, so all of it can be tested
// alone. The recordings come from tools/generate-approved-voices.py, which speaks these same words with every vowel.
import {bossLines,linesOf,takesOf,talk} from "./hype.js";
import {clipPath,heroes,langs} from "./voice-clips.js";

// Said by a fallen teammate, each hero in their own voice: [Arabic, English].
export const helpLines=[["انعشني!","Revive me!"],["ساعدني!","Help me!"]];
// Said by the nearest teammate when the player's health is red.
export const courage={
 warrior:[["لا تراجع اليوم!","No backing down today!"],["درعي في المقدمة!","My shield is up front!"],["نقف من جديد!","We stand again!"],["القلب الشجاع لا يقع!","A brave heart never falls!"]],
 ninja:[["هدوء... ثم ضربة!","Calm... then strike!"],["الظلال تغطينا!","The shadows cover us!"],["خطوة خفيفة وننجو!","One light step and we're safe!"],["لم ينتهِ الأمر بعد!","It's not over yet!"]],
 samurai:[["نَفَس عميق، ثم نعود!","Deep breath, then we return!"],["الثبات نصف النصر!","Staying steady is half the win!"],["السيف لا ينحني!","The blade does not bend!"],["الشرف في الصمود!","There is honor in holding on!"]],
 mage:[["برود أعصاب!","Stay cool!"],["الشتاء يمر دائمًا!","Winter always passes!"],["سحري يغطي الطريق!","My magic covers the way!"],["عقل هادئ يفوز!","A calm mind wins!"]],
 lancer:[["راية الفريق عالية!","Our banner flies high!"],["الشمس تشرق من جديد!","The sun rises again!"],["رمحي يفتح الطريق!","My lance clears the way!"],["للأمام بلا خوف!","Forward, no fear!"]],
 heavy:[["الجبل لا يسقط!","Mountains don't fall!"],["خلف ظهري أمان!","It's safe behind me!"],["على مهل ونفوز!","Slow and steady, we win!"],["العاصفة تعبر والجبل باقٍ!","Storms pass, mountains stay!"]],
 archer:[["عيني على الخطر!","I've got eyes on the danger!"],["سهم واحد يقلب المعركة!","One arrow can turn this!"],["نَفَس هادئ... وإصابة!","Breathe... and hit!"],["فرصة واحدة تكفي!","One chance is enough!"]],
 dragon:[["نار التنين ما تنطفي!","Dragon fire never goes out!"],["الموج العالي لعبتنا!","We love big waves!"],["القبطان ما يترك طاقمه!","A captain never leaves the crew!"],["الكنز قدامنا!","The treasure is just ahead!"]],
 shadow:[["الظلام في صفنا!","The dark is on our side!"],["ظلي درع للفريق!","My shadow shields the team!"],["كل ليلة لها فجر!","Every night has a dawn!"],["صمت... ثم نصر!","Silence... then victory!"]],
 gunner:[["الدعم وصل!","Backup is here!"],["عندي صواريخ تكفي!","I've got plenty of rockets!"],["نرجع بقوة... بوووم!","We come back with a boom!"],["ابتسامة ونكمل!","Smile and keep going!"]],
 falcon:[["من السماء أراقب!","I'm watching from the sky!"],["الصقر يعلو بعد العاصفة!","Falcons rise after storms!"],["الريح تتغير لصالحنا!","The wind is turning our way!"],["جناحي فوق الفريق!","My wing is over the team!"]],
 roots:[["جذورنا قوية!","Our roots are strong!"],["بعد المطر زهور!","After rain come flowers!"],["الغابة كلها معنا!","The whole forest is with us!"],["ننمو من جديد!","We grow back!"]],
 tide:[["المد راجع لنا!","Our tide is coming back!"],["كل موجة تقوم!","Every wave rises again!"],["هدوء البحر معنا!","The calm sea is with us!"],["ننساب ونعود!","We flow and return!"]],
 mirror:[["القوة تنعكس هنا!","Strength reflects right here!"],["خدعة صغيرة وننجو!","One little trick and we're safe!"],["المرآة لا تنكسر!","This mirror won't break!"],["صورتنا صورة أبطال!","We look like heroes!"]],
 tayf:[["السراب يخفينا!","The mirage hides us!"],["الرمل يمحو التعب!","The sand wipes the tiredness away!"],["أعرف طريق النجاة!","I know the way out!"],["الصحراء تعلّم الصبر!","The desert teaches patience!"]],
 wameed:[["الشحن بدأ!","Charging up!"],["شرارة واحدة تكفي!","One spark is enough!"],["الطاقة راجعة!","Power's coming back!"],["البرق يضرب مرتين!","Lightning does strike twice!"]],
 madar:[["القمر يدور ويعود!","The moon always comes back!"],["النجوم في صفنا!","The stars are on our side!"],["الجاذبية معنا!","Gravity is with us!"],["المدار ثابت!","Orbit is steady!"]],
 watar:[["اللحن ما خلص!","The song isn't over!"],["نغمة أمل للجميع!","A note of hope for everyone!"],["الإيقاع يرجع أقوى!","The beat comes back stronger!"],["نعزف للنصر!","We play for victory!"]]
};
// The twelve bosses, by the ids of the Guardian Book: g0 to g7 are the guardians, m0 to m3 the masters.
export const bossWords={
 g0:{enter:[["أنا الصخر الذي لا يلين.","I am the stone that never yields."],["اضربوني... وستنكسرون.","Strike me, and break."]],fall:[["الصخر... تشقق أخيرًا.","The stone... cracks at last."],["جبلٌ سقط... فاحذروا ما تحته.","A mountain falls. Beware what lies beneath."]]},
 g1:{enter:[["من الرماد نهضتُ، فاحذروا ناري.","I rose from ash. Beware my fire."],["كل نور هنا سيصير رمادًا.","Every light here will turn to ash."]],fall:[["انطفأت ناري...","My fire... goes out."],["تحت الرماد جمرة... لا تنسوا.","One ember remains. Do not forget."]]},
 g2:{enter:[["العاصفة لا تستأذن أحدًا.","The storm asks no one's leave."],["سأمحو آثاركم بالريح.","The wind will erase your steps."]],fall:[["هدأت الريح... الآن.","The wind rests... for now."],["حتى العاصفة... تتعب.","Even storms... grow tired."]]},
 g3:{enter:[["انحنوا أمام نصل الشمس.","Bow before the blade of the sun."],["لم يصمد أحدٌ أمام سيفي.","No one has stood against my sword."]],fall:[["سيفي... سقط من يدي.","My sword... slips from my hand."],["الغروب... جاء لي أنا.","The sunset... came for me."]]},
 g4:{enter:[["البرد وصل. ولن يرحل.","The cold is here. It will not leave."],["سيصمت كل شيء تحت جليدي.","All falls silent under my ice."]],fall:[["الجليد... يذوب...","The ice... is melting..."],["سيعود الشتاء يومًا.","Winter will return one day."]]},
 g5:{enter:[["انتهى نهاركم. هذا ليلي.","Your day is over. This is my night."],["الهلال يراقبكم.","The crescent is watching you."]],fall:[["طلع الفجر... فخسرتُ.","Dawn breaks... and I lose."],["يختفي الظل... ولا ينتهي.","Shadows fade. They never end."]]},
 g6:{enter:[["نوري يحرق من يتحداه.","My light burns all who defy it."],["لا ظلّ يخفيكم عني.","No shadow can hide you from me."]],fall:[["خفت النور...","The light... dims..."],["من يحرس النور بعدي؟","Who will guard the light after me?"]]},
 g7:{enter:[["أجنحة الحديد تغلق السماء.","Iron wings close the sky."],["فأسي لا تعرف التردد.","My axe knows no doubt."]],fall:[["انكسر الجناح...","The wing... is broken..."],["حتى الحديد... يصدأ.","Even iron... rusts."]]},
 m0:{enter:[["دخلتم مملكتي بلا إذن.","You entered my kingdom without leave."],["الرمال تبتلع كل غرور.","The sands swallow all pride."]],fall:[["عرشي... يبتلعه الرمل.","My throne... sinks into the sand."],["انتهى حكمي... والصحراء باقية.","My reign ends. The desert remains."]]},
 m1:{enter:[["أسمع خوفكم... يتردد.","I hear your fear... echo."],["كل خطوة تقودكم إليّ.","Every step leads you to me."]],fall:[["صوتي... يتلاشى...","My voice... fades away..."],["الصمت... هزمني.","Silence... has beaten me."]]},
 m2:{enter:[["هذا الطريق مغلق إلى الأبد.","This road is closed forever."],["الشظية لي، وأنا ظلها.","The shard is mine, and I am its shadow."]],fall:[["انتهت حراستي...","My watch... is over..."],["خذوا الشظية... واحذروها.","Take the shard... and beware of it."]]},
 m3:{enter:[["اليوم تنطفئ الشمس.","Today the sun goes dark."],["لا فجر بعد هذا الليل.","No dawn follows this night."]],fall:[["النور... عاد...","The light... returns..."],["كل كسوف ينتهي... حتى أنا.","Every eclipse ends. Even mine."]]}
};
export const bosses=Object.keys(bossWords);
export const bossNames={
 g0:["جلمود","Boulder"],g1:["رماد","Cinder"],g2:["عاصف","Gale"],g3:["سيفار","Sivar"],
 g4:["صقيع","Rime"],g5:["غسق","Dusk"],g6:["نبراس","Beacon"],g7:["حديد","Ironwing"],
 m0:["سلطان الكثبان","Dune Sultan"],m1:["سيد الصدى","Echo Lord"],m2:["حارس الشظية","Shard Warden"],m3:["ملك الكسوف","Eclipse King"]
};
// The plain name of each power. The hero's own special name stays the older recording, mood "ult".
export const powerNames={
 bolt:["صاعقة البرق","Lightning"],fire:["عاصفة النار","Firestorm"],ice:["إعصار الجليد","Blizzard"],wind:["زوبعة الرياح","Cyclone"],
 dark:["خسوف الظلام","Eclipse"],quake:["انفجار الأرض","Earthquake"],volcano:["مطر الحمم","Lava Rain"],gravity:["ثقب الجاذبية","Gravity Well"]
};
export const powers=Object.keys(powerNames);

const isHero=job=>Object.hasOwn(courage,job),isBoss=who=>Object.hasOwn(bossWords,who);
const powerOf=mood=>typeof mood==="string"&&mood.startsWith("ult-")&&Object.hasOwn(powerNames,mood.slice(4))?mood.slice(4):null;
// The extra lines of a speaker in this mood, or null when the mood is not one of them.
function own(who,mood){
 if(isBoss(who))return Object.hasOwn(bossWords[who],mood)?bossWords[who][mood]:null;
 if(!isHero(who))return null;
 if(mood==="down")return helpLines;
 if(mood==="encourage")return courage[who];
 return powerOf(mood)?[powerNames[powerOf(mood)]]:null;
}
// Is this recording one of the extra ones? clipPlayer() asks here for speakers and moods it does not know itself.
export const has=(who,mood,take=0)=>Number.isInteger(take)&&take>=0&&take<(own(who,mood)?.length??0);
export const extras={has};
// Every line of a speaker, old and new. shuffler() takes this in place of linesOf(), so one bag serves all of them.
export const spokenLines=(who,mood)=>own(who,mood)??(isBoss(who)?bossLines[mood]:linesOf(who,mood));
export const spokenLine=(who,mood,take=0)=>spokenLines(who,mood)[take];
export const spokenTakes=(who,mood)=>own(who,mood)?.length??takesOf(isBoss(who)?"boss":who,mood);
const moodsOf=who=>isBoss(who)?["enter","fall"]:["down","encourage",...powers.map(kind=>"ult-"+kind)];
// All new files. The older ones stay in the manifest of voice-clips.js.
export const extraManifest=[...heroes,...bosses].flatMap(who=>langs.flatMap(lang=>moodsOf(who).flatMap(mood=>own(who,mood).map((_,take)=>clipPath(who,mood,lang,take)))));

// The turn of each new kind, in seconds, at least as long as its longest file. tests/approved-voices.mjs measures the files.
export const extraTalk={down:1.35,encourage:2.75,ult:1.8,enter:3,fall:3};
// The turn of any line, old or new.
export const talkOf=(who,mood)=>own(who,mood)?extraTalk[powerOf(mood)?"ult":mood]:talk[mood];

// The recording that names the power that was really fired. `native`: the hero's own power in the first place, which has the
// special name. Anything else is called by its plain name. An unknown power gets the older general line without a name.
export const ultMood=(kind,native=false)=>native?"ult":Object.hasOwn(powerNames,kind)?"ult-"+kind:"hype";

// The voice of a boss is the one whose name stands over its health. A guardian's name may have words around it, a master has
// the name alone. A boss of the tower or of the Story with a name of its own keeps the shared voice, and so does everybody
// for the low-health line.
export function bossVoiceOf(unit,moment){
 if(moment==="low"||!unit?.name||unit.spire)return "boss";
 const master=bosses.find(id=>id[0]==="m"&&bossNames[id].includes(unit.name)),guardian="g"+unit.originBoss;
 return master??(isBoss(guardian)&&unit.name.split(" ").some(word=>bossNames[guardian].includes(word))?guardian:"boss");
}

// When a call for help and an encouragement may be heard. All times are in seconds on the fight's own clock.
export const helpWait=.8,helpGap=12,helpMost=3;      // after the fall, between two calls, for each fall
export const redBelow=.3,redAgain=.5,courageGap=20;  // share of health, share of health, between two lines
// `chatter`: the shuffler of the fight, made with spokenLines.
// tick({now, self, team, free}) answers at most one line to say now, {unit, mood, take, text}, and which calls to end.
//  self: the hero the player steers. free: may a teammate speak now? (nobody speaks, nothing more important waits)
//  team: [{hero, open, helped, far}] - open: can be helped up at all, helped: somebody stands there and helps,
//        far: the distance to `self`.
export function teamWords(chatter){
 const falls=new Map();let armed=true,next=0,calling=null;
 return {
  tick({now,self,team,free}){
   const others=team.filter(p=>p.hero!==self);
   for(const p of team){
    if(p.hero.alive||!p.open){falls.delete(p.hero);continue}
    // The hero the player steers has no call of its own, but its fall counts from the moment it fell.
    if(!falls.has(p.hero))falls.set(p.hero,{at:now+helpWait,left:helpMost});
   }
   for(const hero of falls.keys())if(!team.some(p=>p.hero===hero))falls.delete(hero);
   // Somebody has come, or the hero stands again: a call that is still heard ends at once.
   if(calling&&now>=calling.until)calling=null;
   const caller=calling&&team.find(p=>p.hero===calling.hero),hush=!!calling&&(!caller||caller.hero.alive||!caller.open||caller.helped);
   if(hush)calling=null;
   const share=self?.alive?self.hp/Math.max(1,self.maxHp):1;
   if(share>redAgain)armed=true;
   if(!free||hush)return {hush,line:null};
   const say=(unit,mood)=>{const take=chatter.next(unit.job,mood);return {hush,line:{unit,mood,take,text:spokenLine(unit.job,mood,take)}}};
   // A call for help goes first. The one who has waited longest calls.
   const due=others.filter(p=>!p.helped&&falls.get(p.hero)?.left>0&&falls.get(p.hero).at<=now).sort((a,b)=>falls.get(a.hero).at-falls.get(b.hero).at)[0];
   if(due){
    const fall=falls.get(due.hero);fall.left--;fall.at=now+helpGap;calling={hero:due.hero,until:now+extraTalk.down};
    return say(due.hero,"down");
   }
   if(armed&&self?.alive&&share<redBelow&&now>=next){
    const near=others.filter(p=>p.hero.alive).sort((a,b)=>a.far-b.far)[0];
    if(near){armed=false;next=now+courageGap;return say(near.hero,"encourage")}
   }
   return {hush,line:null};
  },
  reset(){falls.clear();armed=true;next=0;calling=null}
 };
}

// The recordings worth decoding before they are needed, as [speaker, mood, take]: the powers each hero carries, their calls,
// and one encouragement each. team: [{job, loadout, own}], own: the kind of the hero's own power. boss: see bossVoiceOf().
export function wanted(team,boss){
 const list=[];
 for(const {job,loadout=[],own:mine} of team){
  loadout.forEach((kind,slot)=>{const mood=ultMood(kind,slot===0&&kind===mine);if(has(job,mood))list.push([job,mood,0])});
  helpLines.forEach((_,take)=>list.push([job,"down",take]));
  list.push([job,"encourage",0]);
 }
 if(isBoss(boss))for(const mood of ["enter","fall"])bossWords[boss][mood].forEach((_,take)=>list.push([boss,mood,take]));
 return list.filter(([who,mood,take])=>has(who,mood,take));
}
