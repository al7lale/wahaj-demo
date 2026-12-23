import {ne as Mesh,on as Ring,De as Basic,cs as Gem,ie as Color} from "./three-runtime.js";
import {arm} from "./duels.js";
import {generate,quality} from "./gear.js";
import {chime} from "./loot.js";
import {en} from "./locale.js";

const gold=new Color("#ffbf37"),halo=new Ring(.78,.034,5,36),shard=new Gem(.125,0);
const light=new Basic({color:"#fff08a",toneMapped:false});
const amber=new Basic({color:"#ff850e",toneMapped:false});
export const seconds=28;
export function odds(duration,damage,goal){
 if(!(duration>0))return .16;
 const speed=Math.max(0,1-duration/(goal*4+10));
 return .16+speed*(.16+.18*Math.max(0,1-damage/85));
}
export function prepare(g){
 const t=g.trial,p=t.encounter;
 const chance=p?odds(t.time-p.start,t.damage-p.harm,p.goal):.16;
 t.encounter={start:t.time,harm:t.damage,goal:g.killGoal,chance,
   pending:(g.bonusRandom||Math.random)()<chance};
}
export function crown(b){
 for(const m of b.mats){
   if(m.userData.face)continue;
   m.color?.multiplyScalar(.72);
   m.userData.baseEm?.copy(gold);m.userData.baseEmI=.21;
 }
 const ring=new Mesh(halo,light);ring.position.y=1.87;ring.rotation.x=Math.PI/2;
 const rim=new Mesh(halo,amber);rim.scale.setScalar(1.14);ring.add(rim);
 for(let i=0;i<8;i++){
   const ray=new Mesh(shard,i%2?amber:light),a=i*Math.PI/4;
   ray.scale.set(.65,.65,i%2?1.5:2.55);ray.position.set(.81*Math.sin(a),.81*Math.cos(a),0);
   ring.add(ray);
 }
 b.root.add(ring);b.corona=ring;
}
export function summon(g,make,sound,voice){
 voice?.(false,g.wave);g.vfx.relay?.("laugh",[0,0]);
 const t=g.trial,q=t.encounter,h=g.active();
 q.pending=false;
 const b=q.foe=make(1,g.lib,6);
 b.prize=true;b.team="foe";b.ai="intro";b.aiT=0;b.scale*=1.25;
 b.hp=b.maxHp=Math.round(t.bossLife*.44*(1+.10*g.remoteFighters.length));
 g.party?.scaleEnemy(b);
 b.pos.copy(g.spawnPoint(h,h.yaw+1.2,5.4,b.radius));g.clampPos(b.pos,b.radius);
 b.yaw=Math.atan2(h.pos.x-b.pos.x,h.pos.z-b.pos.z);
 g.scene.add(b.root);g.enemies.push(b);
 arm(g,b,1);b.name=en?"Bonus boss":"البوس البونص";b.title=en?"Solar hunter":"صيّاد الكسوف";
 b.hue.copy(gold);b.accent.copy(gold);crown(b);
 q.end=t.time+seconds;
 g.flash=.44;g.vfx.burst(b.pos,gold,18,5);g.vfx.ring(b.pos,gold,.1,4,.73);
 for(const [i,hz] of [220,330,554,880].entries())sound(.46,hz*.7,hz,"triangle",.16,.11*i);
 g.banner("✦",en?"Bonus boss appeared!":"ظهر البوس البونص!",en?"28s · Earn a +3 skip card":"٢٨ ثانية · اربح بطاقة تخطي ٣ راوندات",1.85);
}
export function resolve(g,b,sound,voice){
 const t=g.trial,q=t.encounter;
 if(!b.alive||q.foe!==b)return;
 g.cancelThreats(b.uid);b.alive=false;b.anim="dead";b.dying=0;b.sequence=null;
 for(const p of g.projectiles)if(p.owner===b.uid)p.life=0;
 g.vfx.burst(b.pos,gold,18,4);g.vfx.ring(b.pos,gold,.22,3,.54);
 q.foe=null;
 if(t.time<q.end){
   voice?.(true,g.wave);g.vfx.relay?.("cry",[0,0]);
   if(g.personalDrop){
     g.personalDrop(b,"bonus");q.won=true;
     g.banner("✦","ربحتم بطاقة تخطي +٣","لكل بطل عتاده وجواهره",2);
   }else{
     const roll=Math.random(),rank=roll<.22?3:roll<.76?2:1;
     const item=generate(rank);
     const ok=g.account.gear(g.discipline,{type:"eclipseWin",item,tier:t.tier,expected:g.account.state.gear?.hunts||0});
     if(ok){
       q.won=true;t.found.push(item);t.count++;chime(3,sound);
       g.vfx.popup(b.pos.clone().setY(2.3),"✦ +3  ·  ♦ +"+(8+t.tier*4));
       g.banner("✦",en?"Skip card +3":"ربحت بطاقة تخطي +٣",(en?["","Rare","Epic","Unique"][rank]:quality[rank])+" · +"+(8+t.tier*4)+" ♦",2);
     }else{
       t.saved=false;g.banner("!",en?"Could not save":"تعذّر حفظ المكافأة","",2);
     }
   }
 }else{
   b.remove=true;
   g.banner("◷",en?"Bonus escaped":"هرب البوس البونص",en?"Continue the round":"أكمل الراوند",1.35);
 }
 if(g.kills>=g.killGoal)g.beginBoss();
}
export function tickPrize(g,make,sound,voice){
 const t=g.trial,q=t.encounter;
 if(q.pending&&t.time-q.start>=2.5)summon(g,make,sound,voice);
 if(q.foe){
   q.foe.corona.rotation.z=t.time*1.8;
   if(t.time>=q.end)resolve(g,q.foe,sound);
 }
 if(g.account.state.gear?.hunts&&!(q.glint>t.time)){
   q.glint=t.time+2.4;g.vfx.ring(g.active().pos,gold,.43,.95,.55);
 }
}
