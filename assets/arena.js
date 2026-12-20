import { Et as Geometry, yt as Attribute, ne as Mesh, _n as Ring, Dt as Box, cs as Gem, De as Basic, R as Vec, ie as Color } from "./three-runtime.js";

// Local XZ cells overlap by at least a boss diameter at every connection.
// The floor, collision and route graph are derived from these same cells.
const cells = {
  square: [[-8.7,-8.7,8.7,8.7]],
  terraces: [[-9.5,-7.65,9.5,7.65]],
  rectangle: [[-10.5,-6.4,10.5,6.4]],
  cross: [[-11.5,-4.4,11.5,4.4],[-4.4,-11.5,4.4,11.5]],
  bridge: [[-10,-7,-3,7],[3,-7,10,7],[-7,-2.5,7,2.5]],
  split: [[-7,-10,7,-1],[ -7,1,7,10],[-3,-6,3,6]],
  islands: [[-4,-4,4,4],[-12,-2.8,-6,2.8],[6,-2.8,12,2.8],[-2.8,-12,2.8,-6],[-2.8,6,2.8,12],[-10,-1.9,10,1.9],[-1.9,-10,1.9,10]],
  corners: [[-8.7,-8.7,-1.8,-1.8],[1.8,-8.7,8.7,-1.8],[-8.7,1.8,-1.8,8.7],[1.8,1.8,8.7,8.7],[-5.5,-5.5,5.5,5.5]],
  labyrinth: [[-8.7,-8.7,8.7,-4.9],[-8.7,-8.7,-4,2],[-8.7,-2,8.7,2],[4,-2,8.7,8.7],[-8.7,4.9,8.7,8.7]],
};
const sides = { hexagon:6, octagon:8, natural:11, rotating:6, collapsing:8 };
const staticShapes = [...Object.keys(cells).filter(k=>k!=="terraces"), "hexagon", "octagon", "natural", "circle"];
export const shapes = [...staticShapes, "rotating", "collapsing", "terraces"];
export const objectives = [
  "seals","survive","hold","storm","capture","treasure","elites",
  "purity","portals","artifacts","escort","crystal","hunt"
];

function hash(n) {
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  n = Math.imul(n ^ (n >>> 15), 0x846ca68b);
  return (n ^ (n >>> 16)) >>> 0;
}
// A seeded, coprime stride gives a bounded repeat-free bag without storing past stages.
export function stagePlan(wave, seed, party = false) {
  if (wave < 2) return {shape:"circle", objective:"hunt"};
  const n = wave - 2;
  const steps = party ? [1,5,7,11] : [1,2,4,7,8,11,13,14];
  const step = steps[hash(seed) % steps.length];
  const bag = party ? staticShapes : shapes;
  const shape = bag[(hash(seed + 37) % 11 + step * n) % bag.length];
  if (!party && shape==="collapsing") return {shape,objective:"escape"};
  if (!party && shape==="labyrinth") return {shape,objective:"route"};
  // Prime-sized objective bag, all nonzero strides are coprime.
  const period=objectives.length;
  const offset=hash(seed + 71) % (period-1);
  const objective = party ? "hunt" : objectives[(offset + n * (1 + hash(seed + 5) % (period-1))) % period];
  return { shape, objective };
}

const limit = (v, lo, hi) => Math.max(lo, Math.min(v, hi));
// Elevation is continuous across both ramps. Combat distances continue to use
// the original XZ ground plane, so changing altitude cannot shorten a swing.
const terraceRise = x => limit((Math.abs(x)-3)/3.3,0,1) * (x<0 ? .7 : 1.1);
const terrain = new WeakMap();
export function groundHeight(scene,x) {
  return terrain.get(scene)?.heightAt(x) || 0;
}

// Warnings have shared, very low resolution source meshes. Subdivide only
// on the terraced floor. Each warning owns and releases its deformed copy.
export function groundWarning(scene,mesh) {
  const level=terrain.get(scene);
  if (!mesh || !level || level.alerts.has(mesh)) return;
  const original=mesh.geometry;
  const params=original.parameters;
  const vertical=params.depth!==undefined;
  let surface;
  if (vertical) {
    const {width,height,depth}=params;
    surface=new Box(width,height,depth,Math.ceil(width*2),1,Math.ceil(depth*2));
    original.computeBoundingBox();
    const centre=original.boundingBox.getCenter(new Vec());
    surface.translate(centre.x,centre.y,centre.z);
  } else {
    surface=params.radius!==undefined ? new Ring(0,params.radius,40,18) : original.clone();
  }
  const vertex=surface.attributes.position;
  const base=vertex.array.slice(), cull=mesh.frustumCulled;
  mesh.geometry=surface;
  mesh.frustumCulled=false;
  function conform() {
    mesh.updateMatrix();
    const m=mesh.matrix.elements;
    const axis=vertical?1:2;
    const yScale=m[axis*4+1];
    if (Math.abs(yScale)<1e-6) return;
    for (let i=0;i<base.length;i+=3) {
      const x=base[i]*m[0]+base[i+1]*m[4]+base[i+2]*m[8]+m[12];
      vertex.array[i+axis]=base[i+axis]+level.heightAt(x)/yScale;
    }
    vertex.needsUpdate=true;
  }
  function release() {
    level.alerts.delete(mesh);
    mesh.removeEventListener("removed",release);
    mesh.geometry=original;
    mesh.frustumCulled=cull;
    surface.dispose();
  }
  level.alerts.set(mesh,{conform,release});
  mesh.addEventListener("removed",release);
}
const inside = ([l,b,r,t], x,z,h) => x>=l+h && x<=r-h && z>=b+h && z<=t-h;
function paths(boxes) {
  const map = boxes.map(() => []);
  for (const [i,a] of boxes.entries()) {
    for (const [j,b] of boxes.entries()) {
      const l=Math.max(a[0],b[0]), r=Math.min(a[2],b[2]), bot=Math.max(a[1],b[1]), t=Math.min(a[3],b[3]);
      if (i!==j && r-l>3 && t-bot>3) map[i].push({ index:j, x:(l+r)/2, z:(bot+t)/2 });
    }
  }
  return boxes.map((_, source) => {
    const route = [];
    route[source] = {distance:0};
    const queue = [source];
    for (const current of queue) for (const edge of map[current]) {
      if (route[edge.index]) continue;
      route[edge.index] = {distance:route[current].distance+1, via:route[current].via ?? edge};
      queue.push(edge.index);
    }
    if (queue.length !== boxes.length) throw Error("Disconnected arena");
    return route;
  });
}

export function buildArena(shape, radius=12.35) {
  if (!shapes.includes(shape) || !Number.isFinite(radius) || radius<12) return buildArena("circle");
  const scale = radius / 12.35;
  const boxes = (cells[shape] || []).map(box => box.map(v => v*scale));
  let graph;
  try { graph = paths(boxes); } catch { return buildArena("circle",radius); }
  const n = sides[shape] || 0;
  // Uneven angles on a common ellipse guarantee a convex natural floor.
  const points = Array.from({length:n}, (_,i) => {
    const a = 2*Math.PI*(i + 0.5 + (shape==="natural" ? 0.31*Math.sin(i*2.7) : 0))/n;
    return [radius*Math.cos(a), radius*Math.sin(a)*(shape==="natural" ? .83 : 1)];
  });
  const planes = points.map(([x,z],i) => {
    const [a,b]=points[(i+1)%n], len=Math.hypot(a-x,b-z);
    const u=(b-z)/len, v=(x-a)/len;
    return {u,v,d:u*x+v*z};
  });

  function contains(p,h=0) {
    if (boxes.length) return boxes.some(b=>inside(b,p.x,p.z,h));
    if (n) return planes.every(q=>q.u*p.x+q.v*p.z <= q.d-h+1e-7);
    return Math.hypot(p.x,p.z) <= radius-h+1e-7;
  }
  function clamp(p,h=0) {
    h = Math.min(h,1.4);
    if (boxes.length) {
      let best=Infinity, x=p.x,z=p.z;
      for (const [l,b,r,t] of boxes) {
        const u=limit(p.x,l+h,r-h), v=limit(p.z,b+h,t-h);
        const d=(p.x-u)**2+(p.z-v)**2;
        if (!d) return;
        if (d<best) {best=d; x=u; z=v;}
      }
      p.x=x; p.z=z;
    } else if (n) {
      for (const plane of planes) {
        const excess=plane.u*p.x+plane.v*p.z-plane.d+h;
        if (excess>0) {p.x-=excess*plane.u; p.z-=excess*plane.v;}
      }
      // Acute irregular corners can require a second constraint pass.
      let ratio=1;
      for (const q of planes) ratio=Math.max(ratio,(q.u*p.x+q.v*p.z)/(q.d-h));
      p.x/=ratio; p.z/=ratio;
    } else {
      const ratio = Math.max(1,Math.hypot(p.x,p.z)/(radius-h));
      p.x/=ratio; p.z/=ratio;
    }
  }
  function waypoint(pos,target,h) {
    if (boxes.length<2) return null;
    let best=Infinity, via=null;
    for (let i=0;i<boxes.length;i++) {
      if (!inside(boxes[i],pos.x,pos.z,h-1e-5)) continue;
      for (let j=0;j<boxes.length;j++) {
        if (!inside(boxes[j],target.x,target.z,0)) continue;
        if (i===j) return null;
        const route=graph[i][j];
        if (route.distance<best) {best=route.distance;via=route.via;}
      }
    }
    return via;
  }
  const motion = shape==="rotating" || shape==="collapsing" ? {
    time:0, angle:0, scale:1, warning:0, nextScale:1
  } : null;
  // Only the half planes move. The render mesh stays in local coordinates.
  const rest = motion && planes.map(q=>({...q}));
  function transform(angle,factor) {
    const c=Math.cos(angle), s=Math.sin(angle);
    for (let i=0;i<planes.length;i++) {
      const base=rest[i], plane=planes[i];
      plane.u=c*base.u-s*base.v;
      plane.v=s*base.u+c*base.v;
      plane.d=base.d*factor;
    }
    motion.angle=angle;
    motion.scale=factor;
  }
  const heightAt=shape==="terraces" ? x=>terraceRise(x/scale) : ()=>0;
  return {shape, points, boxes, contains, clamp, waypoint, motion, transform, heightAt};
}

function advanceFloor(g,dt) {
  const layout=g.layout, m=layout?.motion;
  if (!m || g.party || g.phase!=="hunt" || g.mode!=="playing") return;
  m.time+=dt;
  const rotating=layout.shape==="rotating";
  // Three seconds of warning followed by two seconds of movement.
  // Each contraction removes 8% of the original radius, at most three times.
  const period=7, cycle=Math.floor(m.time/period), t=m.time%period;
  m.warning=0;
  if (!rotating && cycle>=3 && m.scale<=.760001) return;
  if (t<3 && (rotating || cycle<3)) {
    m.warning=3-t;
    m.nextScale=rotating ? 1 : 1-.08*(cycle+1);
  }
  const u=limit((t-3)/2,0,1), step=cycle+u*u*(3-2*u);
  const angle=rotating ? (Math.PI/18*step)%(2*Math.PI) : 0;
  const factor=rotating ? 1 : 1-.08*Math.min(3,step);
  if (angle===m.angle && factor===m.scale) return;
  const delta=angle-m.angle, c=Math.cos(delta), s=Math.sin(delta);
  layout.transform(angle,factor);
  function carry(p,radius) {
    if (rotating) {
      const x=p.x;
      p.x=c*x-s*p.z;
      p.z=s*x+c*p.z;
    }
    layout.clamp(p,radius);
  }
  // Move positions but never rotate facing, input axes, camera or attack warnings.
  const hero=g.active();
  carry(hero.pos,hero.radius);
  for (const unit of g.allies) carry(unit.pos,unit.radius);
  for (const unit of g.enemies) carry(unit.pos,unit.radius);
  for (const item of g.drops) carry(item.pos,.5);
  for (const item of g.potions) carry(item.pos,.5);
  if (g.challenge) for (const target of g.challenge.targets)
    if (!target.unit) carry(target.pos,1.4);
}

export function steer(game, actor, target, dt) {
  const p=game.layout?.waypoint(actor.pos,target.pos,actor.radius);
  if (!p) return false;
  const dx=p.x-actor.pos.x, dz=p.z-actor.pos.z, d=Math.hypot(dx,dz)||1;
  const speed=Math.min(game.pace(actor),d/dt);
  actor.vel.x=dx/d*speed;
  actor.vel.z=dz/d*speed;
  actor.yaw=Math.atan2(dx,dz);
  actor.walk+=dt*speed*2.2;
  actor.anim="run";
  return true;
}

// Alternative routes to the same shared boss. The original defeat quota remains available.
const labels = {
  hold:["احمِ القلب","Hold centre"], seals:["فعّل الأختام","Light seals"],
  capture:["سيطر","Capture"], treasure:["اجمع الجواهر","Gather gems"],
  storm:["تفادَ الشهب","Dodge meteors"], survive:["اصمد","Survive"],
  elites:["اهزم النخبة","Hunt elites"], purity:["اصمد بلا شفاء","Avoid healing"],
  portals:["أغلق البوابات","Seal portals"], artifacts:["اضرب الآثار","Strike relics"],
  escort:["رافق الحارس","Guide wisp"], crystal:["احمِ البلورة","Guard crystal"],
  route:["اعبر الممرات","Cross halls"], escape:["الحق بالبوابة","Reach gate"],
};
export function setStage(g, preview) {
  const plan = preview ?? stagePlan(g.authoritative || g.training ? 1 : g.wave, g.party ? 421 : g.stageSeed, !!g.party);
  g.layout=buildArena(plan.shape,g.arenaRadius());
  if (g.scene) {
    const previous=terrain.get(g.scene);
    if (previous) for (const alert of previous.alerts.values()) alert.release();
    terrain.delete(g.scene);
    if (g.layout.shape==="terraces") terrain.set(g.scene,{heightAt:g.layout.heightAt,alerts:new Map()});
  }
  g.layoutWave=g.wave;
  g.clampAll();
  for (const item of [...g.drops,...g.potions]) g.layout.clamp(item.pos,0.5);
  const kind=plan.objective;
  g.challenge=null;
  if (!Object.hasOwn(labels,kind)) return;
  const count=({seals:4,capture:3,treasure:6,hold:1,crystal:1,portals:2,artifacts:3,escort:2,route:2,escape:1})[kind] || 0;
  const targets=[];
  // If projecting a point onto a narrow bridge would overlap a previous
  // marker, retry on an inner ring, then fall back to the normal hunt.
  for (let i=0;i<count*4 && targets.length<count;i++) {
    const theta=2*Math.PI*i/count + Math.floor(i/count)*.71;
    const r=kind==="hold" || kind==="crystal" ? 0 : g.arenaRadius()*.61;
    const pos=new Vec(r*Math.sin(theta),0,r*Math.cos(theta)).multiplyScalar(i<count ? 1 : .54);
    if (kind==="route") pos.set(i===0?6:-6,0,i===0?-6.7:6.7).multiplyScalar(g.arenaRadius()/12.35);
    g.layout.clamp(pos,1.5);
    if (!g.layout.contains(pos,1.4) || targets.some(p=>p.pos.distanceTo(pos)<3)) continue;
    targets.push({pos,progress:0});
  }
  if (targets.length<count) return;
  g.challenge={kind,targets,elapsed:0,next:1,goal:count || Math.min(28,10+g.wave)};
  if (kind==="elites") g.challenge.goal=2;
  if (kind==="escort") {
    // Guide the wisp along the same path graph used by the enemies.
    // The destination is a beacon, not a second follower.
    targets[0].pos.set(0,0,0);
    targets[1].progress=0;
  }
}

export function challengeLabel(g) {
  const c=g.challenge;
  const m=g.layout?.motion;
  if (m?.warning && g.phase==="hunt") {
    const rotation=g.layout.shape==="rotating";
    const action=document.documentElement.lang==="en" ?
      (rotation?"Rotation in ":"Collapse in ") : (rotation?"دوران خلال ":"انهيار خلال ");
    return action+Math.ceil(m.warning);
  }
  if (!c || g.phase!=="hunt") return "";
  const title=labels[c.kind][document.documentElement.lang==="en" ? 1 : 0];
  if (c.kind==="elites") return title+" "+c.targets.filter(t=>!t.unit.alive).length+"/2";
  if (c.kind==="escort") return title;
  if (c.kind==="crystal") return title+" "+Math.ceil(14-c.elapsed)+" · "+Math.ceil(100*(1-c.targets[0].progress))+"%";
  if (!c.targets.length) return title+" "+Math.ceil(c.goal-c.elapsed);
  if (c.kind==="hold") return title+" "+Math.floor(100*c.targets[0].progress)+"%";
  return title+" "+c.targets.filter(t=>t.progress>=1).length+"/"+c.goal;
}
function resolveObjective(g,c,hero,dt) {
  if (c.kind==="escape" && g.layout.motion?.time<3) return false;
  if (c.kind==="purity") {
    // A heal ends the shortcut. It never disables a potion or ally's heal.
    if (hero.hp>c.lastHp) g.challenge=null;
    c.lastHp=hero.hp;
    return c.elapsed>=c.goal && !!g.challenge;
  }
  if (c.kind==="elites") {
    for (const foe of g.enemies) {
      if (c.targets.length===2) break;
      if (!foe.alive || c.targets.some(t=>t.unit===foe)) continue;
      foe.hp=foe.maxHp=Math.ceil(foe.maxHp*1.35);
      foe.scale*=1.12;
      c.targets.push({unit:foe,pos:foe.pos,progress:0});
    }
    for (const target of c.targets) if (!target.unit.alive) target.progress=1;
    return c.targets.length===2 && c.targets.every(t=>t.progress===1);
  }
  if (c.kind==="escort") {
    const [wisp,beacon]=c.targets;
    if (hero.pos.distanceTo(wisp.pos)<3.2) {
      const via=g.layout.waypoint(wisp.pos,beacon.pos,.65) || beacon.pos;
      const dx=via.x-wisp.pos.x, dz=via.z-wisp.pos.z;
      const factor=Math.min(1,dt*1.65/(Math.hypot(dx,dz)||1));
      wisp.pos.x+=dx*factor;
      wisp.pos.z+=dz*factor;
      g.layout.clamp(wisp.pos,.65);
    }
    return wisp.pos.distanceTo(beacon.pos)<.6;
  }
  if (c.kind==="crystal") {
    const core=c.targets[0];
    if (g.enemies.some(foe=>foe.alive && foe.pos.distanceTo(core.pos)<2.4)) core.progress+=dt/6;
    if (core.progress>=1) g.challenge=null;
    return c.elapsed>=14 && !!g.challenge;
  }
  if (c.kind==="portals" && c.elapsed>=c.next) {
    c.next+=3.8;
    for (const portal of c.targets) {
      if (portal.progress<1 && g.enemies.filter(e=>e.alive).length<8) {
        const foe=g.spawnEnemy("swarmer",portal.pos.x,portal.pos.z);
        foe.stagger=1.2;
        g.vfx.ring(portal.pos,new Color("#c895ff"),.2,1.55,.6);
      }
    }
  }
  for (const target of c.targets) {
    if (target.progress>=1 || target.pos.distanceTo(hero.pos)>(c.kind==="hold"?2.75:1.55)) continue;
    if (c.kind==="artifacts") {
      if (!hero.swing?.hit || target.hit===hero.swing) continue;
      target.hit=hero.swing;
      target.progress+=.5;
      g.vfx.burst(target.pos,new Color("#ff8877"),8,3);
    } else target.progress+=dt/({hold:7,capture:1.35,portals:2}[c.kind] || .01);
    if (target.progress>=1) {
      g.vfx.ring(target.pos,new Color("#65ffdd"),.3,2.4,.48);
      g.vfx.burst(target.pos,new Color("#ffce6e"),12,4);
    }
  }
  return c.targets.length ? c.targets.every(t=>t.progress>=1) : c.elapsed>=c.goal;
}

export function tickStage(g,dt) {
  advanceFloor(g,dt);
  const c=g.challenge;
  if (!c || g.phase!=="hunt" || g.mode!=="playing" || !g.pilot().alive) return;
  c.elapsed+=dt;
  const hero=g.pilot();
  if (c.kind==="storm" && c.elapsed>=c.next && c.next<c.goal-1.6) {
    c.next+=2.7;
    g.pushCircle({uid:"stars"},hero.pos,1.95,1.45,g.threat(9),3);
  }
  if (resolveObjective(g,c,hero,dt)) {
    g.challenge=null;
    if (c.kind==="treasure") g.collectPotion(hero.pos,"power");
    g.beginBoss();
  }
}

// Split at cell edges, emit the union once, and only trim exterior edges.
function surface(layout) {
  const floor=[], trim=[], curb=[];
  const point=(p,y=0)=>[p[0],-p[1],y+layout.heightAt(p[0])];
  function edge(a,b) {
    const dx=b[0]-a[0],dz=b[1]-a[1], d=Math.hypot(dx,dz);
    const inset=(p,h)=>[p[0]-dz*h/d,p[1]+dx*h/d];
    function band(out,w0,y0,w1,y1) {
      const A=point(inset(a,w0),y0),B=point(inset(b,w0),y0),C=point(inset(b,w1),y1),D=point(inset(a,w1),y1);
      out.push(...A,...D,...C,...A,...C,...B);
    }
    if (layout.shape==="terraces") {
      const A=point(a,-layout.heightAt(a[0])-.04), B=point(b,-layout.heightAt(b[0])-.04);
      curb.push(...A,...point(a,.14),...point(b,.14),...A,...point(b,.14),...B);
    }
    band(curb,-.14,-.04,-.11,.15);
    band(curb,-.11,.15,.07,.15);
    band(curb,.07,.15,.12,.01);
    band(trim,.12,.03,.29,.03);
    band(trim,.43,.03,.47,.03);
  }
  if (layout.points.length) {
    layout.points.forEach((p,i,arr)=>{
      const next=arr[(i+1)%arr.length];
      floor.push(0,0,0,...point(next),...point(p));
      edge(p,next);
    });
  } else {
    const cuts=i=>Array.from(new Set(layout.boxes.flatMap(b=>[b[i],b[i+2]]))).sort((a,b)=>a-b);
    const xs=cuts(0),zs=cuts(1);
    if (layout.shape==="terraces") xs.splice(1,0,-6.3,-3,3,6.3);
    const filled=(i,j)=>layout.contains({x:(xs[i]+xs[i+1])*.5,z:(zs[j]+zs[j+1])*.5});
    for (let i=0;i<xs.length-1;i++) for (let j=0;j<zs.length-1;j++) {
      if (!filled(i,j)) continue;
      const a=[xs[i],zs[j]],b=[xs[i+1],zs[j]],c=[xs[i+1],zs[j+1]],d=[xs[i],zs[j+1]];
      floor.push(...point(a),...point(c),...point(b),...point(a),...point(d),...point(c));
      if (!filled(i,j-1)) edge(a,b);
      if (!filled(i+1,j)) edge(b,c);
      if (!filled(i,j+1)) edge(c,d);
      if (!filled(i-1,j)) edge(d,a);
      if (layout.shape==="terraces" && i>0) {
        const e=[a[0]+.08,a[1]],f=[d[0]+.08,d[1]];
        trim.push(...point(a,.025),...point(f,.025),...point(e,.025),
          ...point(a,.025),...point(d,.025),...point(f,.025));
      }
    }
  }
  function geo(data) {
    const mesh=new Geometry(),uv=[];
    for (let i=0;i<data.length;i+=3) uv.push(.5+data[i]/24.7,.5+data[i+1]/24.7);
    mesh.setAttribute("position",new Attribute(new Float32Array(data),3));
    mesh.setAttribute("uv",new Attribute(new Float32Array(uv),2));
    mesh.computeVertexNormals();
    return mesh;
  }
  return [geo(floor),geo(trim),geo(curb)];
}

export function arenaView(floor,ring,wall,seal) {
  let shape="circle";
  const original=[floor.geometry,ring.geometry,wall.geometry];
  const meshes=[floor,ring,wall];
  const gem=new Gem(.47,0), hoop=new Ring(.91,1,32);
  const glow=new Basic({color:"#51ffea",toneMapped:false}), gold=new Basic({color:"#ffe272",toneMapped:false});
  const outline=new Mesh(ring.geometry,new Basic({color:"#ff883c",toneMapped:false}));
  outline.rotation.x=-Math.PI/2;
  outline.position.y=.055;
  outline.visible=false;
  floor.parent.add(outline);
  const markers=[];
  return (game)=>{
    if (game.party && game.wave!==game.layoutWave) setStage(game);
    const next=game.mode==="title" ? "circle" : game.layout?.shape || "circle";
    if (shape!==next) {
      const replacement=next==="circle" ? original : surface(buildArena(next));
      meshes.forEach((mesh,i)=>{
        if (shape!=="circle") mesh.geometry.dispose();
        mesh.geometry=replacement[i];
      });
      wall.rotation.x=-Math.PI/2;
      wall.position.y=next==="circle" ? .12 : 0;
      ring.position.y=next==="circle" ? .06 : 0;
      outline.geometry=ring.geometry;
      for (const {halo} of markers) {
        if (next==="terraces") groundWarning(game.scene,halo);
      }
      for (const mesh of meshes) {
        mesh.scale.set(1,1,1);
        mesh.rotation.z=0;
      }
      seal.rotation.z=0;
      seal.scale.setScalar(next==="circle" ? 1 : next==="labyrinth" ? .18 : next==="terraces" ? .25 : .42);
      shape=next;
    }
    const m=next!=="circle" && game.layout.motion;
    outline.visible=!!m?.warning && game.phase==="hunt";
    if (m) {
      for (const mesh of meshes) {
        mesh.rotation.z=-m.angle;
        mesh.scale.set(m.scale,m.scale,1);
      }
      seal.rotation.z=-m.angle;
      if (outline.visible) {
        outline.material.color.set(Math.sin(10*m.time)>0?"#ff7733":"#ffdc67");
        outline.scale.set(m.nextScale,m.nextScale,1);
        outline.rotation.z=-m.angle-(next==="rotating"?Math.PI/18:0);
      }
    }
    const c=game.mode==="playing" && game.phase==="hunt" && game.challenge;
    const count=c ? c.targets.length : 0;
    while (markers.length<count) {
      const stone=new Mesh(gem,gold), halo=new Mesh(hoop,glow);
      halo.rotation.x=-Math.PI/2;
      game.scene.add(stone,halo);
      groundWarning(game.scene,halo);
      markers.push({stone,halo});
    }
    for (let i=0;i<markers.length;i++) {
      const {stone,halo}=markers[i], t=i<count && c.targets[i];
      stone.visible=halo.visible=!!t && t.progress<1;
      if (!stone.visible) continue;
      halo.position.copy(t.pos); halo.position.y=.09;
      const range={hold:2.75,crystal:2.4,elites:.94,escort:i===0?3.2:.6};
      halo.scale.setScalar(range[c.kind]||1.55);
      stone.position.copy(t.pos);
      stone.position.y=game.layout.heightAt(t.pos.x)+(t.unit?2.85:1)+.11*Math.sin(game.simClock*2+i);
      stone.rotation.y=game.simClock*1.8;
      stone.scale.y=1.55*(1-t.progress);
    }
    const level=terrain.get(game.scene);
    if (level) for (const [mesh,alert] of level.alerts) if (mesh.visible) alert.conform();
  };
}
