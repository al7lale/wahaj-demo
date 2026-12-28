import {art,elementArt} from "./skill-art.js";
// Frames and paints the drawings in skill-art.js. Markup is built once per icon, then reused.
// [light, main, deep, backdrop centre, backdrop edge]
const palettes={
 warrior:["#ffe7a6","#ff9d2e","#c23c06","#a8410d","#2b0a08"],ninja:["#f0ceff","#b069ff","#5a1fc0","#5a2bab","#120726"],
 samurai:["#ffc9b0","#ff5a48","#a80f2c","#a01631","#26040f"],mage:["#d6fbff","#54d6ff","#1566e0","#155fc4","#050f36"],
 lancer:["#d4ffe9","#45e8ac","#07795f","#0b7360","#03201f"],heavy:["#ffe9b0","#ffae3a","#a8500c","#84431a","#1f0d08"],
 archer:["#ecffc0","#9be83e","#3c8a14","#33761f","#081f0c"],dragon:["#ffdca0","#ff6a30","#b81608","#8d1c10","#250405"],
 shadow:["#e9d2ff","#a765ff","#4a14a6","#47208d","#0d0420"],gunner:["#ffe6a6","#ff8f34","#b83c0c","#8f3713","#240b08"],
 falcon:["#fff6bd","#ffcb2e","#b06808","#8a5a0e","#221103"],roots:["#e3ffc4","#6be45c","#137a38","#12683a","#031c13"],
 tide:["#d6ffff","#3ed6ff","#1259d0","#0f56b0","#030f33"],mirror:["#ffe4ff","#f18cff","#8a39d8","#7a34ad","#1c0730"],
 tayf:["#ecd8ff","#a86bff","#4b18a8","#432478","#0c041c"],wameed:["#d2fbff","#3fc4ff","#1747e0","#1a45c0","#040c36"],
 madar:["#ffdcec","#ff7fb4","#b01c5c","#8c1c57","#22041c"],watar:["#ffe0ea","#ff7fa6","#b81f5a","#95244f","#2a0618"],
 bolt:["#e4faff","#4cc8ff","#1a55e0","#1c56b8","#050d36"],fire:["#ffe6a0","#ff7a2a","#b81a08","#9a2410","#280506"],
 ice:["#eaffff","#74e2ff","#2272e4","#2477c4","#061538"],wind:["#dcffee","#58efb0","#0a8a66","#0e7a62","#03221e"],
 dark:["#efd6ff","#b767ff","#5316b0","#4c1f94","#0d0322"],quake:["#ffeab4","#ffb840","#a8590c","#83501a","#201005"],
 volcano:["#ffe0a0","#ff6f22","#b01c08","#8c2a10","#240705"],gravity:["#ead6ff","#9d6cff","#3f1cb4","#38238c","#090420"]
};
export const paints={
 m:["#ffffff","#dfeaf6","#93a7c4","#eef5ff"],y:["#fff9cf","#ffd84e","#ef9a16","#ffd45a"],f:["#fff6a8","#ffc02e","#ff5a14","#c21a08"],
 i:["#f4ffff","#9cf0ff","#38aaff","#1a58d8"],b:["#ffffff","#fff58a","#ffb91e"],n:["#ffffff","#f3ead8","#c9b3a4"],
 e:["#e6ff9c","#6fe04a","#1a8a34"],w:["#f0c48a","#a8683a","#5f3418"],t:["#f3cf9c","#b87a48","#5c331f"],
 g:["#c6d4ea","#5f7396","#232c48"],r:["#ff7a5c","#b52438","#54102c"],k:["#2d2b7a","#160d3a"],v:["#4a2c8c","#150a30"]
};
export const stops=list=>list.map((c,i)=>'<stop offset="'+Math.round(100*i/(list.length-1))+'%" stop-color="'+c+'"/>').join("");
export const linear=(k,list)=>'<linearGradient id="PAINT_'+k+'" x1=".15" y1="0" x2=".7" y2="1">'+stops(list)+"</linearGradient>";
export const halo=(k,c)=>'<radialGradient id="PAINT_'+k+'"><stop offset="0" stop-color="'+c+'" stop-opacity=".95"/><stop offset=".45" stop-color="'+c+'" stop-opacity=".45"/><stop offset="1" stop-color="'+c+'" stop-opacity="0"/></radialGradient>';
const rays="M32 32L26-4H38ZM32 32L60 5 67 16ZM32 32L68 38 64 50ZM32 32L44 68H31ZM32 32L8 62 0 52ZM32 32L-4 25 0 13Z";

function illustrate(key,slot){
 const [light,main,deep,centre,edge]=palettes[key];
 const drawing=(elementArt[key]??art[key][slot])();
 const body='<circle cx="32" cy="32" r="31" fill="url(#PAINT_z)"/><path d="'+rays+'" fill="'+light+'" opacity=".1"/><circle cx="32" cy="33" r="26" fill="url(#PAINT_G)" opacity=".55"/><g transform="translate(2.4 2.4) scale(.925)">'+drawing+"</g>";
 const used=Object.entries({...paints,a:[light,main,deep],d:[main,deep,edge]}).filter(([k])=>body.includes("PAINT_"+k+")")).map(([k,list])=>linear(k,list)).join("");
 return '<svg data-art="'+key+"-"+slot+'" aria-hidden="true" viewBox="0 0 64 64" stroke-linejoin="round"><defs>'+
  '<clipPath id="PAINT_C"><circle cx="32" cy="32" r="30.4"/></clipPath>'+
  '<radialGradient id="PAINT_z" cy=".42" r=".62">'+stops([centre,centre,edge])+"</radialGradient>"+
  '<linearGradient id="PAINT_q" x2="0" y2="1">'+stops([light,main,deep,main])+"</linearGradient>"+halo("G",main)+(body.includes("PAINT_H)")?halo("H","#ffd24a"):"")+used+"</defs>"+
  '<g clip-path="url(#PAINT_C)">'+body+'<path d="M4 26A29 29 0 0 1 60 26Q32 12 4 26Z" fill="#fff" opacity=".09"/></g>'+
  '<circle cx="32" cy="32" r="30" fill="none" stroke="#0b0718" stroke-width="3.6"/><circle cx="32" cy="32" r="30.2" fill="none" stroke="url(#PAINT_q)" stroke-width="2"/></svg>';
}
let serial=0;
const designs=new Map();
// slot: "attack", "dodge", 0 (first skill), 1 (second skill) or 2 (ultimate).
export function sigil(job,slot){
 const key=job+"-"+slot;
 if(!designs.has(key))designs.set(key,illustrate(job,slot));
 return designs.get(key).replaceAll("PAINT_","enamel"+(++serial)+"_");
}
export const elementSigil=id=>sigil(Object.hasOwn(elementArt,id)?id:"bolt",2);
export const tint=job=>palettes[job]?.[1]??"#ffc56b";
