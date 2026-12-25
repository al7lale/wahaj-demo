// The screen for a game that could not start. Both languages, one large button.
const words={
 load:["تعذّر تشغيل اللعبة","The game could not start"],
 graphics:["تعذّر تشغيل الرسم ثلاثي الأبعاد","3D graphics could not start"]
};
// The Android edition carries every file inside the app, so the network is never the reason.
export const packaged=(host=globalThis.location?.hostname)=>host==="appassets.androidplatform.net";
export const failureText=(kind,offline)=>[
 [words[kind][0],offline||kind==="graphics"?"أغلق التطبيقات الأخرى ثم حاول مرة أخرى. لم نمسح تقدّمك.":"تحقق من الاتصال ثم حاول مرة أخرى. لم نمسح تقدّمك.","ar","rtl"],
 [words[kind][1],offline||kind==="graphics"?"Close other apps, then try again. Your progress was not erased.":"Check the connection, then try again. Your progress was not erased.","en","ltr"]
];
export function showFailure(kind="load",retry=()=>location.reload()){
 const screen=document.getElementById("nowebgl");
 if(!screen)return;
 screen.replaceChildren();screen.setAttribute("role","alert");
 for(const [title,line,lang,dir] of failureText(kind,packaged())){
  const part=document.createElement("div");part.lang=lang;part.dir=dir;
  const head=document.createElement("strong"),note=document.createElement("p");
  head.textContent=title;note.textContent=line;part.append(head,note);screen.append(part);
 }
 const again=document.createElement("button");
 again.type="button";again.id="retry-load";again.textContent="↻ حاول مرة أخرى · Retry";again.onclick=()=>retry();
 screen.append(again);screen.classList.add("on");
}
