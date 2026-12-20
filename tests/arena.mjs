import { test } from "node:test";
import assert from "node:assert/strict";
import { buildArena, setStage, stagePlan, shapes, objectives, tickStage } from "../assets/arena.js";
import { R as Vec } from "../assets/three-runtime.js";

test("seeded bags stay deterministic without adjacent repetitions",()=>{
  for (let seed=0;seed<128;seed++) {
    let last = stagePlan(1,seed);
    for (let wave=2;wave<=512;wave++) {
      const plan=stagePlan(wave,seed);
      assert.deepEqual(plan,stagePlan(wave,seed));
      assert.notEqual(plan.shape,last.shape);
      assert.notEqual(plan.objective,last.objective);
      last=plan;
    }
  }
  assert.equal(buildArena("missing").shape,"circle");
});

for (const shape of shapes) {
  test(shape+" boundary, pickup and boss-size path validation",()=>{
    for (const size of [1,1.35,1.75]) {
      const floor=buildArena(shape,12.35*size);
      assert.equal(floor.shape,shape);
      assert(floor.contains({x:0,z:0},1.4));
      for (const h of [.42,.78,1.35]) {
        for(let n=1;n<=120;n++){
          const start={x:32*Math.cos(n*2.4),z:31*Math.sin(n*2.4)};
          const end={x:25*Math.sin(n),z:24*Math.cos(n)};
          floor.clamp(start,h);
          floor.clamp(end,.44);
          assert(floor.contains(start,h));
          assert(floor.contains(end,.44));
          for(let step=0;step<700 && Math.hypot(end.x-start.x,end.z-start.z)>1.5;step++){
            const waypoint=floor.waypoint(start,end,h) || end;
            const dx=waypoint.x-start.x,dz=waypoint.z-start.z;
            const rate=Math.min(1,.13/Math.hypot(dx,dz));
            start.x+=rate*dx;
            start.z+=rate*dz;
            floor.clamp(start,h);
            assert(floor.contains(start,h));
          }
          assert(Math.hypot(end.x-start.x,end.z-start.z)<=1.5, JSON.stringify({shape,start,end,h}));
        }
      }
    }
  });
  test(shape+" solo objective shortcuts open a single boss encounter",()=>{
    for (const objective of objectives) {
      let bosses=0, hazards=0;
      const hero={pos:new Vec(),alive:true,hp:20};
      const game={wave:3,phase:"hunt",mode:"playing",arenaRadius:()=>12.35,pilot:()=>hero,
        drops:[],potions:[],clampAll(){},vfx:{burst(){},ring(){}},threat:()=>0,pushCircle(){hazards++;},
        enemies:[],spawnEnemy(kind,x,z){
          const unit={pos:new Vec(x,0,z),alive:true,hp:10,maxHp:10,scale:1};
          this.enemies.push(unit);
          return unit;
        },
        collectPotion(){},beginBoss(){bosses++;this.phase="boss";}};
      setStage(game,{shape,objective});
      if (objective==="hunt") {assert(!game.challenge);continue;}
      assert.equal(game.challenge?.kind,objective);
      if (objective==="elites") {
        for (let i=0;i<3;i++) game.spawnEnemy("brute",0,0);
        tickStage(game,1/30);
        assert.deepEqual(game.enemies.map(t=>t.hp),[14,14,10]);
        game.enemies.forEach(t=>t.alive=false);
      }
      if (objective==="escort") {
        const wisp=game.challenge.targets[0];
        for(let f=0;f<1200 && game.challenge;f++) {
          hero.pos.copy(wisp.pos);
          tickStage(game,1/30);
          assert(game.layout.contains(wisp.pos,.65));
        }
        assert.equal(bosses,1);
        continue;
      }
      for (const target of game.challenge.targets) {
        assert(game.layout.contains(target.pos,1.4));
        hero.pos.copy(target.pos);
        for(let f=0;f<225;f++) {
          if (f%15===0) hero.swing={hit:true};
          tickStage(game,1/30);
        }
      }
      for(let f=0;f<1000;f++) tickStage(game,1/30);
      assert.equal(bosses,1);
      if (objective==="storm") assert(hazards>1);
      if (objective==="portals") assert(game.enemies.length>0);
    }
  });
}
