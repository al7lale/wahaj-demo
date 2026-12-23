import {packKit} from "./raid.js";
import {bag} from "./gear.js";
import {raidView} from "./raid-play.js";
import { setStage } from "./arena.js";
import { Party, controls } from "./party.js";
import { classes } from "./embers.js";
import { ne as Mesh, De as Basic, _n as Ring, cs as Gem } from "./three-runtime.js";

const byId = id => document.getElementById(id);
const cacheKey = "wahaj-dedicated";
const validInvite = /^[A-HJ-NP-Z2-9]{8}$/;
const isEnglish = () => document.documentElement.lang === "en";
const t = (ar, en) => isEnglish() ? en : ar;
function restore() {
  try { return JSON.parse(sessionStorage.getItem(cacheKey)); } catch { return null; }
}
function remember(value) {
  try {
    if (value) sessionStorage.setItem(cacheKey, JSON.stringify(value));
    else sessionStorage.removeItem(cacheKey);
  } catch {}
}

function setupPanel() {
  const open = document.createElement("button");
  open.id = "coop-open";
  open.style.cssText = "width:100%;margin-bottom:6px;color:#ffcb77";
  byId("room-actions").prepend(open);
  const panel = document.createElement("dialog");
  panel.id = "coop";
  panel.innerHTML = `<style>
  #coop {padding:18px;width:min(27rem,92vw);max-height:90dvh;overflow:auto;color:#ffe0a0;
    background:radial-gradient(ellipse at top,#26364c,#0c1321 74%);border:1px solid #c5975f;border-radius:16px}
  #coop [hidden], body.dedicated #rally, body.dedicated #restart {display:none!important}
  #coop button,#coop input {font:inherit;font-size:16px;color:inherit;background:#182233;
    border:1px solid #946634;border-radius:8px;min-height:44px;margin:4px 0;width:100%}
  #coop #coop-create,#coop #coop-ready {background:#ffc97a;color:#271914;font-weight:bold}
  #coop form {display:flex;gap:6px} #coop input {text-align:center;min-width:0;text-transform:uppercase}
  #coop #coop-code {letter-spacing:.2em;font-size:22px;font-weight:bold}
  #coop p {margin:8px 0;line-height:1.6;white-space:pre-line}
  #coop-hud {position:fixed;z-index:5;pointer-events:none;left:max(5px,env(safe-area-inset-left));top:max(39%,150px);
    font:600 12px/1.52 system-ui;background:#0b1725cc;color:#fff2ba;border-left:2px solid #68dfd2;
    padding:4px 7px;white-space:pre;border-radius:4px;direction:ltr}
  </style>
  <strong id="coop-title"></strong><p id="coop-status" role="status"></p>
  <div id="coop-actions">
    <button id="coop-resume"></button><button id="coop-create"></button>
    <form id="coop-form"><input id="coop-key" dir="ltr" maxlength="8" required>
    <button id="coop-join"></button></form>
  </div>
  <div id="coop-invite" hidden><button dir="ltr" id="coop-code" hidden></button>
    <button id="coop-share"></button></div><small id="coop-note" role="status"></small><p id="coop-list"></p>
  <button id="coop-ready" hidden></button><button id="coop-close"></button>`;
  const hud = document.createElement("div");
  hud.id = "coop-hud";
  hud.hidden = true;
  document.body.append(panel, hud);
  return { open, panel, hud };
}

export function setupCoop(legacy, game, api, startUi, unlock) {
  const network=document.querySelector('meta[name="wahaj-lan"]');
  if(!network)return legacy;
  const friends=network.content==="playtest";
  if(friends)document.documentElement.classList.add("friends");
  const { open, panel, hud } = setupPanel();
  const status = byId("coop-status"), code = byId("coop-code"), ready = byId("coop-ready");
  // The hero plate can wrap after a relic pickup, language change or a boss
  // transition. Follow the measured row instead of guessing a viewport fraction.
  const meta = byId("leftmeta");
  function positionPanel(){
    const bottom=meta.getBoundingClientRect().bottom;
    if (bottom>0) hud.style.setProperty("--team-top",Math.ceil(bottom+5)+"px");
  }
  new ResizeObserver(positionPanel).observe(meta);
  window.addEventListener("resize",positionPanel);
  const rings = [];
  let warning=false,unsealed=false,marker;
  // Show only this client's shortcut. Teammate progress stays on the plate.
  function routeMarker(goal,tick){
    if(!goal){
      if(marker){
        marker.removeFromParent();
        marker.traverse(node=>{node.geometry.dispose();node.material.dispose()});
        marker=null;
      }
      return;
    }
    const path=goal.kind==="path";
    if(!marker){
      marker=new Mesh(new Ring(.92,1,40),new Basic({toneMapped:false}));
      marker.name="ZoneGoal";
      marker.rotation.x=-Math.PI/2;
      const icon=new Mesh(new Gem(1,0),new Basic({toneMapped:false}));
      marker.add(icon);
      game.scene.add(marker);
    }
    const color=path?"#61ffff":"#ff9de9";
    marker.material.color.set(color);
    marker.position.set(goal.x,.1,goal.z);
    marker.scale.set(goal.radius,goal.radius,1);
    const icon=marker.children[0];
    icon.position.z=.88+.12*Math.sin(tick*.15);
    icon.rotation.z=tick*.06;
    icon.scale.set(.19,.19,path ? .33 : goal.count ? .35 : .62);
    icon.material.color.set(goal.count?"#fff5c2":color);
  }
  const invite=byId("coop-invite"),share=byId("coop-share"),note=byId("coop-note");
  const invited=new URLSearchParams(location.search).get("room")?.toUpperCase();
  if(validInvite.test(invited))byId("coop-key").value=invited;
  share.textContent=t("مشاركة الدعوة","Share invite");
  code.setAttribute("aria-label",t("نسخ رمز الغرفة","Copy room code"));
  let session;
  function actions(show) {
    byId("coop-actions").hidden = !show;
    ready.hidden = code.hidden = invite.hidden = true;note.textContent="";
    byId("coop-list").textContent = "";
    byId("coop-resume").hidden = !restore()?.token;
  }
  byId("open-room").addEventListener("click", () => {
    open.textContent = friends?t("أونلاين · غرفة برمز (٢–٤)","Online · private room (2–4)"):t("مغامرة الخادم · ١–٤", "Server adventure · 1–4");
  });
  let raidStart=0;
  game.openRaid=n=>{raidStart=n;showRoom()};
  open.onclick = () => {raidStart=0;showRoom()};
  function showRoom(){
    byId("room").close();
    byId("coop-title").textContent = raidStart?t("⚔ القوة والتحدي · أونلاين","⚔ Power challenge · Online"):open.textContent;
    byId("coop-key").placeholder = t("رمز الغرفة", "Invite code");
    byId("coop-key").setAttribute("aria-label", byId("coop-key").placeholder);
    byId("coop-create").textContent = t("إنشاء غرفة خاصة", "Create private room");
    byId("coop-join").textContent = t("انضمام", "Join");
    byId("coop-close").textContent = t("رجوع", "Back");
    byId("coop-resume").textContent = t("استعادة الاتصال", "Reconnect");
    status.textContent = t("التقدّم مشترك في هذه الجلسة · لا يتوقف القتال عند الإيقاف المؤقت",
      "Shared session progress · Combat continues while paused");
    if(raidStart)status.textContent=t("أنشئ غرفة وشارك الرمز. نبدأ من نقطة حفظ مشتركة ولكل لاعب عتاده وغنائمه.","Share the code. Start at a common checkpoint with individual gear and drops.");
    actions(true);
    if(validInvite.test(byId("coop-key").value)){
      status.textContent=t("وصلتك دعوة · اضغط انضمام","Invitation ready · tap Join");
      if(new URLSearchParams(location.search).get("power")==="1")
        status.textContent=t("دعوة للقوة والتحدي · اضغط انضمام","Power Challenge invite · tap Join");
    }
    panel.showModal();
  };
  function transmit(s, data) {
    if (s?.socket?.readyState === 1 && s.socket.bufferedAmount < 8192) s.socket.send(JSON.stringify(data));
  }
  function clearRings() {
    routeMarker(null);
    for (const ring of rings) {
      ring.removeFromParent();
      ring.geometry.dispose();
      ring.material.dispose();
    }
    rings.length = 0;
  }
  function close() {
    const old = session;
    if (!old) return legacy.close();
    session = null;
    clearTimeout(old.timer);
    transmit(old, { type: "leave" });
    old.socket?.close();
    if (old.playing) {
      remember(null);
      old.raid?.close();
      game.party?.close();
      game.authoritative = false;
      game.arenaSize = old.size;
      game.discipline = old.job;
      game.avatarIndex = old.avatar;
      game.pushArena();
    }
    document.body.classList.remove("coop", "dedicated");
    hud.hidden = true;
    clearRings();
    panel.close();
  }
  function fail(s) {
    if (session !== s) return;
    if (s.playing) byId("retitle").click();
    else close();
    if (s.token) remember(null);
    open.click();
    status.textContent = t("تعذّر الاتصال أو انتهت الغرفة", "Room unavailable or closed");
  }
  function updateHud(frame) {
    const { stage, players, connected } = frame;
    if(game.layoutWave!==game.wave || game.layout?.shape!==stage.shape)
      setStage(game,{shape:stage.shape,objective:"hunt"});
    const zones=stage.shelter ? [stage.shelter] :
      stage.seal ? [...stage.zones,stage.seal] : stage.zones;
    if(stage.unsealed && !unsealed)api.sound("bolt");
    unsealed=!!stage.unsealed;
    if (rings.length!==zones.length && rings.length) clearRings();
    const pulse=stage.shelter?.warning<=1.7;
    if(pulse && !warning)api.sound("bolt");
    warning=pulse;
    for (const [i,z] of zones.entries()) {
      if (!rings[i]) {
        const ring = rings[i] = new Mesh(new Ring(z.radius-.14, z.radius, 64), new Basic({ toneMapped:false }));
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(z.x, .085, z.z);
        game.scene.add(ring);
      }
      rings[i].position.set(z.x,.085,z.z);
      rings[i].material.color.set(z===stage.seal ? "#cf89ff" : stage.shelter ? (pulse?"#ff734a":"#2bffe1") : z.open ? "#5cffe0" : "#ffb858");
    }
    const me = players[game.party.slot];
    const direction=(x,z)=>{
      const angle=Math.atan2(z-me.p[1],x-me.p[0])+(game.viewYaw ?? Math.PI/4);
      return "→↘↓↙←↖↑↗"[((Math.round(angle*4/Math.PI)%8)+8)%8];
    };
    const localZone=stage.zones.find(z=>z.slots.includes(game.party.slot));
    const goal=localZone?.goal;
    routeMarker(goal,frame.tick);
    const rows = players.map(({ hp, max, p, alive, aid, rescued }, i) => {
      const z = stage.zones.find(zone => zone.slots.includes(i));
      const arrow = i===game.party.slot ? "◆" : direction(p[0],p[1]);
      const health=alive ? Math.ceil(100*hp/max)+"%" : rescued ? "—" :
        "✚ "+Math.min(100,Math.floor(50*aid))+"%";
      const progress=z?.goal ? (z.goal.kind==="path"?" ◇":" ◆")+z.goal.count+"/2" : "";
      return (connected[i] ? arrow : "×") + " " + (i+1) + "   " + health +
        (z ? z.open ? " ✓" : progress || " ⚔" + z.left : "");
    });
    if (innerHeight<=540 && rows.length>1) {
      const pairs=[];
      for(let i=0;i<rows.length;i+=2)pairs.push(rows.slice(i,i+2).join("    "));
      rows.splice(0,rows.length,...pairs);
    }
    if (stage.zones.length) rows.unshift(t("التقاء", "Rally") + " · " + Math.ceil(stage.remaining));
    if(goal){
      const inside=Math.hypot(goal.x-me.p[0],goal.z-me.p[1])<=goal.radius;
      const hint=goal.kind==="path"?t("اعبر الحلقة","Cross ring"):
        inside?t("هاجم هنا","Attack here"):t("بلورة الجزيرة","Island crystal");
      rows.unshift((inside?"◆":direction(goal.x,goal.z))+" "+hint+" · "+goal.count+"/2");
    }
    if(localZone?.open)rows.unshift(t("الطريق مفتوح · ساعد فريقك","Open · assist allies"));
    if(stage.seal){
      const {x,z,radius,ticks,required}=stage.seal;
      const helping=stage.zones[1].slots.includes(game.party.slot);
      const inside=Math.hypot(x-me.p[0],z-me.p[1])<=radius;
      const hint=helping ? (inside ? t("اثبت","Hold") :
        direction(x,z)+" "+t("الختم البنفسجي","Violet seal")) : t("اصمد","Hold out");
      rows.unshift(hint+" · "+Math.floor(100*ticks/required)+"%");
    }
    if (stage.shelter) rows.unshift(t("الأمان","Shelter")+" · "+Math.ceil(stage.shelter.warning));
    if (stage.variant==="survival" && !stage.joined) rows.unshift(t("صمود","Survive")+" · "+Math.ceil(stage.remaining));
    if(frame.survival>0)rows.unshift(t("اصمد","Survive")+" · "+Math.ceil(6-frame.survival));
    else if(players.some(p=>!p.alive&&!p.rescued))
      rows.unshift(t("✚ اقترب لثانيتين","✚ Stay close 2s"));
    if(frame.preparing)rows.unshift(t("تجهيز الفريق…","Preparing party…"));
    hud.dataset.preparing=String(!!frame.preparing);
    hud.textContent = rows.join("\n");
    hud.hidden = game.mode !== "playing";
    if (new URLSearchParams(location.search).has("debug")) {
      hud.dataset.stage = JSON.stringify(stage);
      hud.dataset.allies = frame.units.filter(u=>u.team==="ally" && u.alive).length;
      hud.dataset.tick = frame.tick;
    }
  }
  function receive(s, msg) {
    if (msg.type === "ended") return fail(s);
    if (msg.type === "lobby") {
      code.hidden = ready.hidden = invite.hidden = false;
      code.textContent = msg.code;
      const me = msg.roster[msg.slot];
      s.raidLobby=!!msg.power;
      status.textContent = t("شارك الرمز قبل الجاهزية · تبدأ الجولة عند جاهزية الجميع",
        "Share the code first. Starts when everyone is ready.");
      const alone=friends&&msg.roster.length<2;
      if(alone)status.textContent=t("بانتظار صديق · اضغط الرمز لنسخه أو شارك الدعوة","Waiting for a friend · tap code to copy or share invite");
      if(msg.power){
        byId("coop-title").textContent=t("⚔ القوة والتحدي · راوند ","⚔ Power challenge · Round ")+msg.start;
        if(!alone)status.textContent=t("كل لاعب يحصل على غنائمه · الجاهزية تبدأ القتال","Personal loot · ready up to start");
      }
      ready.disabled = me.ready||alone;
      ready.textContent = me.ready ? t("بانتظار الفريق", "Waiting") : t("جاهز", "Ready");
      byId("coop-list").replaceChildren(...msg.roster.map(p=>{
        const row=document.createElement("span");
        row.textContent=(p.ready ? "✓ " : "◇ ")+p.nick+" · "+(isEnglish()?p.job:classes[p.job].name);
        row.style.display="block";
        return row;
      }));
    } else if (msg.type === "play") {
      s.token = msg.token;
      s.code = msg.code;
      s.attempt = 0;
      remember({ code: s.code, token: s.token });
      if (s.playing) return;
      game.authoritative = true;
      game.arenaSize = "large";
      game.discipline = msg.roster[msg.slot].job;
      game.avatarIndex = msg.roster[msg.slot].girl ? 2 : 0;
      const team = new Party(game, api, msg.roster.map(p => p.job), msg.slot, false, true, msg.roster);
      for (const p of team.players) p.hero.name = msg.roster[p.index].nick;
      if(msg.power)s.raid=raidView(game,api,msg,packet=>transmit(s,packet));
      s.playing = true;
      document.body.classList.add("coop", "dedicated");
      panel.close();
      startUi();
    } else if (msg.type === "frame" && s.playing) {
      game.party.receive(msg);
      if(s.raid)s.raid.receive(msg);
      updateHud(msg);
      if (msg.preparing && s.ackSocket!==s.socket) {
        const socket=s.ackSocket=s.socket;
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          if (session===s && s.socket===socket) transmit(s,{type:"drawn"});
        }));
      }
    }
  }
  function connect(s) {
    const endpoint = new URL(friends?"./team":"/team",location.href);
    endpoint.protocol=location.protocol==="https:"?"wss:":"ws:";
    const ws = s.socket = new WebSocket(endpoint);
    const timeout=setTimeout(()=>{if(session===s&&s.socket===ws&&ws.readyState===0)ws.close()},15000);
    ws.addEventListener("open",()=>clearTimeout(timeout));
    ws.addEventListener("close",()=>clearTimeout(timeout));
    ws.onopen = () => transmit(s, { coop: 1, create: !s.code, code: s.code, token: s.token,
      power:!!s.power,start:s.power||bag(game.account.state,game.discipline).checkpoint||1,
      kit:packKit(game),job: game.discipline, nick: byId("hero-name").value, girl: game.avatarIndex === 2, suit: game.account.equipped(game.discipline,game.progress) });
    ws.onmessage = evt => {
      if (session !== s || ws !== s.socket) return;
      try { receive(s, JSON.parse(evt.data)); }
      catch (e) { console.error(e); fail(s); }
    };
    ws.onclose = () => {
      if (session !== s || ws !== s.socket) return;
      if (!s.playing || ++s.attempt > 25) return fail(s);
      hud.textContent = t("إعادة الاتصال…", "Reconnecting…");
      s.timer = setTimeout(() => connect(s), Math.min(2000, s.attempt * 450));
    };
  }
  function join(info) {
    if (session || game.party) return;
    unlock();
    actions(false);
    status.textContent = t("جارٍ الاتصال…", "Connecting…");
    session = { ...info, attempt:0, seq:0, sent:-100, job:game.discipline, size:game.arenaSize, avatar:game.avatarIndex };
    connect(session);
  }
  byId("coop-close").onclick = () => session ? close() : panel.close();
  panel.oncancel = () => { if (session) close(); };
  byId("coop-create").onclick = () => join({power:raidStart});
  byId("coop-resume").onclick = () => join(restore());
  byId("coop-key").onpaste=e=>{
    const raw=e.clipboardData?.getData("text")||"";
    const key=(raw.match(/[?&]room=([a-z2-9]{8})/i)?.[1]||raw.replace(/[\s-]/g,"")).toUpperCase();
    if(validInvite.test(key)){e.preventDefault();byId("coop-key").value=key}
  };
  byId("coop-form").onsubmit = e => {
    e.preventDefault();
    const key = byId("coop-key").value.trim().toUpperCase();
    if (validInvite.test(key)) join({code:key});
    else status.textContent = t("الرمز ثمانية أحرف وأرقام", "Enter the eight-character code");
  };
  ready.onclick = () => transmit(session, { type:"ready" });
  async function copy(value){
    try{
      await navigator.clipboard.writeText(value);
      note.textContent=t("تم النسخ ✓","Copied ✓");
    }catch{
      note.textContent=value;note.style.userSelect="text";
    }
  }
  code.onclick=()=>copy(code.textContent);
  share.onclick=async()=>{
    const url=new URL(location.href);
    url.search="";
    url.hash="";
    url.searchParams.set("room",code.textContent);
    if(session?.raidLobby)url.searchParams.set("power","1");
    const text=t("وهج ٢ · رمز الغرفة ","WAHAJ II · Room ")+code.textContent;
    if(navigator.share){
      try{await navigator.share({title:"WAHAJ II",text,url:url.href});return}
      catch(err){if(err.name==="AbortError")return}
    }
    await copy(text+"\n"+url.href);
  };
  function input(s, keys) { transmit(s, { type:"input", seq:++s.seq, keys }); }
  return {
    close,
    pause() {
      if (session?.playing) input(session, controls({}));
      else legacy.pause();
    },
    frame(dt, real, keys, now) {
      const s = session;
      if (!s?.playing) return legacy.frame(dt, real, keys, now);
      const k = controls(game.paused||s.raid?.waiting ? {} : keys);
      if (now - s.sent >= 40 || k.light || k.skill || k.dodge || k.ult === 0 || game.paused) {
        input(s, k);
        s.sent = now;
      }
      game.party.render(real);
      s.raid?.render(real);
    },
  };
}


