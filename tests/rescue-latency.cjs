// Three actual clients. Slow the application messages, not the simulation.
// The seal, ownership, reconnect and boss gates run entirely on the LAN server.
const assert=require("node:assert/strict");
const {resolve}=require("node:path");
const play=require("./coop.cjs");

function twoWayDelay(){
  const Native=window.WebSocket;
  const qa=window.linkQA={connections:0,down:0,up:0,shortUp:Infinity,shortDown:Infinity,
    errors:[],firstSeal:[],lastTick:-1};
  window.WebSocket=class extends Native {
    set onmessage(deliver){
      if(!this.url.endsWith("/team")){super.onmessage=deliver;return}
      const link=++qa.connections;
      super.onmessage=event=>{
        const time=performance.now();
        setTimeout(()=>{
          if(this.readyState!==1)return;
          const frame=JSON.parse(event.data);
          if(frame.type==="frame"){
            qa.down++;
            qa.shortDown=Math.min(qa.shortDown,performance.now()-time);
            if(frame.tick<qa.lastTick)qa.errors.push("stale frame");
            qa.lastTick=frame.tick;
            qa.firstSeal[link]??=frame.stage.seal?.ticks;
            qa.link=link;
            qa.boss=frame.units.filter(u=>u.team==="foe" && u.alive && u.kind==="boss").map(u=>u.id);
          }
          deliver.call(this,event);
        },90);
      };
    }
    send(data){
      if(!this.url.endsWith("/team"))return super.send(data);
      const time=performance.now();
      setTimeout(()=>{
        if(this.readyState!==1)return;
        qa.up++;
        qa.shortUp=Math.min(qa.shortUp,performance.now()-time);
        super.send(data);
      },110);
    }
  };
}

async function run({room,g,all,pages,until}){
  const capture=async name=>{
    if(process.env.CAPTURES)await pages[1].screenshot({path:resolve(process.env.CAPTURES,name+".png")});
  };
  const party=g.party.players;
  const boss=()=>{
    for(let i=0;g.phase==="hunt"&&i<60;i++){g.fillMobs();g.debugSlay()}
    const alive=g.enemies.filter(e=>e.alive&&e.enemyKind==="boss");
    assert.equal(alive.length,1);
    return alive[0];
  };
  // Isolate the interruption from ordinary combat variance. Hold the NPCs,
  // never the players' clocks. A third supporter keeps the mission eligible.
  g.kill(boss(),g.active());
  await until(()=>room.stage.wave===2,"second wave");
  const stage=room.stage;
  assert.equal(stage.variant,"rescue");
  const {seal}=stage;
  for(const npc of [...g.allies,...g.enemies]){npc.stagger=90;npc.iFrame=90}
  const place=(i,x,z)=>{
    party[i].hero.pos.set(x,0,z);
    party[i].hero.vel.set(0,0,0);
  };
  const support=stage.zones[1];
  place(2,support.x-2,support.z);
  place(1,seal.x,seal.z);
  await until(()=>seal.ticks>=12,"partial seal",5000);
  const member=room.members[1], old=member.socket;
  old.terminate();
  place(1,support.x-2,support.z-2);
  const partial=seal.ticks;
  assert(partial<seal.required);
  const key=stage.seed;
  await until(()=>member.socket&&member.socket!==old,"replacement connection");
  await all(p=>p.waitForFunction(({key,partial})=>{
    const stage=JSON.parse(document.getElementById("coop-hud").dataset.stage);
    return stage.seed===key && stage.seal?.ticks===partial && __WAHAJ.wave===2 &&
      (window.__WAHAJ.partySlot!==1 || window.linkQA.link===2);
  },{key,partial},{timeout:14000}));
  const guest=await pages[1].evaluate(()=>({slot:__WAHAJ.partySlot,mode:__view.mode,
    first:linkQA.firstSeal[2],connections:linkQA.connections}));
  assert.deepEqual(guest,{slot:1,mode:"third",first:partial,connections:2});
  await capture("partial");
  assert.equal(room.stage.seal.ticks,partial);
  const before=g.earned;
  place(1,seal.x,seal.z);
  await until(()=>stage.unsealed,"remaining charge");
  assert.equal(seal.ticks,seal.required);
  assert.equal(g.earned,before);
  assert(stage.joined&&!stage.seal);
  assert.equal(room.members.length,3);
  const target=boss();
  target.stagger=90;
  target.hp=target.maxHp=10000;
  for(const ally of g.allies)ally.stagger=90;
  await all(p=>p.waitForFunction(id=>linkQA.boss.length===1 && linkQA.boss[0]===id &&
    __WAHAJ.phase==="boss" && JSON.parse(document.getElementById("coop-hud").dataset.stage).unsealed,
    target.uid));
  await capture("reunited");
  await pages[1].keyboard.down("j");
  await until(()=>party[1].input.lightHeld,"recovered attack");
  await pages[1].keyboard.up("j");
  await until(()=>!party[1].input.lightHeld,"recovered release");
  const result=await all(p=>p.evaluate(()=>window.linkQA));
  for(const qa of result){
    assert.deepEqual(qa.errors,[]);
    assert(qa.shortDown>=85&&qa.shortUp>=105&&qa.up>2&&qa.down>2);
    assert.deepEqual(qa.boss,[target.uid]);
  }
  console.log("restored charge",partial,"of",seal.required,"boss",target.uid);
  console.log("clients",JSON.stringify(result.map(({up,down,shortUp,shortDown,connections})=>({up,down,shortUp,shortDown,connections}))));
}
play(3,{server:{makeSeed:()=>13},init:twoWayDelay,run})
 .then(()=>process.exit(0),e=>{console.error(e);process.exit(1)});
