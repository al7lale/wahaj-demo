import test from "node:test";
import assert from "node:assert/strict";
import {run,tick,idle,saved} from "./harness.mjs";
import {classes} from "../assets/embers.js";
import {accountAdapter,resetGuest} from "../assets/guest-save.js";

test("18 heroes: opposite arm swing, alternating strides, upright centered head and foot contact",()=>{
  assert.equal(Object.keys(classes).length,18);
  for(const job in classes){
    const h=run(job).active();
    h.root.rotation.set(0,0,0);
    const bone=name=>h.rig.getObjectByName(name).getWorldPosition(h.pos.clone());
    for(const clip of ["Walking_A","Running_A"]){
      h.mixer.stopAllAction();
      const a=h.actions.get(clip);a.reset().play();
      const legs=[],arms=[],up=[],ground=[];
      for(let i=0;i<32;i++){
        h.mixer.setTime(i*a.getClip().duration/32);h.root.updateMatrixWorld(true);
        legs.push(bone("footl").z-bone("footr").z);
        arms.push(bone("wristl").z-bone("wristr").z);
        const head=bone("head");
        assert.ok(Math.abs(head.x)<.024,job+" lateral drift");
        up.push(head.y);
        ground.push(Math.min(bone("toesl").y,bone("toesr").y));
      }
      assert.ok(Math.max(...legs)>.2&&Math.min(...legs)<-.2,job);
      assert.ok(legs.filter((d,i)=>d*arms[i]<0).length>=23,job+" "+clip);
      const bob=Math.max(...up)-Math.min(...up);
      assert.ok(bob>.005&&bob<.065,job);
      assert.ok(Math.min(...ground)>-.035&&Math.min(...ground)<.05,job+" "+Math.min(...ground));
    }
  }
});
test("walk, accelerate, reverse smoothly and stop on both redesigned rigs",()=>{
  for(const job of ["ninja","warrior"]){
    const g=run(job),h=g.active();g.enemies=[];g.fillMobs=()=>{};
    tick(g,24,{...idle,x:.3});assert.equal(h.clipName,"Walking_A");
    tick(g,20,{...idle,x:1});assert.equal(h.clipName,"Running_A");
    const prev=h.yaw;tick(g,1,{...idle,x:-1});
    assert.ok(Math.acos(Math.cos(h.yaw-prev))<1);
    tick(g,42);assert.equal(h.clipName,"Idle");
  }
});
test("team colours, one visible bond and loot pulse, no false recruitment in tower",()=>{
  saved.clear();const g=run(),h=g.active(),mob=g.enemies[0];
  const ring=u=>u.marker.material.color.getHex();
  g.poseAll(.016);assert.equal(ring(h),0xffffff);assert.equal(ring(mob),0xff8518);
  h.teammate=true;g.poseAll(.01);assert.equal(ring(h),0x2185ff);h.teammate=false;
  g.beginBoss();const b=g.enemies.find(u=>u.enemyKind==="boss"&&u.alive);
  const seen=[];
  g.vfx=new Proxy(g.vfx,{get:(obj,k)=>(...args)=>{seen.push([k,...args]);return obj[k](...args)}});
  assert.equal(ring(b),0xff242c);
  g.kill(b,h);g.showRecruit(b);g.poseAll(.24);
  assert.equal(ring(b),0x2185ff);
  assert.ok(b.allyBadge.visible&&b.joinLeft>0);
  assert.equal(seen.filter(e=>e[0]==="tether").length,1);
  assert.ok(seen.some(e=>e[0]==="ring"&&e[1]===g.drops[0].pos));
  assert.equal(seen.filter(e=>e[0]==="spawnText"&&e[2]==="انضم لك!"&&e[4]===1.5).length,1);
  g.poseAll(1.1);assert.equal(b.joinLeft,0);assert.equal(ring(b),0x2185ff);
  const t=run();t.tower=true;t.beginBoss();const dead=t.enemies.find(u=>u.enemyKind==="boss"&&u.alive);
  t.kill(dead,t.active());assert.ok(!dead.joinShown);
});
test("boss windup visible before damage, clean disposal; skill stop capped at 45ms",()=>{
  const g=run();g.beginBoss();
  const b=g.enemies.find(u=>u.enemyKind==="boss"&&u.alive),h=g.active();
  h.iFrame=0;
  g.warnArea(b,h.pos.clone(),3,.7,22);
  const t=g.telegraphs.at(-1),shown=[];
  t.visual={set:(...p)=>shown.push(p),dispose:()=>shown.push("removed")};
  const before=h.hp;g.updateTelegraphs(.35);assert.equal(h.hp,before);
  assert.deepEqual(shown[0],[.5,true]);g.updateTelegraphs(.36);
  assert.ok(h.hp<before);assert.equal(shown.at(-1),"removed");
  // Use an unshielded target. A random frontline guard can legitimately block this hit.
  const x=run(),u=x.spawnEnemy("brute",0,2),p=x.active();u.hp=u.maxHp=500;
  x.damage(u,55,p.pos,0,0,0,0,p.accent,null,true,true,p,true);
  assert.ok(u.skillFlash&&x.hitStop>0&&x.hitStop<=.045);
});
const ledger="wahaj-expedition-v1";
const wallet=n=>JSON.stringify({version:1,coins:n,mastery:{ninja:{xp:11,rank:2}},daily:{},unlocks:{}});
test("guest saves stay offline and isolated; cloud uses explicit conflict resolution and revision",async()=>{
  saved.clear();const storage=globalThis.localStorage;
  saved.set(ledger,wallet(2));saved.set("wahaj-profile","personal");saved.set("room","secret");
  const guest=accountAdapter(storage);
  assert.equal(await guest.link(),"guest");assert.equal(await guest.sync(),"guest");
  const snapshot=guest.snapshot();assert.ok(!JSON.stringify(snapshot).includes("personal"));
  saved.set(ledger,wallet(7));
  const api={link:async()=>"user1",read:async()=>({revision:3,snapshot}),compareAndSet:async(id,rev,data)=>rev===3&&id==="user1"&&data.records[ledger]===wallet(7),deleteAccount:async()=>true};
  const a=accountAdapter(storage,api);await a.link();
  assert.equal(await a.sync(),"conflict");
  assert.equal(await a.sync(()=>"local"),"uploaded");
  api.compareAndSet=async()=>false;assert.equal(await a.sync(()=>"local"),"conflict");
  assert.equal(await a.sync(()=>"cloud"),"reload");
  assert.equal(saved.get(ledger),wallet(2));assert.equal(saved.get("room"),"secret");
  api.read=async()=>{throw Error("offline")};await assert.rejects(a.sync(),/offline/);
  assert.equal(saved.get(ledger),wallet(2));assert.equal(await a.deleteAccount(),true);
});
test("save reset rolls back errors and preserves device preferences and unrelated keys",()=>{
  const m=new Map([[ledger,wallet(8)],["wahaj-best","{}"],["wahaj-language","ar"],["room","42"]]);
  const store={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v),removeItem:k=>{if(k==="wahaj-best")throw Error("blocked");m.delete(k)}};
  assert.throws(()=>resetGuest(store),/blocked/);assert.equal(m.get(ledger),wallet(8));
  store.removeItem=k=>m.delete(k);resetGuest(store);assert.equal(m.size,2);assert.equal(m.get("room"),"42");
});
import {Party} from "../assets/party.js";
import {partyAPI} from "../assets/game.js";
test("party guest sees one bond on a real foe-to-ally change and none for an old snapshot",()=>{
  const jobs=["warrior","ninja"],host=run(),guest=run("ninja");
  const leader=new Party(host,partyAPI(host),jobs,0),client=new Party(guest,partyAPI(guest),jobs,1);
  const sync=()=>{client.receive(JSON.parse(JSON.stringify(leader.snapshot())));client.render(.05)};
  host.beginBoss();sync();
  const b=host.enemies.find(u=>u.enemyKind==="boss"&&u.alive);
  host.kill(b,host.active());sync();
  const ally=guest.allies[0];
  assert.ok(ally.joinShown);const left=ally.joinLeft;
  sync();assert.ok(ally.joinLeft<left);
  const late=run("ninja"),viewer=new Party(late,partyAPI(late),jobs,1);
  viewer.receive(JSON.parse(JSON.stringify(leader.snapshot())));viewer.render(.05);
  assert.ok(!late.allies[0].joinShown);
});
test("a normal recruited unit has the same cue, no permanent change to movement or facing",()=>{
  const g=run(),u=g.enemies[0];g.enemies.shift();g.allies.push(u);u.team="ally";
  const pos=u.pos.clone(),heading=u.yaw;g.showRecruit(u);g.poseAll(.6);
  assert.equal(u.marker.material.color.getHex(),0x2185ff);assert.ok(u.allyBadge.visible);
  g.poseAll(.7);assert.deepEqual(u.pos,pos);assert.equal(u.yaw,heading);assert.equal(u.joinLeft,0);
});
