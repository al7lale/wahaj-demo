// Big, bright pictures for boosts and rewards. A child should know what a card gives
// from the drawing and its number alone; the words underneath are only a reminder.
// Drawn on the same 64-unit canvas and with the same inked line as the skill buttons.
import {kit,art} from "./skill-art.js";
import {paints,linear,halo} from "./sigils.js";
import {rich} from "./chest-art.js";
const {INK,W,p,h,s,tube,o,glow,g,rep,spin,swing,burst,spark,crystal,rock,bolt,flame,crescentMoon,crown,wing,wave,eye,sword}=kit;

const heart=(f="r")=>p("M32 59C10 43 4 31 6 20C8 8 24 4 32 17C40 4 56 8 58 20C60 31 54 43 32 59Z",f,3)+h("M12 25C11 15 20 11 26 17C18 17 15 22 16 31Z",W,.85);
const shield=(f="i")=>p("M32 4C40 10 49 12 58 12C60 36 50 52 32 61C14 52 4 36 6 12C15 12 24 10 32 4Z",f,3)+h("M32 8C24 14 17 16 10 16C10 35 18 48 32 56Z",W,.38);
// The two badges that turn any subject into "more of it" or "less of it".
const up=(x=49,y=47,z=.44)=>g(p("M32 2L60 32H45V62H19V32H4Z","U",6)+h("M32 9L14 28H24V56H30V12Z",W,.5),x,y,0,z);
const down=(x=49,y=47,z=.44)=>g(p("M32 62L4 32H19V2H45V32H60Z","U",6)+h("M23 6H30V36H12Z",W,.45),x,y,0,z);
const coinAt=(x,y,r)=>o(x,y,r,"y",2.6)+'<circle cx="'+x+'" cy="'+y+'" r="'+r*.68+'" fill="none" stroke="#b8690c" stroke-width="1.6"/>'+p(burst(x,y,5,r*.56,r*.25),"#f08a12",1.4);
const clock=p("M26 2H38V10H26Z","y",2.2)+o(32,35,25,"y",3)+o(32,35,18.500,"n",2)+s("M32 22V35L41 41",INK,4.4)+o(32,35,3,"r",1.4);
const skull=p("M32 6C49 6 57 18 55 31C54 38 48 39 47 45V54H17V45C16 39 10 38 9 31C7 18 15 6 32 6Z","n",3)+h("M15 29Q26 24 30 33Q27 43 18 40ZM49 29Q38 24 34 33Q37 43 46 40Z",INK)+h("M32 38L36 45H28Z",INK)+s("M26 48V53M32 48V53M38 48V53",INK,2)+h("M15 20C18 13 24 10 30 10C22 13 18 18 17 25Z",W,.8);
const cup=p("M16 6H48C48 24 44 36 36 39V47H45V57H19V47H28V39C20 36 16 24 16 6Z","y",3)+s("M16 11C4 9 5 27 20 28M48 11C60 9 59 27 44 28",INK,6)+s("M16 11C4 9 5 27 20 28M48 11C60 9 59 27 44 28","y",2.800)+h("M21 9H28C27 22 29 30 32 35C23 32 21 20 21 9Z",W,.6)+p(burst(33,20,5,8,3.600),"r",1.6);
const key=o(19,19,15,"y",3)+o(19,19,6,"#2a1636",2)+p("M28 25L58 53L52 60L45 53L41 57L35 51L39 47L23 32Z","y",2.8)+h("M9 17A11 11 0 0 1 20 8A16 16 0 0 0 9 17ZM30 29L51 49L49 51L28 32Z",W,.7);
const chest=p("M5 29C5 11 15 7 32 7C49 7 59 11 59 29Z","w",3)+p("M4 28H60V57H4Z","t",3)+p("M4 26H60V34H4Z","y",2.2)+p("M11 8H20V57H11ZM44 8H53V57H44Z","y",2)+p("M25 24H39V41Q32 47 25 41Z","y",2.4)+o(32,32,3.200,INK,0)+h("M9 25C10 15 16 12 25 11C19 15 17 19 17 25Z",W,.4);
const ticket=g(p("M4 16H60V27A6 6 0 0 0 60 39V50H4V39A6 6 0 0 0 4 27Z","f",3)+s("M42 18V48",W,2.4)+p("M12 24L23 33L12 42ZM24 24L35 33L24 42Z",W,2),32,32,-10,.98);
const boot=p("M17 5H38V31C42 40 56 40 60 48V58H15C12 47 17 38 17 26Z","w",3)+p("M14 5H41V14H14Z","y",2.2)+p("M14 52H61V59H14Z","y",2)+h("M21 17H27C27 28 23 36 21 48H18C18 36 21 30 21 17Z",W,.45);
const hammer=g(p("M27 20H37V62H27Z","w",2.6)+p("M10 5H48L58 13L48 24H10Z","m",3)+h("M13 8H45L50 13H13Z",W,.85)+p("M10 5H18V24H10Z","y",2),32,32,28,.96);
const blast=p(burst(32,34,11,29,15),"f",3)+p(burst(32,34,9,18,9,12),"b",1.600)+o(32,34,6,W,0);
const box=(inner,f="v")=>glow(32,22,25)+p("M6 28C6 12 16 8 32 8C48 8 58 12 58 28Z",f,2.8)+p("M5 28H59V56Q32 62 5 56Z",f,2.8)+p("M11 10H20V59L11 57.500ZM44 10H53V57.500L44 59Z","y",2)+p("M4 26H60V33H4Z","y",2.2)+inner;
const paw=p("M32 30C43 30 52 43 47 53C43 60 37 54 32 54C27 54 21 60 17 53C12 43 21 30 32 30Z","a",3)+[[12,27,-22],[24,14,-7],[40,14,7],[52,27,22]].map(q=>g(p("M32 14C42 14 46 28 43 38C40 48 24 48 21 38C18 28 22 14 32 14Z","a",6),q[0],q[1],q[2],.4)).join("")+h("M22 44C24 37 28 34 32 34C27 38 25 42 25 49Z",W,.8);
const shards=crystal(32,30,26,10,0,"a")+crystal(14,41,16,6.500,-24,"a")+crystal(50,41,16,6.500,24,"a");

// People, places and signs of the story road and the main menu.
const head=(x,y,r,hair,skin="#ffd2a8")=>o(x,y,r,skin,2.600)+p("M"+(x-r)+" "+(y-r*.1)+"C"+(x-r*1.1)+" "+(y-r*1.500)+" "+(x+r*1.1)+" "+(y-r*1.500)+" "+(x+r)+" "+(y-r*.1)+"Q"+(x+r*.4)+" "+(y-r*.55)+" "+x+" "+(y-r*.55)+"Q"+(x-r*.4)+" "+(y-r*.55)+" "+(x-r)+" "+(y-r*.1)+"Z",hair,2.200)+o(x-r*.38,y+r*.18,r*.13,INK,0)+o(x+r*.38,y+r*.18,r*.13,INK,0)+s("M"+(x-r*.3)+" "+(y+r*.52)+"Q"+x+" "+(y+r*.8)+" "+(x+r*.3)+" "+(y+r*.52),INK,2);
const bust=(x,y,z,hair,shirt)=>g(p("M10 64C10 46 20 41 32 41C44 41 54 46 54 64Z",shirt,3)+head(32,25,15,hair),x,y,0,z);
const child=o(12,24,7,"#8a4a22",2.200)+o(52,24,7,"#8a4a22",2.200)+p("M14 62C14 46 22 42 32 42C42 42 50 46 50 62Z","#ff6f9c",2.800)+h("M28 43H36L34 50H30Z",W,.9)+head(32,26,17,"#8a4a22")+p("M32 8L22 3V13ZM32 8L42 3V13Z","#ff4a7a",1.800);
const lamp=s("M32 2V10",INK,6)+s("M32 2V10","#d8a24c",3)+p("M20 14Q32 4 44 14Z","y",2.600)+p("M17 15H47L43 50H21Z","#ffe9a0",3)+g(flame,32,33,0,.5)+s("M24 16L27 49M40 16L37 49",INK,2)+p("M15 49H49V58H15Z","y",2.600);
const book=p("M4 12Q18 6 32 14Q46 6 60 12V54Q46 48 32 56Q18 48 4 54Z","r",3)+p("M9 13Q21 9 32 17V51Q21 44 9 48Z","n",1.800)+p("M55 13Q43 9 32 17V51Q43 44 55 48Z","n",1.800)+s("M14 21Q21 19 27 23M14 29Q21 27 27 31M14 37Q21 35 27 39","#a8683a",2.200)+p(burst(44,31,5,9,4),"y",1.600);
const keep=p("M14 60V24H50V60Z","g",3)+p("M9 26V8H18V14H27V8H37V14H46V8H55V26Q32 32 9 26Z","m",3)+p("M25 60V46Q32 36 39 46V60Z","#2a1636",2.400)+h("M20 32H25V41H20ZM39 32H44V41H39Z","#ffd24a")+h("M17 28H22V58H17Z",W,.35);

// name: [colour behind the drawing, drawing]
const drawings={
 attack:["#ff8a3c",()=>g(sword,25,33,-18,.98)+up()],
 tempo:["#ffd24a",()=>s("M2 18H14M0 32H10M2 46H14",W,3.600)+g(sword,29,32,28,.88)+g(sword,42,33,-24,.88)+g(bolt,52,48,8,.42)],
 defense:["#4aa8ff",()=>g(shield(),28,30,0,.96)+up()],
 ward:["#4aa8ff",()=>g(shield(),32,32,0,1)+p(burst(32,30,4,17,6),"y",2.2)],
 heart:["#ff4a6a",()=>heart()],
 health:["#ff4a6a",()=>g(heart(),29,31,0,.98)+up()],
 mend:["#ff4a6a",()=>g(heart(),26,37,0,.82)+g(sword,49,18,42,.52)+spark(12,10,6)],
 feast:["#ff6a4a",()=>glow(32,32,30,"H",.8)+heart()+p("M27 22H37V31H46V41H37V50H27V41H18V31H27Z",W,2.4)],
 breeze:["#54e6b0",()=>g(heart("e"),27,36,0,.84)+g(clock,48,18,0,.5)],
 bolt:["#ffd24a",()=>g(bolt,32,32,0,1.02)],
 power:["#ffd24a",()=>g(bolt,27,31,0,.96)+up()],
 chain:["#4cc8ff",()=>s("M16 40Q32 6 50 24",INK,8)+s("M16 40Q32 6 50 24","#8fe9ff",4)+g(bolt,32,24,12,.8)+g(skull,13,47,-6,.42)+g(skull,51,45,6,.42)],
 crown:["#ffd24a",()=>glow(32,28,30,"H",.8)+g(crown,32,40,0,.86)+g(bolt,32,17,8,.5)],
 pulse:["#ffb02e",()=>o(32,32,28,"y",3)+o(32,32,20.500,"k",2)+g(bolt,32,32,0,.84)],
 blast:["#ff7a2a",()=>blast],
 trail:["#ff7a2a",()=>g(art.warrior.dodge(),24,24,0,.72)+g(blast,45,45,0,.6)],
 burn:["#ff7a2a",()=>flame],
 slow:["#6fdcff",()=>spin(tube("M32 32V7","#8fe4ff",4)+s("M32 15L25 9M32 15L39 9",INK,6)+s("M32 15L25 9M32 15L39 9","#d6f8ff",2.800),6)+o(32,32,6,"i",2.2)],
 push:["#58efb0",()=>wave+s("M40 52H60M46 58H58","#d8fff0",3)],
 pull:["#9d6cff",()=>swing(32,32,25,-40,150,11,"a")+swing(32,32,25,140,330,11,"a")+o(32,32,9,"k",2.4)+spark(32,32,8)],
 quake:["#ffb840",()=>rock(24,24,.72)+rock(45,33,.6,40)+s("M4 56L17 48L25 58L38 47L47 58L60 49",INK,7)+s("M4 56L17 48L25 58L38 47L47 58L60 49","#ffdf6a",3.400)],
 speed:["#58efb0",()=>s("M2 24H14M0 36H12M4 48H12","#d8fff0",3.600)+g(boot,36,32,0,.92)+g(wing,17,20,-14,.42,-1)],
 cooldown:["#8fc7ff",()=>g(clock,29,31,0,.96)+down()],
 clock:["#ffd24a",()=>clock],
 crit:["#ffd24a",()=>p(burst(32,32,4,31,10),"y",3)+p(burst(32,32,4,19,8,45),"f",2)+o(32,32,5,W,1.4)],
 dodge:["#58efb0",()=>art.warrior.dodge()],
 breaker:["#ff5884",()=>g(shield("r"),32,32,0,1)+p("M34 8L25 27L35 31L24 56L46 26L35 23L43 10Z",INK,1)+h("M35 11L28 26L38 29L29 47L42 28L32 25L39 11Z","#ffe9a0")],
 medal:["#af8aff",()=>p("M12 3H27L36 26H22ZM52 3H37L28 26H42Z","r",2.600)+o(32,41,19,"y",3)+p(burst(32,41,5,12,5.400),W,1.800)],
 coins:["#ffd24a",()=>coinAt(43,22,15)+coinAt(20,28,15)+coinAt(35,45,16)],
 gems:["#a98aff",()=>glow(32,32,30)+p("M17 8H47L61 27L32 60L3 27Z","a",3)+h("M17 8L22 27L32 8L42 27L47 8Z",W,.55)+h("M3 27H22L32 60Z","#4b1da8",.4)+s("M3 27H61M22 27L32 58L42 27",W,1.800,.7)],
 shards:["#5fe9ff",()=>shards],
 ember:["#ff7a2a",()=>glow(32,34,30,"H",.8)+g(flame,32,32,0,1)],
 key:["#ffd24a",()=>key],
 talk:["#5fe9ff",()=>p("M6 10Q32 0 58 10V40Q46 46 32 45L18 60L19 43Q12 43 6 40Z",W,3)+o(19,26,4.500,"#2f86e0",0)+o(32,26,4.500,"#2f86e0",0)+o(45,26,4.500,"#2f86e0",0)],
 candle:["#ffb13d",()=>glow(32,18,20,"H")+g(flame,32,15,0,.44)+p("M22 28Q32 24 42 28V54H22Z","n",3)+p("M22 28Q25 40 28 32Q31 44 35 32Q39 38 42 28Q32 24 22 28Z",W,1.800)+p("M10 53H54Q52 62 32 62Q12 62 10 53Z","y",2.800)],
 lantern:["#ffd24a",()=>glow(32,32,30,"H",.8)+lamp],
 child:["#ff7fd0",()=>child],
 mirror:["#8feaff",()=>p("M32 1C46 1 53 14 53 27C53 41 45 51 32 51C19 51 11 41 11 27C11 14 18 1 32 1Z","y",3)+p("M32 7C42 7 47 17 47 27C47 38 41 45 32 45C23 45 17 38 17 27C17 17 22 7 32 7Z","i",2)+h("M21 28C21 18 27 12 34 11L24 40Q21 35 21 28Z",W,.8)+p("M27 50H37V63H27Z","y",2.400)],
 lighthouse:["#ffd24a",()=>h("M32 14L-2 2V26ZM32 14L66 2V26Z","#ffe98a",.75)+p("M23 22H41L46 61H18Z",W,3)+h("M22 31H42L43 40H21ZM20 49H44L45 58H19Z","#e0384a")+p("M22 9H42V22H22Z","#ffd24a",2.600)+p("M19 10L32 -1L45 10Z","r",2.400)],
 steps:["#8feaff",()=>[[18,46,-14],[36,26,12],[50,8,-8]].map(([x,y,a],i)=>g(p("M32 14C42 14 45 28 42 38C40 46 24 46 22 38C19 28 22 14 32 14Z",i===2?"y":"i",4)+p("M25 50H39Q39 60 32 60Q25 60 25 50Z",i===2?"y":"i",4),x,y,a,.46)).join("")],
 book:["#ff8a3c",()=>book],
 tower:["#ff6a4a",()=>g(keep,32,36,0,.86)+tube("M32 14V-1","#a8683a",2.800)+p("M32 -2L48 4L32 10Z","r",2)],
 swords:["#ffd24a",()=>g(sword,32,32,42,.98)+g(sword,32,32,-42,.98)],
 shop:["#54e6b0",()=>p("M9 28H55V60H9Z","n",3)+p("M37 38H49V60H37Z","w",2.200)+p("M14 37H31V50H14Z","i",2.200)+p("M8 6H56L62 26Q58 34 51.500 27Q46 34 40 27Q32 35 24 27Q18 34 12.500 27Q6 34 2 26Z","r",3)+h("M20 8H28L25 29Q19 33 13 27ZM36 8H44L51 27Q46 32 39 28Z",W,.9)],
 target:["#ff6a4a",()=>o(32,33,29,"r",3)+o(32,33,20,W,2)+o(32,33,11.500,"r",2)+o(32,33,4,W,1.400)+g(sword,45,20,-136,.62)],
 gift:["#ff7fd0",()=>p("M8 30H56V60H8Z","r",3)+p("M4 18H60V32H4Z","#ff5a7c",3)+p("M26 18H38V60H26Z","y",2.200)+p("M32 18C14 20 10 2 22 3C30 4 32 12 32 18C32 12 34 4 42 3C54 2 50 20 32 18Z","y",2.800)+h("M11 34H17V56H11Z",W,.35)],
 solo:["#ffd24a",()=>bust(32,32,1,"#5a3018","r")],
 team:["#58efb0",()=>bust(13,33,.72,"#2c1650","v")+bust(51,33,.72,"#a8683a","e")+bust(32,36,.9,"#5a3018","r")],
 hammer:["#ff8a3c",()=>hammer],
 map:["#54e6b0",()=>p("M3 12L22 5L42 12L61 5V52L42 59L22 52L3 59Z","n",3)+h("M22 5L42 12V59L22 52Z","#d8c094",.7)+s("M10 46Q20 30 30 38T50 20","#e0384a",3.400)+g(p("M32 2C44 2 50 12 48 22C46 34 36 46 32 60C28 46 18 34 16 22C14 12 20 2 32 2Z","r",4)+o(32,21,8,W,2),48,17,0,.42)],
 chest:["#ffb93a",()=>chest],
 box:["#c274ff",()=>box(p("M32 20L42 34L32 48L22 34Z","a",2.600)+h("M32 24V44L25 34Z",W,.65))],
 ticket:["#ff8a3c",()=>ticket],
 skull:["#ff5a4a",()=>skull],
 boss:["#ff5a4a",()=>g(skull,32,39,0,.78)+g(crown,32,13,0,.52)],
 rush:["#ff5a4a",()=>g(skull,25,35,0,.86)+g(clock,49,17,0,.52)],
 survive:["#ffb13d",()=>spin(h("M29 1H35L33 15H31Z","y"),12)+g(shield("y"),32,33,0,.8)+g(heart(),32,31,0,.42)],
 cup:["#ffd24a",()=>cup],
 flag:["#54e6b0",()=>tube("M14 4V62","#a8683a",4.400,"#f0c48a")+p("M16 7C28 1 38 15 58 7V36C40 44 30 29 16 36Z","e",3)+h("M20 11C29 7 37 16 44 15C36 20 29 14 20 18Z",W,.6)],
 ally:["#4aa8ff",()=>g(paw,28,33,0,.94)+g(heart(),50,15,0,.4)],
 allyhp:["#4aa8ff",()=>g(paw,27,30,0,.92)+up()],
 forge:["#ff8a3c",()=>g(hammer,29,30,0,.96)+up()],
 hourglass:["#4cc8ff",()=>p("M12 4H52V12C52 24 38 26 38 32C38 38 52 40 52 52V60H12V52C12 40 26 38 26 32C26 26 12 24 12 12Z","i",3)+h("M18 17H46C44 25 35 27 33 33H31C29 27 20 25 18 17ZM18 54C20 45 30 46 32 40C34 46 44 45 46 54Z","#ffce43")+p("M8 2H56V10H8ZM8 54H56V62H8Z","y",2.400)],
 brush:["#ff7fd0",()=>g(sword,27,31,-20,.94)+rep(3,i=>p("M32 0C40 12 42 18 42 23A10 10 0 0 1 22 23C22 18 24 12 32 0Z",["#ff4f8b","#4cd8ff","#ffd24a"][i],2.600).replace("<path",'<path transform="translate('+[34,46,40][i]+" "+[33,24,47][i]+') scale(.42)"'))],
 bag:["#ffb13d",()=>p("M22 14Q32 -4 42 14L38 17Q32 8 26 17Z","w",2.600)+p("M14 16H50C60 28 62 44 58 58Q32 65 6 58C2 44 4 28 14 16Z","w",3)+p("M12 16H52L49 33Q32 40 15 33Z","t",2.600)+p("M25 27H39V41Q32 46 25 41Z","y",2.200)+h("M12 38C10 46 10 51 11 55Q14 56 17 57C14 50 14 44 15 38Z",W,.4)],
 replay:["#54e6b0",()=>s("M51 20A23 23 0 1 0 55 36",INK,13)+s("M51 20A23 23 0 1 0 55 36","#6ff0b8",7)+p("M40 21L60 24L58 3Z","e",2.800)],
 play:["#54e6b0",()=>o(32,32,28,"e",3)+p("M24 16L49 32L24 48Z",W,2.600)],
 back:["#8fa2c0",()=>o(32,32,27,"g",3)+p("M37 14L18 32L37 50V39H48V25H37Z",W,2.600)],
 home:["#ffb13d",()=>p("M32 4L61 30L54 36L32 17L10 36L3 30Z","r",3)+p("M12 33L32 16L52 33V59H12Z","n",2.800)+p("M26 39H38V59H26Z","w",2.200)],
 settings:["#8fb4ff",()=>spin(p("M27 2H37L39 14H25Z","m",2.4),8)+o(32,32,20,"m",3)+o(32,32,9,"#1a2440",2.6)],
 help:["#ffd24a",()=>o(32,32,28,"y",3)+s("M23 25C23 13 42 13 42 25C42 33 32 32 32 41",INK,10)+s("M23 25C23 13 42 13 42 25C42 33 32 32 32 41",W,5)+o(32,50,3.6,W,1.6)],
 lock:["#8fa2c0",()=>s("M20 30V20A12 12 0 0 1 44 20V30",INK,11)+s("M20 30V20A12 12 0 0 1 44 20V30","#c6d4ea",6)+p("M11 28H53V59H11Z","y",3)+o(32,41,4.600,INK,0)+h("M30 42H34L36 52H28Z",INK)+h("M15 32H22V55H15Z",W,.45)],
 done:["#54e6b0",()=>o(32,32,28,"e",3)+s("M18 33L28 43L47 21",INK,12)+s("M18 33L28 43L47 21",W,7)],
 eye:["#8fa2c0",()=>eye("i")],
 // The three numbers of a hero in Power & Challenge.
 blade:["#8fc4ff",()=>p("M55 6L58 9L55 21L29 48L16 35L43 9Z","m",2.800)+h("M52 11L23 37L20 34L45 11Z",W,.75)+s("M11 33L31 53",INK,11)+s("M11 33L31 53","#ffb938",6)+s("M18 45L9 55",INK,11)+s("M18 45L9 55","#c9772a",6)],
 guard:["#3e8df0",()=>shield("i")],
 keep:["#ffcf62",()=>s("M32 3V16",INK,5)+p("M32 3L49 8L32 13Z","r",2.200)+p("M14 18H22V23H28V18H36V23H42V18H50V31L46 35V60H18V35L14 31Z","y",2.800)+h("M20 21V29L24 34V56H21V34L17 30V21Z",W,.5)+p("M26 60V47A6 6 0 0 1 38 47V60Z","w",2.200)],
 night:["#8f8cff",()=>crescentMoon+spark(50,18,8)+spark(40,36,5)],
 sun:["#ffd24a",()=>spin(h("M28 1H36L33 15H31Z","y"),10)+o(32,32,16,"y",3)+h("M20 30A13 13 0 0 1 34 19A17 17 0 0 0 20 30Z",W,.8)]
};
const mix=(a,b,t)=>"#"+[1,3,5].map(i=>{const x=parseInt(a.slice(i,i+2),16),y=parseInt(b.slice(i,i+2),16);return Math.round(x+(y-x)*t).toString(16).padStart(2,"0")}).join("");
let serial=0;
const memo=new Map();
function build(name,tint){
 const body=glow(32,32,32,"G",.6)+drawings[name][1]();
 const lists={...paints,a:[mix(tint,"#ffffff",.62),tint,mix(tint,"#170826",.48)],U:["#e4ffb0","#62ec5c","#159a45"]};
 const defs=Object.entries(lists).filter(([k])=>body.includes("PAINT_"+k+")")).map(([k,list])=>linear(k,list)).join("");
 return '<svg class="boost" data-boost="'+name+'" aria-hidden="true" viewBox="-2 -2 68 68" stroke-linejoin="round"><defs>'+halo("G",tint)+(body.includes("PAINT_H)")?halo("H","#ffd24a"):"")+defs+"</defs>"+body+"</svg>";
}
export const boosts=Object.keys(drawings);
export const boostTint=name=>drawings[name][0];
export function boost(name,tint=boostTint(name)){
 const id=name+tint;
 if(!memo.has(id))memo.set(id,build(name,tint));
 return memo.get(id).replaceAll("PAINT_","boost"+(++serial)+"_");
}
// A picture with a short number beside it. `label` is what a screen reader says.
export function chip(name,value="",label="",cls=""){
 const el=document.createElement("span");el.className="chip"+(cls?" "+cls:"");
 el.style.setProperty("--tint",boostTint(name));el.innerHTML=boost(name);
 if(value!==""){const b=document.createElement("b");b.dir="ltr";rich(b,value);el.append(b)}
 if(label){const small=document.createElement("small");small.textContent=label;el.append(small)}
 return el;
}
// Fills a button or tile with one large drawing, a number and a short name.
export function dressCard(el,{icon,number="",note="",tint=boostTint(icon)},label){
 el.classList.add("boost-card");el.style.setProperty("--tint",tint);
 el.innerHTML=boost(icon,tint);
 if(number!==""){const b=document.createElement("b");b.dir="ltr";rich(b,number);el.append(b)}
 const name=document.createElement("span");name.textContent=label;el.append(name);
 if(note){const small=document.createElement("small");small.textContent=note;el.append(small)}
 return el;
}
