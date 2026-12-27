// سوق اللعبة / Wahj Market. The shelves only display and request: every price and rule
// lives in wares.js, finery.js and the profile, and all of it is paid with earned rewards.
import {wardrobe,costume} from "./journey.js";
import {available,quests,prices,dailyCoins} from "./progression.js";
import {classes} from "./embers.js";
import {catalog,ranges,worn,wearable,fitOf} from "./finery.js";
import {fitRules,fitSteps,cleanFit,isPlain} from "./seats.js";
import {wares,ware,rarities,sheet,wearOf,fitted,removed,isWorn,deals,dealPrice,stockLimit,rerollLimit,rerollPrice} from "./wares.js";
import {wareIcon,forgeIcon,garmentIcon,styleRarity,glyph,coin,gem} from "./ware-art.js";
import {chestArt,chestKind,rich} from "./chest-art.js";
import {guaranteed} from "./store-service.js";
import {bag,colors,quality,loadout} from "./gear.js";
import {name as pieceName} from "./armory.js";
import {en} from "./locale.js";

const txt=(ar,eng)=>en?eng:ar;
const label=item=>en?item.en:item.ar;
const tabs={
  weapons:["الأسلحة","Weapons","الأسلحة والترقيات","Weapons & Upgrades"],
  relics:["الآثار","Relics","الآثار والقدرات","Relics & Passives"],
  potions:["الجرعات","Potions","الجرعات والمستهلكات","Potions & Consumables"],
  style:["المظهر","Style","الهالات والأزياء","Auras & Cosmetics"],
  deals:["العروض","Deals","عروض اليوم والصناديق","Featured Deals & Chests"]
};
const stats={
  atk:["الهجوم","Attack"],hp:["الصحة","Max HP"],crit:["الضربة الحرجة","Crit","%"],speed:["السرعة","Speed"],
  cd:["انتظار المهارة","Cooldown",txt("\u200eث","s")],aura:["نبضة الهالة","Aura pulse"],guard:["تخفيف الضرر","Damage guard","%"],leech:["شفاء لكل قتل","Heal per kill","%"]
};
const short={atk:["هجوم","Attack"],hp:["صحة","HP"],crit:["حرجة","Crit"],speed:["سرعة","Speed"],haste:["انتظار","Cooldown"],guard:["ضرر","Damage"],leech:["شفاء/قتل","Heal/kill"],aura:["نبضة","Pulse"]};
const ltr=text=>"\u2066"+text+"\u2069";
const gains=item=>Object.entries(item.stats).map(([k,v])=>{
  const down=k==="haste"||k==="guard";
  return ltr((down?"−":"+")+(k==="aura"?v:Math.round(v*100)+"%"))+" "+short[k][en?1:0];
});
const el=(parent,tag,cls="",text="")=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=="")n.textContent=text;parent.append(n);return n};

export function setupMarket(game,redraw){
  const get=id=>document.getElementById(id),dialog=get("market"),wallet=game.account;
  const main=get("shelves"),message=get("receipt"),canvas=get("fitting"),rail=get("market-tabs");
  const calm=()=>globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  let studio,frame=0,last=0,angle=.35,idle=0;
  let tab="style",slot="suit",front=true,previewId=0,detail="",picked=null,prize=null,noteTimer;
  const saved=txt("تعذر الحفظ. لم يتم الخصم.","Save failed. No coins spent.");

  get("market-title").textContent=txt("سوق اللعبة","Wahj Market");
  get("market-free").textContent=txt("مجاني بالكامل · كل شيء يُكسب باللعب","100% free · everything is earned by playing");
  get("market-close").innerHTML='<span aria-hidden="true">✕</span>';
  get("market-close").setAttribute("aria-label",txt("عودة","Back"));
  get("market-close").onclick=()=>dialog.close();
  get("turn-fit").innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" aria-hidden="true"><path d="M4 12c0-3 3.600-5 8-5s8 2 8 5-3.600 5-8 5M12 17l3-3M12 17l3 3"/></svg>';

  for(const [key,names] of Object.entries(tabs)){
    const button=el(rail,"button");button.type="button";button.dataset.tab=key;
    button.innerHTML=glyph(key)+"<span></span>";button.lastChild.textContent=names[en?1:0];
    button.title=names[en?3:2];
    button.onclick=()=>open(key);
  }
  rail.setAttribute("aria-label",txt("أقسام السوق","Market sections"));
  const bar=get("fashion-tabs"),groups={suit:["أزياء","Outfits"],aura:["هالات","Auras"],...ranges};
  bar.setAttribute("aria-label",txt("قسم المظهر","Style category"));
  for(const [key,title] of Object.entries(groups)){
    const button=el(bar,"button","",txt(...title));button.type="button";button.dataset.slot=key;
    button.onclick=()=>{slot=key;front=true;picked=null;previewId=wallet.equipped(game.discipline,game.progress);paint();main.scrollTop=0};
  }
  get("closet").onclick=()=>open(tab==="quests"?"style":"quests");

  // -------------------------------------------- size and angle of a worn piece
  // Looks only, kept per hero and piece. Each tap is saved at once, so leaving never loses it.
  const board=get("bazaar"),tune=get("fit-tune"),tools=get("fit-tools"),rows={};
  let tuning=false;
  tune.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M3 7h9M18 7h3M3 17h3M12 17h9"/><circle cx="15" cy="7" r="2.6"/><circle cx="9" cy="17" r="2.6"/></svg><span></span>';
  tune.querySelector("span").textContent=txt("تخصيص","Customize");
  const fit=()=>fitOf(wallet.state,game.discipline,detail);
  const limits=key=>{const rule=fitRules[slot];return key==="size"?[70,140]:key==="tilt"?rule.tilt:[-rule.turn,rule.turn]};
  for(const [key,ar,eng] of [["size","الحجم","Size"],["tilt","الميل","Tilt"],["turn","الدوران","Rotate"]]){
    const line=el(tools,"div","fit-row");line.dataset.fit=key;el(line,"span","",txt(ar,eng));
    const nudge=sign=>{
      const b=el(line,"button","",sign<0?"−":"+");b.type="button";b.dataset.step=sign;
      b.setAttribute("aria-label",(key==="size"?sign<0?txt("تصغير","Smaller"):txt("تكبير","Bigger"):txt(ar,eng)+(sign<0?" −":" +")));
      b.onclick=()=>{const now=fit();keepFit({...now,[key]:now[key]+sign*fitSteps[key]})};return b;
    };
    const less=nudge(-1),value=el(line,"output");value.dir="ltr";
    rows[key]={less,value,more:nudge(1)};
  }
  const ends=el(tools,"div","fit-done"),original=el(ends,"button","",txt("افتراضي","Default")),done=el(ends,"button","",txt("تم","Done"));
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
    if(!wallet.fit(game.discipline,detail,values&&cleanFit(slot,values))){say(txt("تعذر الحفظ","Could not save"),true);return}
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
    tab=key;front=true;picked=null;prize=null;say("");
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
        if(!document.querySelector("#armory[open],#chests[open]")){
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
  const turnLabel=()=>get("turn-fit").setAttribute("aria-label",front?txt("شاهد الظهر","Back view"):txt("شاهد الأمام","Front view"));
  const title=text=>{get("fit").querySelector("h3").textContent=text};
  function inspect(id){
    detail=id;
    const style=catalog.find(item=>item.id===id);
    for(const card of main.querySelectorAll(".look"))card.classList.toggle("preview",card.dataset.style===id);
    title(classes[game.discipline].name+" · "+(style?label(style):txt("الأصل","Original")));turnLabel();
    stage(undefined,{finishing:{slot,id},portrait:slot==="lens"||slot==="hat"});
    tuneMode(tuning);
  }
  function show(id){
    previewId=id;
    for(const card of main.querySelectorAll(".look"))card.classList.toggle("preview",+card.dataset.id===id);
    const item=id>0?costume(id):wardrobe.find(x=>x.id===id);
    title(classes[game.discipline].name+" · "+(item?(en?(item.en||"Adventure "+id):item.name):txt("الزي الأصلي","Original")));turnLabel();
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
    for(const [key,[ar,eng,unit=""]] of Object.entries(stats)){
      const a=now[key],b=next[key];
      if((key==="guard"||key==="leech")&&!a&&!b)continue;
      const row=el(table,"div",a===b?"":(key==="cd"?b<a:b>a)?"up":"down");
      row.dataset.stat=key;
      row.insertAdjacentHTML("beforeend",glyph(key));
      el(row,"dt","",txt(ar,eng));
      const value=el(row,"dd");value.dir="ltr";
      el(value,"span","",a+unit);
      if(a!==b){el(value,"i","","→");el(value,"b","",b+unit)}
      row.setAttribute("aria-label",txt(ar,eng)+" "+a+unit+(a!==b?txt(" يصبح "," becomes ")+b+unit:""));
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
      say(wallet.blocked?saved:txt("تحقق من رصيدك","Check your balance"),true);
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
  const affordable=cost=>s().coins>=cost?[txt("في متناولك","Affordable"),"afford"]:null;
  function wareCard(grid,item,offer){
    const state=s(),owned=state.market?.own?.[item.id]===true,wear=wearOf(state),on=isWorn(wear,item.id);
    const n=state.market?.stock?.[item.id]||0,potion=item.kind==="potion";
    const cost=offer?dealPrice(offer):item.price,full=potion&&n+(offer?.count||1)>stockLimit;
    const badge=on?[txt("مجهز","Equipped"),"on"]:owned?[txt("مملوك","Owned"),"own"]:offer?.sold?null:full?null:affordable(cost);
    const box=card(grid,{key:item.id,rarity:item.rarity,icon:wareIcon(item.id),name:label(item)+(offer?.count>1?" ×"+offer.count:""),line:item.line[en?1:0],
      chips:gains(item),change:potion?undefined:{wear:on?removed(wear,item.id):fitted(wear,item.id)},badge});
    if(offer&&!offer.sold)el(box,"mark","off",ltr("−"+offer.off+"%"));
    if(potion&&!offer)el(box,"mark","stock",ltr("×"+n));
    const act=el(box,"button","act-buy");act.type="button";
    if(offer?.sold){act.textContent=txt("تم الشراء ✓","Purchased ✓");act.disabled=true}
    else if(owned){
      act.textContent=on?txt("نزع","Remove"):txt("تجهيز","Equip");act.classList.add(on?"off-hand":"equip");act.dataset.equip=item.id;
      act.onclick=()=>trade({type:on?"remove":"equip",id:item.id},item,on?txt("تم النزع","Removed"):txt("تم التجهيز","Equipped"));
    }else{
      if(full){act.textContent=txt("الحد الأقصى ","Full · ")+ltr(stockLimit)}else price(act,cost,offer?item.price*offer.count:0);
      act.disabled=full||state.coins<cost;act.dataset.buy=item.id;
      act.setAttribute("aria-label",txt("شراء ","Buy ")+label(item)+" · "+cost+txt(" ذهب"," gold"));
      act.onclick=()=>trade(offer?{type:"deal",index:deals(state).list.indexOf(offer),id:item.id,quote:cost}:{type:"buy",id:item.id,quote:cost},item,potion?txt("أُضيفت إلى حزامك","Added to your belt"):txt("تم الشراء والتجهيز","Bought and equipped"));
    }
    return box;
  }
  function forgeCards(grid){
    for(const [id,ar,eng,lineAr,lineEn] of [
      ["weapon","تقوية السلاح","Weapon power","ضرر الفردي +٧٪ لكل رتبة","Solo damage +7% per rank"],
      ["skill","تسريع المهارة","Skill speed","انتظار المهارة −٦٪ لكل رتبة","Cooldown −6% per rank"]]){
      const level=s()[id],cost=50+25*level,max=level>=5;
      const box=card(grid,{key:"forge-"+id,rarity:Math.min(3,Math.floor(level*.8)),icon:forgeIcon(id,level),name:txt(ar,eng)+" "+ltr(level+"/5"),line:txt(lineAr,lineEn),
        change:max?null:{[id]:level+1},badge:max?[txt("مكتمل","Max"),"on"]:affordable(cost)});
      box.classList.add("forge");
      const pips=el(box.querySelector(".about"),"span","pips");for(let i=0;i<5;i++)el(pips,"i",i<level?"on":"");
      const act=el(box,"button","act-buy");act.type="button";act.dataset.upgrade=id;
      if(max){act.textContent="✓";act.disabled=true;continue}
      price(act,cost);act.disabled=s().coins<cost;
      act.setAttribute("aria-label",txt("ترقية ","Upgrade ")+txt(ar,eng)+" · "+cost+txt(" ذهب"," gold"));
      act.onclick=()=>settle(wallet.buy(id,cost),()=>{
        const rank=s()[id];picked="forge-"+id;
        say(txt(ar,eng)+" "+ltr(rank+"/5"));fanfare(Math.min(3,Math.floor(rank*.8)),forgeIcon(id,rank),txt(ar,eng),[ltr(rank+"/5")]);
      });
    }
  }
  const gridOf=()=>el(main,"div","wares");
  // Show the picked item, or invite the player with the first thing they do not own yet.
  function focusItem(kind){
    const state=s(),item=ware(picked)?.kind===kind?ware(picked):null,wear=wearOf(state);
    if(picked?.startsWith("forge-")&&kind==="weapon"){
      const id=picked.slice(6);
      compare(s()[id]<5?{[id]:s()[id]+1}:null);title(id==="weapon"?txt("تقوية السلاح","Weapon power"):txt("تسريع المهارة","Skill speed"));return stage(wear);
    }
    const target=item??wares.find(w=>w.kind===kind&&!state.market?.own?.[w.id]&&!isWorn(wear,w.id));
    const next=target&&!isWorn(wear,target.id)?fitted(wear,target.id):wear;
    compare({wear:next});stage(next);title(target?label(target):classes[game.discipline].name);
    if(target)main.querySelector('.ware[data-ware="'+target.id+'"]')?.classList.add("picked");
  }

  // --------------------------------------------------------------- sections
  const sections={
    weapons(){
      heading(tabs.weapons[en?3:2],txt("تعمل مع كل الأبطال في اللعب الفردي","Works with every hero in solo play"));
      forgeCards(gridOf());
      const grid=gridOf();for(const item of wares)if(item.kind==="weapon")wareCard(grid,item);
      row(txt("عتاد البطل","Hero gear"),txt("قطع الجولات والصناديق لكل بطل","Pieces from rounds and chests, per hero"),txt("العتاد","Gear"),()=>{dialog.close();game.openKit(game.discipline)});
      focusItem("weapon");
    },
    relics(){
      const wear=wearOf(s());
      heading(tabs.relics[en?3:2],txt("خانتان · المجهز ","Two slots · equipped ")+ltr(wear.relics.filter(Boolean).length+"/2"));
      const grid=gridOf();for(const item of wares)if(item.kind==="relic")wareCard(grid,item);
      focusItem("relic");
    },
    potions(){
      heading(tabs.potions[en?3:2],txt("اضغطها من الحزام أثناء القتال الفردي · المفاتيح ١–٥","Tap them on your belt in solo combat · keys 1–5"));
      const grid=gridOf();for(const item of wares)if(item.kind==="potion")wareCard(grid,item);
      compare();stage(wearOf(s()));title(classes[game.discipline].name);
    },
    deals(){
      const today=deals(s()),hours=Math.max(1,Math.ceil((new Date().setHours(24,0,0,0)-Date.now())/36e5));
      heading(txt("عروض اليوم","Today's deals"),txt("تتجدد خلال ","New in ")+ltr(hours)+txt(" س","h"));
      const grid=gridOf();grid.classList.add("deals");
      for(const offer of today.list)wareCard(grid,ware(offer.id),offer);
      const left=rerollLimit-today.roll,again=el(main,"button","reroll");again.type="button";again.id="reroll-deals";
      again.append(txt("بدّل العروض ","Refresh deals ")+ltr(left+"/"+rerollLimit)+" · ");
      again.insertAdjacentHTML("beforeend",coin);el(again,"b","",String(rerollPrice));
      again.disabled=!left||s().coins<rerollPrice;
      again.onclick=()=>settle(wallet.market({type:"reroll",quote:rerollPrice}),()=>{picked=null;say(txt("عروض جديدة","Fresh deals"));game.tone?.(.2,380,1100,"triangle",.07)});

      const job=game.discipline,hold=bag(s(),job);
      heading(txt("صناديق مضمونة الرتبة","Guaranteed-rank chests"),txt("قطعة عتاد لـ","One gear piece for ")+classes[job].name+" · "+ltr(hold.items.length+"/120"));
      if(prize){
        const line=row(pieceName(prize),txt("أُضيف إلى عتاد ","Added to gear · ")+classes[job].name,hold.wear.includes(prize.id)?txt("مجهز","Equipped"):txt("تجهيز","Equip"),
          hold.wear.includes(prize.id)?null:()=>settle(wallet.gear(job,{type:"equip",id:prize.id}),()=>say(txt("تم التجهيز","Equipped"))));
        line.classList.add("won");line.style.setProperty("--rare",colors[prize.rank]);
      }
      const chests=gridOf();chests.classList.add("chests");
      const ranks=en?["Common","Rare","Epic","Unique","Legendary","Mythic"]:quality;
      guaranteed.forEach((p,i)=>{
        const rarity=Math.min(3,2+(i>0)),icon=chestArt(chestKind(p.rank)),name=txt("صندوق "+ranks[p.rank],ranks[p.rank]+" chest");
        const box=card(chests,{key:"chest-"+p.productId,rarity,icon,name,line:txt("الرتبة مضمونة · الخانة عشوائية","Rank guaranteed · random slot"),badge:affordable(p.price)});
        box.style.setProperty("--rare",colors[p.rank]);box.querySelector(".rarity").textContent=ranks[p.rank];
        const act=el(box,"button","act-buy");act.type="button";act.dataset.chest=p.productId;price(act,p.price);
        act.disabled=s().coins<p.price||hold.items.length>=120;
        act.setAttribute("aria-label",txt("فتح ","Open ")+name+" · "+p.price+txt(" ذهب"," gold"));
        act.onclick=()=>settle(wallet.openChests(job,{productId:p.productId,count:1,useKey:false}),()=>{
          prize=bag(s(),job).items.at(-1);say(pieceName(prize));fanfare(3,icon,pieceName(prize));
        });
      });
      row(txt("كل الصناديق والمفاتيح","All chests and keys"),txt("صناديقك المحفوظة وضمان الندرة","Your saved boxes and pity counters"),txt("فتح","Open"),()=>game.showBoxes(job));
      const first=today.list.find(d=>!d.sold&&ware(d.id).kind!=="potion"&&!s().market.own[d.id]);
      const wear=wearOf(s()),next=ware(picked)&&ware(picked).kind!=="potion"&&!isWorn(wear,picked)?fitted(wear,picked):first&&!picked?fitted(wear,first.id):wear;
      compare({wear:next});stage(next);title(first&&!picked?label(ware(first.id)):ware(picked)?label(ware(picked)):classes[job].name);
    },
    style(){
      const job=game.discipline,legacy=game.progress,state=s();
      get("fit-stats").hidden=true;
      if(slot==="aura"){
        heading(txt("هالات قتالية","Combat auras"),txt("تظهر حول بطلك وتنبض على الخصوم القريبين","Surrounds your hero and pulses at nearby foes"));
        const grid=gridOf();for(const item of wares)if(item.kind==="aura")wareCard(grid,item);
        return focusItem("aura");
      }
      const rarity=item=>item.coins?styleRarity(item.coins):0;
      const face=(box,item,act)=>{
        box.style.setProperty("--rare",rarities[rarity(item)].color);
        const preview=el(box,"button","try-on");preview.type="button";
        preview.insertAdjacentHTML("beforeend",garmentIcon(slot,item,rarity(item)));
        const words=el(preview,"span");el(words,"strong","",item.title);
        el(words,"small","",label(rarities[rarity(item)])+" · "+txt("معاينة","Preview"));
        preview.onclick=act;
      };
      if(slot!=="suit"){
        const now=worn(state,job,slot);
        for(const item of [{id:"",ar:"الأصل",en:"Original",coins:0,base:"#4b5666",trim:"#d6e3df"},...catalog.filter(x=>x.slot===slot)]){
          const active=now===item.id,owned=!item.id||state.unlockStyle?.[item.id]===true;
          const box=el(main,"article","look"+(active?" worn":"")+(!owned&&state.coins>=item.coins?" afford":""));box.dataset.style=item.id;
          face(box,{...item,title:label(item)},()=>inspect(item.id));
          const buy=el(box,"button");buy.type="button";buy.dataset.styleBuy=item.id;
          buy.disabled=active||(!owned&&state.coins<item.coins);
          if(active||owned)buy.textContent=active?txt("مجهز","Equipped"):txt("تجهيز","Equip");
          else{price(buy,item.coins);buy.setAttribute("aria-label",txt("شراء ","Buy ")+label(item)+" · "+item.coins+txt(" ذهب"," gold"))}
          buy.onclick=()=>settle(wallet.customize(job,slot,item.id,item.coins),()=>{
            say(txt("تم التجهيز · متاح لكل الشخصيات","Equipped · unlocked for all heroes"));
            if(!owned)fanfare(rarity(item),garmentIcon(slot,item,rarity(item)),label(item));
          });
        }
        row(txt("للمظهر فقط","Cosmetic only"),txt("اشترِ مرة واحدة ونسّق كل شخصية على حدة. اختر الأصل لإزالة القطعة.","Buy once, mix separately per hero. Select Original to remove."));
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
          if(owned)btn.textContent=active?txt("مجهز","Equipped"):txt("تجهيز","Equip");
          else{
            price(btn,cost);if(unit==="gems"){btn.classList.add("gem");btn.querySelector("svg").outerHTML=gem}
            btn.setAttribute("aria-label",txt("شراء ","Buy ")+name+" · "+cost+(unit==="gems"?txt(" جوهرة"," gems"):txt(" ذهب"," gold")));
          }
          btn.disabled=active||(!owned&&state[unit]<cost);
          btn.onclick=()=>{
            const ok=wallet.wear(job,id,legacy.unlocked,cost,unit==="free"?null:unit);
            if(ok)previewId=id;
            settle(ok,()=>{say(txt("تم تجهيز الزي","Equipped"));if(!owned)fanfare(rarity(item),garmentIcon("suit",item,rarity(item)),name)});
          };
        }
      }
      if(!state.welcome){
        const gift=row(txt("هدية الأزياء","Wardrobe gift"),txt("٥٠٠ من جواهر المتجر لمرة واحدة","500 Shop Gems, once"),txt("استلام","Claim"),()=>{
          const ok=wallet.welcome();say(ok?ltr("+500 :gem:"):saved,!ok);paint();
        });
        gift.classList.add("gift");gift.querySelector("button").id="claim-gems";
        main.prepend(gift);
      }
      row(txt("فتح دائم لكل الفئات","Permanent for all classes"),txt("تُكسب الجواهر من المهام واللعب فقط. اضغط اسم الزي للمعاينة.","Gems come only from quests and play. Tap a name to preview."));
      show(previewId);
    },
    quests(){
      const state=s();
      heading(txt("المهام والأبطال","Quests & heroes"));
      row(txt("هدية اليوم","Login rewards"),dailyCoins.join(" · ")+" :coin:",txt("الهدايا","Gifts"),()=>{dialog.close();get("open-gifts").click()});
      for(const [key,[goal,coins]] of Object.entries(quests)){
        const progress=state.daily[key]||0;
        const title={kill:txt("اهزم ٨ وحوش","Defeat 8 monsters"),skill:txt("استخدم مهارتك ٣ مرات","Use your skill 3 times"),boss:txt("اهزم زعيمًا","Defeat a boss")}[key];
        const line=row(title,progress+"/"+goal+"   ·   "+(progress>=goal?"✓ ":"+")+coins+" :coin:");
        const meter=el(line.firstChild,"progress");meter.max=goal;meter.value=Math.min(goal,progress);meter.setAttribute("aria-label",title);
      }
      row(txt("طور القصّة","Story Mode"),txt("أول إتمام لكل فصل • ٤٠ عملة و٢٥ جوهرة","First clear per chapter • 40 coins and 25 gems"));
      row(txt("أعلى طابق","Best floor"),state.peak+"/30  ·  "+txt("١٥ عملة لكل زعيم برج، ٥ في المغامرة","15 coins per tower boss, 5 in adventure"));
      row(txt("أكمل مهام اليوم","Complete today’s quests"),(state.daily.bonus?"✓ ":"")+"20 :gem:");
      for(const [id,ar,eng] of [
        ["roots","الفصل ٤","Chapter 4"],["tide","الطابق ٥","Floor 5"],["mirror","غابة المرايا","Mirror forest"],
        ["tayf","مدينة الرماد","Ash city"],["wameed","٤ ذكريات","Four memories"],["madar","الطابق ٣٠","Floor 30"]])
        row(classes[id].name,txt(ar,eng),available(game,id)?"✓":"🔒");
      const buy=(id,cost)=>()=>settle(wallet.buy(id,cost),()=>{say(txt("تم الشراء","Purchased"));game.tone?.(.3,440,1320,"triangle",.09)});
      for(const [id,rule] of [["archer",txt("٧ أيام متتالية أو بالعملات","7 consecutive days or coins")],["dragon",txt("أكمل الجولة ١٠","Clear round 10")],["shadow",txt("أكمل الجولة ١٥ أو بالعملات","Clear round 15 or coins")]]){
        const cost=prices[id],owned=available(game,id);
        row(classes[id].name,rule,owned?"✓":cost?cost+" :coin:":"🔒",!owned&&cost&&state.coins>=cost?buy(id,cost):null);
      }
      for(const id of ["weapon","skill"]){
        const level=state[id],cost=50+25*level;
        row((id==="weapon"?txt("تقوية السلاح","Weapon power"):txt("تسريع المهارة","Skill speed"))+"  "+level+"/5",
          id==="weapon"?txt("ضرر الفردي +٧٪ لكل رتبة","Solo damage +7% per rank"):txt("انتظار المهارة −٦٪ لكل رتبة","Cooldown −6% per rank"),
          level===5?"✓":cost+" :coin:",level<5&&state.coins>=cost?buy(id,cost):null);
      }
      row(txt("اللعب دون اتصال","Offline play"),txt("المكافآت من اللعب فقط. لا توجد مشتريات بمال حقيقي.","Earn rewards through play. There are no real-money purchases."));
      row(txt("الخصوصية","Privacy"),txt("نسخة أندرويد تحفظ تقدّمك على الجهاز. حذف بيانات التطبيق يمسح الحفظ. لا تُجمع بيانات أو تُرسل لخادم في هذه النسخة.","The Android build stores progress locally. Clearing app data erases it. No data is collected or sent to a server in this build."));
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
    const purse=get("balance");purse.replaceChildren();purse.setAttribute("aria-label",txt("رصيدك: ","Balance: ")+state.coins+txt(" ذهب، "," gold, ")+(state.gems||0)+txt(" من جواهر المتجر"," Shop Gems"));
    for(const [unit,icon,n] of [["gold",coin,state.coins],["gems",gem,state.gems||0]]){
      const chip=el(purse,"span",unit);chip.innerHTML=icon;const value=el(chip,"b","",n.toLocaleString("en-US"));value.dir="ltr";
      el(chip,"small","",unit==="gold"?txt("ذهب المراحل","Stage gold"):txt("جواهر المتجر","Shop Gems"));
    }
    dialog.dataset.tab=tab;dialog.dataset.slot=tab==="style"?slot:"";
    get("closet").textContent=tab==="quests"?txt("السوق","Market"):txt("المهام","Quests");
    get("fit").hidden=tab==="quests";bar.hidden=tab!=="style";main.dataset.slot=tab==="style"?slot:"";
    for(const button of rail.children)button.setAttribute("aria-pressed",String(button.dataset.tab===tab));
    rail.querySelector('[data-tab="deals"]').classList.toggle("fresh",deals(state).list.some(d=>!d.sold&&!state.market.own[d.id]&&dealPrice(d)<=state.coins));
    for(const button of bar.children)button.setAttribute("aria-pressed",String(slot===button.dataset.slot));
    main.replaceChildren();
    if(tab==="quests")stop();
    detail="";tuneMode(false);
    sections[tab]();
    main.scrollTop=keep;
  }
  get("open-market").onclick=()=>{
    dialog.showModal();
    // Fitting room first: it opens on the hero as they look right now.
    slot="suit";open("style");
  };
}
