// The first minute inside a real fight: move, attack, dodge, ultimate. The player does each one, nothing stops
// the fight, and one tap skips it all. Settings can start it again in the practice arena.
import {en} from "./locale.js";
import {boost} from "./boost-art.js";
import {sigil} from "./sigils.js";
import {stick} from "./guide.js";
import {keyLabel,tuningDefaults} from "./tuning.js";
const say=(ar,eng)=>en?eng:ar;
export const lessons=[
 {id:"move",ar:"حرّك العصا",en:"Move",target:"#stick"},
 {id:"attack",ar:"اضرب",en:"Attack",bind:"attackKey",target:"#btn-light"},
 {id:"dodge",ar:"تفادَ",en:"Dodge",bind:"dodgeKey",target:"#btn-dodge"},
 {id:"ult",ar:"القاضية!",en:"Ultimate!",bind:"ultimateKey",target:"#ult-slots"}
];
// The key that really does it, in the player's own layout.
export const lessonKey=(lesson,keys=tuningDefaults)=>lesson.bind?keyLabel(keys,lesson.bind):"WASD";
// Seconds of fighting after which the soft hits end, however far the lessons are.
export const shelter=60;
// Rules only, no page: what counts as done, and how gentle the fight is while learning.
export function createCoach(g,change=()=>{}){
 let at=-1,wanted=false,walked=0,swings=0,swing=null,wave=0;
 // Where the hero stood and how far they had stridden at the last look. Plain numbers: this runs all the time.
 let placed=false,x=0,z=0,stride=0;
 const tell=event=>change(event,at<0?null:lessons[at]);
 function enter(i){
  at=i;walked=swings=0;swing=null;placed=false;
  // The ultimate is a present for reaching the last lesson.
  if(lessons[i].id==="ult"&&g.ultCharge?.length)g.ultCharge[0]=100;
  tell("lesson");
 }
 function stop(event){if(at<0)return;at=-1;g.coaching=false;tell(event)}
 const passed={
  // Only steps the player steers count. `stride` grows with the stick alone, so a push from an enemy adds nothing.
  move(h){
   const steps=h.stride||0;
   if(placed)walked+=Math.max(0,Math.min(.6,steps-stride,Math.hypot(h.pos.x-x,h.pos.z-z)));
   placed=true;x=h.pos.x;z=h.pos.z;stride=steps;return walked>1.6;
  },
  attack(h){if(h.swing&&h.swing!==swing&&!h.swing.second)swings++;swing=h.swing;return swings>=2},
  dodge:h=>h.anim==="dodge",
  ult:()=>g.stormT>0
 };
 return g.coach={
  get active(){return at>=0},get lesson(){return at<0?null:lessons[at].id},
  // Starts with the next solo fight. Any other mode cancels it.
  arm(){wanted=true},
  start(){wanted=false;g.coaching=true;g.coachUntil=(g.fightTime||0)+shelter;wave=g.wave;enter(0)},
  skip(){wanted=false;stop("skip")},
  // The run these lessons belong to is over. Going home also forgets lessons that never began.
  leave(home=false){if(home)wanted=false;stop("left")},
  tick(){
   if(g.mode!=="playing"){if(at>=0)stop("left");return}
   if(wanted){wanted=false;if(g.soloAdventure())this.start();return}
   if(at<0||g.paused||g.reading)return;
   if(g.coaching&&g.fightTime>=g.coachUntil)g.coaching=false;
   // The lesson belongs to the first round. A player who is already past it needs no teacher.
   if(g.wave!==wave)return stop("left");
   const hero=g.pilot();
   if(!hero.alive||!passed[lessons[at].id](hero))return;
   if(at===lessons.length-1)stop("done");else enter(at+1);
  }
 };
}
// Light hits while learning, and never the last one.
export function softHit(g,unit,dmg){
 if(!g.coaching||g.fightTime>=g.coachUntil||unit!==g.pilot()||!(dmg>0))return dmg;
 return Math.max(0,Math.min(Math.ceil(dmg*.4),unit.hp-Math.ceil(unit.maxHp*.35)));
}
export function bindCoach(g,cheer=()=>{},keys=tuningDefaults){
 const box=document.createElement("div"),pic=document.createElement("i"),word=document.createElement("b"),key=document.createElement("kbd"),dots=document.createElement("span"),skip=document.createElement("button");
 box.id="coach";box.hidden=true;box.dir=en?"ltr":"rtl";box.setAttribute("role","status");
 pic.setAttribute("aria-hidden","true");key.dir="ltr";dots.className="coach-dots";dots.setAttribute("aria-hidden","true");
 dots.append(...lessons.map(()=>document.createElement("i")));
 skip.type="button";skip.id="coach-skip";skip.textContent=say("تخطّي","Skip");
 box.append(pic,word,key,dots,skip);document.getElementById("hud").append(box);
 // The same pictures the buttons carry.
 const art=id=>id==="move"?stick:sigil(g.pilot().job,id==="ult"?2:id);
 let hide;
 const point=target=>{
  document.querySelector(".coach-target")?.classList.remove("coach-target");
  if(target)document.querySelector(target)?.classList.add("coach-target");
 };
 const coach=createCoach(g,(event,lesson)=>{
  clearTimeout(hide);box.classList.toggle("done",event==="done");
  if(event==="lesson"){
   const i=lessons.indexOf(lesson);
   box.hidden=false;box.dataset.lesson=lesson.id;pic.innerHTML=art(lesson.id);
   word.textContent=say(lesson.ar,lesson.en);key.textContent=lessonKey(lesson,keys);
   [...dots.children].forEach((d,k)=>d.classList.toggle("on",k<i));
   point(lesson.target);if(i)cheer(false);return;
  }
  point(null);
  if(event!=="done"){box.hidden=true;return}
  pic.innerHTML=boost("done");word.textContent=say("أحسنت!","Well done!");
  [...dots.children].forEach(d=>d.classList.add("on"));cheer(true);
  hide=setTimeout(()=>{box.hidden=true},1800);
 });
 skip.onclick=()=>coach.skip();
 return coach;
}
