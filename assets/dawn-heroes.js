// Dawn combat parameters. wind = contact time, end = recovery, both in seconds.
export const dawn={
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
  if(h.job==="tayf")r.scale.setScalar(1-.78*Math.sin(Math.PI*Math.min(1,t/.22)));
  if(h.job==="sana")r.rotation.y=6.28*Math.min(t/.32,1);
  if(h.job==="sakhr")r.rotation.x=t<.36?(h.parried?-.36:.19):.42*Math.max(0,1-(t-.36)/.32);
  if(h.job==="wameed")r.position.z=-.19*Math.sin(Math.PI*Math.min(t/.31,1));
  if(h.job==="nada")r.position.y=.22*Math.sin(Math.PI*Math.min(t/.54,1));
  if(h.job==="madar")r.rotation.y=-6.28*Math.min(t/.49,1);
 }
}
