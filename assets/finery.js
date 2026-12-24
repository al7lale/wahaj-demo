import {forge} from "./insignia.js";
import {We as Standard,ne as Mesh,ie as Color,at as DoubleSide} from "./three-runtime.js";

// Stable identifiers. Purchased once per profile, mixed independently on every hero.
export const ranges={
  hat:["قبعات","Hats"],lens:["نظارات","Eyewear"],mitt:["قفازات","Gloves"],
  blade:["أسلحة","Weapons"],flash:["آثار الضربات","Strikes"]
};
export const catalog=[
  ["hat","summit","قبعة الرحالة","Wayfarer",25,"#753c25","#ffce67"],
  ["hat","sail","ربان الغروب","Sunset captain",85,"#792648","#ff9d51"],
  ["hat","hare","أرنب القمر","Moon hare",100,"#47337d","#ff99f0"],
  ["hat","spire","تاج الأقطاب","Glacier crown",155,"#165788","#7dfdf4"],
  ["lens","aviator","شمس الصحراء","Sun shades",35,"#131033","#ffbd70"],
  ["lens","prism","عدسة الطيف","Spectral visor",70,"#0a3551","#26ffee"],
  ["lens","star","نجم الحفل","Starburst",95,"#671545","#ff7db8"],
  ["lens","scope","عين الفلكي","Astral monocle",110,"#202070","#d3a0ff"],
  ["mitt","talon","مخالب الجمر","Ember claws",50,"#782031","#ff8123"],
  ["mitt","frost","قبضة البَرَد","Frost fists",80,"#1b528d","#88f2ff"],
  ["mitt","thorn","سوار الشوك","Briar cuffs",120,"#144829","#a4ff60"],
  ["mitt","wing","ريشة العُقاب","Eagle wings",155,"#4b285c","#ffdf84"],
  ["blade","fin","زعانف البحر","Reef fins",60,"#0f3057","#45efff"],
  ["blade","rose","زهرة اللهب","Flame rose",95,"#530c27","#ff5073"],
  ["blade","fang","أنياب الليل","Dusk fangs",135,"#381954","#c377ff"],
  ["blade","sun","شمس ذهبية","Sun forge",175,"#70420b","#ffdc67"],
  ["flash","ripple","تموج الفيروز","Turquoise ripples",60,"#089989","#48ffde"],
  ["flash","nova","شرر البركان","Volcanic sparks",95,"#d43013","#ff8f36"],
  ["flash","cross","قطع أرجواني","Orchid cross",125,"#8529cb","#e090ff"],
  ["flash","comet","شهاب الفجر","Dawn comet",150,"#bd7b07","#fff36a"]
].map(([slot,id,ar,en,coins,base,trim],style)=>({slot,id,ar,en,coins,base,trim,style:style%4}));
const index=new Map(catalog.map(item=>[item.id,item]));
export function worn(state,job,slot){
 const id=state.styles?.[job]?.[slot];
 return state.unlockStyle?.[id]===true && index.get(id)?.slot===slot?id:"";
}
export function customize(state,job,slot,id,price){
 if(!Object.hasOwn(ranges,slot)||typeof id!=="string")return false;
 const item=index.get(id);
 if(id!==""&&item?.slot!==slot)return false;
 if(id&&state.unlockStyle?.[id]!==true){
   if(item.coins!==price||!Number.isSafeInteger(state.coins)||state.coins<price)return false;
   state.coins-=price;
   state.unlockStyle={...state.unlockStyle,[id]:true};
 }
 state.styles={...state.styles,[job]:{...state.styles?.[job],[slot]:id}};
 return true;
}

const meshes=new Map(),gold=0xffd879,white=0xfcfeff;
export function shapeOf(item){
 if(meshes.has(item.id))return meshes.get(item.id);
 const {lathe,jewel,sun,quad,finish}=forge();
 const {slot,base,trim,style:i}=item;
 const sides=[-1,1];
 if(slot==="hat"){
   if(i===0){
     lathe(0,0,0,1,[[.64,.77,base],[.71,1.44,trim],[.82,1.44,base],[1.52,.21,base],[1.6,0,gold]],16);
     lathe(0,1.1,0,1,[[0,.93,gold],[.09,.77,trim]],16);
   }else if(i===1){
     lathe(0,.68,0,1,[[0,.89,base],[.46,1.08,base],[.68,.6,base],[.71,0,trim]],10);
     for(const d of sides){
       quad([0,.62,1.07],[d*1.47,.84,.24],[d*1.53,1.39,.12],[0,1.14,1.13],base);
       quad([0,1.17,1.14],[d*1.53,1.42,.14],[d*1.53,1.52,.13],[0,1.26,1.13],gold);
     }
     sun(0,.98,1.15,.33,6,trim);
   }else if(i===2){
     lathe(0,.68,0,1,[[0,.9,trim],[.23,.96,base],[.64,.73,base],[.88,0,trim]],14);
     for(const d of sides){
       lathe(d*.42,1.16,0,.65,[[0,.16,base],[.76,.315,white,d*.17],[1.18,.17,white,d*.28],[1.27,0,white,d*.31]],8);
       jewel(d*.596,1.9,.176,.149,.43,.05,trim);
     }
   }else{
     lathe(0,.65,0,1,[[0,.93,gold],[.24,.98,base],[.34,.89,trim]],14);
     for(let a=0;a<12;a++)jewel(.89*Math.sin(a*Math.PI/6),1.11,.89*Math.cos(a*Math.PI/6),.2,a%2?.39:.72,.2,a%2?base:trim);
   }
 }else if(slot==="lens"){
   const disk=(x,y,z,r,n,color)=>{
     for(let k=0;k<n;k++){
       const pt=(a,f)=>[x+Math.cos(a)*r*f,y+Math.sin(a)*r*f,z];
       const a=2*Math.PI*k/n;
       quad(pt(a,1),pt(a+Math.PI/n,i===2?.54:1),pt(a+2*Math.PI/n,1),[x,y,z+.017],color);
     }
   };
   for(const d of sides){
     if(i===3&&d<0)continue;
     quad([d*.51,.34,.91],[d*.51,.43,.91],[d*.83,.47,.05],[d*.83,.37,.05],gold);
     disk(d*.346,.363,.944,i===2?.37:.315,[12,6,5,14][i],trim);
     disk(d*.346,.363,.967,i===2?.27:.248,[12,6,5,14][i],base);
     jewel(d*.346-.07,.456,.994,.061,.04,.02,white);
   }
   if(i<3)quad([-.12,.384,.97],[.12,.384,.97],[.12,.434,.97],[-.12,.434,.97],gold);
   if(i===1)quad([-.7,.52,.997],[.7,.52,.997],[.7,.45,.997],[-.7,.45,.997],trim);
   if(i===3)for(let k=0;k<6;k++)jewel(.65+.025*Math.sin(k),.24-k*.105,.84,.034,.057,.042,gold);
 }else if(slot==="mitt"){
   lathe(0,0,0,1,[[-.2,.06,trim],[-.134,.195,base],[.01,.215,base],[.09,.195,trim],[.14,.206,gold],[.2,.14,base]],9);
   for(let a=0;a<5;a++){
     const angle=a*Math.PI*.4,x=Math.cos(angle)*.19,z=Math.sin(angle)*.19;
     if(i===0)lathe(x,-.04,z,.86,[[-.35,0,trim,x*.61],[-.21,.041,trim,x*.44],[0,.072,base]],5);
     if(i===1)jewel(x,-.09,z,.119,.213,.113,trim);
     if(i===2)lathe(x,.01,z,1,[[0,.089,gold],[.084,.064,trim,x*.33],[.268,0,trim,x*.78]],5);
     if(i===3)jewel(.082*(a-2),.087,.186,.067,.34-.039*Math.abs(a-2),.074,a%2?white:trim);
   }
 }else if(slot==="blade"){
   lathe(0,.178,0,1,[[0,.098,base],[.067,.202,gold],[.134,.128,trim],[.196,.079,base]],8);
   for(const d of sides){
     if(i===0)for(let k=0;k<3;k++)lathe(d*.156,.23+k*.109,0,.42,[[0,.081,base],[.15,.081,trim,.14*d],[.339,0,trim,(.27-k*.05)*d]],5);
     if(i===1)for(let k=0;k<5;k++)jewel(d*.25,.315+Math.cos(k*1.257)*.123,Math.sin(k*1.257)*.117,.124,.156,.123,k%2?trim:base);
     if(i===2)lathe(.13*d,.217,0,1,[[0,.13,base],[.16,.124,base,.21*d],[.47,.064,trim,.17*d],[.65,0,white,.061*d]],7);
     if(i===3)sun(0,.37,d*.162,.472,10,trim);
   }
 }else{
   // In the fitting room the strike is shown as a curved ribbon of light.
   for(let k=0;k<16;k++){
     const v=(t,w)=>[Math.cos(t*.21)*(.95+w),-.47+t*.043,Math.sin(t*.21)*(.95+w)];
     const w=.018+.088*Math.sin(Math.PI*k/16);
     quad(v(k,0),v(k,w),v(k+1,w),v(k+1,0),k%3?trim:white);
   }
 }
 const result=finish();meshes.set(item.id,result);return result;
}
const socket={hat:["head"],lens:["head"],mitt:["handl","handr"],blade:["handslotr","handslotl"],flash:["chest"]};
export function adorn(hero,state,preview){
 for(const part of hero.finishing||[]){part.removeFromParent();part.material.dispose()}
 hero.finishing=[];hero.customTrail=null;hero.nextStyleFx=0;
 for(const slot of Object.keys(ranges)){
   const id=preview?.slot===slot?preview.id:worn(state,hero.job,slot);
   const item=index.get(id);
   if(!item||item.slot!==slot)continue;
   if(slot==="flash"){
     hero.customTrail=id;hero.trail=new Color(item.trim);
     if(!preview)continue;
   }
   for(const mount of socket[slot]){
     let bone=hero.rig.getObjectByName(mount);
     if(slot==="blade")bone=bone?.getObjectByName("chosen-weapon");
     if(!bone)continue;
     const material=new Standard({vertexColors:true,side:DoubleSide,metalness:.18,roughness:.46,
       emissive:item.trim,emissiveIntensity:slot==="flash"?.53:slot==="lens"?.04:.13});
     material.userData.owned=true;
     const part=new Mesh(shapeOf(item),material);
     part.name="style-"+id;
     if(slot==="lens"){
       part.scale.set(.81,.81,.97);
       part.position.set(0,.098,hero.job==="shadow"?.134:-.048);
     }
     if(id==="sail"){part.scale.x=.86;part.position.y=.063}
     bone.add(part);hero.finishing.push(part);
   }
 }
}
export function flourish(game,hero,enemy){
 if(!hero.customTrail||game.simClock<hero.nextStyleFx||!game.vfx)return;
 hero.nextStyleFx=game.simClock+.22;
 const pos=enemy.pos,c=hero.trail;
 switch(hero.customTrail){
 case "ripple":game.vfx.ring(pos,c,.11,1.29,.27);break;
 case "nova":game.vfx.burst(pos,c,6,3.5);break;
 case "cross":for(const d of [-1,1])game.vfx.slash(pos,hero.yaw+d*.8,c,1.47,.98,d===1?1:0);break;
 case "comet":game.vfx.spark(pos,c);game.vfx.ring(pos,c,1.23,.085,.18);break;
 }
}
