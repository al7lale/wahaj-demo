import {comboPips,dressActions,cooldown as cool,charge as chargeRing,meter,setFill} from "./action-hud.js";
import {bindChests} from "./coffers.js";
import {bindArmory} from "./armory.js";
import {strip,applyGear,attach} from "./regalia.js";
import * as rounds from "./rounds.js";
import {watch} from "./pursuit.js";
import {decorate,venues} from "./sanctums.js";
import {bindPodium} from "./podium.js";
import * as prize from "./bonus.js";
import {bindPower} from "./power-menu.js";
import {bindChestPick} from "./chest-pick.js";
import {bindFarm,drop,clearLoot} from "./loot.js";
import {startTrial,finishWave,choose,bindTrials,colors,grade} from "./trials.js";
import {seal,seals as marks,strike} from "./marks.js";
import {arm,crown,cover,strain,bossDamage,metamorph,script,conduct,masters,masterName,hues,tempo} from "./duels.js";
import {telegraph,ringFront,ringReach,ringBand,sweepWarnings,clearWarning} from "./danger.js";
import {planFor,enlist,tactics,charge,defend} from "./squad.js";
import {spire, seals, chooseMove} from "./spire.js";
import {dawn,dawnSkill,dawnPose,playChord,resonate,echoNote} from "./dawn-heroes.js";
import {endTrail} from "./trail.js";
import {chapters,beginChapter,finishChapter,mirror,dawnTick,bindDawn} from "./dawn.js";
import {bindQuest} from "./quest.js";
import {ShadowSmoke,bonds,eyeResources,flareTime,freeSlot,settleSlots,shade,shroud,shrouded,tendShadow,unshroud,validSlot} from "./shadow.js";
import {radiance,edgeLight,still,edgeTone,shadowPool,realmSky,lit,contactMaterial} from "./radiance.js";
import * as balance from "./balance.js";
import {finish,surfaceOf} from "./surfaces.js";
import { landscapeEvent, clearLandscapeEvent, edgeColor } from "./hazards.js";
import { controlLayout } from "./control-layout.js";
import {en as english,tr,localize,heroLabel} from "./locale.js";
import {showFailure} from "./failure.js";
import { kingdoms,lateIds,mantle,drift } from "./realms.js";
import { groundHeight, groundWarning } from "./arena.js";
import { warmup } from "./warmup.js";
import { minimap } from "./minimap.js";
import { arenaSpread, reachSpread, arenaView, challengeLabel, setStage, steer, tickStage } from "./arena.js";
import { secondSkills, castSecond } from "./second.js";
import { adorn, flourish, tendFinery, refit } from "./finery.js";
import { shedCosmetics, tallCosmetics, tendCosmetics } from "./cosmetic-art.js";
import { weaponSeat, weaponShape } from "./seats.js";
import * as boons from "./boons.js";
import { soften, wearOf } from "./wares.js";
import { potionBelt } from "./belt.js";
import { tuningDefaults, setupTuning, secondKey, qualityGovernor, renderRatio, smoothEdges } from "./tuning.js";
import { clearIdentitySpares, costumeBerth, crownTop, dressGuardian, enemyMark, equipInsignia, evolveLook, harness, hasIdentity, identityCape, identityDye, identityFrame, identityPose, identityWear, masterTone, releaseShapes, trimWeapon, undressGuardian, undressIdentity } from "./insignia.js";
import { cameraRig } from "./camera.js";
import { createHorizon } from "./horizon.js";
import { rigFor, carvedRelief, carvedFloor, carvedKerb, ambientMotes } from "./atmosphere.js";
import { ringShapes, ringColors, ringPulse } from "./rings.js";
import { SparkPool, MeshPool, ScorchPool, BladeTrails, BondAura, bandGeometry, shapeBand, strikeBurst, jobStrike, energy, ribbonMaterial, shockMaterial, auraMaterial, bondBlue } from "./impact.js";
import { setupCoop } from "./coop.js";
import { record, setupSeason, showContinue } from "./season.js";
import { icon, iconOnce, milestone, costume } from "./journey.js";
import { boost, boosts, boostTint, chip } from "./boost-art.js";
import { rich } from "./chest-art.js";
import { setupRooms } from "./rooms.js";
import {profile,available,award} from "./progression.js";
import {add as addTokens,battleReward,freshFight,some as someTokens} from "./tokens.js";
import { artShapes, dyeScythe, emblemFX, signatureWeapon, missile, elementalFX } from "./arts.js";
import {setupPanels} from "./player-panel.js";
import {guestProfile,cleanName} from "./guest-save.js";
import {bindHomeBoard,noteRun} from "./home-board.js";
import {bindGuide,wantsGuide} from "./guide.js";
import {conductor,trackFor,hold,ducker,pausable} from "./music.js";
import { setupLobby } from "./lobby.js";
import {answers,boastGap,callGap,lowHealth,praise,shuffler,voiceNotes,women} from "./hype.js";
import {bossVoiceOf,extras,spokenLine,spokenLines,talkOf,teamWords,ultMood,wanted} from "./voice-extra.js";
import {clipPlayer,voiceTurns} from "./voice-clips.js";
import {closeSheets,modeOf} from "./menu.js";
import {bindCutIn,stripTime} from "./cutin.js";
import {bindTakeover} from "./takeover.js";
import {returnRound} from "./party.js";
import {bindFreed} from "./freed.js";
import {chainGuard,markOf,markSaved,veiled} from "./tasks.js";
import {bindBlessings,blessings,blessAttack,blessCrit,blessGuard,blessSpeed,blessingChips,cleanBlessings,dueAfter,growLife,offerBlessing,wantsCards} from "./blessings.js";
import {bindCoach,softHit} from "./coach.js";
import {bindBook} from "./guardian-book.js";
import {inSight,lookAngle,onScreen,sight} from "./aim.js";
import {playCue,pitchOf} from "./boss-cues.js";
import {cleanOptions} from "./guest-save.js";
import {ribbonOf,strokeOf,strokeShapes,strikeMark,shed} from "./strokes.js";
import {embersOf,flashAt,lendLamp,lights,look,polished,room,weigh} from "./polish.js";
import {comboOf,moveOf,steps as comboSteps,strikePose,swingFor} from "./combos.js";
import {framePacer,freeMaterials,measurePage,onePass,ownShadow,pageHeight,pageWidth,programKeeper,restShadows,setHidden,sharedShadows} from "./steady.js";
const preferences = {
  ...tuningDefaults,
  quality: "auto",
  music: true,
  voices: true,
  spirit:true,
  motion: !globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
  "fps-toggle": false,
  "minimap-toggle": true,
};
let storage;
try {
  storage = localStorage;
  Object.assign(preferences, cleanOptions(JSON.parse(storage.getItem("wahaj-ii-options"))));
  if (!storage.getItem("wahaj-cap-60")) {
    if (!preferences.cap) {
      preferences.cap = 60;
      storage.setItem("wahaj-ii-options", JSON.stringify(preferences));
    }
    storage.setItem("wahaj-cap-60", "1");
  }
} catch {}
import {
  classes,
  tree,
  readProgress,
  buy,
  price,
  saveProgress,
  difficulty,
  rareRealm,
  resonance,
} from "./embers.js";
import {
  R,
  hi,
  gt,
  Ei,
  ie,
  zr,
  ne,
  Tn,
  De,
  Ot,
  H0,
  q0,
  Nr,
  Xh,
  ls,
  We,
  Qe,
  on,
  _n,
  at,
  Rt,
  Dt,
  $t,
  ui,
  Hs,
  cs,
  jr,
  Et,
  yt,
  Qa,
  Ja,
  w_,
  xn,
  o_,
  Gr,
  _h,
  xh,
  an,
  Yn,
  wi,
  v0,
  rh,
  ih,
  M0,
  kt,
} from "./three-runtime.js";
let nn = null,
  Xn = null,
  Ti = !1,
  vr = null;
function a_() {
  if (nn) return nn;
  const s = window.AudioContext || window.webkitAudioContext;
  if (!s) return null;
  try {
    ((nn = new s()),
      (Xn = nn.createGain()),
      (Xn.gain.value = Ti ? 0 : preferences.master / 200),
      Xn.connect(masterChain(nn)));
  } catch {
    nn = null;
  }
  return nn;
}
// Layered hits can stack past full scale. Compress the bus, trim the make-up
// gain, then round anything left off below 0 dB so the output never clips.
function masterChain(audio) {
  const squeeze = audio.createDynamicsCompressor(), trim = audio.createGain(), ceiling = audio.createWaveShaper();
  squeeze.threshold.value = -12;
  squeeze.knee.value = 10;
  squeeze.ratio.value = 8;
  squeeze.attack.value = 0.003;
  squeeze.release.value = 0.16;
  trim.gain.value = 0.68;
  const curve = new Float32Array(1025);
  for (let i = 0; i < curve.length; i++) {
    const x = i / 512 - 1, a = Math.abs(x);
    curve[i] = Math.sign(x) * (a < 0.7 ? a : 0.7 + 0.27 * Math.tanh((a - 0.7) / 0.27));
  }
  ceiling.curve = curve;
  squeeze.connect(trim).connect(ceiling).connect(audio.destination);
  return squeeze;
}
function Mr() {
  const s = a_();
  s && s.state === "suspended" && s.resume().catch(() => {});
}
function Lc() {
  return Ti;
}
function il(s) {
  ((Ti = s), Xn && (Xn.gain.value = Ti ? 0 : preferences.master / 200));
  try {
    localStorage.setItem("wahaj-mute", Ti ? "1" : "0");
  } catch {}
}
function Dc() {
  return (il(!Ti), Ti);
}
function l_() {
  try {
    localStorage.getItem("wahaj-mute") === "1" && il(!0);
  } catch {}
}
// Everything sounds inside the fight unless it names another way out. Music and menu taps do.
const fightBus = pausable({
  now: () => nn.currentTime,
  bus() { const g = nn.createGain(); g.connect(Xn); if (polished) room(nn, g, Xn); return g; },
});
const fightOut = () => nn && Xn ? fightBus.out() : null;
// Windows and buttons. While the fight is held or over they answer on the master bus.
const menuTone = (s, e, t, n, i, r = 0, level = preferences.effectsLevel) => xt(s, e, t, n, i, r, level, Xn);
const pageTone = (...args) => (fightBus.held || fight?.mode !== "playing" ? menuTone : xt)(...args);
function en(s, e, t, n, i, r = "bandpass", o = 0, level=preferences.effectsLevel, out=null) {
  i *= level/100;
  const a = nn,
    l = out ?? fightOut();
  if (!a || !l) return;
  if (!vr) {
    vr = a.createBuffer(1, a.sampleRate, a.sampleRate);
    const p = vr.getChannelData(0);
    for (let g = 0; g < p.length; g++) p[g] = Math.random() * 2 - 1;
  }
  const c = a.createBufferSource();
  c.buffer = vr;
  const h = a.createBiquadFilter();
  ((h.type = r), (h.Q.value = n));
  const u = a.createGain(),
    d = a.currentTime + o;
  (h.frequency.setValueAtTime(Math.max(40, e), d),
    h.frequency.exponentialRampToValueAtTime(Math.max(40, t), d + s),
    u.gain.setValueAtTime(1e-4, d),
    u.gain.exponentialRampToValueAtTime(Math.max(1e-4, i), d + 0.012),
    u.gain.exponentialRampToValueAtTime(1e-4, d + s),
    c.connect(h),
    h.connect(u),
    u.connect(l),
    c.start(d, Math.random() * 0.4),
    c.stop(d + s + 0.05));
  if (out && out !== Xn) hold(l, c, u);
  return c;
}
function xt(s, e, t, n, i, r = 0, level=preferences.effectsLevel, out=null) {
  i *= level/100;
  const o = nn,
    a = out ?? fightOut();
  if (!o || !a) return;
  const l = o.createOscillator();
  l.type = n;
  const c = o.createGain(),
    h = o.currentTime + r;
  (l.frequency.setValueAtTime(Math.max(30, e), h),
    l.frequency.exponentialRampToValueAtTime(Math.max(30, t), h + s),
    c.gain.setValueAtTime(1e-4, h),
    c.gain.exponentialRampToValueAtTime(Math.max(1e-4, i), h + 0.01),
    c.gain.exponentialRampToValueAtTime(1e-4, h + s),
    l.connect(c),
    c.connect(a),
    l.start(h),
    l.stop(h + s + 0.05));
  if (out && out !== Xn) hold(a, l, c);
}
// The scream has a group of its own: everybody waits for it and nobody ends it.
const tagOf = moment => moment === "fall" ? "scream" : "boss";
// One of the boss's three moments: the recording, or the drawn roar when the file cannot be played.
// `dropped` is told when the line was called off before it began.
function bossVoice(moment, take, wave, clock, dropped, job = "boss") {
  if (moment === "enter" && nn?.state === "suspended") {
    // The first tap of a visit has only just woken the audio. The laugh follows a moment later, unless it was hushed by then.
    const mine = waking = { dropped };
    nn.resume().then(() => { if (waking === mine) { waking = null; bossVoice(moment, take, wave, clock, dropped, job); } }).catch(() => {});
    return;
  }
  if (!mayShout()) return;
  // The first picture of a fight can take seconds on a cold start. The boss's lateness is counted on the fight's own clock,
  // which stands still meanwhile, so the opening laugh of a tower or a rush is not dropped.
  // The last blow of a run may already have won it. That scream is still heard.
  const allowed = moment === "fall" ? () => mayShout() && !!fight && screamFits(fight) : inFight, tag = tagOf(moment);
  turns.ask(tag, () => voiceClips().play(job, moment, { take, tag, clock, allowed, dropped, late: moment === "low" ? undefined : 1.5, synth: () => bossRoar(moment, wave) }), { allowed, dropped });
}
// A pair of detuned vocal folds, filtered into vowel bands. Keep voices on the mute bus.
function bossRoar(moment, wave) {
  if (!mayShout()) return;
  const defeated = moment === "fall", tag = tagOf(moment);
  const track = source => { drawn.set(source, tag); source.onended = () => drawn.delete(source); };
  const pitch = [0.89, 1.12, 0.98, 1.24][wave % 4];
  const syllables = defeated
    ? [[0, .95, 185, 408, 49],[.19,.92,158,244,42]]
    : [
        [0, .19, 107, 197, 89],
        [.235, .2, 114, 217, 96],
        [.475, .21, 94, 183, 87],
        [.735, .40, 91, 153, 52],
      ];
  const lead = fading();
  for (const [wait, duration, lo, peak, end] of syllables) {
    const delay = lead + wait, at = nn.currentTime + delay;
    const mouth = nn.createGain();
    mouth.gain.setValueAtTime(0, at);
    mouth.gain.linearRampToValueAtTime((defeated?.24:.41)*preferences.effectsLevel/100, at + 0.035);
    mouth.gain.linearRampToValueAtTime((defeated?.17:.27)*preferences.effectsLevel/100, at + duration * 0.52);
    mouth.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    mouth.connect(fightOut());
    for (const [freq, width, level] of [
      [620, 3, 0.87],
      [1140, 4, 0.49],
      [2420, 5, 0.16],
    ]) {
      const formant = nn.createBiquadFilter(),
        mix = nn.createGain();
      formant.type = "bandpass";
      formant.Q.value = width;
      formant.frequency.setValueAtTime(freq * pitch, at);
      formant.frequency.exponentialRampToValueAtTime(freq * (defeated ? 0.51 : 0.82), at + duration);
      mix.gain.value = level;
      formant.connect(mix).connect(mouth);
      for (const ratio of [1, 0.506]) {
        const osc = nn.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(lo * ratio * pitch, at);
        osc.frequency.exponentialRampToValueAtTime(peak * ratio * pitch, at + duration * 0.19);
        osc.frequency.exponentialRampToValueAtTime(end * ratio * pitch, at + duration);
        osc.connect(formant);
        osc.start(at);
        osc.stop(at + duration);
        track(osc);
      }
    }
    const breath = en(duration, 1300, 290, 1.2, 0.08, "bandpass", delay);
    if (breath) track(breath);
  }
}
// The setting silences the spoken part only. Bubbles are drawn elsewhere and never ask.
const mayShout = () => !!nn && !!Xn && !Ti && preferences.voices && nn.state === "running";
// A scream belongs to the fight and to its victory, never to the home screen or a defeat.
const screamFits = game => game.mode !== "title" && game.mode !== "defeat";
const inFight = () => mayShout() && fight?.mode === "playing";
let shouts, musicBus, duckMusic, fight, waking = null;
// How long a recording that was cut can still be heard. A stopped audio clock is silent anyway.
const fading = () => nn?.state === "running" && shouts?.fading() || 0;
// Drawn voices that are still sounding, each with its group.
const drawn = new Map();
const heard = tag => (tag === undefined ? drawn.size > 0 : [...drawn.values()].includes(tag)) || !!shouts?.busy(tag);
// Every spoken line passes here, so one waits for another or takes its place.
const turns = voiceTurns({ sounding: heard, hush: hushVoices });
// All themes meet here, so one gain can step back while a hero speaks.
function musicOut() {
  if (!musicBus) {
    musicBus = nn.createGain();
    musicBus.connect(Xn);
    duckMusic = ducker(musicBus.gain);
  }
  return musicBus;
}
function voiceClips() {
  return shouts ??= clipPlayer({
    audio: nn, extra: extras, lang: english ? "en" : "ar", out: fightOut, volume: () => preferences.effectsLevel / 100,
    allowed: inFight,
    duck: (from, to) => { musicOut(); duckMusic(from, to); },
    unduck: at => duckMusic?.release(at),
    get: async path => { const file = await fetch(path); if (!file.ok) throw Error(path); return file.arrayBuffer(); },
  });
}
// Leaving a fight or switching the voices off ends every shout, also one that is still loading.
// With a tag ("team", "boss", "scream") only that group makes way for somebody more important.
function hushVoices(tag) {
  if (waking && (tag === undefined || tag === "boss")) { const { dropped } = waking; waking = null; dropped(); }
  turns.clear(tag);
  shouts?.stop(tag);
  for (const [osc, group] of drawn) if (tag === undefined || group === tag) { osc.stop(); drawn.delete(osc); }
}
// Does anybody still sound? The fight's own clock plans the turns, this catches a file that was read late.
// With a tag only that group is asked.
const speaking = tag => mayShout() && (heard(tag) || turns.waiting(tag));
// The heroes of this fight, decoded before the first shout. startRun() has ended the old voices already,
// and a boss who opens the fight is speaking by now.
function warmVoices(game) {
  fight = game;
  if (!nn || !preferences.voices) return;
  // The names of the powers everybody carries now, the calls for help, and one encouragement each.
  const cast = game.party ? game.party.players.map(p => ({ job: p.hero.job, loadout: p.controller?.loadout })) : [{ job: game.active()?.job ?? game.discipline, loadout: game.loadout }];
  const more = wanted(cast.map(x => ({ ...x, own: classes[x.job]?.ult })), null).filter(([, mood]) => game.party || mood.startsWith("ult-"));
  voiceClips().preload([...cast.map(x => x.job), "boss"], more);
}
// One short shout: the hero's recording, or the drawn voice of hype.js when the file cannot be played.
function heroVoice(hero, mood, tag = "", take = 0, dropped) {
  if (!mayShout()) return;
  // A deep voice is lifted when the hero is played as the girl.
  const rate = hero.heroId === "noura" && !women.includes(hero.job) ? 1.16 : 1;
  turns.ask(tag, () => voiceClips().play(hero.job, mood, { rate, take, tag, dropped, synth: () => drawnVoice(hero, mood, tag) }), { allowed: inFight, dropped });
}
function drawnVoice(hero, mood, tag) {
  if (!mayShout()) return;
  const base = nn.currentTime + fading();
  for (const { at, time, tone, from, peak, to, mouth, level, over, shine } of voiceNotes(hero.job, mood, hero.heroId === "noura")) {
    const start = base + at, end = start + time, osc = nn.createOscillator(), out = nn.createGain();
    osc.type = tone;
    osc.frequency.setValueAtTime(from, start);
    osc.frequency.exponentialRampToValueAtTime(peak, start + time * 0.35);
    osc.frequency.exponentialRampToValueAtTime(to, end);
    // A quiet second partial gives each throat its own colour.
    const upper = nn.createOscillator(), colour = nn.createGain();
    upper.type = "sine";
    upper.frequency.setValueAtTime(from * over, start);
    upper.frequency.exponentialRampToValueAtTime(peak * over, start + time * 0.35);
    upper.frequency.exponentialRampToValueAtTime(to * over, end);
    colour.gain.value = shine;
    upper.connect(colour).connect(out);
    out.gain.setValueAtTime(0, start);
    out.gain.linearRampToValueAtTime(level * preferences.effectsLevel / 100, start + 0.025);
    out.gain.linearRampToValueAtTime(level * 0.7 * preferences.effectsLevel / 100, start + time * 0.6);
    out.gain.linearRampToValueAtTime(0, end);
    mouth.forEach((hz, i) => {
      const shape = nn.createBiquadFilter(), mix = nn.createGain();
      shape.type = "bandpass";
      shape.frequency.value = hz;
      shape.Q.value = 3 + i * 2;
      mix.gain.value = i ? 0.8 : 1.5;
      osc.connect(shape).connect(mix).connect(out);
    });
    out.connect(fightOut());
    osc.start(start);
    osc.stop(end);
    drawn.set(osc, tag).set(upper, tag);
    upper.start(start);
    upper.stop(end);
    osc.onended = () => {
      drawn.delete(osc);
      drawn.delete(upper);
      out.disconnect();
    };
  }
}
const seconds = (time) => Math.floor(time) + tr(" ث");
// Paused here, or held by the host's pause.
const halted = game => game.paused || !!game.party?.frozen;
// Short adaptive Hijaz phrases. Schedule against the audio clock to avoid frame jitter.
let airTime=0;
function ambience(game) {
  if(!nn || Ti || halted(game) || game.mode!=="playing" || nn.currentTime<airTime || !preferences.ambience)return;
  const [a,b,interval]=({gold:[450,250,2.7],snow:[1100,380,2.3],volcano:[120,56,1.35],forest:[760,1540,2.1],desert:[300,860,3.2],sky:[850,1700,3],castle:[140,350,3.7],ocean:[270,100,2],cavern:[1540,1950,2.2],cosmic:[700,80,4]})[game.realm]||[170,280,3];
  en(interval,a,b,1.6,.075,"bandpass",0,preferences.ambience);
  if(game.realm==="forest")xt(.24,1350,1840,"sine",.026,.5,preferences.ambience);
  airTime=nn.currentTime+interval;
}
const melody = [0, 7, 12, 13, 16, 13, 12, 7, 8, 7, 5, 4, 1, 4, 1, 0];
let maestro, scored;
// One round step. The boss theme lives in music.js.
function roundStep(beat, delay, out) {
    const game = scored, intense = game.stormT > 0, period = intense ? 0.22 : 0.32;
    const root = game.eclipseOn ? 98 : game.realm === "snow" ? 130.81 : 110;
    const pitch = root * 2 ** (melody[beat % 16] / 12);
    if (beat % 2 === 0 || intense) xt(0.54, pitch * 2, pitch * 1.995, "triangle", 0.064, delay, preferences.musicLevel, out);
    if (beat % 4 === 0) {
      xt(1.38, root / 2, root / 2, "sine", 0.12, delay, preferences.musicLevel, out);
      xt(0.19, 132, 44, "sine", 0.19, delay, preferences.musicLevel, out);
    } else if (intense && beat % 2 === 1) en(0.075, 850, 260, 0.8, 0.064, "bandpass", delay, preferences.musicLevel, out);
    return period;
}
function score(game) {
  scored = game;
  if (!nn || Ti || !preferences.music || halted(game) || nn.state !== "running") return maestro?.hush();
  maestro ??= conductor({
    now: () => nn.currentTime,
    bus() { const g = nn.createGain(); g.gain.value = 0; g.connect(musicOut()); return g; },
    play([voice, time, from, to, level], delay, out) {
      if (voice === "noise") en(time, from, to, 0.9, level, "bandpass", delay, preferences.musicLevel, out);
      else xt(time, from, to, voice, level, delay, preferences.musicLevel, out);
    },
    round: roundStep,
  });
  maestro.play(trackFor(game));
}
function artSound(kind) {
  const notes = {
    bolt: [1680, 90],
    wind: [220, 960],
    quake: [114, 34],
    fire: [150, 72],
    volcano: [65, 32],
    gravity: [440, 42],
    dark: [320, 86],
    ice: [990, 1580],
  };
  const [a, b] = notes[kind];
  for (let j = 0; j < 3; j++) {
    xt(0.45, a * (1 + j * 0.12), b, kind === "ice" || kind === "dark" ? "triangle" : "sine", 0.104, j * 0.18);
    if (kind === "wind" || kind === "fire" || kind === "bolt")
      en(0.38, a * 4, b * 2, 1, 0.16, "bandpass", j * 0.2);
  }
}
// Elemental tails sit above the shared thump, so each weapon type is audible.
const strikeTail = {
  blade: k => { en(.05, 5200, 2600, 1.1, .1 * k, "highpass"); xt(.09, 1850, 1240, "triangle", .035 * k); },
  fire: k => { en(.3, 900, 190, .7, .17 * k, "lowpass"); en(.14, 2600, 700, 1.4, .07 * k, "bandpass", .03); },
  ice: k => { xt(.24, 2640, 2420, "sine", .045 * k); xt(.2, 3520, 3300, "sine", .03 * k, .025); en(.07, 6200, 4200, 1.4, .08 * k, "highpass"); },
  bolt: k => { en(.07, 3200, 6800, .8, .15 * k, "highpass"); xt(.07, 1500, 210, "square", .03 * k); },
  wind: k => en(.2, 700, 2900, 1.6, .15 * k),
  dark: k => { xt(.28, 210, 62, "triangle", .12 * k); xt(.22, 432, 316, "sine", .05 * k, .02); },
  quake: k => { en(.26, 260, 60, .6, .28 * k, "lowpass"); xt(.24, 74, 34, "sine", .2 * k); },
};
// A distinct fanfare for a boss that joins the team: a drum, a swelling open
// fifth, then a bright rising run. The three-note bond chime plays on top.
function bondFanfare() {
  xt(.5, 132, 58, "sine", .24);
  en(.34, 420, 90, .6, .13, "lowpass");
  for (const [hz, level] of [[196, .07], [294, .055], [392, .045]]) {
    xt(1.5, hz, hz * 1.003, "triangle", level, .1);
    xt(1.3, hz * 1.006, hz * 1.001, "sine", level * .8, .16);
  }
  [784, 988, 1175, 1568, 1976].forEach((hz, i) => {
    xt(.42, hz, hz * 1.002, "triangle", .055 - i * .005, .78 + i * .075);
    xt(.3, hz * 2, hz * 2.004, "sine", .018, .8 + i * .075);
  });
  en(1.1, 4200, 9200, .7, .045, "highpass", .72);
  xt(.6, 98, 65, "sine", .17, .78);
}
let impactAt=-1;
const Ye = {
    swing(s, e) {
      (en(s ? 0.22 : 0.12, s ? 900 : 1800 + e * 200, s ? 220 : 420, 0.7, s ? 0.28 : 0.16),
        xt(s ? 0.18 : 0.09, s ? 240 : 520 + e * 40, s ? 90 : 180, "sawtooth", s ? 0.05 : 0.03));
    },
    hit(s, e, kind = "blade", crit = false) {
      // Limit layered hit sounds on area attacks; leave telegraphs audible.
      if(!nn||nn.currentTime-impactAt<(s?.042:.072))return;
      impactAt=nn.currentTime;
      const t = 1 + Math.min(8, e) * .025 + .026*Math.sin(impactAt*54);
      if(s)xt(.16,780*t,470,"triangle",.049,.016);
      if(polished)weigh(xt,s);
      (en(s ? 0.28 : 0.12, (s ? 1400 : 2400) * t, 180, 0.8, s ? 0.23 : 0.13),
        xt(s ? 0.22 : 0.1, (s ? 160 : 240) * t, 50, "sine", s ? 0.28 : 0.16));
      // Short contact click, elemental tail, and a ringing partial pair on criticals.
      en(.022, 5600, 3400, .9, s ? .16 : .1, "highpass");
      (strikeTail[kind] ?? strikeTail.blade)(s ? 1 : .55);
      if(crit){xt(.34,1568*t,1540,"triangle",.07,.01);xt(.3,2349*t,2310,"sine",.045,.03);xt(.16,92,40,"sine",.2);}
    },
    hurt() {
      (en(0.2, 600, 120, 0.6, 0.3, "lowpass"), xt(0.18, 180, 60, "triangle", 0.12));
    },
    dodge() {
      (en(0.16, 700, 2400, 1.2, 0.14), xt(0.12, 320, 640, "sine", 0.04));
    },
    perfect() {
      (xt(0.18, 880, 1320, "sine", 0.1),
        xt(0.22, 1320, 1760, "triangle", 0.08, 0.05),
        en(0.2, 2e3, 5e3, 2, 0.08, "highpass"));
    },
    skill(s) {
      s === "dash"
        ? (en(0.24, 500, 2200, 0.8, 0.22), xt(0.2, 220, 90, "sawtooth", 0.06))
        : s === "slam"
          ? (en(0.35, 200, 80, 0.5, 0.35, "lowpass"), xt(0.4, 90, 36, "sine", 0.3))
          : (xt(0.28, 520, 880, "sawtooth", 0.05), en(0.3, 1400, 3200, 1, 0.16));
    },
    finisher() {
      (xt(0.45, 98, 42, "sine", 0.4),
        en(0.6, 800, 70, 0.5, 0.45, "lowpass"),
        xt(0.3, 440, 880, "triangle", 0.08, 0.02));
    },
    zap() {
      (en(0.09, 2200, 5400, 0.7, 0.14, "highpass"), xt(0.08, 980, 240, "square", 0.04));
    },
    shoot() {
      (xt(0.16, 660, 220, "square", 0.04), en(0.18, 2400, 600, 1.4, 0.12));
    },
    telegraph() {
      xt(.095,430,620,"triangle",.085);xt(.11,660,840,"sine",.072,.075);
    },
    roar() {
      (xt(0.7, 140, 48, "sawtooth", 0.12), en(0.7, 500, 90, 0.6, 0.2, "lowpass"));
    },
    ui() {
      menuTone(0.07, 740, 980, "sine", 0.05);
    },
    deny() {
      xt(0.08, 180, 90, "square", 0.04);
    },
    win() {
      [0, 0.12, 0.24, 0.42].forEach((s, e) =>
        xt(0.4, 392 * [1, 1.25, 1.5, 2][e], 392 * [1, 1.25, 1.5, 2][e], "triangle", 0.08, s),
      );
    },
    lose() {
      (xt(0.5, 220, 80, "sawtooth", 0.08), xt(0.6, 140, 50, "sine", 0.1, 0.08));
    },
    heal() {
      xt(0.2, 620, 880, "sine", 0.05);
    },
  },
  Fr = 12.35,
  zt = new R(4.9, 6.7, 4.9),
  sl = 40;
const Pa = new R(-zt.x, 0, -zt.z).normalize(),
  u_ = new R(-Pa.z, 0, Pa.x).normalize(),
  Uc = Pa,
  Nc = u_,
  d_ = Math.atan2(zt.x, zt.z),
  sn = Math.atan2(-zt.x, -zt.z);
function $r(s) {
  let e = s >>> 0;
  return () => {
    e += 1831565813;
    let t = e;
    return (
      (t = Math.imul(t ^ (t >>> 15), t | 1)),
      (t ^= t + Math.imul(t ^ (t >>> 7), t | 61)),
      ((t ^ (t >>> 14)) >>> 0) / 4294967296
    );
  };
}
function p_() {
  const e = document.createElement("canvas");
  e.width = e.height = 512;
  const t = e.getContext("2d");
  if (!t) return new hi(e);
  const n = $r(3);
  ((t.fillStyle = "#7ed56a"), t.fillRect(0, 0, 512, 512));
  for (let r = 0; r < 700; r++) {
    const o = n() * 512,
      a = n() * 512,
      l = 6 + n() * 14;
    ((t.strokeStyle = n() > 0.5 ? "#b6f09a" : "#4eae45"),
      (t.lineWidth = 2),
      t.beginPath(),
      t.moveTo(o, a),
      t.lineTo(o + (n() - 0.5) * 4, a - l),
      t.stroke());
  }
  const i = new hi(e);
  return ((i.colorSpace = gt), (i.wrapS = i.wrapT = Ei), i.repeat.set(6, 6), i);
}
// The larger heads of the painted heroes lift a hat above the usual studio picture. Step back just far enough for
// the whole hat, and in a full picture for the hero's own headwear and costume too, from any side, and keep the
// lower edge of the picture where it was. `lift` is the camera's height above its target, `stretch` how much a tall
// screen moves it away, `swell` the hat's growth in the equip bounce.
// Call it once the hero is posed; other views pass through. It allocates, so keep the answer between frames.
const studioTan = Math.tan((39 * Math.PI) / 360);
const wornHat = (hero) => hero.finishing?.find((part) => part.userData.rest?.slot === "hat");
// What a painted hero wears as rows of [distance from the middle axis, height], so it holds for every turn.
function silhouette(hero, portrait, swell = 0) {
  const hat = wornHat(hero), points = [], rows = new Map(), p = new R(), { x, z } = hero.root.position;
  const add = (out, y) => {
    const key = Math.round(y * 25), row = rows.get(key);
    if (row) { row[0] = Math.max(row[0], out); row[1] = Math.min(row[1], y); row[2] = Math.max(row[2], y); }
    else rows.set(key, [out, y, y]);
  };
  const trace = (mesh, matrix = mesh.matrixWorld, up = 0) => {
    const from = mesh.geometry.attributes.position;
    for (let i = 0; i < from.count; i++) {
      p.fromBufferAttribute(from, i).applyMatrix4(matrix);
      add(Math.hypot(p.x - x, p.z - z), p.y + up);
    }
  };
  hero.root.updateWorldMatrix(true, true);
  if (hat) {
    // Measured at rest, without the sway.
    const rest = hat.userData.rest, still = hat.clone(false);
    still.position.y = rest.y;
    still.rotation.set(rest.x, 0, 0);
    still.scale.setScalar(rest.size * (1 + swell));
    still.updateMatrix();
    trace(still, still.matrixWorld.multiplyMatrices(hat.parent.matrixWorld, still.matrix));
  }
  if (!portrait) {
    // The headwear, hair and collar as they are cut for this outfit, and a forged helm.
    if (hero.identity) { trace(hero.identity.hair); trace(hero.identity.collar); }
    const helm = hero.gearMeshes?.find((part) => part.name === "gear-0");
    if (helm) trace(helm);
    tallCosmetics(hero, (part) => trace(part));
    // The crown makes room for the hat's bounce.
    const crown = hero.crown && hero.identity && hero.crown.group,
      up = crown ? (crownTop(hero, swell) - crown.position.y) * hero.scale : 0;
    hero.root.getObjectByName("ceremony")?.traverse((part) => part.isMesh && trace(part, part.matrixWorld, part.parent === crown ? up : 0));
  }
  for (const [out, low, high] of rows.values()) points.push([out, low], [out, high]);
  return points;
}
// Is every row inside the picture of a camera `far` from the axis, `lift` above the height it looks at?
// `up` and `across` are the tangents of half the picture's height and width.
function framed(points, far, aim, lift, up, across) {
  const eye = aim + lift;
  return points.every(([out, y]) => {
    const drop = y - eye;
    for (const reach of [far - out, far + out])
      if (Math.abs(drop * far + reach * lift) > up * (reach * far - drop * lift)) return false;
    return out <= across * (Math.sqrt(Math.max(0, far * far - out * out)) - (drop * lift) / far);
  });
}
function hatShot(hero, height, radius, lift, stretch, swell = 0, portrait = false) {
  if (!hasIdentity(hero.job)) return { height, radius };
  const points = silhouette(hero, portrait, swell), edge = (0.94 * studioTan) / stretch;
  if (!points.length) return { height, radius };
  const at = (r) => height + (r - radius) * studioTan;
  // The picture may sink below that lower edge when a costume reaches down there.
  const sink = (r) => {
    for (let d = 0; d < 0.7; d += 0.05) if (framed(points, r * stretch, at(r) - d, lift, edge, edge)) return d;
    return -1;
  };
  if (sink(radius) === 0) return { height, radius };
  let near = radius, away = radius * 3;
  for (let i = 0; i < 14; i++) {
    const middle = (near + away) / 2;
    if (sink(middle) >= 0) away = middle;
    else near = middle;
  }
  return { height: at(away) - Math.max(0, sink(away)), radius: away };
}
// The practice view shows a painted hero with all it wears, on a wide or a tall screen, while it turns to and fro.
// Kept until the outfit or the screen changes. The usual distance and height stay whenever they are enough.
function inspectShot(hero, aspect, distance, aim) {
  const suit = hero.root.getObjectByName("ceremony"), hat = wornHat(hero), helm = hero.gearMeshes?.find((part) => part.name === "gear-0"),
    hair = hero.identity?.hair.geometry, collar = hero.identity?.collar.geometry, crown = hero.crown?.group.position.y, kept = hero.inspectShot;
  if (kept && kept.aspect === aspect && kept.suit === suit && kept.hat === hat && kept.helm === helm && kept.hair === hair && kept.collar === collar && kept.crown === crown) return kept;
  const points = silhouette(hero, false), up = 0.94 * Math.tan((sl * Math.PI) / 360), turn = Math.hypot(0.4, 0.91);
  points.push([0.4, hero.root.position.y]);   // the feet stay in the picture
  let shot = null;
  // The width decides the distance first. The height it looks at moves only when the top or the feet need it.
  while (distance < 20 && !framed(points, distance * turn, aim, 1.85 - aim, 99, up * aspect)) distance *= 1.015;
  for (let d = distance; !shot; d *= 1.015)
    for (let step = 0; step <= 40 && !shot; step++) {
      const shift = (step % 2 ? 1 : -1) * Math.ceil(step / 2) * 0.04;
      if (d > distance * 3 || framed(points, d * turn, aim + shift, 1.85 - aim, up, up * aspect)) shot = { distance: d, shift };
    }
  return (hero.inspectShot = { ...shot, aspect, suit, hat, helm, hair, collar, crown });
}
// Reuse the game renderer and the live skeleton in a small, separately lit portrait scene.
const keepPrograms = programKeeper();
// `bake` prepares the bodies on devices whose graphics driver cannot bend them.
export function portraitStudio(bake) {
  const studio = new M0(),
    exposure = rigFor("gold").exposure,
    back = document.createElement("canvas");
  // Polished parts need something to mirror here too.
  if (Na.get("safe") !== "1") realmSky(studio, 0.28).paint(rigFor("gold"));
  back.width = back.height = 512;
  const ctx = back.getContext("2d");
  const sky = ctx.createRadialGradient(256, 245, 8, 256, 245, 295);
  sky.addColorStop(0, "#54627a");
  sky.addColorStop(0.57, "#1b2539");
  sky.addColorStop(1, "#070d19");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 160; k++) {
    ctx.fillStyle = k % 3 ? "#ffc47977" : "#cdefff56";
    ctx.fillRect((k * 139) % 512, (k * k * 13) % 500, k % 4 === 0 ? 1.8 : 1, 2);
  }
  studio.background = new hi(back);
  studio.background.colorSpace = gt;
  const key = new Nr("#fff2dc", 2.7),
    rim = new Nr("#91c4ff", 3.4);
  key.position.set(-3, 6, 4);
  rim.position.set(4, 2, -3);
  studio.add(key, rim, new H0("#deeaff", "#84615a", 0.95));
  const dais = new ne(new Rt(1.45, 1.55, 0.19, 56), new We({ color: "#242f48", roughness: 0.47 }));
  dais.position.y = -0.11;
  studio.add(dais);
  const contact = new ne(new Hs(1, 1), contactMaterial());
  contact.rotation.x = -Math.PI / 2;
  contact.position.y = 0.008;
  contact.name = "studio-contact";
  studio.add(contact);
  const trim = new De({ color: "#ffd17e", toneMapped: false });
  for (const [radius, width] of [
    [1.4, 0.024],
    [1.34, 0.009],
    [0.86, 0.012],
  ]) {
    const ring = new ne(new _n(radius - width, radius, 64), trim);
    ring.rotation.x = -Math.PI / 2;
    studio.add(ring);
  }
  const glyph = new ne(new _n(1.7, 1.72, 80), trim);
  studio.add(glyph);
  const draw = (renderer, camera, hero, clock) => {
    const parent = hero.root.parent;
    // The studio prints its own contact shadow, so the hero's dark disc rests while it draws.
    const grounded = hero.blob?.visible;
    trim.color.copy(hero.accent);
    glyph.position.set(-0.75, 1, -1.8);
    glyph.quaternion.copy(camera.quaternion);
    hero.marker.visible = false;
    if (hero.blob) hero.blob.visible = false;
    hero.root.rotation.y = preferences.motion ? 0.04 + 0.62 * Math.sin(clock * 0.85) : 0.04;
    contact.scale.setScalar((hero.radius || 0.46) * 3.1);
    studio.add(hero.root);
    const outside = renderer.toneMappingExposure;
    renderer.toneMappingExposure = exposure * chosenExposure();
    try {
      bake?.(studio);
      renderer.render(studio, camera);
      keepPrograms(renderer);
    } finally {
      renderer.toneMappingExposure = outside;
      hero.root.removeFromParent();
      parent?.add(hero.root);
      hero.marker.visible = true;
      if (hero.blob) hero.blob.visible = grounded;
      hero.root.rotation.y = hero.yaw;
    }
  };
  // The studio is a scene of its own, so nothing else frees what the drawing surface holds for it.
  // `done` holds what the arena has let go of already: the soft shadow stamp and the guardians' eyes belong to both.
  // Links the programs of the studio for this hero without drawing.
  draw.compile = (renderer, camera, hero) => {
    const parent = hero.root.parent;
    studio.add(hero.root);
    try { renderer.compile(studio, camera); } finally { hero.root.removeFromParent(); parent?.add(hero.root); }
  };
  draw.dispose = (done = new Set()) => {
    const resources = graphicsResources(studio);
    for (const map of [studio.environment, studio.background]) if (map) resources.add(map);
    studio.environment = studio.background = null;
    for (const resource of resources) if (!done.has(resource)) { done.add(resource); resource.dispose(); }
  };
  return draw;
}
const chosenExposure = () => Math.max(.75,Math.min(1.6,Number(preferences.exposure)/100||1));
const tau2 = Math.PI * 2;
// World units to device pixels for point sprites, refreshed once per frame.
let pixelScale = 700;
function v_(s, stone) {
  ((s.background = new ie("#c5e4ff")), (s.fog = new zr("#f7e7c4", 29, 76)));
  const e = document.createElement("canvas");
  ((e.width = 8), (e.height = 256));
  const t = e.getContext("2d");
  if (t) {
    const G = t.createLinearGradient(0, 0, 0, 256);
    (G.addColorStop(0, "#7ec8ff"),
      G.addColorStop(0.45, "#ffe7b0"),
      G.addColorStop(0.72, "#fff1cf"),
      G.addColorStop(1, "#f6e2b8"),
      (t.fillStyle = G),
      t.fillRect(0, 0, 8, 256));
  }
  const n = new hi(e);
  n.colorSpace = gt;
  const i = new ne(new Tn(80, 28, 18), new De({ map: n, side: Ot, fog: !1, depthWrite: !1 }));
  s.add(i);
  const r = new H0("#e7f4ff", "#f6e2c0", 0.84);
  s.add(r);
  const o = new q0("#fffaf0", 0.28);
  s.add(o);
  const a = new Nr("#fff1cc", 2.48);
  (a.position.set(14, 18, 7), (a.castShadow = !0), a.shadow.mapSize.set(1024, 1024));
  const l = 17;
  ((a.shadow.camera.left = -l),
    (a.shadow.camera.right = l),
    (a.shadow.camera.top = l),
    (a.shadow.camera.bottom = -l),
    (a.shadow.camera.near = 2),
    (a.shadow.camera.far = 60),
    (a.shadow.bias = -18e-5),
    (a.shadow.normalBias = 0.028),
    s.add(a),
    s.add(a.target));
  const c = new Nr("#9ae7ff", 1.24);
  (c.position.set(-14, 10, -9), s.add(c));
  const h = new Nr("#ffd27a", 0.55);
  (h.position.set(-4, 7, 16), s.add(h));
  const u = new Xh("#ffc56b", 0, 9, 1.5);
  ((u.castShadow = !1), s.add(u));
  const d = { hemi: r.intensity, amb: o.intensity, sun: a.intensity, rim: c.intensity, warm: h.intensity };
  let p = !1,
    g = null;
  const _ = new ne(new ls(64, 48), new We({ map: p_(), color: "#ffffff", roughness: 0.95 }));
  ((_.rotation.x = -Math.PI / 2), (_.position.y = -0.03), (_.receiveShadow = !0), s.add(_));
  const m = new Qe();
  s.add(m);
  const stoneMap = new hi(stone);
  stoneMap.colorSpace = gt;
  stoneMap.anisotropy = 4;
  const M = new ne(
    new ls(Fr + 0.1, 96),
    new We({ map: stoneMap, color: "#ffffff", roughness: 0.62, metalness: 0.06 }),
  );
  ((M.rotation.x = -Math.PI / 2), (M.receiveShadow = !0), m.add(M));
  const y = new We({ color: "#f3e2c4", roughness: 0.62 }),
    x = new ne(new on(Fr + 0.15, 0.22, 8, 80), y);
  ((x.rotation.x = Math.PI / 2),
    (x.position.y = 0.12),
    (x.castShadow = !0),
    (x.receiveShadow = !0),
    m.add(x));
  const I = new ne(new _n(Fr - 0.18, Fr + 0.02, 80), new De({ color: "#ffb15a", side: at, toneMapped: !1 }));
  ((I.rotation.x = -Math.PI / 2), (I.position.y = 0.06), m.add(I));
  // Scenery is batched in horizon.js. Only the floor, seal and weather live here.
  const C = $r(4);
  const le = new Qe(),
    Ae = new ne(
      new _n(2.15, 2.19, 64),
      onePass(new De({ color: "#ffd56a", side: at, transparent: !0, opacity: 0.9, toneMapped: !1 })),
    ),
    Ie = new ne(
      new _n(2.55, 2.58, 64),
      onePass(new De({ color: "#5cefff", side: at, transparent: !0, opacity: 0.75, toneMapped: !1 })),
    );
  ((Ae.rotation.x = -Math.PI / 2),
    (Ie.rotation.x = -Math.PI / 2),
    (Ae.position.y = 0.07),
    (Ie.position.y = 0.075),
    le.add(Ae, Ie),
    m.add(le));
  // Carved joints, polish and lit glyphs aligned with the painted tiles.
  const reliefMap = carvedRelief(C);
  M.material.bumpMap = reliefMap;
  M.material.roughnessMap = reliefMap;
  M.material.roughness = 1;
  M.material.bumpScale = 0.075;
  const paving = carvedFloor(M.material), kerb = carvedKerb(y);
  const motes = ambientMotes(C);
  m.add(motes.points);
  let rig = rigFor("gold");
  const solarCanvas = document.createElement("canvas");
  solarCanvas.width = solarCanvas.height = 768;
  const ctx = solarCanvas.getContext("2d");
  ctx.translate(384, 384);
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 2;
  for (const radius of [106, 115, 286, 294, 342]) {
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, 2 * Math.PI);
    ctx.stroke();
  }
  for (let j = 0; j < 32; j++) {
    ctx.rotate(Math.PI / 16);
    if (j % 4 === 0) {
      ctx.beginPath();
      ctx.moveTo(-60, -140);
      ctx.lineTo(0, -281);
      ctx.lineTo(60, -140);
      ctx.lineTo(0, -115);
      ctx.closePath();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-7, -318);
    ctx.lineTo(0, -336);
    ctx.lineTo(7, -318);
    ctx.lineTo(0, -301);
    ctx.closePath();
    ctx.stroke();
  }
  const seal = new ne(
    new Hs(23, 23),
    new De({ map: new hi(solarCanvas), transparent: true, opacity: 0.48, depthWrite: false, blending: $t }),
  );
  seal.rotation.x = -Math.PI / 2;
  seal.position.y = 0.016;
  m.add(seal);
  const Ut = {
      gold: {
        floor: "#c2af95",
        outer: "#ffffff",
        fog: "#f7e7c4",
        sky: "#ffffff",
        hemi: "#e7f4ff",
        ground: "#f6e2c0",
        sun: "#fff1cc",
        edge: "#ffb15a",
        stone: "#f4e6cc",
        ringA: "#ffd56a",
        ringB: "#5cefff",
        mote: "#fff6c2",
        weather: "float",
      },
      snow: {
        floor: "#90b2cd",
        outer: "#e7f4ff",
        fog: "#d5eaf8",
        sky: "#d7eef8",
        hemi: "#f4fbff",
        ground: "#d5e4f0",
        sun: "#f7fbff",
        edge: "#9ad7ff",
        stone: "#e7f2fb",
        ringA: "#ffffff",
        ringB: "#7ad7ff",
        mote: "#ffffff",
        weather: "snow",
      },
      volcano: {
        floor: "#8a8291",
        outer: "#242232",
        fog: "#4c4052",
        sky: "#51405c",
        hemi: "#c6d4ef",
        ground: "#242232",
        sun: "#ffe2c6",
        edge: "#ff5a2a",
        stone: "#594c60",
        ringA: "#ff6a2a",
        ringB: "#ffd56a",
        mote: "#ffb15a",
        weather: "ember",
      },
      forest: {
        floor: "#779e95",
        outer: "#163828",
        fog: "#1a3a30",
        sky: "#1d4a3c",
        hemi: "#c8ffd8",
        ground: "#143028",
        sun: "#e7ffe8",
        edge: "#7dffa8",
        stone: "#2a6848",
        ringA: "#7dffa8",
        ringB: "#c6b6ff",
        mote: "#d8c6ff",
        weather: "float",
      },
      desert: {
        floor: "#b8a993",
        outer: "#927f78",
        fog: "#c7c1c2",
        sky: "#94adc7",
        hemi: "#c4d8ef",
        ground: "#917e6a",
        sun: "#ffead1",
        edge: "#c06bff",
        stone: "#927f78",
        ringA: "#ffd56a",
        ringB: "#c06bff",
        mote: "#ffe0a8",
        weather: "float",
      },
    },
    Ke = (G) => {
      Ut.mirage ??= {
        ...Ut.desert,
        sky: "#b18492",
        outer: "#805568",
        floor: "#ccab90",
        sun: "#ffe4bd",
        edge: "#fff8b7",
        ringB: "#ff926e",
        weather: "ember",
      };
      Ut.abyss ??= {
        ...Ut.snow,
        sky: "#261342",
        outer: "#261239",
        floor: "#8453aa",
        hemi: "#7eb9ff",
        sun: "#c1a0ff",
        stone: "#695489",
        edge: "#f17aff",
        ringB: "#fc90ff",
      };
      if(Object.hasOwn(kingdoms,G)&&!Ut[G]){
        const [, ,edge,ringB,outer]=kingdoms[G];
        const base=Ut[{sky:"snow",castle:"volcano",ocean:"forest",cavern:"abyss",cosmic:"mirage"}[G]];
        const floor={sky:"#d5cbaa",castle:"#816877",ocean:"#32898d",cavern:"#9474b4",cosmic:"#685487"}[G];
        Ut[G]={...base, floor, edge, outer, ringA:edge, ringB, mote:ringB, hemi:ringB, ground:outer,
          weather:G==="sky"?"snow":G==="castle"?"ember":"float"};
      }
      const se = Ut[G] ?? Ut.gold,
        Y = M.material;
      rig = rigFor(Ut[G] ? G : "gold");
      (Y.color.set(se.floor),
        (Y.color.set(rig.floor).multiplyScalar(polished ? look.floor : 1)),
        (Y.roughness = G === "snow" || G === "abyss" ? 0.86 : 1.08),
        seal.material.color.set(se.ringA),
        (seal.material.opacity = G === "gold" ? 0.12 : G === "volcano" ? 0.19 : 0.14),
        c.color.set(rig.rim[0]),
        h.color.set(rig.fill[0]),
        paving.floorPool.value.set(rig.pool),
        paving.floorRune.value.set(rig.rune),
        kerb.kerbRune.value.set(rig.rune),
        edgeTone(rig.edge),
        studioLight?.paint(rig),
        motes.style(rig.motes),
        Object.assign(d, lights({ hemi: rig.hemi[2], amb: rig.ambient, sun: rig.key[1], rim: rig.rim[1], warm: rig.fill[1] })),
        pose(),
        _.material.color.set(se.outer).multiplyScalar(0.35 * (polished ? look.ground : 1)),
        y.color.set(se.stone),
        I.material.color.set(se.edge),
        Ae.material.color.set(se.ringA),
        Ie.material.color.set(se.ringB),
        i.material.color.set(se.sky),
        s.fog instanceof zr && s.fog.color.set(se.fog),
        s.background.set(se.sky),
        r.color.set(rig.hemi[0]),
        r.groundColor.set(rig.hemi[1]),
        a.color.set(rig.key[0]));
      r.intensity = d.hemi; o.intensity = d.amb; a.intensity = d.sun; c.intensity = d.rim; h.intensity = d.warm;
      if (p) dim(true);
    };
  // The comparison button restores the plain floor and the original light angles.
  let finished = true, trailing = false;
  function pose(on = finished) {
    finished = on;
    paving.floorFinish.value = kerb.kerbFinish.value = on ? 1 : 0;
    if (!on) return;
    a.position.set(...rig.key[2]);
    c.position.set(...rig.rim[2]);
    h.position.set(...rig.fill[2]);
  }
  function dim(on) {
    studioLight?.dim(on);
    r.intensity = on ? d.hemi * 0.36 : d.hemi;
    o.intensity = on ? 0.05 : d.amb;
    a.intensity = on ? d.sun * 0.27 : d.sun;
    c.intensity = on ? d.rim * 0.72 : d.rim;
    h.intensity = on ? d.warm * 0.3 : d.warm;
  }
  const horizon = createHorizon(s, i, _, m);
  const studioLight = Na.get("safe") === "1" ? null : (polished ? realmSky(s, .42 * look.mirror) : realmSky(s));
  studioLight?.paint(rig);
  radiance(M,stone,horizon,a,c,h,english,pose);
  return (
    {
      setQuality(level) {
        horizon.quality(preferences.environment ? level : "low");
        const pixels = level === "high" ? (preferences.quality==="ultra"?2048:1536) : 768;
        if (a.shadow.mapSize.x !== pixels) {
          a.shadow.map?.dispose();
          a.shadow.map = null;
          a.shadow.mapSize.set(pixels, pixels);
        }
        motes.density(preferences.effects ? level : "low");
        motes.points.visible = preferences.particles > 0;
        const bump = level === "low" || !preferences.detail ? null : reliefMap;
        if (M.material.bumpMap !== bump) {
          M.material.bumpMap = bump;
          M.material.needsUpdate = true;
        }
      },
      herald: () => horizon.herald(),
      sun: a,
      // The floor has a program of its own without the carved relief. Links it ahead of a drop in quality.
      plainFloor(link) {
        const bump = M.material.bumpMap;
        for (const map of [bump ? null : reliefMap, bump]) { M.material.bumpMap = map; M.material.needsUpdate = true; link(M); }
      },
      drawArena: ((draw)=>game=>{
        const road=!!game.shard?.road;
        m.visible=!road;_.visible=!road;if(m.visible)draw(game);
        // On the story road the sun walks with the hero, so houses and people keep their shadows.
        if(road||trailing){
          const p=road?game.pilot().pos:null,x=p?Math.round(p.x/2)*2:0,z=p?Math.round(p.z/2)*2:0;
          a.target.position.set(x,0,z);a.position.set(rig.key[2][0]+x,rig.key[2][1],rig.key[2][2]+z);
          trailing=road;
        }
      })(arenaView(M, I, x, seal)),
      setScale(G) {
        const se = Math.max(1, Math.min(1.75 * arenaSpread, G));
        m.scale.set(se, 1, se);
        // The sun covers the floor and a little more. A tighter fit than the scale alone keeps the shadows sharp.
        const half = Math.min(l * se, Fr * se + 3);
        Object.assign(a.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: Math.min(2, 24 - half * 0.85) });
        a.shadow.camera.updateProjectionMatrix();
      },
      setEclipse(G) {
        p = G;
        dim(G);
        const se = i.material,
          Y = s.fog,
          T = s.background;
        G
          ? (g || (g = { sky: se.color.clone(), bg: T.clone(), fog: Y.color.clone() }),
            se.color.set("#635683"),
            T.set("#120e0c"),
            Y.color.set("#262042"))
          : g && (se.color.copy(g.sky), T.copy(g.bg), Y.color.copy(g.fog), (g = null), (u.intensity = 0));
      },
      illuminate(arts, quality, dt) {
        if (p) return;
        if (polished && preferences.motion && lendLamp(u, dt)) return;
        const effect = arts.at(-1);
        if (!effect || quality === 9 || !preferences.motion) {
          u.intensity = 0;
          return;
        }
        u.position.copy(effect.root.position);
        u.position.y += 1.4;
        u.color.set(effect.color??0xffbd6d);
        u.distance = 6;
        u.intensity = (8 * effect.life) / effect.max;
      },
      setGlow(G, se, Y) {
        if (p) u.color.set("#ffc56b");
        if ((u.position.set(G, 1.55, se), !p || Y <= 0)) {
          u.intensity = 0;
          return;
        }
        ((u.intensity = 1.45), (u.distance = Math.max(4.5, Y)));
      },
      update(G,phase,bossPos) {
        horizon.update(G,preferences.motion,phase,bossPos);
        kerb.kerbRound.value = x.geometry.parameters?.tube ? 1 : 0;
        motes.uniforms.pixels.value = pixelScale;
        if (!preferences.motion) return;
        le.rotation.y = G * 0.15;
        // Wrapped well inside float precision, on a whole number of glyph waves.
        paving.floorClock.value = G % (tau2 / 1.35 * 400);
        motes.uniforms.clock.value = G % 5200;
      },
      setBiome(G) {
        Ke(G);
        horizon.biome(G);
      },
    }
  );
}
const M_ = { fire: "#ff6a2a", water: "#3ec6ff", leaf: "#3dce6a", electric: "#ffe14a", stone: "#e7b48a" };
function y_(s) {
  return s === "brute" ? "fire" : s === "caster" ? "electric" : s === "boss" ? "stone" : "leaf";
}
function S_(s, e) {
  return s === "boss"
    ? "جلمود"
    : e === "water"
      ? "ندى"
      : e === "fire"
        ? "جمر"
        : e === "electric"
          ? "وميض"
          : "ورق";
}
function b_(s, e) {
  const t =
      (s === "fire" && e === "leaf") ||
      (s === "water" && (e === "fire" || e === "stone")) ||
      (s === "leaf" && e === "water") ||
      (s === "electric" && e === "water"),
    n =
      (s === "leaf" && e === "fire") ||
      (s === "fire" && (e === "water" || e === "stone")) ||
      (s === "water" && (e === "leaf" || e === "electric")) ||
      (s === "electric" && e === "stone");
  return t ? 1.5 : n ? 0.75 : 1;
}
const sameBones = (a, b) => a === b || (a.bones.length === b.bones.length &&
  a.bones.every((bone, i) => bone === b.bones[i] && a.boneInverses[i].equals(b.boneInverses[i])));
export function rx(s) {
  const e = new Map(),
    t = new Map(),
    bodies = [],
    n = s.clone();
  return (
    Yh(s, n, function (i, r) {
      (e.set(r, i), t.set(i, r));
    }),
    n.traverse(function (i) {
      if (!i.isSkinnedMesh) return;
      const r = i,
        o = e.get(i),
        a = o.skeleton.bones;
      // The parts of one body hang on the same bones. They share one skeleton, so its matrices are worked out and
      // sent to the graphics card once a frame for the whole body, not once for every part.
      r.skeleton = bodies.find((k) => sameBones(k.from, o.skeleton))?.own;
      if (!r.skeleton) {
        r.skeleton = o.skeleton.clone();
        r.skeleton.bones = a.map((l) => t.get(l));
        bodies.push({ from: o.skeleton, own: r.skeleton });
      }
      r.bindMatrix.copy(o.bindMatrix);
      r.bind(r.skeleton, r.bindMatrix);
    }),
    ownShadow(n)
  );
}
function Yh(s, e, t) {
  t(s, e);
  for (let n = 0; n < s.children.length; n++) Yh(s.children[n], e.children[n], t);
}
const Fo = { rashid: "1H_Sword", tariq: "2H_Axe", noura: "2H_Staff" };
export async function ox(e = (u) => new w_().loadAsync(`./models/${u}`)) {
  const [t, n, i, r, o, a, l, c, h, regalia] = await Promise.all([
    e("knight.glb"),
    e("barbarian.glb"),
    e("mage.glb"),
    e("skeleton-minion.glb"),
    e("skeleton-warrior.glb"),
    e("skeleton-mage.glb"),
    e("blade.glb"),
    e("axe.glb"),
    e("staff.glb"),
    e("regalia.glb"),
  ]);
  return (
    qi(t.scene, 1.72, Fo.rashid),
    qi(n.scene, 1.78, Fo.tariq),
    qi(i.scene, 1.7, Fo.noura),
    qi(r.scene, 1.45),
    qi(o.scene, 1.85),
    qi(a.scene, 1.7),
    {
      regalia: regalia.scene,
      clips: t.animations,
      heroes: { rashid: t.scene, tariq: n.scene, noura: i.scene },
      enemies: { swarmer: r.scene, brute: o.scene, caster: a.scene, boss: o.scene },
      weapons: { blade: l.scene, axe: c.scene, staff: h.scene },
    }
  );
}
function qi(s, e, t) {
  const n = /Sword|Axe|Shield|Wand|Staff|Knife|Crossbow|Spellbook|Throwable/;
  (s.traverse((a) => {
    n.test(a.name) && a.name !== t && (a.visible = !1);
  }),
    s.position.set(0, 0, 0),
    s.rotation.set(0, 0, 0),
    s.scale.set(1, 1, 1),
    s.updateWorldMatrix(!0, !0));
  const i = new xn().setFromObject(s),
    r = Math.max(0.001, i.max.y - i.min.y);
  (s.scale.setScalar(e / r), s.updateWorldMatrix(!0, !0));
  const o = new xn().setFromObject(s);
  s.position.y -= o.min.y;
}
// The farthest drawn point of any clip is 2.5 from here (a fall on the back). The rest is room for blended poses.
export const bodyReach = (() => {
  const shape = new Tn(3.6, 4, 2);
  shape.computeBoundingSphere();
  shape.boundingSphere.center.set(0, 1, 0);
  shape.boundingSphere.radius = 3.6;
  return shape.boundingSphere;
})();
// Retarget once per GLB template. Mixers and their action bindings remain per unit.
const retargeted=new WeakMap();
// Bake only the hero locomotion clips, once per rig. Never mutate the enemy tracks.
function gaitClips(clips) {
  const walk=clips.find(c=>c.name==="Walking_A");
  if(!walk)return clips;
  const arms=new Map(walk.tracks.map(t=>[t.name,t]));
  return clips.map(source=>{
    const run=source.name==="Running_A";
    if(!run&&source!==walk)return source;
    const cycle=source.clone(),q=new an(),offset=new an();
    for(const [i,track] of cycle.tracks.entries()){
      const name=track.name,v=track.values;
      if(name==="hips.position"||name==="root.position"){
        for(let j=0;j<v.length;j+=3){
          v[j]=0;
          v[j+1]=name==="root.position"?0:(run ? .358+.36*(v[j+1]-.36):.372+.68*(v[j+1]-.372));
        }
      }
      if(/^(spine|chest|hips|head)\.quaternion$/.test(name)){
        for(let j=0;j<v.length;j+=4){
          q.fromArray(v,j);
          // Dampen twist and roll. Leave a small forward inclination at speed.
          q.set(q.x*.19,q.y*.17,0,q.w).normalize().toArray(v,j);
        }
      }
      if(run && /^(upperarm|lowerarm|wrist)[lr]\./.test(name)&&arms.has(name)){
        const a=cycle.tracks[i]=arms.get(name).clone();
        a.scale(cycle.duration/walk.duration);
        if(name.startsWith("upperarm")&&name.endsWith(".quaternion")){
          for(let j=0;j<a.times.length;j++){
            const phase=2*Math.PI*a.times[j]/cycle.duration;
            offset.setFromAxisAngle(Oo,(name==="upperarml.quaternion"?1:-1)*.16*Math.cos(phase));
            q.fromArray(a.values,4*j).premultiply(offset).normalize().toArray(a.values,4*j);
          }
        }
      }
    }
    return cycle;
  });
}
function ax(s, e, hero) {
  const t = rx(s),
    n = new o_(t),
    i = new Map();
  let set=retargeted.get(s);
  if(set?.clips!==e){
    set={clips:e,tracks:e.map(clip=>lx(clip,t))};
    retargeted.set(s,set);
  }
  if(hero)set.gait??=gaitClips(set.tracks);
  for (const a of hero?set.gait:set.tracks) {
    if (a.tracks.length === 0) continue;
    const l = n.clipAction(a);
    ((l.enabled = !0), i.set(a.name, l));
  }
  const r = [];
  return (
    t.traverse((o) => {
      const a = o;
      if (!a.isMesh) return;
      ((a.castShadow = !0), (a.receiveShadow = !0));
      // A body outside the picture is not drawn. The shadow pass asks its own view, so a shadow that falls into the
      // picture stays. One fixed sphere holds every pose of every clip, so nothing is measured while playing.
      a.frustumCulled = a.isSkinnedMesh;
      if (a.isSkinnedMesh) a.boundingSphere = bodyReach;
      const c = (Array.isArray(a.material) ? a.material : [a.material]).map((h) => {
        const u = h.clone();
        return (
          (u.userData.owned = !0),
          (u.userData.face = /Head|Skull|Jaw|Face/i.test(a.name)),
          // A model shares one material between all its parts, so the surface is chosen here, part by part.
          finish(u, surfaceOf(a.name)),
          u instanceof We &&
            u.emissiveIntensity < 0.05 &&
            (u.emissive.set("#fff6e8"), (u.emissiveIntensity = 0.08)),
          u
        );
      });
      a.material = Array.isArray(a.material) ? c : c[0];
      for (const h of c) h instanceof We && r.push(h);
    }),
    { rig: t, mixer: n, actions: i, mats: r }
  );
}
function rl(s, e) {
  const t = s.getObjectByName("handslotr");
  if (!t) return;
  const n = e.clone(!0);
  (n.traverse((i) => {
    const r = i;
    if (!r.isMesh) return;
    ((r.castShadow = !0), (r.frustumCulled = !1));
    r.material = lit(r.material.clone(), surfaceOf(r.name));
    r.material.userData.owned = true;
  }),
    n.position.set(0, 0.033, 0),
    n.quaternion.set(0, -1, 0, 0),
    t.add(n));
}
function lx(s, e) {
  const t = s.tracks.filter((n) => {
    const i = cx(n.name);
    return i ? !!e.getObjectByName(i) : !1;
  });
  return new Gr(s.name, s.duration, t);
}
function cx(s) {
  return s.endsWith(".quaternion")
    ? s.slice(0, -11)
    : s.endsWith(".position")
      ? s.slice(0, -9)
      : s.endsWith(".scale")
        ? s.slice(0, -6)
        : s;
}
const Ua = [
    {
      id: "rashid",
      name: "راشد",
      skill: "صدمة واسعة",
      blurb: "سيف خاطف",
      maxHp: 120,
      speed: 7.15,
      cd: 3.4,
      accent: "#ff7a1a",
    },
    {
      id: "tariq",
      name: "طارق",
      skill: "صدمة الأرض",
      blurb: "مطرقة العاصفة",
      maxHp: 146,
      speed: 5.55,
      cd: 5.6,
      accent: "#7ad7ff",
    },
    {
      id: "noura",
      name: "نورة",
      skill: "عاصفة دوارة",
      blurb: "رمح الطاقة",
      maxHp: 100,
      speed: 6.95,
      cd: 5,
      accent: "#d07bff",
    },
  ],
  hx = new on(0.4, 0.023, 5, 16),
  ux = new ie("#ffffff"),
  impactAmber=new ie("#ff6b1c"),impactChip=new ie("#ffbe55"),impactRed=new ie("#e04427"),impactTint=new ie(),haloTone=new ie(),
  Hc = new ie();
// Boss fury: when it starts, how much harder it hits, and its colour.
const ranged = new Set(["mage", "ninja", "gunner", "archer", "wameed", "roots", "watar"]);
const enrageAt = balance.fury.at, enrageHit = balance.fury.hit, rageRed = new ie("#ff1026");
let dx = 1;
const fx = {
  swarmer: {
    name: "سرب",
    ...balance.monsters.swarmer,
    radius: 0.42,
    scale: 0.92,
    accent: "#c6e86a",
    style: "claws",
    weapon: "blade",
  },
  brute: {
    name: "ضخم",
    ...balance.monsters.brute,
    radius: 0.78,
    scale: 1.28,
    accent: "#e0a060",
    style: "axe",
    weapon: "axe",
  },
  caster: {
    name: "ناقِش",
    ...balance.monsters.caster,
    radius: 0.46,
    scale: 1.12,
    accent: "#d6ff6a",
    style: "staff",
    weapon: "staff",
  },
  boss: {
    name: "جلمود",
    ...balance.monsters.boss,
    radius: 1.35,
    scale: 2.15,
    accent: "#ff4a2a",
    style: "axe",
    weapon: "axe",
  },
};
function ko(s, e, t) {
  ((s.style = e),
    s.rig.traverse((r) => {
      /Sword|Axe|Staff|Wand/i.test(r.name) && (r.visible = !1);
    }));
  const n = s.rig.getObjectByName("handslotr");
  if (!n) return;
  // A pair of weapons shares its materials between the two hands.
  const old = [n, s.rig.getObjectByName("handslotl")].map((slot) => slot?.getObjectByName("chosen-weapon"));
  freeMaterials(old, (m) => m.userData.forged);
  for (const weapon of old) weapon?.removeFromParent();
  const i = new Qe();
  i.name = "chosen-weapon";
  i.add(trimWeapon(signatureWeapon(s, e), e));
  n.add(i);
  s.grip=i;
  if (s.job==="falcon"||e === "star"||e==="fists") s.rig.getObjectByName("handslotl")?.add(i.clone(true));
}
function outfit(hero, job, lib, levels, girl) {
  // Preserve the original collision radius when swapping Watar's visual rig.
  if(hero.heroId==="noura")hero.radius = job==="watar" && !girl ? .46 : .44;
  undressIdentity(hero);strip(hero);hero.bare=null;hero.plain=null;
  hero.boy=job==="watar"&&!girl;   // both of the pair wear the same frame here
  const info = classes[job];
  hero.job = job;hero.drainEnd=0;
  if(hero.cells){hero.cells.removeFromParent();hero.cells.children[0].material.dispose();hero.cells=null}
  if(job==="wameed"){
    const cells=hero.cells=new Qe(),mat=new De({color:"#8fefff",toneMapped:false});
    mat.userData.owned=true;
    for(let j=-1;j<=1;j++){
      const m=new ne(Kt.gem,mat);
      m.position.set(j*.37,2.36-.14*j*j,0);m.scale.y=1.55;cells.add(m);
    }
    cells.visible=false;hero.root.add(cells);
  }
  hero.deflectReady=0;hero.guardReady=0;hero.bark=0;hero.reflection=null;hero.whirl=0;hero.focusShots=0;hero.chord=null;hero.garden=null;hero.victoryTime=0;
  hero.pose.scale.setScalar(1);
  hero.maxHp = Math.round(info.hp * (1 + balance.tree.heart * levels.heart));
  hero.speed = info.speed;
  hero.cdMax = info.cd * (1 - balance.tree.echo * levels.echo);
  hero.scale = job === "heavy" ? 1.19 : job === "ninja" ? 0.93 : 1.05;
  hero.accent.set(info.color);
  const cape = hero.root.getObjectByName("cape-sway");
  cape.visible = job !== "ninja";
  const cloth=({lancer:"#068755",shadow:"#371950",watar:"#c31c4d"})[job];
  const cloak=cloth??identityCape(job);
  if(cloak)cape.material.color.set(cloak);
  else cape.material.color.copy(hero.accent);
  const head = hero.rig.getObjectByName("head");
  const old = head.getObjectByName("crest");
  old?.material.dispose();
  old?.removeFromParent();
  const crest = new ne(
    lib.regalia.getObjectByName("crown-" + (dawn[job]?.crest??{gunner:"lancer",shadow:"heavy",archer:"lancer",dragon:"samurai"}[job]??job)).geometry,
    lit(new We({
      vertexColors: true,
      side: at,
      emissive: info.color,
      emissiveIntensity: 0.045,
    }), "metal"),
  );
  crest.material.userData.owned = true;
  crest.castShadow = true;
  crest.name = "crest";
  head.add(crest);
  hero.rig.traverse((node) => {
    if (/_(Helmet|Cape|Hat)$/.test(node.name) || node.name === "Mug") node.visible = false;
  });
  cape.position.y = hero.heroId === "noura" ? 0.78 : 0.99;
  cape.scale.y = hero.heroId === "noura" ? 0.78 : 1;
  hero.cape = cape;
  equipInsignia(hero, job);
  hero.rig.traverse((mesh) => {
    if (!mesh.isMesh || mesh.name === "identity-face" || !hero.mats.includes(mesh.material)) return;
    const mat = mesh.material;
    mat.color.set(identityDye(job) ?? "#ffffff").lerp(hero.accent, 0.16);
    if(cloth&&/Body|Arm|Leg/.test(mesh.name))mat.color.lerp(new ie(cloth),.64);
    mat.emissive.copy(hero.accent);
    mat.emissiveIntensity = 0.07;
  });
  _s(hero);
  ko(hero, info.weapon, lib);
}
function dress(hero, index) {
  hero.suit = index;hero.cape.material.emissiveIntensity=.07;hero.cape.material.emissive?.set(hero.accent);hero.trail=index<=-7?new ie(costume(index).trim):null;
  const previous = hero.root.getObjectByName("ceremony");
  freeMaterials([previous]);
  previous?.removeFromParent();
  // A second outfit is dyed onto the bare cloth, not on top of the first one.
  for(const [mat,color,glow,power] of hero.plain||[]){mat.color.copy(color);mat.emissive.copy(glow);mat.emissiveIntensity=power}
  hero.plain=null;hero.suitShape=0;hero.crown=hero.harness=hero.sunRing=null;
  if (!index) return;
  const { color, trim, shape } = costume(index);
  hero.suitShape=shape;
  hero.grip?.traverse(p=>{
    if(p.material?.userData?.enamel){
      p.material.color.set(color);p.material.emissive.set(trim);p.material.emissiveIntensity=.3;
    }
  });
  const group = new Qe();
  group.name = "ceremony";
  hero.root.add(group);
  hero.cape.visible = true;
  hero.cape.material.color.set(color);
  const crest = hero.rig.getObjectByName("crest");
  crest.material.emissive.set(color);
  crest.material.emissiveIntensity = 0.31;
  const cloth=new Set();
  hero.rig.traverse(mesh=>{if(mesh.isSkinnedMesh&&/Body|Arm|Leg/.test(mesh.name))cloth.add(mesh.material)});
  hero.plain=[...cloth].map(mat=>[mat,mat.color.clone(),mat.emissive.clone(),mat.emissiveIntensity]);
  hero.rig.traverse((mesh) => {
    if (mesh.isSkinnedMesh && /Body|Arm|Leg/.test(mesh.name)) {
      mesh.material.color.lerp(new ie(color), 0.56);
      mesh.material.emissive.set(color);
      mesh.material.emissiveIntensity = 0.12;
    }
  });
  let holder = group;
  const part = (geo, tint, x, y, z, angle, sx, sy, sz) => {
    const obj = new ne(geo, Bo(tint, tint));
    obj.material.emissiveIntensity = 0.28;
    obj.position.set(x, y, z);
    obj.rotation.z = angle;
    obj.scale.set(sx, sy, sz);
    holder.add(obj);
    return obj;
  };
  // The painted heroes' larger heads fill the usual place of these pieces. There they reach out from the body on a
  // strut to where the headwear leaves them in view, and the crown and the ring clear it.
  const usual = hero.heroId === "noura" ? 1.78 : 1.97, berth = costumeBerth(hero);
  const fan = (geo, tint, side, turn, length, sx, sy, sz) => {
    const [x, y, z] = berth.root;
    part(geo, tint, side * (x + Math.sin(turn) * length / 2), y + Math.cos(turn) * length / 2, z - turn * .02, -side * turn, sx, sy, sz);
  };
  if (berth) {
    const pads = shape === 2 || shape === 3, [x, y, z] = pads ? berth.strut.shoulder : berth.strut.root, [tx, ty, tz] = pads ? [berth.shoulder[0] - .1, berth.shoulder[1], z] : berth.root;
    // Wings and shoulder pieces are fixed to the chest and move with it.
    holder = new Qe(); group.add(holder); harness(hero, holder, [y, z], pads ? 1 : 0.35);
    // Under the shoulder block it widens into one piece with it; behind the wings it stays slim.
    for (const side of [-1, 1]) {
      const way = new R(side * (tx - x), ty - y, tz - z), strut = part(Kt.strut, pads ? color : trim, side * (x + tx) / 2, (y + ty) / 2, (z + tz) / 2, 0, pads ? .1 : .045, way.length() + .04, pads ? .17 : .045);
      strut.quaternion.setFromUnitVectors(ringUp, way.normalize());
      strut.name = "costume-strut";
    }
  }
  if(shape>=5){
    if(shape===5){hero.cape.material.emissive?.set(trim);hero.cape.material.emissiveIntensity=.45;
      const size=berth?berth.ring.r/.78:.72;
      const wings=holder;holder=group;
      const ring=part(Kt.ring,trim,0,berth?.ring.y??1.36,-.48,0,size,size,1);holder=wings;
      if(berth)hero.sunRing={ring,y:ring.position.y};}
    for(const side of [-1,1]){
      if(shape===6)part(Kt.halo,trim,(berth?.halo[0]??.52)*side,berth?.halo[1]??1.18,berth?-.34:0,0,.86,.86,.84);
      for(let i=0;i<3;i++){
        const off=i*.11,geo=[Kt.wing,Kt.crown,Kt.gem,Kt.spike][shape-5],tint=i===1?color:trim;
        if(berth)fan(geo,tint,side,1.2+.33*i,.84-.06*i,shape===5?.28:1,shape===5?1.2:[,3.6,3,3][shape-5],1);
        else part(geo,tint,
          side*(.34+off),1.22+off*(shape===8?1:-1),-.31,-side*(.25+.22*i),
          shape===5?.28:1,shape===5?1.2:2.4+off*3,1);
      }
    }
    return;
  }
  if (shape === 2 || shape === 4) {
    // Over a painted hero the crown is one group, seated on the headwear by `identityPose`.
    const held = holder;
    if (berth) { holder = new Qe(); holder.position.y = usual; group.add(holder); hero.crown = { group: holder, usual }; }
    const top = berth ? 0 : usual;
    part(Kt.halo, trim, 0, top, 0, 0, 1, 1, 1).rotation.x = Math.PI / 2;
    for (let k = 0; k < 6; k++)
      part(
        shape === 2 ? Kt.crown : Kt.shard,
        k % 2 ? trim : color,
        0.32 * Math.sin((k * Math.PI) / 3),
        top + 0.09,
        0.32 * Math.cos((k * Math.PI) / 3),
        0,
        0.8,
        1,
        0.8,
      );
    holder = held;
  }
  for (const side of [-1, 1]) {
    if (berth && (shape === 1 || shape === 4)) {
      for (let j = 0; j < 3; j++) fan(Kt.wing, j === 1 ? trim : color, side, 1.2 + j * 0.33, 0.86 - j * 0.08, 0.34, 1.2 - j * 0.12, 1);
    } else if (shape === 1 || shape === 4) {
      for (let j = 0; j < 3; j++)
        part(
          Kt.wing,
          j === 1 ? trim : color,
          side * (0.41 + 0.1 * j),
          1.01 - j * 0.13,
          -0.29,
          -side * (0.43 + j * 0.27),
          0.32,
          1.07 - j * 0.12,
          1,
        );
    } else {
      const [x, y] = berth?.shoulder ?? [0.39, 1.12], spread = berth?.spike ?? 0;
      part(Kt.box, color, side * x, y, 0, -side * 0.28, 1.25, 1.32, 1.25);
      for (let j = 0; j < 3; j++)
        part(Kt.spike, trim, side * (x - 0.04 + spread + 0.1 * j), y + 0.17 - j * 0.045, 0, -side * 0.67, 1, 1, 1);
    }
  }
  _s(hero);
}
function gx(s, e) {
  const t = Ua.find((i) => i.id === s) ?? Ua[0],
    n = ol(e.heroes[s], e, {
      kind: "hero",
      heroId: s,
      enemyKind: null,
      style: s === "tariq" ? "hammer" : s === "noura" ? "spear" : "sword",
      name: t.name,
      hp: t.maxHp,
      speed: t.speed,
      radius: s === "tariq" ? 0.52 : s === "noura" ? 0.44 : 0.46,
      scale: 1,
      cd: t.cd,
      poise: 0,
      accent: t.accent,
    });
  return n;
}
function xx(s, e) {
  const t = fx[s],
    n = ol(e.enemies[s], e, {
      kind: "enemy",
      heroId: null,
      enemyKind: s,
      style: t.style,
      name: t.name,
      hp: t.hp,
      speed: t.speed,
      radius: t.radius,
      scale: t.scale,
      cd: 0,
      poise: t.poise,
      accent: t.accent,
    });
  return (enemyMark(n,s),rl(n.rig, e.weapons[t.weapon]), s === "boss" && vx(n), _s(n), n);
}
const unitGeo = {
  blob: new ls(0.55, 20),
  status: new Tn(0.11, 8, 6),
  eye: new Tn(0.04, 6, 5),
};
function ol(s, e, t) {
  const { rig: n, mixer: i, actions: r, mats: o } = ax(s, e.clips,t.kind==="hero"),
    a = new Qe();
  const pose = new Qe();
  pose.add(n);
  a.add(pose);
  const l = new ie(t.accent),
    c = new ne(unitGeo.blob, new De({ color: "#000000", transparent: !0, opacity: 0.32, depthWrite: !1 }));
  ((c.rotation.x = -Math.PI / 2), (c.position.y = 0.03), a.add(c));
  const h = new ne(
    ringShapes.enemy,
    onePass(new De({ color: "#ff3b3b", vertexColors: !0, side: at, transparent: !0, opacity: 0.95, toneMapped: !1, depthWrite: !1 })),
  );
  h.renderOrder = 3;
  ((h.rotation.x = -Math.PI / 2), (h.position.y = 0.045));
  const u = new ne(
    ringShapes.fangs,
    onePass(new De({ color: "#ff242c", vertexColors: !0, side: at, transparent: !0, opacity: 0.95, toneMapped: !1, depthWrite: !1 })),
  );
  u.renderOrder = 3;
  ((u.name = "boss-ring"), (u.visible = !1), h.add(u), a.add(h));
  const d = new ne(unitGeo.status, new De({ color: "#ff6a1a", toneMapped: !1, depthWrite: !1 }));
  ((d.name = "status-pip"), (d.position.y = 2.15), (d.visible = !1), a.add(d));
  const p = new Qe();
  ((p.name = "eye-glow"), (p.visible = !1));
  const g = new De({ color: "#ff3b3b", toneMapped: !1 });
  for (const m of [-0.07, 0.07]) {
    const f = new ne(unitGeo.eye, g);
    (f.position.set(m, 1.5, 0.14), p.add(f));
  }
  if ((a.add(p), t.kind === "hero")) {
    const m = new ne(
      e.regalia.getObjectByName("mantle").geometry,
      lit(new We({
        vertexColors: true,
        side: at,
        color: t.heroId === "noura" ? "#e7a0b8" : "#c4472a",
      }), "cloth"),
    );
    ((m.name = "cape-sway"), m.position.set(0, 1.05, -0.18), (m.castShadow = !0), a.add(m));
  }
  // Share the ground and marker meshes across spawns, dispose instance materials with their unit.
  for (const mesh of [c, h, u, d, ...p.children]) mesh.material.userData.owned = true;
  const _ = {
    uid: `u${dx++}`,
    kind: t.kind,
    heroId: t.heroId,
    enemyKind: t.enemyKind,
    style: t.style,
    name: t.name,
    root: a,
    rig: n, pose,
    parts: bx(),
    blob: c,
    marker: h,
    mats: o,
    rim: { value: new ie(edgeRole.enemy) },
    shadow: shade(),
    accent: l,
    pos: new R(),
    vel: new R(),
    from: new R(),
    to: new R(),
    yaw: 0,
    hop: 0,
    hover: 0,
    radius: t.radius,
    hp: t.hp,
    maxHp: t.hp,
    speed: t.speed,
    alive: !0,
    anim: "idle",
    animT: 0,
    walk: 0,
    flash: 0,
    stagger: 0,
    iFrame: 0,
    dodgeT: 9,
    perfectUsed: !1,
    atkStep: 0,
    swing: null,
    hitSet: new Set(),
    skillT: 0,
    skillHits: 0,
    cd: 0,
    cdMax: t.cd,
    ai: "chase",
    aiT: 0,
    attack: "",
    dying: 0,
    remove: !1,
    scale: t.scale,
    superArmor: !1,
    poise: t.poise,
    phase: Math.random() * Math.PI * 2,
    aim: null,
    mixer: i,
    actions: r,
    clipName: "",
    element: null,
    shiny: !1,
    level: 1,
    exp: 0,
    evolved: !1,
    team: "foe",
    driven: !1,
    title: "",
  };
  return (_s(_), _);
}
function vx(s) {
  s.rig.traverse((e) => {
    const t = e;
    if (!t.isMesh) return;
    const n = Array.isArray(t.material) ? t.material : [t.material];
    for (const i of n)
      i instanceof We &&
        (t.name.includes("Eyes")
          ? (i.emissive.set("#ff3a1a"), (i.emissiveIntensity = 1.5), i.color.set("#ffd0c2"))
          : (t.name.includes("Body") || t.name.includes("Helmet") || t.name.includes("Head")) &&
            (i.color.set("#e8b184"), i.emissive.set("#5a2414"), (i.emissiveIntensity = 0.18)));
  });
}
function Mx(s, e, t) {
  const n = t ? "#ffd76a" : M_[e],
    i = new ie(n);
  ((s.element = e),
    (s.shiny = t),
    s.accent.set(n),
    s.rig.traverse((c) => {
      const h = c;
      if (!h.isMesh) return;
      const u = Array.isArray(h.material) ? h.material : [h.material];
      for (const d of u)
        d instanceof We &&
          (d.color.lerp(i, /Head|Skull|Eyes|Jaw|Face/i.test(h.name) ? 0 : t ? 0.22 : 0.12),
          h.name.includes("Eyes") && (d.emissive.set(n), (d.emissiveIntensity = t ? 1.1 : 0.7)));
    }));
  s.elementBand?.removeFromParent();
  const a = new De({ color: n, transparent: !0, opacity: t ? 0.5 : 0.36, toneMapped: !1, depthWrite: !1 });
  a.userData.owned = !0;
  const l = new ne(hx, a);
  // Keep the element hint under the feet. The team ring must stay the only bold one.
  l.scale.setScalar(0.66);
  ((l.name = "element-aura"), (l.rotation.x = -Math.PI / 2), (l.position.y = 0.06), s.elementBand=l, s.root.add(l), _s(s));
}
function yx(s, e, t, n) {
  const i = ol(s, e, {
    kind: "enemy",
    heroId: null,
    enemyKind: t.enemyKind,
    style: t.style,
    name: t.name,
    hp: t.hp,
    speed: t.speed,
    radius: t.radius,
    scale: t.scale,
    cd: 0,
    poise: t.poise,
    accent: t.accent,
  });
  return (n && rl(i.rig, e.weapons[n]), _s(i), i);
}
function Sx(s, e, t, n) {
  const i = new ie(e),
    r = new ie(t),
    o = new ie(n);
  (s.accent.copy(o),
    s.rig.traverse((l) => {
      const c = l;
      if (!c.isMesh) return;
      const h = Array.isArray(c.material) ? c.material : [c.material],
        u = /Sword|Axe|Shield|Staff|Wand|Helmet|Metal|Armor|Pauldron/i.test(c.name);
      for (const d of h)
        d instanceof We &&
          (d.color.lerp(u ? r : i, u ? 0.56 : 0.25),
          d.emissive.copy(o),
          (d.emissiveIntensity = c.name.includes("Eyes") ? 0.78 : d.userData.face ? 0 : u ? 0.11 : 0.045),
          c.name.includes("Eyes") && d.color.copy(o));
    }));
  _s(s);
}
// Silhouette light by allegiance. Applied to every lit part, gear included.
const edgeRole = { player: 0xfff0cf, control: 0xffd48a, ally: 0x55b0ff, enemy: 0xff9a52, boss: 0xff4034 };
export function rimLight(unit) {
  if (!unit?.rim) return;
  unit.root.traverse((part) => {
    if (part.isMesh) for (const material of [part.material].flat()) edgeLight(material, unit.rim, unit.shadow && (/Eyes/.test(part.name) ? { ...unit.shadow, amount: still } : unit.shadow));
  });
}
function _s(s) {
  rimLight(s);
  for (const e of s.mats)
    ((e.userData.baseEm = e.emissive.clone()), (e.userData.baseEmI = e.emissiveIntensity));
}
function bx() {
  return {
    body: new Qe(),
    torso: new Qe(),
    head: new Qe(),
    armL: new Qe(),
    armR: new Qe(),
    legL: new Qe(),
    legR: new Qe(),
    weapon: new Qe(),
  };
}
// One slow beat, under once a second, shared by the red light and the red glow.
const ragePulse = () => .5+.5*Math.sin(ringTime*5);
function Sr(s, e) {
  if(s.mantle) drift(s,e);
  const foe=s.kind==="enemy"&&s.team!=="ally";
  // A struck foe turns white-hot for about a tenth of a second, on its own body only. Blows that follow
  // closely are softened (s.pop) so a fast chain never strobes.
  const t = foe ? Math.max(0,Math.min(1,(s.flash-.5)*2.6))*(s.skillFlash ? .9 : .62)*(s.pop ?? 1)*(preferences.motion ? 1 : .4) : s.flash;
  const rage = foe&&s.enraged&&s.alive ? .55+(preferences.motion ? .2*ragePulse() : 0) : 0;
  for (const n of s.mats) {
    const i = n.userData.baseEm,
      r = n.userData.baseEmI ?? 0;
    if (!i) continue;
    Hc.copy(i);
    let power = r;
    if (rage && !n.userData.face) { Hc.lerp(rageRed, .8); power = Math.max(r, .12) + rage * .55 * (n.userData.fury ?? 1); }
    n.emissive.copy(Hc.lerp(ux, t));
    n.emissiveIntensity = power + t * (n.userData.face ? 0.14 : foe ? 0.62 : 0.5);
  }
}
function br(s, e) {
  if (!s.mixer) return;
  identityPose(s, false);
  const t = wx(s);
  if (t !== s.clipName || s.restartClip) {
    s.restartClip = false;
    const n = s.actions.get(t) ?? s.actions.get("Idle"),
      i = s.clipName ? s.actions.get(s.clipName) : void 0;
    if (n) {
      const r =
        t === "Death_A" ||
        t === "Hit_A" ||
        t === "Dodge_Forward" ||
        t.includes("Melee") ||
        t.startsWith("Spellcast");
      (n.setLoop(r ? _h : xh, r ? 1 : 1 / 0), (n.clampWhenFinished = r), n.reset());
      const o =
        s.anim === "finisher"
          ? 0.62
          : s.anim === "attack"
            ? (s.swing?.end ?? 0.3)
            : s.anim === "skill"
              ? s.style === "axe"
                ? 0.62
                : s.style === "spear"
                  ? 0.32
                  : 0.42
              : 0;
      n.setEffectiveTimeScale(Tx(t, n.getClip().duration, o));
      const gait=k=>k==="Running_A"||k==="Walking_A";
      if(i&&gait(t)&&gait(s.clipName))n.time=i.time/i.getClip().duration*n.getClip().duration;
      const a = s.anim === "attack" ? 0.065 : 0.12;
      i && i !== n ? n.fadeIn(a).play() : n.play();
    }
    (i && i !== n && i.fadeOut(s.anim === "attack" ? 0.065 : 0.12), (s.clipName = t));
  }
  if (s.anim === "run" && s.kind === "hero") {
    const speed = s.vel.length();
    s.actions.get(t)?.setEffectiveTimeScale(Ux(speed / (t === "Walking_A" ? 2.45 : 5.35), 0.68, 1.58));
  }
  (s.mixer.update(Math.max(0, e)), identityPose(s, true), Ax(s));
  if (s.squash) recoil(s, e);
  if(s.kind==="hero"){tendFinery(s,e,!preferences.motion);identityWear(s,e);tendCosmetics(s,e,!preferences.motion)}
}
// A struck body is pressed down and wide, then springs back to its own size. It holds through an impact
// freeze because no time passes there, and it only touches the drawn pose, never the collision body.
function recoil(s, e) {
  const k = s.squash * (s.enemyKind === "boss" ? .4 : 1) * (preferences.motion ? 1 : .35);
  if (!s.alive) { s.squash = 0; s.pose.scale.setScalar(1); return; }
  s.pose.scale.x *= 1 + .1 * k; s.pose.scale.z *= 1 + .1 * k; s.pose.scale.y *= 1 - .15 * k;
  s.squash = s.squash < .02 ? 0 : s.squash * Math.exp(-13 * Math.max(0, e));
}
function wx(s) {
  // Every normal strike of a hero names its own clip. Second skills keep the class defaults below.
  if(s.anim==="attack"&&(s.kind==="hero"||s.driven)&&s.job&&s.swing?.kind!=="heavy")return moveOf(s.job,s.atkStep).clip;
  if(s.anim==="skill"&&dawn[s.job])return ({watar:"Spellcasting",falcon:"1H_Melee_Attack_Slice_Diagonal",roots:"Spellcasting",mirror:"1H_Melee_Attack_Slice_Diagonal",tide:"2H_Melee_Attack_Spin",tayf:"1H_Melee_Attack_Slice_Diagonal",wameed:"Spellcast_Shoot",madar:"2H_Melee_Attack_Spin"})[s.job];
  if(s.anim==="attack"&&(s.job==="wameed"||s.job==="watar"))return "Spellcast_Shoot";
  if(s.anim==="attack" && s.job==="heavy")return "2H_Melee_Attack_Spin";
  if(s.anim==="attack" && s.job==="samurai")
    return s.atkStep===2?"2H_Melee_Attack_Spin":s.atkStep===1?"1H_Melee_Attack_Slice_Horizontal":"1H_Melee_Attack_Slice_Diagonal";
  if (s.anim === "run" && s.kind === "hero" && s.vel.length() < (s.clipName === "Walking_A" ? 4 : 3.2))
    return "Walking_A";
  if ((s.style === "staff" || s.style === "star") && s.anim === "attack") return "Spellcast_Shoot";
  if((s.job==="gunner"||s.job==="archer") && ["attack","skill"].includes(s.anim))return "Spellcast_Shoot";
  if (s.anim === "skill" && s.job === "mage") return "Spellcasting";
  if (s.anim === "skill" && s.job === "samurai") return "1H_Melee_Attack_Slice_Diagonal";
  if (s.anim === "finisher" && ["wind", "dark", "ice"].includes(s.art)) return "Spellcasting";
  if (s.anim === "finisher" && ["quake", "volcano"].includes(s.art)) return "2H_Melee_Attack_Chop";
  if (s.anim === "finisher" && s.job === "heavy") return "2H_Melee_Attack_Chop";
  if (s.anim === "finisher" && s.job === "mage") return "Spellcasting";
  return s.anim === "dead"
    ? "Death_A"
    : s.anim === "hit"
      ? "Hit_A"
      : s.anim === "dodge"
        ? "Dodge_Forward"
        : s.anim === "finisher"
          ? "2H_Melee_Attack_Spin"
          : s.anim === "heavy"
            ? "2H_Melee_Attack_Chop"
            : s.anim === "skill"
              ? s.style === "axe"
                ? "2H_Melee_Attack_Chop"
                : s.style === "spear"
                  ? "Dodge_Forward"
                  : s.kind === "hero"
                    ? "2H_Melee_Attack_Spin"
                    : s.heroId === "noura"
                      ? "Spellcast_Shoot"
                      : "1H_Melee_Attack_Slice_Horizontal"
              : s.anim === "attack"
                ? s.style === "axe"
                  ? s.atkStep >= 2
                    ? "2H_Melee_Attack_Spin"
                    : "2H_Melee_Attack_Chop"
                  : s.style === "spear"
                    ? "1H_Melee_Attack_Chop"
                    : s.atkStep <= 0
                      ? "1H_Melee_Attack_Slice_Horizontal"
                      : s.atkStep === 1
                        ? "1H_Melee_Attack_Slice_Diagonal"
                        : "1H_Melee_Attack_Chop"
                : s.anim === "run"
                  ? "Running_A"
                  : "Idle";
}
function Tx(s, e, t = 0) {
  return t > 0 && (s.startsWith("1H_Melee") || s.startsWith("2H_Melee") || s.startsWith("Spellcast"))
    ? e / t
    : s.startsWith("1H_Melee") || s.startsWith("2H_Melee") || s.startsWith("Spellcast")
      ? e / 0.42
      : s === "Dodge_Forward"
        ? e / 0.36
        : s === "Hit_A"
          ? 1.25
          : 1;
}
const Oo = new R(1, 0, 0),
  Ki = new an(),
  Vc = new WeakMap();
function Ex(s) {
  const e = Vc.get(s);
  if (e) return e;
  const t = {};
  return (
    s.rig.traverse((n) => {
      if (!n.isBone) return;
      const i = n.name.toLowerCase(),
        r = /(^|[._])l$|left/.test(i),
        o = /(^|[._])r$|right/.test(i);
      /upper.?leg|thigh|leg.?upper/.test(i)
        ? r
          ? (t.l = n)
          : o && (t.r = n)
        : !t.spine && /spine|chest/.test(i) && (t.spine = n);
    }),
    Vc.set(s, t),
    t
  );
}
// Relative to the animation rig only. Never change the collision body or camera.
function accentPose(s){
  const group=s.pose;
  if(!group)return;
  group.position.set(0,0,0);
  group.rotation.set(0,0,0);
  if(!s.alive)return;
  group.scale.setScalar(1);
  if(dawn[s.job])return dawnPose(s,group,dawn[s.job]);
  if(s.anim==="hit"){
    const shock=Math.min(1,s.flash||0);
    group.rotation.x=-.16*shock;
    group.position.z=-.085*shock;
    return;
  }
  if(s.enemyKind==="boss" && preferences.motion){
    if(s.ai==="intro"){
      const p=Math.min(1,Math.max(0,s.aiT/(s.spire?.intro??1.2)));
      const beat=Math.sin(Math.PI*p);
      switch(s.kit){
        case "wind": group.rotation.y=2*Math.PI*p;break;
        case "wings": group.position.y=.92*beat;group.rotation.z=.28*beat;break;
        case "ice": group.rotation.x=-.31*Math.sin(2*Math.PI*p);break;
        case "halo": group.position.y=.55*beat;group.rotation.x=-.28*beat;break;
        case "runes": group.rotation.y=.8*Math.sin(2*Math.PI*p);break;
        case "crescent": group.rotation.z=.33*Math.sin(2*Math.PI*p);break;
        case "sun": group.position.y=.34*Math.abs(Math.sin(2*Math.PI*p));break;
        default: group.rotation.x=.31*beat;group.position.y=-.12*beat;
      }
    }else if(s.ai==="windup"){
      const charge=Math.sin(Math.PI*(s.drawCharge||0));
      if(s.attack==="cleave")group.rotation.y=-.67*charge;
      else if(s.attack==="leap")group.rotation.x=.44*charge;
      else group.rotation.x=-.33*charge;
    }
    return;
  }
  if(s.anim==="skill"&&(s.job==="warrior"||s.job==="lancer")){
    const p=Math.min(1,s.skillT/(s.job==="warrior"?.42:.32));
    if(s.job==="warrior"){group.rotation.y=2*Math.PI*p;group.position.y=.17*Math.sin(Math.PI*p)}
    else {group.rotation.x=.4*Math.sin(Math.PI*p);group.position.z=.26*Math.sin(Math.PI*p)}
    return;
  }
  const swing=s.swing;
  if(!swing || s.kind!=="hero")return;
  strikePose(group,swing,s.job);
}
// Place the blade in hero space so the imported wrist twist cannot bend the guard.
const swordAxis=new R(), bladeUp=new R(0,1,0), handRotation=new an(), bodyRotation=new an();
function drawKatana(h){
  const slot=h.grip, blade=slot?.children[0];
  if(!blade || !slot.parent)return;
  if(!["idle","run","attack"].includes(h.anim)){slot.quaternion.identity();return}
  const swing=h.anim==="attack"?h.swing:null;
  const t=swing?.t??0, wind=swing?.wind??.1, side=swing?.side??1;
  const draw=Math.min(1,Math.max(0,(t/wind-.28)/.72));
  const sweep=draw*draw*(3-2*draw);
  const a=side*(2.65-2.73*sweep-.86*Math.min(1,Math.max(0,(t-wind)/.09)));
  h.pose.getWorldQuaternion(bodyRotation);
  slot.parent.getWorldQuaternion(handRotation);
  swordAxis.set(Math.sin(a),.27+.14*sweep,Math.cos(a)).normalize().applyQuaternion(bodyRotation);
  slot.quaternion.setFromUnitVectors(bladeUp,swordAxis).premultiply(handRotation.invert()).multiply(handRotation.copy(blade.quaternion).invert());
}
// A thrown or stabbing weapon turns in the hand while it strikes, and is back in its grip when the strike ends.
const wristTurn=new an();
function turnWrist(h){
  const slot=h.grip,way=strokeOf(h.job)?.wrist,shape=way&&weaponShape(slot);
  if(!shape||!slot.parent)return;
  const swing=h.anim==="attack"&&h.swing?.kind==="light"?h.swing:null;
  const p=swing?Math.min(1,swing.t/Math.max(.01,swing.end)):0;
  slot.quaternion.identity();
  if(!(p>0&&p<1))return;
  if(way==="twirl"){
    // Whole turns about the weapon's own face.
    swordAxis.set(0,0,1).applyQuaternion(shape.quaternion);
    slot.quaternion.setFromAxisAngle(swordAxis,(swing.side??1)*2*Math.PI*p*p*(3-2*p));
    return;
  }
  h.pose.getWorldQuaternion(bodyRotation);
  slot.parent.getWorldQuaternion(handRotation);
  const sweep=swing.arc<1.1||swing.arc>4?0:(swing.side??1)*.55*Math.cos(Math.PI*p);
  swordAxis.set(Math.sin(sweep),.06,Math.cos(sweep)).normalize().applyQuaternion(bodyRotation);
  wristTurn.setFromUnitVectors(bladeUp,swordAxis).premultiply(handRotation.invert()).multiply(handRotation.copy(shape.quaternion).invert());
  slot.quaternion.slerp(wristTurn,Math.min(1,2.2*Math.sin(Math.PI*p)));
}
function Ax(s) {
  accentPose(s);
  if(s.cells){
    s.cells.visible=s.focusShots>0&&s.alive;
    if(s.cells.visible){
      s.cells.children[0].material.color.set(s.focusShots===3?"#ffe452":"#8fefff");
      for(let j=0;j<3;j++)s.cells.children[j].visible=j<s.focusShots;
      s.cells.rotation.y=s.walk*.25;
    }
  }
  if(s.job==="samurai")drawKatana(s);
  else if(s.kind==="hero")turnWrist(s);
  const e = Ex(s),
    t = s.vel.lengthSq() > 0.35,
    n = s.anim === "attack" || s.anim === "skill" || s.anim === "heavy";
  if (s.kind === "hero" && n && t && e.l && e.r) {
    const r = Math.sin(s.walk * 0.86) * Math.min(0.52, s.vel.length() * 0.08);
    (Ki.setFromAxisAngle(Oo, r),
      e.l.quaternion.multiply(Ki),
      Ki.setFromAxisAngle(Oo, -r),
      e.r.quaternion.multiply(Ki));
  }
  // Enemy torso rotation belongs to the mixer. Constant tracks need not be
  // rewritten every frame, so multiplying a procedural offset here accumulates.
  const i = s.cape;
  if (i) {
    const r = Math.min(0.92, Math.hypot(s.vel.x, s.vel.z) * 0.11);
    ((i.rotation.x = 0.06 + Math.sin(s.walk * 0.92) * 0.085 + r),
      (i.rotation.z = Math.sin(s.walk * 1.1) * 0.018 + (s.pose?.rotation.y || 0)*.32));
  }
}
const bondTones=bonds.map(b=>new ie(b.accent));
let ringTime=0;
const flatDisc=new an().setFromAxisAngle(Oo,-Math.PI/2), ringUp=new R(0,1,0), ringTurn=new an(), ringLift=new R();
// The ring behind a tilted hero rises just enough to pass over the floor, and comes back down with the hero.
function floatRing(s){
  const {ring,y}=s.sunRing,r=Kt.ring.parameters.radius*ring.scale.x,tube=Kt.ring.parameters.tube*ring.scale.x;
  const up=ringLift.copy(ringUp).applyQuaternion(Ki.copy(s.root.quaternion).invert());   // the world's up, seen by the hero
  const low=up.y*y+up.z*ring.position.z-r*Math.hypot(up.x,up.y)-tube+(s.hop+s.hover)/s.scale;
  ring.position.y=y+Math.max(0,.015-low)/Math.max(.5,up.y);
}
function groundUnit(s,tilt){
  if(s.sunRing)floatRing(s);
  // Counter the parent dodge/sword lean, keeping the disc at floor level. Only the lean is
  // cancelled: the turn stays, so the chevron points where the hero faces. The first upright
  // frame runs once more and restores the resting pose.
  const roll=s.root.rotation.z;
  if(!tilt&&!roll&&!s.marker.userData.tilted)return;
  s.marker.userData.tilted=!!(tilt||roll);
  const inverse=Ki.copy(s.root.quaternion).invert();
  s.marker.quaternion.copy(inverse).multiply(ringTurn.setFromAxisAngle(ringUp,s.root.rotation.y)).multiply(flatDisc);
  s.marker.position.set(0,(.055-s.hop-s.hover)/s.scale,0).applyQuaternion(inverse);
}
function At(s) {
  const rally=s.joinLeft&&preferences.motion ? .42*Math.sin(Math.PI*s.joinLeft/1.2) : 0;
  const e = s.hop + s.hover+rally;
  s.root.position.set(s.pos.x, e + groundHeight(s.root.parent, s.pos.x), s.pos.z);
  const t = s.anim === "dodge" ? Math.sin(Math.min(1, s.animT / 0.34) * Math.PI) * 0.42 : 0;
  (s.root.rotation.set(t, s.yaw, 0), s.root.scale.setScalar(s.scale));
  if (!s.alive && s.kind === "enemy" && s.dying > 0) {
    const t = Math.min(1, s.dying / 0.45);
    if (s.fall) s.root.position.addScaledVector(s.fall, 0.76 * t * (2 - t));
    s.root.position.y += 0.31 * Math.sin(Math.PI * t);
    s.root.rotation.z = 0.38 * t;
    s.root.scale.multiplyScalar(Math.max(0.001, 1 - Math.max(0, s.dying - 0.58) * 2.2));
  }
  const n = (0.035 - e) / Math.max(0.001, s.scale);
  ((s.blob.position.y = n), (s.marker.position.y = n + 0.02));
  const i = s.alive && s.root.visible;
  s.marker.visible = i;
  if(s.elementBand)s.elementBand.visible=i&&s.team!=="ally";
  const friendly=!s.driven&&(s.teammate || s.team==="ally"&&s.kind!=="hero");
  const o=s.enemyKind==="boss"&&!friendly&&!s.driven;
  // The body the player borrows, a guardian or a bot, stands on the amber ring. Never on a blue one.
  const before=s.enemyKind==="boss"?ringColors.boss:ringColors.enemy;
  const role=s.driven||s.steered?"control":friendly?"ally":s.kind==="hero"?"player":s.enemyKind==="boss"?"boss":"enemy";
  s.marker.geometry=ringShapes[role];
  s.marker.renderOrder=role==="player"||role==="control"?4:3;
  s.marker.material.color.setHex(ringColors[role]);
  s.marker.material.opacity=preferences.motion?ringPulse(role,ringTime,s.phase):1;
  s.rim.value.setHex(edgeRole[role]);
  if(role==="boss"&&s.enraged&&s.alive)s.rim.value.copy(rageRed).multiplyScalar(preferences.motion?1.5+.7*ragePulse():1.7);
  if(friendly&&s.joinLeft>1.02)s.marker.material.color.lerp(Hc.setHex(before),(s.joinLeft-1.02)/.18);
  s.marker.scale.setScalar((1+rally)*(role==="control"?1.1+(preferences.motion?.05*Math.sin(ringTime*5+s.phase):0):1));
  groundUnit(s,t);
  if((friendly||s.driven)&&s.kind==="enemy"){
    const badge=s.allyBadge??=s.root.getObjectByName("status-pip");
    // A blue crystal floats over the crown. The body, crest and size stay the boss's own.
    badge.visible=i&&!s.driven;
    badge.geometry=Kt.gem;badge.scale.set(.95,1.5,.95);
    badge.position.y=2.52+(preferences.motion?.05*Math.sin(ringTime*3+s.phase):0);
    badge.rotation.y=preferences.motion?ringTime*1.6:0;
    badge.material.color.setHex(0x4aa8ff);
    // Only the blue ally ring may mark the ground now.
    const own=s.kitRing??=s.root.getObjectByName("kit-ring")??null;
    if(own)own.visible=false;
  }
  const a = s.marker.getObjectByName("boss-ring");
  if (a) {
    a.visible = i && o;
    if (a.visible && preferences.motion) {
      const beat = ringPulse("boss", ringTime, s.phase);
      a.rotation.z = ringTime * 0.55;
      a.scale.setScalar(0.97 + 0.17 * (beat - 0.78));
      a.material.opacity = beat;
    }
  }
}
// A named part every unit is born with, or null. It is looked for once: these are asked for in every frame, and a
// search walks through all bones and plates of the body.
export function partOf(unit, name) {
  const known = (unit.named ??= {});
  return name in known ? known[name] : (known[name] = unit.root.getObjectByName(name) ?? null);
}
// Several roads can lead here for the same unit, and its parts share materials and one skeleton.
// The unit is taken apart once, and each thing it owns is released once.
function wr(s) {
  if (s.disposed) return;
  s.disposed = true;
  unshroud(s);
  shedCosmetics(s);
  undressIdentity(s);
  s.mixer?.stopAllAction();
  s.root.removeFromParent();
  const own = new Set();
  s.root.traverse((e) => {
    if (!e.isMesh) return;
    if (e.skeleton) own.add(e.skeleton);
    if (e.cpuSkin) own.add(e.cpuSkin.geometry);
    for (const i of [e.material].flat()) if (i.userData.owned || i.userData.forged || e.name === "cape-sway") own.add(i);
  });
  for (const resource of own) resource.dispose();
}
// Everything the drawing surface holds for these trees, each thing once. Used when the surface is lost or renewed.
export function graphicsResources(...roots) {
  const resources = new Set(eyeResources());
  for (const root of roots) root?.traverse(node => {
    if(node.geometry) resources.add(node.geometry);
    if(node.skeleton?.boneTexture)resources.add(node.skeleton.boneTexture);
    if(node.customDepthMaterial)resources.add(node.customDepthMaterial);
    if(node.shadow?.map) {resources.add(node.shadow.map);node.shadow.map=null}
    if(!node.material)return;
    for(const material of [node.material].flat()) {
      resources.add(material);
      for(const value of Object.values(material))if(value?.isTexture)resources.add(value);
    }
  });
  return resources;
}
const bn = [
    {
      name: "جلمود",
      title: "الدرع القرمزي",
      rig: "warrior",
      weapon: "axe",
      scale: 2.12,
      ...balance.guardians[0],
      radius: 1.22,
      style: "axe",
      body: "#8a2418",
      trim: "#ffd56a",
      glow: "#ff6a2a",
      ring: "#ff7a2a",
      kit: "pauldrons",
    },
    {
      name: "رماد",
      title: "الساحر البنفسجي",
      rig: "mage",
      weapon: "staff",
      scale: 2.02,
      ...balance.guardians[1],
      radius: 1.05,
      style: "staff",
      body: "#4a1878",
      trim: "#e056ff",
      glow: "#c06bff",
      ring: "#b06bff",
      kit: "runes",
    },
    {
      name: "عاصف",
      title: "الهائج الزمردي",
      rig: "barbarian",
      scale: 1.78,
      ...balance.guardians[2],
      radius: 1.02,
      style: "axe",
      body: "#1c6b3c",
      trim: "#c48a3a",
      glow: "#3ee0c0",
      ring: "#2ee0b0",
      kit: "wind",
    },
    {
      name: "سيفار",
      title: "الفارس الذهبي",
      rig: "knight",
      scale: 1.62,
      ...balance.guardians[3],
      radius: 0.95,
      style: "sword",
      body: "#fff1cf",
      trim: "#f0c14a",
      glow: "#ffe08a",
      ring: "#ffd56a",
      kit: "halo",
    },
    {
      name: "صقيع",
      title: "سيد الصقيع",
      rig: "warrior",
      weapon: "blade",
      scale: 2.02,
      ...balance.guardians[4],
      radius: 1.12,
      style: "sword",
      body: "#e7fbff",
      trim: "#7ad7ff",
      glow: "#bff6ff",
      ring: "#7ee7ff",
      kit: "ice",
    },
    {
      name: "غسق",
      title: "الحاصد الأسود",
      rig: "minion",
      weapon: "blade",
      scale: 1.92,
      ...balance.guardians[5],
      radius: 0.92,
      style: "sword",
      body: "#1a1038",
      trim: "#ff3ad5",
      glow: "#ff4ad2",
      ring: "#ff4ad2",
      kit: "crescent",
    },
    {
      name: "نبراس",
      title: "شمس الحلبة",
      rig: "heroMage",
      scale: 1.7,
      ...balance.guardians[6],
      radius: 0.96,
      style: "staff",
      body: "#fff6df",
      trim: "#ffb03a",
      glow: "#ffe08a",
      ring: "#ffb15a",
      kit: "sun",
    },
    {
      name: "حديد",
      title: "الجناح الفولاذي",
      rig: "barbarian",
      scale: 1.88,
      ...balance.guardians[7],
      radius: 1.08,
      style: "axe",
      body: "#8aa0b8",
      trim: "#3a6cff",
      glow: "#9ad7ff",
      ring: "#7ad7ff",
      kit: "wings",
    },
  ],
  Gc = ["", " الأعتى", " الملكي", " الأسطوري"],
  Wc = ["#ffe08a", "#ff4ad2", "#7af6ff", "#c6ff6a"],
  Kt = {
    box: new Dt(0.28, 0.16, 0.34),
    spike: new ui(0.07, 0.26, 5),
    shard: new cs(0.09, 0),
    gem: new cs(0.13, 0),
    wing: new Dt(0.46, 0.7, 0.045),
    strut: new Rt(1, 0.72, 1, 6),
    crown: new ui(0.1, 0.22, 4),
    ring: new on(0.78, 0.035, 6, 20),
    halo: new on(0.34, 0.035, 6, 18),
    wind: new on(0.62, 0.04, 6, 18),
  };
function Ls(s, e) {
  if (e <= 0) return s;
  const t = new ie(s);
  return (t.lerp(new ie(Wc[(e - 1) % Wc.length]), 0.4), `#${t.getHexString()}`);
}
function Mn(s, e = 0.9) {
  const t = new De({ color: s, transparent: !0, opacity: e, toneMapped: !1, depthWrite: !1 });
  return ((t.userData.owned = !0), t);
}
function Bo(s, e) {
  const t = lit(new We({ color: s, emissive: e, emissiveIntensity: 0.45 }), "metal");
  return ((t.userData.owned = !0), t);
}
function Yt(s, e, t, n, i, r) {
  (e.position.set(t, n, i),
    (e.castShadow = !1),
    (e.receiveShadow = !1),
    r && e.rotation.set(r[0], r[1], r[2]),
    s.add(e));
}
function Rx(s, e, t) {
  Sx(s, Ls(e.body, t), Ls(e.trim, t), Ls(e.glow, t));
  // A guardian with an identity of its own brings its helm, plates and weapon. The rest wear the shared marks.
  guardianMarks(s, e, t, dressGuardian(s, "g" + bn.indexOf(e), t > 0 ? s.accent : null));
}
// The one body each master owns: Sultan, Echo, Shard, Eclipse. A guardian learns that it is one of them only when the crest
// arrives, so there it changes from its own identity into the master's, which has the crest worked into it.
const masterBodies = [6, 5, 1, 3];
const isMaster = (s, id) => id != null && masterBodies[id] === s.originBoss;
// Returns false on every other body, and where nothing is drawn: those wear the plain crest instead.
function masterLook(s, id) {
  if (!isMaster(s, id)) return false;
  // A master whose armour has a colour of its own strikes in it too, also on a server that draws nothing.
  // On every other body only the crest has that colour.
  if (masterTone(id)) s.hue = new ie(masterTone(id));
  if (s.identity?.guardian === "m" + id) return true;
  if (!undressGuardian(s)) return false;
  for (const name of ["boss-kit", "boss-orbit"]) {
    const kit = s.pose.getObjectByName(name);
    if (!kit) continue;
    freeMaterials([kit]);
    kit.removeFromParent();
  }
  s.kitRing = null;
  const e = bn[s.originBoss], t = Math.floor((Math.max(1, s.originWave) - 1) / bn.length), held = s.accent.clone();
  s.accent.set(Ls(e.glow, t));
  const own = dressGuardian(s, "m" + id, t > 0 ? s.accent : null), hue = s.identity?.tone ?? hues[id];
  guardianMarks(s, { ...e, trim: hue, glow: hue, ring: hue }, t, own);
  s.accent.copy(held);
  for (const mat of s.mats) if (mat.userData.wash) mat.userData.washTone = new ie(hue); // its second phase glows in its own colour
  s.shadowEyes?.removeFromParent(); // a recruit that changed clothes had none for a moment and was lent a pair
  rimLight(s);
  return true;
}
function guardianMarks(s, e, t, own) {
  const regal = own && s.identity.regal;
  const i = Ls(e.trim, t),
    r = Ls(e.glow, t);
  if (!own) {
    equipInsignia(s, "boss");
    enemyMark(s,e.kit);
  }
  const o = new Qe();
  o.name = "boss-kit";
  const a = new Qe();
  a.name = "boss-orbit";
  s.orbit = a;
  const l = new ne(Kt.ring, Mn(Ls(e.ring, t), 0.88));
  l.name = "kit-ring";
  if ((Yt(o, l, 0, 0.05, 0, [-Math.PI / 2, 0, 0]), !own && (e.kit === "pauldrons" || (t >= 1 && e.kit === "halo"))))
    for (const c of [-1, 1])
      (Yt(o, new ne(Kt.box, Bo(i, r)), c * 0.42, 1.28, 0), Yt(o, new ne(Kt.spike, Mn(r)), c * 0.42, 1.48, 0));
  // Floating runes. With an identity they are tall diamonds that circle the hood.
  if (e.kit === "runes" || e.kit === "ice")
    for (let c = 0; c < 3; c++) {
      const h = (c / 3) * Math.PI * 2, far = regal ? 1.1 : own ? 0.82 : 0.62, rune = new ne(Kt.shard, Mn(own ? i : r));
      if (own) rune.scale.set(0.85, 1.35, 0.45);
      Yt(a, rune, Math.sin(h) * far, regal ? 1.72 : own ? 1.5 : 0.95, Math.cos(h) * far, own && [0, h, 0]);
    }
  if (
    (e.kit === "wind" && Yt(o, new ne(Kt.wind, Mn(r, 0.75)), 0, 0.95, 0, [1.1, 0, 0.4]),
    !regal && ((e.kit === "halo" && !own) || e.kit === "sun" || t >= 2) &&
      Yt(o, new ne(Kt.halo, Mn(r)), 0, 1.95, 0, [Math.PI / 2, 0, 0]),
    e.kit === "ice")
  )
    for (let c = 0; c < 4; c++) {
      const h = (c / 4) * Math.PI * 2;
      Yt(o, new ne(Kt.crown, Mn("#e7fbff")), Math.sin(h) * 0.18, 1.72, Math.cos(h) * 0.18);
    }
  (e.kit === "crescent" && !own &&
    (Yt(o, new ne(Kt.halo, Mn(r)), 0, 1.78, 0.05, [1.2, 0, 0.6]),
    Yt(o, new ne(Kt.spike, Mn(r)), -0.16, 1.7, 0, [0, 0, 0.7]),
    Yt(o, new ne(Kt.spike, Mn(r)), 0.16, 1.7, 0, [0, 0, -0.7])),
    e.kit === "sun" && !regal && Yt(o, new ne(Kt.gem, Mn(r)), 0, 2.05, 0),
    !regal && (e.kit === "wings" || t >= 1) &&
      (Yt(o, new ne(Kt.wing, Bo(i, r)), -0.48, 1.2, -0.2, [0, 0.4, 0.55]),
      Yt(o, new ne(Kt.wing, Bo(i, r)), 0.48, 1.2, -0.2, [0, -0.4, -0.55])),
    s.pose.add(o),
    a.children.length && s.pose.add(a));
}
function Cx(s) {
  return bn[((s % bn.length) + bn.length) % bn.length].name;
}
function On(s, e, t) {
  const n = t == null ? (Math.max(1, s) - 1) % bn.length : ((t % bn.length) + bn.length) % bn.length,
    i = Math.floor((Math.max(1, s) - 1) / bn.length),
    r = bn[n],
    o =
      r.rig === "barbarian"
        ? e.heroes.tariq
        : r.rig === "knight"
          ? e.heroes.rashid
          : r.rig === "heroMage"
            ? e.heroes.noura
            : r.rig === "mage"
              ? e.enemies.caster
              : r.rig === "minion"
                ? e.enemies.swarmer
                : e.enemies.boss,
    a = difficulty(s).life,
    l = yx(
      o,
      e,
      {
        name: r.name + Gc[Math.min(i, Gc.length - 1)],
        hp: Math.round(r.hp * a),
        speed: r.speed * difficulty(s).speed,
        radius: r.radius,
        scale: r.scale * (1 + Math.min(i, 3) * 0.045),
        poise: 3,
        accent: Ls(r.glow, i),
        style: r.style,
        enemyKind: "boss",
      },
      r.weapon,
    );
  if (s % 5 === 0) {
    const apex = s % 10 === 0;
    l.hp = l.maxHp = Math.round(l.maxHp * (apex ? balance.eliteLife.tenth : balance.eliteLife.fifth));
    l.scale *= apex ? 1.22 : 1.1;
    l.elite = apex ? 2 : 1;
    l.pulse = 3.2;
    l.name = (apex ? "سلطان البرج · " : "حارس البرج · ") + l.name;
    for (let j = 0; j < l.elite; j++) {
      const halo = new ne(Kt.halo, Bo(apex ? "#bb70fa" : "#ffab31", "#ffdd93"));
      halo.position.y = 2.18 + j * 0.14;
      halo.rotation.x = Math.PI / 2;
      halo.scale.setScalar(1.23 - j * 0.25);
      l.root.add(halo);
    }
  }
  l.enraged = l.raged = false;
  l.enrageDamageMult = 1;
  // Collar, mask and crest get the edge light here, while the boss is prepared, so joining the team later
  // compiles nothing in the middle of a fight.
  return ((l.originWave = s), (l.originBoss = n), (l.title = r.title), (l.kit = r.kit), Rx(l, r, i), rimLight(l), l);
}
const Xc = ["gold", "snow", "volcano", "forest", "desert"],
  qc = {
    ...Object.fromEntries(lateIds.map(id=>[id,kingdoms[id][0]])),
    gold: "الساحة الذهبية",
    snow: "عالم الثلج",
    volcano: "عالم البركان",
    forest: "غابة السحر",
    desert: "صحراء الغسق",
    mirage: "سراب الشمس",
    abyss: "هاوية القمر",
  },
  Ix = ["skirmish", "mages", "brutes", "mixed"],
  Tr = { skirmish: "مناوشة سريعة", mages: "حزمة سحرة", brutes: "وحوش ثقيلة", mixed: "موجة مختلطة" },
  Kc = ["swift", "potions", "crits", "assault"],
  Yc = {
    none: "",
    swift: "موجة سريعة",
    potions: "جرعات وفيرة",
    crits: "حاسمة مضاعفة",
    assault: "هجوم مضاعف",
    eclipse: "كسوف!",
  };
// Each schedule is a bounded window. Independent streams allow checkpoints to
// jump to a late wave without replaying every previous fight.
const windowSize = 1000;
function shuffledBag(items, seed, number) {
  function draw(n) {
    const roll = $r(seed ^ Math.imul(n, 0x9e3779b1));
    const result = items.slice();
    for (let i = items.length-1; i>0; --i) {
      const j = Math.floor(roll()*(i+1));
      [result[i],result[j]] = [result[j],result[i]];
    }
    return result;
  }
  const next = draw(number);
  if (number && next[0] === draw(number-1).at(-1))
    [next[0],next[1]] = [next[1],next[0]];
  return next;
}
const bossIds = [0,1,2,3,4,5,6,7];
const al = [
  { id: "bolt", short: "برق", name: "صاعقة البرق", line: "صواعق سماوية تضرب أقرب الوحوش", color: "#3ad4ff" },
  {
    id: "fire",
    short: "نار",
    name: "عاصفة النار",
    line: "ألسنة لهب دوّارة تواصل حرق الخصم",
    color: "#ff6a2a",
  },
  { id: "ice", short: "جليد", name: "إعصار الجليد", line: "شظايا صقيع تجرح وتبطئ الخصم", color: "#d7fbff" },
  {
    id: "wind",
    short: "رياح",
    name: "زوبعة الرياح",
    line: "عواصف زمردية تدفع الوحوش بعيداً",
    color: "#7dffa8",
  },
  {
    id: "dark",
    short: "ظلام",
    name: "خسوف الظلام",
    line: "نبضات بنفسجية تؤذي الوحش وتداويك",
    color: "#c06bff",
  },
  {
    id: "quake",
    short: "زلزال",
    name: "انفجار الأرض",
    line: "موجات صخرية تقذف الخصوم وتقطع هجماتهم",
    color: "#ffd56a",
  },
  {
    id: "volcano",
    short: "بركان",
    name: "مطر الحمم",
    line: "نيازك حمم تنزل من السماء وتنفجر",
    color: "#ff6a1a",
  },
  {
    id: "gravity",
    short: "جاذبية",
    name: "ثقب الجاذبية",
    line: "دوامة تسحب الوحوش ثم تنفجر",
    color: "#c06bff",
  },
];
function jc(s) {
  return s === "spear" ? "volcano" : s === "axe" ? "gravity" : "bolt";
}
const Dx = new Map(al.map((s) => [s.id, s]));
function Bn(s) {
  return Dx.get(s) ?? al[0];
}
function Ux(s, e, t) {
  return Math.max(e, Math.min(t, s));
}
function yn(s, e, t, n) {
  return e + (s - e) * Math.exp(-n * t);
}
function Nx(s) {
  const e = Ux(s, 0, 1);
  return e * e * (3 - 2 * e);
}
const Gt = { fire: "#ff6a1a", bolt: "#3ad4ff", ice: "#bff6ff" },
  $c = { fire: "السلاح الناري", bolt: "السلاح الكهربائي", ice: "السلاح الثلجي" },
  Fx = new Rt(0.08, 0.15, 2.2, 6),
  kx = new _n(0.46, 0.72, 20),
  Ee = new R(),
  jt = new R(),
  Zc = new R(),
  Jc = new R(),
  Er = new ie("#ff3a22"),
  Ox = new Rt(0.16, 0.22, 0.42, 8),
  Bx = new Rt(0.11, 0.16, 0.24, 8),
  zx = new Rt(0.06, 0.07, 0.16, 6),
  Hx = new Rt(0.075, 0.075, 0.08, 6),
  Vx = new _n(0.34, 0.5, 22),
  Gx = new R();
// Previews, teammates and the player must use the same frame and hand sockets.
function heroFrame(job,girl) {
  return girl||job==="mage"||job==="watar"?2:job==="heavy"?1:0;
}
export function partyAPI(a) {
  return {
    hero(job, girl = false) {
      const unit = gx(["rashid","tariq","noura"][heroFrame(job,girl)], a.lib);
      outfit(unit, job, a.lib, rounds.heroLevels(a), girl);
      a.resetHero(unit, true);
      a.scene.add(unit.root);
      return unit;
    },
    unit(view) {
      let unit;
      if (view.kind === "boss") {
        const index = bn.findIndex((b) => b.kit === view.kit);
        unit = On(view.prize?1:a.wave, a.lib, Number.isInteger(view.body)?view.body:Math.max(0,index));
        if(view.prize){unit.prize=true;unit.accent.setHex(0xffbf37);prize.crown(unit)}
        else if(view.team!=="ally")a.book?.meet({originBoss:unit.originBoss,master:view.master});
        if(view.master!=null){
          unit.hue=new ie(hues[view.master]);
          a.emblem(unit,view.master);
        }
      } else {
        unit = xx(["swarmer", "brute", "caster"].includes(view.kind) ? view.kind : "swarmer", a.lib);
        Mx(unit, Object.hasOwn(M_, view.element) ? view.element : "leaf", !!view.shiny);
      }
      if(["charger","flanker","caller","caster","vanguard"].includes(view.role)){
        unit.role=view.role;unit.badge=a.roleBadge(unit);
      }
      if(view.node){
        unit.node=true;unit.rig.visible=false;
        const m=new ne(Kt.gem,Bo(view.node===2?0x42faff:0xffbb31,view.node===2?0x10cfff:0xff6d11));
        m.scale.set(4,7,4);Yt(unit.root,m,0,1,0);
      }else if (!view.prize&&a.authoritative&&lateIds.includes(view.origin)) mantle(unit, view.origin);
      if(view.hunter||view.veteran)rounds.mark(unit,!!view.hunter);
      if(view.hunter)a.boxAlert?.();
      a.scene.add(unit.root);
      return unit;
    },
    sound: artSound,
    lootSound:xt,
    bossVoice: a.shoutBoss,
    // Opens or closes the way out of the fight at once, not with the next picture.
    hearing: () => fightBus.hold(halted(a)),
    dress,
    dispose: wr,
  };
}
export class Wx {
  remoteFighters = [];
  discipline = "warrior";
  progress = readProgress(storage);
  fusionT = 5;
  eventT = 0;
  lastEcho = null;
  earned = 0;
  constructor(e, t, n) {
    ((this.scene = e),
      (this.vfx = t),
      (this.lib = n),
      (this.vortex = this.makeVortex()),
      (this.rageRing = this.makeRageRing()),
      this.makeMeteors(),
      (this.heroes = Ua.map((i) => gx(i.id, n))));
    for (const i of this.heroes) this.scene.add(i.root);
    (this.layoutTitle(0), this.syncHud());
  }
  heroes;
  mode = "title";
  wave = 1;
  charge = 0;
  combo = 0;
  maxCombo = 0;
  perfects = 0;
  fightTime = 0;
  timeScale = 1;
  slowT = 0;
  hitStop = 0;
  enrageT = 0;
  shake = 0;
  fovKick = 0;
  flash = 0;
  hurt = 0;
  snapCam = !0;
  camDist = 1;

  zoomUser = 1;
  paused = !1;
  rageT = 0;
  poke = 0;
  pokeAmp = 0.12;
  shotReady = !1;
  shotHold = !1;
  booted = !1;
  phase = "hunt";
  hud = {
    mode: "title",
    wave: 1,
    waveLabel: "الجولة 1",
    heroName: "راشد",
    heroHp: 120,
    heroMax: 120,
    kills: 0,
    killGoal: 7,
    allies: [],
    recruited: 0,
    defeated: 0,
    boss: null,
    banner: null,
    hint: "",
    flash: 0,
    hurt: 0,
    showEnd: !1,
    win: !1,
    time: 0,
    pips: 0,
    combo: 0,
    charge: 0,
    storm: 0,
    ults: [],
    offer: null,
    skillCd: 0,
    skillCdMax: 3.4,
    endTitle: "",
    endSub: "",
  };
  enemies = [];
  telegraphs = [];
  projectiles = [];
  activeIndex = 0;
  simClock = 0;
  bannerK = "";
  bannerI = "";
  bannerB = "";
  bannerS = "";
  bannerR = null;
  bannerT = 0;
  hintT = 0;
  endDelay = 0;
  bossPattern = 0;
  chainT = 0;
  chainStep = 0;
  chainHold = 0;
  buf = null;
  bufT = 0;
  finisherBoom = !1;
  allies = [];
  kills = 0;
  killGoal = 7;
  recruited = 0;
  defeated = 0;
  celebrateT = 0;
  onBiome = () => {};
  onUltimate = () => {};
  cutT = 0;
  hypes = [];
  onHype = () => {};
  nextHype = 0;
  onBossLine = () => {};
  // Who may speak, on the fight's own clock. `floor`: somebody is speaking until then. `held`: nobody may
  // cut in before that, because it is the player's own shout or the last scream of a boss.
  // `lines`: the boss's words and the player's own shout that wait until an earlier voice has really ended.
  // `screamT`: the last scream of a boss takes until then.
  // `boast`: the line a teammate still owes after their ultimate. `faint`: a boss about to say the low-health line.
  floor = 0;
  held = 0;
  lines = [];
  screamT = 0;
  nextBoast = 0;
  boast = null;
  faint = null;
  bossWarned = false;
  // `bossLine`: what the boss began to say last.
  bossLine = null;
  // `heard`: the words of the last teammate who spoke.
  heard = null;
  chatter = shuffler(english ? "en" : "ar", () => (this.hypeRandom ?? Math.random)(), spokenLines);
  // Calls for help and encouragement. `bossJob`: whose voice the boss of now speaks with.
  words = teamWords(this.chatter);
  listeners = [];
  bossJob = "boss";
  // On a joined screen: `units` are those of the host's frame, because the boss itself is only built after this.
  shoutBoss = (defeated, wave, units) => {
    const view = defeated ? null : units?.find((u) => u.kind === "boss" && u.team === "foe" && u.alive && !u.prize), at = view ? bn.findIndex((b) => b.kit === view.kit) : -1;
    this.bossSays(defeated ? "fall" : "enter", at < 0 ? null : { originBoss: view.body ?? at, name: view.name ?? bn[at].name });
  };
  onSize = () => {};
  onEclipse = () => {};
  onGlow = () => {};
  soulT = 0;
  soulUsed = !1;
  eclipseOn = !1;
  arenaSize = "small";
  legendLabel = "";
  avatarIndex = 0;
  heroPick = 0;
  heroName = "راشد";
  heroWeapon = "sword";
  stormT = 0;
  stormTick = 0;
  activeUlt = "bolt";
  activeSlot = -1;
  loadout = ["bolt"];
  ultCharge = [0];
  offerId = null;
  chill = new Map();
  legend = null;
  legendDrops = 0;
  burn = new Map();
  shock = new Map();
  frost = new Map();
  burnAcc = 0;
  drops = [];
  potions = [];
  forceCrit = !1;
  compositionRoll = Math.random;
  runBiomes = ["gold", "snow", "volcano", "forest", "desert"];
  runBosses = [0, 1, 2, 3, 4, 5, 6, 7];
  runWaves = ["mixed"];
  runMods = ["none"];
  roundWave = "mixed";
  roundMod = "none";
  lastOpen = null;
  possessed = null;
  glow = 6;
  vortexPos = new R();
  vortex;
  rageRing;
  meteors = [];
  get ready() {
    return this.shotReady || this.booted;
  }
  active() {
    return this.heroes[this.activeIndex];
  }
  // The body the player moves on this screen: a borrowed spirit, a steered teammate, or their own hero.
  pilot() {
    return this.possessed?.alive ? this.possessed : this.party?.steer != null ? this.party.lead.hero : this.active();
  }
  // The action timers, charge and combo that belong to that body.
  helm() {
    return this.party?.steer != null ? this.party.lead.controller : this;
  }
  focus(e = Gx) {
    if (this.mode === "title") return e.set(0, 0, 0);
    const t = this.pilot().alive
      ? this.pilot()
      : (this.remoteFighters.find((p) => p.hero.alive)?.hero ?? this.pilot());
    return (this.forward(t.yaw, Ee), e.set(t.pos.x + Ee.x * 0.48, 0, t.pos.z + Ee.z * 0.48));
  }
  enemyViews() {
    if (this.inspecting) return [];
    const e = [];
    for (const t of this.enemies)
      !t.alive ||
        t.enemyKind === "boss" ||
        e.push({
          x: t.pos.x,
          y: t.hop + t.hover + (t.hunter?2.1:1.45) * t.scale,
          boxTime:t.hunter?t.secondsLeft??20:undefined,
          z: t.pos.z,
          hp: Math.max(0, t.hp),
          max: t.maxHp,
        });
    for (const t of [...this.allies, ...this.remoteFighters.map((p) => p.hero)])
      t.alive &&
        !(t.kind === "hero" && t === this.pilot()) &&
        e.push({
          x: t.pos.x,
          y: t.hop + 1.7 * t.scale,
          z: t.pos.z,
          teammate: t.teammate,
          ally: true,
          hp: Math.max(0, t.hp),
          max: t.maxHp,
        });
    return e;
  }
  account=profile({getItem:key=>localStorage.getItem(key),setItem:(key,value)=>localStorage.setItem(key,value)});
  // What the player did in the battle under way, and tokens that are won but not yet kept on the device.
  fight = freshFight();
  tokenDebt = null;
  chapter(){
    if(this.dawn)return chapters[this.wave-1];
    return this.story && [
      ["gold",0,"circle","hunt","سرقة الجمرة","استعد أثر الحدّاد من حارس البوابة","Stolen ember","Find the smith’s trail at the gate"],
      ["snow",4,"hexagon","crystal","قلب الجليد","احمِ البلورة لتكشف طريق المسبك","Heart of ice","Guard the crystal to reveal the foundry"],
      ["volcano",6,"octagon","portals","المسبك الأخير","حطّم البوابات وحرّر رامي البازوكا","Last foundry","Break the portals and free the gunner"]
    ][this.wave-1];
  }
  announceChapter(){
    if(this.dawn)return beginChapter(this);
    const c=this.chapter();
    if(c)this.banner(tr("الفصل ")+this.wave+"/3",c[english?6:4],c[english?7:5],3);
  }
  // First lessons and their soft hits belong to one run. Every way out of it, or into another, ends them.
  endLessons(home = false) {
    this.coach?.leave(home);
    this.coaching = false;
  }
  startRun(training = false, story=false,tower=false,dawn=0,trial=null,team=false) {
    // Recheck the chosen floor against the latest save before changing the fight or its hero.
    this.account.refresh();
    if(!this.party&&!training&&!story&&!tower&&rounds.isRoute(trial)&&!rounds.canEnter(this,trial)){
      this.openPower?.(this.discipline,Number(trial.slice(5)));
      return false;
    }
    this.endLessons();
    // Before anything of the new fight speaks: a tower or a rush opens with the laugh of its boss.
    hushVoices();
    clearLoot(this);
    // A restart out of the pause: the way out opens now, or the first words would be sent into the closed one.
    fightBus.hold(false);
    this.party?.restart();
    // A party starts its run before attaching itself. Solo upgrades must already be off by then.
    this.teamRun=!!team||!!this.party;
    this.trial=!this.party&&!training&&!story&&!tower&&(rounds.isRoute(trial)||["rush","survival","farm0","farm1","farm2","farm3"].includes(trial))?startTrial(trial):null;
    this.tower=!!tower&&!story&&!training&&!this.party;
    if(this.tower)this.nextRunSeed=347;
    this.story=!!story && !training && !this.party;
    endTrail(this);this.dawn=!!dawn&&this.story;this.shard=null;this.reading=false;
    if(this.story)this.nextRunSeed=2026;
    this.defeatReason = "";
    this.fight = freshFight();
    this.assisted = false;
    this.blessed = {};
    this.blessDue = 0;
    this.season = new Date().toISOString().slice(0, 7);
    this.champion = -1;
    this.training = training;
    this.practiceDamage = 0;
    this.inspecting = training;
    this.counterTime = this.dashWindow = this.flare=0;
    this.clearCombat();
    this.fusionT = 5;
    this.fusionIndex = 0;
    this.burnAcc = 0;
    this.chainHold = 0;
    this.flash = 0;
    this.hurt = 0;
    this.shake = 0;
    this.poke = 0;

    this.cutT = this.nextHype = this.nextBoast = this.floor = this.held = this.screamT = 0;
    this.dropBoast();
    this.planHypes([]);
    this.lines = [];
    this.faint = null;
    this.bossWarned = false;
    this.words.reset();
    this.listeners.length = 0;
    this.bossJob = "boss";
    this.caster = null;
    this.lastEcho = null;
    this.earned = 0;
    this.buffT = 0;
    this.heroWeapon = classes[this.discipline].weapon;
    this.heroPick = heroFrame(this.discipline,this.avatarIndex===2);
    for (const n of this.heroes) (this.resetHero(n, !1), (n.alive = !1), (n.root.visible = !1));
    this.activeIndex = this.heroPick >= 0 && this.heroPick < this.heroes.length ? this.heroPick : 0;
    const e = this.heroes[this.activeIndex];
    ((e.name = this.heroName),
      outfit(e, this.discipline, this.lib, rounds.heroLevels(this), this.avatarIndex===2),
      (e.drainEnd=0),
      (e.masteryRank=rounds.trained(this,e.job)),
      (e.cdMax*=rounds.shopHaste(this)*(1-balance.training.cooldown*e.masteryRank)),
      dress(e, this.account.equipped(this.discipline,this.progress)),
      adorn(e,this.account.state),
      boons.equipWares(this,e),
      this.forgeGlow(e),
      applyGear(this,e),rimLight(e),
      (e.alive = !0),
      (e.hp = e.maxHp),
      (e.root.visible = !0),
      e.pos.set(0, 0, 0),
      (e.yaw = sn),
      (this.mode = "playing"),
      (this.wave = this.trial?.power?Number(this.trial.id.slice(5)):this.dawn?Math.min(this.account.state.chapter||1,dawn):1),
      (this.phase = "hunt"),
      (this.kills = 0),
      (this.killGoal = this.goalFor(this.wave)));
    const t = classes[this.discipline].ult;
    ((this.loadout = [t]),
      (this.ultCharge = [0]),
      (this.activeUlt = t),
      (this.activeSlot = -1),
      (this.offerId = null),
      this.chill.clear(),
      (this.recruited = 0),
      (this.defeated = 0),
      (this.celebrateT = 0),
      (this.charge = 0),
      (this.combo = 0),
      (this.maxCombo = 0),
      (this.perfects = 0),
      (this.fightTime = 0),
      (this.bossPattern = 0),
      (this.chainT = 0),
      (this.chainStep = 0),
      (this.buf = null),
      (this.finisherBoom = !1),
      (this.timeScale = 1),
      (this.slowT = 0),
      (this.hitStop = 0),
      (this.paused = !1),
      (this.rageT = 0),
      (this.snapCam = !0),
      (this.shotHold = !1),
      (this.hintT = 6),
      (this.legend = null),
      (this.legendDrops = 0),
      (this.legendLabel = ""),
      (this.soulUsed = !1),
      (this.soulT = 0),
      this.possessed && (this.possessed.driven = !1),
      (this.possessed = null),
      (this.glow = 6),
      (this.eclipseOn = !1),
      this.onEclipse(!1),
      this.burn.clear(),
      this.shock.clear(),
      this.frost.clear(),
      this.clearDrops(),
      this.pushArena(),
      this.rollRun(),
      training && (this.runBiomes[0] = "abyss"),
      (this.tower && (this.wave=this.freshTower?1:this.account.state.floor)),
      (this.freshTower=false),
      this.applyRound(this.wave),
      (this.tower||this.trial?.id==="rush")?this.beginBoss():!this.dawn&&this.fillMobs(),
      this.trial||this.tower||this.banner("الجولة 1", this.biomeLabel(1), `${e.name} · ${Tr[this.roundWave]}`, 2),
      (this.booted = !0));
    if (!training && !this.resuming) this.book?.play(this.discipline);
    this.announceChapter();
  }
  startPractice(job,live=false) {
    if (this.party || !available(this, job)) return;
    this.discipline = job;
    this.livePractice=!!live;
    this.startRun(true);
    this.active().yaw = Math.PI;
    this.bannerT = this.hintT = this.eventT = 0;
    this.ultCharge[0] = this.charge = 100;
    this.syncHud();
  }
  practiceArt(kind) {
    if (!this.training || !Dx.has(kind) || this.stormT > 0 || this.paused) return false;
    this.loadout[0] = this.activeUlt = kind;
    this.ultCharge[0] = 100;
    this.inspecting = false;
    this.aimAssist(this.active(), 0.05, false);
    this.tryUlt(0);
    return true;
  }
  primeShot(e) {
    if (
      ((e === "snow" || e === "volcano") && ((this.heroPick = 2), (this.heroName = "ليان")),
      this.startRun(),
      (this.bannerT = 0),
      (this.hintT = 0),
      e === "snow")
    )
      this.onBiome("snow");
    else if (e === "volcano") {
      (this.beginBoss(), this.onBiome("volcano"), (this.combo = 8));
      const t = this.enemies.find((n) => n.enemyKind === "boss");
      this.banner(`الزعيم: ${t?.name ?? ""}`, "عالم البركان!", "", 1.5);
    } else
      e === "boss" || e === "boss3d"
        ? this.poseBossRound()
        : e === "squad" || e === "wave2"
          ? this.poseSquad()
          : e === "combo"
            ? this.poseCombo()
            : e === "spread"
              ? this.poseSpread()
              : e === "lightning" || e === "ultimate" || e === "finisher"
                ? this.poseUltimate()
                : e === "potion"
                  ? this.posePotion()
                  : e === "ultpick"
                    ? this.poseUltPick()
                    : e === "rings"
                      ? this.poseRings()
                      : e === "stride"
                        ? this.poseStride()
                        : this.poseSolo();
    ((this.snapCam = !0), (this.shotHold = !0), (this.shotReady = !0), this.syncHud());
  }
  debugSlay() {
    const e = this.active();
    ((e.hp = e.maxHp), (e.iFrame = 0.5));
    const t = this.enemies.find((n) => n.alive&&!n.node);
    if(t?.shields)for(const c of this.enemies)if(c.anchor===t)this.kill(c,e);
    if(t)t.chained=false;
    !t ||
      this.mode !== "playing" ||
      ((t.hp = 1), this.damage(t, 90, e.pos, 0.4, 0.05, 3, 0, e.accent, null, !0));
  }
  update(e, t, n) {
    sweepWarnings(this.telegraphs);
    this.flare=Math.max(0,(this.flare||0)-t);
    this.tickLines(t);
    if (this.paused || this.reading) {
      if (this.reading) this.dropActions();
      this.syncHud();
      return;
    }
    if (
      this.inspecting &&
      (n.x || n.y || n.light || n.lightHeld || n.skill || n.second || n.dodge || n.finisher || n.ult >= 0)
    ) {
      this.inspecting = false;
      this.aimAssist(this.active(), 0, false);
    }
    if (
      (this.slowT > 0
        ? ((this.slowT -= t), (this.timeScale = this.slowT > 0 ? 0.32 : 1))
        : (this.timeScale = 1),
      (this.flash = Math.max(0, this.flash - t * 1.7)),
      (this.hurt = Math.max(0, this.hurt - t * 1.5)),
      this.cutT > 0 ? (this.cutT -= t) : this.bannerT > 0 && (this.bannerT -= t),
      this.hintT > 0 && (this.hintT -= t),
      this.enrageT > 0 && (this.enrageT = Math.max(0, this.enrageT - t)),
      this.rageT > 0 && (this.rageT = Math.max(0, this.rageT - t)),
      this.soulT > 0 &&
        ((this.soulT = Math.max(0, this.soulT - t)),
        (this.timeScale = 0.12),
        this.soulT <= 0 && this.chooseSoul("")),
      this.eclipseOn)
    ) {
      const r = 6 + Math.min(20, this.combo) * 0.5;
      this.glow = yn(this.glow, r, t, 2.2);
    } else this.glow = 0;

    if(this.trial&&this.mode==="playing"&&this.phase!=="celebrate"){
      const j=this.trial;j.time+=t;
      if(j.power)prize.tickPrize(this,On,xt,this.shoutBoss);
      while(j.mines.length&&j.mines[0].time<=this.simClock){
        const {p,source,human}=j.mines.shift();this.vfx.shockwave(p,Ar,2.3);
        for(const x of this.enemies)if(x.alive&&this.dist(p,x.pos)<2.3)this.damage(x,balance.trials.perks.mine,p,1,.15,1,0,Ar,null,false,false,source,undefined,human);
      }
    }
    if (
      (this.poseRage(t),
      (this.mode === "playing" || this.mode === "wavebreak") && (this.fightTime += t),
      !this.shotHold && this.mode === "playing" && !this.offerId && this.soulT <= 0 && this.tickUltimate(t),
      (this.mode === "victory" || this.mode === "defeat") && this.endDelay > 0 && (this.endDelay -= t),
      this.mode === "title")
    ) {
      (this.layoutTitle(t), this.syncHud(), (this.booted = !0));
      return;
    }
    if (this.phase === "celebrate" && this.mode === "playing") {
      this.celebrateT -= t;
      if (this.celebrateT <= 0) this.advanceRound();
      // The new round may open with a choice. Nothing moves behind its window, not even for one frame.
      if (this.reading) {
        this.dropActions();
        this.syncHud();
        return;
      }
    }
    (!this.shotHold &&
        e > 0 &&
        !this.offerId &&
        this.soulT <= 0 &&
        ((this.simClock += e),
        (this.mode === "playing" || this.mode === "wavebreak") &&
          // A steered teammate is moved by the party step alone, so nobody is simulated twice.
          (this.party?.steer == null && (this.pilot().alive && this.note(n, e), this.updateHero(e, n)),
          this.party?.step(e, t, n),
          this.updateEnemies(e),
          this.updateTelegraphs(e),
          this.companion(this.active()),
          this.bootSparks(this.active()),boons.tickWares(this),
          this.remoteFighters.forEach(p=>this.bootSparks(p.hero)),
          this.updateProjectiles(e),
          this.updateAllies(e),
          this.updatePotions(e),
          this.updateDrops(e),
          this.tickStatus(e),
          this.separate(),
          this.pullVortex(e),
          this.clampAll(),watch(this,e),
          tickStage(this, e),
          this.dawn&&dawnTick(this,e),
          this.tickMeteors(e),
          this.fillMobs(),
          this.party?.feel(),
          this.cullDead())));
    const i = this.pilot();
    (this.onGlow(i.pos.x, i.pos.z, this.eclipseOn ? this.glow : 0),
      this.paintEyes(),
      this.poseAll(this.shotHold ? t : e),
      this.syncHud(),
      (this.booted = !0));
  }
  // A strike asked for just before a window opened must not land when it closes.
  dropActions() {
    this.buf = null;
    this.bufT = 0;
    for (const { controller } of this.remoteFighters) if (controller) {
      controller.buf = null;
      controller.bufT = 0;
    }
  }
  layoutTitle(e) {
    this.simClock += e;
    for (let t = 0; t < this.heroes.length; t++) {
      const n = this.heroes[t];
      ((n.root.visible = t === this.heroPick),
        (n.alive = t === this.heroPick),
        n.pos.set(0, 0, 0),
        (n.yaw = d_),
        (n.anim = "idle"),
        (n.hop = 0),
        (n.hover = 0),
        (n.walk += e * 1.4),
        t === this.heroPick && (br(n, e), Sr(n, this.simClock), At(n)));
    }
  }
  resetHero(e, t) {
    e.chord=null;
    e.hand=undefined;
    e.mixer.stopAllAction();
    e.clipName = "";
    e.parried = false;
    e.restartClip = false;
    ((e.hp = e.maxHp),
      (e.alive = !0),
      (e.anim = "idle"),
      (e.animT = 0),
      e.vel.set(0, 0, 0),
      (e.hop = 0),
      (e.flash = 0),
      (e.stagger = 0),
      (e.evadeReady = 0),
      (e.iFrame = 0),
      (e.swing = null),
      (e.cd = 0),
      (e.secondCd = 0), (e.sunWard=0), (e.sunUntil=0),
      (e.superArmor = !1),
      (e.skillT = 0),
      (e.skillHits = 0),
      (e.root.visible = t));
  }
  note(e, t) {
    (this.wish(e, jt), e.ult >= 0 && this.tryUlt(e.ult));
    const n = Xx(e),
      i = this.pilot();
    (n
      ? ((this.buf = n), (this.bufT = 0.18))
      : e.lightHeld &&
        (i.anim === "attack" || i.anim==="idle" || i.anim==="run" || i.anim==="hit" || this.chainT > 0) &&
        this.buf !== "heavy" &&
        this.buf !== "dodge" &&
        this.buf !== "second" &&
        this.buf !== "skill" &&
        this.buf !== "finisher" &&
        ((this.buf = "light"), (this.bufT = 0.16)),
      this.bufT > 0 ? (this.bufT -= t) : (this.buf = null),
      this.chainT > 0 && (this.chainT -= t),
      this.buf && this.tryAct(this.buf) && ((this.buf = null), (this.bufT = 0)));
  }
  tryAct(e) {
    const t = this.pilot();
    return !t.alive || t.anim === "dead" || t.anim === "hit" || t.anim === "finisher"
      ? !1
      : e === "finisher"
        ? (this.tryUlt(0), !0)
        : e === "dodge"
          ? t.anim === "skill" ||
            (t.swing?.kind === "heavy" && t.swing.t < t.swing.wind * 0.8) ||
            (t.anim === "dodge" && t.animT < 0.2*(1-(t.bonus?.evade||0))) || (this.trial&&this.simClock<t.evadeReady)
            ? !1
            : (this.startDodge(), !0)
          : t.anim === "dodge" ||
              t.anim === "skill" ||
              (t.swing && t.swing.t < t.swing.wind + t.swing.active * 0.58)
            ? !1
            : e === "second" ? this.startSecond()
            : e === "light"
              ? (this.startLight(), !0)
              : e === "heavy"
                ? (this.startHeavy(), !0)
                : e === "skill"
                  ? t.cd > 0
                    ? (Ye.deny(), !0)
                    : (this.startSkill(), !0)
                  : !1;
  }
  // True while a person moves this hero: their own body, or the teammate they are steering.
  drives(hero) {
    const team = this.party, player = team?.players.find((p) => p.hero === hero);
    return !!player && team.isHuman(player);
  }
  // Remember who started this action. It may land after the player has moved to another body.
  claim(hero) {
    hero.hand = this.drives(hero);
  }
  handOf(hero) {
    return !!hero && (hero.hand ?? this.drives(hero));
  }
  // An ultimate stays with the hero who cast it, even when the player moves on to a teammate.
  ultHero() {
    return (this.party && this.caster) || this.pilot();
  }
  startLight() {
    const e = this.pilot();
    this.claim(e);
    e.restartClip = true;
    e.hop = 0;
    let t = 0;
    const last = comboSteps - 1;
    (e.swing?.kind === "light" && e.swing.step < last
      ? (t = e.swing.step + 1)
      : this.chainT > 0 && this.chainStep < last && (t = this.chainStep + 1),
      (this.chainT = 0),
      this.faceStickOrFoe(e),
      this.aimAssist(e, 0.065, true),
      (e.anim = "attack"),
      (e.animT = 0),
      (e.atkStep = t),
      (e.swing = swingFor(e.job, t)),
      e.hitSet.clear());
    const swing = e.swing;
    if (e.job === "samurai") {
      swing.side=(e.lastSlash??-1)*-1;
      e.lastSlash=swing.side;
    }
    if(this.trial?.perks.tempo){const {tempo}=balance.trials.perks;swing.wind*=tempo;swing.end*=tempo;swing.active*=tempo}
    if(this.dashWindow>0){
      this.dashWindow=0;swing.wind=.044;swing.dash=true;swing.range+=1.12;
      this.vfx.slash(e.pos,e.yaw,new ie("#ffe184"),2.45,Math.min(4,swing.range),1);
    }
  }
  startHeavy() {
    const e = this.pilot();
    this.claim(e);
    ((this.chainT = 0),
      this.faceStickOrFoe(e),
      (e.anim = "heavy"),
      (e.animT = 0),
      (e.atkStep = 0),
      (e.swing = si(0, e.style)),
      e.hitSet.clear());
  }
  startDodge() {
    if(this.trial?.perks.mine&&!(this.trial.nextMine>this.simClock)){
      const p=this.active().pos.clone();this.trial.mines.push({p,time:this.simClock+.52,source:this.active(),human:this.drives(this.active())});this.trial.nextMine=this.simClock+1.4;
      this.vfx.ring(p,Ar,.15,2.3,.52);
    }
    if(this.trial)this.pilot().evadeReady=this.simClock+.56*(1-(this.pilot().bonus?.evade||0));
    this.dashWindow=.68;
    const e = this.pilot(),
      t = jt.length();
    let n, i;
    (t > 0.12 ? ((n = jt.x / t), (i = jt.z / t)) : (this.forward(e.yaw, Ee), (n = -Ee.x), (i = -Ee.z)),
      (e.anim = "dodge"),
      (e.hop = 0),
      (e.restartClip = true),
      (e.animT = 0),
      (e.dodgeT = 0),
      (e.perfectUsed = !1),
      (e.iFrame = Math.max(e.iFrame, e.job==="lancer"?.38:.25)),
      (e.swing = null),
      (e.yaw = Math.atan2(n, i)),
      e.vel.set(n,0,i).multiplyScalar(16.5),
      (e.superArmor = !1),
      (this.chainT = 0),
      Ye.dodge(),
      this.vfx.dust(e.pos, 7, 1),
      this.vfx.ring(e.pos, new ie("#d7f6ff"), 0.12, 1.7, 0.26));
    // Also reward a dodge that actually clears the telegraphed area.
    for(const z of this.telegraphs){
      if(!telegraph(z))continue;
      const left=z.dur-z.t;
      if(z.done||z.hit||z.evaded||z.delay>0||!(z.dmg>0)||left<=0||left>.25)continue;
      if(z.kind==="circle"?this.dist(e.pos,z.pos)<=z.radius+e.radius*.42:z.kind==="line"&&this.playerInLine(z,e)){
        z.evaded=e.perfectUsed=true;
        this.onPerfect(e.pos);break;
      }
    }
  }
  pluck(step) {
    // Four rising notes, then all of them as one chord. A skill plays the high note above.
    const scale=[392,493.88,587.33,659.25];
    for(const [i,pitch] of (step===4?scale:[scale[step]??784]).entries()){
      xt(.21,pitch,pitch,"triangle",step===4?.045:.065,i*.025);
      xt(.14,pitch*2,pitch*2,"sine",.025,i*.025);
    }
  }
  startSecond() {
    const hero=this.pilot(), art=secondSkills[hero.job];
    if(!art || hero.secondCd>0){Ye.deny();return true}
    this.claim(hero);
    if(!castSecond(this,hero)){
      if(!this.authoritative && !hero.teammate){
        Ye.deny();
        this.vfx.popup(vt(hero.pos,1.85),tr("اقترب من خصم"));
      }
      return true;
    }
    hero.secondCd=art.cd*(1-balance.training.cooldown*(hero.masteryRank||0));
    award(this,"skill");this.noteDeed("skills");
    Ye.skill(["heavy","gunner","warrior"].includes(hero.job)?"slam":["ninja","tayf","lancer","samurai","falcon"].includes(hero.job)?"dash":"spin");
    return true;
  }
  startSkill() {
    award(this,"skill");this.noteDeed("skills");
    const e = this.pilot();
    this.claim(e);
    e.restartClip = true;
    e.parried = false;
    e.hop = 0;
    ((e.cd = e.cdMax),
      (e.anim = "skill"),
      (e.animT = 0),
      (e.skillT = 0),
      (e.skillHits = 0),
      (e.swing = null),
      e.hitSet.clear(),
      (e.superArmor = e.style === "axe"),
      e.job==="warrior"&&(e.iFrame=Math.max(e.iFrame,.21)),
      this.aimAssist(e, 0.05, !1),
      (this.chainT = 0),
      e.style === "spear"
        ? (this.forward(e.yaw, Ee),
          e.vel.copy(Ee).multiplyScalar(22),
          (e.iFrame = Math.max(e.iFrame, 0.24)),
          Ye.skill("dash"))
        : e.style === "axe"
          ? (e.vel.multiplyScalar(0.15), Ye.skill("slam"))
          : (e.vel.multiplyScalar(0.2), e.job==="watar"?this.pluck(5):Ye.skill("spin")));
  }
  tryUlt(e) {
    if (this.offerId || this.stormT > 0 || e < 0 || e >= this.loadout.length) return;
    if (this.ultCharge[e] < 100) {
      Ye.deny();
      return;
    }
    const pilot = this.pilot();
    if (!pilot.alive) return;
    this.claim(pilot);
    this.caster = pilot;
    this.ultHand = pilot.hand;
    this.activeSlot = e;
    this.activeUlt = this.loadout[e];
    // The name of the power comes first. The opening blow below may already beat a boss, and its scream waits for the name.
    this.herald(e);
    if(e===0 && this.loadout[e]===classes[pilot.job]?.ult && (pilot.job==="dragon"||pilot.job==="shadow")){
      this.aimAssist(pilot,.1,false);
      pilot.hitSet.clear();
      const dragon=pilot.job==="dragon";
      if(dragon)this.vfx.signature("dragon",pilot.pos.clone(),pilot.yaw);
      else this.vfx.slash(pilot.pos,pilot.yaw,this.attackTone(pilot),6.28,5.35,2);
      if(dragon)this.lineHit(pilot,8,2.1,balance.ultimate.dragonOpening,6);else this.radialHit(pilot,5.35,balance.ultimate.shadowOpening,4,.28,2,0);
    }
    pilot.anim = "finisher";
    pilot.art = this.loadout[e];
    pilot.animT = 0;
    pilot.hop = 0;
    pilot.swing = null;
    pilot.restartClip = true;
    pilot.iFrame = 0.76;
    pilot.superArmor = true;
    this.finisherBoom = false;
    ((this.activeSlot = e),
      (this.activeUlt = this.loadout[e]),
      (this.stormT = 3),
      (this.stormTick = 0.38),
      (this.flash = 0.85),

      (this.flare=.3),(this.slowT = 0.30),
      (this.timeScale = 0.45),
      Ye.finisher(),
      artSound(this.activeUlt));
    const t = this.pilot();
    (this.activeUlt === "gravity"
      ? (this.forward(t.yaw, Ee),
        this.vortexPos.set(t.pos.x + Ee.x * 2.6, 0, t.pos.z + Ee.z * 2.6),
        (this.vortex.visible = !0),
        this.vortex.position.copy(this.vortexPos))
      : (this.vortex.visible = !1),
      this.castWave());
  }
  // An ultimate was really fired, by this controller. Tell the screen that owns the world.
  herald(slot) {
    const team = this.party, player = team?.players.find((p) => p.controller === this);
    (team?.game ?? this).announceUlt(player?.index ?? team?.slot ?? 0, this.activeUlt, slot);
  }
  // Show only: nothing here changes damage, charge or the shared banner.
  announceUlt(index, kind, slot = 0) {
    const team = this.party, own = !team || index === team.lead.index, hero = own ? this.pilot() : team.players[index].hero;
    const native = slot === 0 && classes[hero.job]?.ult === kind;
    this.onUltimate({ own, index, kind, native, job: hero.job, name: native ? marks[hero.job][english ? 1 : 0] : Bn(kind).name });
    if (!own) return this.allyShout(team.players[index], ultMood(kind, native));
    this.cutT = stripTime / 1000;
    // Nobody talks over the player's own hero. Only the last scream of a boss is heard to its end first.
    const scream = this.screaming(), wait = scream ? Math.max(0, this.held - this.simClock) : 0;
    this.dropBoast();
    // A line of the boss that nobody has heard yet, because its recording is still loading, is not lost either.
    const cut = this.bossLoading();
    if (scream) { hushVoices("team"); hushVoices("boss"); }
    else hushVoices();
    // The next boss may have arrived during that scream. Its laugh is still to come, after the name of the power.
    // Hushed while loading, its take went back into the bag and is drawn again.
    const laugh = this.lines.find((x) => x.moment === "enter") ?? (cut?.moment === "enter" ? { ...cut, take: this.chatter.next(cut.job, "enter") } : null);
    // The low-health line is said after this, if the boss still stands.
    if (cut?.moment === "low") this.bossWarned = false;
    this.lines = this.lines.filter((x) => x.moment === "fall");
    const spoken = ultMood(kind, native), turn = wait + talkOf(hero.job, spoken);
    this.floor = this.held = this.simClock + turn;
    if (scream) this.lines.push({ hero, spoken, left: wait });
    else this.nameUlt(hero, spoken);
    if (laugh) {
      this.lines.push({ ...laugh, left: turn });
      this.floor += talkOf(laugh.job, "enter");
    }
    // A cheer for a beaten boss is never replaced by an ordinary callout.
    if (!team || this.simClock < this.nextHype || this.hypes.some((h) => h.mood === "cheer")) return;
    const near = team.players.filter((p) => p.index !== index && p.hero.alive).map((p) => p.hero)
      .sort((a, b) => this.dist(a.pos, hero.pos) - this.dist(b.pos, hero.pos));
    if (!near.length) return;
    this.nextHype = this.simClock + callGap;
    this.planHypes([]);
    this.hypes = answers(near.map((h) => h.job), this.hypeRandom, this.chatter.reserve).map(([who, wait, take]) => this.saying(near[who], "call", take, this.simClock + wait));
  }
  // The lines that stay planned. The others will not be said, so their takes go back, the first one on top.
  planHypes(keep) {
    for (const x of this.hypes.filter((h) => !keep.includes(h)).reverse()) this.chatter.release(x.unit.job, x.mood, x.take);
    this.hypes = keep;
  }
  dropBoast() {
    if (this.boast) this.chatter.release(this.boast.unit.job, this.boast.mood, this.boast.take);
    this.boast = null;
  }
  saying(unit, mood, take, at) {
    return { unit, mood, take, at, text: spokenLine(unit.job, mood, take) };
  }
  // The recording names the power that was fired: the hero's own by its special name, any other by its plain one. A power
  // without a recording, from a newer host, gets a general line, so nobody ever hears a name that is not on the screen.
  nameUlt(hero, spoken) {
    if (spoken !== "hype") return heroVoice(hero, spoken);
    const take = this.chatter.next(hero.job, "hype", this.heard ? [this.heard] : []);
    this.heard = spokenLine(hero.job, "hype", take);
    heroVoice(hero, "hype", "", take, () => this.chatter.unsay(hero.job, "hype", take));
  }
  // A teammate the game plays names their ultimate and adds a line of their own. One at a time, never into another voice,
  // and with a pause between two of them. People in a room are left alone: their own device speaks for them.
  allyShout({ bot, hero }, spoken = "ult") {
    if (!this.party.bots || !bot || !hero.alive || this.simClock < this.nextBoast || this.simClock < this.floor || this.boast || this.hypes.length || this.faint || this.lines.length || speaking()) return;
    this.nextBoast = this.simClock + boastGap;
    // A power without a recorded name gets only the general line.
    const named = spoken === "hype" ? 0 : talkOf(hero.job, spoken);
    this.floor = this.simClock + named + talkOf(hero.job, "hype");
    this.boast = this.saying(hero, "hype", this.chatter.reserve(hero.job, "hype"), this.simClock + named);
    if (named) heroVoice(hero, spoken, "team");
  }
  // The boss speaks: "enter", "low" or "fall". Teammates make way, the player's own shout is waited for.
  bossSays(moment, unit = null) {
    // A joined screen hears of a defeat when the boss is gone already, so the voice of its entrance is kept.
    if (moment === "enter" || unit) this.bossJob = bossVoiceOf(unit ?? this.enemies.find((u) => u.alive && u.team === "foe" && u.enemyKind === "boss" && !u.prize), moment);
    const job = moment === "low" ? "boss" : this.bossJob;
    if (moment !== "low") {
      this.bossWarned = moment === "fall";
      this.faint = null;
    }
    this.dropBoast();
    // Callouts wait behind the low-health line. An arrival or a defeat makes them pointless, a cheer never is.
    this.planHypes(this.hypes.filter((h) => h.mood === "cheer" || moment === "low"));
    hushVoices("team");
    const wait = Math.max(0, this.held - this.simClock), take = this.chatter.next(job, moment);
    // A laugh or a low line gives way even when it has not begun. A scream and the player's own shout are waited for.
    hushVoices("boss");
    this.lines = this.lines.filter((x) => x.hero || x.moment === "fall");
    this.floor = this.simClock + wait + talkOf(job, moment);
    if (moment === "fall") this.held = this.screamT = this.floor;
    this.onBossLine({ job, moment, take, wait, text: spokenLine(job, moment, take)[english ? 1 : 0] });
    // The host's frame that stops the fight may bring a boss too. Those words wait for the end of the pause.
    if (!wait && !this.lines.length && !halted(this) && !speaking()) return this.sayBoss({ job, moment, take, wave: this.wave });
    this.lines.push({ job, moment, take, wave: this.wave, left: wait });
    if (mayShout()) voiceClips().warm(job, moment, take);
  }
  sayBoss({ job, moment, take, wave }) {
    this.bossLine = { job, moment, take, wave };
    bossVoice(moment, take, wave, () => this.simClock, () => this.chatter.unsay(job, moment, take), job);
    // The words of the defeat are read long before they are needed.
    if (moment === "enter" && mayShout()) for (let i = 0; i < spokenLines(job, "fall").length; i++) voiceClips().warm(job, "fall", i);
  }
  // The laugh or low-health line that was begun, but whose recording is not there yet.
  bossLoading() {
    return waking || shouts?.waiting("boss") ? this.bossLine : null;
  }
  // The last scream of a boss is still to come, loading or sounding.
  screaming() {
    return this.simClock < this.screamT || this.lines.some((x) => x.moment === "fall") || speaking("scream");
  }
  // The results open in silence: whoever still speaks is cut, and whatever was about to be said is given up.
  // They wait for the end of that short fade, a few frames, and never longer than a quarter of a second.
  showResults() {
    const over = (this.mode === "defeat" || this.mode === "victory") && this.endDelay <= 0;
    if (!over) this.hushedAt = null;
    if (!over || this.hud.showEnd) return over;
    this.silence();
    this.hushedAt ??= performance.now();
    return !fading() || performance.now() - this.hushedAt > 250;
  }
  silence() {
    this.lines = [];
    this.faint = null;
    this.dropBoast();
    this.planHypes([]);
    hushVoices();
  }
  // Words that wait their turn. Counted in real seconds, like the recording before them, and also behind a window that
  // stops the fight. A recording that was read late ends late, so its real end decides.
  tickLines(t) {
    if (!this.lines.length || halted(this)) return;
    for (const x of this.lines) x.left -= t;
    const next = this.lines[0];
    if (next.left > 0) return;
    if (speaking()) {
      // Far too late: the moment has passed.
      if (next.left < -3) this.lines.shift();
      return;
    }
    this.lines.shift();
    if (next.moment === "fall" ? !screamFits(this) : this.mode !== "playing" || next.hero && !next.hero.alive) return;
    const end = this.simClock + (next.hero ? talkOf(next.hero.job, next.spoken) : talkOf(next.job, next.moment));
    this.floor = Math.max(this.floor, end);
    if (next.moment === "fall") this.screamT = Math.max(this.screamT, end);
    if (next.hero || next.moment === "fall") this.held = Math.max(this.held, end);
    if (next.hero) this.nameUlt(next.hero, next.spoken);
    else this.sayBoss(next);
  }
  // Once in every boss fight. A joined screen sees the same health, so it needs no message for it.
  watchBoss(boss) {
    if (this.bossWarned || this.mode !== "playing" || this.training || !(boss.hp > 0) || boss.hp > boss.maxHp * lowHealth) return;
    this.bossWarned = true;
    this.faint = boss;
  }
  speak({ unit, mood, take: planned }) {
    // Only now is the line used up. One that was called off has gone back, and then this one may have to change.
    const before = this.heard, take = this.chatter.spend(unit.job, mood, planned, before), text = this.heard = spokenLine(unit.job, mood, take);
    this.voiceLine(unit, mood, take, text, before);
  }
  voiceLine(unit, mood, take, text, before) {
    // The words stand beside the teammate's health, never over the arena.
    this.onHype({ unit, text: text[english ? 1 : 0], proud: mood === "cheer" });
    this.floor = Math.max(this.floor, this.simClock + talkOf(unit.job, mood));
    // Called off while the recording was still loading: nobody heard it, so it is not used up after all.
    heroVoice(unit, mood, "team", take, () => {
      this.chatter.unsay(unit.job, mood, take);
      if (this.heard === text) this.heard = before;
    });
  }
  tickHype() {
    if (this.faint && (!this.faint.alive || this.faint.team !== "foe" || this.mode !== "playing")) this.faint = null;
    if (!this.boast && !this.faint && !this.hypes.length) return;
    // One voice at a time. Whoever is due waits here, also through a pause.
    if (halted(this) || this.lines.length || speaking()) return;
    if (this.boast) {
      // This teammate already holds the floor since their ultimate.
      if (this.boast.at > this.simClock) return;
      const next = this.boast;
      this.boast = null;
      if (next.unit.alive && this.mode === "playing") return this.speak(next);
      this.chatter.release(next.unit.job, next.mood, next.take);
    }
    if (this.simClock < this.floor) return;
    // A nearly beaten boss goes before callouts that have not started, never before cheers.
    if (this.faint && !this.hypes.some((h) => h.mood === "cheer")) {
      this.faint = null;
      return this.bossSays("low");
    }
    while (this.hypes[0]?.at <= this.simClock) {
      const next = this.hypes.shift();
      if (next.unit.alive && this.mode === "playing") return this.speak(next);
      this.chatter.release(next.unit.job, next.mood, next.take);
    }
  }
  // A fallen teammate calls for help, the nearest one encourages a player in the red. Both come after everything that is planned.
  tickWords() {
    const team = this.party;
    if (!team || this.training || this.mode !== "playing" || this.phase === "celebrate" || halted(this)) return;
    const self = this.pilot(), listeners = this.listeners;
    // Reuse the party slots in the render loop. Distance matters only when choosing an encourager.
    for (let i = 0; i < team.players.length; i++) {
      const p = team.players[i], slot = listeners[i] ??= {};
      slot.hero = p.hero;
      slot.open = !p.rescued && !team.waits(p);
      slot.helped = p.aid > 0;
      slot.far = self.pos.distanceToSquared(p.hero.pos);
    }
    listeners.length = team.players.length;
    const { hush, line } = this.words.tick({
      now: this.simClock, self,
      free: this.simClock >= this.floor && !this.lines.length && !this.boast && !this.faint && !this.hypes.length && !speaking(),
      team: listeners,
    });
    if (hush) hushVoices("team");
    if (!line) return;
    const before = this.heard;
    this.heard = line.text;
    this.voiceLine(line.unit, line.mood, line.take, line.text, before);
  }
  // A boss went down. The team is proud only when a person started the last blow: with their own hero,
  // or with the teammate they were steering. A bot's kill, a spirit's or the arena's is never cheered.
  cheerBoss(source, hand = this.handOf(source)) {
    const team = this.party, killer = source ? team?.players.find((p) => p.hero === source) : null;
    const human = !!killer && !!hand;
    this.bossKill = { index: killer?.index ?? -1, human };
    if (!human || this.training) return;
    team.cheers = (team.cheers || 0) + 1;
    // Offline the person may be in another body by now. Praise them where they are.
    team.cheered = team.bots ? team.lead.index : killer.index;
    this.cheerFor(team.cheered);
  }
  // Every teammate still standing answers, the nearest first. The hero being praised stays quiet.
  cheerFor(index) {
    const team = this.party, star = team?.players[index]?.hero;
    if (!star) return;
    const near = team.players.filter((p) => p.index !== index && p.hero.alive).map((p) => p.hero)
      .sort((a, b) => this.dist(a.pos, star.pos) - this.dist(b.pos, star.pos));
    // The scream of the boss comes first. Everybody finds words of their own, as long as they have some left.
    const start = Math.max(this.simClock, this.floor), said = [];
    this.planHypes([]);
    this.hypes = praise(near.length).map(([who, wait]) => {
      const line = this.saying(near[who], "cheer", this.chatter.reserve(near[who].job, "cheer", said), start + wait);
      said.push(line.text);
      return line;
    });
  }
  tickUltimate(e) {
    this.stormT > 0 &&
      ((this.stormT = Math.max(0, this.stormT - e)),
      (this.stormTick -= e),
      this.stormT > 0 && this.stormTick <= 0 && (this.castWave(), (this.stormTick = 0.38)),
      this.stormT <= 0 &&
        this.activeSlot >= 0 &&
        (this.activeUlt === "gravity" && this.supernova(),
        (this.ultCharge[this.activeSlot] = 0),
        (this.activeSlot = -1),
        (this.vortex.visible = !1)));
    for (let t = 0; t < this.ultCharge.length; t++) {
      if (this.stormT > 0 && t === this.activeSlot) continue;
      const n = this.roundMod === "assault" ? 16 : 10;
      this.ultCharge[t] < 100 && (this.ultCharge[t] = Math.min(100, this.ultCharge[t] + e * n));
    }
    if (this.training && !this.stormT) this.ultCharge[0] = 100;
    this.charge = this.ultCharge[0] ?? 0;
  }
  shaveUltimates(share = 1) {
    for (let e = 0; e < this.ultCharge.length; e++)
      (this.stormT > 0 && e === this.activeSlot) ||
        (this.ultCharge[e] = Math.min(100, this.ultCharge[e] + share * (this.roundMod === "assault" ? 6 : 4)));
  }
  castWave() {
    const e = this.activeUlt;
    const hero=this.ultHero();
    const native=this.activeSlot===0&&classes[hero.job]?.ult===e;
    if (e === "volcano") {
      if(native&&hero.job==="lancer")this.vfx.signature("lance",hero.pos.clone(),hero.yaw);
      this.rainMeteors();
      return;
    }
    if (e === "gravity") {
      if(native&&hero.job==="heavy")this.vfx.element("quake",this.vortexPos,hero.pos);
      if(native&&hero.job==="madar"){
        this.vfx.ring(this.vortexPos,this.attackTone(hero),3.65,.15,.36);
        this.vfx.slash(this.vortexPos,this.stormT*4,this.attackTone(hero),3,3.5,2);
      }
      this.crushTick();
      return;
    }
    const t = hero,
      n = new ie(Bn(e).color),
      i = this.enemies
        .filter((o) => o.alive && o.team !== "ally" && this.dist(t.pos, o.pos) <= 16)
        .sort((o, a) => this.dist(t.pos, o.pos) - this.dist(t.pos, a.pos))
        .slice(0, 4);
    if (i.length === 0) return;
    if (e === "dark" && t.alive) {
      const harvest=native&&hero.job==="shadow";
      const o = Math.max(1, Math.round(t.maxHp * (harvest&&i.some(u=>this.dist(u.pos,t.pos)<5.35) ? balance.ultimate.harvestHeal : balance.ultimate.darkHeal)));
      ((t.hp = Math.min(t.maxHp, t.hp + o)), this.vfx.number(vt(t.pos, 1.8), `+${o}`, "heal"));
    }
    const r = 1 + Math.sqrt(Math.max(0, this.wave - 1)) * balance.ultimate.growth;
    for (const o of i) {
      const a = o.enemyKind === "boss";
      const power = balance.ultimate.storm[e] ?? balance.ultimate.storm.other;
      let l = a ? power.boss : power.mob,
        c = a ? 2.2 : 3.4,
        h = a ? 1 : 2,
        u = 0.22;
      (e === "ice" && this.chill.set(o.uid, 1.15),
        e === "wind" && (c = 8.5),
        e === "quake" && ((h = 3), (u = 0.42), (c = 5.5)),
        this.damage(o, Math.round(l * r), t.pos, c, u, h, 0, n, null, !1, !1, undefined, undefined, this.ultHand),
        (o.flash = 1),
        (this.poke = 0.08),
        (this.pokeAmp = 0.18),
        native?strike(this,t,o,i.indexOf(o)):this.vfx.element(e, o.pos, t.pos),
        e === "fire" &&
          o.alive &&
          o.team !== "ally" &&
          ((o.burnOwner = this.active()), (o.burnHand = this.ultHand), this.burn.set(o.uid, 1.45)),
        e === "ice" &&
          o.alive &&
          o.enemyKind !== "boss" &&
          this.frost.set(o.uid, { t: 1, freeze: 0.33, stacks: 0 }),
        e === "quake" && this.vfx.dust(o.pos, 7, 1.3));
    }
  }
  updateHero(e, t) {
    const n = this.pilot();
    if (n.alive) {
      if(n.secondCd>0)n.secondCd=Math.max(0,n.secondCd-e*blessSpeed(this));
      if(n.chord)playChord(this,n);
      const lure=n.reflection;
      if(lure && (lure.wave!==this.wave || this.phase==="celebrate"))n.reflection=null;
      else if(lure && this.simClock>=lure.until){
        n.reflection=null;
        this.vfx.reflection(n,n.pos,.28);
        n.pos.copy(lure.pos);this.clampPos(n.pos,n.radius);
        n.iFrame=Math.max(.12,n.iFrame);
        this.vfx.shockwave(n.pos,this.attackTone(n),3.15);
        for(const f of this.enemies)if(f.alive&&f.team!=="ally"&&this.dist(n.pos,f.pos)<=3.15)
          this.damage(f,balance.firstSkill.mirror.swap,n.pos,3,.24,2,0,this.attackTone(n),null,true,true,n,undefined,lure.hand);
      }
      ((n.flash = Math.max(0, n.flash - e * 4.5)),
        n.iFrame > 0 && (n.iFrame -= e),
        this.wish(t, jt),
        n.anim === "hit"
          ? ((n.animT += e),
            (n.vel.x *= Math.exp(-6 * e)),
            (n.vel.z *= Math.exp(-6 * e)),
            n.animT > 0.3 && (n.anim = "idle"))
          : n.anim === "dodge"
            ? ((n.animT += e),
              (n.dodgeT += e),
              (n.vel.x *= Math.exp(-1.5 * e)),
              (n.vel.z *= Math.exp(-1.5 * e)),
              n.animT >= .34 && (n.anim = "idle"))
            : n.anim === "skill"
              ? this.updateSkill(n, e)
              : n.anim === "finisher"
                ? this.updateFinisher(n, e)
                : n.swing
                  ? (this.updateSwing(n, e), this.steer(n, e, t, 0.93, !0))
                  : this.steer(n, e, t, 1, !1),
        (n.pos.x += n.vel.x * e),
        (n.pos.z += n.vel.z * e),
        n.cd > 0 && (n.cd = Math.max(0, n.cd - e * blessSpeed(this))));
      for (const i of this.heroes) i !== n && i.cd > 0 && (i.cd = Math.max(0, i.cd - e));
      this.comboGap(e);
    }
  }
  faceStickOrFoe(e) {
    jt.length() > 0.16 && !this.looks(e) ? (e.yaw = Math.atan2(jt.x, jt.z)) : this.aimAssist(e, 0.08, !0);
  }
  steer(e, t, n, i, r) {
    const o = jt.length();
    if (o > 0.12) {
      const target = r && e.swing ? this.foeFor(e, e.swing.range + 0.5) : null;
      const facing = target
        ? Math.atan2(target.pos.x - e.pos.x, target.pos.z - e.pos.z)
        : r && e.swing && this.looks(e) ? this.facing(e)
        : Math.atan2(jt.x, jt.z);
      e.yaw = Yi(e.yaw, facing, t, target ? 24 : 17);
      const a = e.speed * boons.brewSpeed(this) * blessSpeed(this) * (this.rageT > 0 ? 1.18 : 1) * i * Math.min(1, o);
      ((e.vel.x = yn(e.vel.x, (jt.x / o) * a, t, r ? 11 : 14)),
        (e.vel.z = yn(e.vel.z, (jt.z / o) * a, t, r ? 11 : 14)),
        r || (e.anim = "run"),
        (e.walk += t * a * 2.2),
        // Steps the stick itself made: speed along the wished direction, never more than the hero can run.
        (e.stride = (e.stride || 0) + t * Math.max(0, Math.min(a, (e.vel.x * jt.x + e.vel.z * jt.z) / o))),
        !r && Math.random() < t * 5 && this.vfx.dust(e.pos, 4, 0.7));
    } else
      ((n.lightHeld || r) && this.aimAssist(e, t, !0),
        (e.vel.x = yn(e.vel.x, 0, t, r ? 8 : 12)),
        (e.vel.z = yn(e.vel.z, 0, t, r ? 8 : 12)),
        r || (e.anim = e.vel.lengthSq() > 0.2 ? "run" : "idle"),
        (e.walk += t * 1.5));
  }
  comboGap(e) {
    this.dashWindow=Math.max(0,(this.dashWindow||0)-e);
    this.counterTime = Math.max(0, this.counterTime - e);
    this.buffT = Math.max(0, this.buffT - e);
    if (this.eventT > 0 && this.phase !== "celebrate") {
      this.eventT -= e;
      if (this.eventT <= 0) {
        const hero = this.pilot();
        const label=landscapeEvent(this);
        if (label!==null) {
          if(label)this.vfx.popup(vt(hero.pos,1.8),label);
        } else if (this.event === "نعمة السراب") {
          this.rageT = 5;
          this.shaveUltimates();
        } else {
          const radius = this.realm === "abyss" ? 3.4 : 2.2;
          this.pushCircle({ uid: "stars" }, hero.pos, radius, 1.35, this.threat(balance.attacks.stars), 4);
        }
        if(label===null)this.vfx.popup(vt(hero.pos, 1.8), this.event);
        if (this.realm === "abyss" || this.realm === "mirage") this.eventT = 8;
      }
    }
    this.combo <= 0 ||
      ((this.chainHold += e), this.chainHold > 2.5 && ((this.combo = 0), (this.chainHold = 0)));
  }
  updateSwing(e, t) {
    const n = e.swing;
    if (n) {
      if(e.job==="samurai" && n.kind==="light" && n.side){
        // Integrate the same short, curved dash at every frame rate. Respect walkable space.
        const f=x=>Math.sin(Math.min(1,x/(n.wind+.055))*Math.PI/2);
        const step=f(n.t+t)-f(n.t);
        if(step>0){
          const x=Math.sin(e.yaw),z=Math.cos(e.yaw);
          const forward=Math.min(1.15,Math.max(.1,(this.foeFor(e,4)?.pos.distanceTo(e.pos)??4)-1.3));
          const dx=step*(x*forward+z*n.side*.68),dz=step*(z*forward-x*n.side*.68);
          const count=Math.ceil(Math.hypot(dx,dz)/.16);
          for(let j=0;j<count;j++){
            e.pos.x+=dx/count;e.pos.z+=dz/count;
            this.clampPos(e.pos,e.radius);
          }
        }
      }
      if (((n.t += t), (e.animT = n.t), !n.fx && n.t >= n.wind)) {
        const own=n.kind==="light"?e.job:null; // a normal strike carries the shape of its weapon
        ((n.fx = !0),
          e.job==="samurai"&&this.vfx.slash(e.pos,e.yaw+.15*n.side,new ie("#fff1c7"),n.arc*.92,n.range*.93,n.side>0?0:1,.12,own),
          !own&&e.job==="tide"&&this.vfx.whip(e.pos,e.yaw,this.attackTone(e),n.range,n.step),
          (own||!ranged.has(e.job)&&e.job!=="tide") &&
            this.vfx.slash(e.pos, e.yaw, this.bladeTint(e), n.arc, n.range, n.side < 0 ? 1 : 0, n.tilt, own),
          (n.twin||n.back)&&this.vfx.slash(e.pos,n.back?e.yaw+Math.PI:e.yaw,this.attackTone(e),Math.min(4.6,n.arc),n.range,n.side<0?0:1,n.tilt||.3,own),
          n.wave&&this.vfx.shockwave(e.pos,this.attackTone(e),Math.min(3.2,n.range)),
          e.job==="watar"
            ? this.pluck(n.step)
            : e.job === "mage"
            ? xt(0.28, 560, 1260, "sine", 0.095)
            : e.job === "ninja"
              ? en(0.14, 6800, 1600, 2, 0.16, "highpass")
              : Ye.swing(e.job === "heavy", n.step),
          this.forward(e.yaw, Ee));
        const i = n.kind === "heavy" ? 1.35 : n.push ?? (["archer","watar","mage","ninja"].includes(e.job) ? 0 : 0.7),
          drift = (n.drift || 0) * (n.side ?? 1);
        ((e.vel.x += Ee.x * i + (drift && Ee.z * drift)),
          (e.vel.z += Ee.z * i - (drift && Ee.x * drift)),
          n.kind === "heavy" && this.vfx.dust(e.pos, 6, 0.7));
      }
      if (
        (n.hop > 0 && (e.hop = Math.sin(Math.min(1, n.t / n.end) * Math.PI) * n.hop),
        !n.hit && n.t >= n.wind && ((n.hit = !0), this.strikeArc(e, n), n.kind === "heavy"))
      ) {
        this.forward(e.yaw, Ee);
        const i = e.pos.clone().addScaledVector(Ee, 1.15);
        this.vfx.shockwave(i, this.attackTone(e), 2.15);
      }
      if(n.follow && n.t>=n.wind+n.follow && !n.second){
        this.throwMissile(e,n,0);n.second=true;
      }
      n.t >= n.end &&
        (n.kind === "light" && n.step < comboSteps - 1
          ? ((this.chainT = e.style === "axe" ? 0.42 : e.style === "spear" ? 0.22 : 0.3),
            (this.chainStep = n.step))
          : (this.chainT = 0),
        n.hop > 0 && (e.hop = 0),
        (e.swing = null),
        (e.anim === "attack" || e.anim === "heavy") && (e.anim = "idle"));
    }
  }
  // A swing through empty air stays light. Weight is only felt when something was really struck.
  strikeArc(e, n) {
    const before = this.landed || 0;
    this.arcHit(e, n);
    if ((this.landed || 0) === before) return;
    if (n.finisher) this.punch(e.pos, this.attackTone(e), Math.min(2.4, n.range * .7));
    else if (n.kind === "heavy") this.punch(e.pos, this.attackTone(e), 2.1, .06, .1);
  }
  // Same rule for a slam around the hero. Returns whether it connected.
  slamHit(e, tint, size, seconds, shake, ...hit) {
    const before = this.landed || 0;
    this.radialHit(e, ...hit);
    if ((this.landed || 0) === before) return false;
    this.punch(e.pos, tint, size, seconds, shake);
    return true;
  }
  spearWake(h){
    if(h.skillHits===0)this.vfx.signature("lance",h.pos.clone(),h.yaw);
    if(h.skillHits<4 && h.skillT>=h.skillHits*.075){
      this.vfx.slash(h.pos,h.yaw+(h.skillHits%2?.09:-.09),this.attackTone(h),.4,4,0);
      h.skillHits++;
    }
    if(h.skillT>.32)this.vfx.shockwave(h.pos,this.attackTone(h),2.4);
  }
  updateSkill(e, t) {
    if (((e.skillT += t), (e.animT = e.skillT), e.kind === "hero" || e.driven)) {
      if(dawn[e.job])return dawnSkill(this,e,t);
      if (e.job === "mage" || e.job === "ninja" || ["gunner","dragon","shadow","archer"].includes(e.job) || e.job === "samurai") {
        this.specialSkill(e);
        return;
      }
      if (e.style === "spear") {
        (this.forward(e.yaw, Ee),
          (e.vel.x = yn(e.vel.x, Ee.x * 18, t, 10)),
          (e.vel.z = yn(e.vel.z, Ee.z * 18, t, 10)),
          this.lineHit(e, 5.2, .9, balance.firstSkill.lancer.line, 5.6),
          e.job==="lancer"&&e.skillT>.32&&this.radialHit(e,2.4,balance.firstSkill.lancer.end,6,.26,2,0),
          e.job==="lancer"?this.spearWake(e):Math.random() < 0.45 && this.vfx.slash(e.pos, e.yaw, this.attackTone(e), 0.4, 2.6, 0),
          e.skillT > 0.32 && this.endSkill(e));
        return;
      }
      if (e.style === "axe") {
        ((e.vel.x *= Math.exp(-8 * t)),
          (e.vel.z *= Math.exp(-8 * t)),
          e.skillT < 0.42 ? (e.hop = Math.sin((e.skillT / 0.42) * Math.PI) * 1.35) : (e.hop = 0),
          e.skillHits === 0 &&
            e.skillT >= 0.4 &&
            ((e.skillHits = 1),
            e.hitSet.clear(),
            this.slamHit(e, this.attackTone(e), 3, .065, .2, 5.65, balance.firstSkill.heavy.slam, 8, 0.55, 3, 0),
            this.vfx.shockwave(e.pos, this.attackTone(e), 5.65),
            this.vfx.ring(e.pos,this.attackTone(e),1.1,5.65,.31),
            this.vfx.dust(e.pos,12,1.5),
            this.vfx.element("quake", e.pos, e.pos)),
          e.skillT > 0.62 && this.endSkill(e));
        return;
      }
      ((e.vel.x *= Math.exp(-9 * t)),
        (e.vel.z *= Math.exp(-9 * t)),
        e.skillHits === 0 &&
          e.skillT >= 0.12 &&
          ((e.skillHits = 1),
          e.hitSet.clear(),
          this.radialHit(e, 3.35, balance.firstSkill.warrior.inner, e.job==="warrior"?1.1:4.6, 0.2, 2, 0),
          e.job==="warrior"&&this.vfx.slash(e.pos,e.yaw+Math.PI,this.attackTone(e),3.05,3.35,0),
          this.vfx.slash(e.pos, e.yaw, this.attackTone(e), 3.05, 2.35, 1)),
        e.skillHits === 1 &&
          e.skillT >= 0.28 &&
          ((e.skillHits = 2),
          e.hitSet.clear(),
          this.radialHit(e, 3.85, balance.firstSkill.warrior.outer, 6, 0.3, 2, 0),
          e.job==="warrior"&&(this.vfx.shockwave(e.pos,this.attackTone(e),3.85),this.vfx.slash(e.pos,e.yaw,this.attackTone(e),3.2,3.85,1),Ye.swing(true,2)),
          this.vfx.slash(e.pos, e.yaw + Math.PI, this.attackTone(e), 3.05, 2.45, 2)),
        e.skillT > 0.42 && this.endSkill(e));
      return;
    }
    if (e.heroId === "tariq") {
      ((e.vel.x *= Math.exp(-9 * t)),
        (e.vel.z *= Math.exp(-9 * t)),
        e.skillT < 0.46 ? (e.hop = Math.sin((e.skillT / 0.46) * Math.PI) * 1.6) : (e.hop = 0),
        e.skillHits === 0 &&
          e.skillT >= 0.42 &&
          ((e.skillHits = 1),
          e.hitSet.clear(),
          this.slamHit(e, this.attackTone(e), 2.8, .07, .22, 4.7, 46, 8.5, 0.6, 3, 8),
          this.vfx.shockwave(e.pos, this.attackTone(e), 4.7),
          Ye.skill("slam")),
        e.skillT > 0.66 && this.endSkill(e));
      return;
    }
    ((e.vel.x *= Math.exp(-6 * t)), (e.vel.z *= Math.exp(-6 * t)));
    const n = [0.1, 0.28, 0.48],
      i = [3.15, 3.55, 4.35],
      r = [14, 16, 22];
    for (; e.skillHits < 3 && e.skillT >= n[e.skillHits];) {
      const o = e.skillHits;
      (e.hitSet.clear(),
        this.radialHit(e, i[o], r[o], o === 2 ? 5.2 : 2.6, 0.18, 2, 5),
        this.vfx.ring(e.pos, this.attackTone(e), 0.35, i[o], 0.32),
        (e.skillHits += 1));
    }
    e.skillT > 0.68 && this.endSkill(e);
  }
  specialSkill(hero) {
    const time = hero.skillT;
    hero.vel.set(0, 0, 0);
    if(hero.job==="archer" && time<.24){
      hero.vel.set(-Math.sin(hero.yaw)*11,0,-Math.cos(hero.yaw)*11);
      hero.iFrame=Math.max(hero.iFrame,.07);
    }
    if (hero.job === "ninja") {
      hero.iFrame = Math.max(hero.iFrame, 0.12);
      if (hero.skillHits < 3 && time >= 0.04 + 0.15 * hero.skillHits) {
        hero.skillHits++;
        const foe = this.foeFor(hero, 7);
        if (foe) {
          this.vfx.burst(hero.pos, this.attackTone(hero), 9, 2);
          hero.pos.copy(foe.pos);
          hero.pos.x += hero.skillHits % 2 ? 1.1 : -1.1;
          this.aimAssist(hero, 0.05, false);
          this.throwMissile(hero, { range: 5, dmg: balance.firstSkill.ninja.star, knock: 1, power: 1 }, 0);
          this.damage(foe, balance.firstSkill.ninja.blade, hero.pos, 1, 0.16, 2, 0, this.attackTone(hero), null, true, true);
        }
      }
    } else if (!hero.skillHits && time >= 0.32) {
      hero.skillHits++;
      if(hero.job==="archer"){
        const center=(this.foeFor(hero,14)??hero).pos.clone();
        this.vfx.signature("rain",center,0);
        this.vfx.ring(center,this.attackTone(hero),.25,3.6,.52);
        for(const foe of [...this.enemies])if(foe.alive && foe.team!=="ally" && this.dist(foe.pos,center)<=3.6)
          this.damage(foe,balance.firstSkill.archer.rain,center,1,.26,2,0,this.attackTone(hero),null,true,true);
      }else if(hero.job==="dragon"){
        this.vfx.signature("wave",hero.pos.clone(),hero.yaw);
        this.lineHit(hero,6,2,balance.firstSkill.dragon.wave,6);
      }else if(hero.job==="shadow"){
        hero.drainEnd=this.simClock+4;
        this.vfx.popup(vt(hero.pos,2.3),tr("امتصاص الحياة ٤ ث"));
        this.vfx.slash(hero.pos,hero.yaw,this.attackTone(hero),Math.PI*2,4.4,2);
        this.radialHit(hero,4.4,balance.firstSkill.shadow.spin,2,.35,2,0);
      }else if(hero.job==="gunner"){
        for(const offset of [-.28,0,.28])this.throwMissile(hero,{range:14,dmg:balance.firstSkill.gunner.shell,knock:3,power:2},offset);
      }else if (hero.job === "mage") {
        const center = (this.foeFor(hero, 11) ?? hero).pos.clone();
        this.vfx.shockwave(center, this.attackTone(hero), 4.4);
        this.vfx.element("ice", center, hero.pos);
        for (const foe of this.enemies)
          if (foe.alive && this.dist(foe.pos, center) < 4.4) {
            this.frost.set(foe.uid, { t: 2, stacks: 1, freeze: foe.enemyKind === "boss" ? 0.48 : 1.1 });
            this.cancelThreats(foe.uid);
            if(foe.enemyKind!=="boss")this.vfx.freezeShell(foe,1.1);
            this.damage(foe, balance.firstSkill.mage.frost, center, 0.4, 0.25, 2, 0, this.attackTone(hero), null, true, true);
          }
      } else {
        this.vfx.slash(hero.pos, hero.yaw, this.attackTone(hero), Math.PI * 2, 4, 2);
        this.radialHit(hero, 4, hero.parried ? balance.firstSkill.samurai.parried : balance.firstSkill.samurai.cut, 6, 0.4, 3, 0);
        if (hero.parried) this.vfx.popup(vt(hero.pos, 2), "ردّ الفجر");
      }
    }
    if (time > 0.55) this.endSkill(hero);
  }
  endSkill(e) {
    ((e.anim = "idle"), (e.superArmor = !1), (e.hop = 0), (e.skillT = 0));
  }
  updateFinisher(e, t) {
    e.animT += t;
    const n = Math.min(1, e.animT / 0.62);
    if (
      ((e.hop = Math.sin(n * Math.PI) * 1.45),
      (e.vel.x *= Math.exp(-8 * t)),
      (e.vel.z *= Math.exp(-8 * t)),
      !this.finisherBoom && e.animT >= 0.16)
    ) {
      const tint = new ie(Bn(this.activeUlt).color);
      ((this.finisherBoom = !0), e.hitSet.clear(), this.slamHit(e, tint, 3, .075, .16, 4.8, balance.ultimate.slam, 5, 0.32, 3, 0));
      (this.vfx.ring(e.pos, tint, 0.2, 4.8, 0.4),
        this.vfx.burst(e.pos, tint, 14, 5),
        xt(.21,175,59,"sine",.085),
        this.vfx.ring(e.pos,Ar,.15,2.1,.2),
        this.vfx.halo?.(e.pos, tint, 5.2, .5),
        this.vfx.scar?.(e.pos, tint, 2.6),
        (this.shake = Math.min(0.7, this.shake + 0.1)),
        (this.flash = 1));
    }
    e.animT > 0.72 && ((e.anim = "idle"), (e.hop = 0), (e.superArmor = !1), (this.finisherBoom = !1));
  }
  lineHit(e, t, n, i, r) {
    this.forward(e.yaw, Ee);
    for (const o of this.enemies) {
      if (!o.alive || o.team === "ally" || e.hitSet.has(o.uid)) continue;
      const a = o.pos.x - e.pos.x,
        l = o.pos.z - e.pos.z,
        c = a * Ee.x + l * Ee.z,
        h = Math.abs(a * -Ee.z + l * Ee.x);
      c < -0.2 ||
        c > t + o.radius ||
        h > n ||
        (e.hitSet.add(o.uid), this.damage(o, i, e.pos, r, 0.16, 1, 0, this.attackTone(e), null, e.job==="shadow"||e.job==="dragon", !0));
    }
  }
  aimAssist(e, t, n) {
    const i = this.foeFor(e, dawn[e.job]?.range ?? (e.job === "ninja" ? 12 : e.job === "mage" ? 10 : 5.8));
    // Nobody in view: the strike still goes straight ahead, never to someone behind the player.
    if (!i && !this.looks(e)) return;
    const r = i ? Math.atan2(i.pos.x - e.pos.x, i.pos.z - e.pos.z) : this.facing(e);
    e.yaw = n ? Yi(e.yaw, r, t, 14) : r;
  }
  // `side` moves the launch point sideways while the shot still aims at the target, so a pair meets there.
  throwMissile(hero, swing, offset, side = 0, share = 1) {
    const kind = hero.job==="watar"?"note":hero.job==="wameed"?"pulse":hero.job==="roots"?"seed":hero.job==="archer"?"arrow":hero.job==="gunner"?"shell":hero.job === "ninja" ? "star" : "crystal";
    const target = this.foeFor(hero, swing.range);
    const facing = target ? Math.atan2(target.pos.x - hero.pos.x, target.pos.z - hero.pos.z) : this.facing(hero);
    const sx = Math.cos(facing) * side, sz = -Math.sin(facing) * side;
    const angle =
      offset + (target && side ? Math.atan2(target.pos.x - hero.pos.x - sx, target.pos.z - hero.pos.z - sz) : facing);
    const mesh = missile(kind, shrouded(hero) ? this.attackTone(hero) : undefined),
      speed = kind==="note"?20:kind==="pulse"?22:kind==="seed"?19:kind === "star" ? 19 : kind==="crystal"?16:14;
    const pos = hero.pos.clone().setY(kind==="crystal"?1.35:1);
    pos.x += sx; pos.z += sz;
    const normal=hero.swing?.kind==="light"&&hero.anim==="attack";
    // The seal of the staff already marks a normal cast.
    if(kind==="crystal"&&!normal)this.vfx.ring(pos,this.attackTone(hero),.08,.57,.16);
    mesh.position.copy(pos);
    this.scene.add(mesh);
    this.projectiles.push({
      pos,
      mesh,
      kind,
      origin:kind==="pulse"?hero.pos.clone():null,owner: hero.uid,
      friendly: true,
      vel: new R(Math.sin(angle) * speed, 0, Math.cos(angle) * speed),
      radius: kind === "star" ? 0.32 : 0.4,
      life: swing.range / speed,
      technique:hero.anim==="skill"||hero.swing?.kind==="heavy"&&!!hero.swing.second,
      hand: this.handOf(hero),
      dmg: Math.max(1, Math.round(swing.dmg * share)),
      knock: swing.knock,
      power: swing.power,
      accent: this.bladeTint(hero),
      bond: shrouded(hero) ? hero.shadowSlot : null,
      weapon: normal ? hero.job : null,
      pierce: swing.pierce || 0,
      finisher: !!swing.finisher,
      // Every shot of one swing shares this, so the whole volley lands its weight once.
      blow: swing.finisher ? (swing.blow ??= { spent: false }) : null,
      struck: null,
    });
  }
  arcHit(e, t) {
    if (e.job==="watar" || e.job==="roots" || e.job==="wameed" || e.job === "mage" || e.job === "ninja" || e.job==="gunner" || e.job==="archer") {
      const angles = t.shots ?? [0];
      for (const angle of angles)
        t.converge ? this.throwMissile(e, t, 0, angle * t.converge) : this.throwMissile(e, t, angle, 0, angle ? t.edge ?? 1 : 1);
      return;
    }
    if(e.job==="mirror" && e.reflection?.until>this.simClock && e.reflection.echoes<3){
      const copy=e.reflection;copy.echoes++;
      this.vfx.slash(copy.pos,-e.yaw,this.attackTone(e),6.28,2.55,copy.echoes%2);
      for(const f of this.enemies)
        if(f.alive&&f.team!=="ally"&&this.dist(copy.pos,f.pos)<2.55)
          this.damage(f,Math.round(t.dmg*balance.firstSkill.mirror.echo),copy.pos,.35,.1,1,0,this.attackTone(e),null,true,true,e);
    }
    if (t.quake) this.vfx.element("quake", e.pos, e.pos);
    this.strikeWeapon = t.kind === "light" ? e.job : null;
    for (const n of this.enemies) {
      if (!n.alive || e.hitSet.has(n.uid)) continue;
      const i = n.pos.x - e.pos.x,
        r = n.pos.z - e.pos.z,
        o = Math.hypot(i, r);
      if (o > t.range + n.radius * 0.72) continue;
      if (o > 0.05) {
        let c = Math.atan2(i, r) - e.yaw;
        for (; c > Math.PI;) c -= Math.PI * 2;
        for (; c < -Math.PI;) c += Math.PI * 2;
        if (Math.abs(c) > t.arc * 0.5) continue;
      }
      e.hitSet.add(n.uid);
      const a = this.combo + 1,
        l = balance.streak.find(([hits]) => a >= hits)?.[1] ?? 1;
      this.damage(
        n,
        Math.round(t.dmg * l),
        e.pos,
        t.knock,
        t.stagger,
        t.power,
        t.gain,
        this.attackTone(e),
        null,
        !0,
        e.kind === "hero" || e.driven,
      );
    }
    this.strikeWeapon = null;
  }
  radialHit(e, t, n, i, r, o, a) {
    for (const l of this.enemies)
      !l.alive ||
        e.hitSet.has(l.uid) ||
        (this.dist(e.pos, l.pos) <= t + l.radius * 0.75 &&
          (e.hitSet.add(l.uid),
          this.damage(l, n, e.pos, i, r, o, a, this.attackTone(e), e.element, !0, e.kind === "hero" || e.driven)));
  }
  damage(e, t, n, i, r, o, a, l, c = null, h = !0, u = !1, source = this.active(), technique = source?.anim==="skill"||source?.swing?.kind==="heavy"&&!!source.swing.second, hand = this.handOf(source)) {
    if (!e.alive || ((e.kind === "hero" || e.driven) && e.iFrame > 0)) return;
    const d = e.kind === "enemy" && e.team !== "ally";
    if(d&&e.master!=null){
      t=bossDamage(this,e,source,t,u&&(source?.swing?.kind==="heavy"||source?.swing?.breaksGuard||source?.anim==="skill"));
      if(t<=0)return;
    }
    // A Story guardian is veiled until its chapter's own trick opens it.
    if(d&&e.exposed!==undefined)t=veiled(this,e,t);
    if(u&&d&&e.weakUntil>this.simClock)t=Math.round(t*balance.combat.weakSpot);
    if(u&&d&&e.role){
      t=defend(this,e,source,t,this.counterTime>0||o>=2||source?.anim==="skill"||source?.anim==="finisher"||source?.swing?.breaksGuard);
      if(!t)return;
    }
    // Armor prevents interruption but previously allowed stacked damage on the same frame.
    if(e.kind==="hero"&&e.job==="heavy"&&e.anim==="skill"&&e.superArmor){
      t=Math.max(1,Math.round(balance.combat.guard.heavy*t));e.iFrame=.24;
    }
    const guard=e.kind==="hero"&&e.job==="warrior"&&e.anim==="attack"&&e.swing?.kind==="light"&&
      e.swing.t<=e.swing.wind+.025&&this.simClock>=(e.guardReady??0)&&
      (n.x-e.pos.x)*Math.sin(e.yaw)+(n.z-e.pos.z)*Math.cos(e.yaw)>0;
    if(guard){
      t=Math.max(1,Math.round(balance.combat.guard.warrior*t));i*=.25;e.iFrame=.22;e.guardReady=this.simClock+.85;
      this.vfx.ring(e.pos,e.accent,.45,1.5,.18);
    }
    if(e.job==="tide"&&e.anim==="skill"&&e.superArmor){
      t=Math.max(1,Math.round(t*balance.combat.guard.tide));e.iFrame=.19;
    }
    if(e.job==="roots"&&e.bark>0&&this.simClock<e.barkEnd){
      const blocked=Math.min(e.bark,t);e.bark-=blocked;t-=blocked;
      this.vfx.ring(e.pos,e.accent,.5,1.5,.25);
      if(!t)return;
    }
    if(e.kind==="hero"&&e.soloPlate>0&&t>0)t=Math.max(1,Math.round(t*(1-e.soloPlate)));
    if((e.kind==="hero"||e.driven)&&e.job==="warrior"&&e.sunWard>0&&this.simClock<e.sunUntil&&t>0){
      const block=Math.min(t,e.sunWard);
      e.sunWard-=block;t-=block;
      this.vfx.ring(e.pos,this.attackTone(e),.5,1.65,.21);
      this.vfx.popup(vt(e.pos,1.85),tr("صدّ ")+block);
      xt(.17,620,330,"triangle",.11);xt(.12,1090,920,"sine",.04);
      if(!t)return;
    }
    if(u&&d&&!this.party&&!this.authoritative){
      if(technique)t*=balance.combat.technique*(1+balance.training.skill*(source?.masteryRank||0));
      else if(this.soloAdventure()&&this.wave>=balance.combat.laterFrom&&source?.anim!=="finisher"&&!this.counterTime)
        t*=balance.combat.laterStrikes;
    }
    if (u && d) {
      const stacked=boons.boonAttack(this) * blessAttack(this) * (1+((source?.bonus??this.active().bonus)?.atk||0)) *
        rounds.shopBlade(this) *
        (1+rounds.treeBlade(this)+balance.combat.legendPerTier*(this.legend?.tier||0)) * (this.buffT>0?balance.combat.buff:1);
      // Keep all upgrades meaningful while reducing marginal damage at high stacks.
      const scale=this.soloAdventure()?soften(stacked):stacked;
      t=Math.round(t*scale*boons.brewAttack(this));
    }
    let p = 1;
    c && e.element && d && ((p = b_(c, e.element)), (t = Math.max(1, Math.round(t * p))));
    let g = !1;
    if ((u && d && this.legend && this.imprintLegend(e, hand), u && d)) {
      this.rageT > 0 && (t = Math.max(1, Math.round(t * (this.soloAdventure()?balance.combat.rage.solo:balance.combat.rage.other))));
      const y = this.critChance()+(this.active().bonus?.crit||0)+boons.boonCrit(this)+blessCrit(this);
      !this.counterTime && (this.forceCrit || Math.random() < y) &&
        ((this.forceCrit = !1), (t = Math.max(1, Math.round(t * balance.combat.crit.damage))), (g = !0));
    }
    if (u && d && this.counterTime > 0) {
      this.counterTime = 0;
      g=true;this.forceCrit=false;t = Math.round(t * balance.combat.counter);
      this.vfx.popup(vt(e.pos, 2.1), "ردّ الوهج");
      this.vfx.ring(e.pos, l, 0.35, 2.2, 0.32);
      xt(0.25, 1040, 240, "triangle", 0.14);
    }
    if (d && e.enemyKind === "boss" && this.party) {
      const player = this.party.players.find((p) => p.hero === source);
      if (player) player.contribution = (player.contribution || 0) + Math.min(t, e.hp);
    }
    if(u && d && source?.job==="shadow" && source.alive && source.drainEnd>this.simClock)
      {
        const hp=source.hp;
        source.hp=Math.min(source.maxHp,source.hp+Math.min(t,e.hp)*balance.combat.drain);
        const heal=Math.round(source.hp)-Math.round(hp);
        if(heal){
          this.vfx.number(vt(source.pos,1.8),"+"+heal,"heal");
          this.vfx.ring(source.pos,new ie("#93ffb0"),1.1,.24,.21);
        }
      }
    if (d && this.training) this.practiceDamage += Math.min(e.hp, t);
    if(e.bonus&&t>0)t=Math.max(1,Math.round(t*e.bonus.taken));
    t=softHit(this,e,blessGuard(this,e,boons.boonGuard(this,e,t)));
    if(this.trial&&e===this.active()){
      if(this.trial.perks.ward)t=Math.max(1,Math.round(t*balance.trials.perks.ward));
      this.trial.damage+=Math.min(e.hp,t);
    }
    if(u&&d&&this.trial?.perks.chain&&this.trial.chainAt<=this.simClock){
      const near=this.enemies.find(x=>x!==e&&x.alive&&this.dist(x.pos,e.pos)<3.55);
      if(near){
        this.trial.chainAt=this.simClock+.6;this.vfx.element("bolt",near.pos,e.pos);
        this.damage(near,balance.trials.perks.chain,e.pos,0,.05,1,0,Ar,null,false,false,undefined,undefined,hand);
      }
    }
    if (e === (this.party?.game ?? this).pilot()) this.onLocalHit?.(n.x-e.pos.x,n.z-e.pos.z);
    if(e.driven&&t>0)e.iFrame=Math.max(e.iFrame,.42);
    if(d&&e.chained&&!(t=chainGuard(this,e,t)))return;
    ((e.hp -= t), (e.flash = 1));
    if (d && t > 0) {
      this.landed = (this.landed || 0) + 1;
      e.pop = this.simClock - (e.popAt ?? -9) > .3 ? 1 : .5;
      if (e.pop === 1) e.popAt = this.simClock;
    }
    if(u && d && t>0 && source?.customTrail)flourish(this,source,e);
    if(this.training && this.livePractice && e===this.active() && e.hp<=0){
      e.hp=e.maxHp;e.iFrame=1.25;
      this.vfx.popup(vt(e.pos,1.9),tr("تدريب · استعدت صحتك"));
    }
    const _ = e.pos.x - n.x,
      m = e.pos.z - n.z,
      f = Math.hypot(_, m) || 1,
      M = e.enemyKind === "boss" ? (e.sequence||e.ai==="windup"?0:Math.min(.65,i*.12)) : i;
    if (((e.vel.x += (_ / f) * M), (e.vel.z += (m / f) * M), d)) {
      // Multiple light attacks should not repeatedly put pursuers back into recovery.
      // Heavy impacts, explicit freezes, roots, guard breaks and kills can still interrupt.
      const braced = this.party && !e.zone && (e.ai==="chase" || e.ai==="windup" || e.ai==="rush")
        && o < 2 && !g;
      (e.enemyKind!=="boss" && !e.node && !braced && o >= e.poise && !(e.flinchUntil>this.simClock) &&
        ((e.flinchUntil=this.simClock+Math.max(.92,r+.62)),
        (e.stagger = Math.max(e.stagger, r)),
        (e.anim = "hit"),
        (e.animT = 0),
        (e.hop = Math.min(0.34, e.hop + 0.18)),
        this.cancelThreats(e.uid)),
        h &&
          ((this.combo += 1),
          (this.chainHold = 0),
          (this.maxCombo = Math.max(this.maxCombo, this.combo)),
          this.shaveUltimates(source?.swing?.kind === "light" ? comboOf(source.job).gain : 1)));
      const y = t >= 30;
      const kind = u && this.legend ? this.legend.element : u && source?.job ? jobStrike(source.job) : c ?? "blade";
      e.skillFlash=!!(u&&technique&&y);
      e.squash = Math.max(e.squash || 0, y || g ? 1 : .55);
      (u && this.freeze(e.skillFlash ? .045 : y || g ? .041 : .018, !!(y || g)),
        g
          ? ((this.poke = 0.08), (this.pokeAmp = 0.12))
          : (this.shake = Math.min(0.27, this.shake + (y ? 0.075 : 0.028))),
        Ye.hit(y || g, this.combo, kind, g));
      const x = g ? `${Math.round(t)}!` : String(Math.round(t));
      (this.vfx.number(vt(e.pos, 1.15 * e.scale), x, g ? "crit" : y || p > 1 ? "big" : ""),
        p > 1
          ? this.vfx.popup(vt(e.pos, 1.8 * e.scale), "فعّال!")
          : p < 1 && this.vfx.popup(vt(e.pos, 1.8 * e.scale), "ضعيف"),
        this.vfx.impact?this.vfx.impact(e.pos,Math.atan2(_,m),!!(y||g),kind,l?.getHex?.(),u?this.strikeWeapon??null:null):this.vfx.burst(e.pos,impactAmber,5,4));
      if(u&&source?.forgeLevel>=2&&preferences.motion&&(g||y)){
        this.vfx.ring(e.pos,this.bladeTint(source),.13,.52*source.forgeLevel,.18);
      }
      if((g||y)&&preferences.motion){
        for(let j=1;j<=3;j++)this.vfx.spark(vt(e.pos,.75+.16*j).addScaledVector(new R(_/f,0,m/f),.24*j),l);
      }
    } else
      e.team === "ally" && !e.driven
        ? ((e.anim = "hit"),
          (e.animT = 0),
          Ye.hit(!1, 1),
          this.vfx.number(vt(e.pos, 1.6 * e.scale), String(Math.round(t)), "player"))
        : e.superArmor||guard
          ? ((this.hurt = 0.45), this.vfx.number(vt(e.pos, 1.5), String(Math.round(t)), "player"))
          : ((e.anim = "hit"),
            (e.animT = 0),
            (e.swing = null),
            (e.iFrame = Math.max(e.iFrame, 0.42)),
            (e.dodgeT = 10),
            (this.hurt = 1),
            (this.hitStop = Math.max(this.hitStop, 0.055)),
            (this.shake = Math.min(0.85, this.shake + 0.16)),
            Ye.hurt(),
            this.vfx.number(vt(e.pos, 1.5), String(Math.round(t)), "player"));
    ((e.kind === "hero" || e.driven) && t > 0 && (this.glow = Math.min(this.glow, 4)),
      e.hp <= 0 && this.kill(e, source, hand));
  }
  // Impact freeze. Only a blow that really landed asks for one. A strike that hits a crowd, or a skill that
  // ticks, freezes once and then waits, and a shared fight keeps every freeze very short.
  freeze(seconds, heavy = false) {
    const now = this.simClock, key = heavy ? "nextHeavyStop" : "nextLightStop";
    const hold = this.party || this.authoritative ? Math.min(.045, seconds) : seconds;
    if (now < (this[key] || 0)) {
      // The very blow that froze the fight turned out to weigh more: only the difference is added, and the
      // rest keeps running from the first moment.
      if (heavy && this.heavyAt === now && hold > this.heavyFor) {
        this.hitStop += hold - this.heavyFor;
        this.heavyFor = hold;
      }
      return;
    }
    this[key] = now + (heavy ? .16 : .07);
    if (heavy) { this.heavyAt = now; this.heavyFor = hold; }
    this.hitStop = Math.max(this.hitStop, hold);
  }
  // The last strike of a chain, a slam or an ultimate connected: the one place its full weight is shown.
  punch(pos, tint, size, seconds = .07, shake = .14) {
    this.freeze(seconds, true);
    this.shake = Math.min(.8, this.shake + shake);
    this.vfx.ring(pos, tint, .3, size, .24);
    this.vfx.spark(vt(pos, 1.2), new ie("#ffe7a8"));
    this.vfx.halo?.(pos, tint, size * 1.25, .26);
    this.vfx.scar?.(pos, tint, size * .55);
  }
  fallEffect(e) {
    this.vfx.ring(e.pos, e.accent, 0.15, 1.25, 0.23);
    e.fall = e.vel.clone().setY(0).normalize();
  }
  soloAdventure(){
    return !this.party&&!this.authoritative&&!this.training&&!this.story&&!this.dawn&&!this.trial&&!this.tower;
  }
  earnTechnique(amount){
    if(this.party||this.authoritative||this.training||this.mode!=="playing")return;
    const job=this.discipline;
    if(this.account.mastery(job).rank>=balance.training.most)return;
    if(this.account.grantXP(job,amount))this.vfx.popup(vt(this.active().pos,amount===balance.training.large?2.8:1.9),"+"+amount+tr(" خبرة"));
    else if(this.account.blocked)this.notify(tr("تعذّر حفظ الخبرة"));
  }
  kill(e, source, hand = this.handOf(source)) {
    if (!e.alive) return;
    if(boons.rise(this,e))return;
    if(e.enraged){this.calmBoss(e);if(!this.enemies.some(u=>u.enraged&&u.alive))this.enrageT=0}
    if(e.prize){
      const q=this.trial.encounter,won=q.won;
      prize.resolve(this,e,xt,this.shoutBoss);
      if(q.won&&!won)this.cheerBoss(source, hand);
      return;
    }
    if(e.node){
      e.alive=false;e.dying=1.06;e.remove=true;this.vfx.burst(e.pos,e.accent,13,4);
      if(e.anchor&&--e.anchor.shields===0)strain(this,e.anchor,100);
      else if(!e.anchor){
        this.vfx.shockwave(e.pos,e.accent,3.4);
        for(const x of this.enemies)if(!x.node&&x.alive&&this.dist(x.pos,e.pos)<3.4)
          this.damage(x,balance.combat.energyCrystal,e.pos,3,.25,2,0,e.accent,null,true,false,source,undefined,hand);
      }
      return;
    }
    if (this.party && e.kind === "enemy" && e.team === "foe") {
      const scorer = this.party.players.find((p) => p.hero === source);
      if (scorer) scorer.kills++;
    }
    if (e.kind === "enemy" && e.enemyKind === "boss" && e.team === "foe") {
      // The run was already lost in this very frame. A bot's last blow must not win the round afterwards.
      if (this.party?.bots && this.mode === "defeat") return;
      drop(this,e,true,xt);
      this.recruitBoss(e);
      this.cheerBoss(source, hand);
      this.party?.milestone();
      return;
    }
    if (e.alive) {
      if (e.kind === "enemy" && e.team === "foe") {
        this.fallEffect(e);
        if (!this.training && this.combo >= 5 && this.combo % 5 === 0) {
          xt(0.16, 540, 920, "triangle", 0.08);
          this.vfx.popup(vt(e.pos, 1.7), "سلسلة " + this.combo);
        }
      }
      if (
        ((e.alive = !1),
        (e.hp = 0),
        (e.anim = "dead"),
        (e.animT = 0),
        (e.dying = 0),
        (e.swing = null),
        (e.hop = 0),
        this.cancelThreats(e.uid),
        this.vfx.burst(e.pos, e.accent, 14, 6),
        e.kind==="enemy" && this.combo>=3 && this.vfx.ring(e.pos,e.accent,.12,1.33,.24),
        this.vfx.spark(vt(e.pos, 1.15), new ie("#fff6d0")),
        this.vfx.burst(e.pos, new ie("#ffe7a8"), 8, 3.5),
        e.kind === "hero")
      ) {
        if (this.party) {
          // Settled at once, before any rescue or last stand: teammates the player may not control do not count.
          if (!this.party.hasControllableSurvivor()) this.party.surrender();
          else if (this.party.waits({ hero: e, index: this.party.players.findIndex((p) => p.hero === e) }))
            this.banner(e.name, tr("سقط بطلك"), this.returnCue(), 2.4);
          else this.banner(e.name, "سقط بطل", "اقترب للإنعاش", 1.2);
          return;
        }
        if (this.offerSoul(e)) return;
        this.defeatHero();
        return;
      }
      if (this.training) return;
      if (this.possessed && e === this.possessed) {
        ((e.driven = !1), (this.possessed = null), this.defeatHero());
        return;
      }
      if (e.team === "ally") {
        (this.banner("سقط", `${e.name}!`, "لن يعود", 1.15), Ye.hurt());
        return;
      }
      if(e.team==="foe"&&!e.escort&&!e.node)drop(this,e,false,xt);
      if(e.hunter){
        if(this.kills>=this.killGoal)this.beginBoss();
        return;
      }
      if (e.shiny || this.defeated % 12 === 11) this.award(1);
      boons.boonKill(this);
      if(this.trial?.perks.heal){const h=this.active();h.hp=Math.min(h.maxHp,h.hp+h.maxHp*balance.trials.perks.heal)}
      award(this,"kill");
      if((this.defeated+1)%5===0)this.earnTechnique(balance.training.small);
      ((this.defeated += 1),
        (this.kills += 1),
        e.enemyKind !== "boss" && this.maybeDropPotion(e.pos),
        this.phase === "hunt" && !(this.dawn&&(this.challenge||this.shard?.road)) && this.kills >= this.killGoal && this.beginBoss());
    }
  }
  returnCue(named = false) {
    const floor = this.trial?.power;
    return (named ? floor ? tr("بطلك يرجع بعد الطابق ") : tr("بطلك يرجع بعد الجولة ") : floor ? tr("يرجع بعد الطابق ") : tr("يرجع بعد الجولة ")) + returnRound(this.wave);
  }
  offerSoul(e) {
    const t = this.allies.filter((n) => n.alive);
    return this.soulUsed || this.possessed || t.length === 0
      ? !1
      : ((e.alive = !0),
        (e.hp = 1),
        (e.anim = "hit"),
        (e.iFrame = 1.2),
        (e.swing = null),
        (this.soulT = 5),
        (this.timeScale = 0.12),
        this.banner("", "اختر روحًا تكمل بها القتال", "", 5),
        Ye.hurt(),
        !0);
  }
  strongestSoul() {
    const e = this.allies.filter((t) => t.alive);
    return e.length
      ? e.reduce((t, n) => (n.hp > t.hp || (n.hp === t.hp && n.maxHp > t.maxHp) ? n : t))
      : null;
  }
  chooseSoul(e) {
    if (this.soulUsed || this.possessed) return;
    const n = (e ? this.allies.find((r) => r.alive && r.uid === e) : null) ?? this.strongestSoul();
    if (((this.soulT = 0), !n)) {
      this.defeatHero();
      return;
    }
    ((this.soulUsed = !0), (this.possessed = n), (n.driven = !0));
    // Borrow the matching weapon kit for this life only. Keep the saved hero unchanged.
    n.job=({axe:"heavy",staff:"mage",spear:"lancer"})[n.style]||"warrior";
    n.cdMax=classes[n.job].cd;
    n.cd=n.secondCd=n.joinLeft=n.hop=0;
    // The camera sits behind this body now, so a giant has to leave room to see the fight.
    n.scale=Math.min(1.36,n.scale);
    n.swing=null;n.anim="idle";n.animT=0;n.superArmor=false;
    n.vel.set(0,0,0);
    At(n);
    const i = this.active();
    ((i.alive = !1),
      (i.hp = 0),
      (i.anim = "dead"),
      (i.swing = null),
      i.vel.set(0, 0, 0),
      this.banner("روح الزعيم", n.name, this.trial?.power ? "أكمل هذا الطابق" : "أكمل هذه الجولة", 1.3));
  }
  // `reason` is a short sentence in the player's language. The end screen repeats it.
  defeatHero(reason = "") {
    this.defeatReason = reason;
    this.party?.letGo();
    this.endRage();
    record(this);
    const e = this.active();
    ((e.alive = !1),
      (e.hp = 0),
      (e.anim = "dead"),
      this.saveRecord(),
      (this.mode = "defeat"),
      (this.endDelay = 0.7),
      this.banner("سقوط", this.trial?.power ? "انتهت المحاولة" : "انتهت الجولة", reason, reason ? 2.6 : 1.2),
      Ye.lose());
    this.loseFloor();
  }
  // Two losses in a row on one floor bring a small gift for the weaker side.
  loseFloor() {
    this.helpNote = "";
    if (!this.trial?.power || this.authoritative) return;
    if (!this.account.gear(this.discipline, { type: "loss", wave: this.wave })) return;
    const gift = rounds.giftOf(this);
    if (gift) this.helpNote = gift.kind === "help" ? tr("هذا الطابق أسهل الآن حتى تفوز به") : gift.side === "sword" ? tr("هدية مساعدة: سيفك أقوى") : tr("هدية مساعدة: درعك أقوى");
  }
  // The fight is torn down while a spirit is borrowed or being chosen. No reward and no quarter of health.
  dropSoul() {
    if (this.possessed) this.possessed.driven = false;
    this.possessed = null;
    this.soulT = 0;
  }
  releaseSoul() {
    const e = this.possessed;
    if (!e) return !1;
    const t = e.pos.clone();
    ((e.driven = !1),
      (e.alive = !1),
      (this.possessed = null),
      (this.allies = this.allies.filter((i) => i !== e)),
      wr(e));
    // The recruit that was waiting for this guardian's colour takes it now.
    settleSlots(this.allies);
    const n = this.active();
    return (
      (n.alive = !0),
      (n.hp = Math.max(1, Math.round(n.maxHp * 0.25))),
      (n.anim = "idle"),
      (n.swing = null),
      (n.root.visible = !0),
      n.pos.copy(t),
      this.banner("عادت الروح", n.name, "ربع العافية", 1.4),
      !0
    );
  }
  soulCards() {
    return this.soulT <= 0
      ? []
      : this.allies
          .filter((e) => e.alive)
          .map((e) => ({
            uid: e.uid,
            name: e.name,
            hp: Math.max(0, e.hp),
            max: e.maxHp,
            accent: `#${e.accent.getHexString()}`,
          }));
  }
  paintEyes() {
    const e = this.eclipseOn && this.mode !== "title",
      t = (n, i) => {
        const r = partOf(n, "eye-glow");
        if (!r) return;
        r.visible = e && n.alive && n.kind !== "hero";
        const o = r.children[0];
        o && o.material.color.set(i);
      };
    // Guardians have eyes of their own, on the head. The loose pair would only drift beside it.
    for (const n of this.allies) {
      if (!shrouded(n)) { t(n, "#6dcaff"); continue; }
      const loose = partOf(n, "eye-glow");
      if (loose) loose.visible = false;
    }
    for (const n of this.enemies) t(n, n.team === "ally" ? "#6dcaff" : "#ff3b3b");
  }
  tryDamagePlayer(e, t, n) {
    const i = this.pilot();
    if (!(!i.alive || (this.mode !== "playing" && this.mode !== "wavebreak"))) {
      if (i.job === "samurai" && i.anim === "skill" && i.skillT < 0.32) {
        this.pressure(25);i.parried = true;
        i.iFrame = 0.34;
        Ye.perfect();
        return;
      }
      if (i.iFrame > 0) {
        !i.perfectUsed &&
          i.anim === "dodge" &&
          i.dodgeT <= 0.25 &&
          ((i.perfectUsed = !0), this.onPerfect(i.pos));
        return;
      }
      this.damage(i, e, n, t, 0.28, 0, 0, Er);
    }
  }
  award(count) {
    this.progress.points += count;
    this.earned += count;
    saveProgress(this.progress);
  }
  bounty(id){
    if(!this.training&&!this.party&&!this.authoritative){
      const before=this.account.state.gems;
      if(this.account.bounty(id)&&this.account.state.gems>before)this.feedback(this.active(),"+"+balance.daily.bountyGems+" :gem:",1130);
    }
  }
  // Only what the player did counts, never a bot or a friend.
  noteDeed(kind){
    const world=this.party?.game??this;
    if(!world.training&&!world.authoritative&&this.pilot()===world.pilot())world.fight[kind]++;
  }
  // The flags, skulls and stars of the battle that was just won. They are paid once.
  takeReward(){
    const reward=battleReward(this);
    if(reward)this.fight=freshFight();
    return reward;
  }
  showReward(reward){
    if(someTokens(reward))this.vfx.popup(vt(this.pilot().pos,2.6),["flags","skulls","stars"].filter(k=>reward[k]).map(k=>"+"+reward[k]+" :"+k+":").join("  "));
  }
  // For battles that keep nothing else. A refused save is said, and the tokens wait for the next one.
  payTokens(reward=this.takeReward()){
    if(!someTokens(reward)||this.training)return;
    const due=addTokens(this.tokenDebt,reward);
    if(this.account.earn(due)){this.tokenDebt=null;this.showReward(reward)}
    else{this.tokenDebt=due;this.notify(tr("تعذّر الحفظ. جوائزك تنتظر."))}
  }
  pressure(n){strain(this,this.enemies.find(x=>x.alive&&x.master!=null),n)}
  onPerfect(e) {
    this.pressure(28);this.bounty?.("dodge");this.noteDeed("dodges");
    this.ultCharge[0]=Math.min(100,this.ultCharge[0]+12);
    xt(.14,740,1320,"sine",.11);
    this.counterTime = 1.5;
    if (!this.training && !this.progress.secret && this.perfects >= 2) {
      this.progress.secret = true;
      this.award(3);
      this.banner("سرّ مكتشف", "رجع الزمن", "التفادي المثالي يعيد المهارة ويعزّز الضرر", 2);
    }
    if (rounds.talent(this)) {
      this.pilot().cd = 0;
      this.pilot().secondCd = 0;
      this.buffT = 2.5;
    }
    ((this.perfects += 1),
      (this.timeScale = 0.32),
      (this.slowT = 0.4),
      (this.flash = 1),
      this.vfx.popup(vt(e, 1.6), "تفادٍ مثالي · اضرب الآن!"),
      this.vfx.ring(e, new ie("#ffcb4d"), 0.2, 2.5, 0.4),
      Ye.perfect());
  }
  pace(e) {
    const t = this.frost.get(e.uid);
    if (t && t.freeze > 0) return 0;
    let n = (this.chill.get(e.uid) ?? 0) > 0 ? 0.32 : 1;
    return (
      t && t.t > 0 && (n *= 0.65),
      e.team !== "ally" &&
        e.enemyKind !== "boss" &&
        (this.party && !e.zone && !e.hunter && (n *= 1.07),
        !this.trial?.power && this.roundWave === "skirmish" && (n *= 1.14), this.roundMod === "swift" && (n *= 1.2)),
      e.speed * n * (e.haste>this.simClock?1.22:1)
    );
  }
  feedback(u,text,freq){
    this.vfx.popup(vt(u.pos,1.9),text);xt(.13,freq,110,"triangle",.09);
  }
  roleBadge(u){
    const [shape,color,w,h,z]={
      charger:["spike","#ff5831",3,3,.15],flanker:["wing","#ffe78c",.8,.33,.1],
      caller:["halo","#62ff94",1,1,0],caster:["gem","#d782ff",1.6,1.6,0],
      vanguard:["wing","#51e6ff",2.6,1.92,.67]
    }[u.role];
    const badge=new ne(Kt[shape],Mn(color,u.role==="vanguard"?.62:.94));
    badge.scale.set(w,h,1.4);Yt(u.root,badge,0,u.role==="vanguard"?.88:1.99,z,[0,0,u.role==="flanker"?.76:0]);
    u.blocks=0;return badge;
  }
  drawLink(from,to,color,height,duration,width=1){
    // vt() shares a scratch vector. Beams need two independent, moving endpoints.
    const ray=this.vfx.aimBeam(color,width),a=new R(),b=new R();
    const follow=()=>ray.update(a.copy(from).setY(height),b.copy(to).setY(height));
    follow();
    this.vfx.tether(ray,from,duration,follow);
  }
  link(from,to){
    this.drawLink(from,to,"#67ffb4",1,.55);
  }
  // The sound before a heavy boss attack. `cue` keeps the last one; one pattern may mark many places at once.
  bossCue(b,kind){
    const now=this.simClock;
    if(this.cue?.kind===kind&&now>=this.cue.at&&now-this.cue.at<.16)return;
    this.cue={kind,at:now};
    this.party?.noteCue(kind,b);
    playCue(kind,pitchOf(b),{ready:()=>!!nn&&!!Xn&&!Ti&&nn.state==="running",tone:xt,noise:en});
  }
  warnArea(u,p,r,dur,dmg){
    this.pushCircle(u,p,r,dur,this.threat(dmg,u),3);
    u.enemyKind==="boss"?this.bossCue(u,"area"):Ye.telegraph();
  }
  warnLine(u,p,to,width,dur,dmg){
    const dir=to.clone().sub(p).setY(0),length=Math.max(.1,dir.length());
    // Aimed at its own feet, the strike goes where the attacker is looking.
    if(dir.lengthSq()<1e-8)dir.set(Math.sin(u.yaw||0),0,Math.cos(u.yaw||0));
    dir.normalize();
    this.telegraphs.push(telegraph({kind:"line",dur,pos:p,dir,width,length,
      dmg:dmg?this.threat(dmg,u):0,knock:3,owner:u.uid,visual:this.vfx.lineTelegraph(p,dir,length,width,0)}));
    u.enemyKind==="boss"?this.bossCue(u,"line"):Ye.telegraph();
  }
  updateEnemies(e) {
    for (const [t, n] of this.chill) n <= e ? this.chill.delete(t) : this.chill.set(t, n - e);
    for (const t of this.enemies) {
      if (!t.alive) {
        ((t.dying += e), (t.anim = "dead"), (t.animT += e), t.dying > 1.05 && (t.remove = !0));
        continue;
      }
      if ((t.flash > 0 && (t.flash = Math.max(0, t.flash - e * 4.5)), t.enemyKind === "boss")) {
        (this.tickEnrage(t), this.updateBoss(t, e), (t.pos.x += t.vel.x * e), (t.pos.z += t.vel.z * e));
        continue;
      }
      if(t.node){
        t.vel.set(0,0,0);
        if(t.anchor&&!(t.nextLink>this.simClock)){this.link(t.pos,t.anchor.pos);t.nextLink=this.simClock+.54}
        continue
      }
      if(t.hunter)t.secondsLeft=Math.max(0,Math.ceil(t.escape-this.simClock));
      if(t.hunter&&this.simClock>=t.escape){rounds.flee(this,t,e);continue}
      if(t.badge)t.badge.visible=!(t.openUntil>this.simClock);
      if(t.boundUntil>this.simClock||this.frost.get(t.uid)?.freeze>0){
        t.vel.set(0,0,0);t.anim="hit";t.stagger=Math.max(0,t.stagger-e);
        continue;
      }
      if (t.stagger > 0) {
        ((t.stagger -= e),
          (t.anim = "hit"),
          (t.animT += e),
          (t.vel.x *= Math.exp(-5 * e)),
          (t.vel.z *= Math.exp(-5 * e)),
          (t.pos.x += t.vel.x * e),
          (t.pos.z += t.vel.z * e));
        continue;
      }
      if (this.training && (!this.livePractice||this.inspecting)) {
        t.anim = "idle";
        t.vel.set(0, 0, 0);
        t.pos.lerp(t.home, 1 - Math.exp(-e * 1.6));
        continue;
      }
      if(t.hunter){rounds.flee(this,t,e);continue}
      t.aiT += t.role?e:e*this.attackRate(t);
      if(t.ai==="rush"){charge(this,t,e);continue}
      const n = this.pickTarget(t),
        i = this.dist(t.pos, n.pos);
      if (
        ((t.yaw = Yi(
          t.yaw,
          Math.atan2(n.pos.x - t.pos.x, n.pos.z - t.pos.z),
          e,
          t.enemyKind === "brute" ? 4 : 8,
        )),
        t.ai === "windup")
      )
        this.tickWindup(t, e, n);
      else if (t.ai === "recover") {
        ((t.anim = "idle"), (t.vel.x *= Math.exp(-7 * e)), (t.vel.z *= Math.exp(-7 * e)));
        const r = t.enemyKind === "brute" ? 1.05 : t.enemyKind === "caster" ? 0.85 : 0.5;
        t.aiT > r && ((t.ai = "chase"), (t.aiT = 0));
      } else this.tickChase(t, e, n, i);
      t.ai === "windup" && t.attack!=="cast" && t.enemyKind === "swarmer" && t.aiT > 0.28
        ? ((t.pos.x = yn(t.pos.x, t.to.x, e, 14)), (t.pos.z = yn(t.pos.z, t.to.z, e, 14)))
        : ((t.pos.x += t.vel.x * e), (t.pos.z += t.vel.z * e));
    }
  }
  tickChase(e, t, n, i) {
    if (steer(this, e, n, t)) return;
    if(e.role)return tactics(this,e,n,i,t);
    const r = e.enemyKind;
    if (r === "caster") {
      if ((this.forward(e.yaw, Ee), i < 4.3))
        ((e.vel.x = -Ee.x * this.pace(e)),
          (e.vel.z = -Ee.z * this.pace(e)),
          (e.anim = "run"),
          (e.walk += t * 5));
      else if (i > 8.6)
        ((e.vel.x = Ee.x * this.pace(e)),
          (e.vel.z = Ee.z * this.pace(e)),
          (e.anim = "run"),
          (e.walk += t * 5));
      else {
        const a = Math.sin(this.simClock * 1.4 + e.phase);
        ((e.vel.x = Ee.z * this.pace(e) * 0.75 * a),
          (e.vel.z = -Ee.x * this.pace(e) * 0.75 * a),
          (e.anim = "idle"));
      }
      e.aiT > 0.55 && i < 11 && i > 3.2 && this.beginCast(e, n);
      return;
    }
    const o = r === "brute" ? 2.35 : 1.4;
    if (i > o) {
      this.forward(e.yaw, Ee);
      const a = this.pace(e);
      ((e.vel.x = Ee.x * a), (e.vel.z = Ee.z * a), (e.anim = "run"), (e.walk += t * a * 2.2));
    } else ((e.vel.x *= Math.exp(-8 * t)), (e.vel.z *= Math.exp(-8 * t)), (e.anim = "idle"));
    e.aiT > 0.28 && i < o + 0.35 && (r === "brute" ? this.beginBrute(e, n) : this.beginSwarmer(e));
  }
  beginSwarmer(e) {
    ((e.ai = "windup"),
      (e.aiT = 0),
      (e.attack = "swipe"),
      this.forward(e.yaw, Ee),
      e.to.set(e.pos.x + Ee.x * 1.15, 0, e.pos.z + Ee.z * 1.15),
      this.pushCircle(e, e.to, 1.2, 0.42, this.threat(balance.attacks.swarmer,e), 3.2),
      Ye.telegraph());
  }
  beginBrute(e, t) {
    ((e.ai = "windup"), (e.aiT = 0), (e.attack = "slam"));
    const n = t.pos.clone();
    (this.clampPos(n, 0.2),
      e.to.copy(n),
      this.pushCircle(e, n, 2.55, 0.78, this.threat(balance.attacks.brute,e), 5.5),
      Ye.telegraph(),
      this.vfx.warn(e.pos));
  }
  beginCast(e, t) {
    ((e.ai = "windup"),
      (e.aiT = 0),
      (e.attack = "cast"),
      e.aim?.dispose(),
      (e.aim = this.vfx.aimBeam()),
      e.to.copy(t.pos),
      Ye.telegraph());
  }
  tickWindup(e, t, n) {
    ((e.anim = e.enemyKind === "brute" ? "heavy" : "attack"),
      (e.animT = e.aiT),
      (e.vel.x *= Math.exp(-8 * t)),
      (e.vel.z *= Math.exp(-8 * t)));
    if(e.role&&e.attack==="cast"){if(e.aiT>=.75){e.ai="recover";e.aiT=0}return}
    const i = e.enemyKind === "brute" ? 0.78 : e.enemyKind === "caster" ? 0.5 : 0.42;
    if (
      (e.enemyKind === "caster" &&
        e.aim &&
        (Zc.set(e.pos.x, 1.2, e.pos.z),
        Jc.set(n.pos.x, 0.85, n.pos.z),
        e.aim.update(Zc, Jc),
        e.to.copy(n.pos)),
      !(e.aiT < i))
    ) {
      if (e.enemyKind === "caster") {
        const r = vt(e.pos, 1.15),
          o = new R(e.to.x - e.pos.x, 0, e.to.z - e.pos.z);
        (o.lengthSq() < 0.01 && o.set(1, 0, 0),
          this.launch(r, o.normalize(), this.threat(balance.attacks.caster,e), e.uid),
          e.aim?.dispose(),
          (e.aim = null),
          Ye.shoot());
      }
      ((e.ai = "recover"), (e.aiT = 0));
    }
  }
  emblem(b,id){
    if(masterLook(b,id))return;
    const jewel=(shape,x,y,z,w,h,angle=0,color=b.hue)=>{
      const part=new ne(Kt[shape],Bo(color,color));
      part.scale.set(w,h,1.15);
      Yt(b.root,part,x,y,z,[0,0,angle]);
    };
    if(id===0){
      jewel("ring",0,1.55,-.42,.84,.84);
      for(let i=-2;i<=2;i++)jewel("crown",i*.16,2.04-Math.abs(i)*.044,0,1.05,1.6-.3*Math.abs(i),-i*.31);
    }else if(id===1){
      for(const side of [-1,1]){
        jewel("wing",side*.43,1.24,-.28,.62,1.2,-side*.47,"#57209b");
        jewel("spike",side*.56,1.39,-.3,.8,4.6,-side*.63);
      }
    }else if(id===2){
      for(let i=-2;i<=2;i++)jewel("gem",i*.38,1.97-Math.abs(i)*.28,-.45,1.12,3.4,-i*.43,masterTone(2));
    }else{
      jewel("ring",0,1.39,-.48,1,1);
      for(let i=-3;i<=3;i++){
        const a=i*.58;
        jewel("spike",.84*Math.sin(a),1.39+.84*Math.cos(a),-.48,1.48,i%2?1.35:2.2,-a,i%2?b.hue:"#ffb133");
      }
    }
  }
  placeStone(pos){
    this.clampPos(pos,.82);if(!this.stones)this.stones=[];
    const m=pos.mesh=new ne(Kt.box,Bo(0x655471,0x17152c));m.scale.set(5.3,13,4.4);
    Yt(this.scene,m,pos.x,1,pos.z);this.stones.push(pos);
  }
  forgeGlow(h){
    const {peak,cleared}=this.account.state;
    const level=h.forgeLevel=cleared>=4||peak>=15?3:cleared>=2||peak>=5?2:1;
    if(!h.customTrail && colors[this.account.state.tint])h.trail=new ie(colors[this.account.state.tint]);
    const glow=h.trail??h.accent;
    for(const hand of ["handslotr","handslotl"]){
      const grip=weaponSeat(h,hand);
      if(!grip)continue;
      for(let k=0;k<level;k++){
        const m=new ne(Kt.shard,Mn(glow,.85));m.material.userData.forged=true;
        m.scale.setScalar(.46+level*.15);Yt(grip,m,0,.18+.137*k,.085);
      }
    }
    this.sparkReady=this.simClock+15;
    if(!this.spark){
      this.spark=new Qe();this.scene.add(this.spark);
      const mat=Mn("#ffe569",.92);
      Yt(this.spark,new ne(Kt.gem,mat),0,0,0);
      for(const d of [-1,1]){
        const wing=new ne(Kt.wing,mat);wing.scale.set(.57,.18,.7);Yt(this.spark,wing,.18*d,.064,0,[0,0,d*.56]);
      }
    }
    this.spark.visible=false;
  }
  companion(h){
    const s=this.spark;if(!s)return;
    s.visible=preferences.spirit&&h.alive&&!this.training&&!this.party&&!this.viewFirst;
    if(!s.visible)return;
    const time=this.simClock;
    s.position.copy(h.pos);s.position.x+=.78;s.position.y=1.65+.15*Math.sin(time*4)+groundHeight(this.scene,h.pos.x);
    s.rotation.y=time*1.8;
    s.scale.setScalar(.56+.19*h.forgeLevel);
    s.children[1].visible=s.children[2].visible=h.forgeLevel>1;
    if(this.sparkReady>time)return;
    const b=this.enemies.find(f=>f.alive&&f.enemyKind==="boss");
    const shot=this.projectiles.find(p=>!p.friendly&&!p.kind&&p.life>0&&this.dist(p.pos,h.pos)<3);
    if(shot)shot.life=0;
    else if(b)b.weakUntil=time+2.4;
    else return;
    this.sparkReady=time+15;
    this.link(s.position,shot?.pos??b.pos);this.feedback(h,shot?"شرارة · صدّ":"شرارة · ضعف",960);
  }
  clearStones(){
    for(const p of this.stones||[]){p.mesh.removeFromParent();p.mesh.material.dispose()}
    this.stones=[];
  }
  stringBeam(p,q){
    this.vfx.relay?.("chord",[p.x,p.z],[q.x,q.z]);
    this.drawLink(p,q,"#ff689e",1.2,.49,1.7);
  }
  beam(p,q){
    this.vfx.relay?.("beam",[p.x,p.z],[q.x,q.z]);
    this.drawLink(p,q,"#57faff",.7,.1);
  }
  crystal(pos,owner){
    const c=this.spawnEnemy("swarmer",pos.x,pos.z);
    c.node=true;c.anchor=owner;c.rig.visible=false;c.speed=0;c.hp=c.maxHp=owner?29:14;
    const m=new ne(Kt.gem,Bo(owner?0x42faff:0xffbb31,owner?0x10cfff:0xff6d11));
    m.scale.set(4,7,4);Yt(c.root,m,0,1,0);
    c.name=owner?"بلورة الدرع":"بلورة طاقة";return c;
  }
  updateBoss(e, t) {
    if(e.boundUntil>this.simClock||this.frost.get(e.uid)?.freeze>0){
      // An intentional freeze interrupts the whole pattern, never just its visible tell.
      if(e.sequence||e.ai==="windup"){
        e.sequence=null;e.buried=false;e.rig.visible=true;
        this.cancelThreats(e.uid);e.recoverFor=.25;
      }
      e.vel.set(0,0,0);e.anim="hit";return;
    }
    if(e.master!=null&&conduct(this,e,t))return;
    if (e.elite && e.ai !== "intro" && (e.pulse -= t * tempo(e)) <= 0) {
      e.pulse = (e.elite === 2 ? 5.6 : 7.2) - (e.evolved ? 1.4 : 0);
      const target = this.pickTarget(e);
      const count = e.elite + (e.evolved ? 1 : 0);
      for (let k = 0; k < count; k++) {
        const pos = target.pos.clone();
        pos.x += k === 0 ? 0 : k === 1 ? 2.7 : -2.7;
        this.pushCircle(e, pos, 1.78, (1.28 + k * 0.22) / tempo(e), this.threat(balance.attacks.tower, e), 3);
      }
      this.vfx.popup(vt(e.pos, 2), "صدع البرج");
    }
    if (!e.spire && e.originRealm==="cosmic" && e.evolved && !e.eclipseFinal && e.hp<=e.maxHp*.24) {
      e.eclipseFinal=true;
      e.title="خسوف المدار";
      this.banner("✦",e.title,"ابتعد عن مدارات النجوم",1.5);
      const center=this.pickTarget(e).pos;
      for(let j=0;j<4;j++){
        const zone=center.clone();
        if(j){zone.x+=Math.cos(j*2.094)*4;zone.z+=Math.sin(j*2.094)*4;}
        if(this.layout?.contains(zone,1))this.pushCircle(e,zone,1.35,(1.7+j*.23)/tempo(e),this.threat(balance.attacks.cosmic,e),2);
      }
    }
    // Finish a telegraphed spire pattern before the phase burst.
    if (!e.evolved && e.hp <= e.maxHp * 0.5 &&
        (!e.spire || (e.moves && e.ai!=="windup" && !this.telegraphs.some(zone=>zone?.owner===e.uid&&!zone.done)))) {
      e.evolved = true;
      e.title = e.master==null?"الصورة المحرّرة":tr("التحوّل · ")+e.title;
      e.scale *= 1.12;
      e.poise = 4;
      this.cancelThreats(e.uid);
      evolveLook(e);
      this.vfx.shockwave(e.pos, e.accent, 4);
      this.banner("تحوّل الزعيم", e.name, "احذر دائرة الانفجار", 1.25);
      this.pushCircle(e, e.pos, 4, 1.16, this.threat(balance.attacks.change, e), 6);
      if(e.spire){e.ai="recover";e.aiT=0;e.vel.set(0,0,0)}
      e.recoverFor=1.4;
      if(e.master!=null)metamorph(this,e);
      Ye.roar();
    }
    const n = this.pickTarget(e);
    if (e.stagger > 0) {
      ((e.stagger -= t),
        (e.anim = "hit"),
        (e.animT += t),
        (e.hop = 0),
        (e.vel.x *= Math.exp(-4 * t)),
        (e.vel.z *= Math.exp(-4 * t)));
      return;
    }
    if (
      ((e.aiT += t * (e.ai==="windup"?1:this.attackRate(e))),
      e.ai !== "windup" &&
        (e.yaw = Yi(e.yaw, Math.atan2(n.pos.x - e.pos.x, n.pos.z - e.pos.z), t, 5)),
      e.ai === "intro")
    ) {
      (this.forward(e.yaw, Ee),
        (e.vel.x = Ee.x * this.pace(e) * 0.85),
        (e.vel.z = Ee.z * this.pace(e) * 0.85),
        (e.anim = "run"),
        (e.walk += t * 5),
        e.aiT > (e.spire?.intro??(this.trial ? .88 : 1.2)) && (e.spire?this.startBossAttack(e,n):this.trial?script(this,e,n):((e.ai = "recover"), (e.aiT = 0), (e.attack = ""))));
      return;
    }
    if (e.ai === "windup") {
      this.tickBossWindup(e, t);
      return;
    }
    if (e.ai === "recover") {
      if(e.master!=null&&e.aiT>.18&&this.dist(e.pos,n.pos)<5)this.circleTarget(e,this.pace(e)*.7,t);
      else ((e.anim = "idle"), (e.vel.x *= Math.exp(-6 * t)), (e.vel.z *= Math.exp(-6 * t)));
      e.aiT > (e.recoverFor ?? .65) && ((e.ai = "chase"), (e.aiT = 0));
      return;
    }
    if (steer(this, e, n, t)) return;
    const i = this.dist(e.pos, n.pos),
      r = this.pace(e) * (e.evolved ? 1.14 : 1);
    i > 3.4
      ? (this.forward(e.yaw, Ee),
        (e.vel.x = Ee.x * r),
        (e.vel.z = Ee.z * r),
        (e.anim = "run"),
        (e.walk += t * r * 1.8))
      : this.circleTarget(e,r,t);
    const o = Math.max(0.52, 1 - (this.wave - 1) * 0.08);
    if(e.aiT>.38*o&&i<10){
      if(e.master!=null&&(!e.spire||!e.moves||e.moves%3!==0))script(this,e,n);
      else this.startBossAttack(e,n);
    }
  }
  // Once per fight, at the last 15% of its life, a boss turns red, hits 22% harder and acts 12% faster.
  tickEnrage(e) {
    if (e.raged || this.mode !== "playing" || !e.alive || e.team === "ally" || !(e.hp > 0) || e.hp > e.maxHp * enrageAt) return;
    // `raged` stays for the whole fight, so rage that was calmed never starts a second time.
    e.enraged = e.raged = true;
    e.enrageDamageMult = enrageHit;
    this.showEnrage(e);
  }
  // Show only: a joined screen calls it too.
  showEnrage(e) {
    this.enrageT = 1.7;
    this.shake = Math.min(0.5, this.shake + 0.18);
    this.vfx.ring(e.pos, rageRed, 0.4, 4.2, 0.5);
    this.vfx.ring(e.pos, rageRed, 0.3, 2.6, 0.36);
    this.vfx.halo?.(e.pos, rageRed, 4.2, 0.5);
    this.bossCue(e, "rage");
  }
  calmBoss(e) {
    e.enraged = false;
    e.enrageDamageMult = 1;
  }
  // Every rage in the arena ends here: the damage, the red edge and the words on the screen.
  endRage() {
    for (const e of this.enemies) if (e.enraged) this.calmBoss(e);
    this.enrageT = 0;
  }
  circleTarget(b,speed,dt){
    const sign=(b.moves||0)%2?1:-1;
    b.vel.set(Math.cos(b.yaw),0,-Math.sin(b.yaw)).multiplyScalar(speed*.61*sign);
    b.anim="run";b.walk+=dt*speed*1.24;
  }
  startBossAttack(e, t) {
    const serial=(e.moves||0)+1;
    const random=$r(this.stageSeed ^ Math.imul(this.wave,0x45d9f3b) ^ Math.imul(serial,0x347));
    const n=chooseMove(e,t,this.dist(e.pos,t.pos),random());
    e.penultimate=e.lastMove;
    e.lastMove=n;
    e.moves=serial;
    this.bossPattern++;
    e.ai="windup";e.aiT=0;
    // These timers are locked to the telegraphs, even when another zone persists.
    const i=1.07+.18*random()+(e.evolved?0:.09)-.003*Math.min(30,this.wave);
    e.recoverFor=e.spire ? .34+random()*.16+(e.evolved?0:.12):.48+random()*.26+(e.evolved?0:.14);
    e.yaw=Math.atan2(t.pos.x-e.pos.x,t.pos.z-e.pos.z);
    this.forward(e.yaw,Ee);
    e.wind=[.84,.91,1.14,1,1.06][n]*i;
    if(e.spire)e.wind=Math.max(.86,e.wind*e.spire.windScale);
    e.wind/=tempo(e);
    e.vel.set(0,0,0);
    if(n===4){
      e.attack="seals";
      const pattern=seals(e.spire,e.yaw);
      for(const area of pattern){
        const mark=t.pos.clone();
        mark.x+=area.x;mark.z+=area.z;
        if(!this.layout||this.layout.contains(mark,0))
          this.pushCircle(e,mark,area.radius,e.wind+area.delay/tempo(e),this.threat(balance.attacks.seal,e),3);
      }
      e.recoverFor+=Math.max(.35,...pattern.map(area=>area.delay));
    }else if(n===3){
      e.attack="cast";
      e.to.copy(t.pos);
      this.vfx.ring(e.pos,e.accent,.2,1.55,e.wind);
      const spread=e.evolved?2:1,beams=[];
      for(let k=-spread;k<=spread;k++){
        const ray=this.vfx.aimBeam(),angle=e.yaw+k*.3;
        ray.update(vt(e.pos,1.35),new R(e.pos.x+12*Math.sin(angle),1.35,e.pos.z+12*Math.cos(angle)));
        beams.push(ray);
      }
      e.aim={dispose(){for(const ray of beams)ray.dispose()}};
    }else if(n===0){
      e.attack = "cleave";
      const r = Ee.clone(),
        o = 6.4,
        a = 3.3,
        l = 2.2;
      this.telegraphs.push(telegraph({
        kind: "line",
        t: 0,
        dur: e.wind,
        pos: e.pos.clone(),
        dir: r,
        radius: l,
        length: o,
        width: a,
        dmg: this.threat(balance.attacks.cleave, e),
        knock: 6.2,
        owner: e.uid,
        resolved: !1,
        done: !1,
        hit: !1,
        band: 0,
        visual: this.vfx.lineTelegraph(e.pos, r, o, a, l),
      }));
    } else if (n === 1) {
      e.attack = "leap";
      const r = t.pos.clone();
      ((r.x += t.vel.x * 0.25),
        (r.z += t.vel.z * 0.25),
        this.clampPos(r, 1.1),
        e.from.copy(e.pos),
        e.to.copy(r),
        this.telegraphs.push(telegraph({
          kind: "circle",
          t: 0,
          dur: e.wind,
          pos: r.clone(),
          dir: Ee.clone(),
          radius: 3.2,
          length: 0,
          width: 0,
          dmg: this.threat(balance.attacks.leap, e),
          knock: 7,
          owner: e.uid,
          resolved: !1,
          done: !1,
          hit: !1,
          band: 0,
          visual: this.vfx.circleTelegraph(r, 3.2),
        })));
    } else
      ((e.attack = "ring"),
        this.telegraphs.push(telegraph({
          kind: "ring",
          t: 0,
          dur: e.wind,
          pos: e.pos.clone(),
          dir: Ee.clone(),
          radius: 7.5 * reachSpread,
          length: 0,
          width: 0,
          dmg: this.threat(balance.attacks.wave, e),
          knock: 4.5,
          owner: e.uid,
          resolved: !1,
          done: !1,
          hit: !1,
          band: 0,
          delay:.55,
          visual: this.vfx.ringTelegraph(e.pos, 7.5 * reachSpread),
        })));
    (this.bossCue(e, e.attack), this.vfx.warn(vt(e.pos, 2.4)));
  }
  tickBossWindup(e, t) {
    const i = e.wind ?? .85,
      r = Math.min(1, e.aiT / i);
    e.drawCharge=r;
    if (e.attack === "leap") {
      const o = Nx(r);
      ((e.pos.x = e.from.x + (e.to.x - e.from.x) * o),
        (e.pos.z = e.from.z + (e.to.z - e.from.z) * o),
        (e.hop = Math.sin(r * Math.PI) * 2.55),
        e.vel.set(0, 0, 0),
        (e.anim = "heavy"),
        (e.animT = r * 0.62));
    } else
      e.attack === "cleave"
        ? ((e.anim = "heavy"),
          (e.animT = r * 0.58),
          (e.vel.x *= Math.exp(-8 * t)),
          (e.vel.z *= Math.exp(-8 * t)))
        : ((e.anim = "idle"), (e.vel.x *= Math.exp(-8 * t)), (e.vel.z *= Math.exp(-8 * t)));
    if (!(e.aiT < i)) {
      if (e.attack === "cast") {
        e.aim?.dispose();e.aim=null;
        const o = this.threat(balance.attacks.shot, e);
        const spread = e.evolved ? 2 : 1;
        for (let a = -spread; a <= spread; a++) {
          const l = new R(Math.sin(e.yaw + a * 0.3), 0, Math.cos(e.yaw + a * 0.3));
          this.launch(vt(e.pos, 1.35), l, o, e.uid);
        }
        Ye.shoot();
      }
      ((e.hop = 0), (e.ai = "recover"), (e.aiT = 0), (e.attack = ""));
    }
  }
  pushCircle(e, t, n, i, r, o) {
    this.telegraphs.push(telegraph({
      kind: "circle",
      t: 0,
      dur: i,
      pos: t.clone(),
      dir: new R(0, 0, 1),
      radius: n,
      length: 0,
      width: 0,
      dmg: r,
      knock: o,
      owner: e.uid,
      resolved: !1,
      done: !1,
      hit: !1,
      band: 0,
      visual: this.vfx.circleTelegraph(t, n, e.uid),
    }));
  }
  paintWarning(t){
    t.heavy??=t.dmg>0&&this.enemies.some(unit=>unit.uid===t.owner&&unit.enemyKind==="boss");
    t.visual.set(Math.min(1,t.t/Math.max(.05,t.dur)),t.heavy);
  }
  updateTelegraphs(e) {
    for (const t of sweepWarnings(this.telegraphs))
      if (!t.done)
        if (t.delay>0) {t.visual.prepare?.(1-t.delay/.55);t.delay-=e;}
        else if (((t.t += e), this.paintWarning(t), t.kind === "ring")) {
          const i = ringFront(t.t / t.dur, t.radius);
          // Each team member crosses the wave independently. A dodge also consumes that crossing.
          const crossed = t.crossed ??= new Set();
          // A wave without any damage is only a picture: it never staggers anyone.
          if (t.dmg > 0) for (const r of this.friendlies()) {
            if (crossed.has(r) || Math.abs(this.dist(r.pos, t.pos) - i) >= ringReach) continue;
            crossed.add(r);
            this.hurtFriend(r, t.dmg, t.knock, t.pos);
          }
          t.t >= t.dur && (t.done = !0);
        } else t.t >= t.dur && ((t.done = !0), this.resolveSnap(t));
    this.telegraphs = this.telegraphs.filter((t) => (!telegraph(t) || t.done ? (clearWarning(t), !1) : !0));
  }
  resolveSnap(e) {
    if (e.kind === "circle")
      (this.vfx.shockwave(e.pos, Er, e.radius),
        (this.shake = Math.min(0.85, this.shake + 0.12)),
        Ye.skill("slam"));
    else if (e.kind === "line") {
      const t = Math.atan2(e.dir.x, e.dir.z);
      (this.vfx.slash(e.pos, t, Er, 2.1, Math.min(3.5, e.length * 0.55), 2),
        (this.shake = Math.min(0.8, this.shake + 0.1)));
    }
    if (!(e.dmg <= 0 || e.hit))
      for (const t of this.friendlies()) {
        let n = !1;
        if (e.kind === "circle") n = this.dist(t.pos, e.pos) <= e.radius + t.radius * 0.42;
        else if (e.kind === "line" && ((n = this.playerInLine(e, t)), !n && e.radius > 0)) {
          const i = e.pos.x + e.dir.x * e.length,
            r = e.pos.z + e.dir.z * e.length;
          n = Math.hypot(t.pos.x - i, t.pos.z - r) <= e.radius + t.radius * 0.3;
        }
        n && this.hurtFriend(t, e.dmg, e.knock, e.pos);
      }
  }
  playerInLine(e, t) {
    const n = t.pos.x - e.pos.x,
      i = t.pos.z - e.pos.z,
      r = n * e.dir.x + i * e.dir.z;
    return r < -0.35 || r > e.length + 0.35
      ? !1
      : Math.abs(n * -e.dir.z + i * e.dir.x) < e.width * 0.5 + t.radius * 0.5;
  }
  launch(e, t, n, i) {
    // A guardian's bolt carries its bond colour from the orb to the trail and the hit.
    const ally = this.allies.find((unit) => unit.uid === i), tint = ally ? this.bondTone(ally).clone() : null;
    const r = this.vfx.makeOrb(tint ?? new ie("#d6ff6a"));
    (r.position.copy(e),
      this.scene.add(r),
      this.projectiles.push({
        pos: e.clone(),
        vel: t.clone().setY(0).normalize().multiplyScalar(8.2),
        radius: 0.42,
        dmg: n,
        life: 2.5,
        mesh: r,
        owner: i,
        friendly: !!ally,
        bond: shrouded(ally) ? ally.shadowSlot : null,
        tint,
      }));
  }
  interceptBolt(h,bolt){
    if(h.job==="lancer"&&h.anim==="attack"&&h.swing?.kind==="light"&&
       h.swing.t<=h.swing.wind+.07&&this.simClock>=(h.deflectReady??0)&&
       bolt.vel.x*Math.sin(h.yaw)+bolt.vel.z*Math.cos(h.yaw)<0){
      h.deflectReady=this.simClock+1.25;
      this.vfx.spark(bolt.pos,this.attackTone(h));
      this.vfx.ring(h.pos,this.attackTone(h),.6,1.48,.16);
      return;
    }
    const dmg=h.job==="heavy"?Math.max(1,Math.round(bolt.dmg*.75)):bolt.dmg;
    this.hurtFriend(h,dmg,3.4,bolt.pos);
  }
  updateProjectiles(e) {
    const t = [],
      n = new ie("#dfffa8");
    for (const i of this.projectiles) {
      if (i.life <= 0) {
        this.dropOrb(i);
        continue;
      }
      if (i.kind) {
        const dt = Math.min(e, i.life);
        // Swept circle vs. hitbox: even at 10 FPS a fast star cannot skip a nearby foe.
        let first = null,
          earliest = dt;
        const speed2 = i.vel.lengthSq();
        for (const foe of this.enemies) {
          if (!foe.alive || foe.team === "ally"||foe.shields>0||foe.buried||i.struck?.includes(foe.uid)) continue;
          const dx = foe.pos.x - i.pos.x,
            dz = foe.pos.z - i.pos.z,
            r = i.radius + foe.radius * 0.75;
          const projection = dx * i.vel.x + dz * i.vel.z;
          const distance = dx * dx + dz * dz - r * r;
          const discriminant = projection * projection - speed2 * distance;
          if (discriminant < 0 || (distance > 0 && projection < 0)) continue;
          const hit = Math.max(0, (projection - Math.sqrt(discriminant)) / speed2);
          if (hit <= earliest) {
            earliest = hit;
            first = foe;
          }
        }
        i.pos.addScaledVector(i.vel, earliest);
        i.life -= dt;
        i.mesh.position.copy(i.pos);
        i.mesh.position.y += groundHeight(this.scene, i.pos.x);
        if(i.kind==="arrow"||i.kind==="pulse"||i.kind==="seed")i.mesh.rotation.y=Math.atan2(i.vel.x,i.vel.z);
        else i.mesh.rotation.y += e * (i.kind === "star" ? 25 : 8);
        i.mesh.rotation.x = i.kind==="crystal"?i.mesh.rotation.x+dt*8:(i.kind==="arrow"||i.kind==="pulse"||i.kind==="seed")?0:i.kind === "star" ? 0.35 : e * 6;
        i.weapon ? this.vfx.wake?.(i, dt) : this.vfx.spark(i.pos, i.accent);
        if(i.kind==="shell" && (first||i.life<=0||Math.hypot(i.pos.x,i.pos.z)>this.arenaRadius()+.4)){
          const owner=this.remoteFighters?.find(p=>p.hero.uid===i.owner)?.controller??this;
          this.vfx.shockwave(i.pos,i.accent,2.45);
          this.vfx.burst(i.pos,i.accent,12,5);
          xt(.23,145,38,"sine",.12);
          for(const foe of [...this.enemies]){
            if(!foe.alive||foe.team==="ally")continue;
            const d=this.dist(foe.pos,i.pos);
            if(foe!==first && d>2.45+foe.radius*.5)continue;
            owner.strikeWeapon=foe===first?i.weapon:null;
            owner.damage(foe,foe===first?i.dmg:Math.round(i.dmg*.6),i.pos,i.knock,.17,i.power,0,i.accent,null,true,true,owner.active(),i.technique,i.hand);
          }
          owner.strikeWeapon=null;
        }else if (first) {
          const attacker =
            this.remoteFighters?.find((player) => player.hero.uid === i.owner)?.controller ?? this;
          const shooter=attacker.active();
          if(shooter.job==="wameed"&&i.kind==="pulse"){
            if(this.dist(i.origin,first.pos)>=4){
              const prev=shooter.focusShots;
              shooter.focusShots=Math.min(3,(shooter.focusShots||0)+1);
              if(prev<3){
                this.vfx.ring(shooter.pos,i.accent,.15,shooter.focusShots*.6,.24);
                xt(.2,500+prev*200,920+prev*200,"sine",.07);
                if(prev===2)this.vfx.popup(vt(shooter.pos,2.7),tr("الشعاع جاهز!"));
              }
            }else i.dmg=Math.round(i.dmg*.65);
          }
          if(i.kind==="seed"&&first.boundUntil>this.simClock)i.dmg=Math.round(i.dmg*1.25);
          const linked=i.kind==="note"&&shooter.job==="watar"?resonate(attacker,shooter,first,i):null;
          const before=first.hp,landed=attacker.landed||0;
          attacker.strikeWeapon=i.weapon;
          attacker.damage(first, i.dmg, i.pos, i.knock, 0.14, i.power, 0, i.accent, null, true, true,shooter,i.technique,i.hand);
          attacker.strikeWeapon=null;
          if(i.blow&&!i.blow.spent&&(attacker.landed||0)>landed){i.blow.spent=true;attacker.punch(first.pos,i.accent,1.7,.055,.1)}
          if(linked&&first.hp<before)echoNote(attacker,shooter,first,before-first.hp,linked,i.hand);
          if(i.kind==="crystal" && first.alive && first.team!=="ally"){
            const frost=this.frost.get(first.uid)??{t:0,freeze:0,stacks:0};
            if(!(frost.lock>0)){
              const boss=first.enemyKind==="boss";
              frost.freeze=Math.max(frost.freeze,boss?0:.75);
              frost.t=Math.max(frost.t,boss?.38:.8);
              frost.lock=1.35;
              this.frost.set(first.uid,frost);
              this.markStatus(first,Gt.ice);
              if(!boss){
                this.cancelThreats(first.uid);first.ai="recover";first.aiT=.6;
                this.vfx.freezeShell(first,.75);
              }
              this.vfx.ring(first.pos,i.accent,.22,1.1,.26);
            }
          }
          this.vfx.burst(i.pos, i.accent, 6, 3);
        }
        const through = first && i.pierce > 0 && i.kind !== "shell";
        if (through) { i.pierce--; (i.struck ??= []).push(first.uid); }
        if ((first && !through) || i.life <= 0 || Math.hypot(i.pos.x, i.pos.z) > this.arenaRadius() + 0.4) this.dropOrb(i);
        else t.push(i);
        continue;
      }
      if(this.stones?.length && (this.stones.some(p=>this.dist(i.pos,p)<.82)||cover(this,i.pos,i.pos.clone().addScaledVector(i.vel,e)))){this.dropOrb(i);continue}
      ((i.life -= e),
        i.pos.addScaledVector(i.vel, e),
        i.mesh.position.set(i.pos.x, 0.95 + groundHeight(this.scene, i.pos.x), i.pos.z),
        Math.random() < 0.7 && this.vfx.spark(i.mesh.position, i.tint ?? n));
      const r = i.friendly;
      let o = !1;
      if (r)
        for (const l of this.enemies)
          !l.alive ||
            l.team === "ally" ||
            (this.dist(l.pos, i.pos) <= i.radius + l.radius * 0.65 &&
              ((o = !0),
              this.damage(l, i.dmg, i.pos, 2.2, 0.12, 1, 0, i.tint ?? bondBlue, null, !1, false, null)));
      else
        for (const l of this.friendlies())
          this.dist(l.pos, i.pos) <= i.radius + l.radius * 0.7 &&
            ((o = !0), this.interceptBolt(l,i));
      const a = Math.hypot(i.pos.x, i.pos.z) > this.arenaRadius() + 0.4;
      o || a || i.life <= 0 ? (this.vfx.burst(i.pos, i.tint ?? n, 8, 3), this.dropOrb(i)) : t.push(i);
    }
    this.projectiles = t;
  }
  separate() {
    const units = [...this.friendlies(), ...this.enemies.filter((u) => u.alive && u.hop < 0.8)];
    // Two soft passes handle a crowd without pushing the player off their intended line.
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < units.length; i++)
        for (let j = i + 1; j < units.length; j++) {
          const a = units[i],
            b = units[j];
          const heroA = a.kind === "hero" || a.driven,
            heroB = b.kind === "hero" || b.driven;
          if ((heroA && a.anim === "dodge") || (heroB && b.anim === "dodge")) continue;
          const gap = a.radius + b.radius + (heroA || heroB ? 0.43 : 0.22);
          const dx = b.pos.x - a.pos.x,
            dz = b.pos.z - a.pos.z;
          const d = Math.hypot(dx, dz);
          if (d >= gap) continue;
          const angle = (i * 13 + j) * 2.4;
          const x = d > 1e-6 ? dx / d : Math.cos(angle),
            z = d > 1e-6 ? dz / d : Math.sin(angle);
          if(a.node && b.node)continue;
          const wa = a.node ? 0 : b.node ? 1 : heroA ? (heroB ? 1 : 0) : a.enemyKind === "boss" ? 0.62 : 1;
          const wb = b.node ? 0 : a.node ? 1 : heroB ? (heroA ? 1 : 0) : b.enemyKind === "boss" ? 0.62 : 1;
          const correction = ((gap - d) * 0.81) / (wa + wb);
          a.pos.x -= x * correction * wa;
          a.pos.z -= z * correction * wa;
          b.pos.x += x * correction * wb;
          b.pos.z += z * correction * wb;
        }
    }
  }
  clampAll() {
    this.clampPos(this.active().pos, this.active().radius);
    for (const { hero } of this.remoteFighters) this.clampPos(hero.pos, hero.radius);
    for (const e of this.allies) e.alive && this.clampPos(e.pos, e.radius);
    for (const e of this.enemies) e.alive && this.clampPos(e.pos, e.radius);
  }
  clampPos(e, t) {
    if (this.layout) return this.layout.clamp(e, t);
    const n = this.arenaRadius() - t,
      i = Math.hypot(e.x, e.z);
    if (i > n) {
      const r = n / i;
      ((e.x *= r), (e.z *= r));
    }
  }
  cullDead() {
    const e = (t) =>
      t.filter((n) => {
        if (!n.remove) return true;
        for (const status of [this.chill, this.frost, this.shock, this.burn]) status.delete(n.uid);
        n.aim?.dispose();
        wr(n);
        return false;
      });
    const guardians = this.allies.length;
    ((this.enemies = e(this.enemies)), (this.allies = e(this.allies)));
    if (this.allies.length < guardians) settleSlots(this.allies);
  }
  fitBotGear(h){applyGear(this,h);rimLight(h)}
  // New clothes for the hero who is already in a run. Gear goes on afterwards: a hat changes the helm.
  refreshLook(){
    const h=this.active(),s=this.account.state;
    dress(h,this.account.equipped(this.discipline,this.progress));
    adorn(h,s);
    if(boons.solo(this))boons.dressWares(h,wearOf(s));
    if(!h.customTrail&&colors[s.tint])h.trail=new ie(colors[s.tint]);
  }
  bootSparks(h){
    if(h.bootGlow&&h.alive&&h.anim==="run"&&!(h.sparkAt>this.simClock)){
      h.sparkAt=this.simClock+.18;
      this.vfx.burst(h.pos,new ie(h.bootGlow),2,1.2);
    }
  }
  // `between` is the step from one round to the next: the player keeps the teammate they are steering.
  clearCombat(between = false) {
    this.dropSoul();
    if (!between) this.party?.letGo();
    this.sanctum?.removeFromParent();
    if(this.spark)this.spark.visible=false;
    this.enrageT=0;
    this.clearStones();this.rankSeed=0;this.nextStrike=0;this.lastNode=null;
    if(this.prepared){wr(this.prepared);this.prepared=null;}
    this.gauntlet = null;
    for (const e of this.allies) (e.aim?.dispose(), wr(e));
    this.allies = [];
    for (const e of this.enemies) (e.aim?.dispose(), wr(e));
    this.enemies = [];
    for (const e of this.telegraphs) clearWarning(e);
    this.telegraphs = [];
    for (const e of this.projectiles) this.dropOrb(e);
    ((this.projectiles = []),
      this.clearPotions(),
      this.clearDrops(),
      (this.stormT = 0),
      (this.vortex.visible = !1),
      (this.rageT = 0));
    for (const e of this.meteors) ((e.on = !1), (e.mesh.visible = !1));
    this.vfx.clear();
  }
  cancelThreats(e) {
    for (const n of this.telegraphs) n?.owner === e && (n.done = !0);
    const t = this.enemies.find((n) => n.uid === e);
    t && ((t.ai = "recover"), (t.aiT = 0), (t.hop = 0), (t.attack = ""), t.aim?.dispose(), (t.aim = null));
  }
  dropOrb(e) {
    (e.mesh.removeFromParent(),
      e.mesh.traverse((t) => {
        if (t instanceof ne) {
          const n = Array.isArray(t.material) ? t.material : [t.material];
          for (const i of n) i.dispose();
        }
      }));
  }
  spawnEnemy(e, t, n, role) {
    const plan=this.squadPlan;
    const squad=plan&&role==="squad"&&e!=="boss";
    if(squad){
      role=plan.roles[plan.next++%plan.roles.length];
      if(role==="caster"||role==="caller")e="caster";
      else if(role==="vanguard")e="brute";
      else if(e==="caster")e="swarmer";
    }
    const i = xx(e, this.lib);
    (i.pos.set(t, 0, n), this.clampPos(i.pos, i.radius));
    const r = this.active();
    ((i.yaw = Math.atan2(r.pos.x - i.pos.x, r.pos.z - i.pos.z)), (i.ai = "chase"));
    let o = y_(e);
    if(e==="swarmer" && this.compositionRoll()<.35)o="water";
    if(Object.hasOwn(kingdoms,this.realm))o=kingdoms[this.realm][5];
    const a = e !== "boss" && this.compositionRoll() < balance.rare.chance;
    if (((i.name = `${a ? "نادر " : ""}${S_(e, o)}`), Mx(i, o, a), e !== "boss")) {
      const push=plan&&!this.trial;
      // Power uses one ordinary enemy as its unit, independent of the model or rare tint.
      const power = this.trial?.power;
      const life = power ? balance.floors.life*this.trial.life : i.maxHp*(this.trial?.life??difficulty(this.wave).life)*(a?balance.rare.life:1)*(push?(this.party?balance.squad.teamLife:balance.squad.life):1);
      ((i.maxHp = Math.round(life)),
        (i.hp = i.maxHp),
        (i.speed *= (this.trial?.speed??difficulty(this.wave).speed) * (a&&!power ? balance.rare.speed : 1)*(push?balance.squad.speed:1)));
    }
    if(this.trial?.loot&&!this.trial.power&&!i.node){i.hp=i.maxHp=Math.round(i.maxHp*(1+balance.hunt.life*this.trial.tier));i.speed*=1+balance.hunt.speed*this.trial.tier}
    this.party?.scaleEnemy(i);
    mantle(i,this.realm);
    if(this.trial?.power&&(squad||role==="squad")){
      const t=this.trial,idx=t.spawned++;
      if(!squad)role=["flanker","charger","caster"][idx%3];
    }
    if(e!=="boss"&&role&&(!this.party||this.trial?.power||squad))enlist(this,i,role==="squad"?null:role);
    return (this.scene.add(i.root), this.enemies.push(i), At(i), i);
  }
  lean(e) {
    if (e.anim === "finisher") {
      const i = Math.min(1, e.animT / 0.62);
      e.root.rotation.x = Math.sin(i * Math.PI) * 0.28;
      return;
    }
    const t = e.swing;
    if (!t || t.kind !== "light") return;
    const n = Math.sin(Math.min(1, t.t / Math.max(0.05, t.end)) * Math.PI);
    if (t.lean) {
      e.root.rotation.x = n * t.lean[0];
      e.root.rotation.z = n * t.lean[1];
      return;
    }
    t.step <= 0
      ? (e.root.rotation.z = n * 0.24)
      : t.step === 1
        ? (e.root.rotation.z = -n * 0.3)
        : (e.root.rotation.x = n * 0.36);
  }
  // The blade leaves light only while it is cutting. Casters and shooters have no edge to follow.
  traceBlade(h) {
    if (!h.alive || !h.root.visible || !h.grip || ranged.has(h.job) || !["attack", "heavy", "skill", "finisher"].includes(h.anim)) return;
    const n = h.swing;
    if (n ? n.t < n.wind * .3 || n.t > n.wind + n.active : h.animT > .5) return;
    const shape = weaponShape(h.grip);
    const normal = h.anim === "attack" && n?.kind === "light";
    shape && this.vfx.trail?.(h, shape, this.bladeTint(h), n?.finisher || h.anim === "finisher" || n?.kind === "heavy" ? 1.25 : .85, normal ? strokeOf(h.job)?.edge : undefined);
  }
  poseAll(e) {
    this.tickHype();
    this.tickWords();
    ringTime=(ringTime+e)%3600;
    const t = (n) => {
      n.orbit && (n.orbit.rotation.y += e * 1.35);
    };
    for (const n of this.allies) {
      if(n.joinLeft)n.joinLeft=Math.max(0,n.joinLeft-e);
      t(n);br(n,e);Sr(n,this.simClock);At(n);tendShadow(n,e,!preferences.motion);
    }
    this.vfx.smoke?.tend?.(this.allies,e,pixelScale);
    for (const { hero: n } of this.remoteFighters) {
      br(n, e);
      Sr(n, this.simClock);
      At(n);
      this.lean(n);groundUnit(n,n.root.rotation.x);
      this.traceBlade(n);
    }
    for (const n of this.heroes) n.root.visible && (n.victoryTime=this.phase==="celebrate"?(n.victoryTime||0)+e:0, br(n, e), Sr(n, this.simClock), At(n), this.lean(n),groundUnit(n,n.root.rotation.x),boons.tendWares(n,this.simClock,!preferences.motion), this.traceBlade(n));
    for (const n of this.enemies) (t(n), br(n, e), Sr(n, this.simClock), At(n));
  }
  syncHud() {
    const e = this.pilot(), c = this.helm();
    let t = 0;
    e.swing?.kind === "light" ? (t = e.swing.step + 1) : c.chainT > 0 ? (t = c.chainStep + 1)
      // A joined screen sees the pose of its own hero, not the swing itself.
      : (this.authoritative || this.party?.slot) && e.anim === "attack" && (t = (e.atkStep || 0) + 1);
    const n = this.enemies.find((i) => i.alive && i.enemyKind === "boss" && i.team === "foe");
    if (n) this.watchBoss(n);
    ((this.hud.mode = this.mode),
      (this.hud.wave = this.wave),
      (this.hud.waveLabel = this.trial?.power?tr("الطابق ")+this.wave:this.trial?.loot?tr("الموجة ")+this.wave+"/3":this.trial?(this.trial.id==="rush"?this.wave+"/4 · "+seconds(this.trial.time):tr("الموجة ")+this.wave):this.tower?tr("الطابق ")+this.wave+"/30":this.dawn?tr("الفصل ")+this.wave+"/4":this.story?tr("الفصل ")+this.wave+"/3":`الجولة ${this.wave}`),
      (this.hud.heroName = c === this ? e.name : classes[e.job].name),
      (this.hud.heroHp = Math.max(0, e.hp)),
      (this.hud.heroMax = e.maxHp),
      (this.hud.kills = this.kills),
      (this.hud.killGoal = this.killGoal),
      (this.hud.recruited = this.recruited),
      (this.hud.defeated = this.defeated),
      (this.hud.allies = [...this.remoteFighters.map((p) => p.hero), ...this.allies]
        .filter((i) => i.alive && !(i.kind === "hero" && i === e))
        .map((i) => ({
          teammate: !!i.teammate,
          name: i.name,
          hp: Math.max(0, i.hp),
          max: i.maxHp,
          accent: `#${i.accent.getHexString()}`,
        }))),
      (this.hud.pips = t),
      (this.hud.combo = c.combo),
      (this.hud.charge = c.ultCharge[0] ?? 0),
      (this.hud.storm = c.stormT),
      (this.hud.ults = c.loadout.map((i, r) => {
        const o = Bn(i),
          a = c.stormT > 0 && r === c.activeSlot;
        return {
          id: i,
          short: o.short,
          name:r===0&&classes[e.job]?.ult===i?marks[e.job][english?1:0]:o.name,
          line: o.line,
          color: o.color,
          charge: a ? (c.stormT / 3) * 100 : (c.ultCharge[r] ?? 0),
          storm: a,
        };
      })),
      (this.hud.offer = this.offerId ? Bn(this.offerId) : null),
      (this.hud.skillCd = e.cd),
      (this.hud.skillCdMax = e.cdMax),
      (this.hud.boss = n
        ? { gauge:n.broken>0?n.broken/3:(n.gauge||0)/100, name:n.prize?"⏱ "+Math.max(0,Math.ceil(this.trial.encounter.end-this.trial.time))+" · "+n.name:n.name, prize:n.prize, enraged:!!n.enraged, title:n.broken>0?tr("كسر التوازن"):n.shields>0?tr("بلورات ")+n.shields:n.prize?tr("تخطي +٣"):n.title || "زعيم الجولة", hp: Math.max(0, n.hp), max: n.maxHp }
        : null),
      (this.hud.banner =
        this.bannerT > 0 ? { kicker: this.bannerK, big: this.bannerB, sub: this.bannerS, icon: this.bannerI, ...(this.bannerR ? { reward: this.bannerR } : {}) } : null),
      (this.hud.hint = this.hintT > 0 ? this.hintLine() : ""),
      (this.hud.flash = this.flash),
      (this.hud.hurt = this.hurt),
      (this.hud.showEnd = this.showResults()),
      (this.hud.win = this.mode==="victory"),
      (this.hud.time = this.fightTime),
      (this.hud.endTitle = this.trial&&this.hud.win?"✦ "+this.trial.grade:this.hud.win&&this.dawn?tr("عاد التوازن"):this.hud.win&&this.tower?tr("بطل البرج"):this.hud.win?tr("تحرّر المسبك"):"هزيمة"),
      (this.hud.endSub = this.trial?.loot&&this.hud.win?(this.trial.saved===false?tr("تعذّر حفظ بعض الغنائم"):tr("مفتاح · ")+[2,4,8,14][this.trial.tier]+tr(" شظايا · ")+(this.trial.tier+1)*20+" :coin:"):this.trial?(this.trial.power?tr("الطابق "):"")+this.wave+" · "+seconds(this.trial.time)+" · ♥ −"+Math.round(this.trial.damage)+(this.trial.saved===false?" · !":""):this.hud.win&&this.dawn?(!this.storySaved?tr("تعذّر الحفظ"):this.ending==="share"?tr("في كل بيت شعلة، وفي ظلها ذكرى."):tr("صار للّيل حارسان، وللفجر طريق.")):this.hud.win&&this.tower?(this.towerSaved?tr("٣٠ / ٣٠ · أنهيت برج الزعماء!"):tr("تعذّر الحفظ")):this.hud.win?(this.storySaved?tr("أنهيت المسبك!"):tr("تعذّر الحفظ")):`الجولة ${this.wave}`));
    if (this.mode === "defeat" && this.helpNote && this.trial?.power) this.hud.endSub = this.helpNote;
    else if (this.mode === "defeat" && this.defeatReason) this.hud.endSub = this.defeatReason + " · " + this.hud.endSub;
  }
  // The local player's own hero while the camera looks through its eyes. Teammates, bots and other players never.
  looks(hero) {
    const world = this.party?.game ?? this;
    return !!world.viewFirst && Number.isFinite(world.viewYaw) && !world.authoritative && hero === world.pilot();
  }
  // What a strike of this hero aims at: in first person the foe in view, otherwise the nearest one.
  // `foes` narrows the choice to those an attack may hit at all.
  foeFor(hero, range, foes = this.enemies) {
    return this.looks(hero) ? inSight(foes, hero.pos, range, (this.party?.game ?? this).viewYaw, this.viewReach()) : this.nearestFoe(hero.pos, range, foes);
  }
  // Aim help never reaches past the edge of the screen.
  viewReach() {
    return Math.min(sight, (this.party?.game ?? this).viewHalf ?? sight);
  }
  sees(hero, foe) {
    return onScreen(foe, hero.pos, (this.party?.game ?? this).viewYaw, this.viewReach());
  }
  // Where a strike without a target goes: straight into the view, or where the body is turned.
  facing(hero) {
    return this.looks(hero) ? lookAngle((this.party?.game ?? this).viewYaw) : hero.yaw;
  }
  nearestFoe(e, t, foes = this.enemies) {
    let n = null,
      i = t;
    for (const r of foes) {
      if (!r.alive || r.team === "ally" || r.shields>0 || r.buried) continue;
      const o = this.dist(e, r.pos);
      o < i && ((n = r), (i = o));
    }
    return n;
  }
  pickTarget(e) {
    if(e.raider)return e.raider;
    if(e.enemyKind!=="boss"){
      if(e.zone&&!e.zone.open&&this.party&&this.squadPlan){
        let local,closest=Infinity;
        for(const slot of e.zone.slots){
          const ally=this.party.players[slot]?.hero;
          if(!ally?.alive)continue;
          const distance=this.dist(e.pos,ally.pos);
          if(distance<closest){closest=distance;local=ally}
        }
        if(local)return local.reflection?.until>this.simClock&&this.dist(e.pos,local.reflection.pos)<7?local.reflection:local;
      }
      const hero=this.pilot(),lure=hero.reflection;
      if(hero.alive&&lure?.until>this.simClock&&this.dist(e.pos,lure.pos)<7)return lure;
      for(const p of this.remoteFighters){
        const copy=p.hero.reflection;
        if(p.hero.alive&&copy?.until>this.simClock&&this.dist(e.pos,copy.pos)<7)return copy;
      }
    }
    let t = this.pilot();
    if (!t.alive) {
      const i = this.allies.find((r) => r.alive);
      i && (t = i);
    }
    let n = t.alive ? this.dist(e.pos, t.pos) : Infinity;
    for (const { hero } of this.remoteFighters) {
      const d = this.dist(e.pos, hero.pos);
      if (hero.alive && d < n) {
        t = hero;
        n = d;
      }
    }
    for (const i of this.allies) {
      if (!i.alive) continue;
      const r = this.dist(e.pos, i.pos) * 0.78;
      r < n && ((t = i), (n = r));
    }
    return t;
  }
  friendlies() {
    const e = [],
      t = this.active();
    t.alive && e.push(t);
    for (const { hero } of this.remoteFighters) if (hero.alive) e.push(hero);
    for (const n of this.allies) n.alive && e.push(n);
    return e;
  }
  hurtFriend(e, t, n, i) {
    // Raise incoming party pressure before individual guard, armour and dodge checks.
    if(this.party && e.kind==="hero" && this.phase==="hunt" && t>0) t=Math.round(t*1.12);
    e.alive &&
      (e.kind === "hero" || e.driven
        ? (this.remoteFighters.find((p) => p.hero === e)?.controller ?? this).tryDamagePlayer(t, n, i)
        : this.damage(e, t, i, n, 0.16, 0, 0, Er, null, !1));
  }
  fillMobs() {
    if(this.shard?.road)return;
    if (this.training) {
      for (let index = 0; index < 3; index++) {
        if (this.enemies.some((unit) => unit.alive && unit.dummy === index)) continue;
        const x = [0, 2.3, -2.3][index],
          z = [-2.5, -3.6, -3.6][index];
        const foe = this.livePractice
          ? this.spawnEnemy(["brute","caster","swarmer"][index], x*1.7,z*1.56,"squad")
          : this.spawnEnemy("brute", x, z);
        foe.dummy = index;
        foe.hp = foe.maxHp = this.livePractice?180:600;
        if(!this.livePractice)foe.speed = 0;
        foe.home = foe.pos.clone();
      }
      return;
    }
    if (this.tower || this.mode !== "playing" || this.shotHold) return;
    if (this.phase === "hunt" && this.gauntlet?.kind==="rush") return this.beginBoss();
    if (this.phase === "boss") {
      // With spare lives in the team, a late Power boss calls one helper at a time.
      if (this.trial?.power && this.party?.pressure().extra && this.simClock >= (this.nextHelper || 0)) {
        this.nextHelper = this.simClock + 9;
        if (!this.enemies.some((h) => h.alive && !h.node && h.enemyKind !== "boss")) this.spawnTrash();
      }
      if (this.wave < 2 || this.dawn||this.trial) return;
      const a = this.enemies.filter((h) => h.alive && h.enemyKind !== "boss").length,
        l = Math.min(
          this.roundMod === "assault" ? 4 : 3,
          1 + Math.floor(this.wave / 2) + (this.roundMod === "assault" ? 1 : 0),
        ) + (this.party?.pressure().extra ?? 0);
      let c = 0;
      for (; a + c < l;) (this.spawnTrash(), (c += 1));
      return;
    }
    if (this.phase !== "hunt") return;
    rounds.fillHunter(this,xt);
    const e = this.enemies.filter((a) => a.alive&&!a.node&&(this.trial?.power||!a.hunter&&!a.prize)).length,
      t = this.dawn&&this.wave===1?3-this.kills:this.dawn&&this.wave===3?Math.min(6,2+Math.floor((this.challenge?.elapsed||0)/4)):this.killGoal - this.kills,
      n = this.roundMod === "assault" ? 2 : 0,
      i = this.arenaSize === "large" ? 2 : this.arenaSize === "mid" ? 1 : 0,
      // Larger parties face one earlier reinforcement, within the original cap and kill goal.
      pressure = this.party?.players.length >= 3 ? 1 : 0,
      push = this.party?.pressure().extra ?? 0,
      r = this.trial?.power ? Math.min(rounds.crowd(this.wave,this.calmCrowd)-Number(!!this.trial.encounter?.pending),Math.max(0,t)) : Math.min(balance.adventure.crowd.most + i + push, balance.adventure.crowd.from + this.wave + n + i + pressure + push, Math.max(0, t));
    let o = 0;
    for (; e + o < r;) (this.spawnTrash(), (o += 1));
  }
  spawnPoint(hero, angle, distance, radius) {
    // Pick a clear sector, including when the player is at the wall facing out.
    const others = [...this.friendlies(), ...this.enemies.filter((unit) => unit.alive)];
    const point = new R(),
      best = new R();
    let score = -Infinity;
    for (let i = 0; i < 12; i++) {
      const yaw = angle + i * 2.399963;
      point.set(hero.pos.x + Math.sin(yaw) * distance, 0, hero.pos.z + Math.cos(yaw) * distance);
      this.clampPos(point, radius);
      let clearance = this.dist(point, hero.pos) - 4;
      for (const unit of others)
        clearance = Math.min(clearance, this.dist(point, unit.pos) - radius - unit.radius);
      if (clearance > score) {
        score = clearance;
        best.copy(point);
      }
      if (score > 0.85) break;
    }
    return best;
  }
  spawnTrash() {
    const pos = this.spawnPoint(
      this.friendlies().find((unit) => unit.kind === "hero") ?? this.pilot(),
      Math.random() * Math.PI * 2,
      (6.4 + Math.random() * 2.2) * this.reachMul(),
      0.82,
    );
    if(!this.party&&!this.dawn&&!this.tower&&this.wave>=2&&this.lastNode!==this.wave){
      this.lastNode=this.wave;
      this.crystal(this.spawnPoint(this.active(),1.27,4,.8));
    }
    const foe = this.spawnEnemy(this.rollTrash(), pos.x, pos.z,"squad");
    foe.aiT = -0.25 - Math.random() * 0.3;
  }
  prepareBoss(renderer,camera){
    if((this.dawn&&(this.wave===1||this.wave===3))||this.training||this.party||this.prepared||this.phase!=="hunt"||!this.lib||this.mode!=="playing")return;
    const index=this.bossIndex(this.wave)??this.wave-1;
    const unit=On(this.wave,this.lib,index);
    masterLook(unit,this.masterId());   // compile what will be drawn
    this.prepared=unit;
    renderer.compile(unit.root,camera,this.scene);
  }
  // A hollow double of a Story guardian. One blow bursts it.
  mirrorImage(boss){
    const u=On(this.wave,this.lib,boss.originBoss);
    masterLook(u,boss.master);
    u.enemyKind="double";u.node=true;u.name=boss.name;u.hp=u.maxHp=24;u.radius=.7;u.scale=boss.scale*.94;
    u.pos.copy(boss.pos).multiplyScalar(-.8);this.clampPos(u.pos,u.radius);u.yaw=boss.yaw;
    this.scene.add(u.root);this.enemies.push(u);At(u);this.vfx.ring(u.pos,u.accent,.2,2,.5);
    return u;
  }
  takeBoss(){
    const idx=(this.bossIndex(this.wave)??this.wave-1)+(this.gauntlet?.index??0);
    const unit=this.prepared;
    this.prepared=null;
    if(unit && unit.originWave===this.wave && unit.originBoss===idx%bn.length)return unit;
    if(unit)wr(unit);
    return On(this.wave,this.lib,idx);
  }
  beginBoss(skipScene=false) {
    if (this.phase !== "hunt") return;
    const q=this.trial?.encounter;
    if(q?.foe)return;
    if(q?.pending&&this.trial.time>q.start)return prize.summon(this,On,xt,this.shoutBoss);
    if(this.trial?.power&&!this.trial.main&&!this.trial.mini&&this.enemies.some(u=>u.alive&&u.hunter))return;
    if(this.trial?.power?!this.trial.main&&!this.trial.mini:(this.trial?.id==="survival"||this.trial?.loot)&&this.wave%3){finishWave(this);this.party?.milestone();return}
    clearLandscapeEvent(this);
    if(this.dawn&&(this.wave===1||this.wave===3)&&!this.shard?.duel){
      if(this.narrate&&this.shard&&!this.shard.asked){
        this.shard.asked=true;
        this.narrate(masterName(this.wave-1,english),tr("الجميع بأمان! هل تبارز الحارس للمرح؟"),null,[
          [tr("بارزه"),()=>{this.shard.duel=true;this.beginBoss()},{icon:"attack"}],[tr("تابع القصة"),()=>this.beginBoss(),{icon:"play"}]],null,()=>this.beginBoss(true));
        return;
      }
      // Preserve recruited allies. Completing a rescue clears the scene without a kill reward.
      for(const foe of this.enemies){this.cancelThreats(foe.uid);foe.alive=false;foe.dying=1.06;}
      for(const shot of this.projectiles)shot.life=0;
      for(const warning of this.telegraphs)if(warning)warning.done=true;
      this.phase="celebrate";this.celebrateT=1;
      Ye.win();finishChapter(this,skipScene);return;
    }
    this.phase = "boss";
    this.nextHelper = this.simClock + 9;
    this.champion = -1;
    for (const p of this.party?.players || []) p.contribution = 0;
    const e = this.friendlies().find((unit) => unit.kind === "hero") ?? this.pilot(),
      i = this.takeBoss();
    if(!this.trial?.power)this.party?.scaleEnemy(i);
    mantle(i,this.realm);
    if(this.tower){
      const p=i.spire=spire(this.wave);
      i.name=p.name;
      i.hp=i.maxHp=p.hp;
      i.speed=p.speed;
      i.poise=4;
      i.accent.set(p.hue);
      i.elite=0; // constellation replaces overlapping passive tower pulses
      const silhouette=[Kt.crown,Kt.wing,Kt.shard][p.school];
      for(const side of [-1,1]){
        const fin=new ne(silhouette,Bo(p.hue,p.hue));
        fin.scale.set(1.35,1.5+p.index*.12,1.35);
        Yt(i.root,fin,side*(.34+.04*(p.index%3)),1.58+.1*(p.index%5),-.21,
          [0,0,-side*(.22+.1*p.index)]);
      }
    }
    ((i.team = "foe"),
      i.pos.copy(this.spawnPoint(e, this.trial?sn:e.yaw, (this.trial?5.85:7.4) * this.reachMul(), i.radius)),
      this.clampPos(i.pos, i.radius),
      (i.yaw = Math.atan2(e.pos.x - i.pos.x, e.pos.z - i.pos.z)),
      (i.ai = "intro"),
      (i.aiT = 0),
      this.scene.add(i.root),
      this.enemies.push(i),
      At(i),
      (this.flash = 0.7));
    this.vfx.ring(i.pos,i.accent,.32,2.75,.65);
    this.vfx.burst(i.pos,i.accent,14,4);
    if(!this.party||this.trial?.power){
      const id=this.masterId();
      if(this.trial){
        i.hp=i.maxHp=this.trial.power?this.trial.bossLife:this.trial.loot?balance.hunt.bossLife[this.trial.tier]:this.trial.id==="rush"?balance.trials.rushLife.from+this.wave*balance.trials.rushLife.wave:balance.trials.survivalLife.from+Math.min(balance.trials.survivalLife.most,this.wave*balance.trials.survivalLife.wave);
        if(this.trial.power){i.speed*=this.trial.speed;this.party?.scaleEnemy(i)}
        i.elite=0;i.poise=4;this.trial.bossAt=this.trial.time;this.trial.harmAt=this.trial.damage;
      }
      arm(this,i,id);
    }
    if(this.dawn)mirror(this,i);
    rimLight(i);
    this.book?.meet(i);
    const r = this.biomeLabel(this.wave);
    (this.banner(`الزعيم: ${i.name}`, `${r}!`, Tr[this.roundWave], 1.5), this.bossSays("enter", i));
  }
  showRecruit(unit){
    if(unit.joinShown||unit.team!=="ally"||!unit.alive)return;
    unit.joinShown=true;
    unit.joinLeft=1.2;
    const blue=new ie(0x429fff);
    this.vfx.ring(unit.pos,blue,.25,2.1,.58);
    if(preferences.motion)this.vfx.ring(unit.pos,blue,.18,3,.88);
    this.vfx.burst(unit.pos,blue,preferences.motion?16:5,3);
    const champion=unit.enemyKind==="boss";
    if(champion)this.vfx.celebrate?.(unit);
    this.drawLink(unit.pos,this.pilot().pos,"#338cff",.9,1.2,1.45);
    this.vfx.spawnText(unit.pos,tr("انضم لك!"),"dmg ally-join",1.5,unit);
    if(nn&&!Ti&&nn.currentTime>=(this.nextBondChime??0)){
      this.nextBondChime=nn.currentTime+1.2;
      if(champion)bondFanfare();
      [523,659,988].forEach((hz,i)=>xt(.22,hz,hz*1.01,"sine",.105,.12+i*.23));
    }
  }
  recruitBoss(e) {
    // A warden who became a friend was met, not beaten.
    if(!this.shard?.peace){this.book?.beat(e);this.party?.noteFall(e);this.earnTechnique(balance.training.large)}
    this.clearStones();
    this.calmBoss(e);this.endRage();
    e.sequence=null;e.buried=false;e.rig.visible=true;e.hover=0;
    for(const u of this.enemies)if(u.anchor===e||u.escort===e.uid){u.alive=false;u.dying=1.1;this.cancelThreats(u.uid)}
    if(this.trial){
      const j=this.trial;
      const rank=grade((j.time-j.bossAt)*4,(j.damage-j.harmAt)*4);
      if(["A","S"].includes(rank))this.bounty("rank");
      this.vfx.finisher(e.pos,e.accent);this.bossSays("fall",e);finishWave(this);return;
    }
    if(!this.tower&&!this.shard?.peace)award(this,"boss");
    if(this.tower){
      this.cancelThreats(e.uid);
      for(const p of this.projectiles)p.life=0;
      e.alive=false;e.anim="dead";e.dying=0;
      this.phase="celebrate";this.celebrateT=1.05;
      this.vfx.finisher(e.pos,e.accent);
      this.towerReward=this.takeReward();
      this.towerSaved=this.account.towerWin(this.wave,this.towerReward);
      if(this.towerSaved)this.showReward(this.towerReward);
      this.banner(this.towerSaved?"+15":"!",this.towerSaved?tr("اجتزت الطابق"):tr("تعذّر حفظ التقدّم"),this.wave+"/30",1.4,this.towerSaved?"cup":"");
      this.bossSays("fall",e);return;
    }
    // Every beaten boss screams. A new ally gets the bond chime as well.
    if (this.party) {
      const best = this.party.players.slice().sort((a, b) => b.contribution - a.contribution)[0];
      if (best.contribution > 0) {
        this.champion = best.index;
        best.controller.ultCharge[0] = Math.min(100, best.controller.ultCharge[0] + 35);
      }
    }
    record(this, true);
    (!this.shard?.peace&&this.dropLegend(e.pos), (e.alive = !0), (e.team = "ally"));
    this.lastEcho = null;
    for (const map of [this.chill, this.frost, this.shock, this.burn]) map.delete(e.uid);
    this.award(this.realm === "mirage" || this.realm === "abyss" ? 4 : 2);
    this.saveRecord();
    for (const attack of this.telegraphs) if (attack) attack.done = true;
    for (const orb of this.projectiles) orb.life = 0;
    this.unlockSuit(this.wave);
    const roster = this.allies.filter((ally) => ally.alive && !ally.driven);
    if (roster.length >= 3) {
      const oldest = roster[0];
      this.allies = this.allies.filter((ally) => ally !== oldest);
      wr(oldest);
      this.lastEcho = oldest.kit;
      if (this.legend) this.equipLegend(this.legend.element, this.legend.tier + 1);
      else if (this.drops[0]) this.drops[0].tier++;
    }
    const retained = this.party && roster.length > 0;
    this.fitAlly(e);
    ((e.anim = "idle"),
      (e.animT = 0),
      (e.stagger = 0),
      (e.hop = 0),
      (e.swing = null),
      (e.ai = "chase"),
      (e.aiT = 0),
      this.cancelThreats(e.uid),
      (this.enemies = this.enemies.filter((n) => n !== e)));
    for (const n of this.enemies) n.alive && ((n.alive = !1), (n.hp = 0), (n.anim = "dead"), (n.dying = 0));
    if(!this.shard?.peace)this.bossSays("fall",e);
    if (retained) {
      e.alive = false;
      wr(e);
    } else {
      this.allies.push(e);
      settleSlots(this.allies);
      this.recruited++;
      this.showRecruit(e);
    }
    ((this.phase = "celebrate"),
      (this.celebrateT = this.soloAdventure()?1.05:2),
      (this.flash = this.soloAdventure()?.4:1),
      (this.hitStop = Math.max(this.hitStop, 0.08)),
      retained&&this.vfx.finisher(e.pos,e.accent),
      this.banner(
        this.soloAdventure()?tr("هُزم الزعيم"):retained ? "هُزم الزعيم" : "انضم لفريقك!",
        this.soloAdventure()?e.name+(retained?"":" · انضم لفريقك!"):e.name,
        this.soloAdventure()?tr("صندوق الغنيمة يفتح تلقائياً"):retained
          ? "حليفك مستمر · " + roster[0].name
          : this.lastEcho
            ? "انتقلت روح الحليف الأقدم إلى سلاحك"
            : this.allies.length >= 2
              ? "تناغم الأرواح كل ٦ ثوانٍ"
              : "التقط السلاح المضيء",
        1.7,retained?"boss":"ally",
      ),
      retained&&Ye.win());
    if(this.dawn)return finishChapter(this);
    // Several bosses in a row are one battle.
    if(!this.gauntlet||this.gauntlet.index+1>=this.gauntlet.total)this.payTokens();
    if(this.story){
      const lines=english?[
        ["Gatekeeper","I hid the ember beneath the ice.","Hero — Then guide me to it."],
        ["Frost Lord","A prisoner still feeds the forge.","Hero — I will break the gates."],
        ["Gunner","The last chain is broken!","Hero — Fight beside us."]
      ]:[
        ["حارس البوابة","أخفيت الجمرة تحت الجليد.","البطل — إذًا دلّني عليها."],
        ["سيد الصقيع","أسيرٌ يشعل المسبك رغمًا عنه.","البطل — سأحطّم البوابات."],
        ["رامي البازوكا","انكسرت آخر قيودي!","البطل — قاتل معنا."]
      ];
      const line=lines[this.wave-1];
      if(line){this.celebrateT=3.3;this.banner(...line,3.2)}
    }
  }
  // The floor was won but the device refused the save. Nobody climbs on until it is kept.
  holdTower(){
    if(!this.saveTrouble)return;
    this.reading=true;
    const floor=this.wave;
    this.saveTrouble({
      retry:()=>this.towerSaved=this.account.towerWin(floor,this.towerReward),
      done:()=>{this.reading=false;this.advanceRound()},
      leave:()=>ge("#retitle").click()
    });
  }
  advanceRound() {
    if(this.trial&&this.phase==="celebrate"&&this.mode==="playing")return choose(this);
    if (this.mode !== "playing") return;
    // Recruit and resolve each victory normally. Only the final victory
    // advances the run, refreshes health, saves or offers a new ultimate.
    if(this.soloAdventure()&&this.drops[0]?.chest)this.openRelic(this.drops[0]);
    if (this.phase==="celebrate" && this.gauntlet && this.gauntlet.index+1<this.gauntlet.total) {
      this.gauntlet.index++;
      this.phase="hunt";
      return this.beginBoss();
    }
    if(this.tower && this.phase==="celebrate"){
      if(this.towerSaved===false)return this.holdTower();
      if(this.wave>=30){this.mode="victory";this.endDelay=0;this.syncHud();return}
      this.wave++;this.phase="hunt";this.applyRound(this.wave);
      this.clampPos(this.active().pos,this.active().radius);
      const hero=this.active();hero.hp=Math.min(hero.maxHp,hero.hp+.32*hero.maxHp);
      this.beginBoss();return;
    }
    if(this.story && !this.dawn && this.phase==="celebrate" && this.wave===3){
      this.mode="victory";this.endDelay=0;
      this.storySaved=!this.tokenDebt;
      this.syncHud();
      return;
    }
    const solo=this.soloAdventure(),partial=solo&&this.wave%5!==0;
    const restored = !this.party || this.party.finishRound(this.wave);
    const e = this.releaseSoul(),
      t = this.wave;
    ((this.wave += 1), (this.kills = 0), (this.killGoal = this.goalFor(this.wave)), (this.phase = "hunt"));
    const n = this.active();
    record(this);
    !this.party && n.alive && !e && (n.hp = partial?Math.min(n.maxHp,n.hp+Math.ceil(n.maxHp*.2)):n.maxHp);
    for (const r of this.allies) r.alive && (r.hp = r.maxHp);
    if (restored) {
      Ye.heal();
      this.vfx.ring(n.pos, new ie("#ffe08a"), 0.2, 3.4, 0.45);
    }
    this.applyRound(this.wave);
    const i = this.squadPlan&&this.wave%5===1?this.squadPlan.title:partial?tr("\u2066+20%\u2069 صحة"):this.modName(this.wave) || (restored ? "عافية كاملة" :
      "شفاء الفريق بعد الجولة " + Math.ceil(this.wave/5)*5);
    if (
      (this.banner(`الجولة ${this.wave}`, i, `${this.biomeLabel(this.wave)} · ${Tr[this.roundWave]}`, 1.5, partial?"mend":restored?"feast":""),
      !this.dawn && !this.party && t >= 2 && t % 2 === 0)
    ) {
      const r = this.rollUlt();
      if (r && this.loadout.length < 3) {
        (this.loadout.push(r), this.ultCharge.push(0));
        const o = Bn(r);
        this.banner("قاضية جديدة", o.short, `${o.name} · ${i}`, 1.7);
      } else if (r) {
        this.offerId = r;
        this.saveCheckpoint();
        return;
      }
    }
    this.announceChapter();
    this.blessDue = solo && this.pickBlessing && dueAfter(t) ? t : 0;
    this.saveCheckpoint();
    this.fillMobs();
    offerBlessing(this);
  }
  isRanged(e) {
    return (
      e.style === "staff" ||
      e.name.startsWith("رماد") ||
      e.name.startsWith("صقيع") ||
      e.name.startsWith("نبراس")
    );
  }
  rollUlt() {
    const e = new Set(this.loadout),
      t = al.map((n) => n.id).filter((n) => !e.has(n));
    return t.length === 0 ? null : t[Math.floor(Math.random() * t.length)];
  }
  chooseUlt(e) {
    this.offerId &&
      (e >= 0 &&
        e < this.loadout.length &&
        ((this.loadout[e] = this.offerId),
        (this.ultCharge[e] = 0),
        this.activeSlot === e && (this.activeSlot = -1)),
      (this.offerId = null),
      (this.mode = "playing"),
      (this.phase = "hunt"),
      this.saveCheckpoint(),
      this.fillMobs(),
      Ye.ui());
  }
  rollRun() {
    let previous = this.lastOpen;
    try { previous = localStorage.getItem("wahaj-open") || previous; } catch {}
    const specified = this.nextRunSeed;
    this.nextRunSeed = undefined;
    this.stageSeed = (specified ?? Math.floor(Math.random()*4294967296)) >>> 0;
    // Choose a different seed instead of changing a seeded plan after the fact.
    for (let i=0; i<32; ++i) {
      this.planBase = -1;
      this.growRun(1);
      if (specified !== undefined || this.runBiomes[0] !== previous || i===31) break;
      this.stageSeed = (this.stageSeed+1) >>> 0;
    }
    this.lastOpen = this.runBiomes[0];
    try { if (!this.training) localStorage.setItem("wahaj-open",this.lastOpen); } catch {}
  }
  planIndex(wave) {
    return (Math.max(1,wave)-1) % windowSize;
  }
  growRun(wave) {
    const start = wave-1-this.planIndex(wave);
    if (this.planBase !== start || this.planSeed !== this.stageSeed) {
      this.planBase = start;
      this.planSeed = this.stageSeed;
      this.runBiomes = [];
      this.runBosses = [];
      this.runWaves = [];
      this.runMods = [];
    }
    const length = this.planIndex(wave)+1;
    const fill = (target,items,key) => {
      while (target.length < length)
        target.push(...shuffledBag(items,this.stageSeed ^ key,Math.floor((start+target.length)/items.length)));
    };
    fill(this.runBiomes,Xc,31);
    fill(this.runBosses,bossIds,97);
    fill(this.runWaves,Ix,173);
    const eclipse = n=>n>=2 && $r(this.stageSeed ^ 501 ^ Math.imul(n,9173))()<.2;
    while(this.runMods.length < length) {
      const n=start+this.runMods.length;
      const roll=$r(this.stageSeed ^ Math.imul(n,937));
      this.runMods.push(!n ? "none" : eclipse(n) && !eclipse(n-1) ? "eclipse" : Kc[Math.floor(roll()*Kc.length)]);
    }
  }
  applyRound(e, restoring = false) {
    this.vfx.settle?.();
    this.growRun(e);
    this.squadPlan=planFor(this,e);
    const slot = this.planIndex(e);
    const rareRoll = n=>$r(this.stageSeed ^ Math.imul(n,0x7323))();
    let rare = restoring
      ? (["mirage","abyss"].includes(this.runBiomes[slot]) ? this.runBiomes[slot] : null)
      : rareRealm(e, rareRealm(e-1, null, rareRoll(e-1)), rareRoll(e));
    this.compositionRoll = $r(this.stageSeed ^ Math.imul(e,0x661f));
    const late = (!this.party || this.authoritative) && !this.training && Math.floor((e-1)/5)%2===1;
    if (!restoring && late) {
      rare=null;
      this.runBiomes[slot] = shuffledBag(lateIds,this.stageSeed ^ 947,Math.floor((e-1)/10))[(e-1)%5];
    } else if (rare) this.runBiomes[slot] = rare;
    const chapter=this.chapter();
    if(chapter){
      this.runBiomes[slot]=chapter[0];this.runBosses[slot]=chapter[1];
      this.runMods[slot]="none";rare=null;
    }
    if(this.tower){
      const boss=spire(e);
      this.runBiomes[slot]=boss.realm;
      this.runBosses[slot]=boss.body;
      this.runMods[slot]="none";
      rare=null;
    }
    const venue=this.tower||this.trial?.power?venues[(e-1)%4]:null;
    if(venue)this.runBiomes[slot]=venue.realm;
    if(this.trial?.power){rounds.configure(this,e,slot);prize.prepare(this)}
    this.realm = this.runBiomes[slot];
    setStage(this,this.tower||this.trial?{shape:venue?.shape||"octagon",objective:"hunt"}:chapter?{shape:chapter[2],objective:chapter[3]}:undefined);
    this.eventT = this.tower||this.trial ? 0 : rare ? 3 : e > 1 && $r(this.stageSeed ^ Math.imul(e,731))() < 0.3 ? 5 : 0;
    this.event = rare === "mirage" ? "نعمة السراب" : rare === "abyss" ? "مدّ الهاوية" : "زخّة الشهب";
    this.onEclipse(false);
    const t = this.runBiomes[this.planIndex(e)];
    ((this.roundWave = this.runWaves[slot]),
      (this.roundMod = e <= 1 ? "none" : this.runMods[slot]),
      this.onBiome(t),
      (this.eclipseOn = this.roundMod === "eclipse"),
      this.onEclipse(this.eclipseOn));
    if(venue)decorate(this,(e-1)%4);
  }
  biomeLabel(e) {
    if(this.tower||this.trial?.power)return venues[(e-1)%4].name;
    const t = this.runBiomes[this.planIndex(e)];
    return qc[t];
  }
  // The shared name of a round's rule. Banners carry this one, and each screen translates it.
  modName(e) {
    return Yc[e <= 1 ? "none" : (this.runMods[this.planIndex(e)] ?? "none")];
  }
  modLabel(e) {
    return tr(this.modName(e));
  }
  masterId() {
    return this.trial?.master??this.trial?.tier??(this.trial?.id==="survival"?(this.wave/3-1)%4:this.tower&&this.wave===30?3:(this.wave-1)%4);
  }
  bossIndex(e) {
    // A stable silhouette in the campaign and the timed circuit, even on a new seed.
    if(this.dawn || this.trial){
      const index=this.trial?.master??this.trial?.tier??(this.trial?.id==="survival" ? Math.floor((e-1)/3) : e-1);
      return masterBodies[index%4];
    }
    return this.runBosses[this.planIndex(e)];
  }
  critChance() {
    const { base, perHit, cap, roundFactor, roundCap } = balance.combat.crit;
    const e = Math.min(cap, base + Math.max(0, this.combo) * perHit);
    return this.roundMod !== "crits" ? e : Math.min(roundCap, e * roundFactor);
  }
  rollTrash() {
    const e = this.compositionRoll(),
      t = this.wave < 2;
    if (this.roundWave === "skirmish") return !t && e > 0.82 ? "brute" : "swarmer";
    if (this.roundWave === "mages")
      return t ? (e < 0.45 ? "caster" : "swarmer") : e < 0.55 ? "caster" : e < 0.8 ? "swarmer" : "brute";
    if (this.roundWave === "brutes")
      return t ? (e < 0.4 ? "brute" : "swarmer") : e < 0.62 ? "brute" : e < 0.84 ? "swarmer" : "caster";
    const n = this.wave >= 3 ? 0.5 : 0.68;
    return e < n ? "swarmer" : e < 0.86 ? "brute" : "caster";
  }
  planView() {
    return {
      open: this.runBiomes[0],
      biomes: this.runBiomes.map((e) => qc[e]),
      bosses: this.runBosses.map((e) => Cx(e)),
      wave: Tr[this.roundWave],
      mod: this.modLabel(this.wave) || "none",
      mods: this.runMods.map((e) => Yc[e] || "none"),
    };
  }
  debugRestart() {
    return (this.startRun(), this.planView());
  }
  checkpoint() {
    try {
      const v = JSON.parse(localStorage.getItem("wahaj-journey-v1"));
      // Migrate only the parsed copy. Keep the original save until normal progression writes it.
      if(["sana","sakhr","nada"].includes(v?.job))v.job="warrior";
      const valid = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
      if (
        !v ||
        !valid(v.wave, 2, 1000000) ||
        // A hero that is closed on this device cannot be brought in by a save.
        !available(this, v.job) ||
        !Object.hasOwn(qc, v.realm) ||
        !Ix.includes(v.type) ||
        !Object.hasOwn(Yc, v.mod) ||
        !valid(v.boss, 0, bn.length - 1) ||
        !Array.isArray(v.arts) ||
        !valid(v.arts.length, 1, 3) ||
        !v.arts.every((x) => Dx.has(x)) ||
        !Array.isArray(v.charges) ||
        v.charges.length !== v.arts.length ||
        !v.charges.every((x) => Number.isFinite(x) && x >= 0 && x <= 100) ||
        !Array.isArray(v.team) ||
        v.team.length > 3 ||
        !v.team.every((x) => valid(x.wave, 1, v.wave - 1) && valid(x.id, 0, bn.length - 1)) ||
        (v.legend && (!["fire", "bolt", "ice"].includes(v.legend.element) || !valid(v.legend.tier, 1, 12))) ||
        (v.recruited !== undefined && !valid(v.recruited, 0, 3*v.wave)) ||
        !valid(v.defeated, 0, 1e9) ||
        !valid(v.drops, 0, 1e7) ||
        (v.offer && !Dx.has(v.offer))
      )
        return null;
      // Older saves have no slot. A wrong or repeated one is dropped, and the guardian gets the next free colour.
      const taken = new Set();
      for (const member of v.team) {
        if (validSlot(member.shadowSlot) && !taken.has(member.shadowSlot)) taken.add(member.shadowSlot);
        else delete member.shadowSlot;
      }
      return v;
    } catch {
      return null;
    }
  }
  saveCheckpoint() {
    if(this.story||this.tower||this.trial)return;
    if (this.party || this.training || this.wave < 2 || this.mode !== "playing") return;
    this.saveRecord();
    settleSlots(this.allies);
    const save = {
      stageSeed: this.stageSeed,
      wave: this.wave,
      job: this.discipline,
      realm: this.realm,
      type: this.roundWave,
      mod: this.roundMod,
      boss: this.bossIndex(this.wave),
      arts: this.loadout,
      charges: this.ultCharge,
      offer: this.offerId,
      legend: this.legend,
      drops: this.legendDrops,
      defeated: this.defeated,
      recruited: this.recruited,
      blessed: this.blessed,
      blessDue: this.blessDue,
      team: this.allies.filter((x) => x.alive).map((x) => ({ wave: x.originWave, id: x.originBoss, realm:x.originRealm, master:x.master, shadowSlot:x.shadowSlot })),
    };
    try {
      localStorage.setItem("wahaj-journey-v1", JSON.stringify(save));
    } catch {
      this.notify("تعذّر حفظ الجولة على الجهاز");
    }
  }
  resumeRun() {
    const v = this.checkpoint();
    if (!v || this.party) return false;
    this.discipline = v.job;
    if (Number.isInteger(v.stageSeed)) this.nextRunSeed = v.stageSeed;
    this.resuming = true;
    try { this.startRun(); } finally { this.resuming = false; }
    this.clearCombat();
    this.assisted = true;
    this.wave = v.wave;

    this.growRun(v.wave);
    this.runBiomes[this.planIndex(v.wave)] = v.realm;
    this.runBosses[this.planIndex(v.wave)] = v.boss;
    this.runWaves[this.planIndex(v.wave)] = v.type;
    this.runMods[this.planIndex(v.wave)] = v.mod;
    this.applyRound(v.wave, true);
    this.defeated = v.defeated;
    this.recruited = v.recruited ?? v.wave - 1;
    this.killGoal = this.goalFor(v.wave);
    this.loadout = v.arts;
    this.activeUlt = v.arts[0];
    this.ultCharge = v.charges;
    this.offerId = v.offer || null;
    this.legendDrops = v.drops;
    if (v.legend) this.equipLegend(v.legend.element, v.legend.tier);
    const kept = v.team.map((x) => x.shadowSlot);
    for (const [i, member] of v.team.entries()) {
      const ally = On(member.wave, this.lib, member.id);
      if (lateIds.includes(member.realm)) mantle(ally, member.realm);
      if (Number.isInteger(member.master) && masters[member.master]) crown(this, ally, member.master);
      ally.team = "ally";
      // A guardian without a saved colour must not take one that a later guardian has saved.
      this.fitAlly(ally, member.shadowSlot ?? [0, 1, 2].find((n) => !kept.includes(n)));
      kept[i] = ally.shadowSlot;
      ally.pos.set((i - 1) * 2.3, 0, 2.4);
      this.scene.add(ally.root);
      this.allies.push(ally);
      At(ally);
    }
    // The gifts of this run, and the one that was still on the table when the game was closed.
    this.blessed = cleanBlessings(v.blessed);
    if (this.blessed.life) growLife(this.active(), this.blessed.life);
    this.blessDue = v.blessDue === v.wave - 1 && dueAfter(v.blessDue) ? v.blessDue : 0;
    if (!this.offerId) this.fillMobs();
    this.hintT = 0;
    this.banner("استئناف الجولة", "الجولة " + this.wave, this.biomeLabel(this.wave), 1.6);
    if (!this.offerId) offerBlessing(this);
    return true;
  }
  unlockSuit(wave) {
    const reward = milestone(this.progress, wave);
    if (reward) {
      const persisted = saveProgress(this.progress);
      this.notify(english ? "✦ New outfit: " + tr(reward.name) + (persisted ? " · Find it in Daily Gift" : " · Save failed")
        : "✦ فُتح زي " + reward.name + (persisted ? " · جهّزه من الهدايا" : " · تعذّر الحفظ"));
    }
  }
  fitAlly(e, slot = freeSlot(this.allies, e)) {
    // The recruit is the very boss that was beaten: same model, crest, weapon, name and size,
    // now wearing the smoke, edge and eyes of a Shadow Summon in the colour of its slot.
    // While a borrowed guardian still holds the third colour, the recruit waits for it until that one leaves.
    if (validSlot(slot)) shroud(e, slot);
    else e.awaitsSlot = true;
    // Only its footprint shrinks, so a friendly giant never pushes the hero around.
    e.radius = Math.min(0.79, e.radius);
    e.speed = Math.min(balance.allies.speedCap, e.speed * balance.allies.speed);
    e.hp = e.maxHp = Math.round(
      this.active().maxHp * (this.isRanged(e) ? balance.allies.life.ranged : balance.allies.life.melee) * (1 + rounds.heroLevels(this).bond * balance.tree.bond),
    );
  }
  notify(message) {
    if (typeof document === "undefined") return;
    const toast = ge("#gift-toast");
    clearTimeout(this.notice);
    rich(toast, tr(message));
    toast.hidden = false;
    this.notice = setTimeout(() => (toast.hidden = true), 3200);
  }
  saveRecord() {
    noteRun(this);
    let e = { round: 0, kills: 0 };
    try {
      e = { ...e, ...JSON.parse(localStorage.getItem("wahaj-best") || "{}") };
    } catch {}
    const t = { round: Math.max(e.round || 0, this.wave), kills: Math.max(e.kills || 0, this.defeated) };
    try {
      localStorage.setItem("wahaj-best", JSON.stringify(t));
    } catch {}
  }
  previewHero(e) {
    if (((this.heroPick = e ? 2 : 0), this.mode === "title"))
      for (let t = 0; t < this.heroes.length; t++) this.heroes[t].root.visible = t === this.heroPick;
  }
  setProfile(e, t, n = this.heroWeapon, i = this.arenaSize) {
    // The guest record decides. A name it could not save is not used anywhere else either.
    const r = this.guest ? this.guest.rename(t) || this.guest.name : cleanName(t) || (e ? "نورة" : "راشد");
    ((this.avatarIndex = this.heroPick = e ? 2 : 0),
      (this.heroName = r),
      (this.heroWeapon = n === "spear" || n === "axe" ? n : "sword"),
      (this.arenaSize = i === "mid" || i === "large" ? i : "small"),
      this.pushArena());
    try {
      localStorage.setItem(
        "wahaj-profile",
        JSON.stringify({ girl: e, name: r, weapon: this.heroWeapon, size: this.arenaSize }),
      );
    } catch {}
  }
  goalFor(e) {
    if(this.trial?.power)return rounds.goal(e);
    if(this.trial?.loot)return balance.hunt.goal+e+this.trial.tier;
    if(this.trial){const {from,wave,most}=balance.trials.goal;return Math.min(most,from+Math.floor(e*wave))};
    const { first, second, from, step, most } = balance.adventure.goal;
    return (e <= 1 ? first : e === 2 ? second : Math.min(most, from + (e - 3) * step)) + (this.party?.pressure(e).quota ?? 0);
  }
  // The one who attacks may add its own fury: a boss below its last sliver hits harder.
  threat(e, owner) {
    if (this.trial?.power && owner?.enemyKind && owner.enemyKind !== "boss" && e > 0) e = balance.floors.hit;
    return Math.max(1, Math.round(e * (owner?.enrageDamageMult ?? 1) * (this.party?.pressure().hit ?? 1) * (this.trial?.power?this.trial.hit*rounds.teamSpec((this.party?.players.length||1)-1).hit:this.trial?.loot?1+balance.hunt.hit*this.trial.tier:this.tower?balance.tower.hit.from+balance.tower.hit.floor*(this.wave-1):difficulty(this.wave).power*(this.squadPlan?balance.squad.hit:1))));
  }
  claimFoes() {
    const e = this.enemies.filter((r) => r.alive && r.team !== "ally"),
      t = new Set(),
      n = new Map(),
      i = this.allies.filter((r) => r.alive);
    for (const r of i) {
      let o = null,
        a = 16 * this.arenaMul();
      for (const l of e) {
        if (t.has(l.uid)) continue;
        const c = this.dist(r.pos, l.pos);
        c < a && ((o = l), (a = c));
      }
      (!o &&
        e.length > 0 &&
        (o = e.reduce((l, c) => (this.dist(r.pos, c.pos) < this.dist(r.pos, l.pos) ? c : l))),
        o && t.add(o.uid),
        n.set(r.uid, o));
    }
    return n;
  }
  spreadAllies() {
    const e = this.active(),
      t = this.allies.filter((i) => i.alive),
      n = 3.6;
    for (const i of t) {
      const r = i.pos.x - e.pos.x,
        o = i.pos.z - e.pos.z,
        a = Math.hypot(r, o) || 0.001;
      a < n && ((i.pos.x += (r / a) * (n - a)), (i.pos.z += (o / a) * (n - a)));
    }
    for (let i = 0; i < t.length; i++)
      for (let r = i + 1; r < t.length; r++) {
        const o = t[i],
          a = t[r],
          l = a.pos.x - o.pos.x,
          c = a.pos.z - o.pos.z,
          h = Math.hypot(l, c) || 0.001;
        if (h >= n) continue;
        const u = (n - h) * 0.5;
        ((o.pos.x -= (l / h) * u),
          (o.pos.z -= (c / h) * u),
          (a.pos.x += (l / h) * u),
          (a.pos.z += (c / h) * u));
      }
  }
  updateAllies(e) {
    const t = this.claimFoes(),
      solo = this.soloAdventure(),
      n = Math.max(1, this.allies.filter((i) => i.alive).length);
    for (const i of this.allies) {
      if (i === this.possessed) continue;
      if (!i.alive) {
        ((i.dying += e), (i.anim = "dead"), (i.animT += e), i.dying > 1.15 && (i.remove = !0));
        continue;
      }
      (i.flash > 0 && (i.flash = Math.max(0, i.flash - e * 4)), (i.aiT += e));
      const r = t.get(i.uid) ?? null,
        o = this.allies.indexOf(i),
        a = this.isRanged(i);
      let l = 0,
        c = 0;
      if (r) {
        const g = Math.atan2(i.pos.x - r.pos.x, i.pos.z - r.pos.z),
          _ = a ? g + Math.sin(this.simClock * 1.3 + i.phase) * 0.55 : g + (o % 2 === 0 ? 1.05 : -1.05),
          m = a ? 6.2 : 2.05;
        ((l = r.pos.x + Math.sin(_) * m), (c = r.pos.z + Math.cos(_) * m));
      } else {
        const g = ((o + 0.5) / n) * Math.PI * 2 + this.simClock * 0.18;
        ((l = Math.sin(g) * 6.8 * this.reachMul()), (c = Math.cos(g) * 6.8 * this.reachMul()));
      }
      if (r && steer(this, i, r, e)) {
        i.pos.x += i.vel.x * e;
        i.pos.z += i.vel.z * e;
        continue;
      }
      const h = l - i.pos.x,
        u = c - i.pos.z,
        d = Math.hypot(h, u) || 1e-4,
        p = r ? this.dist(i.pos, r.pos) : 99;
      if (d > 0.85) {
        const g = Math.min(d, i.speed * 1.15 * e);
        ((i.pos.x += (h / d) * g),
          (i.pos.z += (u / d) * g),
          (i.yaw = Yi(i.yaw, Math.atan2(h, u), e, 7)),
          (i.anim = "run"));
      } else
        (r && (i.yaw = Yi(i.yaw, Math.atan2(r.pos.x - i.pos.x, r.pos.z - i.pos.z), e, 8)), (i.anim = "idle"));
      if (r)
        if (a && p > 4.6 && p < 8.4 && i.aiT > 1.05) {
          ((i.aiT = 0), (i.anim = "attack"), (i.yaw = Math.atan2(r.pos.x - i.pos.x, r.pos.z - i.pos.z)));
          const g = new R(r.pos.x - i.pos.x, 0, r.pos.z - i.pos.z);
          this.assistStrike(i);
          this.launch(vt(i.pos, 1.25), g.normalize(), solo?balance.allies.shot.solo:balance.allies.shot.team, i.uid);
        } else
          !a &&
            p < 2.55 &&
            i.aiT > 0.62 &&
            ((i.aiT = 0),
            (i.anim = "attack"),
            (i.atkStep = 1),
            (i.yaw = Math.atan2(r.pos.x - i.pos.x, r.pos.z - i.pos.z)),
            this.damage(r, solo?balance.allies.melee.solo:balance.allies.melee.team, i.pos, 2.4, 0.14, 1, 0, this.bondTone(i), null, !1, false, null),
            this.assistStrike(i) ? this.vfx.slash(i.pos, i.yaw, this.bondTone(i), 2.4, 2.3, 1) : this.vfx.slash(i.pos, i.yaw, this.bondTone(i), 1.2, 1.6, 0));
    }
    this.spreadAllies();
    this.fuseAllies(e);
  }
  // The colour of everything a guardian throws. Its own accent may be the red or orange of a boss.
  bondTone(unit) {
    return shrouded(unit) ? bondTones[unit.shadowSlot] : bondBlue;
  }
  // The colour of a blow, whoever moves the body. A guardian the player has borrowed still fights in its bond
  // colour, not in the red or orange it wore as a boss. unit.accent itself never changes.
  attackTone(unit) {
    return shrouded(unit) ? this.bondTone(unit) : unit.accent;
  }
  // Every fourth blow of a guardian is its signature. It hits as hard as the others; it only shows.
  assistStrike(unit) {
    unit.blows = (unit.blows || 0) + 1;
    if (unit.blows % 4) return false;
    this.assistCue(unit);
    return true;
  }
  // An assist, in under half a second: the edge flares, one ring leaves the feet, sparks rise from the crest and
  // two short notes sound. Only pooled effects, no text.
  assistCue(unit) {
    if (unit.assistAt > this.simClock) return;
    unit.assistAt = this.simClock + .9;
    const tone = this.bondTone(unit);
    unit.flareT = flareTime;
    this.vfx.ring(unit.pos, tone, .3, unit.enemyKind === "boss" ? 2.4 : 1.7, .28);
    this.vfx.crest?.(unit, tone);
    if (this.nextAssistNote > this.simClock) return;
    this.nextAssistNote = this.simClock + .7;
    xt(.11, 620, 930, "triangle", .045);
    xt(.16, 930, 1240, "sine", .035, .07);
  }
  fuseAllies(dt) {
    if (this.phase === "celebrate") return;
    const pair = this.allies.filter((ally) => ally.alive && !ally.driven);
    if (pair.length < 2) return;
    this.fusionT -= dt;
    if (this.fusionT > 0) return;
    const hero = this.pilot(),
      target = this.nearestFoe(hero.pos, 22);
    if (!target) return;
    this.fusionT = 6;
    const index = this.fusionIndex % pair.length,
      first = pair[index],
      second = pair[(index + 1) % pair.length],
      type = resonance(first, second);
    for (const ally of [first, second]) this.assistCue(ally);
    this.vfx.popup(vt(hero.pos, 2), type);
    if (type === "شمس الشفاء") {
      for (const ally of this.friendlies())
        ally.hp = Math.min(ally.maxHp, ally.hp + Math.ceil(ally.maxHp * balance.allies.bondHeal));
      Ye.heal();
    } else {
      const freeze = type === "صقيع الغسق";
      for (const foe of this.enemies)
        if (foe.alive && this.dist(target.pos, foe.pos) < 4.8) {
          if (freeze) this.chill.set(foe.uid, 2.4);
          this.vfx.element(freeze ? "ice" : "bolt", foe.pos, hero.pos);
          this.damage(foe, freeze ? balance.allies.bondFrost : balance.allies.bondThunder, hero.pos, 2, 0.2, 2, 0, this.bondTone(first), null, false, false, null);
        }
    }
    this.fusionIndex = (this.fusionIndex + 1) % pair.length;
  }
  maybeDropPotion(e) {
    if (this.potions.length >= 3) return;
    const kind = this.party?.potionDrop(this.roundMod === "potions");
    if (this.party && !kind) return;
    const t = this.active(),
      n = e.clone();
    ((n.x += (Math.random() - 0.5) * 0.8), (n.z += (Math.random() - 0.5) * 0.8), this.clampPos(n, 0.3));
    if (kind) return this.spawnPotion(n, kind);
    const i = this.roundMod === "potions";
    if (Math.random() < (i ? 0.16 : 0.08)) {
      this.spawnPotion(n, "power");
      return;
    }
    (!(t.alive && t.hp < t.maxHp * (this.soloAdventure()?.32:.55) && this.potions.length === 0) && Math.random() >= (i ? 0.5 : this.soloAdventure()?.14:.25)) ||
      this.spawnPotion(n, "heal");
  }
  spawnPotion(e, t = "heal") {
    const n = t === "heal" && Math.random() < 0.45,
      i = t === "power" ? "#ffd56a" : n ? "#ff4d5a" : "#3dce6a",
      r = new Qe(),
      o = new We({
        color: "#f4fff8",
        transparent: !0,
        opacity: 0.42,
        roughness: 0.12,
        emissive: i,
        emissiveIntensity: 0.35,
      }),
      a = new We({ color: i, emissive: i, emissiveIntensity: 0.85, roughness: 0.35 }),
      l = new We({ color: "#d8a15a", roughness: 0.8 }),
      c = onePass(new De({ color: i, transparent: !0, opacity: 0.85, side: at, depthWrite: !1, toneMapped: !1 }));
    for (const _ of [o, a, l, c]) _.userData.owned = !0;
    const h = new ne(Ox, o);
    h.position.y = 0.62;
    const u = new ne(Bx, a);
    u.position.y = 0.56;
    const d = new ne(zx, o);
    d.position.y = 0.9;
    const p = new ne(Hx, l);
    p.position.y = 1.02;
    const g = new ne(Vx, c);
    ((g.rotation.x = -Math.PI / 2),
      (g.position.y = 0.08),
      r.add(h, u, d, p, g),
      r.scale.setScalar(1.45),
      r.position.copy(e),
      this.scene.add(r),
      this.potions.push({ group: r, pos: e.clone(), life: 22, kind: t }));
  }
  updatePotions(e) {
    const t = this.pilot(),
      n = [];
    for (const i of this.potions) {
      i.life -= e;
      const r = 0.08 + Math.sin(this.simClock * 3.2 + i.pos.x) * 0.1;
      (i.group.position.set(i.pos.x, r + groundHeight(this.scene, i.pos.x), i.pos.z), (i.group.rotation.y += e * 1.4));
      const o = i.life > 3 || Math.sin(i.life * 22) > 0;
      const collector = this.party ? this.party.potionRecipient(i)
        : t.alive && this.dist(t.pos, i.pos) <= 1.8 ? this : null;
      i.group.visible = o;
      if (collector) {
        collector.collectPotion(i.pos, i.kind);
        this.disposePotion(i.group);
        continue;
      }
      if (i.life <= 0) {
        this.disposePotion(i.group);
        continue;
      }
      n.push(i);
    }
    this.potions = n;
  }
  collectPotion(e, t) {
    const n = this.pilot();
    if (t === "power") {
      ((this.rageT = 6),
        this.banner("غضب البطل!", "+قوة وسرعة", "", 1.1),
        this.vfx.burst(e, new ie("#ffd56a"), 16, 4),
        this.vfx.ring(n.pos, new ie("#ffd56a"), 0.2, 1.8, 0.4),
        Ye.perfect());
      return;
    }
    const i = Math.round(n.maxHp * 0.2);
    ((n.hp = Math.min(n.maxHp, n.hp + i)),
      this.vfx.number(vt(n.pos, 1.7), `+${i}`, "heal"),
      this.vfx.burst(e, new ie("#7dffb0"), 12, 3));
    for (const r of this.allies) {
      if (!r.alive) continue;
      const o = Math.round(r.maxHp * 0.1);
      r.hp = Math.min(r.maxHp, r.hp + o);
    }
    Ye.heal();
  }
  disposePotion(e) {
    e.removeFromParent();
    freeMaterials([e], (m) => m.userData.owned);
  }
  clearPotions() {
    for (const e of this.potions) this.disposePotion(e.group);
    this.potions = [];
  }
  debugUltimate() {
    ((this.killGoal = 99), (this.ultCharge[0] = 100), (this.offerId = null), this.tryUlt(0));
  }
  debugUnlockPath() {
    const e = () => this.loadout.map((i) => Bn(i).short);
    ((this.mode = "playing"), (this.wave = 2), (this.offerId = null), this.advanceRound());
    const t = e();
    ((this.wave = 4), (this.offerId = null), this.advanceRound());
    const n = e();
    return (
      (this.wave = 6),
      (this.offerId = null),
      this.advanceRound(),
      { two: t, three: n, offer: this.offerId ? Bn(this.offerId).short : "" }
    );
  }
  debugWeapon(e) {
    return ((this.heroWeapon = e), ko(this.active(), e, this.lib), this.active().style);
  }
  debugShowPotion() {
    const e = this.active();
    (this.forward(e.yaw, Ee), this.spawnPotion(new R(e.pos.x + Ee.x * 2.5, 0, e.pos.z + Ee.z * 2.5)));
  }
  debugHurtDrop() {
    const e = this.active();
    return (
      (e.hp = Math.round(e.maxHp * 0.4)),
      this.spawnPotion(new R(e.pos.x + 0.5, 0, e.pos.z + 0.4)),
      e.hp
    );
  }
  foeHpSum() {
    return this.enemies.filter((e) => e.alive && e.team !== "ally").reduce((e, t) => e + t.hp, 0);
  }
  potionCount() {
    return this.potions.length;
  }
  arenaMul() {
    return arenaSpread * this.sizeMul();
  }
  // For whatever is measured from a fighter instead of from the walls.
  reachMul() {
    return reachSpread * this.sizeMul();
  }
  sizeMul() {
    return this.arenaSize === "large" ? 1.75 : this.arenaSize === "mid" ? 1.35 : 1;
  }
  arenaRadius() {
    if(this.shard?.road)return 38;
    return Fr * this.arenaMul();
  }
  pushArena() {
    (this.onSize(this.arenaMul()), (this.snapCam = !0));
  }
  bladeTint(e) {
    if (shrouded(e)) return this.bondTone(e);
    return e.trail??(this.legend ? new ie(Gt[this.legend.element]) : e.accent);
  }
  legendTitle(e = this.legend) {
    if (!e) return "";
    const t = e.tier > 1 ? ` +${e.tier - 1}` : "";
    return `${tr($c[e.element])}${t}`;
  }
  attackRate(e) {
    const t = this.frost.get(e.uid);
    return (t && t.freeze > 0 ? 0 : t && t.t > 0 ? 0.65 : 1) * tempo(e);
  }
  imprintLegend(e, hand) {
    const t = this.legend;
    if (!t) return;
    const n = e.enemyKind === "boss" ? 0.6 : 1,
      i = 0.85 + t.tier * 0.15;
    if (t.element === "fire") {
      ((e.burnOwner = this.active()), (e.burnHand = hand), this.burn.set(e.uid, 3 * n * i), this.markStatus(e, Gt.fire));
      return;
    }
    if (t.element === "bolt") {
      (this.shock.set(e.uid, 2.5 * n * i),
        this.markStatus(e, Gt.bolt),
        Math.random() < Math.min(0.45, 0.16 + t.tier * 0.08) && this.chainShock(e, t.tier, hand));
      return;
    }
    const r = this.frost.get(e.uid) ?? { t: 0, stacks: 0, freeze: 0 };
    ((r.t = 3 * n * i),
      (r.stacks += 1),
      r.stacks >= 3 && !(e.thawUntil>this.simClock) &&
        ((e.thawUntil=this.simClock+(n>0.7?1.6:3.1)),
        (r.freeze = Math.max(r.freeze, n > 0.7 ? 1 : 0.55)),
        (r.stacks = 0),
        this.vfx.ring(e.pos, new ie(Gt.ice), 0.15, 1.1, 0.35)),
      this.frost.set(e.uid, r),
      this.markStatus(e, Gt.ice));
  }
  chainShock(e, t, hand) {
    const n = this.enemies
      .filter((i) => i.alive && i.team !== "ally" && i !== e && this.dist(i.pos, e.pos) <= 3.6)
      .slice(0, t > 1 ? 2 : 1);
    for (const i of n)
      (this.vfx.lightningStrike(i.pos.x, i.pos.z, Gt.bolt),
        this.damage(i, balance.combat.shock.base + t * balance.combat.shock.perTier, e.pos, 1.2, 0.16, 1, 0, new ie(Gt.bolt), null, !1, !1, undefined, undefined, hand),
        this.shock.set(i.uid, 1.2),
        this.markStatus(i, Gt.bolt));
  }
  markStatus(e, t) {
    const n = partOf(e, "status-pip");
    n && ((n.visible = !0), n.material.color.set(t));
  }
  tickStatus(e) {
    this.burnAcc += e;
    const t = this.burnAcc >= 0.5;
    t && (this.burnAcc = 0);
    for (const n of this.enemies) {
      if (!n.alive || n.team === "ally") continue;
      const i = this.burn.get(n.uid) ?? 0;
      if (i > 0) {
        const h = i - e;
        (h <= 0 ? this.burn.delete(n.uid) : this.burn.set(n.uid, h),
          t &&
            this.damage(
              n,
              (n.enemyKind === "boss" ? balance.combat.burn.boss : balance.combat.burn.mob) * (this.soloAdventure()?Math.min(5,this.legend?.tier??1):(this.legend?.tier??1)),
              n.pos,
              0.1,
              0,
              0,
              0,
              new ie(Gt.fire),
              null,
              !1,
              false,
              n.burnOwner ?? null,
              undefined,
              n.burnHand,
            ),
          Math.random() < 0.35 && this.vfx.spark(vt(n.pos, 1.1), new ie(Gt.fire)));
      }
      const r = this.shock.get(n.uid) ?? 0;
      if (r > 0) {
        const h = r - e;
        (h <= 0 ? this.shock.delete(n.uid) : this.shock.set(n.uid, h),
          Math.random() < 0.25 && this.vfx.spark(vt(n.pos, 1.2), new ie(Gt.bolt)));
      }
      const o = this.frost.get(n.uid);
      o &&
        ((o.t = Math.max(0, o.t - e)),
        (o.freeze = Math.max(0, o.freeze - e)),
        (o.lock = Math.max(0,(o.lock||0)-e)),
        o.t <= 0 && o.freeze <= 0 && !o.lock
          ? this.frost.delete(n.uid)
          : o.t>0 && Math.random() < 0.2 && this.vfx.spark(vt(n.pos, 1), new ie(Gt.ice)));
      const a = (this.burn.get(n.uid) ?? 0) > 0,
        l = (this.shock.get(n.uid) ?? 0) > 0,
        c = o?.t>0;
      if (!a && !l && !c) {
        const h = partOf(n, "status-pip");
        h && (h.visible = !1);
      }
    }
  }
  openRelic(item){
    if(!this.drops.includes(item))return;
    this.equipLegend(item.element,item.tier);
    this.vfx.burst(item.pos,new ie("#ffc854"),14,4);
    xt(.14,520,784,"triangle",.09);xt(.27,784,1046,"sine",.08,.1);
    this.disposeDrop(item.group);
    this.drops=this.drops.filter(x=>x!==item);
  }
  dropLegend(e) {
    if (this.drops.length > 0) this.clearDrops();
    const n = ["fire", "bolt", "ice"][this.legendDrops % 3],
      i = Math.min(12, 1 + Math.floor(this.legendDrops / 3) + rounds.heroLevels(this).forge);
    this.legendDrops += 1;
    const r = Gt[n],
      o = new Qe(),
      a = signatureWeapon(this.active(), this.heroWeapon);
    a.traverse((mesh) => {
      if (mesh.isMesh && mesh.material.emissive) {   // an unlit glowing edge keeps its own colour
        mesh.material.emissive.set(r);
        mesh.material.emissiveIntensity = 0.8;
      }
    });
    dyeScythe(a, { element: r });
    const chest=this.soloAdventure();
    a.position.y = chest?1.33:0.85;
    a.scale.setScalar(chest?.57:.85);
    if(chest){
      const body=Bo(0x39182d,0x32102e),brass=Bo(0xffb437,0xff871c);
      const plate=(x,y,z,w,h,d,mat)=>{
        const piece=new ne(Kt.box,mat);piece.position.set(x,y,z);
        piece.scale.set(w/.28,h/.16,d/.34);o.add(piece);
      };
      o.name="loot-chest";
      plate(0,.44,0,1.42,.86,1,body);
      plate(0,.61,0,1.48,.09,1.05,brass);
      for(const sign of [-1,1]){
        plate(sign*.52,.45,0,.13,.92,1.07,brass);
        plate(0,.54,sign*.54,.24,.31,.085,brass);
      }
    }
    const l = new De({
        color: r,
        transparent: !0,
        opacity: 0.38,
        depthWrite: !1,
        blending: $t,
        toneMapped: !1,
      }),
      c = new ne(Fx, l);
    c.position.y = 1.15;
    const h = onePass(new De({ color: r, transparent: !0, opacity: 0.85, side: at, depthWrite: !1, toneMapped: !1 })),
      u = new ne(kx, h);
    ((u.rotation.x = -Math.PI / 2), (u.position.y = 0.08), o.add(a, c, u));
    const d = e.clone();
    if(chest&&(this.dist(d,this.active().pos)<2.2||this.dist(d,this.active().pos)>3.6)){
      const h=this.active().pos,angle=Math.atan2(-h.x,-h.z);
      d.set(h.x+2.45*Math.sin(angle),0,h.z+2.45*Math.cos(angle));
    }
    (this.clampPos(d, 0.4),
      o.position.copy(d),
      this.scene.add(o),
      this.drops.push({ group: o, chest, pos: d, life: 28, element: n, tier: i }),
      this.banner($c[n], "سقط من الزعيم", "", 1.2));
    if(chest){
      const gold=new ie(0xffca46);
      this.vfx.ring(d,gold,.35,2.35,.52);
      this.vfx.burst(d,gold,preferences.motion?14:5,3.4);
    }
  }
  updateDrops(e) {
    const t = this.pilot(),
      n = [];
    for (const i of this.drops) {
      i.life -= e;
      const r = 0.15 + Math.sin(this.simClock * 3 + i.pos.x) * 0.12;
      if (
        (i.group.position.set(i.pos.x, r + groundHeight(this.scene, i.pos.x), i.pos.z),
        (i.group.rotation.y += e * 1.6),
        this.party
          ? this.party.players.some((p) => p.hero.alive && this.dist(p.hero.pos, i.pos) <= 1.8)
          : t.alive && this.dist(t.pos, i.pos) <= 1.8)
      ) {
        if(i.chest){
          this.openRelic(i);continue;
        }
        if (this.authoritative && this.party) {
          const winner=this.party.players.find(p=>p.hero.alive && this.dist(p.hero.pos,i.pos)<=1.8);
          winner.controller.equipLegend(i.element,i.tier);
        } else {
          this.equipLegend(i.element,i.tier);
          for (const player of this.remoteFighters) player.controller.tintHeldWeapon();
        }
        this.disposeDrop(i.group);
        continue;
      }
      if (i.life <= 0) {
        this.disposeDrop(i.group);
        continue;
      }
      n.push(i);
    }
    this.drops = n;
  }
  equipLegend(e, t) {
    t = Math.min(12, Math.max(t, this.legend?.tier || 1));
    ((this.legend = { element: e, tier: t }),
      (this.legendLabel = this.legendTitle()),
      this.tintHeldWeapon(),
      this.legendBanner(e, t, 1.3),
      Ye.perfect());
  }
  // The text is for this screen. The reward beside it names the weapon without a language, for a joined one.
  legendBanner(element, tier, time) {
    this.banner(
      this.legendTitle({ element, tier }),
      "تم التجهيز",
      element === "fire" ? "حرق عند الضربة" : element === "bolt" ? "صعق عند الضربة" : "صقيع عند الضربة",
      time,
      "",
      ["legend", element, tier],
    );
  }
  tintHeldWeapon(hero=this.active(), legend=this.legend) {
    const n = hero.rig;
    if (!n || !legend) return;
    const i = Gt[legend.element];
    const seen = new Set();
    n.traverse((r) => {
      const o = r;
      if (!o.isMesh || !o.material?.userData?.forged || seen.has(o.material) || o.name.startsWith("scythe-")) return;
      seen.add(o.material);
      const a = Array.isArray(o.material) ? o.material : [o.material];
      if (
        ((o.material = a.map((l) => {
          const c = l;
          return (
            c instanceof We &&
              (c.emissive.set(i), (c.emissiveIntensity = 0.8), c.color.lerp(new ie(i), 0.55)),
            c
          );
        })),
        !Array.isArray(o.material) || o.material.length === 1)
      ) {
        const l = Array.isArray(o.material) ? o.material[0] : o.material;
        o.material = l;
      }
    });
    dyeScythe(weaponShape(hero.grip), { element: i });
  }
  disposeDrop(e) {
    e.removeFromParent();
    freeMaterials([e]);
  }
  clearDrops() {
    for (const e of this.drops) this.disposeDrop(e.group);
    this.drops = [];
  }
  debugArena(e) {
    return ((this.arenaSize = e), this.pushArena(), Math.round(this.arenaRadius() * 100) / 100);
  }
  debugOpenSoul() {
    for (
      this.mode = "playing",
        this.soulUsed = !1,
        this.possessed && (this.possessed.driven = !1),
        this.possessed = null;
      this.allies.filter((t) => t.alive).length < 2;
    ) {
      const t = On(this.allies.length + 1, this.lib);
      ((t.team = "ally"),
        (t.hp = 90 + this.allies.length * 50),
        (t.maxHp = t.hp),
        t.pos.set(1.8 + this.allies.length * 1.4, 0, -1.1),
        this.scene.add(t.root),
        this.allies.push(t),
        At(t));
    }
    const e = this.active();
    return (
      (e.alive = !0),
      (e.hp = 1),
      (e.anim = "hit"),
      (e.root.visible = !0),
      (this.soulT = 5),
      this.banner("", "اختر روحًا تكمل بها القتال", "", 5),
      this.soulCards().length
    );
  }
  debugPlaySoul() {
    this.soulT <= 0 && this.debugOpenSoul();
    const e = this.strongestSoul()?.uid ?? "";
    this.chooseSoul(e);
    const t = this.pilot();
    ((t.anim = "attack"), (t.atkStep = 0));
    const n = swingFor(t.job, 0);
    ((n.t = 0.08), (t.swing = n), t.vel.set(-1.4, 0, -1.4), At(t));
    const i = t.marker.material.color.getHexString();
    return `${t.name}|${i}`;
  }
  debugEclipse() {
    if (
      ((this.mode = "playing"),
      (this.roundMod = "eclipse"),
      (this.eclipseOn = !0),
      (this.combo = 12),
      (this.glow = 12),
      this.onEclipse(!0),
      this.enemies.filter((e) => e.alive && e.team !== "ally").length < 2 &&
        (this.spawnEnemy("swarmer", 2.5, -2.3), this.spawnEnemy("brute", -2.3, -1.4)),
      !this.allies.some((e) => e.alive))
    ) {
      const e = On(2, this.lib);
      ((e.team = "ally"), e.pos.set(-1.7, 0, 1.5), this.scene.add(e.root), this.allies.push(e), At(e));
    }
    return this.eclipseOn;
  }
  debugBurn() {
    const e = this.enemies.find((t) => t.alive && t.team !== "ally");
    return e
      ? ((this.legend = { element: "fire", tier: 1 }),
        (this.legendLabel = this.legendTitle()),
        this.tintHeldWeapon(),
        this.damage(e, 8, this.active().pos, 0.2, 0.05, 1, 0, this.active().accent, null, !1, !0),
        Math.round((this.burn.get(e.uid) ?? 0) * 10) / 10)
      : 0;
  }
  nudgeZoom(e) {
    this.setZoom(this.zoomUser + (e > 0 ? 0.1 : -0.1));
  }
  setZoom(e) {
    const t = Math.round(Math.min(1.75, Math.max(0.75, e)) * 100) / 100;
    this.zoomUser = t;
    this.onZoom?.(t);
    return t;
  }
  // The camera rig replaces this with the framing of the view in use.
  resetZoom() {
    return this.setZoom(1);
  }
  backToTitle() {
    this.endLessons(true);
    this.lines = [];
    clearLoot(this);this.trial=null;
    endTrail(this);this.dawn=false;this.shard=null;this.reading=false;this.story=false;this.tower=false;
    this.training = this.inspecting = false;
    ((this.paused = !1),
      (this.rageT = 0),
      (this.stormT = 0),
      (this.offerId = null),
      this.clearCombat(),
      (this.mode = "title"),
      (this.shotHold = !1),
      (this.snapCam = !0));
  }
  activeMeteors() {
    return this.meteors.filter((e) => e.on).length;
  }
  foeDots() {
    return this.enemies.filter((e) => e.alive && e.team !== "ally").map((e) => ({ x: e.pos.x, z: e.pos.z }));
  }
  vortexAt() {
    return this.vortex.visible ? { x: this.vortexPos.x, z: this.vortexPos.z } : null;
  }
  debugArm(e) {
    this.debugWeapon(e);
    const t = jc(e);
    return (
      this.loadout.length === 0 ? this.loadout.push(t) : (this.loadout[0] = t),
      this.ultCharge.length === 0 ? this.ultCharge.push(100) : (this.ultCharge[0] = 100),
      (this.activeUlt = t),
      (this.stormT = 0),
      (this.activeSlot = -1),
      (this.offerId = null),
      (this.vortex.visible = !1),
      Bn(t).short
    );
  }
  debugDropPower() {
    const e = this.active();
    this.spawnPotion(e.pos.clone(), "power");
  }
  debugCrit() {
    const e = this.enemies.find((n) => n.alive && n.team !== "ally");
    if (!e) return 0;
    e.hp = 500;
    const t = e.hp;
    return (
      (this.forceCrit = !0),
      this.damage(e, 20, this.active().pos, 0.2, 0.05, 1, 0, this.active().accent, null, !1, !0),
      t - e.hp
    );
  }
  makeVortex() {
    const e = new Qe(),
      t = new De({
        color: "#c06bff",
        transparent: !0,
        opacity: 0.9,
        side: at,
        depthWrite: !1,
        toneMapped: !1,
      }),
      n = new De({
        color: "#ffd56a",
        transparent: !0,
        opacity: 0.95,
        side: at,
        depthWrite: !1,
        toneMapped: !1,
      }),
      i = new ne(new on(2.15, 0.09, 8, 28), t);
    i.rotation.x = Math.PI / 2;
    const r = new ne(new on(1.65, 0.11, 8, 28), t);
    r.position.y = 1.45;
    const o = new ne(new on(1.05, 0.07, 6, 22), n);
    o.position.y = 1.45;
    const a = new ne(new Tn(0.42, 12, 10), n);
    ((a.position.y = 1.45), e.add(i, r, o, a));
    for (let l = 0; l < 4; l++) {
      const c = new ne(new cs(0.16, 0), n),
        h = (l / 4) * Math.PI * 2;
      (c.position.set(Math.cos(h) * 1.55, 0.85, Math.sin(h) * 1.55), e.add(c));
    }
    return ((e.visible = !1), this.scene.add(e), e);
  }
  makeRageRing() {
    const e = new Qe(),
      t = new De({
        color: "#ffd56a",
        transparent: !0,
        opacity: 0.82,
        side: at,
        depthWrite: !1,
        toneMapped: !1,
      }),
      n = new ne(new _n(0.72, 0.9, 28), t);
    n.rotation.x = -Math.PI / 2;
    const i = new ne(new on(0.58, 0.035, 6, 18), t);
    return ((i.position.y = 0.95), e.add(n, i), (e.visible = !1), this.scene.add(e), e);
  }
  makeMeteors() {
    const e = new jr(0.42, 0),
      t = new De({ color: "#ff6a1a", toneMapped: !1 });
    for (let n = 0; n < 8; n++) {
      const i = new ne(e, t);
      ((i.visible = !1),
        (i.castShadow = !1),
        this.scene.add(i),
        this.meteors.push({ mesh: i, x: 0, z: 0, y: 8, on: !1, power: 48 }));
    }
  }
  poseRage(e) {
    const t = this.pilot(),
      n = this.helm().rageT > 0 && t.alive && this.mode !== "title";
    ((this.rageRing.visible = n),
      n && (this.rageRing.position.set(t.pos.x, 0.05, t.pos.z), (this.rageRing.rotation.y += e * 2.2)));
  }
  rainMeteors() {
    const e = this.ultHero(),
      t = this.enemies
        .filter((r) => r.alive && r.team !== "ally" && this.dist(e.pos, r.pos) <= 16)
        .sort((r, o) => this.dist(e.pos, r.pos) - this.dist(e.pos, o.pos))
        .slice(0, 4),
      n = t.length
        ? t.map((r) => ({
            x: r.pos.x + (Math.random() - 0.5) * 0.7,
            z: r.pos.z + (Math.random() - 0.5) * 0.7,
          }))
        : [0, 1, 2].map((r) => ({
            x: e.pos.x + Math.sin(r * 2.1) * 2.5,
            z: e.pos.z + Math.cos(r * 2.1) * 2.5,
          })),
      i = 1 + Math.sqrt(Math.max(0, this.wave - 1)) * 0.09;
    for (const r of n) this.launchMeteor(r.x, r.z, Math.round(balance.ultimate.meteor * i));
    ((this.poke = 0.08), (this.pokeAmp = 0.16), Ye.skill("slam"));
  }
  launchMeteor(e, t, n) {
    const i = this.meteors.find((r) => !r.on) ?? this.meteors[0];
    this.vfx.element("volcano", new R(e, 0, t), this.ultHero().pos);
    ((i.on = !0),
      (i.hand = this.ultHand),
      (i.x = e),
      (i.z = t),
      (i.y = 8.4),
      (i.power = n),
      (i.mesh.visible = !0),
      i.mesh.position.set(e, i.y, t));
  }
  tickMeteors(e) {
    for (const t of this.meteors)
      t.on &&
        ((t.y -= 18 * e),
        t.mesh.position.set(t.x, t.y, t.z),
        (t.mesh.rotation.x += e * 7),
        (t.mesh.rotation.z += e * 4),
        Math.random() < 0.55 && this.vfx.spark(t.mesh.position, new ie("#ffb15a")),
        !(t.y > 0.35) && ((t.on = !1), (t.mesh.visible = !1), this.meteorImpact(t.x, t.z, t.power, t.hand)));
  }
  meteorImpact(e, t, n, hand) {
    const i = new R(e, 0, t),
      r = new ie("#ff6a1a");
    (this.vfx.shockwave(i, r, 2.5),
      this.vfx.ring(i, new ie("#ffd27a"), 0.12, 1.7, 0.55),
      (this.poke = 0.08),
      (this.pokeAmp = 0.18),
      Ye.skill("slam"));
    for (const o of this.enemies) {
      if (!o.alive || o.team === "ally" || this.dist(o.pos, i) > 1.8 + o.radius) continue;
      const a = o.enemyKind === "boss";
      this.damage(o, a ? Math.round(n * balance.ultimate.meteorBoss) : n, i, a ? 2.2 : 3.4, 0.22, 2, 0, r, null, !1, !1, undefined, undefined, hand);
    }
  }
  crushTick() {
    const e = this.vortexPos,
      t = new ie("#c06bff"),
      n = this.enemies.filter((r) => r.alive && r.team !== "ally" && this.dist(r.pos, e) <= 7.6);
    if (n.length === 0) return;
    (this.vfx.element("gravity", e, e), (this.poke = 0.08), (this.pokeAmp = 0.14));
    const i = 1 + Math.sqrt(Math.max(0, this.wave - 1)) * balance.ultimate.growth;
    for (const r of n) {
      const o = r.enemyKind === "boss",
        a = Math.round((o ? balance.ultimate.crush.boss : balance.ultimate.crush.mob) * i);
      (this.damage(r, a, e, 0.4, 0.12, 1, 0, t, null, !1, !1, undefined, undefined, this.ultHand), this.vfx.spark(vt(r.pos, 1.1), t));
    }
  }
  pullVortex(e) {
    if (this.stormT <= 0 || this.activeUlt !== "gravity" || !this.vortex.visible) return;
    const t = this.vortexPos.x,
      n = this.vortexPos.z;
    for (const r of this.enemies) {
      if (!r.alive || r.team === "ally") continue;
      const o = t - r.pos.x,
        a = n - r.pos.z,
        l = Math.hypot(o, a) || 1e-4;
      if (l > 9.4 || l < 0.4) continue;
      const h = (r.enemyKind === "boss" ? 3.1 : 12) * (1 - l / 12);
      ((r.vel.x = (o / l) * Math.max(1.4, h)),
        (r.vel.z = (a / l) * Math.max(1.4, h)),
        (r.pos.x += r.vel.x * e),
        (r.pos.z += r.vel.z * e));
    }
    (this.vortex.position.set(t, 0, n), (this.vortex.rotation.y += e * 2.8));
    const i = 1 + Math.sin(this.simClock * 9) * 0.06;
    this.vortex.scale.setScalar(i);
  }
  supernova() {
    const e = this.vortexPos.clone(),
      t = new ie("#e7b4ff");
    (this.vfx.shockwave(e, t, 6.4),
      this.vfx.ring(e, new ie("#ffd56a"), 0.18, 5.6, 0.5),
      (this.poke = 0.08),
      (this.pokeAmp = 0.28),
      (this.shake = Math.min(0.7, this.shake + 0.22)),
      Ye.skill("slam"));
    for (const n of this.enemies) {
      if (!n.alive || n.team === "ally" || this.dist(n.pos, e) > 7.8) continue;
      const i = n.enemyKind === "boss";
      this.damage(n, i ? balance.ultimate.supernova.boss : balance.ultimate.supernova.mob, e, i ? 4 : 11, 0.4, 3, 0, t, null, !1, !1, undefined, undefined, this.ultHand);
    }
  }
  poseSolo() {
    (this.clearCombat(), (this.phase = "hunt"), (this.wave = 1), (this.kills = 0), (this.killGoal = 7));
    const e = this.active();
    (e.pos.set(0, 0, 0), (e.yaw = sn));
    const t = Math.sin(e.yaw),
      n = Math.cos(e.yaw),
      i = n,
      r = -t,
      o = [
        [2.2, -1.1, "swarmer"],
        [2.4, 1.15, "swarmer"],
        [3.3, 0.1, "brute"],
        [3.6, -0.2, "caster"],
      ];
    for (const [l, c, h] of o) {
      const u = this.spawnEnemy(h, t * l + i * c, n * l + r * c);
      u.anim = "attack";
    }
    ((e.anim = "attack"), (e.atkStep = 2));
    const a = swingFor(e.job, 2);
    ((a.t = 0.2),
      (a.fx = !0),
      (a.hit = !0),
      (e.swing = a),
      this.vfx.slash(e.pos, e.yaw, e.accent, a.arc, a.range + 0.35, 2));
  }
  poseCombo() {
    this.poseSolo();
    const e = this.active();
    e.atkStep = 1;
    const t = swingFor(e.job, 1);
    ((t.t = 0.12),
      (t.fx = !0),
      (t.hit = !0),
      (e.swing = t),
      (e.anim = "attack"),
      (this.charge = 68),
      this.vfx.slash(e.pos, e.yaw, e.accent, t.arc, t.range, 1));
    const n = this.enemies[0];
    n &&
      ((n.anim = "hit"),
      (n.flash = 1),
      this.vfx.spark(vt(n.pos, 1.1), new ie("#fff6ea")),
      this.vfx.burst(n.pos, e.accent, 8, 4));
  }
  poseUltimate() {
    this.poseSolo();
    const e = this.active();
    ((e.anim = "finisher"),
      (e.animT = 0.22),
      (e.hop = 0.4),
      (e.swing = null),
      (this.charge = 100),
      (this.stormT = 1.7),
      this.banner("", "صاعقة قاضية!", "", 1.4));
    for (const t of this.enemies) t.alive && this.vfx.lightningStrike(t.pos.x, t.pos.z);
    this.flash = 0.8;
  }
  poseUltPick() {
    (this.poseSolo(),
      (this.loadout = ["bolt", "fire", "ice"]),
      (this.ultCharge = [100, 55, 12]),
      (this.offerId = "quake"),
      (this.bannerT = 0));
  }
  posePotion() {
    this.poseSolo();
    const e = this.active();
    (this.forward(e.yaw, Ee),
      this.spawnPotion(new R(e.pos.x + Ee.x * 2.4, 0, e.pos.z + Ee.z * 2.4)),
      (e.swing = null),
      (e.anim = "idle"));
  }
  poseSpread() {
    (this.clearCombat(),
      (this.phase = "hunt"),
      (this.wave = 3),
      (this.kills = 4),
      (this.killGoal = 12),
      (this.recruited = 2),
      (this.charge = 42));
    const e = this.active();
    (e.pos.set(0, 0, 0.4), (e.yaw = sn), (e.anim = "attack"), (e.atkStep = 0));
    const t = swingFor(e.job, 0);
    ((t.t = 0.08),
      (t.fx = !0),
      (t.hit = !0),
      (e.swing = t),
      this.vfx.slash(e.pos, e.yaw, e.accent, 1.2, 1.5, 0));
    const n = Math.sin(e.yaw),
      i = Math.cos(e.yaw),
      r = i,
      o = -n,
      a = On(1, this.lib);
    ((a.team = "ally"),
      (a.maxHp = Math.round(e.maxHp * 1.38)),
      (a.hp = a.maxHp * 0.46),
      a.pos.set(-n * 0.2 + r * 3.8, 0, -i * 0.2 + o * 3.8),
      (a.yaw = Math.atan2(-r, -o)),
      (a.anim = "attack"),
      this.scene.add(a.root),
      this.allies.push(a),
      At(a));
    const l = On(2, this.lib);
    ((l.team = "ally"),
      (l.maxHp = Math.round(e.maxHp * 1.22)),
      (l.hp = l.maxHp * 0.62),
      l.pos.set(n * 1.2 - r * 4.2, 0, i * 1.2 - o * 4.2),
      (l.yaw = Math.atan2(r, o)),
      (l.anim = "attack"),
      this.scene.add(l.root),
      this.allies.push(l),
      At(l));
    const c = this.spawnEnemy("brute", n * 2.2 + r * 4.6, i * 2.2 + o * 4.6);
    ((c.anim = "hit"), (c.flash = 1));
    const h = this.spawnEnemy("caster", n * 3.4 - r * 3.6, i * 3.4 - o * 3.6);
    ((h.anim = "attack"), (this.spawnEnemy("swarmer", n * 2.6, i * 2.6).anim = "run"));
  }
  poseBossRound() {
    (this.clearCombat(), (this.phase = "boss"), (this.wave = 1), (this.kills = 7), (this.killGoal = 7));
    const e = this.active();
    (e.pos.set(0, 0, 0), (e.yaw = sn));
    const t = On(1, this.lib);
    ((t.team = "foe"),
      t.pos.set(Math.sin(e.yaw) * 3.1, 0, Math.cos(e.yaw) * 3.1),
      (t.yaw = Math.atan2(-t.pos.x, -t.pos.z)),
      (t.anim = "heavy"),
      (t.ai = "windup"),
      this.scene.add(t.root),
      this.enemies.push(t),
      At(t),
      (e.anim = "attack"),
      (e.atkStep = 1),
      this.vfx.slash(e.pos, e.yaw, e.accent, 2.2, 2.6, 1));
    const n = t.pos.clone(),
      i = this.vfx.circleTelegraph(n, 2.4);
    (i.set(0.55),
      this.telegraphs.push(telegraph({
        kind: "circle",
        t: 0.7,
        dur: 4,
        pos: n,
        dir: new R(0, 0, 1),
        radius: 2.4,
        length: 0,
        width: 0,
        dmg: 0,
        knock: 0,
        owner: t.uid,
        resolved: !0,
        done: !1,
        hit: !0,
        band: 0,
        visual: i,
      })));
  }
  poseRings() {
    (this.clearCombat(),
      (this.phase = "boss"),
      this.onBiome("gold"),

      (this.snapCam = !0));
    const e = this.active();
    (e.pos.set(0, 0, 0),
      (e.yaw = sn),
      (e.anim = "attack"),
      (e.atkStep = 1),
      (e.swing = swingFor(e.job, 1)),
      (e.swing.t = 0.1),
      e.vel.set(-1.4, 0, -1.4),
      (e.walk = 1.4));
    const t = On(1, this.lib);
    ((t.team = "ally"),
      t.pos.set(2.6, 0, -0.8),
      (t.yaw = e.yaw),
      this.scene.add(t.root),
      this.allies.push(t),
      At(t));
    const n = On(4, this.lib);
    ((n.team = "foe"),
      n.pos.set(-1.4, 0, -3.4),
      (n.yaw = e.yaw + Math.PI),
      this.scene.add(n.root),
      this.enemies.push(n),
      At(n),
      this.spawnEnemy("swarmer", 1.5, -3.6),
      this.spawnEnemy("brute", -3.4, -1.1),
      At(e));
  }
  poseStride() {
    (this.clearCombat(), this.onBiome("gold"), (this.snapCam = !0));
    const e = this.active();
    (e.pos.set(0, 0, 0), (e.yaw = sn), (e.anim = "attack"), (e.atkStep = 1));
    const t = swingFor(e.job, 1);
    ((t.t = t.wind + 0.02), (e.swing = t), e.vel.set(-2.6, 0, -2.6), (e.walk = 2.2), At(e));
  }
  ringColors() {
    const e = (o) => (o ? `#${o.marker.material.color.getHexString()}` : ""),
      t = this.allies.find((o) => o.alive),
      n = this.enemies.find((o) => o.alive && o.team !== "ally" && o.enemyKind !== "boss"),
      i = this.enemies.find((o) => o.alive && o.team !== "ally" && o.enemyKind === "boss"),
      r = i?.marker.getObjectByName("boss-ring");
    return { hero: e(this.active()), ally: e(t), foe: e(n), boss: e(i), bossWide: !!r?.visible };
  }
  poseSquad() {
    (this.clearCombat(),
      (this.phase = "hunt"),
      (this.wave = 3),
      (this.kills = 2),
      (this.killGoal = 9),
      (this.recruited = 2));
    const e = this.active();
    (e.pos.set(0, 0, 0), (e.yaw = sn));
    const t = Math.sin(e.yaw),
      n = Math.cos(e.yaw),
      i = n,
      r = -t;
    for (const o of [1, 2]) {
      const a = On(o, this.lib);
      ((a.team = "ally"), (a.enemyKind = "boss"));
      const l = o === 1 ? 1.55 : -1.65;
      (a.pos.set(i * l - t * 0.35, 0, r * l - n * 0.35),
        (a.yaw = e.yaw),
        (a.anim = "attack"),
        (a.atkStep = 1),
        this.scene.add(a.root),
        this.allies.push(a),
        At(a),
        this.vfx.slash(a.pos, a.yaw, a.accent, 1.6, 2.1, 0));
    }
    ((this.spawnEnemy("swarmer", t * 2.5 + i * 0.4, n * 2.5 + r * 0.4).anim = "hit"),
      (this.spawnEnemy("brute", t * 3.3 - i * 0.8, n * 3.3 - r * 0.8).anim = "attack"),
      (e.anim = "attack"),
      (e.atkStep = 2),
      this.vfx.slash(e.pos, e.yaw, e.accent, 2.1, 2.5, 2));
  }
  hintLine() {
    if (this.wave > 1 || this.training || this.phase !== "hunt") return "";
    return this.hintT > 2 ? "اضغط مطوّلًا على هجوم" : "تفادَ الموجة المتحركة، والحلقة الثابتة تحدد الزعيم";
  }
  // `icon` names a picture from boost-art.js to show beside the words.
  banner(e, t, n, i, icon = "", reward = null) {
    ((this.bannerK = e), (this.bannerB = t), (this.bannerS = n), (this.bannerT = i), (this.bannerI = icon), (this.bannerR = reward));
  }
  wish(e, t) {
    t.set(Nc.x * e.x + Uc.x * e.y, 0, Nc.z * e.x + Uc.z * e.y);
  }
  forward(e, t) {
    return t.set(Math.sin(e), 0, Math.cos(e));
  }
  dist(e, t) {
    return Math.hypot(e.x - t.x, e.z - t.z);
  }
}
function Xx(s) {
  return s.dodge ? "dodge" : s.second ? "second" : s.skill ? "skill" : s.light ? "light" : null;
}
function si(e, t) {
  const n = t === "spear",
    i = t === "axe";
  return {
      kind: "heavy",
      step: 0,
      t: 0,
      fx: !1,
      hit: !1,
      wind: i ? 0.34 : 0.26,
      active: 0.12,
      end: i ? 0.62 : 0.5,
      range: n ? 3.6 : 2.7,
      arc: i ? 2.5 : n ? 0.8 : 2.05,
      dmg: i ? balance.heavyStrike.axe : n ? balance.heavyStrike.spear : balance.heavyStrike.other,
      knock: i ? 8.6 : 5.4,
      stagger: i ? 0.5 : 0.28,
      power: 2,
      gain: 0,
    };
}
async function qx(s, e) {
  const loader=new w_();
  const bar=document.getElementById("model-progress");
  const t = await ox(async file=>{
    const result=await loader.loadAsync("./models/"+file);
    if(bar)bar.value++;
    return result;
  });
  if(bar)bar.hidden=true;
  return new Wx(s, e, t);
}
function Yi(s, e, t, n) {
  let i = e - s;
  for (; i > Math.PI;) i -= Math.PI * 2;
  for (; i < -Math.PI;) i += Math.PI * 2;
  return n === 0 ? Math.abs(i) : s + i * (1 - Math.exp(-n * t));
}
const Kx = new R();
function vt(s, e) {
  return Kx.set(s.x, e, s.z);
}
const Qc = ["light", "dodge", "skill", "second", "finisher"];
class Yx {
  down = new Set();
  sources = { light: new Set(), dodge: new Set(), skill: new Set(), second: new Set(), finisher: new Set() };
  held = { light: !1, dodge: !1, skill: !1, second: !1, finisher: !1 };
  edges = { light: !1, dodge: !1, skill: !1, second: !1, finisher: !1 };
  muteEdge = !1;
  ultEdge = -1;
  stickX = 0;
  stickY = 0;
  stickId = null;
  originX = 0;
  originY = 0;
  constructor(e, t, n, i) {
    (window.addEventListener("keydown", (a) => this.onKey(a, !0)),
      window.addEventListener("keyup", (a) => this.onKey(a, !1)),
      window.addEventListener("blur", () => this.releaseAll()),
      e.addEventListener("contextmenu", (a) => a.preventDefault()));
    const r = (a) => {
      a.pointerId === this.stickId &&
        ((this.stickId = null),
        (this.stickX = 0),
        (this.stickY = 0),
        (i.style.transform = "translate(-50%, -50%)"),
        n.classList.remove("on"),
        (n.style.left = ""),
        (n.style.top = ""),
        (n.style.bottom = ""));
    };
    t.addEventListener("pointerdown", (a) => {
      if (this.stickId !== null || a.target?.closest?.("button")) return;
      (a.preventDefault(),
        (this.stickId = a.pointerId),
        (this.originX = a.clientX),
        (this.originY = a.clientY));
      const l = t.getBoundingClientRect();
      ((n.style.left = `${a.clientX - l.left}px`),
        (n.style.top = `${a.clientY - l.top}px`),
        (n.style.bottom = "auto"),
        n.classList.add("on"),
        t.setPointerCapture(a.pointerId),
        this.moveStick(a.clientX, a.clientY, i));
    });
    const o = (a) => {
      a.pointerId === this.stickId && this.moveStick(a.clientX, a.clientY, i);
    };
    this.resetStick = () => r({pointerId:this.stickId});
    (t.addEventListener("lostpointercapture", r),
      window.addEventListener("pointermove", o),
      window.addEventListener("pointerup", r),
      window.addEventListener("pointercancel", r));
  }
  queueUlt(e) {
    this.ultEdge = e;
  }
  setAction(e, t, n = "btn") {
    const i = this.sources[e];
    t ? i.add(n) : i.delete(n);
    const r = i.size > 0;
    (r && !this.held[e] && (this.edges[e] = !0), (this.held[e] = r));
  }
  snapshot() {
    let e = this.stickX,
      t = this.stickY;
    ((this.down.has("KeyA") || this.down.has("ArrowLeft")) && (e -= 1),
      (this.down.has("KeyD") || this.down.has("ArrowRight")) && (e += 1),
      (this.down.has("KeyW") || this.down.has("ArrowUp")) && (t += 1),
      (this.down.has("KeyS") || this.down.has("ArrowDown")) && (t -= 1));
    const n = Math.hypot(e, t);
    return (
      n > 1 && ((e /= n), (t /= n)),
      {
        x: e,
        y: t,
        lightHeld: this.held.light,
        light: this.edges.light,
        dodge: this.edges.dodge,
        skill: this.edges.skill,
        second: this.edges.second,
        finisher: this.edges.finisher,
        ult: this.ultEdge,
        mute: this.muteEdge,
      }
    );
  }
  endFrame(keepActions = false) {
    // Preserve a quick tap through impact freeze until the simulation can consume it.
    this.muteEdge = false;
    if (keepActions) return;
    for (const e of Qc) this.edges[e] = !1;
    this.ultEdge = -1;
  }
  moveStick(e, t, n) {
    const i = e - this.originX,
      r = t - this.originY,
      o = 70 * preferences.joystick / 100,
      a = Math.hypot(i, r),
      l = Math.min(a, o),
      c = a > 0.001 ? i / a : 0,
      h = a > 0.001 ? r / a : 0;
    n.style.transform = `translate(calc(-50% + ${c * l}px), calc(-50% + ${h * l}px))`;
    const u = l / o;
    if (u < 0.16) {
      ((this.stickX = 0), (this.stickY = 0));
      return;
    }
    ((this.stickX = c * u), (this.stickY = -h * u));
  }
  onKey(e, t) {
    // Always release a held key, even if a dialog took focus after keydown.
    if (t && (e.repeat || e.ctrlKey || e.metaKey || e.altKey ||
      e.target?.matches?.("input,select,textarea,[contenteditable]") || e.target?.closest?.("dialog"))) return;
    if (!t && !this.down.has(e.code)) return;
    t ? this.down.add(e.code) : this.down.delete(e.code);
    const n = jx(e.code);
    (n && (e.preventDefault(), this.setAction(n, t, e.code)),
      t && e.code === "KeyM" && (this.muteEdge = !0),
      t && e.code === preferences.ultimateKey && (this.ultEdge = 0),
      t && e.code === "KeyU" && (this.ultEdge = 1),
      t && e.code === "KeyY" && (this.ultEdge = 2));
  }
  releaseAll() {
    this.resetStick?.();
    this.endFrame();
    (this.down.clear(), (this.stickId = null), (this.stickX = 0), (this.stickY = 0));
    for (const e of Qc) (this.sources[e].clear(), (this.held[e] = !1));
  }
}
function jx(s) {
  switch (s) {
    case preferences.attackKey:
    case "Space":
      return "light";
    case preferences.dodgeKey:
    case "ShiftLeft":
    case "ShiftRight":
      return "dodge";
    case secondKey(preferences):
      return "second";
    case preferences.skillKey:
    case "KeyL":
      return "skill";
    default:
      return null;
  }
}
const $x = `
precision highp float;
attribute float aSize;
attribute float aAlpha;
attribute vec3 aColor;
varying float vAlpha;
varying vec3 vColor;
uniform float uScale;
void main() {
  vAlpha = aAlpha;
  vColor = aColor;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = aSize * uScale / max(0.8, -mv.z);
  gl_Position = projectionMatrix * mv;
}
`,
  Zx = `
precision highp float;
varying float vAlpha;
varying vec3 vColor;
void main() {
  vec2 d = gl_PointCoord - vec2(0.5);
  float r = length(d) * 2.0;
  if (r > 1.0) discard;
  float a = smoothstep(1.0, 0.05, r) * vAlpha;
  gl_FragColor = vec4(vColor * a, a);
}
`;
class eh {
  i = 0;
  pos;
  size;
  alpha;
  col;
  parts;
  geo;
  points;
  scale;
  constructor(e, t, n) {
    ((this.pos = new Float32Array(t * 3)),
      (this.size = new Float32Array(t)),
      (this.alpha = new Float32Array(t)),
      (this.col = new Float32Array(t * 3)),
      (this.parts = []));
    for (let r = 0; r < t; r++)
      this.parts.push({
        life: 0,
        max: 1,
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        g: 0,
        drag: 1,
        s0: 0,
        s1: 0,
        a: 1,
        r: 1,
        gg: 1,
        b: 1,
      });
    ((this.geo = new Et()),
      this.geo.setAttribute("position", new yt(this.pos, 3)),
      this.geo.setAttribute("aSize", new yt(this.size, 1)),
      this.geo.setAttribute("aAlpha", new yt(this.alpha, 1)),
      this.geo.setAttribute("aColor", new yt(this.col, 3)),
      (this.scale = { value: 700 }));
    const i = new Yn({
      uniforms: { uScale: this.scale },
      vertexShader: $x,
      fragmentShader: Zx,
      transparent: !0,
      depthWrite: !1,
      blending: n,
      toneMapped: !1,
    });
    ((this.points = new Qa(this.geo, i)), (this.points.frustumCulled = !1), e.add(this.points));
  }
  emit(e) {
    const t = this.parts[this.i];
    ((this.i = (this.i + 1) % (this.capacity??this.parts.length)),
      (t.life = e.life),
      (t.max = e.life),
      (t.x = e.x),
      (t.y = e.y),
      (t.z = e.z),
      (t.vx = e.vx ?? 0),
      (t.vy = e.vy ?? 0),
      (t.vz = e.vz ?? 0),
      (t.g = e.g ?? 0),
      (t.drag = e.drag ?? 2.2),
      (t.s0 = e.size),
      (t.s1 = e.size2 ?? 0),
      (t.a = e.a ?? 1),
      (t.r = e.color.r),
      (t.gg = e.color.g),
      (t.b = e.color.b));
  }
  update(e) {
    this.live=0;
    for (let n = 0; n < (this.capacity??this.parts.length); n++) {
      const i = this.parts[n];
      if (i.life <= 0) {
        ((this.alpha[n] = 0), (this.size[n] = 0));
        continue;
      }
      this.live++;
      i.life -= e;
      const r = 1 - Math.max(0, i.life) / i.max,
        o = Math.exp(-i.drag * e);
      ((i.vx *= o),
        (i.vz *= o),
        (i.vy = i.vy * o - i.g * e),
        (i.x += i.vx * e),
        (i.y += i.vy * e),
        (i.z += i.vz * e),
        (this.pos[n * 3] = i.x),
        (this.pos[n * 3 + 1] = i.y),
        (this.pos[n * 3 + 2] = i.z),
        (this.size[n] = i.s0 + (i.s1 - i.s0) * r));
      const a = r < 0.1 ? r / 0.1 : 1 - (r - 0.1) / 0.9;
      ((this.alpha[n] = Math.max(0, i.a * a)),
        (this.col[n * 3] = i.r),
        (this.col[n * 3 + 1] = i.gg),
        (this.col[n * 3 + 2] = i.b));
    }
    const t = this.geo.attributes;
    ((t.position.needsUpdate = !0),
      (t.aSize.needsUpdate = !0),
      (t.aAlpha.needsUpdate = !0),
      (t.aColor.needsUpdate = !0));
  }
}
const Jx = new R(0, 1, 0),
  th = new R(),
  Ho = new R(),
  Ar = new ie("#fff6e4");
// Exported for the tests, which measure the drawn warnings.
export class Qx {
  constructor(e, t, n) {
    this.sparks = new SparkPool(e);
    this.ribbons = new MeshPool(e, ribbonMaterial, energy.sweep, 10);
    this.shocks = new MeshPool(e, shockMaterial, energy.shock, 14);
    this.aura = new BondAura(e);
    this.scorch = new ScorchPool(e, groundHeight);
    this.smoke = new ShadowSmoke(e);
    this.blades = new BladeTrails(e);
    this.surface = document.querySelector("#c");
    ((this.scene = e),
      (this.camera = t),
      (this.layer = n),
      (this.glow = new eh(e, 320, $t)),
      (this.dusts = new eh(e, 140, wi)));
  }
  arts = [];
  // Transient skill geometry shares base shapes, with a single owned material per cast.
  shimmer(root,mat,pos,life,animate){
    root.position.copy(pos);root.position.y+=groundHeight(this.scene,pos.x);
    this.scene.add(root);
    this.arts.push({root,life,max:life,tick(t){animate(t);mat.opacity*=Math.min(1,(1-t)*5)},
      dispose(){
        root.removeFromParent();
        root.traverse(n=>{if(n.isSkinnedMesh)n.skeleton.dispose();if(n.cpuSkin){n.cpuSkin.geometry.dispose();if(n.cpuSkin.material!==mat)n.cpuSkin.material.dispose()}});
        mat.dispose();
      }});
    if(this.arts.length>(this.limit===9?9:17))this.arts.shift().dispose();
  }
  twister(center,a,sign){
    const group=new Qe(),mat=Mn("#ffd17a",.72);
    for(let i=0;i<4;i++){
      const ring=new ne(Kt.wind,mat);ring.rotation.x=1.22;ring.scale.setScalar(.5+i*.37);ring.position.y=.24+i*.54;group.add(ring);
    }
    this.shimmer(group,mat,center,2.65,t=>{
      const k=Math.max(0,Math.min(4,(t*2.65-.72)/.43)),angle=a+1.57*sign+k*.44;
      group.position.x=center.x+Math.sin(angle)*(2.9-k*.49);
      group.position.z=center.z+Math.cos(angle)*(2.9-k*.49);group.rotation.y=t*18;
      mat.opacity=Math.min(.72,t*2.5);
    });
  }
  reflection(hero,pos,life){
    const mat=new De({color:hero.accent,opacity:.54,transparent:true,depthWrite:false});
    const root=new Qe(),rig=rx(hero.rig);
    // A cloned CPU skin would still share the source hero's mutable vertices.
    // Rebuild it from the reflection's own pose on the next fallback render.
    const stale=[];
    rig.traverse(n=>{
      if(n.userData.cpuDisplay)stale.push(n);
      if(n.isMesh){n.material=mat;n.castShadow=false}
    });
    for(const node of stale)node.removeFromParent();
    root.add(rig);root.rotation.y=hero.yaw;root.scale.setScalar(hero.scale);
    this.shimmer(root,mat,pos,life,t=>{mat.opacity=.48+.16*Math.sin(t*20)});
  }
  freezeShell(foe,life){
    const root=new Qe(),mat=new De({color:"#78f6ff",transparent:true,depthWrite:false});
    const shell=new ne(Kt.gem,mat);
    shell.position.y=1;shell.scale.set(7,11,7);root.add(shell);
    for(let j=0;j<3;j++){
      const spoke=new ne(Kt.box,mat);
      spoke.scale.set(2.2,.23,.23);spoke.rotation.z=j*Math.PI/3;
      spoke.position.y=2.38;root.add(spoke);
    }
    this.shimmer(root,mat,foe.pos,life,t=>{
      root.visible=foe.alive;root.position.copy(foe.root.position);
      root.scale.setScalar(Math.min(1,t*15)*foe.scale);
      mat.opacity=.58+.11*Math.sin(t*11);
    });
  }
  rail(pos,yaw,color,n){
    const root=new Qe(),mat=new De({color:n===3?"#ffe452":color,transparent:true,depthWrite:false});
    root.rotation.y=yaw;
    const beam=new ne(this.bladeGeo,mat);
    beam.position.set(0,1,7);beam.scale.set(6+n*4,11+n*6,14);root.add(beam);
    for(let j=0;j<=n;j++){
      const coil=new ne(Kt.ring,mat);
      coil.position.set(0,1,1+j*3.2);root.add(coil);
    }
    this.shimmer(root,mat,pos,.32,t=>{
      mat.opacity=1-t*.8;beam.scale.y=(11+n*6)*(1-t);
      for(let j=1;j<root.children.length;j++)root.children[j].scale.setScalar(.42+t);
    });
  }
  grove(pos,color,hero=null,life=hero?2.6:1.55){
    const mat=new De({color,transparent:true,opacity:.82,depthWrite:false});
    const root=new Qe(),count=this.limit===9?4:6;
    for(let i=0;i<count;i++){
      const angle=i*2*Math.PI/count,part=new ne(hero?Kt.gem:Kt.spike,mat);
      part.position.set(.56*Math.sin(angle),hero?.82:.36,.56*Math.cos(angle));
      part.rotation.set(.32*Math.cos(angle),0,-.32*Math.sin(angle));
      part.scale.set(1.55,hero?3:5+i%2,1.55);root.add(part);
    }
    if(hero){
      const shield=new ne(Kt.ring,mat);shield.position.y=.8;
      shield.rotation.x=Math.PI/2;root.add(shield);
    }
    this.shimmer(root,mat,pos,life,t=>{
      root.scale.y=Math.min(1,t*12);mat.opacity=.82;
      if(hero){root.position.copy(hero.root.position);root.rotation.y=5*t;root.visible=hero.alive&&hero.bark>0}
    });
  }
  whip(pos,yaw,color,reach,step){
    const mat=new De({color,transparent:true,opacity:.88,depthWrite:false});
    const root=new Qe(),count=this.limit===9?7:12;
    root.rotation.y=yaw;
    for(let i=0;i<count;i++){
      const part=new ne(this.bladeGeo,mat);
      part.scale.set(2,1,reach/count*1.24);root.add(part);
    }
    this.shimmer(root,mat,pos,.23,t=>{
      mat.opacity=.93;
      const offset=(step===1?-1:1)*(.5-t);
      for(let i=0;i<count;i++){
        const u=(i+.5)/count,angle=7*u-5*t,part=root.children[i];
        part.position.set(u*reach*offset+.3*Math.sin(angle),1+.23*Math.sin(angle),u*reach);
        part.rotation.y=Math.atan(offset+.4*Math.cos(angle));part.rotation.x=-.3*Math.cos(angle);
      }
    });
  }
  signature(kind,pos,yaw){
    const effect=emblemFX(kind,pos,yaw);
    this.scene.add(effect.root);
    this.arts.push(effect);
    if(this.arts.length>(this.limit===9?9:17))this.arts.shift().dispose();
  }
  element(kind, position, source) {
    this.relay?.(kind, [position.x, position.z], [source.x, source.z]);
    const effect = elementalFX(kind, position, source);
    if (effect.color != null) this.halo(position, haloTone.set(effect.color), 2.6, .32);
    this.scene.add(effect.root);
    this.arts.push(effect);
    while (this.arts.length > (this.limit === 9 ? 9 : 17)) this.arts.shift().dispose();
  }
  glow;
  dusts;
  items = [];
  nums = [];
  circleGeo = new ls(1, 40);
  ringGeo = new _n(0.86, 1, 48);
  bands = []; // resting ring outlines, reused by the next wave
  orbGeo = new Tn(0.22, 12, 10);
  bladeGeo = new Dt(0.055, 0.016, 1);
  // Link the shared programs behind the title screen instead of on the first hit.
  // Program keys include the shadow setting, so a quality change can call this again.
  prime(renderer) {
    if (!this.warm) {
      const pair = (geometry, material) => new ne(geometry, material);
      this.warm = new Qe();
      this.warm.add(pair(energy.sweep, ribbonMaterial()), pair(energy.shock, shockMaterial()),
        pair(this.aura.column.geometry, this.aura.column.material), pair(this.aura.seal.geometry, this.aura.seal.material),
        new Qa(this.sparks.points.geometry, this.sparks.points.material),
        pair(this.scorch.geometry, this.scorch.mesh.material), new Qa(this.smoke.geometry, this.smoke.points.material), pair(this.blades.geometry, this.blades.mesh.material),
        pair(this.bands[0] ?? (this.bands[0] = bandGeometry()), onePass(new De({ transparent: true, depthWrite: false, side: at, blending: $t, toneMapped: false, vertexColors: true }))),
        pair(this.orbGeo, new We()), pair(this.orbGeo, new We({ side: at })), pair(this.orbGeo, new We({ transparent: true })));
    }
    renderer.compile(this.warm, this.camera, this.scene);
  }
  // Shared shapes and pooled materials that no scene holds between two uses.
  resting() {
    return [...Object.values(energy), ...strokeShapes(), ...Object.values(Kt), ...artShapes(), this.circleGeo, this.ringGeo, this.bladeGeo, ...this.bands,
      ...[...this.ribbons.spare, ...this.shocks.spare].map(mesh => mesh.material)];
  }
  time = 0;
  update(e) {
    this.time += e;
    for (let idx = this.arts.length - 1; idx >= 0; idx--) {
      const fx = this.arts[idx];
      fx.life -= e;
      if (fx.life <= 0) {
        fx.dispose();
        this.arts.splice(idx, 1);
      } else fx.tick(1 - fx.life / fx.max);
    }
    // Measured in the drawing buffer, so sprites keep their size at every pixel ratio.
    const n = (this.surface?.height || window.innerHeight || 720) / (2 * Math.tan((this.camera.fov * Math.PI) / 360));
    pixelScale = n;
    this.sparks.update(e, n, this.camera.aspect);
    this.aura.update(e, this.sparks);
    this.scorch.update(e);
    this.blades.update(e);
    for (
      this.glow.scale.value = n, this.dusts.scale.value = n, this.glow.update(e), this.dusts.update(e);
      this.items.length > (this.limit ?? 16);
    )
      this.items.shift()?.dispose();
    for (let a = this.items.length - 1; a >= 0; a--) {
      const l = this.items[a];
      l.life -= e;
      const c = 1 - Math.max(0, l.life) / l.max;
      (l.tick(Math.min(1, c), e), l.life <= 0 && (l.dispose(), this.items.splice(a, 1)));
    }
    const i = new R(),
      r = pageWidth(),
      o = pageHeight();
    for (let a = this.nums.length - 1; a >= 0; a--) {
      const l = this.nums[a];
      l.t += e;
      const c = l.t / l.dur;
      if(l.anchor)l.pos.copy(l.anchor.pos).setY(2.15*l.anchor.scale);
      (i.copy(l.pos), (i.y += c * (l.anchor ? .45 : 1.15) + groundHeight(this.scene, i.x)), i.project(this.camera));
      const x=(i.x*.5+.5)*r+l.dx*c,y=(-i.y*.5+.5)*o;
      // At the far edge, move the label beside the ally rather than over its ring.
      const top=Math.min(80,o*.25);
      const h=l.anchor?Ux(x+(y<top?(x<r*.5?96:-96):0),70,r-70):x,
        u=l.anchor?Ux(y,top,o-84):y,
        // Criticals land large and settle; ordinary numbers pop and drift.
        d = l.heavy
          ? c < 0.08 ? 0.5 + (c / 0.08) * 1.15 : c < 0.22 ? 1.65 - ((c - 0.08) / 0.14) * 0.6 : 1.05
          : c < 0.12 ? 0.6 + (c / 0.12) * 0.6 : 1.15 - Math.min(0.25, c - 0.12);
      ((l.el.style.transform = `translate(${h}px, ${u}px) translate(-50%, -50%) scale(${d})`),
        (l.el.style.opacity = c > 0.65 ? String(1 - (c - 0.65) / 0.35) : "1"),
        c >= 1 && (l.el.remove(), this.nums.splice(a, 1)));
    }
  }
  clear() {
    for (const art of this.arts) art.dispose();
    this.arts.length = 0;
    for (const e of this.items) e.dispose();
    this.items.length = 0;
    for (const e of this.nums) e.el.remove();
    this.nums.length = 0;
    this.sparks.clear();
    this.scorch.clear();
    this.blades.clear();
    this.aura.stop();
    this.smoke.clear();
  }
  // Soft light around a hot core. It lives in the spark pool, so it adds no draw call.
  // Six sparks off the crest of an assisting ally.
  crest(unit, tint) {
    if (!preferences.effects) return;
    const y = unit.root.position.y + 1.95 * unit.scale, few = !preferences.motion || this.limit === 9;
    this.halo(unit.pos, tint, 2.4, .26);
    for (let k = 0; k < (few ? 2 : 6); k++) {
      const a = k * Math.PI / 3 + unit.yaw;
      this.sparks.emit(unit.root.position.x, y, unit.root.position.z, Math.sin(a) * 2.2, 2.6, Math.cos(a) * 2.2, .34, 5, 2, .42, 0, tint);
    }
  }
  halo(p, tint, size = 3, life = .3) {
    if (!preferences.effects) return;
    this.sparks.emit(p.x, (p.y || 0) + .8 + groundHeight(this.scene, p.x), p.z, 0, 0, 0, preferences.motion ? life : life * .7, 0, 1, Math.min(5.5, size), 5, tint);
  }
  // A burnt mark on the floor under a heavy blow.
  scar(p, tint, size = 1.2) {
    if (preferences.effects) this.scorch.stamp(p.x, p.z, Math.min(3, size), tint, 2.2 + Math.min(3, size) * .6);
  }
  // A new stage has a clean floor.
  settle() { this.scorch.clear(); this.blades.clear(); }
  trail(owner, shape, tint, power, root) {
    if (preferences.motion && preferences.effects) this.blades.follow(owner, shape, tint, power, root);
  }
  // `roll` tips the blade path: 0 is level, about 1 is a rising or falling cut.
  // `weapon` names the hero whose weapon shapes a normal strike. Skills and guardians keep the plain ribbon.
  slash(e, t, n, i, r, o, roll = 0, weapon = null) {
    this.relay?.("slash", [e.x, e.z], n.getHex(), t, o, i, r, roll, weapon);
    const own = ribbonOf(weapon, i), stroke = strokeOf(weapon);
    if (own && i <= 4) roll += stroke.swing?.roll || 0;
    if (stroke?.shot) return this.launchMark(e, t, n, own, stroke.shot.size, o === 1 ? -1 : 1);
    const flat = own && stroke.swing.flat,
      // Of the shapes made for a thrust only the spear's points along its own length.
      thrust = i < 1.1 && (!own || own === ribbonOf("lancer", 0)),
      spin = i > 4 && !flat,
      sign = o === 1 ? -1 : 1;
    const h = this.ribbons.take(own ?? (thrust ? energy.thrust : spin ? energy.spin : energy.sweep)),
      c = h.material.uniforms;
    c.tint.value.copy(n);
    c.seed.value = Math.random() * 40;
    c.flip.value = !thrust && sign < 0 ? 1 : 0;
    const length = Math.min(flat ? 5.4 : 4, r), lift = (own && stroke.swing.lift) || 0,
      sway = (own && !spin && stroke.swing.sway) || 0.8;
    const x = e.x,
      z = e.z,
      l = t;
    h.rotation.order = "YXZ";
    const tick = (p) => {
      const u = 1 - (1 - p) ** 2;
      c.progress.value = p;
      if (thrust) {
        const reach = length * (0.3 + 0.36 * u);
        h.position.set(x + Math.sin(t) * reach, 1.04 + groundHeight(this.scene, x), z + Math.cos(t) * reach);
        h.rotation.set(0, t, 0);
        h.scale.set(2.1 - u, 2.1 - u, length * (0.72 + 0.4 * u));
      } else {
        h.position.set(x, 0.92 + lift + roll * 0.3 + groundHeight(this.scene, x) + 0.18 * Math.sin(p * Math.PI), z);
        h.rotation.set(
          -Math.PI / 2 + (spin ? 0.04 : sign * (0.17 + roll)),
          t - Math.PI / 2 + sign * (u - 0.5) * (spin ? 3.4 : sway),
          0,
        );
        h.scale.setScalar(length * (0.72 + 0.3 * u));
      }
    };
    tick(0);
    const life = (own && !spin && stroke.swing.life) || (spin ? 0.42 : thrust ? 0.24 : 0.28);
    this.items.push({ life, max: life, tick, dispose: () => this.ribbons.give(h) });
    const d = n;
    for (let p = 0; p < 4; p++) {
      const g = 0.35 + p * 0.28;
      this.glow.emit({
        x: e.x + Math.sin(l) * g,
        y: 1.05,
        z: e.z + Math.cos(l) * g,
        vx: Math.sin(l) * 1.4,
        vy: 0.4,
        vz: Math.cos(l) * 1.4,
        life: 0.14,
        size: 0.12,
        color: d,
      });
    }
  }
  // The shape a shot leaves at the hand: the seal of a staff, the bend of a bow. One pooled ribbon.
  launchMark(e, t, n, shape, size, sign) {
    const h = this.ribbons.take(shape), c = h.material.uniforms, x = e.x + Math.sin(t) * .75, z = e.z + Math.cos(t) * .75;
    c.tint.value.copy(n);c.seed.value = Math.random() * 40;c.flip.value = 0;
    h.rotation.order = "YXZ";
    const y = 1.05 + groundHeight(this.scene, x), tick = (p) => {
      const u = 1 - (1 - p) ** 2;
      c.progress.value = p;
      h.position.set(x + Math.sin(t) * .3 * u, y, z + Math.cos(t) * .3 * u);
      h.rotation.set(0, t, sign * .9 * u);
      h.scale.setScalar(size * (.62 + .5 * u));
    };
    tick(0);
    this.items.push({ life: .3, max: .3, tick, dispose: () => this.ribbons.give(h) });
  }
  // What a normal shot sheds on its way.
  wake(shot, dt) {
    if (preferences.effects) shed(this.sparks, shot, shot.weapon, shot.mesh.position.y, dt, !preferences.motion || this.limit === 9);
  }
  ring(e, t, n, i, r) {
    const a = this.shocks.take(),
      o = a.material.uniforms;
    o.tint.value.copy(t);
    o.seed.value = Math.random() * 40;
    o.flip.value = 0;
    o.dim.value = 1;
    a.rotation.set(-Math.PI / 2, 0, 0);
    a.position.set(e.x, 0.08 + groundHeight(this.scene, e.x), e.z);
    const tick = (l) => {
      const c = n + (i - n) * (1 - (1 - l) * (1 - l));
      a.scale.set(c, c, 1);
      o.progress.value = l;
    };
    tick(0);
    this.items.push({ life: r, max: r, tick, dispose: () => this.shocks.give(a) });
  }
  // A new ally: three staggered fronts, a rising pillar, a star seal and motes.
  celebrate(unit) {
    const calm = !preferences.motion || !preferences.effects;
    this.aura.start(unit, calm);
    const life = 1.15;
    this.arts.push({ root: this.aura.root, color: bondBlue, life, max: life, tick() {}, dispose() {} });
    if (calm) return;
    for (let k = 0; k < 3; k++) {
      const wave = this.shocks.take(), u = wave.material.uniforms, wait = k * 0.17;
      u.tint.value.copy(k === 1 ? Ar : bondBlue);
      u.seed.value = k * 9;
      u.flip.value = 0;
      u.dim.value = 1.15;
      wave.rotation.set(-Math.PI / 2, 0, 0);
      wave.position.set(unit.pos.x, 0.1 + groundHeight(this.scene, unit.pos.x), unit.pos.z);
      const tick = (p) => {
        const f = Math.max(0, (p - wait) / (1 - wait)), size = 0.4 + (6.8 - k * 1.3) * (1 - (1 - f) ** 3);
        wave.visible = p >= wait;
        wave.scale.set(size, size, 1);
        u.progress.value = f;
      };
      tick(0);
      this.items.push({ life, max: life, tick, dispose: () => this.shocks.give(wave) });
    }
  }
  shockwave(e, t, n) {
    this.relay?.("wave", [e.x, e.z], t.getHex(), n);
    (this.ring(e, t, 0.4, n, 0.42),
      this.ring(e, Ar, 0.2, n * 0.72, 0.3),
      this.burst(e, t, 18, 7),
      this.dust(e, 10, 1.4));
    if (n >= 2) { this.scar(e, t, n * .48); this.halo(e, t, n * 1.1, .34); }
  }
  lightningStrike(x, z) {
    this.element("bolt", new R(x, 0, z), new R(x, 0, z));
  }
  finisher(e, t) {
    (this.ring(e, t, 0.5, 6.2, 0.55), this.ring(e, Ar, 0.4, 4.4, 0.4), this.ring(e, t, 1.2, 7.4, 0.7));
    const i = (this.pillars ??= new MeshPool(this.scene, auraMaterial, this.aura.column.geometry, 2)).take(),
      n = i.material.uniforms;
    n.tint.value.copy(t);
    i.position.set(e.x, groundHeight(this.scene, e.x), e.z);
    (this.items.push({
        life: 0.8,
        max: 0.8,
        tick: (r) => {
          i.scale.set(1 + r * 0.9, 1.35, 1 + r * 0.9);
          n.progress.value = r;
        },
        dispose: () => this.pillars.give(i),
      }),
      this.halo(e, t, 5.5, .7),
      this.scar(e, t, 2.9),
      this.burst(e, t, 36, 9),
      this.burst(new R(e.x, 1.2, e.z), Ar, 16, 6));
  }
  swap(e, t) {
    (this.ring(e, t, 0.2, 2.1, 0.35), this.burst(e, t, 20, 5));
  }
  burst(e, t, n, i = 4) {
    this.relay?.("burst", [e.x, e.z], t.getHex());
    for (let r = 0; r < n; r++) {
      const o = Math.random() * Math.PI * 2,
        a = i * (0.35 + Math.random() * 0.8);
      this.glow.emit({
        x: e.x,
        y: e.y + 0.7,
        z: e.z,
        vx: Math.cos(o) * a,
        vy: (0.35 + Math.random()) * a * 0.55,
        vz: Math.sin(o) * a,
        life: 0.28 + Math.random() * 0.28,
        size: 0.22 + Math.random() * 0.28,
        color: Math.random() > 0.7 ? Ar : t,
        g: 6,
      });
    }
  }
  impact(p,angle,heavy,kind="blade",tint=null,weapon=null){
    this.relay?.("impact",[p.x,p.z],angle,heavy,kind,tint,weapon);
    impactTint.copy(impactAmber);
    if(Number.isFinite(tint))impactTint.setHex(tint);
    const calm=!preferences.motion||this.limit===9&&!heavy,own=!!strokeOf(weapon);
    strikeBurst(this.sparks,p,angle,{kind,tint:impactTint,heavy,calm,few:own});
    if(own)strikeMark(this.sparks,p.x,p.y,p.z,angle,weapon,impactTint,{heavy,calm});
    if(heavy)this.halo(p,impactTint,2.4,.2);
    if(polished&&!calm){embersOf(this.sparks,p,angle,impactTint,heavy);if(heavy)flashAt(p,impactTint)}
    const count=preferences.motion?(heavy?6:3):2;
    for(let j=0;j<count;j++){
      const a=angle+(Math.random()-.5)*2.65,r=(heavy?6:4)*(.5+Math.random()*.6);
      this.dusts.emit({x:p.x,y:.78+Math.random()*.45,z:p.z,
        vx:Math.sin(a)*r,vz:Math.cos(a)*r,vy:1+Math.random()*2.7,
        life:.18+Math.random()*.21,size:.115+Math.random()*.115,
        color:j%3?impactChip:impactRed,g:15});
    }
  }
  dust(e, t = 8, n = 1) {
    const i = new ie("#c2ad96");
    for (let r = 0; r < t; r++) {
      const o = Math.random() * Math.PI * 2,
        a = (1 + Math.random()) * n;
      this.dusts.emit({
        x: e.x + Math.cos(o) * 0.2,
        y: 0.08,
        z: e.z + Math.sin(o) * 0.2,
        vx: Math.cos(o) * a,
        vy: 0.4 + Math.random() * 0.8,
        vz: Math.sin(o) * a,
        life: 0.45 + Math.random() * 0.25,
        size: 0.35 * n,
        size2: 0.9 * n,
        a: 0.45,
        color: i,
        g: 1,
        drag: 3,
      });
    }
  }
  spark(e, t) {
    this.glow.emit({
      x: e.x,
      y: e.y,
      z: e.z,
      vx: Math.random() - 0.5,
      vy: Math.random() - 0.5,
      vz: Math.random() - 0.5,
      life: 0.18,
      size: 0.22,
      color: t,
      g: 0,
      drag: 1,
    });
  }
  number(e, t, n = "") {
    const label = this.spawnText(e, t, `dmg ${n}`, n === "crit" ? 1.05 : 0.85);
    if (n !== "crit") return;
    label.heavy = true;
    label.el.dataset.tag = tr("حاسمة");
  }
  popup(e, t) {
    this.spawnText(e, tr(t), "dmg pop", 1.15);
  }
  warn(e) {
    this.spawnText(new R(e.x, e.y + 1.6, e.z), "!", "dmg warn", 0.55);
  }
  windup(center,radius){
    // Thin amber countdown inside the fixed outer danger boundary.
    const mat=onePass(new De({color:0xffe797,transparent:true,depthWrite:false,side:at,toneMapped:false}));
    const cue=new ne(this.ringGeo,mat);
    cue.rotation.x=-Math.PI/2;
    cue.position.set(center.x,.13,center.z);
    this.scene.add(cue);groundWarning(this.scene,cue);
    return {
      update(p){
        cue.scale.setScalar(radius*(1-.89*p));
        mat.opacity=.58+.41*p;
        if(p>=.7)mat.color.setHex(0xfffbdb);
      },
      dispose(){cue.removeFromParent();mat.dispose()}
    };
  }
  circleTelegraph(e, t, owner) {
    let cue;
    const n = onePass(new De({
        color: "#ff2418",
        transparent: !0,
        depthWrite: !1,
        opacity: 0.42,
        side: at,
        toneMapped: !1,
      })),
      i = onePass(new De({
        color: edgeColor(owner),
        transparent: !0,
        depthWrite: !1,
        opacity: 0.95,
        side: at,
        blending: $t,
        toneMapped: !1,
      })),
      r = new ne(this.circleGeo, n),
      o = new ne(this.ringGeo, i);
    for (const a of [r, o])
      ((a.rotation.x = -Math.PI / 2), a.position.set(e.x, 0.07, e.z), this.scene.add(a));
    groundWarning(this.scene, r);
    groundWarning(this.scene, o);
    return (
      o.scale.setScalar(t),
      {
        set: (a,heavy) => {
          if(heavy)(cue??=this.windup(e,t)).update(a);
          const l = Math.max(0.02, Math.min(1, a));
          (r.scale.setScalar(t * l),
            (n.opacity = 0.34 + l * 0.28),
            (i.opacity = 0.65 + 0.35 * Math.abs(Math.sin(this.time * 10))),
            (o.position.y = 0.09));
        },
        dispose: () => {
          cue?.dispose();
          (this.scene.remove(r), this.scene.remove(o), n.dispose(), i.dispose());
        },
      }
    );
  }
  lineTelegraph(e, t, n, i, r) {
    const o = Math.atan2(t.x, t.z),
      a = new Dt(i, 0.05, n);
    a.translate(0, 0, n / 2);
    const l = new De({ color: "#ff2414", transparent: !0, depthWrite: !1, opacity: 0.5, toneMapped: !1 }),
      c = new ne(a, l);
    (c.position.set(e.x, 0.08, e.z), (c.rotation.y = o), this.scene.add(c));
    const h = new Dt(i * 1.08, 0.08, Math.max(0.28, n * 0.08)),
      u = new De({
        color: "#ff4a28",
        transparent: !0,
        depthWrite: !1,
        opacity: 0.95,
        blending: $t,
        toneMapped: !1,
      }),
      d = new ne(h, u);
    (d.position.set(e.x, 0.1, e.z), (d.rotation.y = o), this.scene.add(d));
    let p = null,
      g = null,
      _ = null,
      m = null;
    if (r > 0) {
      ((_ = onePass(new De({
        color: "#ff4a28",
        transparent: !0,
        depthWrite: !1,
        opacity: 0.95,
        side: at,
        blending: $t,
        toneMapped: !1,
      }))),
        (m = onePass(new De({
          color: "#ff2414",
          transparent: !0,
          depthWrite: !1,
          opacity: 0.45,
          side: at,
          toneMapped: !1,
        }))),
        (p = new ne(this.ringGeo, _)),
        (g = new ne(this.circleGeo, m)));
      const f = e.x + t.x * n,
        M = e.z + t.z * n;
      for (const y of [p, g]) ((y.rotation.x = -Math.PI / 2), y.position.set(f, 0.08, M), this.scene.add(y));
      p.scale.setScalar(r);
    }
    for (const mesh of [c,d,p,g]) groundWarning(this.scene, mesh);
    return {
      set: (f,heavy) => {
        const M = Math.max(0, Math.min(1, f));
        if(heavy){u.color.setHex(M>.7?0xfffada:0xffbb48);d.scale.z=1+M}
        (d.position.set(e.x + t.x * n * M, 0.11, e.z + t.z * n * M),
          (l.opacity = 0.4 + M * 0.25),
          g &&
            m &&
            _ &&
            (g.scale.setScalar(r * Math.max(0.05, M)),
            (m.opacity = 0.14 + M * 0.26),
            (_.opacity = 0.6 + 0.4 * Math.abs(Math.sin(this.time * 10)))));
      },
      dispose: () => {
        (this.scene.remove(c),
          this.scene.remove(d),
          a.dispose(),
          h.dispose(),
          l.dispose(),
          u.dispose(),
          p && this.scene.remove(p),
          g && this.scene.remove(g),
          _?.dispose(),
          m?.dispose());
      },
    };
  }
  ringTelegraph(e, t) {
    const n = onePass(new De({
        color: "#ff3a22",
        transparent: !0,
        depthWrite: !1,
        opacity: 0.9,
        side: at,
        blending: $t,
        toneMapped: !1,
        vertexColors: !0,
      })),
      band = this.bands.pop() ?? bandGeometry(),
      i = new ne(band, n);
    let live = true;
    // The outline changes size by itself, so it is never judged by an old bounding sphere.
    i.name = "Ring warning";
    i.frustumCulled = false;
    i.rotation.x = -Math.PI / 2;
    i.position.set(e.x, 0.1, e.z);
    this.scene.add(i);
    groundWarning(this.scene, i);
    const visual = {
      mesh: i,
      prepare(p){
        const size = 1.45 - p;
        shapeBand(i.geometry, size * .86, size * .93, size);
        n.color.setHex(0xffcb48);
      },
      // The painted band is exactly the strip that hurts.
      set: (r) => {
        const front = ringFront(r, t), [inner, outer] = ringBand(front);
        shapeBand(i.geometry, inner, front, outer);
        n.color.setHex(0xff3a22);
        n.opacity = 0.9 * (1 - r * 0.25);
      },
      dispose: () => {
        if (!live) return;
        live = false;
        // Leaving the scene also hands the flat outline back on a terraced floor.
        this.scene.remove(i);
        n.dispose();
        if (this.bands.length < 8) this.bands.push(band);
        else band.dispose();
      },
    };
    visual.set(0);
    return visual;
  }
  tether(ray,from,duration=.55,tick=()=>{}){
    this.arts.push({root:{position:from,name:"squad-link"},color:"#67ffb4",life:duration,max:duration,tick,dispose:()=>ray.dispose()});return true;
  }
  aimBeam(tint="#ff5a3a",width=1) {
    const e = new De({
        color: tint,
        transparent: !0,
        opacity: 0.55,
        depthWrite: !1,
        blending: $t,
        toneMapped: !1,
      }),
      t = new ne(new Rt(0.035, 0.035, 1, 6), e);
    return (
      (t.frustumCulled = !1),
      this.scene.add(t),
      {
        update: (n, i) => {
          (th.copy(n).add(i).multiplyScalar(0.5), Ho.copy(i).sub(n));
          const r = Math.max(0.05, Ho.length());
          (t.position.copy(th),
            t.scale.set(width, r, width),
            t.quaternion.setFromUnitVectors(Jx, Ho.multiplyScalar(1 / r)));
        },
        dispose: () => {
          (this.scene.remove(t), t.geometry.dispose(), e.dispose());
        },
      }
    );
  }
  // A guest reuses its bolts. One that changes sides or guardian changes both of its colours.
  paintOrb(orb, tint) {
    for (const part of orb.children) part.material.color.copy(tint);
  }
  makeOrb(e) {
    const t = new Qe(),
      n = new ne(this.orbGeo, new De({ color: e, toneMapped: !1 })),
      i = new ne(
        this.orbGeo,
        new De({ color: e, transparent: !0, opacity: 0.4, depthWrite: !1, blending: $t, toneMapped: !1 }),
      );
    return (i.scale.setScalar(2.1), t.add(n, i), t);
  }
  spawnText(e, t, n, i, anchor) {
    if(this.nums.length>=13){
      const index=this.nums.findIndex(n=>!n.anchor);
      this.nums.splice(Math.max(0,index),1)[0].el.remove();
    }
    const r = document.createElement("div");
    ((r.className = n),
      rich(r, t),
      this.layer.appendChild(r),
      this.nums.push({ el: r, anchor, pos: e.clone(), t: 0, dur: i, dx: anchor?0: (Math.random() - 0.5) * 44 }));
    return this.nums.at(-1);
  }
}
const Na = new URLSearchParams(globalThis.location?.search);
if (typeof document !== "undefined") {
  l_();
  Na.get("mute") === "1" && il(!0);
  const $h = document.querySelector("#c");
  if (!$h) throw new Error("missing canvas");
  ev($h).catch((error) => {
    console.error(error);
    showFailure("load");
  });
}
// Some mobile drivers link the skinning program but draw no fragments. Probe the
// hero's torso asynchronously at spawn. Never wait on the GPU or read back a frame.
const bakedShade=new ie();
function characterRenderer(renderer) {
  let gl;
  let fallback = Na.get("safe") === "1",
    target,
    query,
    misses = 0,
    verified = false;
  const point = new R();
  function reset() {
    if (query && !gl.isContextLost() && gl.isQuery(query)) gl.deleteQuery(query);
    query = target = null;
    misses = 0;
    verified = false;
  }
  // Also called with a new surface. A phone that needed the fallback keeps it.
  function attach(next) {
    if (gl) reset();
    renderer = next;
    gl = next.getContext();
    next.debug.onShaderError = (context, program, vertex) => {
      console.warn("Shader link error", context.getProgramInfoLog(program));
      if (context.getShaderSource(vertex)?.includes("#define USE_SKINNING")) fallback = true;
    };
    next.domElement.addEventListener("webglcontextrestored", reset);
  }
  attach(renderer);
  document.addEventListener("visibilitychange", reset);
  function probe(hero) {
    if (target !== hero) {
      reset();
      target = hero;
    }
    if (verified || gl.isContextLost()) return;
    if (query) {
      if (!gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE)) return;
      verified = !!gl.getQueryParameter(query, gl.QUERY_RESULT);
      gl.deleteQuery(query);
      query = null;
      if (verified) return;
      if (++misses >= 4) {
        fallback = true;
        return;
      }
    }
    const body = hero.rig.getObjectByName(
      { rashid: "Knight_Body", tariq: "Barbarian_Body", noura: "Mage_Body" }[hero.heroId],
    );
    if (!body?.isSkinnedMesh) return;
    body.onBeforeRender = () => {
      body.onBeforeRender = body.onAfterRender = () => {};
      if (fallback || query || gl.isContextLost()) return;
      query = gl.createQuery();
      if (!query) return;
      gl.beginQuery(gl.ANY_SAMPLES_PASSED, query);
      body.onAfterRender = () => {
        gl.endQuery(gl.ANY_SAMPLES_PASSED);
        body.onAfterRender = () => {};
      };
    };
  }
  // Keep the live skeleton for animations, equipment sockets and collision.
  // Only the drawing mesh changes. Each instance owns its deformed positions.
  function bake(mesh) {
    if (!mesh.isSkinnedMesh) return;
    // A baked copy is drawn from both sides, which would turn the inverted hull into a solid shell.
    if (mesh.name === "identity-contour") { mesh.visible = false; return; }
    let copy = mesh.cpuSkin;
    if (!copy) {
      const geometry = mesh.geometry.clone();
      geometry.deleteAttribute("skinIndex");
      geometry.deleteAttribute("skinWeight");
      const mat = new De({ map: mesh.material.map, vertexColors: mesh.material.vertexColors, side: at, toneMapped: false });
      mat.userData.owned = true;
      copy = mesh.cpuSkin = new ne(geometry, mat);
      copy.userData.cpuDisplay=true;
      mat.transparent=mesh.material.transparent;
      mat.depthWrite=mesh.material.depthWrite;
      copy.frustumCulled = false;
      mesh.layers.disableAll();
      mesh.add(copy);
    }
    const source=mesh.material;
    copy.material.opacity=source.opacity;
    copy.material.color.copy(source.color);
    // No edge light without the lit program. The body colour and a share of the bond colour carry the look instead.
    const look=source.shadowLook, shadow=look?.amount.value||0;
    if(shadow)copy.material.color.lerp(bakedShade.copy(look.body.value).lerp(look.accent.value,.09),shadow);
    if(source.emissive&&shadow<1)copy.material.color.lerp(source.emissive, Math.min(.45,source.emissiveIntensity*.3));
    if(shadow===1&&source.emissiveIntensity>(source.userData.baseEmI||0)+.01)copy.material.color.lerp(look.core.value,Math.min(.6,source.emissiveIntensity-(source.userData.baseEmI||0)));
    const positions = copy.geometry.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      mesh.getVertexPosition(i, point);
      positions.setXYZ(i, point.x, point.y, point.z);
    }
    positions.needsUpdate = true;
  }
  const draw = (scene, hero) => {
    draw.watch(hero);
    draw.still(scene);
  };
  // For a frame that draws the hero in the studio only: the studio prepares its own scene, this one is not shown.
  draw.watch = (hero) => {
    if (!fallback && hero.alive && hero.root.visible) probe(hero);
  };
  // The previews only take part in the drawing. A close portrait may leave the body out of the picture, which would
  // be counted against the driver, so nothing is probed there.
  draw.still = (scene) => {
    if (!fallback) return;
    if (renderer.domElement.dataset.characters !== "cpu") renderer.domElement.dataset.characters = "cpu";
    renderer.shadowMap.enabled = false;
    scene.updateMatrixWorld(true);
    scene.traverseVisible(bake);
  };
  draw.attach = attach;
  return draw;
}
async function ev(s) {
  localize(classes,al,tree);
  // Every realm is developed like its own photograph. The player's brightness setting multiplies it.
  let realmExposure = rigFor("gold").exposure;
  const expose = () => { e.toneMappingExposure = realmExposure * chosenExposure(); };
  let e, smooth = smoothEdges(preferences, Na.get("safe") === "1");
  const makeRenderer = (canvas, antialias) => {
    const made = new v0({
      canvas,
      antialias,
      alpha: !1,
      powerPreference: "high-performance",
      failIfMajorPerformanceCaveat: !1,
      preserveDrawingBuffer: !1,
    });
    made.outputColorSpace = gt;
    made.toneMapping = rh;
    made.toneMappingExposure = realmExposure;
    made.shadowMap.enabled = !0;
    made.shadowMap.type = ih;
    return made;
  };
  try {
    e = makeRenderer(s, smooth);
  } catch(error) {
    console.error(error);
    showFailure("graphics");
    return;
  }
  if (!e.getContext()) {
    showFailure("graphics");
    return;
  }
  (e.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5)),
    e.setSize(window.innerWidth, window.innerHeight, !1));
  const t = new M0(),
    n = new kt(sl, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 300);
  n.position.set(zt.x, zt.y, zt.z);
  const stone = new Image();
  stone.src = "./assets/sunstone.webp";
  await stone.decode();
  const i = v_(t, stone),
    r = document.querySelector("#fxlayer");
  if (!r) return;
  const o = new Qx(t, n, r),
    a = await qx(t, o);
  const contact=shadowPool(t,groundHeight);
  ((a.onBiome = (Z) => { i.setBiome(Z); realmExposure = rigFor(Z).exposure; expose(); }),
    (a.onSize = (Z) => i.setScale(Z)),
    (a.onEclipse = (Z) => i.setEclipse(Z)),
    (a.onGlow = (Z, Re, Be) => i.setGlow(Z, Re, Be)));
  a.notices = bindCutIn(() => !preferences.motion);
  a.onUltimate = a.notices.show;
  a.hushVoices = hushVoices;
  bindTakeover(a);
  bindFreed(a,classes);
  const l = document.querySelector("#stickzone"),
    c = document.querySelector("#stick"),
    h = c?.querySelector("i");
  if (!l || !c || !h) return;
  const u = new Yx(s, l, c, h),
    d = window.matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;
  (Na.get("touch") === "1" || d) && document.body.classList.add("touch");
  const p = ge("#title"),
    g = ge("#help"),
    _ = ge("#end"),
    m = (Z, Re) => {
      const Be = document.querySelector(Z);
      if (!Be) return;
      // Android browsers dispatch a separate long-press menu even with pointer capture.
      for(const event of ["contextmenu","selectstart","dragstart","touchstart"])
        Be.addEventListener(event,ev=>ev.preventDefault(),{passive:false});
      Be.addEventListener("pointerdown", (te) => {
        if(te.button!==0)return;
        (te.preventDefault(),
          te.stopPropagation(),
          Be.setPointerCapture(te.pointerId),
          u.setAction(Re, !0, `p${te.pointerId}`));
      });
      const X = (te) => u.setAction(Re, !1, `p${te.pointerId}`);
      (Be.addEventListener("pointerup", X),
        Be.addEventListener("pointercancel", X),
        Be.addEventListener("lostpointercapture", X));
    };
  (m("#btn-light", "light"), m("#btn-dodge", "dodge"), m("#btn-skill", "skill"), m("#btn-second", "second"), m("#btn-ult", "finisher"));
  // Both a new fight and a saved solo run can be entered from team results.
  function leavePreviousBattle() {
    if (a.mode === "title") return;
    rooms.close();
    a.backToTitle();
    hushVoices();
    _.classList.remove("on");
  }
  // The one door from a chosen hero into a fight. The choice is saved here and nowhere earlier.
  const begin = (job, run) => a.beforeBattle(() => {
      leavePreviousBattle();
      a.chooseHero(job);
      Mr();
      a.setProfile(I, M.value, E, A);
      if(run()!==false)f();
    });
  const f = () => {
      closeSheets();
      warmVoices(a);
      (document.body.classList.add("playing"), p.classList.remove("on"), g.classList.remove("on"));
    },
    M = ge("#hero-name"),
    y = ge("#pick-boy"),
    x = ge("#pick-girl");
  let I = !1,
    E = "sword",
    A = "small";
  const w = [ge("#s-small"), ge("#s-mid"), ge("#s-large")],
    S = () => {
      (w.forEach((Z) => Z.classList.toggle("on", Z.id === `s-${A}`)), a.setProfile(I, M.value, E, A));
    },
    P = () => {
      (y.classList.toggle("on", !I),
        x.classList.toggle("on", I),
        M.dataset.touched || (M.value = I ? "نورة" : "راشد"),
        a.previewHero(I),
        a.setProfile(I, M.value, E, A));
    };
  try {
    const Z = JSON.parse(localStorage.getItem("wahaj-profile") || "");
    Z &&
      typeof Z == "object" &&
      ((I = !!Z.girl),
      (Z.weapon === "spear" || Z.weapon === "axe" || Z.weapon === "sword") && (E = Z.weapon),
      (Z.size === "mid" || Z.size === "large" || Z.size === "small") && (A = Z.size),
      typeof Z.name == "string" && Z.name.trim() && ((M.value = Z.name), (M.dataset.touched = "1")));
  } catch {}
  // The guest profile owns the display name: one name in the lobby, in combat and in a room.
  a.guest=guestProfile(storage,{en:english});
  M.value=a.guest.name;M.dataset.touched="1";
  (P(),
    S(),
    Zh(),
    w.forEach((Z) =>
      Z.addEventListener("click", () => {
        ((A = Z.id === "s-large" ? "large" : Z.id === "s-mid" ? "mid" : "small"), S());
      }),
    ),
    y.addEventListener("click", () => {
      ((I = !1), P());
    }),
    x.addEventListener("click", () => {
      ((I = !0), P());
    }),
    M.addEventListener("input", () => {
      M.dataset.touched = "1";
    }),
    M.addEventListener("change", () => {
      S();
      M.value = a.guest.name;
      a.paintHome?.();
    }),
    ge("#tower").addEventListener("click",()=>{
      const floor=a.account.refresh().floor||1;
      // The climb is shared by all heroes, so the floor comes first and then who climbs it.
      const climb=fresh=>a.pickHero({mode:"tower",note:(fresh?1:floor)+"/30",back:floor>1?()=>ge("#tower").click():null,
        start:job=>begin(job,()=>{a.freshTower=fresh;a.startRun(false,false,true)})});
      if(floor===1)return climb(false);
      a.narrate(tr("برج الزعماء"),"30 · "+tr("مدار"),tr("اختر نقطة الانطلاق"),[
        [tr("من الطابق ")+floor,()=>climb(false),{icon:"play",number:floor+"/30"}],[tr("من البداية","floor-one"),()=>climb(true),{icon:"replay",number:"1"}],[tr("عودة"),()=>{},{icon:"back",small:true}]]);
    }),
    ge("#story").addEventListener("click",()=>{
      a.pickHero({mode:"story",start:job=>begin(job,()=>a.startRun(false,true))});
    }),
    // `lesson`: the first fight of a new player, with the short lessons in it.
    (a.startSolo = (job, lesson = false) => confirmSolo(()=>begin(job,()=>{
      if (Na.has("debug") && /^\d{1,10}$/.test(Na.get("seed"))) a.nextRunSeed=Number(Na.get("seed"))>>>0;
      if (lesson) coach.arm();
      a.startRun();
    }))),
    ge("#again").addEventListener("click", () => confirmSolo(()=>{
      // A lost chapter goes on from its last milestone. A won one starts over.
      a.resumeStory=a.dawn&&a.mode==="defeat";
      (Mr(), a.setProfile(I, M.value, E, A), a.startRun(false,a.story,a.tower,a.dawn?a.wave:0,a.trial?.id), f(), _.classList.remove("on"));
    },a.soloAdventure())),
    ge("#replay-chapter").addEventListener("click", () => {
      a.resumeStory=false;
      (Mr(), a.setProfile(I, M.value, E, A), a.startRun(false,true,false,a.wave), f(), _.classList.remove("on"));
    }),
    // The same mode with other heroes. The results stay behind the picker until a new fight begins.
    ge("#change-heroes").addEventListener("click", () => {
      const { party, trial, tower, story, dawn, wave } = a, id = trial?.id, resume = !!dawn && a.mode === "defeat" && markOf(a, wave) > 0;
      if (party) return a.pickBots(trial?.power ? id : null, { again: true });
      if (trial?.power) return a.pickPower();
      if (trial) return id.startsWith("farm") ? a.pickHero({ mode: "power-mode", label: tr("التالي"), icon: "play", start: a.quickHunt }) :
        a.pickHero({ mode: "trials", start: (job) => launchTrial(id, job) });
      if (tower) return a.pickHero({ mode: "tower", note: a.account.state.floor + "/30", start: (job) => begin(job, () => a.startRun(false, false, true)) });
      if (story) return a.pickHero({ mode: dawn ? "dawn" : "story", note: dawn ? tr("الفصل ") + wave : "",
        start: (job) => begin(job, () => { a.resumeStory = resume; a.startRun(false, true, false, dawn ? wave : 0); }) });
      a.pickHero({ mode: "start", start: a.startSolo });
    }));
  ge("#change-heroes").insertAdjacentHTML("afterbegin", boost("team"));
  let autoLevel = window.devicePixelRatio > 2 ? "medium" : "high";
  let lowScale = 1;
  // On dense phone screens automatic quality draws up to 1.5 pixels per unit. The first step down under
  // load is a softer picture, never fewer lights or shadows.
  let crisp = true;
  let sampleStart = 0, frames = 0;
  const governor=qualityGovernor();
  // Windows WebKit can detach a presented WebGL surface on buffer resize.
  // Use one equal-area backing square across rotations on this port only.
  // CSS fits the surface to the window. Projection still uses the live aspect.
  const fixedSurface = /^Win/.test(navigator.platform) && navigator.vendor==="Apple Computer, Inc.";
  let fixedSide=0;
  let warmedShadows, shaded = true;
  // What a fight, its guardians and the shop draw, one piece at a time. See warmup.js.
  const warming=warmup({renderer:()=>e,keep:keepPrograms,steps:()=>{
    if(Na.get("safe")==="1")return [];
    const eye=n.clone();eye.position.set(9,11,9);eye.lookAt(0,0,0);
    const scene=(build,...extra)=>({
      build,
      compile:units=>{for(const u of units){At(u);e.compile(u.root,eye,t)}for(const root of extra)e.compile(root(),eye,t)},
      draw:units=>{
        const roots=[...units.map(u=>u.root),...extra.map(root=>root()).filter(root=>root!==t)];
        t.add(...roots);
        try{drawCharacters.still(t);e.render(t,eye)}finally{for(const root of roots)root.removeFromParent()}
      },
      free:units=>units.forEach(wr)
    });
    const place=(u,k)=>{u.pos.set(2.4*Math.sin(k*2.1),0,2.4*Math.cos(k*2.1));return u};
    let gate;
    const herald=()=>gate??=i.herald();
    const boss=(k,master=null)=>()=>{const u=On(1,a.lib,k);const crest=master??k%4;u.hue=new ie(hues[crest]);a.emblem(u,crest);return [place(u,0)]};
    // The hero as chosen now, in full dress. It takes no part in the game.
    const player=()=>{const u=partyAPI(a).hero(a.discipline,I);dress(u,a.account.equipped(a.discipline,a.progress));adorn(u,a.account.state);
      boons.dressWares(u,wearOf(a.account.state));applyGear(a,u);rimLight(u);u.pos.set(0,0,0);br(u,.015);Sr(u,0);At(u);u.root.removeFromParent();return u};
    return [
      scene(()=>[player(),...["swarmer","brute","caster"].map((kind,k)=>{const u=xx(kind,a.lib);Mx(u,y_(kind),k===0);return place(u,k)})],()=>t,()=>o.warm,herald),
      {compile:()=>i.plainFloor(floor=>e.compile(floor,eye,t))},
      {
        build:player,
        compile:u=>(studio??=portraitStudio(drawCharacters.still)).compile(e,eye,u),
        draw:u=>studio?.(e,eye,u,0),
        free:wr
      },
      ...[0,1,2,3,4,5,6,7].map(k=>scene(boss(k))),
      ...masterBodies.map((body,id)=>scene(boss(body,id)))
    ];
  }});
  function applyQuality() {
    expose();
    const ultra=preferences.quality==="ultra";
    const level = Na.get("safe")==="1" || preferences.thermal ? "low" :
      preferences.quality==="auto" ? autoLevel : ultra ? "high" : preferences.quality;
    const adaptive = preferences.quality==="auto" && !preferences.thermal && Na.get("safe")!=="1";
    const dpr = renderRatio({level,ultra,adaptive,crisp,lowScale,resolution:preferences.resolution,
      device:window.devicePixelRatio,width:innerWidth,height:innerHeight});
    if(fixedSurface) {
      if(!fixedSide) {
        fixedSide=Math.max(1,Math.round(Math.sqrt(innerWidth*innerHeight)*dpr));
        e.setPixelRatio(1);
        e.setSize(fixedSide,fixedSide,false);
      }
    } else if(e.getPixelRatio()!==dpr)e.setPixelRatio(dpr);
    // The programs stay as they are. Only the shadows rest, so a slow moment never links everything again.
    e.shadowMap.enabled = Na.get("safe") !== "1";
    shaded = level !== "low" && preferences.shadows;
    restShadows(e, i.sun, !shaded);
    i.setQuality(level);
    // A phone that is weak or hot meets four monsters at once in Power & Challenge, never six.
    a.calmCrowd=level==="low";
    o.scorch.capacity = level === "low" || !preferences.effects ? 5 : o.scorch.count;
    o.limit = level === "low" || !preferences.effects ? 9 : ultra ? 20 : 16;
    const scale = Math.min(preferences.particles/100,level==="low"?.45:1);
    o.smoke.limit(preferences.thermal || !preferences.effects ? 0 : o.smoke.count*scale);
    for(const pool of [o.glow,o.dusts]) {
      pool.capacity=Math.max(1,Math.floor(pool.parts.length*scale));
      pool.i%=pool.capacity;
      pool.geo.setDrawRange(0,pool.capacity);
      for(let j=pool.capacity;j<pool.parts.length;j++) pool.parts[j].life=0;
    }
    if(warmedShadows!==e.shadowMap.enabled){warmedShadows=e.shadowMap.enabled;o.prime(e);keepPrograms(e);warming.restart()}
    sampleStart = frames = 0;
    governor.reset();
  }
  function monitor(now) {
    if (!sampleStart) {
      sampleStart = now;
      return;
    }
    frames++;
    const elapsed = now - sampleStart;
    if (elapsed < 1250) return;
    const fps = Math.round((frames * 1000) / elapsed);
    ge("#fps").dataset.rate = fps;
    if (preferences["fps-toggle"])
      ge("#fps").textContent = fps + " FPS · " + (elapsed / frames).toFixed(1) + " ms";
    sampleStart = now;
    frames = 0;
    if (preferences.thermal || preferences.quality !== "auto" || Na.get("safe") === "1") return;
    const step=governor.sample(fps,preferences.cap);
    if(!step)return;
    // Only scale the drawing buffer on sustained overload. The UI stays at CSS
    // resolution. Recover in smaller steps after a longer stable period.
    if (autoLevel==="low" && step<0 && fps<40 && lowScale>.9) {
      lowScale=.75/.84;
      applyQuality();
    } else if (autoLevel==="low" && step>0 && lowScale<1) {
      lowScale=Math.min(1,lowScale+.14);
      applyQuality();
    } else if (autoLevel==="medium" && crisp === (step<0)) {
      crisp = !crisp;
      applyQuality();
    } else if (step<0 && autoLevel !== "low") {
      autoLevel = autoLevel === "high" ? "medium" : "low";
      applyQuality();
    } else if (step>0 && autoLevel !== "high") {
      autoLevel = autoLevel === "low" ? "medium" : "high";
      applyQuality();
    }
  }
  setupTuning(preferences,applyQuality,()=>{ if(Xn) Xn.gain.value=Ti?0:preferences.master/200; });
  const launchTrial=(id,job)=>begin(job,()=>a.startRun(false,false,false,0,id));
  bindTrials(a,id=>a.pickHero({mode:"trials",back:()=>ge("#trials").click(),start:job=>launchTrial(id,job)}));bindFarm(a,launchTrial);bindArmory(a,pageTone);bindPower(a,launchTrial);bindChestPick(a,pageTone,Mr);bindPodium(a);bindChests(a,pageTone,Mr);
  a.bestRound=()=>{try{return JSON.parse(localStorage.getItem("wahaj-best"))?.round||0}catch{return 0}};
  bindQuest(a,n,preferences);a.questSound=i=>[0,4,7].forEach((step,j)=>xt(.2,523*2**((step+i*2)/12),523*2**((step+i*2)/12),"triangle",.11,j*.07));
  a.freeSound=()=>{
    // Metal snaps, then the fanfare of a new friend.
    for(let i=0;i<5;i++){en(.09,5200-i*420,1500,1.4,.17,"bandpass",i*.055);xt(.16,1900-i*230,700,"square",.035,i*.055)}
    xt(.5,88,38,"sine",.24,.3);bondFanfare();
  };
  bindBlessings(a,{ask:wantsCards(Na,navigator.webdriver),release:()=>u.releaseAll()});
  a.onBlessed=id=>{
    const hero=a.pilot(),[,number,name]=blessings[id],tint=new ie(boostTint(blessings[id][0]));
    a.vfx.ring(hero.pos,tint,.3,3.6,.6);a.vfx.ring(hero.pos,tint,.2,2.1,.4);a.vfx.halo?.(hero.pos,tint,3.4,.5);
    a.vfx.burst(hero.pos,tint,preferences.motion?18:6,4);a.vfx.popup(vt(hero.pos,2.2),number+" "+name);
    a.flash=Math.max(a.flash,.3);
    [523,659,784,1047].forEach((hz,i)=>{xt(.3,hz,hz*1.004,"triangle",.09,i*.07);xt(.22,hz*2,hz*2.01,"sine",.03,i*.07)});
  };
  const coach=bindCoach(a,last=>{last?Ye.win():Ye.perfect()},preferences);
  bindBook(a,{classes,bosses:bn,storage});
  // Chapters are shared by all heroes: the chapter comes first and then who plays it.
  bindDawn(a,(chapter,resume=false)=>a.pickHero({mode:"dawn",note:tr("الفصل ")+chapter,
    start:job=>begin(job,()=>{a.resumeStory=resume;a.startRun(false,true,false,chapter)})}));
  setupPanels(a,classes,()=>u.releaseAll());
  a.tone=(...args)=>{Mr();pageTone(...args)};
  potionBelt(a);
  bindHomeBoard(a,name=>{M.value=name;S()});
  const redraw = setupLobby(a, Bn, preferences, applyQuality, () => {
    Mr();
    Ye.ui();
  });
  function confirmSolo(start,solo=true){
    const save=solo&&a.checkpoint();
    if(!save)return start();
    // A new run writes over the saved one, so the player sees what would be lost and decides. "Back" changes nothing.
    a.narrate(tr("انتبه! عندك جولة محفوظة"),
      classes[save.job].name+" · "+modeOf("start")[1]+tr(" · الجولة ")+save.wave,
      tr("إذا بدأت جولة جديدة ووصلت إلى الجولة 2، ستختفي جولتك المحفوظة."),[
        [tr("استئناف الجولة المحفوظة"),resumeSolo,{icon:"play",hero:save.job,tint:"#5fe08f"}],
        [tr("بدء جولة جديدة"),start,{icon:"replay",tint:"#ff9a5c"}],
        [tr("رجوع"),()=>{},{icon:"back",small:true}]
      ]);
  }
  ge("#continue").onclick = resumeSolo;
  function resumeSolo(){
    const save = a.checkpoint();
    if (!save) return;
    leavePreviousBattle();
    a.chooseHero(save.job);
    Mr();
    u.releaseAll();
    a.setProfile(I, M.value, E, A);
    if (a.resumeRun()) f();
  }
  setupSeason(a);
  const practiceClass = ge("#practice-class"),
    practiceArt = ge("#practice-art");
  // Lobby redraw keeps the practice list in sync with unlocks.
  for (const art of al) practiceArt.add(new Option(art.name, art.id));
  let returnClass;
  function train(job,live=a.training&&a.livePractice) {
    // Closed heroes are won, not tried.
    if(!available(a,job))return;
    if(!a.training)returnClass=a.discipline;
    Mr();
    u.releaseAll();
    a.startPractice(job,live);
    ge("#drill").textContent=live?tr("دمى"):tr("خصوم");
    ge("#drill").setAttribute("aria-pressed",String(live));
    document.body.classList.add("training");
    f();
    practiceClass.value = job;
    for(const button of ge("#practice-picks").children){
      const active=button.dataset.job===job;
      button.setAttribute("aria-pressed",String(active));
      if(active)ge("#practice-picks").scrollLeft=button.offsetLeft-(ge("#practice-picks").clientWidth-button.offsetWidth)/2;
    }
    for(const option of practiceArt.options){
      option.textContent=option.value===classes[job].ult ? marks[job][english?1:0] : Bn(option.value).name;
    }
    practiceArt.value = a.activeUlt;
  }
  ge("#train").onclick = () => train(a.discipline,false);
  ge("#drill").onclick=()=>train(a.discipline,!a.livePractice);
  practiceClass.onchange = () => {
    // Practising with another class must not change the adventure selection.
    train(practiceClass.value);
    practiceClass.blur();
  };
  practiceArt.onchange = () => {
    a.practiceArt(practiceArt.value);
    practiceArt.blur();
  };
  ge("#leave-practice").onclick = () => ge("#retitle").click();
  let studio;
  // Draw one frame for each selection, reusing the WebGL context and the practice lights.
  a.previewOutfit=(canvas,job,id,front=true,portrait=false)=>{
    if(a.mode!=="title" || !Object.hasOwn(classes,job))return;
    const unit=partyAPI(a).hero(job,I),cam=n.clone();
    try{
      dress(unit,id);
      adorn(unit,a.account.state);boons.dressWares(unit,wearOf(a.account.state));rimLight(unit);
      unit.pos.set(0,0,0);unit.yaw=0;
      br(unit,.015);Sr(unit,0);At(unit);boons.tendWares(unit,2.4);
      const size=Math.min(s.width,s.height);
      const tall=job==="heavy",eye=unit.heroId==="noura"?1.33:tall?1.95:1.62;
      cam.aspect=s.width/s.height;cam.fov=39;
      const height=portrait?eye-(tall?.22:job==='ninja'||job==='mirror'||job==='tayf'?.54:.33):tall?1.41:1.14;
      const z=portrait?1.93:tall?4.68:3.9,stretch=Math.max(1,1/cam.aspect),slant=Math.hypot(1,.3);
      const own=portrait&&identityFrame(unit);
      const shot=hatShot(unit,own?own.aim*unit.scale-.04:height,own?own.distance*unit.scale*.92:z*slant,.35,stretch,0,portrait),far=shot.radius/slant*stretch;
      cam.position.set(far*.30,shot.height+.35,front?far:-far);
      cam.lookAt(0,shot.height,0);cam.updateProjectionMatrix();
      (studio??=portraitStudio(drawCharacters.still))(e,cam,unit,0);
      const ctx=canvas.getContext("2d");ctx.imageSmoothingQuality="high";
      ctx.drawImage(s,(s.width-size)/2,(s.height-size)/2,size,size,0,0,canvas.width,canvas.height);
    }finally{wr(unit)}
  };
  // `fit` tries on a costume or one accessory: {suit,finishing,cosmetic,portrait}. A portrait frames the face.
  a.gearStudio=(canvas,parts,job=a.discipline,wear=wearOf(a.account.state),fit={})=>{
    const h=partyAPI(a).hero(job,I),cam=n.clone(),ctx=canvas.getContext("2d");
    dress(h,fit.suit??a.account.equipped(job,a.progress));adorn(h,a.account.state,fit.finishing??((fit.cosmetic||fit.styleSet)?{cosmetic:fit.cosmetic,styleSet:fit.styleSet}:undefined),!!fit.finishing);boons.dressWares(h,wear);attach(h,parts);rimLight(h);
    let studioTime=0;
    h.pos.set(0,0,0);h.yaw=0;
    const tall=h.job==="heavy",eye=h.heroId==="noura"?1.33:tall?1.95:1.62;
    const usual=fit.portrait?eye-(tall?.22:job==="ninja"||job==="mirror"||job==="tayf"?.54:.33)+(job==="ninja"&&h.hatted?.42:.1):tall?1.33:1.13;
    const crowned=fit.portrait&&job==="ninja"&&h.hatted,own=fit.portrait&&identityFrame(h);
    const radius=own?own.distance*h.scale:crowned?3.1:fit.portrait?2.35:tall?4.8:4.1;
    const height=own?own.aim*h.scale:usual;
    // The camera is fitted once for the hat at rest and once for the top of its equip bounce (finery.js swells it
    // by .12), then slides between the two.
    const bounce=.12;
    let calm=null,peak=null,hat=null,wide=0,high=0,size=0,stretch=1;
    // The drawing surface changes shape when the phone is turned with the shop open.
    const measure=()=>{
      if(s.width===wide&&s.height===high)return;
      wide=s.width;high=s.height;size=Math.min(wide,high);stretch=Math.max(1,high/wide);calm=null;
      cam.aspect=wide/high;cam.fov=39;cam.updateProjectionMatrix();
    };
    return {
      refit(id,values){refit(h,id,values);calm=null},
      // `turn` moves the hero instead of the camera, so hats and glasses can be seen following the head.
      render(angle,dt,turn=0){
        measure();h.yaw=turn;br(h,dt);Sr(h,0);At(h);boons.tendWares(h,studioTime+=dt,!preferences.motion);
        if(!calm){
          hat=hasIdentity(h.job)?wornHat(h):null;
          calm=hatShot(h,height,radius,.28,stretch,0,fit.portrait);peak=hat&&h.shineT>0?hatShot(h,height,radius,.28,stretch,bounce,fit.portrait):calm;
        }
        const swell=!hat||peak===calm?0:Math.max(0,hat.scale.x/hat.userData.rest.size-1)/bounce;
        const far=(calm.radius+(peak.radius-calm.radius)*swell)*stretch,aim=calm.height+(peak.height-calm.height)*swell;
        cam.position.set(Math.sin(angle)*far,aim+.28,Math.cos(angle)*far);
        cam.lookAt(0,aim,0);
        (studio??=portraitStudio(drawCharacters.still))(e,cam,h,0);
        ctx.drawImage(s,(s.width-size)/2,(s.height-size)/2,size,size,0,0,canvas.width,canvas.height);
      },
      dispose(){wr(h)}
    };
  };
  const drawCharacters = characterRenderer(e);
  const welcome=ge("#view-welcome");
  const cameraChoice="wahaj-camera-intro-hidden";
  let seenIntro=false,pendingBattle;
  try{seenIntro=localStorage.getItem(cameraChoice)==="1"}catch{}
  ge("#welcome-heading").textContent=tr("اختر زاوية اللعب");
  ge("#welcome-tip").textContent=tr("اضبط الزاوية والمسافة الآن، أو اضغط أيقونة الكاميرا أعلى الشاشة أثناء القتال لتبديل المنظور.");
  ge("#welcome-adjust").textContent=tr("معاينة الحلبة وتعديل الكاميرا");
  ge("#welcome-label").textContent=tr("لا تظهر مرة أخرى");
  ge("#welcome-go").textContent=tr("ابدأ القتال","start-battle");
  ge("#welcome-back").textContent=tr("رجوع");
  welcome.oncancel=()=>{pendingBattle=null};
  ge("#welcome-back").onclick=()=>{pendingBattle=null;welcome.close()};
  ge("#welcome-go").onclick=()=>{
    const start=pendingBattle;if(!start)return;
    pendingBattle=null;seenIntro=true;
    if(ge("#welcome-hide").checked)try{localStorage.setItem(cameraChoice,"1")}catch{}
    welcome.close();start();
  };
  a.beforeBattle=start=>{
    if(seenIntro||Na.has("debug"))return start();
    if(welcome.open)return;
    pendingBattle=start;welcome.showModal();
  };
  const guide=bindGuide(a,()=>{
    // The guide replaces the longer camera window for a new player. Settings still has it.
    seenIntro=true;try{localStorage.setItem(cameraChoice,"1")}catch{}
  },()=>{if(!Na.has("room"))a.pickHero({mode:"start",start:job=>a.startSolo(job,true)})},()=>ge("#dawn").click(),preferences);
  // The same four lessons again, in the practice arena where nothing can go wrong.
  ge("#tutorial-replay").onclick=()=>{ge("#options").close();train(a.discipline,false);coach.start()};
  const rooms = setupCoop(setupRooms(a, partyAPI(a), f, Mr), a, partyAPI(a), f, Mr);
  ge("#home").onclick = () => ge("#retitle").click();
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (a.mode === "playing" && !a.offerId && !a.soulT) a.paused = true;
      rooms.pause();
      u.releaseAll();
      fightBus.hold(halted(a));
      nn?.suspend().catch(() => {});
    } else {
      sampleStart = frames = 0;
      nn?.resume().catch(() => {});
    }
  });
  let helpPaused = !1;
  const O = () => {
    helpPaused = a.mode === "playing" && !a.paused;
    if (helpPaused) a.paused = !0;
    g.classList.add("on");
  };
  (ge("#helpbtn").addEventListener("click", O),
    ge("#helpmini").addEventListener("click", O),
    ge("#helpClose").addEventListener("click", () => {
      g.classList.remove("on");
      if (helpPaused) {
        a.paused = !1;
        helpPaused = !1;
      }
    }),
    ge("#ult-skip").addEventListener("click", () => a.chooseUlt(-1)));
  try {
    const Z = Number(localStorage.getItem("wahaj-zoom"));
    Z >= 0.75 && Z <= 1.75 && a.setZoom(Z);
  } catch {}
  const panels = document.querySelectorAll(".zoom-panel");
  const pause = ge("#pause");
  let redrawZoom = false;
  a.onZoom = distance => {
    let saved = false;
    try {
      localStorage.setItem("wahaj-zoom", String(distance));
      saved = true;
    } catch {}
    for (const panel of panels) {
      const range = panel.querySelector("input");
      range.value = Math.round(100 / distance);
      panel.querySelector("output").textContent = range.value + "%";
      panel.querySelector('[data-action="zoom-save"]').textContent = english ? (saved?"Save":"Save failed") : saved ? "حفظ" : "تعذّر الحفظ";
    }
    if (a.paused) redrawZoom = true;
    return saved;
  };
  a.onZoom(a.zoomUser);
  for (const panel of panels) {
    const range = panel.querySelector("input");
    const action = name => panel.querySelector('[data-action="zoom-' + name + '"]');
    const save = action("save"), resume = action("resume");
    range.oninput = () => {
      if (a.paused) pause.classList.add("adjusting");
      a.setZoom(100 / Number(range.value));
    };
    action("default").onclick = () => a.resetZoom();
    // Every zoom change is already saved, so this only leaves the preview and plays on.
    if (resume) resume.onclick = () => {
      pause.classList.remove("adjusting");
      ge("#resume").click();
    };
    save.onclick = () => {
      if (a.onZoom(a.zoomUser)) save.textContent = tr("تم الحفظ ✓");
      pause.classList.remove("adjusting");
    };
  }
  (ge("#zoom-in").addEventListener("click", () => a.nudgeZoom(-1)),
    ge("#zoom-out").addEventListener("click", () => a.nudgeZoom(1)),
    ge("#btn-pause").addEventListener("click", () => {
      a.mode === "playing" && (a.paused = !0);
    }),
    ge("#resume").addEventListener("click", () => {
      Mr();
      u.releaseAll();
      a.paused = !1;
    }),
    ge("#pause-sound").addEventListener("click", () => {
      (Mr(), Dc(), Vo(), Ye.ui());
    }),
    // The switch in Settings stays the one place that keeps this choice.
    ge("#pause-voice").addEventListener("click", () => {
      (ge("#voices").click(), Vo());
    }),
    ge("#restart").addEventListener("click", () => confirmSolo(()=>{
      ((a.paused = !1), a.startRun(false,a.story,a.tower,a.dawn?a.wave:0,a.trial?.id), f());
    },a.soloAdventure())),
    ge("#retitle").addEventListener("click", () => {
      a.reading=false;
      if(a.trial?.power)a.showBoxExit?.();
      if(a.training&&returnClass)a.discipline=returnClass;
      (rooms.close(),
        a.backToTitle(),
        hushVoices(),

        u.releaseAll(),
        ge("#pause").classList.remove("on"),
        redraw(),
        Zh(),
        document.body.classList.remove("playing", "training"),
        p.classList.add("on"),
        g.classList.remove("on"),
        _.classList.remove("on"));
    }),

    ge("#mute").addEventListener("click", () => {
      (Mr(), Dc(), Vo());
    }));
  const view = cameraRig(a, n, e, u, Na.has("debug"), preferences);
  // The preview shares the arena and camera but has no controller, AI, clock or save writes.
  let standIn, previewTime = 0;
  a.closePreview = () => {
    if (!standIn) return;
    wr(standIn);
    standIn = null;
    if (a.mode==="title") a.layoutTitle(0);
  };
  function renderPreview(dt){
    if(!standIn){
      for(const h of a.heroes)h.root.visible=false;
      standIn=partyAPI(a).hero(a.discipline,I);
      dress(standIn,a.account.equipped(a.discipline,a.progress));
      adorn(standIn,a.account.state);
      boons.dressWares(standIn,wearOf(a.account.state));
      applyGear(a,standIn);
      rimLight(standIn);
      standIn.pos.set(0,0,0);
      standIn.yaw=sn;
      standIn.root.visible=true;
      previewTime=0;
      contact.rest();
      i.drawArena(a);
    }
    previewTime+=dt;
    br(standIn,dt);Sr(standIn,previewTime);At(standIn);boons.tendWares(standIn,previewTime,!preferences.motion);
    i.update(previewTime,"hunt");
    drawCharacters.still(t);
    view.render(dt,t,standIn);
  }
  controlLayout(u,preferences);
  const F = Na.get("shot");
  (F === "solo" ||
    F === "boss" ||
    F === "squad" ||
    F === "combat" ||
    F === "wave2" ||
    F === "boss3d" ||
    F === "combo" ||
    F === "ultimate" ||
    F === "finisher" ||
    F === "spread" ||
    F === "lightning" ||
    F === "potion" ||
    F === "ultpick" ||
    F === "snow" ||
    F === "volcano" ||
    F === "rings" ||
    F === "stride") &&
    (a.primeShot(F), f());
  const K = [],
    Q = new R();
  let H = performance.now();
  // Resizing a WebGL buffer clears it. Coalesce viewport events and resize at
  // the beginning of a rendered frame, including the paused camera preview.
  let viewportDirty=false, cssWidth=0, cssHeight=0;
  const ae = () => {
    viewportDirty=false;
    measurePage();
    if (a.paused) redrawZoom = true;
    const Z = window.innerWidth,
      Re = Math.max(1, window.innerHeight);
    ((n.aspect = Z / Re),
      n.updateProjectionMatrix(),
      applyQuality(),
      document.body.classList.toggle("portrait", Re > Z));
    if(!fixedSurface && (Z!==cssWidth || Re!==cssHeight)){
      e.setSize(Z,Re,false);
      cssWidth=Z;cssHeight=Re;
    }
  };
  window.addEventListener("resize",()=>{viewportDirty=true});
  ae();Vo();
  let lastUI = -100;
  const radar = minimap(a, ge("#minimap"), preferences);
  const due=framePacer();
  let contextLost=false;
  function releaseGraphics(){
    // Detach r170 disposal listeners while their original context is lost or about to go.
    // Three recreates GPU buffers from the same CPU arrays when drawing resumes.
    // The boss prepared for the next fight has been compiled but stands in no scene yet.
    // Neither do the pieces that only link the programs early, the shared shadow material and effects between two uses.
    const resources=graphicsResources(t,a.prepared?.root,o.warm);
    for(const resource of [...sharedShadows(),...o.resting()])resources.add(resource);
    if(t.environment)resources.add(t.environment);
    for(const resource of resources)resource.dispose();
    // From here on `resources` is the list of what has been released.
    clearIdentitySpares(0,resources);
    releaseShapes(resources);
    // The portrait studio is built again the next time it is needed.
    studio?.dispose(resources);
    studio=undefined;
  }
  function watchSurface(canvas){
    canvas.addEventListener("webglcontextlost", event=>{
      if(canvas!==s)return;
      event.preventDefault();
      contextLost=true;
      u.releaseAll();
      releaseGraphics();
    });
    canvas.addEventListener("webglcontextrestored",()=>{
      if(canvas!==s)return;
      contextLost=false;
      cssWidth=cssHeight=0;viewportDirty=true;a.snapCam=true;redrawZoom=true;
    });
  }
  watchSurface(s);
  // Edge smoothing belongs to the drawing surface itself. When a setting flips it, a fresh canvas takes the
  // place of the old one between two frames: same scene, same camera, same page. The old surface is freed.
  function renewSurface(wanted){
    smooth=wanted; // asked once per change, also when the device refuses a second surface
    const canvas=s.cloneNode(false);
    let next;
    try{next=makeRenderer(canvas,wanted)}catch(error){console.warn("The drawing surface was kept",error);return}
    const old=e,before=s;
    releaseGraphics();
    s=canvas;e=next;
    before.replaceWith(canvas);
    canvas.addEventListener("contextmenu",event=>event.preventDefault());
    watchSurface(canvas);
    o.surface=canvas;
    drawCharacters.attach(next);
    view.attach(next);
    warmedShadows=undefined;fixedSide=0;
    old.dispose();
    old.forceContextLoss();
    cssWidth=cssHeight=0;redrawZoom=true;
    ae();
  }
  // One bad frame must never stop the game: the next frame is always asked for. Each different error is
  // reported once, so the on-device log still shows it.
  const known = new Set();
  const de = (Z) => {
    try { drawFrame(Z); } catch (error) {
      const text = String(error?.stack || error);
      if (known.size < 20 && !known.has(text)) { known.add(text); console.error(error); }
    }
    requestAnimationFrame(de);
  };
  const drawFrame = (Z) => {
    if(contextLost){H=Z;return}
    const wanted=smoothEdges(preferences,Na.get("safe")==="1");
    if(wanted!==smooth)renewSurface(wanted);
    const cap = preferences.thermal ? 30 : preferences.cap;
    if(!due(Z,cap))return;
    const Re = Math.min(0.1, (Z - H) / 1e3);
    if (((H = Z), !document.hidden)) {
      if(viewportDirty)ae();
      // Also on the menu and while paused, where it falls silent.
      score(a);
      fightBus.hold(halted(a));
      if (a.mode !== "title") warming.stop();
      if (a.mode === "title") {
        sampleStart = frames = 0;
        if (!a.booted) {
          a.layoutTitle(0);
          a.booted = true;
          if (Na.has("debug")) ov(a);
        }
        if(view.preview())renderPreview(Re);
        else warming.tick(Z);
        u.endFrame();
        return;
      }
      if (!a.paused) pause.classList.remove("adjusting");
      if (a.paused && pause.classList.contains("on")) {
        if (redrawZoom || view.dirty()) {
          redrawZoom = false;
          view.render(0, t);
        }
        u.endFrame();
        return;
      }
      if (!a.paused && !a.inspecting) monitor(Z);
      else sampleStart = frames = 0;
      ambience(a);
      const Be = view.relative(u.snapshot());
      Be.mute && (Mr(), Dc(), Vo());
      const X = a.paused ? 0 : Re;
      a.hitStop > 0 && (a.hitStop = Math.max(0, a.hitStop - X));
      const te = (a.hitStop > 0 && !a.shotHold) || a.paused,
        _e = a.hitStop > 0 || a.shotHold || a.paused ? 0 : X * a.timeScale;
      if (!halted(a)) turns.tick(X);
      (rooms.frame(_e, X, Be, Z),
        u.endFrame(te && !a.paused && !a.party?.slot),

        i.drawArena(a),
        i.update(Z / 1e3, a.phase, a.phase==='boss' ? a.enemies.find(v=>v.alive && v.enemyKind==='boss')?.pos : null),
        o.update(te ? 0 : X),
        i.illuminate(o.arts, o.limit, te ? 0 : X),
        contact(a,!shaded||!e.shadowMap.enabled),
        a.prepareBoss(e,n),
        a.inspecting ? drawCharacters.watch(a.active()) : drawCharacters(t, a.active()),
        a.inspecting ? inspectHero(a,n,e,studio ??= portraitStudio(drawCharacters.still)) : view.render(X, t),
        keepPrograms(e),
        iv(a, n, r, K, Q));
      if (Z - lastUI >= 32) {
        coach.tick();
        nv(a, u);
        radar.tick(Z);
        if (Na.has("debug") || F) ov(a);
        lastUI = Z;
      }
    }
  };
  requestAnimationFrame(de);
  if(wantsGuide(Na,a.guest,navigator.webdriver))guide.open();
  if (!Na.has("lightapp") && "serviceWorker" in navigator && !Na.has("debug")) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
}
function inspectHero(game,camera,renderer,studio) {
  // Practice can return to the model preview while the last view was first person.
  for(const id of ["reticle","hit-bearing","danger-cue"]){
    const element=ge("#"+id);
    if(!element.hidden)element.hidden=true;
  }
  const heavy = game.discipline === "heavy";
  const distance = Math.max(heavy ? 5.65 : 4.95, 2.35 / camera.aspect);
  const hero = game.active(), aim = heavy ? 1.32 : 1.16;
  const shot = hasIdentity(hero.job) ? inspectShot(hero, camera.aspect, distance, aim) : { distance, shift: 0 };
  camera.fov = sl;
  camera.updateProjectionMatrix();
  camera.position.set(shot.distance * .4,1.85 + shot.shift,shot.distance * .91);
  camera.lookAt(0,aim + shot.shift,0);
  studio(renderer,camera,game.active(),game.fightTime);
}
function teamBoard(game) {
  const team = game.party;
  if (!team) return;
  const pending = team.players.filter((p) => !p.hero.alive && !p.rescued && !team.waits(p));
  const text =
    team.survival > 0
      ? english ? "Hold on " + Math.ceil(6 - team.survival) + "s · the team returns" : "اصمد " + Math.ceil(6 - team.survival) + " ث · تعود الفرقة"
      : team.waits(team.players[team.slot])
        ? "" // the team panel says when, see team-vitals.js
      : team.steer != null
        ? team.players[team.slot].rescued ? "" : tr("اقترب من + لإنعاش بطلك")
      : !game.active().alive
        ? team.players[team.slot].rescued
          ? tr("تعود في الجولة التالية")
          : tr("بانتظار الإنقاذ")
        : pending.length
          ? tr("اقترب من + للإنعاش")
          : "";
  const call = ge("#team-call");
  call.textContent =
    game.mode === "playing" && game.phase === "celebrate" && team.players[game.champion]
      ? english ? "★ Top damage · " + team.players[game.champion].hero.name + " · +35% charge" : "★ أعلى ضرر · " + team.players[game.champion].hero.name + " · شحن +٣٥٪"
      : game.mode === "playing" && game.phase !== "celebrate"
        ? text
        : "";
  const board = game.paused ? ge("#pause-board") : game.hud.showEnd ? ge("#end-board") : null;
  if (!board) return;
  const rows = team.players.slice().sort((a, b) => b.kills - a.kills || b.revives - a.revives);
  const most = Math.max(...rows.map((p) => p.revives));
  const key = JSON.stringify(
    rows.map((p) => [p.hero.name, p.kills, p.revives, p.contribution, p.index === team.slot]),
  );
  if (board.dataset.key === key) return;
  board.dataset.key = key;
  board.replaceChildren();
  function row(name, kills, revives, top, medic) {
    for (const [i, value] of [name, kills, revives].entries()) {
      const cell = document.createElement("span");
      cell.textContent = value;
      if (i === 1 && top) cell.className = "gold";
      if (i === 2 && medic) cell.className = "mint";
      board.append(cell);
    }
  }
  row(tr("ترتيب المباراة"), tr("وحوش"), tr("إنعاش"));
  for (const p of rows)
    row(
      p.hero.name +
        (p.index === team.slot ? tr(" • أنت") : "") +
        (p.contribution ? " · ⚔ " + Math.round(p.contribution) : ""),
      p.kills,
      p.revives,
      p.kills > 0 && p.kills === rows[0].kills,
      most > 0 && p.revives === most,
    );
}
function aidMarkers(game, camera, point) {
  const team = game.party;
  if (!team) return;
  const layer = ge("#rescue-pins");
  while (layer.children.length < team.players.length) layer.append(document.createElement("b"));
  for (const [index, pin] of Array.from(layer.children).entries()) {
    const p = team.players[index];
    setHidden(pin,
      !p ||
      p.hero.alive ||
      p.rescued ||
      team.waits(p) ||
      team.survival > 0 ||
      game.phase === "celebrate" ||
      game.mode !== "playing");
    if (pin.hidden) continue;
    point.copy(p.hero.pos).setY(0.95).project(camera);
    const x = Math.max(20, Math.min(pageWidth() - 20, ((point.x + 1) * pageWidth()) / 2)),
      y = Math.max(30, Math.min(pageHeight() - 24, ((1 - point.y) * pageHeight()) / 2));
    pin.style.transform = "translate(" + x + "px," + y + "px)";
    pin.style.setProperty("--fill", Math.min(100, p.aid * 50) + "%");
    pin.textContent = p.aid ? Math.ceil(2 - p.aid) : "+";
  }
}
let held = false;
function nv(s, e) {
  s.syncBoxes?.();s.syncRoute?.();
  s.syncBelt?.();
  teamBoard(s);
  s.syncTeam?.();
  const t = s.hud;
  if (s.training) {
    ge("#practice-art").disabled = s.stormT > 0;
    hudText(ge("#practice-score"),s.inspecting ? tr("تحرّك أو هاجم للتجربة") : tr("الضرر · ") + s.practiceDamage+(s.livePractice?" · ♥ "+Math.ceil(s.active().hp)+"/"+s.active().maxHp:""));
  }
  // However the pause began (button, hidden tab, phone call), hands and voices are let go once.
  if (s.paused !== held) {
    held = s.paused;
    e.releaseAll();
    if (held) { hushVoices(); ge("#pause-blessings").replaceChildren(...blessingChips(s)); ge("#pause .card").scrollTop = 0; Vo(); }
  }
  if (s.paused)ge("#route-pause").hidden=!s.trial?.power||!!s.authoritative;
  if (s.paused)
    ge("#run-info").textContent = [
      classes[s.discipline].name,
      tr(s.biomeLabel(s.wave)),
      tr(s.modLabel(s.wave)),
      tr("الجمر ") + s.progress.points,
    ]
      .filter(Boolean)
      .join(" · ");
  if (t.showEnd) showContinue(s);
  else setHidden(ge("#rally"), true);
  if (t.showEnd)
    if(s.party?.slot)ge("#earned").textContent=tr("يُحفظ جمر الفريق لدى المضيف");
    else if(ge("#earned").dataset.sum!==String(s.earned)||!ge("#earned").firstElementChild){
      ge("#earned").dataset.sum=String(s.earned);
      ge("#earned").replaceChildren(chip("ember","+"+s.earned,tr("جمرة")));
    }
  (hudText(ge("#wave"),tr(t.waveLabel)),
    // A boss that lends its spirit is a built-in name, whatever the player typed as their own.
    hudText(ge("#heroName"),s.possessed?.alive?tr(t.heroName):heroLabel(t.heroName,s.guest?.typed)),
    hudText(ge("#ward"),s.pilot()?.sunWard>0&&s.simClock<s.pilot().sunUntil?Math.ceil(s.pilot().sunWard):""),
    setHidden(ge("#ward"),!ge("#ward").textContent),
    hudText(ge("#hp-text"),Math.ceil(t.heroHp)+" / "+Math.round(t.heroMax)),
    ge("#combo").classList.toggle("on", t.combo >= 2),
    hudText(ge("#comboN"),`×${t.combo}`),
    ge("#rage").classList.toggle("on", s.helm().rageT > 0.05),
    hudText(ge("#rageN"),String(Math.max(1, Math.ceil(s.helm().rageT)))),
    ge("#legend").classList.toggle("on", s.legendLabel.length > 0),
    hudText(ge("#legendN"),s.legendLabel),
    ge("#pause").classList.toggle("on", s.paused),
    rv(s),
    ge("#heroplate").classList.toggle("low",meter("heroHp",t.heroHp,t.heroMax)<=.3),
    setFill("quota",t.boss?1:t.kills/Math.max(1,t.killGoal)),
    hudText(ge("#quota"),t.boss
      ? challengeLabel(s) || tr("الزعيم في الحلبة")
      : s.shard?.road?s.shard.label:challengeLabel(s) || `${tr("الوحوش","enemies")}: ${Math.min(t.kills, t.killGoal)}/${t.killGoal}`),
    ge("#boss").classList.toggle("prize",!!t.boss?.prize),
    ge("#boss").classList.toggle("on", !!t.boss && t.mode === "playing"),
    ge("#boss").classList.toggle("enraged", !!t.boss?.enraged),
    ge("#enrage").classList.toggle("on", s.enrageT > 0 && t.mode === "playing" && !t.showEnd),
    t.boss &&
      (hudText(ge("#bossName"),tr(t.boss.name)),
      hudText(ge("#bossTitle"),titleBeside(tr(t.boss.name),tr(t.boss.title))),
      hudText(ge("#boss-percent"),Math.ceil(100*meter("bossHp",t.boss.hp,t.boss.max))+"%"),
      meter("boss-balance",t.boss.gauge,1)));
  const a = ge("#ult-slots"),
    kin = s.helm() === s ? s.discipline : s.pilot().job,
    l = kin+"|"+t.ults.map((f) => f.id).join("|");
  if (
    (a.dataset.sig !== l &&
      ((a.dataset.sig = l),
      a.replaceChildren(),
      t.ults.forEach((f, M) => {
        const y = document.createElement("button");
        ((y.type = "button"),
          (y.className = "ult-btn"),
          y.style.setProperty("--c", f.color));
        const x = f.storm
          ? t.storm.toFixed(1)
          : f.charge >= 100
            ? f.short
            : `${Math.max(0, Math.ceil((100 - f.charge) / 10))}`;
        y.innerHTML = "<span></span><i></i><b></b>";
        const I = y.querySelector("span"),
          E = y.querySelector("b");
        (I && (M===0&&f.id===classes[kin]?.ult?seal(I,kin):icon(I,f.id)),
          y.setAttribute("aria-label", M===0&&f.id===classes[kin]?.ult ? marks[kin][english?1:0] : f.name),
          E && (E.textContent = f.storm || f.charge < 100 ? `${x}${tr("ث")}` : ""),
          y.classList.toggle("ready", f.charge >= 100 || f.storm),
          y.classList.toggle("storm", f.storm),
          y.addEventListener("pointerdown", (C) => {
            (C.preventDefault(), C.stopPropagation(), y.setPointerCapture(C.pointerId), e.queueUlt(M));
          }),
          a.appendChild(y));
      })),
    a.querySelectorAll(".ult-btn").forEach((f, M) => {
      const y = t.ults[M];
      if (!y) return;
      const x = f.querySelector("b"),
        E = y.storm
          ? t.storm.toFixed(1)
          : `${Math.max(0, Math.ceil((100 - y.charge) / (s.roundMod === "assault" ? 16 : 10)))}`;
      (x && hudText(x,y.storm || y.charge < 100 ? `${E}${tr("ث")}` : ""),
        chargeRing(f, y.charge, y.charge >= 100 || y.storm),
        f.classList.toggle("ready", y.charge >= 100 || y.storm),
        f.classList.toggle("storm", y.storm));
    }),
    ge("#ultpick").classList.toggle("on", !!t.offer),
    t.offer)
  ) {
    ((ge("#offer-name").textContent = t.offer.name), (ge("#offer-line").setAttribute("aria-label", t.offer.line)));
    const f = ge("#offer-badge");
    if (f.dataset.element !== t.offer.id) {
      f.dataset.element = t.offer.id;
      ge("#offer-line").replaceChildren(...(elementGifts[t.offer.id] || []).map(([pic, text]) => chip(pic, "", text)));
    }
    iconOnce(f, t.offer.id);
    const M = ge("#replace-row"),
      y = `${t.offer.id}:${t.ults.map((x) => x.id).join(",")}`;
    M.dataset.sig !== y &&
      ((M.dataset.sig = y),
      M.replaceChildren(),
      t.ults.forEach((x, I) => {
        const E = document.createElement("button");
        ((E.type = "button"),
          E.appendChild(document.createElement("span")),
          icon(E.firstChild, x.id),
          E.append(tr("استبدال ") + x.name),
          E.addEventListener("click", () => s.chooseUlt(I)),
          M.appendChild(E));
      }));
  }
  const skill=ge("#btn-skill"),pilot=s.pilot(),job=pilot.driven?pilot.job:kin;
  if(skill.dataset.title!==job && classes[job]){
    skill.dataset.title=job;
    const {skill:title}=classes[job];
    dressActions(job);
    skill.setAttribute("aria-label",title);skill.title=title;
  }
  const extra=ge("#btn-second"), art=secondSkills[job];
  if(art && extra.dataset.title!==job){
    const title=english?art.en:art.ar;
    extra.dataset.title=job;
    extra.setAttribute("aria-label",title);
    extra.title=title+" · "+(english?art.hintEn:art.hintAr);
  }
  comboPips(t.pips);
  s.syncTakeover?.();
  document.body.classList.toggle("calm",!preferences.motion);
  if(art)cool("btn-second","secondCd",pilot.secondCd||0,art.cd*(1-.03*(pilot.masteryRank||0)));
  cool("btn-skill","skillCd",t.skillCd,t.skillCdMax);
  const d = ge("#squad"),
    // Human and bot teammates have their own live plate. Keep recruited allies here.
    allies = s.party ? t.allies.filter(ally => !ally.teammate) : t.allies,
    p = allies.map((f) => f.name).join("|");
  if (d.dataset.sig !== p) {
    ((d.dataset.sig = p), d.replaceChildren());
    for (const f of allies) {
      const M = document.createElement("div");
      ((M.className = "ally"),
        (M.dataset.name = f.name),
        (M.innerHTML = '<span></span><div class="bar"><i></i></div>'),
        d.appendChild(M));
    }
  }
  d.querySelectorAll(".ally").forEach((f) => {
    const M = allies.find((I) => I.name === f.dataset.name);
    if (!M) return;
    const y = f.querySelector("span");
    y && hudText(y,tr(M.name));
    const x = f.querySelector("i");
    x instanceof HTMLElement &&
      ((x.style.transform = `scaleX(${Math.max(0, M.hp / Math.max(1, M.max))})`),
      (x.style.background = M.accent));
  });
  const g = ge("#hint");
  (hudText(g,tr(t.hint)),
    g.classList.toggle("on", t.hint.length > 0 && !t.banner && t.mode === "playing"),
    // The strip has the top of the screen to itself. The banner waits and then plays its full time.
    ge("#banner").classList.toggle("on", !!t.banner && !(s.cutT > 0)),
    ge("#banner").classList.toggle("solo-focus",s.soloAdventure()&&t.mode==="playing"&&!t.boss),
    ge("#banner").classList.toggle("hero-down",!!t.banner&&!!s.party?.waits(s.party.players[s.party.slot])&&t.banner.sub===s.returnCue()),
    ge("#banner").classList.toggle("ally-joined",!!t.banner&&(t.banner.kicker+t.banner.big).includes("انضم لفريقك!")),
    ge("#banner").classList.toggle("round-title",!!s.trial?.power&&!t.boss),
    ge("#banner").classList.toggle("chapter",!!s.story && !t.boss),
    ge("#end").classList.toggle("forge-win",!!t.win),
    document.body.classList.toggle("forge-won",!!t.win&&!!t.showEnd),
    ge("#banner").classList.toggle("boss-arrival", !!t.boss),
    t.banner &&
      (rich(ge("#bnK"),tr(t.banner.kicker)),
      rich(ge("#bnB"),tr(t.banner.big)),
      rich(ge("#bnS"),tr(t.banner.sub)),
      bannerPicture(t.banner.icon)),
    (ge("#flash").style.opacity = String(Math.min(preferences.motion ? 0.34 : 0.08, t.flash))),
    (ge("#hurt").style.opacity = String(Math.min(0.68, t.hurt))),
    (ge("#slow").style.opacity = s.timeScale < 0.95 ? "1" : "0"),
    ge("#end").classList.toggle("on", t.showEnd),
    storyRetry(s, t),
    // An online room keeps its heroes: they belong to other players too.
    setHidden(ge("#change-heroes"), !t.showEnd || !!s.authoritative || !!s.party && !s.party.bots),
    t.showEnd &&
      ((ge("#endTitle").textContent = tr(t.endTitle)),
      rich(ge("#endSub"), tr(t.endSub)),
      (ge("#stRound").textContent = String(t.wave)),
      (ge("#stBoss").textContent = String(t.recruited)),
      (ge("#stKills").textContent = String(t.defeated)),
      Zh()));
}
// After a lost chapter the main button says where it goes on, and a second one starts it over.
function storyRetry(s, t) {
  const kept = t.showEnd && s.dawn && !t.win ? markOf(s, s.wave) : 0, main = ge("#again"), over = ge("#replay-chapter"), safe = !!kept && markSaved(s, s.wave), key = t.showEnd ? kept + (kept && !safe ? "!" : "") : "";
  if (main.dataset.kept === key) return;
  main.dataset.kept = key;
  main.dataset.label ||= main.textContent;
  over.hidden = !kept;
  over.textContent = tr("ابدأ الفصل من جديد","start-chapter-over");
  if (kept) main.innerHTML = boost(safe ? "flag" : "play") + "<span></span>", main.lastChild.textContent = (safe ? tr("أكمل من نقطة الحفظ ") : tr("أكمل، لم يُحفظ ")) + Math.min(5, kept) + "/5";
  else if (key) main.textContent = main.dataset.label;
}
function Zh() {
  let s = { round: 0, kills: 0 };
  try {
    s = { ...s, ...JSON.parse(localStorage.getItem("wahaj-best") || "{}") };
  } catch {}
  const e = document.querySelector("#best-line");
  e &&
    (e.textContent = english ? (s.round ? `Best round: ${s.round} · Most monsters: ${s.kills}` : "Defeat bosses to recruit them") : s.round
      ? `أعلى جولة: ${s.round} · أكثر وحوش هزمتها: ${s.kills}`
      : "اهزم الزعماء وضمّهم إلى صفوفك");
  const t = document.querySelector("#stBestRound"),
    n = document.querySelector("#stBestKills");
  (t && (t.textContent = String(s.round || 0)), n && (n.textContent = String(s.kills || 0)));
}
function iv(s, e, t, n, i) {
  s.syncQuest?.();
  aidMarkers(s, e, i);
  const hero = s.pilot(),
    pin = ge("#hero-pin");
  setHidden(pin, s.viewFirst || s.inspecting || !hero.alive || s.mode !== "playing");
  if (!pin.hidden) {
    i.copy(hero.root.position);
    // A hat on a painted hero's larger head reaches higher. Otherwise the pin sits where every hero has it, or just over tall headwear.
    i.y += hero.scale * (hasIdentity(hero.job) && wornHat(hero) ? 2.95 : Math.max(2.18, hero.identity?.top ?? 0));
    i.project(e);
    pin.style.transform =
      "translate3d(" + ((i.x + 1) * pageWidth()) / 2 + "px," + ((1 - i.y) * pageHeight()) / 2 + "px,0)";
  }
  if(s.authoritative&&s.trial?.power)for(const u of s.enemies)if(u.hunter)rounds.moveBox(u,performance.now()/1000);
  const r = s.enemyViews();
  for (; n.length < r.length;) {
    const o = document.createElement("div");
    ((o.className = "whp"), (o.innerHTML = "<i></i>"), t.appendChild(o), n.push(o));
  }
  for (let o = 0; o < n.length; o++) {
    const a = n[o],
      l = r[o];
    if (!l) {
      a.style.display = "none";
      continue;
    }
    i.set(l.x,l.y+groundHeight(s.scene,l.x),l.z).project(e);
    if(l.boxTime!=null){
      if(i.z>1){i.x=-i.x;i.y=-2}
      const dx=i.x,dy=i.y;
      // Keep the countdown in the safe field when the mimic flees out of view.
      const edge=Math.max(1,Math.abs(dx)/.85,dy>0?dy/.51:-dy/.69);
      i.x/=edge;i.y/=edge;
      const arrow=edge>1?["→","↘","↓","↙","←","↖","↑","↗"][(8+Math.round(Math.atan2(-dy,dx)*4/Math.PI))%8]:"◷";
      const text=arrow+" "+l.boxTime;
      if(a.dataset.box!==text)a.dataset.box=text;
    }else if(a.hasAttribute("data-box"))a.removeAttribute("data-box");
    if (l.boxTime==null&&(i.z>1||i.z< -1||Math.abs(i.x)>1.1||Math.abs(i.y)>1.1)) {
      a.style.display = "none";
      continue;
    }
    a.style.display = "block";

    const c = (i.x * 0.5 + 0.5) * pageWidth(),
      h = (-i.y * 0.5 + 0.5) * pageHeight();
    a.style.transform = `translate(${c}px, ${h}px) translate(-50%, -120%)`;
    const u = a.querySelector("i");
    if (u) {
      u.style.transform = `scaleX(${Math.max(0, l.hp / l.max)})`;
      u.style.background = l.teammate ? "#65f8e7" : l.ally ? "#46b4ff" : "";
    }
  }
}
// What each collectable ultimate does, in two pictures.
const elementGifts={
  bolt:[["bolt",tr("صعق")],["attack",tr("ضرر قوي")]],fire:[["burn",tr("حرق")],["attack",tr("ضرر مستمر")]],
  ice:[["slow",tr("إبطاء")],["attack",tr("ضرر")]],wind:[["push",tr("دفع بعيد")],["attack",tr("ضرر")]],
  dark:[["mend",tr("تداويك")],["attack",tr("ضرر")]],quake:[["quake",tr("قذف")],["breaker",tr("يوقف هجومهم")]],
  volcano:[["blast",tr("انفجار")],["burn",tr("حمم")]],gravity:[["pull",tr("سحب")],["blast",tr("انفجار")]]
};
function bannerPicture(name){
  const el=ge("#bnI"),key=boosts.includes(name)?name:"";
  if(el.dataset.icon===key)return;
  el.dataset.icon=key;el.hidden=!key;el.innerHTML=key?boost(key):"";
}
// The plate has one line. A master's title is its own name, so beside the name only the rest is worth the room.
export const titleBeside=(name,title)=>title===name?"":title.endsWith(" · "+name)?title.slice(0,-name.length-3):title;
function hudText(el,value){const text=String(value);if(el.textContent!==text)el.textContent=text}
function rv(s) {
  const e = s.soulCards(),
    t = s.soulT > 0 && e.length > 0;
  (ge("#soul").classList.toggle("on", t),
    document.body.classList.toggle("soul", t),
    hudText(ge("#soul-time"), Math.max(0, Math.ceil(s.soulT))));
  const n = ge("#soul-row"),
    i = e.map((r) => r.uid).join(",");
  if (n.dataset.sig !== i) {
    ((n.dataset.sig = i), n.replaceChildren());
    for (const r of e) {
      const o = document.createElement("button");
      ((o.type = "button"), (o.className = "soul-card"), (o.innerHTML = "<i></i><b></b><small></small>"));
      const a = o.querySelector("i"),
        l = o.querySelector("b"),
        c = o.querySelector("small");
      (a && ((a.innerHTML = boost("ally", r.accent)), a.style.setProperty("--tint", r.accent)),
        l && (l.textContent = tr(r.name)),
        c && (c.textContent = "♥ " + Math.ceil(r.hp)),
        o.addEventListener("click", () => s.chooseSoul(r.uid)),
        n.appendChild(o));
    }
  }
}
function Vo() {
  const s = ge("#mute"), off = Lc();
  ((s.textContent = off ? "🔇" : "🔊"), s.setAttribute("aria-label", off ? tr("تشغيل الصوت") : tr("كتم الصوت")));
  for (const [id, on, icon, name] of [
    ["#pause-sound", !off, off ? "🔇" : "🔊", tr("الصوت")],
    ["#pause-voice", preferences.voices, preferences.voices ? "🗣️" : "🤐", tr("الأصوات")],
  ]) {
    const button = ge(id);
    button.querySelector("i").textContent = icon;
    button.querySelector("span").textContent = name;
    button.querySelector("small").textContent = on ? tr("يعمل") : tr("متوقف");
    button.setAttribute("aria-pressed", String(on));
  }
}
function ov(s) {
  const e = s.active();
  window.__WAHAJ = {
    previewStage: wave=>{
      if(!Na.has("debug") || s.party || s.mode!=="playing" || s.training || !Number.isSafeInteger(wave) || wave<1 || wave>10000)return;
      s.clearCombat();s.wave=wave;s.phase="hunt";s.offerId=null;s.kills=0;s.killGoal=s.goalFor(wave);
      s.applyRound(wave);s.fillMobs();s.pilot().iFrame=45;s.bannerT=s.hintT=0;
    },
    realm:s.realm,
    bossRealm:s.enemies.find(unit=>unit.alive && unit.enemyKind==="boss")?.originRealm,
    previewHazard: id=>{
      if(!Na.has("debug") || s.party || s.training || s.mode!=="playing" ||
        s.phase!=="hunt" || !Xc.includes(id))return;
      s.clearCombat();
      s.realm=id;
      s.onBiome(id);
      s.pilot().pos.set(0,0,0);
      s.pilot().iFrame=60;
      s.eventT=.01;
    },
    previewWorld: id => { if (!s.party && [...Xc,...lateIds,"mirage","abyss"].includes(id)) s.onBiome(id); },
    testArt: (kind) => {
      if (s.party || !Dx.has(kind) || s.mode !== "playing") return;
      s.clearCombat();
      s.active().iFrame = 10;
      s.killGoal = 99;
      s.bannerT = s.hintT = 0;
      const target = s.spawnEnemy("brute", 0, -2.6);
      target.hp = target.maxHp = 9999;
      target.stagger = 3;
      s.vortexPos.copy(target.pos);
      s.activeUlt = kind;
      s.castWave();
      return s.vfx.arts.map((a) => a.root.name);
    },
    inspecting: !!s.inspecting,
    training: s.training,
    tower:s.tower,story:s.story,unlocked:available(s,"gunner"),
    practiceDamage: s.practiceDamage,
    ready: s.ready,
    partySlot: s.party?.slot,
    team: s.party?.players.map(({ hero }) => ({
      job: hero.job,
      secondCd:hero.secondCd||0,
      suit: hero.suit,
      x: hero.pos.x,
      z: hero.pos.z,
      hp: hero.hp,
      anim: hero.anim,
    })),
    mode: s.mode,
    wave: s.wave,
    phase: s.phase,
    combo: s.combo,
    pips: s.hud.pips,
    steer: s.party?.steer ?? null,
    charge: s.charge,
    storm: s.stormT,
    foeHp: s.foeHpSum(),
    potions: s.potionCount(),
    forceUlt: () => s.debugUltimate(),
    setWeapon: (t) => s.debugWeapon(t),
    arm: (t) => s.debugArm(t),
    zoom: s.zoomUser,
    get music() { return maestro?.track || ""; },
    cam: s.camDist,
    setZoom: (t) => s.setZoom(t),
    rage: s.rageT,
    paused: s.paused,
    meteors: s.activeMeteors(),
    foes: s.foeDots(),
    vortex: s.vortexAt(),
    dropPower: () => s.debugDropPower(),
    crit: () => s.debugCrit(),
    rings: s.ringColors(),
    layout: s.layout?.shape,
    stageSeed: s.stageSeed,
    objective: s.gauntlet?.kind || s.challenge?.kind || "hunt",
    bossNumber: s.gauntlet ? s.gauntlet.index+1 : 1,
    previewArena: (shape, objective = "hunt") => {
      if (!s.party && s.mode === "playing") {
        setStage(s,{shape, objective});
        s.pilot().iFrame = 20;
        s.bannerT = s.hintT = 0;
      }
    },
    arena: s.arenaRadius(),
    size: s.arenaSize,
    setArena: (t) => s.debugArena(t),
    burn: () => s.debugBurn(),
    legend: s.legendLabel,
    soul: s.soulT,
    souls: s.soulCards(),
    openSoul: () => s.debugOpenSoul(),
    playSoul: () => s.debugPlaySoul(),
    possessed: s.pilot().driven ? s.pilot().name : "",
    eclipse: s.eclipseOn,
    showEclipse: () => s.debugEclipse(),
    plan: s.planView(),
    restart: () => s.debugRestart(),
    style: s.active().style,
    missiles: s.projectiles.map((p) => p.kind || "orb"),
    arts: s.vfx.arts?.map((a) => a.root.name),
    unlockPath: () => s.debugUnlockPath(),
    ults: s.hud.ults.map((t) => t.short),
    offer: s.hud.offer?.short ?? "",
    showPotion: () => s.debugShowPotion(),
    hurtDrop: () => s.debugHurtDrop(),
    perfects: s.perfects,
    enemies: s.enemyViews().length,
    allies: s.hud.allies.length,
    recruited: s.hud.recruited,
    allyMax: s.hud.allies[0]?.max ?? 0,
    defeated: s.hud.defeated,
    kills: s.hud.kills,
    killGoal: s.hud.killGoal,
    bossHp: s.hud.boss ? s.hud.boss.hp : null,
    pos: { x: e.pos.x, z: e.pos.z },
    hp: e.hp,
    maxHp: e.maxHp,
    slay: () => s.debugSlay(),
  };
}
function ge(s) {
  const e = document.querySelector(s);
  if (!e) throw new Error(`missing ${s}`);
  return e;
}
