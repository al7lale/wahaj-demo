import {en,tr} from "./locale.js";
import {latestError} from "./errlog.js";
import {boost} from "./boost-art.js";
import {letterKinds,letterQuery,letterSubject} from "./letter.js";
import {accountAdapter,resetGuest,version} from "./guest-save.js";
const label=(ar,eng)=>en?eng:ar;
const get=id=>document.getElementById(id);
const feedback=()=>tr("الاقتراحات والشكاوى");
// The one address for suggestions and complaints. It is opened by the mail app or copied, never sent from here.
export const mailbox="al7lale@gmail.com";
export const mailLink=(kind,text,more)=>"mailto:"+mailbox+"?"+letterQuery(kind,text,more);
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
  if(g.mode==="title")return tr("القائمة");
  if(g.training)return tr("تجربة");
  const type=g.trial?.power?tr("القوة والتحدي"):
    g.trial?.id==="rush"?tr("سباق الزعماء"):g.trial?tr("صمود","survival"):
    g.tower?tr("البرج"):g.dawn||g.story?tr("القصة"):
    tr("مغامرة");
  return type+" · "+(g.party?tr("جماعي","co-op"):tr("فردي"));
}
function panel(id,title,html){
  const box=document.createElement("dialog");
  box.id=id;box.className="player-sheet";
  box.setAttribute("aria-labelledby",id+"-heading");
  box.innerHTML='<header><h2 id="'+id+'-heading">'+title+'</h2><button type="button" aria-label="'+tr("إغلاق")+'">×</button></header>'+html;
  box.querySelector("header button").onclick=()=>box.close();
  document.body.append(box);return box;
}
export function setupPanels(game,classes,release){
  for(const badge of document.querySelectorAll(".build-badge"))badge.textContent="v"+version;
  const saveTitle=tr("الحساب والحفظ");
  const report=panel("report",feedback(),`
    <p id="mail-ask">${tr("عن ماذا تريد أن تكتب لنا؟")}</p>
    <div id="mail-kind" role="radiogroup" aria-labelledby="mail-ask">${[["idea","💡"],["complaint","💬"]].map(([kind,face])=>`<label><input type="radio" name="mail-kind" value="${kind}"${kind==="idea"?" checked":""}><i aria-hidden="true">${face}</i><span>${letterKinds[kind]}</span></label>`).join("")}</div>
    <a id="mail-us" class="primary">${boost("talk")}<span>${tr("راسلنا")}</span></a>
    <p id="mail-help">${tr("سيفتح تطبيق البريد برسالة جاهزة. اكتب كلامك ثم أرسلها. إن كنت صغيرًا فاطلب المساعدة من أحد والديك.")}</p>
    <details id="report-more"><summary>${tr("كتابة تقرير عن مشكلة")}</summary>
    <label>${tr("التصنيف")}<select id="topic">${[["خلل","Bug"],["اقتراح","Suggestion"],["توازن","Balance"],["أخرى","Other"]].map(pair=>"<option>"+label(...pair)+"</option>").join("")}</select></label>
    <label>${tr("ملاحظتك")}<textarea dir="auto" id="note" rows="3" maxlength="1200" autocomplete="off" placeholder="${tr("بدون بيانات شخصية")}"></textarea></label>
    <p id="diagnostics"></p>
    <a id="mail-report" class="primary" hidden>${tr("إرسال التقرير بالبريد")}</a>
    <p id="feedback-destination">${tr("لم يفتح البريد؟ انسخ التقرير والصقه في صفحة وهج في قوقل بلاي (الملاحظات)")}</p>
    <button type="button" id="copy-report" disabled>${tr("نسخ التقرير للمشاركة")}</button>
    <output role="status"></output>
    <textarea readonly hidden id="manual-copy" aria-label="${feedback()}" rows="4"></textarea></details>`);
  const note=get("note"),copy=get("copy-report"),send=get("mail-report"),status=report.querySelector("details output"),manual=get("manual-copy");
  // Both letters are addressed again whenever what they say changes.
  const address=()=>{
    get("mail-us").href=mailLink(report.querySelector("[name=mail-kind]:checked").value);
    send.href=mailLink("problem",[get("topic").value,note.value.trim()].join("\n"),get("diagnostics").textContent);
  };
  const invalidate=()=>{copy.disabled=send.hidden=!note.value.trim();status.textContent="";manual.hidden=true;address()};
  get("mail-kind").onchange=address;
  note.oninput=get("topic").onchange=invalidate;
  copy.onclick=async()=>{
    const text=[letterSubject("problem"),get("diagnostics").textContent,get("topic").value,note.value.trim()].join("\n");
    copy.disabled=true;
    const copied=await copyText(text,manual);
    manual.hidden=copied;
    status.textContent=copied?tr("تم النسخ ✓ الصق التقرير لمشاركته"):tr("انسخ النص المحدد يدوياً");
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
      const round=game.mode==="playing"?game.wave:tr("لا يوجد");
      get("diagnostics").textContent=[tr("وهج")+" v"+version,mode(game),classes[game.discipline].name,tr("الجولة ")+round,"FPS "+(rate||tr("غير متاح")),navigator.userAgent,innerWidth+"x"+innerHeight+" @"+(window.devicePixelRatio||1)+"x",tr("آخر خطأ: ")+(latestError()||tr("لا يوجد"))].join(" · ");
      invalidate();
      get("report-more").open=id!=="feedback-home";report.showModal();report.scrollTop=0;
    };
  }
  report.onclose=()=>{if(resume)game.paused=false;resume=false;release();manual.value=""};
  const privacy=panel("privacy",tr("الخصوصية للأهل"),'<ul>'+[
    ["تطبيق وهج لأجهزة Android يعمل على الجهاز دون إنترنت ودون حساب.","The Wahj Android app runs on the device, with no internet and no account."],
    ["لا يجمع التطبيق أي بيانات ولا يرسلها إلينا أو إلى غيرنا.","The app collects no data and sends none to us or anyone else."],
    ["لا إعلانات ولا تتبّع ولا إحصاءات استخدام.","No ads, no tracking and no usage analytics."],
    ["اللعبة مجانية بالكامل. الذهب والجواهر والنجوم تُكسب باللعب ولا تُشترى بالمال.","Completely free. Gold, gems and stars are earned by playing and cannot be bought with money."],
    ["التقدّم والإعدادات واسم البطل وآخر الأخطاء التقنية تُحفظ على الجهاز فقط. يمكن اللعب بالاسم الافتراضي.","Progress, settings, the hero name and recent technical errors stay on this device. The default name works fine."],
    ["تقرير الملاحظات يُنسخ فقط عندما تضغط زر النسخ، وأنت تختار أين ترسله. زر المراسلة يفتح تطبيق البريد لديك.","A feedback report is copied only when you press the copy button, and you choose where to send it. The email button opens your own mail app."],
    ["لحذف التقدّم: الإعدادات ← الحساب والحفظ ← مسح بيانات الحفظ. ولحذف كل شيء: أزل اللعبة.","To erase progress: Settings → Account & Save → Reset Save Data. To erase everything, uninstall the game."]
  ].map(row=>"<li>"+label(...row)+"</li>").join("")+'</ul><button type="button" class="primary" id="privacy-done">'+tr("تم")+"</button>");
  get("privacy-settings").textContent=tr("الخصوصية · للأهل");
  get("privacy-settings").onclick=()=>{privacy.showModal();privacy.scrollTop=0};
  get("privacy-done").onclick=()=>privacy.close();
  const word=tr("حذف");
  const guest=panel("account",saveTitle,`
    <p id="save-state"></p>
    <button id="guest" class="primary">${tr("المتابعة كضيف")}</button>
    <p>${tr("ربط Google أو معرّف اللاعب والحفظ السحابي غير متاح حالياً.")}</p>
    <button disabled>${tr("حذف الحساب · لا يوجد حساب مرتبط")}</button>
    <button id="reset-save" class="danger">${tr("مسح بيانات الحفظ")}</button>
    <section hidden>
      <label>${tr("سيُمسح التقدّم والعتاد والعملات والملف المحلي نهائياً. اكتب حذف للتأكيد.")}
      <input id="reset-word" autocomplete="off"></label>
      <button class="danger" id="erase" disabled>${tr("مسح نهائي")}</button>
      <button id="keep">${tr("إلغاء")}</button>
    </section><output role="status"></output>`);
  const prompt=guest.querySelector("section"),field=get("reset-word"),erase=get("erase");
  const cancel=()=>{field.value="";erase.disabled=true;prompt.hidden=true;get("reset-save").hidden=false;guest.querySelector("output").textContent=""};
  get("guest").onclick=()=>guest.close();
  get("account-settings").textContent=saveTitle;
  get("account-settings").onclick=()=>{
    if(game.mode!=="title")return;
    let ok=false;
    try{accountAdapter(localStorage).snapshot();ok=!game.account.blocked}catch{}
    get("save-state").textContent=ok?tr("ضيف · الحفظ على هذا الجهاز فقط"):tr("تعذّر الوصول للحفظ المحلي");
    cancel();guest.showModal();guest.scrollTop=0;
  };
  get("reset-save").onclick=()=>{prompt.hidden=false;get("reset-save").hidden=true;field.focus()};
  get("keep").onclick=cancel;
  field.oninput=()=>erase.disabled=field.value.trim()!==word;
  erase.onclick=()=>{
    if(game.mode!=="title"||prompt.hidden||field.value.trim()!==word)return;
    try{resetGuest(localStorage);location.reload()}
    catch{guest.querySelector("output").textContent=tr("تعذّر المسح")}
  };
}
