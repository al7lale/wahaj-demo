import {ie as Color} from "./three-runtime.js";
import {en} from "./locale.js";
import {buildWorld} from "./trail-world.js";
import {point,openTasks,closeTasks,startStep,stepDone,work,rain,drawTasks,restoreStep,mark} from "./tasks.js";

// Walk coordinates: d increases away from the classic camera, x spans the road.
const k=Math.SQRT1_2;
const text=(ar,eng)=>en?eng:ar;
// d, x, picture, what stands there, two or three words a child can read.
const routes=[
 [[7,-2,"talk","keeper","كلّم الحارس","Meet the keeper"],[16,3,"candle","candle","خذ الشمعة","Take the candle"],[26,-2.6,"lantern","lantern","أضئ الجسر","Light the bridge"],[39,3,"child","girl","أنقذ الطفلة","Save the girl"],[52,0,"lighthouse","fire","أشعل المنارة","Light the tower"]],
 [[7,2,"steps","steps","اتبع الأثر","Follow the steps"],[16,-3,"mirror","mirror","خذ المرآة","Take the mirror"],[27,2.6,"night","shade","أضئ الظل","Light the shadow"],[40,-3,"child","girl","أنقذ الطفلة","Save the girl"],[52,0,"boss","warden","قابل الحارس","Meet the warden"]],
 [[7,-3,"key","gate","افتح الباب","Open the gate"],[17,3,"heart","man","أنقذ الرجل","Save the man"],[28,-2.6,"child","lady","أنقذ البنت","Save the girl"],[41,3,"burn","fire","اعبر النار","Cross the fire"],[52,0,"home","lantern","أدخلهم الملجأ","Reach the shelter"]],
 [[7,3,"ember","fire","خذ الشعلة","Take the flame"],[17,-3,"night","shade","خذ الظل","Take the shadow"],[29,2.6,"shards","memory","حرّر الذكرى","Free the memory"],[40,-2,"sun","sun","اجمع النصفين","Join the halves"],[52,0,"boss","warden","واجه الكسوف","Face the eclipse"]]
];
export const guideOf=wave=>routes[wave-1].map(([,,icon,,ar,eng])=>[icon,text(ar,eng)]);
const gold=new Color("#ffe889");
// People who walk behind the hero once they have been found.
const joins=[[3],[3],[1,2],[]];
// The last light takes a moment: the place shines before the story moves on.
export const finale=2.4;

export function endTrail(g){
 const s=g.shard;
 // Leaving the last fight halfway must not leave its darkness behind.
 if(s?.arena?.phase===2)g.onEclipse(!!g.eclipseOn);
 if(s)closeTasks(s);
 if(!s?.road)return;
 s.art.dispose();s.road=false;g.layout=s.layout;
}
export function openTrail(g,s){
 const steps=routes[g.wave-1].map(([d,x,icon,prop,ar,eng])=>({d,x,icon,prop,p:point(d,x),name:text(ar,eng)}));
 Object.assign(s,{road:true,steps,index:0,outro:0,layout:g.layout,original:g.challenge,art:buildWorld(g.wave,steps),followers:[],hazard:1});
 openTasks(g,s);
 s.label="1/5 · "+steps[0].name;g.challenge=null;g.scene.add(s.art.root);s.v.copy(point(21,-3));
 g.bannerT=g.hintT=0;
 const h=g.pilot();
 h.pos.copy(point(0,0));h.vel.set(0,0,0);h.yaw=-Math.PI*.75;
 for(const ally of g.allies)ally.pos.copy(h.pos);
 g.snapCam=true;s.art.update(0,s,h.pos,true);
 g.layout={shape:"trail",heightAt:()=>0,waypoint:()=>null,contains:()=>true,
  clamp(p,r=.5){
   const goal=steps[Math.min(s.index,steps.length-1)];
   const d=Math.max(-2,Math.min(goal.d+2-r,28-(p.x+p.z)*k));
   const edge=(Math.abs(28-d)<9?4.5:5.45)-r;
   const x=Math.max(-edge,Math.min(edge,(p.x-p.z)*k));
   p.x=(28-d+x)*k;p.z=(28-d-x)*k;
  }};
}
export function walk(g,s,h,dt){
 const {people}=s.art,step=s.steps[s.index];
 s.art.update(dt,s,h.pos,!!g.calmRoad);drawTasks(s,h,!!g.calmRoad);
 let follow=h.pos;
 for(const npc of s.followers){
  // Someone frightened by the fire waits where they are.
  if(npc===s.scared)continue;
  if(npc.position.distanceTo(follow)>1.9)npc.position.lerp(follow,Math.min(1,dt*4));
  follow=npc.position;
 }
 if(!step){
  h.iFrame=Math.max(h.iFrame||0,.3);
  if((s.outro-=dt)<=0)arrive(g,s,h);
  return;
 }
 const done=work(g,s,h,step,dt);
 s.label=(s.index+1)+"/5 · "+(s.note?.name||step.name);
 if(g.wave>=3&&(s.hazard-=dt)<=0&&s.index>=1){
  s.hazard=1.95;
  rain(g,s,h);
 }
 if(!done)return;
 stepDone(g,s,step);
 g.vfx.burst(step.p,gold,18,3.4);g.vfx.ring(step.p,gold,.5,3.2,.7);g.questSound?.(s.index);
 if(joins[g.wave-1].includes(s.index))s.followers.push(people[s.index]);
 else if(!people[s.index].userData.person)people[s.index].visible=false;
 s.index++;
 if(s.index<s.steps.length){
  mark(g,s.index);startStep(g,s);
  return;
 }
 s.outro=finale;
 for(const foe of g.enemies){g.cancelThreats(foe.uid);foe.alive=false;foe.remove=true}
 for(const shot of g.projectiles)shot.life=0;
 g.cancelThreats("firefall");
}
// Back to the last milestone: a stop of the road, the arena door, or the duel itself.
export function resumeTrail(g,s,n){
 if(n<5)return restoreStep(g,s,n,joins[g.wave-1]);
 if(n===6)s.asked=s.duel=true;
 arrive(g,s,g.pilot(),n===6);
}
function arrive(g,s,h,duel=false){
 endTrail(g);
 if(!duel)mark(g,5);
 h.pos.set(0,0,0);h.vel.set(0,0,0);g.snapCam=true;
 for(const ally of g.allies)ally.pos.copy(h.pos);
 if(g.wave===3&&!duel){
  g.challenge=s.original;
  g.banner(text("الملجأ","Shelter"),text("احمِ البلورة","Guard the crystal"),text("١٤ ثانية","14 seconds"),2,"defense");
 }else g.beginBoss();
}
