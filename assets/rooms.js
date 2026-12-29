import {available} from "./progression.js";
import { en, tr } from "./locale.js";
import { voiceChat } from "./voice.js";
import { ledger, alias, flag } from "./season.js";
import { classes } from "./embers.js";
import { boost } from "./boost-art.js";
import { heroFace } from "./portraits.js";
import { firstHint } from "./picker.js";
import { unlockPlan } from "./menu.js";
import { Party, controls, validRoster } from "./party.js";

const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const code = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (n) => alphabet[n % 32]).join("");
const get = (id) => document.getElementById(id);
const peerOptions = { secure: true };
const protocol = "wahaj-ii-4-";
const idle = { x: 0, y: 0, ult: -1 };
export function setupRooms(game, api, startUi, unlock) {
  const local = document.querySelector('meta[name="wahaj-lan"]');
  if (local)
    get("room-network").textContent =
      tr("غرفة محلية · افتحوا رابط المضيف على شبكة واي فاي موثوقة. يتوقف اللعب عند إغلاق الخادم.");
  const dialog = get("room"),
    status = get("room-status"),
    invite = get("invite"),
    codeBox = get("room-code");
  let session = null,
    lastSend = 0,
    wasPaused = false;
  function show(message) {
    status.textContent = message;
    get("room-role").textContent = (en ? "Your hero · " : "فئتك · ") + classes[game.discipline].name;
    if (!dialog.open) dialog.showModal();
  }
  function close() {
    const old = session;
    session = null;
    if (old) {
      clearTimeout(old.timer);
      old.stopVoice?.();
      game.party?.close();
      game.arenaSize = old.size;
      game.pushArena();
      old.peer?.destroy();
    }
    document.body.classList.remove("coop");
    invite.hidden = get("begin-room").hidden = true;
    get("room-actions").hidden = false;
    get("team-list").textContent = "";
    dialog.close();
  }
  function fail(s, message) {
    if (session !== s) return;
    if (game.party) get("retitle").click();
    else close();
    show(message);
  }
  function roster(s) {
    return [game.discipline, ...s.links.map((link) => link.metadata.job)];
  }
  function list(team) {
    get("team-list").textContent = team.map((job, i) => i + 1 + " · " + classes[job].name).join("   /   ");
  }
  function waiting(s) {
    const team = roster(s);
    list(team);
    get("begin-room").hidden = team.length < 2;
    status.textContent =
      team.length === 1 ? tr("شارك الرمز مع ثلاثة أصدقاء كحد أقصى") : tr("الفريق جاهز") + " · " + team.length + "/4";
    for (const conn of s.links) conn.send({ type: "lobby", team });
  }
  function identity() {
    return { nick: alias(get("hero-name").value), region: ledger().country };
  }
  function play(s, team, slot, size, ids = [], profiles = []) {
    if (!validRoster(team) || team[slot] !== game.discipline || !["small", "mid", "large"].includes(size))
      throw Error("invalid roster");
    game.arenaSize = size;
    game.pushArena();
    new Party(game, api, team, slot, s.bots,false,[],s.route);
    for (const p of game.party.players) {
      const profile = profiles[p.index];
      if (profile && alias(profile.nick))
        p.hero.name = p.index + 1 + " · " + flag(profile.region) + " " + alias(profile.nick);
    }
    if (!local && !s.bots && Array.isArray(ids) && ids.length === team.length)
      s.stopVoice = voiceChat(s.peer, ids, get("voice"), (msg) => game.notify(msg));
    lastSend = -100;
    wasPaused = false;
    document.body.classList.add("coop");
    dialog.close();
    startUi();
  }
  function connect(s, conn) {
    const drop = () => {
      if (session !== s) return;
      if (!s.host) return fail(s, tr("انقطع الاتصال بالمضيف أو الغرفة ممتلئة. جرّب رمزًا جديدًا."));
      if (!s.links.includes(conn)) return;
      if (game.party) return fail(s, tr("انقطع اتصال أحد اللاعبين وانتهت الجولة الجماعية."));
      s.links = s.links.filter((c) => c !== conn);
      waiting(s);
    };
    conn.on("close", drop);
    conn.on("error", drop);
    conn.on("open", () => {
      if (session !== s || game.party || s.links.length >= 3 || !Object.hasOwn(classes, conn.metadata?.job)) {
        conn.close();
        return;
      }
      s.links.push(conn);
      if (s.host) waiting(s);
      else {
        clearTimeout(s.timer);
        status.textContent = tr("تم الاتصال · بانتظار بدء الجولة");
      }
    });
    conn.on("data", (data) => {
      if (session !== s || !s.links.includes(conn) || !data) return;
      try {
        if (s.host) {
          if (game.party && data.type === "input") game.party.input(s.links.indexOf(conn) + 1, data.keys);
        } else if (!game.party) {
          if (data.type === "lobby" && validRoster(data.team)) list(data.team);
          if (data.type === "start" && [1, 2, 3].includes(data.slot))
            play(s, data.team, data.slot, data.size, data.ids, data.profiles);
        } else if (data.type === "frame") game.party.receive(data);
      } catch (error) {
        console.warn(error);
        fail(s, tr("تعذّرت مزامنة اللعبة. تأكدوا من استخدام النسخة نفسها."));
      }
    });
  }
  async function open(host) {
    if (session) return;
    unlock();
    const key = host ? code() : codeBox.value.trim().toUpperCase();
    if (key.length !== 8 || ![...key].every((c) => alphabet.includes(c)))
      return show(tr("أدخل رمز الغرفة من ثمانية أحرف أو أرقام."));
    const s = (session = { host, links: [], size: game.arenaSize });
    get("room-actions").hidden = true;
    status.textContent = tr("جارٍ الاتصال…");
    const unavailable = () => fail(s, tr("تعذّر الاتصال. تحقّق من الإنترنت والرمز أو جرّب شبكة أخرى."));
    s.timer = setTimeout(unavailable, 20000);
    try {
      const Peer = local
        ? (await import("./lan.js")).LanPeer
        : (await import("./peerjs.min.js"), window.Peer);
      if (session !== s) return;
      const peer = (s.peer = new Peer(protocol + (host ? key : "guest-" + code()), peerOptions));
      peer.on("error", () => {
        if (!game.party) unavailable();
      });
      peer.on("disconnected", () => {
        if (!game.party) unavailable();
      });
      peer.on("connection", (conn) => {
        if (session !== s || !host || game.party || s.links.length >= 3) {
          conn.on("open", () => conn.close());
          return;
        }
        connect(s, conn);
      });
      peer.on("open", () => {
        if (session !== s) return;
        if (host) {
          clearTimeout(s.timer);
          invite.hidden = false;
          get("copy-room").textContent = key;
          waiting(s);
        } else
          connect(
            s,
            peer.connect(protocol + key, {
              serialization: "json",
              reliable: true,
              metadata: { job: game.discipline, profile: identity() },
            }),
          );
      });
    } catch {
      unavailable();
    }
  }
  get("open-room").onclick = () => game.pickBots();
  const showRoom = () => {
    const offline=document.documentElement.classList.contains("lightapp");
    const friends=local?.content==="playtest";
    show(friends?(en?"Share a code with friends or play offline with bots.":"شارك رمز الغرفة مع أصدقائك أو العب مع بوتات."):offline?(en?"Choose 1 to 3 bots. Online rooms are unavailable in this edition.":"اختر من رفيق واحد إلى ٣ رفاق آليين. غرف الأصدقاء غير متاحة في هذه النسخة."):tr("اختر إنشاء غرفة أو أدخل رمز صديقك"));
    get("room-role").textContent=(en?"Your hero · ":"بطلك · ")+classes[game.discipline].name;
    get("room-title").textContent=en?"Team play":"لعب جماعي";
    get("bots").textContent=en?"Choose bots (1–3)":"اختر البوتات (١–٣)";
  };
  get("leave-room").onclick = close;
  dialog.oncancel = (event) => {
    event.preventDefault();
    close();
  };
  const picker = get("bot-picker");
  let chosen = [];
  function partyLabel() {
    return en ? chosen.length + (chosen.length === 1 ? " bot" : " bots") :
      ["", "رفيق واحد", "رفيقان", "٣ رفاق"][chosen.length];
  }
  // A hero the player has not unlocked still fights as a bot, but can never be taken over.
  const locked = (job) => !available(game, job);
  const botOnly = en ? "AI bot only — not controllable until unlocked" : "للبوت فقط — غير قابل للتحكم حتى تفتحه";
  const lockName = (job) => classes[job].name + " · " + botOnly;
  const words = { lead: en ? "YOUR HERO" : "بطلك", ally: en ? "ALLY" : "حليف", bot: en ? "🔒 AI only" : "🔒 للبوت فقط" };
  const change = en ? "Change hero" : "تغيير البطل";
  // Two steps in one window: the red hero the player moves, then the green allies.
  // The window always opens empty, whoever played last time.
  // `cleared`: nobody is red yet, or the player took the red hero back. The game itself keeps the last hero.
  let step = "lead", cleared = false;
  const tag = (parent, cls, text) => { const e = document.createElement("small"); e.className = cls; e.textContent = text; parent.append(e); return e; };
  function goStep(next) {
    // Without a red hero there is only one thing to choose.
    step = cleared ? "lead" : next;
    drawParty();
    get("pick-grid").scrollTop = 0;
  }
  // Back to the first step. The allies stay.
  function clearLead() {
    cleared = true;
    goStep("lead");
  }
  function pickLead(job) {
    if (locked(job)) return game.showLock(job);
    game.chooseHero(job);
    fitAllies();
    cleared = false;
    goStep("ally");
  }
  // The hero the player moves is never an ally as well.
  function fitAllies() {
    chosen = chosen.filter(ally => ally !== game.discipline);
  }
  // A hero bought from this window becomes the red one at once, so the whole window is drawn again.
  game.onBought = () => {
    if (!picker.open) return;
    fitAllies();
    cleared = false;
    drawParty();
  };
  function pickAlly(job) {
    const i = chosen.indexOf(job);
    if (i >= 0) chosen.splice(i,1);
    else if (chosen.length < 3) chosen.push(job);
    drawParty();
  }
  function drawParty() {
    const alone = chosen.length > 0 && chosen.every(locked), some = chosen.some(locked), note = get("pick-warning");
    // With only locked allies both facts matter: there is no backup, and why.
    const lines = [];
    if (alone) lines.push(en ? "⚠ No backup you can control: if your hero falls, the run ends. Add an unlocked ally." : "⚠ ما عندك بديل تتحكم به: إذا سقط بطلك تنتهي الجولة. أضف رفيقاً مفتوحاً.");
    if (some) lines.push("🔒 " + botOnly);
    note.hidden = !lines.length;
    note.classList.toggle("alone", alone);
    if (note.textContent !== lines.join("")) note.replaceChildren(...lines.map(text => Object.assign(document.createElement("span"), {textContent: text})));
    const leading = step === "lead", lead = cleared ? null : game.discipline;
    picker.dataset.step = step;
    get("pick-step").textContent = leading ? "1" : "2";
    get("pick-title").textContent = leading ? (en ? "Pick your hero" : "اختر بطلك") : (en ? "Pick your allies" : "اختر حلفاءك");
    get("pick-count").textContent = chosen.length + "/3";
    get("pick-count").setAttribute("aria-label", chosen.length ? partyLabel() : (en ? "1–3 bots" : "١–٣ رفاق"));
    get("pick-go").disabled = !lead || !chosen.length;
    // A room sends the hero to the others, so it needs a chosen one as well.
    get("pick-next").disabled = get("pick-friends").disabled = !lead;
    // What is still missing, in words. Written only when it changes, so it is read out once.
    const hint = get("pick-hint"), missing = !lead ? firstHint : !chosen.length ? (en ? "Now pick at least one ally" : "والآن اختر حليفاً واحداً على الأقل") : "";
    picker.classList.toggle("waiting", !!missing);
    hint.hidden = !missing;
    if (hint.textContent !== missing) hint.textContent = missing;
    get("pick-next").hidden = !leading;
    get("pick-random").hidden = leading;
    const mine = document.createElement("button");
    mine.type = "button"; mine.className = "slot lead" + (lead ? "" : " empty");
    if (lead) {
      mine.dataset.hero = lead;
      mine.append(heroFace(lead)); tag(mine,"role",words.lead); mine.append(classes[lead].name);
      mine.insertAdjacentHTML("beforeend",'<b class="drop" aria-hidden="true">×</b>');
      mine.setAttribute("aria-label", words.lead + " · " + classes[lead].name + " · " + change);
      mine.onclick = clearLead;
    } else {
      mine.textContent = "＋"; tag(mine,"role",words.lead);
      mine.setAttribute("aria-label", en ? "Pick your hero" : "اختر بطلك");
      mine.onclick = () => goStep("lead");
    }
    // The four pills are drawn anew. A keyboard player stays on the place they were on.
    const held = [...get("pick-slots").children].indexOf(document.activeElement);
    get("pick-slots").replaceChildren(mine, ...[0,1,2].map(i=>{
      const slot = document.createElement("button"), job = chosen[i];
      slot.type = "button"; slot.className = "slot ally" + (job ? "" : " empty");
      slot.classList.toggle("bot-only", !!job && locked(job));
      if (!job) {
        slot.textContent = "＋"; tag(slot,"role",words.ally);
        slot.setAttribute("aria-label", (en ? "Add ally " : "أضف حليفاً ") + (i+1));
        slot.onclick = () => goStep("ally");
        return slot;
      }
      slot.append(heroFace(job)); tag(slot,"role",words.ally); slot.append((locked(job) ? "🔒 " : "") + classes[job].name);
      slot.insertAdjacentHTML("beforeend",'<b class="drop" aria-hidden="true">×</b>');
      slot.setAttribute("aria-label",(en?"Remove ":"إزالة ")+(locked(job) ? lockName(job) : classes[job].name));
      slot.onclick = () => { chosen.splice(i,1); goStep("ally"); };
      return slot;
    }));
    if (held >= 0) get("pick-slots").children[held].focus({ preventScroll: true });
    for(const card of get("pick-grid").children){
      const job = card.dataset.hero, i = chosen.indexOf(job), red = job === lead, shut = locked(job);
      card.className = (red ? "lead" : i >= 0 ? "ally" : "") + (shut ? leading ? " shut" : " bot-only" : "");
      card.setAttribute("aria-pressed", String(i >= 0));
      if (red) card.setAttribute("aria-current","true"); else card.removeAttribute("aria-current");
      card.dataset.order = !red && i >= 0 ? String(i+1) : "";
      card.disabled = !leading && !red && i < 0 && chosen.length === 3;
      card.querySelectorAll("small").forEach(e => e.remove());
      if (red || i >= 0) tag(card,"role", red ? words.lead : words.ally);
      if (shut && leading) {
        const plan = unlockPlan(game,job), goal = tag(card,"lock-goal","");
        goal.innerHTML = boost(plan.icon) + '<b dir="ltr">' + plan.have + "/" + plan.goal + "</b>";
        card.setAttribute("aria-label", classes[job].name + (en ? " · Locked · " : " · مقفل · ") + plan.text);
      } else if (shut) {
        tag(card,"bot-lock",words.bot);
        card.setAttribute("aria-label", lockName(job));
      } else if (red) card.setAttribute("aria-label", words.lead + " · " + classes[job].name + " · " + change);
      else card.removeAttribute("aria-label");
      card.title = shut ? leading ? unlockPlan(game,job).text : lockName(job) : classes[job].name;
    }
  }
  let selectedRoute=null;
  get("bots").onclick=()=>game.pickBots();
  const label = (id, icon, text) => {
    get(id).innerHTML = boost(icon);
    get(id).append(Object.assign(document.createElement("span"),{textContent:text}));
  };
  game.pickBots=(route=null)=>{
    if (session || game.party || picker.open) return;
    selectedRoute=route;
    if (locked(game.discipline)) game.chooseHero("warrior");
    cleared = true;
    chosen = [];
    picker.dir = en ? "ltr" : "rtl";
    label("pick-back","back",en?"Back":"رجوع");
    label("pick-next","play",en?"Next":"التالي");
    label("pick-random","replay",en?"Random":"عشوائي");
    label("pick-friends","team",en?"Friends":"أصدقاء");
    label("pick-go","swords",en?"Start Team Battle":"ابدأ معركة الفريق");
    get("pick-friends").hidden = !!route;
    get("pick-grid").replaceChildren(...Object.keys(classes).map(job=>{
      const card = document.createElement("button");
      card.type = "button"; card.dataset.hero = job;
      card.append(heroFace(job),classes[job].name);
      // On both steps the red card takes the red hero back, like the × beside its name.
      card.onclick = () => !cleared && job === game.discipline ? clearLead() : step === "lead" ? pickLead(job) : pickAlly(job);
      return card;
    }));
    picker.showModal();
    goStep("lead");
  };
  get("pick-back").onclick = () => picker.close();
  get("pick-next").onclick = () => goStep("ally");
  get("pick-friends").onclick = () => {
    if (cleared || locked(game.discipline)) return;
    picker.close();
    showRoom();
  };
  get("pick-random").onclick = () => {
    const pool = Object.keys(classes).filter(job => job !== game.discipline);
    chosen = Array.from({length: chosen.length || 3}, ()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
    drawParty();
  };
  get("pick-go").onclick = () => game.beforeBattle(()=>{
    if (session || game.party || cleared || !chosen.length || chosen.length > 3 || !picker.open || locked(game.discipline)) return;
    const team = [game.discipline,...chosen];
    picker.close();
    unlock();
    session = { host: true, bots: true, route:selectedRoute, links: [], size: game.arenaSize };
    play(session, team, 0, game.arenaSize);
    if(!selectedRoute)game.banner(en?"Wahj squad":"فرقة وهج", partyLabel(), en?"Move close to revive an ally":"اقترب من رفيقك لإنعاشه", 1.7);
  });
  get("create-room").onclick = () => open(true);
  get("join-form").onsubmit = (e) => {
    e.preventDefault();
    open(false);
  };
  get("copy-room").onclick = async () => {
    try {
      await navigator.clipboard.writeText(get("copy-room").textContent);
      status.textContent = tr("نُسخ الرمز");
    } catch {
      status.textContent = tr("اكتب الرمز الظاهر على الجهاز الآخر");
    }
  };
  get("begin-room").onclick = () => {
    const s = session;
    if (!s?.host || !s.links.length || game.party) return;
    const team = roster(s),
      size = game.arenaSize;
    const ids = [s.peer.id, ...s.links.map((link) => link.peer)],
      profiles = [identity(), ...s.links.map((link) => link.metadata.profile)];
    s.links.forEach((c, i) => c.send({ type: "start", team, slot: i + 1, size, ids, profiles }));
    play(s, team, 0, size, ids, profiles);
  };
  function send(data) {
    for (const c of session.links) if (c.open && (c.dataChannel?.bufferedAmount ?? 0) < 65536) c.send(data);
  }
  function pause() {
    if (!game.party) return;
    send(session.host ? game.party.snapshot() : { type: "input", keys: idle });
  }
  function frame(dt, real, keys, now) {
    const party = game.party;
    if (!party) return game.update(dt, real, keys);
    if (session.host) {
      game.update(dt, real, keys);
      if (session.bots) {
        party.events.length = 0;
        return;
      }
      if (now - lastSend >= 50 || wasPaused !== game.paused) {
        send(party.snapshot());
        lastSend = now;
      }
    } else {
      const input = controls(game.paused || party.frozen ? idle : keys);
      if (
        now - lastSend >= 40 ||
        input.light ||
        input.skill || input.second ||
        input.dodge ||
        input.ult === 0 ||
        wasPaused !== game.paused
      ) {
        send({ type: "input", keys: { ...input, suit: game.account.equipped(game.discipline,game.progress) } });
        lastSend = now;
      }
      party.render(real);
    }
    wasPaused = game.paused;
  }
  return { frame, close, pause };
}
