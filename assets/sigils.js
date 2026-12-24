// Small-format enamel illustrations. Generated only when the selected hero changes.
const palettes={
 warrior:['#ffb52d','#c33909'], ninja:['#d87cff','#5218ae'],samurai:['#ff6049','#ad082e'],
 mage:['#60ecff','#106ddf'],lancer:['#63ffd0','#05786c'],heavy:['#ff9741','#9e3510'],
 archer:['#c7fb56','#2c890b'],dragon:['#ff7042','#c71805'],shadow:['#cb8bff','#5d14ac'],
 gunner:['#ffbd47','#db4711'],falcon:['#ffe457','#b2680a'],roots:['#85ff7b','#0a823f'],
 tide:['#62ffff','#1471df'],mirror:['#ffa2ff','#8943df'],tayf:['#ba83ff','#5419bb'],
 wameed:['#4afaff','#184ae4'],madar:['#ff95ca','#ba1850'],watar:['#fff07e','#ca2664']
};
let serial=0;
const designs=new Map();
export function sigil(job,t){
 const key=job+'-'+t;
 if(!designs.has(key))designs.set(key,illustrate(job,t));
 return designs.get(key).replaceAll('PAINT_', 'enamel'+(++serial)+'_');
}
function illustrate(job,t){
 const [a,b]=palettes[job],id='PAINT_',ink='#0d0924',gold='#ffce51',w='#fffde8';
 const ref=i=>'url(#'+id+i+')',metal=ref(1),fire=ref(2);
 const p=(d,f=metal,s=ink,n=1.8)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+n+'"/>';
 const h=(d,f=w)=>p(d,f,'none');
 const g=(art,x=32,y=32,r=0,z=1)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+z+') translate(-32 -32)">'+art+'</g>';
 const ring=(x,y,r,f,s=ink,n=2)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+n+'"/>';
 const fan=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join('');
 const gem=p('M32 4L46 22 41 47 32 59 19 42 17 22Z')+h('M32 5L31 29 18 22ZM31 29L45 22 33 56Z',a)+h('M32 5L39 22 31 29ZM20 27L27 33 31 53Z');
 const star=h('M32 9L36 27 54 32 36 36 32 55 28 36 10 32 28 27Z');
 const blade=p('M28 47L26 16 33 2 39 15 35 47Z')+h('M33 5L32 44 28 16Z')+p('M29 43H36V60H29Z',b)+p('M16 39L27 42 32 37 38 42 49 39 44 48 33 51 21 48Z',gold)+ring(32,45,3,a);
 const slash=p('M2 49Q38 52 57 6Q62 53 2 49Z',metal)+h('M9 49Q43 47 56 15Q48 47 9 49');
 const bolt=p('M35 6L54 5 36 26 49 24 15 60 26 35 13 38Z',gold)+h('M37 8L46 8 26 30 40 28 23 48 31 32 18 35Z');
 const spin=fan(4,i=>g(p('M25 30Q17 21 35 4L34 17 46 24 36 36Z')+h('M26 25L33 9 31 19 40 24Z'),32,32,i*90))+ring(32,32,10,gold)+ring(32,32,5,ink);
 const hood=p('M9 53L16 40 12 31Q11 12 32 6Q54 14 51 38L43 42 57 54 33 59Z',ink,a)+h('M14 33Q18 14 32 8L47 21 32 16Z',b)+h('M15 34L30 19 47 30 32 26Z',a)+h('M20 32L30 36 29 40 23 38ZM33 36L46 31 42 38 34 40Z')+h('M22 46L44 42 32 51Z',b);
 const foe=p('M6 57L12 42 22 38 15 28 15 13 32 6 49 13 49 27 40 38 54 44 60 57Z',ink,gold)+h('M16 25L29 31 26 35 20 33ZM35 31L48 25 44 33 37 35Z','#ff633b')+h('M16 21L31 9 47 19 33 16 31 25Z',gold);
 const wing=p('M8 50Q14 12 57 6L45 21 54 19 40 34 46 33 29 48 20 46 17 55Z')+h('M12 48Q23 20 52 10L32 24Z')+h('M16 47L43 27 25 46Z',a);
 const arrow=p('M28 45V23L21 28 32 3 43 28 36 23V45L41 41V52L32 60 23 52V41Z',gold)+h('M32 9L32 51 30 43 30 19 26 21Z');
 const flame=p('M31 59Q3 55 13 21L21 30Q17 15 36 3Q33 17 45 25L49 15Q66 52 31 59Z',fire)+h('M33 56Q16 53 23 34L29 40 34 22Q53 47 33 56Z');
 const fist=p('M9 36L7 19 14 14 19 17 19 11 28 9 32 14 39 10 46 15 53 15 56 31 47 44 47 55 19 55 18 47Z',fire)+p('M10 33L21 24 39 25 36 33 24 35 35 40 29 47 18 44Z')+h('M18 17L22 23 19 23ZM30 13L33 24 29 23ZM44 15L46 29 42 27Z',ink)+h('M21 49L45 46 44 51Z',gold);
 const axe=p('M29 7H36V60H29Z',gold)+p('M5 9Q32 21 59 9L56 26 43 38 38 26H25L20 38 8 27Z')+h('M7 12L19 33 9 26ZM56 13L45 34 54 25Z')+g(gem,32,20,0,.5);
 const quake=p('M2 40L17 34 27 40 20 44 31 46 23 60 7 51ZM62 37L44 34 35 41 42 47 33 60 53 54Z')+h('M36 31L27 42H37L27 59 43 40H34Z',gold);
 const eye=p('M3 32Q32 0 61 32Q32 63 3 32Z',w)+ring(32,32,13,metal)+ring(32,32,7,ink)+ring(36,28,3,w,w);
 const scythe=p('M10 54L39 9 44 12 16 59Z',gold)+p('M19 9Q60 0 53 54Q46 17 16 23Z')+h('M20 19Q46 14 52 45Q42 20 19 22Z')+g(gem,34,15,28,.39);
 const heart=p('M32 57C-18 24 18 -1 32 19C48 -2 80 24 32 57Z',fire)+h('M28 22H36V29H44V37H36V45H28V37H20V29H28Z');
 const wave=p('M2 44C18 44 15 0 50 14L62 29 48 25Q35 43 59 40Q34 67 2 44Z')+h('M8 44Q32 2 52 19Q32 17 33 36L26 31Z')+h('M16 46L28 39 44 46 35 51Z',a);
 const moon=p('M46 6C-8 0 -2 70 52 53Q10 36 46 6Z',gold)+h('M34 9Q10 30 36 51Q-3 29 34 9Z');
 const vine=p('M28 59L25 44 4 28 21 31 9 11 27 24 34 3 38 26 55 13 45 35 61 31 40 50 37 59Z')+h('M32 53L16 21 31 35 34 15 35 37 48 25Z');
 const note=p('M23 42V12L55 6V43C53 56 33 54 37 43Q38 37 48 37V22L30 26V49C26 63 4 57 11 47Q14 42 23 42Z',gold)+h('M26 15L51 10 51 14 26 20Z');
 const swirl=(item,n=3)=>fan(n,i=>g(item,32,32,i*360/n));
 const orbit=p('M3 43Q-3 23 60 19Q24 20 8 38Q46 39 60 19Q68 43 3 43Z',gold);
 const trio=(item,r=0)=>fan(3,i=>g(item,16+i*16,i===1?33:32,r+(i-1)*23,i===1?1:.74));
 const crown=p('M6 18L23 29 32 10 42 29 58 18 51 51 14 51Z',gold)+h('M14 29L28 38 32 21 37 38 51 29 47 45 17 45Z',b);
 const shield=p('M32 5L56 14Q56 48 32 59Q8 48 8 14Z',gold)+p('M32 11L50 18Q50 41 32 52Q14 41 14 18Z');
 const shot=ring(32,32,19,metal)+ring(32,32,12,fire)+g(star,32,32,0,.56);
 const dragon=p('M8 58Q45 45 14 31L4 34 10 17 6 4 24 14 48 4 42 18 59 30 52 42 31 34Q58 59 8 58Z',fire)+h('M12 10L24 22 42 11 29 29Z',gold)+p('M28 21L42 27 30 29Z',w)+h('M39 36L46 39 43 47Z');
 const art={
 warrior:()=>[g(blade,33,31,32)+g(slash,31,34,14),swirl(g(star,32,14,0,.6),6)+shield+g(star),crown+g(bolt,32,35,0,.79)],
 ninja:()=>[g(hood,42,23,13,.84)+g(foe,24,38,-9,.8)+h('M1 27L20 25 10 28ZM5 35L17 32 1 37ZM7 46L24 42 3 49Z',a)+g(slash,35,37,0,.96),g(spin,15,17,4,.49)+g(spin,48,16,26,.45)+g(spin,32,38,-23,.93)],
 samurai:()=>[ring(32,31,21,fire)+g(slash,30,30,9)+g(blade,35,33,48,.82),g(foe,32,29,0,.88)+p('M0 37L52 26 36 32 64 30 10 42 24 36Z')+g(star,39,33,0,.6),trio(blade)+g(slash,30,32,35)],
 mage:()=>[swirl(g(gem,32,17,0,.5),6)+g(shot,32,32,0,.72),swirl(g(gem,32,12,20,.38),7)+g(star,32,32,18,1.13),swirl(g(star,32,14,0,.61),8)+g(heart,32,31,0,.79)+g(gem,32,33,0,.55)],
 lancer:()=>[g(arrow,24,24,44,.82)+g(arrow,38,39,44,.82)+g(arrow,32,32,44,1.26),p('M6 52L37 21 22 22 58 5 48 44 43 28 13 59Z')+h('M10 53L54 10 39 31Z')+g(orbit,25,40,-50,.65),ring(32,29,20,fire)+trio(arrow)],
 heavy:()=>[quake+g(axe,31,24,-35,.82),g(gem,13,28,-34,.46)+g(gem,49,24,25,.59)+quake+g(bolt,31,25,0,.73),p('M1 46L16 18 24 26 36 5 62 46Z')+quake+g(bolt,31,27)],
 archer:()=>[trio(arrow,200),eye+g(arrow,32,32,45,1.06),swirl(g(wing,32,18,25,.68))+g(arrow,32,32,30,.86)],
 dragon:()=>[g(wave,34,39,0,1.13)+g(fist,31,26,40,.84),flame+g(fist,32,38,-14,.81),dragon],
 shadow:()=>[g(scythe,32,32,-17)+g(slash,32,32,18),g(foe,18,24,-13,.64)+g(heart,39,39,0,.79)+g(slash,28,28,105,.72),g(moon,27,32,-42,.91)+g(hood,27,32,0,.6)+g(scythe,35,32,9)],
 gunner:()=>[trio(flame,-138),g(flame,32,43,180,.7)+g(arrow,32,26,0,.85)+g(star,32,45,0,.53),g(flame,34,29,-137,1.1)+orbit],
 falcon:()=>[g(blade,26,30,-35,.84)+g(blade,39,30,35,.84)+bolt,g(wing,44,28,5,.88)+g(wing,20,28,-95,.88)+g(slash,31,33,38),ring(32,30,20,ink,gold,4)+fan(3,i=>g(slash,24+i*8,25+i*7,-17,.8))],
 roots:()=>[shield+g(vine,32,32,0,.77),swirl(g(gem,32,17,0,.51),7)+g(heart,32,32,0,.69),trio(vine)],
 tide:()=>[swirl(g(wave,32,20,0,.71))+ring(32,32,7,w),wave+g(arrow,45,24,40,.57),ring(32,26,17,metal)+g(star,34,23)+g(wave,32,40,3,.98)],
 mirror:()=>[g(hood,19,32,-9,.73)+g(hood,44,32,9,.73)+g(gem,32,32,0,.57),h('M0 28H32L60 7 37 31 64 26 39 36 61 53 30 37H0Z',gold)+g(gem,30,32,0,.92),trio(gem)+g(star,32,24,0,.75)],
 tayf:()=>[g(hood,29,28)+g(blade,36,39,61,.92),g(foe,37,33,0,.77)+g(blade,23,25,139,.86)+g(star,37,39,0,.61),p('M5 13L25 23 30 57 11 37ZM59 13L39 23 34 57 53 37Z')+g(eye,32,18,0,.55)],
 wameed:()=>[g(shot,19,44,0,.77)+p('M15 48L42 11 46 21 60 20 21 50Z')+g(star,48,16,0,.74),swirl(g(shot,32,12,0,.51))+bolt,eye+g(bolt,32,32,-12,.92)],
 madar:()=>[moon+g(arrow,44,34,-89,.64),g(shot,32,32,0,.72)+g(orbit,32,32,-29)+g(star,52,15,0,.71),g(moon,32,31,27)+g(orbit,32,31,35)+ring(48,30,6,metal)],
 watar:()=>[g(foe,17,33,0,.58)+g(foe,49,33,0,.58)+g(note,30,31,-17,.78),ring(29,32,22,metal)+p('M26 15H31V30L40 37 36 42 24 34Z',ink)+g(note,43,35,5,.7),g(wing,46,33,0,.74)+g(wing,18,33,-90,.74)+g(note,30,30,-12,.94)]
 }[job]()[t];
 const stops=colors=>colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('');
 return '<svg data-art="'+job+'-'+t+'" aria-hidden="true" viewBox="0 0 64 64" stroke-linejoin="round"><defs><radialGradient id="'+id+'0">'+stops([w,a,b,ink])+'</radialGradient><linearGradient id="'+id+'1" x2=".25" y2="1">'+stops([w,a,w,b,a])+'</linearGradient><linearGradient id="'+id+'2" x2="0" y2="1">'+stops(['#fffc98',gold,'#ff5d14',b])+'</linearGradient></defs>'+
 ring(32,32,31,ref(0),a,1.5)+art+g(star,15,15,0,.27)+g(star,51,45,0,.21)+'</svg>';
}
