import {bag,tierLabel} from "./gear.js";
import {Dt as Box, Qe as Group, ne as Mesh,on as Torus,De as Basic,ie as Color} from "./three-runtime.js";
import {en,tr} from "./locale.js";

export const isRoute=id=>/^power(1|11|21|31)$/.test(id);
export const tierOf=n=>Math.min(3,Math.floor((n-1)/10));
export const target=n=>[100,210,340,480][tierOf(n)]+(n<=30&&(n-1)%10>=5?50:0)+Math.max(0,n-31)*4;
// Which Power Rounds end in a boss. Team clients only know the round number, so this never needs the round's setup.
export const mainBoss=n=>n>0&&n%10===0,miniBoss=n=>n>=21&&n%10===5;
export const bossRound=n=>mainBoss(n)||miniBoss(n);
export const goal=n=>4+2*tierOf(n)+Math.floor(((n-1)%10)/3)+(n>5?1:0);
// Keep tier anchors at 1, 11, 21, 31. Insert a second step halfway through each tier.
export function combatSpec(n,r){
 const p=spec(n,r);
 if(n>=6&&n<=30&&(n-1)%10>=5){
   p.life*=[1.30,1.21,1.19][p.tier];
   p.hit*=[1.20,1.16,1.14][p.tier];
   p.speed*=[1.07,1.045,1.045][p.tier];
 }
 if(n>=36){
   const steps=Math.min(6,Math.floor((n-31)/5));
   p.life+=steps*.22;p.hit+=steps*.11;p.speed+=steps*.018;
 }
 // Small steps inside each bracket. Keep the checkpoint stat baselines.
 const climb=n>65?1:((n-1)%5)/4;
 p.life+=.045*climb;
 p.hit+=.04*climb;
 p.speed=p.speed*1.025+.01*climb;
 const push=n>=30?.135:n>=20?.10:n>=10?.065:.025;
 p.life*=1+push;
 p.hit*=1+push*.66;
 p.bossLife=Math.round(p.bossLife*(1+push*1.25));
 return p;
}
export function entry(g){
 const b=bag(g.account.state,g.discipline),n=Number(g.trial.id.slice(5));
 // The cards offer only what this hero has reached. Any other way in begins at the last checkpoint, not at round 1.
 return g.authoritative?n:Math.min(n,b.checkpoint||1);
}
// A squad brings more swords, so the arena answers: tougher foes, harder hits and a longer hunt.
export const teamSpec=allies=>allies>0?{mob:1+.7*allies,boss:1+1.05*allies,hit:1.18+.13*allies,quota:2*allies}:{mob:1,boss:1,hit:1,quota:0};
// Offline a fallen player goes on as one of the bots, so a team of four has four human lives. The answer
// starts at nothing in round 1 and grows with the rounds and the number of spare lives. Never used solo or online.
export function botPressure(n,bots){
 const lives=bots>0?.4+.2*Math.min(3,bots):0,climb=Math.min(1,Math.sqrt(Math.max(0,n-1)/24))*lives;
 return {mob:1+.34*climb,boss:1+.5*climb,hit:1+.24*climb,quota:Math.floor(3.4*climb),extra:climb>=.55?1:0};
}
export function spec(n,r){
 const tier=tierOf(n),extra=Math.min(2,Math.max(0,n-40)*.028);
 const main=mainBoss(n),mini=miniBoss(n);
 const mod=n<=10?"":r<.18?"rush":r<.35?"double":"";
 return {tier,main,mini,mod,life:[1,1.75,2.95,4.9][tier]+extra,
   hit:[1,1.5,2.2,3.35][tier]+extra*.45,speed:[1,1.11,1.2,1.32][tier]*(mod==="rush"?1.14:1),
   bossLife:Math.round(([1020,1850,3050,4900][tier]+extra*800)*(mini?.55:1))};
}
// An under-equipped hero can still play, but cannot erase eclipse enemies with starter gear.
export function efficiency(g,hero){
 if(!g.trial?.power||!hero?.bonus)return 1;
 const b=hero.bonus,deficit=Math.max(0,target(g.wave)-b.score);
 const resistance=Math.min(.36,deficit*.0012);
 const eclipse=g.trial.tier===3?.06*(4-b.forged)+(b.paired?0:.08):0;
 return Math.max(.42,1-resistance-eclipse);
}
export function configure(g,n,slot){
 const t=g.trial;
 Object.assign(t,combatSpec(n,g.compositionRoll()),{found:[],spawned:0,treasure:(g.boxRandom||Math.random)()<.155});
 t.master=t.mini?Math.floor((n-25)/10)%4:n>=50?Math.floor(n/10-5)%4:t.tier;
 g.runMods[slot]="none";g.runWaves[slot]=t.tier?"mages":"skirmish";
 if(!g.account.gear(g.discipline,{type:"round",wave:n}))t.saved=false;
 t.id="power"+(t.tier*10+1);
 const jump=n>1&&n%5===1;
 const notice=t.mod==="double"?tr("ذهب مضاعف ×٢"):t.mod==="rush"?tr("موجة سريعة"):t.main?tr("زعيم رئيسي"):t.mini?tr("زعيم مصغّر"):"";
 g.banner(tierLabel(t.tier,en)+" · "+n,jump?tr("قفزة صعوبة جديدة!"):g.biomeLabel(n),
   (jump&&g.squadPlan?g.squadPlan.title+(notice||t.treasure?" · ":""):"")+(t.treasure?tr("وحش الصندوق · ٢٠ ثانية "):"")+notice,2.4);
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
 u.hunter=true;u.escape=g.simClock+20;u.hp=u.maxHp=Math.round(u.maxHp*1.6);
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
