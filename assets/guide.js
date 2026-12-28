// The first minute: three pictures, one to three words each. Any way out counts as seen.
import {en} from "./locale.js";
import {boost} from "./boost-art.js";
import {sigil} from "./sigils.js";
import {heroFace} from "./portraits.js";
import {sunArt,chains} from "./sun.js";
import {keyLabel,tuningDefaults} from "./tuning.js";

const say=(ar,eng)=>en?eng:ar;
const make=(parent,tag,cls="",text="")=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e};
// Shown once, by itself. ?guide opens it on purpose; test and capture pages start straight on the menu.
export const wantsGuide=(params,guest,robot=false)=>params.has("guide")||!guest.guide&&!robot&&!params.has("debug")&&!params.has("shot");
export const stick='<svg class="guide-stick" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="55" fill="#12213fd9" stroke="#8fb4ff" stroke-width="4"/>'+
 [0,90,180,270].map(a=>'<path d="M60 12l9 12H51Z" fill="#ffd45e" transform="rotate('+a+' 60 60)"/>').join("")+
 '<g class="guide-knob"><circle cx="60" cy="60" r="24" fill="#ffc13d" stroke="#fff1b0" stroke-width="4"/><circle cx="53" cy="52" r="7" fill="#fff" opacity=".55"/></g></svg>';
const arrow='<svg class="guide-arrow" viewBox="0 0 40 40" aria-hidden="true"><path d="M4 14H20V5L37 20 20 35V26H4Z" fill="#5fe08f" stroke="#0b0718" stroke-width="3" stroke-linejoin="round"/></svg>';
export const steps=[
 {id:"move",ar:"تحرّك",en:"Move"},
 {id:"attack",ar:"اضرب",en:"Attack"},
 {id:"free",ar:"حرّر الحارس",en:"Free the guardian"}
];
function draw(stage,id,job,keys){
 const art=(html,caption="",key="")=>{const f=make(stage,"figure");f.innerHTML=html;if(caption)make(f,"figcaption","",caption);if(key){const k=make(f,"kbd","",key);k.dir="ltr"}return f};
 if(id==="move")art(stick,"","WASD");
 if(id==="attack"){
  art(sigil(job,"attack"),say("هجوم","Attack"),keyLabel(keys,"attackKey")).className="tap";
  art(sigil(job,0),say("مهارة","Skill"),keyLabel(keys,"skillKey")).className="tap late";
 }
 // A guardian in chains, the chains snap, and the light comes back.
 if(id==="free"){
  const guardian=free=>{const f=make(stage,"figure","captive"+(free?" free":"")),box=make(f,"span","captive-face");box.append(heroFace("mirror"));box.insertAdjacentHTML("beforeend",chains(free))};
  guardian(false);art(arrow).className="to";
  guardian(true);art(arrow).className="to";
  art(sunArt(4)).className="prize";
 }
}
export function bindGuide(g,seen,start,story,keys=tuningDefaults){
 const box=document.createElement("dialog");box.id="quick-guide";box.dir=en?"ltr":"rtl";box.setAttribute("aria-labelledby","guide-word");
 document.body.append(box);
 const skip=make(box,"button","",say("تخطّي","Skip"));skip.type="button";skip.id="guide-skip";
 const stage=make(box,"div");stage.id="guide-stage";
 const word=make(box,"h2");word.id="guide-word";
 const dots=make(box,"div","guide-dots");dots.setAttribute("aria-hidden","true");
 for(let i=0;i<steps.length;i++)make(dots,"i","",String(i+1));
 const go=make(box,"div","guide-go"),next=make(go,"button");next.type="button";next.id="guide-next";
 // The last picture is the story's own hook, so the story is one tap away from it.
 const tale=make(go,"button");tale.type="button";tale.id="guide-story";tale.innerHTML=boost("book");make(tale,"span","",say("القصّة","Story"));
 let at=0,then=null;
 function paint(){
  const step=steps[at],last=at===steps.length-1;
  stage.replaceChildren();stage.dataset.step=step.id;draw(stage,step.id,g.discipline,keys);
  word.textContent=say(step.ar,step.en);
  Array.from(dots.children).forEach((d,i)=>d.classList.toggle("on",i<=at));
  next.innerHTML=last?boost("play"):"";make(next,"span","",last?say("ابدأ!","Start!"):say("التالي","Next"));
  next.classList.toggle("last",last);tale.hidden=!last||!story;
 }
 next.onclick=()=>{
  if(at<steps.length-1){at++;paint();return}
  then=start;box.close();
 };
 tale.onclick=()=>{then=story;box.close()};
 skip.onclick=()=>box.close();
 // Skip, Start and the Back button all end here, so the guide never comes back uninvited.
 box.onclose=()=>{g.guest.finishGuide();seen();const next=then;then=null;next?.()};
 return {open(){if(box.open)return;at=0;then=null;paint();box.showModal();next.focus?.()}};
}
