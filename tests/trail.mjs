import {test} from "node:test";
import assert from "node:assert/strict";
import {run,idle,tick,saved} from "./harness.mjs";
test("All four roads are traversable with regular movement and no teleport",()=>{
 saved.clear();const g=run();
 for(let wave=1;wave<=4;wave++){
  if(wave>1)g.account.dawnWin(wave-1);
  g.startRun(false,true,false,wave);
  const h=g.active(),s=g.shard;h.iFrame=120;
  const end=s.steps.at(-1).p.clone();
  g.layout.clamp(end,h.radius);
  assert.ok(end.distanceTo(s.steps.at(-1).p)>35);
  let frames=0;
  // Every goal is announced by a picture, a short name and one waiting helper light.
  assert.ok(s.art.gates.length===4&&s.art.people.length===5);
  while(s.index<5&&frames++<1200){
    const goal=s.steps[s.index].p,dx=goal.x-h.pos.x,dz=goal.z-h.pos.z,len=Math.hypot(dx,dz)||1;
    tick(g,1,{...idle,x:(dx-dz)*Math.SQRT1_2/len,y:-(dx+dz)*Math.SQRT1_2/len});
  }
  assert.equal(s.index,5,"chapter "+wave);
  // The last light shines for a moment before the story goes on.
  assert.ok(s.road&&s.outro>0);tick(g,160);assert.ok(!s.road);
  assert.ok(!g.scene.children.includes(s.art.root));
  assert.equal(g.phase,wave===3?"hunt":wave===1?"celebrate":"boss");
 }
});
