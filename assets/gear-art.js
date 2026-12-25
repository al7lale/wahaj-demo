// One drawing for every slot and set, dressed up further with each rarity step.
// Weapons borrow the hero's own weapon, so a mage finds staves and a ninja finds stars.
import {kit,art} from "./skill-art.js";
import {framed} from "./ware-art.js";
import {colors} from "./gear.js";
const {INK,W,p,h,s,o,glow,g,rep,spin,burst,spark,crystal,flame,wing}=kit;
// Dawn is warm gold, Fortress is blue steel, Wind is green cloth.
const looks=[{tint:"#ffb13d",cloth:"#b0402c"},{tint:"#7fb8ff",cloth:"#3f659c"},{tint:"#5cf0c4",cloth:"#1d8a80"}];
const sun=(x,y,z)=>p(burst(x,y,8,z,z*.58),"y",1.900)+o(x,y,z*.38,"a",1.400);
const gust=(x,y,z)=>g(s("M4 24H40Q54 24 52 12Q48 4 40 10M4 36H52Q64 38 58 50Q50 56 46 46",INK,11)+s("M4 24H40Q54 24 52 12Q48 4 40 10M4 36H52Q64 38 58 50Q50 56 46 46","a",5),x,y,0,z);
const heads=[
 ()=>p("M10 40C8 20 18 10 32 10C46 10 56 20 54 40L52 52Q32 60 12 52Z","c",2.600)+h("M14 38C14 24 21 15 31 14C23 20 20 28 20 50L15 49Z",W,.38)+p("M4 38L8 14L19 30L32 2L45 30L56 14L60 38Q32 50 4 38Z","y",2.600)+h("M8 36L11 23L20 34L31 9V42Q18 42 8 36Z",W,.5)+sun(32,31,9),
 ()=>p("M15 30C-2 26 -1 8 7 2C8 14 15 18 25 20ZM49 30C66 26 65 8 57 2C56 14 49 18 39 20Z","n",2.600)+p("M11 40C9 18 19 9 32 9C45 9 55 18 53 40V56H40V42H24V56H11Z","m",2.800)+h("M15 38C15 22 22 14 31 13C24 20 21 27 21 40V52H15Z",W,.7)+p("M27 9H37V46L32 54L27 46Z","a",2.400)+p("M11 33H53V41H11Z","c",2),
 ()=>g(wing,56,24,22,.46)+g(wing,8,24,-22,.46,-1)+p("M32 1C44 12 54 24 54 46L48 58H16L10 46C10 24 20 12 32 1Z","c",2.800)+h("M30 7C20 18 15 28 15 45L19 54H22C18 38 22 22 30 7Z",W,.4)+p("M20 34Q32 24 44 34L42 54H22Z",INK,1)+p("M8 44Q32 34 56 44L53 54Q32 45 11 54Z","a",2.200)+o(32,20,4.400,"y",1.800)
];
const plate="M18 8L26 14H38L46 8L56 18L52 32V50Q44 60 32 62Q20 60 12 50V32L8 18Z";
const chests=[
 ()=>p(plate,"y",2.800)+h("M18 12L25 17L22 56Q16 52 15 48V31L12 19Z",W,.55)+p("M20 34H44L41 56Q32 61 23 56Z","c",2.200)+sun(32,29,12)+p("M2 22Q8 8 20 8L16 26ZM62 22Q56 8 44 8L48 26Z","c",2.400),
 ()=>p(plate,"m",2.800)+h("M18 12L25 17L22 56Q16 52 15 48V31L12 19Z",W,.75)+p("M1 30L3 12L10 2L18 10L20 28ZM63 30L61 12L54 2L46 10L44 28Z","a",2.600)+p("M32 18L43 24V38Q40 46 32 50Q24 46 21 38V24Z","c",2.400)+h("M32 21L24 25V37Q26 43 32 46Z",W,.4)+s("M15 54H49",INK,3),
 ()=>p(plate,"c",2.800)+h("M18 12L25 17L22 56Q16 52 15 48V31L12 19Z",W,.34)+p("M8 18L20 7Q32 24 48 7L56 18Q40 36 30 34Q18 32 8 18Z","a",2.400)+gust(32,44,.48)+g(wing,58,18,16,.36)+g(wing,6,18,-16,.36,-1)
];
const fingers=p("M18 34V17Q18 11 22 11T27 17V9Q27 4 31 4T36 9V11Q36 6 40 6T44 12V18Q45 13 48 14T51 19V37Q51 46 44 50H24Q15 42 9 32Q8 26 13 26T18 34Z","m",2.600)+h("M20 32V17Q21 13 24 14V38H20ZM29 28V10Q30 7 33 8V28Z",W,.75)+s("M27 17V29M36 13V29M44 18V30",INK,1.800,.7);
const cuff=(f="c")=>p("M20 46H48L53 62H14Z",f,2.600)+h("M23 48H29L25 60H18Z",W,.35);
const hands=[
 ()=>fingers+cuff()+p("M17 44H50V50H17Z","y",2)+sun(34,38,9.500),
 ()=>rep(3,i=>p("M"+(19+i*10)+" 14L"+(23+i*10)+" -2L"+(28+i*10)+" 13Z","y",2))+g(fingers,32,35,0,.94)+cuff("a")+p("M18 28H50V41H18Z","a",2.200)+o(26,34.500,2.500,"y",1.200)+o(42,34.500,2.500,"y",1.200),
 ()=>g(wing,56,46,14,.46)+g(wing,8,46,-14,.46,-1)+rep(4,i=>p("M"+(19+i*8)+" 15Q"+(20+i*8)+" 4 "+(26+i*8)+" 0Q"+(27+i*8)+" 9 "+(25+i*8)+" 16Z","a",1.800))+g(fingers,32,34,0,.92)+cuff()+s("M17 54Q34 46 50 55","a",3)
];
const boot=f=>p("M16 5H39V31C44 40 57 40 61 48V58H14C11 47 17 38 16 26Z",f,2.800)+h("M20 15H26C26 28 22 36 20 50H17C17 37 20 30 20 15Z",W,.5);
const feet=[
 ()=>boot("c")+p("M13 3H42V13H13Z","y",2.200)+p("M13 51H62V60H13Z","y",2.200)+sun(33,31,10),
 ()=>boot("m")+p("M12 3H43V15H12Z","a",2.400)+p("M36 32Q50 34 57 44L44 50Q40 40 30 40Z","a",2.200)+p("M12 50H62V61H12Z","c",2.400)+p("M56 46L68 52L57 58Z","y",1.800)+o(20,9,2,"y",1)+o(35,9,2,"y",1),
 ()=>g(wing,13,22,-20,.62,-1)+g(boot("c"),35,33,0,.94)+p("M17 5H44V13H17Z","a",2.200)+s("M24 26Q34 20 42 26M24 34Q34 28 45 34","a",3)+p("M16 53H63V60H16Z","n",2)
];
const badge=[()=>sun(52,52,10),()=>p("M52 40L62 44V54Q60 61 52 64Q44 61 42 54V44Z","a",2.200)+h("M52 44L46 46V54Q48 58 52 60Z",W,.5),()=>o(52,52,10,"c",2.200)+gust(52,52,.24)];
const weapon=(set,job)=>g(art[job].attack(),30,30,0,.94)+badge[set]();
// Rarity on top of the frame colour: sparkles, then rays, then fire, then wings of light.
const behind=[
 "",
 "",
 glow(32,32,30,"G",.7),
 spin(h("M29 32L25 -8H39L35 32Z","#ffe9a0",.34),8),
 spin(h("M28 32L23 -8H41L36 32Z","#ffb24a",.4),8,12)+g(flame,8,42,-18,.5)+g(flame,56,42,18,.5),
 spin(h("M28 32L22 -8H42L36 32Z","#ff7aa0",.46),10)+g(wing,60,28,14,.7)+g(wing,4,28,-14,.7,-1)
];
const front=["","",spark(9,12,6),spark(9,12,7)+spark(55,14,5),spark(9,10,7)+spark(55,12,6)+spark(56,40,4),spark(8,9,8)+spark(56,10,8)+spark(6,44,5)+crystal(32,2,7,3.400,0,"#ff3f6a")];
const drawings=[heads,chests,hands,feet];
export const gearIcon=({slot,set,rank},job="warrior")=>framed(["gear",slot,set,slot===4?job:""].join("-"),
 ()=>behind[rank]+(slot===4?weapon(set,job):drawings[slot][set]())+front[rank],{...looks[set],rarity:rank,color:colors[rank]});
// Plain silhouettes for the empty places on the hero and for the bag tabs.
const line=body=>'<svg class="slot-mark" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+body+"</svg>";
export const slotMark=slot=>line([
 '<path d="M5 13a7 7 0 0 1 14 0v7h-4v-5H9v5H5ZM12 6v6"/>',
 '<path d="M7 3l3 2h4l3-2 4 4-2 5v7c-4 3-10 3-14 0v-7L3 7Z"/>',
 '<path d="M8 13V6.500a1.500 1.500 0 0 1 3 0V4.500a1.500 1.500 0 0 1 3 0v2a1.500 1.500 0 0 1 3 0V14c0 2-1 3-2 4v3H9v-3c-2-1-4-4-4-6 0-1.500 2-1.500 3 1Z"/>',
 '<path d="M7 3h7v8c2 3 6 2 7 6v3H6c-1-5 1-6 1-9ZM6 17h15"/>',
 '<path d="M20 3l-9.500 9.500M20 3h-5l-7 7 6 6 7-7ZM9 15l-5 5M6 12l6 6"/>'
][slot]);
export const allMark=line('<path d="M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4ZM14 14h6v6h-6Z"/>');
