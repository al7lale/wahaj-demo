// What a letter to us says: its subject, the empty page to write on, and the game details below it.
// Only text is made here. Who receives it, and opening the mail app, stay in player-panel.js.
import {en,tr} from "./locale.js";
import {version} from "./guest-save.js";
import {whole} from "./errlog.js";
export const letterKinds={idea:tr("اقتراح"),complaint:tr("شكوى"),problem:tr("مشكلة")};
export const letterSubject=kind=>"["+tr("وهج")+"] "+letterKinds[kind];
// The system as the browser names it, for example "Linux; Android 16; SM-S928B". Nothing here tells who is playing.
const device=()=>[/\(([^)]*)\)/.exec(navigator.userAgent)?.[1]||navigator.platform||"—",innerWidth+"x"+innerHeight+" @"+(window.devicePixelRatio||1)+"x"].join(" · ");
export const letterBody=(text="",more="")=>[text||tr("اكتب رسالتك هنا:")+"\n\n","———",tr("معلومات عن اللعبة تساعدنا، بدون بيانات شخصية:"),
  tr("الإصدار: ")+version,tr("الجهاز: ")+device(),tr("المتصفح: ")+navigator.userAgent,tr("اللغة: ")+["العربية","English"][+en],...(more?[more]:[])].join("\n");
// The part of a mail link behind the question mark. Half an emoji cannot be written in a link, so it is left out.
export const letterQuery=(kind,text,more)=>"subject="+encodeURIComponent(whole(letterSubject(kind)))+"&body="+encodeURIComponent(whole(letterBody(text,more)).replace(/\n/g,"\r\n"));
