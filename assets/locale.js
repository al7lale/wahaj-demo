// Local presentation only. Never translate player-supplied names or wire identifiers.
let en=false;
if(typeof document!=="undefined"){
  let lang;
  try{lang=localStorage.getItem("wahaj-language")}catch{}
  en=(new URLSearchParams(location.search).get("lang")||lang)==="en";
  document.documentElement.lang=en?"en":"ar";
  document.documentElement.dir=en?"ltr":"rtl";
}
export {en};
const phrases={
"توزيع الأزرار":"Move buttons","إلغاء":"Cancel","اضغط مطوّلًا على هجوم":"Hold Attack","تفادَ الدوائر الحمراء":"Dodge the red circles","موجة سريعة":"Fast wave","بوشنات وفيرة":"Extra potions","حاسمة مضاعفة":"Double critical chance","هجوم مضاعف":"Assault","كسوف!":"Eclipse!",

"وَهَج II — عهد الرماد":"Wahaj II · Oath of Ash","وَهَج · عهد الرماد":"WAHAJ · OATH OF ASH","اختر فئتك":"Choose your class","ابدأ القتال":"Start adventure","جارٍ التحميل…":"Loading…","لعب جماعي":"Play together","التطوير":"Upgrades","الإعدادات":"Settings","التحكم":"Controls","✦ ساحة التجربة":"✦ Training","ساحة التجربة":"Training","♛ دوري وهج":"♛ League","دوري وهج":"Wahaj League","الهدايا والأزياء":"Gifts & outfits","الأزياء والهدايا":"Outfits & gifts","✦ هديتك اليومية":"✦ Daily gift","خروج":"Exit","إعدادات الرحلة":"Adventure settings","حجم الحلبة":"Arena size","اسم البطل":"Hero name","صغيرة":"Small","وسط":"Medium","كبيرة":"Large","إعدادات الكاميرا · Camera":"Camera settings","تقريب الحلبة":"Arena zoom","تقريب":"Zoom in","تبعيد":"Zoom out","افتراضي":"Default","حفظ":"Save","جودة الرسم":"Graphics quality","تلقائية":"Automatic","اقتصادية":"Low","متوسطة":"Medium","عالية":"High","فائقة · Ultra":"Ultra","صوت الزعيم":"Boss voices","رذاذ دم كرتوني":"Stylized blood","الموسيقى":"Music","حركة المؤثرات":"Motion effects","عرض معدل الإطارات":"Show FPS","تم":"Done","تمام":"OK","متابعة اللعب":"Resume","إيقاف":"Pause","إعادة من الدائرة 1":"Restart at round 1","العودة لاختيار الفئة":"Back to class selection","شجرة الجمر":"Ember upgrades","اهزم زعيمًا لتكسب جمرتين. يبقى التطوير محفوظًا على هذا المتصفح.":"Earn two embers per boss. Upgrades are saved in this browser.","عودة":"Back","رجوع":"Back","فريق وهج · ٢ إلى ٤ لاعبين":"Wahaj party","تشكيلة فورية · أنت و٣ بوتات":"Practice with three bots","إنشاء غرفة":"Host peer room","انضمام":"Join","المس الرمز لنسخه":"Tap the code to copy","ابدأ الجولة":"Start run","رمز الغرفة":"Room code","نسخ الرمز":"Copy code","هجوم":"Attack","تفادي":"Dodge","مهارة":"Skill","قاضية":"Ultimate","كومبو":"Combo","غضب":"Rage","كتم الصوت":"Mute","تبديل الكاميرا":"Switch camera","العصا يسار":"Joystick","حركة ناعمة في كل الاتجاهات":"Drag to move in any direction","اضغط أو استمر للسلسلة. يتجه البطل نحو أقرب وحش":"Tap or hold for a combo. Your hero targets nearby enemies.","اندفاع قصير. التوقيت المثالي يبطئ الوقت":"A short dash. Time it perfectly to slow time.","حسب الفئة. للساموراي، اضغط قبل تلقي الضربة مباشرة":"Class skill. As a samurai, parry just before impact.","تقريب / تبعيد":"Camera","يوقف القتال الفردي. تستمر مغامرة الخادم.":"Pauses solo combat. Dedicated rooms continue.","تمتلئ بالضربات. عند الذهبي تطلق ضربة حاسمة":"Charge by hitting enemies, then tap the gold icon.","الحركة":"Move","WASD / الأسهم":"WASD / arrows","J أو Space":"J / Space","E أو L":"E / L","Shift أو K":"Shift / K","قاضية عند امتلاء الشحنة":"Cast a charged ultimate","قاضية جديدة":"New ultimate","تخطي / الإبقاء على الحالية":"Skip and keep current powers","روح الزعيم":"Boss spirit","اختر روحًا تكمل بها القتال":"Choose a spirit to keep fighting","الدائرة اللي وصلتها":"Round reached","الزعماء المنضمّون":"Recruited bosses","الوحوش المهزومة":"Monsters defeated","أعلى دائرة":"Best round","أعلى عدد وحوش":"Most kills","اختيار الفئة والتطوير":"Classes & upgrades","العب من جديد":"Play again","هزيمة":"Defeat","انتصار":"Victory","كنز الرحلة":"Daily rewards","خزانة البطل":"Outfits","راشد":"Rashid","نورة":"Noura","الساحة الذهبية":"Golden Kingdom","عالم الثلج":"Frozen Kingdom","عالم البركان":"Volcanic Abyss","غابة السحر":"Enchanted Forest","صحراء الغسق":"Desert of Dusk","سراب الشمس":"Sun Mirage","هاوية القمر":"Moon Abyss","مملكة السماء":"Sky Kingdom","قصر اللعنة":"Haunted Castle","المدينة الغارقة":"Sunken City","كهوف البلّور":"Crystal Caverns","المدار المظلم":"Celestial Realm","عافية كاملة":"Full health","مناوشة سريعة":"Skirmish","حزمة سحرة":"Mages","وحوش ثقيلة":"Brutes","موجة مختلطة":"Mixed wave","الزعيم في الحلبة":"Boss battle","تحدّي الدوائر":"Solo trials","الزوايا":"Corners","الجزر":"Islands","الممرات":"Paths","إنقاذ":"Rescue","فريقان":"Two teams","التقاء الفريق":"Rally","أكملوا القتال معًا":"Finish the battle together","دائرة الأمان":"Moving shelter","ابقوا في الدائرة الفيروزية قبل النبضة":"Reach the turquoise ring before the pulse","الصمود معًا":"Survival","اصمدوا ٢٠ ثانية أو اهزموا الموجة":"Survive 20 seconds or defeat the wave","اهزم وحوشك ثم ساعد رفاقك":"Clear your zone and help the others","الصورة المحرّرة":"Unbound","الدرع القرمزي":"Crimson Shield","الساحر البنفسجي":"Violet Mage","الهائج الزمردي":"Emerald Berserker","الفارس الذهبي":"Golden Knight","سيد الصقيع":"Frost Lord","الحاصد الأسود":"Black Reaper","شمس الحلبة":"Arena Sun","الجناح الفولاذي":"Steel Wing"
};
export function tr(value){
  if(!en||typeof value!=="string")return value;
  return value.split(" · ").map(s=>Object.hasOwn(phrases,s)?phrases[s]:s.replace(/^الدائرة /,"Round ").replace(/^الزعيم: /,"Boss · ")).join(" · ");
}
const roles={
 warrior:["Warrior","Whirlwind","A balanced sword with a wide double strike."],
 ninja:["Ninja","Shadow Step","Every third attack throws three spinning stars."],
 mage:["Mage","Frost Seal","Freeze enemies around a distant target."],
 samurai:["Samurai","Dawn Cut","Parry just before impact to empower the next slash."],
 heavy:["Heavy","Mountain Quake","Leap in armor and slam the ground with a massive axe."],
 lancer:["Lancer","Piercing Charge","Rush through enemies with a long spear."]
};
const powers={
 bolt:["Lightning","Strike nearby monsters."],fire:["Firestorm","Burn nearby foes with swirling flames."],
 ice:["Blizzard","Slow and damage nearby enemies."],wind:["Cyclone","Push enemies back with a vortex."],
 dark:["Eclipse","Drain health from enemies."],quake:["Earthquake","Launch enemies and interrupt attacks."],
 volcano:["Lava Rain","Call down exploding meteors."],gravity:["Gravity Well","Pull enemies inward before an explosion."]
};
export function localize(classes,arts,tree) {
  const language=document.getElementById("language");
  language.value=en?"en":"ar";
  language.onchange=()=>{
    const url=new URL(location.href);
    try {localStorage.setItem("wahaj-language",language.value)}catch{}
    url.searchParams.set("lang",language.value);
    location.replace(url.href);
  };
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
  document.title="WAHAJ II · Oath of Ash";
  document.getElementById("keys").textContent="WASD Move · Space Attack · Shift Dodge · E Skill · Q/U/Y Ultimate · C Camera";
  document.getElementById("camera-instructions").textContent="Drag to rotate. Press C to switch. Adjust distance in settings. Unlock for wheel controls.";
  document.querySelector("#help .tip").textContent="Stay near a fallen teammate for two seconds to revive them. Once per round, the last survivor can endure six seconds to revive the whole party. Solo bosses join your team until permanently defeated or replaced.";
  const info=document.querySelectorAll("#room > p:not([id])");
  if(info[0])info[0].textContent="In peer rooms the host controls progress. Leaving ends the peer session. For shared server combat, choose Server adventure.";
  if(info[1])info[1].textContent="Your nickname and flag are shared. Voice is optional. Peer connections may reveal your network address. Share invites only with people you trust.";
}
