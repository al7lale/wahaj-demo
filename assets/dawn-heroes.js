// Dawn combat parameters. wind = contact time, end = recovery, both in seconds.
export const dawn={
 roots:{name:"حارسة الجذور",weapon:"staff",hp:113,speed:6.45,cd:6.5,ult:"quake",color:"#8bff86",skill:"عهد الأغصان",line:"كبّلي الحشود حولك وامتصّي ٢٨ ضررًا بدرع يدوم ٢٫٦ ثانية",icon:"M12 22V6M12 14Q1 13 3 4Q11 4 12 14M12 10Q13 2 22 2Q20 11 12 10M4 22L12 17L20 22",
 crest:"mage",range:8,wind:.19,end:.46,arc:.64,damage:[19,22,30],knock:1,lean:.08,twist:-.3},
 tide:{name:"راقصة المدّ",weapon:"sword",hp:97,speed:8,cd:5.7,ult:"wind",color:"#50dfff",skill:"عين المدّ",line:"سوط ماء بعيد ودوامة تجذب الحشود نحو أقرب هدف",icon:"M2 15Q7 18 10 9Q15 1 22 9Q15 7 15 13Q17 18 22 16Q12 26 2 15",
 crest:"lancer",range:5.25,wind:.15,end:.405,arc:.97,damage:[19,22,33],knock:.42,lean:.23,twist:.64},
 mirror:{name:"ناسج المرايا",weapon:"katana",hp:99,speed:7.7,cd:6.2,ult:"dark",color:"#ef9fff",skill:"خدعة الزجاج",line:"اجذب الوحوش بنسخة ثم انتقل إليها بعد ١٫٣ ثانية لتفجير وميض",icon:"M12 1L21 12L12 23L3 12ZM12 1V23M7 12L12 6L17 12L12 18Z",
 crest:"ninja",range:2.55,wind:.12,end:.315,arc:1.87,damage:[18,20,31],knock:1.1,lean:.15,twist:-.53},
 sana:{name:"سنا",weapon:"katana",hp:94,speed:9,cd:3.6,ult:"wind",color:"#fff599",skill:"خيط الفجر",line:"عدّاءة القرية • اقطعي الصفوف، واحذري التعثر إن أخطأت",icon:"M2 16L19 3L10 14L22 9L7 22L12 15Z",
 crest:"samurai",range:2.35,wind:.075,end:.24,arc:2.2,damage:[14,16,24],knock:.6,lean:.18,twist:.32},
 sakhr:{name:"صخر",weapon:"axe",hp:161,speed:5.55,cd:4.9,ult:"quake",color:"#ee9049",skill:"حصن الردّ",line:"حدّاد المنارة • صدّ ضربة في ثلث ثانية لتقوية الرد",icon:"M12 2L21 6V12L12 22L3 12V6ZM12 6V17M7 10H17",
 crest:"heavy",range:2.7,wind:.24,end:.61,arc:2,damage:[39,44,61],knock:2.8,lean:.09,twist:-.15},
 tayf:{name:"طيف",weapon:"sword",hp:88,speed:8.35,cd:4.3,ult:"dark",color:"#cd90ff",skill:"شقّ الستار",line:"دليل الغابة • اعبر خلف العدو لتقوية طعنة المباغتة",icon:"M19 3Q4 6 14 16Q17 19 22 15Q10 28 3 15Q0 3 19 3Z",
 crest:"ninja",range:1.9,wind:.092,end:.275,arc:1.87,damage:[18,21,29],knock:.42,lean:.28,twist:-.48},
 wameed:{name:"وميض",weapon:"bow",hp:91,speed:7.3,cd:4.6,ult:"bolt",color:"#80afff",skill:"خطّ البرق",line:"راصد النجوم • اشحن الشعاع بثلاث إصابات من مسافة ٤ فأكثر",icon:"M5 4H19V18H5ZM12 1V8M12 14V22M1 11H8M16 11H23",
 crest:"lancer",range:14,wind:.19,end:.47,arc:.45,damage:[28,30,38],knock:.5,lean:-.08,twist:.51},
 nada:{name:"ندى",weapon:"staff",hp:102,speed:6.9,cd:7.4,ult:"ice",color:"#73ffcf",skill:"عين الحياة",line:"حامية اللاجئين • دائرة تخفّض الضرر ٤٥٪ لثلاث ثوانٍ",icon:"M12 2Q-4 20 12 22Q28 20 12 2ZM6 13L12 19L18 13",
 crest:"mage",range:9,wind:.18,end:.44,arc:.6,damage:[16,18,25],knock:1.4,lean:-.04,twist:-.27},
 madar:{name:"مدار",weapon:"pike",hp:116,speed:7.25,cd:5.6,ult:"gravity",color:"#ff8daa",skill:"جذب القمر",line:"أمين البرج • يجذب الحشود ثم يطلق نبضة ثانية",icon:"M12 3A9 9 0 1 0 21 12M3 21L21 3M15 3H21V9",
 crest:"lancer",range:3.6,wind:.155,end:.42,arc:1.5,damage:[24,26,37],knock:.75,lean:.12,twist:.66}
};
export function dawnSwing(h,s,step){
 const cfg=dawn[h.job];
 if(!cfg)return;
 const {range,wind,end,arc,knock,damage}=cfg;
 Object.assign(s,{range,wind,end,arc,knock,dmg:damage[step]});
}
function slide(game,h,d){
 const count=Math.ceil(d/.14);
 for(let i=0;i<count;i++){
  h.pos.x+=Math.sin(h.yaw)*d/count;
  h.pos.z+=Math.cos(h.yaw)*d/count;
  game.clampPos(h.pos,h.radius);
 }
}
export function dawnSkill(g,h,dt){
 const t=h.skillT,p=h.pos,c=h.accent,v=g.vfx;
 const pulse=(r,d,k=1)=>{
  h.hitSet.clear();
  v.ring(p,c,.18,r,.31);
  g.radialHit(h,r,d,k,.19,2,0);
 };
 h.vel.set(0,0,0);
 switch(h.job){
 case "roots":
  if(!h.skillHits&&t>=.24){
   h.skillHits++;h.bark=28;h.barkEnd=g.simClock+2.6;
   for(const f of g.enemies){
    if(!f.alive||f.team==="ally"||g.dist(p,f.pos)>4.6)continue;
    if(f.enemyKind!=="boss"){
     f.boundUntil=g.simClock+1.55;
     g.cancelThreats(f.uid);f.ai="recover";f.aiT=0;
    }
    v.grove(f.pos,c);
   }
   v.grove(p,c,h);pulse(4.6,43,0);
  }
  break;
 case "tide":
  if(t>=.14&&!h.skillHits){
   h.maelstrom=(g.nearestFoe(p,5.25)?.pos??p).clone();
   v.ring(h.maelstrom,c,4,.1,.63);h.skillHits++;
  }
  if(h.skillHits===1){
   const m=h.maelstrom;
   for(const f of g.enemies){
    if(!f.alive||f.team==="ally"||f.enemyKind==="boss"||g.dist(m,f.pos)>4.4)continue;
    f.stagger=Math.max(f.stagger,.1);f.vel.set(0,0,0);
    f.pos.lerp(m,1-Math.exp(-dt*3.6));g.clampPos(f.pos,f.radius);
   }
   if(t>=.14+(h.whirl||0)*.15){
    v.slash(m,t*15,c,5,4.2,1);h.whirl=(h.whirl||0)+1;
   }
   if(t>=.73){
    h.skillHits++;h.whirl=0;v.shockwave(m,c,3.6);
    for(const f of g.enemies)if(f.alive&&f.team!=="ally"&&g.dist(m,f.pos)<3.6)
     g.damage(f,57,m,2,.24,2,0,c,null,true,true,h);
   }
  }
  if(t>=.84)g.endSkill(h);
  return;
 case "mirror":
  if(!h.skillHits&&t>=.15){
   h.skillHits++;
   const where=(g.nearestFoe(p,5)?.pos??p).clone();
   if(where.distanceTo(p)<.25)where.set(p.x+3*Math.sin(h.yaw),0,p.z+3*Math.cos(h.yaw));
   else {
    // Leave a readable gap between the target and the mirrored silhouette.
    where.x+=1.27*Math.cos(h.yaw);where.z-=1.27*Math.sin(h.yaw);
   }
   g.clampPos(where,h.radius);
   h.reflection={pos:where,alive:true,until:g.simClock+1.3,wave:g.wave};
   v.reflection(h,where,1.3);v.ring(where,c,3.15,.4,1.3);
   for(const f of g.enemies)if(f.alive&&f.team!=="ally"&&g.dist(where,f.pos)<2.2)
    g.damage(f,13,where,0,.1,1,0,c,null,true,true,h);
  }
  break;
 case 'sana':
  if(t>=.06&&t<.32){
   slide(g,h,dt*16);
   if(t>=.06+.064*h.skillHits){
    h.skillHits++;
    v.slash(p,h.yaw,c,2.8,2.1,h.skillHits%2);
    v.burst(p,c,4,1);
   }
   g.radialHit(h,1.85,58,.4,.15,1,0);
  }
  if(t>(h.hitSet.size?.37:.68))g.endSkill(h);
  return;
 case 'sakhr':
  if(!h.skillHits&&t>=.36){
   h.skillHits++;v.shockwave(p,c,3.55);
   pulse(3.55,h.parried?121:34,h.parried?6:1);
  }
  break;
 case 'tayf':
  if(t>=.105&&!h.skillHits){
   h.skillHits++;
   const target=g.nearestFoe(p,3.2);
   v.burst(p,c,9,2);
   slide(g,h,target?g.dist(p,target.pos)+1.05:4.25);
   const behind=target&&((p.x-target.pos.x)*Math.sin(h.yaw)+(p.z-target.pos.z)*Math.cos(h.yaw))>.15;
   if(target)h.yaw=Math.atan2(target.pos.x-p.x,target.pos.z-p.z);
   h.iFrame=Math.max(h.iFrame,.115);
   v.slash(p,h.yaw,c,3,2.65,1);
   pulse(2.65,behind?86:43);
  }
  break;
 case 'wameed':
  if(!h.skillHits&&t>=.31){
   h.skillHits++;
   const n=h.focusShots||0;
   v.signature("wave",p.clone(),h.yaw);
   g.lineHit(h,14,.88+n*.23,32+n*25,2+n);h.focusShots=0;
  }
  break;
 case 'nada':
  if(!h.skillHits&&t>=.25){
   h.skillHits++;
   h.garden={center:p.clone(),expires:g.simClock+3};
   v.ring(p,c,3.55,3.6,3);
   pulse(3.6,36,3);
  }
  break;
 case 'madar':
  if(!h.skillHits&&t>=.16){
   h.skillHits++;
   for(const foe of g.enemies){
    if(!foe.alive||foe.team==="ally"||foe.enemyKind==="boss"||g.dist(p,foe.pos)>5)continue;
    foe.vel.copy(p).sub(foe.pos).multiplyScalar(3);
    foe.stagger=Math.max(.28,foe.stagger);
   }
   v.ring(p,c,5,.5,.33);
   pulse(5,29,0);
  }
  if(h.skillHits===1&&t>=.49){
   h.skillHits++;v.shockwave(p,c,3.9);pulse(3.9,48,3);
  }
 }
 if(t>(h.job==="sakhr"||h.job==="madar"?.69:.54))g.endSkill(h);
}
export function dawnPose(h,r,cfg){
 const w=h.walk||0;
 r.rotation.z=0;
 if(h.anim==="hit"){
  r.rotation.z=cfg.twist*h.flash*.6;
  r.position.y=-cfg.lean*h.flash;
 }else if(h.victoryTime>0){
  const lift=Math.sin(Math.min(1,h.victoryTime/.85)*Math.PI);
  r.rotation.y=cfg.twist*lift*2;
  r.position.y=Math.abs(cfg.lean)*lift;
  r.rotation.z=cfg.lean*lift;
 }else if(h.anim==="idle"||h.anim==="run"){
  r.rotation.y=cfg.twist*.35;
  r.rotation.x=cfg.lean*(h.anim==="idle"?.2:1);
  if(h.anim==="run")r.rotation.z=cfg.twist*.14*Math.sin(w);
 }else if(h.anim==="attack"&&h.swing){
  const s=h.swing,wind=Math.min(1,s.t/s.wind),cut=Math.max(0,(s.t-s.wind)/(s.end-s.wind));
  const pulse=Math.sin(wind*Math.PI)*-.5+Math.cos(cut*Math.PI/2)*wind;
  r.rotation.y=cfg.twist*pulse*(s.step===1?-1:1);
  r.position.z=(cfg.lean+.06)*pulse;
  r.rotation.x=(h.job==="sakhr"?.43:cfg.lean)*pulse;
  if(h.job==="wameed")r.rotation.z=-.09*(h.focusShots||0)*pulse;
 }else if(h.anim==="skill"){
  const t=h.skillT;
  if(h.job==="roots")r.position.y=-.19*Math.sin(Math.min(1,t/.5)*Math.PI);
  if(h.job==="mirror")r.rotation.y=2*Math.PI*Math.min(1,t/.47);
  if(h.job==="tide"){r.rotation.y=-4*Math.PI*Math.min(1,t/.81);r.position.y=.18*Math.sin(Math.min(1,t/.78)*Math.PI)}
  if(h.job==="tayf")r.scale.setScalar(1-.78*Math.sin(Math.PI*Math.min(1,t/.22)));
  if(h.job==="sana")r.rotation.y=6.28*Math.min(t/.32,1);
  if(h.job==="sakhr")r.rotation.x=t<.36?(h.parried?-.36:.19):.42*Math.max(0,1-(t-.36)/.32);
  if(h.job==="wameed")r.position.z=-.19*Math.sin(Math.PI*Math.min(t/.31,1));
  if(h.job==="nada")r.position.y=.22*Math.sin(Math.PI*Math.min(t/.54,1));
  if(h.job==="madar")r.rotation.y=-6.28*Math.min(t/.49,1);
 }
}
