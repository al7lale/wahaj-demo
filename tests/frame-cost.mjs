// Work that no player can see must not come back: each test failed before the change it belongs to.
import {test} from "node:test";
import assert from "node:assert/strict";
import {run,tick} from "./harness.mjs";
import {R as Vec} from "../assets/three-runtime.js";
import * as Game from "../assets/game.js";
const {bodyReach}=Game;

const skinned=root=>{const list=[];root.traverse(part=>{if(part.isSkinnedMesh)list.push(part)});return list};
test("the parts of one body share one skeleton, and every body has its own",()=>{
  const game=run("warrior");
  game.spawnEnemy("swarmer",2,2);game.spawnEnemy("swarmer",-2,2);
  const units=[game.active(),...game.enemies.slice(-2)],seen=new Set();
  for(const unit of units){
    const parts=skinned(unit.rig),skeletons=new Set(parts.map(part=>part.skeleton));
    assert.ok(parts.length>3);
    assert.equal(skeletons.size,1);
    const [skeleton]=skeletons;
    assert.ok(!seen.has(skeleton));seen.add(skeleton);
    const own=new Set();unit.rig.traverse(node=>own.add(node));
    assert.ok(skeleton.bones.every(bone=>own.has(bone)),"the bones belong to this body");
  }
});
test("a body out of the picture is skipped, and no pose of any clip leaves its sphere",()=>{
  const game=run("warrior"),at=new Vec();
  const units=[...game.heroes,...["swarmer","brute","caster","boss"].map(kind=>game.spawnEnemy(kind,2,2))];
  for(const unit of units){
    const parts=skinned(unit.rig).filter(part=>!part.name.startsWith("identity-")&&part.boundingSphere);
    assert.ok(parts.length>=5);
    assert.ok(parts.every(part=>part.frustumCulled&&part.boundingSphere===bodyReach));
    let far=0;
    for(const action of unit.actions.values()){
      unit.mixer.stopAllAction();action.reset().setEffectiveWeight(1).play();
      for(let i=0;i<=6;i++){
        action.time=action.getClip().duration*i/6.001;unit.mixer.update(0);unit.root.updateMatrixWorld(true);
        for(const part of parts){
          part.skeleton.update();
          for(let k=0;k<part.geometry.attributes.position.count;k+=17)far=Math.max(far,part.getVertexPosition(k,at).distanceTo(bodyReach.center));
        }
      }
    }
    assert.ok(far>1&&far<bodyReach.radius*.8,"reach "+far);
  }
});
test("the eyes and the status sign of a body are looked for once, not in every frame",()=>{
  const game=run("warrior");
  for(let i=0;i<4;i++)game.spawnEnemy("swarmer",i,3);
  tick(game,2);
  let searched=0;
  for(const unit of game.enemies){const old=unit.root.getObjectByName;unit.root.getObjectByName=function(name){searched++;return old.call(this,name)}}
  for(let i=0;i<5;i++){game.paintEyes();game.tickStatus(1/60)}
  assert.equal(searched,0);
  const unit=game.enemies[0];
  game.markStatus(unit,0xff0000);
  assert.equal(unit.root.getObjectByName("status-pip").visible,true);
});
test("the polish preview is off, changes no light until asked, and flashes at most three times a second",async()=>{
  const {polished,lights,flashAt,lendLamp}=await import("../assets/polish.js");
  assert.equal(polished,false);
  const table={hemi:.84,amb:.18,sun:3.3,rim:2.5,warm:.75};
  assert.equal(lights(table),table);
  assert.ok(lights(table,true).sun>table.sun);
  const lamp={position:new Vec(),color:{copy(){}},distance:0,intensity:0},tint={r:1,g:1,b:1,isColor:true};
  let starts=0,lit=false;
  for(let i=0;i<120;i++){flashAt(new Vec(),tint);const on=lendLamp(lamp,1/60);if(on&&!lit)starts++;lit=on}
  assert.ok(starts>=3&&starts<=6,"flashes in two seconds: "+starts);
});
