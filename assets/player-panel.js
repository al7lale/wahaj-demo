import {en} from "./locale.js";
import {latestError} from "./errlog.js";
import {boost} from "./boost-art.js";
import {accountAdapter,resetGuest,version} from "./guest-save.js";
const label=(ar,eng)=>en?eng:ar;
const get=id=>document.getElementById(id);
const feedback=()=>label("الاقتراحات والشكاوى","Feedback & Report");
// The one address for suggestions and complaints. It is opened by the mail app or copied, never sent from here.
export const mailbox="al7lale@gmail.com";
export const mailLink=()=>"mailto:"+mailbox+"?subject="+encodeURIComponent("وهج Wahj v"+version);
// The clipboard may be missing or refused, for example in an older WebView. Then the text is selected in `field` and copied the old way.
async function copyText(text,field){
  try{await navigator.clipboard.writeText(text);return true}catch{
    const kept=field.hidden;
    field.hidden=false;field.value=text;field.focus();field.select();
    let copied=false;
    try{copied=document.execCommand("copy")}catch{}
    if(copied)field.hidden=kept;
    return copied;
  }
}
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
    <div id="mail-row">
      <a id="mail-us" class="primary">${boost("talk")}<span>${label("راسلنا","Email us")}</span></a>
      <button type="button" id="copy-mail">${boost("done")}<span>${label("نسخ البريد","Copy Email")}</span></button>
    </div>
    <input id="mail-address" dir="ltr" readonly aria-label="${label("البريد","Email")}">
    <details id="report-more"><summary>${label("كتابة تقرير عن مشكلة","Write a problem report")}</summary>
    <label>${label("التصنيف","Category")}<select id="topic">${[["خلل","Bug"],["اقتراح","Suggestion"],["توازن","Balance"],["أخرى","Other"]].map(pair=>"<option>"+label(...pair)+"</option>").join("")}</select></label>
    <label>${label("ملاحظتك","Your note")}<textarea dir="auto" id="note" rows="3" maxlength="1200" autocomplete="off" placeholder="${label("بدون بيانات شخصية","No personal details")}"></textarea></label>
    <p id="diagnostics"></p>
    <p id="feedback-destination">${label("بعد النسخ، الصق التقرير في رسالة إلى بريدنا أعلاه أو في صفحة وهج في قوقل بلاي (الملاحظات)","After copying, paste the report into an email to the address above, or on the Wahj page on Google Play (feedback)")}</p>
    <button id="copy-report" class="primary" disabled>${label("نسخ التقرير للمشاركة","Copy report to share")}</button>
    <output role="status"></output>
    <textarea readonly hidden id="manual-copy" aria-label="${feedback()}" rows="4"></textarea></details>
    <output id="mail-toast" role="status" hidden></output>`);
  const note=get("note"),copy=get("copy-report"),status=report.querySelector("details output"),manual=get("manual-copy");
  const invalidate=()=>{copy.disabled=!note.value.trim();status.textContent="";manual.hidden=true};
  note.oninput=get("topic").onchange=invalidate;
  get("mail-us").href=mailLink();get("mail-address").value=mailbox;
  const toast=get("mail-toast");let toastTimer;
  get("copy-mail").onclick=async()=>{
    const copied=await copyText(mailbox,get("mail-address"));
    toast.textContent=copied?label("✓ تم نسخ البريد","✓ Email copied"):label("انسخ البريد المحدد","Copy the selected email");
    toast.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.hidden=true,2600);
  };
  copy.onclick=async()=>{
    const text=[get("diagnostics").textContent,get("topic").value,note.value.trim()].join("\n");
    copy.disabled=true;
    const copied=await copyText(text,manual);
    manual.hidden=copied;
    status.textContent=copied?label("تم النسخ ✓ الصق التقرير لمشاركته","Copied ✓ Paste to share"):label("انسخ النص المحدد يدوياً","Copy the selected text manually");
    copy.disabled=!note.value.trim();
  };
  let resume=false;
  for(const id of ["feedback-menu","feedback-settings","feedback-home"]){
    // The button on the home bar already has its picture and name.
    const action=get(id);if(id!=="feedback-home")action.textContent=feedback();
    action.onclick=()=>{
      release();
      const local=!game.party||game.party.players.every((p,i)=>i===0||p.bot);
      resume=game.mode==="playing"&&local&&!game.paused;
      if(resume)game.paused=true;
      if(id==="feedback-menu"&&get("leftmeta").classList.contains("expanded"))get("hud-more").click();
      const rate=get("fps").dataset.rate;
      const round=game.mode==="playing"?game.wave:label("لا يوجد","none");
      get("diagnostics").textContent=[(en?"Wahj":"وهج")+" v"+version,mode(game),classes[game.discipline].name,label("الجولة ","Round ")+round,"FPS "+(rate||label("غير متاح","n/a")),navigator.userAgent,innerWidth+"x"+innerHeight+" @"+(window.devicePixelRatio||1)+"x",label("آخر خطأ: ","Last error: ")+(latestError()||label("لا يوجد","none"))].join(" · ");
      invalidate();toast.hidden=true;
      get("report-more").open=id!=="feedback-home";report.showModal();report.scrollTop=0;
    };
  }
  report.onclose=()=>{if(resume)game.paused=false;resume=false;release();manual.value=""};
  const privacy=panel("privacy",label("الخصوصية للأهل","Privacy for parents"),'<ul>'+[
    ["تطبيق وهج لأجهزة Android يعمل على الجهاز دون إنترنت ودون حساب.","The Wahj Android app runs on the device, with no internet and no account."],
    ["لا يجمع التطبيق أي بيانات ولا يرسلها إلينا أو إلى غيرنا.","The app collects no data and sends none to us or anyone else."],
    ["لا إعلانات ولا تتبّع ولا إحصاءات استخدام.","No ads, no tracking and no usage analytics."],
    ["اللعبة مجانية بالكامل. الذهب والجواهر والنجوم تُكسب باللعب ولا تُشترى بالمال.","Completely free. Gold, gems and stars are earned by playing and cannot be bought with money."],
    ["التقدّم والإعدادات واسم البطل وآخر الأخطاء التقنية تُحفظ على الجهاز فقط. يمكن اللعب بالاسم الافتراضي.","Progress, settings, the hero name and recent technical errors stay on this device. The default name works fine."],
    ["تقرير الملاحظات يُنسخ فقط عندما تضغط زر النسخ، وأنت تختار أين ترسله. زر المراسلة يفتح تطبيق البريد لديك.","A feedback report is copied only when you press the copy button, and you choose where to send it. The email button opens your own mail app."],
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
