// Every chest, key and coin a player can earn. Each step up the ladder gets its own
// outline, richer trim and a stronger aura, so the better chest is obvious without reading.
import {kit} from "./skill-art.js";
import {paints,linear,halo} from "./sigils.js";
const {INK,W,p,h,s,o,glow,g,rep,burst,spark,crystal,crown,wing}=kit;
const brass=["#fff9cf","#ffd84e","#d9830e","#ffe08a"],steel=["#ffffff","#cfdcf0","#6f84a8","#eef5ff"];

// Shared joinery on a 96-unit canvas: hinge line at y 52, front panel below, lid above.
const body=(w,feet)=>feet+p("M"+(48-w)+" 51H"+(48+w)+"L"+(48+w-3)+" 84Q48 89 "+(51-w)+" 84Z","A",3)+
  h("M"+(51-w)+" 57H"+(44+w)+"L"+(43+w)+" 61Q48 64 "+(52-w)+" 61Z",W,.16)+h("M"+(52-w)+" 77Q48 83 "+(44+w)+" 77L"+(43+w)+" 83Q48 87 "+(53-w)+" 83Z",INK,.3);
const lidShape=(w,top)=>"M"+(47-w)+" 51C"+(47-w)+" "+(top+8)+" "+(60-w)+" "+top+" 48 "+top+"C"+(36+w)+" "+top+" "+(49+w)+" "+(top+8)+" "+(49+w)+" 51Z";
const lid=(w,top)=>p(lidShape(w,top),"L",3)+h("M"+(51-w)+" 47C"+(52-w)+" "+(top+11)+" "+(62-w)+" "+(top+4)+" 45 "+(top+4)+"C"+(66-w)+" "+(top+10)+" "+(60-w)+" "+(top+17)+" "+(58-w)+" 47Z",W,.34);
const strap=(x,top,k=4.5)=>p("M"+(x-k)+" "+top+"H"+(x+k)+"V52H"+(x-k)+"Z","T",2);
const strapLow=(x,k=4.5)=>p("M"+(x-k)+" 52H"+(x+k)+"V86H"+(x-k)+"Z","T",2)+o(x,60,1.500,INK,0)+o(x,79,1.500,INK,0);
const rim=w=>p("M"+(46-w)+" 47H"+(50+w)+"V55H"+(46-w)+"Z","T",2.4)+h("M"+(48-w)+" 48.500H"+(48+w)+"V50.500H"+(48-w)+"Z",W,.6);
const gem=(x,y,r,f="J")=>p("M"+x+" "+(y-r)+"L"+(x+r*.8)+" "+y+"L"+x+" "+(y+r)+"L"+(x-r*.8)+" "+y+"Z",f,2.2)+h("M"+x+" "+(y-r*.74)+"V"+(y+r*.6)+"L"+(x-r*.56)+" "+y+"Z",W,.62);
const ball=(w)=>o(52-w,87,4,"T",2.2)+o(44+w,87,4,"T",2.2);
const claw=w=>[-1,1].map(d=>p("M"+(48+d*(w-9))+" 82Q"+(48+d*(w+5))+" 80 "+(48+d*(w+6))+" 93L"+(48+d*(w-4))+" 90L"+(48+d*(w-8))+" 93Z","T",2.2)).join("");
const rays=(n,a,b,c="H",k=.8)=>'<g class="rays">'+h(burst(48,46,n,b,a),c,k)+"</g>";
const corner=(w)=>[-1,1].map(d=>p("M"+(48+d*(w+1))+" 72V86Q"+(48+d*(w-6))+" 89 "+(48+d*(w-13))+" 87Q"+(48+d*(w-3))+" 83 "+(48+d*(w+1))+" 72Z","T",2)).join("");

// a,l,t,j are the panel, lid, trim and gem paints; tint colours the aura.
const chests={
 // ---- rewards of the four challenge tiers
 bronze:{a:["#d79a62","#8f5630","#4a2814"],l:["#e6b27a","#9d6238","#5a3018"],t:["#ffd9a8","#cf7c3c","#743813","#efae70"],j:["#ffe7c4","#c98044","#6b3413"],tint:"#d98a4a",
  back:()=>"",body:()=>body(33,"")+strapLow(27)+strapLow(69)+s("M36 57V83M48 57V85M60 57V83",INK,1.500,.45),lid:()=>lid(33,27)+strap(27,32)+strap(69,32)+s("M37 30Q48 27 59 30",INK,1.500,.4),
  lock:()=>rim(33)+p("M41 46H55V61Q48 66 41 61Z","T",2.4)+o(48,53,2.6,INK,0)+h("M46.800 53H49.200L50 59H46Z",INK)},
 silver:{a:["#8fb2e6","#3f66a8","#182f60"],l:["#b9d4ff","#4f7cc4","#1d3a74"],t:steel,j:["#e4ffff","#4fdcff","#0f6ad0"],tint:"#9fd0ff",
  back:()=>glow(48,46,42,"G",.55),body:()=>body(35,ball(35))+corner(35)+strapLow(31,5)+strapLow(65,5),lid:()=>lid(35,23)+strap(31,28,5)+strap(65,28,5)+p("M40 24L48 14L56 24L48 29Z","T",2.2),
  lock:()=>rim(35)+p("M48 40L60 45V56Q58 66 48 71Q38 66 36 56V45Z","T",2.4)+gem(48,55,9)+spark(76,24,5)},
 gold:{a:["#ff8a6a","#c22a3c","#5f0f2a"],l:["#ff9a74","#d23440","#741530"],t:brass,j:["#d9ffe8","#35e08a","#0a7a4c"],tint:"#ffcc3a",
  back:()=>glow(48,44,48,"H",.9)+rays(12,30,47,"H",.7),body:()=>body(37,claw(37))+corner(37)+strapLow(27,6)+strapLow(69,6)+gem(27,69,5)+gem(69,69,5),
  lid:()=>lid(37,22)+strap(27,27,6)+strap(69,27,6)+g(crown,48,17,0,.54)+s("M16 44Q18 30 30 25M80 44Q78 30 66 25","T",2.6),
  lock:()=>rim(37)+p(burst(48,55,8,16,12),"T",2.2)+gem(48,55,10)+spark(12,22,6,"#fff3b0")+spark(85,30,7,"#fff3b0")},
 eclipse:{a:["#4b2c7c","#1c0f3c","#07030f"],l:["#5e3a9a","#23124a","#0b0518"],t:["#ffe9a8","#ff9a3c","#b3340c","#ffd070"],j:["#fff3b0","#ff7a2a","#c01a08"],tint:"#ff6a2a",
  back:()=>glow(48,40,50,"H",1)+rays(16,30,50,"J",.75)+o(48,36,31,"#0a0416",3,"#ffb04a"),
  body:()=>body(38,claw(38))+corner(38)+strapLow(25,5)+strapLow(71,5)+gem(25,69,4.500)+gem(71,69,4.500),
  lid:()=>[-1,1].map(d=>p("M"+(48+d*30)+" 38Q"+(48+d*50)+" 30 "+(48+d*43)+" 4Q"+(48+d*34)+" 20 "+(48+d*20)+" 27Z","T",2.4)).join("")+lid(38,23)+strap(25,30,5)+strap(71,30,5),
  lock:()=>rim(38)+o(48,46,14,"T",2.4)+o(48,46,10,"#0a0416",1.6)+h("M39 42A10 10 0 0 1 56 40A12 12 0 0 0 40 50A10 10 0 0 1 39 42Z","J")+gem(48,14,9)+spark(10,60,6,"#ffcf7a")+spark(88,62,6,"#ffcf7a")},
 // ---- the guaranteed boxes of the chest market
 rare:{a:["#9ddcff","#2f86e0","#0f3a86"],l:["#b8e8ff","#3a96f0","#154796"],t:steel,j:["#ffffff","#8fe0ff","#2272e4"],tint:"#389aff",
  back:()=>glow(48,46,38,"G",.5),body:()=>body(32,"")+strapLow(28)+strapLow(68),lid:()=>lid(32,27)+strap(28,32)+strap(68,32),lock:()=>rim(32)+gem(48,53,9)},
 epic:{a:["#c08aff","#7030d0","#2c0f68"],l:["#d6a8ff","#8440e6","#3a1580"],t:brass,j:["#fbe4ff","#e070ff","#8a18d0"],tint:"#be69ff",
  back:()=>glow(48,46,44,"G",.75),body:()=>body(34,ball(34))+strapLow(27)+strapLow(69),lid:()=>lid(34,26)+strap(27,31)+strap(69,31)+o(48,25,4.500,"T",2.2),
  lock:()=>rim(34)+p("M48 38L62 54L48 71L34 54Z","T",2.4)+gem(48,54,11.500)+spark(80,24,6)+spark(14,30,4.500)},
 unique:{a:["#fff6e0","#e8c890","#96682a"],l:["#fffaf0","#f0d49c","#a8782f"],t:["#fffbd0","#ffcb2e","#c06a06","#ffe27a"],j:["#ffe4c0","#ff8a1e","#c63a06"],tint:"#ffce43",
  back:()=>glow(48,42,48,"H",1)+rays(14,30,48,"H",.8)+g(wing,83,38,-14,.62)+g(wing,13,38,14,.62,-1),
  body:()=>body(36,claw(36))+corner(36)+strapLow(28,5.500)+strapLow(68,5.500)+gem(28,69,5)+gem(68,69,5),
  lid:()=>lid(36,25)+strap(28,30,5.500)+strap(68,30,5.500)+p(burst(48,20,9,16,9),"T",2.2)+o(48,20,6,"J",2),
  lock:()=>rim(36)+p("M48 37L60 43L64 55L48 73L32 55L36 43Z","T",2.4)+gem(48,55,12)+gem(37,46,3.500)+gem(59,46,3.500)+spark(86,16,7,"#fff6c0")+spark(9,18,6,"#fff6c0")},
 mythic:{a:["#ff6a5c","#b00f3c","#38041f"],l:["#ff8a70","#cc1646","#4c0626"],t:["#ffffff","#ffe27a","#e08410","#fff3b8"],j:["#fff0f6","#ff3a78","#a00440"],tint:"#ff2f5e",
  back:()=>glow(48,42,50,"G",1)+rays(18,31,51,"H",1)+rays(9,20,46,"G",.9)+'<g class="orbit">'+o(48,40,42,"none",2.4,"#ffe9a0")+o(48,40,37,"none",1.200,"#ff9ab8")+"</g>"+
    crystal(12,46,24,8,-26,"J")+crystal(84,46,24,8,26,"J")+crystal(22,30,18,6,-14,"J")+crystal(74,30,18,6,14,"J"),
  body:()=>body(38,claw(38))+corner(38)+strapLow(24,5)+strapLow(72,5)+p("M31 58L40 80H33Z","T",1.600)+p("M65 58L56 80H63Z","T",1.600)+gem(24,69,5.500)+gem(72,69,5.500),
  lid:()=>lid(38,25)+strap(24,32,5)+strap(72,32,5)+s("M34 47Q36 34 48 31Q60 34 62 47","T",3)+g(crown,48,16,0,.72),
  lock:()=>rim(38)+p(burst(48,56,10,20,15),"T",2.2)+gem(48,56,15)+rep(4,i=>gem([10,86,18,78][i],[12,12,88,88][i],[4.500,4.500,3.500,3.500][i]))+spark(6,30,6)+spark(90,32,7)}
};
export const chestKinds=Object.keys(chests);
export const chestKind=rank=>rank>=4?"mythic":rank===3?"unique":rank===2?"epic":"rare";
export const tierChest=tier=>["bronze","silver","gold","eclipse"][Math.max(0,Math.min(3,tier))];
export const chestTint=kind=>chests[kind].tint;

const tooth=(x,y,w,hh)=>p("M"+x+" "+y+"H"+(x+w)+"V"+(y+hh)+"H"+x+"Z","T",2);
const shaft=(top,x=44,w=8)=>p("M"+x+" "+top+"H"+(x+w)+"V86Q48 91 "+x+" 86Z","T",2.6)+h("M"+(x+1.600)+" "+(top+3)+"H"+(x+3.400)+"V85H"+(x+1.600)+"Z",W,.7);
const keys=[
 {tint:"#d98a4a",t:["#ffd9a8","#cf7c3c","#743813","#efae70"],j:["#ffe7c4","#c98044","#6b3413"],art:()=>tooth(51,72,12,8)+tooth(51,60,8,6)+shaft(38)+o(48,25,18,"T",3)+o(48,25,8.500,"#2a1636",2.4)+h("M35 22A14 14 0 0 1 47 11A18 18 0 0 0 35 22Z",W,.8)},
 {tint:"#ffce43",t:brass,j:["#ffe0d6","#ff4a4a","#a80f2c"],art:()=>glow(48,30,40,"H",.75)+tooth(51,75,15,7)+tooth(51,64,11,6)+tooth(51,54,14,6)+shaft(44)+o(31,28,12,"T",2.8)+o(65,28,12,"T",2.8)+o(48,17,12,"T",2.8)+o(31,28,5,"#2a1636",2)+o(65,28,5,"#2a1636",2)+o(48,17,5,"#2a1636",2)+p("M36 40H60V46H36Z","T",2.2)+gem(48,33,10)+spark(80,14,6,"#fff3b0")},
 {tint:"#ff6a2a",t:["#ffe9a8","#ff9a3c","#b3340c","#ffd070"],j:["#f0d4ff","#a94cff","#4a0fa8"],art:()=>glow(48,28,46,"G",1)+crystal(65,78,12,5,90,"J")+crystal(62,64,9,4,90,"J")+crystal(31,78,12,5,-90,"J")+shaft(46)+'<g class="rays">'+p(burst(48,28,12,29,19),"T",2.4)+"</g>"+o(48,28,17,"#0a0416",2.4,"#ffd58a")+h("M33 25A17 17 0 0 1 52 11A20 20 0 0 0 36 40A17 17 0 0 1 33 25Z","T")+gem(51,29,7)+spark(14,56,6,"#ffcf7a")+spark(82,46,5,"#ffcf7a")}
];

let serial=0;
const memo=new Map();
function sheet(id,cls,look,art){
 if(!memo.has(id)){
  const lists={a:["#fffdf0","#ffe08a","#e0962a"],...paints,A:look.a,L:look.l,T:look.t,J:look.j};
  const defs=Object.entries(lists).filter(([k])=>art.includes("PAINT_"+k+")")).map(([k,list])=>linear(k,list)).join("");
  memo.set(id,'<svg class="'+cls+'" data-art="'+id+'" aria-hidden="true" viewBox="-4 -4 104 104" stroke-linejoin="round"><defs>'+
    (art.includes("PAINT_G)")?halo("G",look.tint):"")+(art.includes("PAINT_H)")?halo("H","#ffd24a"):"")+defs+"</defs>"+art+"</svg>");
 }
 return memo.get(id).replaceAll("PAINT_","hoard"+(++serial)+"_");
}
// An open chest lifts the same lid off the same body and lets the light out.
export function chestArt(kind,open=false){
 const c=chests[kind];
 const upper=open?'<g class="lid" transform="translate(0 -4) translate(48 40) scale(1 .74) translate(-48 -51)">'+c.lid()+"</g>"+
    h("M13 36H83L85 51H11Z","#12071f")+glow(48,48,36,"H",1)+h("M20 50L2 -2H94L76 50Z","H",.85)+h("M34 50L28 2H68L62 50Z",W,.35)+
    rep(5,i=>spark([24,40,55,70,48][i],[22,10,24,12,34][i],[5,6,5,6,7][i],"#fff6c8"))
   :'<g class="lid">'+c.lid()+"</g>";
 return sheet("chest-"+kind+(open?"-open":""),"chest-art",c,'<g class="aura">'+c.back()+"</g>"+upper+c.body()+c.lock());
}
export const keyArt=i=>sheet("key-"+i,"key-art",keys[i],g(keys[i].art(),32,32,0,1).replace("translate(32 32) rotate(0) scale(1 1) translate(-32 -32)","rotate(24 48 48)"));
export const keyTint=i=>keys[i].tint;

// Money. Two shapes nobody can mix up: a round gold coin with a sun, and a cut violet gem.
export const coin='<svg class="coin" data-money="coin" aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="13" r="10.200" fill="#a85a06" stroke="#4a2503" stroke-width="1.600"/><circle cx="12" cy="11.400" r="10" fill="#ffc22e" stroke="#4a2503" stroke-width="1.600"/><circle cx="12" cy="11.400" r="7.300" fill="#ffdf66" stroke="#d98a10" stroke-width="1.300"/><path d="M12 5.400L13.700 9.300L17.900 9.600L14.700 12.400L15.700 16.500L12 14.300L8.300 16.500L9.300 12.400L6.100 9.600L10.300 9.300Z" fill="#f08a12" stroke="#8a4a06" stroke-width=".9" stroke-linejoin="round"/><path d="M4.600 9.500A8 8 0 0 1 10.500 3.700" fill="none" stroke="#fffbe0" stroke-width="1.700" stroke-linecap="round"/></svg>';
export const gemIcon='<svg class="coin" data-money="gem" aria-hidden="true" viewBox="0 0 24 24" stroke-linejoin="round"><path d="M6.500 2.500H17.500L23 9.500L12 22.500L1 9.500Z" fill="#7a3cff" stroke="#1d0a48" stroke-width="1.700"/><path d="M6.500 2.500L8 9.500L12 2.500L16 9.500L17.500 2.500Z" fill="#e4d4ff"/><path d="M1.800 9.500H8L12 21.500Z" fill="#a67bff"/><path d="M8 9.500H16L12 21.500Z" fill="#c8a8ff"/><path d="M16 9.500H22.200L12 21.500Z" fill="#5a1fd8"/><path d="M8 9.500L12 2.500L16 9.500Z" fill="#fff" opacity=".85"/><path d="M4.500 7.500L6.800 4.300" stroke="#fff" stroke-width="1.400" stroke-linecap="round"/></svg>';
// Revival Stars bring a fallen hero back. Never drawn as a gem: they are a different balance.
export const starIcon='<svg class="coin" data-money="star" aria-hidden="true" viewBox="0 0 24 24" stroke-linejoin="round"><path d="M12 1L15.300 8L23 9L17.400 14.300L18.800 22L12 18.300L5.200 22L6.600 14.300L1 9L8.700 8Z" fill="#2fd6b4" stroke="#043c38" stroke-width="1.700"/><path d="M12 3.800L14.200 9L12 11L9.800 9Z" fill="#d6fff4"/><path d="M12 9V17M8 13H16" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/></svg>';
// Fills an element with an amount followed by the picture of its currency.
export function money(el,unit,amount){
 el.classList.add("money");el.innerHTML=(unit==="gems"?gemIcon:coin)+"<b></b>";
 el.lastChild.dir="ltr";el.lastChild.textContent=typeof amount==="number"?amount.toLocaleString("en-US"):amount;
 return el;
}
// Sentences mark money with :coin:, :gem: and :star:, and the reader always sees the picture.
// The three tokens that open heroes: a flag, a skull and a gold star. Shape first, colour second.
const badge=(name,body)=>'<svg class="coin" data-token="'+name+'" aria-hidden="true" viewBox="0 0 24 24" stroke="#1a0f05" stroke-width="1.600" stroke-linejoin="round">'+body+"</svg>";
export const tokenArt={
 flags:badge("flags",'<path d="M4 1.500H7V22.500H4Z" fill="#c98a4a"/><path d="M7 3C12 .5 15 6 22 3V14C15 17 12 11.500 7 14Z" fill="#ff5a4a"/><path d="M8.500 5C11.500 4 14 7.500 18 6.500C14.500 9 11.500 6.500 8.500 8.500Z" fill="#fff" opacity=".6" stroke="none"/>'),
 skulls:badge("skulls",'<path d="M12 1.500C19 1.500 22 6 21.300 11.500C20.900 14.500 18.300 15 18 17.500V21.500H6V17.500C5.700 15 3.100 14.500 2.700 11.500C2 6 5 1.500 12 1.500Z" fill="#f2f4ff"/><path d="M5.500 10Q9.500 8.500 10.500 11.500Q9.500 15 6.500 14ZM18.500 10Q14.500 8.500 13.500 11.500Q14.500 15 17.500 14Z" fill="#1a0f05" stroke="none"/><path d="M12 14L13.500 16.500H10.500Z" fill="#1a0f05" stroke="none"/><path d="M9.700 18.500V21M12 18.500V21M14.300 18.500V21" fill="none" stroke-width="1.200"/>'),
 stars:badge("stars",'<path d="M12 1.200L15.300 8.100L22.900 9.100L17.400 14.400L18.700 22L12 18.300L5.300 22L6.600 14.400L1.100 9.100L8.700 8.100Z" fill="#ffd23a"/><path d="M12 4.300L14 8.700L12 10L8.300 9.300Z" fill="#fff6c8" stroke="none"/>')
};
const token=/(:coin:|:gem:|:star:|:flags:|:skulls:|:stars:)/,pictures={":coin:":coin,":gem:":gemIcon,":star:":starIcon,...Object.fromEntries(Object.entries(tokenArt).map(([k,art])=>[":"+k+":",art]))};
export function rich(el,text){
 const value=String(text);
 if(el.dataset?.rich===value)return el;
 if(!token.test(value)){
  if(el.dataset?.rich!==undefined)delete el.dataset.rich;
  if(el.textContent!==value)el.textContent=value;
  return el;
 }
 el.dataset.rich=value;el.replaceChildren();
 for(const part of value.split(token)){
  if(token.test(part))el.insertAdjacentHTML("beforeend",pictures[part]);
  else if(part)el.append(part);
 }
 return el;
}
