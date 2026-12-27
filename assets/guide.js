// The first minute: three pictures, one to three words each. Any way out counts as seen.
import {en} from "./locale.js";
import {boost} from "./boost-art.js";
import {sigil} from "./sigils.js";

const say=(ar,eng)=>en?eng:ar;
const make=(parent,tag,cls="",text="")=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e};
// Shown once, by itself. ?guide opens it on purpose; test and capture pages start straight on the menu.
export const wantsGuide=(params,guest,robot=false)=>params.has("guide")||!guest.guide&&!robot&&!params.has("debug")&&!params.has("shot");
const stick='<svg class="guide-stick" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="55" fill="#12213fd9" stroke="#8fb4ff" stroke-width="4"/>'+
 [0,90,180,270].map(a=>'<path d="M60 12l9 12H51Z" fill="#ffd45e" transform="rotate('+a+' 60 60)"/>').join("")+
 '<g class="guide-knob"><circle cx="60" cy="60" r="24" fill="#ffc13d" stroke="#fff1b0" stroke-width="4"/><circle cx="53" cy="52" r="7" fill="#fff" opacity=".55"/></g></svg>';
const arrow='<svg class="guide-arrow" viewBox="0 0 40 40" aria-hidden="true"><path d="M4 14H20V5L37 20 20 35V26H4Z" fill="#5fe08f" stroke="#0b0718" stroke-width="3" stroke-linejoin="round"/></svg>';
export const steps=[
 {id:"move",ar:"تحرّك",en:"Move"},
 {id:"attack",ar:"اضرب",en:"Attack"},
 {id:"win",ar:"اهزم الزعيم",en:"Beat the boss"}
];
function draw(stage,id,job){
 const art=(html,caption="",key="")=>{const f=make(stage,"figure");f.innerHTML=html;if(caption)make(f,"figcaption","",caption);if(key){const k=make(f,"kbd","",key);k.dir="ltr"}return f};
 if(id==="move")art(stick,"","WASD");
 if(id==="attack"){
  art(sigil(job,"attack"),say("هجوم","Attack"),"J").className="tap";
  art(sigil(job,0),say("مهارة","Skill"),"E").className="tap late";
 }
 if(id==="win"){
  art(boost("boss"));
  art(arrow).className="to";
  art(boost("chest"),say("اربح!","Win!")).className="prize";
 }
}
export function bindGuide(g,seen,start){
 const box=document.createElement("dialog");box.id="quick-guide";box.dir=en?"ltr":"rtl";box.setAttribute("aria-labelledby","guide-word");
 document.body.append(box);
 const skip=make(box,"button","",say("تخطّي","Skip"));skip.type="button";skip.id="guide-skip";
 const stage=make(box,"div");stage.id="guide-stage";
 const word=make(box,"h2");word.id="guide-word";
 const dots=make(box,"div","guide-dots");dots.setAttribute("aria-hidden","true");
 for(let i=0;i<steps.length;i++)make(dots,"i","",String(i+1));
 const next=make(box,"button");next.type="button";next.id="guide-next";
 let at=0,play=false;
 function paint(){
  const step=steps[at],last=at===steps.length-1;
  stage.replaceChildren();stage.dataset.step=step.id;draw(stage,step.id,g.discipline);
  word.textContent=say(step.ar,step.en);
  Array.from(dots.children).forEach((d,i)=>d.classList.toggle("on",i<=at));
  next.innerHTML=last?boost("play"):"";make(next,"span","",last?say("ابدأ!","Start!"):say("التالي","Next"));
  next.classList.toggle("last",last);
 }
 next.onclick=()=>{
  if(at<steps.length-1){at++;paint();return}
  play=true;box.close();
 };
 skip.onclick=()=>box.close();
 // Skip, Start and the Back button all end here, so the guide never comes back uninvited.
 box.onclose=()=>{g.guest.finishGuide();seen();if(play){play=false;start()}};
 return {open(){if(box.open)return;at=0;play=false;paint();box.showModal();next.focus?.()}};
}
