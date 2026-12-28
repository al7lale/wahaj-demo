import {test} from "node:test";
import assert from "node:assert/strict";
import {buildArena,shapes} from "../assets/arena.js";
import {R as Vec} from "../assets/three-runtime.js";
import {edgeColor,landscapeEvent,clearLandscapeEvent,strikes} from "../assets/hazards.js";

const realms=["gold","snow","volcano","forest","desert"];
test("every scheduled strike leaves each hero a reachable dry position",()=>{
  let scheduled=0;
  for(const shape of shapes)for(const size of [1,1.35,1.75]){
    const floor=buildArena(shape,12.35*size);
    for(const realm of realms)for(let seed=0;seed<20;seed++){
      const party=Array.from({length:4},(_,i)=>{
        const angle=seed+.2*i;
        const pos=new Vec(Math.cos(angle),0,Math.sin(angle)).multiplyScalar((seed%4)*5*size);
        floor.clamp(pos,.65);
        return {pos,radius:.55};
      });
      const areas=strikes(realm,floor,party,seed,3);
      if(floor.motion){assert.equal(areas.length,0);continue}
      if(!areas.length)continue;
      scheduled++;
      for(const area of areas){
        assert(floor.contains(area.pos,.4));
        assert(area.delay>=1.8 && area.delay<=3.5);
      }
      assert.deepEqual(areas,strikes(realm,floor,party,seed,3));
      for(const hero of party){
        // Independently sample each straight route at 125 mm intervals.
        let safe=false;
        for(let i=0;i<32&&!safe;i++){
          const dir=new Vec(Math.cos(i*Math.PI/16),0,Math.sin(i*Math.PI/16));
          for(let j=0;j<=24;j++){
            const p=hero.pos.clone().addScaledVector(dir,j/8);
            if(!floor.contains(p,hero.radius))break;
            if(areas.every(a=>a.pos.distanceTo(p)>a.radius+.32)){safe=true;break}
          }
        }
        assert(safe,shape+" "+realm+" "+seed);
      }
    }
  }
  console.log("reachable events",scheduled);
  assert(scheduled>3600);
});
test("suppress conflicting events, preserve rare rolls and cancel warnings at convergence",()=>{
  const hero={pos:new Vec(),alive:true,radius:.5};
  const g={layout:buildArena("circle",12.35),telegraphs:[],stageSeed:7,wave:3,phase:"hunt",
    pilot:()=>hero,threat:n=>n,pushCircle(source,pos,radius,delay,damage){
      this.telegraphs.push({owner:source.uid,pos,radius,delay,damage});
    },cancelThreats(uid){this.telegraphs=this.telegraphs.filter(t=>t.owner!==uid)}};
  const colors=new Set();
  for(const realm of realms){
    g.realm=realm;
    assert(landscapeEvent(g));
    assert(g.telegraphs.length>0 && g.telegraphs.length<=3);
    assert.equal(landscapeEvent(g),"");
    colors.add(edgeColor(g.telegraphs[0].owner));
    clearLandscapeEvent(g);
    assert.equal(g.telegraphs.length,0);
    for(const subset of [{challenge:{kind:"storm"}},{phase:"boss"},{authoritative:true},{training:true}]){
      assert.equal(landscapeEvent({...g,...subset}),"");
    }
    assert(landscapeEvent({...g,authoritative:true,allowLandEvent:true,party:{players:[{hero}]}}));
    clearLandscapeEvent(g);
  }
  assert.equal(colors.size,5);
  for(const realm of ["abyss","sky","mirage"])assert.equal(landscapeEvent({...g,realm}),null);
  assert.equal(edgeColor(123),"#ff5a32");
});

import {dangerLevel} from "../assets/danger.js";
import {Wx} from "../assets/game.js";
test("local and network cues agree with the circle and line damage volumes",()=>{
  const hero={alive:true,radius:.45,pos:new Vec()};
  let damaged=false;
  const game=Object.create(Wx.prototype);
  Object.assign(game,{phase:"boss",friendlies:()=>[hero],hurtFriend(){damaged=true},
    vfx:{shockwave(){},slash(){}}});
  for(const kind of ["circle","line"]){
    const attack={kind,t:1,dur:2,pos:new Vec(),dir:new Vec(0,0,1),radius:1.5,length:4,width:1,dmg:8};
    game.telegraphs=[attack];
    const packet=[[10,kind,[0,0],[0,1],1.5,4,1,.5]];
    for(let i=-20;i<=20;i++)for(let j=-15;j<=40;j++){
      hero.pos.set(i/6,0,j/6);
      damaged=false;attack.hit=false;game.party=null;
      const local=dangerLevel(game,hero);
      game.resolveSnap(attack);
      assert.equal(damaged,local>=0);
      game.party={incoming:packet};
      assert.equal(dangerLevel(game,hero),local);
    }
  }
  game.party={incoming:[[1,"ring",[0,0],[0,1],7.5,0,0,.5]]};
  hero.pos.set(4.6,0,0);
  assert(dangerLevel(game,hero)>.9);
  hero.pos.set(2,0,0);
  assert.equal(dangerLevel(game,hero),-1);
  hero.alive=false;
  hero.pos.set(4.6,0,0);
  assert.equal(dangerLevel(game,hero),-1);
});
