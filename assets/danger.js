// An advisory HUD cue. Damage and invulnerability remain in Wx.resolveSnap.
// Read the same primitive shapes on the host and on interpolated replicas.
function urgency(hero,kind,x,z,dx,dz,radius,length,width,fraction){
  const a=hero.pos.x-x,b=hero.pos.z-z;
  const distance=Math.hypot(a,b);
  if(kind==="ring"){
    // The moving band is dangerous before the timer reaches its end.
    const gap=distance-(.7+fraction*radius);
    return distance<=radius+1.44 && gap>=-.74 && gap<3 ? Math.max(0,Math.min(1,1-gap/3)) : -1;
  }
  if(kind==="circle")return distance<=radius+hero.radius*.42 ? fraction : -1;
  if(kind==="line"){
    const along=a*dx+b*dz;
    if(along>=-.35 && along<=length+.35 && Math.abs(b*dx-a*dz)<width*.5+hero.radius*.5)return fraction;
    if(radius>0 && Math.hypot(a-dx*length,b-dz*length)<=radius+hero.radius*.3)return fraction;
  }
  return -1;
}
export function dangerLevel(game,hero){
  if(!hero.alive || game.phase==="celebrate")return -1;
  let level=-1;
  if(game.party?.incoming){
    for(const [,kind,center,dir,r,l,w,f] of game.party.incoming){
      level=Math.max(level,urgency(hero,kind,center[0],center[1],dir[0],dir[1],r,l,w,f));
    }
  }else{
    for(const t of game.telegraphs){
      if(t.done || t.hit || t.crossed?.has(hero) || t.dmg<=0)continue;
      level=Math.max(level,urgency(hero,t.kind,t.pos.x,t.pos.z,t.dir.x,t.dir.z,
        t.radius,t.length,t.width,t.t/Math.max(.05,t.dur)));
    }
  }
  return Math.min(level,1);
}
