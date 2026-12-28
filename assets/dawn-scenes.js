// Four storybook pictures, one per chapter. Only fixed shapes and colours enter the SVG.
const palettes=[
 ["#3b2f86","#ff8a5c","#ffd27a","#5a3a86","#fff3b0","#4f9a4a"],
 ["#0f3a5c","#26a69a","#c9ffe0","#17606a","#e2fffb","#1f7d5a"],
 ["#4a1f52","#e2563a","#ffce5a","#6d2a4c","#ffe9a0","#5c3a44"],
 ["#251a5e","#8a4fc4","#ffb868","#3a2a7c","#fff0c0","#4a3a90"]
];
const ink="#20123a";
let serial=0;
const range=n=>Array.from({length:n},(_,i)=>i);
const at=(x,y,k,body,flip)=>`<g transform="translate(${x} ${y}) scale(${flip?-k:k} ${k})">${body}</g>`;
const line=(w=4)=>`stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const house=(x,y,k,wall,roof,window)=>at(x,y,k,`<path d="M-30 0V-44H30V0Z" fill="${wall}" ${line()}/><path d="M-40-40L0-80 40-40Z" fill="${roof}" ${line()}/><path d="M-8 0V-24H8V0Z" fill="#7a4526" ${line(3)}/><path d="M-24-34h13v13h-13zM12-34h13v13H12z" fill="${window}" ${line(3)}/>`);
const pine=(x,y,k,leaf)=>at(x,y,k,`<path d="M-7 0V-24H7V0Z" fill="#6b4532" ${line()}/><path d="M0-112L34-62H20L42-22H-42L-20-62H-34Z" fill="${leaf}" ${line()}/><path d="M0-104L-24-66H-4Z" fill="#fff" opacity=".22"/>`);
// Big friendly heads: the same people the child meets on the road.
const face=(skin,extra="")=>`<circle cy="-52" r="27" fill="${skin}" ${line()}/><circle cx="-9" cy="-50" r="4.200" fill="${ink}"/><circle cx="11" cy="-50" r="4.200" fill="${ink}"/><circle cx="-7.600" cy="-51.500" r="1.400" fill="#fff"/><circle cx="12.400" cy="-51.500" r="1.400" fill="#fff"/><path d="M-5-40Q2-34 9-40" fill="none" ${line(3)}/><g fill="#ff8f86" opacity=".7"><circle cx="-17" cy="-42" r="4"/><circle cx="19" cy="-42" r="4"/></g>${extra}`;
const people={
 hero:`<path d="M-20-28Q-52 0-40 26L-14 16Z" fill="#ff7a2e" ${line()}/><path d="M-19-30H19L25 22H-25Z" fill="#3f7fe0" ${line()}/><path d="M-22-4H23V5H-23Z" fill="#ffd45e" ${line(3)}/><path d="M-15 22V34H-3V22M4 22V34H16V22" fill="#5a3426" ${line()}/><path d="M22-14L44-24" ${line(11)}/><path d="M22-14L44-24" stroke="#3f7fe0" stroke-width="5" stroke-linecap="round"/><path d="M44-24L58-76 66-64 53-20Z" fill="#f2fbff" ${line(3)}/><path d="M38-26L58-18" stroke="#ffd45e" stroke-width="6" stroke-linecap="round"/>${face("#ffcf9e",`<path d="M-29-52Q-30-84 0-84 30-84 29-52 20-68 0-68-20-68-29-52Z" fill="#b8c6dc" ${line()}/><path d="M0-84Q4-104 24-100 14-94 12-82Z" fill="#ff5a4a" ${line(3)}/>`)}`,
 keeper:`<path d="M-20-30H20L30 32H-30Z" fill="#2f86c8" ${line()}/><path d="M-29 24H29L31 33H-31Z" fill="#ffd45e" ${line(3)}/>${face("#ffd6ae",`<path d="M-20-44Q-22-8 1-4 24-8 22-44 12-34 1-36-10-34-20-44Z" fill="#fff" ${line()}/><path d="M-34-62Q0-76 35-62L6-122Z" fill="#2f86c8" ${line()}/><path d="M-34-62Q0-76 35-62" fill="none" stroke="#ffd45e" stroke-width="6" stroke-linecap="round"/>`)}<path d="M36 34V-60" ${line(9)}/><path d="M36 34V-60" stroke="#a8683a" stroke-width="4"/><circle cx="36" cy="-70" r="11" fill="#ffe27a" ${line()}/>`,
 girl:`<path d="M-15-28H15L28 26H-28Z" fill="#ff6f9c" ${line()}/><path d="M-9 26V36M9 26V36" ${line(8)}/>${face("#ffd9b6",`<path d="M-28-50Q-28-82 0-82 28-82 28-50 16-66-2-66-20-66-28-50Z" fill="#7a4120" ${line()}/><circle cx="-34" cy="-50" r="10" fill="#7a4120" ${line()}/><circle cx="34" cy="-50" r="10" fill="#7a4120" ${line()}/><path d="M-10-82L-22-94V-76ZM-10-82L4-94V-76Z" fill="#ff3f74" ${line(3)}/>`)}`,
 warden:`<path d="M-24-30H24L34 34H-34Z" fill="#2a9d97" ${line()}/><path d="M0-22L12-6 0 12-12-6Z" fill="#c9fff2" ${line(3)}/>${face("#c4f4ec",`<path d="M-28-60L-40-100-14-78ZM28-60L42-100 14-78Z" fill="#ffd45e" ${line()}/><path d="M-28-56Q-22-80 0-80 24-80 28-56 14-66 0-66-14-66-28-56Z" fill="#0f5a5c" ${line()}/>`)}`
};
const sparkle=(x,y,r,c)=>`<path fill="${c}" d="M${x} ${y-r}L${x+r*.28} ${y-r*.28} ${x+r} ${y} ${x+r*.28} ${y+r*.28} ${x} ${y+r} ${x-r*.28} ${y+r*.28} ${x-r} ${y} ${x-r*.28} ${y-r*.28}Z"/>`;
const flame=(x,y,k)=>at(x,y,k,`<path d="M0 0C-26 0-30-26-14-44-12-32-6-32-4-40-2-56 6-66 12-74 12-52 32-44 28-20 26-4 14 0 0 0Z" fill="#ff6a2a" ${line()}/><path d="M2-4C-12-4-14-20-2-32 0-22 14-24 12-12 12-6 8-4 2-4Z" fill="#ffd84a"/>`);
export function plate(chapter,ending){
 const [sky,mid,rim,ridge,star,land]=palettes[chapter-1],id="plate"+(++serial)+"_";
 const village=house(84,206,.82,"#ffe9c4","#d6503c","#ffd84a")+house(152,198,.66,"#ffd9a8","#2f8c96","#ffd84a")+house(452,198,.68,"#f4e2f0","#8d5aa6","#ffd84a")+house(524,208,.84,"#ffe9c4","#e49a34","#ffd84a");
 const middle=[
  `${village}<path d="M300 72L-10-10V150ZM300 72L610-10V150Z" fill="#fff0a2" opacity=".55"/>
   <path d="M264 214L278 92H322L336 214Z" fill="#fff6ea" ${line(5)}/><path d="M275 122L325 122 329 152 271 152ZM267 184H333L336 214H264Z" fill="#e0413c"/>
   <path d="M264 214L278 92H322L336 214Z" fill="none" ${line(5)}/><path d="M280 92V56H320V92Z" fill="#ffe27a" ${line(5)}/><path d="M270 58L300 26 330 58Z" fill="#c8323c" ${line(5)}/><path d="M268 92H332" ${line(8)}/><path d="M290 214V190Q300 180 310 190V214Z" fill="#7a4526" ${line()}/>`,
  `${[[40,206,1.05],[104,196,.86],[500,196,.86],[562,206,1.05],[196,190,.7],[404,190,.7]].map(([x,y,k],i)=>pine(x,y,k,i%2?"#2fa37c":"#1f8a63")).join("")}
   <ellipse cx="300" cy="112" rx="72" ry="92" fill="#e0a030" ${line(6)}/><ellipse cx="300" cy="112" rx="57" ry="76" fill="#8ff0ff" ${line(4)}/><path d="M266 86L300 52M262 122L338 58M284 158L342 104" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".75"/>
   <path d="M282 28L300 4 318 28 300 44Z" fill="#c9fff2" ${line(4)}/>${sparkle(222,60,17,star)}${sparkle(384,52,13,star)}`,
  `<path d="M150 206L262 62 288 78 312 58 338 80 450 206Z" fill="#7a3a4c" ${line(5)}/><path d="M262 62L288 78 312 58 338 80 326 132 306 98 292 150 276 100 262 118Z" fill="#ff7a2e" ${line(4)}/>
   ${house(92,208,.82,"#c9a89c","#8a3b46","#ff9a3c")}${house(512,208,.82,"#c9a89c","#8a3b46","#ff9a3c")}${flame(168,212,.8)}${flame(436,212,.8)}
   <path d="M218 212Q222 118 300 116 378 118 382 212Z" fill="#8fe9ff" opacity=".38"/><path d="M218 212Q222 118 300 116 378 118 382 212" fill="none" stroke="#d6fbff" stroke-width="6"/>${at(270,192,.5,people.girl)}${at(330,190,.52,people.keeper)}`,
  `<g fill="#ffcf5a" ${line(4)}>${range(12).map(i=>`<path transform="rotate(${i*30} 300 100)" d="M286 30L300 ${i%2?2:12} 314 30Z"/>`).join("")}</g><circle cx="300" cy="100" r="66" fill="#ffd84a" ${line(5)}/>
   <circle cx="${ending==="share"?392:326}" cy="${ending==="share"?58:88}" r="${ending==="share"?26:54}" fill="#3a2a7c" ${line(5)}/>
   ${ending==="share"?village:`<path d="M70 214L84 132 100 214ZM112 214L122 168 136 214ZM500 214L516 132 530 214ZM464 214L476 168 488 214Z" fill="#b99cff" ${line(4)}/>`}`
 ][chapter-1];
 const friend=[people.keeper,people.warden,people.girl,people.warden][chapter-1];
 return `<svg class="plate" aria-hidden="true" viewBox="0 0 600 270" xmlns="http://www.w3.org/2000/svg">
 <defs><linearGradient id="${id}sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".55" stop-color="${mid}"/><stop offset=".85" stop-color="${rim}"/></linearGradient>
 <radialGradient id="${id}glow"><stop stop-color="${star}"/><stop offset="1" stop-color="${rim}" stop-opacity="0"/></radialGradient></defs>
 <rect width="600" height="270" fill="url(#${id}sky)"/>${range(26).map(i=>`<circle cx="${i*83%595}" cy="${i*i*7%118}" r="${1.2+i%3*.7}" fill="${star}"/>`).join("")}
 <circle cx="300" cy="96" r="165" fill="url(#${id}glow)" opacity=".85"/>
 <path fill="${ridge}" opacity=".6" d="M0 120L70 74 128 132 214 82 300 150 392 88 470 140 540 78 600 126V270H0Z"/>
 ${middle}
 <path d="M0 208Q150 192 300 210T600 206V270H0Z" fill="${land}" ${line(5)}/><path d="M252 212H348L420 270H180Z" fill="#f0d6a4" ${line(4)}/>
 ${at(212,226,1.02,people.hero)}${at(396,226,1.02,friend,true)}
 </svg>`;
}
