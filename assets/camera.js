import {R as Vec} from "./three-runtime.js";
import {dangerLevel} from "./danger.js";
import {createHands} from "./viewmodel.js";
import {halfView} from "./aim.js";
import {setHidden} from "./steady.js";
const modes=["classic","third","first"], start=Math.PI/4;
// 100% on the zoom slider, per view. Saved zooms are measured from it, so it never moves.
const unit={classic:13,third:6,first:0};
// The lens belongs to reachSpread in arena.js: 2*atan(1.11*tan(fov/2)) of the old 40 and 58 degrees shows what can
// reach the hero. It does not follow the wider floor, so nobody gets smaller. First person keeps the hero's own eyes.
const lens={classic:44,third:63,first:72}, oldLens={classic:40,third:58};
// A fresh classic view stands further back: the hero and the ground around them fit at once.
export const wideView=17.5;
const defaults=mode=>({
  yaw:start, angle:mode==="classic"?40:mode==="third"?17:8,
  distance:mode==="classic"?wideView:unit[mode], locked:true,
  fov:lens[mode], horizontal:1,vertical:1,
  invert:false, shoulder:.55, align:false, target:false, crosshair:true, shake:.4
});
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const key="wahaj-camera-v2";
const get=id=>document.getElementById(id);
export function cameraRig(game,cam,renderer,input,debug,preferences) {
  let canvas=renderer.domElement;
  const pointers=new Set(), target=new Vec(), aim=new Vec();
  let store={},mode="classic",hands,drag,dirty=true,timer,lockTarget,hitTime=0,hitAngle=0,jolt=0;
  try {store=JSON.parse(localStorage.getItem(key))||{};}catch{}
  if(modes.includes(store.mode)) mode=store.mode;
  const data={};
  for(const id of modes){
    const d=data[id]=defaults(id);
    for(const k of Object.keys(d)){
      const v=store[id]?.[k];
      if(typeof v===typeof d[k] && (typeof v==="boolean"||Number.isFinite(v))) d[k]=v;
    }
    if(id==="classic"){
      // A zoom kept by an old release, before this record existed.
      if(!store[id]){if(game.zoomUser!==1)d.distance=unit.classic*game.zoomUser}
      // The old untouched default was written down like a choice. Move it once to the wider one.
      else if(!store.wide&&Math.abs(d.distance-unit.classic)<.001)d.distance=wideView;
    }
    // An untouched view follows the new framing once. A distance or a lens the player chose stays as it is.
    if(store[id]&&!(store.wide>=2)&&id!=="first"&&Math.abs(d.distance-defaults(id).distance)<.001&&Math.abs(d.fov-oldLens[id])<.001)d.fov=lens[id];
    d.distance=id==="first"?0:clamp(d.distance,3,26);
    d.fov=clamp(d.fov,30,105);
  }
  let p=data[mode];
  function save(){
    clearTimeout(timer);
    try{localStorage.setItem(key,JSON.stringify({...data,mode,wide:2,lang,siteLang:document.documentElement.lang}))}catch{}
  }
  const angleMin=()=>mode==="classic"?18:mode==="third"?0:-70;
  const active=()=>game.mode==="playing"&&!game.paused&&!game.inspecting&&!dialog.open;
  const dialog=get("camera-settings"), diagnostics=get("camera-debug");
  const labels={classic:["كلاسيكي","Classic"],third:["خلف البطل","Third person"],first:["منظور البطل","First person"]};
  let lang=store.siteLang===document.documentElement.lang && [0,1].includes(store.lang) ? store.lang : Number(document.documentElement.lang==="en");
  const fields=[
    ["distance","المسافة","Distance",3,26,.1],
    ["locked","قفل المسافة","Distance lock"],
    ["fov","مجال الرؤية","Field of view",30,105,1],
    ["angle","الميل","Pitch",-70,80,1],
    ["horizontal","حساسية أفقية","Horizontal",.1,3,.1],
    ["vertical","حساسية عمودية","Vertical",.1,3,.1],
    ["invert","عكس المحور الرأسي","Invert Y"],
    ["shoulder","إزاحة الكتف","Shoulder",-1.4,1.4,.05],
    ["align","محاذاة تلقائية","Auto align"],
    ["target","تتبع الخصم","Lock on"],
    ["crosshair","مؤشر التصويب","Crosshair"],
    ["shake","شدة الاهتزاز","Shake",0,1,.05]
  ];
  function sync(){
    const first=mode==="first";
    for(const panel of document.querySelectorAll(".zoom-panel input")){panel.min=mode==="classic"?50:23;panel.max=mode==="classic"?433:200;}
    get("view-mode").value=mode;
    const button=get("switch-camera"), next=modes[(modes.indexOf(mode)+1)%modes.length];
    const action=(lang?"Switch camera to ":"تبديل الكاميرا إلى ")+labels[next][lang];
    button.title=action+" (C)";
    button.setAttribute("aria-label",action);
    button.dataset.mode=mode;
    for(const k of ["zoom-in","zoom-out"])get(k).hidden=p.locked||first;
    for(const node of document.querySelectorAll(".zoom-panel"))node.hidden=first;
    for(const [k] of fields){
      const el=get("view-"+k);
      el.parentElement.hidden=(first&&["distance","locked","align"].includes(k))||
        (k==="shoulder"&&mode!=="third")||(k==="crosshair"&&!first);
      if(k==="angle")el.min=angleMin();
      if(el.type==="checkbox") el.checked=p[k];
      else {el.value=p[k];el.nextElementSibling.value=+p[k].toFixed(2)}
    }
    if(!first){
      game.zoomUser=p.distance/unit[mode];
      game.onZoom(game.zoomUser);
    }
    dirty=true;
  }
  function build(){
    get("view-fields").replaceChildren();
    for(const [k,ar,en,min,max,step] of fields){
      const row=document.createElement("label"), el=document.createElement("input");
      row.textContent=lang?en:ar;
      el.id="view-"+k;
      el.type=min==null?"checkbox":"range";
      if(min!=null)Object.assign(el,{min,max,step});
      el.oninput=()=>{
        p[k]=min==null?el.checked:+el.value;
        save();sync();
      };
      row.append(el,document.createElement("output"));
      get("view-fields").append(row);
    }
    get("view-mode").replaceChildren(...modes.map(id=>new Option(labels[id][lang],id)));
    dialog.dir=lang?"ltr":"rtl";
    dialog.querySelectorAll("[data-en]").forEach(node=>node.textContent=lang?node.dataset.en:node.dataset.ar);
    sync();
  }
  function select(id){
    mode=id;p=data[mode];lockTarget=null;
    game.snapCam=true;
    save();sync();
  }
  function cycle(){select(modes[(modes.indexOf(mode)+1)%3])}
  get("view-mode").onchange=e=>select(e.target.value);
  get("switch-camera").onclick=cycle;
  get("view-reset").onclick=()=>{
    p.yaw=start;p.angle=defaults(mode).angle;
    save();sync();
  };
  get("view-default").onclick=()=>{data[mode]=defaults(mode);select(mode)};
  get("view-language").onclick=()=>{lang=1-lang;save();build();if(preview)setExpanded(false)};
  const stage=get("view-stage"), expand=get("view-expand");
  let preview=false;
  function setExpanded(full){
    document.body.classList.toggle("preview-wide",full);
    expand.textContent=full?(lang?"Controls":"التعديل"):(lang?"Full view":"عرض كامل");
    expand.setAttribute("aria-expanded",String(full));
  }
  expand.onclick=()=>setExpanded(!document.body.classList.contains("preview-wide"));
  document.querySelectorAll(".open-camera").forEach(b=>b.onclick=()=>{
    input.releaseAll();
    build();
    preview=game.mode==="title";
    if(preview){
      document.body.classList.add("camera-preview");
      stage.hidden=false;
      setExpanded(false);
      game.snapCam=true;
    }
    dialog.showModal();
    dialog.scrollTop=0;
    get("view-panel").scrollTop=0;
  });
  dialog.addEventListener("close",()=>{
    if(!preview)return;
    preview=false;
    stage.hidden=true;
    document.body.classList.remove("camera-preview","preview-wide");
    cam.aspect=innerWidth/Math.max(1,innerHeight);
    cam.updateProjectionMatrix();
    game.snapCam=true;
    game.closePreview?.();
    reset();
  });
  get("view-close").onclick=()=>dialog.close();
  game.setZoom=value=>{
    if(mode!=="first"){
      p.distance=clamp(value*unit[mode],3,26);
      sync();save();
    }
    return game.zoomUser;
  };
  game.resetZoom=()=>mode==="first"?game.zoomUser:game.setZoom(defaults(mode).distance/unit[mode]);
  build();
  const stop=e=>{
    pointers.delete(e.pointerId);
    if(drag?.id===e.pointerId){drag=null;save()}
  };
  const reset=()=>{drag=null;pointers.clear();input.releaseAll();save()};
  for(const event of ["pointerup","pointercancel","lostpointercapture"])window.addEventListener(event,stop,true);
  window.addEventListener("pointerdown",e=>{if(e.pointerType==="touch")pointers.add(e.pointerId)},true);
  window.addEventListener("blur",reset);
  document.addEventListener("visibilitychange",reset);
  window.addEventListener("pagehide",reset);
  window.addEventListener("keydown",e=>{
    if(!e.repeat&&active()&&!e.target?.matches?.("input,select,textarea")&&e.code===preferences.cameraKey&&!e.ctrlKey&&!e.metaKey&&!e.altKey)cycle();
  });
  function bindOrbit(surface, enabled){
  surface.addEventListener("pointerdown",e=>{
    if(!enabled()||drag||e.button!==0||e.target.closest("button"))return;
    e.preventDefault();
    surface.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  surface.addEventListener("pointermove",e=>{
    if(!enabled()||drag?.id!==e.pointerId)return;
    p.yaw-=(e.clientX-drag.x)*.006*p.horizontal;
    p.angle=clamp(p.angle+(e.clientY-drag.y)*.28*p.vertical*(p.invert?-1:1),angleMin(),80);
    drag.x=e.clientX;drag.y=e.clientY;
    clearTimeout(timer);timer=setTimeout(save,250);
  });
  }
  bindOrbit(stage,()=>preview&&dialog.open);
  const observer=new ResizeObserver(([entry])=>{
    if(!preview||!entry.contentRect.height)return;
    cam.aspect=entry.contentRect.width/entry.contentRect.height;
    cam.updateProjectionMatrix();
  });
  observer.observe(stage);
  const still=node=>{for(const name of ["gesturestart","gesturechange","gestureend"])
    node.addEventListener(name,e=>{if(active())e.preventDefault()},{passive:false})};
  function bindCanvas(){
    bindOrbit(canvas,active);
    canvas.addEventListener("wheel",e=>{
      if(!active())return;
      if(e.ctrlKey){e.preventDefault();return}
      if(p.locked||mode==="first")return;
      e.preventDefault();game.nudgeZoom(e.deltaY);
    },{passive:false});
    still(canvas);
  }
  bindCanvas();still(get("hud"));
  // A new drawing surface takes over: same view, same numbers, new canvas.
  function attach(next){
    renderer=next;canvas=next.domElement;
    drag=null;hands=undefined;dirty=true;
    bindCanvas();
  }
  function relative(command){
    // The simulation expects axes in the original 45-degree basis.
    const delta=p.yaw-start, c=Math.cos(delta), s=Math.sin(delta);
    const {x,y}=command;
    command.x=x*c-y*s;command.y=x*s+y*c;
    return command;
  }
  game.onLocalHit=(dx,dz)=>{hitTime=.6;hitAngle=Math.atan2(-dx,-dz)};
  const cue=get("danger-cue");
  cue.textContent=document.documentElement.lang==="en"?"Dodge":"تفادَ";
  let metrics={},last=0,tale=0,vista=0;
  const blocked=[];
  const sight=new Vec(), offset=new Vec();
  // Cut away only meshes on the camera-to-hero segment. Preserve warning
  // geometry, ground rings and all simulation objects (including sockets).
  function cutaway(actor,hero,length) {
    if(actor===hero||!actor.root.visible)return;
    offset.copy(actor.root.position);
    offset.y+=1.15*actor.scale;
    offset.sub(cam.position);
    const along=offset.dot(sight);
    if(along<-.25 || along>length-.38)return;
    const radius=Math.max(.62*actor.scale,actor.radius);
    if(offset.lengthSq()-along*along>radius*radius)return;
    game.vfx.smoke?.veil?.(actor);
    for(const part of actor.root.children){
      if(!part.visible||part===actor.blob||part===actor.marker)continue;
      blocked.push(part);
      part.visible=false;
    }
  }
  function occlusion(hero) {
    sight.copy(hero.root.position);
    sight.y+=hero.scale*1.12;
    sight.sub(cam.position);
    const length=sight.length();
    sight.normalize();
    for(const actor of game.enemies)cutaway(actor,hero,length);
    for(const actor of game.allies)cutaway(actor,hero,length);
    for(const other of game.remoteFighters)cutaway(other.hero,hero,length);
  }
  function render(dt,scene,standIn=null){
    const pilot=standIn||game.pilot(),hero=pilot.alive?pilot:(game.remoteFighters.find(a=>a.hero.alive)?.hero||pilot);
    const first=mode==="first", pos=hero.pos;
    if(standIn)lockTarget=null;
    else if(!lockTarget?.alive||lockTarget.team==="ally"||!game.enemies.includes(lockTarget)||!p.target||lockTarget.pos.distanceTo(pos)>15)
      lockTarget=p.target?game.nearestFoe(pos,14):null;
    if(!drag&&(lockTarget||(p.align&&!first&&hero.anim==="run"))){
      const yaw=lockTarget?Math.atan2(pos.x-lockTarget.pos.x,pos.z-lockTarget.pos.z):hero.yaw+Math.PI;
      const diff=yaw-p.yaw;
      p.yaw+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-6*dt));
    }
    aim.set(pos.x,first?(hero.heroId==="noura"?1.39:1.57)*hero.scale:mode==="third"?1.22:1.1,pos.z);
    if(!standIn)aim.y += game.layout?.heightAt?.(pos.x) || 0;
    if(mode==="third"){
      aim.x+=p.shoulder*Math.cos(p.yaw);aim.z-=p.shoulder*Math.sin(p.yaw);
    }
    const snap=game.snapCam||first||!dt||target.distanceToSquared(aim)>36;
    target.lerp(aim,snap?1:1-Math.exp(-15*dt));
    game.snapCam=false;
    p.yaw=Math.atan2(Math.sin(p.yaw),Math.cos(p.yaw));
    game.viewYaw=p.yaw;
    game.viewFirst=first;
    const impact=!p.locked&&!first&&game.flare?Math.sin(game.flare*Math.PI/.3)*.055:0;
    // On the story road the classic view leans back to show the way ahead, then looks up at the last light.
    const road=mode==="classic"&&!standIn&&game.shard?.road?1:0, rise=road&&game.shard.index>=game.shard.steps.length?1:0;
    const ease=preferences.motion===false||!dt?1:1-Math.exp(-3.2*dt);
    tale=road?tale+(1-tale)*(snap?1:ease):0;vista=road?vista+(rise-vista)*ease:0;
    const lean=p.angle*(1-.3*tale), reach=p.distance*(1+.1*tale)*(1-impact);
    const pitch=(lean+(Math.min(lean,-4)-lean)*vista)*Math.PI/180, radial=reach*Math.cos(pitch);
    cam.position.set(target.x+radial*Math.sin(p.yaw),target.y+vista*1.6+reach*Math.sin(pitch),target.z+radial*Math.cos(p.yaw));
    // Rotation only: impacts never change the chosen distance or field of view.
    // Real time drives it, so the jolt stays alive through hit-stop.
    jolt=(jolt+dt)%60;
    const force=preferences.motion===false?0:p.shake;
    const shake=force*Math.min(.05,(game.shake+game.poke)*.06);
    const punch=force*Math.min(.03,.013*game.pokeAmp/.12*Math.min(1,game.poke/.08));
    cam.rotation.set(-pitch-punch+shake*.35*Math.sin(jolt*47),p.yaw+shake*.3*Math.sin(jolt*53+1),shake*Math.sin(jolt*64),"YXZ");
    game.shake*=Math.exp(-6*dt);game.poke=Math.max(0,game.poke-dt);
    game.camDist=p.distance;
    if(cam.fov!==p.fov){cam.fov=p.fov;cam.updateProjectionMatrix()}
    game.viewHalf=halfView(cam.fov,cam.aspect);
    setHidden(get("reticle"),!first||!p.crosshair);
    const danger=mode!=="classic" && game.mode==="playing" && !game.paused ? dangerLevel(game,hero):-1;
    setHidden(cue,!(danger>=0));
    if(!cue.hidden)cue.style.setProperty("--impact",Math.max(.05,danger).toFixed(2));
    const arrow=get("hit-bearing");
    hitTime-=dt;
    const threat=!standIn&&mode!=="classic"&&game.nearestFoe(pos,7);
    const bearing=threat ? p.yaw-Math.atan2(pos.x-threat.pos.x,pos.z-threat.pos.z) : 0;
    const outside=threat && Math.cos(bearing)<Math.cos(game.viewHalf);
    setHidden(arrow,mode==="classic"||(!outside&&hitTime<=0));
    if(!arrow.hidden){
      arrow.classList.toggle("nearby",hitTime<=0);
      arrow.style.transform="rotate("+(hitTime>0?p.yaw-hitAngle:bearing)+"rad)";
    }
    const visible=hero.root.visible;
    if(first){hero.root.visible=false;game.vfx.smoke?.veil?.(hero)}else occlusion(hero);
    renderer.info.autoReset=false;renderer.info.reset();
    const cut=blocked.length;
    try{renderer.render(scene,cam)}finally{
      hero.root.visible=visible;
      for(const mesh of blocked)mesh.visible=true;
      blocked.length=0;
      game.vfx.smoke?.unveil?.();
    }
    if(first&&hero.alive)(hands??=createHands())(renderer,hero,cam.aspect);
    dirty=false;
    if(debug){
      const {render,memory}=renderer.info;
      metrics={mode,cut,danger,attacking:input.held.light,distance:p.distance,actual:cam.position.distanceTo(target),fov:p.fov,actualFov:cam.fov,
        locked:p.locked,pointers:pointers.size,yaw:p.yaw,angle:p.angle,target:target.toArray(),viewport:[innerWidth,innerHeight],
        buffer:[canvas.width,canvas.height],dpr:devicePixelRatio,calls:render.calls,triangles:render.triangles,
        particles:(game.vfx.glow.live||0)+(game.vfx.dusts.live||0),textures:memory.textures,geometries:memory.geometries,enemies:game.enemies.length};
      window.__view=metrics;
      if(!diagnostics.hidden&&performance.now()-last>150){
        last=performance.now();
        diagnostics.textContent=Object.entries(metrics).map(([k,v])=>k+" "+(Array.isArray(v)?v.map(n=>+n.toFixed(2)).join(" "):typeof v==="number"?+v.toFixed(4):v)).join("\n");
      }
    }
  }
  if(debug&&new URLSearchParams(location.search).has("camera")) diagnostics.hidden=false;
  return {render,relative,attach,dirty:()=>dirty,locked:()=>p.locked,preview:()=>preview&&dialog.open};
}
