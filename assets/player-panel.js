import {en} from "./locale.js";
import {latestError} from "./errlog.js";
import {accountAdapter,resetGuest,version} from "./guest-save.js";
const label=(ar,eng)=>en?eng:ar;
const get=id=>document.getElementById(id);
const feedback=()=>label("الاقتراحات والشكاوى","Feedback & Report");
function mode(g){
  if(g.mode==="title")return label("القائمة","Menu");
  if(g.training)return label("تجربة","Practice");
  const type=g.trial?.power?label("القوة والتحدي","Power challenge"):
    g.trial?.id==="rush"?label("مطاردة الزعماء","Boss rush"):g.trial?label("صمود","Survival"):
    g.tower?label("البرج","Tower"):g.dawn||g.story?label("القصة","Story"):
    label("مغامرة","Adventure");
  return type+" · "+(g.party?label("جماعي","Co-op"):label("فردي","Solo"));
}
function panel(id,title,html){
  const box=document.createElement("dialog");
  box.id=id;box.className="player-sheet";
  box.setAttribute("aria-labelledby",id+"-heading");
  box.innerHTML='<header><h2 id="'+id+'-heading">'+title+'</h2><button type="button" aria-label="'+label("إغلاق","Close")+'">×</button></header>'+html;
  box.querySelector("header button").onclick=()=>box.close();
  document.body.append(box);return box;
}
export function setupPanels(game,classes,release){
  for(const badge of document.querySelectorAll(".build-badge"))badge.textContent="v"+version;
  const saveTitle=label("الحساب والحفظ","Account & Save");
  const report=panel("report",feedback(),`
    <label>${label("التصنيف","Category")}<select id="topic">${[["خلل","Bug"],["اقتراح","Suggestion"],["توازن","Balance"],["أخرى","Other"]].map(pair=>"<option>"+label(...pair)+"</option>").join("")}</select></label>
    <label>${label("ملاحظتك","Your note")}<textarea dir="auto" id="note" rows="3" maxlength="1200" autocomplete="off" placeholder="${label("بدون بيانات شخصية","No personal details")}"></textarea></label>
    <p id="diagnostics"></p>
    <p id="feedback-destination">${label("بعد النسخ، أرسل التقرير من صفحة وهج في قوقل بلاي (الملاحظات) أو إلى البريد wahj-testers@googlegroups.com","After copying, send the report from the Wahj page on Google Play (feedback) or by email to wahj-testers@googlegroups.com")}</p>
    <button id="copy-report" class="primary" disabled>${label("نسخ التقرير للمشاركة","Copy report to share")}</button>
    <output role="status"></output>
    <textarea readonly hidden id="manual-copy" aria-label="${feedback()}" rows="4"></textarea>`);
  const note=get("note"),copy=get("copy-report"),status=report.querySelector("output"),manual=get("manual-copy");
  const invalidate=()=>{copy.disabled=!note.value.trim();status.textContent="";manual.hidden=true};
  note.oninput=get("topic").onchange=invalidate;
  copy.onclick=async()=>{
    const text=[get("diagnostics").textContent,get("topic").value,note.value.trim()].join("\n");
    copy.disabled=true;
    let copied=false;
    try{await navigator.clipboard.writeText(text);copied=true}catch{
      manual.hidden=false;manual.value=text;manual.focus();manual.select();
      try{copied=document.execCommand("copy")}catch{}
    }
    manual.hidden=copied;
    status.textContent=copied?label("تم النسخ ✓ الصق التقرير لمشاركته","Copied ✓ Paste to share"):label("انسخ النص المحدد يدوياً","Copy the selected text manually");
    copy.disabled=!note.value.trim();
  };
  let resume=false;
  for(const id of ["feedback-menu","feedback-settings"]){
    const action=get(id);action.textContent=feedback();
    action.onclick=()=>{
      release();
      const local=!game.party||game.party.players.every((p,i)=>i===0||p.bot);
      resume=game.mode==="playing"&&local&&!game.paused;
      if(resume)game.paused=true;
      if(id==="feedback-menu"&&get("leftmeta").classList.contains("expanded"))get("hud-more").click();
      const rate=get("fps").dataset.rate;
      const round=game.mode==="playing"?game.wave:label("لا يوجد","none");
      get("diagnostics").textContent=[(en?"Wahj":"وهج")+" v"+version,mode(game),classes[game.discipline].name,label("الجولة ","Round ")+round,"FPS "+(rate||label("غير متاح","n/a")),navigator.userAgent,innerWidth+"x"+innerHeight+" @"+(window.devicePixelRatio||1)+"x",label("آخر خطأ: ","Last error: ")+(latestError()||label("لا يوجد","none"))].join(" · ");
      invalidate();report.showModal();report.scrollTop=0;
    };
  }
  report.onclose=()=>{if(resume)game.paused=false;resume=false;release();manual.value=""};
  const privacy=panel("privacy",label("الخصوصية للأهل","Privacy for parents"),'<ul>'+[
    ["تطبيق وهج لأجهزة Android يعمل على الجهاز دون إنترنت ودون حساب.","The Wahj Android app runs on the device, with no internet and no account."],
    ["لا يجمع التطبيق أي بيانات ولا يرسلها إلينا أو إلى غيرنا.","The app collects no data and sends none to us or anyone else."],
    ["لا إعلانات ولا تتبّع ولا إحصاءات استخدام.","No ads, no tracking and no usage analytics."],
    ["اللعبة مجانية بالكامل. الذهب والجواهر والنجوم تُكسب باللعب ولا تُشترى بالمال.","Completely free. Gold, gems and stars are earned by playing and cannot be bought with money."],
    ["التقدّم والإعدادات واسم البطل وآخر الأخطاء التقنية تُحفظ على الجهاز فقط. يمكن اللعب بالاسم الافتراضي.","Progress, settings, the hero name and recent technical errors stay on this device. The default name works fine."],
    ["تقرير الملاحظات يُنسخ فقط عندما تضغط زر النسخ، وأنت تختار أين ترسله.","A feedback report is copied only when you press the copy button, and you choose where to send it."],
    ["لحذف التقدّم: الإعدادات ← الحساب والحفظ ← مسح بيانات الحفظ. ولحذف كل شيء: أزل اللعبة.","To erase progress: Settings → Account & Save → Reset Save Data. To erase everything, uninstall the game."]
  ].map(row=>"<li>"+label(...row)+"</li>").join("")+'</ul><button type="button" class="primary" id="privacy-done">'+label("تم","Done")+"</button>");
  get("privacy-settings").textContent=label("الخصوصية · للأهل","Privacy · For parents");
  get("privacy-settings").onclick=()=>{privacy.showModal();privacy.scrollTop=0};
  get("privacy-done").onclick=()=>privacy.close();
  const word=label("حذف","DELETE");
  const guest=panel("account",saveTitle,`
    <p id="save-state"></p>
    <button id="guest" class="primary">${label("المتابعة كضيف","Continue as Guest")}</button>
    <p>${label("ربط Google أو معرّف اللاعب والحفظ السحابي غير متاح حالياً.","Google sign-in, Player ID linking and cloud sync are unavailable.")}</p>
    <button disabled>${label("حذف الحساب · لا يوجد حساب مرتبط","Delete Account · No linked account")}</button>
    <button id="reset-save" class="danger">${label("مسح بيانات الحفظ","Reset Save Data")}</button>
    <section hidden>
      <label>${label("سيُمسح التقدّم والعتاد والعملات والملف المحلي نهائياً. اكتب حذف للتأكيد.","All local progress, gear, currency and profile data will be erased. Type DELETE to confirm.")}
      <input id="reset-word" autocomplete="off"></label>
      <button class="danger" id="erase" disabled>${label("مسح نهائي","Erase permanently")}</button>
      <button id="keep">${label("إلغاء","Cancel")}</button>
    </section><output role="status"></output>`);
  const prompt=guest.querySelector("section"),field=get("reset-word"),erase=get("erase");
  const cancel=()=>{field.value="";erase.disabled=true;prompt.hidden=true;get("reset-save").hidden=false;guest.querySelector("output").textContent=""};
  get("guest").onclick=()=>guest.close();
  get("account-settings").textContent=saveTitle;
  get("account-settings").onclick=()=>{
    if(game.mode!=="title")return;
    let ok=false;
    try{accountAdapter(localStorage).snapshot();ok=!game.account.blocked}catch{}
    get("save-state").textContent=ok?label("ضيف · الحفظ على هذا الجهاز فقط","Guest · Saved on this device only"):label("تعذّر الوصول للحفظ المحلي","Local save unavailable");
    cancel();guest.showModal();guest.scrollTop=0;
  };
  get("reset-save").onclick=()=>{prompt.hidden=false;get("reset-save").hidden=true;field.focus()};
  get("keep").onclick=cancel;
  field.oninput=()=>erase.disabled=field.value.trim()!==word;
  erase.onclick=()=>{
    if(game.mode!=="title"||prompt.hidden||field.value.trim()!==word)return;
    try{resetGuest(localStorage);location.reload()}
    catch{guest.querySelector("output").textContent=label("تعذّر المسح","Reset failed")}
  };
}
