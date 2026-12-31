// Secondary techniques resolve on the authoritative fighter controller.
// Seconds are simulation time. Every icon uses the same 24-unit viewBox as the first skill.
import {secondCooldown,secondSkill} from "./balance.js";
const art = (ar,en,cd,icon,hintAr,hintEn) => ({ar,en,cd,icon,hintAr,hintEn});
export const secondSkills = {
 warrior: art("ترس الشمس","Sunshield",secondCooldown.warrior,"M12 2L21 6V12Q20 18 12 22Q4 18 3 12V6ZM7 11H17M12 6V16",
   "ادفع الخصوم وصدّ ٢٨ ضرراً خلال ٣ ثوانٍ","Bash forward and absorb 28 damage for 3s"),
 ninja: art("شباك النجوم","Star net",secondCooldown.ninja,"M12 2L17 13L12 10L7 13ZM3 9L9 16L3 21ZM21 9L15 16L21 21Z",
   "تراجع وانثر خمس نجوم متباعدة","Step back and fan out five stars"),
 samurai: art("شقّ الأفق","Horizon cut",secondCooldown.samurai,"M2 16Q15 15 22 3Q17 17 5 19ZM7 13L10 21",
   "اقطع صفاً بقوة أكبر عند نهاية المسار","Pierce a line with extra damage at the far end"),
 mage: art("تحطيم الجليد","Shatter",secondCooldown.mage,"M4 8L9 3L11 9L8 14ZM14 2L20 6L15 13L12 9ZM5 17L11 14L14 22ZM17 16L22 12L20 21Z",
   "حطّم المتجمدين وأبطئ من حولهم","Shatter frozen enemies and slow nearby foes"),
 lancer: art("خطّاف الحربة","Harpoon",secondCooldown.lancer,"M4 20L19 5M9 5H19V15M13 8L9 12M16 11L12 15M2 16L8 22",
   "اجذب أبعد عدو أو اطعن الزعيم بقوة","Hook a distant foe or impale a boss"),
 heavy: art("فالق الصخر","Fault line",secondCooldown.heavy,"M4 21L10 14L6 11L15 3L12 11L18 12L12 21M2 6L6 8M18 6L22 3",
   "افلق الأرض أمامك وأطِل ترنّح الوحوش","Split the ground and stagger enemies in a wide lane"),
 archer: art("عين العقاب","Eagle eye",secondCooldown.archer,"M2 12Q12 1 22 12Q12 23 2 12ZM9 12A3 3 0 1 0 15 12A3 3 0 1 0 9 12M12 2V6M12 18V22",
   "أصب أبعد عدو بدقة تزداد مع المسافة","Snipe the farthest foe for distance damage"),
 dragon: art("جمرة التنين","Ember fist",secondCooldown.dragon,"M13 2Q19 7 18 12L21 9Q23 22 12 22Q1 21 4 10L8 13Q7 8 13 2ZM12 14L9 19L14 20Z",
   "لكمة تشعل خصماً وتلسع المجاورين","Ignite one enemy and scorch the cluster"),
 shadow: art("ضريبة الروح","Soul toll",secondCooldown.shadow,"M12 2C12 6 5 11 5 15A7 7 0 0 0 19 15Q18 10 12 2ZM9 16L12 18L15 13",
   "احصد جريحاً لتسترد صحة أكثر","Reap a wounded enemy to recover more health"),
 gunner: art("قفزة البارود","Blast jump",secondCooldown.gunner,"M3 17L7 18L3 11L10 14L12 5L14 14L21 11L17 18L21 17L17 22H7ZM2 4L5 7M22 4L19 7",
   "فجّر الأرض عند قدميك واقفز للخلف","Detonate at your feet and vault backwards"),
 falcon: art("جناحا البرق","Twin wings",secondCooldown.falcon,"M12 18L3 11L2 4L12 10L22 4L21 11ZM12 10V22M5 16L9 20M19 16L15 20",
   "اشطر خصمين واضرب نقاط الضعف المكشوفة","Cleave two foes and exploit exposed weak spots"),
 roots: art("ثمار الحياة","Lifebloom",secondCooldown.roots,"M12 21V9M6 3H18Q18 10 12 10Q6 10 6 3ZM12 18Q2 18 2 10Q11 10 12 18ZM12 18Q22 18 22 10Q13 10 12 18Z",
   "اشفِ القريبين بثمار أقوى عند تقييد الخصوم","Heal nearby allies for more if enemies are rooted"),
 tide: art("حاجز المدّ","Breaker",secondCooldown.tide,"M2 7Q7 2 12 7T22 7M2 13Q7 8 12 13T22 13M2 19Q7 14 12 19T22 19",
   "اصدد القذائف وادفع الحشود بعيداً","Wash away hostile bolts and repel crowds"),
 mirror: art("منشور الضوء","Light prism",secondCooldown.mirror,"M12 2L22 20H2ZM2 9L12 13L22 10M12 13L22 15M12 13L22 19",
   "شعاعان من مرآتك ومنك يصيبان من بينكما","Refract a beam between you, your echo and a foe"),
 tayf: art("كمين الغسق","Ambush",secondCooldown.tayf,"M4 21L7 14L15 5L21 3L18 10L10 17ZM5 10L14 19M2 5L7 3",
   "أنهِ أضعف خصم لتعود مهارة شقّ الستار فورًا","Finish the weakest nearby foe to refresh your blink"),
 wameed: art("قوس الشحن","Arc relay",secondCooldown.wameed,"M14 2L5 13H11L9 22L20 9H14ZM2 17V21H5M19 3H22V7",
   "اربط ثلاثة أعداء واكسب شحنة لكل إصابة","Chain up to three targets to refill your cells"),
 madar: art("حزام الشهب","Orbit belt",secondCooldown.madar,"M12 3A9 9 0 1 0 21 12M6 12A6 6 0 1 1 12 18M17 7L22 2M17 2H22V7",
   "اضرب داخل مدار واسع بضرر أعلى على الحافة","A broad orbit with a high-damage outer rim"),
 watar: art("نبض الوتر","Tempo",secondCooldown.watar,"M2 12H6L9 3L13 21L16 9L18 12H22M3 5H5M19 19H21",
   "سرّع عودة المهارات الأولى للحلفاء القريبين","Strike a beat and shorten nearby allies’ primary cooldowns"),
};

function slide(g,h,distance) {
 const steps=Math.ceil(Math.abs(distance)/.16);
 for(let i=0;i<steps;i++){
  h.pos.x+=Math.sin(h.yaw)*distance/steps;
  h.pos.z+=Math.cos(h.yaw)*distance/steps;
  g.clampPos(h.pos,h.radius);
 }
}

function heal(g,u,amount){
 const gain=Math.min(Math.ceil(u.maxHp-u.hp),amount);
 if(gain<=0)return;
 u.hp=Math.min(u.maxHp,u.hp+gain);
 g.vfx.number(u.pos.clone().setY(1.9),"+"+gain,"heal");
}

export function castSecond(g,h){
 if(!h?.alive || !Object.hasOwn(secondSkills,h.job) || (h.kind!=="hero"&&!h.driven) ||
    ["dead","dodge","finisher","hit","skill"].includes(h.anim))return false;
 const p=h.pos,c=g.attackTone(h),v=g.vfx,now=g.simClock,job=h.job;
 const range=({archer:15,shadow:8,lancer:8,mage:10,ninja:12,wameed:10,mirror:8,dragon:3.5,tayf:4.5,roots:5,tide:5,watar:5})[job]??6;
 const dist=f=>g.dist(p,f.pos);
 const slot=g.party?.players.find(player=>player.hero===h)?.index;
 const foes=g.enemies.filter(f=>f.alive&&f.team!=="ally"&&!f.buried&&!f.shields&&dist(f)<=range&&
    (!f.zone?.slots || f.zone.open || f.zone.slots.includes(slot)))
  .sort((a,b)=>dist(a)-dist(b));
 // In first person the art is aimed at the foe in view, never at one behind the player.
 const eyes=!!g.looks?.(h),seen=eyes?g.foeFor(h,range,foes):null;
 const lowest=(a,b)=>a.hp/a.maxHp-b.hp/b.maxHp;
 const primary=eyes?seen:(job==="archer"||job==="lancer"?foes.at(-1):
  job==="tayf"||job==="shadow"?[...foes].sort(lowest)[0]:foes[0]);
 if(!primary&&!["tide","roots","watar","warrior","gunner","ninja"].includes(job))return false;
 // Arts that pick several foes start with the aimed one, and in first person never leave the view.
 const picks=foes.filter(f=>f!==primary&&(!eyes||g.sees(h,f)));
 if(primary)picks.unshift(primary);
 const target=primary?.pos.clone()??p.clone();
 if(eyes&&!seen)g.aimAssist(h,.05,false);
 else if(primary)h.yaw=Math.atan2(target.x-p.x,target.z-p.z);
 // Contact is immediate. A consumed heavy swing drives only the weapon follow-through,
 // and keeps input recovery and interruption consistent with normal attacks.
 h.swing={kind:"heavy",t:.07,wind:.07,active:.16,end:job==="heavy"?.48:.31,step:0,
   fx:true,hit:true,second:true,range:2.8,arc:2.4};
 h.anim=["warrior","heavy","gunner"].includes(job)?"heavy":"attack";
 h.restartClip=true;h.atkStep=({lancer:1,dragon:2,mage:1,ninja:2,tide:2,tayf:1,samurai:2,shadow:1})[job]??0;h.animT=.07;h.hop=0;h.superArmor=false;
 h.hitSet.clear();h.vel.multiplyScalar(.22);g.chainT=0;
 const dx=Math.sin(h.yaw),dz=Math.cos(h.yaw);
 const offset=(d,side=0)=>p.clone().set(p.x+dx*d+dz*side,0,p.z+dz*d-dx*side);
 function ray(a,b,height,life,width){
  // The dedicated server has no renderer; reuse the existing small beam event there.
  if(g.authoritative)g.beam(a,b);
  else g.drawLink(a,b,c,height,life,width);
 }
 function hit(f,base,push=1,stagger=.16,origin=p){
  if(!f.alive||f.team==="ally")return false;
  const hp=f.hp;
  g.damage(f,base,origin,push,stagger,2,0,c,null,true,true,h);
  return f.hp<hp;
 }
 function lane(width,dmg,push,stagger){
  for(const f of foes){
   const x=f.pos.x-p.x,z=f.pos.z-p.z;
   if(x*dx+z*dz>=-.15 && Math.abs(x*dz-z*dx)<=width+f.radius*.5)hit(f,dmg(f),push,stagger);
  }
 }
 const party=g.party?.players.map(player=>player.hero)??[h];
 const neighbours=party.filter(u=>u.alive&&g.dist(p,u.pos)<=5);

 switch(job){
  case "warrior":
   h.iFrame=Math.max(h.iFrame,.43);
   h.sunWard=secondSkill.warrior.shield;h.sunUntil=g.simClock+3;
   v.ring(p,c,.25,1.75,.43);v.slash(p,h.yaw,c,2.95,3.7,1);
   for(const f of foes)if(dist(f)<3.85 && (f.pos.x-p.x)*dx+(f.pos.z-p.z)*dz>=-.08)hit(f,secondSkill.warrior.bash,8,.42);
   break;
  case "ninja":
   v.burst(p,c,8,2);slide(g,h,-1.55);
   for(const angle of [-.82,-.41,0,.41,.82])g.throwMissile(h,{range:13,dmg:secondSkill.ninja.star,power:1,knock:.8},angle);
   break;
  case "samurai":
   v.slash(offset(3),h.yaw,c,1.8,3,2);
   ray(p,offset(6),1.3,.28,2.2);
   lane(.8,f=>dist(f)>3.5?secondSkill.samurai.far:secondSkill.samurai.near,2,.2);
   break;
  case "mage":
   v.element("ice",target,p);
   v.ring(target,c,3.2,.18,.31);
   for(const f of foes)if(g.dist(target,f.pos)<=3.2){
    const frozen=g.frost.get(f.uid)?.freeze>0;
    if(frozen)v.burst(f.pos,c,8,4);
    if(hit(f,frozen?secondSkill.mage.frozen:secondSkill.mage.hit,.7,.15,target)&&f.alive&&!f.node&&!frozen)
     g.chill.set(f.uid,Math.max(g.chill.get(f.uid)||0,f.enemyKind==="boss"?.32:1.15));
   }
   break;
  case "lancer":{
   const fixed=primary.enemyKind==="boss"||primary.node;
   ray(p,primary.pos,1,.36,2);v.slash(target,h.yaw+Math.PI,c,2,1.25,0);
   if(hit(primary,fixed?secondSkill.lancer.boss:secondSkill.lancer.hook,0,.39)&&primary.alive&&!fixed&&dist(primary)>2)
    primary.vel.copy(p).sub(target).setY(0).normalize().multiplyScalar(Math.min(17,(dist(primary)-1.7)*5));
   break;
  }
  case "heavy":
   for(const d of [1.5,3.6,5.6])v.element("quake",offset(d),p);
   lane(1.35,()=>secondSkill.heavy.lane,4,.58);
   break;
  case "archer":{
   const power=Math.min(secondSkill.archer.most,Math.round(secondSkill.archer.base+dist(primary)*secondSkill.archer.perMetre));
   ray(p,target,1.2,.19,1.3);
   v.ring(target,c,1.7,.08,.24);v.burst(target,c,7,4);
   hit(primary,power,4);
   break;
  }
  case "dragon":
   v.element("fire",target,p);v.shockwave(target,c,2.35);
   if(hit(primary,secondSkill.dragon.fist,3)&&primary.alive&&!primary.node){
    primary.burnOwner=h;primary.burnHand=h.hand;
    g.burn.set(primary.uid,Math.max(1.65,g.burn.get(primary.uid)||0));
   }
   for(const f of foes)if(f!==primary && g.dist(target,f.pos)<=2.35)hit(f,secondSkill.dragon.near,2,.12,target);
   break;
  case "shadow":{
   const wounded=primary.hp<secondSkill.shadow.wounded*primary.maxHp;
   v.element("dark",target,p);ray(target,p,1.2,.42,1.5);
   if(hit(primary,secondSkill.shadow.hit,.2)&&!primary.node)heal(g,h,wounded?secondSkill.shadow.healWounded:secondSkill.shadow.heal);
   break;
  }
  case "gunner":
   v.element("volcano",p.clone(),p);v.shockwave(p,c,4);
   for(const f of foes)if(dist(f)<=4)hit(f,Math.round(secondSkill.gunner.blast-dist(f)*secondSkill.gunner.perMetre),7,.28);
   h.iFrame=Math.max(h.iFrame,.2);slide(g,h,-2.55);
   break;
  case "falcon":
   for(const [i,f] of picks.slice(0,2).entries()){
    const marked=f.weakUntil>now;
    v.slash(f.pos,h.yaw+(i===0?-.8:.8),c,2.7,2.2,i);
    v.element("bolt",f.pos,p);
    hit(f,marked?secondSkill.falcon.marked:secondSkill.falcon.wing,2);
   }
   break;
  case "roots":{
   const harvest=foes.some(f=>f.boundUntil>now);
   v.ring(p,c,.1,5,.4);
   for(const f of foes)if(dist(f)<5)hit(f,secondSkill.roots.thorn,0,.12);
   for(const ally of neighbours){
    v.grove(ally.pos,c);v.burst(ally.pos,c,5,1);
    heal(g,ally,harvest?secondSkill.roots.healRooted:secondSkill.roots.heal);
   }
   break;
  }
  case "tide":
   v.element("wind",p.clone(),p);v.shockwave(p,c,5);
   for(let i=g.projectiles.length-1;i>=0;i--){
    const bolt=g.projectiles[i];
    if(!bolt.friendly && dist(bolt)<=5){
     v.burst(bolt.pos,c,5,2);g.dropOrb(bolt);g.projectiles.splice(i,1);
    }
   }
   for(const f of foes)if(dist(f)<=5)hit(f,secondSkill.tide.wave,9,.22);
   break;
  case "mirror":{
   const copy=h.reflection;
   const echo=copy&&copy.wave===g.wave&&copy.until>now;
   const origin=echo?copy.pos.clone():offset(0,2.35);
   g.clampPos(origin,h.radius);
   v.burst(origin,c,6,2);
   for(const a of [p,origin])ray(a,target,1,.32,1.65);
   const crosses=(a,q)=>{
    const x=target.x-a.x,z=target.z-a.z;
    const t=Math.max(0,Math.min(1,((q.x-a.x)*x+(q.z-a.z)*z)/(x*x+z*z||1)));
    return Math.hypot(a.x+t*x-q.x,a.z+t*z-q.z)<.88;
   };
   for(const f of foes){
    const rays=Number(crosses(p,f.pos))+Number(crosses(origin,f.pos));
    if(rays)hit(f,rays*(echo?secondSkill.mirror.rayWithCopy:secondSkill.mirror.ray),1);
   }
   break;
  }
  case "tayf":{
   const wounded=primary.hp<=primary.maxHp*secondSkill.tayf.at;
   v.element("dark",target,p);v.slash(target,h.yaw,c,2.7,1.5,1);
   if(hit(primary,wounded?secondSkill.tayf.wounded:secondSkill.tayf.hit,.45)&&!primary.alive&&!primary.node){
    h.cd=0;v.ring(p,c,1.4,.2,.27);
   }
   break;
  }
  case "wameed":{
   let from=p;
   const pool=picks;
   for(let i=0;i<3&&pool.length;i++){
    if(i)pool.sort((a,b)=>g.dist(from,a.pos)-g.dist(from,b.pos));
    const f=pool.shift();
    if(i>0&&g.dist(from,f.pos)>5)break;
    v.element("bolt",f.pos,from);
    if(hit(f,secondSkill.wameed.arc-i*secondSkill.wameed.lossPerJump,.5))h.focusShots=Math.min(3,(h.focusShots||0)+1);
    from=f.pos.clone();
   }
   v.ring(p,c,.2,.6*(h.focusShots||1),.29);
   break;
  }
  case "madar":
   v.ring(p,c,3.5,6,.37);v.slash(p,h.yaw,c,Math.PI*2,5.25,0);
   for(const f of foes)hit(f,dist(f)>=3.5?secondSkill.madar.rim:secondSkill.madar.inner,dist(f)>=3.5?.7:5,.2);
   break;
  case "watar":
   g.pluck(5);v.ring(p,c,.4,5,.5);
   for(const u of neighbours){
    u.cd=Math.max(0,u.cd-secondSkill.watar.ready);
    if(u!==h)g.stringBeam(p,u.pos);
    v.burst(u.pos,c,6,1.4);
   }
   for(const f of foes)if(dist(f)<=5)hit(f,secondSkill.watar.beat,1,.12);
   break;
 }
 return true;
}
