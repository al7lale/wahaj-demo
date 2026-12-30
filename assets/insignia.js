// Solar guild armor. Units match the original GLB chest and hand sockets.
// Geometry is immutable, shared across rounds. Every mesh owns its material,
// as individual hero loadouts, relics and boss variants tint independently.
import {
  Et as Geometry, yt as Attribute, We as Standard, ie as Color,
  at as DoubleSide, Ot as BackSide, De as Basic, ne as Mesh, hi as CanvasTexture, gt as SRGB, R as Vec
} from "./three-runtime.js";
import {lit} from "./radiance.js";

const gold=0xfab44c, light=0xffedbf, steel=0x38405e, deep=0x17152c;
const guilds={
  watar:[0x96254a,0xff99b6,5],
  falcon:[0x13726f,0xffcf4d,7],
  roots:[0x385b28,0xa9ff84,6],tide:[0x123e76,0x50dfff,8],mirror:[0x48255c,0xef9fff,4],
  tayf:[0x22163f,0xcd90ff,5],
  wameed:[0x183456,0x80afff,3],madar:[0x742b50,0xff8daa,9],
  archer:[0x176046,0x87ffcb,3],dragon:[0x932215,0xffc551,6],shadow:[0x291645,0xc088ff,5],
  gunner:[0x9b4718,0xff9841,6],
  warrior: [0xc85214,0xffe66b,8],
  lancer: [0x076437,0x52fc93,4],
  samurai: [0x891226,0xff5231,6],
  ninja: [0x281e42,0xc696ff,4],
  mage: [0x213769,0x74f6ff,5],
  heavy: [0x532e28,0xffd451,4],
  boss: [0x48112b,0xff452d,7],
};
const weapons={
  sword:"warrior",spear:"lancer",katana:"samurai",
  star:"ninja",staff:"mage",axe:"heavy",
};
const shapes=new Map();
const tau=Math.PI*2;

export function forge(){
  const vertices=[],colors=[],palette=new Map();
  function triangle(a,b,c,tint){
    if(!palette.has(tint))palette.set(tint,new Color(tint));
    const {r,g,b:blue}=palette.get(tint);
    vertices.push(...a,...b,...c);
    for(let i=0;i<3;i++)colors.push(r,g,blue);
  }
  function quad(a,b,c,d,tint){
    triangle(a,b,c,tint);
    triangle(c,d,a,tint);
  }
  // The profile is [height, horizontal radius, color, lateral offset].
  function lathe(x,y,z,depth,rows,count=8){
    let last;
    for(const [h,r,color,shift=0] of rows){
      const ring=[];
      for(let k=0;k<count;k++){
        const a=(k+.5)*tau/count;
        ring.push([x+shift+r*Math.sin(a), y+h, z+r*depth*Math.cos(a)]);
      }
      if(last)for(let k=0;k<count;k++){
        const j=(k+1)%count;
        if(last.r)triangle(last.ring[k],last.ring[j],ring[k],color);
        if(r)triangle(last.ring[j],ring[j],ring[k],color);
      }
      last={ring,r};
    }
  }
  function jewel(x,y,z,width,height,thickness,tint){
    const rim=[[x-width,y,z],[x,y-height,z],[x+width,y,z],[x,y+height,z]];
    for(let i=0;i<4;i++){
      const next=rim[(i+1)%4];
      triangle(rim[i],next,[x,y,z+thickness],tint);
      triangle(next,rim[i],[x,y,z-thickness],tint);
    }
  }
  function sun(x,y,z,r,count,color){
    function ray(index,radius,dz){
      const a=tau*index/count;
      return [x+radius*Math.sin(a),y+radius*Math.cos(a),z+dz];
    }
    for(let j=0;j<count;j++){
      const a=ray(j-.5,r*.48,0),b=ray(j+.5,r*.48,0);
      const point=ray(j,r,0),ridge=ray(j,r*.55,r*.18);
      triangle(a,point,ridge,gold);
      triangle(ridge,point,b,light);
      triangle(a,b,[x,y,z+r*.12],deep);
    }
    jewel(x,y,z+r*.15,r*.31,r*.42,r*.23,color);
  }
  function finish(){
    const g=new Geometry();
    g.setAttribute("position",new Attribute(new Float32Array(vertices),3));
    g.setAttribute("color",new Attribute(new Float32Array(colors),3));
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  }
  return {triangle,quad,lathe,jewel,sun,finish,count:()=>vertices.length/3};
}

// Tapered locks sit below the circlet. Keep the face and the weapon side clear.
const customHat=new Set(["watar","falcon","dragon","shadow","tayf","wameed","roots","tide","mirror","madar","archer","gunner"]);
// covered: a wardrobe hat replaces the built-in headgear, so only hair below the brow stays.
// glasses: ornaments that hang over the eyes step aside for eyewear.
function headdress(job,{lathe,jewel,quad,sun},{covered=false,glasses=false}={}){
  const [base,tint,n]=guilds[job];
  if(covered&&job!=="shadow"&&job!=="watar")return;
  if(job==="shadow"){
    // Enclosed hood with a faceted mask, visible even from the side.
    const voidBlack=0x060311,hood=0x21152f,silver=0xac98d2;
    lathe(0,0,-.015,1.09,covered?[[-.23,.44,deep],[-.075,.833,hood],[.5,.82,hood],[.72,.66,0x29183d],[.8,0,hood]]:
      [[-.23,.44,deep],[-.075,.833,hood],[.57,.865,hood],[.96,.741,0x29183d],[1.27,.462,hood],[1.62,0,0x342051]],12);
    const peak=covered?.66:.93;
    for(const d of [-1,1]){
      quad([0,peak,1.008],[.72*d,.43,.657],[.65*d,-.096,.69],[0,-.21,1.02],voidBlack);
      if(!covered){
        quad([0,1.52,.25],[.84*d,.55,.424],[.72*d,.43,.657],[0,.93,1.008],hood);
        quad([0,.981,1.015],[.755*d,.45,.667],[.75*d,.39,.67],[0,.897,1.024],silver);
      }
      quad([0,-.18,1.085],[.535*d,.078,.81],[.475*d,.309,.86],[0,.11,1.073],0x3e3158);
      quad([0,-.165,1.091],[.064*d,-.08,1.066],[.084*d,.172,1.055],[0,.266,1.095],silver);
      quad([.115*d,.357,1.003],[.357*d,.389,.908],[.526*d,.578,.802],[.214*d,.461,.977],0xe278ff);
      quad([.14*d,.381,1.018],[.336*d,.418,.929],[.409*d,.494,.889],[.29*d,.453,.948],0xffdbff);
    }
    // A silver seam and amethyst clasp on the back read in the chase camera.
    for(const d of [-1,1]){
      quad([0,.43,-1.012],[d*.54,.741,-.762],[d*.514,.795,-.747],[0,.52,-1.011],silver);
    }
    jewel(0,.52,-.977,.137,.234,.039,silver);
    jewel(0,.52,-1.01,.082,.152,.027,0xbc56ff);
    lathe(0,0,0,1.1,[[-.27,.45,deep],[-.157,.705,0x561688],[-.09,.741,0x8f3bc2],[-.052,.704,0x35154e]],12);
    if(covered)return;
    jewel(0,.913,1.034,.212,.323,.082,silver);
    jewel(0,.913,1.112,.124,.21,.065,0xae34ff);
    return;
  }
  if(job==="watar"){
    if(!covered)lathe(0,0,0,1.1,[[.59,.73,deep],[.64,.79,gold],[.7,.795,gold],[.91,.812,base],[1.11,.726,0xdb1842],[1.22,.61,base,.084],[1.33,.41,0xd4284e,.12],[1.39,0,base,.225]],14);
    if(!covered)for(const d of [-1,1]){
      for(let j=0;j<5;j++){
        const x=d*(.51+j*.073),y=.79-j*.04;
        lathe(x,y,.37,1.05,[[0,.08,gold],[.18,.132,0xfae3db,.163*d],[.35,.099,0xfff6ed,.274*d],[.84-j*.074,0,light,.39*d]],6);
      }
      for(let j=0;j<3;j++)lathe(.59*d,-.52+j*.19,-.12*j,1.55,[
        [0,0,base,.26*d],[.26,.162,0x641535,.072*d],[.56,.137,0x370e29,.22*d],[.86,.17,0x54142c],[1.12,.129,0x57112b]
      ],6);
      jewel(.704*d,.187,.469,.102,.22,.095,gold);
      jewel(.704*d,.163,.536,.067,.119,.075,0xef1c4e);
      for(let j=0;j<3;j++)jewel(d*(.232+.119*j),.744-.023*j,.851-.054*j,.115,.075,.046,gold);
    }
    // Gold headband at the nape, above two flowing wine-coloured locks.
    for(const d of [-1,1]){
      lathe(.23*d,-.59,-.632,1.03,[[0,0,base,.21*d],[.42,.194,0x701732,-.07*d],[.86,.25,0x4b152e,.023*d],[1.32,.188,0x641530]]);
      if(!covered)jewel(.22*d,.57,-.872,.246,.101,.051,gold);
    }
    if(covered)return;
    jewel(0,.562,-.931,.112,.178,.067,0xe62245);
    lathe(0,0,0,1.12,[[.82,.787,base],[.87,.831,0xe43256],[1.014,.785,base,.07],[1.12,.614,0x951330,.112]],16);
    jewel(0,.726,.911,.173,.267,.072,gold);
    jewel(0,.726,.968,.114,.182,.083,0xf41149);
    if(!glasses)jewel(0,.427,.904,.041,.068,.056,gold);
    return;
  }
  if(job==="falcon"){
    lathe(0,0,0,1.04,[[.54,.72,gold],[.61,.78,light],[.74,.79,0xfff3db],[.76,.72,0xb7986b],[.92,.76,light],[1.09,.63,0xfff8e4],[1.18,0,light]],12);
    for(const d of [-1,1])for(let i=0;i<3;i++)jewel(d*(.22+.114*i),.8+i*.087,.824-.047*i,.154,.086,.041,gold);
    sun(0,.75,.87,.225,8,deep);return;
  }
  if(job==="dragon"){
    // Swept three-corner sailor's hat, two folded peaks and a dragon medallion.
    lathe(0,0,0,1,[[.50,.72,deep],[.65,.74,base],[.69,.74,gold],[.90,.66,deep],[1.06,.46,deep],[1.07,0,deep]],12);
    for(const side of [-1,1]){
      quad([0,.56,.78],[side*.86,.56,.42],[side*1.12,1.02,.25],[0,.87,.88],deep);
      quad([0,.87,.88],[side*1.12,1.02,.25],[side*1.14,1.08,.25],[0,.93,.88],gold);
      jewel(side*.23,.94,.86,.073,.205,.043,gold);
    }
    sun(0,.82,.89,.305,6,tint);
    jewel(-.89,1.12,.08,.129,.36,.082,base);
    return;
  }
  if(job==="tayf"){
    lathe(0,0,0,1.1,[[.605,.72,deep],[.62,.74,base],[.92,.67,base],[1.26,.22,deep,-.155],[1.34,0,deep,-.32]]);
    lathe(0,.02,0,1.15,[[.55,.718,base],[.63,.74,tint]]);
    jewel(.55,.56,.53,.11,.13,.067,gold);
    for(const side of [-1,1])jewel(side*.626,.29,.125,.11,.37,.33,base);
    return;
  }
  if(job==="archer"||job==="gunner"){
    lathe(0,0,0,1,[[.51,.74,deep],[.58,.76,gold],[.66,.73,base],[1.05,.636,base],[1.24,0,base]],12);
    if(job==="gunner"){
      for(const d of [-1,1]){
        jewel(d*.27,.599,.759,.255,.191,.122,gold);
        jewel(d*.27,.607,.839,.186,.122,.092,tint);
      }
    }else{
      lathe(.51,.6,0,.42,[[0,.05,gold],[.41,.14,tint,.23],[.81,0,gold,.49]]);
    }
    return;
  }
  lathe(0,0,0,1,[[.48,.735,deep],[.54,.745,gold],[.72,.703,base],[1.015,.609,base],[1.23,0,base]],12);
  if(job==="wameed"){
    if(!glasses)lathe(0,0,0,1.025,[[.28,.753,deep],[.34,.777,deep],[.45,.784,tint],[.55,.756,deep]],12);
    for(const d of [-1,1])jewel(d*.68,.61,.1,.132,.319,.23,gold);
    if(!glasses)jewel(0,.40,.822,.24,.094,.055,0x40ffff);
    return;
  }
  if(job==="madar"){
    lathe(0,0,0,.94,[[.57,.982,deep],[.625,1.02,gold],[.96,.69,base],[1.16,.35,deep],[1.31,0,tint]],12);
  }else{
    const count=job==="mirror"?5:job==="roots"?11:7;
    for(let i=0;i<count;i++){
      const a=(i-(count-1)*.5)*.41;
      const h=job==="tide"?.17+.48*(1-Math.cos(a)):job==="roots"?.25+.16*(i%2):.46-.12*Math.abs(i-2);
      jewel(Math.sin(a)*.704,.64+h*.55,Math.cos(a)*.704,.134,h,.131,i%2?tint:base);
    }
  }
  sun(0,.603,.74,.201,n,tint);
}
function locks(job,long,look={}){
  const parts=forge(),{covered=false,glasses=false}=look;
  const {lathe,jewel,finish}=parts;
  if(customHat.has(job))headdress(job,parts,look);
  // Head-socket details join the existing hair mesh, even on low quality.
  const [cloth,gem]=guilds[job], {sun,quad}=parts;
  if(job==="shadow")return finish();
  if(job==="tayf"){
    lathe(0,0,0,1.14,[[-.15,.41,deep],[-.01,.65,cloth],[.208,.68,deep],[.24,.676,cloth]]);
    if(!covered)sun(0,.707,.831,.172,4,gem);
  }
  if(!covered&&(job==="roots"||job==="tide")){
    for(const d of [-1,1]){
      const branch=job==="roots"?0x995329:0x2288eb;
      lathe(.51*d,.66,0,1,[[0,.14,gold],[.21,.13,branch,.21*d],[.34,.108,branch,.39*d],[.61,0,job==="roots"?gold:light,.49*d]],6);
      jewel(.89*d,1.1,.04,.078,.156,.09,gem);
    }
    sun(0,.78,.815,.237,4,gem);
  }
  if(job==="wameed"){
    if(!covered&&!glasses)quad([-.51,.252,.76],[-.04,.266,.841],[-.04,.57,.844],[-.51,.628,.76],0x26dbff);
    if(!covered)sun(0,.763,.751,.209,4,gem);
  }
  if(!covered&&(job==="archer"||job==="madar"))sun(0,.627,job==="archer"?.78:1.025,.205,4,gem);
  if(job==="gunner"){
    for(let i=-2;i<=2;i++)jewel(i*.179,-.087,.619-.05*Math.abs(i),.16,.31-.067*Math.abs(i),.127,i%2?0xa44312:0xdc6422);
  }
  const [dark,glint]=({watar:[0x361427,0xa1284a],mirror:[0xc5a2ff,light],wameed:[0xa1c0ee,light],dragon:[0xa62014,0xff6841],tide:[0x195dc7,0x48dfff],madar:[0x5e1030,0xa72d56]})[job]??(long?[0x351929,0x9c4e3d]:[0x20172a,0x604056]);
  for(let i=-5;i<=5;i++){
    const a=i*.33,x=.54*Math.sin(a),z=-.54*Math.cos(a);
    const tip=(long?.49:.17)*Math.cos(a)+.05*(i%2);
    lathe(x,0,z,1.25,[
      [-tip,0,dark,x*.22],[.16,.115,dark,x*.1],[.48,.146,i%2?dark:glint],[.68,.094,dark]
    ],5);
  }
  for(const sign of [-1,1]){
    jewel(sign*.57,.27,.13,.045,.14,.055,gold);
    jewel(sign*.57,.13,.14,.05,.077,.05,guilds[job][1]);
  }
  if(long){
    lathe(0,0,-.71,1.25,[[-.64,0,dark,.18],[-.15,.135,dark,.08],[.18,.18,glint],[.32,.14,dark],[.4,.15,gold],[.5,0,dark]],7);
  }
  return finish();
}

function armor(job){
  const {lathe,jewel,sun,quad,finish}=forge();
  const [enamel,stone,points]=guilds[job];
  const boss=job==="boss";
  const silk=job==="watar"||job==="tayf";
  const scarf={watar:0xb01238,shadow:0x65269b}[job];
  if(scarf){
    const edge=job==="shadow"?0xb8a6e3:gold;
    lathe(0,0,0,.9,[[-.018,.307,scarf],[.091,.376,scarf],[.12,.392,edge],[.216,.334,scarf],[.25,.24,scarf]],12);
    for(const d of [-1,1]){
      quad([0,-.184,.335],[.319*d,.065,.266],[.341*d,.157,.272],[0,.038,.367],scarf);
      quad([0,-.185,.338],[.319*d,.065,.27],[.307*d,.081,.277],[0,-.143,.343],edge);
      if(job==="shadow"){
        lathe(.37*d,0,0,1.26,[[0,.244,deep],[.04,.248,edge],[.17,.206,enamel,.038*d],[.22,.145,edge,.096*d],[.42,0,deep,.16*d]],6);
      }
    }
  }
  // Both sides use the same chest anchor. No extra joints or animation tracks.
  for(const sign of [-1,1]){
    const x=sign*(boss? .343:.314);
    for(const face of [-1,1]){
      for(let j=0;j<3;j++)jewel(x+sign*(j-1)*.063,.076,face*(boss?.245:silk?.14:.192),.022,.038,.016,j===1?stone:gold);
    }
    const w=boss? .235:silk? .134:.182;
    lathe(x,.12,0,1.08,[
      [-.102,0,deep],[-.067,w,deep],[-.04,w,gold],[.02,w*.91,enamel],
      [.09,w*.76,boss?steel:enamel],[.105,w*.75,gold],[.145,0,enamel]
    ],boss?6:8);
    for(const side of [-1,1])
      jewel(x,.14,side*w*1.02,.046,.072,.032,stone);
    if(boss){
      for(let j=0;j<2;j++){
        lathe(x+sign*(.054+j*.08),.202,-.06+j*.084,1,[
          [0,.078,steel],[.043,.065,gold,sign*.023],
          [.2-j*.05,0,stone,sign*(.09+j*.07)]
        ],5);
      }
    }
    if(job==="watar"||job==="roots"||job==="madar"||job==="wameed"){
      for(let j=0;j<3;j++){
        const base=x+sign*j*.046;
        lathe(base,.174-j*.024,-.066,1.58,[
          [0,.052,deep],[.071,.056,j===1?stone:gold,sign*.047],
          [.25-j*.011,0,j===1?stone:light,sign*.158]
        ],4);
      }
    }
    if(job==="mirror"||job==="tide"||boss){
      const end=sign*(boss? .55:.32);
      quad([sign*.09,.17,-.13],[sign*.21,.16,-.17],[end,-.44,-.45],[end-sign*.1,-.42,-.46],enamel);
      quad([end,-.44,-.45],[end-sign*.1,-.42,-.46],[end-sign*.12,-.454,-.46],[end,-.48,-.45],gold);
      jewel(end-sign*.05,-.535,-.453,.033,.086,.023,stone);
    }
    if(scarf){
      for(let i=0;i<3;i++){
        const y=.02-i*.114;
        const tint=job==="shadow"?(i%2?steel:deep):i%2?0xba1746:0x6f0a35;
        quad([0,y,.316],[sign*.307,y+.06,.211],[sign*.28,y-.035,.212],[0,y-.098,.312],tint);
        quad([0,y-.098,.312],[sign*.28,y-.035,.212],[sign*.28,y-.05,.212],[0,y-.114,.317],gold);
      }
    }
    // Enamel collar folded toward the brooch.
    quad([0,-.135,.262],[sign*.301,.079,.127],[sign*.246,.164,.109],[0,.003,.252],enamel);
    quad([0,-.15,.263],[sign*.301,.064,.131],[sign*.301,.079,.127],[0,-.135,.262],gold);
  }
  sun(0,-.045,scarf?.369:.272,boss? .188:.131,points,stone);
  if(boss){
    sun(0,.004,-.28,.204,points,gold);
    jewel(0,-.216,.276,.045,.108,.032,stone);
  }
  return finish();
}

function embroidery(job){
  const {quad,sun,jewel,finish}=forge();
  const [enamel,stone,points]=guilds[job];
  // Sample the authored pleats from tools/regalia.py in mantle coordinates.
  const stitch=(k,t)=>[k*(.04+.03*t),-t*(.88-Math.abs(k)*.036),-t*(.23+.052*((k+5)%2))-.008];
  for(let k=-5;k<5;k++){
    quad(stitch(k,.76),stitch(k+1,.76),stitch(k+1,.85),stitch(k,.85),enamel);
    quad(stitch(k,.145),stitch(k+1,.145),stitch(k+1,.185),stitch(k,.185),gold);
  }
  for(const side of [-1,1]){
    const x=side*.279;
    jewel(x,-.719,-.28,.032,.067,.023,gold);
    jewel(x,-.799,-.283,.022,.047,.017,stone);
  }
  // Tilt the seal along the pleat slope, just outside its deepest fold.
  sun(0,-.39,-.162,.169,points,stone);
  const geometry=finish();
  const pos=geometry.attributes.position;
  const sealVertices=(points*3+8)*3;
  for(let i=pos.count-sealVertices;i<pos.count;i++){
    pos.setZ(i,-.165-(pos.getZ(i)+.162)+.32*(pos.getY(i)+.39));
  }
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

// Embellishments share the moving grip's original local axes. Neither the
// equipped weapon nor its attack clocks or gameplay dimensions are replaced.
function fittings(id){
  const {lathe,jewel,sun,quad,finish}=forge();
  const [enamel,stone]=guilds[weapons[id]];
  function collar(y,r){
    lathe(0,y,0,1,[
      [-.072,.064,steel],[-.047,r,gold],[.037,r,enamel],[.07,.065,light]
    ]);
  }
  if(id==="sword"||id==="katana"){
    collar(-.197,.094);
    jewel(0,-.288,0,.074,.115,.074,stone);
    if(id==="sword"){
      jewel(0,.328,0,.164,.191,.12,gold);
      for(const side of [-1,1]){
        jewel(0,.333,side*.119,.071,.103,.047,stone);
        lathe(side*.274,.262,0,1,[
          [0,.087,steel],[.07,.081,gold,side*.045],[.26,0,light,side*.14]
        ],5);
      }
    }else{
      for(let j=0;j<5;j++)
        jewel(.012*j*j,.5+j*.32,0,.036,.097,.041,gold);
    }
  }
  if(id==="spear"||id==="axe"){
    const y=id==="spear"?1.921:.923;
    collar(y,.127);
    collar(id==="spear"?-.687:-.479,.095);
    if(id==="spear"){
      for(const side of [-1,1]){
        lathe(side*.161,2.016,0,.86,[
          [0,.062,enamel],[.094,.07,gold,side*.052],[.264,0,light,side*.02]
        ],5);
        quad([0,1.93,0],[side*.057,1.93,0],[side*.25,1.377,-.091],[side*.137,1.49,-.078],enamel);
        jewel(side*.198,1.432,-.095,.033,.112,.026,stone);
      }
    }else{
      for(const side of [-1,1]){
        jewel(0,1.26,side*.209,.136,.23,.057,stone);
        for(let j=0;j<3;j++){
          jewel(side*(.332+.103*j),1.244+.031*j,0,.046,.113+.053*j,.032,gold);
        }
      }
    }
  }
  if(id==="staff"){
    collar(1.654,.154);
    for(let j=0;j<8;j++){
      const a=j*tau/8;
      jewel(Math.sin(a)*.46,2.15+Math.cos(a)*.46,0,.073,.135,.052,j%2?gold:stone);
    }
  }
  if(id==="star"){
    sun(0,.14,.116,.152,4,stone);
    for(const side of [-1,1])jewel(side*.35,.144,0,.123,.035,.036,gold);
  }
  return finish();
}

function mount(parent,name,key,build,accent,forged=false){
  if(!parent)return;
  const previous=parent.children.find(child=>child.name===name);
  if(previous){
    previous.material.dispose();
    previous.removeFromParent();
  }
  if(!shapes.has(key))shapes.set(key,build());
  const material=lit(new Standard({
    vertexColors:true, side:DoubleSide, emissive:accent, emissiveIntensity:.08
  }),name==="guild-locks"?"leather":name==="guild-thread"?"cloth":"metal");
  material.userData[forged?"forged":"owned"]=true;
  const decoration=new Mesh(shapes.get(key),material);
  decoration.name=name;
  parent.add(decoration);
}

// The party server poses heroes but never draws them, so theirs carry an empty shape instead of painted parts.
const drawn=()=>!!globalThis.document;
const unseen=()=>{const g=new Geometry();g.setAttribute("position",new Attribute(new Float32Array(0),3));return g};
export function equipInsignia(unit,job){
  if(!Object.hasOwn(guilds,job))return;
  const long=unit.heroId==="noura",own=hasIdentity(job),painted=own&&drawn(),blank=own&&!painted&&"unseen-"+job+long;
  mount(unit.rig.getObjectByName("chest"),"guild-collar",blank||(own?shapeFor(job,"chest",{long}).key:"collar-"+job),()=>blank?unseen():armor(job),unit.accent);
  if(job!=="boss"){
    const crest=unit.rig.getObjectByName("crest");
    if(crest)crest.visible=!own&&!customHat.has(job);
    mount(unit.rig.getObjectByName("head"),"guild-locks",blank||(own?shapeFor(job,"head",{long}).key:"locks-"+job+long),()=>blank?unseen():locks(job,long),unit.accent);
    if(painted)dressIdentity(unit);   // its contour waits for the first pose, when hat and armour are on too
  }
  if(unit.cape)mount(unit.cape,"guild-thread","thread-"+job,()=>embroidery(job),unit.accent);
}

// Re-cut the hair around a wardrobe hat or glasses, so the head never wears two hats at once.
export function fitHeadgear(unit,look){
  const head=unit.rig.getObjectByName("head"),hair=head?.getObjectByName("guild-locks"),job=unit.job;
  if(!hair||!Object.hasOwn(guilds,job))return;
  const long=unit.heroId==="noura",covered=!!look.covered,glasses=!!look.glasses,own=hasIdentity(job);
  if(unit.identity){
    Object.assign(unit.identity.look,{covered,glasses});unit.identity.stale=true;
    if(unit.identity.contour)settle(unit);   // a hero already on show follows at once, a new one waits for the pose
  }else if(!own){
    const key="locks-"+job+long+(covered?"-hat":"")+(glasses?"-lens":"");
    if(!shapes.has(key))shapes.set(key,locks(job,long,{covered,glasses}));
    hair.geometry=shapes.get(key);
  }
  const crest=head.getObjectByName("crest");
  if(crest)crest.visible=!covered&&!own&&!customHat.has(job);
}
// Silhouettes in head socket coordinates, shared across spawns of the same kind.
export function enemyMark(unit,kind){
  const head=unit.rig.getObjectByName("head");
  if(!head)return;
  const crowns=["pauldrons","runes","wind","halo","ice","crescent","sun","wings"];
  const id=crowns.indexOf(kind);
  mount(head,"war-mask","mark-"+kind,()=>{
    const {lathe,jewel,sun,finish}=forge();
    if(id<0){
      if(kind==="caster"){
        lathe(0,0,0,1,[[.67,.71,steel],[.75,.7,gold],[1.05,.39,deep],[1.5,0,steel,.22]]);
        jewel(0,.85,.7,.1,.18,.08,0x85ffef);
      }else if(kind==="brute"){
        lathe(0,0,0,1,[[.59,.73,steel],[.7,.72,gold],[1.05,.45,steel],[1.18,0,deep]]);
        for(const d of [-1,1])jewel(d*.61,.49,.31,.16,.38,.25,steel);
      }else{
        lathe(0,0,0,1,[[.57,.68,deep],[.69,.69,0xa43033],[.74,.66,gold]]);
      }
    }else{
      const tint=[0xff7643,0xae8bff,0x45ffcd,0xffe293,0x77eaff,0xb4aaff,0xffab35,0xff4c89][id];
      for(const d of [-1,1]){
        const span=[.64,.38,.91,.44,.34,.57,.72,1][id];
        lathe(.55*d,0,0,1,[[.51,.21,steel],[.8,.24,gold,d*.19],
          [1.08,.15,tint,d*span],[1.23+.16*(id%4),0,light,d*(id%2?span*.46:span*1.28)]],6);
      }
      sun(0,.85,.78,.32,4+id,tint);
    }
    return finish();
  },unit.accent);
}
export function trimWeapon(shape,style){
  if(shape.name===style && Object.hasOwn(weapons,style)){
    mount(shape,"guild-inlay","hilt-"+style,()=>fittings(style),guilds[weapons[style]][1],true);
  }
  return shape;
}

// ---------------------------------------------------------------------------- hero identities
// A hero listed in IDENTITY gets a painted face, its own hair, headwear, chest pieces and one dark contour. All of
// it is data: a list of parts for the head bone, one for the chest bone, and a description of the painted face.
//
// A part is {kind, ...measures}; the kinds live in `craft` below. Lengths are in units of the bone it sits on.
//   pair   the part is made twice, the second time mirrored in x
//   skip   words for the situations in which it is left out, `only` for the ones it is kept for:
//          covered  a wardrobe hat takes the place of the headwear
//          glasses  eyewear is worn
//          plated   a forged breastplate is worn; its emblem and pauldrons need the room
//          padded   the costume brings its own shoulder pieces
//          dressed  any costume is worn
//          helmed   a forged helm is worn: its ring and emblem take the brow; `domed` when it also closes over the top
//   loose  hair that gathers in under a costume, down to this share of its width, to leave the pieces their room
//   tuck   this shell draws in a little under a forged helm; aside moves a part out of the helm's way
//   flat   cut stones and metal that keep hard facets, listed after the soft parts
//   bare   flat, and without a contour line; these come last
// Colours: dye tints the body cloth, outline the contour. view is the portrait: the height it looks at and its
// distance, both in head units. seat moves a forged breastplate down and forward, out from under a mask or beard. A hero without a view keeps the usual studio picture.
const silver=0xcfcbe6, silverDim=0x8f86bd, steelLit=0xd5daea, steelMid=0xa9b1ca, goldDeep=0xc47a1c, goldLit=0xffd877;
const mix=(a,b,t)=>a+(b-a)*t;
// A face frame shared by every fringe: [root x, tip x, tip height, width, layer].
const fringe=[
  [-.4,-.47,.47,.1,0],[-.24,-.33,.53,.105,0],[-.07,-.13,.52,.1,0],[.1,.05,.55,.1,0],[.26,.31,.52,.105,0],[.41,.47,.46,.1,0],
  [-.31,-.24,.58,.08,1],[-.13,0,.475,.085,1],[.05,.16,.57,.08,1],[.2,.4,.55,.085,1]
];
// The back of the head while a wardrobe hat hides the usual headwear.
const nape=([dark,lit])=>[[.5,-.06,.13],[.34,-.14,.15],[.12,-.18,.15]].map(([x,y,w])=>
  ({kind:"strand",only:"covered",pair:true,from:[x*.9,.6,-.3],bend:[x*1.12,.2,-.62+x*.4],to:[x*1.05,y,-.6+x*.45],sink:.2,w,t:.07,tint:x===.34?lit:dark,tip:lit}));
// A round helmet in two shells: a neck and cheek piece that is open in front, and the bowl above the brow.
// Rows are [height, radius, shift back, opening, colour].
const guard=(tint,low,open=1.3)=>[[-.02,.6,-.03,open,low],[.03,.62,-.02,open,low],[.16,.655,-.01,open,tint],[.4,.695,0,open,tint],[.63,.705,0,open,tint]];
const bowl=tint=>[[.6,.713,0,0,tint],[.77,.7,0,0,tint],[.92,.615,0,0,tint],[1.05,.46,0,0,tint],[1.13,.25,0,0,tint],[1.16,0,0,0,tint]];
const shine=[[-.75,.2,.75],[-.42,.1,.4],[1.05,.16,.4],[2.4,.2,.35]];
// A scarf of closed rings, [x, height, z, radius, half thickness, colour].
const wrap=(wide,close,shade)=>[{kind:"rings",skip:"plated",turns:wide,shade},{kind:"rings",only:"plated",turns:close,shade}];

// The mage's brim, short enough to leave the face in the light.
const brim=drop=>[[.72,.55,0,0,0x17307c],[.7,.8,-.03,0,0x17307c],[.69,.94,-.04,0,0x1c3f9c],[.715,.97,-.04,0,0x9fd8ff],[.74,.94,-.04,0,0x58a6f6],[.77,.78,-.03,0,0x2a62d4],[.8,.65,-.02,0,0x2a62d4]].map(([y,...rest])=>[y-drop,...rest]);
const crown=[[.94,.545,-.03,0,0x2353c0],[1.08,.4,-.05,0,0x2a62d4],[1.23,.275,-.09,0,0x3a7ce8,-.02],[1.37,.185,-.13,0,0x2a62d4,-.08],[1.47,.125,-.17,0,0x3a7ce8,-.17],[1.49,.08,-.2,0,0x58a6f6,-.29],[1.42,0,-.23,0,0x9fd8ff,-.42]];

const IDENTITY={
  ninja:{
    headRatio:1.28,seat:[-.1,.04],dye:"#8874b4",outline:0x0d0719,
    face:{
      skin:["#a8705f","#eeb596","#d99a80"],temple:"#2a1840",
      eye:{shape:"sharp",socket:"#8a4a55",white:"#fbf8ff",iris:["#3d0f8a","#a050ff","#e6c4ff"],ring:"#2a0a5c",pupil:"#1a0638",glow:"#c696ff",shade:"#1c0d3a66",lash:"#130a26",lid:"#3a1c3f"},
      brow:{shape:"angled",tint:"#1b1230"},
      mask:{style:"cloth",tints:["#7d42bd","#55278f","#28124c"],fold:"#2b134f55",crease:"#2f155a99",lit:"#a56be255",line:"#1e0d3a"}
    },
    head:[
      {kind:"cap",tints:[0x1b1430,0x241a3f]},
      // The hem climbs towards the back, so the star and the scarf tails stay in view.
      {kind:"shell",skip:"covered",tuck:true,lining:0x120c22,edge:0x281e42,fold:.018,hem:.75,rim:[silver,silverDim],rows:[
        [-.2,.47,-.05,1.08,0x371d64],[-.06,.6,-.03,1.05,0x281e42],[.14,.675,-.01,1.02,0x371d64],[.36,.7,0,1,0x371d64],
        [.55,.7,.01,.9,0x371d64],[.7,.685,.03,.68,0x371d64],[.79,.66,.042,.46,0x371d64],[.86,.63,.045,.24,0x371d64],[.92,.6,.04,0,0x371d64],
        [1.05,.475,0,0,0x371d64],[1.17,.3,-.09,0,0x371d64],[1.28,.13,-.2,0,0x371d64],[1.36,0,-.32,0,0x371d64]]},
      {kind:"star",skip:"covered",at:[0,.5,-.725],r:.24,thick:.035},
      {kind:"fringe",locks:fringe,tints:[0x1b1430,0x3a2a63,0x4b2a86]},
      {kind:"strand",pair:true,from:[.44,.68,.3],bend:[.6,.3,.38],to:[.47,-.08,.42],sink:.16,w:.085,t:.045,tint:0x1b1430,tip:0x3a2a63},
      {kind:"strand",pair:true,from:[.47,.6,.2],bend:[.63,.24,.26],to:[.58,.04,.32],sink:.16,w:.075,t:.04,tint:0x3a2a63,tip:0x4b2a86},
      ...nape([0x1b1430,0x3a2a63]),
      {kind:"gem",skip:"covered helmed",at:[0,.885,.658],tints:[silver,0xc696ff,0xf3e6ff]}
    ],
    chest:[
      ...wrap([[0,.1,.01,.42,.085,0x47197a],[.012,.185,.02,.41,.08,0x6d2aa8],[-.01,.265,.01,.375,.07,0x8f45d0]],
        [[0,.215,-.01,.33,.05,0x47197a],[-.01,.275,-.01,.335,.055,0x8f45d0]],0x47197a),
      {kind:"strand",skip:"plated",from:[-.3,.17,.27],bend:[-.08,.03,.5],to:[.13,-.24,.375],w:.13,t:.05,tint:0x6d2aa8,tip:0x8f45d0,out:[0,.25,1]},
      {kind:"strand",skip:"plated",from:[.31,.19,.26],bend:[.12,.06,.5],to:[-.1,-.17,.4],w:.11,t:.05,tint:0x8f45d0,tip:0x6d2aa8,out:[0,.25,1]},
      // Twin tails stream off the back of the knot.
      {kind:"jewel",at:[0,.17,-.42],size:[.12,.11,.09],tint:0x8f45d0},
      {kind:"strand",from:[-.03,.2,-.4],bend:[-.34,.26,-.78],to:[-.62,-.3,-1.2],w:.17,t:.035,tint:0x8f45d0,tip:0xc696ff,out:[-.35,1,-.25],steps:9},
      {kind:"strand",from:[.03,.2,-.4],bend:[.34,.26,-.78],to:[.78,-.08,-1.2],w:.17,t:.035,tint:0x6d2aa8,tip:0xc696ff,out:[.35,1,-.25],steps:9},
      {kind:"strand",from:[-.03,.16,-.4],bend:[-.26,.02,-.7],to:[-.42,-.42,-.98],w:.13,t:.03,tint:0x47197a,tip:0x6d2aa8,out:[-.35,1,-.25],steps:7},
      {kind:"strand",from:[.03,.16,-.4],bend:[.26,.02,-.7],to:[.48,-.42,-.98],w:.13,t:.03,tint:0x47197a,tip:0x6d2aa8,out:[.35,1,-.25],steps:7},
      // Light shoulder plates, clear of the arms' swing.
      {kind:"lathe",skip:"plated",pair:true,at:[.35,.075,0],depth:1.12,count:9,rows:[[-.08,0,0x281e42],[-.06,.155,0x281e42],[-.03,.17,silver],[0,.158,0x371d64],[.075,.105,0x4b2a86],[.105,0,0x4b2a86]]},
      // Sash, knot and its two short ends.
      {kind:"lathe",at:[0,-.4,.005],depth:.92,count:18,rows:[[-.075,.39,0x371d64],[-.07,.43,0x371d64],[-.045,.448,silver],[-.025,.445,0x6d2aa8],[.05,.445,0x6d2aa8],[.07,.432,silver],[.08,.39,0x371d64],[-.075,.39,0x371d64]]},
      {kind:"jewel",at:[.17,-.4,.41],size:[.085,.085,.06],tint:0x8f45d0},
      {kind:"strand",from:[.17,-.4,.42],bend:[.21,-.55,.5],to:[.13,-.78,.44],w:.06,t:.022,tint:0x6d2aa8,tip:0xc696ff,out:[0,.1,1]},
      {kind:"strand",from:[.18,-.4,.42],bend:[.3,-.52,.46],to:[.31,-.7,.42],w:.055,t:.022,tint:0x8f45d0,tip:0xc696ff,out:[.2,.1,1]},
      // The guild star: a clasp on the chest and the large one carried on the back.
      {kind:"star",skip:"plated",at:[.02,-.12,.45],r:.145,thick:.035,turn:.2},
      {kind:"star",at:[0,-.21,-.45],r:.36,thick:.05,turn:.42}
    ]
  },

  warrior:{
    headRatio:1.28,seat:[-.08,.03],dye:"#eef0fa",glow:.015,outline:0x1a0d10,view:[.5,3.35],
    face:{
      jaw:.56,skin:["#a8653f","#f0b184","#dc9468"],temple:"#5a2a18",
      eye:{shape:"keen",socket:"#8f4a30",white:"#fffaf2",iris:["#4a1f0a","#a4561c","#f0a850"],ring:"#3a1606",pupil:"#1c0a04",glow:"#ffc978",shade:"#3a160a55",lash:"#24100a",lid:"#6b3420"},
      brow:{shape:"straight",tint:"#3a1c10"},nose:"#b9704a",mouth:{shape:"smirk",tint:"#5a2416"},line:"#4a2010"
    },
    head:[
      {kind:"cap",slim:true,tints:[0x3b2015,0x4a2a1a]},
      {kind:"shell",skip:"covered",lining:0x2a2430,edge:goldDeep,shine,rim:[goldLit,gold],rows:guard(steelMid,gold)},
      {kind:"shell",skip:"covered",tuck:true,shine,rows:bowl(steelMid)},
      // Raised visor: gold borders, a point between the brows and dark breathing slits.
      {kind:"panel",skip:"covered helmed",r:.755,thick:.05,tint:steelMid,shine,edge:gold,cols:[[-1.25,.58,.77],[-.85,.595,.8],[-.4,.625,.85],[0,.53,.98],[.4,.625,.85],[.85,.595,.8],[1.25,.58,.77]]},
      {kind:"jewel",skip:"covered helmed",at:[0,.72,.79],size:[.085,.15,.05],tint:goldLit},
      {kind:"panel",skip:"covered",pair:true,r:.665,rLow:.61,thick:.05,tint:steelMid,shine,edge:gold,cols:[[.84,-.1,.6],[1.12,-.03,.6],[1.44,.14,.6]]},
      {kind:"jewel",skip:"covered helmed",pair:true,at:[.745,.69,.06],size:[.06,.3,.13],tint:gold},
      {kind:"tube",skip:"covered domed",points:[[0,.95,.66],[0,1.17,.42],[0,1.25,.05],[0,1.17,-.4],[0,.85,-.72]],steps:10,radii:[.045,.07,.07,.07,.04],tint:gold,sides:6},
      // The flame plume: a trim crest along the ridge, then a short tail down the back over one shoulder.
      ...[[[0,1.14,.4],[.05,1.34,.48],[.2,1.33,.4],.085,0xff8a24],[[0,1.17,.28],[.1,1.48,.33],[.34,1.32,.2],.11,0xf06a14],[[0,1.19,.12],[.15,1.58,.08],[.44,1.27,-.06],.12,0xe2520c],
        [[0,1.19,-.06],[.17,1.58,-.2],[.46,1.15,-.34],.125,0xf06a14],[[0,1.17,-.2],[.08,1.6,-.4],[.26,1.2,-.7],.125,0xff8a24]].map(([from,bend,to,w,tint])=>
        ({kind:"strand",skip:"covered domed",pair:true,from,bend,to,w,t:.05,tint,tip:0xff9c30,out:[.2,.3,1],steps:8})),
      ...[[[0,1.17,.34],[0,1.45,.42],[0,1.46,.12],.1,0xff9c30],[[0,1.2,.1],[0,1.6,.02],[0,1.42,-.4],.11,0xf06a14],[[0,1.14,-.25],[.03,1.52,-.92],[.06,.62,-.9],.17,0xe2520c],[[0,1.15,-.2],[.44,1.56,-.76],[.46,.68,-.78],.145,0xff8a24],
        [[0,1.15,-.25],[-.36,1.5,-.82],[-.26,.74,-.86],.145,0xf06a14],[[.05,1.15,-.12],[.72,1.5,-.46],[.7,.74,-.5],.12,0xf06a14]].map(([from,bend,to,w,tint])=>
        ({kind:"strand",skip:"covered domed",loose:.86,from,bend,to,w,t:.055,tint,tip:0xff9c30,steps:9})),
      {kind:"fringe",locks:fringe,tints:[0x3b2015,0x5e3620,0x7a4a2c]},
      {kind:"strand",pair:true,from:[.43,.66,.3],bend:[.55,.4,.36],to:[.46,.16,.38],sink:.12,w:.06,t:.035,tint:0x3b2015,tip:0x5e3620},
      ...nape([0x3b2015,0x5e3620]),
      ...[.33,.58,.83].map((a,i)=>({kind:"panel",skip:"covered helmed",bare:true,pair:true,r:.762,thick:.02,tint:0x231d2c,cols:[[a-.035,.67-i*.008,.79-i*.018],[a+.035,.67-i*.008,.79-i*.018]]}))
    ],
    chest:[
      ...wrap([[0,.09,.01,.42,.085,0xb8430c],[.012,.175,.02,.41,.08,0xe8641a],[-.01,.255,.01,.375,.07,0xff8a2e]],
        [[0,.215,-.01,.33,.05,0xb8430c],[-.01,.275,-.01,.335,.055,0xff8a2e]],0xa0380a),
      {kind:"strand",skip:"plated",from:[-.3,.17,.27],bend:[-.04,.03,.52],to:[.24,-.26,.36],w:.14,t:.05,tint:0xe8641a,tip:0xff8a2e,out:[0,.25,1]},
      {kind:"strand",skip:"plated",from:[.31,.19,.26],bend:[.16,.02,.5],to:[-.04,-.14,.42],w:.12,t:.05,tint:0xff8a2e,tip:0xe8641a,out:[0,.25,1]},
      // Knight's pauldrons, steel over steel with gold lips.
      ...[[.37,.03,1],[.35,.12,.8]].map(([x,y,k])=>({kind:"lathe",skip:"plated padded",pair:true,at:[x,y,0],depth:1.12,count:12,
        rows:[[-.09,0,steel],[-.08,.2*k,steel],[-.055,.225*k,gold],[-.025,.22*k,goldLit],[-.01,.205*k,steelMid],[.06,.16*k,steelLit],[.11,.08*k,steelLit],[.125,0,steelLit]]})),
      // The gold star that pins the scarf.
      {kind:"star",flat:true,skip:"plated",at:[-.24,-.05,.43],r:.2,thick:.075,turn:0,tints:[goldLit,goldDeep],core:light,waist:.42},
      {kind:"star",flat:true,skip:"plated",at:[0,-.12,-.4],r:.2,thick:.05,turn:0,tints:[goldLit,goldDeep],core:light,waist:.42}
    ]
  },

  samurai:{
    headRatio:1.28,seat:[-.12,.05],dye:"#d0545a",glow:.015,outline:0x14060c,view:[.6,3.4],
    face:{
      skin:["#8a4a3a","#eab08e","#c98466"],temple:"#2a0a14",
      eye:{shape:"sharp",socket:"#5c1420",white:"#fff6ee",iris:["#5a0808","#d42a1c","#ff9a62"],ring:"#3c0408",pupil:"#1c0204",glow:"#ffb27a",shade:"#38040a66",lash:"#16060c",lid:"#4a1018"},
      brow:{shape:"angled",tint:"#17101c"},
      mask:{style:"oni",tints:["#d83a34","#a81a22","#5c0a14"],line:"#3a0510",lit:"#ff8a70",dark:"#5a0812",teeth:"#f2e6cf",fang:"#ffc94a"}
    },
    head:[
      {kind:"cap",tints:[0x17131f,0x241d30]},
      {kind:"shell",skip:"covered",tuck:true,shine,rows:bowl(0xb81c26)},
      // Lames of the neck guard, each with a gold lip.
      {kind:"shell",skip:"covered",lining:0x2a0710,edge:goldDeep,rim:null,rows:[[.1,.79,-.03,1.55,gold],[.13,.8,-.03,1.55,gold],[.27,.74,-.02,1.5,0x9c1520],[.28,.79,-.02,1.5,gold],[.31,.795,-.02,1.5,gold],[.46,.72,-.01,1.45,0xb81c26],[.63,.7,0,1.45,0xb81c26]]},
      // Ridges over the bowl and the knob on top.
      ...[.55,1.25,2,2.75].map(a=>({kind:"tube",skip:"covered helmed",pair:true,points:[[.722,.68],[.67,.88],[.48,1.05],[.12,1.16]].map(([r,y])=>[r*Math.sin(a),y,r*1.03*Math.cos(a)]),steps:6,radii:[.018,.018],tint:goldDeep,sides:4})),
      {kind:"lathe",skip:"covered domed",at:[0,1.13,0],depth:1,count:8,rows:[[0,.12,gold],[.05,.13,goldLit],[.08,.07,gold],[.13,.08,goldLit],[.19,0,goldLit]]},
      {kind:"panel",skip:"covered helmed",r:.735,rLow:.86,thick:.045,tint:0xa81822,shine,edge:gold,cols:[[-1.3,.61,.74],[-.85,.6,.76],[-.4,.595,.79],[0,.56,.83],[.4,.595,.79],[.85,.6,.76],[1.3,.61,.74]]},
      // Turned-back side plates.
      {kind:"panel",skip:"covered helmed",pair:true,r:.86,rLow:.8,thick:.05,tint:0xc4232c,shine,edge:gold,cols:[[1.12,.57,.88],[1.32,.53,.9],[1.55,.51,.88]]},
      {kind:"panel",skip:"covered helmed",pair:true,r:.872,rLow:.86,thick:.03,tint:gold,cols:[[1.16,.76,.79],[1.52,.75,.78]]},
      // The great crescent.
      {kind:"tube",skip:"covered",aside:[0,.11,.05],points:Array.from({length:13},(_,i)=>{const a=(i-6)/6*2.2;return [.72*Math.sin(a),.83+.46*(1-Math.cos(a)),.82-.06*Math.abs(Math.sin(a))]}),steps:18,radii:[0,.055,.085,.1,.1,.1,.085,.055,0],flat:.38,tint:gold,stripe:goldLit,sides:6,out:[0,0,1]},
      {kind:"fringe",locks:fringe,tints:[0x17131f,0x2c2440,0x453a60]},
      {kind:"strand",pair:true,from:[.45,.62,.24],bend:[.66,.34,.34],to:[.72,.02,.3],sink:.1,w:.09,t:.045,tint:0x17131f,tip:0x453a60},
      {kind:"strand",pair:true,from:[.47,.5,.16],bend:[.68,.16,.2],to:[.6,-.14,.24],sink:.12,w:.1,t:.05,tint:0x2c2440,tip:0x453a60},
      {kind:"strand",pair:true,from:[.46,.5,.05],bend:[.78,.3,.02],to:[.86,.0,.0],sink:.06,w:.09,t:.05,tint:0x17131f,tip:0x453a60},
      ...nape([0x17131f,0x2c2440]),
      // Gold fangs stand off the mask. The red cord runs down the jaw to its bow.
      {kind:"tube",pair:true,points:[[.1,.045,.5],[.165,.06,.545],[.185,.2,.52]],steps:5,radii:[.03,.032,0],tint:gold,stripe:goldLit,sides:5},
      {kind:"tube",pair:true,points:[[.53,.5,.16],[.525,.2,.24],[.4,-.05,.36],[.03,-.13,.47]],steps:9,radii:[.032,.032],tint:0xd8323a,stripe:0x9c1520,sides:5},
      {kind:"star",flat:true,skip:"covered helmed",at:[0,.86,.86],r:.18,thick:.05,points:10,waist:.78,tints:[goldLit,gold],core:goldLit}
    ],
    chest:[
      // Laced shoulder guards: three red boards hung from the collar.
      ...[0,1,2].map(i=>({kind:"lathe",skip:"plated padded",pair:true,at:[.35+i*.045,.13-i*.1,0],depth:1.25,count:8,
        rows:[[-.07,0,goldDeep],[-.065,.185,gold],[-.035,.19,goldLit],[-.03,.178,i%2?0x9c1520:0xc4232c],[.05,.15,i%2?0xb81c26:0xd8323a],[.07,0,0x9c1520]]})),
      {kind:"rings",turns:[[0,.2,-.01,.33,.06,0x5c0a14],[0,.27,-.01,.31,.045,0xb81c26]],shade:0x3a0510},
      // Red cord bow with two tasselled ends.
      ...[[[0,.03,.42],[.36,.24,.52],[.3,-.08,.46],[.02,.01,.43]],[[.02,0,.42],[.1,-.16,.5],[.14,-.34,.43]]].map((points,i)=>
        ({kind:"tube",skip:"plated",pair:true,points,steps:i?6:10,radii:i?[.03,.03,.045]:[.032,.036,.032],tint:0xe03a40,stripe:0x9c1520,sides:6})),
      {kind:"jewel",skip:"plated",at:[0,.01,.45],size:[.075,.075,.065],tint:0xe03a40},
      {kind:"lathe",at:[0,-.4,.005],depth:.92,count:18,rows:[[-.075,.39,0x3a0510],[-.07,.43,0x5c0a14],[-.045,.448,gold],[-.025,.445,0x2c2440],[.05,.445,0x2c2440],[.07,.432,gold],[.08,.39,0x5c0a14],[-.075,.39,0x5c0a14]]},
      {kind:"star",flat:true,at:[0,-.14,-.36],r:.22,thick:.05,points:10,waist:.78,tints:[goldLit,gold],core:0xd8323a}
    ]
  },

  mage:{
    headRatio:1.28,seat:[-.06,.02],dye:"#f2f4ff",glow:.015,outline:0x0b1030,view:[.47,3.25],
    face:{
      jaw:.5,skin:["#d9a79c","#ffe0d0","#f6c4b4"],temple:"#8a86c8",
      eye:{shape:"soft",socket:"#d08a90",white:"#ffffff",iris:["#0a4a9c","#22a6f2","#a8f4ff"],ring:"#08306e",pupil:"#062048",glow:"#d6ffff",shade:"#10307044",lash:"#2a2348",lid:"#a8687c"},
      brow:{shape:"gentle",tint:"#8f88b8"},nose:"#e09a8c",mouth:{shape:"smile",tint:"#8a3a48",lips:"#ee8c8c"},blush:"#ff7a8a",line:"#9a5a62"
    },
    head:[
      {kind:"cap",slim:true,tints:[0xa9a2d8,0xc6c0ea]},
      // One hat: the brim dips at the sides and lifts off the eyes, the crown leans back into a folded tip.
      // A forged helm rests on the brim, so under one the brim sits lower.
      ...[["covered helmed","",0],["covered domed","helmed",.13]].map(([skip,only,drop])=>({kind:"shell",skip,only,n:26,wave:.05,lift:.1,rows:[...brim(drop),...crown]})),
      {kind:"shell",only:"domed",skip:"covered",n:26,wave:.05,lift:.1,rows:[...brim(.13),[.7,.56,-.02,0,0x2a62d4]]},
      // Braided ribbon around the crown.
      ...Array.from({length:18},(_,i)=>{const a=i*tau/18;return {kind:"jewel",skip:"covered helmed",at:[.645*Math.sin(a),.855+.015*Math.cos(a)+.015*(i%2),.66*Math.cos(a)-.025],size:[.105,.058,.05],turn:a,tint:i%2?0xe4f3ff:0xa8cdf6}}),
      // The parting opens over the brow. Every lock ends above the eyes or outside them.
      {kind:"part",locks:[[-.08,-.5,.3,.115,0],[-.14,-.4,.52,.115,1],[.02,-.14,.55,.085,0],[.04,-.27,.55,.095,1],[.1,.36,.52,.125,1],[.16,.52,.28,.115,0]],tints:[0xb4aed8,0xe4e2f6,0xffffff]},
      // Long silver hair: broad framing locks in front of the shoulders, then a full fall behind them.
      {kind:"strand",pair:true,from:[.36,.7,.36],bend:[.74,.36,.46],to:[.53,-.42,.42],w:.145,t:.06,tint:0xe4e2f6,tip:0xffffff,steps:8,skip:"plated padded"},
      {kind:"strand",pair:true,from:[.36,.7,.36],bend:[.72,.36,.46],to:[.58,-.02,.4],w:.145,t:.06,tint:0xe4e2f6,tip:0xffffff,only:"plated padded"},
      {kind:"strand",pair:true,from:[.44,.63,.22],bend:[.82,.32,.24],to:[.76,-.2,.2],loose:.8,w:.145,t:.06,tint:0xb4aed8,tip:0xe4e2f6,steps:7},
      ...[[.46,.78,-.28,-.34,.15],[.36,.72,-.5,-.56,.18],[.14,.3,-.62,-.72,.18]].map(([x,b,y,z,w],i)=>
        ({kind:"strand",pair:true,loose:.72,from:[x*.9,.62,-.2-i*.1],bend:[b,.25,z-.12],to:[x*1.25,y,z],w,t:.08,tint:i%2?0xd8d5f0:0xb4aed8,tip:0xf4f2ff,steps:8})),
      {kind:"star",flat:true,pair:true,at:[.68,.2,.475],r:.065,thick:.025,tints:[goldLit,gold],core:goldLit},
      {kind:"jewel",flat:true,pair:true,at:[.675,.04,.475],size:[.055,.13,.045],tint:0x38b4ff},
      ...[[-.29,1.05,.34,.055],[.24,1.19,.17,.045]].map(([x,y,z,r])=>({kind:"star",flat:true,skip:"covered helmed",at:[x,y,z],r,thick:.03,tints:[0xffffff,0xbfe8ff],core:0xffffff})),
      {kind:"star",flat:true,skip:"covered helmed",at:[.1,.98,.63],r:.21,thick:.06,tints:[goldLit,goldDeep],core:gold,waist:.42},
      {kind:"jewel",bare:true,skip:"covered helmed",at:[.1,.98,.68],size:[.085,.12,.07],tint:0x2a9cff},
      {kind:"jewel",bare:true,skip:"covered helmed",at:[.1,1.005,.73],size:[.035,.055,.035],tint:0xd6f6ff}
    ],
    chest:[
      // Short mantle with gold hems, open at the throat.
      {kind:"shell",skip:"plated padded",n:20,lining:0x12265e,edge:gold,rim:[goldLit,gold],rows:[[-.16,.53,0,.42,gold],[-.13,.525,0,.4,gold],[-.1,.515,0,.38,0x2353c0],[.06,.45,0,.3,0x2a62d4],[.17,.36,0,.22,0x2353c0],[.2,.34,0,.2,gold],[.24,.33,0,.2,gold],[.3,.33,0,.3,0x2a62d4]]},
      {kind:"rings",only:"plated padded",turns:[[0,.23,-.01,.32,.05,0x2353c0],[0,.285,-.01,.32,.03,gold]],shade:0x12265e},
      ...[[.38,-.02,.33],[-.42,.02,.28],[-.2,-.03,-.44]].map(at=>({kind:"star",flat:true,skip:"plated padded",at,r:.06,thick:.03,tints:[0xffffff,0xbfe8ff],core:0xffffff})),
      {kind:"star",flat:true,skip:"plated",at:[0,.02,.42],r:.17,thick:.055,tints:[goldLit,goldDeep],core:gold,waist:.42},
      {kind:"jewel",bare:true,skip:"plated",at:[0,.02,.47],size:[.07,.095,.06],tint:0x2a9cff}
    ]
  },

  lancer:{
    headRatio:1.28,seat:[-.08,.03],dye:"#e6f4ea",glow:.015,outline:0x06160f,view:[.55,3.75],
    face:{
      jaw:.56,skin:["#a8653f","#f0b184","#dc9468"],temple:"#3a3020",
      eye:{shape:"keen",socket:"#8f5034",white:"#fbfff6",iris:["#0c4a14","#36b838","#c2ff8a"],ring:"#08300c",pupil:"#041c06",glow:"#dcffa8",shade:"#0a2a0a55",lash:"#20130c",lid:"#6b3a24"},
      brow:{shape:"straight",tint:"#3a2214"},nose:"#b9704a",mouth:{shape:"calm",tint:"#5a2416"},line:"#4a2414"
    },
    head:[
      {kind:"cap",slim:true,tints:[0x3a2216,0x4c2e1c]},
      // The neck guard flares into a silver lip; the bowl above it rises to a point.
      {kind:"shell",skip:"covered",lining:0x0a2418,edge:0x0f6a34,rows:[[.2,.785,-.05,1.34,silver],[.235,.79,-.05,1.34,silver],[.25,.76,-.04,1.34,0x0f6a34],[.42,.715,-.01,1.34,0x14803e],[.63,.705,0,1.34,0x14803e]]},
      {kind:"shell",skip:"covered",shine:[[-.75,.2,.4],[1.05,.16,.3]],tuck:true,rows:[[.6,.715,0,0,silver],[.61,.726,0,0,silver],[.665,.726,0,0,silver],[.675,.705,0,0,0x14803e],[.8,.695,0,0,0x14803e],[.94,.6,-.01,0,0x14803e],[1.08,.44,-.03,0,0x14803e],[1.2,.24,-.06,0,0x1c9a4c],[1.27,.1,-.08,0,silver],[1.38,0,-.1,0,silver]]},
      // Three silver ribs a side, swept back to the point.
      ...[.5,1.35,2.3].map(a=>({kind:"tube",skip:"covered helmed",pair:true,points:[[.715,.72,0],[.625,.94,-.01],[.45,1.09,-.03],[.17,1.225,-.065]].map(([r,y,z])=>[r*Math.sin(a),y,r*1.03*Math.cos(a)+z]),steps:6,radii:[.032,.022],tint:silver,sides:4})),
      {kind:"tube",skip:"covered helmed",points:[[0,1.225,-.24],[0,1.09,-.49],[0,.94,-.65],[0,.68,-.735]],steps:6,radii:[.022,.032],tint:silver,sides:4},
      // One slim diadem dips between the brows and climbs to the wings. A spear blade stands on it.
      {kind:"panel",skip:"covered helmed",r:.76,thick:.05,tint:steelMid,shine,edge:silver,cols:[[-1.5,.62,.84],[-1.05,.6,.76],[-.5,.6,.73],[0,.5,.8],[.5,.6,.73],[1.05,.6,.76],[1.5,.62,.84]]},
      {kind:"panel",skip:"covered",pair:true,r:.67,rLow:.6,thick:.05,tint:0x1c9a4c,shine:[[1.05,.12,.4]],edge:silver,cols:[[.86,.08,.6],[1.06,-.13,.6],[1.4,.12,.6]]},
      // Wings: five broad feathers in one even fan, the tallest in front, under a green covert.
      ...[[1.12,.98,1.08,1.6,.135],[1.24,.92,1.27,1.42,.13],[1.28,.84,1.39,1.2,.12],[1.22,.77,1.4,.98,.11],[1.08,.7,1.28,.79,.09]].map(([bx,by,x,y,w],i)=>
        ({kind:"strand",skip:"covered",aside:[.1,0,-.3],pair:true,from:[.7,.7,.06-i*.03],bend:[bx,by,.04-i*.045],to:[x,y,-.08-i*.045],w,t:.03,tint:i%2?0xdfe4f4:0xffffff,tip:0xc4cce4,out:[.22,0,1],root:.75,steps:7})),
      ...[[.92,.88,.96,1.1,.07],[.96,.81,1.06,.95,.065],[.92,.74,1.04,.81,.055]].map(([bx,by,x,y,w],i)=>
        ({kind:"strand",skip:"covered",aside:[.1,0,-.3],pair:true,from:[.7,.7,.13-i*.02],bend:[bx,by,.13-i*.03],to:[x,y,.07-i*.03],w,t:.03,tint:0x1c9a4c,tip:0x36bc68,out:[.22,0,1],root:.85,steps:5})),
      {kind:"fringe",locks:fringe,tints:[0x3a2216,0x6b4226,0x8a5a34]},
      // Wind-blown hair escapes under the helmet, behind the cheek guards.
      ...[[[.46,.4,.0],[.6,.16,.0],[.77,-.03,-.03],.08],[[.45,.36,-.12],[.7,.1,-.14],[.84,-.1,-.18],.1],
        [[.36,.4,-.3],[.6,.1,-.52],[.66,-.1,-.6],.12],[[.14,.4,-.45],[.24,.05,-.72],[.22,-.14,-.8],.14]].map(([from,bend,to,w],i)=>
        ({kind:"strand",pair:true,loose:.8,from,bend,to,w,t:.05,tint:i%2?0x6b4226:0x3a2216,tip:0x8a5a34})),
      ...nape([0x3a2216,0x6b4226]),
      {kind:"jewel",flat:true,skip:"covered helmed",at:[0,.95,.765],size:[.115,.34,.07],tint:steelLit},
      {kind:"jewel",flat:true,skip:"covered helmed",pair:true,at:[.77,.71,.14],size:[.1,.15,.12],tint:silver},
      {kind:"gem",skip:"covered helmed",at:[0,.68,.765],tints:[silver,0x22d860,0xdcffe6]}
    ],
    chest:[
      ...wrap([[0,.09,.01,.41,.08,0x0f5a28],[.012,.17,.02,.4,.075,0x1c8a3e],[-.01,.245,.01,.37,.065,0x2cae54]],
        [[0,.215,-.01,.33,.05,0x0f5a28],[-.01,.275,-.01,.335,.055,0x2cae54]],0x0c4a20),
      {kind:"strand",skip:"plated",from:[.31,.17,.27],bend:[.04,.02,.52],to:[-.26,-.28,.36],w:.14,t:.05,tint:0x1c8a3e,tip:0x2cae54,out:[0,.25,1]},
      ...[[.38,.02,1],[.355,.115,.78]].map(([x,y,k])=>({kind:"lathe",skip:"plated padded",pair:true,at:[x,y,0],depth:1.12,count:12,
        rows:[[-.09,0,deep],[-.08,.2*k,silverDim],[-.055,.225*k,silver],[-.02,.22*k,silver],[-.01,.205*k,0x14803e],[.06,.16*k,0x1c9a4c],[.11,.08*k,0x36bc68],[.125,0,0x36bc68]]})),
      {kind:"star",flat:true,skip:"plated",at:[.2,-.03,.42],r:.17,thick:.05,turn:.785,tints:[goldLit,goldDeep],core:gold,waist:.42},
      {kind:"jewel",bare:true,skip:"plated",at:[.2,-.03,.465],size:[.055,.075,.05],tint:0x22d860}
    ]
  },

  heavy:{
    headRatio:1.28,seat:[-.17,.07],dye:"#ffffff",glow:.015,outline:0x1c0d08,view:[.45,3.95],
    face:{
      skin:["#b0694c","#f4b794","#e09a78"],temple:"#7a3a20",
      eye:{shape:"stern",socket:"#7c3d2a",white:"#f6f1ea",iris:["#143a72","#3a86d8","#b4e4ff"],ring:"#0e2850",pupil:"#081630",glow:"#d8f4ff",shade:"#2a100877",lash:"#2c120a",lid:"#7a3a26"},
      brow:{shape:"heavy",tint:"#8c3c12",lit:"#c9692a"},planes:{shade:"#8f452c",light:"#ffd2b4"},mouth:{shape:"firm",tint:"#4a1a12",lips:"#b06a52",beard:"#a4501c"},
      scars:[[330,292,398,320,6],[352,284,344,322,4],[376,294,370,330,4]],scar:"#a85a48",line:"#5a2414"
    },
    head:[
      {kind:"cap",tints:[0xb8400c,0xd4560f]},
      {kind:"shell",skip:"covered",shine:[[-.8,.22,.35],[1.05,.16,.22],[2.4,.2,.2]],tuck:true,rows:bowl(0x6e4a2e)},
      // Bronze band, ridge and nose guard, all riveted.
      {kind:"panel",skip:"covered helmed",r:.755,thick:.055,tint:0xd89a34,shine:[[-.75,.2,.5],[.9,.14,.35]],edge:goldLit,cols:Array.from({length:17},(_,i)=>{const a=(i-8)/8*Math.PI*.97;return [a,.59-(i===8?.05:0),.73+(i===8?.03:0)]})},
      {kind:"panel",skip:"covered helmed",r:.775,rLow:.79,thick:.05,tint:0xe8ac40,edge:goldLit,cols:[[-.15,.6,.89],[0,.47,.93],[.15,.6,.89]]},
      {kind:"tube",skip:"covered helmed",points:[[0,.89,.7],[0,1.05,.51],[0,1.18,.1],[0,1.08,-.45],[0,.67,-.74]],steps:12,radii:[.1,.1,.095,.09,.08],flat:.5,tint:0xe8ac40,sides:6,out:[0,1,0]},
      ...[.45,.85,1.25,1.9,2.4].map(a=>({kind:"jewel",skip:"covered helmed",pair:true,at:[.785*Math.sin(a),.66,.81*Math.cos(a)],size:[.035,.035,.035],tint:goldLit})),
      // Ringed horns rise from gold cuffs.
      {kind:"tube",skip:"covered",aside:[.04,.04,-.3],pair:true,points:[[.58,.82,.02],[.9,.78,.04],[1.15,.95,.08],[1.15,1.28,.12],[.94,1.52,.14]],steps:12,radii:[.2,.2,.175,.12,0],tint:0xf4e6c8,stripe:0xd9c096,sides:9},
      {kind:"tube",skip:"covered",aside:[.04,.04,-.3],pair:true,points:[[.62,.82,.02],[.7,.81,.024],[.78,.805,.03]],steps:3,radii:[.235,.245,.225],tint:gold,stripe:goldLit,sides:10},
      {kind:"fringe",locks:fringe.filter((_,i)=>i<6),tints:[0xb8400c,0xe0641a,0xff9440]},
      // Mane at the sides and back.
      ...[[[.45,.52,.2],[.66,.38,.3],[.69,.16,.3],.1],[[.47,.48,.08],[.76,.38,.1],[.8,.16,.08],.12],[[.45,.4,-.08],[.72,.18,-.08],[.7,-.04,-.1],.13],
        [[.36,.4,-.3],[.62,.1,-.52],[.62,-.14,-.58],.15],[[.14,.4,-.45],[.24,.05,-.72],[.2,-.18,-.76],.16]].map(([from,bend,to,w],i)=>
        ({kind:"strand",pair:true,loose:.86,from,bend,to,w,t:.065,tint:i%2?0xe0641a:0xb8400c,tip:0xff8a34})),
      ...nape([0xb8400c,0xe0641a]),
      // The beard: a broad fan from ear to ear, a brighter one on top, then the moustache. Over a forged breastplate it parts: full at the sides, short above the emblem.
      ...[["plated","",1],["","plated",.5]].flatMap(([skip,only,k])=>[
        ...[[1.25,.3,.57,.02,.11],[.98,.18,.5,-.2,.13],[.68,.08,.4,-.38,.15],[.36,.02,.25,-.52,.15]].map(([a,y,x,tip,w],i)=>
          ({kind:"strand",skip,only,pair:true,loose:i<2?.8:1,from:[.5*Math.sin(a),y+.05,.47*Math.cos(a)],bend:[.68*Math.sin(a),y-.12*k,.66*Math.cos(a)+.04],to:[x+(k<1?.05:0),mix(-.02,tip,k<1?[1,.95,.6,.3][i]:1),.6*Math.cos(a)+.03],w,t:.08,tint:i%2?0xe0641a:0xc24c10,tip:0xff8a34,steps:7})),
        ...[[.52,.02,.36,-.24,.12],[.2,-.0,.14,-.36,.13]].map(([a,y,x,tip,w],i)=>
          ({kind:"strand",skip,only,pair:true,from:[.5*Math.sin(a),y+.02,.52*Math.cos(a)],bend:[.62*Math.sin(a),y-.1*k,.74*Math.cos(a)],to:[x,mix(-.04,tip,k),.62*Math.cos(a)],w,t:.07,tint:i?0xf27a24:0xe0641a,tip:0xffa24c,steps:7}))]),
      {kind:"strand",skip:"plated",from:[0,-.02,.52],bend:[0,-.3,.78],to:[0,-.74,.56],w:.15,t:.09,tint:0xf27a24,tip:0xffa24c,steps:8},
      {kind:"lathe",skip:"plated",at:[0,-.5,.64],depth:.8,count:8,rows:[[-.05,.06,steelMid],[-.045,.1,steelMid],[0,.115,steelLit],[.045,.1,steelMid],[.05,.06,steelMid]]},
      {kind:"strand",pair:true,from:[-.03,.2,.5],bend:[.24,.24,.62],to:[.5,.1,.42],w:.075,t:.06,tint:0xf27a24,tip:0xffa24c,out:[.2,0,1],steps:7}
    ],
    chest:[
      // Fur over both shoulders, in two tufted layers.
      ...[[.44,.07,.5,-.1,0xd8c49c],[.36,.17,.44,.05,0xf6ead0]].flatMap(([r,y,reach,low,tint],row)=>Array.from({length:15},(_,i)=>{
        const a=(i+row*.5)*tau/15,s=Math.sin(a),c=Math.cos(a),wide=1+.22*Math.abs(s);
        return {kind:"strand",skip:"plated padded",from:[r*.72*s,y+.1,r*.68*c],bend:[r*1.12*wide*s,y+.08,r*c],to:[reach*1.08*wide*s,low-.03*(i%2),reach*.95*c],w:.125,t:.05,tint,tip:row?0xfffaf0:0xf0e0bc,out:[s,.6,c],steps:5};
      })),
      {kind:"rings",only:"plated padded",turns:[[0,.23,-.01,.34,.055,0xd8c49c],[0,.285,-.01,.32,.035,0xf6ead0]],shade:0xb89a6c},
      {kind:"lathe",at:[0,-.4,.005],depth:.95,count:18,rows:[[-.08,.39,0x3a2012],[-.075,.44,0x3a2012],[-.05,.455,goldDeep],[-.03,.45,0x5a3420],[.05,.45,0x5a3420],[.07,.44,goldDeep],[.08,.39,0x3a2012],[-.08,.39,0x3a2012]]},
      {kind:"star",flat:true,skip:"plated",at:[0,-.4,.43],r:.15,thick:.045,points:8,waist:.8,tints:[goldLit,goldDeep],core:gold}
    ]
  }
};
const identityOf=job=>Object.hasOwn(IDENTITY,job)?IDENTITY[job]:null;

const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unitOf=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
const flip=(p,d)=>p&&[p[0]*d,p[1],p[2]];
// How strongly the painted light streaks brighten a surface that faces this way.
const lit=(streaks,a)=>{let k=0;for(const [at,half,power] of streaks||[]){const off=Math.abs(Math.atan2(Math.sin(a-at),Math.cos(a-at)));if(off<half)k=Math.max(k,power)}return k};
const paler=(tint,k)=>k?[16,8,0].reduce((sum,s)=>sum|Math.round(mix(tint>>s&255,255,k*.72))<<s,0):tint;
// A smooth line through the given points.
function curveThrough(points,steps){
  const last=points.length-1,at=i=>points[Math.max(0,Math.min(last,i))],line=[];
  for(let s=0;s<=steps;s++){
    const q=s/steps*last,i=Math.min(last-1,Math.floor(q)),t=q-i,[a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)];
    line.push([0,1,2].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)));
  }
  return line;
}
const along=(list,t)=>{const q=t*(list.length-1),i=Math.min(list.length-2,Math.floor(q));return mix(list[i],list[i+1],q-i)};

function tailor(){
  const kit=forge();
  // A closed blade of cloth or hair along a bent line, pointed at both ends. `out` is the way its flat side faces.
  function strand(from,bend,to,width,thick,tint,{tip=tint,out=null,root=.7,steps=6}={}){
    let last=null;
    for(let i=0;i<=steps;i++){
      const t=i/steps,q=1-t;
      const at=[0,1,2].map(k=>q*q*from[k]+2*q*t*bend[k]+t*t*to[k]);
      const way=unitOf([0,1,2].map(k=>2*q*(bend[k]-from[k])+2*t*(to[k]-bend[k])));
      const face=out??[at[0],0,at[2]],side=unitOf(cross(way,face)),up=unitOf(cross(side,way));
      const size=i===0||i===steps?0:mix(root,1,Math.min(1,t*2.4))*Math.min(1,(1-t)*1.9);
      const ring=[[side,width],[up,thick],[side,-width],[up,-thick]].map(([v,w])=>at.map((n,k)=>n+v[k]*w*size));
      if(last)for(let k=0;k<4;k++){
        const j=(k+1)%4,color=t>.72?tip:tint;
        if(i>1)kit.triangle(last[k],ring[k],last[j],color);
        if(i<steps)kit.triangle(last[j],ring[k],ring[j],color);
      }
      last=ring;
    }
  }
  // A folded star lying in the x/y plane.
  function star(x,y,z,r,thick,turn=0,{points=4,waist=.34,tints=[silver,silverDim],core=0xc696ff}={}){
    const ring=[],n=points*2;
    for(let k=0;k<n;k++){const a=turn+k*tau/n,d=k%2?r*waist:r;ring.push([x+d*Math.sin(a),y+d*Math.cos(a),z])}
    for(let k=0;k<n;k++){
      const a=ring[k],b=ring[(k+1)%n],tint=tints[k%2?0:1];
      kit.triangle(a,[x,y,z+thick],b,tint);kit.triangle(b,[x,y,z-thick],a,tint);
    }
    for(const d of [-1,1])kit.jewel(x,y,z+d*thick*.75,r*.2,r*.2,thick*.75,core);
  }
  // A round or flattened pipe with closed ends. `stripe` colours every other ring.
  function tube(line,radii,tint,{sides=6,flat=1,out=null,stripe=tint}={}){
    const n=line.length-1;let last=null,up=null;
    for(let i=0;i<=n;i++){
      const at=line[i],way=unitOf([0,1,2].map(k=>line[Math.min(n,i+1)][k]-line[Math.max(0,i-1)][k]));
      // Carry the last ring's direction along, so the pipe never twists.
      let side=cross(way,out??up??(Math.abs(way[1])>.8?[0,0,1]:[0,1,0]));
      side=unitOf(side);up=unitOf(cross(side,way));
      const r=along(radii,i/n),ring=Array.from({length:sides},(_,k)=>{const a=(k+.5)*tau/sides,s=Math.cos(a)*r,u=Math.sin(a)*r*flat;return at.map((v,j)=>v+side[j]*s+up[j]*u)});
      const color=i%2?tint:stripe;
      if(last)for(let k=0;k<sides;k++){
        const j=(k+1)%sides;
        if(last.r)kit.triangle(last.ring[k],ring[k],last.ring[j],color);
        if(r)kit.triangle(last.ring[j],ring[k],ring[j],color);
      }
      if(r&&(i===0||i===n))for(let k=0;k<sides;k++){const j=(k+1)%sides;i?kit.triangle(at,ring[j],ring[k],color):kit.triangle(at,ring[k],ring[j],color)}
      last={ring,r};
    }
  }
  // A turned shell with real thickness and, where a row asks for it, an opening in front. Lining null leaves it solid.
  // Rows are [height, radius, shift back, half-width of the opening in radians, colour].
  function shell(rows,{n=22,lining=null,edge=0,fold=0,hem=0,rim=null,shine=null,wave=0,lift=0}){
    const layer=inset=>rows.map(([y,r,shift,open,,lean=0])=>Array.from({length:n+1},(_,k)=>{
      const a=open+k/n*(tau-2*open),pleat=1+fold*Math.cos(a*7)*(y<.8?1:0),q=Math.max(0,r*pleat-inset);
      const climb=Math.max(0,.14-y)*hem*(1-Math.cos(a))/2,brim=Math.max(0,r-.72)/.48;
      return [q*Math.sin(a)+lean,y+climb-(y>.9?inset:0)+brim*(lift*Math.cos(a)+wave*Math.cos(2*a)),q*1.03*Math.cos(a)+shift];
    }));
    const outer=layer(0),inner=lining===null?null:layer(.05);
    for(let i=1;i<rows.length;i++)for(let k=0;k<n;k++){
      const open=rows[i][3],tint=paler(rows[i][4],shine?lit(shine,open+(k+.5)/n*(tau-2*open)):0);
      if(rows[i-1][1])kit.triangle(outer[i-1][k],outer[i-1][k+1],outer[i][k],tint);
      if(rows[i][1])kit.triangle(outer[i-1][k+1],outer[i][k+1],outer[i][k],tint);
      if(!inner)continue;
      kit.triangle(inner[i-1][k+1],inner[i-1][k],inner[i][k],lining);
      if(rows[i][1])kit.triangle(inner[i][k+1],inner[i-1][k+1],inner[i][k],lining);
    }
    if(!inner)return;
    for(let i=1;i<rows.length;i++)if(rows[i-1][3]){
      kit.quad(inner[i-1][0],outer[i-1][0],outer[i][0],inner[i][0],edge);
      kit.quad(outer[i-1][n],inner[i-1][n],inner[i][n],outer[i][n],edge);
    }
    for(let k=0;k<n;k++)kit.quad(inner[0][k],inner[0][k+1],outer[0][k+1],outer[0][k],edge);
    if(!rim)return;
    // Piping around the opening, meeting under the forehead gem.
    const shut=rows.findIndex(r=>!r[3]),top=shut<0?rows.length-1:shut;
    for(const end of [0,n])for(let i=1;i<=top;i++){
      const push=p=>[p[0]*1.015,p[1],p[2]+.012],from=push(outer[i-1][end]),to=push(outer[i][end]);
      const w=.024,side=end?-1:1;
      const ring=p=>[[p[0]+side*w,p[1],p[2]],[p[0],p[1],p[2]+w*1.2],[p[0]-side*w,p[1],p[2]],[p[0],p[1],p[2]-w]];
      const low=ring(from),high=ring(to);
      for(let k=0;k<4;k++){
        const j=(k+1)%4,q=[low[k],low[j],high[j],high[k]];
        if(side>0)q.reverse();
        kit.quad(...q,to[1]>from[1]?rim[0]:rim[1]);
      }
    }
  }
  // A curved plate standing on the head's round. Columns are [angle, lower edge, upper edge], from left to right.
  function panel(cols,{r,rLow=r,thick,tint,edge=null,shine=null}){
    const at=(a,y,q)=>[q*Math.sin(a),y,q*1.03*Math.cos(a)];
    const row=cut=>cols.map(([a,lo,hi])=>[at(a,lo,rLow-cut),at(a,hi,r-cut)]);
    const front=row(0),back=row(thick),end=cols.length-1;
    for(let i=0;i<end;i++){
      const [a,b]=[front[i],front[i+1]],[c,d]=[back[i],back[i+1]],color=paler(tint,shine?lit(shine,(cols[i][0]+cols[i+1][0])/2):0);
      kit.quad(a[0],b[0],b[1],a[1],color);kit.quad(d[0],c[0],c[1],d[1],color);
      kit.quad(a[1],b[1],d[1],c[1],color);kit.quad(c[0],d[0],b[0],a[0],color);
    }
    kit.quad(back[0][0],front[0][0],front[0][1],back[0][1],tint);
    kit.quad(front[end][0],back[end][0],back[end][1],front[end][1],tint);
    if(edge===null)return;
    const out=[...front.map(c=>c[0]),...front.map(c=>c[1]).reverse()];
    // One closed frame with mitred corners, so the contour runs around it without a break.
    const n=out.length,step=(p,q)=>unitOf([0,1,2].map(k=>q[k]-p[k])),frame=out.map((at,i)=>{
      const face=unitOf([at[0],0,at[2]]),come=unitOf(cross(step(out[(i+n-1)%n],at),face)),go=unitOf(cross(step(at,out[(i+1)%n]),face));
      const side=unitOf(come.map((v,k)=>v+go[k])),w=.024/Math.max(.6,side[0]*go[0]+side[1]*go[1]+side[2]*go[2]);
      return [[side,w],[face,.024],[side,-w],[face,-.024]].map(([v,s])=>at.map((q,k)=>q+v[k]*s));
    });
    for(let i=0;i<n;i++)for(let k=0;k<4;k++){const a=frame[i],b=frame[(i+1)%n],j=(k+1)%4;kit.quad(a[k],b[k],b[j],a[j],edge)}
  }
  return {...kit,strand,star,tube,shell,panel};
}
const aside=(p,q,{helmed})=>helmed&&p.aside?q.map((v,k)=>v+p.aside[k]):q;
// Each kind of part. `d` is -1 or 1 on a mirrored part, `look` tells what else the hero wears.
const craft={
  lathe:(kit,p,d)=>kit.lathe(p.at[0]*d,p.at[1],p.at[2],p.depth,p.rows,p.count),
  jewel(kit,p,d){
    if(!p.turn)return kit.jewel(p.at[0]*d,p.at[1],p.at[2],...p.size,p.tint);
    // Turned around the vertical, to lie flat against a round.
    const [w,h,t]=p.size,s=Math.sin(p.turn),c=Math.cos(p.turn),to=(x,y,z)=>[p.at[0]+x*c+z*s,p.at[1]+y,p.at[2]-x*s+z*c];
    const rim=[to(-w,0,0),to(0,-h,0),to(w,0,0),to(0,h,0)];
    for(let i=0;i<4;i++){const j=(i+1)%4;kit.triangle(rim[i],rim[j],to(0,0,t),p.tint);kit.triangle(rim[j],rim[i],to(0,0,-t),p.tint)}
  },
  star:(kit,p,d)=>kit.star(p.at[0]*d,p.at[1],p.at[2],p.r,p.thick,(p.turn||0)*d,p),
  shell:(kit,p,d,{helmed})=>kit.shell(p.tuck&&helmed?p.rows.map(([y,r,...rest])=>y>.6?[.6+(y-.6)*.9,r*.9,...rest]:[y,r,...rest]):p.rows,p),
  panel(kit,p,d){kit.panel(d<0?p.cols.map(([a,...y])=>[-a,...y]).reverse():p.cols,p)},
  tube:(kit,p,d,look)=>kit.tube(curveThrough(p.points.map(q=>flip(aside(p,q,look),d)),p.steps),p.radii,p.tint,{...p,out:flip(p.out,d)}),
  strand(kit,p,d,look){
    const to=flip(aside(p,p.to,look),d);if(look.long)to[1]-=p.sink||0;
    const bend=flip(aside(p,p.bend,look),d);
    if(look.dressed&&p.loose){to[0]*=p.loose;bend[0]*=(1+p.loose)/2}
    kit.strand(flip(aside(p,p.from,look),d),bend,to,p.w,p.t,p.tint,{tip:p.tip,out:flip(p.out,d),root:p.root,steps:p.steps});
  },
  // Turns of cloth around the neck, each a closed ring.
  rings(kit,p){
    for(const [x,y,z,r,h,tint] of p.turns)
      kit.lathe(x,y,z,.96,[[-h*.7,r-.1,tint],[-h,r-.035,tint],[-h*.35,r+.03,tint],[h*.4,r+.025,tint],[h,r-.04,tint],[h*.6,r-.12,p.shade],[-h*.7,r-.1,p.shade]],18);
  },
  // Fitted hair behind the face plate. It is the whole back of the head when the headwear is off.
  // `slim` keeps it behind a pointed chin.
  cap(kit,{tints:[dark,other],slim},d,{covered}){
    const rows=slim?covered?[[-.03,.27],[.12,.39],[.3,.49],[.46,.55],[.66,.555],[.86,.45],[.99,.26],[1.04,0]]:[[-.03,.27],[.12,.38],[.4,.5],[.7,.47],[.84,0]]:covered?[[-.03,.4],[.12,.525],[.4,.56],[.66,.555],[.86,.45],[.99,.26],[1.04,0]]:[[-.03,.36],[.12,.48],[.4,.5],[.7,.47],[.84,0]];
    kit.lathe(0,0,-.07,.92,[[-.1,0,dark],...rows.map(([y,r],i)=>[y,r,i%2?dark:other])],14);
  },
  // Two layers of pointed fringe. Every tip stops above the eyes, only the outer locks fall past them.
  // Glasses: the fringe lifts clear of the lenses.
  fringe(kit,{locks,tints:[dark,mid,bright]},d,{covered,glasses}){
    const top=covered?.66:.8,lift=glasses?.06:0,z=(x,r)=>r*Math.sqrt(Math.max(.05,1-(x/.62)**2));
    for(const [x,tip,drop,w,layer] of locks){
      const r=(covered?.5:.53)+layer*(covered?.02:.045);
      kit.strand([x*.72,top,z(x*.72,r-.04)],[x,top-.09,z(x,r+(covered?.015:.05))],[tip,drop+lift,z(tip,r+.02)],w,.034,layer?mid:dark,{tip:layer?bright:mid});
    }
  },
  // Long locks swept from a side parting, rounding the brow.
  part(kit,{locks,tints:[dark,mid,bright]},d,{covered,glasses}){
    const top=covered?.68:.76,z=(x,r)=>r*Math.sqrt(Math.max(.05,1-(x/.64)**2));
    for(const [x,tip,drop,w,layer] of locks){
      const r=.545+layer*.03;
      kit.strand([x,top,z(x,.5)],[mix(x,tip,.72),top-.05,z(mix(x,tip,.72),r+.05)],[tip,Math.max(drop,glasses?.56:0),z(tip,r+.02)],w,.036,layer?mid:dark,{tip:bright,steps:7});
    }
  },
  gem(kit,{at:[x,y,z],tints:[setting,stone,spark]}){
    kit.jewel(x,y,z+.02,.128,.175,.07,setting);
    kit.bare();
    kit.jewel(x,y,z+.062,.088,.128,.07,stone);
    kit.jewel(x,y+.03,z+.104,.03,.05,.036,spark);
  }
};
const worn=(words,look)=>!!words&&words.split(" ").some(word=>look[word]);
const wanted=(part,look)=>!worn(part.skip,look)&&(!part.only||worn(part.only,look));
// Builds one bone's parts into one mesh. Soft parts are lit as cloth; what follows the first flat part keeps its cuts.
function assemble(parts,look,limit){
  const kit=tailor();let soft=null,plain=null;
  kit.bare=()=>{plain??=kit.count()};
  for(const part of parts){
    if(!wanted(part,look))continue;
    if(part.flat||part.bare||part.kind==="gem")soft??=kit.count();
    if(part.bare)kit.bare();
    for(const d of part.pair?[-1,1]:[1])craft[part.kind](kit,part,d,look);
  }
  const total=kit.count(),g=soften(kit.finish(),limit,total-(soft??total));
  // A line around inner stones would cover them.
  g.userData.unlined=total-(plain??total);
  return g;
}
const spot=(g,i)=>{const p=g.attributes.position;return Math.round(p.getX(i)*2e3)+","+Math.round(p.getY(i)*2e3)+","+Math.round(p.getZ(i)*2e3)};
// Cloth is lit as one soft surface, while a fold sharper than the limit keeps its edge.
// The last `facets` vertices are cut stones and stay flat.
function soften(g,limit=.55,facets=0){
  const n=g.attributes.normal,groups=new Map(),out=new Float32Array(n.count*3);
  const soft=n.count-facets;
  for(let i=soft;i<n.count;i++)out.set([n.getX(i),n.getY(i),n.getZ(i)],i*3);
  for(let i=0;i<soft;i++){const k=spot(g,i);groups.get(k)?.push(i)??groups.set(k,[i])}
  for(const list of groups.values())for(const i of list){
    let x=0,y=0,z=0;
    for(const j of list)if(n.getX(i)*n.getX(j)+n.getY(i)*n.getY(j)+n.getZ(i)*n.getZ(j)>limit){x+=n.getX(j);y+=n.getY(j);z+=n.getZ(j)}
    const l=Math.hypot(x,y,z)||1;out.set([x/l,y/l,z/l],i*3);
  }
  g.setAttribute("normal",new Attribute(out,3));return g;
}
// Only the situations a hero's list mentions make a new shape. Everything else shares the plain one.
const situations=["covered","glasses","plated","padded","dressed","helmed","domed"];
function shapeFor(job,bone,look){
  const parts=IDENTITY[job][bone];
  const marks=situations.filter(word=>look[word]&&(bone==="head"&&(word==="covered"||word==="glasses")||parts.some(p=>(p.skip+" "+p.only).split(" ").includes(word)||word==="helmed"&&(p.tuck||p.aside)||word==="dressed"&&p.loose)));
  const key=[bone==="head"?"locks-"+job+look.long:"collar-"+job,...marks].join("-");
  if(!shapes.has(key))shapes.set(key,assemble(parts,look,bone==="head"?.25:.55));
  return {key,geometry:shapes.get(key)};
}

// A curved plate over the front of the head bone, painted once: skin, eyes, brows and what covers them.
function plateShape(jaw){
  const across=16,up=10,position=[],uv=[],index=[];
  for(let j=0;j<=up;j++)for(let i=0;i<=across;i++){
    const u=i/across,v=j/up,a=(u*2-1)*1.25,chin=mix(jaw,1,Math.min(1,v*2.1)**.7),r=.525*chin*(v>.8?1-(v-.8)*.25:1);
    position.push(r*Math.sin(a),-.07+.87*v,r*.93*Math.cos(a)+.012);uv.push(u,v);
    if(i<across&&j<up){const k=j*(across+1)+i;index.push(k,k+1,k+across+1,k+1,k+across+2,k+across+1)}
  }
  const g=new Geometry();
  g.setAttribute("position",new Attribute(new Float32Array(position),3));
  g.setAttribute("uv",new Attribute(new Float32Array(uv),2));
  g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
// Eye outlines for one side of a 512 square, x growing outwards from the nose. Each list starts at a point and goes
// on in curves (control point, end point). The iris is always centred at 86,238, where glasses are made to sit.
const eyeShapes={
  // The inner corner sits low, so the look stays fierce.
  sharp:{white:[26,262,48,212,92,194,132,180,150,212,150,268,112,284,60,294,26,262],socket:[22,268,60,200,96,184,150,168,164,212,156,280,112,294,56,302,22,268],
    lash:[[16,268,40,204,92,184,140,168,176,186,162,192,160,204,140,196,94,207,54,218,28,262],[148,214,172,206,182,192,176,224,152,238]],lid:[52,284,96,298,138,270]},
  keen:{white:[30,260,48,212,92,198,134,190,148,220,146,268,112,283,60,292,30,260],socket:[24,266,56,204,96,188,146,178,160,216,154,278,112,292,56,300,24,266],
    lash:[[20,264,42,206,92,188,138,178,164,206,152,204,150,216,136,202,94,208,56,218,32,258]],lid:[58,285,98,296,134,272]},
  // Round and tall, with two upturned lashes.
  soft:{white:[30,254,38,196,90,186,138,182,150,228,150,276,112,290,52,298,30,254],socket:[24,258,46,188,92,176,150,172,160,226,156,286,112,298,48,304,24,258],
    lash:[[20,256,34,186,92,172,142,166,164,204,154,204,152,218,136,194,92,194,50,200,32,250],[142,192,166,186,180,168,176,202,152,216],[148,214,170,212,186,200,176,226,150,234]],lid:[56,290,98,302,136,280]},
  // Narrow under a heavy brow, with a level lower lid.
  stern:{white:[30,262,50,222,92,212,134,206,148,228,146,264,112,276,60,284,30,262],socket:[22,268,54,208,94,196,150,188,164,226,154,278,112,292,56,298,22,268],
    lash:[[18,266,44,212,92,200,140,190,168,222,154,218,150,230,134,214,94,218,56,228,34,262]],lid:[56,284,98,292,138,268]}
};
const browShapes={
  angled:[18,212,70,164,160,136,172,138,166,150,84,180,26,226],
  straight:[20,196,74,160,158,148,172,152,164,164,84,180,26,212],
  gentle:[40,168,86,140,150,152,160,158,152,162,88,152,44,178],
  heavy:[10,236,58,176,150,158,188,166,180,190,96,194,22,254]
};
const mouths={
  smirk(c,{tint}){
    c.strokeStyle=tint;c.lineWidth=6;c.beginPath();c.moveTo(196,398);c.quadraticCurveTo(250,420,322,390);c.stroke();
    c.lineWidth=5;c.beginPath();c.moveTo(316,382);c.quadraticCurveTo(326,388,326,398);c.stroke();
    c.globalAlpha=.35;c.beginPath();c.moveTo(236,428);c.quadraticCurveTo(258,434,280,427);c.stroke();c.globalAlpha=1;
  },
  calm(c,{tint}){
    c.strokeStyle=tint;c.lineWidth=6;c.beginPath();c.moveTo(192,396);c.quadraticCurveTo(256,412,320,396);c.stroke();
    c.globalAlpha=.35;c.lineWidth=5;c.beginPath();c.moveTo(236,428);c.quadraticCurveTo(256,434,276,428);c.stroke();c.globalAlpha=1;
  },
  smile(c,{tint,lips}){
    c.fillStyle=lips;c.beginPath();c.moveTo(212,392);c.quadraticCurveTo(238,384,256,392);c.quadraticCurveTo(274,384,300,392);c.quadraticCurveTo(256,434,212,392);c.fill();
    c.strokeStyle=tint;c.lineWidth=5;c.beginPath();c.moveTo(202,386);c.quadraticCurveTo(256,418,310,386);c.stroke();
    c.fillStyle="#ffffff88";c.beginPath();c.ellipse(262,411,14,4,0,0,7);c.fill();
  },
  // Shut, with the beard closing in under the lower lip.
  firm(c,{tint,lips,beard}){
    c.fillStyle=beard;c.beginPath();c.moveTo(60,512);c.quadraticCurveTo(90,400,184,398);c.quadraticCurveTo(256,470,328,398);c.quadraticCurveTo(422,400,452,512);c.fill();
    c.fillStyle=lips;c.beginPath();c.moveTo(206,412);c.quadraticCurveTo(256,406,306,412);c.quadraticCurveTo(256,446,206,412);c.fill();
    c.strokeStyle=tint;c.lineWidth=8;c.beginPath();c.moveTo(190,414);c.quadraticCurveTo(256,402,322,414);c.stroke();
  }
};
const masks={
  // Fitted cloth: a peak over the nose, falling to the jaw line.
  cloth(c,path,{tints,fold,crease,lit,line}){
    const mask=()=>{c.beginPath();c.moveTo(0,292);c.quadraticCurveTo(120,330,214,300);c.quadraticCurveTo(240,268,256,264);c.quadraticCurveTo(272,268,298,300);c.quadraticCurveTo(392,330,512,292);c.lineTo(512,512);c.lineTo(0,512);c.closePath()};
    const cloth=c.createLinearGradient(0,270,0,512);
    cloth.addColorStop(0,tints[0]);cloth.addColorStop(.4,tints[1]);cloth.addColorStop(1,tints[2]);
    mask();c.fillStyle=cloth;c.fill();
    c.save();mask();c.clip();
    c.fillStyle=fold;path(256,276,300,330,276,512,268,512,262,512,276,400,256,276);c.fill();
    c.lineCap="round";
    for(const d of [-1,1])for(const [y,bend,w] of [[350,30,7],[396,38,6],[438,30,5]]){
      c.strokeStyle=crease;c.lineWidth=w;c.beginPath();c.moveTo(256+d*52,y+8);c.quadraticCurveTo(256+d*130,y+bend,256+d*230,y-22);c.stroke();
      c.strokeStyle=lit;c.lineWidth=2.5;c.beginPath();c.moveTo(256+d*56,y+14);c.quadraticCurveTo(256+d*130,y+bend+7,256+d*230,y-15);c.stroke();
    }
    c.restore();
    c.lineWidth=7;c.strokeStyle=line;mask();c.stroke();
  },
  // Lacquered war mask: flared nose, deep cheek ridges and a snarl.
  oni(c,path,{tints,line,lit,dark,teeth,fang}){
    const mask=()=>{c.beginPath();c.moveTo(0,276);c.quadraticCurveTo(60,318,120,312);c.quadraticCurveTo(200,310,226,268);c.quadraticCurveTo(240,240,256,238);c.quadraticCurveTo(272,240,286,268);c.quadraticCurveTo(312,310,392,312);c.quadraticCurveTo(452,318,512,276);c.lineTo(512,512);c.lineTo(0,512);c.closePath()};
    const paint=c.createLinearGradient(0,250,0,512);
    paint.addColorStop(0,tints[0]);paint.addColorStop(.5,tints[1]);paint.addColorStop(1,tints[2]);
    mask();c.fillStyle=paint;c.fill();c.lineWidth=8;c.strokeStyle=line;c.stroke();
    c.lineCap="round";
    for(const d of [-1,1]){
      c.save();c.translate(256,0);c.scale(d,1);
      c.fillStyle=lit;c.globalAlpha=.75;path(66,326,110,322,142,336,120,346,88,352,64,346,66,326);c.fill();c.globalAlpha=1;
      c.strokeStyle=dark;
      for(const [x,y,bx,by,tx,ty,w] of [[52,316,118,366,112,452,10],[96,326,166,372,158,458,7],[140,322,206,372,204,440,6]]){c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(bx,by,tx,ty);c.stroke()}
      c.fillStyle=dark;path(10,342,34,322,46,338,44,356,10,354,8,350,10,342);c.fill();   // nostril
      c.restore();
    }
    c.fillStyle=lit;path(250,262,258,256,264,264,268,300,262,324,252,324,250,262);c.fill();
    c.strokeStyle=line;c.lineWidth=6;c.beginPath();c.moveTo(206,344);c.quadraticCurveTo(212,366,240,360);c.quadraticCurveTo(256,370,272,360);c.quadraticCurveTo(300,366,306,344);c.stroke();
    const mouth=()=>{c.beginPath();c.moveTo(162,398);c.quadraticCurveTo(206,372,256,384);c.quadraticCurveTo(306,372,350,398);c.quadraticCurveTo(346,446,318,452);c.quadraticCurveTo(256,434,194,452);c.quadraticCurveTo(166,446,162,398);c.closePath()};
    mouth();c.fillStyle="#24040a";c.fill();c.save();mouth();c.clip();c.fillStyle=teeth;
    for(let x=182;x<330;x+=25){c.fillRect(x,374,20,34);c.fillRect(x,420,20,34)}
    c.restore();c.strokeStyle=line;c.lineWidth=8;mouth();c.stroke();
    c.fillStyle=fang;c.lineWidth=4;
    for(const d of [-1,1]){c.save();c.translate(256,0);c.scale(d,1);path(64,440,66,400,82,366,98,404,92,444);c.fill();c.stroke();c.restore()}
    c.strokeStyle=dark;c.lineWidth=6;c.beginPath();c.moveTo(216,480);c.quadraticCurveTo(256,466,296,480);c.stroke();
  }
};
function paintFace({skin:tones,temple,eye,brow,nose,planes,mouth,mask,blush,scars,scar,line}){
  const canvas=globalThis.document?.createElement?.("canvas"),c=canvas?.getContext?.("2d");
  if(!c)return null;   // simulation without a page
  canvas.width=canvas.height=512;
  const path=(...p)=>{c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=4)c.quadraticCurveTo(p[i],p[i+1],p[i+2],p[i+3]);c.closePath()};
  const skin=c.createLinearGradient(0,60,0,330);
  skin.addColorStop(0,tones[0]);skin.addColorStop(.35,tones[1]);skin.addColorStop(1,tones[2]);
  c.fillStyle=skin;c.fillRect(0,0,512,512);
  // Shade under the headwear and at the temples.
  for(const x of [0,512]){const g=c.createRadialGradient(x,240,30,x,240,150);g.addColorStop(0,temple);g.addColorStop(1,temple+"00");c.fillStyle=g;c.fillRect(0,0,512,512)}
  if(blush)for(const x of [130,382]){const g=c.createRadialGradient(x,326,4,x,326,58);g.addColorStop(0,blush+"88");g.addColorStop(1,blush+"00");c.fillStyle=g;c.fillRect(x-60,266,120,120)}
  const shape=eyeShapes[eye.shape];
  for(const d of [-1,1]){
    c.save();c.translate(256,0);c.scale(d,1);
    const white=()=>path(...shape.white);
    c.fillStyle=eye.socket;path(...shape.socket);c.globalAlpha=.35;c.fill();c.globalAlpha=1;
    white();c.fillStyle=eye.white;c.fill();
    c.save();white();c.clip();
    const iris=c.createLinearGradient(0,190,0,290);
    iris.addColorStop(0,eye.iris[0]);iris.addColorStop(.42,eye.iris[1]);iris.addColorStop(1,eye.iris[2]);
    c.fillStyle=eye.ring;c.beginPath();c.ellipse(86,238,39,50,0,0,7);c.fill();
    c.fillStyle=iris;c.beginPath();c.ellipse(86,239,33,44,0,0,7);c.fill();
    c.fillStyle=eye.pupil;c.beginPath();c.ellipse(86,236,13,22,0,0,7);c.fill();
    c.fillStyle=eye.glow;c.beginPath();c.ellipse(86,268,19,9,0,0,7);c.fill();
    c.fillStyle=eye.shade;c.fillRect(0,180,200,24);
    c.restore();
    // Highlights are placed for one light, so they are not mirrored.
    c.fillStyle="#ffffff";c.beginPath();c.ellipse(86-d*13,220,11,14,0,0,7);c.fill();c.beginPath();c.ellipse(86+d*13,257,5,6,0,0,7);c.fill();
    // Upper lashes, a thin lower lid, then the brow.
    c.fillStyle=eye.lash;for(const lash of shape.lash){path(...lash);c.fill()}
    const [x,y,...rest]=shape.lid;
    c.strokeStyle=eye.lid;c.lineWidth=5;c.lineCap="round";c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(...rest);c.stroke();
    c.fillStyle=brow.tint;path(...browShapes[brow.shape]);c.fill();
    if(brow.lit){c.strokeStyle=brow.lit;c.lineWidth=5;for(const k of [0,1,2]){c.beginPath();c.moveTo(48+k*42,196-k*17);c.quadraticCurveTo(74+k*42,172-k*14,92+k*40,160-k*9);c.stroke()}}
    c.restore();
  }
  c.lineCap="round";
  if(planes){
    // A weathered face: hollow cheeks, a lit cheekbone, and a straight broad nose modelled in light and shade.
    for(const d of [-1,1]){
      c.save();c.translate(256,0);c.scale(d,1);
      c.fillStyle=planes.shade;c.globalAlpha=.4;path(224,304,150,330,84,322,120,350,150,400,210,390,224,304);c.fill();
      c.globalAlpha=.5;path(14,214,26,262,24,300,44,316,40,338,24,346,6,340,16,300,14,214);c.fill();
      c.fillStyle=planes.light;c.globalAlpha=.4;path(66,308,120,312,176,288,130,328,66,308);c.fill();
      c.restore();
    }
    c.fillStyle=planes.light;c.globalAlpha=.55;path(248,226,256,222,264,226,268,290,266,322,256,330,246,322,244,290,248,226);c.fill();c.globalAlpha=1;
    c.strokeStyle=planes.shade;c.lineWidth=6;c.beginPath();c.moveTo(214,334);c.quadraticCurveTo(222,350,242,344);c.quadraticCurveTo(256,354,270,344);c.quadraticCurveTo(290,350,298,334);c.stroke();
  }else if(nose){c.strokeStyle=nose;c.lineWidth=5;c.beginPath();c.moveTo(262,292);c.quadraticCurveTo(274,330,268,338);c.quadraticCurveTo(258,344,246,338);c.stroke()}
  if(scars){c.strokeStyle=scar;for(const [x,y,tx,ty,w] of scars){c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(tx,ty);c.stroke()}}
  if(mouth)mouths[mouth.shape](c,mouth);
  if(mask)masks[mask.style](c,path,mask);
  if(line){c.strokeStyle=line;c.lineWidth=14;c.beginPath();c.moveTo(0,512);c.lineTo(512,512);c.stroke()}   // the jaw's own contour
  const map=new CanvasTexture(canvas);map.colorSpace=SRGB;map.anisotropy=4;return map;
}
// One inverted hull for the figure. Head and chest vertices are bound to their own bone inside the body's
// skeleton, so the hull follows head, chest and torso in a single draw.
const contourWidth={head:.017,chest:.018,body:.016};
function contourShape(body,parts){
  const position=[],joints=[],weights=[],p=new Vec();
  const skinI=body.geometry.attributes.skinIndex,skinW=body.geometry.attributes.skinWeight;
  const hull=(g,width,write)=>{
    const from=g.attributes.position,n=g.attributes.normal,sums=new Map(),count=(g.index?.count??from.count)-(g.userData.unlined||0);
    for(let i=0;i<from.count;i++){
      const k=spot(g,i),sum=sums.get(k)??[0,0,0];
      sum[0]+=n.getX(i);sum[1]+=n.getY(i);sum[2]+=n.getZ(i);sums.set(k,sum);
    }
    for(let i=0;i<count;i++){
      const at=g.index?g.index.getX(i):i,[x,y,z]=sums.get(spot(g,at)),l=(Math.hypot(x,y,z)||1)/width;
      write(p.set(from.getX(at)+x/l,from.getY(at)+y/l,from.getZ(at)+z/l),at);
    }
  };
  hull(body.geometry,contourWidth.body,(v,i)=>{
    position.push(v.x,v.y,v.z);joints.push(skinI.getX(i),skinI.getY(i),skinI.getZ(i),skinI.getW(i));weights.push(skinW.getX(i),skinW.getY(i),skinW.getZ(i),skinW.getW(i));
  });
  for(const [bone,g] of parts){
    const joint=body.skeleton.bones.findIndex(b=>b.name===bone);if(joint<0)continue;
    const toBind=body.skeleton.boneInverses[joint].clone().multiply(body.bindMatrix).invert();
    hull(g,contourWidth[bone],v=>{v.applyMatrix4(toBind);position.push(v.x,v.y,v.z);joints.push(joint,0,0,0);weights.push(1,0,0,0)});
  }
  const out=new Geometry();
  out.setAttribute("position",new Attribute(new Float32Array(position),3));
  out.setAttribute("skinIndex",new Attribute(new Uint16Array(joints),4));
  out.setAttribute("skinWeight",new Attribute(new Float32Array(weights),4));
  out.computeBoundingSphere();return out;
}
// The contour already draws the silhouette. The edge light on top of it would bleach these soft dark surfaces.
const plainPatch=()=>{};plainPatch.edge=true;plainPatch.aim=()=>{};
const inked=material=>{material.onBeforeCompile=plainPatch;material.roughness=.82;material.metalness=.04};
// The plate, the painted faces and the hulls are shared by the heroes on screen. The wardrobe closes one preview
// before it opens the next, so the last few that nobody wears stay ready. Older ones are freed.
const lent=new Map(),sparesKept=12;
function borrow(key,make){
  const kept=lent.get(key)??{item:make(),users:0};
  kept.users++;lent.set(key,kept);return kept.item;
}
function giveBack(key){
  const kept=lent.get(key);
  if(!kept||--kept.users)return;
  lent.delete(key);lent.set(key,kept);   // the newest spare goes last
  clearIdentitySpares(sparesKept);
}
export const identitySpares=()=>[...lent].filter(([,{users}])=>!users).map(([key])=>key);
// Frees the oldest spares beyond `keep`. Without a number all of them go, as when the drawing surface is lost.
export function clearIdentitySpares(keep=0){
  const spares=identitySpares();
  for(const key of spares.slice(0,Math.max(0,spares.length-keep))){lent.get(key).item?.dispose();lent.delete(key)}
}
// The cached shapes outlive the hero who wore them. Lets go of the lost surface's buffers and keeps the arrays to draw from again.
export function releaseShapes(){for(const shape of shapes.values())shape.dispose()}
export const identityLoans=()=>[...lent].filter(([,{users}])=>users).map(([key,{users}])=>[key,users]);
function dressIdentity(unit){
  const spec=IDENTITY[unit.job],head=unit.rig.getObjectByName("head"),chest=unit.rig.getObjectByName("chest"),hair=head?.getObjectByName("guild-locks");
  let body=null,skull=null;
  unit.rig.traverse(part=>{if(part.isSkinnedMesh){if(/_Body$/.test(part.name))body=part;if(/_Head$/.test(part.name))skull=part}});
  if(!hair||!body)return;
  hair.castShadow=true;
  const collar=chest.getObjectByName("guild-collar");
  for(const part of [hair,collar]){inked(part.material);if(spec.glow!==undefined)part.material.emissiveIntensity=spec.glow}
  const {jaw=.74}=spec.face,plate="face-plate-"+jaw,paint="face-paint-"+unit.job,map=borrow(paint,()=>paintFace(spec.face));
  const face=new Mesh(borrow(plate,()=>plateShape(jaw)),new Standard({map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.34,roughness:.85}));
  if(!map)face.material.color.set(spec.face.skin[1]),face.material.emissive.set(0);
  inked(face.material);face.name="identity-face";head.add(face);
  // Listed with the body's materials, so a hit lights the painted face as it did the skull underneath.
  Object.assign(face.material.userData,{owned:true,face:true,baseEm:face.material.emissive.clone(),baseEmI:face.material.emissiveIntensity});
  unit.mats.push(face.material);
  unit.identity={head,chest,hair,collar,skull,body,face,plate,paint,ratio:spec.headRatio,outline:spec.outline,contour:null,key:"",stale:true,
    look:{long:unit.heroId==="noura",covered:false,glasses:false,plated:false,padded:false,dressed:false,helmed:false,domed:false}};
  // How high the marker over the hero floats. Worked out once, it is read on every frame.
  const tall=spec.view&&outlineOf(unit);
  unit.identity.top=tall?tall.rise+tall.slices[0].y*tall.k+.08:0;
  if(skull)skull.visible=false;
  head.scale.setScalar(spec.headRatio);
}
// Armour comes and goes at any time, so the bones themselves are asked, once per pose.
function forged(bone,name){
  for(const part of bone.children)if(part.name===name)return part;
  return null;
}
// Cut the shapes and the contour once the outfit is settled: a new hero gets its hat and armour right after its hood.
function settle(unit){
  const own=unit.identity,{look}=own,helm=look.covered?null:forged(own.head,"gear-0"),suit=unit.suitShape||0;
  const plated=!!forged(own.chest,"gear-1"),padded=suit===2||suit===3,dressed=suit>0,helmed=!!helm,domed=!!helm?.userData.closed;
  if(plated!==look.plated||padded!==look.padded||dressed!==look.dressed||helmed!==look.helmed||domed!==look.domed){
    look.plated=plated;look.padded=padded;look.dressed=dressed;look.helmed=helmed;look.domed=domed;own.stale=true;
  }
  if(!own.stale)return;
  own.stale=false;
  const top=shapeFor(unit.job,"head",look),front=shapeFor(unit.job,"chest",look);
  own.hair.geometry=top.geometry;own.collar.geometry=front.geometry;
  const next="contour-"+unit.heroId+"-"+top.key+"-"+front.key;
  if(own.key===next)return;
  const hull=borrow(next,()=>contourShape(own.body,[["head",top.geometry],["chest",front.geometry]]));
  if(own.contour)own.contour.geometry=hull;
  else{
    // The copy shares the live skeleton. `cpuDisplay` keeps it out of cloned reflections of the hero.
    const contour=own.contour=own.body.clone(false);
    contour.geometry=hull;
    contour.name="identity-contour";contour.castShadow=contour.receiveShadow=false;contour.frustumCulled=false;contour.userData={cpuDisplay:true};
    contour.material=new Basic({color:own.outline,side:BackSide});contour.material.userData.owned=true;
    own.body.parent.add(contour);
  }
  if(own.key)giveBack(own.key);
  own.key=next;
}
// Around the animation step: clips own the head bone's scale, so it is handed back at 1 and enlarged afterwards.
// Every hero is posed before it is drawn, so one that never visited the wardrobe gets its contour here.
export function identityPose(unit,after){
  const own=unit.identity;if(!own)return;
  own.head.scale.setScalar(after?own.ratio:1);
  if(after)settle(unit);
}
// The last step of a pose, once the body is bent and the hat has swayed: what a costume rests on the hero follows.
export function identityWear(unit,dt){
  if(unit.harness)seatHarness(unit,dt);
  if(unit.crown&&unit.identity)unit.crown.group.position.y=crownTop(unit);
}
// Another hero takes over this rig, or the unit leaves for good.
export function undressIdentity(unit){
  const own=unit.identity;if(!own)return;
  unit.identity=null;
  own.head.scale.setScalar(1);if(own.skull)own.skull.visible=true;
  const listed=unit.mats.indexOf(own.face.material);if(listed>=0)unit.mats.splice(listed,1);
  for(const part of [own.face,own.contour])if(part){part.removeFromParent();part.material.dispose()}
  for(const key of [own.plate,own.paint,own.key])if(key)giveBack(key);
}

// ---- what the rest of the game needs to know about the larger heads
export const identityDye=job=>identityOf(job)?.dye;
export const hasIdentity=job=>!!identityOf(job);
export const plateSeat=job=>identityOf(job)?.seat;
// Head bone height and size at rest, before the hero's own scale, for each of the three bodies.
const frames={rashid:[.866,.697],tariq:[.922,.742],noura:[.703,.566]};
// The outline of the bare headwear, [distance from the middle axis, height] at rest, highest first.
const outlines=new WeakMap();
function outlineOf(unit){
  const spec=identityOf(unit.job),frame=frames[unit.heroId];
  if(!spec||!frame)return null;
  const {geometry}=shapeFor(unit.job,"head",{long:unit.heroId==="noura"}),[rise,size]=frame,k=size*spec.headRatio;
  let slices=outlines.get(geometry);
  if(!slices){
    const p=geometry.attributes.position,rows=new Map();
    for(let i=0;i<p.count;i++){
      const y=p.getY(i),row=Math.ceil(y*25),x=p.getX(i),z=p.getZ(i),kept=rows.get(row)??{y,out:0,near:9};
      kept.y=Math.max(kept.y,y);kept.out=Math.max(kept.out,Math.hypot(x,z));kept.near=Math.min(kept.near,Math.hypot(x,z));
      rows.set(row,kept);
    }
    outlines.set(geometry,slices=[...rows.values()].sort((a,b)=>b.y-a.y));
  }
  return {k,rise,slices};
}
// Where a portrait looks and from how far. Null for a hero whose portrait stays as it always was.
export function identityFrame(unit){
  const view=identityOf(unit.job)?.view,own=view&&outlineOf(unit);
  if(!own)return null;
  return {aim:own.rise+own.k*view[0],distance:own.k*view[1]};
}
// Where a costume's pieces go on these heroes: out from under the headwear, each side held by a strut that starts at
// the body. A side starts as close to the middle as `x`, at one of the `heights`, whichever keeps it nearest.
// The strut of the wings starts deep inside the back, that of a shoulder piece at `inner`. `chest` is the height and size of the chest bone at rest.
const berths={
  rashid:{root:{x:.34,z:-.2,heights:[.42,.54],strut:[.08,.5,-.1]},shoulder:{x:.56,heights:[.52,.62],strut:[.4,.58],inner:.16},spike:.05,halo:-.08,chest:[.661,.6973]},
  tariq:{root:{x:.38,z:-.2,heights:[.44,.58],strut:[.08,.5,-.1]},shoulder:{x:.6,heights:[.5,.62],strut:[.48,.54],inner:.18},spike:.05,halo:-.08,chest:[.7035,.7423]},
  noura:{root:{x:.28,z:-.18,heights:[.34,.46],strut:[.06,.4,-.07]},shoulder:{x:.45,heights:[.4,.5],strut:[.36,.44],inner:.12},spike:.04,halo:0,chest:[.5365,.5661]}
};
// The views a costume is shown from: ahead, behind and a turn to either side of both. A camera stands `far` away at
// eye height, so whatever is nearer to it looks larger, and the beard hides more than its own width.
const views=[0,.32,-.32].flatMap(a=>[a,a+Math.PI]).map(a=>[Math.cos(a),Math.sin(a)]),far=4.4,eyeLine=1.6;
// Walks over every point of the head that stands in front of a piece at depth z beside the hero, and tells where it
// falls on that piece: how far out from the middle, and at which height.
function shadows(geometry,k,rise,z,visit){
  const p=geometry.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i)*k,y=rise+p.getY(i)*k,depth=p.getZ(i)*k;
    for(const [c,s] of views){
      // Follow the line of sight on to the upright plane at z.
      const t=(z-depth)/(depth-far*c);
      if(t<0)continue;
      visit(Math.abs(x+(x-far*s)*t),y+(y-eyeLine)*t);
    }
  }
}
// How far out a piece must start for the head never to cover it. It fills the heights low to high there, and rises and
// falls by `lean` for every step further out.
function clearance(own,low,high,z,lean){
  let out=0;
  shadows(own.worn,own.k,own.rise,z,(x,y)=>{out=Math.max(out,x-Math.max(0,y-high,low-y)/lean)});
  return out;
}
// The height in the allowed range where a piece can start closest to the body.
function closest(heights,least,start){
  let best=null;
  for(let i=0;i<=4;i++){
    const y=heights[1]+(heights[0]-heights[1])*i/4,x=Math.max(least,start(y));
    if(!best||x<best[0]-.01)best=[x,y];
  }
  return best;
}
// Pieces held by the body follow the chest as it moves. Their group keeps the places it was given for the hero at
// rest, and is carried by however far the chest has gone from there. The point `at`, where the struts are fixed, stays
// exactly in place on the body. Of the chest's bend the group takes the share `bend`: broad wings would sweep the
// floor in a deep strike. A fallen hero takes them all the way down.
export function harness(unit,group,at,bend){
  const [y,size]=berths[unit.heroId].chest,rest=group.clone(false);
  rest.position.set(0,y,0);rest.rotation.set(0,.0864,0);rest.scale.setScalar(size);rest.updateMatrix();
  unit.harness={group,at:new Vec(0,...at),bend,share:bend,chest:unit.rig.getObjectByName("chest"),back:rest.matrix.invert(),moved:rest.matrix.clone(),twist:rest.quaternion.clone(),still:group.quaternion.clone()};
  seatHarness(unit,0);
}
function seatHarness(unit,dt){
  const own=unit.harness,{group,chest,at,back,moved,twist,still}=own,{quaternion:lean,position,scale}=group;
  own.share+=((unit.alive?own.bend:1)-own.share)*Math.min(1,Math.max(0,dt)*8);
  moved.copy(back);
  for(let bone=chest;bone!==unit.root;bone=bone.parent){bone.updateMatrix();moved.premultiply(bone.matrix)}
  moved.decompose(position,lean,scale);
  if(own.share<.999){
    // Split the turn around the upright axis from the bend, and soften the bend alone.
    const size=Math.hypot(lean.y,lean.w);
    if(size>1e-4)twist.set(0,lean.y/size,0,lean.w/size);else twist.copy(still);
    lean.multiply(twist.invert()).slerp(still,1-own.share).multiply(twist.invert());
  }
  const x=at.x,y=at.y,z=at.z;
  at.applyMatrix4(moved);position.copy(at);
  at.set(x,y,z).multiply(scale).applyQuaternion(lean);position.sub(at);at.set(x,y,z);
}
// A shoulder strut leaves the arm at `strut`. It is carried on inwards along its own line until it is inside the trunk.
const inward=({strut:[x,y],inner},[tx,ty])=>[inner,y+(ty-y)/(tx-.1-x)*(inner-x)];
const placed=new WeakMap();
// The ring's tube is part of its size: Kt.ring in game.js, .78 to the middle of the tube and .035 more to its edge.
const tube=1+.035/.78,floor=.02;
// Null leaves the usual places: for heroes without an identity, and in a simulation that draws nothing.
export function costumeBerth(unit){
  const own=unit.identity&&outlineOf(unit);if(!own)return null;
  own.worn=shapeFor(unit.job,"head",{long:unit.heroId==="noura",padded:true,dressed:true}).geometry;
  const kept=placed.get(own.worn)?.[unit.heroId];
  if(kept)return kept;
  const {k,rise}=own,{root:back,shoulder:side,spike,halo}=berths[unit.heroId];
  const root=closest(back.heights,back.x,y=>clearance(own,y-.08,y+.09,back.z,.42)+.02);
  const shoulder=closest(side.heights,side.x,y=>clearance(own,y-.1,y+.14,0,1.2)+.1);
  // The ring behind the head passes around it. It rises when it would otherwise grow past the ground.
  // Its lowest stretch lies on the floor behind the hero, where a long beard always hangs in front.
  let middle=rise+k*.45-.05,ring;
  do{middle+=.05;ring=.57;shadows(own.worn,k,rise,-.48,(x,y)=>{if(y>.3)ring=Math.max(ring,Math.hypot(x,y-middle)+.06)})}while(ring*tube>middle-floor&&middle<1.75);
  const berth={root:[...root,back.z],shoulder,spike,strut:{root:back.strut,shoulder:[...inward(side,shoulder),0]},
    halo:[root[0]+.46,root[1]+halo],ring:{y:middle,r:Math.min(ring,(middle-floor)/tube)}};
  placed.set(own.worn,{...placed.get(own.worn),[unit.heroId]:berth});
  return berth;
}
// A floating crown hovers over whatever the hero really wears: its own headwear, a wardrobe hat or a forged helm.
// Those come and go after the costume is on, so the pose asks every time and only a change is worked out again.
const crownRoom=.44,tops=new WeakMap();
// The highest point of a piece inside the crown's width. Large facets are sampled, their corners alone would miss it.
function topUnder(geometry,matrix,k,rise){
  const p=geometry.attributes.position,index=geometry.index,count=index?.count??p.count,a=new Vec(),b=new Vec(),c=new Vec(),q=new Vec();
  let top=0;
  for(let i=0;i<count;i+=3){
    [a,b,c].forEach((v,j)=>{v.fromBufferAttribute(p,index?index.getX(i+j):i+j);if(matrix)v.applyMatrix4(matrix)});
    if(rise+Math.max(a.y,b.y,c.y)*k<=top)continue;
    for(let m=0;m<=6;m++)for(let n=0;n<=6-m;n++){
      q.copy(a).multiplyScalar(m/6).addScaledVector(b,n/6).addScaledVector(c,(6-m-n)/6);
      if(Math.hypot(q.x,q.z)*k<crownRoom)top=Math.max(top,rise+q.y*k);
    }
  }
  return top;
}
// Where the crown floats. `swell` is how far the hat has grown in its equip bounce, by default what it is right now.
export function crownTop(unit,swell){
  const own=unit.identity,crown=unit.crown,helm=forged(own.head,"gear-0");let hat=null;
  for(const part of unit.finishing||[])if(part.userData.rest?.slot==="hat")hat=part;
  // The player's own size, tilt and turn live on a parent of the hat.
  const rest=hat?.userData.rest,hold=hat?.parent?.name==="style-fit"?hat.parent:null;
  const size=hold?hold.scale.x:1,tilt=hold?hold.rotation.x:0,turn=hold?hold.rotation.y:0,hair=own.hair.geometry;
  if(crown.hair!==hair||crown.hat!==hat||crown.helm!==helm||crown.size!==size||crown.tilt!==tilt||crown.turn!==turn)
    Object.assign(crown,{hair,hat,helm,size,tilt,turn,tops:[]});
  // Room for the bounce is worked out in steps, and the crown rises and falls smoothly between them.
  const step=hat?Math.max(0,swell??hat.scale.x/rest.size-1)/.03:0,low=Math.floor(step+1e-6),part=Math.max(0,step-low);
  return part?mix(crownStep(unit,low),crownStep(unit,low+1),part):crownStep(unit,low);
}
function crownStep(unit,step){
  const own=unit.identity,{hair,hat,helm,tops:kept,usual}=unit.crown;
  if(kept[step]!==undefined)return kept[step];
  const [rise,size]=frames[unit.heroId],k=size*own.ratio;
  let bare=tops.get(hair);
  if(!bare)tops.set(hair,bare={});
  if(bare[unit.heroId]===undefined){
    let top=topUnder(hair,null,k,rise)+.09;
    // Seen from the front or the back, nothing that rises before it may cover it either.
    for(const z of [-.34,.34])shadows(hair,k,rise,z,(x,y)=>{if(x<crownRoom)top=Math.max(top,y+.05)});
    bare[unit.heroId]=top;
  }
  let top=Math.max(usual,bare[unit.heroId]);
  for(const part of [hat,helm])if(part){
    // At rest, without the sway.
    const still=part.clone(false);
    if(part===hat){const {rest}=hat.userData;still.position.y=rest.y;still.rotation.set(rest.x,0,0);still.scale.setScalar(rest.size*(1+step*.03))}
    still.updateMatrix();
    if(part.parent.name==="style-fit"){part.parent.updateMatrix();still.matrix.premultiply(part.parent.matrix)}
    top=Math.max(top,topUnder(part.geometry,still.matrix,k,rise)+.09);
  }
  return kept[step]=top;
}
