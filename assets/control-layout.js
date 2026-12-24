import { en } from "./locale.js";

// Store center positions as fractions of the playable viewport. Each orientation
// and handedness has its own layout. Never move the stick or change button size here.
export function controlLayout(input,preferences) {
  const $=id=>document.getElementById(id);
  const bar=$("layout-tools");
  const actions=$("actions");
  const buttons=["btn-light","btn-dodge","btn-skill","btn-second","ult-slots"].map($);
  const stage=$("layout-stage"),stickZone=$("stickzone");
  const storageKey="wahaj-button-layout";
  let layouts={}, drag, enabled=false, draft, raf;
  try{const saved=JSON.parse(localStorage.getItem(storageKey));if(saved&&typeof saved==="object")layouts=saved}catch{}
  function slot(){
    return (preferences.leftHand?"L":"R")+(innerWidth>=innerHeight?"wide":"tall");
  }
  const scale=()=>actions.getBoundingClientRect().width/Math.max(1,actions.offsetWidth);
  function move(el,x,y) {
    const s=scale();
    if(!s)return;
    el.style.translate="none";
    const b=el.getBoundingClientRect(),pad=10;
    const css=getComputedStyle(document.body);
    const inset=side=>Math.max(0,parseFloat(css.getPropertyValue("--safe-"+side))||0);
    const left=Math.max(pad+inset("l"), Math.min(innerWidth-pad-inset("r")-b.width,x-b.width/2));
    const top=Math.max(78+inset("t"),Math.min(innerHeight-pad-inset("b")-b.height,y-b.height/2));
    el.style.translate=(left-b.left)/s+"px "+(top-b.top)/s+"px";
  }
  function clear(){for(const b of buttons)b.style.translate="none"}
  function valid(except){
    const rects=[...buttons,$('stick')].filter(b=>b!==except).map(b=>b.getBoundingClientRect());
    return rects.every((a,i)=>rects.every((b,j)=>i===j || a.right+2<b.left || b.right+2<a.left || a.bottom+2<b.top || b.bottom+2<a.top));
  }
  // A saved pre-upgrade button might occupy the new second skill's default slot.
  // Find a free spot for the new button without overwriting existing coordinates.
  function fitSecond(layout){
    const second=$("btn-second");
    if(layout[second.id]||!valid(second))return false;
    const r=second.getBoundingClientRect(),step=r.width+9;
    for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[-1,-1],[1,-1],[-1,1],[1,1],[0,-2],[-2,0],[2,0]]){
      move(second,r.x+r.width/2+dx*step,r.y+r.height/2+dy*step);
      if(valid())return true;
    }
    return false;
  }
  function redraw(){
    clear();
    if(!actions.offsetWidth)return;
    const layout=enabled?draft:layouts[slot()];
    if(!layout)return;
    for(const b of buttons) {
      const point=layout[b.id];
      if(Array.isArray(point)&&point.every(Number.isFinite)&&point.length===2)
        move(b,point[0]*innerWidth,point[1]*innerHeight);
    }
    // The row may now have more ultimates or be on a smaller device.
    if(!valid()&&!fitSecond(layout))clear();
  }
  function schedule(){
    cancelAnimationFrame(raf);
    raf=requestAnimationFrame(redraw);
  }
  function end(save){
    if(!enabled)return;
    if(save){
      layouts[slot()]=draft;
      try{localStorage.setItem(storageKey,JSON.stringify(layouts))}catch{}
    }
    enabled=false;drag=null;bar.hidden=true;
    document.body.classList.remove("placing");
    if(stage.open){
      stage.close();
      $("hud").append(stickZone,actions);
      stage.after(bar);
    }
    redraw();
  }
  function begin(preview){
    if(enabled)return;
    input.releaseAll();
    draft={...layouts[slot()]};
    enabled=true;bar.hidden=false;
    document.body.classList.add("placing");
    $("layout-note").textContent=en?"Drag the buttons":"اسحب الأزرار";
    // Reuse the in-game controls at their actual scale, without starting a round.
    // The original modal remains underneath and gets its focus back on close.
    if(preview){
      stage.append(bar,stickZone,actions);
      stage.showModal();
      $("layout-save").focus();
    }
    redraw();
  }
  if(en&&!$("btn-second").querySelector("svg"))$("btn-second").querySelector("span").textContent="Skill 2";
  if(document.body.classList.contains("touch")){
    $("welcome-heading").textContent=en?"Before battle":"قبل القتال";
    $("welcome-tip").textContent=en?"Set your view and move your combat buttons.":"اضبط زاوية الكاميرا ورتّب أزرار القتال.";
    $("welcome-adjust").textContent=en?"Camera preview":"معاينة الكاميرا";
  }
  $("layout-open").onclick=()=>begin(false);
  for(const id of ["welcome-layout","options-layout"]) $(id).onclick=()=>begin(true);
  stage.oncancel=event=>{event.preventDefault();end(false)};
  $("layout-save").onclick=()=>end(true);
  $("layout-cancel").onclick=()=>end(false);
  $("layout-reset").onclick=()=>{draft={};redraw()};
  $("tuning").addEventListener("click",event=>{
    if(event.target.tagName!=="BUTTON")return;
    layouts={};
    try{localStorage.removeItem(storageKey)}catch{}
    schedule();
  });
  function stop(e) {
    if(!drag||drag.id!==e.pointerId)return;
    if(e.type==="pointerup"&&valid()){
      const rect=drag.el.getBoundingClientRect();
      draft[drag.el.id]=[(rect.left+rect.width/2)/innerWidth,(rect.top+rect.height/2)/innerHeight];
      $("layout-note").textContent=en?"Position set":"تحدد الموضع";
    }else $("layout-note").textContent=en?"Keep buttons apart":"اترك مسافة بين الأزرار";
    drag=null;
    redraw();
  }
  window.addEventListener("pointerdown",e=>{
    if(!enabled||bar.contains(e.target))return;
    e.preventDefault();e.stopImmediatePropagation();
    const el=buttons.find(b=>b.contains(e.target));
    if(!el||drag)return;
    const rect=el.getBoundingClientRect();
    drag={el,id:e.pointerId,x:rect.left+rect.width/2-e.clientX,y:rect.top+rect.height/2-e.clientY};
    el.setPointerCapture(e.pointerId);
  },true);
  window.addEventListener("pointermove",e=>{
    if(!drag||e.pointerId!==drag.id)return;
    move(drag.el,e.clientX+drag.x,e.clientY+drag.y);
  },true);
  for(const ev of ["pointerup","pointercancel","lostpointercapture"])window.addEventListener(ev,stop,true);
  window.addEventListener("keydown",e=>{
    if(enabled&&e.code==="Escape"){e.preventDefault();e.stopImmediatePropagation();end(false)}
  },true);
  window.addEventListener("resize",()=>{if(enabled)end(false);schedule()});
  window.addEventListener("blur",()=>{if(enabled)end(false)});
  const observer=new ResizeObserver(schedule);
  observer.observe(actions);observer.observe($("ult-slots"));
  new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:["class","style"]});
}
