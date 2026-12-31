import {teamVitals} from "./team-vitals.js";
import {packKit,packFloors} from "./raid.js";
import {bag} from "./gear.js";
import {openFloor} from "./floors.js";
import {raidView} from "./raid-play.js";
import { setStage } from "./arena.js";
import { Party, controls } from "./party.js";
import { classes } from "./embers.js";
import { ne as Mesh, De as Basic, _n as Ring, cs as Gem } from "./three-runtime.js";
import {fillIn,tr} from "./locale.js";

const byId = id => document.getElementById(id);
const cacheKey = "wahaj-dedicated";
const validInvite = /^[A-HJ-NP-Z2-9]{8}$/;
const isEnglish = () => document.documentElement.lang === "en";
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
  document.body.append(panel);
  return { open, panel };
}

export function setupCoop(legacy, game, api, startUi, unlock) {
  const {hud,hint} = teamVitals(game);
  const network=document.querySelector('meta[name="wahaj-lan"]');
  if(!network)return legacy;
  const friends=network.content==="playtest";
  if(friends)document.documentElement.classList.add("friends");
  const { open, panel } = setupPanel();
  const status = byId("coop-status"), code = byId("coop-code"), ready = byId("coop-ready");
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
  share.textContent=tr("مشاركة الدعوة");
  code.setAttribute("aria-label",tr("نسخ رمز الغرفة"));
  let session;
  function actions(show) {
    byId("coop-actions").hidden = !show;
    ready.hidden = code.hidden = invite.hidden = true;note.textContent="";
    byId("coop-list").textContent = "";
    byId("coop-resume").hidden = !restore()?.token;
  }
  byId("open-room").addEventListener("click", () => {
    open.textContent = friends?tr("أونلاين · غرفة برمز (٢–٤)"):tr("مغامرة الخادم · ١–٤");
  });
  let raidStart=0;
  game.openRaid=n=>{raidStart=n;showRoom()};
  open.onclick = () => {raidStart=0;showRoom()};
  function showRoom(){
    byId("room").close();
    byId("coop-title").textContent = raidStart?tr("⚔ القوة والتحدي · أونلاين"):open.textContent;
    byId("coop-key").placeholder = tr("رمز الغرفة","invite-code");
    byId("coop-key").setAttribute("aria-label", byId("coop-key").placeholder);
    byId("coop-create").textContent = tr("إنشاء غرفة خاصة");
    byId("coop-join").textContent = tr("انضمام");
    byId("coop-close").textContent = tr("رجوع");
    byId("coop-resume").textContent = tr("استعادة الاتصال");
    status.textContent = tr("التقدّم مشترك في هذه الجلسة · لا يتوقف القتال عند الإيقاف المؤقت");
    if(raidStart)status.textContent=tr("أنشئ غرفة وشارك الرمز. نبدأ من طابق وصل إليه الجميع، ولكل لاعب عتاده وغنائمه.");
    actions(true);
    if(validInvite.test(byId("coop-key").value)){
      status.textContent=tr("وصلتك دعوة · اضغط انضمام");
      if(new URLSearchParams(location.search).get("power")==="1")
        status.textContent=tr("دعوة للقوة والتحدي · اضغط انضمام");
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
    status.textContent = tr("تعذّر الاتصال أو انتهت الغرفة");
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
    const rows = [];
    const team = game.party;
    team.connections = connected;
    team.zoneLabels = players.map((_,i) => {
      const zone = stage.zones.find(z => z.slots.includes(i));
      if (!zone) return "";
      if (zone.open) return " ✓";
      return zone.goal ? (zone.goal.kind==="path"?" ◎":" ●")+zone.goal.count+"/2" : " ⚔"+zone.left;
    });
    if(localZone && !goal && !localZone.open) rows.push(tr("منطقتك")+team.zoneLabels[team.slot]);
    if (stage.zones.length) rows.unshift(tr("التقاء") + " · " + Math.ceil(stage.remaining));
    if(goal){
      const inside=Math.hypot(goal.x-me.p[0],goal.z-me.p[1])<=goal.radius;
      const hint=goal.kind==="path"?tr("اعبر الحلقة"):
        inside?tr("هاجم هنا"):tr("بلورة الجزيرة");
      rows.unshift((inside?"●":direction(goal.x,goal.z))+" "+hint+" · "+goal.count+"/2");
    }
    if(localZone?.open)rows.unshift(tr("الطريق مفتوح · ساعد فريقك"));
    if(stage.seal){
      const {x,z,radius,ticks,required}=stage.seal;
      const helping=stage.zones[1].slots.includes(game.party.slot);
      const inside=Math.hypot(x-me.p[0],z-me.p[1])<=radius;
      const hint=helping ? (inside ? tr("اثبت") :
        direction(x,z)+" "+tr("الختم البنفسجي")) : tr("اصمد");
      rows.unshift(hint+" · "+Math.floor(100*ticks/required)+"%");
    }
    if (stage.shelter) rows.unshift(tr("الأمان")+" · "+Math.ceil(stage.shelter.warning));
    if (stage.variant==="survival" && !stage.joined) rows.unshift(tr("صمود")+" · "+Math.ceil(stage.remaining));
    if(frame.survival>0)rows.unshift(tr("اصمد","survive")+" · "+Math.ceil(6-frame.survival));
    else if(players.some(p=>!p.alive&&!p.rescued))
      rows.unshift(tr("✚ اقترب لثانيتين"));
    if(session?.raid?.notice)rows.unshift(session.raid.notice);
    if(frame.preparing)rows.unshift(tr("تجهيز الفريق…"));
    hud.dataset.preparing=String(!!frame.preparing);
    const notices = rows.join("\n");
    if (hint.textContent !== notices) hint.textContent = notices;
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
      status.textContent = tr("شارك الرمز قبل الجاهزية · تبدأ الجولة عند جاهزية الجميع");
      const alone=friends&&msg.roster.length<2;
      if(alone)status.textContent=tr("بانتظار صديق · اضغط الرمز لنسخه أو شارك الدعوة");
      if(msg.power){
        byId("coop-title").textContent=tr("⚔ القوة والتحدي · الطابق ")+msg.start;
        // One room starts on one floor: the highest that every player has reached. Say so when it is not the one asked for.
        const mine=s.power||openFloor(bag(game.account.state,game.discipline));
        if(!alone)status.textContent=msg.start<mine?fillIn(tr("نبدأ من الطابق {n}: وصل إليه كل الفريق"),{n:msg.start}):tr("لكل لاعب غنائمه · اضغطوا جاهز لبدء القتال");
      }
      ready.disabled = me.ready||alone;
      ready.textContent = me.ready ? tr("بانتظار الفريق") : tr("جاهز");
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
      // The trial itself starts after the team exists, so its heroes are built by the rules of the mode first.
      game.powerRoom = !!msg.power;
      let team;
      try { team = new Party(game, api, msg.roster.map(p => p.job), msg.slot, false, true, msg.roster); }
      finally { game.powerRoom = false; }
      for (const p of team.players) p.hero.name = msg.roster[p.index].nick;
      if(msg.power)s.raid=raidView(game,api,msg,packet=>transmit(s,packet));
      s.job = game.discipline;
      game.chooseHero?.(s.job);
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
      power:!!s.power,start:s.power||openFloor(bag(game.account.state,game.discipline)),
      kit:packKit(game),floors:packFloors(game),job: game.discipline, nick: byId("hero-name").value, girl: game.avatarIndex === 2, suit: game.account.equipped(game.discipline,game.progress) });
    ws.onmessage = evt => {
      if (session !== s || ws !== s.socket) return;
      try { receive(s, JSON.parse(evt.data)); }
      catch (e) { console.error(e); fail(s); }
    };
    ws.onclose = () => {
      if (session !== s || ws !== s.socket) return;
      if (!s.playing || ++s.attempt > 25) return fail(s);
      hint.textContent = tr("إعادة الاتصال…");
      s.timer = setTimeout(() => connect(s), Math.min(2000, s.attempt * 450));
    };
  }
  function join(info) {
    if (session || game.party) return;
    unlock();
    actions(false);
    status.textContent = tr("جارٍ الاتصال…");
    session = { ...info, attempt:0, seq:0, sent:-100, job:game.discipline, size:game.arenaSize, avatar:game.avatarIndex };
    connect(session);
  }
  // Without a fight the home screen gets its own hero back.
  const leave = () => { session ? close() : panel.close(); game.returnHero?.(); };
  byId("coop-close").onclick = leave;
  panel.oncancel = (event) => { event.preventDefault(); leave(); };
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
    else status.textContent = tr("الرمز ثمانية أحرف وأرقام");
  };
  ready.onclick = () => transmit(session, { type:"ready" });
  async function copy(value){
    try{
      await navigator.clipboard.writeText(value);
      note.textContent=tr("تم النسخ ✓");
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
    const text=tr("وهج · رمز الغرفة ")+code.textContent;
    if(navigator.share){
      try{await navigator.share({title:"Wahj",text,url:url.href});return}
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
      if (now - s.sent >= 40 || k.light || k.second || k.skill || k.dodge || k.ult === 0 || game.paused) {
        input(s, k);
        s.sent = now;
      }
      game.party.render(real);
    },
  };
}


