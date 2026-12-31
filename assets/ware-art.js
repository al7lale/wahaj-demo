// Drawn icons for everything on the market shelves. Same ink, light and paints as the
// skill buttons, set on a framed tile whose colour and corner studs show the rarity.
import {kit} from "./skill-art.js";
import {paints,linear,stops,halo} from "./sigils.js";
import {ware,rarities} from "./wares.js";
const {INK,W,p,h,s,tube,o,glow,g,rep,spin,swing,burst,spark,crystal,rock,bolt,flame,leaf,crescentMoon,crown,wing,wave,eye,sword}=kit;

const channels=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const mix=(a,b,t)=>{const x=channels(a),y=channels(b);return "#"+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,"0")).join("")};

// ---------------------------------------------------------------- weapons
const edge=(paint,inlay)=>p("M32 2L41 13V41H23V13Z",paint,2.4)+h("M32 4V40H26V14Z",W,.55)+inlay+
  p("M14 40Q32 34 50 40L48 47Q32 42 16 47Z","y",2.2)+p("M28 45H36V56H28Z","w",2)+o(32,59,4,"a",2);
const weapons={
  cinder:()=>g(flame,40,26,14,.72)+g(edge("m",h("M32 12L35 22L32 34L29 22Z","a")),30,33,28,.9),
  gale:()=>g(edge("i",s("M36 8L28 20H36L28 36",W,3)),30,33,28,.92)+g(bolt,50,20,8,.44)+s("M6 20Q16 12 24 16M4 31Q12 26 18 28","#bff2ff",3),
  rime:()=>g(edge("i",h("M32 8L36 20L32 36L28 20Z",W,.9)),32,32,28,.9)+crystal(13,22,10,4,-24)+crystal(51,42,11,4.4,30)+spark(48,12,6),
  umbra:()=>swing(27,36,25,-70,95,15,"a")+tube("M16 58L41 12","#4a2c8c",4.4)+o(40,14,4.6,"y",2)+o(28,35,4,"#150b2b",1.8,"a"),
  magma:()=>rock(20,50,.5)+rock(48,52,.42,40)+g(edge("f",s("M32 8L28 18L35 24L29 36","#fff2a0",2.4)),32,31,28,.92)+h("M50 10L53 16L50 21L47 16Z","#ffd24a"),
  verdict:()=>spin(h("M30.500 3H33.500L32.600 14H31.400Z","#ffe9a0",.9),16)+g(wing,48,38,8,.46)+g(wing,16,38,-8,.46,-1)+g(edge("y",h("M32 7L36 20L32 37L28 20Z",W)),32,32,0,.96)
};
// ----------------------------------------------------------------- relics
const cord=s("M12 6Q32 26 52 6",INK,6)+s("M12 6Q32 26 52 6","#d8a24c",2.8);
const relics={
  heart:()=>cord+p("M32 59C12 46 7 36 10 27C13 17 26 16 32 26C38 16 51 17 54 27C57 36 52 46 32 59Z","a",2.6)+h("M14 30C15 22 24 21 28 27C22 27 18 32 18 38C15 36 14 33 14 30Z",W,.8)+s("M20 40H27L30 33L35 47L38 40H45",W,2.4,.9),
  anklet:()=>'<ellipse cx="32" cy="38" rx="23" ry="13" fill="none" stroke="'+INK+'" stroke-width="10"/><ellipse cx="32" cy="38" rx="23" ry="13" fill="none" stroke="url(#PAINT_y)" stroke-width="5.500"/>'+[[14,45],[32,51],[50,45]].map(q=>o(q[0],q[1],4.4,"a",2)).join("")+g(wing,45,18,-8,.52)+s("M6 18H20M10 25H22",W,2.6,.85),
  hawk:()=>g(eye("y"),32,33,0,.98)+p("M4 20Q30 4 60 20Q32 13 4 20Z","a",2)+s("M32 55V61M22 53L19 59M42 53L45 59","#ffe6a0",2.6),
  sands:()=>p("M12 4H52V11H12ZM12 53H52V60H12Z","y",2.3)+p("M17 11H47C47 24 36 26 36 32C36 38 47 40 47 53H17C17 40 28 38 28 32C28 26 17 24 17 11Z","#d6f0ffcc",2.3)+h("M21 19H43C41 25 34 26 33 32H31C30 26 23 25 21 19ZM20 53C22 43 31 43 32 38C33 43 42 43 44 53Z","y")+h("M20 13H24C24 21 30 25 30 30C24 25 20 21 20 13Z",W,.8),
  aegis:()=>p("M32 3L56 11C57 36 48 52 32 61C16 52 7 36 8 11Z","a",2.8)+p("M32 11L49 17C49 35 43 46 32 53C21 46 15 35 15 17Z","m",2)+h("M32 13V51C22 44 17 35 17 18Z",W,.5)+p(burst(32,30,8,12,6),"y",2)+o(32,30,4,"a",1.6),
  chalice:()=>g(flame,32,17,0,.52)+p("M10 23H54C54 40 44 46 36 47V53H46V60H18V53H28V47C20 46 10 40 10 23Z","y",2.6)+h("M14 26H22C22 36 26 42 31 45C20 44 14 36 14 26Z",W,.6)+o(32,34,6,"a",2)+h("M30 31A3 3 0 0 1 33 30V32A2 2 0 0 0 31 34Z",W),
  sunrise:()=>spin(h("M30 0H34L33 12H31Z","#ffdf7a",.85),12)+g(crown,32,34,0,.86)+o(32,41,6.4,"a",2)+h("M29 38A5 5 0 0 1 34 37V39A3 3 0 0 0 31 41Z",W)
};
// ------------------------------------------------------------------ auras
const seal=inner=>'<ellipse cx="32" cy="47" rx="27" ry="11" fill="'+INK+'"/><ellipse cx="32" cy="47" rx="25" ry="9.400" fill="none" stroke="url(#PAINT_a)" stroke-width="4"/><ellipse cx="32" cy="47" rx="16" ry="5.600" fill="none" stroke="'+W+'" stroke-width="1.800" opacity=".85"/>'+inner;
const auras={
  embers:()=>seal(g(flame,13,33,-12,.5)+g(flame,51,33,12,.5)+g(flame,32,30,0,.84)),
  tides:()=>seal(g(wave,23,32,0,.62)+g(wave,42,32,0,.62,-1)+o(32,11,4,W,2)+o(20,14,2.6,"i",1.6)+o(45,15,2.6,"i",1.6)),
  oasis:()=>seal(g(leaf,14,34,-42,.52)+g(leaf,50,34,42,.52)+g(leaf,32,28,0,.7)+rep(5,i=>'<g transform="rotate('+i*72+' 32 21)">'+p("M32 20C26 15 27 8 32 5C37 8 38 15 32 20Z","#ffd1ec",1.6)+"</g>")+o(32,21,3.6,"y",1.6)),
  tempest:()=>seal(g(bolt,14,29,10,.52)+g(bolt,50,29,-10,.52)+g(bolt,32,26,2,.8)),
  eclipse:()=>seal(spin(h("M30 -4L34 -4L33 12H31Z","a",.95),12)+o(32,28,17,"#0c0418",3,"#ffb46a")+h("M17 25A16 16 0 0 1 32 13A21 21 0 0 0 17 25Z",W,.9)),
  royal:()=>seal(p(burst(32,26,12,25,15),"y",2.4)+o(32,26,13,"b",2)+g(crown,32,25,0,.32))
};
// ---------------------------------------------------------------- potions
const flask=(liquid,extra)=>p("M25 5H39V12H36V21C48 25 54 34 52 45C50 56 42 61 32 61C22 61 14 56 12 45C10 34 16 25 28 21V12H25Z","#e4f4ff",2.6)+
  h("M16 39C24 35 38 43 48 37C52 51 44 58 32 58C20 58 13 51 16 39Z",liquid)+h("M18 33C20 28 24 26 28 25C22 31 20 38 21 46C17 42 16 38 18 33Z",W,.95)+p("M24 2H40V9H24Z","w",2)+extra;
const potions={
  draught:()=>flask("a",h("M29 41H35V46H40V52H35V57H29V52H24V46H29Z",W,.95)),
  zephyr:()=>flask("a",s("M22 47H38Q44 46 42 41M20 53H34",W,3)+g(wing,49,19,-6,.42)),
  fury:()=>flask("f",g(flame,32,46,0,.36)+spark(49,18,6,"#ffe07a")),
  stone:()=>flask("a",g(p("M32 6L54 15C54 38 46 50 32 60C18 50 10 38 10 15Z","m",4)+h("M32 12V52C22 44 16 35 16 18Z",W,.6),32,47,0,.36)+rock(51,20,.3)),
  phoenix:()=>glow(32,32,30,"H")+g(p("M34 62C30 46 14 42 14 24C14 12 24 4 40 1C54 12 54 34 40 46C38 51 37 56 38 62Z","f",2.6)+h("M38 5C24 10 18 20 21 32C27 20 32 12 38 5Z",W,.7)+s("M39 8C31 22 31 38 36 60",INK,2,.75)+s("M35 24L22 24M33 34L22 36M36 24L48 20M34 36L47 32",INK,1.7,.5)+o(38,17,5.4,"y",2)+o(38,17,2,"#ff3a20",0),32,32,8,.94)
};
const forgeArt={
  weapon:()=>p("M6 46H50L58 40V52Q44 54 42 60H18Q18 54 6 52Z","g",2.5)+h("M8 48H48V50H8Z",W,.45)+g(sword,29,27,52,.62)+g(p("M22 4H48V20H22Z","g",3)+h("M24 6H46V10H24Z",W,.6)+p("M32 20H38V60H32Z","w",2.4),47,18,38,.5)+spark(26,38,8,"#ffd76a")+spark(15,30,4.500),
  skill:()=>o(32,34,24,"y",2.8)+o(32,34,17.500,"n",2)+h("M32 34V16.500A17.500 17.500 0 0 1 49.500 34Z","a",.85)+s("M32 34V21M32 34L41 38",INK,3.6)+o(32,34,2.8,INK,0)+p("M27 3H37V10H27Z","y",2)+g(bolt,52,14,8,.36)
};
const drawings={...weapons,...relics,...auras,...potions,"forge-weapon":forgeArt.weapon,"forge-skill":forgeArt.skill};

// ---------------------------------------------------------------- wardrobe
// "c" is the cloth paint and "a" the trim paint of the piece.
const mantle="M20 12Q32 20 44 12L58 24L51 34L48 31V59H16V31L13 34L6 24Z";
const robe=p(mantle,"c",2.6)+h("M20 15Q24 18 29 19L24 57H18V29L13 31L9 24Z",W,.26)+p("M16 41H48V48H16Z","a",2)+o(32,44.500,4,"y",1.8);
const suitTops=[
  ()=>o(32,25,5,"a",2),
  ()=>g(wing,51,20,-10,.42)+g(wing,13,20,10,.42,-1)+o(32,26,4.4,"a",2),
  ()=>g(crown,32,9,0,.36)+crystal(32,28,8,4,0,"a"),
  ()=>crystal(12,20,12,5,-32,"a")+crystal(52,20,12,5,32,"a")+o(32,26,4.4,"y",2),
  ()=>'<ellipse cx="32" cy="8" rx="15" ry="5" fill="none" stroke="'+INK+'" stroke-width="6"/><ellipse cx="32" cy="8" rx="15" ry="5" fill="none" stroke="url(#PAINT_a)" stroke-width="3"/>'+crystal(32,28,8,4,0,"a")
];
const hats=[
  ()=>p("M3 43Q32 30 61 43Q32 57 3 43Z","c",2.6)+p("M15 42L30 6Q34 3 37 8L49 42Q32 49 15 42Z","c",2.6)+h("M19 41L31 9L27 43Z",W,.35)+p("M15 37Q32 44 48 36L50 43Q32 51 13 43Z","a",2),
  ()=>p("M3 33Q14 6 32 8Q50 6 61 33Q46 24 32 30Q18 24 3 33Z","c",2.6)+p("M14 33Q32 24 50 33L48 47Q32 40 16 47Z","c",2.4)+s("M6 31Q18 22 32 28Q46 22 58 31","a",3.4)+p(burst(32,20,8,8.500,4.4),"y",1.8),
  ()=>p("M16 40C8 22 10 6 18 3C26 8 27 24 25 38ZM48 40C56 22 54 6 46 3C38 8 37 24 39 38Z","n",2.4)+h("M18 9C15 18 17 28 21 36C24 26 23 14 18 9ZM46 9C49 18 47 28 43 36C40 26 41 14 46 9Z","a")+p("M9 52C9 36 20 32 32 32C44 32 55 36 55 52Q32 60 9 52Z","c",2.6)+h("M13 49C14 40 21 36 30 35C22 40 19 45 19 52Z",W,.35),
  ()=>p("M6 53L9 26L19 38L23 12L32 32L41 12L45 38L55 26L58 53Q32 62 6 53Z","i",2.6)+h("M9 50L12 34L20 43L24 21L31 37L30 55Z",W,.55)+p("M7 47Q32 56 57 47V54Q32 63 7 54Z","c",2)+o(32,54,3.6,"a",1.8)
];
const lens=(shape,extra="")=>s("M4 24L12 27M60 24L52 27",INK,7)+s("M4 24L12 27M60 24L52 27","y",3.4)+shape+extra;
const lenses=[
  ()=>lens(p("M8 23H29Q31 44 19 45Q7 44 8 23ZM35 23H56Q57 44 45 45Q33 44 35 23Z","c",2.6)+s("M8 23H56","y",3)+h("M12 27H20L13 38Q11 33 12 27ZM39 27H47L40 38Q38 33 39 27Z",W,.7)),
  ()=>lens(p("M7 20H57L53 42Q43 44 37 35H27Q21 44 11 42Z","a",2.6)+h("M12 24H50L48 28H13Z",W,.75)+h("M15 34L22 34L18 39Z","c",.7)),
  ()=>lens(p(burst(18,32,5,17,8),"a",2.4)+p(burst(46,32,5,17,8),"a",2.4)+o(18,32,6.4,"c",1.4)+o(46,32,6.4,"c",1.4)+h("M15 28L19 27L16 32ZM43 28L47 27L44 32Z",W)),
  ()=>o(30,28,19,"c",3)+o(30,28,19,"none",3.4,"y")+h("M17 26A14 14 0 0 1 32 14Q22 20 21 31Z",W,.7)+p(burst(33,31,4,9,2.6),"a",1.2)+s("M46 40Q56 50 47 61","y",2.6)
];
const fist=p("M16 26Q15 17 22 18Q24 11 31 15Q37 10 41 17Q49 16 48 26V39Q47 46 41 48H22Q15 45 16 38Z","c",2.6)+h("M20 23Q21 20 25 21L23 42Q19 41 19 36Z",W,.35)+s("M25 19V30M33 17V30M41 19V30",INK,2,.7)+p("M19 46H44L47 60H16Z","a",2.3);
const mitts=[
  ()=>rep(4,i=>p("M"+(18+i*8)+" 19L"+(20+i*8)+" 1L"+(25+i*8)+" 18Z","a",1.9))+fist,
  ()=>fist+crystal(21,15,11,4.500,-12)+crystal(32,12,12,4.800)+crystal(43,15,11,4.500,12),
  ()=>fist+rep(4,i=>p("M"+(16+i*9)+" 52L"+(19+i*9)+" 40L"+(23+i*9)+" 52Z","e",1.700))+s("M14 54Q32 46 50 55","e",3),
  ()=>g(wing,50,34,14,.52)+g(wing,14,34,-14,.52,-1)+fist
];
const blades=[
  ()=>g(sword,32,32,38,.92)+[[44,16],[36,27],[28,38]].map(q=>g(p("M32 6Q56 14 60 40Q46 34 32 42Z","a",5),q[0]+7,q[1]+5,60,.32)).join(""),
  ()=>g(sword,32,32,38,.92)+rep(6,i=>'<g transform="rotate('+i*60+' 27 39)">'+p("M27 38C20 33 21 26 27 23C33 26 34 33 27 38Z","a",1.7)+"</g>")+o(27,39,3.8,"y",1.6),
  ()=>p("M12 6Q34 18 30 58Q8 38 12 6Z","n",2.5)+p("M52 6Q30 18 34 58Q56 38 52 6Z","n",2.5)+h("M14 12Q26 26 27 50Q12 34 14 12ZM50 12Q38 26 37 50Q52 34 50 12Z","a",.8)+p("M20 50H44V58H20Z","c",2),
  ()=>p(burst(28,38,10,18,10),"y",2.2)+g(sword,33,31,38,.94)+o(28,38,4.500,"a",1.8)
];
const strikes=[
  ()=>rep(3,i=>'<circle cx="32" cy="32" r="'+(9+i*9)+'" fill="none" stroke="'+INK+'" stroke-width="6.500"/><circle cx="32" cy="32" r="'+(9+i*9)+'" fill="none" stroke="'+(i%2?W:"url(#PAINT_a)")+'" stroke-width="3.400"/>')+o(32,32,4,"c",1.6),
  ()=>p(burst(32,32,10,30,13),"f",2.4)+h(burst(32,32,10,17,8),"#fff4a8")+spark(12,12,6)+spark(53,50,6),
  ()=>swing(30,34,24,20,150,11,"a")+swing(34,34,24,-150,-20,11,"c")+spark(32,32,11),
  ()=>s("M6 58L40 24M4 44L30 20M20 60L44 34","a",5,.85)+p(burst(44,20,5,19,8.500,10),"y",2.4)+h(burst(44,20,5,10,4.500,10),W)
];
const garments={hat:hats,lens:lenses,mitt:mitts,blade:blades,flash:strikes};

// ------------------------------------------------------------------ frame
let serial=0;
const memo=new Map();
function tile(name,drawing,{tint="#ffc56b",cloth="#5a6e90",rarity=0,color=rarities[rarity].color}){
  const used=(k,body)=>body.includes("PAINT_"+k+")");
  const body=drawing();
  const accents={a:[mix(tint,"#ffffff",.62),tint,mix(tint,"#170826",.48)],c:[mix(cloth,"#ffffff",.34),cloth,mix(cloth,"#0a0618",.42)],d:[tint,mix(tint,"#170826",.5),"#170826"]};
  const defs=Object.entries({...paints,...accents}).filter(([k])=>used(k,body)).map(([k,list])=>linear(k,list)).join("");
  const studs=rep(rarity+1,i=>{const x=32+(i-rarity/2)*9;return '<path d="M'+x+" 57.400L"+(x+3.600)+" 61L"+x+" 64.600L"+(x-3.600)+' 61Z" fill="'+color+'" stroke="#0b0718" stroke-width="1.300"/>'});
  return '<svg data-ware="'+name+'" aria-hidden="true" viewBox="0 0 64 66" stroke-linejoin="round"><defs>'+
    '<clipPath id="PAINT_C"><rect x="2" y="2" width="60" height="60" rx="13"/></clipPath>'+
    '<radialGradient id="PAINT_z" cy=".4" r=".72">'+stops([mix(color,"#101a34",.42),mix(color,"#0c1226",.72),"#070a18"])+"</radialGradient>"+
    '<linearGradient id="PAINT_q" x2="0" y2="1">'+stops([mix(color,"#ffffff",.66),color,mix(color,"#05030e",.5),color])+"</linearGradient>"+
    halo("G",tint)+(used("H",body)?halo("H","#ffd24a"):"")+defs+"</defs>"+
    '<g clip-path="url(#PAINT_C)"><path d="M2 2H62V62H2Z" fill="url(#PAINT_z)"/><path d="M32 32L20-4H44ZM32 32L68 10V26ZM32 32L68 50 56 68ZM32 32L30 68H12ZM32 32L-4 48V32Z" fill="'+color+'" opacity=".13"/><circle cx="32" cy="32" r="27" fill="url(#PAINT_G)" opacity=".5"/>'+
    '<g transform="translate(5.100 4.300) scale(.84)">'+body+'</g><path d="M4 22Q32 8 60 22V4H4Z" fill="#fff" opacity=".07"/></g>'+
    '<rect x="2" y="2" width="60" height="60" rx="13" fill="none" stroke="#0b0718" stroke-width="4"/><rect x="2" y="2" width="60" height="60" rx="13" fill="none" stroke="url(#PAINT_q)" stroke-width="2.300"/>'+studs+"</svg>";
}
function icon(name,drawing,look){
  const key=name+"/"+look.rarity;
  if(!memo.has(key))memo.set(key,tile(name,drawing,look));
  return memo.get(key).replaceAll("PAINT_","ware"+(++serial)+"_");
}
// Equipment uses the same frame with its own six rarity colours.
export {icon as framed};
export const wareIcon=id=>icon(id,drawings[id],ware(id));
export const forgeIcon=(id,rank)=>icon("forge-"+id,drawings["forge-"+id],{tint:id==="weapon"?"#ff9a3c":"#58c8ff",rarity:Math.min(3,Math.floor(rank*.8))});
const cosmeticDrawings={
 "ember-wisp":()=>g(flame,32,33,0,.9)+o(25,31,2.3,INK,0)+o(39,31,2.3,INK,0)+o(26,30,.8,W,0)+o(40,30,.8,W,0)+spark(48,14,5),
 "star-halo":()=>'<ellipse cx="32" cy="34" rx="25" ry="13" fill="none" stroke="'+INK+'" stroke-width="8"/><ellipse cx="32" cy="34" rx="25" ry="13" fill="none" stroke="url(#PAINT_y)" stroke-width="4"/>'+spin(spark(32,14,6),8),
 "wind-scarf":()=>p("M10 16Q32 5 54 16L49 26Q32 17 15 26Z","c",2.6)+p("M20 23Q28 32 22 58L10 53Q18 36 20 23Z","c",2.6)+p("M42 23Q36 37 47 58L57 51Q45 34 42 23Z","c",2.6)+s("M13 48L22 53M45 52L53 47","a",3),
 "crescent-crown":()=>g(crown,32,40,0,.82)+g(crescentMoon,32,14,0,.43),
 "glow-steps":()=>g(p("M24 5Q34 5 34 19Q34 31 26 32Q16 31 17 20Q17 5 24 5Z","a",2.4)+o(24,43,8,"a",2.4),-7,-5,-18,1)+g(p("M24 5Q34 5 34 19Q34 31 26 32Q16 31 17 20Q17 5 24 5Z","a",2.4)+o(24,43,8,"a",2.4),10,8,18,1),
 "spark-gloves":()=>g(fist,18,32,-12,.65)+g(fist,46,32,12,.65,-1)+spark(32,12,8)+spark(32,52,6)
};
export const cosmeticIcon=item=>icon(item.id,cosmeticDrawings[item.id],{tint:item.trim,cloth:item.base,rarity:item.rarity});
// Coins decide the tier of a cosmetic, so price and frame always agree.
export const styleRarity=coins=>coins>=300?3:coins>=125?2:coins>=70?1:0;
export const garmentIcon=(slot,item,rarity)=>slot==="suit"
  ?icon("suit"+item.id,()=>robe+suitTops[item.shape?1+(item.shape-1)%4:0](),{tint:item.trim,cloth:item.color,rarity})
  :icon(slot+"-"+(item.id||"none"),item.id?garments[slot][item.style]:()=>s("M16 16L48 48M48 16L16 48",INK,10)+s("M16 16L48 48M48 16L16 48","#8fa2c0",5),{tint:item.trim,cloth:item.base,rarity});
const line=body=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+body+"</svg>";
const glyphs={
  atk:'<path d="M20 3l-9.500 9.500M20 3h-5l-7 7 6 6 7-7ZM9 15l-5 5M6 12l6 6"/>',hp:'<path d="M12 20C4 14 3 10 4 7c1.500-4 6-4 8 0 2-4 6.500-4 8 0 1 3 0 7-8 13Z"/>',
  crit:'<path d="M12 2l2.500 7.500L22 12l-7.500 2.500L12 22l-2.500-7.500L2 12l7.500-2.500Z"/>',speed:'<path d="M3 7h9M2 12h7M3 17h9M13 5l7 7-7 7"/>',
  cd:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',guard:'<path d="M12 3l8 3c0 8-3 12-8 15-5-3-8-7-8-15Z"/>',
  leech:'<path d="M12 3c5 6 6 8 6 11a6 6 0 0 1-12 0c0-3 1-5 6-11ZM9 14h6M12 11v6"/>',aura:'<circle cx="12" cy="12" r="3.500"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  weapons:'<path d="M20 3l-9.500 9.500M20 3h-5l-7 7 6 6 7-7ZM9 15l-5 5M6 12l6 6"/>',relics:'<path d="M12 2l7 7-7 13L5 9ZM5 9h14M9 9l3 13 3-13"/>',
  potions:'<path d="M9 2h6M10 2v6c-4 2-5 5-5 7a7 7 0 0 0 14 0c0-2-1-5-5-7V2M6 14c4-2 8 2 12 0"/>',
  sets:'<path d="M4 9l3 2 5-7 5 7 3-2-2 7H6ZM6 16h12M8 20h8"/><circle cx="12" cy="12.500" r="1"/>',
  style:'<path d="M8 4c2 2 6 2 8 0l6 5-3 4-2-1v9H7v-9l-2 1-3-4Z"/>',deals:'<path d="M3 11h18v10H3ZM2 7h20v4H2ZM12 7v14M12 7C6 7 6 2 9 2c2 0 3 3 3 5 0-2 1-5 3-5 3 0 3 5-3 5Z"/>'
};
export const glyph=key=>line(glyphs[key]);
export {coin,gemIcon as gem} from "./chest-art.js";
