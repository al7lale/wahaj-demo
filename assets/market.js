// سوق اللعبة / Wahj Market. The shelves only display and request: every price and rule
// lives in wares.js, finery.js and the profile, and all of it is paid with earned rewards.
import {wardrobe,costume} from "./journey.js";
import {available,quests,dailyCoins} from "./progression.js";
import {classes} from "./embers.js";
import {catalog,ranges,worn,wearable,fitOf} from "./finery.js";
import {fitRules,fitSteps,cleanFit,isPlain} from "./seats.js";
import {wares,ware,rarities,sheet,wearOf,fitted,removed,isWorn,deals,dealPrice,stockLimit,rerollLimit,rerollPrice} from "./wares.js";
import {wareIcon,forgeIcon,garmentIcon,cosmeticIcon,styleRarity,glyph,coin,gem} from "./ware-art.js";
import {cosmetics,cosmetic,shelf,wearsCosmetic} from "./cosmetics.js";
import {styleSetShelf,styleSet,styleSetSlots,wearsStyleSet,styleSetRarity,styleMissionProgress} from "./style-sets.js";
import {chestArt,chestKind,rich} from "./chest-art.js";
import {guaranteed} from "./store-service.js";
import {bag,colors,quality,loadout} from "./gear.js";
import {name as pieceName} from "./armory.js";
import {boost} from "./boost-art.js";
import {heroButton} from "./picker.js";
import {unlockPlan,unlocks} from "./menu.js";
import {en,tr} from "./locale.js";
import {gear,upgrades} from "./balance.js";

const txt=(ar,eng)=>en?eng:ar;
const label=item=>en?item.en:item.ar;
const tabs={
  weapons:[tr("الأسلحة"),tr("الأسلحة والترقيات")],
  relics:[tr("الآثار"),tr("الآثار والقدرات")],
  potions:[tr("الجرعات"),tr("الجرعات والمستهلكات")],
  style:[tr("المظهر"),tr("الهالات والأزياء")],
  deals:[tr("العروض"),tr("عروض اليوم والصناديق")],
  sets:[tr("المجموعات"),tr("مجموعات المظهر ثلاثية الأبعاد")]
};
const stats={
  atk:[tr("الهجوم")],hp:[tr("الصحة")],crit:[tr("ضربة حاسمة"),"%"],speed:[tr("السرعة")],
  cd:[tr("انتظار المهارة"),tr("\u200eث")],aura:[tr("نبضة الهالة")],guard:[tr("تخفيف الضرر"),"%"],leech:[tr("شفاء لكل وحش"),"%"]
};
const short={atk:tr("هجوم"),hp:tr("صحة"),crit:tr("حاسمة","stat"),speed:tr("سرعة"),haste:tr("انتظار","stat"),guard:tr("ضرر"),leech:tr("شفاء/وحش"),aura:tr("نبضة")};
const ltr=text=>"\u2066"+text+"\u2069";
const gains=item=>Object.entries(item.stats).map(([k,v])=>{
  const down=k==="haste"||k==="guard";
  return ltr((down?"−":"+")+(k==="aura"?v:Math.round(v*100)+"%"))+" "+short[k];
});
const el=(parent,tag,cls="",text="")=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=="")n.textContent=text;parent.append(n);return n};

export function setupMarket(game,redraw){
  const get=id=>document.getElementById(id),dialog=get("market"),wallet=game.account;
  const main=get("shelves"),message=get("receipt"),canvas=get("fitting"),rail=get("market-tabs");
  const calm=()=>globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  let studio,frame=0,last=0,angle=.35,idle=0;
  let tab="style",slot="suit",front=true,previewId=0,cosmeticPreview="",styleSetPreview="",setPage=0,detail="",picked=null,prize=null,noteTimer;
  const saved=tr("تعذّر الحفظ. لم نخصم شيئًا.");
  const scrollCue=el(get("stall"),"button","scroll-cue");scrollCue.type="button";scrollCue.id="shelves-more";scrollCue.hidden=true;
  el(scrollCue,"b","","↓");el(scrollCue,"span","",tr("مرّر لرؤية المزيد"));scrollCue.setAttribute("aria-label",tr("مرّر لرؤية المزيد"));
  const updateScrollCue=()=>{const more=main.scrollHeight-main.scrollTop-main.clientHeight>12;scrollCue.hidden=!more;main.classList.toggle("has-more",more)};
  main.addEventListener("scroll",updateScrollCue,{passive:true});window.addEventListener("resize",updateScrollCue);
  scrollCue.onclick=()=>main.scrollBy({top:Math.max(140,main.clientHeight*.72),behavior:calm()?"auto":"smooth"});
  const countFor=key=>key==="weapons"?wares.filter(item=>item.kind==="weapon").length+2:
    key==="relics"||key==="potions"?wares.filter(item=>item.kind===key.slice(0,-1)).length:
    key==="style"?1+wardrobe.length+catalog.length+wares.filter(item=>item.kind==="aura").length+shelf().length:
    key==="deals"?deals(wallet.state).list.length+guaranteed.length:key==="sets"?styleSetShelf().length:cosmetics.length;
  const subCount=key=>key==="suit"?1+wardrobe.length:key==="aura"?wares.filter(item=>item.kind==="aura").length:
    key==="glow"?shelf().length:styleSetSlots.includes(key)?styleSetShelf().filter(item=>item.slot===key).length:1+catalog.filter(item=>item.slot===key).length;
  const showCount=(button,n)=>{button.dataset.count=n;const badge=button.querySelector(".tab-count");if(badge)badge.textContent=n};

  get("market-title").textContent=tr("سوق اللعبة");
  get("market-free").textContent=tr("مجاني بالكامل · كل شيء يُكسب باللعب");
  get("market-close").innerHTML='<span aria-hidden="true">✕</span>';
  get("market-close").setAttribute("aria-label",tr("عودة"));
  get("market-close").onclick=()=>dialog.close();
  get("turn-fit").innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" aria-hidden="true"><path d="M4 12c0-3 3.600-5 8-5s8 2 8 5-3.600 5-8 5M12 17l3-3M12 17l3 3"/></svg>';

  for(const [key,names] of Object.entries(tabs)){
    const button=el(rail,"button");button.type="button";button.dataset.tab=key;
    button.innerHTML=glyph(key)+"<span></span><small class=\"tab-count\"></small>";button.querySelector("span").textContent=names[0];
    button.title=names[1];button.setAttribute("aria-label",names[0]+" · "+countFor(key)+" "+tr("عناصر"));showCount(button,countFor(key));button.hidden=key==="sets"&&!styleSetShelf().length;
    button.onclick=()=>open(key);
  }
  rail.setAttribute("aria-label",tr("أقسام السوق"));
  const bar=get("fashion-tabs"),groups={suit:tr("أزياء"),aura:tr("هالات"),...ranges};
  if(shelf().length)groups.glow=tr("إضافات التجميل");
  bar.setAttribute("aria-label",tr("قسم المظهر"));
  for(const [key,title] of Object.entries(groups)){
    const button=el(bar,"button");button.type="button";button.dataset.slot=key;el(button,"span","",title);el(button,"small","tab-count",subCount(key));
    button.setAttribute("aria-label",title+" · "+subCount(key)+" "+tr("عناصر"));
    button.onclick=()=>{slot=key;front=true;picked=null;previewId=wallet.equipped(game.discipline,game.progress);paint();main.scrollTop=0;updateScrollCue()};
  }
  const setBar=el(get("stall"),"nav");setBar.id="style-set-tabs";get("stall").insertBefore(setBar,main);
  const setNames={head:tr("الرأس"),face:tr("الوجه"),neck_back:tr("الرقبة والظهر"),hands:tr("اليدان"),feet:tr("القدمان"),weapon:tr("السلاح")};
  const styleNames={sunknight:tr("فارس الشمس"),ninja:tr("النينجا"),ice:tr("الجليد"),samurai:tr("الساموراي")};
  setBar.setAttribute("aria-label",tr("خانات مجموعات المظهر"));
  for(const key of styleSetSlots){
    const button=el(setBar,"button");button.type="button";button.dataset.setSlot=key;el(button,"span","",setNames[key]);el(button,"small","tab-count",subCount(key));
    button.setAttribute("aria-label",setNames[key]+" · "+subCount(key)+" "+tr("عناصر"));
    button.onclick=()=>{slot=key;setPage=0;front=true;picked=null;paint();main.scrollTop=0;updateScrollCue()};
  }
  get("closet").onclick=()=>open(tab==="quests"?"style":"quests");

  // -------------------------------------------- size and angle of a worn piece
  // Looks only, kept per hero and piece. Each tap is saved at once, so leaving never loses it.
  const board=get("bazaar"),tune=get("fit-tune"),tools=get("fit-tools"),rows={};
  let tuning=false;
  tune.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M3 7h9M18 7h3M3 17h3M12 17h9"/><circle cx="15" cy="7" r="2.6"/><circle cx="9" cy="17" r="2.6"/></svg><span></span>';
  tune.querySelector("span").textContent=tr("تخصيص");
  const fit=()=>fitOf(wallet.state,game.discipline,detail);
  const limits=key=>{const rule=fitRules[slot];return key==="size"?[70,140]:key==="tilt"?rule.tilt:[-rule.turn,rule.turn]};
  for(const [key,name] of [["size",tr("الحجم")],["tilt",tr("الميل")],["turn",tr("الدوران")]]){
    const line=el(tools,"div","fit-row");line.dataset.fit=key;el(line,"span","",name);
    const nudge=sign=>{
      const b=el(line,"button","",sign<0?"−":"+");b.type="button";b.dataset.step=sign;
      b.setAttribute("aria-label",(key==="size"?sign<0?tr("تصغير"):tr("تكبير"):name+(sign<0?" −":" +")));
      b.onclick=()=>{const now=fit();keepFit({...now,[key]:now[key]+sign*fitSteps[key]})};return b;
    };
    const less=nudge(-1),value=el(line,"output");value.dir="ltr";
    rows[key]={less,value,more:nudge(1)};
  }
  const ends=el(tools,"div","fit-done"),original=el(ends,"button","",tr("افتراضي")),done=el(ends,"button","",tr("تم"));
  original.type=done.type="button";original.id="fit-default";done.id="fit-close";
  original.onclick=()=>keepFit(null);
  done.onclick=()=>tuneMode(false);
  tune.onclick=()=>tuneMode(true);
  function drawFit(){
    const now=fit();original.disabled=isPlain(now);
    for(const [key,line] of Object.entries(rows)){
      const [low,high]=limits(key);
      line.value.textContent=now[key]+(key==="size"?"%":"°");line.less.disabled=now[key]<=low;line.more.disabled=now[key]>=high;
    }
  }
  function keepFit(values){
    if(!wallet.fit(game.discipline,detail,values&&cleanFit(slot,values))){say(tr("تعذّر الحفظ","could-not-save"),true);return}
    studio?.refit(detail,fit());studio?.render(angle,.03);drawFit();
    game.tone?.(.05,values?700:520,values?860:780,"sine",.04);
  }
  function tuneMode(on){
    tuning=on&&tab==="style"&&wearable(detail);
    board.classList.toggle("tuning",tuning);tools.hidden=!tuning;tune.hidden=tuning||tab!=="style"||!wearable(detail);
    if(tuning){drawFit();idle=0;angle=front?.3:.3+Math.PI}
  }
  // Drag the picture to look around the hero.
  // The preview loop draws the newest angle once per screen frame, however many moves arrive in between.
  let grip=null,dragged=false;
  canvas.addEventListener("pointerdown",e=>{if(e.button===0&&!grip){grip={id:e.pointerId,x:e.clientX};canvas.setPointerCapture?.(e.pointerId)}});
  canvas.addEventListener("pointermove",e=>{if(grip?.id!==e.pointerId||!studio)return;angle-=(e.clientX-grip.x)*.012;grip.x=e.clientX;dragged=true});
  for(const end of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(end,e=>{if(grip?.id===e.pointerId)grip=null});
  // Back leaves the adjustment first, then the shop.
  dialog.addEventListener("cancel",e=>{if(tuning){e.preventDefault();tuneMode(false)}});

  function open(key){
    if(key==="sets"&&!styleSetShelf().length)return;
    if(key==="sets"&&!styleSetSlots.includes(slot))slot="head";
    if(key==="style"&&styleSetSlots.includes(slot))slot="suit";
    tab=key;setPage=0;front=true;picked=null;prize=null;say("");
    previewId=wallet.equipped(game.discipline,game.progress);
    paint();main.scrollTop=0;
  }
  function say(text,bad=false){
    clearTimeout(noteTimer);rich(message,text);message.classList.toggle("bad",bad);
    if(text&&!bad)noteTimer=setTimeout(()=>{message.textContent=""},2600);
  }

  // -------------------------------------------------------- hero preview
  function stop(){cancelAnimationFrame(frame);frame=0;dragged=false;studio?.dispose();studio=null}
  // fit: a costume or accessory being tried on. The hero stays put and looks around instead of spinning.
  function stage(wear,fit){
    stop();
    studio=game.gearStudio(canvas,fit?[]:loadout(bag(wallet.state,game.discipline)).parts,game.discipline,wear,fit);
    if(fit){angle=front?.3:.3+Math.PI;idle=0}
    last=performance.now();studio.render(angle,.03);
    const spin=now=>{
      if(!dialog.open||!studio)return stop();
      if(dragged||now-last>=48){
        const dt=Math.max(0,Math.min(.1,(now-last)/1000));last=now;dragged=false;
        // Leave the renderer alone while another window covers the market.
        if(!document.querySelector("#armory[open],#chests[open],#hero-picker[open]")){
          if(!calm()&&!tuning&&!grip){if(fit)idle+=dt;else angle+=dt*.45}
          studio.render(angle,dt,fit&&!tuning?Math.sin(idle*1.4)*.34:0);
        }
      }
      frame=requestAnimationFrame(spin);
    };
    frame=requestAnimationFrame(spin);
  }
  dialog.addEventListener("close",()=>{stop();tuneMode(false);say("");dialog.querySelector(".fanfare")?.remove()});
  // Chests and gear can open over the market and change gold, bags and equipped pieces.
  for(const id of ["chests","armory"])get(id).addEventListener("close",()=>{
    if(dialog.open&&!document.querySelector("#armory[open],#chests[open]"))paint();
  });
  // Every hero has looks of their own. Another one can stand here without becoming the hero of the home screen.
  const standHero=()=>heroButton(get("fit-hero"),game.discipline);
  get("fit-hero").onclick=()=>game.pickHero({mode:"open-market",label:tr("اختيار"),icon:"done",start:job=>{get("hero-picker").close();game.lendHero(job);open(tab)}});
  dialog.addEventListener("close",()=>{if(game.mode==="title")game.returnHero?.()});
  const turnLabel=()=>get("turn-fit").setAttribute("aria-label",front?tr("شاهد الظهر"):tr("شاهد الأمام"));
  const title=text=>{get("fit").querySelector("h3").textContent=text};
  function inspect(id){
    detail=id;
    const style=catalog.find(item=>item.id===id);
    for(const card of main.querySelectorAll(".look"))card.classList.toggle("preview",card.dataset.style===id);
    title(classes[game.discipline].name+" · "+(style?label(style):tr("الأصل")));turnLabel();
    stage(undefined,{finishing:{slot,id},portrait:slot==="lens"||slot==="hat"});
    tuneMode(tuning);
  }
  function inspectCosmetic(id){
    const item=cosmetic(id);if(!item)return;
    cosmeticPreview=id;detail=id;
    for(const card of main.querySelectorAll(".look"))card.classList.toggle("preview",card.dataset.cosmetic===id);
    title(classes[game.discipline].name+" · "+tr(item.name));turnLabel();
    stage(undefined,{cosmetic:id});tuneMode(false);
  }
  function inspectStyleSet(id){
    const item=styleSet(id);if(!item)return;
    styleSetPreview=id;detail=id;
    for(const card of main.querySelectorAll(".look"))card.classList.toggle("preview",card.dataset.styleSet===id);
    title(classes[game.discipline].name+" · "+(en?item.name_en:item.name_ar));turnLabel();
    stage(undefined,{styleSet:id,portrait:slot==="head"||slot==="face"});tuneMode(false);
  }
  function show(id){
    previewId=id;
    for(const card of main.querySelectorAll(".look"))card.classList.toggle("preview",+card.dataset.id===id);
    const item=id>0?costume(id):wardrobe.find(x=>x.id===id);
    title(classes[game.discipline].name+" · "+(item?(en?(item.en||"Adventure "+id):item.name):tr("الزي الأصلي","original")));turnLabel();
    stage(undefined,{suit:id});
  }
  get("turn-fit").onclick=()=>{
    front=!front;
    if(!studio)return;
    angle+=Math.PI;turnLabel();studio.render(angle,.03);
  };

  // ------------------------------------------------- before → after sheet
  const current=change=>sheet(wallet.state,game.discipline,{levels:game.progress.levels,mastery:wallet.mastery(game.discipline).rank,...change});
  function compare(change){
    const table=get("fit-stats"),now=current(),next=change?current(change):now;
    table.replaceChildren();table.hidden=false;
    for(const [key,[name,unit=""]] of Object.entries(stats)){
      const a=now[key],b=next[key];
      if((key==="guard"||key==="leech")&&!a&&!b)continue;
      const row=el(table,"div",a===b?"":(key==="cd"?b<a:b>a)?"up":"down");
      row.dataset.stat=key;
      row.insertAdjacentHTML("beforeend",glyph(key));
      el(row,"dt","",name);
      const value=el(row,"dd");value.dir="ltr";
      el(value,"span","",a+unit);
      if(a!==b){el(value,"i","","→");el(value,"b","",b+unit)}
      row.setAttribute("aria-label",name+" "+a+unit+(a!==b?tr(" يصبح ")+b+unit:""));
    }
  }

  // -------------------------------------------------------------- effects
  function fanfare(rarity,icon,text,lines=[]){
    dialog.querySelector(".fanfare")?.remove();
    const box=el(dialog,"div","fanfare");box.style.setProperty("--rare",rarities[rarity].color);box.setAttribute("aria-hidden","true");
    box.innerHTML='<i class="rays"></i><div class="prize">'+icon+"</div>";
    el(box,"strong","",text);
    if(lines.length)el(box,"small","",lines.join(" · "));
    if(!calm())for(let i=0;i<14+rarity*6;i++){
      const s=el(box,"s"),a=i*2.4,r=90+((i*53)%100);
      s.style.cssText="--x:"+Math.round(Math.cos(a)*r)+"px;--y:"+Math.round(Math.sin(a)*r*.7)+"px;--d:"+(i%5)*35+"ms";
      if(i%3===0)s.className="gold";
    }
    setTimeout(()=>box.remove(),1500);
    // A rising chime. Each tier adds a note, and a legendary ends on a held chord.
    [392,494,587,784,1175].slice(0,3+Math.min(2,rarity)).forEach((f,i)=>{
      game.tone?.(.26+rarity*.05,f,f*1.004,"triangle",.1,i*.075);game.tone?.(.18,f*2,f*2.01,"sine",.035,i*.075+.01);
    });
    if(rarity===3)for(const f of [784,988,1175,1568])game.tone?.(.9,f,f,"sine",.045,.42);
    game.tone?.(.07,2100,1500,"square",.018);
    navigator.vibrate?.(rarity>1?[18,40,30]:18);
    const purse=get("balance");purse.classList.remove("spent");void purse.offsetWidth;purse.classList.add("spent");
  }
  function settle(ok,after){
    if(ok)after?.();
    else{
      say(wallet.blocked?saved:tr("تحقق من رصيدك"),true);
      game.tone?.(.08,180,90,"square",.04);
    }
    redraw();paint();
  }
  const trade=(action,item,text)=>{
    const ok=wallet.market(action);
    settle(ok,()=>{
      say(label(item)+" · "+text);
      if(action.type==="buy"||action.type==="deal")fanfare(item.rarity,wareIcon(item.id),label(item),item.kind==="potion"?[ltr("×"+(wallet.state.market.stock[item.id]))]:[text,...gains(item)]);
      else game.tone?.(.12,520,880,"triangle",.07);
      picked=item.id;
    });
  };

  // ---------------------------------------------------------------- cards
  const s=()=>wallet.state;
  function heading(text,note){
    const h=el(main,"h4","",text);if(note)el(h,"small","",note);return h;
  }
  function price(btn,cost,was){
    btn.classList.add("price");btn.innerHTML=coin;
    el(btn,"span","",String(cost)).dir="ltr";
    if(was)el(btn,"del","",String(was)).dir="ltr";
  }
  function card(grid,{key,rarity,icon,name,line,chips=[],change,badge}){
    const box=el(grid,"article","ware");box.dataset.ware=key;box.style.setProperty("--rare",rarities[rarity].color);
    box.classList.toggle("picked",picked===key);
    const face=el(box,"button","face");face.type="button";
    face.insertAdjacentHTML("beforeend",icon);
    const body=el(face,"span","about");
    el(body,"strong","",name);
    const tags=el(body,"span","tags");
    el(tags,"em","rarity",label(rarities[rarity]));
    if(badge)el(tags,"em",badge[1],badge[0]);
    el(body,"small","",line);
    if(chips.length){const row=el(body,"span","chips");for(const c of chips)el(row,"b","",c)}
    face.onclick=()=>{
      picked=key;
      for(const other of main.querySelectorAll(".ware"))other.classList.toggle("picked",other===box);
      if(change!==undefined){compare(change);if(change?.wear||change===null)stage(change?.wear??wearOf(s()));title(name)}
      game.tone?.(.05,880,1040,"sine",.03);
    };
    face.setAttribute("aria-label",name+" · "+label(rarities[rarity])+" · "+line+(chips.length?" · "+chips.join(" · "):""));
    return box;
  }
  const affordable=cost=>s().coins>=cost?[tr("في متناولك"),"afford"]:null;
  function wareCard(grid,item,offer){
    const state=s(),owned=state.market?.own?.[item.id]===true,wear=wearOf(state),on=isWorn(wear,item.id);
    const n=state.market?.stock?.[item.id]||0,potion=item.kind==="potion";
    const cost=offer?dealPrice(offer):item.price,full=potion&&n+(offer?.count||1)>stockLimit;
    const badge=on?[tr("مجهز"),"on"]:owned?[tr("مملوك"),"own"]:offer?.sold?null:full?null:affordable(cost);
    const box=card(grid,{key:item.id,rarity:item.rarity,icon:wareIcon(item.id),name:label(item)+(offer?.count>1?" ×"+offer.count:""),line:item.line[en?1:0],
      chips:gains(item),change:potion?undefined:{wear:on?removed(wear,item.id):fitted(wear,item.id)},badge});
    if(offer&&!potion)el(box.querySelector(".about"),"small","scope",wareScope);
    if(offer&&!offer.sold)el(box,"mark","off",ltr("−"+offer.off+"%"));
    if(potion&&!offer)el(box,"mark","stock",ltr("×"+n));
    const act=el(box,"button","act-buy");act.type="button";
    if(offer?.sold){act.textContent=tr("تم الشراء ✓");act.disabled=true}
    else if(owned){
      act.textContent=on?tr("نزع"):tr("تجهيز");act.classList.add(on?"off-hand":"equip");act.dataset.equip=item.id;
      act.onclick=()=>trade({type:on?"remove":"equip",id:item.id},item,on?tr("تم النزع"):tr("تم التجهيز"));
    }else{
      if(full){act.textContent=tr("الحد الأقصى ")+ltr(stockLimit)}else price(act,cost,offer?item.price*offer.count:0);
      act.disabled=full||state.coins<cost;act.dataset.buy=item.id;
      act.setAttribute("aria-label",tr("شراء ")+label(item)+" · "+cost+tr(" ذهب"));
      act.onclick=()=>trade(offer?{type:"deal",index:deals(state).list.indexOf(offer),id:item.id,quote:cost}:{type:"buy",id:item.id,quote:cost},item,potion?tr("أُضيفت إلى حزامك"):tr("تم الشراء والتجهيز"));
    }
    return box;
  }
  // Where an upgrade rests, said beside its price.
  const forgeScope=tr("لا تعمل في القوة والتحدي ولا في اللعب الجماعي"),wareScope=tr("لا تقوّيك في القوة والتحدي ولا في اللعب الجماعي");
  const scope=text=>el(main,"small","scope",text);
  function forgeCards(grid){
    for(const [id,name,line] of [
      ["weapon",tr("تقوية السلاح"),tr("ضرر الفردي +٧٪ لكل رتبة")],
      ["skill",tr("تسريع المهارة"),tr("انتظار المهارة −٦٪ لكل رتبة")]]){
      const level=s()[id],cost=upgrades.price+upgrades.step*level,max=level>=upgrades.most;
      const box=card(grid,{key:"forge-"+id,rarity:Math.min(3,Math.floor(level*.8)),icon:forgeIcon(id,level),name:name+" "+ltr(level+"/5"),line,
        change:max?null:{[id]:level+1},badge:max?[tr("مكتمل"),"on"]:affordable(cost)});
      box.classList.add("forge");
      el(box.querySelector(".about"),"small","scope",forgeScope);
      const pips=el(box.querySelector(".about"),"span","pips");for(let i=0;i<5;i++)el(pips,"i",i<level?"on":"");
      const act=el(box,"button","act-buy");act.type="button";act.dataset.upgrade=id;
      if(max){act.textContent="✓";act.disabled=true;continue}
      price(act,cost);act.disabled=s().coins<cost;
      act.setAttribute("aria-label",tr("ترقية ")+name+" · "+cost+tr(" ذهب")+" · "+forgeScope);
      act.onclick=()=>settle(wallet.buy(id,cost),()=>{
        const rank=s()[id];picked="forge-"+id;
        say(name+" "+ltr(rank+"/5"));fanfare(Math.min(3,Math.floor(rank*.8)),forgeIcon(id,rank),name,[ltr(rank+"/5")]);
      });
    }
  }
  const gridOf=()=>el(main,"div","wares");
  function styleSetIcon(item){
    const base=item.materials[0].color,trim=item.materials[1]?.color??"#fff2ba";
    const paths={head:"M13 43l3-24 10 12 8-17 8 17 10-12 3 24Z M13 49h42",face:"M12 24q20-12 40 0l-4 20-12 6H28l-12-6Z M20 32h8m8 0h8",neck_back:"M20 15q12 10 24 0l5 9-9 7 5 24-9-4-4 8-4-8-9 4 5-24-9-7Z",hands:"M20 50V28l-5-8 4-5 6 7V9l5-1 1 14 3-15 5 1-1 16 5-11 5 3-7 22v12Z",feet:"M18 12h13v25l8 5v9H12V38l6-5Z M42 12h13l-1 21 6 6v12H39V41l4-5Z",weapon:"M29 50l5-19-6-3 5-18 5 18-6 3 5 19Z M20 29h24 M25 51h16"};
    return '<svg aria-hidden="true" viewBox="0 0 64 64"><path d="'+paths[item.slot]+'" fill="'+base+'" stroke="'+trim+'" stroke-width="3" stroke-linejoin="round"/><circle cx="52" cy="12" r="5" fill="'+trim+'"/></svg>';
  }
  // Show the picked item, or invite the player with the first thing they do not own yet.
  function focusItem(kind){
    const state=s(),item=ware(picked)?.kind===kind?ware(picked):null,wear=wearOf(state);
    if(picked?.startsWith("forge-")&&kind==="weapon"){
      const id=picked.slice(6);
      compare(s()[id]<5?{[id]:s()[id]+1}:null);title(id==="weapon"?tr("تقوية السلاح"):tr("تسريع المهارة"));return stage(wear);
    }
    const target=item??wares.find(w=>w.kind===kind&&!state.market?.own?.[w.id]&&!isWorn(wear,w.id));
    const next=target&&!isWorn(wear,target.id)?fitted(wear,target.id):wear;
    compare({wear:next});stage(next);title(target?label(target):classes[game.discipline].name);
    if(target)main.querySelector('.ware[data-ware="'+target.id+'"]')?.classList.add("picked");
  }

  // --------------------------------------------------------------- sections
  const lookRarity=item=>item.rank??(item.coins?styleRarity(item.coins):0);
  const face=(box,item,act)=>{
    box.style.setProperty("--rare",rarities[lookRarity(item)].color);
    const preview=el(box,"button","try-on");preview.type="button";
    preview.insertAdjacentHTML("beforeend",item.icon??(item.cosmetic?cosmeticIcon(item):garmentIcon(slot,item,lookRarity(item))));
    const words=el(preview,"span");el(words,"strong","",item.title);
    el(words,"small","",item.line??label(rarities[lookRarity(item)])+" · "+tr("معاينة"));
    if(item.cosmetic)el(words,"small","",label(rarities[lookRarity(item)])+" · "+tr("للمظهر فقط"));
    preview.onclick=act;
  };
  const sections={
    weapons(){
      heading(tr("ترقيات كل الأبطال"));
      forgeCards(gridOf());
      heading(tabs.weapons[0],tr("تعمل مع كل الأبطال في اللعب الفردي"));scope(wareScope);
      const grid=gridOf();for(const item of wares)if(item.kind==="weapon")wareCard(grid,item);
      row(tr("عتاد البطل"),tr("قطع الطوابق والصناديق لكل بطل"),tr("العتاد"),()=>{dialog.close();game.openKit(game.discipline)});
      focusItem("weapon");
    },
    relics(){
      const wear=wearOf(s());
      heading(tabs.relics[1],tr("خانتان · المجهز ")+ltr(wear.relics.filter(Boolean).length+"/2"));scope(wareScope);
      const grid=gridOf();for(const item of wares)if(item.kind==="relic")wareCard(grid,item);
      focusItem("relic");
    },
    potions(){
      heading(tabs.potions[1],tr("اضغطها من الحزام أثناء القتال الفردي · المفاتيح ١–٥"));scope(tr("تعمل في اللعب الفردي وفي القوة والتحدي وحدك، لا في اللعب الجماعي"));
      const grid=gridOf();for(const item of wares)if(item.kind==="potion")wareCard(grid,item);
      compare();stage(wearOf(s()));title(classes[game.discipline].name);
    },
    deals(){
      const today=deals(s()),hours=Math.max(1,Math.ceil((new Date().setHours(24,0,0,0)-Date.now())/36e5));
      heading(tr("عروض اليوم"),tr("تتجدد خلال ")+ltr(hours)+tr(" س"));
      const grid=gridOf();grid.classList.add("deals");
      for(const offer of today.list)wareCard(grid,ware(offer.id),offer);
      const left=rerollLimit-today.roll,again=el(main,"button","reroll");again.type="button";again.id="reroll-deals";
      again.append(tr("بدّل العروض ")+ltr(left+"/"+rerollLimit)+" · ");
      again.insertAdjacentHTML("beforeend",coin);el(again,"b","",String(rerollPrice));
      again.disabled=!left||s().coins<rerollPrice;
      again.onclick=()=>settle(wallet.market({type:"reroll",quote:rerollPrice}),()=>{picked=null;say(tr("عروض جديدة"));game.tone?.(.2,380,1100,"triangle",.07)});

      const job=game.discipline,hold=bag(s(),job);
      heading(tr("صناديق مضمونة الرتبة"),tr("قطعة عتاد لبطلك ")+classes[job].name+" · "+ltr(hold.items.length+"/"+gear.bag));
      if(prize){
        const line=row(pieceName(prize),tr("أُضيف إلى عتاد ")+classes[job].name,hold.wear.includes(prize.id)?tr("مجهز"):tr("تجهيز"),
          hold.wear.includes(prize.id)?null:()=>settle(wallet.gear(job,{type:"equip",id:prize.id}),()=>say(tr("تم التجهيز"))));
        line.classList.add("won");line.style.setProperty("--rare",colors[prize.rank]);
      }
      const chests=gridOf();chests.classList.add("chests");
      const ranks=en?["Common","Rare","Epic","Unique","Legendary","Mythic"]:quality;
      guaranteed.forEach((p,i)=>{
        const rarity=Math.min(3,2+(i>0)),icon=chestArt(chestKind(p.rank)),name=txt("صندوق "+ranks[p.rank],ranks[p.rank]+" chest");
        const box=card(chests,{key:"chest-"+p.productId,rarity,icon,name,line:tr("الرتبة مضمونة · الخانة عشوائية"),badge:affordable(p.price)});
        box.style.setProperty("--rare",colors[p.rank]);box.querySelector(".rarity").textContent=ranks[p.rank];
        const act=el(box,"button","act-buy");act.type="button";act.dataset.chest=p.productId;price(act,p.price);
        act.disabled=s().coins<p.price||hold.items.length>=gear.bag;
        act.setAttribute("aria-label",tr("فتح ")+name+" · "+p.price+tr(" ذهب"));
        act.onclick=()=>settle(wallet.openChests(job,{productId:p.productId,count:1,useKey:false}),()=>{
          prize=bag(s(),job).items.at(-1);say(pieceName(prize));fanfare(3,icon,pieceName(prize));
        });
      });
      row(tr("كل الصناديق والمفاتيح"),tr("صناديقك المحفوظة وضمان الندرة"),tr("فتح"),()=>game.showBoxes(job));
      const first=today.list.find(d=>!d.sold&&ware(d.id).kind!=="potion"&&!s().market.own[d.id]);
      const wear=wearOf(s()),next=ware(picked)&&ware(picked).kind!=="potion"&&!isWorn(wear,picked)?fitted(wear,picked):first&&!picked?fitted(wear,first.id):wear;
      compare({wear:next});stage(next);title(first&&!picked?label(ware(first.id)):ware(picked)?label(ware(picked)):classes[job].name);
    },
    style(){
      const job=game.discipline,legacy=game.progress,state=s();
      get("fit-stats").hidden=true;
      if(slot==="aura"){
        heading(tr("هالات قتالية"),tr("تظهر حول بطلك وتنبض على الخصوم القريبين"));scope(wareScope);
        const grid=gridOf();for(const item of wares)if(item.kind==="aura")wareCard(grid,item);
        return focusItem("aura");
      }
      if(slot==="glow"){
        const list=shelf();heading(tr("إضافات تجميلية"),tr("جمال فقط · بلا تغيير في القدرات"));
        for(const item of list){
          const owned=state.cosmetics?.own?.[item.id]===true,on=wearsCosmetic(state,job,item.id);
          const box=el(main,"article","look cosmetic"+(on?" worn":"")+(!owned&&state.coins>=item.price?" afford":""));box.dataset.cosmetic=item.id;
          face(box,{...item,title:tr(item.name),line:tr(item.line),cosmetic:true,coins:item.price},()=>inspectCosmetic(item.id));
          const buy=el(box,"button");buy.type="button";buy.dataset.cosmeticBuy=item.id;
          if(owned){buy.textContent=on?tr("نزع"):tr("تجهيز");buy.classList.add(on?"off-hand":"equip")}
          else{price(buy,item.price);buy.disabled=state.coins<item.price;buy.setAttribute("aria-label",tr("شراء ")+tr(item.name)+" · "+item.price+tr(" ذهب"))}
          buy.onclick=()=>settle(wallet.cosmetic(job,{type:owned?(on?"remove":"equip"):"buy",id:item.id,quote:item.price}),()=>{
            cosmeticPreview=item.id;say(tr(item.name)+" · "+tr(owned&&on?"تم النزع":"تم الشراء والتجهيز"));
            if(!owned)fanfare(item.rarity,cosmeticIcon(item),tr(item.name),[tr("للمظهر فقط")]);
          });
        }
        row(tr("للمظهر فقط"),tr("اشترِ مرة واحدة ونسّق كل شخصية على حدة. اضغط نزع لإزالة القطعة."));
        return inspectCosmetic(list.find(item=>item.id===cosmeticPreview)?.id??list.find(item=>wearsCosmetic(state,job,item.id))?.id??list[0]?.id);
      }
      if(slot!=="suit"){
        const now=worn(state,job,slot);
        for(const item of [{id:"",ar:"الأصل",en:"Original",coins:0,base:"#4b5666",trim:"#d6e3df"},...catalog.filter(x=>x.slot===slot)]){
          const active=now===item.id,owned=!item.id||state.unlockStyle?.[item.id]===true;
          const box=el(main,"article","look"+(active?" worn":"")+(!owned&&state.coins>=item.coins?" afford":""));box.dataset.style=item.id;
          face(box,{...item,title:label(item)},()=>inspect(item.id));
          const buy=el(box,"button");buy.type="button";buy.dataset.styleBuy=item.id;
          buy.disabled=active||(!owned&&state.coins<item.coins);
          if(active||owned)buy.textContent=active?tr("مجهز"):tr("تجهيز");
          else{price(buy,item.coins);buy.setAttribute("aria-label",tr("شراء ")+label(item)+" · "+item.coins+tr(" ذهب"))}
          buy.onclick=()=>settle(wallet.customize(job,slot,item.id,item.coins),()=>{
            say(tr("تم التجهيز · متاح لكل الشخصيات"));
            if(!owned)fanfare(lookRarity(item),garmentIcon(slot,item,lookRarity(item)),label(item));
          });
        }
        row(tr("للمظهر فقط"),tr("اشترِ مرة واحدة ونسّق كل شخصية على حدة. اختر الأصل لإزالة القطعة."));
        return inspect(now);
      }
      const now=wallet.equipped(job,legacy);
      const list=[{id:0,name:"الزي الأصلي",en:"Original",color:"#997a4c",trim:"#fbde9f"},...wardrobe];
      if(now>0){const c=costume(now);list.splice(1,0,{...c,id:now,en:"Adventure "+now,color:"#7a4be0",trim:"#ffd98a"})}
      for(const item of list){
        const id=item.id,owned=id>=0||state.owned?.[id],active=now===id;
        const box=el(main,"article","look"+(active?" worn":"")+(!owned&&state.coins>=item.coins?" afford":""));box.dataset.id=id;
        const name=en?item.en:item.name;
        face(box,{...item,title:name},()=>show(id));
        for(const unit of owned?["free"]:item.gems?["coins","gems"]:["coins"]){
          const cost=item[unit]||0,btn=el(box,"button");btn.type="button";
          if(unit!=="gems"||owned)btn.dataset.wear=id;
          if(owned)btn.textContent=active?tr("مجهز"):tr("تجهيز");
          else{
            price(btn,cost);if(unit==="gems"){btn.classList.add("gem");btn.querySelector("svg").outerHTML=gem}
            btn.setAttribute("aria-label",tr("شراء ")+name+" · "+cost+(unit==="gems"?tr(" جوهرة"):tr(" ذهب")));
          }
          btn.disabled=active||(!owned&&state[unit]<cost);
          btn.onclick=()=>{
            const ok=wallet.wear(job,id,legacy.unlocked,cost,unit==="free"?null:unit);
            if(ok)previewId=id;
            settle(ok,()=>{say(tr("تم تجهيز الزي"));if(!owned)fanfare(lookRarity(item),garmentIcon("suit",item,lookRarity(item)),name)});
          };
        }
      }
      if(!state.welcome){
        const gift=row(tr("هدية الأزياء"),tr("٥٠٠ من جواهر المتجر لمرة واحدة"),tr("استلام"),()=>{
          const ok=wallet.welcome();say(ok?ltr("+500 :gem:"):saved,!ok);paint();
        });
        gift.classList.add("gift");gift.querySelector("button").id="claim-gems";
        main.prepend(gift);
      }
      row(tr("تبقى لك دائمًا ولكل الأبطال"),tr("تُكسب الجواهر من المهام واللعب فقط. اضغط اسم الزي للمعاينة."));
      show(previewId);
    },
    sets(){
      const state=s(),job=game.discipline,list=styleSetShelf().filter(item=>item.slot===slot),pageSize=6,pages=Math.max(1,Math.ceil(list.length/pageSize));
      setPage=Math.max(0,Math.min(pages-1,setPage));get("fit-stats").hidden=true;
      heading(tabs.sets[1],tr("معاينة محلية · لكل الأبطال الثمانية عشر"));
      const grid=gridOf(),shown=list.slice(setPage*pageSize,(setPage+1)*pageSize);
      for(const item of shown){
        const owned=state.styleSets?.own?.[item.id]===true,on=wearsStyleSet(state,job,item.id),rank=styleSetRarity(item),mission=styleMissionProgress(state,item);
        const name=en?item.name_en:item.name_ar;
        const box=el(grid,"article","look style-set"+(on?" worn":"")+(owned||item.unlock.type!=="coins"||state.coins<item.unlock.price?"":" afford"));box.dataset.styleSet=item.id;
        face(box,{...item,rank,title:name,icon:styleSetIcon(item),line:styleNames[item.style]+" · "+label(rarities[rank])},()=>inspectStyleSet(item.id));
        if(mission)el(box.querySelector(".try-on span"),"small","mission-progress",(en?mission.name_en:mission.name_ar)+" · "+mission.progress+"/"+mission.goal);
        const act=el(box,"button");act.type="button";act.dataset.styleSetBuy=item.id;
        if(owned){act.textContent=on?tr("نزع"):tr("تجهيز");act.classList.add(on?"off-hand":"equip")}
        else if(item.unlock.type==="coins"){price(act,item.unlock.price);act.disabled=state.coins<item.unlock.price;act.setAttribute("aria-label",tr("شراء ")+name+" · "+item.unlock.price+tr(" ذهب"))}
        else{act.textContent=tr("مهمة");act.disabled=true}
        act.onclick=()=>settle(wallet.styleSet(job,{type:owned?(on?"remove":"equip"):"buy",id:item.id,quote:item.unlock.price}),()=>{
          styleSetPreview=item.id;say(name+" · "+(owned&&on?tr("تم النزع"):tr("تم التجهيز")));
          if(!owned)fanfare(rank,styleSetIcon(item),name,[tr("للمظهر فقط")]);
        });
      }
      const pager=el(main,"nav","style-set-pages");pager.setAttribute("aria-label",tr("صفحات المجموعة"));
      const previous=el(pager,"button","",tr("السابق")),page=el(pager,"output","",(setPage+1)+" / "+pages),next=el(pager,"button","",tr("التالي"));
      previous.type=next.type="button";previous.disabled=setPage===0;next.disabled=setPage===pages-1;
      previous.onclick=()=>{setPage--;paint()};next.onclick=()=>{setPage++;paint()};
      const selected=styleSet(styleSetPreview)?.slot===slot?styleSetPreview:list.find(item=>wearsStyleSet(state,job,item.id))?.id??shown[0]?.id;
      inspectStyleSet(selected);
    },
    quests(){
      const state=s();
      heading(tr("المهام والأبطال"));
      row(tr("هدية اليوم"),dailyCoins.join(" · ")+" :coin:",tr("الهدايا"),()=>{dialog.close();get("open-gifts").click()});
      for(const [key,[goal,coins]] of Object.entries(quests)){
        const progress=state.daily[key]||0;
        const title={kill:tr("اهزم ٨ وحوش"),skill:tr("استخدم مهارتك ٣ مرات"),boss:tr("اهزم زعيمًا")}[key];
        const line=row(title,progress+"/"+goal+"   ·   "+(progress>=goal?"✓ ":"+")+coins+" :coin:");
        const meter=el(line.firstChild,"progress");meter.max=goal;meter.value=Math.min(goal,progress);meter.setAttribute("aria-label",title);
      }
      row(tr("طور القصّة"),tr("أول إتمام لكل فصل • ٤٠ عملة و٢٥ جوهرة"));
      row(tr("أعلى طابق"),state.peak+"/30  ·  "+tr("١٥ عملة لكل زعيم في برج الزعماء، ٥ في المغامرة"));
      row(tr("أكمل مهام اليوم"),(state.daily.bonus?"✓ ":"")+"20 :gem:");
      for(const id of Object.keys(unlocks)){
        const open=available(game,id),{text,have,goal,kind,ready}=unlockPlan(game,id);
        row(classes[id].name,open?text:text+"   ·   "+have+"/"+goal+" :"+kind+":",open?"✓":ready?tr("افتح البطل"):tr("التفاصيل"),open?null:()=>game.showLock(id));
      }
      row(tr("اللعب دون اتصال"),tr("المكافآت من اللعب فقط. لا توجد مشتريات بمال حقيقي."));
      row(tr("الخصوصية"),tr("نسخة أندرويد تحفظ تقدّمك على الجهاز. حذف بيانات التطبيق يمسح الحفظ. لا تُجمع بيانات أو تُرسل لخادم في هذه النسخة."));
      heading(tr("ترقيات كل الأبطال"));
      for(const id of ["weapon","skill"]){
        const level=state[id],cost=upgrades.price+upgrades.step*level;
        row((id==="weapon"?tr("تقوية السلاح"):tr("تسريع المهارة"))+"  "+level+"/5",
          (id==="weapon"?tr("ضرر الفردي +٧٪ لكل رتبة"):tr("انتظار المهارة −٦٪ لكل رتبة"))+" · "+forgeScope,
          level===upgrades.most?"✓":cost+" :coin:",level<upgrades.most&&state.coins>=cost?()=>settle(wallet.buy(id,cost)):null);
      }
    }
  };
  function row(name,line,action,click){
    const item=el(main,"article","row"),left=el(item,"div");
    el(left,"strong","",name);rich(el(left,"small"),line);
    if(action){const btn=rich(el(item,"button"),action);btn.type="button";btn.disabled=!click;btn.onclick=click}
    return item;
  }
  function paint(){
    const state=wallet.refresh(),keep=main.scrollTop;
    if(wallet.blocked)say(saved,true);
    const purse=get("balance");purse.replaceChildren();purse.setAttribute("aria-label",tr("رصيدك: ")+state.coins+tr(" ذهب، ")+(state.gems||0)+tr(" من جواهر المتجر"));
    for(const [unit,icon,n] of [["gold",coin,state.coins],["gems",gem,state.gems||0]]){
      const chip=el(purse,"span",unit);chip.innerHTML=icon;const value=el(chip,"b","",n.toLocaleString("en-US"));value.dir="ltr";
      el(chip,"small","",unit==="gold"?tr("ذهب المراحل"):tr("جواهر المتجر"));
    }
    dialog.dataset.tab=tab;dialog.dataset.slot=tab==="style"||tab==="sets"?slot:"";
    get("closet").textContent=tab==="quests"?tr("السوق"):tr("المهام");
    standHero();get("fit").hidden=tab==="quests";bar.hidden=tab!=="style";setBar.hidden=tab!=="sets";main.dataset.slot=tab==="style"||tab==="sets"?slot:"";
    for(const button of rail.children){
      const key=button.dataset.tab;button.setAttribute("aria-pressed",String(key===tab));showCount(button,countFor(key));
      button.setAttribute("aria-label",tabs[key][0]+" · "+countFor(key)+" "+tr("عناصر"));
    }
    rail.querySelector('[data-tab="deals"]').classList.toggle("fresh",deals(state).list.some(d=>!d.sold&&!state.market.own[d.id]&&dealPrice(d)<=state.coins));
    for(const button of bar.children){const key=button.dataset.slot;button.setAttribute("aria-pressed",String(tab==="style"&&slot===key));showCount(button,subCount(key))}
    for(const button of setBar.children){const key=button.dataset.setSlot;button.setAttribute("aria-pressed",String(tab==="sets"&&slot===key));showCount(button,subCount(key))}
    main.replaceChildren();
    if(tab==="quests")stop();
    detail="";tuneMode(false);
    sections[tab]();
    main.scrollTop=keep;requestAnimationFrame(updateScrollCue);
  }
  get("open-market").onclick=()=>{
    dialog.showModal();
    // Fitting room first: it opens on the hero as they look right now.
    slot="suit";open("style");
  };
}
