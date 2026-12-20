// Optional routes out of solo zones. No client-supplied position, hit, time or reward.
const counted = new WeakSet();

function target(zone, kind, count) {
  const length=Math.hypot(zone.x,zone.z);
  const x=zone.x/length,z=zone.z/length;
  // Walk from the outer edge toward the bridge. The two circles never overlap.
  const offset=kind==="path" ? (count===0?2.55:-2.55) : -1.55;
  return {
    kind, count, x:zone.x+x*offset, z:zone.z+z*offset,
    radius:kind==="path"?1.6:2.05
  };
}

function assign(zone,variant,layout) {
  const kind=variant==="paths"?"path":variant==="islands"?"crystal":null;
  if(!kind)return;
  // If a future variant cannot support the shortcut, keep the combat exit.
  const points=[target(zone,kind,0),target(zone,kind,1)];
  if(points.every(p=>layout.contains(p) &&
    Math.hypot(p.x-zone.x,p.z-zone.z)+p.radius<zone.radius))zone.goal=points[0];
}

function advance(zone,players,members) {
  const goal=zone.goal;
  if(!goal||zone.open)return;
  for(const slot of zone.slots){
    const hero=players[slot].hero;
    if(!members[slot].socket||!hero.alive)continue;
    if(goal.kind==="crystal"){
      // Consume the actual strike once, even when the hero is outside the circle.
      // Entering during recovery cannot convert an old strike to a new one.
      const swing=hero.swing;
      if(!swing?.hit||counted.has(swing))continue;
      counted.add(swing);
      if(swing.t>swing.wind+swing.active)continue;
    }
    if(Math.hypot(hero.pos.x-goal.x,hero.pos.z-goal.z)>goal.radius)continue;
    if(goal.count===0)zone.goal=target(zone,goal.kind,1);
    else {
      zone.open=true;
      zone.completed=goal.kind;
      delete zone.goal;
    }
    break;
  }
}

module.exports={assign,advance};
