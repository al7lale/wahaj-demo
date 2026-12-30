import {tr} from "./locale.js";
// The round radar in the free top corner of a battle. A small flat canvas of its own: it never touches the 3D
// picture, is drawn about twelve times a second and makes nothing new while it runs.
// Up on the map is up on the screen, so pushing the stick towards a dot walks the hero to it.

export const beat=80;          // milliseconds between two drawings
const road=16;                 // the story road is longer than a floor: this much of it around the hero is shown
const full=Math.PI*2;
export const tones={self:"#ffffff",foe:"#ff4136",ally:"#3fe07a",guardian:"#4fb4ff",rim:"#ffd18a",floor:"#24406acc"};

// Turns a place on the floor into a place on the map. `out` is reused by the caller.
export function project(x,z,yaw,scale,out){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  out.x=(x*c-z*s)*scale;out.y=(x*s+z*c)*scale;
  return out;
}
// A marker near the wall is drawn whole inside the rim.
export function hold(out,limit){
  const d=Math.hypot(out.x,out.y);
  if(d>limit){out.x*=limit/d;out.y*=limit/d}
  return out;
}
// 0 nothing, 1 enemy, 2 guardian to fight, 3 friend, 4 guardian on the hero's side.
export function kindOf(unit){
  if(!unit?.alive||unit.hp<=0)return 0;
  const boss=unit.enemyKind==="boss";
  if(unit.team==="ally")return boss?4:3;
  // A crystal is a thing. The hollow double of a guardian passes for a plain enemy.
  if(unit.node&&unit.enemyKind!=="double")return 0;
  return boss?2:1;
}
export const shown=(game,on)=>!!on&&game.mode==="playing";

export function minimap(game,canvas,preferences){
  const ctx=canvas.getContext("2d"),spot={x:0,y:0};
  let last=-Infinity,side=0,visible=null;
  canvas.setAttribute("role","img");canvas.setAttribute("aria-label",tr("الخريطة المصغرة"));
  // The size comes from the style sheet. It is read when the map appears and when the window changes, not per frame.
  const measure=()=>{
    side=canvas.clientWidth;
    const pixels=Math.round(side*Math.min(3,Math.max(1,window.devicePixelRatio||1)));
    if(side&&canvas.width!==pixels)canvas.width=canvas.height=pixels;
  };
  window.addEventListener("resize",()=>{side=0});
  const dot=(size,tone)=>{
    ctx.beginPath();ctx.arc(spot.x,spot.y,size,0,full);
    ctx.fillStyle=tone;ctx.fill();ctx.lineWidth=1.2;ctx.strokeStyle="#070b16";ctx.stroke();
  };
  const skull=(size,tone,pulse)=>{
    const {x,y}=spot;
    ctx.globalAlpha=.5*(1-pulse);ctx.beginPath();ctx.arc(x,y,size*(1.1+.75*pulse),0,full);ctx.fillStyle=tone;ctx.fill();ctx.globalAlpha=1;
    dot(size,tone);
    ctx.fillStyle="#fff6e2";
    ctx.beginPath();ctx.arc(x,y-size*.14,size*.58,0,full);ctx.fill();
    ctx.fillRect(x-size*.32,y+size*.22,size*.64,size*.44);
    ctx.fillStyle="#1c0a10";
    ctx.beginPath();ctx.arc(x-size*.25,y-size*.12,size*.18,0,full);ctx.fill();
    ctx.beginPath();ctx.arc(x+size*.25,y-size*.12,size*.18,0,full);ctx.fill();
  };
  // The floor in its real outline: round, many-sided or made of overlapping fields.
  const outline=(layout,scale,yaw,radius)=>{
    const boxes=layout?.boxes,points=layout?.points,m=layout?.motion;
    ctx.save();ctx.rotate(yaw);ctx.scale(scale,scale);
    if(m){ctx.rotate(m.angle);ctx.scale(m.scale,m.scale)}
    ctx.lineJoin="round";ctx.strokeStyle=tones.rim;ctx.fillStyle=tones.floor;ctx.lineWidth=4/scale;
    if(boxes?.length){
      for(const b of boxes)ctx.strokeRect(b[0],b[1],b[2]-b[0],b[3]-b[1]);
      ctx.fillStyle="#24406a";
      for(const b of boxes)ctx.fillRect(b[0],b[1],b[2]-b[0],b[3]-b[1]);
    }else{
      ctx.lineWidth=2/scale;ctx.beginPath();
      if(points?.length)for(let i=0;i<points.length;i++){if(i)ctx.lineTo(points[i][0],points[i][1]);else ctx.moveTo(points[i][0],points[i][1])}
      else ctx.arc(0,0,radius,0,full);
      ctx.closePath();ctx.fill();ctx.stroke();
    }
    ctx.restore();
  };
  // The story road between its two edges, as far as it is open. Its walk starts at 28 on the slanted line.
  const street=(layout,scale,yaw,ox,oz,limit)=>{
    const near=28-layout.start,end=28-layout.end(),half=layout.half;
    ctx.save();ctx.beginPath();ctx.arc(0,0,limit+3,0,full);ctx.clip();
    ctx.rotate(yaw);ctx.scale(scale,scale);ctx.translate(-ox,-oz);ctx.rotate(Math.PI/4);
    ctx.lineJoin="round";ctx.lineWidth=2/scale;ctx.strokeStyle=tones.rim;ctx.fillStyle=tones.floor;
    ctx.fillRect(end,-half,near-end,half*2);ctx.strokeRect(end,-half,near-end,half*2);
    ctx.restore();
  };
  const mark=(unit,ox,oz,yaw,scale,limit,pulse,wanted)=>{
    const kind=kindOf(unit);
    if(!kind||(kind===2)!==wanted)return;
    const size=kind===2?7.5:kind===4?5:3.6;
    hold(project(unit.pos.x-ox,unit.pos.z-oz,yaw,scale,spot),limit-size);
    if(kind===2)skull(size,tones.foe,pulse);
    else dot(size,kind===1?tones.foe:kind===3?tones.ally:tones.guardian);
  };
  function draw(now){
    const hero=game.pilot(),yaw=Number.isFinite(game.viewYaw)?game.viewYaw:Math.PI/4,long=!!game.shard?.road;
    // Room for the rim outside the wall.
    const limit=side/2-4,radius=long?road:game.arenaRadius(),scale=(limit-1)/radius;
    const ox=long?hero.pos.x:0,oz=long?hero.pos.z:0,pixels=canvas.width/side;
    const pulse=preferences.motion===false?.35:now%1100/1100;
    ctx.setTransform(pixels,0,0,pixels,canvas.width/2,canvas.height/2);
    ctx.clearRect(-side/2,-side/2,side,side);
    if(!long)outline(game.layout,scale,yaw,radius);
    else if(game.layout?.end)street(game.layout,scale,yaw,ox,oz,limit);
    const {enemies,allies,remoteFighters}=game;
    // Friends under enemies under guardians. The hero is always on top.
    for(let i=0;i<allies.length;i++)if(allies[i]!==hero)mark(allies[i],ox,oz,yaw,scale,limit,0,false);
    for(let i=0;i<remoteFighters.length;i++){
      const friend=remoteFighters[i].hero;
      if(!friend||friend===hero||!friend.alive)continue;
      hold(project(friend.pos.x-ox,friend.pos.z-oz,yaw,scale,spot),limit-4.2);dot(4.2,tones.ally);
    }
    for(let i=0;i<enemies.length;i++)mark(enemies[i],ox,oz,yaw,scale,limit,0,false);
    for(let i=0;i<enemies.length;i++)mark(enemies[i],ox,oz,yaw,scale,limit,pulse,true);
    hold(project(hero.pos.x-ox,hero.pos.z-oz,yaw,scale,spot),limit-6);
    // The arrow points where the hero looks. Its tip is the far corner.
    ctx.save();ctx.translate(spot.x,spot.y);ctx.rotate(yaw-hero.yaw);
    ctx.beginPath();ctx.moveTo(0,8.5);ctx.lineTo(6,-5.5);ctx.lineTo(0,-2.6);ctx.lineTo(-6,-5.5);ctx.closePath();
    ctx.lineJoin="round";ctx.lineWidth=3;ctx.strokeStyle="#08101f";ctx.stroke();ctx.fillStyle=tones.self;ctx.fill();
    ctx.restore();
  }
  return {
    // Called from the loop that refreshes the rest of the battle display.
    tick(now){
      const on=shown(game,preferences["minimap-toggle"]);
      if(on!==visible){visible=on;canvas.hidden=!on;side=0}
      if(!on||now-last<beat)return false;
      last=now;
      if(!side)measure();
      if(side)draw(now);
      return side>0;
    }
  };
}
