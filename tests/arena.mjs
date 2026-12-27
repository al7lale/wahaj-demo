import { test } from "node:test";
import assert from "node:assert/strict";
import { buildArena, setStage, stagePlan, shapes, objectives, tickStage, challengeLabel } from "../assets/arena.js";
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
    for (const objective of [...objectives,...(shape==="labyrinth"?["route"]:shape==="collapsing"?["escape"]:[])]) {
      let bosses=0, hazards=0;
      const hero={pos:new Vec(),alive:true,hp:20,radius:.42};
      const game={wave:3,phase:"hunt",mode:"playing",arenaRadius:()=>12.35,pilot:()=>hero,
        active:()=>hero,allies:[],
        drops:[],potions:[],clampAll(){},vfx:{burst(){},ring(){}},threat:()=>0,pushCircle(){hazards++;},
        enemies:[],spawnEnemy(kind,x,z){
          const unit={pos:new Vec(x,0,z),alive:true,hp:10,maxHp:10,scale:1,radius:.42};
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

// Run the real combat loop on each layout with actual GLB rigs. Exercises
// the path steering hooks as well as journey restore and boss recruitment.
test("integrated solo journey, original hunt fallback and boss navigation", async () => {
  const { readFile } = await import("node:fs/promises");
  const { Wx, ox } = await import("../assets/game.js");
  const { w_: GLTFLoader, M0: Scene, Qe: Group } = await import("../assets/three-runtime.js");
  const save = new Map();
  globalThis.localStorage = {getItem:key=>save.get(key), setItem:(key,value)=>save.set(key,value)};
  globalThis.self = globalThis;
  globalThis.createImageBitmap = async () => ({width:1,height:1});
  const models = await ox(async file => {
    const b = await readFile(new URL("../models/"+file,import.meta.url));
    return new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),"");
  });
  const effect = { dispose(){},update(){},set(){} };
  const fx = new Proxy({makeOrb:()=>new Group()},{get:(obj,name)=>obj[name]??(()=>effect)});
  const game = new Wx(new Scene(),fx,models);
  const tick = () => game.update(1/30,1/30,{x:.1,y:0,ult:-1});
  game.startRun();
  game.stageSeed = 72;
  for (let i=0;i<shapes.length;i++) {
    if (game.offerId) game.chooseUlt(0);
    setStage(game,{shape:shapes[i],objective:objectives[i] || "hunt"});
    game.active().iFrame=100;
    for (let f=0;f<45;f++) tick();
    for (let n=0;n<=game.killGoal && game.phase==="hunt";n++) {
      game.fillMobs();
      game.debugSlay();
    }
    assert.equal(game.phase,"boss");
    for (let f=0;f<48;f++) tick();
    assert.equal(game.enemies.filter(e=>e.enemyKind==="boss"&&e.alive).length,1);
    for (const unit of [...game.friendlies(), ...game.enemies.filter(e=>e.alive)]) {
      assert(game.layout.contains(unit.pos),shapes[i]+" "+unit.name);
    }
    // The dunes boss can legitimately dodge damage underground for up to 0.76s.
    // Wait for that telegraphed attack to finish; a stuck boss must still fail.
    const boss=game.enemies.find(e=>e.enemyKind==="boss"&&e.alive);
    for(let f=0;f<30&&boss.buried;f++)tick();
    assert.ok(!boss.buried,"boss must resurface");
    game.debugSlay();
    // The mirror master parries every fourth quick light hit, and allies' hits count. One parry clears the
    // count, so the very next hit must land.
    if(boss.master===1&&game.phase==="boss")game.debugSlay();
    assert.equal(game.phase,"celebrate");
    game.advanceRound();
  }
  const seed=game.stageSeed, shape=game.layout.shape;
  assert(game.resumeRun());
  assert.equal(game.stageSeed,seed);
  assert.equal(game.layout.shape,shape);

  for(const [shape,objective,total] of [["bridge","rooms",1],["islands","rescue",1],["square","duel",2],["octagon","rush",3]]) {
    if (game.offerId) game.chooseUlt(0);
    game.clearCombat();
    const wave=game.wave;
    const hero=game.active();
    hero.iFrame=100;
    setStage(game,{shape,objective});
    if (game.challenge) {
      const targets=game.challenge.targets;
      hero.hp=1;
      for (const t of targets) {
        assert(game.layout.contains(t.pos,1.4));
        hero.pos.copy(t.pos);
        if (objective==="rooms") {
          tickStage(game,1/30);
          assert.equal(t.guards.length,2);
          for(const u of t.guards) {
            assert(game.layout.contains(u.pos,u.radius));
            game.kill(u,hero);
          }
        } else {
          hero.swing={hit:true};
          tickStage(game,1/30);
          tickStage(game,1/30);
          assert.equal(t.progress,.5,"one strike should count only once");
          hero.swing={hit:true};
        }
        tickStage(game,1/30);
        hero.swing=null;
      }
      if (objective==="rescue") assert(hero.hp>1);
    } else {
      assert(game.gauntlet);
      if (objective==="rush") game.fillMobs();
      else game.beginBoss();
    }
    const kits=new Set();
    for(let i=0;i<total;i++) {
      assert.equal(game.wave,wave);
      assert.equal(game.phase,"boss");
      const live=game.enemies.filter(u=>u.alive&&u.enemyKind==="boss");
      assert.equal(live.length,1);
      kits.add(live[0].kit);
      if(total>1) assert(challengeLabel(game).endsWith((i+1)+"/"+total));
      game.kill(live[0],hero);
      assert.equal(game.phase,"celebrate");
      assert(game.allies.includes(live[0]));
      game.advanceRound();
    }
    assert.equal(kits.size,total);
    assert.equal(game.wave,wave+1);
  }
});

test("dynamic stages warn, retain clearance, freeze before the boss and agree with rendered transforms", async()=>{
  const { arenaView }=await import("../assets/arena.js");
  const { ne:Mesh, M0:Scene }=await import("../assets/three-runtime.js");
  const scene=new Scene();
  const meshes=Array.from({length:4},()=>new Mesh());
  const floor=meshes[0];
  floor.rotation.x=-Math.PI/2;
  scene.add(...meshes);
  const draw=arenaView(...meshes);
  for (const shape of ["rotating","collapsing"]) for (const hz of [20,60,120]) {
    const spawn=(x,z)=>({pos:new Vec(x,0,z),radius:.72});
    const hero=spawn(7,3);
    const game={mode:"playing",phase:"hunt",wave:3,scene,
      active:()=>hero,pilot:()=>hero,arenaRadius:()=>12.35,
      enemies:[spawn(-9,1)],allies:[spawn(1,-9)],potions:[spawn(9,0)],drops:[spawn(0,9)],
      clampAll(){}};
    setStage(game,{shape,objective:"hunt"});
    const {layout}=game;
    const items=[hero,...game.enemies,...game.allies,...game.potions,...game.drops];
    for (let f=0;f<20*hz;f++) {
      tickStage(game,1/hz);
      draw(game);
      if (f<2*hz) {
        assert(layout.motion.warning>0);
        assert.equal(layout.motion.scale,1);
        assert.equal(layout.motion.angle,0);
      }
      for (const item of items) assert(layout.contains(item.pos,.5));
    }
    if (shape==="rotating") assert(Math.abs(layout.motion.angle-Math.PI/6)<1e-6);
    else assert(Math.abs(layout.motion.scale-.76)<1e-6);
    floor.updateMatrixWorld(true);
    const p=floor.geometry.getAttribute("position");
    for (let i=0;i<p.count;i++) {
      const world=new Vec().fromBufferAttribute(p,i).applyMatrix4(floor.matrixWorld);
      assert(layout.contains(world,-1e-4));
      if (world.length()>1) assert(!layout.contains(world,.01));
    }
    game.phase="boss";
    const before={...layout.motion};
    tickStage(game,3);
    assert.deepEqual(layout.motion,before);
  }
  for(let wave=1;wave<200;wave++) {
    assert(!["rotating","collapsing"].includes(stagePlan(wave,421,true).shape));
    assert.equal(stagePlan(wave,421,true).objective,"hunt");
  }
});

test("terraces have walkable ramps and conforming warnings with isolated cleanup", async()=>{
  const {arenaView,groundWarning,groundHeight}=await import("../assets/arena.js");
  const {ne:Mesh,M0:Scene,ls:Circle,Dt:Box,_n:Ring}=await import("../assets/three-runtime.js");
  const scene=new Scene(), meshes=Array.from({length:4},()=>new Mesh());
  const floor=meshes[0];
  floor.rotation.x=-Math.PI/2;
  scene.add(...meshes);
  const draw=arenaView(...meshes);
  for (const scale of [1,1.35,1.75]) {
    const game={mode:"playing",phase:"hunt",wave:5,scene,
      arenaRadius:()=>12.35*scale,enemies:[],allies:[],potions:[],drops:[],clampAll(){}};
    setStage(game,{shape:"terraces",objective:"hunt"});
    assert.equal(groundHeight(scene,0),0);
    assert.equal(groundHeight(scene,-7*scale),.7);
    assert.equal(groundHeight(scene,7*scale),1.1);
    for(let x=-9*scale;x<=9*scale;x+=.01)
      assert(Math.abs(groundHeight(scene,x)-groundHeight(scene,x+.01))<.0034);
    draw(game);
    const p=floor.geometry.getAttribute("position");
    for(let i=0;i<p.count;i++) assert(Math.abs(p.getZ(i)-groundHeight(scene,p.getX(i)*scale))<1e-5);
    for(const geo of [new Circle(1,40),new Ring(.86,1,40),new Box(1,.05,9).translate(0,0,4.5)]) {
      const mesh=new Mesh(geo);
      scene.add(mesh);
      if (geo.parameters.depth) mesh.rotation.y=1.1;
      else { mesh.rotation.x=-Math.PI/2;mesh.scale.setScalar(4); }
      mesh.position.set(3.4,.08,0);
      groundWarning(scene,mesh);
      let disposed=false;
      mesh.geometry.addEventListener("dispose",()=>disposed=true);
      draw(game);
      mesh.updateMatrixWorld(true);
      assert.notEqual(mesh.geometry,geo);
      const vertices=mesh.geometry.getAttribute("position");
      for (let i=0;i<vertices.count;i++) {
        const pos=new Vec().fromBufferAttribute(vertices,i).applyMatrix4(mesh.matrixWorld);
        const clearance=pos.y-groundHeight(scene,pos.x);
        assert(clearance>.05 && clearance<.11);
      }
      scene.remove(mesh);
      assert(disposed);
      assert.equal(mesh.geometry,geo);
    }
    setStage(game,{shape:"circle",objective:"hunt"});
    assert.equal(groundHeight(scene,9),0);
    draw(game);
  }
});

const realmTrials={sky:"wind",castle:"souls",ocean:"current",cavern:"resonance",cosmic:"eclipse"};
function lateRun(realm,shape="circle",size=1) {
  const stageSeed=0x57ab;
  let wave=6;
  while (wave<21 && stagePlan(wave,stageSeed).shape!==shape) wave++;
  assert(wave<21);
  const hero={alive:true,radius:.44,pos:new Vec()};
  const game={
    realm,wave,stageSeed,mode:"playing",phase:"hunt",telegraphs:[],calls:0,warnings:0,
    active:()=>hero,pilot:()=>hero,arenaRadius:()=>size*12.35,threat:v=>v,clampAll(){},
    enemies:[],allies:[],drops:[],potions:[],vfx:{ring(){},burst(){}},
    pushCircle({uid},pos,radius,dur,damage) {
      assert.equal(this.telegraphs.length,0);
      assert.equal(this.phase,"hunt");
      assert(this.layout.contains(pos));
      assert(radius<2 && dur>=2 && damage===7);
      this.warnings++;
      this.telegraphs.push({pos:pos.clone(),owner:uid,dur});
    },
    cancelThreats(uid){this.telegraphs=this.telegraphs.filter(t=>t.owner!==uid);},
    beginBoss(){this.calls++;this.phase="boss";},
  };
  setStage(game);
  assert.equal(game.layout.shape,shape);
  assert.equal(game.challenge?.kind,realmTrials[realm]);
  return game;
}
function advanceTrial(game,dt) {
  game.telegraphs=game.telegraphs.filter(t=>(t.dur-=dt)>0);
  tickStage(game,dt);
}

for (const realm of Object.keys(realmTrials)) {
  test(realm+" objective, warning and single boss handoff across every shape and size",()=>{
    for (const shape of shapes) for (const size of [1,1.35,1.75]) {
      const game=lateRun(realm,shape,size), hero=game.active();
      for (let f=0;f<720 && game.challenge;f++) {
        const c=game.challenge;
        for(const target of c.targets) assert(game.layout.contains(target.pos,.62));
        assert(challengeLabel(game).length>0);
        if (realm==="cosmic" && c.detonateAt) hero.pos.set(3.4,0,0);
        else if (realm==="cavern") {
          hero.pos.copy(c.targets.find(t=>t.progress<1).pos);
          if (f%15===0) hero.swing={hit:true};
        } else hero.pos.copy(c.targets[c.index].pos);
        advanceTrial(game,1/30);
      }
      assert.equal(game.calls,1,shape+" "+size);
      assert.equal(game.challenge,null);
      assert(game.warnings>0);
      assert.equal(game.telegraphs.length,0);
      advanceTrial(game,5);
      assert.equal(game.calls,1);
    }
  });
}

test("trials respect fallback hunts, telegraph priority, room isolation and the wave threshold",()=>{
  for (const realm of Object.keys(realmTrials)) {
    for (const skip of [{party:{}},{authoritative:true},{training:true},{wave:5}]) {
      const game=Object.assign(lateRun(realm),skip);
      setStage(game);
      assert(!game.challenge?.trial);
    }
    const game=lateRun(realm);
    game.phase="boss";
    tickStage(game,1);
    assert.equal(game.calls,0);
    assert(!game.challenge);
  }
  const game=lateRun("cosmic");
  game.eventT=1;
  advanceTrial(game,.1);
  assert.equal(game.warnings,0);
  game.eventT=0;
  game.telegraphs.push({pos:new Vec(),dur:1,owner:"foe"});
  advanceTrial(game,.1);
  assert.equal(game.warnings,0);
  for(let i=0;i<100;i++) advanceTrial(game,.05);
  assert.equal(game.challenge.escapes,0);
  assert(game.warnings>0);
  game.phase="boss";
  advanceTrial(game,.1);
  assert.equal(game.telegraphs.length,0);
});
