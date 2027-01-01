// Work that no player can see must not come back: each test failed before the change it belongs to.
import {test} from "node:test";
import assert from "node:assert/strict";
import {run} from "./harness.mjs";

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
