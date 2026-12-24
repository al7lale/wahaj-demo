import test from 'node:test';
import assert from 'node:assert/strict';
import {profile} from '../assets/progression.js';
import {catalog,worn,shapeOf,adorn,flourish} from '../assets/finery.js';
import {Qe as Group} from '../assets/three-runtime.js';

test('style coins are paid once, accessories persist independently, no negative or forged purchases',()=>{
 const storage={getItem(){return this.data},setItem(_,value){this.data=value}};
 const a=profile(storage,()=>7);
 assert.equal(a.customize('mage','hat','summit',25),false);
 a.login(1);
 for(const args of [['mage','hat','summit',0],['mage','mitt','summit',25],['bogus','hat','summit',25],['mage','hat','constructor',0]])assert.equal(a.customize(...args),false);
 assert.equal(a.customize('mage','hat','summit',25),true);
 assert.equal(a.state.coins,0);
 const b=profile(storage,()=>7);
 assert.equal(worn(b.state,'mage','hat'),'summit');
 assert.equal(worn(b.state,'warrior','hat'),'');
 assert.equal(b.customize('warrior','hat','summit',25),true);
 assert.equal(b.customize('mage','hat','',0),true);
 assert.equal(worn(b.state,'warrior','hat'),'summit');
 assert.equal(worn(b.state,'mage','hat'),'');
 storage.setItem=()=>{throw new Error('full')};
 assert.equal(b.customize('warrior','hat','',0),false);
 assert.equal(worn(b.state,'warrior','hat'),'summit');
});

test('all style shapes attach to the intended sockets; strike FX are throttled without damage',()=>{
 const rig=new Group(),hero={rig,job:'mage',hp:25};
 for(const name of ['head','chest','handl','handr','handslotr']){
   const bone=new Group();bone.name=name;rig.add(bone);
   if(name==='handslotr'){const weapon=new Group();weapon.name='chosen-weapon';bone.add(weapon)}
 }
 for(const item of catalog){
   const shape=shapeOf(item);
   assert.ok(shape.attributes.position.array.every(Number.isFinite));
   assert.equal(shape,shapeOf(item));
   adorn(hero,{},item);
   assert.ok(hero.finishing.length);
   if(item.slot==='flash'){
     hero.nextStyleFx=0;
     let n=0;const count=()=>n++;
     const g={simClock:1,vfx:{slash:count,burst:count,spark:count,ring:count}};
     flourish(g,hero,{});assert.ok(n>0);
     const fx=n;flourish(g,hero,{});assert.equal(n,fx);
   }
 }
 adorn(hero,{});
 assert.equal(hero.finishing.length,0);assert.equal(hero.hp,25);
});
