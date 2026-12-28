// The moment a guardian is freed: the chains burst, sunlight climbs back to the sky, and the
// same four-piece sun as on the home screen gets its new piece. Story mode only.
import {ie as Color} from "./three-runtime.js";
import {en} from "./locale.js";
import {batch,materials} from "./trail-world.js";
import {sunArt,chains,guardians} from "./sun.js";
import {heroFace} from "./portraits.js";

const say=(ar,eng)=>en?eng:ar,tau=Math.PI*2,gold=new Color("#ffd45e");
export const freedTime=2.6;
const link=b=>{for(let i=0;i<10;i++){const p=j=>[Math.sin(j*tau/10)*.2,Math.cos(j*tau/10)*.32,0];b.limb(p(i),p(i+1),.065,i%2?0xc6d4ea:0x8fa2c0,5)}};
// Sixteen links hold for a blink, then fly apart around one column of light.
export function chainBreak(g,at){
 const mats=materials(),parts=[],calm=!!g.calmRoad,count=calm?8:16,x=at.x,z=at.z;
 const add=(draw,mat)=>{const b=batch();draw(b);const m=b.mesh(mat);parts.push(m);g.scene.add(m);return m};
 const beam=add(b=>{for(let i=0;i<16;i++){const p=(r,y,j)=>[Math.sin(j*tau/16)*r,y,Math.cos(j*tau/16)*r];b.quad(p(1.5,.05,i),p(1.5,.05,i+1),p(.7,15,i+1),p(.7,15,i),0xffd45e,.55,0)}},mats.light());
 const sun=add(b=>{b.ball(0,0,0,.5,0xffe28a,1,12,8);for(let i=0;i<8;i++){const a=i*tau/8;b.tri([Math.sin(a-.2)*.62,Math.cos(a-.2)*.62,0],[Math.sin(a+.2)*.62,Math.cos(a+.2)*.62,0],[Math.sin(a)*1.05,Math.cos(a)*1.05,0],0xffb52e)}},mats.glow());
 const links=Array.from({length:count},(_,i)=>{const m=add(link,mats.lit),a=i*tau/count*2;m.castShadow=false;return {m,a,y:.55+(i%2)*.75,v:3.2+(i*7%5)*.6}});
 let t=0,gone=false;
 const fx={x,z,links:links.length,get done(){return gone},
  tick(dt){
   if(gone)return;t+=dt;
   const f=Math.max(0,t-.35),squeeze=1.15-.18*Math.min(1,t/.35);
   for(const {m,a,y,v} of links){
    const r=squeeze+f*v*(calm?.4:1),high=y+f*3.4-f*f*5.2;
    m.position.set(x+Math.sin(a)*r,Math.max(.12,high),z+Math.cos(a)*r);
    m.rotation.set(calm?0:f*v*2.4,a,Math.PI/2+(calm?0:f*v*1.7));m.scale.setScalar(Math.max(.001,1-Math.max(0,f-1.1)/.7));
   }
   beam.position.set(x,0,z);beam.scale.set(Math.min(1,f*4),1,Math.min(1,f*4));beam.visible=f>0;beam.material.color.setScalar(Math.max(0,1-Math.max(0,t-1.7)/.8));
   sun.position.set(x,1.4+f*f*2.6,z);sun.rotation.y=calm?0:t*2.4;sun.scale.setScalar(Math.min(1,f*3));sun.visible=f>0;
   if(t>=freedTime)fx.dispose();
  },
  dispose(){if(gone)return;gone=true;for(const m of parts){m.removeFromParent();m.geometry.dispose()}mats.dispose()}
 };
 fx.tick(0);
 g.vfx.finisher(at,gold);g.vfx.burst(at,gold,calm?8:26,8);
 return fx;
}
export function celebrateFreed(g,at){
 const s=g.shard;s.freed?.dispose();s.freed=chainBreak(g,at);
 s.freedView={job:guardians[g.wave-1],piece:g.wave-1,lit:Math.max(Math.min(4,g.account.state.cleared||0),g.wave)};
 g.freeSound?.();g.showFreed?.(s.freedView);
}
export function bindFreed(game,classes){
 const card=document.createElement("div");
 card.id="freed";card.hidden=true;card.dir=en?"ltr":"rtl";card.setAttribute("role","status");
 document.body.append(card);
 let timer=0;
 const hide=()=>{clearTimeout(timer);card.hidden=true;card.replaceChildren()};
 game.hideFreed=hide;
 game.showFreed=({job,piece,lit})=>{
  hide();
  const sun=document.createElement("i"),face=document.createElement("span"),words=document.createElement("div"),big=document.createElement("b"),small=document.createElement("small");
  // Draw the sun as it was, then let its new piece come alight.
  sun.className="freed-sun";sun.innerHTML=sunArt(lit);
  const part=sun.querySelectorAll(".sun-part")[piece],awake=sun.querySelector(".sun-awake");
  part.classList.remove("lit");part.classList.add("next");awake.classList.remove("lit");
  face.className="freed-face";face.append(heroFace(job));face.insertAdjacentHTML("beforeend",chains(false)+chains(true));
  big.textContent=say("انكسرت السلاسل!","The chains are broken!");
  small.textContent=classes[job].name+" · "+(lit<4?say("عاد نور الشمس ","Sunlight returned ")+lit+"/4":say("عادت الشمس كلها!","The whole sun is back!"));
  words.append(big,small);card.append(face,words,sun);card.hidden=false;
  const light=()=>{card.classList.add("open");part.classList.remove("next");part.classList.add("lit");awake.classList.toggle("lit",lit>3)};
  card.classList.remove("open");timer=setTimeout(()=>{light();timer=setTimeout(hide,freedTime*1000)},380);
 };
}
