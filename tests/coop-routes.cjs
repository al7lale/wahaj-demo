const assert=require("node:assert/strict");
const play=require("./coop.cjs");
const {resolve}=require("node:path");

async function check(variant,seed){
 await play(2,{server:{makeSeed:()=>seed},async run({g,room,until,pages,all}){
   const snap=async(name,i=0)=>{
     if(process.env.CAPTURES)await pages[i].screenshot({path:resolve(process.env.CAPTURES,variant+"-"+name+".png")});
   };
   const boss=()=>{
     for(let n=0;g.phase==="hunt"&&n<60;n++){g.fillMobs();g.debugSlay()}
     const bosses=g.enemies.filter(e=>e.alive&&e.enemyKind==="boss");
     assert.equal(bosses.length,1);
     return bosses[0];
   };
   g.kill(boss(),g.active());
   await until(()=>room.stage.wave===2,"second stage");
   const stage=room.stage;
   assert.equal(stage.variant,variant);
   // Leave time for screenshots. Isolate the alternate routes from combat clears.
   stage.remaining=95;
   for(const npc of [...g.allies,...g.enemies])npc.iFrame=npc.stagger=120;
   // iFrame protects heroes only. The held attack on a crystal must not fell a monster that stands beside it.
   for(const foe of g.enemies)foe.hp=foe.maxHp=1e6;
   const alive=()=>g.enemies.filter(e=>e.alive&&e.team==="foe").length;
   const count=alive(),earned=g.earned;
   const goals=stage.zones.slice();
   assert(goals.every(z=>z.goal?.count===0 && z.left>0));
   const waitGoal=(page,slot,progress)=>page.waitForFunction(({slot,progress})=>{
     const el=document.getElementById("coop-hud");
     const z=JSON.parse(el.dataset.stage).zones[slot];
     return __WAHAJ.wave===2 && (progress===2 ? z?.open : z?.goal?.count===progress);
   },{slot,progress});
   await all(p=>waitGoal(p,0,0));
   await snap("arrival");
   const place=(i,pos)=>{
     const h=g.party.players[i].hero;
     h.pos.set(pos.x,0,pos.z);h.vel.set(0,0,0);
   };
   for(const [i,z] of goals.entries()){
     assert(!z.open);
     place(i,z.goal);
     if(variant==="islands"){
       await pages[i].keyboard.down("j");
     }
     await until(()=>z.open||z.goal?.count===1,"first target");
     if(variant==="paths"){
       await all(p=>waitGoal(p,i,1));
       if(i===0)await snap("half");
       place(i,z.goal);
     }
     await until(()=>z.open,"open via shortcut");
     if(variant==="islands")await pages[i].keyboard.up("j");
     assert.equal(z.completed,variant==="islands"?"crystal":"path");
     if(!i){
       await all(p=>waitGoal(p,i,2));
       assert(!goals[1].open);
       await snap("help");
     }
   }
   assert.equal(g.earned,earned);
   assert.equal(alive(),count);
   assert(stage.joined && !stage.zones.length);
   const b=boss();b.stagger=90;
   await all(p=>p.waitForFunction(()=>__WAHAJ.phase==="boss"&&
     JSON.parse(document.getElementById("coop-hud").dataset.stage).zones.length===0));
   await snap("boss");
   console.log(variant,"both shortcuts, remaining enemies",count,"one boss",b.uid);
 }});
}
(async()=>{for(const [v,s] of [["islands",4],["paths",33]])if(!process.env.ROUTE||process.env.ROUTE===v)await check(v,s)})()
 .then(()=>process.exit(0),e=>{console.error(e);process.exit(1)});
