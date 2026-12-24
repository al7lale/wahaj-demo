// Dawn combat parameters. wind = contact time, end = recovery, both in seconds.
export const dawn={
 falcon:{name:"صقر الكسوف",weapon:"sword",hp:102,speed:8.18,cd:5.8,ult:"bolt",color:"#ffcc5a",skill:"وميض الصقر",
 line:"سيفان منحنيان • اقفز بين ٣ أعداء واكشف نقاط ضعفهم لثانيتين",icon:"M2 2Q9 14 21 18L18 21Q4 14 2 2ZM22 2Q15 14 3 18L6 21Q20 14 22 2Z",
 crest:"warrior",range:2.35,wind:.073,end:.27,arc:2.25,damage:[16,18,29],knock:.73,lean:.21,twist:.72},
 roots:{name:"حارسة الجذور",weapon:"staff",hp:113,speed:6.45,cd:6.5,ult:"quake",color:"#8bff86",skill:"عهد الأغصان",line:"درع ٢٨ لمدة ٢٫٦ث • بذورك أقوى ٢٥٪ ضد المقيّدين",icon:"M12 22V6M12 14Q1 13 3 4Q11 4 12 14M12 10Q13 2 22 2Q20 11 12 10M4 22L12 17L20 22",
 crest:"mage",range:8,wind:.19,end:.46,arc:.64,damage:[19,22,30],knock:1,lean:.08,twist:-.3},
 tide:{name:"راقصة المدّ",weapon:"sword",hp:97,speed:8,cd:5.7,ult:"wind",color:"#50dfff",skill:"عين المدّ",line:"دوامة تسحب الأعداء وتخفّض الضرر للنصف أثناء السحب",icon:"M2 15Q7 18 10 9Q15 1 22 9Q15 7 15 13Q17 18 22 16Q12 26 2 15",
 crest:"lancer",range:5.25,wind:.15,end:.405,arc:.97,damage:[19,22,33],knock:.42,lean:.23,twist:.64},
 mirror:{name:"ناسج المرايا",weapon:"katana",hp:99,speed:7.7,cd:6.2,ult:"dark",color:"#ef9fff",skill:"خدعة الزجاج",line:"نسخة تكرر حتى ٣ ضربات ثم تتبادل معك المكان بانفجار",icon:"M12 1L21 12L12 23L3 12ZM12 1V23M7 12L12 6L17 12L12 18Z",
 crest:"ninja",range:2.55,wind:.12,end:.315,arc:1.87,damage:[18,20,31],knock:1.1,lean:.15,twist:-.53},
 tayf:{name:"طيف",weapon:"sword",hp:88,speed:8.35,cd:4.3,ult:"dark",color:"#cd90ff",skill:"شقّ الستار",line:"قاطعة الطريق • اعبري خلف العدو لطعنة خنجر مضاعفة",icon:"M19 3Q4 6 14 16Q17 19 22 15Q10 28 3 15Q0 3 19 3Z",
 crest:"ninja",range:1.9,wind:.092,end:.275,arc:1.87,damage:[18,21,29],knock:.42,lean:.28,twist:-.48},
 wameed:{name:"وميض",weapon:"bow",hp:91,speed:7.3,cd:4.6,ult:"bolt",color:"#80afff",skill:"خطّ البرق",line:"مدفع نبضي • أصب من مسافة ٤ فأكثر ثم أطلق شعاع المهارة عند اكتمال الجواهر",icon:"M5 4H19V18H5ZM12 1V8M12 14V22M1 11H8M16 11H23",
 crest:"lancer",range:14,wind:.19,end:.47,arc:.45,damage:[28,30,38],knock:.5,lean:-.08,twist:.51},
 madar:{name:"مدار",weapon:"pike",hp:116,speed:7.25,cd:5.6,ult:"gravity",color:"#ff8daa",skill:"جذب القمر",line:"أمين البرج • يجذب الحشود ثم يطلق نبضة ثانية",icon:"M12 3A9 9 0 1 0 21 12M3 21L21 3M15 3H21V9",
 crest:"lancer",range:3.6,wind:.155,end:.42,arc:1.5,damage:[24,26,37],knock:.75,lean:.12,twist:.66},
 watar:{name:"وَتَر",weapon:"staff",hp:94,speed:7.55,cd:7.5,ult:"wind",color:"#ff97b4",skill:"عقد الرنين",
 line:"قيثارة • اربط ٤ خصوم لأربع ثوانٍ واضرب واحداً ليصيب الصدى البقية، أو قوِّ نغماتك ضد خصم وحيد",
 icon:"M3 3Q1 16 12 19Q23 16 21 3M3 6H21M8 7V16M12 7V22M16 7V16",
 crest:"mage",range:10,wind:.125,end:.395,arc:.64,damage:[17,20,26],knock:.5,lean:-.09,twist:.4}
};

// A chord belongs to the musician who struck it, even if two play in one party.
const validVoice=f=>f.alive&&f.team!=="ally"&&!f.node&&!f.shields;
export function voices(g,h){
 const chord=h.chord;
 if(!chord)return null;
 if(!h.alive||g.simClock>=chord.until||g.wave!==chord.wave||g.phase==="celebrate")return h.chord=null;
 for(let i=chord.targets.length-1;i>=0;i--){
  const {unit,id}=chord.targets[i];
  if(unit.uid!==id||!validVoice(unit)||!g.enemies.includes(unit))chord.targets.splice(i,1);
 }
 if(!chord.targets.length)return h.chord=null;
 return chord;
}
export function playChord(g,h){
 const chord=voices(g,h);
 if(!chord||g.simClock<chord.nextBeat)return;
 chord.nextBeat=g.simClock+.48;
 const first=chord.targets[0].unit;
 for(const {unit} of chord.targets){
  g.vfx.ring(unit.pos,h.accent,.48,1.05,.38);
  if(unit!==first)g.stringBeam(first.pos,unit.pos);
 }
 if(chord.targets.length===1)g.stringBeam(h.pos,first.pos);
}
// Echo only actual note impacts. Echo damage cannot echo again or charge the combo.
export function resonate(g,h,target,shot){
 const chord=voices(g,h);
 if(!chord?.targets.some(t=>t.unit===target))return;
 if(chord.targets.length===1){shot.dmg=Math.round(shot.dmg*1.3);return}
 return chord.targets;
}
export function echoNote(g,h,target,damage,targets){
 for(const {unit,id} of targets){
  if(unit===target||unit.uid!==id||!validVoice(unit)||!g.enemies.includes(unit))continue;
  g.stringBeam(target.pos,unit.pos);
  g.vfx.spark(unit.pos.clone().setY(1.25),h.accent);
  g.damage(unit,Math.max(1,Math.round(damage*.45)),target.pos,0,0,0,0,h.accent,null,false,false,h);
 }
}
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
 case "watar":
  if(!h.skillHits&&t>=.18){
   h.skillHits++;
   const targets=g.enemies.filter(f=>validVoice(f)&&g.dist(p,f.pos)<=10)
    .sort((a,b)=>g.dist(p,a.pos)-g.dist(p,b.pos)).slice(0,4)
    .map(unit=>({unit,id:unit.uid}));
   v.ring(p,c,.25,5,.32);
   if(!targets.length){h.cd=Math.min(h.cd,1);break}
   h.chord={wave:g.wave,until:g.simClock+4,nextBeat:0,targets};
   for(const {unit} of targets){
    g.stringBeam(p,unit.pos);
    g.damage(unit,targets.length===1?41:23,p,.45,.1,1,0,c,null,true,true,h);
   }
   playChord(g,h);
  }
  break;
 case "falcon":
  if(h.skillHits<3&&t>=.065+.16*h.skillHits){
   h.skillHits++;
   let foe,near=5.8;
   for(const f of g.enemies){
    const d=g.dist(f.pos,p);
    if(f.alive&&!f.shields&&f.team!=="ally"&&!h.hitSet.has(f.uid)&&d<near&&!g.layout?.waypoint(p,f.pos,h.radius)){near=d;foe=f}
   }
   if(foe){
    h.hitSet.add(foe.uid);h.yaw=Math.atan2(foe.pos.x-p.x,foe.pos.z-p.z);
    v.element("bolt",foe.pos,p);v.dust(p,5,1);
    slide(g,h,Math.max(0,near-1.08));h.iFrame=Math.max(.1,h.iFrame);
    v.slash(p,h.yaw,c,3.3,2.55,h.skillHits%2);
    g.damage(foe,35,p,.7,.18,2,0,c,null,true,true,h);
    foe.weakUntil=g.simClock+2;v.ring(foe.pos,c,1.2,.15,.41);
   }else if(h.skillHits===1){slide(g,h,1.5);v.slash(p,h.yaw,c,2.8,2,1)}
  }
  break;
 case "roots":
  if(!h.skillHits&&t>=.14){
   h.skillHits++;h.bark=28;h.barkEnd=g.simClock+2.6;
   for(const f of g.enemies){
    if(!f.alive||f.team==="ally"||g.dist(p,f.pos)>4.6)continue;
    if(f.enemyKind!=="boss"){
     f.boundUntil=g.simClock+1.55;
     g.cancelThreats(f.uid);f.ai="recover";f.aiT=0;
    }
    v.grove(f.pos,c);
   }
   v.ring(p,c,.3,4.6,.24);v.grove(p,c,h);pulse(4.6,43,0);
  }
  break;
 case "tide":
  if(t>=.14&&!h.skillHits){
   h.whirl=0;h.superArmor=true;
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
   h.reflection={pos:where,alive:true,until:g.simClock+1.3,wave:g.wave,echoes:0};
   v.reflection(h,where,1.3);v.ring(where,c,3.15,.4,1.3);
   for(const f of g.enemies)if(f.alive&&f.team!=="ally"&&g.dist(where,f.pos)<2.2)
    g.damage(f,13,where,0,.1,1,0,c,null,true,true,h);
  }
  break;
 case 'tayf':
  if(t>=.105&&!h.skillHits){
   h.skillHits++;
   const target=g.nearestFoe(p,3.2);
   if(target)h.yaw=Math.atan2(target.pos.x-p.x,target.pos.z-p.z);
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
   const target=g.nearestFoe(p,14);
   if(target)h.yaw=Math.atan2(target.pos.x-p.x,target.pos.z-p.z);
   v.rail(p,h.yaw,c,n);
   if(n===3){v.shockwave(p,c,2);if(target)v.element("bolt",target.pos,p)}
   g.lineHit(h,14,.88+n*.23,32+n*22+(n===3?12:0),2+n);h.focusShots=0;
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
 if(t>(h.job==="madar"?.69:h.job==="mirror"||h.job==="watar"?.29:.54))g.endSkill(h);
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
  r.rotation.x=cfg.lean*pulse;
  if(h.job==="wameed")r.rotation.z=-.09*(h.focusShots||0)*pulse;
 }else if(h.anim==="skill"){
  const t=h.skillT;
  if(h.job==="watar"){
   const strum=Math.sin(Math.min(t/.29,1)*Math.PI);
   r.rotation.z=-.24*strum;r.rotation.y=.78*strum;r.position.y=.21*strum;
  }
  if(h.job==="falcon"){r.rotation.y=.94*Math.sin(t*38);r.position.y=.17*Math.abs(Math.sin(t*19))}
  if(h.job==="roots")r.position.y=-.19*Math.sin(Math.min(1,t/.5)*Math.PI);
  if(h.job==="mirror")r.rotation.y=2*Math.PI*Math.min(1,t/.47);
  if(h.job==="tide"){r.rotation.y=-4*Math.PI*Math.min(1,t/.81);r.position.y=.18*Math.sin(Math.min(1,t/.78)*Math.PI)}
  if(h.job==="tayf")r.scale.setScalar(1-.78*Math.sin(Math.PI*Math.min(1,t/.22)));


  if(h.job==="wameed")r.position.z=-.19*Math.sin(Math.PI*Math.min(t/.31,1));

  if(h.job==="madar")r.rotation.y=-6.28*Math.min(t/.49,1);
 }
}
