import {sigil} from "./sigils.js";
import {dressActions} from "./action-hud.js";
import {secondSkills} from "./second.js";
import {seal,seals} from "./marks.js";
import {available,dailyCoins} from "./progression.js";
import {setupMarket} from "./market.js";
import {sheet} from "./wares.js";
import {en,tr} from "./locale.js";
import {boost,dressCard,chip} from "./boost-art.js";
import {rich} from "./chest-art.js";
import {closeSheets,dressMenu,resumeCard,tile,bindHome,unlockPlan,visitTask} from "./menu.js";
import {bindUnlock,tokenBar} from "./unlock-card.js";
import {tokenArt} from "./chest-art.js";
import {bindPickers,heroButton} from "./picker.js";
import {heroFace} from "./portraits.js";
import { classes, tree, price, buy, saveProgress } from "./embers.js";
import { dayNumber, claimGift, settleGift, giftOwed, daily, costume, icon } from "./journey.js";
const get = (id) => document.getElementById(id);
// Picture, number and two words for each branch of the ember tree.
const gains={heart:["health","+8%",tr("صحة البطل")],edge:["attack","+7%",tr("قوة الضربات")],bond:["allyhp","+15%",tr("صحة الحلفاء")],
  forge:["forge","+1",tr("سلاح أسطوري أقوى")],echo:["cooldown","−8%",tr("انتظار المهارة","branch")]};
export function setupLobby(game, ult, preferences, applyQuality, chime) {
  const state = game.progress;
  for(const row of document.querySelectorAll("#stats [data-pic]"))row.insertAdjacentHTML("afterbegin",boost(row.dataset.pic));
  dressMenu();
  for(const button of document.querySelectorAll(".pause-main [data-icon]")){
    const name=document.createElement("span");name.textContent=button.textContent.trim();
    button.innerHTML='<i aria-hidden="true">'+boost(button.dataset.icon)+"</i>";button.append(name);
  }
  const remember = () => {
    try {
      localStorage.setItem("wahaj-ii-options", JSON.stringify(preferences));
    } catch {}
  };
  const picks=get("practice-picks"),practice=get("practice-class");
  // Practice is for heroes the player owns. A closed hero is met in a fight, as an ally or once it is won.
  function practiceWith(key){
    if(!available(game,key))return;
    practice.value=key;
    practice.dispatchEvent(new Event("change"));
  }
  const extra=document.createElement("button"),infoPanel=document.createElement("dialog");
  extra.type="button";extra.id="second-name";extra.setAttribute("aria-haspopup","dialog");
  get("skill-name").after(extra);
  infoPanel.id="skill-info";
  document.body.append(infoPanel);
  extra.onclick=()=>{
    const key=shown,art=secondSkills[key],choice=classes[key];
    infoPanel.replaceChildren();
    const wait=n=>" · "+Number(n.toFixed(2))+tr(" ث"),mastery=game.account.mastery(key).rank,trim=1-.03*mastery;
    for(const [tag,text,slot] of [
      ["h3",choice.name],["strong",choice.skill+wait(sheet(game.account.state,key,{levels:state.levels,mastery}).cd),0],["p",choice.line],
      ["strong",(en?art.en:art.ar)+wait(art.cd*trim),1],["p",en?art.hintEn:art.hintAr],
      ["strong",seals[key][en?1:0],2],["p",tr(ult(choice.ult).line)],
      ["strong",tr("هجوم"),"attack"],["strong",tr("تفادي"),"dodge"],
      ["button",tr("تم","got-it")]
    ]){
      const row=document.createElement(tag);row.textContent=text;
      if(tag==="strong")row.insertAdjacentHTML("afterbegin",sigil(key,slot));
      if(tag==="button")row.onclick=()=>infoPanel.close();
      infoPanel.append(row);
    }
    infoPanel.showModal();
    infoPanel.scrollTop=0;
  };
  const showLock=bindUnlock(game,{plan:key=>unlockPlan(game,key),classes,sigil,face:heroFace,
    changed:()=>{redraw();chime();game.paintPicks?.()},
    go:(key,plan)=>visitTask(game,key,plan),
    // An open hero window takes the new hero at once. From anywhere else a solo fight with it is one tap away.
    play:key=>{
      if(game.onBought?.(key))return;
      closeSheets();if(game.mode!=="title")get("home").click();
      game.pickHero({mode:"start",lead:key,start:job=>game.startSolo(job)});
    }});
  game.showLock=showLock;
  // The hero whose skills the picker shows. Looking at one changes nothing outside that window.
  let shown="warrior";
  game.showHero = (key) => {
    const choice = classes[key];
    shown = key;
    get("hero-now").replaceChildren(heroFace(key));
    get("hero-title").textContent = choice.name;
    get("skill-name").textContent = choice.skill;
    get("skill-symbol").innerHTML=sigil(key,0);
    extra.innerHTML=sigil(key,1);
    extra.append((en?secondSkills[key].en:secondSkills[key].ar)+" ⓘ");
    seal(get("ult-symbol"),key);
    get("ult-name").textContent=seals[key][en?1:0];
    get("class-line").textContent = choice.line;
  };
  const wear = (key) => { game.discipline = key; dressActions(key); showPoints(); };
  // The hero of the home screen, kept on the device. Called when a fight begins, never while choosing.
  game.chooseHero = (key) => {
    if(!available(game,key))return;
    wear(key);
    preferences.job = key;
    remember();
  };
  // A hero on loan to a room or to the shop. Nothing is kept until the fight begins.
  game.lendHero = (key) => { if(available(game,key))wear(key) };
  game.returnHero = () => { if(game.discipline!==preferences.job&&available(game,preferences.job))wear(preferences.job) };
  for (const [key, info] of Object.entries(classes)) {
    const card = document.createElement("button");
    card.type = "button";
    card.dataset.key = key;
    card.innerHTML = '<span class="portrait" aria-hidden="true"></span>' + info.name;
    const idx = Object.keys(classes).indexOf(key);
    card.firstChild.style.backgroundPosition = (idx % 3) * 50 + "% " + (idx < 3 ? 0 : 100) + "%";
    if(idx>=6)card.className="earned-class";
    const tile=document.createElement("button");
    tile.type="button";tile.dataset.job=key;tile.title=info.name;
    tile.setAttribute("aria-label",info.name);
    const slot=["archer","dragon","shadow","gunner","roots","tide","mirror","tayf","wameed","madar"].indexOf(key);
    tile.classList.toggle("starter",idx<6);
    tile.style.backgroundPosition=idx<6?card.firstChild.style.backgroundPosition:(slot%5)*25+"% "+Math.floor(slot/5)*100+"%";
    if(idx>=6)card.firstChild.style.backgroundPosition=tile.style.backgroundPosition;
    const legend=["lancer","shadow","watar"].indexOf(key);
    if(legend>=0)for(const el of [card.firstChild,tile]){
      el.style.backgroundImage='url(./assets/legends.webp)';
      el.style.backgroundSize="300% 100%";
      el.style.backgroundPosition=legend*50+"% center";
    }
    if(key==="falcon")for(const el of [card.firstChild,tile]){
      el.style.backgroundImage='url(./assets/falcon.webp)';el.style.backgroundPosition="center";el.style.backgroundSize="cover";
    }
    tile.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="'+info.icon+'" stroke="'+info.color+'" stroke-width="2" fill="none"/></svg>';
    tile.onclick=()=>practiceWith(key);picks.append(tile);
    practice.add(new Option(info.name,key));
    card.onclick=()=>{
      game.account.refresh();
      if(available(game,key))game.onPick(key);
      else{
        showLock(key);
      }
      chime();
    };
    get("classes").append(card);
  }
  game.chooseHero(Object.hasOwn(classes, preferences.job) && available(game,preferences.job) ? preferences.job : "warrior");
  bindHome(game,classes);
  function gifts() {
    // Embers from a gift whose second write was refused are paid as soon as the device saves again.
    settleGift(state,game.account,saveProgress);
    const prize = daily(state);
    const star=get("open-gifts");
    star.classList.toggle("unclaimed",!prize.claimed);
    get("open-modes").classList.toggle("unclaimed",!prize.claimed);
    tile("open-gifts",tr("اليوم ")+(prize.slot+1)+(prize.claimed?" ✓":""));
    get("streak").textContent = en ? "Day "+prize.streak+" · Missed a day? No problem!" : "اليوم " + prize.streak + " · فاتك يوم؟ عادي!";
    get("days").replaceChildren();
    [1, 1, 2, 1, 2, 2, 4].forEach((amount, i) => {
      const cell = document.createElement("div");
      // The seventh day also pays gems, so it shows the gem instead of the ember.
      const got = i < prize.slot || (i === prize.slot && prize.claimed);
      cell.innerHTML = boost(got ? "done" : i === 6 ? "gems" : "ember") + "<b></b><small></small>";
      cell.children[1].textContent = got ? "✓" : "+" + amount;
      cell.children[2].textContent = i + 1;
      if (got) cell.className = "got";
      if (i === prize.slot) cell.className = "today";
      get("days").append(cell);
    });
    get("claim").disabled = prize.claimed;
    // rich() skips a label it has already drawn, so nothing else may write into this button.
    const label = en ? (prize.claimed?"Claimed today · Balance "+state.points:"Claim "+prize.amount+(prize.amount===1?" ember":" embers")) : prize.claimed
      ? "استلمت هدية اليوم · رصيدك " + state.points
      : "استلم " + prize.amount + " من الجمر";
    rich(get("claim"),label+(prize.claimed||giftOwed(state,game.account)?"":" + "+dailyCoins[prize.slot]+" :coin:"+(prize.slot===6?" + 50 :gem:":"")));
    get("next-suit").textContent = en ? "Defeat the round "+(state.unlocked*3+3)+" boss to unlock "+tr(costume(state.unlocked+1).name) :
      "اهزم زعيم الجولة " + (state.unlocked * 3 + 3) + " لفتح " + costume(state.unlocked + 1).name;
    get("suits").replaceChildren();
    for (let i = 0; i <= state.unlocked; i++) {
      const info = costume(i),
        button = document.createElement("button");
      button.type = "button";
      button.textContent = tr(info.name);
      button.style.setProperty("--dye", info.color);
      button.setAttribute("aria-pressed", String(i === game.account.equipped(game.discipline,state)));
      button.onclick = () => {
        const ok = game.account.wear(game.discipline,i,state.unlocked);
        get("gift-status").textContent = ok
          ? tr("تم التجهيز · شاهد الزي في ساحة التدريب")
          : tr("تعذّر الحفظ على هذا الجهاز");
        gifts();
        chime();
      };
      get("suits").append(button);
    }
    const save = game.checkpoint();
    resumeCard(save,save && classes[save.job].name);
  }
  get("claim").onclick = () => {
    claimGift(state,game.account,saveProgress);
    redraw();
    const kept=daily(state).claimed;
    get("gift-status").textContent = kept
      ? tr("استخدم الجمر في ترقيات كل الأبطال")
      : tr("تعذّر الحفظ على الجهاز. هديتك ما زالت هنا، حاول مرة أخرى.");
    if(kept)chime();
  };
  const more=get("hud-more");
  more.setAttribute("aria-label",tr("خيارات إضافية"));
  more.onclick=()=>more.setAttribute("aria-expanded",String(get("leftmeta").classList.toggle("expanded")));
  function showPoints(){
    get("points").textContent = state.points;
    const ready=game.account.mastery(game.discipline);
    if(ready.cost&&ready.xp>=ready.cost)get("points").textContent+=tr(" · خبرة ↑");
  }
  game.paintHeroCards = () => {
    tokenBar(document.querySelector("#hero-picker>header"),game.account.state);
    for(const card of get("classes").children){
      const id=card.dataset.key;
      const open=available(game,id),old=card.querySelector(".lock-goal");
      card.classList.toggle("locked",!open);old?.remove();
      const tile=picks.querySelector('[data-job="'+id+'"]'),choice=[...practice.options].find(o=>o.value===id);
      tile.disabled=tile.hidden=!open;if(choice)choice.disabled=choice.hidden=!open;
      if(open){card.removeAttribute("aria-label");continue}
      // What wins this hero, and how far the player is.
      const plan=unlockPlan(game,id),goal=document.createElement("small");
      goal.className="lock-goal"+(plan.ready?" ready":"");goal.innerHTML=tokenArt[plan.kind];
      const count=document.createElement("b");count.dir="ltr";count.textContent=plan.have+"/"+plan.goal;goal.append(count);
      card.append(goal);card.setAttribute("aria-label",classes[id].name+tr(" · مقفل · ")+plan.text+" · "+plan.have+"/"+plan.goal);
    }
  };
  function redraw() {
    game.account.refresh();
    game.paintHome?.();
    game.paintSun();
    game.paintBook?.();
    game.paintNext();
    game.paintHeroCards();
    gifts();
    showPoints();
    get("wallet").replaceChildren(chip("ember",state.points,tr("جمرة")));
    get("secret").textContent = en ? (state.secret?"Perfect dodges restore your skill and boost damage.":"Hidden talent · Perfectly dodge three times in one run.") : state.secret
      ? "رجع الزمن مفتوح · التفادي المثالي يعيد المهارة ويزيد الضرر"
      : "موهبة خفية · أتقن التفادي ثلاث مرات في محاولة واحدة";
    heroButton(get("tree-hero"),game.discipline);
    const mastery=get("mastery"),job=game.discipline,level=game.account.mastery(job);
    mastery.disabled=!level.cost||level.xp<level.cost;
    mastery.replaceChildren();
    const heading=document.createElement("span");heading.className="mastery-name";
    heading.textContent=classes[job].name+" · "+tr("المهارات ")+level.rank+"/5";
    mastery.insertAdjacentHTML("afterbegin",boost("bolt"));mastery.append(heading);
    const gain=document.createElement("span");gain.className="chips";
    gain.append(chip("attack","+4%",tr("ضرر")),chip("cooldown","−3%",tr("انتظار")));
    const note=document.createElement("small");
    note.textContent=level.cost?level.xp+"/"+level.cost+tr(" خبرة · ")+tr("الزعيم +٤٠"):tr("مكتمل");
    const xp=document.createElement("progress");
    xp.max=level.cost||1;xp.value=level.cost?level.xp:1;
    xp.setAttribute("aria-label",tr("الخبرة"));
    mastery.append(xp,gain,note);
    mastery.onclick=()=>{if(game.account.train(job))chime();redraw();if(game.account.blocked)get("wallet").textContent=tr("تعذّر الحفظ الدائم")};
    get("branches").replaceChildren();
    for (const [key, node] of Object.entries(tree)) {
      const choice = document.createElement("button");
      const cost = price(state, key),
        rank = state.levels[key];
      choice.disabled = cost === null || state.points < cost;
      const needs = [node.requires, node.also].filter((k) => k && !state.levels[k]).map((k) => tree[k].name);
      const [icon, number, name] = gains[key];
      dressCard(choice, { icon, number }, node.name);
      choice.title = node.effect;
      const what = document.createElement("small");
      what.textContent = name;
      const pips = document.createElement("i");
      pips.className = "pips";
      pips.setAttribute("role", "img");
      pips.setAttribute("aria-label", rank + "/3");
      pips.innerHTML = [0, 1, 2].map((n) => '<i class="' + (n < rank ? "on" : "") + '"></i>').join("");
      const status = document.createElement("em");
      if (rank === 3) status.textContent = tr("مكتمل");
      else if (needs.length) (status.innerHTML = boost("lock")), status.append(needs.join(" + "));
      else (status.innerHTML = boost("ember")), status.append(cost);
      choice.append(what, pips, status);
      choice.onclick = () => {
        if (!buy(state, key)) return;
        chime();
        redraw();
        if (!saveProgress(state)) get("wallet").textContent += " · "+tr("تعذّر الحفظ الدائم");
      };
      get("branches").append(choice);
    }
  }
  redraw();
  for (const id of ["tree", "options", "gifts"]) {
    const dialog = get(id);
    get("open-" + id).onclick = () => {
      redraw();
      dialog.showModal();
    };
    dialog.querySelector(".accept").onclick = () => dialog.close();
  }
  // Each hero trains alone. Another one can be looked after here without becoming the hero of the home screen.
  get("tree-hero").onclick=()=>game.pickHero({mode:"open-tree",label:tr("اختيار"),icon:"done",start:job=>{get("hero-picker").close();game.lendHero(job);redraw()}});
  get("tree").addEventListener("close",()=>{if(game.mode==="title")game.returnHero()});
  get("quality").value = preferences.quality;
  get("quality").onchange = (e) => {
    preferences.quality = e.target.value;
    applyQuality();
    remember();
  };
  for (const key of ["music", "motion", "spirit", "voices", "fps-toggle", "minimap-toggle"]) {
    const el = get(key);
    el.checked = preferences[key];
    el.onchange = () => {
      preferences[key] = el.checked;
      remember();
      if (key === "voices" && !el.checked) game.hushVoices?.();
      get("fps").hidden = !preferences["fps-toggle"];
    };
  }
  get("fps").hidden = !preferences["fps-toggle"];
  get("start").disabled = false;
  let today=dayNumber();
  function checkDate(){
    const now=dayNumber();
    if(now!==today){today=now;get("gift-status").textContent="";gifts()}
  }
  setInterval(checkDate,30000);
  document.addEventListener("visibilitychange",checkDate);
  bindPickers(game);
  get("voices-note").textContent=tr("عند الإيقاف يصمت الكلام فقط، وتبقى الفقاعات المكتوبة.");
  setupMarket(game,redraw);
  return redraw;
}
