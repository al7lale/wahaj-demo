import {ie as Color} from "./three-runtime.js";
const blink=new Color("#7ae9ff");
function landing(g,u,hero,blinkStep){
 const start=u.pos,aim=g.layout?.waypoint(start,hero,u.radius)||hero;
 const yaw=Math.atan2(aim.x-start.x,aim.z-start.z),p=start.clone();
 const radii=blinkStep?[1.55,2.2,3,4,5.4,7,9,12]:[.64,1];
 const before=Math.hypot(aim.x-start.x,aim.z-start.z);
 for(const radius of radii){
   for(let i=0;i<24;i++){
     const a=yaw+Math.ceil(i/2)*(i%2?1:-1)*Math.PI/12;
     const x=start.x+Math.sin(a)*radius,z=start.z+Math.cos(a)*radius;
     if(blinkStep&&Math.hypot(aim.x-x,aim.z-z)>before+.05)continue;
     p.set(x,0,z);
     g.clampPos(p,u.radius);
     if(Math.hypot(p.x-x,p.z-z)>.001||!g.layout?.contains(p,u.radius))continue;
     if(g.stones?.some(q=>Math.hypot(x-q.x,z-q.z)<.84+u.radius))continue;
     if(g.friendlies().some(h=>h.alive&&g.dist(h.pos,p)<u.radius+h.radius+.38))continue;
     if(g.enemies.some(h=>h!==u&&h.alive&&g.dist(h.pos,p)<u.radius+h.radius))continue;
     return p;
   }
 }
}
export function watch(g,dt){
 if(!(dt>0))return;
 for(const u of g.enemies){
   if(!u.alive||u.node||u.ai!=="chase"||u.sequence||u.stagger>0||u.boundUntil>g.simClock||
       g.frost.get(u.uid)?.freeze>0||u.anim!=="run"||u.vel.lengthSq()<.16){
     u.pursuit=null;continue;
   }
   const hero=g.active().pos,p=u.pos;
   const state=u.pursuit??={x:p.x,z:p.z,elapsed:0,slide:false};
   if(Math.hypot(p.x-state.x,p.z-state.z)>.38){
     state.x=p.x;state.z=p.z;state.elapsed=0;state.slide=false;
   }
   state.elapsed+=dt;
   if(state.elapsed>=1.2&&!state.slide){
     state.slide=true;
     const side=landing(g,u,hero,false);
     if(side)state.dir=side.sub(p).normalize();
     else state.dir=null;
   }
   if(state.slide&&state.dir&&state.elapsed<2){
     p.addScaledVector(state.dir,dt*3.2);g.clampPos(p,u.radius);
   }
   if(state.elapsed>=2){
     const q=landing(g,u,hero,true);
     if(!q){state.elapsed=1.8;continue}
     g.vfx.ring(p,blink,.12,1,.28);
     p.copy(q);u.vel.set(0,0,0);u.aiT=0;u.pursuit=null;
     g.vfx.burst(p,blink,7,2.4);
   }
 }
}
