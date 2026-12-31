// Change the squad plan every five rounds. Do not change story, tower or practice.
import {tr} from "./locale.js";
import {attacks} from "./balance.js";
const plans=[
 ["flanker","flanker","caster","charger","flanker","charger"],
 ["vanguard","caster","caller","flanker","charger","flanker"],
 ["caster","vanguard","caller","charger","flanker","flanker"],
 ["vanguard","caller","caster","charger","flanker","caster"],
 ["caster","caller","vanguard","charger","charger","flanker"],
 ["caller","vanguard","caster","flanker","flanker","charger","caster"]
];
const titles=[
 tr("كمين الجناحين"),tr("جدار الحماية"),
 tr("قطع طريق الهروب"),tr("تبادل النيران"),
 tr("اندفاع مزدوج"),tr("حصار النخبة")
];
export function planFor(g,n){
 if(n<6||g.training||g.story||g.tower||g.trial&&!g.trial.power)return null;
 const step=Math.floor((n-1)/5),index=step>6?3+(step-7)%3:step-1;
 return {step,index,roles:plans[index],title:titles[index],next:0,flank:1,shot:1};
}
export function aimAhead(g,u,h,seconds){
 u.to.copy(h.pos);
 if(!h.vel||!seconds)return;
 const cap=Math.min(seconds,1.35/Math.max(.001,Math.hypot(h.vel.x,h.vel.z)));
 u.to.x+=h.vel.x*cap;u.to.z+=h.vel.z*cap;
 g.clampPos(u.to,.22);
}
// Roles share the existing locomotion and collision solver. Tokens live on attackers.
export function enlist(g,u,force){
 const k=g.rankSeed=(g.rankSeed||0)+1;
 u.role=force||(u.enemyKind==="caster"?"caster":u.enemyKind==="brute"?"vanguard":
  ["flanker","charger","vanguard","caster","caller"][(k-1)%5]);
 u.flank=k%2?1:-1;
 if(g.squadPlan&&u.role==="flanker"){
   u.flank=g.squadPlan.flank;g.squadPlan.flank*=-1;
 }
 u.badge=g.roleBadge(u);
 u.nextAura=g.simClock+1;
}
export function reserve(g,u){
 const now=g.simClock;
 if(g.nextStrike>now||g.enemies.filter(x=>x.alive&&x.token>now).length>=2)return false;
 const level=Math.min(5,g.squadPlan?.step||0);
 const pressure=(g.trial?.power||level>0) ? .025 : 0;
 g.nextStrike=now+.34-.018*level-pressure;u.token=now+1.05-.034*level-pressure;
 return true;
}
export function front(u,from){
 const dx=from.x-u.pos.x,dz=from.z-u.pos.z;
 return dx*Math.sin(u.yaw)+dz*Math.cos(u.yaw)>.36*Math.hypot(dx,dz);
}
export function defend(g,u,h,dmg,strong){
 const now=g.simClock;
 if(!u.role||!h?.pos||u.stagger>0||u.boundUntil>now||g.frost.get(u.uid)?.freeze>0)return dmg;
 if(u.role==="vanguard"&&!(u.openUntil>now)&&front(u,h.pos)){
  if(!strong&&++u.blocks<4){
   g.feedback(u,"صدّ",480);return 0;
  }
  u.blocks=0;u.openUntil=now+3;u.stagger=.58;g.cancelThreats(u.uid);
  g.feedback(u,"كسر الدرع",170);g.bounty?.("break");
 }else if(!strong&&g.enemies.some(v=>v.alive&&v.role==="vanguard"&&!(v.stagger>0)&&!(v.openUntil>now)&&
  g.dist(u.pos,v.pos)<2.8&&front(v,h.pos)&&!front(v,u.pos)))return Math.round(.68*dmg);
 return dmg;
}
export function tactics(g,u,h,d,dt){
 const now=g.simClock,r=u.role,speed=g.pace(u),side=u.flank;
 const plan=g.squadPlan,step=plan?.step||0;
 const team=!!g.party&&!u.zone;
 const dx=(h.pos.x-u.pos.x)/(d||1),dz=(h.pos.z-u.pos.z)/(d||1);
 const move=(x,z,f=1)=>{
  const m=speed*f/Math.max(1,Math.hypot(x,z));
  u.vel.set(x*m,0,z*m);u.anim="run";u.walk+=dt*m*2;
 };
 const orbit=(f,s)=>move(dx*f+dz*s*side,dz*f-dx*s*side);
 if(step>=2&&r==="vanguard"&&d>3.2&&u.aiT<1.8&&!(u.openUntil>now)){
   const friend=g.enemies.find(a=>a.alive&&a.zone===u.zone&&(a.role==="caller"||a.role==="caster")&&g.dist(a.pos,u.pos)<5);
   if(friend){
     const x=friend.pos.x-u.pos.x+dx*1.65,z=friend.pos.z-u.pos.z+dz*1.65;
     if(x*dx+z*dz>.3){move(x,z,1.15);return}
   }
 }
 if(r==="caller"){
  if(now>=u.nextAura){
   u.nextAura=now+(step>=4?4.9:6);g.vfx.ring(u.pos,u.accent,.35,5,.7);
   for(const a of g.enemies)if(a.alive&&a!==u&&a.zone===u.zone&&a.role&&g.dist(u.pos,a.pos)<5){
    a.haste=now+2.8;g.link(u.pos,a.pos);
   }
  }
  const wall=g.enemies.find(a=>a.alive&&a.zone===u.zone&&a.role==="vanguard");
  if(wall&&u.hp<u.maxHp*(step>=2?.72:.48)&&u.aiT<1.65){
    const x=wall.pos.x-u.pos.x-1.65*dx,z=wall.pos.z-u.pos.z-1.65*dz;
    if(Math.hypot(x,z)>.65){move(x,z);return}
  }
 }
 // An opening cast pressures grouped players. The full ground warning is still dodgeable.
 const opening = team && !u.token && g.party.players.length >= 3;
 if(r==="caster"||r==="caller"){
  orbit(d<4?-1:d>8?1:0,d<4?.95:.5);
  if(step>=3&&d<3.6&&u.aiT<.6){orbit(-.85,1.15);return}
  const readyAt = opening ? .1 : team ? .72 : 1;
  if(u.aiT>readyAt&&d<(team?12:11)&&reserve(g,u)){
   u.ai="windup";u.aiT=0;u.attack="cast";
   // Lock the marked position once. Changing direction still evades the cast.
   aimAhead(g,u,h,r==="caster"&&step?(step>=3?.29:.19):0);
   if(step>=4&&r==="caster"){
     u.to.x+=dz*plan.shot*.74;u.to.z-=dx*plan.shot*.74;
     plan.shot*=-1;g.clampPos(u.to,.22);
   }
   g.warnArea(u,u.to,1.65,.75,r==="caller"?attacks.callerMark:attacks.mark);
  }
  return;
 }
 if(r==="charger"&&d<(team?8.5:7.5)&&u.aiT>(opening ? .24 : team ? .5 : .7)&&reserve(g,u)){
  u.connected=false;u.ai="rush";u.aiT=0;u.vel.set(0,0,0);u.yaw=Math.atan2(dx,dz);
  aimAhead(g,u,h,step>=5?.21:0);
  u.yaw=Math.atan2(u.to.x-u.pos.x,u.to.z-u.pos.z);
  g.warnLine(u,u.pos,u.to,1.65,.72,0);
  g.vfx.warn(u.pos);return;
 }
 if(r==="flanker"&&step&&d>2.1&&d<9&&u.aiT<1.14&&h.anim!=="attack"){
  // Cut across the target's heading from opposite sides, then close in.
  const a=h.yaw||0,s=2.5*side;
  move(h.pos.x-u.pos.x+s*Math.cos(a)-Math.sin(a),
       h.pos.z-u.pos.z-s*Math.sin(a)-Math.cos(a),1.14);return;
 }
 if(r==="flanker"||r==="charger"){
  if(h.anim==="heavy"||h.swing?.kind==="heavy"){if(d<3.6){orbit(-1,.45);return}}
  if(r==="flanker"&&d<6&&d>1.6&&h.anim!=="attack"&&u.aiT<(step?1.28:team?1.45:2.6)){
   const a=h.yaw||0;
   move(h.pos.x-u.pos.x-1.5*Math.sin(a)+2*side*dz,h.pos.z-u.pos.z-1.5*Math.cos(a)-2*side*dx,1.1);return
  }
 }
 const close=u.enemyKind==="brute"?2.6:1.78;
 if(d>close){orbit(1,0);return}
 if(u.aiT>.3&&reserve(g,u)){
  u.yaw=Math.atan2(dx,dz);
  if(u.enemyKind==="brute")g.beginBrute(u,h);else g.beginSwarmer(u);
 }else orbit(d<1?-.5:.08,.6);
}
export function charge(g,u,dt){
 u.anim="heavy";u.animT=u.aiT;
 if(u.aiT<.72)return;
 const step=Math.min(dt*24,g.dist(u.pos,u.to));
 u.pos.x+=step*Math.sin(u.yaw);u.pos.z+=step*Math.cos(u.yaw);
 for(const h of g.friendlies())if(!u.connected&&g.dist(h.pos,u.pos)<1.15){
  u.connected=!(h.iFrame>0||h.anim==="dodge");
  g.hurtFriend(h,g.threat(attacks.charge,u),4,u.pos);
 }
 if(step<.05||u.aiT>1.08){
  if(!u.connected){u.stagger=2;g.feedback(u,"ذهول",260)}
  u.connected=false;u.ai="recover";u.aiT=0;
 }
}
