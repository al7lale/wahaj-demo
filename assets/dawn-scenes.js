// Four illustrated storybook plates. Only local paths and fixed palettes enter the SVG.
const palettes=[
 ["#1d1d48","#cb5b49","#fabc5e","#382347","#fff8bd"],
 ["#0d1b39","#157f87","#a9efbd","#0d3349","#c1fff9"],
 ["#2b183c","#a03142","#ffc15f","#421634","#ffedab"],
 ["#141137","#654388","#f4a967","#241445","#fff8d5"]
];
function roof(x,y,k){
 return '<g transform="translate('+x+' '+y+') scale('+k+')"><path d="M-31 90V3L0-21 28 3V90" fill="#151b34"/><path d="M-36 6L0-24 35 6 0-10Z" fill="#592e47" stroke="#f6a257"/><path d="M-20 16h9v13h-9zm24 0h9v13H4zM-1-6h5v6h-5Z" fill="#ffca6a"/></g>';
}
function tree(x,y,k){
 return '<g transform="translate('+x+' '+y+') scale('+k+')" fill="#052339"><path d="M-6 60L-2-100 6 60M0-181L-27-89 -14-95 -43-48 -25-57 -55-15 0-36 53-15 22-57 40-50 13-97 26-91Z"/></g>';
}
function figure(x,y,k,trim,staff=false){
 return `<g transform="translate(${x} ${y}) scale(${k} ${Math.abs(k)})">
  <path d="M-18 5Q-18-28-1-31L18-9 10 0 9 9 21 26 13 35 29 87-28 87-46 79Q-20 49-21 18Z" fill="#11172c" stroke="${trim}" stroke-width="1.5"/>
  <path d="M-17 13L-7 40-20 70-38 78-26 57Z M-14-10L0-27 9-15Z" fill="#2b3354"/>
  <path d="M-4-9L15-10 7 5-5 1Z" fill="#070e1d"/><path d="M3-5L11-6 6-3Z" fill="#fffcc2"/>
  <path d="M-19 2L-4 11 15 8M-20 8L-3 18 14 13M-10 12L-16 31 4 46 16 38M-13 48L19 44" stroke="${trim}" fill="none" stroke-width="2"/>
  <path d="M-4 13L1 19-4 25-9 19Z" fill="${trim}"/>
  ${staff?'<path stroke="#d59355" stroke-width="4" d="M31 84V-19"/><path fill="#ffd997" d="M31-38L38-24 31-12 24-24Z"/>':''}
 </g>`;
}
export function plate(chapter,ending){
 const [sky,mid,rim,ridge,star]=palettes[chapter-1];
 const range=n=>Array.from({length:n},(_,i)=>i);
 const village=range(9).map(i=>roof(i*79,183+i*17%28,.55+i%4*.14)).join("");
 const view=[
 `${village}<path d="M258 223L275 96H321L343 223Z" fill="#252441" stroke="#ffad63" stroke-width="2"/>
  <path d="M263 105H335L318 94 299 56 279 94Z" fill="#ffe7a0"/><path d="M299 114L312 143 299 174 286 143Z" fill="#ffc15e"/>
  <path d="M295 109L285 0H309L302 109Z" fill="#fff0a2" opacity=".67"/>`,
 `${range(12).map(i=>tree(i<6?i*38:600-(i-6)*38,192,.72+(i*7%5)*.16)).join("")}
 <path d="M110 274Q296 122 490 274" stroke="#18213c" stroke-width="37" fill="none"/>
 <path d="M300 20L378 112 300 202 222 112Z" fill="#061b3f" stroke="#faeac6" stroke-width="5"/>
 <path d="M300 39L361 112 300 181 239 112Z" fill="url(#sky)" stroke="#b1ffe3" stroke-width="2"/>
 <path d="M300 39L282 103 317 122 300 181M317 122L354 104" stroke="#fff6db" fill="none" stroke-width="2"/>`,
 `<path fill="#4b1c37" d="M90 190L228 90 265 52 337 52 392 109 520 190Z"/>
 <path d="M265 52L244 94 265 84 215 165 292 73 302 96 321 65 363 133 344 73 337 52Z" fill="#ff8a38"/>
 ${village}<path d="M203 215Q205 40 300 38 395 40 397 215Z" fill="#ffe98322" stroke="#ffecaf" stroke-width="4"/>
 ${[0,1,2].map(i=>figure(265+36*i,179,.52,"#ffaf47")).join("")}`,
 `<circle cx="300" cy="95" r="65" fill="#fff1a8"/><circle cx="${ending==="share"?331:311}" cy="89" r="61" fill="#201841"/>
 <path d="M129 157Q300 200 471 157M167 152Q302 166 442 151" fill="none" stroke="#fed78d"/>
 ${ending==="share"?village:range(7).map(i=>tree(30+90*i,228,.58)).join("")}`
 ][chapter-1];
 return `<svg aria-hidden="true" viewBox="0 0 600 270" xmlns="http://www.w3.org/2000/svg">
 <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".56" stop-color="${mid}"/><stop offset=".82" stop-color="${rim}"/></linearGradient>
 <radialGradient id="glow"><stop stop-color="${star}"/><stop offset="1" stop-color="${rim}" stop-opacity="0"/></radialGradient></defs>
 <rect width="600" height="270" fill="url(#sky)"/><circle cx="300" cy="96" r="155" fill="url(#glow)"/>
 <path fill="${ridge}" opacity=".65" d="M0 52L65 114 97 81 210 159 300 102 375 167 500 73 543 109 600 48V270H0Z"/>
 ${view}
 <path d="M0 183L134 208 199 243 314 231 424 240 526 189 600 172V270H0Z" fill="#0a1228"/>
 ${figure(139,134,1.48,"#ffd181")}${figure(461,127,-1.56,chapter===2?"#95fff4":"#eda670",true)}
 ${range(72).map(i=>`<circle cx="${(i*83)%595}" cy="${(i*i*7)%218}" r="${.5+i%4*.33}" fill="${star}" opacity=".8"/>`).join("")}
 <path d="M17 47V16H55M545 16H583V47M17 226V254H55M545 254H583V226" stroke="#ffdead" stroke-width="2" fill="none"/>
 </svg>`;
}
