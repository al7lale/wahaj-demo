// Local pose samples only. Never feed recorded coordinates into player movement.
const key="wahaj-trace-v1";
export function trace(){
 try{
   const a=JSON.parse(localStorage.getItem(key));
   if(Array.isArray(a)&&a.length>=40&&a.length<=160&&a.every(row=>Array.isArray(row)&&row.length===3&&row.every(n=>Number.isFinite(n)&&Math.abs(n)<=100)))return a;
 }catch{}
 return null;
}
export function recordStep(g,dt){
 if(g.training||g.party||g.authoritative||g.echo||g.mode!=="playing"||g.phase==="celebrate")return;
 const a=g.recording;
 if(!a)return;
 a.time+=dt;
 if(a.time<.1)return;
 a.time-=.1;
 const h=g.pilot();
 a.frames.push([Math.round(h.pos.x*10)/10,Math.round(h.pos.z*10)/10,h.anim==="skill"?2:h.anim==="attack"?1:0]);
 if(a.frames.length>160)a.frames.shift();
}
export function rememberTrace(g){
 if(g.recording?.frames.length>=40){
   try{localStorage.setItem(key,JSON.stringify(g.recording.frames))}catch{}
 }
}
export function replay(g,foe,dt){
 const a=g.echo;
 a.elapsed+=dt;
 const [x,z,strike]=a.frames[Math.floor(a.elapsed*10)%a.frames.length];
 const dx=-x-foe.pos.x,dz=-z-foe.pos.z,d=Math.hypot(dx,dz);
 const speed=Math.min(7,d*8);
 foe.vel.set(dx*speed/(d||1),0,dz*speed/(d||1));
 foe.walk+=dt*speed*1.7;
 foe.yaw=Math.atan2(g.pilot().pos.x-foe.pos.x,g.pilot().pos.z-foe.pos.z);
 foe.anim=a.elapsed<a.swing?"attack":speed>.3?"run":"idle";
 if(a.elapsed>=a.next&&(strike||a.elapsed>=a.next+1.2)){
   a.next=a.elapsed+1.65;a.swing=a.elapsed+.42;
   g.pushCircle(foe,g.pilot().pos,strike===2?2.35:1.6,1.05,strike===2?20:13,2.6);
 }
}
