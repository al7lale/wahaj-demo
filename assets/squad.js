// Roles share the existing locomotion and collision solver. Tokens live on attackers.
export function enlist(g,u,force){
 const k=g.rankSeed=(g.rankSeed||0)+1;
 u.role=force||(u.enemyKind==="caster"?"caster":u.enemyKind==="brute"?"vanguard":
  ["flanker","charger","vanguard","caster","caller"][(k-1)%5]);
 u.flank=k%2?1:-1;
 u.badge=g.roleBadge(u);
 u.nextAura=g.simClock+1;
}
export function reserve(g,u){
 const now=g.simClock;
 if(g.nextStrike>now||g.enemies.filter(x=>x.alive&&x.token>now).length>=2)return false;
 g.nextStrike=now+.34;u.token=now+1.05;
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
 const dx=(h.pos.x-u.pos.x)/(d||1),dz=(h.pos.z-u.pos.z)/(d||1);
 const move=(x,z,f=1)=>{
  const m=speed*f/Math.max(1,Math.hypot(x,z));
  u.vel.set(x*m,0,z*m);u.anim="run";u.walk+=dt*m*2;
 };
 const orbit=(f,s)=>move(dx*f+dz*s*side,dz*f-dx*s*side);
 if(r==="caller"){
  if(now>=u.nextAura){
   u.nextAura=now+6;g.vfx.ring(u.pos,u.accent,.35,5,.7);
   for(const a of g.enemies)if(a.alive&&a!==u&&a.role&&g.dist(u.pos,a.pos)<5){
    a.haste=now+2.8;g.link(u.pos,a.pos);
   }
  }
  const wall=g.enemies.find(a=>a.alive&&a.role==="vanguard");
  if(wall&&u.hp<u.maxHp*.48){move(wall.pos.x-u.pos.x-2*dx,wall.pos.z-u.pos.z-2*dz);return}
 }
 if(r==="caster"||r==="caller"){
  orbit(d<4?-1:d>8?1:0,d<4?.95:.5);
  if(u.aiT>1&&d<11&&reserve(g,u)){
   u.ai="windup";u.aiT=0;u.attack="cast";u.to.copy(h.pos);
   g.warnArea(u,u.to,1.65,.75,r==="caller"?7:11);
  }
  return;
 }
 if(r==="charger"&&d<7.5&&u.aiT>.7&&reserve(g,u)){
  u.connected=false;u.ai="rush";u.aiT=0;u.vel.set(0,0,0);u.yaw=Math.atan2(dx,dz);
  u.to.copy(h.pos);g.warnLine(u,u.pos,u.to,1.65,.72,0);
  g.vfx.warn(u.pos);return;
 }
 if(r==="flanker"||r==="charger"){
  if(h.anim==="heavy"||h.swing?.kind==="heavy"){if(d<3.6){orbit(-1,.45);return}}
  if(r==="flanker"&&d<6&&d>1.6&&h.anim!=="attack"&&u.aiT<2.6){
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
  g.hurtFriend(h,g.threat(14),4,u.pos);
 }
 if(step<.05||u.aiT>1.08){
  if(!u.connected){u.stagger=2;g.feedback(u,"ذهول",260)}
  u.connected=false;u.ai="recover";u.aiT=0;
 }
}
