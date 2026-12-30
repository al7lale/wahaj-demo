// What makes each weapon's normal strike its own: how the body moves, the shape of light it leaves, what a shot sheds
// on its way, and the mark on whoever is struck. Pictures only: damage, reach and timing stay in combos.js.
//
// Every shape is a fixed mesh for the slash ribbons that already exist, so it needs no program of its own, and every
// mark lives in the shared spark pool, so it adds no draw call. Nothing here is built during a fight.
import {pack} from "./impact.js";
import {ie as Color} from "./three-runtime.js";

const tau=Math.PI*2,sin=Math.sin,cos=Math.cos;
// One band of light. `at` is its bright edge and `side` leads from there to the faint one.
// `from` and `to` are when the light arrives and leaves, layer 1 is the later and dimmer echo.
function band(kit,steps,at,side,layer=0,from=0,to=1){
 const start=kit.position.length/3;
 for(let i=0;i<=steps;i++){
  const f=i/steps,p=at(f),s=side(f);
  for(let k=0;k<3;k++){
   const v=k/2;
   kit.position.push(p[0]+s[0]*(1-v),p[1]+s[1]*(1-v),p[2]+s[2]*(1-v));kit.uv.push(from+(to-from)*f,v);kit.layer.push(layer);
   if(i&&k){const n=start+i*3+k;kit.index.push(n-4,n-1,n,n-4,n,n-3)}
  }
 }
}
// The same band to both sides: a line that is brightest in its middle.
const line=(kit,steps,at,side,...rest)=>{band(kit,steps,at,side,...rest);band(kit,steps,at,f=>side(f).map(v=>-v),...rest)};
const make=draw=>{const kit={position:[],uv:[],layer:[],index:[]};draw(kit);return pack(kit.position,kit.uv,kit.layer,kit.index)};
const swell=f=>Math.max(0,sin(Math.PI*Math.min(1,.04+f*.94)))**.6;
// An arc lying flat around the hero, forward along +X and up along +Z. `lean` tips it about the forward line.
function arc(kit,{angle,width,radius=1,turn=0,lean=0,rise=0,layer=0,grow=swell,steps=28}){
 const spot=(a,r,z)=>{const y=sin(a)*r;return [cos(a)*r,y*cos(lean),y*sin(lean)+z]};
 const at=f=>spot(angle*(f-.5)+turn,radius,rise);
 band(kit,steps,at,f=>{const p=at(f),q=spot(angle*(f-.5)+turn,radius-width*grow(f),rise);return q.map((v,i)=>v-p[i])},layer);
}
// A hoop standing at `z` on the forward line, for shapes that point along +Z.
const hoop=(kit,z,r,width,{layer=0,steps=24,from=0,to=1,bent=()=>1}={})=>
 band(kit,steps,f=>[sin(f*tau)*r*bent(f),cos(f*tau)*r*bent(f),z],f=>[-sin(f*tau)*width,-cos(f*tau)*width,0],layer,from,to);

// ---------------------------------------------------------------- shapes
const shapes={
 // Katana: one hair-thin cut, far longer than the sword's, with a faint second line inside it.
 hair:make(k=>{arc(k,{angle:2.9,width:.085,steps:36});arc(k,{angle:2.3,width:.04,radius:.86,layer:1,steps:28})}),
 hairRing:make(k=>{arc(k,{angle:5.6,width:.085,steps:52});arc(k,{angle:4.6,width:.04,radius:.84,layer:1,steps:44})}),
 // Axe: a slab of light as deep as the axe head.
 slab:make(k=>{arc(k,{angle:1.9,width:.6,grow:f=>.35+.65*swell(f)});arc(k,{angle:1.6,width:.3,rise:.13,radius:.95,layer:1})}),
 slabRing:make(k=>{arc(k,{angle:4.9,width:.52,grow:f=>Math.min(1,f*1.5)*swell(f),steps:44});arc(k,{angle:4.2,width:.28,rise:.13,radius:.94,layer:1,steps:36})}),
 // Spear: a needle through three closing rings.
 needle:make(k=>{
  const at=f=>[0,0,f*1.1-.55],w=f=>.14*sin(Math.PI*Math.min(1,.15+f*.85));
  line(k,12,at,f=>[w(f),0,0]);line(k,12,at,f=>[0,w(f),0]);
  for(const [i,r] of [.34,.25,.16].entries())hoop(k,-.2+i*.24,r,.09,{layer:i&1,from:.3+i*.2,to:.45+i*.2});
 }),
 tip:make(k=>arc(k,{angle:2.5,width:.17,steps:30})),
 // Claws: three furrows side by side.
 rake:make(k=>{for(const [i,r] of [1,.79,.58].entries())arc(k,{angle:2-i*.12,width:.2,radius:r,turn:.1*(i-1),rise:.05*i,steps:18})}),
 rakeRing:make(k=>{for(const [i,r] of [1,.8,.6].entries())arc(k,{angle:4.8,width:.18,radius:r,turn:.35*i,rise:.05*i,steps:36})}),
 // Scythe: a moon that is thin where it starts and hooks inward where it ends.
 moon:make(k=>{const hook=f=>Math.max(0,sin(Math.PI*Math.min(1,f**1.9)));arc(k,{angle:2.7,width:.58,grow:hook,steps:34});arc(k,{angle:2.4,width:.22,radius:.72,rise:.1,grow:hook,layer:1})}),
 moonRing:make(k=>{for(const turn of [0,Math.PI])arc(k,{angle:2.7,width:.55,turn,grow:f=>Math.max(0,sin(Math.PI*Math.min(1,f**1.9))),steps:30})}),
 // Twin suns: two wings that cross in front.
 wings:make(k=>{for(const lean of [-.85,.85])arc(k,{angle:2.1,width:.3,lean,steps:22})}),
 wingsRing:make(k=>{for(const lean of [-.3,.3])arc(k,{angle:5.2,width:.22,lean,steps:42})}),
 // Dagger: a short jagged slit close to the body.
 slit:make(k=>{
  const path=[[.3,-.5],[1.05,-.2],[.5,.1],[1.15,.55]],at=f=>{const s=Math.min(2.999,f*3),i=s|0,t=s-i;return [path[i][0]+(path[i+1][0]-path[i][0])*t,path[i][1]+(path[i+1][1]-path[i][1])*t,.3*(f-.5)]};
  line(k,21,at,f=>[-.05*swell(f),.17*swell(f),.05*swell(f)]);
 }),
 slitRing:make(k=>{for(let i=0;i<4;i++)arc(k,{angle:1.15,width:.2,turn:i*tau/4,radius:1-.14*(i&1),steps:12})}),
 // Orbit wheel: the wheel itself flies past, inside the thin line of its orbit.
 wheel:make(k=>{
  for(const [r,w,layer] of [[.34,.1,0],[.2,.05,1]])band(k,30,f=>[.68+cos(f*tau)*r,sin(f*tau)*r,.1*sin(f*tau)],f=>[-cos(f*tau)*w,-sin(f*tau)*w,0],layer);
  arc(k,{angle:2,width:.05,steps:20});
 }),
 orbits:make(k=>{for(const [i,lean] of [-.34,0,.34].entries())arc(k,{angle:5.9,width:.07+.05*(i===1),radius:1-.13*i,lean,turn:i*2,steps:48})}),
 // Water lash: a wave that runs out along the ground of the strike and curls at its end.
 wave:make(k=>{
  const at=(f,s)=>[f*1.02,s*.24*sin(f*9)*(.35+f)+.1*f*f,.07*cos(f*9)];
  band(k,36,f=>at(f,1),f=>[0,.36*swell(f),-.12]);band(k,36,f=>at(f,-1),f=>[0,-.2*swell(f),.08],1);
 }),
 // Mirror fan: five separate panes that light one after another.
 panes:make(k=>{for(let i=0;i<5;i++){const a=(i-2)*.42,c=cos(a),s=sin(a);
  line(k,4,f=>[c*(.36+.64*f),s*(.36+.64*f),.03*(i&1)],f=>{const w=.15*(1-Math.abs(f*1.6-.8)**1.5);return [-s*w,c*w,0]},0,.08+i*.16,.24+i*.16)}}),
 panesRing:make(k=>{for(let i=0;i<9;i++){const a=i*tau/9,c=cos(a),s=sin(a);
  line(k,4,f=>[c*(.46+.54*f),s*(.46+.54*f),.05*(i&1)],f=>{const w=.15*(1-Math.abs(f*1.6-.8)**1.5);return [-s*w,c*w,0]},0,.05+i*.09,.18+i*.09)}}),

 // Shots leave their shape at the hand, pointing along +Z.
 // Bow: the bent limbs and the string that snapped forward.
 bow:make(k=>{
  band(k,20,f=>{const a=(f-.5)*2.5;return [0,sin(a)*.72,cos(a)*.42-.25]},f=>[0,0,-.3*swell(f)]);
  line(k,8,f=>[0,0,f*1.3-.2],f=>[.1*(1-f),.1*(1-f),0],0,.3,.9);
 }),
 // Throwing stars: a pinwheel of four hooks.
 pinwheel:make(k=>{for(let i=0;i<4;i++)band(k,10,f=>{const a=i*tau/4+f*1.5,r=.12+.5*f;return [cos(a)*r,sin(a)*r,.1*f]},f=>{const a=i*tau/4+f*1.5;return [-sin(a)*.24*swell(f),cos(a)*.24*swell(f),0]})}),
 // Frost staff: a six-sided seal with a spoke to every corner.
 seal:make(k=>{
  const flat=f=>{const a=((f*6)%1-.5)*tau/6;return cos(tau/12)/cos(a)};
  hoop(k,0,.72,.17,{steps:36,bent:flat});hoop(k,.16,.42,.1,{steps:36,bent:flat,layer:1});
  for(let i=0;i<6;i++){const a=(i+.5)*tau/6;line(k,3,f=>[sin(a)*(.16+.44*f),cos(a)*(.16+.44*f),.05],f=>[cos(a)*.07,-sin(a)*.07,0],0,.15,.7)}
 }),
 // Bazooka: a blast that opens forward and a shorter one out of the back.
 blast:make(k=>{for(const [n,z,reach,r,w] of [[8,.15,.8,.75,.2],[5,-1.1,-.6,.45,.14]])for(let i=0;i<n;i++){
  const a=i*tau/n,c=cos(a),s=sin(a);line(k,6,f=>[c*r*f**.7,s*r*f**.7,z+reach*f*(1-.25*(i&1))],f=>[-s*w*swell(f),c*w*swell(f),0],i&1)}}),
 // Pulse cannon: arrowheads one behind the other.
 chevrons:make(k=>{for(let i=0;i<3;i++)for(const s of [-1,1])for(const up of [0,1])
  band(k,4,f=>{const q=s*(.62-.13*i)*(1-f),z=i*.42+.34*f;return up?[0,q,z]:[q,0,z]},()=>[0,0,-.22],0,.05+i*.25,.35+i*.25)}),
 // Living branch: a tendril that winds forward and opens two leaves.
 tendril:make(k=>{
  const at=f=>[sin(f*9)*.3*(1-f*.4),cos(f*9)*.3*(1-f*.4),f*1.3-.2];
  line(k,30,at,f=>[.1*swell(f),.1*swell(f),0]);
  for(const s of [-1,1])line(k,6,f=>[s*.6*f,.18*f,.2+.5*f],f=>[0,.24*sin(Math.PI*f),0],0,.35,.8);
 }),
 // Lyre: four strings, each trembling a little later than the one before.
 strings:make(k=>{for(let i=0;i<4;i++)line(k,24,f=>[(i-1.5)*.26*(1+f*.7),.15*sin(f*13+i*1.4)*sin(Math.PI*f),f*1.3-.15],f=>[.05*swell(f),.085*swell(f),0],0,.05*i,.85+.05*i)})
};
export const strokeShapes=()=>Object.values(shapes);

// ---------------------------------------------------------------- weapons
// swing: shapes for a cut, a full turn and a thrust; without one, the plain ribbon of that kind stays.
//  life in seconds, lift above the ground, roll added to the strike's own, sway how far the ribbon turns while it fades.
// shot: the shape at the hand, its size, and what the missile sheds: [seconds between, spark shape, size, life, speed, gravity, pattern].
// body: how the strike is carried. wind and cut scale the wind-up and the follow-through, snap above 1 holds back and then
//  bursts, dip sinks before the blow, lunge goes into it, kick is thrown back by it, sway rolls through it.
// edge: from which share of the weapon's length its own light starts.
// mark: rows of sparks on the one who is struck: [count, spark shape, direction, speed, gravity, drag, size, life, white].
const weapons={
 warrior:{ar:"السيف",en:"Sword",swing:{},body:{wind:1,cut:1.08},edge:.42,mark:[[4,0,"cross",9,0,6,.7,.2,1]]},
 heavy:{ar:"الفأس",en:"Axe",swing:{cut:"slab",turn:"slabRing",life:.42,lift:-.22,sway:.7},body:{wind:1.5,cut:1.12,snap:1.7,dip:.12,sway:.1},edge:.62,mark:[[6,3,"up",6.5,19,.8,.42,.5,0],[1,4,"still",0,0,1,2.6,.22,0]]},
 samurai:{ar:"الكاتانا",en:"Katana",swing:{cut:"hair",turn:"hairRing",life:.2,sway:.35},body:{wind:.55,cut:1.05,snap:.55,dip:.06},edge:.2,mark:[[2,0,"across",15,0,8,1.9,.24,1],[2,0,"across",7,0,7,.8,.3,0]]},
 lancer:{ar:"الرمح",en:"Spear",swing:{cut:"tip",thrust:"needle",life:.24,sway:.6},body:{wind:.8,cut:.7,lunge:.16,snap:.7},wrist:"point",edge:.84,mark:[[5,0,"through",13,0,5,1,.24,1],[1,4,"still",0,0,1,1.1,.16,0]]},
 falcon:{ar:"شمسا الصقر",en:"Twin Suns",swing:{cut:"wings",turn:"wingsRing",thrust:"wings",life:.28,sway:.25},body:{wind:.8,cut:1,sway:.16,rise:.09},edge:.5,mark:[[4,0,"x",9,0,6,.95,.24,1],[3,2,"up",2.6,-4,2.4,.34,.4,0]]},
 dragon:{ar:"مخالب التنين",en:"Dragon Claws",swing:{cut:"rake",turn:"rakeRing",life:.28,sway:.95,roll:.75,lift:.12},body:{wind:.7,cut:1,snap:.6,lunge:.1,dip:.07,sway:.08},edge:.5,mark:[[6,0,"rake",8.5,0,6,.85,.24,0]]},
 tayf:{ar:"الخنجر المعقوف",en:"Hook Dagger",swing:{cut:"slit",turn:"slitRing",life:.19,sway:.2,roll:.5},body:{wind:.5,cut:.95,snap:.5,dip:.16},wrist:"point",edge:.35,mark:[[2,1,"through",2.2,0,3,1.05,.15,1],[4,2,"down",2.4,8,1.5,.2,.32,0]]},
 shadow:{ar:"المنجل",en:"Scythe",swing:{cut:"moon",turn:"moonRing",life:.38,sway:1.5},body:{wind:1.35,cut:1.15,snap:1.4,sway:.15},edge:.5,mark:[[7,2,"back",4.6,-1,1,.42,.4,0],[1,1,"still",0,0,1,1.7,.16,0]]},
 madar:{ar:"عجلة المدار",en:"Orbit Wheel",swing:{cut:"wheel",turn:"orbits",thrust:"wheel",life:.36,sway:1.9},body:{wind:.9,cut:1.1,sway:.12,rise:.07},wrist:"twirl",edge:.6,mark:[[6,2,"round",5,0,2.6,.32,.36,0],[1,4,"still",0,0,1,1.8,.26,0]]},
 tide:{ar:"سوط الموج",en:"Wave Lash",swing:{cut:"wave",turn:"wave",thrust:"wave",life:.34,lift:-.1,sway:.8,flat:true},body:{wind:1.15,cut:1.05,snap:1.25,sway:.2,rise:.05},edge:.45,mark:[[7,2,"up",4.6,15,.7,.26,.5,0],[1,4,"still",0,0,1,1.5,.24,1]]},
 mirror:{ar:"مروحة المرايا",en:"Mirror Fan",swing:{cut:"panes",turn:"panesRing",thrust:"panes",life:.3,sway:.15},body:{wind:.7,cut:.95,snap:.8,rise:.08,sway:-.12},edge:.3,mark:[[8,3,"burst",6.4,9,1.4,.32,.42,1]]},
 archer:{ar:"القوس",en:"Bow",shot:{form:"bow",size:1.3,shed:[.03,0,.5,.16,-2,0,"trail"]},body:{wind:1.5,cut:.6,snap:.6,kick:.05},mark:[[3,0,"through",10,0,5,.8,.24,1],[1,4,"still",0,0,1,.85,.18,0]]},
 ninja:{ar:"نجوم الرمي",en:"Throwing Stars",shot:{form:"pinwheel",size:1.05,shed:[.04,1,.42,.16,0,0,"still"]},body:{wind:.6,cut:1.15,snap:.55,dip:.08},wrist:"twirl",mark:[[4,0,"round",9,0,6,.7,.2,0],[1,1,"still",0,0,1,1.9,.15,1]]},
 mage:{ar:"عصا الصقيع",en:"Frost Staff",shot:{form:"seal",size:1.15,shed:[.05,3,.2,.42,.7,5,"fall"]},body:{wind:.8,cut:.9,snap:1.2,rise:.12},mark:[[6,3,"star",5,2,3,.44,.4,1]]},
 gunner:{ar:"البازوكا",en:"Bazooka",shot:{form:"blast",size:1.3,shed:[.045,2,.5,.44,.5,-2,"fall"]},body:{wind:.5,cut:.7,kick:.24,tilt:.24},mark:[[6,2,"burst",5,-3,2.4,.62,.4,0],[3,3,"up",6,19,.8,.3,.45,1]]},
 wameed:{ar:"مدفع النبض",en:"Pulse Cannon",shot:{form:"chevrons",size:1.1,shed:[.03,0,.55,.12,6,0,"zigzag"]},body:{wind:.4,cut:.55,snap:.5,kick:.13,tilt:.1},mark:[[6,0,"star",12,0,9,.8,.17,1],[1,5,"still",0,0,1,1.8,.2,0]]},
 roots:{ar:"الغصن الحي",en:"Living Branch",shot:{form:"tendril",size:1.05,shed:[.055,3,.22,.5,1,3,"sway"]},body:{wind:1.1,cut:.9,snap:1.35,dip:.1,rise:.06,sway:.08},mark:[[7,3,"petal",3,3.4,1.8,.36,.62,0]]},
 watar:{ar:"القيثارة",en:"Lyre",shot:{form:"strings",size:1.25,shed:[.06,4,.3,.3,.8,0,"sway"]},body:{wind:.7,cut:.8,sway:.22,rise:.06},mark:[[3,4,"lift",2.4,0,1.6,.75,.42,0],[2,1,"lift",3.4,0,2,.6,.3,1]]}
};
for(const w of Object.values(weapons)){Object.freeze(w.body);Object.freeze(w)}
export const strokes=Object.freeze(weapons);
export const strokeOf=job=>typeof job==="string"&&Object.hasOwn(weapons,job)?weapons[job]:null;
// Which ribbon a strike of this width draws, or null for the plain one.
export function ribbonOf(job,arc){
 const w=strokeOf(job);if(!w)return null;
 return shapes[w.shot?w.shot.form:arc<1.1?w.swing.thrust:arc>4?w.swing.turn:w.swing.cut]??null;
}

// ---------------------------------------------------------------- motion
// Added to the shared strike pose. It starts and ends at rest, exactly with the strike.
const plain={};
export const carriage=job=>strokeOf(job)?.body??plain;
// 1 right after the blow, gone again well before the strike ends.
export const jolt=q=>q<=0||q>=1?0:sin(Math.PI*q**.4);

// ---------------------------------------------------------------- sparks
const white=new Color("#fffaf0");
// The mark of the weapon on the one it struck. `angle` is the way the blow went.
export function strikeMark(pool,x,y,z,angle,job,tint,{heavy=false,calm=false}={}){
 const w=strokeOf(job);if(!w)return 0;
 const fx=sin(angle),fz=cos(angle),sx=fz,sz=-fx,big=heavy?1.35:1;let sent=0;
 for(const [count,shape,way,speed,gravity,drag,size,life,pale] of w.mark){
  // With calm effects only the still shapes remain.
  if(calm&&way!=="still")continue;
  for(let i=0;i<count;i++){
   const s=i&1?-1:1,row=i>>1,a=i*tau/count,r=.8+.4*Math.random();
   let px=0,py=0,pz=0,side=0,up=0,on=0; // sideways, up and onward, in the frame of the blow
   switch(way){
    case "cross":side=s*.8;up=s*.6;on=row*.2;py=row*.22-.1;break;
    case "across":side=s;up=s*.08;py=row*.16;break;
    case "x":side=s;up=(i<2?1:-1)*s*.85;break;
    case "rake":side=s*.62;up=s*.78;py=(row-1)*.05;px=(row-1)*.3;break;
    case "through":side=(i-(count-1)/2)*.13;up=((i*7)%3-1)*.1;on=1;pz=-.4;px=count>2?0:s*.16;break;
    case "back":side=sin(a)*.5;up=.25+.4*cos(a);on=-1;pz=.7;px=side;break;
    case "up":side=sin(a)*.5;on=cos(a)*.5+.15;up=.9*r;py=-.4;break;
    case "down":side=sin(a)*.6;on=.35;up=-.1*r;break;
    case "round":px=sin(a)*.42;py=cos(a)*.42;side=cos(a);up=-sin(a);break;
    case "star":side=sin(a);up=cos(a);break;
    case "burst":side=sin(a)*r;up=cos(a*1.7)*.6+.25;on=cos(a)*.8*r;break;
    case "petal":px=sin(a)*.3;pz=cos(a)*.3;side=sin(a)*.8;on=cos(a)*.8;up=.75*r;break;
    case "lift":px=(i-(count-1)/2)*.34;py=i*.16-.1;up=.8+.2*i;break;
   }
   pool.emit(x+sx*px+fx*pz,y+.95+py,z+sz*px+fz*pz,(sx*side+fx*on)*speed*big,up*speed*big,(sz*side+fz*on)*speed*big,
    life*(heavy?1.2:1),gravity,drag,size*big,shape,pale&&!(i&2)?white:tint,a+angle);sent++;
  }
 }
 return sent;
}
// What a missile leaves behind on its way. It waits between two sparks, so the cost does not follow the frame rate.
export function shed(pool,shot,job,y,dt,sparse=false){
 const row=strokeOf(job)?.shot?.shed;if(!row)return 0;
 const [every,shape,size,life,speed,gravity,way]=row;
 shot.shedT=(shot.shedT??every)+dt;
 const wait=sparse?every*2:every;if(shot.shedT<wait)return 0;
 shot.shedT=Math.min(shot.shedT-wait,wait);const n=shot.shedN=(shot.shedN||0)+1,s=n&1?-1:1;
 const long=Math.hypot(shot.vel.x,shot.vel.z)||1,fx=shot.vel.x/long,fz=shot.vel.z/long;
 let side=0,up=0,on=0,off=0;
 if(way==="trail")on=-1;
 else if(way==="zigzag"){side=s;on=.6;off=s*.06}
 else if(way==="sway"){side=s*.8;up=.6;off=s*.16}
 else if(way==="fall"){side=s*.5;up=.3;off=s*.08}
 pool.emit(shot.pos.x+fz*off,y,shot.pos.z-fx*off,(fz*side+fx*on)*speed,up*speed,(fz*on-fx*side)*speed,life,gravity,2,size,shape,shot.accent,n*.7);
 return 1;
}
