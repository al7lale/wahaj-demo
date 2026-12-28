// Two to four browser clients. Read replica diagnostics, drive normal game key handlers.
// No direct simulation access, damage overrides, debug actions or server bots.
const assert=require("node:assert/strict");
const play=require("./coop.cjs");
const {resolve}=require("node:path");
const {setTimeout:sleep}=require("node:timers/promises");

const variant=process.env.COOP_OBJECTIVE;
const scenarios={rescue:{seed:13,count:3},shelter:{seed:8,count:2}};
if(variant)assert(Object.hasOwn(scenarios,variant));
const {seed,count}=scenarios[variant]||{seed:114,count:4};
const extended=!!variant||process.env.EXTENDED_COMBAT==='1';
function playKeys(lastWave){
  const held=new Set();
  function set(code,down){
    if(held.has(code)===down)return;
    if(down)held.add(code);else held.delete(code);
    document.body.dispatchEvent(new KeyboardEvent(down?"keydown":"keyup",{bubbles:true,code,cancelable:true}));
  }
  let last=0;
  setInterval(()=>{
    const {foes,pos,hp,phase,wave,mode}=window.__WAHAJ;
    if(mode!=="playing"||!hp||wave>lastWave||phase==="celebrate"){
      for(const k of held)set(k,false);
      return;
    }
    let nearest=Infinity,dx=0,dz=0;
    for(const foe of foes){
      const x=foe.x-pos.x,z=foe.z-pos.z,d=Math.hypot(x,z);
      if(d<nearest){nearest=d;dx=x;dz=z}
    }
    const stage=JSON.parse(document.getElementById("coop-hud").dataset.stage);
    const seal=stage.seal && stage.zones[1].slots.includes(__WAHAJ.partySlot) ? stage.seal : null;
    const goal=seal||stage.shelter;
    if(goal) {
      dx=goal.x-pos.x;dz=goal.z-pos.z;
    }
    const move=goal ? Math.hypot(dx,dz)>1 : nearest>1.65;
    const x=dx-dz,y=-dx-dz;
    set("KeyD",move && x>1);
    set("KeyA",move && x< -1);
    set("KeyW",move && y>1);
    set("KeyS",move && y< -1);
    set("KeyJ",!seal && nearest<4.2);
    if(!seal && nearest<4 && performance.now()-last>800){
      last=performance.now();
      for(const k of ["KeyE","KeyQ"]){set(k,true);set(k,false)}
    }
  },130);
}
async function run({all,pages}){
  const start=Date.now();
  await all(p=>p.evaluate(playKeys,extended?2:1));
  let seen=false,split=false,reunited=false;
  let goalSeen=false;
  const capture=async(name,index=0)=>{
    if(process.env.CAPTURES)await pages[index].screenshot({path:resolve(process.env.CAPTURES,"natural-"+variant+"-"+name+".png")});
  };
  while(Date.now()-start<160000){
    const states=await all(p=>p.evaluate(()=>{
      const {phase,wave,kills,hp,mode,bossHp,recruited}=window.__WAHAJ;
      const hud=document.getElementById("coop-hud").textContent;
      const {pos}=window.__WAHAJ;
      const stage=JSON.parse(document.getElementById("coop-hud").dataset.stage);
      return {phase,wave,kills,hp,mode,bossHp,recruited,pos,stage,split:(hud.match(/[⚔✓]/g)||[]).length===4};
    }));
    const s=states[0];
    console.log(Math.round((Date.now()-start)/1000),s.phase,s.wave,"kills",s.kills,"hp",states.map(v=>v.hp),"boss",s.bossHp);
    assert(!states.some(v=>v.mode==="defeat"),"party defeated");
    if(!seen && states.every(v=>v.wave===1 && v.bossHp>0)){
      seen=true;
      if(variant)await capture("opening");
      else if(process.env.CAPTURES)await pages[0].screenshot({path:resolve(process.env.CAPTURES,"natural-boss.png")});
    }
    if(variant && !goalSeen && states.every(v=>v.wave===2 && v.stage.variant===variant &&
      (variant==="rescue" ? v.stage.seal : v.stage.shelter))){
      goalSeen=true;
      console.log("Goal",variant,JSON.stringify(s.stage));
      await capture("objective",1);
    }
    if(variant && states.every(v=>v.wave===2 && v.bossHp>0)){
      assert(seen && goalSeen);
      assert(states.every(v=>v.stage.joined && !v.stage.seal && !v.stage.shelter));
      if(variant==="rescue")assert(states.every(v=>v.stage.unsealed),"seal not activated");
      await capture("boss");
      console.log("Verified",variant,"and a single converged encounter in",states.length,"clients");
      return;
    }
    if(!variant && extended && !split && states.every(v=>v.wave===2 && v.split)){
      const distance=(a,b)=>Math.hypot(a.pos.x-b.pos.x,a.pos.z-b.pos.z);
      assert(states.every((a,i)=>states.every((b,j)=>i===j||distance(a,b)>6)));
      split=true;
      if(process.env.CAPTURES)await pages[0].screenshot({path:resolve(process.env.CAPTURES,"natural-split.png")});
    }
    if(!variant && extended && !reunited && states.every(v=>v.wave===2 && v.bossHp>0)){
      assert(split,"no split observed before the second boss");
      reunited=true;
      if(process.env.CAPTURES)await pages[0].screenshot({path:resolve(process.env.CAPTURES,"natural-rally.png")});
    }
    if(extended && states.every(v=>v.wave===3)){
      assert(seen && split && reunited);
      if(process.env.CAPTURES)await pages[0].screenshot({path:resolve(process.env.CAPTURES,"natural-third.png")});
      console.log("Key events cleared the split and the second boss. All clients entered wave three.");
      return;
    }
    if(!extended && states.every(v=>v.wave===2)){
      assert(seen);
      assert(states.every(v=>v.recruited===1));
      if(process.env.CAPTURES)await pages[0].screenshot({path:resolve(process.env.CAPTURES,"natural-next.png")});
      console.log("Shared hunt, shared boss, recruitment and second wave passed with ordinary keyboard input");
      return;
    }
    await sleep(700);
  }
  throw Error("No shared clear in 160 seconds");
}
play(count,{normalCombat:true,server:{makeSeed:()=>seed},run})
 .then(()=>process.exit(0),e=>{console.error(e);process.exit(1)});
