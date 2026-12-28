// Original vector portraits. Sprite order is shared with lobby.js.
const fs=require("node:fs");
let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="400" viewBox="0 0 500 200">';
const P=(d,f,s=1.6)=>'<path d="'+d+'" fill="'+f+'" stroke-width="'+s+'"/>';
const O=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="none"/>';
const pair=shape=>shape+'<g transform="translate(100) scale(-1 1)">'+shape+'</g>';
const gold="#ffcd62",ink="#160f28",cream="#fff2bf",white="#fffafa";
const palette=[
 ['#154932','#8bd854','#904126'],['#66131c','#ff6218','#44152b'],['#211937','#c277ff','#7d76bb'],
 ['#713f21','#ffb238','#ab4e24'],['#1c553b','#c3f257','#43273a'],['#054078','#4df6ff','#214490'],
 ['#552873','#f89bff','#f4dced'],['#291738','#a374f0','#2a193c'],['#122d60','#77dfff','#d5effc'],['#701c44','#ff839f','#511b35']];
palette.forEach(([a,b,h],i)=>{
 const skin=['#ffcc8f','#e08b56','#927899','#c67f52','#b66c46','#fba871','#ffdaab','#e69068','#ffd592','#eda373'][i];
 const g="url(#g"+i+")";
 svg+='<svg x="'+i%5*100+'" y="'+Math.floor(i/5)*100+'" width="100" height="100" overflow="hidden"><defs><linearGradient id="g'+i+'" x2=".2" y2="1"><stop stop-color="'+b+'"/><stop offset="1" stop-color="'+a+'"/></linearGradient></defs><g stroke="'+ink+'" stroke-linejoin="round" stroke-linecap="round">';
 svg+=P('M0 0H100V100H0Z',g,0)+O(50,50,44,b)+pair(P('M0 9L45 70 0 36 27 63 0 59Z',cream,0));
 svg+=P('M10 91Q20 78 14 45Q15 11 50 10T85 47Q82 75 93 87L68 91H25Z',h,3);
 svg+=P('M-5 103Q1 82 29 78L50 84 71 78Q102 81 105 103',a,3)+pair(P('M1 101L6 81 21 74 41 99 14 87 20 100',g,2)+P('M20 77L38 94 17 85Z',gold,0));
 svg+=P('M18 39Q22 19 50 19Q83 21 82 41L79 65Q75 80 50 89Q26 83 21 65Z',skin,2.5);
 svg+=P('M22 43L79 42 77 57 69 49 50 59 30 49 22 57Z','#82293d',0);
 svg+=pair(P('M23 53Q33 50 45 60Q41 69 31 66Q26 65 23 53Z',white,1.6)+O(36,60,6,ink)+O(36,62,3.5,b)+O(34,58,2,white)+P('M22 44Q31 43 46 54Q33 50 25 50Z',ink,1)+P('M24 69L34 71 27 73Z','#b34f44',0));
 svg+=P('M49 64L46 69 51 70','#98483b',0)+P(i%2?'M42 75L60 73Q53 82 42 75Z':'M45 76L56 75','white',1.6);
 svg+=pair(P('M14 33L38 30 25 46 17 70 10 55Z',h)+P('M15 42L26 36 19 50Z',b,0));
 const hats=[
 P('M8 62Q6 19 49 3Q94 17 89 64L74 43 52 32 24 45Z',g,3)+P('M19 45L50 28 81 45 50 35Z',gold,1)+P('M68 28Q70 9 96 2L93 16 84 17 88 22 72 33Z',cream),
 P('M3 17L27 24Q50 -12 73 24L97 17 82 44 16 44Z',a,3)+P('M3 16L37 32H64L97 16 86 30 65 39H34L10 28Z',gold,1)+P('M32 40L50 22 67 40Z',ink),
 pair(P('M26 36Q4 27 6 1L23 19 37 20Z',g,2.5))+P('M15 48L24 20 50 8 77 20 85 48 59 43 50 63 40 43Z',a,3)+P('M25 23L50 40 75 23 50 50Z',b,1)+P('M19 62L50 72 81 62 70 84 50 94 29 84Z',a,2),
 P('M9 48Q11 9 48 9Q90 10 88 48Z',g,3)+pair(P('M15 27L43 28 47 42 25 46Z',gold,3)+P('M22 29L40 31 30 41Z',cream,0))+P('M23 69L41 73 50 69 60 74 80 65 74 81 52 94 31 84Z',h,2),
 pair(P('M49 34Q10 48 3 4L22 23 25 4 36 26 42 16Z',g,2)+P('M5 9L34 37 20 32Z',gold,0))+P('M30 35L50 6 66 35 50 48Z',a),
 pair(P('M49 37Q12 54 4 12Q24 28 17 4Q45 7 34 31L48 26Z',g,2.5)+P('M23 14Q36 23 27 32Q12 28 11 23Q33 37 23 14Z',white,0))+P('M19 32L50 41 82 32 50 49Z',gold),
 P('M10 46L16 14 41 26 50 3 63 27 85 10 90 46 68 36 50 47 31 37Z',g,2.4)+P('M17 16L31 36 16 43ZM82 15L85 44 69 36Z',white,1)+P('M60 50L79 43 72 74 60 68Z',b,1),
 P('M8 55L15 19 50 1 83 19 93 56 68 40 54 47 24 39Z',a,3)+P('M18 35L48 10 82 35 51 24Z',g,0)+P('M17 62L40 70 82 60 81 79 51 96 21 81Z',a,2.5)+P('M24 72L72 66 37 80Z',b,0),
 P('M15 37L7 26 28 23 21 6 49 15 65 2 66 18 92 13 76 43 58 30 39 46 40 34Z',h,2.4)+P('M16 38L88 24 84 37 22 45Z',a)+P('M59 50H81L75 66H56Z',g,2)+P('M63 53L72 52 63 63Z',white,0),
 P('M-6 40L49 6 105 41 80 47 52 39 24 46Z',g,3)+P('M0 37L50 28 101 38 51 34Z',gold,1)+pair(P('M26 27L44 12 36 25Z',cream,0))
 ];
 svg+=hats[i]+P('M50 21L58 31 50 42 42 31Z',gold)+P('M50 24L54 31 50 37 46 31Z',b,1)+O(49,29,1.5,white);
 svg+=P('M40 91L50 96 60 91 53 103H46Z',gold,1.5)+'</g></svg>';
});
fs.writeFileSync("assets/heroes.svg",svg+'</svg>');
