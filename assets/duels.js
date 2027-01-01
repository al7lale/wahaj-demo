import {R as V,ie as Color} from "./three-runtime.js";
import {en} from "./locale.js";
import {telegraph} from "./danger.js";
import {arenaSpread,reachSpread} from "./arena.js";
import {combat,fury} from "./balance.js";
// A cornered boss moves through its patterns this much faster. The rate is fixed when a pattern
// starts, so every warning in it keeps its own exact, readable length.
export const rageRate=fury.rate;
export const tempo=b=>b.enraged?rageRate:1;
export const masters=["سلطان الكثبان","سيد الصدى","حارس الشظية","ملك الكسوف"];
const titles=["Dune Sultan","Echo Lord","Shard Warden","Eclipse King"];
export const masterName=(id,english)=>(english?titles:masters)[id];
export const hues=["#ffbd54","#c786ff","#56f5ff","#ff5030"];
const point=(p,a,r)=>new V(p.x+Math.sin(a)*r,0,p.z+Math.cos(a)*r);
// The name, colour and crest of a master. A recruited master keeps them, also after a restored save.
export function crown(g,b,id){
 b.master=id;b.hue=new Color(hues[id]);
 const name=(en?titles:masters)[id];b.title=name;
 if(!g.tower)b.name=name;
 g.emblem(b,id);
}
export function arm(g,b,id){
 crown(g,b,id);b.gauge=0;b.history=[];
 if(id===2){
  for(const side of [-1,1]){
    // Keep both mouths of the narrow crossing free.
    const p=g.layout?.shape==="bridge"?new V(side*6*arenaSpread,0,side*3.85*arenaSpread):new V(side*3*reachSpread,0,0);
    g.placeStone(p);
  }
 }
}
export function cover(g,p,to){
 const x=to.x-p.x,z=to.z-p.z,d=x*x+z*z;
 return g.stones?.some(s=>{
  const t=((s.x-p.x)*x+(s.z-p.z)*z)/(d||1);
  return t>0&&t<1&&Math.hypot(p.x+t*x-s.x,p.z+t*z-s.z)<.78;
 });
}
export function strain(g,b,n){
 if(!b?.alive||b.master==null||b.broken>0||b.shields>0)return;
 // A complete shield puzzle always breaks guard. Chained hits must allow a counter.
 if(n<100&&b.steadyUntil>g.simClock)return;
 b.gauge=Math.min(100,b.gauge+n);
 if(b.gauge>=100){
  b.recoverFor=.24;b.steadyUntil=g.simClock+6.5;b.broken=3;b.stagger=3;b.gauge=0;b.sequence=null;b.buried=false;b.rig.visible=true;
  g.cancelThreats(b.uid);b.vel.set(0,0,0);g.feedback(b,"انهيار +50%",150);
 }
}
export function bossDamage(g,b,h,dmg,strong){
 if(b.shields>0||b.buried)return 0;
 if(b.broken>0)return Math.round(dmg*combat.brokenBoss);
 if(strong&&!(b.pressureUntil>g.simClock)){strain(g,b,18);b.pressureUntil=g.simClock+.28+.065*(g.remoteFighters?.length||0)}
 if(b.master===1&&!strong&&!b.broken){
  b.history=b.history.filter(t=>g.simClock-t<1.25);b.history.push(g.simClock);
  if(b.history.length>=4){b.history=[];g.feedback(b,"صدّ الصدى",530);return 0}
 }
 return dmg;
}
export function metamorph(g,b){
 b.sequence=null;b.rig.visible=true;b.buried=false;
 b.variant=null;b.repeat=false;
 g.flash=.58;g.vfx.spark(b.pos.clone().setY(2.1),b.hue);
 g.vfx.ring(b.pos,b.hue,.3,5,.74);g.vfx.burst(b.pos,b.hue,22,5);
 b.ai="recover";b.aiT=0;b.vel.set(0,0,0);
 if(b.master===0)for(const sign of [1,-1]){
  const pos=point(b.pos,b.yaw+sign*1.5,3);
  const f=g.spawnEnemy("swarmer",pos.x,pos.z,"flanker");f.escort=b.uid;
 }
 if(b.master===2){
  b.shields=3;b.broken=0;b.stagger=0;
  for(let i=0;i<3;i++){
   const pos=point(new V(),i*2.094,4.7*reachSpread);
   g.crystal(pos,b);
  }
  g.banner("","حارس الشظية","حطّم البلورات الثلاث لفكّ الدرع",2,"shards");
 }
}
export function script(g,b,h){
 const id=b.master,plus=b.evolved,p=b.pos.clone(),dest=h.pos.clone();
 const a=Math.atan2(dest.x-p.x,dest.z-p.z),dist=g.dist(p,dest);
 const rate=tempo(b),seq=b.sequence={elapsed:0,events:[],end:0,rate};
 const at=(time,call)=>{seq.events.push({time,call});seq.end=Math.max(seq.end,time+.15)};
 const disk=(time,pos,size,damage,wait=.72)=>at(time,()=>{
  g.clampPos(pos,.15);g.warnArea(b,pos,size,wait/rate,damage);seq.end=Math.max(seq.end,time+wait);
 });
 const slash=(time,start,angle,len,width,dmg,blink=false)=>{
  const end=point(start,angle,len);
  at(time,()=>g.warnLine(b,start,end,width,.68/rate,dmg));
  at(time+.68,()=>{
   b.anim="attack";b.animT=0;
   if(blink){b.pos.copy(end);g.clampPos(b.pos,b.radius)}
   g.vfx.slash(start,angle,b.hue,2.2,len,.7);
  });
 };
 b.moves=(b.moves||0)+1;b.yaw=a;b.ai="pattern";b.aiT=0;b.vel.set(0,0,0);
 // Adapt the opener to spacing. Never repeat the same pattern more than twice.
 const preference=(plus&&(id===0||id===3))||id===2||dist>5;
 const mix=Math.sin((g.stageSeed%104729||0)+b.moves*9.073+id*23.3);
 const alternate=b.variant==null ? preference : (b.repeat||mix<.35) ? !b.variant : preference;
 b.repeat=alternate===b.variant;b.variant=alternate;
 if(id===0){
  if(!alternate){
   b.buried=true;b.rig.visible=false;disk(0,dest,2.2,17,plus?.54:.76);
   at(plus?.54:.76,()=>{b.pos.copy(dest);g.clampPos(b.pos,b.radius);b.rig.visible=true;b.buried=false;g.vfx.dust(b.pos,16,4)});
  }else if(plus){
   const wave=9*reachSpread;
   for(const t of [0,1.35])at(t,()=>{
    g.warnArea(b,p,1,.63/rate,5);
    at(t+.63,()=>g.telegraphs.push(telegraph({kind:"ring",pos:p,dir:{x:Math.sin(a),z:Math.cos(a)},radius:wave,dur:1.55/rate,dmg:g.threat(13,b),knock:3,owner:b.uid,visual:g.vfx.ringTelegraph(p,wave)})));
    seq.end=Math.max(seq.end,t+2.2);
   });
  }else for(const sign of [-1,1])for(let j=0;j<5;j++){
   const pos=point(dest,a+1.57*sign+j*.44,2.9-j*.49);
   if(!j)g.vfx.twister(dest,a,sign);
   disk(j*.43,pos,1.16,8);
   at(j*.43+.72,()=>{g.vfx.dust(pos,8,3);g.vfx.ring(pos,b.hue,1,.18,.42)});
  }
 }else if(id===1){
  if(plus){
   g.vfx.spark(p.clone().setY(2.2),new Color("#ffce4c"));
   for(const sign of [-1,1]){
    const origin=point(dest,a+sign*1.4,3.5);g.clampPos(origin,.65);
    g.vfx.reflection(b,origin,2.15);
    slash(sign<0?0:.46,origin,Math.atan2(dest.x-origin.x,dest.z-origin.z),5,1.45,9);
   }
  }
  const t=plus?.94:0,len=Math.min(10,dist+1.4);
  slash(t,p,a,len,1.8,15,true);
  at(t+.68,()=>g.warnLine(b,p,point(p,a,len),2.2,1/rate,12));
  seq.end=t+1.72;
 }else if(id===2){
  if(!alternate){
   for(let j=0;j<3;j++)disk(j*.44,point(dest,a+j*2.09,j?2:0),1.68,13);
  }else{
   const angle=a-.72;
   g.warnLine(b,p,point(p,angle,11*reachSpread),.84,.76/rate,0);
   seq.end=3.65;
   seq.laser={angle,p};
  }
 }else if(plus&&alternate){
  g.warnArea(b,p,3.25,.8/rate,23);seq.gravity=p;
  for(let j=0;j<3;j++)at(1+j*.46,()=>{
   const origin=b.pos.clone(),to=g.pickTarget(b).pos;
   slash(seq.elapsed,origin,Math.atan2(to.x-origin.x,to.z-origin.z),Math.min(7,g.dist(origin,to)+1),1.4,10,true);
  });
 }else{
  for(let j=0;j<3;j++){
   slash(.45*j,p,a+(j-1)*.47,5.4,2.1,11);
   disk(.4+j*.55,point(dest,a+2.09*j,j?2.6:0),1.36,12);
  }
 }
}
export function conduct(g,b,dt){
 b.broken=Math.max(0,(b.broken||0)-dt);
 if(b.master===2)b.hover=b.broken?0:.27+.08*Math.sin(g.simClock*3);
 // A shield whose crystals are all gone, by whatever road, must never outlive them.
 if(b.shields>0&&!g.enemies.some(u=>u.alive&&u.anchor===b)){b.shields=0;strain(g,b,100)}
 if(b.shields>0){b.vel.set(0,0,0);b.anim="idle";return true}
 const s=b.sequence;if(!s)return false;
 b.vel.set(0,0,0);b.animT+=dt;s.elapsed+=dt*(s.rate||1);
 for(const e of s.events)if(!e.fired&&s.elapsed>=e.time){e.fired=true;e.call()}
 if(s.gravity&&s.elapsed<.67)for(const h of g.friendlies()){
  if(h.anim!=="dodge")h.pos.lerp(s.gravity,Math.min(.06,dt*.62));
 }
 if(s.laser&&s.elapsed>.76){
  const {angle,p}=s.laser,dir=angle+(s.elapsed-.76)*1.09;
  let reach=11*reachSpread;
  for(const pillar of g.stones||[]){
   const dx=pillar.x-p.x,dz=pillar.z-p.z;
   const r=dx*Math.sin(dir)+dz*Math.cos(dir);
   const cross=dx*Math.cos(dir)-dz*Math.sin(dir);
   if(r>0&&Math.abs(cross)<.78)reach=Math.min(reach,Math.max(.02,r-Math.sqrt(.78*.78-cross*cross)));
  }
  const end=point(p,dir,reach);b.yaw=dir;
  if(!(s.next>s.elapsed)){g.beam(p,end);s.next=s.elapsed+.077}
  for(const h of g.friendlies()){
   const x=h.pos.x-p.x,z=h.pos.z-p.z,r=x*Math.sin(dir)+z*Math.cos(dir);
   if(r>0&&r<reach&&Math.abs(x*Math.cos(dir)-z*Math.sin(dir))<.51&&!cover(g,p,h.pos)&&!(s.hit>s.elapsed)){
    g.hurtFriend(h,g.threat(15,b),2,p);s.hit=s.elapsed+.62;
   }
  }
 }
 if(s.elapsed>=s.end){
  b.sequence=null;b.ai="recover";b.aiT=0;b.recoverFor=((b.evolved?.45:.65)+.09*Math.cos((b.moves||1)*4.2))/(g.trial?.speed||1);
 }
 return true;
}
