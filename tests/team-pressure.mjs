// Reproducible headless check: compare identical parties, gear, inputs and seeds.
import {run,saved} from "./harness.mjs";
import {partyAPI} from "../assets/game.js";
import {Party} from "../assets/party.js";
import server from "../coop-server.cjs";
const roster=["warrior","ninja","mage","heavy"];
const random=Math.random;
for(const bots of [false,true])for(const count of [2,4])for(const wave of [1,6]){
 let total=0,dry=0,duration=0,clears=0,down=0;
 const samples=6;
 for(let n=1;n<=samples;n++){
  const seed=n*32413;
  let value=seed;
  Math.random=()=>((value=Math.imul(value,1664525)+1013904223>>>0)/4294967296);
  saved.clear();
  const jobs=roster.slice(0,count);
  const room={power:true,seed,members:jobs.map(job=>({job,nick:job,start:1,kit:[null,null,null,null,null],
   socket:{readyState:1,bufferedAmount:0,send(){}}}))};
  if(!bots)await server.start(room);
  const g=bots?run():room.game;
  if(bots)new Party(g,partyAPI(g),jobs,0,true,false,[],"power1");
  g.clearCombat();g.wave=wave;g.phase="hunt";g.kills=0;g.killGoal=g.goalFor(wave);
  g.boxRandom=()=>1;g.applyRound(wave);g.trial.encounter.pending=false;g.fillMobs();
  const players=g.party.players;
  let hits=0;
  for(const {controller:c} of players){
    const hurt=c.tryDamagePlayer.bind(c);
    c.tryDamagePlayer=(...args)=>{
      const h=c.active(),before=h.hp;
      hurt(...args);
      hits+=Math.max(0,before-h.hp);
      if(before>0&&!h.alive)down++;
    };
  }
  let f=0;
  for(;f<600&&g.mode==="playing"&&g.phase==="hunt"&&!g.reading;f++){
    const input={lightHeld:true,x:0,y:0,ult:-1};
    if(bots){
      g.hitStop=Math.max(0,g.hitStop-1/30);
      g.update(g.hitStop?0:g.timeScale/30,1/30,input);
    }else{
      for(const p of players)g.party.input(p.index,input);
      server.update(room);
    }
  }
  if(!hits)dry++;
  if(g.kills>=g.killGoal||g.reading||g.phase!=="hunt")clears++;
  total+=hits;duration+=f/30;
  g.party.close();
 }
 console.log(JSON.stringify({bots,count,wave,avgTeamDamage:+(total/samples).toFixed(1),dry,clears,down,seconds:+(duration/samples).toFixed(1)}));
}
Math.random=random;
