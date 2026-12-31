// Three ascents through the ten kingdoms. Each school changes the attacks available,
// not just the tint. Coordinates are lateral / forward in the target's local plane.
import {tower} from "./balance.js";
const names = [
  "عقرب النهار","شوكة السرو","مرآة الصقيع","حدّاد الجمر","سيف السراب",
  "صقر العاصفة","حامل المفاتيح","حوت اللؤلؤ","مطرقة البلور","قاطع المدار",
  "سادن القبة","ناسجة الجذور","صائد الثلج","طائر الرماد","رقيب الواحة",
  "حارس السحاب","ملك الأطلال","صوت الأعماق","شوكة الياقوت","آكل الأقمار",
  "حامل الشمس","عين الأدغال","شبح الجليد","قلب الصهارة","عاصف الرمال",
  "جناح البرق","ظل العرش","تاج المدّ","ناسج الشظايا","سيّد الأفقين"
];
const realms=["gold","forest","snow","volcano","desert","sky","castle","ocean","cavern","cosmic"];
const hues=["#ffcf53","#78ed91","#90edff","#ff6042","#ffb774","#f5f7ff","#ed4e94","#45f5dd","#c893ff","#7c88ff"];
const motifs=[
  [[0,0],[0,3]], [[0,0],[-3,0],[3,0]], [[0,0],[2.4,2.4],[-2.4,-2.4]],
  [[0,0],[0,-3],[0,3]], [[0,0],[-3,-2],[3,-2]], [[0,0],[2,3],[-2,3]],
  [[0,0],[-3,0],[3,0],[0,3]], [[0,0],[3,-2],[3,2],[-3,0]],
  [[0,0],[3,3],[-3,-3],[3,-3],[-3,3]], [[0,0],[0,4],[0,-4],[4,0],[-4,0]]
];
export function spire(floor){
  const k=floor-1,index=k%10,school=Math.floor(k/10);
  return {name:names[k],realm:realms[index],hue:hues[index],body:(k*3+school)%8,
    hp:tower.life.from+tower.life.floor*k+Math.round(tower.life.square*k*k),speed:tower.speed.from+tower.speed.floor*k,
    intro:.7,windScale:tower.warning.from+tower.warning.floor*k,
    index,school,pattern:motifs[index],floor};
}
export function seals(profile,heading){
  const {school,pattern,index}=profile;
  const angle=heading+school*Math.PI/5;
  const c=Math.cos(angle),s=Math.sin(angle);
  return pattern.map(([x,z],i)=>({
    x:x*c+z*s,z:z*c-x*s,
    radius:i===0?1.65+.12*school:1.16+.09*(index%4),
    delay:school===0?.24*i:school===1?.32*(i%2):.15*i
  }));
}
// A deterministic roll per decision makes recorded encounters reproducible.
// 0 cleave, 1 leap, 2 travelling ring, 3 aimed volley, 4 constellation.
export function chooseMove(boss,hero,distance,roll){
  const p=boss.spire,far=distance>5, moving=hero.vel.lengthSq()>5;
  const scores=[far?1:5,far?5:1,distance<3?1:3,far?3:0,p?4:0];
  if(moving)scores[1]+=2;
  if(hero.anim==="attack"||hero.anim==="heavy")scores[0]+=2;
  if(boss.style==="staff"&&distance>=4)scores[3]+=6;
  if(boss.evolved){scores[2]+=2;if(p)scores[4]+=3}
  if(p){
    scores[[0,1,3][p.school]]+=p.school===2&&!far?0:4;
    // Teach the first seal. Later floors read whether the player rushed or kited.
    if(!boss.moves){
      if(p.floor===1||p.index%3===0)return 4;
      if(distance<3.2)return p.index%2?0:4;
      if(far)return moving?1:p.school===2?3:4;
      return p.index%2?1:2;
    }
  }
  if(distance<4)scores[3]=0;
  if(distance<2.8)scores[2]=0;
  if(boss.lastMove!=null)scores[boss.lastMove]=0;
  if(boss.penultimate!=null)scores[boss.penultimate]*=.25;
  let dart=roll*scores.reduce((a,b)=>a+b,0);
  for(let i=0;i<scores.length;i++)if((dart-=scores[i])<0)return i;
  return scores.findLastIndex(x=>x>0);
}
