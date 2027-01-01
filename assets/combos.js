// Five different normal strikes for every hero. Data and small pure helpers only, so all of it can be tested alone.
//
// A class keeps the sustained damage and ultimate charge it had with its older, shorter chain:
//   rate = damage per second while Attack is held, beat = the old average seconds between strikes.
// Each strike has a weight. Its damage is worked out from rate, so timing can be tuned without changing balance.
import {carriage,jolt} from "./strokes.js";
import {strikes} from "./balance.js";
const clips={slant:"1H_Melee_Attack_Slice_Diagonal",flat:"1H_Melee_Attack_Slice_Horizontal",chop:"1H_Melee_Attack_Chop",
 slam:"2H_Melee_Attack_Chop",whirl:"2H_Melee_Attack_Spin",shoot:"Spellcast_Shoot",cast:"Spellcasting"};
export const steps=5;
// name, weight, contact, active, end, range, arc, clip, body turn [x,y,z], body shift [x,y,z], extras
// Extras: side (-1 left to right), tilt (roll of the blade trail), push/drift (step forward/sideways), hop, spin (body turns),
// shots (angles), converge (the shots start side by side, this far apart per angle, and meet on the target),
// edge (share of the damage carried by shots off the centre line), follow (second arrow after this delay), pierce (enemies one shot may pass through), knock, power, breaks, quake.
const table={
 warrior:{...strikes.warrior,knock:2.9,stagger:.17,moves:[
  ["diagonal",1,.06,.12,.24,2.65,2.32,"slant",[.06,.5,.14],[0,0,.14],{side:1,tilt:.35}],
  ["reverse",1.05,.055,.12,.23,2.77,2.87,"flat",[.02,.72,-.12],[0,0,.12],{side:-1}],
  ["thrust",1.1,.06,.12,.25,3.3,1,"chop",[.2,.16,0],[0,-.05,.42],{side:1,push:1.6,breaks:true}],
  ["rising-cut",1.25,.065,.13,.27,2.85,2.3,"slant",[-.32,.3,.12],[0,.2,.16],{side:-1,tilt:1.05,hop:.12}],
  ["spin",1.9,.085,.22,.36,3.05,5.6,"whirl",[.05,.2,0],[0,.06,.12],{side:1,spin:1,hop:.26,knock:5.9}]]},
 ninja:{...strikes.ninja,knock:1.3,stagger:.13,moves:[
  ["star",1,.09,.09,.265,12,1.75,"shoot",[0,.5,0],[.12,-.05,0],{side:1}],
  ["backhand-star",1.1,.09,.09,.265,12,1.75,"flat",[0,-.62,.1],[.16,-.03,.02],{side:1,drift:1.5}],
  ["three-stars",.9,.105,.1,.3,12,1.75,"shoot",[.12,.34,0],[0,-.14,.06],{side:-1,shots:[-.245,0,.245],edge:.5,breaks:true}],
  ["low-star",1.25,.095,.1,.28,12,1.75,"slant",[.3,.42,.12],[.1,-.2,.1],{side:-1,push:1.2}],
  ["star-storm",1.35,.125,.14,.4,12,1.75,"whirl",[0,.2,0],[0,.14,0],{side:1,spin:1,hop:.32,shots:[-.42,-.21,0,.21,.42],edge:.5,knock:2.4}]]},
 samurai:{...strikes.samurai,knock:2.9,stagger:.14,moves:[
  ["draw-cut",1,.079,.1,.24,2.56,1.75,"slant",[0,.78,.095],[.1,-.09,.27],{tilt:.2}],
  ["crosscut",1.05,.065,.11,.23,2.68,2.2,"flat",[.05,.84,-.1],[.08,-.06,.24],{}],
  ["sidestep-cut",1.15,.08,.1,.25,2.75,2.1,"slant",[.04,.5,.24],[.26,-.04,.12],{drift:2.4,breaks:true}],
  ["returning-cut",1.25,.075,.11,.25,2.8,2.4,"flat",[-.14,1.02,-.08],[-.14,.03,.2],{tilt:.7}],
  ["whirlwind",2.1,.095,.21,.36,2.95,5.4,"whirl",[.04,.2,.06],[0,.05,.2],{spin:1,hop:.3,knock:5.9,back:true}]]},
 mage:{...strikes.mage,knock:2.9,stagger:.14,moves:[
  ["frost-orb",1,.17,.07,.43,10,1.05,"shoot",[0,-.15,0],[0,.07,0],{side:1}],
  ["side-orb",1.05,.165,.07,.42,10,1.05,"flat",[0,.42,.08],[.08,.05,0],{side:-1}],
  ["twin-orbs",.8,.18,.08,.44,10,1.05,"cast",[-.18,0,0],[0,.16,0],{side:1,shots:[-.13,.13],converge:2.4,breaks:true}],
  ["low-orb",1.2,.17,.07,.43,10,1.05,"slam",[.28,.1,0],[0,-.08,.14],{side:-1}],
  ["glacier",1.85,.2,.12,.52,10.5,1.05,"cast",[-.24,.24,0],[0,.3,0],{side:1,pierce:2,hop:.3,knock:5.9}]]},
 lancer:{...strikes.lancer,knock:2.6,stagger:.14,moves:[
  ["jab",1,.05,.11,.2,3.7,.96,"chop",[.13,.06,0],[0,0,.31],{side:1}],
  ["side-jab",1,.045,.11,.19,3.9,1.05,"chop",[.1,.3,.08],[.12,0,.28],{side:-1}],
  ["shaft-sweep",1.15,.06,.12,.24,3.6,2.4,"flat",[0,.7,.05],[0,0,.14],{side:1,breaks:true}],
  ["low-lunge",1.25,.055,.13,.24,4.2,.9,"slam",[.32,0,0],[0,-.16,.5],{side:1,push:2.6}],
  ["skewer",1.9,.08,.18,.34,4.5,1.08,"slam",[.22,.16,0],[0,.08,.62],{side:-1,push:3.6,hop:.22,knock:6.1}]]},
 heavy:{...strikes.heavy,knock:4.5,stagger:.18,power:2,moves:[
  ["sweep",1,.15,.09,.44,2.85,Math.PI*2,"whirl",[.12,.5,0],[0,-.06,0],{side:1}],
  ["reverse-sweep",1.05,.15,.1,.44,2.9,Math.PI*2,"flat",[.1,.72,.1],[0,-.08,.04],{side:-1}],
  ["shoulder-check",.95,.13,.1,.38,2.5,2.2,"chop",[.3,-.7,0],[0,-.12,.52],{side:1,push:4.4,breaks:true,knock:6.5}],
  ["overhead-slam",1.3,.19,.1,.5,3,2.6,"slam",[.44,.1,0],[0,-.14,.2],{side:1,tilt:1.15,knock:5.5}],
  ["earthquake",1.75,.26,.14,.64,3.2,Math.PI*2,"slam",[.56,0,0],[0,-.2,.1],{side:-1,hop:.42,quake:true,knock:8.5}]]},
 archer:{...strikes.archer,knock:.85,stagger:.14,follow:.09,moves:[
  ["quick-shot",1,.115,.07,.41,13,1.75,"shoot",[0,.16,0],[0,0,-.06],{side:1}],
  ["angled-shot",1.05,.115,.08,.41,13,1.75,"flat",[0,.5,.2],[.14,0,0],{side:-1,drift:2}],
  ["double-shot",1,.115,.17,.42,13,1.75,"shoot",[-.1,.1,0],[0,.05,-.1],{side:1,breaks:true}],
  ["retreat-shot",1.2,.11,.09,.4,13,1.75,"cast",[-.26,.2,0],[0,.08,-.3],{side:-1,push:-5}],
  ["piercing-shot",2.1,.15,.16,.5,14,1.75,"shoot",[-.16,.34,0],[0,.1,-.16],{side:1,push:-1.2,hop:.22,pierce:3,follow:0,knock:3}]]},
 dragon:{...strikes.dragon,knock:2.9,stagger:.14,moves:[
  ["jab",1,.06,.1,.22,2.25,1.9,"chop",[.04,.42,0],[0,0,.24],{side:1}],
  ["cross",1.05,.06,.11,.23,2.35,1.9,"flat",[.06,.9,0],[0,0,.37],{side:-1}],
  ["hook",1.15,.065,.12,.25,2.3,2.7,"slant",[0,1.15,.18],[.1,0,.2],{side:1,breaks:true}],
  ["uppercut",1.3,.065,.14,.29,2.35,2,"slant",[-.42,.4,0],[0,.32,.24],{side:-1,tilt:1.2,hop:.3}],
  ["ground-smash",1.9,.09,.2,.38,2.75,4.6,"slam",[.5,.1,0],[0,-.18,.2],{side:1,hop:.2,wave:true,knock:5.9}]]},
 shadow:{...strikes.shadow,knock:.65,stagger:.14,moves:[
  ["reap",1,.14,.09,.41,3.45,2.49,"slant",[0,1.17,-.16],[0,0,.08],{side:1}],
  ["back-reap",1.05,.135,.1,.41,3.45,2.8,"flat",[0,1.3,.12],[0,.03,.04],{side:-1}],
  ["hooking-pull",1.1,.14,.09,.42,3.6,1.6,"chop",[-.24,.3,0],[0,0,-.3],{side:1,knock:-2.2,breaks:true}],
  ["rising-moon",1.2,.14,.1,.43,3.5,2.5,"slam",[-.34,.44,.1],[0,.16,.1],{side:-1,tilt:1.05,hop:.14}],
  ["harvest",1.8,.16,.2,.52,3.6,5.8,"whirl",[.06,.2,-.1],[0,.05,0],{side:1,spin:1,hop:.3,knock:4.3}]]},
 gunner:{...strikes.gunner,knock:3.5,stagger:.14,moves:[
  ["shell",1,.21,.08,.6,13,1.75,"shoot",[-.1,.06,0],[0,0,-.12],{side:1,push:-1.4}],
  ["hip-shell",1,.2,.08,.6,13,1.75,"flat",[0,.46,.1],[.12,-.04,-.08],{side:-1,push:-1.4,drift:1.2}],
  ["brace-shell",1.05,.22,.08,.62,13,1.75,"cast",[.2,0,0],[0,-.18,-.05],{side:1,push:-.4,breaks:true}],
  ["lob",1.1,.21,.09,.62,13,1.75,"slam",[-.3,.1,0],[0,.1,-.1],{side:-1,push:-1.8}],
  ["big-blast",1.7,.25,.14,.74,14,1.75,"shoot",[-.36,.16,0],[0,.12,-.34],{side:1,push:-3.6,hop:.26,knock:4.6}]]},
 falcon:{...strikes.falcon,knock:.73,stagger:.14,moves:[
  ["right-wing",1,.07,.1,.24,2.35,2.25,"slant",[.12,.72,.1],[0,0,.2],{side:1,tilt:.4}],
  ["left-wing",1,.065,.1,.23,2.35,2.25,"slant",[.12,.72,.1],[.06,0,.2],{side:-1,tilt:.4}],
  ["scissor",1.2,.075,.12,.26,2.5,1.5,"chop",[.26,.08,0],[0,-.06,.36],{side:1,push:1.8,twin:true,breaks:true}],
  ["soaring-cut",1.25,.07,.13,.27,2.45,2.4,"flat",[-.28,.5,.2],[0,.26,.14],{side:-1,tilt:1,hop:.22}],
  ["eclipse-ring",1.9,.09,.2,.36,2.7,5.4,"whirl",[0,.2,.1],[0,.1,.1],{side:1,spin:1,twin:true,hop:.3,knock:1.9}]]},
 roots:{...strikes.roots,knock:1,stagger:.14,moves:[
  ["seed",1,.19,.08,.46,8,.64,"shoot",[.08,-.3,0],[0,0,.12],{side:1}],
  ["side-seed",1.05,.185,.08,.45,8,.64,"flat",[0,.5,.12],[.1,0,.04],{side:-1}],
  ["seed-pair",.8,.19,.09,.47,8,.64,"cast",[-.16,.1,0],[0,.1,0],{side:1,shots:[-.12,.12],converge:2.4,breaks:true}],
  ["planted-staff",1.2,.2,.08,.48,8,.64,"slam",[.34,0,0],[0,-.12,.12],{side:1}],
  ["wild-bloom",1.7,.22,.14,.56,8.5,.64,"cast",[-.2,.3,0],[0,.2,0],{side:-1,shots:[-.26,0,.26],edge:.25,hop:.24,knock:2.1}]]},
 tide:{...strikes.tide,knock:.42,stagger:.14,moves:[
  ["ripple",1,.14,.09,.4,5.25,.97,"slant",[.1,.64,.08],[0,0,.24],{side:1}],
  ["back-ripple",1.05,.14,.09,.4,5.25,1.1,"flat",[.04,.8,-.12],[.08,0,.16],{side:-1}],
  ["spray",1.1,.145,.1,.41,4.9,1.9,"cast",[-.12,.34,.2],[0,.12,.06],{side:1,breaks:true}],
  ["undertow",1.2,.15,.09,.42,5.5,.97,"chop",[.3,.2,0],[0,-.1,-.18],{side:-1,knock:-2}],
  ["great-wave",1.8,.17,.19,.52,5.6,2.6,"whirl",[.05,.2,0],[0,.16,.1],{side:1,spin:1,hop:.32,wave:true,knock:3.2}]]},
 mirror:{...strikes.mirror,knock:1.1,stagger:.14,moves:[
  ["facet",1,.115,.09,.31,2.55,1.87,"flat",[.08,-.6,0],[0,0,.18],{side:1}],
  ["refraction",1.05,.11,.09,.31,2.55,2.1,"slant",[.05,.66,.14],[-.1,0,.16],{side:-1,tilt:.5}],
  ["prism-thrust",1.1,.12,.09,.32,3.1,1,"chop",[.22,.1,0],[0,0,.4],{side:1,push:1.5,breaks:true}],
  ["mirrored-step",1.2,.115,.1,.33,2.6,2.3,"flat",[0,.9,-.14],[.24,.04,.08],{side:-1,drift:2.6}],
  ["shatter",1.85,.14,.18,.42,2.85,5.2,"whirl",[-.05,.2,0],[0,.1,.08],{side:-1,spin:1,twin:true,hop:.28,knock:2.2}]]},
 tayf:{...strikes.tayf,knock:.42,stagger:.14,moves:[
  ["stab",1,.08,.09,.25,1.95,1.6,"chop",[.2,.1,0],[0,-.05,.32],{side:1}],
  ["slit",1,.08,.09,.25,1.9,2.1,"flat",[.12,.7,0],[.06,-.08,.2],{side:-1}],
  ["veil-step",1.15,.085,.1,.27,2,1.9,"slant",[.16,.5,.26],[.28,-.06,.1],{side:1,drift:3,breaks:true}],
  ["reverse-grip",1.25,.085,.11,.28,2,2.2,"slam",[-.2,.86,.1],[0,.1,.22],{side:-1,tilt:.95}],
  ["double-fang",1.9,.105,.18,.38,2.3,4.4,"whirl",[.26,.3,0],[0,.06,.4],{side:1,spin:1,twin:true,push:1.6,hop:.26,knock:1.6}]]},
 wameed:{...strikes.wameed,knock:.5,stagger:.14,moves:[
  ["pulse",1,.19,.08,.47,14,.45,"shoot",[-.08,.3,0],[0,0,-.06],{side:1}],
  ["cross-pulse",1,.185,.08,.46,14,.45,"flat",[0,.56,.1],[.12,0,0],{side:-1,drift:1.4}],
  ["split-pulse",.8,.195,.09,.48,14,.45,"cast",[-.14,.08,0],[0,.08,-.04],{side:1,shots:[-.1,.1],converge:2.8,breaks:true}],
  ["kneeling-pulse",1.2,.19,.08,.47,14,.45,"slam",[.16,.12,0],[0,-.2,-.06],{side:-1,push:-.8}],
  ["overcharge",1.7,.22,.14,.58,14,.45,"shoot",[-.3,.2,0],[0,.14,-.26],{side:1,push:-2.4,hop:.22,pierce:3,knock:1.6}]]},
 madar:{...strikes.madar,knock:.75,stagger:.14,moves:[
  ["crescent",1,.15,.09,.41,3.6,1.6,"flat",[.12,.66,0],[0,0,.14],{side:1}],
  ["counter-orbit",1.05,.145,.09,.41,3.6,1.9,"slant",[.06,.86,.1],[0,0,.1],{side:-1}],
  ["comet-thrust",1.1,.15,.09,.42,4.1,1,"chop",[.24,.06,0],[0,-.04,.44],{side:1,push:2.2,breaks:true}],
  ["moonrise",1.2,.15,.1,.43,3.6,2.4,"slam",[-.34,.3,0],[0,.24,.1],{side:-1,tilt:1.1,hop:.16}],
  ["full-orbit",1.8,.17,.19,.52,3.8,5.9,"whirl",[0,.2,.06],[0,.08,0],{side:-1,spin:1.5,hop:.3,knock:2.1}]]},
 watar:{...strikes.watar,knock:.5,stagger:.14,moves:[
  ["first-note",1,.125,.07,.39,10,.64,"shoot",[-.05,.3,0],[0,0,-.04],{side:1}],
  ["second-note",1.05,.125,.07,.39,10,.64,"flat",[0,.46,.14],[.08,.03,0],{side:-1}],
  ["third-note",1.1,.125,.08,.4,10,.64,"cast",[-.18,.14,0],[0,.12,0],{side:1,breaks:true}],
  ["fourth-note",1.2,.125,.08,.4,10,.64,"slant",[.12,.62,-.16],[-.1,.05,.06],{side:-1,drift:1.2}],
  ["chord-burst",1.8,.16,.15,.5,10.5,.64,"cast",[-.26,.3,0],[0,.24,0],{side:1,shots:[-.2,0,.2],edge:.25,hop:.3,knock:1.6}]]}
};
const release=.58; // the share of the active time after which the next strike may start
export const interval=move=>move.wind+move.active*release;
// Shots that converge all land. In a fan only the centre one is sure to; the others reach a single enemy up close,
// so they count half of the share they carry.
export const hits=move=>move.shots?move.converge?move.shots.length:move.shots.reduce((sum,angle)=>sum+(angle?.5*move.edge:1),0):move.follow&&interval(move)>move.wind+move.follow?2:1;

export const combos=Object.fromEntries(Object.entries(table).map(([job,{rate,beat,knock,stagger,power=1,follow=0,moves}])=>{
 const list=moves.map(([name,weight,wind,active,end,range,arc,clip,turn,shift,extra],step)=>{
  const finisher=step===steps-1,strong=finisher||!!extra.breaks;
  return {step,name,weight,wind,active,end,range,arc,clip:clips[clip],turn,shift,side:1,tilt:0,spin:0,push:null,drift:0,hop:0,shots:null,converge:0,edge:1,follow,pierce:0,
   twin:false,back:false,wave:false,quake:false,knock,...extra,
   stagger:finisher?stagger*1.85:stagger,power:Math.max(power,finisher?2:1),finisher,breaksGuard:strong,lean:finisher?[.3,0]:[strong?.18:0,(extra.side??1)*.22]};
 });
 const time=list.reduce((sum,m)=>sum+interval(m),0),share=rate*time/list.reduce((sum,m)=>sum+m.weight*hits(m),0);
 for(const m of list){m.dmg=Math.max(1,Math.round(m.weight*share));Object.freeze(m)}
 // `gain` keeps the ultimate filling as fast as it did with quicker, lighter strikes.
 // A converging pair lands twice in one strike, so it is counted as two.
 const lands=list.reduce((sum,m)=>sum+(m.converge?m.shots.length:1),0);
 return [job,Object.freeze({rate,beat,gain:time/lands/beat,moves:Object.freeze(list)})];
}));
export const comboOf=job=>combos[job]??combos.warrior;
export const moveOf=(job,step)=>comboOf(job).moves[Math.min(steps-1,Math.max(0,step|0))];
// Damage per second against one enemy while Attack is held.
export const sustained=job=>{const {moves}=comboOf(job);return moves.reduce((n,m)=>n+m.dmg*hits(m),0)/moves.reduce((n,m)=>n+interval(m),0)};
// One strike in progress. The shared move is never written to.
export function swingFor(job,step){
 const m=moveOf(job,step);
 return {...m,kind:"light",t:0,fx:false,hit:false,gain:0,second:false};
}
const shared={};
// Body language of a strike: wind back, cut through, recover. A spin finishes exactly when the next strike may start.
export function strikePose(group,swing,job){
 const move=swing.turn?swing:moveOf(job,0),{turn,shift}=move;
 const end=Math.max(.01,swing.end),p=Math.min(1,swing.t/end),contact=Math.min(.85,swing.wind/end);
 const prep=Math.sin(Math.PI*Math.min(1,p/Math.max(.01,contact)));
 const after=Math.max(0,(p-contact)/(1-contact)),arc=Math.sin(Math.PI*after);
 // Each weapon is carried in its own way: heavy ones gather and then fall, light ones snap.
 // Only a normal strike: second skills borrow this pose and keep the shared one.
 const own=swing.kind==="light"?carriage(job):shared,cut=Math.max(0,arc)**(own.snap??1)*(own.cut??1);
 const draw=cut-.68*(own.wind??1)*prep,side=swing.side??1,back=jolt(after);
 let whirl=0;
 if(swing.spin){const q=Math.min(1,swing.t/Math.max(.01,interval(swing)));whirl=side*swing.spin*2*Math.PI*q*q*(3-2*q)}
 group.rotation.set(turn[0]*draw-(own.tilt??0)*back,side*turn[1]*draw+whirl,side*(turn[2]*draw+(own.sway??0)*(arc-prep)));
 group.position.set(side*shift[0]*cut,shift[1]*cut+(own.rise??0)*arc-(own.dip??0)*prep,shift[2]*draw+(own.lunge??0)*arc-(own.kick??0)*back);
}
