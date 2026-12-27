// Local presentation only. Never translate player-supplied names or wire identifiers.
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
"روح البوس":"Boss spirit","أكمل هذه الدائرة":"Finish this round","عادت الروح":"Spirit returned","ربع العافية":"Quarter health","الدائرة":"Round","القتل":"Kills","الإنعاش":"Revives","رمز الصديق":"Friend code","أضف للمقارنة":"Compare",
"نشر نتيجتي":"Publish score","حذف نتائجي العامة":"Remove public scores","حفظ ورجوع":"Save and return",
"برونزي":"Bronze","فضي":"Silver","ذهبي":"Gold","ماسي":"Diamond","أسطوري":"Legendary",
"منقذ الفريق":"Team rescuer","صائد الزعماء":"Boss hunter","الاستكمال بيد المضيف":"Only the host can continue",
"استكمال حر":"Continue","انتهت المحاولات اليوم":"No attempts left today",
"اختر علم دولتك أولًا":"Choose a country flag first","جارٍ تحميل الترتيب…":"Loading standings…",
"أفضل نتائج الموسم · دائرة / قتل / إنعاش":"Season bests · Round / kills / revives","لا توجد نتائج منشورة هنا بعد":"No published scores here yet",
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
"؟":"?","توزيع الأزرار":"Move buttons","إلغاء":"Cancel","اضغط مطوّلًا على هجوم":"Hold Attack","تفادَ الموجة المتحركة، والحلقة الثابتة تحدد الزعيم":"Dodge moving waves. The fixed ring marks the boss.","موجة سريعة":"Fast wave","بوشنات وفيرة":"Extra potions","حاسمة مضاعفة":"Double critical chance","هجوم مضاعف":"Assault","كسوف!":"Eclipse!",

"اختر فئتك":"Choose your class","ابدأ القتال":"Start adventure","جارٍ التحميل…":"Loading…","لعب جماعي":"Play together","التطوير":"Upgrades","الإعدادات":"Settings","التحكم":"Controls","✦ ساحة التجربة":"✦ Training","ساحة التجربة":"Training","♛ دوري وهج":"♛ League","دوري وهج":"Wahj League","الهدايا والأزياء":"Gifts & outfits","الأزياء والهدايا":"Outfits & gifts","✦ هديتك اليومية":"✦ Daily gift","خروج":"Exit","إعدادات الرحلة":"Adventure settings","حجم الحلبة":"Arena size","اسم البطل":"Hero name","صغيرة":"Small","وسط":"Medium","كبيرة":"Large","إعدادات الكاميرا · Camera":"Camera settings","تقريب الحلبة":"Arena zoom","تقريب":"Zoom in","تبعيد":"Zoom out","افتراضي":"Default","حفظ":"Save","جودة الرسم":"Graphics quality","تلقائية":"Automatic","اقتصادية":"Low","متوسطة":"Medium","عالية":"High","فائقة · Ultra":"Ultra","أصوات الشخصيات":"Character voices","رذاذ دم كرتوني":"Stylized blood","الموسيقى":"Music","حركة المؤثرات":"Motion effects","عرض معدل الإطارات":"Show FPS","تم":"Done","تمام":"OK","متابعة اللعب":"Resume","إيقاف":"Pause","إعادة من الدائرة 1":"Restart at round 1","العودة لاختيار الفئة":"Back to class selection","شجرة الجمر":"Ember upgrades","اهزم زعيمًا لتكسب جمرتين. يبقى التطوير محفوظًا على هذا المتصفح.":"Earn two embers per boss. Upgrades are saved in this browser.","عودة":"Back","رجوع":"Back","فريق وهج · ٢ إلى ٤ لاعبين":"Wahj party","اختر البوتات (١–٣)":"Choose bots (1–3)","إنشاء غرفة":"Host peer room","انضمام":"Join","المس الرمز لنسخه":"Tap the code to copy","ابدأ الجولة":"Start run","رمز الغرفة":"Room code","نسخ الرمز":"Copy code","هجوم":"Attack","تفادي":"Dodge","مهارة":"Skill","قاضية":"Ultimate","كومبو":"Combo","غضب":"Rage","كتم الصوت":"Mute","تبديل الكاميرا":"Switch camera","العصا يسار":"Joystick","حركة ناعمة في كل الاتجاهات":"Drag to move in any direction","اضغط أو استمر للسلسلة. يتجه البطل نحو أقرب وحش":"Tap or hold for a combo. Your hero targets nearby enemies.","اندفاع قصير. التوقيت المثالي يبطئ الوقت":"A short dash. Time it perfectly to slow time.","حسب الفئة. للساموراي، اضغط قبل تلقي الضربة مباشرة":"Class skill. As a samurai, parry just before impact.","تقريب / تبعيد":"Camera","يوقف القتال الفردي. تستمر مغامرة الخادم.":"Pauses solo combat. Dedicated rooms continue.","تمتلئ بالضربات. عند الذهبي تطلق ضربة حاسمة":"Charge by hitting enemies, then tap the gold icon.","الحركة":"Move","WASD / الأسهم":"WASD / arrows","J أو Space":"J / Space","E أو L":"E / L","Shift أو K":"Shift / K","قاضية عند امتلاء الشحنة":"Cast a charged ultimate","قاضية جديدة":"New ultimate","تخطي / الإبقاء على الحالية":"Skip and keep current powers","روح الزعيم":"Boss spirit","اختر روحًا تكمل بها القتال":"Choose a spirit to keep fighting","الدائرة اللي وصلتها":"Round reached","الزعماء المنضمّون":"Recruited bosses","الوحوش المهزومة":"Monsters defeated","أعلى دائرة":"Best round","أعلى عدد وحوش":"Most kills","اختيار الفئة والتطوير":"Classes & upgrades","العب من جديد":"Play again","هزيمة":"Defeat","انتصار":"Victory","كنز الرحلة":"Daily rewards","خزانة البطل":"Outfits","راشد":"Rashid","نورة":"Noura","الساحة الذهبية":"Golden Kingdom","عالم الثلج":"Frozen Kingdom","عالم البركان":"Volcanic Abyss","غابة السحر":"Enchanted Forest","صحراء الغسق":"Desert of Dusk","سراب الشمس":"Sun Mirage","هاوية القمر":"Moon Abyss","مملكة السماء":"Sky Kingdom","قصر اللعنة":"Haunted Castle","المدينة الغارقة":"Sunken City","كهوف البلّور":"Crystal Caverns","المدار المظلم":"Celestial Realm","عافية كاملة":"Full health","مناوشة سريعة":"Skirmish","حزمة سحرة":"Mages","وحوش ثقيلة":"Brutes","موجة مختلطة":"Mixed wave","الزعيم في الحلبة":"Boss battle","تحدّي الدوائر":"Solo trials","الزوايا":"Corners","الجزر":"Islands","الممرات":"Paths","إنقاذ":"Rescue","فريقان":"Two teams","التقاء الفريق":"Rally","أكملوا القتال معًا":"Finish the battle together","دائرة الأمان":"Moving shelter","ابقوا في الدائرة الفيروزية قبل النبضة":"Reach the turquoise ring before the pulse","الصمود معًا":"Survival","اصمدوا ٢٠ ثانية أو اهزموا الموجة":"Survive 20 seconds or defeat the wave","اهزم وحوشك ثم ساعد رفاقك":"Clear your zone and help the others","الصورة المحرّرة":"Unbound","الدرع القرمزي":"Crimson Shield","الساحر البنفسجي":"Violet Mage","الهائج الزمردي":"Emerald Berserker","الفارس الذهبي":"Golden Knight","سيد الصقيع":"Frost Lord","الحاصد الأسود":"Black Reaper","شمس الحلبة":"Arena Sun","الجناح الفولاذي":"Steel Wing"
};
// Only the built-in hero names are localized; a typed name is always shown as entered.
export const heroLabel=name=>en&&(name==="راشد"||name==="نورة")?phrases[name]:name;
export function tr(value){
  if(!en||typeof value!=="string")return value;
  return value.split(" · ").map(s=>Object.hasOwn(phrases,s)?phrases[s]:s.endsWith("!")&&Object.hasOwn(phrases,s.slice(0,-1))?phrases[s.slice(0,-1)]+"!":s.replace(/^الدائرة /,"Round ").replace(/^سلسلة (?=\d)/,"Chain ").replace(/^الزعيم: /,"Boss · ")).join(" · ");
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
  for(const art of arts)[art.name,art.line]=powers[art.id];
  const upgrades={heart:["Ember Heart","+8% health"],edge:["Keen Edge","+7% damage"],bond:["Spirit Pact","+15% ally health"],forge:["Sun Forge","+1 legendary rank"],echo:["Echo","8% shorter skill cooldown"]};
  for(const [key,branch] of Object.entries(tree))[branch.name,branch.effect]=upgrades[key];
  const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  while(walk.nextNode()){
    const node=walk.currentNode,key=node.data.trim();
    if(Object.hasOwn(phrases,key))node.data=node.data.replace(key,phrases[key]);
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
  if(info[0])info[0].textContent="Stay near a fallen teammate for two seconds to revive them. The last survivor can endure six seconds to revive the party once per round. With bots, your own hero returns after rounds 5, 10, 15 and so on, and until then you play as an unlocked teammate. A locked ally 🔒 is bot only: it fights for you, but you can't control it, and the run ends when no unlocked hero is left. In peer rooms the host controls progress. Leaving ends the peer session. For shared server combat, choose Server adventure.";
  if(info[1])info[1].textContent="Your nickname and flag are shared. Voice is optional. Peer connections may reveal your network address. Share invites only with people you trust.";
}
