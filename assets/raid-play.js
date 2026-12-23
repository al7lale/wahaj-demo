import {R as V,ne as Mesh,De as Basic,Dt as Box} from "./three-runtime.js";
import {startTrial} from "./trials.js";
import {colors,quality,slots} from "./gear.js";
import {shape,attach} from "./regalia.js";
import {chime} from "./loot.js";
import {tierOf} from "./rounds.js";
import {readKit,packKit} from "./raid.js";
import {decorate} from "./sanctums.js";
import {en} from "./locale.js";

const beam=new Box(.065,2.15,.065);
const light=colors.map(color=>new Basic({color,toneMapped:false}));
const slotNames=["Head","Armor","Gloves","Boots"];
const rarity=["Common","Rare","Epic","Unique","Legendary"];

// Only the server advances the simulation. This view handles private receipts
// and makes the four equipped meshes visible to teammates.
export function raidView(g,api,msg,send){
 const t=g.trial=startTrial("power"+msg.start);
 const glints=[];
 let wave=0,lastKit="",stones="",waiting=false,acked=0,notified=false;
 t.encounter={end:0};
 function clear(){
   for(const x of glints)x.removeFromParent();
   glints.length=0;
 }
 function award(d){
   if(d.run!==msg.run)return;
   const seq=g.account.state.gear?.deliveries?.[d.run]||0;
   if(d.seq>seq&&!g.account.gear(g.discipline,{...d,type:"delivery"})){
     t.saved=false;return;
   }
   t.saved=true;acked=Math.max(acked,d.seq);
   if(d.seq<=seq)return;
   if(d.kind==="clear")return;
   const item=d.item;
   t.found.push({...item,key:d.kind==="hunter"||d.kind==="boss"});
   if(d.kind==="bonus")t.encounter.won=true;
   const m=light[item.rank],pillar=new Mesh(beam,m),piece=new Mesh(shape(item),m);
   pillar.position.set(d.pos[0],1.1,d.pos[1]);pillar.userData.life=.95;
   piece.scale.setScalar([.52,.8,1.7,1.55][item.slot]);piece.position.y=-.53;
   pillar.add(piece);g.scene.add(pillar);glints.push(pillar);
   chime(item.rank,api.lootSound);
   g.vfx.popup(pillar.position.clone().setY(1.7),"+ "+(en?slotNames:slots)[item.slot]+" · "+(en?rarity:quality)[item.rank]);
 }
 return {
   get waiting(){return waiting},
   receive(frame){
     const data=frame.power;
     if(wave!==frame.wave){
       clear();wave=frame.wave;t.found=[];t.tier=tierOf(wave);t.encounter={};t.saved=true;
       decorate(g,(wave-1)%4);
     }
     t.encounter.end=data.left;
     const layout=JSON.stringify(data.stones);
     if(layout!==stones){
       stones=layout;g.clearStones();
       for(const [x,z] of data.stones)g.placeStone(new V(x,0,z));
     }
     const kitKey=JSON.stringify(data.kits);
     if(kitKey!==lastKit){
       lastKit=kitKey;
       data.kits.forEach((kit,i)=>attach(g.party.players[i].hero,readKit(kit).parts));
     }
     if(frame.deliveries.length){
       for(const d of frame.deliveries)award(d);
       send({type:"receipt",run:msg.run,seq:acked});
     }
     if(data.waiting){
       if(!waiting)g.paused=false;
       const total=frame.connected.filter(Boolean).length;
       const count=data.ready.filter((v,i)=>v&&frame.connected[i]).length;
       const label=t.saved===false?(en?"Save failed · retrying":"تعذّر الحفظ · نعيد المحاولة"):
         (en?"Ready ":"الجاهزية ")+(en?count+" / "+total:count+" من "+total);
       g.raidSummary(()=>send({type:"advance",wave,kit:packKit(g)}),label,data.ready[msg.slot]);
     }else if(waiting)g.raidSummary(null);
     waiting=data.waiting;
     if(data.left>0&&!notified){api.sound("bolt");notified=true}
     if(!data.left)notified=false;
   },
   render(dt){
     for(let i=glints.length-1;i>=0;i--){
       const x=glints[i];x.rotation.y+=dt*4;
       x.userData.life-=dt;
       if(x.userData.life<.48){
         x.position.lerp(g.active().pos,1-Math.exp(-dt*10));
         x.position.y=1;x.scale.setScalar(Math.max(.01,x.userData.life*2));
       }
       if(x.userData.life<=0){x.removeFromParent();glints.splice(i,1)}
     }
   },
   close(){clear();g.raidSummary(null)}
 };
}
