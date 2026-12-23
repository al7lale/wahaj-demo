import {Et as Geometry,yt as Attribute,De as Material,ne as Mesh,ie as Color,at as DoubleSide,R as Vec,Qe as Group} from "./three-runtime.js";
import {en} from "./locale.js";

// Walk coordinates: d increases away from the classic camera, x spans the road.
const k=Math.SQRT1_2, point=(d,x)=>new Vec((28-d+x)*k,0,(28-d-x)*k);
const text=(ar,eng)=>en?eng:ar;
const routes=[
 [[6,-2,"التقِ براوي المنارات","Meet the keeper"],[15,3,"خذ الفتيل من الدار","Collect the wick"],[26,-3,"أشعل فانوس الجسر","Light the bridge"],[38,3,"اعبر إلى الطفلة","Find the child"],[52,0,"أعد النور إلى المنارة","Relight the beacon"]],
 [[7,2,"تتبّع أثر الطفلة","Follow the footprints"],[16,-3,"خذ ضوء المرآة","Take the light"],[27,3,"اعكسه في الظل","Reflect it into shade"],[40,-3,"حرّر ظلّ الطفلة","Free the shadow"],[52,0,"قابل حارس المرآة","Meet the warden"]],
 [[7,-3,"افتح باب الحيّ","Enter the district"],[17,3,"أنقذ عابر السبيل","Rescue the traveler"],[28,-3,"أنقذ ابنة الحارس","Rescue the child"],[41,3,"أرشدهم عبر الجمر","Cross the fire"],[52,0,"أدخلهم الملجأ","Reach the shelter"]],
 [[6,3,"خذ شعلة القرية","Take the flame"],[17,-3,"اجمع ظلّ الغابة","Collect the shade"],[29,3,"حرّر ذاكرة المدينة","Free the memory"],[40,-2,"وحّد النصفين","Reunite both halves"],[52,0,"واجه قيد الكسوف","Face the eclipse"]]
];
const gold=new Color("#ffe889");
const themes=[
 [0x845c49,0xc8935d,0xf2b574,0x9a3c35,0xffda74],
 [0x274949,0x614449,0x18665d,0x4ac38a,0x9df6ff],
 [0x382b40,0x70505b,0x503b49,0x8a3730,0xff753c],
 [0x161734,0x403668,0x3d2969,0x7259ad,0xf7c765]
];
// Batch colored solids. Separate moving actors, gates and beacon reuse the same material.
function sculpt(material,build){
 const pos=[],rgb=[];
 function tri(a,b,c,color,light){
  pos.push(...a,...b,...c);
  const col=new Color(color).multiplyScalar(light);
  for(let j=0;j<3;j++)rgb.push(col.r,col.g,col.b);
 }
 // Flat motifs need only two triangles, batched with the road.
 function tile(x,y,z,w,d,tint,light=1){
  const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],c=[x+w/2,y,z+d/2],e=[x-w/2,y,z+d/2];
  tri(a,b,c,tint,light);tri(c,e,a,tint,light);
 }
 function stone(x,y,z,r,h,top,tint,n=8,depth=1){
  const pt=(j,high)=>{const a=(j+.5)*Math.PI*2/n,rr=high?top:r;
   return [x+Math.sin(a)*rr,y+(high?h:0),z+Math.cos(a)*rr*depth]};
  for(let i=0;i<n;i++){
   const a=pt(i,false),b=pt(i+1,false),c=pt(i+1,true),d=pt(i,true),light=.68+.22*Math.cos(i*6.28/n);
   tri(a,b,c,tint,light);
   if(top){tri(a,c,d,tint,light);tri(c,d,[x,y+h,z],tint,1)}
  }
 }
 function box(x,y,z,w,h,d,tint){stone(x,y,z,w*k,h,w*k,tint,4,d/w)}
 build(stone,box,tile);
 const geo=new Geometry();
 geo.setAttribute("position",new Attribute(new Float32Array(pos),3));
 geo.setAttribute("color",new Attribute(new Float32Array(rgb),3));
 return new Mesh(geo,material);
}
function village(wave,steps){
 const [earth,road,wall,roof,glow]=themes[wave-1];
 const mat=new Material({vertexColors:true,side:DoubleSide});
 const root=new Group(),world=new Group();
 world.rotation.y=Math.PI/4;root.add(world);
 const terrain=sculpt(mat,(s,b,tile)=>{
  b(0,-.28,0,120,.27,120,earth);
  // Narrow bridge between two quays.
  b(0,0,0,36,.025,17,wave===3?0xef5122:0x29758a);
  for(let i=-10;i<=66;i++){
   const z=28-i,bridge=Math.abs(z)<9;
   const half=bridge?4.5:5.5;
   tile(0,.03,z,2*half,1.01,earth,.66);
   const blocks=bridge?2:wave===4?3:5;
   const grain=bridge?0x905135:road;
   for(let j=0;j<blocks;j++){
     const w=half*2/blocks,x=(j+.5)*w-half;
     const t=.81+.16*Math.cos(i*9.7+j*7);
     tile(x,.048,z,w-.028,.972,grain,t);
     tile(x,.05,z+.466,w-.06,.028,grain,t+.24);
     if(bridge||j===0||j===blocks-1)tile(x+.19*Math.cos(i),.052,z+.14,w*.46,.036,grain,t*.73);
   }
   if(!bridge&&i%6===0){
     for(const side of [-1,1]){
       const x=side*4.17;
       s(x,.054,z,.54,.012,.54,glow,4);
       s(x,.067,z,.45,.012,.45,earth,4);
       s(x,.08,z,.21,.01,.21,glow,4);
     }
   }
   for(const side of [-1,1]){
    const x=side*(bridge?4.55:5.52);
    b(x,.03,z,.21,.14,1,glow);
    tile(x-side*.38,.053,z,.07,1,glow,.85);
    if(bridge){
      tile(x+side*(1.4+.6*Math.cos(i)),.04,z,1.2,.053,wave===3?0xffcc56:0x73dfea);
      tile(x+side*(3+.7*Math.sin(i)),.04,z+.25,1.6,.06,wave===3?0xff9633:0x47b7c7);
    }
    if(i%3===0){s(x,.04,z,.22,.8,.18,wall);s(x,.84,z,.24,.29,.05,glow)}
    if(bridge){b(x,.56,z,.11,.11,1,wall);continue}
    if(i%4===0){
     const px=side*(7.45+(i%3)*.13),h=2.5+.7*Math.cos(i+side);
     if(wave===2){
      s(px,0,z,.58,h,.31,0x533b38);
      for(let j=0;j<3;j++)s(px,h-1+j*.85,z,1.9-.29*j,2.5,0,j%2?roof:wall);
      for(let j=0;j<5;j++)s(px-side*1.35,0,z+j*.43,.16,.18+j*.09,0,glow);
     }else if(wave===4){
      s(px,0,z,1.18,h,.36,wall);s(px,h,z,.36,1.8,0,glow);
      s(px,h*.35,z,1,.18,1,roof);
     }else{
      b(px,0,z,3.25,h,3.36,wall);s(px,h,z,2.83,1.55,0,roof,4);
      b(px-side*1.65,0,z,.08,1.65,.86,0x2e222c);
      for(const off of [-1,1])b(px-side*1.65,1.16,z+off,.09,.74,.55,glow);
      const face=px-side*1.68;
      for(const edge of [-1,1]){
       b(face,.1,z+edge*1.53,.18,h,.15,earth);
       b(face,1.1,z+edge,.21,.09,.8,earth);
       b(face,1.56,z+edge,.12,.74,.047,roof);
      }
      b(face,1.72,z,.64,.12,1.25,roof);b(face-side*.31,1.69,z,.07,.12,1.3,glow);
      b(px,h-.09,z,3.53,.16,3.6,earth);
      if(wave===1){
       b(face-side*.16,.13,z-1,.42,.42,.86,0x814635);
       for(let j=0;j<4;j++)s(face-side*.19,.53,z-1.3+j*.19,.19,.26,.07,j%2?0x48845a:0x86ad45,5);
       s(face-side*.19,.8,z-1,.1,.07,.075,0xff8570);
      }else{
       s(px+.6,h+.4,z,.37,1.3,0,glow);
       for(let j=0;j<4;j++)s(face-side*.2,.15+j*.24,z+.3+j*.22,.23,.32,.19,earth,5);
      }
     }
     s(px*2,0,z,4,4+h*2,.7,wall,6);
    }
   }
  }
  for(const step of steps){
   s(step.x,.06,28-step.d,1.4,.13,1.4,glow,12);
   s(step.x,.19,28-step.d,1.23,.025,1.23,earth,12);
  }
  for(const x of [-2.8,2.8]){
   s(x,0,-25,.7,5,.48,wall);s(x,5,-25,.8,2,0,glow);
  }
  b(0,4,-25,6,.47,1.25,roof);b(0,4.5,-25,5.8,.09,1,glow);
 });
 world.add(terrain);
 const gates=steps.slice(0,-1).map(step=>{
  const gate=sculpt(mat,(s,b)=>{
   for(let j=-4;j<=4;j++)b(j,0,0,.1,1.65,.14,roof);
   b(0,1.17,0,9.6,.14,.14,glow);b(0,.35,0,9.6,.16,.16,wall);
  });gate.position.z=28-step.d-2.4;world.add(gate);return gate;
 });
 const people=steps.map((step,i)=>{
  const person=(wave===1&&(i===0||i===3))||(wave===3&&(i===1||i===2));
  const obj=sculpt(mat,s=>{
   if(person){
    const robe=i===0?0x2e8999:i===1?0x955795:0xe36b51;
    s(0,.15,0,.44,1,.26,robe);s(0,1.18,0,.29,.46,.28,0xffc49e);
    s(0,.53,0,.4,.08,.39,glow);
    for(const side of [-1,1]){
     s(side*.32,.71,0,.13,.36,.12,robe);
     s(side*.32,.67,0,.09,.1,.095,0xffc49e);
     s(side*.11,1.37,.26,.038,.075,.035,0x301e29,5);
    }
    if(i===0){s(0,1.04,.22,.04,.26,.23,0xffedd1);s(.45,.25,.2,.045,1.33,.04,0x844126);s(.45,1.58,.2,.09,.19,0,glow)}
    s(0,1.55,0,.36,.3,.16,roof);s(0,.94,0,.39,.13,.32,glow);
   }else{
    s(0,.24,0,.32,.69,.17,wall);s(0,.88,0,.36,.13,.36,glow);
    s(0,1.09,0,.01,.54,.33,glow);s(0,1.63,0,.33,.54,0,glow);
   }
  });
  obj.rotation.y=Math.PI/4;obj.position.copy(step.p);root.add(obj);return obj;
 });
 const guide=sculpt(mat,s=>{s(0,.45,0,.01,.4,.33,0xffd647);s(0,.85,0,.33,.26,0,0xfff991)});
 root.add(guide);
 return {root,gates,people,guide,dispose(){
   root.removeFromParent();root.traverse(x=>x.geometry?.dispose());mat.dispose()
 }};
}
export function endTrail(g){
 const s=g.shard;
 if(!s?.road)return;
 s.art.dispose();s.road=false;g.layout=s.layout;
}
export function openTrail(g,s){
 const steps=routes[g.wave-1].map(([d,x,ar,eng])=>({d,x,p:point(d,x),label:text(ar,eng)}));
 Object.assign(s,{road:true,steps,index:0,layout:g.layout,original:g.challenge,art:village(g.wave,steps),followers:[],hazard:1});
 s.label="1/5 · "+steps[0].label;g.challenge=null;g.scene.add(s.art.root);s.v.copy(point(21,-3));
 g.bannerT=g.hintT=0;
 const h=g.pilot();
 h.pos.copy(point(0,0));h.vel.set(0,0,0);h.yaw=-Math.PI*.75;
 for(const ally of g.allies)ally.pos.copy(h.pos);
 g.snapCam=true;
 g.layout={shape:"trail",heightAt:()=>0,waypoint:()=>null,contains:()=>true,
  clamp(p,r=.5){
   const d=Math.max(-2,Math.min(steps[s.index].d+2-r,28-(p.x+p.z)*k));
   const edge=(Math.abs(28-d)<9?4.5:5.45)-r;
   const x=Math.max(-edge,Math.min(edge,(p.x-p.z)*k));
   p.x=(28-d+x)*k;p.z=(28-d-x)*k;
  }};
}
export function walk(g,s,h,dt){
 const {people,gates,guide}=s.art,step=s.steps[s.index];
 s.label=(s.index+1)+"/5 · "+step.label;
 guide.position.copy(h.pos).lerp(step.p,Math.min(1,3/Math.max(.01,step.p.distanceTo(h.pos))));
 guide.position.y=.35+.22*Math.sin(s.elapsed*5);
 if(s.pulse===.7)g.vfx.ring(step.p,gold,.5,1.6,.75);
 for(let i=0;i<gates.length;i++)if(i<s.index)gates[i].position.y=Math.max(-2,gates[i].position.y-dt*5);
 let follow=h.pos;
 for(const npc of s.followers){
  if(npc.position.distanceTo(follow)>1)npc.position.lerp(follow,Math.min(1,dt*5));follow=npc.position;
 }
 if(g.wave>=3&&(s.hazard-=dt)<=0&&s.index>=1){
  s.hazard=1.95;
  g.pushCircle({uid:"firefall"},h.pos.clone(),1.7,1.24,g.threat(8),3);
 }
 if(h.pos.distanceTo(step.p)>1.45)return;
 g.vfx.burst(step.p,gold,12,3);
 if((g.wave===3&&(s.index===1||s.index===2))||(g.wave===1&&s.index===3))s.followers.push(people[s.index]);
 else people[s.index].visible=false;
 s.index++;
 if(s.index<s.steps.length){
  if(s.index===1||s.index===3){
   const news=[
    [["أبي نسيَ ضوء البيت… الفتيل عند النافذة.","Father forgot our lantern. The wick is by the window."],["أسمع صوتها وراء النهر. إنها خائفة من ظلّها.","Her voice is across the river. She fears her shadow."]],
    [["الظلّ سبقها إلى المرآة. لا تطفئه!","Her shadow reached the mirror. Do not snuff it out!"],["أعرف هذا الضحك! ابحث عن نبض الذكرى عند الجسر.","I know that laugh! Seek the memory by the bridge."]],
    [["صوتان تحت الرماد. لن أتركهما هنا.","Two voices beneath the ash. I cannot leave them."],["سنتبعك إلى الملجأ. احذر الجمر!","We will follow you to safety. Watch the embers!"]],
    [["شعلة بلا ظلّ تحرق من يحملها.","A flame without a shadow burns its bearer."],["أرى المدينة في المرآة. النور والظلّ معًا!","The city in the mirror. Light and shade together!"]]
   ];
   g.banner("",text("شظايا الفجر","Dawn shards"),text(...news[g.wave-1][s.index===1?0:1]),2.1);
  }
  if((g.wave===1||g.wave===2)&&s.index===2){
   const foe=g.spawnEnemy("swarmer",h.pos.x-3,h.pos.z-3,"flanker");
   foe.vel.set(0,0,0);
  }
  return;
 }
 endTrail(g);
 for(const foe of g.enemies){g.cancelThreats(foe.uid);foe.alive=false;foe.remove=true}
 for(const shot of g.projectiles)shot.life=0;
 g.cancelThreats("firefall");
 h.pos.set(0,0,0);h.vel.set(0,0,0);g.snapCam=true;
 for(const ally of g.allies)ally.pos.copy(h.pos);
 if(g.wave===3){
  g.challenge=s.original;
  g.banner(text("الملجأ","Shelter"),text("احمِ السكان ١٤ ثانية","Guard for 14 seconds"),text("أبعد الوحوش عن البلورة","Keep enemies away"),2);
 }else g.beginBoss();
}
