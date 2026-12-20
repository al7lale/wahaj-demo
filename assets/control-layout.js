import { en } from "./locale.js";

// Store center positions as fractions of the playable viewport. Each orientation
// and handedness has its own layout. Never move the stick or change button size here.
export function controlLayout(input,preferences) {
  const $=id=>document.getElementById(id);
  const bar=$("layout-tools");
  const actions=$("actions");
  const buttons=["btn-light","btn-dodge","btn-skill","ult-slots"].map($);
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
  function valid(){
    const rects=[...buttons,$('stick')].map(b=>b.getBoundingClientRect());
    return rects.every((a,i)=>rects.every((b,j)=>i===j || a.right+2<b.left || b.right+2<a.left || a.bottom+2<b.top || b.bottom+2<a.top));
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
    if(!valid())clear();
  }
  function schedule(){
    cancelAnimationFrame(raf);
    raf=requestAnimationFrame(redraw);
  }
  function end(save){
    if(save){
      layouts[slot()]=draft;
      try{localStorage.setItem(storageKey,JSON.stringify(layouts))}catch{}
    }
    enabled=false;drag=null;bar.hidden=true;
    document.body.classList.remove("placing");
    redraw();
  }
  $("layout-open").onclick=()=>{
    input.releaseAll();
    draft={...layouts[slot()]};
    enabled=true;bar.hidden=false;
    document.body.classList.add("placing");
    $("layout-note").textContent=en?"Drag the buttons":"اسحب الأزرار";
    redraw();
  };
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
  window.addEventListener("keydown",e=>{if(enabled&&e.code==="Escape")end(false)});
  window.addEventListener("resize",()=>{if(enabled)end(false);schedule()});
  window.addEventListener("blur",()=>{if(enabled)end(false)});
  const observer=new ResizeObserver(schedule);
  observer.observe(actions);observer.observe($("ult-slots"));
  new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:["class","style"]});
}
