import { classes } from "./embers.js";
import { roundsToHeal } from "./party.js";

const arrows = "→↘↓↙←↖↑↗";
const setText = (el, value) => {
  if (el.textContent !== value) el.textContent = value;
};

function makeRow(player, en) {
  const {hero, index, bot} = player;
  const row = document.createElement("div");
  row.className = "team-member";
  row.dataset.slot = index;
  row.innerHTML = '<span class="team-face"></span><span class="team-id"><bdi></bdi><small></small></span><strong></strong><i><b></b></i><em></em>';
  const [face, id, value, track, arrow] = row.children;
  const [name, zone] = id.children;
  const tile = document.querySelector('#practice-picks [data-job="'+hero.job+'"]');
  if (tile) {
    face.classList.toggle("starter",tile.classList.contains("starter"));
    face.style.cssText = tile.style.cssText;
  }
  face.dataset.number = index+1;
  const label = bot ? (en ? hero.job : classes[hero.job].name) : hero.name;
  name.textContent = label;
  row.title = label;
  return {row, player, zone, value, arrow, fill:track.firstChild};
}

// Runs on the existing HUD tick. Network and local parties share the same health data.
export function teamVitals(game) {
  const hud = document.createElement("aside");
  hud.id = "coop-hud";
  hud.hidden = true;
  hud.innerHTML = '<header><b>♥</b><span></span></header><div></div><footer></footer>';
  const [header, list, hint] = hud.children;
  const percent = document.getElementById("team-percent");
  let lastHealth, flash;
  const meta = document.getElementById("leftmeta");
  const bar = document.getElementById("topbar");
  document.body.append(hud);
  function position() {
    if (hud.hidden) return;
    const box = (innerWidth < innerHeight ? bar : meta).getBoundingClientRect();
    hud.style.setProperty("--team-top",Math.ceil(box.bottom + 5)+"px");
  }
  const observer = new ResizeObserver(position);
  observer.observe(meta);
  observer.observe(bar);
  window.addEventListener("resize",position);
  let current, rows, en, lastWave, lastWaiting = false;
  game.syncTeam = () => {
    const team = game.party;
    if (!team || game.mode !== "playing") {
      if (!hud.hidden) hud.hidden = true;
      if (current && !team) {
        current = rows = null;
        list.replaceChildren();
        hint.textContent = "";
        delete hud.dataset.preparing;
      }
      return;
    }
    const english = document.documentElement.lang === "en";
    if (team !== current || en !== english) {
      en = english;
      current = team;
      lastHealth = 1;
      lastWave = 0;
      lastWaiting = false;
      hud.setAttribute("aria-label",en ? "Team health" : "صحة الفريق");
      rows = team.players.filter(p => p.index !== team.slot).map(p => makeRow(p,en));
      list.replaceChildren(...rows.map(r => r.row));
    }
    if (hud.hidden) {
      hud.hidden = false;
      position();
    }
    // While the player's own hero is down, the same countdown says when they stand up again.
    const waiting = !!team.waits?.(team.players[team.slot]);
    if (game.wave !== lastWave || waiting !== lastWaiting) {
      lastWave = game.wave;
      lastWaiting = waiting;
      const left = roundsToHeal(lastWave);
      hud.dataset.remaining = left;
      setText(header.lastChild, waiting ? game.returnCue(true) : left === 1
        ? (en ? "Heal after this round" : "الشفاء بنهاية الجولة")
        : en ? "Heal in "+left+" rounds" : left === 2 ? "الشفاء بعد جولتين" : "الشفاء بعد "+left+" جولات");
    }
    const me = game.pilot();
    const health = me.alive ? Math.min(1,Math.max(0,me.hp/Math.max(1,me.maxHp))) : 0;
    if (health < lastHealth-.001) {
      percent.classList.add("lost-hp");
      clearTimeout(flash);
      flash=setTimeout(()=>percent.classList.remove("lost-hp"),620);
    }
    lastHealth=health;
    setText(percent,Math.ceil(health*100)+"%");
    for (const r of rows) {
      const {hero, index, aid, rescued} = r.player;
      const offline = team.connections?.[index] === false;
      const survival = team.survival > 0;
      const ratio = hero.alive ? hero.hp / Math.max(1,hero.maxHp)
        : survival ? team.survival / 6 : rescued ? 0 : aid / 2;
      const pct = Math.min(100,Math.max(0,hero.alive ? Math.ceil(100*ratio) : Math.floor(100*ratio)));
      const state = !hero.alive ? "down" : ratio <= .25 ? "critical" : "alive";
      const angle = Math.atan2(hero.pos.z-me.pos.z,hero.pos.x-me.pos.x)+(game.viewYaw ?? Math.PI/4);
      setText(r.arrow,offline ? "×" : arrows[Math.round(angle*4/Math.PI)&7]);
      setText(r.zone,team.zoneLabels?.[index] || "");
      setText(r.value,hero.alive ? (state==="critical" ? "! " : "")+pct+"%"
        : survival ? "✚ "+Math.ceil(6-team.survival)+"s" : rescued ? "—" : "✚ "+pct+"%");
      const steered = index === team.steer;
      if (r.row.classList.contains("steered") !== steered) r.row.classList.toggle("steered",steered);
      if (r.row.dataset.state !== state) r.row.dataset.state = state;
      if (r.last !== pct) {
        r.fill.style.transform = "scaleX("+pct/100+")";
        r.last = pct;
      }
    }
  };
  return {hud, hint};
}
