import {bag,tierLabel} from "./gear.js";
import {ne as Mesh,on as Torus,De as Basic,ie as Color} from "./three-runtime.js";
import {en} from "./locale.js";

export const isRoute=id=>/^power(1|11|21|31)$/.test(id);
export const tierOf=n=>Math.min(3,Math.floor((n-1)/10));
export const target=n=>[100,210,340,480][tierOf(n)]+(n<=30&&(n-1)%10>=5?50:0)+Math.max(0,n-31)*4;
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
 return p;
}
export function entry(g){
 const b=bag(g.account.state,g.discipline),n=Number(g.trial.id.slice(5));
 return g.authoritative||n<=(b.checkpoint||1)?n:1;
}
export function spec(n,r){
 const tier=tierOf(n),extra=Math.min(2,Math.max(0,n-40)*.028);
 const main=n%10===0,mini=n>=21&&n%10===5;
 const mod=n<=10?"":r<.18?"rush":r<.35?"double":"";
 return {tier,main,mini,mod,life:[1,1.65,2.55,4.05][tier]+extra,
   hit:[1,1.45,2,2.95][tier]+extra*.45,speed:[1,1.11,1.19,1.29][tier]*(mod==="rush"?1.14:1),
   bossLife:Math.round(([1020,1730,2670,3900][tier]+extra*800)*(mini?.55:1))};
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
 Object.assign(t,combatSpec(n,g.compositionRoll()),{found:[],spawned:0,treasure:n>1&&g.compositionRoll()<.16});
 t.master=t.mini?Math.floor((n-25)/10)%4:n>=50?Math.floor(n/10-5)%4:t.tier;
 g.runMods[slot]="none";g.runWaves[slot]=t.tier?"mages":"skirmish";
 if(!g.account.gear(g.discipline,{type:"round",wave:n}))t.saved=false;
 t.id="power"+(t.tier*10+1);
 const jump=n>1&&n%5===1;
 const notice=t.mod==="double"?(en?"Double loot":"غنائم مضاعفة ×٢"):t.mod==="rush"?(en?"Rapid wave":"موجة سريعة"):t.main?(en?"Boss":"زعيم رئيسي"):t.mini?(en?"Mini boss":"زعيم مصغّر"):"";
 g.banner(tierLabel(t.tier,en)+" · "+n,jump?(en?"Difficulty jump!":"قفزة صعوبة جديدة!"):g.biomeLabel(n),
   (jump&&g.squadPlan?g.squadPlan.title[en?1:0]+(notice||t.treasure?" · ":""):"")+(t.treasure?(en?"Golden hunter · 20s ":"صائد الشظايا · ٢٠ ثانية "):"")+notice,2.4);
}
const halo=new Torus(.68,.038,5,22);
export function mark(u,hunter){
 const tint=hunter?0xffcf2a:0xe57aff;
 const ring=new Mesh(halo,new Basic({color:tint,toneMapped:false}));
 ring.rotation.x=Math.PI/2;ring.position.y=hunter?1.86:.13;
 ring.material.userData.owned=true;u.root.add(ring);
 if(hunter)for(const m of u.mats||[])m.color?.setHex(tint);
}
export function fillHunter(g){
 if(!g.trial?.treasure||g.phase!=="hunt")return;
 g.trial.treasure=false;
 const p=g.spawnPoint(g.active(),1.2,5.6,.8),u=g.spawnEnemy("swarmer",p.x,p.z);
 u.hunter=true;u.escape=g.simClock+20;u.hp=u.maxHp=Math.round(u.maxHp*1.6);
 u.name=en?"Shard hunter":"صائد الشظايا الذهبي";mark(u,true);
 g.vfx.popup(u.pos.clone().setY(2),u.name+" · 20");
}
export function flee(g,u,dt){
 if(g.simClock>=u.escape){g.vfx.burst(u.pos,new Color(0xffdc47),10,3);u.alive=false;u.remove=true;return}
 const p=u.pos,h=g.active().pos;
 if(!(u.turn>g.simClock)){
   u.turn=g.simClock+.52;
   let best=-Infinity;
   for(let i=0;i<12;i++){
     const a=i*Math.PI/6,v=p.clone();v.x+=3*Math.cos(a);v.z+=3*Math.sin(a);g.clampPos(v,u.radius);
     const score=g.dist(h,v)+g.dist(p,v)*.65+Math.random()*.5;
     if(score>best){best=score;u.dest=v}
   }
 }
 u.vel.subVectors(u.dest,p).normalize().multiplyScalar(4.6);
 u.yaw=Math.atan2(u.vel.x,u.vel.z);p.addScaledVector(u.vel,dt);u.anim="run";u.walk+=dt*9;
}
