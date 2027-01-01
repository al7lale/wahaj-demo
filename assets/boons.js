// Market goods in the arena: hero stats, weapon glow, aura, potions and their effects.
// Solo only. Party and server rounds keep their own balance, and their heroes are left alone.
import {wearOf,totals,ware} from "./wares.js";
import {en,tr} from "./locale.js";
import {weaponShape} from "./seats.js";
import {resting} from "./rounds.js";
import {
  Et as Geometry, yt as Attribute, Yn as Shader, ne as Mesh, Qe as Group, ie as Color, R as Vec,
  at as DoubleSide, $t as Additive
} from "./three-runtime.js";
import {aura as pulse} from "./balance.js";
const tau=Math.PI*2;
// teamRun is set before the party object exists, so its host is never outfitted as a solo hero.
export const solo=g=>!g.party&&!g.teamRun&&!g.authoritative;

// --------------------------------------------------------------- geometry
// One draw call for a whole aura. layer 0: ground seal, 1: rising veil, 2: orbiting motes.
function auraGeometry(){
  const position=[],uv=[],layer=[],index=[];
  const add=(list,cells)=>{const at=position.length/3;for(const [x,y,z,u,v,l] of list){position.push(x,y,z);uv.push(u,v);layer.push(l)}for(const i of cells)index.push(at+i)};
  const e=2.05;
  add([[-e,0,-e,0,0,0],[e,0,-e,1,0,0],[e,0,e,1,1,0],[-e,0,e,0,1,0]],[0,2,1,0,3,2]);
  const n=36,ring=[],cells=[];
  for(let i=0;i<=n;i++){
    const a=i*tau/n;
    for(const v of [0,1])ring.push([Math.sin(a)*(1.12+.16*v),v*1.05,Math.cos(a)*(1.12+.16*v),i/n,v,1]);
    if(i){const k=i*2;cells.push(k-2,k-1,k+1,k-2,k+1,k)}
  }
  add(ring,cells);
  // Motes store their orbit in position (angle, phase, radius) and expand in the vertex shader.
  for(let i=0;i<14;i++){
    const q=[i*2.39996,(i*.618)%1,1+.42*((i*.37)%1)];
    add([[0,0],[1,0],[1,1],[0,1]].map(([u,v])=>[...q,u,v,2]),[0,1,2,0,2,3]);
  }
  const g=new Geometry();
  g.setAttribute("position",new Attribute(new Float32Array(position),3));
  g.setAttribute("uv",new Attribute(new Float32Array(uv),2));
  g.setAttribute("layer",new Attribute(new Float32Array(layer),1));
  g.setIndex(index);g.computeBoundingSphere();return g;
}
let auraShape;
const noise=`
  float hash21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
  float grain(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash21(i),hash21(i+vec2(1.,0.)),f.x),mix(hash21(i+vec2(0.,1.)),hash21(i+1.),f.x),f.y);}`;
const uniforms=(tint,trim,style)=>({tint:{value:new Color(tint)},trim:{value:new Color(trim)},style:{value:style},clock:{value:0},beat:{value:0}});
function auraMaterial(item){
  const m=new Shader({
    uniforms:uniforms(item.tint,item.trim,item.style),transparent:true,depthWrite:false,premultipliedAlpha:true,side:DoubleSide,toneMapped:false,
    vertexShader:`attribute float layer;uniform float clock,beat,style;varying vec2 vUv;varying float vLayer,vFade;
      void main(){vUv=uv;vLayer=layer;vFade=1.;
        if(layer>1.5){
          float rise=fract(position.y+clock*(.22+.1*fract(position.x)));
          float a=position.x+clock*(style>2.5&&style<3.5?2.6:.9)+rise*1.4;
          vec3 c=vec3(sin(a)*position.z,.1+rise*1.75,cos(a)*position.z);
          vec4 view=modelViewMatrix*vec4(c,1.);
          float size=(.075+.07*fract(position.x*3.7))*(1.+beat*.6);
          view.xy+=(uv-.5)*2.*size;vFade=smoothstep(0.,.15,rise)*(1.-smoothstep(.6,1.,rise));
          gl_Position=projectionMatrix*view;return;
        }
        vec3 p=position;if(layer>.5)p.xz*=1.+beat*.22;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    // The centre stays clear so the player's white ring is always readable.
    fragmentShader:`${noise}
      uniform vec3 tint,trim;uniform float clock,beat,style;varying vec2 vUv;varying float vLayer,vFade;
      float line(float d,float w){return smoothstep(w,0.,abs(d));}
      void main(){
        vec3 tone=linearToOutputTexel(vec4(tint,1.)).rgb,light=linearToOutputTexel(vec4(trim,1.)).rgb;
        float glow=0.,hot=0.;
        if(vLayer<.5){
          vec2 q=(vUv-.5)*2.;float r=length(q);if(r>1.||r<.44)discard;
          float a=atan(q.y,q.x+1e-5),keep=smoothstep(.45,.56,r)*smoothstep(1.,.86,r);
          float wrap=abs(fract(a/6.28318+clock*.03)-.5)*2.;
          if(style<.5){float f=grain(vec2(wrap*26.,r*7.-clock*1.9));glow=smoothstep(.35,.95,f+.35-abs(r-.66))*.95;hot=line(r-.6,.02)+smoothstep(.75,1.,f)*.5;}
          else if(style<1.5){float w=sin(r*34.-clock*4.2+sin(a*5.+clock)*.9);glow=smoothstep(.35,1.,w)*.75;hot=smoothstep(.86,1.,w)*.7+line(r-.58,.012);}
          else if(style<2.5){float t=a+clock*.25,p=.66+.15*cos(t*7.);glow=line(r-p,.075)*.75+.35*smoothstep(p,.5,r);hot=line(r-p,.018)+line(r-.57,.01)*.8;}
          else if(style<3.5){float z=abs(fract(a*1.9099+clock*.35)-.5)*2.,j=grain(vec2(wrap*40.,floor(clock*11.)))-.5;glow=line(r-.66-z*.1-j*.12,.09)*.8;hot=line(r-.66-z*.1-j*.12,.018)*1.2+line(r-.9,.01)*.6;}
          else if(style<4.5){float ray=pow(max(1e-4,abs(cos(a*8.+clock*.4))),14.);glow=ray*smoothstep(1.,.55,r)*.9+line(r-.58,.05)*.7;hot=line(r-.58,.014)+line(r-.8,.008)*.5;}
          else{float t=a-clock*.22,ray=pow(max(1e-4,abs(cos(t*6.))),7.),fine=pow(max(1e-4,abs(cos(t*12.))),20.);glow=ray*smoothstep(.98,.55,r)*.85+line(r-.57,.05)*.6;hot=line(r-.57,.013)+line(r-.74,.009)+fine*line(r-.84,.05)*.9;}
          float pulse=line(r-mix(.5,1.,1.-beat),.05)*beat;
          glow=glow*keep*(.78+.1*sin(clock*2.4))+pulse*.9;hot=hot*keep+pulse*.6;
        }else if(vLayer<1.5){
          float turn=fract(vUv.x+clock*.05),wrap=abs(turn-.5)*2.,v=vUv.y;
          float f=grain(vec2(wrap*(style>2.5&&style<3.5?46.:24.),v*2.6-clock*(style<.5?2.2:1.1)));
          float shape=smoothstep(v*.85+.12,v*.85+.5,f+.12);
          glow=shape*(1.-v)*(1.-v)*(.5+beat*.6);hot=smoothstep(.8,1.,f)*(1.-v)*.35;
        }else{
          vec2 q=(vUv-.5)*2.;float r=length(q),star=max(0.,1.-abs(q.x)-abs(q.y));
          glow=(star*.8+exp(-r*r*7.)*.7)*vFade;hot=smoothstep(.55,1.,star)*vFade;
        }
        vec3 c=tone*glow+mix(light,vec3(1.),.35)*hot;
        float cover=clamp(glow*(style>3.5&&style<4.5?.75:.42)+hot*.5,0.,.85);
        if(cover+glow<.004)discard;
        gl_FragColor=vec4(c,cover);
      }`
  });
  m.userData.owned=true;return m;
}
// The shell hugs whatever weapon the hero carries: same silhouette, pushed out along its normals.
const shells=new Map(),point=new Vec(),normal=new Vec(),local=new Group().matrix.clone(),inverse=local.clone();
function shellGeometry(hero,shape){
  const key=hero.job+"/"+shape.name;
  if(shells.has(key))return shells.get(key);
  const position=[],normals=[];
  shape.updateMatrixWorld(true);
  inverse.copy(shape.matrixWorld).invert();
  // The weapon's own silhouette only. Ornaments change between heroes and saves, this shell is shared.
  const own=[],collect=part=>{if(part.name==="weapon-seat")return;own.push(part);part.children.forEach(collect)};
  collect(shape);
  own.forEach(part=>{
    const g=part.isMesh&&part.geometry,pos=g?.attributes.position,nor=g?.attributes.normal;
    if(!pos||!nor||part.isSkinnedMesh)return;
    local.multiplyMatrices(inverse,part.matrixWorld);
    const n=g.index?g.index.count:pos.count;
    for(let i=0;i<n;i++){
      const at=g.index?g.index.getX(i):i;
      point.fromBufferAttribute(pos,at).applyMatrix4(local);
      normal.fromBufferAttribute(nor,at).transformDirection(local);
      position.push(point.x,point.y,point.z);normals.push(normal.x,normal.y,normal.z);
    }
  });
  if(!position.length)return null;
  const g=new Geometry();
  g.setAttribute("position",new Attribute(new Float32Array(position),3));
  g.setAttribute("normal",new Attribute(new Float32Array(normals),3));
  g.computeBoundingSphere();shells.set(key,g);return g;
}
function shellMaterial(item){
  const m=new Shader({
    uniforms:uniforms(item.tint,"#ffffff",item.flow),transparent:true,depthWrite:false,blending:Additive,side:DoubleSide,toneMapped:false,
    vertexShader:`uniform float clock,style;varying vec3 vNormal,vView,vAt;
      void main(){vAt=position;float swell=.028+.014*sin(clock*5.+position.y*9.);
        vec4 view=modelViewMatrix*vec4(position+normal*swell,1.);vNormal=normalize(normalMatrix*normal);vView=-view.xyz;gl_Position=projectionMatrix*view;}`,
    fragmentShader:`${noise}
      uniform vec3 tint;uniform float clock,style;varying vec3 vNormal,vView,vAt;
      void main(){
        float rim=1.-abs(dot(normalize(vNormal),normalize(vView)));
        float speed=style<.5?2.4:style<1.5?5.:style<2.5?.7:style<3.5?1.3:1.8;
        float f=grain(vec2((vAt.x+vAt.z)*7.,vAt.y*6.-clock*speed));
        float band=style>.5&&style<1.5?smoothstep(.1,0.,abs(fract(vAt.y*1.3-clock*1.6)-.5)-.02):smoothstep(.55,.9,f);
        float a=(rim*rim*.75+band*.5+.12)*smoothstep(-.35,.25,vAt.y+.25);
        vec3 tone=linearToOutputTexel(vec4(tint,1.)).rgb;
        gl_FragColor=vec4(mix(tone,vec3(1.),clamp(band*rim*.8,0.,.7))*a,a);
      }`
  });
  m.userData.owned=true;return m;
}

// ------------------------------------------------------------------- hero
export function undress(hero){
  for(const part of hero.wareParts||[]){part.removeFromParent();part.material.dispose()}
  hero.wareParts=[];hero.halo=null;
}
// Visuals only. Safe for menu previews because it never touches stats.
export function dressWares(hero,wear){
  undress(hero);
  const weapon=ware(wear?.weapon),aura=ware(wear?.aura);
  if(weapon){
    for(const hand of ["handslotr","handslotl"]){
      const shape=weaponShape(hero.rig.getObjectByName(hand)?.getObjectByName("chosen-weapon"));
      const geometry=shape&&shellGeometry(hero,shape);
      if(!geometry)continue;
      const glow=new Mesh(geometry,shellMaterial(weapon));
      glow.name="ware-weapon";glow.renderOrder=5;shape.add(glow);hero.wareParts.push(glow);
    }
    // A bought strike trail or royal outfit keeps its own colour.
    if(!hero.customTrail&&!hero.trail)hero.trail=new Color(weapon.tint);
  }
  if(aura){
    const halo=hero.halo=new Mesh(auraShape??=auraGeometry(),auraMaterial(aura));
    halo.name="ware-aura";halo.renderOrder=2;halo.frustumCulled=false;
    hero.root.add(halo);hero.wareParts.push(halo);
  }
}
const turn=new Vec();
// Keep the seal flat on the floor while the hero leans, rolls or hops.
export function tendWares(hero,clock,calm=false){
  if(!hero.wareParts?.length)return;
  const time=calm?clock*.2:clock;
  for(const part of hero.wareParts)part.material.uniforms.clock.value=time%997;
  const halo=hero.halo;
  if(!halo)return;
  halo.visible=hero.alive!==false;
  halo.material.uniforms.beat.value=Math.max(0,Math.min(1,((hero.pulseEnd||0)-clock)/.5));
  halo.quaternion.copy(hero.root.quaternion).invert();
  halo.position.copy(turn.set(0,(.06-(hero.hop||0)-(hero.hover||0))/(hero.scale||1),0)).applyQuaternion(halo.quaternion);
}
// Called once per run, right after the hero is outfitted and before gear is measured.
export function equipWares(g,hero){
  undress(hero);hero.boons=null;hero.pulseEnd=0;hero.nextPulse=0;
  g.brews={};g.sipReady=0;g.risen=false;
  if(!solo(g))return;
  const wear=wearOf(g.account.state);
  dressWares(hero,wear);
  // In Power & Challenge the wares are only worn for show. The empty sheet stays, because potions use it.
  const t=hero.boons=totals(resting(g)?null:wear);
  hero.maxHp=Math.round(hero.maxHp*(1+t.hp));hero.speed*=1+t.speed;hero.cdMax*=1-t.haste;
}

// ----------------------------------------------------------------- combat
const brewing=(g,id)=>(g.brews?.[id]||0)>g.simClock;
export const brewLeft=(g,id)=>Math.max(0,(g.brews?.[id]||0)-g.simClock);
export const boonAttack=g=>1+(solo(g)&&g.active().boons?.atk||0);
export const boonCrit=g=>solo(g)&&g.active().boons?.crit||0;
export const brewAttack=g=>brewing(g,"fury")?1+ware("fury").atk:1;
export const brewSpeed=g=>brewing(g,"zephyr")?1+ware("zephyr").speed:1;
export function boonGuard(g,hero,damage){
  if(hero!==g.active()||!hero.boons||damage<=0)return damage;
  const kept=(1-hero.boons.guard)*(brewing(g,"stone")?1-ware("stone").guard:1);
  return kept<1?Math.max(1,Math.round(damage*kept)):damage;
}
const lift=(v,y)=>new Vec(v.x,y,v.z);
function mend(g,hero,part){
  const gain=Math.min(hero.maxHp-hero.hp,Math.max(1,Math.round(hero.maxHp*part)));
  if(gain<=0)return;
  hero.hp+=gain;g.vfx.number(lift(hero.pos,1.8),"+"+Math.round(gain),"heal");
}
export function boonKill(g){
  const hero=g.active();
  if(solo(g)&&hero.alive&&hero.boons?.leech)mend(g,hero,hero.boons.leech);
}
export const pulseEvery=pulse.every,pulseReach=pulse.reach;
export function tickWares(g){
  const hero=g.active(),power=hero.boons?.aura;
  if(!power||!solo(g)||!hero.alive||g.pilot()!==hero||g.inspecting||g.phase==="celebrate"||g.simClock<hero.nextPulse)return;
  const near=g.enemies.filter(e=>e.alive&&e.team!=="ally"&&!e.node&&!e.buried&&!(e.shields>0)&&g.dist(e.pos,hero.pos)<pulseReach+(e.radius||0)*.5).slice(0,8);
  // Hold the charge until something is in reach, then burn.
  if(!near.length)return;
  hero.nextPulse=g.simClock+pulseEvery;hero.pulseEnd=g.simClock+.5;
  const tint=hero.halo?.material.uniforms.tint.value??hero.accent;
  g.vfx.ring(hero.pos,tint,.6,pulseReach,.36);
  for(const foe of near)g.damage(foe,power,hero.pos,0,0,0,0,tint,null,false);
}

// ---------------------------------------------------------------- potions
export const sipWait=5;
// Returns "" on success, otherwise a short reason for the player.
export function drink(g,id){
  const item=ware(id),hero=g.active(),stock=g.account.state.market?.stock?.[id]||0;
  if(item?.kind!=="potion"||item.auto||!stock||!solo(g)||g.training||g.mode!=="playing"||g.paused||g.reading||g.offerId||g.soulT>0||!hero.alive||g.pilot()!==hero)return "unavailable";
  if(g.simClock<(g.sipReady||0))return tr("انتظر لحظة");
  if(item.heal&&hero.hp>=hero.maxHp)return tr("صحتك كاملة");
  // Spend first. If the save fails the bottle stays full and nothing happens.
  if(!g.account.market({type:"drink",id}))return tr("تعذّر الحفظ");
  g.sipReady=g.simClock+sipWait;
  if(item.heal)mend(g,hero,item.heal);
  if(item.time)g.brews[id]=g.simClock+item.time;
  if(id==="zephyr")hero.cd=hero.secondCd=0;
  const tint=new Color(item.tint);
  g.vfx.burst(lift(hero.pos,.9),tint,18,4);g.vfx.ring(hero.pos,tint,.25,2.2,.45);
  g.vfx.popup(lift(hero.pos,2),item[en?"en":"ar"]);
  g.tone?.(.16,420,980,"sine",.09);g.tone?.(.3,840,1260,"triangle",.07,.1);
  return "";
}
// A feather catches the killing blow. Once per run, and only if the save accepts it.
export function rise(g,hero){
  if(hero!==g.active()||hero.kind!=="hero"||!solo(g)||g.training||g.risen||!g.account.state.market?.stock?.phoenix)return false;
  if(!g.account.market({type:"drink",id:"phoenix"}))return false;
  g.risen=true;hero.hp=Math.max(1,Math.round(hero.maxHp*ware("phoenix").heal));
  hero.anim="idle";hero.swing=null;hero.stagger=0;hero.iFrame=2;
  const tint=new Color("#ffb52e");
  g.vfx.shockwave(hero.pos,tint,4.2);g.vfx.burst(lift(hero.pos,1),tint,30,7);g.vfx.ring(hero.pos,tint,.3,3.8,.7);
  for(const foe of g.enemies)if(foe.alive&&foe.team!=="ally"&&!foe.node&&g.dist(foe.pos,hero.pos)<4)g.damage(foe,20,hero.pos,7,.5,2,0,tint,null,false);
  g.banner("",ware("phoenix")[en?"en":"ar"],tr("نهضت من جديد!"),1.6);
  for(const [i,f] of [330,495,740,1110].entries())g.tone?.(.4,f,f*1.02,"triangle",.1,i*.09);
  return true;
}
