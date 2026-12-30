// Local presentation only. Never translate player-supplied names or wire identifiers.
import {aliasIn} from "./guest-save.js";
let en=false;
if(typeof document!=="undefined"){
  let lang;
  try{lang=localStorage.getItem("wahaj-language")}catch{}
  en=(document.documentElement.dataset.startLanguage||new URLSearchParams(location.search).get("lang")||lang)==="en";
  document.documentElement.lang=en?"en":"ar";
  document.documentElement.dir=en?"ltr":"rtl";
}
export {en};
const phrases={
"اختيار الفئة":"Class selection","الاسم المستعار":"Nickname","علم الدولة":"Country flag","بدون علم":"No flag",
"رمزك على هذا الجهاز ·":"Your code on this device ·","النمط":"Mode","فردي":"Solo","فريق":"Team",
"المجموعة":"Scope","العالم":"Global","دولتي":"My country","أصدقائي":"Friends","ترتيب":"Sort by",
"أكمل هذه الجولة":"Finish this round","عادت الروح":"Spirit returned","ربع العافية":"Quarter health","الجولة":"Round","الوحوش":"Monsters","الإنعاش":"Revives","رمز الصديق":"Friend code","أضف للمقارنة":"Compare",
"نشر نتيجتي":"Publish score","حذف نتائجي العامة":"Remove public scores","حفظ ورجوع":"Save and return",
"برونزي":"Bronze","فضي":"Silver","ذهبي":"Gold","ماسي":"Diamond","أسطوري":"Legendary",
"منقذ الفريق":"Team rescuer","صائد الزعماء":"Boss hunter","الاستكمال بيد المضيف":"Only the host can continue",
"استكمال حر":"Continue","انتهت المحاولات اليوم":"No attempts left today",
"اختر علم دولتك أولًا":"Choose a country flag first","جارٍ تحميل الترتيب…":"Loading standings…",
"أفضل نتائج الموسم · جولة / وحوش / إنعاش":"Season bests · Round / monsters / revives","لا توجد نتائج منشورة هنا بعد":"No published scores here yet",
"الترتيب غير متاح حاليًا · سجلك على الجهاز":"Standings unavailable · Your record is stored locally",
"حُذفت نتائجك العامة":"Public scores removed","نُشرت نتيجتك في الموسم":"Published this season",
"تعذّر تحديث الترتيب":"Unable to update standings","تحقق من رمز صديقك":"Check the friend code",
"حذف كل نتائج هذا المعرّف من الترتيب العام؟":"Remove all scores for this ID from the public standings?",
"الزي الأصلي":"Original outfit","أجنحة الفجر":"Dawn wings","تاج الجليد":"Ice crown","درع العقيق":"Garnet armour","هالة الليل":"Night halo",
"تم التجهيز · شاهد الزي في ساحة التدريب":"Equipped · View in training","تعذّر الحفظ على هذا الجهاز":"Unable to save on this device",
"استخدم الجمر في شجرة التطوير":"Spend your embers on upgrades","تعذّر الحفظ الدائم":"Could not save changes",
"عودة الأبطال":"Heroes return","حماية ٣ ثوانٍ":"3 seconds of protection","خارج التصنيف":"Unranked",
"انضم لفريقك!":"Joined the party!","فعّال!":"Effective!","ضعيف":"Resisted","ردّ الوهج":"Radiant counter","ردّ الفجر":"Dawn counter","صدع البرج":"Tower rift","تفادٍ مثالي":"Perfect dodge","اضرب الآن!":"Strike now!","صدّ":"Block","كسر الدرع":"Guard broken","صدّ الصدى":"Echo blocked","انهيار +50%":"Stagger +50%","ذهول":"Stunned","شرارة":"Spark","ضعف":"Weakened","تعذّر الحفظ":"Save failed","هُزم الزعيم":"Boss defeated","التقط السلاح المضيء":"Collect the glowing weapon",
"تناغم الأرواح كل ٦ ثوانٍ":"Spirit resonance every 6 seconds","انتقلت روح الحليف الأقدم إلى سلاحك":"The oldest ally empowers your weapon",
"سقط بطل":"Hero down","اقترب للإنعاش":"Move close to revive","سقط":"Fallen","لن يعود":"Gone for this run",
"غضب الزعيم!":"BOSS ENRAGED!","غضب البطل!":"Rage!","+قوة وسرعة":"More power and speed","فريق وهج":"Wahj party","تعودون معًا بعد هزيمة الزعيم":"Return together after defeating the boss",
"؟":"?","توزيع الأزرار":"Move buttons","إلغاء":"Cancel","اضغط مطوّلًا على هجوم":"Hold Attack","تفادَ الموجة المتحركة، والحلقة الثابتة تحدد الزعيم":"Dodge moving waves. The fixed ring marks the boss.","موجة سريعة":"Fast wave","جرعات وفيرة":"Extra potions","حاسمة مضاعفة":"Double critical chance","هجوم مضاعف":"Assault","كسوف!":"Eclipse!",

"اختر فئتك":"Choose your class","ابدأ القتال":"Start adventure","جارٍ التحميل…":"Loading…","لعب جماعي":"Play together","التطوير":"Upgrades","الإعدادات":"Settings","التحكم":"Controls","✦ ساحة التجربة":"✦ Training","ساحة التجربة":"Training","♛ دوري وهج":"♛ League","دوري وهج":"Wahj League","الهدايا والأزياء":"Gifts & outfits","الأزياء والهدايا":"Outfits & gifts","✦ هديتك اليومية":"✦ Daily gift","خروج":"Exit","إعدادات الرحلة":"Adventure settings","حجم الحلبة":"Arena size","اسم البطل":"Hero name","صغيرة":"Small","وسط":"Medium","كبيرة":"Large","إعدادات الكاميرا · Camera":"Camera settings","تقريب الحلبة":"Arena zoom","تقريب":"Zoom in","تبعيد":"Zoom out","افتراضي":"Default","حفظ":"Save","جودة الرسم":"Graphics quality","تلقائية":"Automatic","اقتصادية":"Low","متوسطة":"Medium","عالية":"High","فائقة · Ultra":"Ultra","أصوات الشخصيات":"Character Voices","الموسيقى":"Music","حركة المؤثرات":"Motion effects","عرض معدل الإطارات":"Show FPS","تم":"Done","تمام":"OK","متابعة اللعب":"Resume","إيقاف":"Pause","شجرة الجمر":"Ember upgrades","اهزم زعيمًا لتكسب جمرتين. يبقى التطوير محفوظًا على هذا المتصفح.":"Earn two embers per boss. Upgrades are saved in this browser.","عودة":"Back","رجوع":"Back","فريق وهج · ٢ إلى ٤ لاعبين":"Wahj party","اختر البوتات (١–٣)":"Choose bots (1–3)","إنشاء غرفة":"Create room","انضمام":"Join","المس الرمز لنسخه":"Tap the code to copy","ابدأ الجولة":"Start run","رمز الغرفة":"Room code","نسخ الرمز":"Copy code","هجوم":"Attack","تفادي":"Dodge","مهارة":"Skill","قاضية":"Ultimate","كومبو":"Combo","غضب":"Rage","كتم الصوت":"Mute","تبديل الكاميرا":"Switch camera","العصا يسار":"Joystick","حركة ناعمة في كل الاتجاهات":"Drag to move in any direction","اضغط أو استمر للسلسلة. يتجه البطل نحو أقرب وحش":"Tap or hold for a combo. Your hero targets nearby enemies.","اندفاع قصير. التوقيت المثالي يبطئ الوقت":"A short dash. Time it perfectly to slow time.","حسب الفئة. للساموراي، اضغط قبل تلقي الضربة مباشرة":"Class skill. As a samurai, parry just before impact.","تقريب / تبعيد":"Camera","يوقف القتال الفردي. تستمر مغامرة الخادم.":"Pauses solo combat. Dedicated rooms continue.","تمتلئ بالضربات. عند الذهبي تطلق ضربة حاسمة":"Charge by hitting enemies, then tap the gold icon.","الحركة":"Move","WASD / الأسهم":"WASD / arrows","J أو Space":"J / Space","E أو L":"E / L","Shift أو K":"Shift / K","قاضية عند امتلاء الشحنة":"Cast a charged ultimate","قاضية جديدة":"New ultimate","تخطي / الإبقاء على الحالية":"Skip and keep current powers","روح الزعيم":"Boss spirit","اختر روحًا تكمل بها القتال":"Choose a spirit to keep fighting","الجولة التي وصلتها":"Round reached","الزعماء المنضمّون":"Recruited bosses","الوحوش المهزومة":"Monsters defeated","أعلى جولة":"Best round","أعلى عدد وحوش":"Most monsters","اختيار الفئة والتطوير":"Classes & upgrades","العب من جديد":"Play again","هزيمة":"Defeat","انتصار":"Victory","كنز الرحلة":"Daily rewards","خزانة البطل":"Outfits","راشد":"Rashid","نورة":"Noura","الساحة الذهبية":"Golden Kingdom","عالم الثلج":"Frozen Kingdom","عالم البركان":"Volcanic Abyss","غابة السحر":"Enchanted Forest","صحراء الغسق":"Desert of Dusk","سراب الشمس":"Sun Mirage","هاوية القمر":"Moon Abyss","مملكة السماء":"Sky Kingdom","قصر اللعنة":"Haunted Castle","المدينة الغارقة":"Sunken City","كهوف البلّور":"Crystal Caverns","المدار المظلم":"Celestial Realm","عافية كاملة":"Full health","مناوشة سريعة":"Skirmish","حزمة سحرة":"Mages","وحوش ثقيلة":"Brutes","موجة مختلطة":"Mixed wave","الزعيم في الحلبة":"Boss battle","تحدّي الدوائر":"Solo trials","الزوايا":"Corners","الجزر":"Islands","الممرات":"Paths","إنقاذ":"Rescue","فريقان":"Two teams","التقاء الفريق":"Rally","أكملوا القتال معًا":"Finish the battle together","دائرة الأمان":"Moving shelter","ابقوا في الدائرة الفيروزية قبل النبضة":"Reach the turquoise ring before the pulse","الصمود معًا":"Survival","اصمدوا ٢٠ ثانية أو اهزموا الموجة":"Survive 20 seconds or defeat the wave","اهزم وحوشك ثم ساعد رفاقك":"Clear your zone and help the others","الصورة المحرّرة":"Unbound","الدرع القرمزي":"Crimson Shield","الساحر البنفسجي":"Violet Mage","الهائج الزمردي":"Emerald Berserker","الفارس الذهبي":"Golden Knight","سيد الصقيع":"Frost Lord","الحاصد الأسود":"Black Reaper","شمس الحلبة":"Arena Sun","الجناح الفولاذي":"Steel Wing"
};
// Names that are kept in Arabic inside the game and its saves, and read in English on the screen only.
const guardians={"جلمود":"Boulder","رماد":"Cinder","عاصف":"Gale","سيفار":"Sivar","صقيع":"Rime","غسق":"Dusk","نبراس":"Beacon","حديد":"Ironwing"};
for(const [ar,eng] of Object.entries(guardians)){phrases[ar]=eng;for(const [s,t] of [["الأعتى","Mighty"],["الملكي","Royal"],["الأسطوري","Legendary"]])phrases[ar+" "+s]=t+" "+eng}
const monsters={"ندى":"Dewling","جمر":"Emberling","وميض":"Sparkling","ورق":"Leafling","حارس الريح":"Wind Keeper","طيف القصر":"Castle Wraith","حارس المرجان":"Coral Keeper","فارس البلّور":"Crystal Rider","آكل النجوم":"Star Eater"};
for(const [ar,eng] of Object.entries(monsters)){phrases[ar]??=eng;phrases["نادر "+ar]="Rare "+eng}
phrases["نادر جلمود"]="Rare Boulder";
Object.assign(phrases,{
"الدرع القرمزي":"Crimson Shield","الساحر البنفسجي":"Violet Sorcerer","الهائج الزمردي":"Emerald Berserker","الفارس الذهبي":"Golden Knight","سيد الصقيع":"Frost Lord","الحاصد الأسود":"Black Reaper","شمس الحلبة":"Arena Sun","الجناح الفولاذي":"Steel Wing",
"سلطان البرج":"Tower Sultan","حارس البرج":"Tower Guard","خسوف المدار":"Orbit Eclipse","ابتعد عن مدارات النجوم":"Leave the star orbits","الصورة المحرّرة":"Unbound Form",
"تحوّل الزعيم":"Boss transforms","احذر دائرة الانفجار":"Watch the blast circle","بلورة الدرع":"Shield crystal","بلورة طاقة":"Power crystal","حطّم البلورات الثلاث لفكّ الدرع":"Break the three crystals to drop the shield",
"السلاح الناري":"Fire weapon","السلاح الكهربائي":"Lightning weapon","السلاح الثلجي":"Frost weapon","سقط من الزعيم":"Boss drop","تم التجهيز":"Equipped","حرق عند الضربة":"Hits burn","صعق عند الضربة":"Hits shock","صقيع عند الضربة":"Hits chill",
"نعمة السراب":"Mirage blessing","مدّ الهاوية":"Abyss tide","زخّة الشهب":"Meteor shower","سقوط":"Defeated","انتهت الجولة":"The round is over","سرّ مكتشف":"Secret found","رجع الزمن":"Time Echo","التفادي المثالي يعيد المهارة ويعزّز الضرر":"Perfect dodges restore your skill and boost damage",
"شرارة":"Spark","ضعف":"Weakened","رعد الرماد":"Ash Thunder","زعيم الجولة":"Round boss","شمس الشفاء":"Healing Sun","صقيع الغسق":"Dusk Frost","صاعقة قاضية!":"Ultimate strike!","متابعة الرحلة":"Journey continues",
"تعذّر حفظ الجولة على الجهاز":"This device could not save the round","الفريق":"Team","توقّف مؤقت":"Paused","بانتظار المضيف":"Waiting for the host","عودة الفريق":"The team returns","أنقذ جميع رفاقه":"Everyone was rescued",
"تكتمل صحة الفريق بعد كل ٥ جولات":"The team heals fully every 5 rounds","ترتيب المباراة":"Match results","وحوش":"Monsters","إنعاش":"Revives","ربحتم بطاقة تخطي +٣":"You won a skip card +3","جواهر وبطاقة لكل لاعب":"Gems and a card for everyone",
"أخفيت الجمرة تحت الجليد.":"I hid the ember under the ice.","البطل — إذًا دلّني عليها.":"Hero — Then show me the way.","أسيرٌ يشعل المسبك رغمًا عنه.":"A captive is forced to light the forge.","البطل — سأحطّم البوابات.":"Hero — I will break the gates.","انكسرت آخر قيودي!":"My last chains are broken!","البطل — قاتل معنا.":"Hero — Fight with us.","رامي البازوكا":"Gunner","حارس البوابة":"Gate Keeper",
"غرفة محلية":"Local room","افتحوا رابط المضيف على شبكة واي فاي موثوقة. يتوقف اللعب عند إغلاق الخادم.":"Open the host's link on a trusted Wi-Fi network. Play stops when the server closes.","شارك الرمز مع ثلاثة أصدقاء كحد أقصى":"Share the code with up to three friends","الفريق جاهز":"Team ready",
"انقطع الاتصال بالمضيف أو الغرفة ممتلئة. جرّب رمزًا جديدًا.":"The host left or the room is full. Try a new code.","انقطع اتصال أحد اللاعبين وانتهت الجولة الجماعية.":"A player disconnected and the team run ended.","تم الاتصال":"Connected","بانتظار بدء الجولة":"Waiting for the round to start",
"تعذّرت مزامنة اللعبة. تأكدوا من استخدام النسخة نفسها.":"The game could not sync. Make sure everyone uses the same version.","أدخل رمز الغرفة من ثمانية أحرف أو أرقام.":"Enter the room code: eight letters or numbers.","جارٍ الاتصال…":"Connecting…","تعذّر الاتصال. تحقّق من الإنترنت والرمز أو جرّب شبكة أخرى.":"Could not connect. Check the internet and the code, or try another network.",
"نُسخ الرمز":"Code copied","اكتب الرمز الظاهر على الجهاز الآخر":"Type this code on the other device","حماية ٣ ثوانٍ":"3 seconds of protection","خارج التصنيف":"Unranked",
"المس الشاشة لتشغيل الصوت":"Touch the screen to turn sound on","تشغيل الميكروفون ومشاركة صوتك مع لاعبي الغرفة؟ شغّله مع من تثق بهم فقط. اضغط مجددًا لإيقافه.":"Turn on the microphone and share your voice with this room? Use it only with people you trust. Press again to turn it off.","الميكروفون يعمل":"Microphone on","يحتاج رفاقك لتشغيله أيضًا":"Your friends need to turn theirs on too","تعذّر تشغيل الميكروفون. تحقّق من الإذن":"The microphone could not start. Check the permission.",
"عقرب النهار":"Day Scorpion","شوكة السرو":"Cypress Thorn","مرآة الصقيع":"Frost Mirror","حدّاد الجمر":"Ember Smith","سيف السراب":"Mirage Blade","صقر العاصفة":"Storm Falcon","حامل المفاتيح":"Key Bearer","حوت اللؤلؤ":"Pearl Whale","مطرقة البلور":"Crystal Hammer","قاطع المدار":"Orbit Cutter","سادن القبة":"Dome Warden","ناسجة الجذور":"Root Weaver","صائد الثلج":"Snow Hunter","طائر الرماد":"Ash Bird","رقيب الواحة":"Oasis Sentry","حارس السحاب":"Cloud Keeper","ملك الأطلال":"Ruin King","صوت الأعماق":"Voice of the Deep","شوكة الياقوت":"Ruby Thorn","آكل الأقمار":"Moon Eater","حامل الشمس":"Sun Bearer","عين الأدغال":"Jungle Eye","شبح الجليد":"Ice Phantom","قلب الصهارة":"Magma Heart","عاصف الرمال":"Sand Gale","جناح البرق":"Lightning Wing","ظل العرش":"Throne Shadow","تاج المدّ":"Tide Crown","ناسج الشظايا":"Shard Weaver","سيّد الأفقين":"Lord of Two Skies",
"حليفك مستمر":"Your ally stays",
"برق":"Lightning","نار":"Fire","جليد":"Ice","رياح":"Wind","ظلام":"Darkness","زلزال":"Quake","بركان":"Volcano","جاذبية":"Gravity",
"صاعقة البرق":"Lightning","عاصفة النار":"Firestorm","إعصار الجليد":"Blizzard","زوبعة الرياح":"Cyclone","خسوف الظلام":"Eclipse","انفجار الأرض":"Earthquake","مطر الحمم":"Lava Rain","ثقب الجاذبية":"Gravity Well",
"سلطان الكثبان":"Dune Sultan","سيد الصدى":"Echo Lord","حارس الشظية":"Shard Warden","ملك الكسوف":"Eclipse King","الجولة ١":"Round 1",
"الترتيب غير متاح حاليًا":"Rankings are unavailable right now","سجلك على الجهاز":"Your record stays on this device",
"وهج":"Wahj","اختر رفاقك":"Pick your team","اختيار عشوائي":"Random","ابدأ المغامرة":"Start adventure","خصوم":"Spar","الجولة 1":"Round 1","ناري":"Fire","الوحوش: 0/7":"Enemies: 0/7","✦ الغنائم والعتاد":"✦ Loot & gear","المهام":"Quests","شرارة · الرفيق":"Spark · Companion","ابدأ الفصل من جديد":"Restart chapter","الفئة":"Hero","جرّب قاضية":"Try an ultimate","محادثة صوتية":"Voice chat","تحميل المجسمات":"Loading models","اختر إنشاء غرفة أو أدخل رمز صديقك":"Create a room or enter a friend's code",
// The online server speaks Arabic only, so every notice of its Power Rounds is translated here.
"كسوف":"Eclipse","حلبة الكسوف المشتعلة":"Burning Eclipse","أطلال الواحة الغارقة":"Drowned Oasis","معبد الجليد الأسود":"Black Ice Temple","ساحة السماء العائمة":"Floating Sky",
"قفزة صعوبة جديدة":"Difficulty jump","ذهب مضاعف ×٢":"Double gold","زعيم رئيسي":"Boss","زعيم مصغّر":"Mini boss","وحش الصندوق":"Bonus box",
"ظهر زعيم المكافأة!":"Bonus boss appeared!","٢٨ ثانية · اربح بطاقة تخطي ٣ جولات":"28s · Earn a +3 skip card","زعيم المكافأة":"Bonus boss","صيّاد الكسوف":"Solar hunter","هرب زعيم المكافأة":"Bonus escaped","أكمل الجولة":"Continue the round",
"كمين الجناحين":"Twin flank","جدار الحماية":"Shield wall","قطع طريق الهروب":"Cut off retreat","تبادل النيران":"Crossfire","اندفاع مزدوج":"Twin rush","حصار النخبة":"Elite siege","عافية كاملة":"Full health",
"إغلاق":"Close","وضع الكاميرا":"Camera mode","من جديد":"Restart","الرئيسية":"Home","🎓 درس سريع":"🎓 Quick Lesson","إعدادات الكاميرا":"Camera settings","فائقة":"Ultra"
});
// Only the built-in hero names and the drawn guest names are localized. A name known to be typed is shown as entered.
export const heroLabel=(name,typed=false)=>typed?name:en&&(name==="راشد"||name==="نورة")?phrases[name]:aliasIn(name,en);
// The HUD asks for the same few labels on every frame. Each is worked out once; the list starts over when it is full.
const known=new Map();
export function tr(value){
  if(!en||typeof value!=="string")return value;
  let text=known.get(value);
  if(text===undefined){
    if(known.size>=600)known.clear();
    known.set(value,text=translate(value));
  }
  return text;
}
function translate(value){
  // A whole sentence comes first: it may contain the separator itself.
  if(Object.hasOwn(phrases,value))return phrases[value];
  const boss=/^الزعيم: (.*)$/.exec(value);
  if(boss)return "Boss · "+tr(boss[1]);
  return value.split(" · ").map(s=>Object.hasOwn(phrases,s)?phrases[s]:s.endsWith("!")&&Object.hasOwn(phrases,s.slice(0,-1))?phrases[s.slice(0,-1)]+"!":s.replace(/^٢٠ ثانية ?(.*)$/,(_,rest)=>rest?"20s "+tr(rest):"20s").replace(/^أنهيت (.+)!$/,(_,tier)=>"You cleared "+tr(tier)+"!").replace(/^الجولة /,"Round ").replace(/^سلسلة (?=\d)/,"Chain ").replace(/^التحوّل$/,"Phase II").replace(/^شفاء الفريق بعد الجولة (?=\d)/,"Team heals after round ")).join(" · ");
}
const roles={
 watar:["Watar","Resonance bond","Lyre • Link up to four foes for 4s. Notes echo to the others or hit a lone foe 30% harder."],
 falcon:["Eclipse Falcon","Falcon flash","Leap between three foes. They take more damage for two seconds."],
 tayf:["Tayf","Veil rift","Outlaw • Blink behind your foe and strike with a dagger."],
 wameed:["Wameed","Arc rail","Pulse cannon • Hit from four paces away three times to amplify the beam."],
 roots:["Root Warden","Briar vow","28 shield for 2.6s. Seeds deal +25% against bound foes."],
 tide:["Tide Dancer","Maelstrom","Water whip. Take half damage during the pull."],
 mirror:["Mirror Weaver","Glass shift","Your double repeats three attacks before you swap in a flash."],
 madar:["Madar","Lunar pull","Tower keeper • Pull a crowd inward before a second pulse."],
 archer:["Archer","Arrow rain","Twin arrows. Step back and unleash a rain of arrows."],
 dragon:["Dragon Pirate","Sea roar","Dragon gauntlets, a rising strike and a fiery sea wave."],
 shadow:["Dark Knight","Soul vortex","Reap with a scythe. Drain 12% of damage as life for 4 s."],
 gunner:["Gunner","Meteor volley","Explosive shells and a three-shot barrage."],
 warrior:["Warrior","Whirlwind","Guard frontal hits as you swing and spin out of a crowd."],
 ninja:["Ninja","Shadow Step","Every third attack throws three spinning stars."],
 mage:["Mage","Frost Seal","Ice orbs freeze ordinary enemies for 0.75s."],
 samurai:["Samurai","Dawn Cut","Dash with each slash. Parry to empower Dawn Cut."],
 heavy:["Heavy","Mountain Quake","Spinning axe, quake leap and reduced projectile damage."],
 lancer:["Lancer","Piercing Charge","Deflect a frontal bolt with a thrust and charge to break free."]
};
const powers={
 bolt:["Lightning","Strike nearby monsters."],fire:["Firestorm","Burn nearby foes with swirling flames."],
 ice:["Blizzard","Slow and damage nearby enemies."],wind:["Cyclone","Push enemies back with a vortex."],
 dark:["Eclipse","Drain health from enemies."],quake:["Earthquake","Launch enemies and interrupt attacks."],
 volcano:["Lava Rain","Call down exploding meteors."],gravity:["Gravity Well","Pull enemies inward before an explosion."]
};
export function localize(classes,arts,tree) {
  for(const button of document.querySelectorAll("#language [data-language]")){
    const lang=button.dataset.language,active=lang===(en?"en":"ar");
    button.classList.toggle("on",active);
    button.setAttribute("aria-pressed",String(active));
    button.onclick=()=>{
      if(active)return;
      const url=new URL(location.href);
      try {localStorage.setItem("wahaj-language",lang)}catch{}
      url.searchParams.set("lang",lang);
      url.searchParams.set("languageChange","1");
      location.replace(url.href);
    };
  }
  if(!en)return;
  for(const [key,data] of Object.entries(classes))[data.name,data.skill,data.line]=roles[key];
  for(const art of arts){[art.name,art.line]=powers[art.id];art.short=art.name}
  const upgrades={heart:["Ember Heart","+8% health"],edge:["Keen Edge","+7% damage"],bond:["Spirit Pact","+15% ally health"],forge:["Sun Forge","+1 legendary rank"],echo:["Echo","8% shorter skill cooldown"]};
  for(const [key,branch] of Object.entries(tree))[branch.name,branch.effect]=upgrades[key];
  const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  while(walk.nextNode()){
    const node=walk.currentNode,key=node.data.trim();
    if(Object.hasOwn(phrases,key)&&!node.parentElement?.closest("[lang=ar]"))node.data=node.data.replace(key,phrases[key]);
  }
  for(const node of document.querySelectorAll("[aria-label],[placeholder]")){
    for(const key of ["aria-label","placeholder"])if(node.hasAttribute(key))node.setAttribute(key,tr(node.getAttribute(key)));
  }
  document.title="Wahj";
  document.querySelector("#help .tip").textContent="Stay near a fallen teammate for two seconds to revive them. Once per round, the last survivor can endure six seconds to revive the whole party. With bots, your own hero returns after rounds 5, 10, 15 and so on, and until then you play as an unlocked teammate. A locked ally 🔒 is bot only: it fights for you, but you can't control it, and the run ends when no unlocked hero is left. Solo bosses join your team until permanently defeated or replaced.";
  const notes=document.querySelectorAll("#league > p:not([id])");
  if(notes[1])notes[1].textContent="These scores come from your device. Publishing shows your nickname, flag, code and best results to everyone. Use a nickname. Bot games, restored runs and continues do not count.";
  if(notes[2])notes[2].textContent="Start in Bronze. Reach rounds 5, 10, 20 and 30 for Silver, Gold, Diamond and Legendary. The first clear of each fifth boss per season earns a Revival Star, which continues a lost run. Shop Gems are a separate balance in the Shop. Free attempts reset at midnight UTC.";
  const info=document.querySelectorAll("#room > p:not([id])");
  if(info[0])info[0].textContent="Stay near a fallen teammate for two seconds to revive them. The last survivor can endure six seconds to revive the party once per round. With bots, your own hero returns after rounds 5, 10, 15 and so on, and until then you play as an unlocked teammate. A locked ally 🔒 is bot only: it fights for you, but you can't control it, and the run ends when no unlocked hero is left. In rooms with a code, the host keeps the progress and the run ends if anyone leaves. To play on a server, choose Server adventure.";
  if(info[1])info[1].textContent="Your nickname and flag are shared. Voice is optional. Devices connect directly, so other players may see your network address. Share invites only with people you trust.";
}
