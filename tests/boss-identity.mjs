// Which guardians wear an identity of their own, and that a master's crest on its own body takes it off again.
import test from "node:test";
import assert from "node:assert/strict";
import {run} from "./harness.mjs";
import {partyAPI} from "../assets/game.js";
import {undressGuardian} from "../assets/insignia.js";
import {Party} from "../assets/party.js";

// A page without a 2D canvas is enough to cut the real shapes. Without a page nobody is dressed, which gives the original look.
const onPage=work=>{
 const was=globalThis.document;globalThis.document={};
 try{return work()}finally{if(was===undefined)delete globalThis.document;else globalThis.document=was}
};
const api=partyAPI(run()),boss=(body,master)=>api.unit({kind:"boss",body,master});
const dressed=[0,1,3,5],plain=[2,4,6,7];
const parts=u=>{
 const list=[];
 u.root.traverse(m=>{if(m.isMesh)list.push([m.name,m.parent.name,m.visible,m.geometry.attributes.position.count,m.material.color.getHexString(),m.material.emissive?.getHexString(),m.material.emissiveIntensity,m.material.roughness].join("|"))});
 return {parts:list.sort(),lit:u.mats.length,head:u.rig.getObjectByName("head").scale.x};
};
const armour=u=>u.rig.getObjectByName("Guardian_Limbs");

test("Boulder, Cinder, Sivar and Dusk wear their own identity, the other guardians keep the original look",()=>onPage(()=>{
 for(const id of dressed){
  const u=boss(id);assert.equal(u.identity?.guardian,"g"+id);
  assert.ok(armour(u)?.geometry.attributes.position.count>0,"g"+id+" armour");
  for(const m of u.identity.own)assert.ok(u.mats.includes(m.material),"g"+id+" "+m.name+" flashes when hit");
 }
 for(const id of plain){const u=boss(id);assert.ok(!u.identity,"g"+id);assert.ok(!armour(u),"g"+id)}
}));

test("taking an identity off removes every part of it, once",()=>onPage(()=>{
 for(const id of dressed){
  const u=boss(id),{own,back}=u.identity;
  assert.equal(undressGuardian(u),true);assert.ok(!u.identity);
  for(const m of own){assert.equal(m.parent,null,"g"+id+" "+m.name);assert.ok(!u.mats.includes(m.material))}
  for(const [part,parent] of back)assert.equal(part.parent,parent,"g"+id+" "+part.name+" is back");
  assert.equal(undressGuardian(u),false);
 }
 for(const id of plain)assert.equal(undressGuardian(boss(id)),false,"g"+id);
}));

test("a master's crest on its own body brings the original look back, any other crest leaves the identity on",()=>{
 [6,5,1,3].forEach((body,master)=>{
  const u=onPage(()=>boss(body,master));assert.ok(!u.identity,"m"+master);
  assert.deepEqual(parts(u),parts(boss(body,master)),"m"+master+" looks as it did before identities");
  for(const id of dressed)if(id!==body)assert.equal(onPage(()=>boss(id,master)).identity?.guardian,"g"+id,"g"+id+" with crest m"+master);
 });
});

test("identity eyes keep their light at half health and in rage, on the host and on a joined screen",()=>{
 const eyes=u=>u.identity.own.find(m=>m.name==="Guardian_Eyes").material;
 const light=m=>[m.userData.baseEm.getHex(),m.userData.baseEmI,m.emissive.getHex(),m.emissiveIntensity];
 const host=run(),guest=run(),send=new Party(host,partyAPI(host),["warrior","mage"],0),read=new Party(guest,partyAPI(guest),["warrior","mage"],1);
 for(const id of dressed){
  const u=onPage(()=>partyAPI(host).unit({kind:"boss",body:id})),rest=light(eyes(u));assert.ok(rest[1]>1,"g"+id);
  u.hp=u.maxHp*.1;host.enemies=[u];host.updateBoss(u,1/60);host.tickEnrage(u);u.flash=0;
  assert.ok(u.evolved&&u.enraged,"g"+id);assert.equal(u.mats.find(m=>!m.userData.face).userData.baseEmI,.16,"the body still changes");
  onPage(()=>read.receive(send.snapshot()));
  const twin=guest.enemies.find(e=>e.enemyKind==="boss"&&e.originBoss===id);assert.ok(twin?.evolved&&twin.enraged,"g"+id+" joined");
  for(const g of [host,guest])g.poseAll(0);
  assert.deepEqual(light(eyes(u)),rest,"g"+id+" host");assert.deepEqual(light(eyes(twin)),rest,"g"+id+" joined");
 }
 send.close();read.close();
});
