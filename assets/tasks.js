// What the player actually does in each Story chapter. The road and the guardian's arena share
// one small kit of props: plain coloured triangles, no extra lights and never more than three shades.
//   1 carry a flame past shades     2 turn mirrors, find the real guardian
//   3 lead people through the fire  4 sun and shadow, dusk portals, then the chains
import {R as Vec} from "./three-runtime.js";
import {en} from "./locale.js";
import {batch,materials} from "./trail-world.js";
import {strain} from "./duels.js";
import {arenaSpread} from "./arena.js";
import {chainBreak} from "./freed.js";

const k=Math.SQRT1_2,tau=Math.PI*2,say=(ar,eng)=>en?eng:ar;
export const point=(d,x)=>new Vec((28-d+x)*k,0,(28-d-x)*k);
export const reach=1.45,maxShades=3;
// One handler for every stop of the road, in order.
export const plans=[
 ["touch","spark","carry","touch","carry"],
 ["touch","aim","aim","touch","touch"],
 ["touch","escort","escort","cross","escort"],
 ["touch","zone","portal","zone","touch"]
];
export const arenas=["lamps","mirrors","crystal","eclipse"];
// How many shades wait when a stop becomes the goal.
const ambush=[[0,0,2,1,0],[0,1,1,1,0],[0,0,1,1,0],[0,1,0,1,0]];
// A stop may have an earlier place to visit first.
const before={"2:2":[22.5,-2.6],"4:2":[24.5,-2.6]};
const needs={"4:1":{moon:.7},"4:3":{sun:.6,moon:.6}};
const holds={aim:.8,portal:1};
const gold=0xffd45e,sunny=0xffc22e,moonlit=0x9a7cff,cyan=0x8ff4ff,dusk=0xb44cff,ash=0x6b6478;

// ------------------------------------------------------------------- props
function makeKit(scene){
 const mats=materials(),parts=[];
 const mesh=(draw,mat)=>{const b=batch();draw(b);const m=b.mesh(mat);parts.push(m);scene.add(m);return m};
 return {
  solid:draw=>mesh(draw,mats.lit),
  glow(draw,tint=0xffffff){const m=mesh(draw,mats.glow());m.material.color.set(tint);return m},
  light(draw,tint=0xffffff){const m=mesh(draw,mats.light());m.material.color.set(tint);m.renderOrder=3;return m},
  dispose(){for(const m of parts){m.removeFromParent();m.geometry.dispose()}mats.dispose()}
 };
}
const ring=(b,r,w=.16,n=28)=>{for(let i=0;i<n;i++){const p=(q,j)=>[Math.sin(j*tau/n)*q,.07,Math.cos(j*tau/n)*q];b.quad(p(r,i),p(r,i+1),p(r+w,i+1),p(r+w,i),0xffffff,1)}};
const flame=b=>{b.cone(0,0,0,.17,.22,.24,0xff8a2a,7,1,1);b.cone(0,.22,0,.24,.56,0,0xffd24a,7,1,1)};
function place(m,p,y=0){m.position.set(p.x,y,p.z);return m}
// A beam lies along +z and is stretched to its goal.
function aimBeam(m,from,to,share){
 const dx=to.x-from.x,dz=to.z-from.z;
 m.position.set(from.x,1.25,from.z);m.rotation.y=Math.atan2(dx,dz);
 m.scale.set(1,1,Math.max(.01,Math.hypot(dx,dz)*share));m.visible=share>.02;
}
const ray=b=>{for(const [w,l] of [[.42,.3],[.15,.9]]){b.quad([-w,0,0],[w,0,0],[w,0,1],[-w,0,1],0xffffff,l);b.quad([0,-w,0],[0,w,0],[0,w,1],[0,-w,1],0xffffff,l)}};
const mirrorArt=b=>{b.cone(0,0,0,.62,.3,.5,0x6b5a8a,9);b.limb([0,.3,0],[0,.75,0],.09,0xe0a030);for(let i=0;i<14;i++){const a=i*tau/14,c=(i+1)*tau/14,p=(q,j)=>[Math.sin(j)*q,1.35+Math.cos(j)*q,0];b.quad(p(.55,a),p(.55,c),p(.7,c),p(.7,a),0xffd76a,1);b.tri([0,1.35,0],p(.55,a),p(.55,c),0xc8f6ff,1)}};
const portalArt=b=>{for(let i=0;i<18;i++){const a=i*tau/18,c=(i+1)*tau/18,p=(q,j)=>[Math.sin(j)*q,1.35+Math.cos(j)*q*1.15,0];b.quad(p(.8,a),p(.8,c),p(1.12,c),p(1.12,a),0xffffff,i%2?1:.7);b.tri([0,1.35,0],p(.8,a),p(.8,c),0x3a1468,1)}};

// ------------------------------------------------------------- shared rules
const foes=g=>g.enemies.filter(e=>e.alive&&!e.node&&e.team!=="ally"&&e.enemyKind!=="boss").length;
function shade(g,p,cap=maxShades){
 if(foes(g)>=cap)return null;
 const foe=g.spawnEnemy("swarmer",p.x,p.z,"flanker");
 foe.vel.set(0,0,0);foe.stagger=.9;g.vfx.ring(foe.pos,foe.accent,.2,1.5,.5);
 return foe;
}
const call=(g,p,ar,eng)=>g.vfx.popup(p.clone().setY(2.2),say(ar,eng));
// The same hit rule on the road and in the arena: a blow blows the flame out.
function hurtNow(s,h){const hit=s.hp!==undefined&&h.hp<s.hp-.5;s.hp=h.hp;return hit}
const isSun=t=>Math.floor(t/2)%2===0;

// Each milestone is kept twice: in the save, and in memory if the device refuses it.
// Both are kept per chapter, and memory remembers whether the save really took it.
export function mark(g,n){
 const ok=g.account.trail(g.wave,n);
 (g.storyPath??={})[g.wave]={step:n,ok};
 if(n)g.shard.kept={n,ok};
 return ok;
}
export const markOf=(g,chapter)=>g.storyPath?.[chapter]?.step??g.account.path(chapter);
export const markSaved=(g,chapter)=>g.storyPath?.[chapter]?.ok??g.account.path(chapter)>0;
export function forget(g,chapter){if(g.storyPath)delete g.storyPath[chapter]}

// ---------------------------------------------------------------- the road
export function openTasks(g,s){
 const kit=s.kit=makeKit(g.scene);
 s.steps.forEach((step,i)=>{
  const key=g.wave+":"+i,first=before[key];
  Object.assign(step,{kind:plans[g.wave-1][i],home:step.p.clone(),stops:first?[point(...first)]:[],work:0,got:{sun:0,moon:0},need:needs[key]});
  const spots=[...step.stops,step.home];
  if(step.kind==="aim")step.props=spots.map(p=>place(kit.solid(mirrorArt),p.clone().add(new Vec(-1.1,0,-1.1))));
  if(step.kind==="portal")step.props=spots.map(p=>{const m=place(kit.glow(portalArt,dusk),p);m.rotation.y=Math.PI/4;return m});
  if(step.kind==="zone")step.props=[place(kit.glow(b=>{ring(b,1.62,.3);for(let j=0;j<8;j++){const a=j*tau/8;b.tri([Math.sin(a-.13)*2.05,.07,Math.cos(a-.13)*2.05],[Math.sin(a+.13)*2.05,.07,Math.cos(a+.13)*2.05],[Math.sin(a)*2.5,.07,Math.cos(a)*2.5],0xffffff)}}),step.home)];
  if(step.stops.length)step.p.copy(step.stops[0]);
 });
 if(g.wave===1){s.torch=kit.glow(flame);s.torch.visible=false}
 if(g.wave===2){s.beam=kit.light(ray,cyan);s.beam.visible=false}
 s.flame=false;s.light=s.steps[0].home;s.safe=0;s.blasts=[];s.next=4;s.scared=null;s.hp=undefined;
}
export function startStep(g,s){
 const step=s.steps[s.index];if(!step)return;
 const n=ambush[g.wave-1][s.index];
 for(let i=0;i<n;i++){const from=step.home;shade(g,new Vec(from.x+(i?2.4:-2.4),0,from.z+(i?-1:2)))}
 s.next=s.elapsed+3.5;
}
// Fire falls where the hero stands; while crossing it comes in rows that always leave one clear lane.
export function rain(g,s,h){
 const drop=p=>{g.pushCircle({uid:"firefall"},p,1.6,1.24,g.threat(8),3);s.blasts.push({p:p.clone(),t:1.24})};
 if(s.steps[s.index].kind!=="cross")return drop(h.pos.clone());
 const d=28-(h.pos.x+h.pos.z)*k+3,gap=s.gap=((s.gap??-1)+1)%3;
 for(let i=0;i<3;i++)if(i!==gap)drop(point(d,(i-1)*3.4));
}
function mind(g,s,h,dt){
 for(const b of s.blasts)if((b.t-=dt)<=0&&!s.scared&&s.safe<=0){
  s.scared=s.followers.find(npc=>npc.position.distanceTo(b.p)<1.6)||null;
  if(s.scared)call(g,s.scared.position,"ساعدني!","Help me!");
 }
 s.blasts=s.blasts.filter(b=>b.t>0);
}
// Runs every frame for the current stop. True means the stop is finished.
export function work(g,s,h,step,dt){
 s.safe=Math.max(0,s.safe-dt);s.note=null;
 const near=()=>h.pos.distanceTo(step.p)<=reach,hit=hurtNow(s,h);
 const goal=step.stops[0]||step.home,left=step.stops.length+1;
 switch(step.kind){
  case "carry":
   if(hit&&s.flame&&s.safe<=0){s.flame=false;step.p.copy(s.light);call(g,h.pos,"انطفأت الشعلة!","The flame went out!");g.vfx.burst(h.pos,h.accent,8,3)}
   if(!s.flame){
    s.note={icon:"burn",name:say("أشعلها من جديد","Light it again")};
    if(near()){s.flame=true;s.safe=4;step.p.copy(step.home);g.questSound?.(1)}
    return false;
   }
   return near();
  case "aim":{
   // The mirror turns while someone stands on its seal. A shade beside it only slows it down.
   const crowded=g.enemies.some(e=>e.alive&&e.pos.distanceTo(step.p)<2.4);
   step.work=Math.max(0,near()?step.work+dt*(crowded?.6:1):step.work-dt*.5);
   s.note={icon:"mirror",name:near()?say("أدِر المرآة ","Turn it ")+Math.floor(Math.min(1,step.work/holds.aim)*100)+"%":step.name};
   aimBeam(s.beam,goal,left>1?step.home:s.steps[s.index+1].home,Math.min(1,step.work/holds.aim));
   break;
  }
  case "portal":
   step.work=Math.max(0,near()?step.work+dt:step.work-dt*.5);
   s.note={icon:"night",name:say("أغلق البوابة ","Close portal ")+(3-left)+"/2"};
   if(s.elapsed>=s.next){s.next=s.elapsed+4.5;shade(g,goal)}
   break;
  case "zone":{
   const sun=isSun(s.elapsed),now=sun?"sun":"moon",need=step.need[now]||0;
   step.props[0].material.color.set(sun?sunny:moonlit);
   if(near()&&step.got[now]<need){step.got[now]+=dt;if(step.got[now]>=need)g.vfx.burst(step.p,h.accent,12,3)}
   const want=["moon","sun"].find(z=>step.got[z]<(step.need[z]||0));
   if(!want)return true;
   s.note={icon:want==="sun"?"sun":"night",name:want==="sun"?say("انتظر الضوء","Wait for light"):say("انتظر الظل","Wait for shadow")};
   return false;
  }
  case "escort":case "cross":
   mind(g,s,h,dt);
   if(s.scared){
    step.p.copy(s.scared.position).setY(0);s.note={icon:"heart",name:say("ارجع وساعده","Go back, help")};
    if(near()){s.scared=null;s.safe=6;step.p.copy(step.home);g.questSound?.(2)}
    return false;
   }
   return near();
  default:return near();
 }
 if(step.work<holds[step.kind])return false;
 const prop=step.props[step.props.length-left];
 if(step.kind==="portal")prop.visible=false;
 g.vfx.burst(goal,h.accent,14,4);
 if(left===1)return true;
 step.stops.shift();step.work=0;step.p.copy(step.stops[0]||step.home);g.questSound?.(s.index);
 return false;
}
export function stepDone(g,s,step){
 if(step.kind==="spark"){s.flame=true;s.safe=2}
 if(step.kind==="zone")step.props[0].material.color.set(gold);
 if(s.beam)s.beam.visible=false;
 s.light=step.home;
}
export function drawTasks(s,h,calm){
 if(!s.torch)return;
 s.torch.visible=!!s.flame&&h.alive;
 if(s.torch.visible){place(s.torch,h.pos,2.35);s.torch.rotation.y=s.elapsed*2;s.torch.scale.setScalar(calm?1:1+.09*Math.sin(s.elapsed*13))}
}
export function closeTasks(s){
 s.kit?.dispose();s.kit=null;s.freed?.dispose();s.freed=null;
 s.torch=s.beam=null;s.arena=null;
}
// Put a returning player where the last milestone was reached.
export function restoreStep(g,s,n,joins){
 const h=g.pilot();
 s.index=n;s.light=s.steps[n-1].home;h.pos.copy(s.light);g.layout.clamp(h.pos,h.radius);
 for(const ally of g.allies)ally.pos.copy(h.pos);
 s.steps.slice(0,n).forEach((step,i)=>{
  const who=s.art.people[i];
  if(joins.includes(i)){who.position.copy(h.pos);s.followers.push(who)}
  else if(!who.userData.person)who.visible=false;
  if(step.kind==="portal")for(const p of step.props)p.visible=false;
 });
 s.flame=g.wave===1&&n>=2;s.safe=4;startStep(g,s);
}

// ------------------------------------------------------- the guardian's arena
// A veiled guardian takes less, an exposed one takes more. Only Story bosses ever carry a veil.
export const veil={shut:.75,open:1.3};
export const veiled=(g,boss,dmg)=>Math.max(1,Math.round(dmg*(boss.exposed>g.simClock?veil.open:veil.shut)));
// The eclipse cannot fall while its chains hold: blows stop at a last sliver of life.
export const lastLife=.1;
export function chainGuard(g,boss,dmg){
 const left=Math.max(0,boss.hp-Math.ceil(boss.maxHp*lastLife));
 if(dmg<left)return dmg;
 if(!(boss.chainNote>g.simClock)){boss.chainNote=g.simClock+1.6;call(g,boss.pos,"حطّم السلاسل أولًا!","Break the chains first!")}
 return left;
}
// The fight is won: chains, portals and lights leave the field and the day comes back.
export function clearArena(g,s){
 const a=s.arena;s.arena=null;
 if(!a)return;
 a.boss.chained=false;
 if(a.kind!=="eclipse")return;
 s.kit?.dispose();s.kit=null;
 g.eclipseOn=false;g.onEclipse(false);
}
function expose(g,a,seconds){
 const b=a.boss;b.exposed=g.simClock+seconds;
 strain(g,b,100);call(g,b.pos,"انكشف! اضرب الآن","Exposed! Strike now");
 g.vfx.ring(b.pos,b.accent,.4,4,.6);g.vfx.burst(b.pos,b.accent,18,5);g.questSound?.(3);
}
export function armArena(g,boss){
 const s=g.shard;if(!s||s.arena)return;
 mark(g,g.wave%2?6:5);
 // Whoever was still on the field leaves, so the duel starts the same on the first try and on a retry.
 for(const foe of g.enemies)if(foe!==boss){g.cancelThreats(foe.uid);foe.alive=false;foe.dying=1.06}
 s.kit?.dispose();
 const kit=s.kit=makeKit(g.scene),mul=g.arenaMul(),kind=arenas[g.wave-1];
 const spot=(x,z)=>{const p=new Vec(x*mul,0,z*mul);g.layout.clamp(p,1.4);return p};
 const a=s.arena={kind,boss,kit,t:0,next:5,cycle:0,now:null,flame:false,safe:0};
 boss.exposed=0;s.hp=undefined;
 const marker=(p,tint)=>({p,hold:0,on:false,ring:place(kit.glow(b=>ring(b,1.35),tint),p)});
 if(kind==="lamps"){
  a.fire=marker(spot(0,4.6),0xff8a2a);place(kit.solid(b=>b.cone(0,0,0,.42,.55,.62,0x8d6a4a,8)),a.fire.p);place(kit.glow(flame),a.fire.p,.5).scale.setScalar(1.5);
  a.spots=[spot(-7.4,2.6),spot(7.4,2.6),spot(0,-4.6)].map(p=>{const m=marker(p,ash);place(kit.solid(b=>{b.cone(0,0,0,.36,.2,.26,0x8d5b33,7);b.limb([0,.1,0],[0,1.25,0],.09,0x8d5b33);b.cone(0,1.2,0,.12,.14,.36,0xc98a2a,7)}),p);m.fire=place(kit.glow(flame),p,1.34);m.fire.visible=false;return m});
  a.torch=kit.glow(flame);a.torch.visible=false;
 }else if(kind==="mirrors"){
  a.spots=[spot(-6.4,0),spot(6.4,0)].map(p=>{const m=marker(p,cyan);m.art=place(kit.solid(mirrorArt),p.clone().add(new Vec(0,0,-1.3)));m.rest=0;return m});
  a.beam=kit.light(ray,cyan);a.beam.visible=false;a.beamT=0;a.decoys=[];doubles(g,a);
 }else if(kind==="crystal"){
  const p=spot(0,0);a.life=1;a.spots=[marker(p,cyan)];
  a.gem=place(kit.glow(b=>{b.cone(0,0,0,0,.8,.55,0xffffff,6,1,.7);b.cone(0,.8,0,.55,1.1,0,0xffffff,6,1,1)},cyan),p,.35);
  // Raiders run at this stand-in instead of the hero.
  a.bait={pos:p,vel:new Vec(),yaw:0,anim:"idle",alive:true,hp:1,maxHp:1,radius:.6,scale:1};
 }else{
  a.phase=0;boss.chained=true;
  const sides=[spot(-5,0),spot(5,0)],gates=[spot(0,-8.4),spot(0,8.4)],posts=[spot(-8.6,0),spot(8.6,0),spot(0,-8.6)];
  a.zones=[marker(sides[0],moonlit),marker(sides[1],sunny)];
  a.portals=gates.map(p=>{const m=marker(p,dusk);m.art=place(kit.glow(portalArt,dusk),p);return m});
  a.posts=posts.map(p=>{const m=marker(p,gold);m.art=place(kit.solid(b=>{b.cone(0,0,0,.5,.25,.42,0x4a3c80,7);b.cone(0,.25,0,.26,1.4,.2,0xd6c8ff,7)}),p);m.link=kit.glow(b=>{for(let i=0;i<14;i++)b.box(0,-.05,i/14,i%2?.2:.09,i%2?.09:.2,.05,0xc6d4ea,1)});return m});
  show(a);
 }
 return a;
}
function doubles(g,a){
 for(let i=a.decoys.filter(u=>u.alive).length;i<2;i++){const u=g.mirrorImage?.(a.boss);if(u)a.decoys.push(u)}
 a.decoys=a.decoys.filter(u=>u.alive);
}
function show(a){
 const sets=[a.zones,a.portals,a.posts];
 sets.forEach((set,i)=>set.forEach(m=>{const on=i===a.phase&&!m.on;m.ring.visible=on;if(m.art)m.art.visible=on;if(m.link)m.link.visible=on}));
}
const nearest=(h,list)=>list.reduce((best,m)=>!best||h.pos.distanceTo(m.p)<h.pos.distanceTo(best.p)?m:best,null);
const goalOf=(m,icon,ar,eng)=>({p:m.p,icon,name:say(ar,eng)});
export function arenaTick(g,dt){
 const s=g.shard,a=s?.arena,h=g.pilot();
 if(!a||!a.boss.alive||a.boss.team==="ally")return;
 a.t+=dt;a.safe=Math.max(0,a.safe-dt);a.now=null;
 const b=a.boss,open=b.exposed>g.simClock&&!(b.shields>0),strike={p:b.pos,icon:"attack",name:say("اضرب الزعيم!","Hit the boss!")};
 const hit=hurtNow(s,h),at=(m,r=1.5)=>h.pos.distanceTo(m.p)<=r;
 if(a.kind==="lamps"){
  if(open){a.now=strike;a.torch.visible=false;return}
  if(a.spots.every(m=>m.on)){
   // The shades blow the lamps out again, so the fight breathes: relight, strike, relight.
   for(const m of a.spots){m.on=false;m.fire.visible=false;m.ring.material.color.set(ash)}
   a.flame=false;a.cycle++;for(const x of [-1,1])shade(g,new Vec(b.pos.x+x*2,0,b.pos.z),2);
  }
  if(hit&&a.flame&&a.safe<=0){a.flame=false;call(g,h.pos,"انطفأت الشعلة!","The flame went out!")}
  if(!a.flame&&at(a.fire)){a.flame=true;a.safe=2.5;g.questSound?.(0)}
  if(a.flame)for(const m of a.spots)if(!m.on&&at(m)){m.on=m.fire.visible=true;m.ring.material.color.set(gold);g.vfx.burst(m.p,b.accent,12,4);g.questSound?.(1)}
  const lit=a.spots.filter(m=>m.on).length;
  a.torch.visible=a.flame;if(a.flame)place(a.torch,h.pos,2.35);
  if(lit===3){a.torch.visible=false;expose(g,a,8);a.now=strike;return}
  a.now=a.flame?goalOf(nearest(h,a.spots.filter(m=>!m.on)),"lantern","أشعل المصباح "+(lit+1)+"/3","Light lamp "+(lit+1)+"/3"):goalOf(a.fire,"burn","خذ الشعلة","Take the flame");
 }else if(a.kind==="mirrors"){
  a.beamT=Math.max(0,a.beamT-dt);if(a.beamT<=0)a.beam.visible=false;
  // The doubles copy the guardian from the other corners, but only the real one stands in a red ring.
  a.decoys=a.decoys.filter(u=>u.alive);
  a.decoys.forEach((u,i)=>{const t=(i+1)*tau/3,c=Math.cos(t),q=Math.sin(t);u.pos.set(b.pos.x*c-b.pos.z*q,0,b.pos.x*q+b.pos.z*c);g.clampPos(u.pos,u.radius);u.yaw=Math.atan2(h.pos.x-u.pos.x,h.pos.z-u.pos.z);u.anim=b.anim;u.animT=b.animT});
  if(open){a.now=strike;return}
  if(a.wasOpen){a.wasOpen=false;doubles(g,a)}
  for(const m of a.spots){
   m.rest=Math.max(0,m.rest-dt);m.ring.material.color.set(m.rest>0?ash:cyan);
   m.hold=!m.rest&&at(m)?m.hold+dt:Math.max(0,m.hold-dt);m.art.rotation.y=Math.atan2(b.pos.x-m.p.x,b.pos.z-m.p.z)*Math.min(1,m.hold/1.1);
   if(m.hold>0){aimBeam(a.beam,m.p,b.pos,Math.min(1,m.hold/1.1));a.beamT=.1}
   if(m.hold<1.1)continue;
   m.hold=0;m.rest=9;a.beamT=.8;aimBeam(a.beam,m.p,b.pos,1);a.wasOpen=true;a.cycle++;
   for(const u of a.decoys){g.vfx.burst(u.pos,u.accent,14,5);u.alive=false;u.remove=true}
   expose(g,a,7);a.now=strike;return;
  }
  const ready=a.spots.filter(m=>!m.rest);
  a.now=ready.length?goalOf(nearest(h,ready),"mirror","وجّه المرآة","Aim the mirror"):null;
 }else if(a.kind==="crystal"){
  const m=a.spots[0],raiders=g.enemies.filter(e=>e.alive&&e.raider);
  a.gem.rotation.y=a.t*.9;
  if(b.shields>0){
   // No blow reaches the guardian behind its shield, so the shield comes first. The great crystal
   // rests meanwhile, and an opening that was running waits until the last shard is gone.
   if(b.exposed>g.simClock){b.exposed=0;a.pulse=9}
   const shards=g.enemies.filter(e=>e.alive&&e.anchor===b).map(e=>({p:e.pos}));
   if(shards.length)a.now=goalOf(nearest(h,shards),"shards","حطّم بلورة الدرع "+(4-b.shields)+"/3","Break shield crystal "+(4-b.shields)+"/3");
   a.next=Math.max(a.next,a.t+1);
   return;
  }
  if(a.t>=a.next){
   a.next=a.t+4.6;
   if(raiders.length<maxShades){const w=a.cycle++*2.4,p=new Vec(m.p.x+Math.sin(w)*7.5*arenaSpread,0,m.p.z+Math.cos(w)*7.5*arenaSpread);g.clampPos(p,.8);const u=g.spawnEnemy("swarmer",p.x,p.z);u.raider=a.bait;u.stagger=.8;g.vfx.ring(u.pos,u.accent,.2,1.6,.5)}
  }
  if(a.life>0){
   const biting=raiders.filter(e=>e.pos.distanceTo(m.p)<2.3).length;
   a.life=Math.max(0,a.life-dt*.06*biting);
   if(!a.life){a.pulse=0;m.hold=0;call(g,m.p,"انطفأت البلورة!","The crystal went dark!")}
   a.pulse=(a.pulse||0)+dt;
   if(a.life&&a.pulse>=9&&!open){a.pulse=0;g.vfx.shockwave(m.p,b.accent,5);expose(g,a,5)}
   a.now=open?strike:{p:raiders[0]?.pos||m.p,icon:raiders.length?"target":"ward",name:raiders.length?say("احمِ البلورة ","Guard crystal ")+Math.ceil(a.life*100)+"%":say("انتظر النور ","Light in ")+Math.max(1,Math.ceil(9-a.pulse))};
  }else{
   m.hold=at(m,2)?m.hold+dt:Math.max(0,m.hold-dt);
   if(m.hold>=2){a.life=.7;m.hold=0;g.vfx.burst(m.p,b.accent,16,4);g.questSound?.(1)}
   a.now=goalOf(m,"shards","أيقظ البلورة","Wake the crystal");
  }
  a.gem.material.color.set(a.life>.35?cyan:a.life>0?0xff9a5c:ash);
 }else eclipse(g,s,a,h,dt,at,open,strike);
}
// Three acts: borrow sun and shadow, shut the portals, then break the chains and free the sun.
function eclipse(g,s,a,h,dt,at,open,strike){
 const b=a.boss,share=b.hp/b.maxHp,act=share>.66?0:share>.33?1:2;
 if(act>a.phase){
  a.phase=act;b.exposed=0;open=false;for(const m of [...a.zones,...a.portals,...a.posts]){m.on=false;m.hold=0}
  show(a);a.next=a.t+1;
  g.banner(say("المرحلة ","Act ")+(act+1)+"/3",act===1?say("أغلق بوابات الظل","Close the portals"):say("حطّم السلاسل","Break the chains"),"",1.6,act===1?"night":"hammer");
  if(act===2)g.onEclipse(true);
 }
 const set=[a.zones,a.portals,a.posts][a.phase];
 for(const m of a.posts)if(m.link.visible){const dx=b.pos.x-m.p.x,dz=b.pos.z-m.p.z;m.link.position.set(m.p.x,1.3,m.p.z);m.link.rotation.y=Math.atan2(dx,dz);m.link.scale.set(1,1,Math.hypot(dx,dz))}
 for(const m of a.portals)if(m.art.visible)m.art.rotation.y+=dt;
 if(open){a.now=strike;return}
 if(set.every(m=>m.on)){for(const m of set){m.on=false;m.hold=0}show(a)}
 const left=set.filter(m=>!m.on),done=set.length-left.length+1,finish=m=>{m.on=true;show(a);g.vfx.burst(m.p,b.accent,14,5);g.questSound?.(done)};
 if(a.phase===0){
  const m=a.zones[isSun(a.t)?1:0],turn=left.includes(m)?m:left[0];
  for(const z of a.zones)z.ring.material.color.set(z===m?(z===a.zones[1]?sunny:moonlit):ash);
  if(!m.on&&at(m)&&(m.hold+=dt)>=.7)finish(m);
  a.now=turn===a.zones[1]?goalOf(turn,"sun","قف في الضوء","Stand in light"):goalOf(turn,"night","قف في الظل","Stand in shadow");
 }else if(a.phase===1){
  for(const m of left){m.hold=at(m)?m.hold+dt:Math.max(0,m.hold-dt);if(m.hold>=1.2)finish(m)}
  if(a.t>=a.next&&left.length){a.next=a.t+4.5;shade(g,left[a.cycle++%left.length].p,2)}
  a.now=goalOf(nearest(h,left),"night","أغلق البوابة "+done+"/2","Close portal "+done+"/2");
 }else{
  for(const m of left){
   if(!at(m,2.1))continue;
   // Two blows snap a chain. Staying beside it works too, only slower.
   m.hold+=dt/3;if(h.swing?.hit&&m.last!==h.swing){m.last=h.swing;m.hold+=.5;g.vfx.burst(m.p,b.accent,8,4)}
   if(m.hold>=1)finish(m);
  }
  a.now=goalOf(nearest(h,left),"hammer","حطّم السلسلة "+done+"/3","Break chain "+done+"/3");
 }
 if(!set.every(m=>m.on))return;
 if(a.phase===2){b.chained=false;s.freed?.dispose();s.freed=chainBreak(g,b.pos);g.onEclipse(false);g.freeSound?.()}
 expose(g,a,a.phase===2?1e6:7);a.now=strike;
}
