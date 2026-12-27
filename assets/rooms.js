import {available} from "./progression.js";
import { en } from "./locale.js";
import { voiceChat } from "./voice.js";
import { ledger, alias, flag } from "./season.js";
import { classes } from "./embers.js";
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
      "غرفة محلية · افتحوا رابط المضيف على شبكة واي فاي موثوقة. يتوقف اللعب عند إغلاق الخادم.";
  const dialog = get("room"),
    status = get("room-status"),
    invite = get("invite"),
    codeBox = get("room-code");
  let session = null,
    lastSend = 0,
    wasPaused = false;
  function show(message) {
    status.textContent = message;
    get("room-role").textContent = "فئتك · " + classes[game.discipline].name;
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
      team.length === 1 ? "شارك الرمز مع ثلاثة أصدقاء كحد أقصى" : "الفريق جاهز · " + team.length + " / 4";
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
      if (!s.host) return fail(s, "انقطع الاتصال بالمضيف أو الغرفة ممتلئة. جرّب رمزًا جديدًا.");
      if (!s.links.includes(conn)) return;
      if (game.party) return fail(s, "انقطع اتصال أحد اللاعبين وانتهت الجولة الجماعية.");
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
        status.textContent = "تم الاتصال · بانتظار بدء الجولة";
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
        fail(s, "تعذّرت مزامنة اللعبة. تأكدوا من استخدام النسخة نفسها.");
      }
    });
  }
  async function open(host) {
    if (session) return;
    unlock();
    const key = host ? code() : codeBox.value.trim().toUpperCase();
    if (key.length !== 8 || ![...key].every((c) => alphabet.includes(c)))
      return show("أدخل رمز الغرفة من ثمانية أحرف أو أرقام.");
    const s = (session = { host, links: [], size: game.arenaSize });
    get("room-actions").hidden = true;
    status.textContent = "جارٍ الاتصال…";
    const unavailable = () => fail(s, "تعذّر الاتصال. تحقّق من الإنترنت والرمز أو جرّب شبكة أخرى.");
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
  get("open-room").onclick = () => {
    const offline=document.documentElement.classList.contains("lightapp");
    const friends=local?.content==="playtest";
    show(friends?(en?"Share a code with friends or play offline with bots.":"شارك رمز غرفة مع ربعك أو العب مع بوتات."):offline?(en?"Choose 1 to 3 bots. Online rooms are unavailable in this edition.":"اختر من رفيق واحد إلى ٣ رفاق آليين. غرف الأصدقاء غير متاحة في هذه النسخة."):"اختر إنشاء غرفة أو أدخل رمز صديقك");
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
  let availableBots = [], chosen = [];
  const selectionKey = () => (selectedRoute?"wahaj-power-bots-v1:":"wahaj-bots-v1:") + game.discipline;
  function partyLabel() {
    return en ? chosen.length + (chosen.length === 1 ? " bot" : " bots") :
      ["", "رفيق واحد", "رفيقان", "٣ رفاق"][chosen.length];
  }
  // A hero the player has not unlocked still fights as a bot, but can never be taken over.
  const locked = (job) => !available(game, job);
  const lockName = (job) => classes[job].name + " — " + (en ? "bot only, unlock to control" : "بوت فقط، افتحه للتحكم");
  function drawParty() {
    const alone = chosen.length > 0 && chosen.every(locked), some = chosen.some(locked), note = get("pick-warning");
    const words = alone ? (en ? "⚠ No backup you can control: if your hero falls, the run ends. Add an unlocked ally." : "⚠ ما عندك بديل تتحكم به: إذا سقط بطلك تنتهي الجولة. أضف رفيقاً مفتوحاً.")
      : some ? (en ? "🔒 Bot only: this ally fights for you, but you can't take control until you unlock it." : "🔒 بوت فقط: يقاتل معك، ولا تتحكم به حتى تفتحه.") : "";
    note.hidden = !words;
    note.classList.toggle("alone", alone);
    if (note.textContent !== words) note.textContent = words;
    get("pick-count").textContent = chosen.length ? partyLabel() : (en ? "1–3 bots" : "١–٣ رفاق");
    get("pick-go").disabled = !chosen.length;
    get("pick-go").textContent = (en?"Start adventure":"ابدأ المغامرة") + (chosen.length ? " ("+chosen.length+")" : "");
    get("pick-slots").replaceChildren(...[0,1,2].map(i=>{
      const slot = document.createElement("button"), job = chosen[i];
      slot.disabled = !job;
      slot.textContent = job ? (locked(job) ? "🔒 " : "") + classes[job].name + " ×" : "＋ " + (i+1);
      slot.classList.toggle("bot-only", !!job && locked(job));
      if(job) slot.setAttribute("aria-label",(en?"Remove ":"إزالة ")+(locked(job) ? lockName(job) : classes[job].name));
      slot.onclick = () => { chosen.splice(i,1); drawParty(); };
      return slot;
    }));
    for(const card of get("pick-grid").children){
      const i = chosen.indexOf(card.dataset.hero);
      card.setAttribute("aria-pressed", String(i >= 0));
      card.dataset.order = i >= 0 ? String(i+1) : "";
      card.disabled = i < 0 && chosen.length === 3;
    }
  }
  let selectedRoute=null;
  get("bots").onclick=()=>game.pickBots();
  game.pickBots=(route=null)=>{
    selectedRoute=route;
    if (session || game.party || picker.open) return;
    availableBots = Object.keys(classes).filter(job => job !== game.discipline);
    chosen = [];
    try {
      const saved = JSON.parse(localStorage.getItem(selectionKey()));
      if(Array.isArray(saved) && saved.length>=1 && saved.length<=3 && new Set(saved).size===saved.length &&
          saved.every(job=>availableBots.includes(job))) chosen = saved;
    } catch {}
    get("pick-title").textContent = (en?"Choose allies for ":"اختر رفاق ")+classes[game.discipline].name;
    get("pick-back").textContent = en?"Back":"رجوع";
    get("pick-random").textContent = en?"Random":"اختيار عشوائي";
    get("pick-grid").replaceChildren(...availableBots.map(job=>{
      const card = document.createElement("button"), face = document.createElement("span");
      const tile = document.querySelector('#practice-picks [data-job="'+job+'"]');
      face.className = "bot-face" + (tile.classList.contains("starter") ? " starter" : "");
      face.style.cssText = tile.style.cssText;
      card.dataset.hero = job;
      card.append(face,classes[job].name);
      if (locked(job)) {
        const badge = document.createElement("small");
        badge.className = "bot-lock";
        badge.textContent = en ? "🔒 Bot only" : "🔒 بوت فقط";
        card.classList.add("bot-only");
        card.append(badge);
        card.setAttribute("aria-label", lockName(job));
        card.title = lockName(job);
      }
      card.onclick = () => {
        const i = chosen.indexOf(job);
        if(i>=0) chosen.splice(i,1);
        else if(chosen.length<3) chosen.push(job);
        drawParty();
      };
      return card;
    }));
    drawParty();
    picker.showModal();
    get("pick-grid").scrollTop=0;
  };
  get("pick-back").onclick = () => picker.close();
  get("pick-random").onclick = () => {
    const pool = [...availableBots];
    chosen = Array.from({length: chosen.length || 3}, ()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
    drawParty();
  };
  get("pick-go").onclick = () => game.beforeBattle(()=>{
    if (session || game.party || !chosen.length || chosen.length > 3 || !picker.open) return;
    const team = [game.discipline,...chosen];
    try { localStorage.setItem(selectionKey(), JSON.stringify(chosen)); } catch {}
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
      status.textContent = "نُسخ الرمز";
    } catch {
      status.textContent = "اكتب الرمز الظاهر على الجهاز الآخر";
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
