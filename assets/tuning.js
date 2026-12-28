// Local display, audio and input options. Never included in Party frames.
export const secondKey=p=>p.attackKey==="KeyF"?"KeyJ":"KeyF";
// What a key is called on the screen: "KeyJ" reads J.
export const keyLabel=(p,name)=>String(p[name]??tuningDefaults[name]).replace("Key","");
export const tuningDefaults={
  exposure:100,
  textScale:100, resolution:100, shadows:true, environment:true, detail:true, effects:true, particles:100,
  cap:60, thermal:false, master:100, musicLevel:100, effectsLevel:100, ambience:30,
  joystick:100, buttons:100, opacity:100, leftHand:false, insetX:0, insetY:0, zone:50,
  attackKey:"KeyJ", dodgeKey:"KeyK", skillKey:"KeyE", ultimateKey:"KeyQ", cameraKey:"KeyC",
};
// Pixels drawn per CSS pixel. Automatic quality never goes under this floor, whatever the render scale and
// the pixel budget ask for. Safe mode and power saver are the player's own wish to draw less, and a fixed
// preset keeps the scale that was chosen for it.
export const ratioFloor=.75;
export function renderRatio({level,ultra=false,adaptive,crisp=true,lowScale=1,resolution=100,device=1,width,height}){
  const cap=level==="high" ? (ultra?2:1.75) : level==="medium" ? (adaptive&&crisp?1.5:1.18) :
    adaptive ? Math.min(.84,Math.max(ratioFloor,.84*lowScale,224/Math.min(width,height))) : .84;
  const budget=level==="high" ? (ultra?4600000:3100000) : level==="medium" ? 1700000 : 950000;
  const fit=Math.sqrt(budget/Math.max(1,width*height));
  const ratio=Math.min(cap,fit,Math.min(device||1,cap,fit)*resolution/100);
  return adaptive ? Math.max(ratioFloor,ratio) : ratio;
}
// Smooth edges are fixed when a drawing surface is made. Only the two lighter presets, power saver and safe
// mode go without.
export const smoothEdges=(p,safe)=>["auto","high","ultra"].includes(p.quality)&&!p.thermal&&!safe;
// One sample per 1.25 seconds. Fall back quickly on sustained pressure.
// Repeated drops extend the recovery period so marginal GPUs do not hunt.
export function qualityGovernor(){
  let slow=0,fast=0,hold=0,penalty=0;
  return {
    reset(){slow=fast=0},
    sample(fps,cap){
      const target=Math.min(cap||60,60);
      if(hold>0)hold--;
      slow=fps<target*.88?slow+1:0;
      fast=fps>=target*.98?fast+1:0;
      if(slow>=3||slow>=2&&fps<target*.7){
        slow=fast=0;
        penalty=Math.min(36,penalty+12);
        hold=penalty;
        return -1;
      }
      if(!hold&&fast>=12){
        slow=fast=0;
        hold=12;
        return 1;
      }
      return 0;
    }
  };
}
const controls=[
  ["resolution","دقة العرض","Render scale",50,120],
  ["shadows","الظلال","Shadows"],
  ["environment","تفاصيل البيئة","Landscape"],
  ["detail","نقوش الأرضية","Floor relief"],
  ["effects","مؤثرات كاملة","Full effects"],
  ["particles","الجسيمات","Particles",20,100],
  ["cap","حد الإطارات","FPS cap",[0,30,45,60,90,120]],
  ["thermal","توفير الطاقة","Power saver"],
  ["master","الصوت العام","Master",0,100],
  ["musicLevel","الموسيقى","Music",0,100],
  ["effectsLevel","المؤثرات","Effects",0,100],
  ["ambience","أجواء العالم","Ambience",0,100],
  ["joystick","حجم العصا","Stick size",70,120],
  ["buttons","حجم الأزرار","Buttons",75,110],
  ["opacity","وضوح الأزرار","Opacity",35,100],
  ["leftHand","اليد اليسرى","Left hand"],
  ["insetX","إزاحة أفقية","Inset X",0,55],
  ["insetY","إزاحة عمودية","Inset Y",0,65],
  ["zone","نطاق الحركة","Stick area",30,60],
  ["attackKey","هجوم","Attack",["KeyJ","KeyF","KeyX","KeyZ"]],
  ["skillKey","مهارة","Skill",["KeyE","KeyR","KeyV","KeyT"]],
  ["dodgeKey","تفادي","Dodge",["KeyK","KeyG","KeyB","KeyN"]],
  ["ultimateKey","القاضية الأولى","Ultimate 1",["KeyQ","KeyH","KeyP"]],
  ["cameraKey","تبديل الكاميرا","Switch view",["KeyC","KeyI","KeyO"]]
];
export function setupTuning(p,applyQuality,volume){
  const node=document.getElementById("tuning");
  const english=document.documentElement.lang==="en";
  const textLabel=document.createElement("label"),scale=document.createElement("input"),percent=document.createElement("output");
  textLabel.textContent=english?"Text size":"حجم النص";
  Object.assign(scale,{type:"range",min:100,max:125,step:5,id:"text-scale"});
  scale.value=p.textScale;
  textLabel.append(scale,percent);
  node.append(textLabel);
  function resizeText(){
    p.textScale=Number(scale.value);
    percent.value=p.textScale+"%";
    document.body.style.setProperty("--reading-scale",p.textScale/100);
  }
  resizeText();
  scale.oninput=()=>{resizeText();commit(-1)};
  function hints(){
    const en=document.documentElement.lang==="en";
    const [attack,dodge,skill,ultimate,camera]=["attack","dodge","skill","ultimate","camera"].map(k=>p[k+"Key"].slice(3));
    const key=secondKey(p).slice(3);
    document.querySelector("#btn-second kbd").textContent=key;
    const labels={
      attack:attack+" / Space",dodge:dodge+" / Shift",skill:skill+" / L · "+key+" (2)",ultimate:ultimate+" / U / Y"
    };
    for(const field of document.querySelectorAll("[data-hotkey]"))
      field.textContent=labels[field.dataset.hotkey];
    document.getElementById("keys").textContent=en
      ? "WASD Move · "+attack+" Attack · "+dodge+" Dodge · "+skill+" Skill · "+key+" Skill 2 · "+labels.ultimate+" Ultimate · "+camera+" Camera"
      : "WASD حركة · "+attack+" هجوم · "+dodge+" تفادي · "+skill+" مهارة · "+key+" مهارة ٢ · "+labels.ultimate+" قاضية · "+camera+" كاميرا";
    document.getElementById("camera-instructions").textContent=en
      ? "Drag to rotate. Press "+camera+" to switch. Adjust distance in settings. Unlock for wheel controls."
      : "اسحب للتدوير واضغط "+camera+" لتبديل المنظور. اضبط المسافة من الإعدادات، أو افتح القفل لاستخدام العجلة.";
  }
  function layout(){
    document.body.classList.toggle("southpaw",p.leftHand);
    const style=document.body.style;
    for(const k of ["joystick","buttons","opacity"])style.setProperty("--"+k,p[k]/100);
    for(const k of ["insetX","insetY"])style.setProperty("--"+k,p[k]+"px");
    style.setProperty("--zone",p.zone+"vw");
  }
  function commit(i){
    if(i>=0&&i<8)applyQuality();
    if(i>=12)hints();
    if(i===8)volume();
    layout();
    try{localStorage.setItem("wahaj-ii-options",JSON.stringify(p))}catch{}
  }
  const refresh=[];
  controls.forEach(([k,ar,en,min,max],i)=>{
    if([0,8,12].includes(i)){
      const section=document.createElement("summary"),folder=document.createElement("details");
      section.textContent=({0:english?"Graphics":"الرسوم",8:english?"Audio":"الصوت",12:english?"Controls":"التحكم"})[i];
      folder.append(section);node.append(folder);
    }
    const label=document.createElement("label"),out=document.createElement("output");
    const choice=Array.isArray(min), flag=min===undefined;
    const field=document.createElement(choice?"select":"input");
    if(choice&&!min.includes(p[k]))p[k]=tuningDefaults[k];
    if(choice)for(const value of min)field.add(new Option(String(value||"∞").replace("Key",""),value));
    else if(flag)field.type="checkbox";
    else Object.assign(field,{type:"range",min,max,step:5});
    field.id="opt-"+k;
    label.textContent=english?en:ar;
    label.append(field,out);node.lastElementChild.append(label);
    const sync=()=>{
      if(flag)field.checked=p[k];
      else field.value=p[k];
      if(!choice&&!flag)out.value=p[k];
    };
    field.oninput=()=>{
      p[k]=flag?field.checked:typeof tuningDefaults[k]==="number"?+field.value:field.value;
      sync();commit(i);
    };
    sync();refresh.push(sync);
  });
  const brightness=document.createElement("label"),level=document.createElement("input"),value=document.createElement("output");
  brightness.textContent=english?"Arena brightness":"سطوع الحلبة";
  Object.assign(level,{id:"opt-exposure",type:"range",min:75,max:160,step:5,value:p.exposure});
  brightness.append(level,value);
  node.querySelector("details summary").after(brightness);
  value.value=level.value+"%";
  level.oninput=()=>{p.exposure=Number(level.value);value.value=level.value+"%";commit(0)};
  const reset=document.createElement("button");
  reset.type="button";reset.textContent=english?"Reset controls":"إعادة ضبط التحكم";
  reset.onclick=()=>{
    for(const [k] of controls.slice(12))p[k]=tuningDefaults[k];
    refresh.forEach(fn=>fn());commit(12);
  };
  node.lastElementChild.append(reset);
  hints();
  layout();
}
