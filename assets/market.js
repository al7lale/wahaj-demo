import {wardrobe,costume} from "./journey.js";
import {available,quests,prices,dailyCoins} from "./progression.js";
import {classes} from "./embers.js";
import {catalog,ranges,worn} from "./finery.js";

import {en} from "./locale.js";
const txt=(ar,eng)=>en?eng:ar;
export function setupMarket(game,redraw){
  const get=id=>document.getElementById(id),dialog=get("market"),wallet=game.account;
  const main=get("shelves"),message=get("receipt");
  get("tower").textContent=txt("♜ برج الزعماء","♜ Boss tower");
  get("open-market").textContent=txt("◈ المتجر والمهام","◈ Shop & quests");
  const tab=get("closet");
  let closet=true,previewId=0,front=true,slot="suit";
  const groups={suit:["أزياء","Outfits"],...ranges};
  const bar=document.createElement("nav");
  bar.id="fashion-tabs";bar.setAttribute("aria-label",txt("قسم المظهر","Style category"));
  get("bazaar").before(bar);
  for(const [key,title] of Object.entries(groups)){
    const button=document.createElement("button");
    button.type="button";button.textContent=txt(...title);button.dataset.slot=key;
    button.onclick=()=>{
      slot=key;message.textContent="";front=true;
      previewId=wallet.equipped(game.discipline,game.progress);paint();main.scrollTop=0;
    };
    bar.append(button);
  }
  let detail;
  function inspect(id){
    detail=id;
    const style=catalog.find(item=>item.id===id);
    for(const card of main.querySelectorAll(".look"))card.classList.toggle("preview",card.dataset.style===id);
    const canvas=get("fitting");
    canvas.finishing={slot,id};
    get("fit").querySelector("h3").textContent=classes[game.discipline].name+" · "+(style?(en?style.en:style.ar):txt("الأصل","Original"));
    get("turn-fit").textContent=front?txt("شاهد الظهر","Back view"):txt("شاهد الأمام","Front view");
    game.previewOutfit(canvas,game.discipline,wallet.equipped(game.discipline,game.progress),front,slot==="lens");
  }
  function show(id){
    get("fitting").finishing=null;
    previewId=id;
    for(const card of main.querySelectorAll(".look"))card.classList.toggle("preview",+card.dataset.id===id);
    const item=id>0?costume(id):wardrobe.find(x=>x.id===id);
    get("fit").querySelector("h3").textContent=classes[game.discipline].name+" · "+(item?(en?(item.en||"Adventure "+id):item.name):txt("الزي الأصلي","Original"));
    get("turn-fit").textContent=front?txt("شاهد الظهر","Back view"):txt("شاهد الأمام","Front view");
    game.previewOutfit(get("fitting"),game.discipline,id,front);
  }
  get("turn-fit").onclick=()=>{front=!front;slot==="suit"?show(previewId):inspect(detail)};
  tab.onclick=()=>{closet=!closet;message.textContent="";paint();main.scrollTop=0};
  get("market-close").onclick=()=>dialog.close();
  get("market-close").textContent=txt("عودة","Back");
  function row(name,detail,action,click){
    const item=document.createElement("article"),left=document.createElement("div");
    const label=document.createElement("strong"),line=document.createElement("small");
    label.textContent=name;line.textContent=detail;left.append(label,line);item.append(left);
    if(action){
      const btn=document.createElement("button");btn.type="button";btn.textContent=action;btn.disabled=!click;
      btn.onclick=click;item.append(btn);
    }
    main.append(item);return item;
  }
  function paint(){
    const s=wallet.refresh();
    const saved=txt("تعذر الحفظ. لم يتم الخصم.","Save failed. No coins spent.");
    if(wallet.blocked)message.textContent=saved;
    get("balance").textContent=txt("عملات المراحل / الجواهر","Coins / Gems")+"  \u2066◈ "+s.coins+"   |   ◆ "+(s.gems||0)+"\u2069";
    get("fit").hidden=!closet;tab.textContent=closet?txt("مهام وترقيات","Quests & upgrades"):txt("الأزياء","Outfits");
    main.replaceChildren();
    bar.hidden=!closet;main.dataset.slot=slot;
    for(const button of bar.children)button.setAttribute("aria-pressed",String(slot===button.dataset.slot));

    if(closet){
      const job=game.discipline,legacy=game.progress;
      if(slot!=="suit"){
        const current=worn(s,job,slot);
        for(const item of [{id:"",ar:"الأصل",en:"Original",coins:0,base:"#4b5666",trim:"#d6e3df"},...catalog.filter(x=>x.slot===slot)]){
          const active=current===item.id,owned=!item.id||s.unlockStyle?.[item.id]===true;
          const card=document.createElement("article");
          card.className="look"+(active?" worn":"");card.dataset.style=item.id;
          card.style.setProperty("--cloth",item.base);card.style.setProperty("--trim",item.trim);
          const preview=document.createElement("button"),hint=document.createElement("small");
          preview.className="try-on";preview.textContent=txt(item.ar,item.en);hint.textContent=txt("معاينة","Preview");
          preview.append(hint);preview.onclick=()=>inspect(item.id);
          const buy=document.createElement("button");buy.dataset.styleBuy=item.id;
          buy.disabled=active||(!owned&&s.coins<item.coins);
          buy.textContent=active?txt("مجهز","Equipped"):owned?txt("تجهيز","Equip"):txt("شراء ","Buy ")+item.coins+" ◈";
          buy.onclick=()=>{
            const ok=wallet.customize(job,slot,item.id,item.coins);
            message.textContent=ok?txt("تم التجهيز · متاح لكل الشخصيات","Equipped · unlocked for all heroes"):saved;
            redraw();paint();
          };
          card.append(preview,buy);main.append(card);
        }
        row(txt("للمظهر فقط","Cosmetic only"),txt("اشترِ مرة واحدة ونسّق كل شخصية على حدة. اختر الأصل لإزالة القطعة.","Buy once, mix separately per hero. Select Original to remove."));
        inspect(current);
        return;
      }
      const current=wallet.equipped(job,legacy);
      const list=[{id:0,name:"الزي الأصلي",en:"Original",color:"#997a4c",trim:"#fbde9f"},...wardrobe];
      if(current>0)list.splice(1,0,{...costume(current),id:current,en:"Adventure "+current});
      for(const item of list){
        const {id,color,trim}=item,owned=id>=0||s.owned?.[id],active=current===id;
        const card=document.createElement("article");
        card.dataset.id=id;
        card.className="look"+(active?" worn":"");
        card.style.setProperty("--cloth",color);card.style.setProperty("--trim",trim);
        const preview=document.createElement("button");
        preview.className="try-on";
        preview.textContent=en?item.en:item.name;
        const hint=document.createElement("small");
        hint.textContent=txt("معاينة","Preview");
        preview.append(hint);preview.onclick=()=>show(id);card.append(preview);
        for(const unit of owned?["free"]:item.gems?["coins","gems"]:["coins"]){
          const cost=item[unit]||0,btn=document.createElement("button");
          if(unit!=="gems"||owned)btn.dataset.wear=id;
          if(unit==="gems")btn.className="gem";
          btn.textContent=active?txt("مجهز","Equipped"):owned?txt("تجهيز","Equip"):cost+(unit==="coins"?" ◈":" ◆");
          btn.disabled=active||(!owned&&s[unit]<cost);
          btn.onclick=()=>{
            const ok=wallet.wear(job,id,legacy.unlocked,cost,unit);
            message.textContent=ok?txt("تم تجهيز الزي","Equipped"):saved;
            if(ok)previewId=id;
            redraw();paint();
          };
          card.append(btn);
        }
        main.append(card);
      }
      if(!s.welcome)row(txt("هدية الأزياء","Wardrobe gift"),txt("٥٠٠ جوهرة لمرة واحدة","500 gems once"),txt("استلام","Claim"),()=>{
        message.textContent=wallet.welcome()?"+500 ◆":saved;
        paint();
      }).querySelector("button").id="claim-gems";
      row(txt("فتح دائم لكل الفئات","Permanent for all classes"),txt("◈ عملات المراحل · ◆ جواهر. اضغط اسم الزي للمعاينة.","◈ Stage coins · ◆ Gems. Tap a name to preview."));
      show(previewId);
      return;
    }
    row(txt("هدية اليوم","Login rewards"),dailyCoins.join(" · ")+" ◈",txt("الهدايا","Gifts"),()=>{dialog.close();get("open-gifts").click()});
    for(const [key,[goal,coins]] of Object.entries(quests)){
      const progress=s.daily[key]||0;
      const title={kill:txt("اهزم ٨ وحوش","Defeat 8 monsters"),skill:txt("استخدم مهارتك ٣ مرات","Use your skill 3 times"),boss:txt("اهزم زعيمًا","Defeat a boss")}[key];
      row(title,progress+"/"+goal+"   ·   "+(progress>=goal?"✓ ":"+")+coins+" ◈");
    }
    row(txt("شظايا الفجر","Dawn shards"),txt("أول إتمام لكل فصل • ٤٠ عملة و٢٥ جوهرة","First clear per chapter • 40 coins and 25 gems"));
    row(txt("أعلى طابق","Best floor"),s.peak+"/30  ·  "+txt("١٥ عملة لكل زعيم برج، ٥ في المغامرة","15 coins per tower boss, 5 in adventure"));
    row(txt("أكمل مهام اليوم","Complete today’s quests"),(s.daily.bonus?"✓ ":"")+"20 ◆");
    for(const [id,ar,eng] of [
      ["roots","خاتمة شظايا الفجر","Dawn ending"],["tide","الطابق ٥","Floor 5"],["mirror","تحدّي المرآة","Mirror duel"],
      ["tayf","مدينة الرماد","Ash city"],
      ["wameed","ذكريات الفجر الأربع","Four memories"],["madar","الطابق ٣٠","Floor 30"]]){
      row(classes[id].name,txt(ar,eng),available(game,id)?"✓":"🔒");
    }
    const buy=(id,cost)=>()=>{
      const ok=wallet.buy(id,cost);
      message.textContent=ok?txt("تم الشراء","Purchased"):wallet.blocked?saved:txt("تحقق من رصيدك","Check your balance");
      redraw();paint();
    };
    for(const [id,rule] of [["archer",txt("٧ أيام متتالية أو بالعملات","7 consecutive days or coins")],["dragon",txt("أكمل الجولة ١٠","Clear round 10")],["shadow",txt("أكمل الجولة ١٥ أو بالعملات","Clear round 15 or coins")]]){
      const cost=prices[id],owned=available(game,id);
      row(classes[id].name,rule,owned?"✓":cost?cost+" ◈":"🔒",!owned&&cost&&s.coins>=cost?buy(id,cost):null);
    }
    for(const id of ["weapon","skill"]){
      const level=s[id],price=50+25*level;
      row((id==="weapon"?txt("تقوية السلاح","Weapon power"):txt("تسريع المهارة","Skill speed"))+"  "+level+"/5",
        id==="weapon"?txt("ضرر الفردي +٧٪ لكل رتبة","Solo damage +7% per rank"):txt("انتظار المهارة −٦٪ لكل رتبة","Cooldown −6% per rank"),
        level===5?"✓":price+" ◈",level<5&&s.coins>=price?buy(id,price):null);
    }
    row(txt("اللعب دون اتصال","Offline play"),txt("المكافآت من اللعب فقط. المشتريات الحقيقية غير متاحة.","Earn rewards through play. Real-money purchases are off."));
    row(txt("الخصوصية","Privacy"),txt("نسخة أندرويد تحفظ تقدّمك وآخر مسار حركة لتحدّي المرآة على الجهاز. حذف بيانات التطبيق يمسح الحفظ. لا تُجمع بيانات أو تُرسل لخادم في هذه النسخة.","The Android build stores progress and your last echo path locally. Clearing app data erases it. No data is collected or sent to a server in this build."));
  }
  get("open-market").onclick=()=>{closet=true;front=true;slot="suit";wallet.refresh();previewId=wallet.equipped(game.discipline,game.progress);message.textContent="";dialog.showModal();paint();main.scrollTop=0};
}

