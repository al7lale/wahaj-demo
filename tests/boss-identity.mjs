// Which guardians wear an identity of their own, and that a master on its own body wears the master's identity instead.
import test from "node:test";
import assert from "node:assert/strict";
import {run} from "./harness.mjs";
import {partyAPI} from "../assets/game.js";
import {masterTone,undressGuardian} from "../assets/insignia.js";
import {bossFace} from "../assets/guardian-book.js";
import {hues} from "../assets/duels.js";
import {Party} from "../assets/party.js";
import {shroud} from "../assets/shadow.js";

// A page without a 2D canvas is enough to cut the real shapes. Without a page nobody is dressed, which gives the original look.
const onPage=work=>{
 const was=globalThis.document;globalThis.document={};
 try{return work()}finally{if(was===undefined)delete globalThis.document;else globalThis.document=was}
};
const game=run(),api=partyAPI(game),boss=(body,master)=>api.unit({kind:"boss",body,master});
const dressed=[0,1,3,5,6,7],plain=[2,4],homes=[6,5,1,3];
const crested=u=>u.root.children.filter(m=>m.isMesh&&m!==u.blob&&m!==u.marker&&m.name==="").length;
const parts=u=>{
 const list=[];
 u.root.traverse(m=>{if(m.isMesh)list.push([m.name,m.parent.name,m.visible,m.geometry.attributes.position.count,m.material.color.getHexString(),m.material.emissive?.getHexString(),m.material.emissiveIntensity,m.material.roughness].join("|"))});
 return {parts:list.sort(),lit:u.mats.length,head:u.rig.getObjectByName("head").scale.x};
};
const armour=u=>u.rig.getObjectByName("Guardian_Limbs");

test("Gale and Rime keep the original look, the other guardians wear their own identity",()=>onPage(()=>{
 for(const id of dressed){
  const u=boss(id);assert.equal(u.identity?.guardian,"g"+id);
  assert.ok(armour(u)?.geometry.attributes.position.count>0,"g"+id+" armour");
  for(const m of u.identity.own)assert.ok(u.mats.includes(m.material),"g"+id+" "+m.name+" flashes when hit");
 }
 for(const id of plain){const u=boss(id);assert.ok(!u.identity,"g"+id);assert.ok(!armour(u),"g"+id)}
}));

test("taking an identity off removes every part of it, once",()=>onPage(()=>{
 for(const [id,master] of [...dressed.map(id=>[id]),...homes.map((id,m)=>[id,m])]){
  const u=boss(id,master),{own,back}=u.identity;
  assert.equal(undressGuardian(u),true);assert.ok(!u.identity);
  for(const m of own){assert.equal(m.parent,null,"g"+id+" "+m.name);assert.ok(!u.mats.includes(m.material))}
  for(const [part,parent] of back)assert.equal(part.parent,parent,"g"+id+" "+part.name+" is back");
  assert.equal(undressGuardian(u),false);
 }
 for(const id of plain)assert.equal(undressGuardian(boss(id)),false,"g"+id);
}));

test("a master on its own body wears its own identity, any other crest leaves the guardian's on",()=>{
 homes.forEach((body,master)=>{
  const u=onPage(()=>boss(body,master));assert.equal(u.identity?.guardian,"m"+master);
  const shape=u=>["guild-locks","guild-collar","Guardian_Limbs","Guardian_Eyes"].map(n=>u.rig.getObjectByName(n).geometry),own=shape(u),guardian=shape(onPage(()=>boss(body)));
  own.forEach((g,i)=>{assert.ok(g.attributes.position.count>0);assert.notEqual(g,guardian[i],"m"+master+" is not dressed as g"+body)});
  assert.equal(crested(u),crested(boss(body)),"m"+master+" has the crest in its clothes, not floating above them");
  for(const m of u.identity.own)assert.ok(u.mats.includes(m.material),"m"+master+" "+m.name+" flashes when hit");
  // Host, guest, a prepared unit and a restored recruit may each ask again. Nothing may be added twice.
  const once=parts(u);onPage(()=>partyAPI(run()).unit({kind:"boss",body,master}));u.hue??=u.accent;onPage(()=>game.emblem(u,master));assert.deepEqual(parts(u),once);
  for(const id of [...dressed,...plain])if(id!==body){
   const other=onPage(()=>boss(id,master));assert.equal(other.identity?.guardian,plain.includes(id)?undefined:"g"+id,"g"+id+" with crest m"+master);
   assert.ok(crested(other)>crested(boss(id)),"g"+id+" shows crest m"+master);
  }
 });
});

test("the Warden's crest and book face are emerald like its armour, the other crests keep their colour",()=>onPage(()=>{
 const signs=u=>u.root.children.filter(m=>m.isMesh&&m!==u.blob&&m!==u.marker&&m.name==="").map(m=>"#"+m.material.color.getHexString());
 for(const id of [0,2,4,7]){
  assert.equal(signs(boss(id,2)).filter(c=>c===masterTone(2)).length,5,"g"+id+" wears five emeralds");assert.ok(!signs(boss(id,2)).includes(hues[2]));
  for(const m of [0,1,3])assert.ok(signs(boss(id,m)).includes(hues[m]),"g"+id+" crest m"+m);
 }
 const face=bossFace("m2",[]);assert.ok(face.includes(masterTone(2)));assert.ok(!face.includes(hues[2]));
}));

test("the trial's prepared master, the one that fights and its mirror double all wear the same identity",()=>onPage(()=>{
 homes.forEach((body,master)=>{
  const g=run();g.startRun(false,false,false,0,"rush");g.wave=master+1;g.phase="hunt";g.enemies=[];g.prepared=null;
  let compiled=null;g.prepareBoss({compile:root=>{compiled=root}},null);
  assert.equal(g.prepared?.identity?.guardian,"m"+master);const ready=g.prepared;
  g.beginBoss(true);const b=g.enemies.find(e=>e.enemyKind==="boss");
  assert.equal(b,ready);assert.equal(b.root,compiled);assert.equal(b.identity.guardian,"m"+master);assert.equal(b.master,master);
  assert.equal(g.mirrorImage(b).identity.guardian,"m"+master);
 });
}));

test("new identities and masters carry their own signs, so later rounds add no halo or wing plates",()=>onPage(()=>{
 const kit=u=>u.pose.getObjectByName("boss-kit").children.length;
 for(const wave of [1,9,17]){
  game.wave=wave;
  for(const [body,master] of [[6],[7],...homes.map((id,m)=>[id,m])])assert.equal(kit(boss(body,master)),1,"g"+body+" m"+master+" round "+wave);
 }
 for(const id of [0,1,3,5]){game.wave=9;assert.equal(kit(boss(id)),3,"g"+id+" keeps its plates")}
 game.wave=1;
}));

test("identity eyes keep their light at half health and in rage, on the host and on a joined screen",()=>{
 const eyes=u=>u.identity.own.find(m=>m.name==="Guardian_Eyes").material;
 const light=m=>[m.userData.baseEm.getHex(),m.userData.baseEmI,m.emissive.getHex(),m.emissiveIntensity];
 const host=run(),guest=run(),send=new Party(host,partyAPI(host),["warrior","mage"],0),read=new Party(guest,partyAPI(guest),["warrior","mage"],1);
 for(const [id,master] of [...dressed.map(id=>[id]),...homes.map((id,m)=>[id,m])]){
  const u=onPage(()=>partyAPI(host).unit({kind:"boss",body:id,master})),rest=light(eyes(u));assert.ok(rest[1]>1,"g"+id);
  if(master!=null){u.master=master;u.name=u.title="m"+master}u.hp=u.maxHp*.1;host.enemies=[u];host.updateBoss(u,1/60);host.tickEnrage(u);u.flash=0;
  assert.ok(u.evolved&&u.enraged,"g"+id);const skin=u.identity.own[0].material.userData,regal=id>5||master!=null;assert.equal(skin.baseEmI,regal?.045:.16,"the body still changes");if(master!=null)assert.equal(skin.baseEm.getHex(),u.hue.getHex(),"m"+master+" glows in its own colour");
  const heart=u.identity.own.find(m=>m.name==="Guardian_Core");assert.equal(!!heart,master===2,"only the Warden carries a shard");if(heart)assert.ok(heart.material.emissiveIntensity>.3&&heart.material.userData.steady,"it keeps burning");
  onPage(()=>read.receive(send.snapshot()));
  const twin=guest.enemies.find(e=>e.enemyKind==="boss"&&e.originBoss===id);assert.ok(twin?.evolved&&twin.enraged,"g"+id+" joined");assert.equal(twin.identity.guardian,u.identity.guardian);
  for(const g of [host,guest])g.poseAll(0);
  assert.deepEqual(light(eyes(u)),rest,"g"+id+" host");assert.deepEqual(light(eyes(twin)),rest,"g"+id+" joined");
 }
 send.close();read.close();
});

test("a joined screen shows the second phase and the rage of the six new bosses as the host does",()=>{
 // Every lit part, its resting glow, what is drawn now and the ground ring.
 const look=u=>{const list=[];u.root.traverse(m=>{const e=m.material?.emissive;if(e&&u.mats.includes(m.material))list.push([m.name,m.material.userData.baseEm.getHex(),m.material.userData.baseEmI,e.getHex(),m.material.emissiveIntensity].join("|"))});
  return {parts:list.sort(),ring:u.marker.getObjectByName("boss-ring").material.color.getHex()}};
 const glow=(u,name)=>u.identity.own.find(m=>m.name===name)?.material.emissiveIntensity;
 const pair=()=>{const host=run(),guest=run();return {host,guest,send:new Party(host,partyAPI(host),["warrior","mage"],0),read:new Party(guest,partyAPI(guest),["warrior","mage"],1)}};
 const all=[[6],[7],...homes.map((id,m)=>[id,m])];
 for(const late of [false,true])for(const [id,master] of all){
  const {host,guest,send,read}=pair(),name=master==null?"g"+id:"m"+master;
  const u=onPage(()=>partyAPI(host).unit({kind:"boss",body:id,master}));if(master!=null){u.master=master;u.name=u.title=name}host.enemies=[u];
  const same=when=>{
   onPage(()=>read.receive(send.snapshot()));const twin=guest.enemies.concat(guest.allies).find(e=>e.enemyKind==="boss");
   for(const g of [host,guest])g.poseAll(0);
   assert.equal(twin.identity.guardian,name);assert.deepEqual(look(twin),look(u),name+" "+when);
   return twin;
  };
  const calm=late?null:same("at full health"),before=look(u);
  u.hp=u.maxHp*.5;host.updateBoss(u,1/60);u.flash=0;assert.ok(u.evolved&&!u.enraged);
  const twin=same("at half health");if(calm)assert.equal(twin,calm);
  assert.notDeepEqual(look(twin),before,name+" changes");
  assert.equal(glow(twin,"Guardian_Limbs"),.045);assert.equal(glow(twin,"Guardian_Eyes"),glow(u,"Guardian_Eyes"));assert.ok(glow(twin,"Guardian_Eyes")>1,name+" eyes stay lit");
  if(master===2){assert.ok(glow(twin,"Guardian_Core")>.3,"the shard stays lit");assert.equal("#"+twin.identity.own[0].material.emissive.getHexString(),masterTone(2))}
  u.hp=u.maxHp*.1;host.tickEnrage(u);u.flash=0;assert.ok(u.enraged);same("in rage");
  send.close();read.close();
 }
 // The other guardians keep what a joined screen has always shown.
 for(const id of [0,1,2,3,4,5]){
  const {host,guest,send,read}=pair(),u=onPage(()=>partyAPI(host).unit({kind:"boss",body:id}));host.enemies=[u];
  const twin=()=>{onPage(()=>read.receive(send.snapshot()));guest.poseAll(0);return look(guest.enemies.find(e=>e.enemyKind==="boss"))},rest=twin();
  u.hp=u.maxHp*.5;host.updateBoss(u,1/60);u.flash=0;assert.ok(u.evolved);assert.deepEqual(twin(),rest,"g"+id);send.close();read.close();
 }
});

test("a server that draws nothing still gives the Warden its emerald, on its own body only",()=>{
 const color=u=>"#"+u.hue.getHexString();
 homes.forEach((body,master)=>{
  const u=boss(body,master);assert.ok(!u.identity,"nothing is dressed");assert.equal(color(u),masterTone(master)??hues[master]);
  assert.ok(crested(u)>crested(boss(body)),"m"+master+" keeps the plain crest");
  for(const id of [...dressed,...plain])if(id!==body)assert.equal(color(boss(id,master)),hues[master],"g"+id+" with crest m"+master);
 });
});

test("taking a master's identity off leaves none of its glow on the body",()=>onPage(()=>{
 homes.forEach((body,master)=>{
  const u=boss(body,master);assert.ok(u.mats.some(m=>m.userData.washTone));undressGuardian(u);
  for(const m of u.mats)assert.ok(!("wash" in m.userData)&&!("washTone" in m.userData),"m"+master);
 });
}));

test("a recruit whose crest arrives late has one pair of eyes",()=>onPage(()=>{
 homes.forEach((body,master)=>{
  const u=boss(body);u.team="ally";shroud(u,1);u.hue=u.accent;game.emblem(u,master);assert.equal(u.identity.guardian,"m"+master);
  const eyes=[];u.root.traverse(m=>{if(m.isMesh&&m.visible&&/Eyes|shadow-eyes/.test(m.name))eyes.push(m.name)});
  assert.deepEqual(eyes,["Guardian_Eyes"],"m"+master);
 });
}));
