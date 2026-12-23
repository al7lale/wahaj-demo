// Server simulation owns the arena, rolls, reward sequence and round barrier.
// No host browser storage is used. Only a recipient receives their drops.
const {randomBytes}=require("node:crypto");
const {generate,roll,drops}=require("./assets/gear.js");
const {profile}=require("./assets/progression.js");
const {applyGear}=require("./assets/regalia.js");
const {readKit,checkpoint}=require("./assets/raid.js");
const {controls}=require("./assets/party.js");

function prepare(room,g){
 let save;
 g.account=profile({getItem:()=>save,setItem:(_,v)=>{save=v}});
 for(const m of room.members){
   m.run=randomBytes(12).toString("hex");m.due=[];m.serial=0;m.drops=0;
   m.kit??=[null,null,null,null];
 }
 const put=(m,kind,item,pos)=>{
   m.due.push({run:m.run,seq:++m.serial,wave:g.wave,tier:g.trial.tier,kind,item,pos});
 };
 g.personalDrop=(enemy,kind)=>{
   const pos=[enemy.pos.x,enemy.pos.z],tier=g.trial.tier;
   for(const m of room.members){
     if(m.token===null)continue;
     const guaranteed=g.kills+1>=g.killGoal&&!m.drops;
     if(kind==="drop"&&!guaranteed&&Math.random()>.26)continue;
     const count=g.trial.mod==="double"&&kind!=="bonus"?2:1;
     for(let i=0;i<count;i++){
       const rank=kind==="bonus"?1+roll([24,54,22]):kind==="hunter"?2+roll([65,35]):roll(drops[tier]);
       put(m,i?"drop":kind,generate(rank),pos);
       if(kind!=="bonus")m.drops++;
     }
   }
 };
 g.roundSummary=advance=>{
   room.advance=advance;
   for(const m of room.members)if(m.token!==null){
     put(m,"clear");m.next=false;
   }
 };
 return "power"+Math.min(...room.members.map(m=>checkpoint(m.start)));
}
function equip(room){
 const g=room.game;
 for(const p of g.party.players){
   const h=p.hero,m=room.members[p.index];
   applyGear(g,h,readKit(m.kit));
   h.hp=h.maxHp;
 }
}
function command(room,m,msg){
 if(msg.type==="receipt"){
   if(m.run===msg.run&&Number.isSafeInteger(msg.seq)&&msg.seq<=m.serial)
     while(m.due.length&&m.due[0].seq<=msg.seq)m.due.shift();
 }else if(msg.type==="advance"&&room.advance&&!m.due.length&&
   !m.next&&msg.wave===room.game.wave&&readKit(msg.kit)){
   m.newKit=msg.kit;m.next=true;
 }
}
function step(room){
 const g=room.game;
 if(room.advance){
   const active=room.members.filter(m=>m.socket);
   if(active.length&&active.every(m=>m.next)){
     const resume=room.advance;
     room.advance=null;
     for(const m of room.members){
       if(m.newKit)m.kit=m.newKit;
       m.newKit=null;m.next=false;m.drops=0;
     }
     equip(room);resume();
     for(const p of g.party.players){
       p.input=controls({});p.controller.buf=null;p.controller.chainT=0;
       p.hero.pos.set([0,1.9,-1.9,0][p.index],0,p.index===3?2.15:0);
     }
   }
 }
}
function enrich(room,frame){
 const g=room.game,q=g.trial.encounter;
 frame.power={waiting:!!room.advance,ready:room.members.map(m=>!!m.next),
   left:q.foe?Math.max(0,q.end-g.trial.time):0,won:!!q.won,
   kits:room.members.map(m=>m.kit),
   stones:(g.stones||[]).map(p=>[p.x,p.z])};
}
module.exports={prepare,equip,command,step,enrich};
