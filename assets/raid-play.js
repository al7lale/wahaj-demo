import {R as V} from "./three-runtime.js";
import {startTrial} from "./trials.js";
import {attach} from "./regalia.js";
import {tierOf} from "./rounds.js";
import {readKit,packKit} from "./raid.js";
import {decorate} from "./sanctums.js";
import {en} from "./locale.js";

// Only the room server advances combat and issues numbered receipts.
export function raidView(g,api,msg,send){
 const t=g.trial=startTrial("power"+msg.start);
 let wave=0,lastKit="",stones="",waiting=false,acked=0,notified=false;
 t.encounter={end:0};
 function award(d){
   if(d.run!==msg.run)return;
   const seq=g.account.state.gear?.deliveries?.[d.run]||0;
   if(d.seq>seq&&!g.account.gear(g.discipline,{...d,type:"delivery"})){
     t.saved=false;return;
   }
   t.saved=true;acked=Math.max(acked,d.seq);
   if(d.seq<=seq)return;
   if(d.kind==="bonus")t.encounter.won=true;
   if(d.kind==="boss"||d.kind==="hunter")t.found.push({kind:d.kind,key:true});
 }
 return {
   get waiting(){return waiting},
   receive(frame){
     const data=frame.power;
     if(wave!==frame.wave){
       t.mod=data.mod;wave=frame.wave;t.found=[];t.tier=tierOf(wave);t.encounter={};t.saved=true;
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
   close(){g.raidSummary(null)}
 };
}
