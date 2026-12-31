import {bag,strength} from "./gear.js";
import {botShare,factors,helpShare,isFloor,might,openFloor,suggested} from "./floors.js";
import {Dt as Box, Qe as Group, ne as Mesh,on as Torus,De as Basic,ie as Color} from "./three-runtime.js";
import {tr} from "./locale.js";
import {floors,team,tree,upgrades} from "./balance.js";

export const isRoute=id=>/^power[1-9]\d{0,6}$/.test(id)&&isFloor(Number(id.slice(5)));
export const tierOf=n=>Math.min(3,Math.floor((n-1)/10));
// Which floors end in a boss. Team clients only know the number, so this never needs the setup of the floor.
export const mainBoss=n=>n>0&&n%10===0,miniBoss=n=>n>=21&&n%10===5;
export const bossRound=n=>mainBoss(n)||miniBoss(n);
// Fourteen monsters on every floor. A small boss stands for five of them and a main boss for ten.
export const goal=n=>mainBoss(n)?floors.goal.main:miniBoss(n)?floors.goal.mini:floors.goal.plain;
export const crowd=(n,calm)=>Math.min(calm?floors.crowd.calm:floors.crowd.most,floors.crowd.from+n);
// The help that the last loss brought, or nothing.
export const giftOf=g=>{const {gift}=bag(g.account.state,g.discipline);return gift?.floor===g.wave?gift:null};
export function canEnter(g,id){
 return g.authoritative||Number(id.slice(5))<=openFloor(bag(g.account.state,g.discipline));
}
// A squad brings more swords, so the arena answers: tougher foes, harder hits and a longer hunt.
export const teamSpec=allies=>allies>0?{mob:1+team.power.mob*allies,boss:1+team.power.boss*allies,hit:team.power.hit+team.power.hitPerFriend*allies,quota:team.power.quota*allies}:{mob:1,boss:1,hit:1,quota:0};
// Offline a fallen player goes on as one of the bots, so a team of four has four human lives. The answer
// starts at nothing in round 1 and grows with the rounds and the number of spare lives. Never used solo or online.
export function botPressure(n,bots){
 const b=team.bots,lives=bots>0?b.life+b.perBot*Math.min(b.most,bots):0,climb=Math.min(1,Math.sqrt(Math.max(0,n-1)/b.waves))*lives;
 return {mob:1+b.mob*climb,boss:1+b.boss*climb,hit:1+b.hit*climb,quota:Math.floor(b.quota*climb),extra:climb>=b.extraFrom?1:0};
}
export function spec(n,r){
 const {life,hit,speed}=factors(n),main=mainBoss(n),mini=miniBoss(n);
 const mod=n<floors.mods.from?"":r<floors.mods.rush?"rush":r<floors.mods.double?"double":"";
 return {tier:tierOf(n),main,mini,mod,life,hit,speed:Math.min(floors.speedCap,speed*(mod==="rush"?floors.rushSpeed:1)),bossLife:Math.round(floors.life*life*(mini?floors.bossLife.mini:floors.bossLife.main))};
}
// Sword and shield of one hero in this fight. A computer player carries 85% of what the floor asks for.
export function armed(g,h){
 const player=g.party?.players?.find(p=>p.hero===h);
 if(player?.bot||!player&&h!==g.active()){const n=botShare*suggested(g.wave);return {sword:n,shield:n}}
 if(g.memberStrength)return g.memberStrength(player?.index??0);
 return strength(g.account.state,h.job);
}
// Everything bought or trained for the whole account rests in this mode: the ember tree and its hidden talent, the
// shop's upgrades and worn wares, and skill training. Potions still work. Nothing in the save changes, and every
// other mode reads the same numbers in full. `powerRoom` is set while an online room is built, before its trial.
export const resting=g=>!!(g.trial?.power||g.powerRoom);
const none=Object.freeze({heart:0,edge:0,bond:0,forge:0,echo:0});
export const heroLevels=g=>resting(g)?none:g.progress.levels;
export const treeBlade=g=>tree.edge*heroLevels(g).edge;
export const shopBlade=g=>g.party||resting(g)?1:1+upgrades.weapon*g.account.state.weapon;
export const shopHaste=g=>g.teamRun||resting(g)?1:1-upgrades.skill*g.account.state.skill;
export const trained=(g,job)=>g.teamRun||g.authoritative||resting(g)?0:g.account.mastery(job).rank;
export const talent=g=>g.progress.secret&&!resting(g);
// In this mode sword and shield decide alone what a blow does. Health, speed, skills and dodges keep their gear.
export function fit(g,h){
 if(!g.trial?.power||!h?.bonus)return;
 const {sword,shield}=armed(g,h),help=!g.authoritative&&h===g.active()&&bag(g.account.state,h.job).help===g.wave?1+helpShare:1;
 h.bonus.atk=might(sword)*help-1;h.bonus.taken=1/(might(shield)*help);
}
export function configure(g,n,slot){
 const t=g.trial;
 Object.assign(t,spec(n,g.compositionRoll()),{found:[],spawned:0,treasure:(g.boxRandom||Math.random)()<floors.chest.chance});
 t.master=t.mini?Math.floor((n-25)/10)%4:n>=50?Math.floor(n/10-5)%4:t.tier;
 g.runMods[slot]="none";g.runWaves[slot]=t.tier?"mages":"skirmish";
 if(!g.account.gear(g.discipline,{type:"round",wave:n}))t.saved=false;
 // "Again" starts this very floor. A floor that was won a moment ago has already raised the points.
 t.id="power"+n;
 for(const h of [g.active(),...(g.party?.players||[]).map(p=>p.hero)])fit(g,h);
 const notice=t.mod==="double"?tr("ذهب مضاعف ×٢"):t.mod==="rush"?tr("موجة سريعة"):t.main?tr("زعيم رئيسي"):t.mini?tr("زعيم مصغّر"):"";
 g.banner(tr("الطابق ")+n,g.biomeLabel(n),
   (t.treasure?tr("وحش الصندوق · ٢٠ ثانية "):"")+notice,2.4);
}
const halo=new Torus(.68,.038,5,22);
const cube=new Box(1,1,1);
const lacquer=new Basic({color:0x121127}),gold=new Basic({color:0xffc755,toneMapped:false}),eyes=new Basic({color:0x95ffff,toneMapped:false});
function mimic(u){
 u.rig.visible=false;
 const body=u.boxBody=new Group();u.root.add(body);
 const panel=(x,y,z,w,h,d,m)=>{
   const piece=new Mesh(cube,m);piece.scale.set(w,h,d);piece.position.set(x,y,z);body.add(piece);return piece;
 };
 panel(0,0,0,1.22,.74,.84,lacquer);
 const lid=panel(0,.49,0,1.24,.24,.88,gold);lid.rotation.x=-.16;
 panel(0,.56,.04,1.16,.19,.79,lacquer);
 panel(0,-.31,0,1.25,.08,.88,gold);
 panel(0,.31,0,1.25,.07,.88,gold);
 panel(0,.25,.462,.15,.26,.055,gold);
 for(const sign of [-1,1]){
   panel(.52*sign,0,0,.09,.75,.895,gold);
   for(const side of [-1,1])panel(sign*.24,.08,.458*side,.235,.14,.084,eyes).rotation.z=sign*.31;
   const eye=panel(sign*.235,.67,.04,.21,.033,.12,eyes);eye.rotation.y=-sign*.33;
   panel(sign*.37,-.435,0,.23,.20,.58,gold);
 }
 const glow=new Mesh(halo,gold);glow.rotation.x=Math.PI/2;glow.position.y=-.47;body.add(glow);
}
export function moveBox(u,time){
 if(!u.boxBody)return;
 u.boxBody.position.y=.64+.19*Math.abs(Math.sin(time*8));
 u.boxBody.rotation.z=.085*Math.sin(time*8);
}
export function mark(u,hunter){
 const tint=hunter?0xffcf2a:0xe57aff;
 const ring=new Mesh(halo,new Basic({color:tint,toneMapped:false}));
 ring.rotation.x=Math.PI/2;ring.position.y=hunter?1.86:.13;
 ring.material.userData.owned=true;u.root.add(ring);
 if(hunter){mimic(u);moveBox(u,0);u.hunter=true;u.accent=new Color(tint)}
}
export function fillHunter(g,sound){
 if(!g.trial?.treasure||g.phase!=="hunt")return;
 g.trial.treasure=false;
 const p=g.spawnPoint(g.active(),1.2,5.6,.8),u=g.spawnEnemy("swarmer",p.x,p.z);
 u.hunter=true;u.escape=g.simClock+floors.chest.seconds;u.hp=u.maxHp=Math.round(u.maxHp*floors.chest.life);
 u.name=tr("وحش الصندوق","bonus-box-monster");mark(u,true);
 g.boxAlert?.();
 if(!g.personalDrop)sound?.(.25,680,1350,"triangle",.10,.06);
 g.vfx.popup(u.pos.clone().setY(2),u.name+" · 20");
}
export function flee(g,u,dt){
 if(g.simClock>=u.escape){g.vfx.burst(u.pos,new Color(0xffdc47),10,3);u.alive=false;u.remove=true;
   if(g.kills>=g.killGoal)g.beginBoss();
   return
 }

 moveBox(u,g.simClock);
 const p=u.pos,h=g.active().pos;
 if(!(u.turn>g.simClock)){
   u.turn=g.simClock+.52;
   let best=-Infinity;
   for(let i=0;i<12;i++){
     const a=i*Math.PI/6,v=p.clone();v.x+=3*Math.cos(a);v.z+=3*Math.sin(a);g.clampPos(v,u.radius);
     const clearance=g.dist(p,v);
     if(clearance<1)continue;
     const score=g.dist(h,v)+clearance*.88+Math.random()*.7;
     if(score>best){best=score;u.dest=v}
   }
 }
 if(!u.dest||g.dist(u.dest,p)<.28){u.turn=0;u.dest=g.spawnPoint(g.active(),u.yaw+1,4,u.radius)}
 u.vel.subVectors(u.dest,p).normalize().multiplyScalar(4.6);
 u.yaw=Math.atan2(u.vel.x,u.vel.z);p.addScaledVector(u.vel,dt);g.clampPos(p,u.radius);u.anim="run";u.walk+=dt*9;
}
