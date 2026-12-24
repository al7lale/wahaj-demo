import {icon} from "./journey.js";
// The class seal belongs to the hero. Optional elemental pickups retain their own glyph.
export const seals={
 watar:["نشيد الشفق","Twilight anthem","M9 17V5L20 2V15M9 9L20 6M9 17A3.5 3 0 1 1 2 17A3.5 3 0 1 1 9 17M20 15A3.5 3 0 1 1 13 15A3.5 3 0 1 1 20 15"],
 warrior:["تاج الرعد","Thunder crown","M2 6L8 11L12 3L16 11L22 6L19 18H5ZM7 21H17M13 11L10 14H14L11 18"],
 ninja:["غربان الليل","Night ravens","M12 10Q6 3 1 5L5 12L3 11L8 16L12 14L16 16L21 11L19 12L23 5Q18 3 12 10ZM10 17L12 21L14 17"],
 samurai:["ألف نصل","Thousand blades","M3 19Q13 16 21 2Q18 17 3 19ZM7 14L11 21M3 9L11 5M2 13L7 11"],
 mage:["قلب الشتاء","Winter heart","M12 1V23M3 6L21 18M3 18L21 6M8 4L12 7L16 4M8 20L12 17L16 20M4 10L7 12L4 14M20 10L17 12L20 14"],
 lancer:["حراب الشمس","Solar lances","M12 23V2L9 7H15L12 2M5 18V6L2 11H8L5 6M19 18V6L16 11H22L19 6"],
 heavy:["جبل يتصدّع","Mountain breaker","M1 19L8 5L12 12L16 4L23 19H1M14 11L11 15L15 16L12 21"],
 archer:["ريش العاصفة","Storm feathers","M3 22L20 4M6 18Q4 12 12 6L22 2L19 11L14 12L17 13L11 18Z"],
 dragon:["استدعاء التنين","Dragon awakening","M4 21Q18 19 8 15Q0 11 11 7L8 2L16 6L21 4L19 10L22 13L15 12Q7 10 14 15Q20 21 4 21ZM15 8L16 9"],
 shadow:["حصاد الظلام","Night harvest","M3 22L15 4M7 4Q21 0 22 18Q17 7 6 8ZM14 14Q11 21 20 19Q11 24 10 17Z"],
 gunner:["قصف مداري","Orbital bombardment","M4 20L9 15M3 12L12 3M12 21L21 12M10 14C1 5 17 2 17 10C17 15 13 17 10 14ZM16 7L21 2"],
 roots:["غابة الأشواك","Thorn forest","M12 22V9M12 12Q4 13 3 4Q11 4 12 12Q13 4 21 4Q20 13 12 12M4 21L12 15L20 21M9 18L8 22M15 18L16 22"],
 tide:["موجة اللؤلؤ","Pearl surge","M1 18Q9 2 17 6Q23 7 21 14Q18 10 15 13Q12 18 22 18Q13 23 1 18ZM7 7A2 2 0 1 1 7 3A2 2 0 0 1 7 7"],
 mirror:["قصر الزجاج","Glass palace","M7 5L12 2L17 5V18L12 22L7 18ZM2 6L5 9V19L2 15ZM22 6L19 9V19L22 15ZM9 14L15 8"],
 tayf:["أنياب الليل","Night fangs","M2 4L10 10L7 12L11 21Q2 16 2 4ZM22 4L14 10L17 12L13 21Q22 16 22 4Z"],
 wameed:["عين العاصفة","Storm eye","M1 12Q12 0 23 12Q12 24 1 12ZM14 6L9 13H14L10 19"],
 madar:["مدار الخسوف","Lunar orbit","M17 4A9 9 0 1 0 20 17A9 9 0 0 1 17 4ZM3 19L22 7M20 2V6M18 4H22"],
 falcon:["مخالب الكسوف","Eclipse talons","M1 4L12 10L23 4L19 12L14 14L12 21L10 14L5 12ZM9 9L12 4L15 9"]
};
export function seal(el,key,c){
 if(key==="ninja"){
  el.replaceChildren();
  el.style.removeProperty("background");
  icon(el,"dark");
  return;
 }
 const path=seals[key][2];
 el.classList.add("element-icon");el.style.background="radial-gradient(circle,#272039,#090f20)";
 el.innerHTML='<svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true"><path d="'+path+'" stroke="'+c+'" stroke-width="1.85" stroke-linejoin="round" fill="none" stroke-linecap="round"/></svg>';
}
export function strike(g,h,x,j){
 const p=x.pos,v=g.vfx,c=h.accent,a=Math.atan2(p.x-h.pos.x,p.z-h.pos.z);
 switch(h.job){
 case "watar":g.stringBeam(h.pos,p);v.ring(p,c,.12,1.5+j*.38,.31);v.ring(p,c,.1,.78,.22);break;
 case "shadow":v.slash(p,a+j*.72,c,4.7,2.8,2);if(j===0)v.ring(p,c,2.6,.1,.4);break;
 case "tayf":v.slash(p,a+.86,c,1.6,2,1);v.slash(p,a-.86,c,1.6,2,0);if(j===0)v.reflection(h,p,.22);break;
 case "mirror":v.reflection(h,p,.32);v.spark(p.clone().setY(1.5),c);break;
 case "roots":v.grove(p,c,null,.5);if(x.enemyKind!=="boss"&&j===1)x.boundUntil=g.simClock+.8;break;
 case "tide":v.whip(h.pos,a,c,g.dist(p,h.pos),j%2);v.ring(p,c,2,.1,.35);break;
 case "archer":v.signature("rain",p.clone(),a);break;
 case "dragon":v.signature("wave",h.pos.clone(),a);break;
 case "wameed":v.rail(h.pos,a,c,3);break;
 case "samurai":v.slash(p,a+j,c,3.1,3,j%2);v.element("fire",p,h.pos);break;
 case "falcon":v.slash(p,a,c,2.7,2.7,j%2);v.element("bolt",p,h.pos);break;
 default:v.element(g.activeUlt,p,h.pos);
 }
}
