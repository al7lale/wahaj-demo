// Solar guild armor. Units match the original GLB chest and hand sockets.
// Geometry is immutable, shared across rounds. Every mesh owns its material,
// as individual hero loadouts, relics and boss variants tint independently.
import {
  Et as Geometry, yt as Attribute, We as Standard, ie as Color,
  at as DoubleSide, Ot as BackSide, $t as Additive, De as Basic, ne as Mesh, hi as CanvasTexture, gt as SRGB, R as Vec
} from "./three-runtime.js";
import {freeMaterials,ownShadow} from "./steady.js";
import {lit as surfaced} from "./radiance.js";
import {finish} from "./surfaces.js";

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
  const material=surfaced(new Standard({
    vertexColors:true, side:DoubleSide, emissive:accent, emissiveIntensity:.08
  }),name==="guild-locks"?"leather":name==="guild-thread"?"cloth":"metal");
  material.userData[forged?"forged":"owned"]=true;
  const decoration=new Mesh(shapes.get(key),material);
  decoration.name=name;
  parent.add(decoration);
}

// Whether this is the woman of the pair. The lyre player keeps her frame for both, and the game marks the man as `boy`.
const herOf=unit=>unit.heroId==="noura"&&!unit.boy;
// The party server poses heroes but never draws them, so theirs carry an empty shape instead of painted parts.
export const drawn=()=>!!globalThis.document;
const unseen=()=>{const g=new Geometry();g.setAttribute("position",new Attribute(new Float32Array(0),3));return g};
export function equipInsignia(unit,job){
  if(!Object.hasOwn(guilds,job))return;
  const long=herOf(unit),own=hasIdentity(job),painted=own&&drawn(),blank=own&&!painted&&"unseen-"+job+long;
  mount(unit.rig.getObjectByName("chest"),"guild-collar",blank||(own?shapeFor(job,"chest",{long}).key:"collar-"+job),()=>blank?unseen():armor(job),unit.accent);
  if(job!=="boss"){
    const crest=unit.rig.getObjectByName("crest");
    if(crest)crest.visible=!own&&!customHat.has(job);
    mount(unit.rig.getObjectByName("head"),"guild-locks",blank||(own?shapeFor(job,"head",{long}).key:"locks-"+job+long),()=>blank?unseen():locks(job,long),unit.accent);
    if(painted)dressIdentity(unit);   // its contour waits for the first pose, when hat and armour are on too
  }
  if(unit.cape)mount(unit.cape,"guild-thread","thread-"+job,()=>embroidery(job),unit.accent);
  const thread=unit.identity&&identityOf(job).thread&&unit.cape?.getObjectByName("guild-thread");
  if(thread){thread.material.color.set(identityOf(job).thread);thread.material.emissiveIntensity=.03;thread.material.roughness=.8;grimLight(thread.material,job)}
}

// Re-cut the hair around a wardrobe hat or glasses, so the head never wears two hats at once.
export function fitHeadgear(unit,look){
  const head=unit.rig.getObjectByName("head"),hair=head?.getObjectByName("guild-locks"),job=unit.job;
  if(!hair||!Object.hasOwn(guilds,job))return;
  const long=herOf(unit),covered=!!look.covered,glasses=!!look.glasses,own=hasIdentity(job);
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
//          long     the hero is the woman of the pair; for the head only
//          helmed   a forged helm is worn: its ring and emblem take the brow; `domed` when it also closes over the top
//   loose  hair that gathers in under a costume, down to this share of its width, to leave the pieces their room
//   tuck   this shell draws in a little under a forged helm; aside moves a part out of the helm's way
//   flat   cut stones and metal that keep hard facets, listed after the soft parts
//   bare   flat, and without a contour line; these come last
// Colours: dye tints the body cloth, outline the contour. view is the portrait: the height it looks at and its
// distance, both in head units. seat moves a forged breastplate down and forward, out from under a mask or beard. A hero without a view keeps the usual studio picture.
// A hooded hero has `eyes` instead of a painted face: two burning slits in a darkness no lamp reaches. grim is a darker hero's own stepped
// light with an edge light, wear how much the cut facets differ in tone, metal the [roughness, metalness] of the plates, thread the tone of the cape's embroidery.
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
// Tips a hat back around the nape, so that the eyes show from the height of the combat camera.
const tipped=(angle,parts)=>{
  const c=Math.cos(angle),s=Math.sin(angle),turn=([x,y,z])=>[x,.6+(y-.6)*c+(z+.84)*s,-.84+(z+.84)*c-(y-.6)*s];
  return parts.map(part=>({...part,...Object.fromEntries(["from","bend","to","at"].filter(k=>part[k]).map(k=>[k,turn(part[k])])),
    ...(Array.isArray(part.points)?{points:part.points.map(turn)}:{}),...(part.cols?{cols:part.cols.map(col=>col.map(turn))}:{})}));
};
const wrap=(wide,close,shade)=>[{kind:"rings",skip:"plated",turns:wide,shade},{kind:"rings",only:"plated",turns:close,shade}];

// The mage's brim, short enough to leave the face in the light.
const brim=drop=>[[.72,.55,0,0,0x17307c],[.7,.8,-.03,0,0x17307c],[.69,.94,-.04,0,0x1c3f9c],[.715,.97,-.04,0,0x9fd8ff],[.74,.94,-.04,0,0x58a6f6],[.77,.78,-.03,0,0x2a62d4],[.8,.65,-.02,0,0x2a62d4]].map(([y,...rest])=>[y-drop,...rest]);
const crown=[[.94,.545,-.03,0,0x2353c0],[1.08,.4,-.05,0,0x2a62d4],[1.23,.275,-.09,0,0x3a7ce8,-.02],[1.37,.185,-.13,0,0x2a62d4,-.08],[1.47,.125,-.17,0,0x3a7ce8,-.17],[1.49,.08,-.2,0,0x58a6f6,-.29],[1.42,0,-.23,0,0x9fd8ff,-.42]];

// Worn black steel, dusk cloth and lilac hair.
const iron=0x443c5c, ironLit=0x5f5480, ironDeep=0x29233f, scuff=0x9a8dba, dusk=0x5e3596, duskDeep=0x371f5c, violet=0x7647b4, violetLit=0xa27cd8, hood=0x3b2562, hoodLit=0x4d327c, hoodDeep=0x371c4f, lilac=0x8f7fb8, lilacLit=0xc6b9e6, lilacDeep=0x5b4d85;
// Forest cloth and leaves, wine-red felt, linen, teal silk, brown hair.
const forest=0x235a2b, forestLit=0x2f7038, leafDeep=0x2c6226, leaf=0x4a9a2c, leafLit=0x7cc436, wine=0x9c1626, wineLit=0xb82230, wineDeep=0x5c0c18, linen=0xe2d6c4, linenLit=0xf6eee0, linenDeep=0xb8a68e, teal=0x149a92, tealLit=0x24bcae, tealDeep=0x0c6a68, bark=0x4e3024, barkLit=0x5f3c2e;
// What the last six heroes share. Soft parts, cut stones and unlined stones have to come in this order.
const ordered=parts=>[0,1,2].flatMap(k=>parts.filter(p=>(p.bare?2:p.flat?1:0)===k));
// A cut stone in its setting: size is [half width, half height] of the stone.
const stone=([x,y,z],[w,h],tint,spark,skip,setting=goldLit)=>[
  {kind:"jewel",flat:true,skip,at:[x,y,z],size:[w*1.5,h*1.45,.06],tint:setting},
  {kind:"jewel",bare:true,skip,at:[x,y,z+.045],size:[w,h,.07],tint},
  {kind:"jewel",bare:true,skip,at:[x,y+h*.24,z+.1],size:[w*.36,h*.36,.03],tint:spark}];
const pearl=(x,y,z,r,more,tint=0xfffaf2,shade=0xe6d8e0)=>({kind:"lathe",at:[x,y,z],depth:1,count:6,rows:[[-r,0,shade],[-r*.6,r*.8,shade],[r*.3,r,tint],[r,0,tint]],...more});
// Locks on both sides of the head: [root, bend, tip, width], in [dark, light, tip colour].
const mane=(rows,[dark,light,tip],more)=>rows.map(([from,bend,to,w],i)=>({kind:"strand",pair:true,loose:.8,from,bend,to,w,t:.055,tint:i%2?light:dark,tip:to[2]<-.3?light:tip,steps:i>2?4:5,...more}));
// Corners [right, up] on a plane before the face, turned by `turn` to one side.
const onFace=([x,y,z],turn,list)=>list.map(([u,v])=>[x+u*Math.cos(turn),y+v,z-u*Math.sin(turn)]);
// A pointed mirror in a gold frame, standing on the round of the head at angle a and turned a little to the side.
const shard=(a,y,r,w,h,lean,turn,skip)=>{
  const s=Math.sin(turn),c=Math.cos(turn),at=(u,v,k)=>[r*Math.sin(a)+k*s+u*c+v*lean,y+v,r*Math.cos(a)+k*c-u*s];
  const outline=(k,q)=>[[0,-h*.75],[w,-h*.2],[w*.85,h*.55],[0,h*1.15],[-w*.85,h*.35],[-w,-h*.25]].map(([u,v])=>at(u*k,v*k+h*.12*(1-k),q));
  return [{kind:"plate",flat:true,pair:true,skip,both:true,out:[s,.1,c],rise:.035,bevel:.3,tint:gold,edge:goldLit,points:outline(1,0)},
    {kind:"plate",bare:true,pair:true,skip,both:true,out:[s,.1,c],rise:.05,bevel:.4,tint:0xc4a4ff,edge:0x7a3ad8,points:outline(.8,0)}];
};
const belt=(dark,mid,trim)=>({kind:"lathe",at:[0,-.39,.005],depth:.93,count:14,rows:[[-.075,.39,dark],[-.07,.44,dark],[-.045,.455,trim],[-.028,.452,mid],[.045,.452,mid],[.065,.442,trim],[.08,.39,dark]]});
const buckle=([x,y,z],w,h,skip)=>[{kind:"plate",flat:true,skip,out:[0,0,1],rise:.045,bevel:.3,tint:0x2a1c24,edge:goldLit,points:[[x-w,y+h,z-.02],[x+w,y+h,z-.02],[x+w,y-h,z-.02],[x-w,y-h,z-.02]]}];
const pauldrons=([low,mid,top])=>[[.39,.01,1],[.365,.11,.8]].map(([x,y,k])=>({kind:"lathe",skip:"plated padded",pair:true,at:[x,y,0],depth:1.15,count:9,
  rows:[[-.1,0,low],[-.08,.225*k,goldDeep],[-.018,.232*k,goldLit],[-.008,.213*k,low],[.06,.17*k,mid],[.11,.085*k,top],[.125,0,top]]}));
// Coat skirts, open in front and behind.
const skirts=(tint,other,edge,{low=-.76}={})=>({kind:"flap",pair:true,cols:[[[.09,low-.02,.42],[.1,-.42,.41]],[[.28,low,.38],[.32,-.42,.32]],[[.46,low+.04,.16],[.44,-.42,.1]],[[.44,low,-.2],[.4,-.42,-.18]],[[.08,low-.04,-.42],[.08,-.42,-.38]]],thick:.03,tint,other,edge,pipe:.018});
// Tousled hair: rings of tufts that leave the hair all around, [count, first angle, last angle, [root, bend, tip as radius and height], width].
// `sweep` blows the tips to one side. No two tufts are alike, but every cut is the same again.
const tousled=(rings,sweep,[dark,light,tip])=>rings.flatMap(([n,a,b,line,w],row)=>Array.from({length:n},(_,i)=>{
  const roll=k=>{const v=Math.sin((row*7+i)*12.9898+k*78.233)*43758.5453;return v-Math.floor(v)-.5},q=mix(a,b,i/(n-1))+roll(1)*.25,long=1+roll(2)*.36;
  const [from,bend,to]=line.map(([r,y],k)=>{const t=q+(k>1?roll(3)*.5:0);return [r*Math.sin(t)+(k>1?sweep[0]*long:0),y+(k>1?roll(2)*.36:0),r*Math.cos(t)+(k>1?sweep[1]*long:0)]});
  return {kind:"strand",skip:"covered helmed",from,bend,to,w:w*(1+roll(4)*.4),t:.08,root:1,tint:(i+row)%2?light:dark,tip,steps:4};
}));
// Long hair closed behind, under the separate locks.
const veil=(dark,light)=>({kind:"shell",only:"long",skip:"dressed plated",n:12,lining:dark,edge:dark,rows:[[-.5,.55,-.16,1.95,dark],[-.2,.63,-.12,1.8,light],[.24,.6,-.04,1.6,dark]]});
// The part of a headband that goes around behind.
const back=(lo,hi,right)=>right?[1.7,2.2,2.7,Math.PI].map(a=>[a,lo,hi]):[-Math.PI,-2.7,-2.2,-1.7].map(a=>[a,lo,hi]);
// A breaking wave on one side of the head: the blue swell, a lighter band of water, and foam that tears into fingers.
const breaker=(side,k)=>{
  const at=list=>list.map(([x,y,z])=>[side*(.12+x*k),.88+y*k,z]),skip="covered helmed";
  return [
    {kind:"tube",skip,points:at([[0,-.06,.44],[.26,.2,.36],[.56,.27,.26],[.82,.15,.22],[.84,-.04,.24],[.68,-.08,.26],[.64,.02,.26]]),steps:12,radii:[.24,.22,.17,.125,.09,.06,0].map(r=>r*k),flat:.62,out:[0,0,1],tint:0x3a9cf2,stripe:0x4aaaf8,sides:6},
    {kind:"tube",skip,points:at([[.02,.14,.54],[.28,.32,.47],[.54,.37,.38],[.76,.2,.33],[.78,.04,.34]]),steps:7,radii:[.03,.05,.05,.04,0].map(r=>r*k),tint:0xa4e2ff,sides:4},
    {kind:"tube",skip,points:at([[.02,.27,.38],[.3,.46,.33],[.6,.52,.26],[.9,.38,.22],[.98,.14,.22],[.88,-.04,.24]]),steps:10,radii:[.03,.075,.085,.08,.06,0].map(r=>r*k),flat:.8,out:[0,0,1],tint:0xffffff,stripe:0xeaf8ff,sides:5},
    ...[[[.84,.42,.24],[1.06,.48,.24],[1.14,.24,.22],.075],[[.56,.48,.26],[.78,.66,.26],[.98,.56,.22],.075],[[.3,.42,.32],[.4,.62,.32],[.6,.64,.28],.06],[[.92,.18,.22],[1.08,.12,.22],[1.06,-.08,.22],.055]].map(([from,bend,to,w])=>{const [a,b,c]=at([from,bend,to]);return {kind:"strand",skip,from:a,bend:b,to:c,w:w*k,t:.045,tint:0xf4fbff,tip:0xffffff,root:1,out:[0,0,1],steps:4}})];
};
// Boulder's worn war gear: deep crimson lacquer over blackened iron, old bronze, horn, and one ember tone.
const crag={red:0x6a1416,redLit:0x7a1c1b,redDeep:0x3c0a0f,iron:0x2f292e,ironLit:0x51484d,ironDeep:0x181317,worn:0x8d7f7c,bronze:0x8a5a24,bronzeLit:0xc0904a,bronzeDeep:0x54330f,cloth:0x3a0b12,clothLit:0x541119,void:0x0b0608,ember:0xff5a1c,emberLit:0xffb05a};
// The crimson shield lies along the left forearm. [along the arm, across, off the face] on its plane.
const onShield=(u,v,k=0)=>[.37+u*1.1,.26+v*.66+k*.8,.17-v*.88+k*.6];
// ---- the parts guardians share. Each returns entries of the kinds in `craft`; colours and measures stay with the guardian.
// A stern face in planes: `lit`, `mid` and `deep` skin, the brow, and dark sockets. `s` narrows it to sit inside a hood.
const visage=({lit,mid,deep,brow,dark},s=1)=>{
  const at=(x,y,z)=>[x*s,y,z*s],F0=at(0,1,.6),F1=at(.42,.98,.45),F2=at(.64,.86,.2),H0=at(0,.68,.87),H1=at(.34,.78,.73),H2=at(.62,.86,.4),B0=at(0,.49,.95),B1=at(.34,.61,.82),B2=at(.64,.74,.46);
  const nose=at(.11,.19,.83),bone=at(.46,.23,.68),side=at(.6,.22,.45),hollow=at(.34,0,.62),lip=at(.2,.04,.78),jaw=at(.5,-.06,.36),C1=at(.38,.35,.73),C2=at(.61,.4,.48),back=at(.66,.4,.05);
  return {kind:"facets",flat:true,pair:true,list:[
    [lit,F0,H0,H1,F1],[mid,F1,H1,H2,F2],[brow,H0,B0,B1,H1],[brow,H1,B1,B2,H2],
    [dark,B0,at(0,.48,.74),at(.34,.54,.64),B1],[dark,B1,at(.34,.54,.64),at(.6,.62,.42),B2],[dark,at(.05,.52,.75),at(.6,.66,.42),C2,C1,at(.08,.32,.79)],
    [lit,at(0,.5,.92),at(0,.18,.99),nose,at(.07,.47,.78)],[deep,at(0,.18,.99),at(0,.13,.83),nose],
    [lit,at(.08,.33,.8),C1,bone,nose],[mid,C1,C2,side,bone],[deep,nose,bone,hollow,lip],[deep,bone,side,jaw,hollow],
    [mid,at(0,.13,.83),nose,lip,at(0,.06,.85)],[dark,at(0,.06,.84),lip,at(.2,-.005,.765),at(0,.01,.83)],
    [mid,at(0,.01,.85),at(.2,-.005,.785),at(.19,-.21,.71),at(0,-.25,.82)],[deep,at(.2,-.005,.785),hollow,jaw,at(.36,-.2,.44),at(.19,-.21,.71)],
    [mid,B2,at(.6,.62,.42),C2,back,at(.66,.76,.05)],[deep,C2,side,jaw,at(.6,-.04,0),back],[dark,at(0,-.25,.82),at(.19,-.21,.71),at(.36,-.2,.44),at(0,-.2,.2)]]};
};
// Both faces of a blade: rows of [height, one edge, spine, other edge, half thickness], with a ground strip along each edge.
const blade=(rows,{tint,other=tint,edge,ground=.24,...more})=>{
  const list=[];
  for(let i=1;i<rows.length;i++)for(const z of [1,-1])for(const k of [1,3]){
    const [p,q]=[rows[i-1],rows[i]],end=r=>[r[k],r[0],0],rib=r=>[r[2],r[0],r[4]*z],cut=r=>end(r).map((v,j)=>mix(v,rib(r)[j],ground));
    list.push([k===1?tint:other,rib(p),rib(q),cut(q),cut(p)],[edge,cut(p),cut(q),end(q),end(p)]);
  }
  return {kind:"facets",flat:true,...more,list};
};
// A crescent in a plane facing the front: thickest in the middle, pointed at both ends. Angles run from the right, against the clock.
const crescent=({at:[x,y,z],r,w,t=.05,from,to,n=12,lean=0,turn=0,tint,edge})=>{
  const point=(i,k,h)=>{const q=i/n,a=mix(from,to,q),fat=w*Math.sin(Math.PI*Math.min(1,Math.max(0,q)))**.8,d=r-fat*k,u=d*Math.cos(a),v=d*Math.sin(a),f=h*fat/w;return [x+u*Math.cos(turn)+f*Math.sin(turn),y+v,z+f*Math.cos(turn)-u*Math.sin(turn)+v*lean]},list=[];
  for(let i=0;i<n;i++)for(const h of [t,-t])list.push([edge,point(i,0,0),point(i+1,0,0),point(i+1,.3,h),point(i,.3,h)],[tint,point(i,.3,h),point(i+1,.3,h),point(i+1,1,0),point(i,1,0)]);
  return {kind:"facets",flat:true,list};
};
// Hanging cloth around the body, open in front by `open` radians to each side, its hem torn by `rag`.
const drape=({n,open=0,to=Math.PI*2-open,top,low,rag=0,dz=0,tint,other,edge=null,thick=.025})=>({kind:"flap",flat:true,thick,tint,other,edge,pipe:.016,cols:Array.from({length:n+1},(_,i)=>{
  const a=mix(open,to,i/n),tear=rag*(i%2?1:.25+.3*Math.sin(i*2.4)),on=([y,r],lift=0)=>[r*Math.sin(a),y+lift,r*.92*Math.cos(a)+dz];
  return [on(low,tear),on(top)];
})});
// Plain armour or sleeves for the limbs. A guardian adds its own pieces after them.
const casing=({upper,arm,cuff,hand,thigh,shin,boot},k=1)=>({
  upperarm:[{kind:"tube",sides:6,steps:2,radii:[.13,.14,.12].map(r=>r*k),tint:upper[0],stripe:upper[1],points:[[.07,0,0],[.16,0,0],[.24,0,0]]}],
  lowerarm:[
    {kind:"tube",sides:7,steps:3,radii:[.11,.135,.15].map(r=>r*k),tint:arm[0],stripe:arm[1],points:[[0,0,0],[.12,0,.01],[.23,0,.01]]},
    {kind:"tube",sides:7,steps:1,radii:[.17*k,.17*k],tint:cuff,points:[[.2,0,.01],[.245,0,.01]]}],
  hand:[{kind:"tube",sides:6,steps:3,flat:.95,radii:[.11,.135,.12,.07],tint:hand[0],stripe:hand[1],points:[[-.03,-.01,0],[.06,-.01,0],[.13,-.01,0],[.2,-.015,0]]}],
  upperleg:[{kind:"tube",sides:7,steps:2,radii:[.14,.155,.14].map(r=>r*k),tint:thigh[0],stripe:thigh[1],points:[[0,-.02,0],[0,-.1,0],[0,-.2,0]]}],
  lowerleg:[{kind:"tube",sides:7,steps:2,radii:[.125,.15,.14].map(r=>r*k),tint:shin[0],stripe:shin[1],points:[[0,.02,0],[0,-.09,-.01],[0,-.18,-.02]]}],
  foot:[{kind:"tube",sides:6,steps:4,flat:.8,out:[0,1,0],radii:[.13,.16,.155,.115,.03],tint:boot[0],stripe:boot[1],points:[[0,-.04,-.12],[0,-.04,0],[0,-.05,.15],[0,-.075,.29],[0,-.11,.41]]}]
});
const wearing=(limbs,extra)=>{for(const bone in extra)limbs[bone]=[...limbs[bone]||[],...extra[bone]];return limbs};
// Cinder: burnt violet cloth, tarnished silver, one arcane light.
const ash={cloth:0x32144f,clothLit:0x43205f,clothDeep:0x1c0b30,iron:0x2b2733,ironLit:0x514a5e,silver:0x8d84a0,skin:0x8a7f98,skinLit:0xa79bb2,skinDeep:0x544a66,void:0x0b0612,rune:0xb14df0,runeLit:0xe7a4ff,trim:0x8a2fa8};
// Sivar: black steel and midnight cloth, aged gold laid over them, one amber light.
const gilt={gold:0xa8701c,goldLit:0xdca33c,goldDeep:0x5a370e,iron:0x1f2029,ironLit:0x383a4a,ironDeep:0x111218,cloth:0x14213f,clothLit:0x1d3160,clothDeep:0x0b1328,skin:0x98704a,skinLit:0xc09468,skinDeep:0x5e402a,hair:0x17141a,hairLit:0x2b2529,void:0x0a0706,amber:0xffa51f,amberLit:0xffe3a0};
// Dusk: moonless cloth, gunmetal, one magenta light.
const murk={cloth:0x1d1436,clothLit:0x2b1f4b,clothDeep:0x110b22,iron:0x2c2a3a,ironLit:0x4d4a62,worn:0x8b88a4,skin:0x6d6286,skinLit:0x877ba0,skinDeep:0x3f3658,void:0x0a0614,rose:0xd92aa8,roseLit:0xff9be4,roseDeep:0x6c1658,bone:0x9a90a8};
const glare=(low,high,s=1,drop=0)=>{const at=q=>q.map(([x,y,z])=>[x*s,y-drop,z*s]);return [
  {kind:"facets",pair:true,list:[[low,...at([[.13,.37,.83],[.56,.61,.57],[.5,.44,.62],[.31,.37,.75]])]]},
  {kind:"facets",pair:true,list:[[high,...at([[.225,.4,.815],[.45,.525,.67],[.43,.455,.68],[.32,.4,.765]])]]}]};
// ---- the second row of guardians and the four masters
// A flat blade that leaves `at` under the angle `a`, measured from straight up. Feathers, rays and leaves are all cut from it.
const quill=({at:[x,y,z],a,len,w,sweep=0,hook=0,wide=.38,...more})=>{
  const s=Math.sin(a),c=Math.cos(a),p=(r,u)=>[x+r*s+u*c,y+r*c-u*s,z-r*sweep];
  return {kind:"plate",flat:true,both:true,out:[0,0,1],rise:.035,bevel:.3,points:[p(0,-w*.55),p(len*wide,-w),p(len,hook),p(len*wide,w),p(0,w*.55)],...more};
};
// A ring facing the front, whole or cut, from one angle to another.
const hoop=({at:[x,y,z],r,w,from=0,to=Math.PI*2,steps=20,...more})=>({kind:"tube",flat:true,sides:4,steps,radii:[w,w],out:[0,0,1],points:Array.from({length:steps+1},(_,i)=>{const a=mix(from,to,i/steps);return [x+r*Math.sin(a),y+r*Math.cos(a),z]}),...more});
// A grown crystal: a narrow foot, a full body and a point.
const spar=(from,to,r,tint,stripe,more)=>({kind:"tube",flat:true,sides:5,steps:3,radii:[r*.45,r,r*.82,0],tint,stripe,points:[from,to],...more});
// A band that stands around the head, seen from outside: `n` blades of the height that `tall` gives.
const palisade=({n,y,r,lean=.12,w,tall,tints,more})=>Array.from({length:n},(_,i)=>{const a=i*tau/n,s=Math.sin(a),c=Math.cos(a),h=tall(i,a),p=(u,v,q)=>[q*s+u*c,y+v,q*1.03*c-u*s],[tint,edge]=tints(i);
  return {kind:"plate",flat:true,both:true,out:[s,.1,c],rise:.04,bevel:.28,tint,edge,points:[p(-w*.7,0,r),p(-w,h*.45,r+lean*.5),p(0,h,r+lean),p(w,h*.45,r+lean*.5),p(w*.7,0,r)],...more}});
// A smooth round of metal facing the front, or the back, its top leaning away by `lean`.
const round=({at:[x,y,z],r,n,lean=0,back=false,both=true,...more})=>({kind:"plate",flat:true,both,out:[0,back?-lean:lean,back?-1:1],rise:.05,bevel:.25,points:Array.from({length:n},(_,i)=>{const a=i*tau/n,v=r*Math.cos(a);return [x+r*Math.sin(a),y+v,z-v*lean]}),...more});
// The rim that belongs to such a round.
const sunDisc=({y,z,r,ring,lean=.2,...more})=>[{kind:"tube",flat:true,sides:4,steps:24,radii:[ring,ring],out:[0,0,1],points:Array.from({length:25},(_,i)=>{const a=i*tau/24;return [r*Math.sin(a),y+r*Math.cos(a),z-r*Math.cos(a)*lean]}),...more}];
// Beacon: night indigo, bronze and warm gold, a face in shadow, one amber light.
const sol={bronze:0x6e451d,bronzeLit:0xa06a2a,bronzeDeep:0x38220f,gold:0xb87216,goldLit:0xf0a636,cloth:0x1a1f48,clothLit:0x272e64,clothDeep:0x0e112b,skin:0x2a1c18,skinLit:0x412c22,skinDeep:0x160e0e,void:0x050409,brim:0x1b2358,amber:0xff9a1e,glow:0xffbe48,amberLit:0xffe9a8};
// Ironwing: night-blue steel with bare ground edges.
const vane={steel:0x39434f,steelLit:0x566474,steelDeep:0x1b2129,worn:0xa3b6ca,blue:0x1c3c9c,blueLit:0x3a6cff,blueDeep:0x101f52,cloth:0x141b2c,clothLit:0x1e2940,skin:0x77706f,skinLit:0x9c9390,skinDeep:0x474246,hair:0x23262e,hairLit:0x3b414d,void:0x05070b};
// Dune Sultan: dark bronze and sand gold, crimson lacquer and one blood-red stone.
const dune={bronze:0x472c18,bronzeLit:0x6e4823,bronzeDeep:0x23150e,gold:0xc08426,goldLit:0xf0bd5a,goldDeep:0x5f3b10,red:0x7c1218,redLit:0xb01e22,redDeep:0x3e090e,sand:0x7a5a32,sandLit:0x96713f,sandDeep:0x3f2e1c,skin:0x7a4223,skinLit:0x9d5a30,skinDeep:0x472412,void:0x0a0504,steel:0x2e2624,steelLit:0x4a3c34,ground:0xe0c48a,ruby:0xff3b2c};
// Echo Lord: violet lacquer in ripples, every edge repeated.
const peal={deep:0x150c28,cloth:0x24143f,clothLit:0x3a2064,violet:0x3d2274,violetLit:0x5d3aa2,lilac:0xc786ff,pale:0xf0dcff,iron:0x2d2740,ironLit:0x524a70,skin:0x553884,skinLit:0x7a58b0,skinDeep:0x2f1d52,void:0x08040f};
// Shard Warden: black-green plate with pale brass borders, set with living emerald.
const verd={iron:0x1b2523,ironLit:0x32423d,ironDeep:0x0d1412,trim:0x8a7c50,trimLit:0xcdbd84,trimDeep:0x453d28,green:0x0f7a48,greenLit:0x1fb86c,greenDeep:0x0a4630,glow:0x4dffa6,pale:0xdcffe9,cloth:0x0d2a24,clothLit:0x153c33,void:0x030806};
// Eclipse King: a body of cooled black, a crown of gold, and the burning edge of a covered sun.
const umbra={black:0x120d16,iron:0x241c28,ironLit:0x43363f,cloth:0x1a0b12,clothLit:0x2c1018,lining:0x7a1712,ember:0xff5030,emberLit:0xffa04a,emberDeep:0x8c1e12,gold:0xb87414,goldLit:0xffb02e,goldDeep:0x5c3608,skin:0x3b2f3a,skinLit:0x5e4c5a,skinDeep:0x150e16,void:0x040205};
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
  },

  // The archer: a deep green hood drawn to a point, broad gold piping, a white feather in a gold star, brown hair over sharp green eyes.
  archer:{
    headRatio:1.28,seat:[-.08,.03],dye:"#5f9a62",cape:"#1f5a2c",thread:"#c9b04a",glow:.015,outline:0x06140b,view:[.55,3.55],
    grim:{shade:0x86a294,edge:0xe6e88a,lit:1.12,stain:.1,power:.7,rim:.26,fill:.34},
    face:{
      jaw:.5,skin:["#b87648","#f4bd8c","#eaa876"],temple:"#3a2416",
      eye:{shape:"hawk",socket:"#8a4c2c",white:"#fbfff4",iris:["#1c5a12","#58b82c","#c8ff7a"],ring:"#123c0a",pupil:"#08200a",glow:"#e2ffa8",shade:"#0f2a0a66",lash:"#1f120b",lid:"#6b3820"},
      brow:{shape:"angled",tint:"#3a2012"},nose:"#9a5834",cut:"#cc8252",mouth:{shape:"calm",tint:"#5a2816"},line:"#4a2412"
    },
    her:{jaw:.46,eye:{shape:"bold"},brow:{shape:"arched",tint:"#4a2816"},mouth:{shape:"lips",tint:"#6a2a1c",lips:"#cc7458"}},
    head:[
      {kind:"cap",slim:true,tints:[0x4a2a1a,0x5f3824]},
      {kind:"shell",skip:"covered",tuck:true,lining:0x0c2412,edge:0x14401f,fold:.016,hem:.6,rim:[gold,0xe39c34],pipe:.058,rows:[
        [-.22,.5,-.05,1.24,leafDeep],[-.07,.63,-.03,1.2,forest],[.14,.71,-.01,1.14,forest],[.36,.735,.01,1.06,forest],[.54,.735,.03,.92,forest],[.69,.72,.045,.72,forest],
        [.81,.69,.055,.5,forest],[.91,.65,.06,.26,forest],[.99,.59,.05,0,forest],[1.1,.47,0,0,forestLit],[1.23,.3,-.1,0,forestLit],[1.34,.13,-.22,0,forest],[1.4,0,-.35,0,forest]]},
      // The star clasp on the rim and the white feather it holds.
      {kind:"strand",skip:"covered",aside:[.02,.06,-.06],from:[.44,.84,.62],bend:[.7,1.24,.62],to:[1.3,1.34,.4],w:.15,t:.026,tint:0xf1ecf4,tip:0xffffff,out:[.2,.1,1],root:.55,steps:8},
      ...[[.62,1.04,.95,1.02],[.74,1.14,1.12,1.12],[.86,1.21,1.26,1.2]].map(([x,y,u,v])=>({kind:"strand",skip:"covered",aside:[.02,.06,-.06],from:[x,y,.6],bend:[x+.16,y+.02,.6],to:[u,v,.5],w:.065,t:.02,tint:0xd9d2e2,tip:0xf1ecf4,out:[.2,.1,1],steps:4})),
      {kind:"tube",skip:"covered",aside:[.02,.06,-.06],points:[[.42,.82,.67],[.62,1.08,.655],[.98,1.27,.55]],steps:5,radii:[.022,.018,0],tint:goldDeep,sides:4},
      {kind:"fringe",locks:fringe,tints:[0x4a2818,0x7a4628,0xa5663c]},
      ...[[[.2,.9,.44],[.1,.72,.74],[-.07,.4,.62],.1,1],[[.02,.92,.44],[-.2,.8,.72],[-.42,.5,.52],.11,0],[[.16,.92,.42],[.3,.78,.7],[.44,.48,.5],.11,0],[[-.1,.9,.42],[-.4,.76,.6],[-.62,.44,.44],.09,1],[[.26,.88,.4],[.48,.7,.56],[.64,.4,.42],.09,1]].map(([from,bend,to,w,k])=>({kind:"strand",skip:"covered",from,bend,to,w,t:.04,tint:k?0x7a4628:0x5f3620,tip:0xa5663c})),
      {kind:"strand",pair:true,from:[.42,.68,.32],bend:[.58,.42,.42],to:[.55,.1,.4],sink:.1,w:.085,t:.045,tint:0x5f3620,tip:0x8a5432},
      {kind:"strand",pair:true,from:[.45,.6,.22],bend:[.64,.36,.32],to:[.68,.18,.36],w:.075,t:.04,tint:0x7a4628,tip:0xa5663c},
      {kind:"strand",pair:true,from:[.46,.4,.1],bend:[.6,.1,.2],to:[.52,-.08,.26],w:.08,t:.045,tint:0x4a2818,tip:0x7a4628},
      ...nape([0x4a2818,0x7a4628]),
      // Noura's plait hangs in front of the shoulder, tied with gold.
      {kind:"plait",only:"long",skip:"plated",points:[[-.5,.28,.34],[-.6,.02,.48],[-.56,-.3,.6],[-.5,-.62,.6]],knots:8,w:.125,tint:0x5f3620,tip:0x8a5030},
      {kind:"strand",only:"long",skip:"plated",from:[-.5,-.6,.6],bend:[-.5,-.78,.64],to:[-.44,-.96,.58],w:.09,t:.06,tint:0x7a4628,tip:0xa5663c},
      {kind:"tube",only:"long",skip:"plated",points:[[-.51,-.57,.6],[-.5,-.68,.6]],steps:1,radii:[.09,.09],tint:gold,sides:7},
      {kind:"star",flat:true,skip:"covered helmed",at:[.4,.8,.7],r:.23,thick:.07,turn:.12,tints:[goldLit,goldDeep],core:gold,waist:.42},
      {kind:"jewel",bare:true,skip:"covered helmed",at:[.4,.8,.765],size:[.07,.11,.06],tint:0x22c04a},
      {kind:"jewel",bare:true,skip:"covered helmed",at:[.39,.825,.81],size:[.026,.045,.03],tint:0xd8ffe0}
    ],
    chest:[
      // Hooded mantle with gold hems, open at the throat.
      {kind:"shell",skip:"plated padded",n:20,lining:0x0c2412,edge:gold,rim:[goldLit,gold],pipe:.03,rows:[[-.2,.56,0,.42,gold],[-.165,.555,0,.4,goldLit],[-.13,.545,0,.38,forest],[.05,.47,0,.3,forestLit],[.17,.37,0,.22,forest],[.22,.35,0,.2,forestLit],[.3,.33,0,.3,forest]]},
      {kind:"rings",only:"plated padded",turns:[[0,.23,-.01,.32,.05,forest],[0,.285,-.01,.32,.03,gold]],shade:0x0c2412},
      // Quiver on the back, over the left shoulder of the picture.
      {kind:"tube",skip:"dressed",points:[[-.1,-.42,-.42],[-.42,.02,-.52],[-.72,.4,-.6]],steps:4,radii:[.12,.15,.165],tint:0x5a3420,stripe:0x6b4028,sides:8},
      {kind:"tube",skip:"dressed",points:[[-.67,.337,-.585],[-.74,.43,-.6]],steps:1,radii:[.195,.195],tint:gold,sides:8},
      {kind:"tube",skip:"dressed",points:[[-.17,-.32,-.44],[-.22,-.25,-.455]],steps:1,radii:[.15,.15],tint:gold,sides:8},
      ...[[-.08,.02],[.03,-.05],[.08,.07]].flatMap(([x,z],i)=>[
        {kind:"tube",skip:"dressed",points:[[-.7+x,.38,-.6+z],[-.96+x,.8,-.62+z]],steps:1,radii:[.018,.018],tint:0xb9853f,sides:4},
        {kind:"strand",skip:"dressed",from:[-.82+x,.56,-.6+z],bend:[-.94+x,.76,-.6+z],to:[-1.08+x,1.0-i*.05,-.62+z],w:.085,t:.02,tint:0xe9e4ee,tip:0xffffff,out:[.3,.1,1],steps:5}]),
      // Baldric, tabard and belt.
      {kind:"flap",skip:"plated",cols:[[[-.36,-.36,.27],[-.28,-.3,.36]],[[-.02,-.16,.455],[.05,-.08,.45]],[[.27,.02,.38],[.33,.12,.32]]],thick:.05,tint:0x5a3420,edge:gold,pipe:.016},
      {kind:"flap",cols:[[[-.17,-.72,.42],[-.19,-.4,.41]],[[0,-.84,.45],[0,-.4,.45]],[[.17,-.72,.42],[.19,-.4,.41]]],thick:.03,tint:forest,other:forestLit,edge:gold,pipe:.018},
      {kind:"lathe",at:[0,-.4,.005],depth:.93,count:18,rows:[[-.075,.39,0x3a2012],[-.07,.435,0x3a2012],[-.045,.45,0x5a3420],[.045,.45,0x6b4028],[.07,.435,0x5a3420],[.08,.39,0x3a2012],[-.075,.39,0x3a2012]]},
      {kind:"jewel",flat:true,at:[0,-.4,.43],size:[.1,.1,.05],tint:gold},
      // Gold leaves around the clasp.
      ...[[[.06,-.03,.47],[.2,.06,.56],[.38,.06,.44]],[[.06,-.07,.47],[.18,-.08,.54],[.31,-.14,.44]]].map(([from,bend,to])=>({kind:"strand",flat:true,skip:"plated",pair:true,from,bend,to,w:.055,t:.022,tint:gold,tip:goldLit,out:[0,.2,1],steps:5})),
      {kind:"jewel",flat:true,skip:"plated",at:[0,-.05,.48],size:[.125,.18,.06],tint:goldLit},
      {kind:"jewel",bare:true,skip:"plated",at:[0,-.05,.52],size:[.075,.12,.055],tint:0x22c04a},
      {kind:"jewel",bare:true,skip:"plated",at:[0,-.025,.565],size:[.026,.045,.025],tint:0xd8ffe0}
    ]
  },

  // The dragon pirate: a crimson three-cornered hat with a gold dragon on its front, wild red hair, amber eyes and a crooked smile.
  dragon:{
    headRatio:1.28,seat:[-.06,.02],dye:"#8a4a4e",cape:"#8a1420",thread:"#e0a63c",glow:.015,outline:0x18060a,view:[.58,3.95],
    grim:{shade:0xa07a90,edge:0xffa04a,lit:1.12,stain:.1,power:.75,rim:.32,fill:.34},
    face:{
      jaw:.52,skin:["#b46c44","#f2b486","#e8a070"],temple:"#5a1a18",
      eye:{shape:"hawk",socket:"#8a3a26",white:"#fffaf2",iris:["#8a2408","#e8741a","#ffd65a"],ring:"#4a1206",pupil:"#1c0602",glow:"#fff0a0",shade:"#3a0c0a66",lash:"#1f0a0a",lid:"#6b2a1c"},
      brow:{shape:"fierce",tint:"#6a1214"},nose:"#9a5232",cut:"#c87850",mouth:{shape:"grin",tint:"#4a1612"},scars:[[96,352,166,300,7],[112,300,150,356,7]],scar:"#a8322a",line:"#4a1c12"
    },
    her:{jaw:.47,eye:{shape:"bold"},mouth:{shape:"grin",tint:"#5a1614",lips:"#c8503c"}},
    head:[
      {kind:"cap",slim:true,tints:[0x8a1216,0xa81a1c]},
      {kind:"shell",skip:"covered domed",tuck:true,shine:[[-.8,.2,.16]],rows:[[.68,.7,0,0,wineDeep],[.8,.73,0,0,wine],[1.0,.68,0,0,wine],[1.16,.52,0,0,wineLit],[1.26,.3,0,0,wineLit],[1.3,0,0,0,wineLit]]},
      {kind:"shell",only:"domed",skip:"covered",rows:[[.56,.7,0,0,wineDeep],[.64,.72,0,0,wine],[.7,.6,0,0,wine]]},
      ...tipped(.09,[
      // The brim, folded up three ways: a broad front between two low corners, and two sides that meet behind.
      {kind:"flap",skip:"covered helmed",thick:.06,tint:wine,other:0x86121f,edge:gold,pipe:.034,cols:[
        [[-1.0,.74,.16],[-1.08,.9,.14]],[[-.8,.63,.44],[-.9,.85,.45]],[[-.56,.595,.65],[-.66,.98,.71]],[[-.29,.59,.77],[-.36,1.18,.84]],[[0,.6,.81],[0,1.28,.9]],
        [[.29,.59,.77],[.36,1.18,.84]],[[.56,.595,.65],[.66,.98,.71]],[[.8,.63,.44],[.9,.85,.45]],[[1.0,.74,.16],[1.08,.9,.14]]]},
      {kind:"flap",skip:"covered helmed",pair:true,thick:.05,tint:0x86121f,other:wine,edge:gold,pipe:.03,cols:[
        [[1.0,.74,.16],[1.08,.9,.14]],[[.82,.63,-.26],[.92,.96,-.3]],[[.52,.58,-.64],[.6,1.1,-.74]],[[0,.6,-.84],[0,1.14,-.98]]]},
      // The plume behind the right corner.
      ...[[[1.0,1.5,-.12],[1.42,1.06,-.2],.17,0xd8242c],[[.8,1.62,-.2],[1.36,1.36,-.34],.16,0xb8182c],[[.9,1.3,-.2],[1.3,.76,-.36],.14,0x9c1440],[[.62,1.6,-.3],[1.02,1.6,-.5],.13,0x8a1450]].map(([bend,to,w,tint])=>
        ({kind:"strand",skip:"covered helmed",from:[.5,.98,-.1],bend,to,w,t:.045,tint,tip:0xf0443c,out:[.2,.2,1],steps:8}))
      ]),
      {kind:"fringe",locks:fringe,tints:[0x9c1418,0xd42a26,0xf4553c]},
      {kind:"strand",from:[.14,.72,.52],bend:[.06,.6,.7],to:[-.07,.4,.61],w:.08,t:.035,tint:0xd42a26,tip:0xf4553c},
      // Wild hair blown out to both sides.
      ...[[[.42,.62,.3],[.72,.52,.4],[.86,.36,.34],.085],[[.44,.52,.24],[.7,.3,.4],[.72,.06,.4],.1],[[.46,.42,.1],[.84,.26,.18],[.98,.06,.12],.11],[[.42,.4,-.1],[.86,.06,-.06],[.86,-.22,-.02],.13],
        [[.34,.4,-.3],[.74,-.02,-.5],[.78,-.3,-.56],.15],[[.14,.4,-.42],[.3,-.04,-.78],[.26,-.4,-.84],.17]].map(([from,bend,to,w],i)=>
        ({kind:"strand",pair:true,loose:.8,sink:i>2?.22:.03,from,bend,to,w,t:.055,tint:i%2?0xd42a26:0xa8181c,tip:0xf4553c,steps:7})),
      ...nape([0x9c1418,0xd42a26]),
      // One thin plait with gold rings, and the hoop in the ear beside it.
      {kind:"plait",skip:"plated",points:[[-.54,.36,.28],[-.68,.08,.44],[-.68,-.24,.52]],knots:6,w:.075,tint:0x8a1218,tip:0xc4221f},
      {kind:"strand",skip:"plated",from:[-.68,-.24,.5],bend:[-.72,-.42,.54],to:[-.6,-.62,.52],w:.1,t:.06,tint:0xd42a26,tip:0xf4553c},
      ...[[-.655,.1,.4],[-.68,-.2,.49]].map(([x,y,z])=>({kind:"tube",skip:"plated",points:[[x+.006,y+.05,z-.012],[x-.004,y-.05,z+.012]],steps:1,radii:[.075,.075],tint:gold,stripe:goldLit,sides:7})),
      {kind:"tube",points:Array.from({length:9},(_,i)=>{const a=i*tau/8;return [-.555+.075*Math.sin(a),.1+.1*Math.cos(a),.33]}),steps:12,radii:[.022,.022],tint:goldLit,stripe:gold,sides:4,out:[0,0,1]},
      {kind:"tube",only:"long",points:Array.from({length:9},(_,i)=>{const a=i*tau/8;return [.555+.075*Math.sin(a),.1+.1*Math.cos(a),.33]}),steps:12,radii:[.022,.022],tint:goldLit,stripe:gold,sides:4,out:[0,0,1]},
      ...tipped(.09,[
      // The gold dragon: neck, swept horns, brow, open jaws. It looks to the right of the picture.
      ...[[[-.44,.72,.8],[-.3,.7,.95],[-.05,.86,.98],.075],[[-.04,1.02,.97],[-.24,1.2,1.0],[-.5,1.13,.88],.045],[[0,1.08,.97],[-.1,1.34,1.0],[-.33,1.36,.93],.045],[[-.08,.96,.97],[-.3,1.02,1.0],[-.52,.96,.86],.038],[[-.1,.88,.97],[-.32,.88,.98],[-.47,.84,.84],.034],[[.05,1.1,.98],[.06,1.3,1.0],[-.1,1.38,.95],.036]].map(([from,bend,to,w])=>
        ({kind:"strand",flat:true,skip:"covered helmed",from,bend,to,w,t:.035,tint:gold,tip:goldLit,out:[0,0,1],root:.9,steps:6})),
      ...[[goldLit,[[-.12,.95],[-.05,1.1],[.1,1.12],[.18,1.0],[.1,.86],[-.04,.84]]],[goldLit,[[.08,1.08],[.24,1.06],[.37,1.05],[.4,.97],[.3,.94],[.1,.95]]],[gold,[[-.02,.9],[.1,.9],[.32,.8],[.27,.74],[.04,.78]]]].map(([tint,p])=>
        ({kind:"plate",flat:true,skip:"covered helmed",out:[.05,.05,1],rise:.07,bevel:.3,tint,edge:goldDeep,points:p.map(([x,y])=>[x,y,.965-.12*Math.abs(x)])})),
      {kind:"jewel",bare:true,skip:"covered helmed",at:[.1,1.03,1.0],size:[.045,.025,.045],tint:0xd8141c},
      ...[[.21,.925],[.28,.92],[.35,.925]].map(([x,y])=>({kind:"jewel",bare:true,skip:"covered helmed",at:[x,y,.955],size:[.017,.036,.018],tint:0xfff6dc})),
      {kind:"strand",flat:true,skip:"covered helmed",from:[.33,1.04,.95],bend:[.42,1.08,.95],to:[.42,1.16,.93],w:.03,t:.025,tint:gold,tip:goldLit,out:[0,0,1],steps:4}
      ])
    ],
    chest:[
      // A white shirt collar inside a black one, both standing open.
      {kind:"flap",skip:"plated",pair:true,cols:[[[.03,-.2,.43],[.1,.1,.36]],[[.17,-.02,.44],[.27,.2,.36]]],thick:.03,tint:0xf2eef4,edge:0xc4bccb,pipe:.012},
      {kind:"flap",skip:"plated padded",pair:true,cols:[[[.13,-.3,.43],[.24,.12,.41]],[[.31,-.16,.4],[.44,.24,.3]],[[.42,.0,.2],[.52,.3,.08]],[[.36,.02,-.2],[.42,.32,-.24]],[[0,.04,-.36],[0,.34,-.4]]],thick:.04,tint:0x241a24,other:0x33242e,edge:gold,pipe:.024},
      {kind:"rings",only:"plated padded",turns:[[0,.22,-.01,.33,.05,wine],[0,.28,-.01,.33,.03,gold]],shade:wineDeep},
      // Coat fronts and tails.
      {kind:"flap",pair:true,cols:[[[.1,-.8,.42],[.12,-.42,.41]],[[.28,-.76,.38],[.32,-.42,.32]],[[.46,-.72,.16],[.44,-.42,.1]],[[.44,-.76,-.2],[.4,-.42,-.18]],[[.1,-.84,-.42],[.1,-.42,-.38]]],thick:.03,tint:wine,other:0x86121f,edge:gold,pipe:.018},
      ...[[.38,.02,1],[.36,.115,.78]].map(([x,y,k])=>({kind:"lathe",skip:"plated padded",pair:true,at:[x,y,0],depth:1.15,count:12,
        rows:[[-.09,0,wineDeep],[-.08,.21*k,goldDeep],[-.05,.235*k,gold],[-.02,.23*k,goldLit],[-.01,.21*k,wine],[.06,.165*k,wineLit],[.11,.08*k,wineLit],[.125,0,wineLit]]})),
      {kind:"lathe",at:[0,-.38,.005],depth:.93,count:18,rows:[[-.075,.39,0x1c1218],[-.07,.44,0x1c1218],[-.045,.455,0x2c1c22],[.045,.455,0x3a262c],[.07,.44,0x2c1c22],[.08,.39,0x1c1218],[-.075,.39,0x1c1218]]},
      {kind:"jewel",flat:true,at:[0,-.38,.44],size:[.12,.11,.05],tint:gold},
      {kind:"jewel",bare:true,at:[0,-.38,.475],size:[.06,.06,.04],tint:0xd8141c},
      ...[-.05,-.17,-.28].map(y=>({kind:"jewel",flat:true,skip:"plated",pair:true,at:[.25,y,.44],size:[.03,.03,.03],tint:goldLit}))
    ]
  },

  // The gunner: a leather flying cap, brass goggles pushed up, ear cups, white fur and a copper beard in two ringed plaits.
  gunner:{
    headRatio:1.28,seat:[-.17,.07],dye:"#8a7468",cape:"#5a3420",thread:"#d89a34",glow:.015,outline:0x160c08,view:[.46,3.8],
    grim:{shade:0x988a98,edge:0xffb45a,lit:1.12,stain:.14,power:.75,rim:.34,fill:.34},
    face:{
      jaw:.66,skin:["#c07a5c","#fac09c","#f0aa88"],temple:"#6a3018",
      eye:{shape:"hawk",socket:"#7c3d2a",white:"#f8f6f2",iris:["#123c78","#2f8ee0","#a8e6ff"],ring:"#0c2850",pupil:"#061430",glow:"#d8f6ff",shade:"#2a100877",lash:"#2c120a",lid:"#7a3a26"},
      brow:{shape:"heavy",tint:"#b04a10",lit:"#f08a34"},planes:{shade:"#9a5236",light:"#ffd2b4"},mouth:{shape:"firm",tint:"#4a1a12",lips:"#b06a52",beard:"#b04c10"},
      scars:[[104,300,168,330,6],[120,332,156,300,5]],scar:"#b0503a",line:"#5a2414"
    },
    her:{jaw:.48,eye:{shape:"bold"},brow:{shape:"fierce",tint:"#a8440e",lit:null},planes:null,scars:null,nose:"#a8603e",cut:"#d08a62",mouth:{shape:"grin",tint:"#5a1e14",lips:"#d06a50"},line:"#5a2414"},
    head:[
      {kind:"cap",slim:true,only:"long",tints:[0xb0440e,0xc8560f]},
      {kind:"cap",skip:"long",tints:[0xb0440e,0xc8560f]},
      {kind:"shell",skip:"covered",tuck:true,shine:[[-.8,.2,.12],[1.0,.14,.08]],rows:bowl(0x4f362c)},
      {kind:"shell",skip:"covered",lining:0x1c100c,edge:0x6b4a38,n:16,rim:[0x8a6248,0x6b4a38],rows:[[.02,.66,-.03,1.42,0x3a2620],[.16,.69,-.02,1.4,0x4a3228],[.4,.71,0,1.36,0x4a3228],[.63,.715,0,1.36,0x4f362c]]},
      // Seams over the cap, the goggles' strap and its buckles.
      ...[0,1.1].map((a,i)=>({kind:"tube",skip:"covered helmed",pair:i>0,points:[[.72,.72],[.66,.92],[.46,1.08],[.1,1.17]].map(([r,y])=>[r*Math.sin(a),y,r*1.03*Math.cos(a)]),steps:5,radii:[.022,.022],tint:0x7a5a48,sides:3})),
      {kind:"panel",skip:"covered helmed",r:.755,thick:.05,tint:0x2a1c1a,edge:0x7a5a48,cols:Array.from({length:15},(_,i)=>{const a=(i-7)/7*Math.PI;return [a,.62+.06*(1+Math.cos(a)),.74+.06*(1+Math.cos(a))]})},
      {kind:"panel",skip:"covered helmed",pair:true,r:.79,thick:.04,tint:gold,edge:goldLit,cols:[[.98,.67,.84],[1.2,.65,.82]]},
      // Ear cups in dark iron and brass.
      ...[[.66,.8,.225,0x2a2228,0x3c3238],[.8,.85,.19,gold,goldDeep]].map(([x,u,r,tint,stripe])=>({kind:"tube",skip:"covered",pair:true,aside:[.03,0,0],points:[[x,.33,.06],[(x+u)/2,.33,.06],[u,.33,.06]],steps:2,radii:[r*.94,r,r*.94],tint,stripe,sides:10})),
      {kind:"jewel",skip:"covered",pair:true,aside:[.03,0,0],at:[.87,.33,.06],size:[.045,.09,.1],tint:goldLit},
      ...[[[.45,.52,.24],[.62,.36,.36],[.62,.12,.38],.085],[[.44,.4,.1],[.66,.1,.2],[.72,-.06,.22],.1],[[.4,.3,-.2],[.62,.02,-.3],[.68,-.14,-.36],.12],[[.16,.3,-.42],[.26,-.02,-.66],[.22,-.2,-.72],.14]].map(([from,bend,to,w],i)=>
        ({kind:"strand",pair:true,loose:.86,sink:.12,from,bend,to,w,t:.055,tint:i%2?0xe0641a:0xb8480e,tip:0xff8a34})),
      {kind:"fringe",locks:fringe.filter((_,i)=>i<6),tints:[0xb8480e,0xe0641a,0xff9440]},
      ...nape([0xb8480e,0xe0641a]),
      // Rashid's beard, broad at the jaw, gathered into two plaits with silver rings.
      ...[["plated long","",1],["long","plated",.5]].flatMap(([skip,only,k])=>[
        ...[[1.25,.28,.54,.02,.1],[.98,.16,.48,-.18,.13],[.66,.06,.44,-.34,.15],[.3,.0,.18,-.36,.15]].map(([a,y,x,tip,w],i)=>
          ({kind:"strand",skip,only,pair:true,loose:i<2?.8:1,from:[.5*Math.sin(a),y+.05,.47*Math.cos(a)],bend:[.7*Math.sin(a),y-.12*k,.68*Math.cos(a)+.04],to:[x,mix(-.02,tip,k),.6*Math.cos(a)+.03],w,t:.08,tint:i%2?0xe0641a:0xc24c10,tip:0xff8a34,steps:5})),
        ...[[.5,.02,.34,-.2,.12],[.18,-.0,.1,-.28,.12]].map(([a,y,x,tip,w],i)=>
          ({kind:"strand",skip,only,pair:true,from:[.5*Math.sin(a),y+.02,.52*Math.cos(a)],bend:[.62*Math.sin(a),y-.1*k,.76*Math.cos(a)],to:[x,mix(-.04,tip,k),.64*Math.cos(a)],w,t:.07,tint:i?0xf27a24:0xe0641a,tip:0xffa24c,steps:5}))]),
      {kind:"strand",skip:"plated long",pair:true,from:[.1,-.06,.56],bend:[.16,-.34,.78],to:[.2,-.52,.64],w:.12,t:.08,tint:0xe0641a,tip:0xf27a24,root:.9,steps:6},
      {kind:"strand",skip:"plated long",pair:true,from:[.19,-.4,.68],bend:[.24,-.66,.76],to:[.2,-.84,.62],w:.125,t:.09,tint:0xf27a24,tip:0xffa24c,steps:7},
      {kind:"lathe",skip:"plated long",pair:true,at:[.195,-.45,.68],depth:.95,count:9,rows:[[-.055,.05,0x6a6a78],[-.05,.095,steelLit],[0,.1,steelMid],[.05,.095,steelLit],[.055,.05,0x6a6a78]]},
      {kind:"strand",skip:"long",pair:true,from:[-.03,.21,.51],bend:[.24,.24,.64],to:[.52,.06,.46],w:.085,t:.06,tint:0xf27a24,tip:0xffa24c,out:[.2,0,1],steps:7},
      // Noura wears the plaits and the rings in her hair.
      {kind:"plait",pair:true,only:"long",skip:"plated",points:[[.5,.2,.34],[.62,-.06,.48],[.52,-.34,.62],[.44,-.58,.6]],knots:7,w:.13,tint:0xc8520f,tip:0xf07a22},
      {kind:"strand",pair:true,only:"long",skip:"plated",from:[.44,-.56,.6],bend:[.46,-.78,.64],to:[.4,-.96,.56],w:.11,t:.07,tint:0xf27a24,tip:0xffa24c},
      {kind:"tube",pair:true,only:"long",skip:"plated",points:[[.455,-.55,.6],[.44,-.65,.6]],steps:1,radii:[.1,.1],tint:steelMid,stripe:steelLit,sides:8},
      // The goggles: two brass rings around amber glass.
      ...tipped(.08,[
      ...[[.25,.76,.85,.26]].flatMap(([x,y,z,turn])=>[
        {kind:"tube",skip:"covered helmed",pair:true,points:Array.from({length:11},(_,i)=>{const a=i*tau/10,u=.172*Math.sin(a);return [x+u*Math.cos(turn),y+.142*Math.cos(a),z-u*Math.sin(turn)]}),steps:14,radii:[.042,.042],tint:gold,stripe:goldLit,sides:5},
        {kind:"tube",skip:"covered helmed",pair:true,points:Array.from({length:11},(_,i)=>{const a=i*tau/10,u=.185*Math.sin(a);return [x+u*Math.cos(turn)-.02,y+.155*Math.cos(a),z-.06-u*Math.sin(turn)]}),steps:10,radii:[.05,.05],tint:0x2a1c1a,sides:4}]),
      {kind:"jewel",skip:"covered helmed",at:[0,.77,.86],size:[.08,.045,.05],tint:goldLit},
      {kind:"star",bare:true,skip:"covered helmed",pair:true,at:[.25,.76,.85],r:.155,thick:.04,points:5,waist:.93,tints:[0xe8821a,0xf2941f],core:0xffb648},
      {kind:"jewel",bare:true,skip:"covered helmed",at:[-.3,.8,.895],size:[.05,.022,.012],tint:0xfff2c4},{kind:"jewel",bare:true,skip:"covered helmed",at:[.2,.8,.895],size:[.05,.022,.012],tint:0xfff2c4}
      ])
    ],
    chest:[
      // Grey-white fur over both shoulders, in two tufted layers.
      ...[[.5,.05,.66,-.12,0xb9ac9c],[.42,.17,.6,.03,0xe9e2d6]].flatMap(([r,y,reach,low,tint],row)=>Array.from({length:12},(_,i)=>{
        const a=(i+row*.5)*tau/12,s=Math.sin(a),c=Math.cos(a),wide=1+.32*Math.abs(s);
        return {kind:"strand",skip:"plated padded",from:[r*.72*s,y+.1,r*.68*c],bend:[r*1.14*wide*s,y+.09,r*c],to:[reach*1.08*wide*s,low-.04*(i%2),reach*.95*c],w:.15,t:.05,tint,tip:row?0xffffff:0xe0d8ca,out:[s,.6,c],steps:4};
      })),
      {kind:"rings",only:"plated padded",turns:[[0,.23,-.01,.34,.055,0xb9ac9c],[0,.285,-.01,.32,.035,0xe9e2d6]],shade:0x8a7c6c},
      // Harness straps with brass buckles, belt and leather skirts.
      {kind:"flap",skip:"plated",pair:true,cols:[[[.3,-.38,.32],[.2,-.36,.4]],[[.36,-.1,.33],[.24,-.1,.42]],[[.36,.1,.3],[.24,.12,.36]]].reverse().map(([a,b])=>[b,a]),thick:.04,tint:0x4a3028,edge:0x7a5a48,pipe:.012},
      {kind:"plate",flat:true,skip:"plated",pair:true,out:[.35,0,1],rise:.04,bevel:.3,tint:0x3a2620,edge:gold,points:[[.2,-.06,.445],[.4,-.06,.36],[.4,-.24,.36],[.2,-.24,.445]]},
      {kind:"flap",pair:true,cols:[[[.06,-.7,.44],[.05,-.42,.44]],[[.3,-.74,.36],[.3,-.42,.33]],[[.46,-.7,.1],[.44,-.42,.08]]],thick:.035,tint:0x5a3a2c,other:0x4a3028,edge:goldDeep,pipe:.018},
      {kind:"lathe",at:[0,-.39,.005],depth:.95,count:18,rows:[[-.085,.39,0x2a1a14],[-.08,.445,0x2a1a14],[-.055,.46,goldDeep],[-.035,.455,0x4a3028],[.05,.455,0x4a3028],[.07,.445,goldDeep],[.085,.39,0x2a1a14],[-.085,.39,0x2a1a14]]},
      {kind:"plate",flat:true,out:[0,0,1],rise:.05,bevel:.3,tint:0x3a2620,edge:goldLit,points:[[-.13,-.29,.45],[.13,-.29,.45],[.13,-.5,.45],[-.13,-.5,.45]]},
      {kind:"plate",flat:true,skip:"plated padded",pair:true,out:[1,.35,.2],rise:.06,bevel:.26,tint:gold,edge:goldLit,points:[[.5,.06,.2],[.56,.05,-.2],[.62,-.14,-.2],[.58,-.16,.2]]}
    ]
  },

  // The eclipse falcon: a full white turban striped with gold, a falcon with raised wings around a dark sun, black hair, teal scarf.
  falcon:{
    headRatio:1.28,seat:[-.08,.03],dye:"#efe0c4",cape:"#e8dcc4",thread:"#2a9a94",glow:.015,outline:0x14100c,view:[.52,3.55],
    grim:{shade:0xa29aae,edge:0xffe2b0,lit:1.08,stain:.06,power:.6,rim:.2,fill:.3},
    face:{
      jaw:.52,skin:["#a86436","#eda56c","#e09258"],temple:"#2a1a1a",
      eye:{shape:"hawk",socket:"#7a3c1e",white:"#fffaf0",iris:["#8a4a08","#e8a41c","#ffe67a"],ring:"#4a2404",pupil:"#1c0c02",glow:"#fff6b0",shade:"#2a140a66",lash:"#120c10",lid:"#5a2c18"},
      brow:{shape:"angled",tint:"#17121a"},nose:"#8a4c28",cut:"#bc7040",mouth:{shape:"calm",tint:"#4a2012"},goatee:"#1c1518",line:"#3a1c10"
    },
    her:{jaw:.46,eye:{shape:"bold"},brow:{shape:"arched"},goatee:null,mouth:{shape:"lips",tint:"#5a2014",lips:"#b8593c"}},
    head:[
      {kind:"cap",slim:true,tints:[0x17131a,0x241d28]},
      // Folds of cloth that part over the brow, gold stripes laid in two of them. Under a forged helm only the lowest remain.
      {kind:"turban",skip:"covered helmed",drop:.2,lean:.07,rows:[[.6,.64,linenDeep],[.6,.74,linenDeep],[.66,.8,linen],[.74,.81,linenLit],[.8,.775,linen],[.815,.79,gold],[.85,.79,gold],[.86,.77,linenDeep],[.89,.81,linen],[.97,.82,linenLit],[1.05,.76,linen],[1.065,.765,gold],[1.095,.75,gold],[1.1,.725,linenDeep],[1.13,.74,linen],[1.2,.67,linenLit],[1.26,.55,linen],[1.27,.51,linenDeep],[1.31,.48,linen],[1.37,.28,linenLit],[1.39,0,linenLit]]},
      {kind:"turban",only:"helmed",skip:"covered",drop:.1,lean:.03,rows:[[.56,.62,linenDeep],[.58,.7,linenDeep],[.64,.72,linen],[.7,.68,linenLit],[.8,.64,linen],[.92,.42,linen],[.97,0,linenLit]]},
      {kind:"strand",skip:"covered helmed",from:[-.6,.7,.44],bend:[-.2,.7,.92],to:[.34,1.08,.72],w:.085,t:.04,tint:linenLit,tip:linen,out:[-.1,.1,1],steps:6},
      // The end of the cloth hangs down behind.
      ...[[[-.3,.66,-.62],[-.9,.3,-.66],[-.78,-.56,-.5],.24],[[.3,.66,-.62],[.84,.24,-.7],[.72,-.38,-.6],.2],[[0,.7,-.74],[-.1,.2,-1.08],[-.12,-.62,-.86],.26]].map(([from,bend,to,w],i)=>({kind:"strand",skip:"covered",loose:.8,from,bend,to,w,t:.05,tint:i===1?linen:linenLit,tip:i===2?linenDeep:linen,steps:8})),
      {kind:"fringe",locks:fringe,tints:[0x17131a,0x2c2632,0x4a4252]},
      {kind:"strand",from:[.12,.72,.52],bend:[.06,.58,.68],to:[-.08,.38,.6],w:.08,t:.035,tint:0x2c2632,tip:0x4a4252},
      ...[[[.42,.64,.32],[.62,.5,.46],[.72,.42,.48],.075],[[.44,.56,.24],[.68,.36,.4],[.72,.14,.42],.095],[[.46,.46,.12],[.76,.3,.24],[.86,.14,.24],.09],[[.44,.42,-.02],[.74,.06,.06],[.68,-.12,.14],.12],[[.36,.4,-.26],[.66,.04,-.4],[.64,-.16,-.46],.14],[[.14,.4,-.4],[.24,0,-.68],[.2,-.2,-.74],.15]].map(([from,bend,to,w],i)=>
        ({kind:"strand",pair:true,loose:.82,sink:i>2?.24:.04,from,bend,to,w,t:.05,tint:i%2?0x2c2632:0x17131a,tip:0x4a4252})),
      ...nape([0x17131a,0x2c2632]),
      // Noura: long black locks to the chest, and gold drops.
      {kind:"strand",only:"long",skip:"plated",pair:true,loose:.85,from:[.46,.34,.26],bend:[.74,-.1,.5],to:[.52,-.74,.52],w:.13,t:.055,tint:0x241d28,tip:0x4a4252,steps:8},
      {kind:"jewel",flat:true,only:"long",pair:true,at:[.6,.06,.44],size:[.05,.12,.04],tint:goldLit},
      // The falcon: three feathers a side, the ring of the eclipse, head and tail.
      ...[[.24,.84,.57,1.26,.062],[.22,.81,.56,1.12,.058],[.2,.78,.5,.99,.05],[.18,.76,.4,.87,.042]].map(([bx,by,x,y,w],i)=>
        ({kind:"strand",flat:true,skip:"covered helmed",pair:true,from:[.07,.86-i*.03,.95],bend:[bx+.12,by,.99],to:[x,y,.86],w,t:.03,tint:i%2?gold:goldLit,tip:i%2?goldLit:0xffeaa8,out:[.15,0,1],root:.85,steps:6})),
      {kind:"tube",flat:true,skip:"covered helmed",points:Array.from({length:11},(_,i)=>{const a=i*tau/10;return [.115*Math.sin(a),.87+.115*Math.cos(a),1.0]}),steps:14,radii:[.035,.035],tint:goldLit,stripe:gold,sides:5},
      {kind:"jewel",flat:true,skip:"covered helmed",at:[0,.68,.97],size:[.065,.14,.04],tint:gold},
      {kind:"plate",flat:true,skip:"covered helmed",out:[0,.05,1],rise:.06,bevel:.28,tint:goldLit,edge:goldDeep,points:[[-.09,.98,.97],[-.08,1.12,.95],[0,1.2,.94],[.1,1.18,.94],[.12,1.08,.95],[.08,.98,.97]]},
      {kind:"plate",flat:true,skip:"covered helmed",out:[0,.05,1],rise:.045,bevel:.3,tint:gold,edge:goldDeep,points:[[.08,1.16,.95],[.18,1.12,.95],[.2,1.04,.95],[.1,1.08,.95]]},
      {kind:"star",bare:true,skip:"covered helmed",at:[0,.87,.995],r:.1,thick:.02,points:5,waist:.92,tints:[0x100a10,0x1c1218],core:0x100a10},
      {kind:"jewel",bare:true,skip:"covered helmed",at:[.055,1.12,1.0],size:[.016,.016,.02],tint:0x2a1408}
    ],
    chest:[
      // Teal scarf in heavy folds, a gold-edged end across the chest.
      ...wrap([[0,.08,.01,.43,.09,tealDeep],[.012,.17,.02,.42,.085,teal],[-.01,.255,.01,.38,.07,tealLit]],[[0,.215,-.01,.33,.05,tealDeep],[-.01,.275,-.01,.335,.055,teal]],0x0a4644),
      {kind:"strand",skip:"plated",from:[-.32,.17,.27],bend:[-.02,.04,.56],to:[.32,-.2,.36],w:.15,t:.055,tint:teal,tip:tealLit,out:[0,.25,1],steps:7},
      {kind:"strand",skip:"plated",from:[.32,.2,.26],bend:[.12,.05,.54],to:[-.16,-.14,.42],w:.12,t:.05,tint:tealLit,tip:teal,out:[0,.25,1],steps:7},
      {kind:"flap",skip:"plated",cols:[[[-.4,-.02,.24],[-.34,.1,.28]],[[-.14,-.2,.44],[-.06,-.07,.47]],[[.14,-.38,.45],[.22,-.24,.44]]],thick:.04,tint:tealDeep,other:teal,edge:gold,pipe:.02},
      // Domed white and gold shoulder plates.
      ...[[.39,.0,1],[.365,.105,.8]].map(([x,y,k])=>({kind:"lathe",skip:"plated padded",pair:true,at:[x,y,0],depth:1.15,count:12,
        rows:[[-.1,0,goldDeep],[-.09,.215*k,goldDeep],[-.055,.24*k,gold],[-.015,.235*k,goldLit],[-.005,.215*k,linen],[.06,.17*k,linenLit],[.11,.09*k,linenLit],[.125,0,gold]]})),
      {kind:"star",flat:true,skip:"plated padded",pair:true,at:[.45,.03,.25],r:.11,thick:.035,tints:[goldLit,goldDeep],core:gold,waist:.42},
      // Sash and a white tabard with gold hems.
      {kind:"flap",cols:[[[-.18,-.74,.42],[-.2,-.4,.41]],[[0,-.86,.45],[0,-.4,.45]],[[.18,-.74,.42],[.2,-.4,.41]]],thick:.03,tint:linenLit,other:linen,edge:gold,pipe:.02},
      {kind:"lathe",at:[0,-.4,.005],depth:.93,count:18,rows:[[-.08,.39,tealDeep],[-.075,.435,tealDeep],[-.05,.452,gold],[-.03,.448,teal],[.045,.448,teal],[.065,.438,gold],[.08,.39,tealDeep],[-.08,.39,tealDeep]]},
      {kind:"jewel",flat:true,at:[0,-.4,.44],size:[.1,.11,.05],tint:goldLit},
      {kind:"jewel",bare:true,at:[0,-.4,.475],size:[.05,.065,.04],tint:0x18b0a4}
    ]
  },

  // The warden of the roots: a crown of antlers and leaves around a green stone, waves of brown hair, two pale strokes on each cheek.
  roots:{
    headRatio:1.28,seat:[-.08,.03],dye:"#6f8f5a",cape:"#2f6a26",thread:"#c8a848",glow:.015,outline:0x0e140a,view:[.62,3.9],
    grim:{shade:0x9c968a,edge:0xf2e0a0,lit:1.12,stain:.1,power:.65,rim:.24,fill:.34},
    face:{
      jaw:.52,skin:["#a26440","#e6a272","#d88e5e"],temple:"#3a2018",
      eye:{shape:"hawk",socket:"#74402a",white:"#fbfff4",iris:["#1a6a10","#5cc82a","#ccff80"],ring:"#0e3c08",pupil:"#062006",glow:"#e6ffa8",shade:"#10240a66",lash:"#1c100c",lid:"#5a2e1c"},
      brow:{shape:"straight",tint:"#3a2016"},nose:"#84482a",cut:"#b46e48",marks:"#f2dfae",mouth:{shape:"calm",tint:"#4a2014"},line:"#3a1c10"
    },
    her:{jaw:.47,eye:{shape:"bold"},brow:{shape:"arched"},mouth:{shape:"lips",tint:"#5a2016",lips:"#c06a4c"}},
    head:[
      {kind:"cap",slim:true,tints:[0x3a2219,0x4e3024]},
      // Bare hair above the crown, combed back from the brow.
      {kind:"shell",skip:"covered",tuck:true,n:14,lining:0x22130d,edge:bark,rows:[[.2,.6,-.03,1.35,bark],[.46,.65,-.03,1.25,bark],[.6,.655,-.02,.95,barkLit],[.72,.66,-.02,0,barkLit],[.84,.62,-.03,0,bark],[.97,.47,-.05,0,barkLit],[1.06,.26,-.08,0,bark],[1.08,0,-.1,0,barkLit]]},
      {kind:"part",locks:[[.06,.5,.3,.125,0],[.1,.42,.5,.12,1],[-.02,.17,.52,.09,0],[-.04,-.06,.43,.1,1],[-.08,-.36,.5,.125,0],[-.12,-.52,.3,.125,1]],tints:[0x3a2219,0x5a382a,0x855844]},
      // Waves past the shoulders for Noura; Rashid's stop at the jaw.
      ...[[[.42,.66,.3],[.74,.44,.44],[.62,.06,.46],.12],[[.46,.56,.18],[.88,.34,.26],[.76,-.06,.32],.13],[[.44,.5,0],[.94,.14,.04],[.78,-.2,.06],.14],[[.36,.46,-.26],[.8,.04,-.44],[.66,-.26,-.5],.16],[[.14,.46,-.42],[.32,0,-.8],[.24,-.32,-.8],.18]].map(([from,bend,to,w],i)=>
        ({kind:"strand",pair:true,skip:"long",loose:.8,from,bend,to:[to[0],to[1]+.08,to[2]],w:w*.9,t:.06,tint:i%2?0x5a382a:0x43281e,tip:0x855844,steps:7})),
      ...[[[.42,.66,.3],[.84,.4,.46],[.6,-.04,.5],.13],[[.46,.58,.18],[1.0,.3,.26],[.84,-.34,.34],.15],[[.44,.5,0],[1.06,.06,.0],[.9,-.6,.06],.17],[[.36,.46,-.26],[.86,-.04,-.5],[.74,-.72,-.5],.19],[[.14,.46,-.42],[.34,-.1,-.88],[.26,-.84,-.84],.21]].map(([from,bend,to,w],i)=>
        ({kind:"strand",pair:true,only:"long",loose:.76,from,bend,to,w,t:.065,tint:i%2?0x5a382a:0x43281e,tip:0x855844,steps:6})),
      ...nape([0x43281e,0x5a382a]),
      {kind:"plait",only:"long",skip:"plated",points:[[.54,.08,.44],[.66,-.22,.58],[.56,-.5,.65],[.5,-.76,.6]],knots:8,w:.135,tint:0x4a2c20,tip:0x74493a},
      {kind:"strand",only:"long",skip:"plated",from:[.5,-.74,.6],bend:[.5,-.92,.62],to:[.44,-1.06,.54],w:.09,t:.06,tint:0x5a382a,tip:0x855844},
      ...[[.645,-.2,.55],[.51,-.74,.61]].map(([x,y,z])=>({kind:"tube",only:"long",skip:"plated",points:[[x+.01,y+.05,z-.01],[x-.01,y-.05,z+.01]],steps:1,radii:[.115,.115],tint:gold,stripe:goldLit,sides:8})),
      // Antlers of old wood, forked twice.
      {kind:"tube",skip:"covered helmed",pair:true,points:[[.4,.74,.24],[.6,1.0,.22],[.76,1.14,.2],[1.02,1.2,.16],[1.2,1.42,.14],[1.2,1.6,.12]],steps:12,radii:[.105,.095,.08,.065,.045,0],tint:0xa8744a,stripe:0xc08c5c,sides:6},
      {kind:"tube",skip:"covered helmed",pair:true,points:[[.6,1.0,.22],[.58,1.26,.2],[.7,1.48,.18],[.66,1.66,.16]],steps:7,radii:[.075,.065,.045,0],tint:0xa8744a,stripe:0xc08c5c,sides:6},
      {kind:"tube",skip:"covered helmed",pair:true,points:[[.98,1.18,.17],[1.2,1.16,.17],[1.38,1.28,.16]],steps:4,radii:[.055,.04,0],tint:0xc08c5c,stripe:0xa8744a,sides:5},
      // Leaves at the temples.
      ...[[[.86,1.0,.46],[1.14,.98,.38],.1,leafLit],[[.94,.84,.5],[1.24,.74,.4],.11,leaf],[[.86,.68,.56],[1.12,.46,.46],.11,leafLit],[[.72,.62,.62],[.84,.32,.56],.09,leaf]].map(([bend,to,w,tint],i)=>
        ({kind:"strand",skip:"covered helmed",pair:true,from:[.56,.72,.48],bend,to,w,t:.022,tint,tip:0xb8e04a,out:[.3,.25,1],root:.5,steps:6})),
      ...[[[.3,1.0,.5],[.4,1.24,.42],.08,leaf],[[.44,.94,.52],[.6,1.12,.5],.07,leafLit]].map(([bend,to,w,tint])=>({kind:"strand",skip:"covered helmed",pair:true,from:[.24,.8,.66],bend,to,w,t:.022,tint,tip:0xb8e04a,out:[.2,.1,1],root:.5,steps:5})),
      // The gold band rises to each side and meets in a point between the brows.
      {kind:"panel",skip:"covered helmed",r:.735,rLow:.72,thick:.05,tint:gold,shine:[[-.5,.2,.35]],edge:goldLit,cols:[[-Math.PI,.7,.76],[-2.2,.7,.76],[-1.3,.7,.77],[-.85,.76,.84],[-.42,.74,.82],[0,.58,.7],[.42,.74,.82],[.85,.76,.84],[1.3,.7,.77],[2.2,.7,.76],[Math.PI,.7,.76]]},
      {kind:"jewel",flat:true,pair:true,skip:"covered glasses",at:[.575,.12,.42],size:[.035,.045,.035],tint:goldLit},
      {kind:"jewel",flat:true,pair:true,skip:"covered glasses",at:[.58,-.03,.44],size:[.06,.13,.045],tint:0x2cc84a},
      {kind:"star",flat:true,skip:"covered helmed",at:[-.6,.66,.66],r:.17,thick:.035,points:5,waist:.52,turn:.3,tints:[0xffffff,0xfbeef2],core:gold},
      {kind:"jewel",flat:true,skip:"covered helmed",at:[0,.9,.77],size:[.16,.28,.08],tint:goldLit},
      {kind:"jewel",bare:true,skip:"covered helmed",at:[0,.91,.82],size:[.108,.2,.07],tint:0x22c04a},
      {kind:"jewel",bare:true,skip:"covered helmed",at:[0,.95,.875],size:[.04,.07,.03],tint:0xd8ffe0}
    ],
    chest:[
      // Standing collar with gold hems and a stone at the throat.
      {kind:"shell",skip:"plated padded",n:18,lining:0x12301c,edge:gold,rim:[goldLit,gold],rows:[[.04,.43,0,.2,gold],[.07,.42,0,.2,gold],[.09,.41,0,.2,0x1f5a34],[.2,.35,0,.26,0x1f5a34],[.28,.35,0,.34,gold],[.31,.35,0,.36,gold]]},
      {kind:"rings",only:"plated padded",turns:[[0,.23,-.01,.32,.05,0x1f5a34],[0,.285,-.01,.32,.03,gold]],shade:0x12301c},
      // Leaves layered over the shoulders, a curling vine on top.
      ...[[.54,-.2,.19,leafDeep],[.5,-.05,.18,leaf],[.44,.08,.16,leafLit]].flatMap(([r,low,w,tint],row)=>[-.6,0,.6].map((q,i)=>{
        const s=Math.cos(q),c=Math.sin(q);
        return {kind:"strand",skip:"plated padded",pair:true,from:[.2+.06*s,.17,.12*c],bend:[(r+.06)*s+.02,.2-row*.01,r*c],to:[(r+.16)*s+.02,low-.03*(i%2),(r+.12)*c],w,t:.022,tint,tip:row?0xb8e04a:leafLit,out:[s*.6,.8,c*.6],root:.5,steps:4};
      })),
      {kind:"tube",skip:"plated padded",pair:true,points:[[.12,.1,.4],[.34,.22,.34],[.56,.18,.2],[.62,.04,.26],[.52,-.02,.34],[.46,.06,.36]],steps:10,radii:[.03,.036,.032,.024,.012],tint:0xa8b83c,stripe:0xc4d050,sides:4},
      // Bodice of overlapping leaves, belt, and a skirt of leaves.
      ...[[.08,.3,-.1,.13],[.2,.42,-.22,.12],[.06,.1,-.3,.12]].map(([x,to,y,w],i)=>({kind:"strand",skip:"plated",pair:true,from:[x*.4,.08-i*.09,.38],bend:[x+.04,.02-i*.1,.52],to:[to*.8,y-.02,.4],w,t:.022,tint:i%2?leaf:leafDeep,tip:leafLit,out:[.2,.1,1],steps:5})),
      ...Array.from({length:10},(_,i)=>{const a=(i+.5)*tau/10,s=Math.sin(a),c=Math.cos(a);return {kind:"strand",from:[.38*s,-.36,.36*c],bend:[.56*s,-.5,.53*c],to:[.52*s,-.8+.05*(i%2),.5*c],w:.155,t:.025,tint:i%2?leaf:leafDeep,tip:leafLit,out:[s,.1,c],root:.8,steps:4}}),
      {kind:"lathe",at:[0,-.38,.005],depth:.93,count:18,rows:[[-.06,.39,0x4a2e1c],[-.055,.435,0x4a2e1c],[-.035,.45,gold],[.035,.45,goldLit],[.055,.435,0x4a2e1c],[.06,.39,0x4a2e1c],[-.06,.39,0x4a2e1c]]},
      {kind:"jewel",flat:true,skip:"plated",at:[0,-.04,.47],size:[.12,.17,.06],tint:goldLit},
      {kind:"jewel",bare:true,skip:"plated",at:[0,-.04,.51],size:[.072,.115,.055],tint:0x22c04a},
      {kind:"jewel",flat:true,at:[0,-.38,.44],size:[.09,.1,.05],tint:goldLit},
      {kind:"jewel",bare:true,at:[0,-.38,.475],size:[.045,.055,.04],tint:0x22c04a}
    ]
  },

  // The dark knight: a tall faceted hood, a brow that comes down in a wedge under one violet stone, and nothing in it but two eyes.
  shadow:{
    headRatio:1,seat:[-.08,.03],dye:"#75659c",glow:.02,outline:0x07040e,wear:.3,metal:[.6,.2],thread:"#9382c4",
    grim:{shade:0x8a6cae,edge:0x9a86f0,lit:1.25,stain:.28,power:.95,fill:.8},
    eyes:{core:0xffffff,rim:0x5fd0ff,halo:0x1f8dff},
    head:[
      // Noura's hair falls out of the hood on both sides and down the back.
      {kind:"strand",pair:true,only:"long",loose:.85,from:[.6,.1,.5],bend:[.88,-.2,.66],to:[.64,-.9,.5],w:.18,t:.06,tint:lilac,tip:lilacLit,steps:7},
      {kind:"strand",pair:true,only:"long",loose:.8,from:[.66,.04,.34],bend:[.98,-.3,.38],to:[.84,-.72,.26],w:.14,t:.05,tint:lilacDeep,tip:lilac,steps:7},
      {kind:"strand",pair:true,only:"long",loose:.75,from:[.3,-.05,-.6],bend:[.42,-.4,-.95],to:[.3,-1.02,-.78],w:.16,t:.06,tint:lilacDeep,tip:lilac,steps:7},
      {kind:"shell",flat:true,skip:"covered",n:14,lining:0x05030a,edge:duskDeep,rows:[
        [-.23,.44,-.015,.78,ironDeep],[-.075,.833,-.015,.8,hoodDeep],[.42,.86,-.015,.79,hoodDeep],[.6,.862,-.015,.76,hoodDeep],[.78,.82,-.015,.66,hoodDeep],[.95,.745,-.015,.5,hood],
        [1.27,.462,-.015,0,hood],[1.62,0,-.015,0,hoodLit]]},
      {kind:"shell",flat:true,only:"covered",n:14,lining:0x05030a,edge:duskDeep,rows:[
        [-.23,.44,-.015,.78,ironDeep],[-.075,.833,-.015,.8,hoodDeep],[.42,.835,-.015,.79,hoodDeep],[.56,.8,-.015,.6,hoodDeep],[.7,.68,-.015,0,hood],[.8,0,-.015,0,hood]]},
      // The roof over the brow, then the brow with its worn rim, reaching out over the eyes.
      {kind:"facets",flat:true,skip:"covered",pair:true,list:[
        [hoodLit,[0,.95,1.02],[0,1.64,.14],[.64,1.09,.39],[.83,.8,.42],[.87,.55,.42],[.765,.47,.67]],
        [silverDim,[0,.985,1.02],[.785,.475,.675],[.765,.415,.69],[0,.9,1.045]],
        [ironLit,[0,.9,1.045],[.765,.415,.69],[.63,.47,.7],[0,.71,.97]]]},
      {kind:"facets",flat:true,only:"covered",pair:true,list:[
        [silverDim,[0,.82,1.0],[.785,.475,.675],[.765,.415,.69],[0,.74,1.03]],
        [ironLit,[0,.74,1.03],[.765,.415,.69],[.63,.45,.7],[0,.6,.97]]]},
      // Cheek guards down to the point of the chin.
      {kind:"facets",flat:true,pair:true,list:[
        [iron,[.765,.415,.69],[.7,-.08,.7],[.56,.02,.7],[.63,.47,.7]],
        [iron,[.7,-.08,.7],[0,-.22,1.03],[0,-.07,.93],[.56,.02,.7]],
        [ironDeep,[.785,.475,.675],[.82,.5,.38],[.79,-.06,.36],[.7,-.08,.7]],
        [ironDeep,[.7,-.08,.7],[.79,-.06,.36],[.44,-.22,.3],[0,-.22,1.03]]]},
      {kind:"plate",flat:true,pair:true,out:[.5,0,1],rise:.035,bevel:.25,tint:ironLit,edge:silverDim,points:[[.0,-.225,1.04],[.0,-.06,.95],[.2,-.035,.88],[.34,-.13,.89]]},
      // Rashid: swept steel fins at the temples. Noura: a soft peak that droops back.
      {kind:"plate",flat:true,skip:"covered long",aside:[.05,0,-.1],pair:true,both:true,out:[1,.2,.45],rise:.05,bevel:.28,tint:ironLit,edge:silverDim,points:[[.8,.4,.42],[.84,.64,.36],[.98,.93,-.24],[.93,.58,-.16],[.84,.36,.1]]},
      {kind:"tube",flat:true,skip:"covered domed",only:"long",sides:6,steps:3,radii:[.34,.27,.17,.08,0],tint:hood,stripe:hoodLit,points:[[0,1.3,-.1],[0,1.56,-.36],[0,1.5,-.78],[0,1.24,-1.06]]},
      // A pale seam and a stone on the back, for the chase camera.
      {kind:"facets",flat:true,skip:"covered",pair:true,list:[[silverDim,[0,.42,-.93],[.56,.74,-.74],[.53,.81,-.73],[0,.53,-.93]]]},
      {kind:"jewel",flat:true,skip:"covered",at:[0,.52,-.915],size:[.15,.25,.06],tint:silverDim},
      {kind:"jewel",bare:true,skip:"covered",at:[0,.52,-.955],size:[.085,.155,.045],tint:0xa348e8},
      {kind:"lathe",flat:true,at:[0,0,0],depth:1.1,count:12,rows:[[-.27,.45,ironDeep],[-.157,.7,dusk],[-.09,.735,violet],[-.052,.7,duskDeep]]},
      {kind:"jewel",flat:true,skip:"covered helmed",at:[0,.925,1.05],size:[.2,.31,.085],tint:silverDim},
      {kind:"jewel",bare:true,skip:"covered helmed",at:[0,.925,1.125],size:[.12,.205,.07],tint:0xae34ff}
    ],
    chest:[
      // A cowl worn down on the shoulders, and its torn ends over the cape.
      {kind:"rings",turns:[[0,.13,-.02,.38,.075,duskDeep],[.01,.21,-.03,.35,.06,dusk]],shade:0x120b1c,skip:"plated"},
      {kind:"rings",turns:[[0,.215,-.01,.33,.05,duskDeep],[-.01,.275,-.01,.32,.045,dusk]],shade:0x120b1c,only:"plated"},
      ...[[-.36,-.5,-.26,.13],[-.17,-.24,-.16,.14],[.02,.03,-.1,.13],[.19,.26,-.17,.14],[.37,.5,-.24,.13]].map(([x,to,y,w],i)=>
        ({kind:"strand",from:[x*.8,.2,-.26],bend:[x*1.15,.12,-.5],to:[to,y,-.5],w,t:.03,tint:i%2?violet:dusk,tip:i%2?violetLit:violet,out:[0,.2,-1],steps:6})),
      // Breastplate: two beaten halves on a keel, narrow lames below.
      {kind:"plate",flat:true,skip:"plated",pair:true,out:[.45,.1,1],rise:.075,bevel:.16,tint:iron,edge:scuff,points:[[.012,.1,.44],[.26,.12,.35],[.38,-.03,.25],[.3,-.2,.32],[.012,-.24,.47]]},
      {kind:"panel",flat:true,skip:"plated",r:.45,rLow:.44,thick:.04,tint:ironDeep,edge:ironLit,cols:[[-.8,-.3,-.18],[-.4,-.33,-.2],[0,-.37,-.24],[.4,-.33,-.2],[.8,-.3,-.18]]},
      {kind:"plate",flat:true,skip:"plated",pair:true,out:[.3,.1,-1],rise:.05,bevel:.18,tint:ironDeep,edge:ironLit,points:[[.01,.12,-.37],[.3,.1,-.3],[.34,-.1,-.28],[.01,-.3,-.4]]},
      // Shoulders: three overlapping blades, the upper one drawn out to a point.
      ...[[.43,-.09,.2,ironDeep,ironLit],[.41,.01,.225,iron,scuff]].map(([x,y,r,tint,edge])=>({kind:"lathe",flat:true,skip:"plated padded",pair:true,at:[x,y,0],depth:1.2,count:6,
        rows:[[-.075,0,ironDeep],[-.07,r,edge],[-.035,r*1.04,edge],[.03,r*.86,tint],[.1,r*.45,tint],[.115,0,tint]]})),
      {kind:"plate",flat:true,skip:"plated padded",pair:true,out:[.25,1,.1],rise:.09,thick:.06,bevel:.24,tint:ironLit,edge:scuff,points:[[.2,.17,.2],[.46,.12,.27],[.78,.27,-.02],[.48,.12,-.27],[.2,.17,-.22]]},
      // Belt, and plates over the hips.
      {kind:"lathe",flat:true,at:[0,-.41,.005],depth:.92,count:12,rows:[[-.075,.4,0x120e18],[-.07,.45,0x1a1520],[-.045,.465,ironLit],[-.03,.455,0x241c26],[.05,.455,0x241c26],[.065,.44,ironLit],[.08,.4,0x120e18],[-.075,.4,0x120e18]]},
      {kind:"plate",flat:true,pair:true,out:[.75,.15,.7],rise:.05,bevel:.2,tint:iron,edge:scuff,points:[[.19,-.44,.45],[.42,-.43,.24],[.47,-.58,.26],[.37,-.76,.36],[.23,-.6,.47]]},
      {kind:"plate",flat:true,pair:true,out:[.9,.15,-.45],rise:.045,bevel:.2,tint:ironDeep,edge:ironLit,points:[[.45,-.43,.16],[.4,-.44,-.24],[.42,-.62,-.3],[.52,-.72,-.08],[.52,-.6,.14]]},
      {kind:"plate",flat:true,out:[0,.1,1],rise:.05,bevel:.25,tint:ironLit,edge:scuff,points:[[-.1,-.37,.43],[.1,-.37,.43],[.12,-.44,.43],[0,-.54,.45],[-.12,-.44,.43]]},
      {kind:"jewel",flat:true,skip:"plated",at:[0,.06,.47],size:[.09,.11,.06],tint:scuff},
      {kind:"jewel",bare:true,skip:"plated",at:[0,.06,.505],size:[.05,.065,.05],tint:0x8a4fd0}
    ]
  },

  // The tide dancer: a gold tiara under two breaking waves, long bright blue hair, pearls, shells and a sure open smile.
  tide:{
    headRatio:1.28,seat:[-.08,.03],dye:"#a8a8ff",cape:"#2f86d8",thread:"#e6c060",glow:.015,outline:0x07143a,view:[.6,3.75],
    grim:{shade:0x9aa6d0,edge:0xb8f0ff,lit:1.12,stain:.03,power:.8,rim:.3,fill:.36},
    face:{
      jaw:.5,skin:["#dca184","#ffe6d0","#ffd6b8"],temple:"#8a5a68",
      eye:{shape:"hawk",socket:"#a06a5c",white:"#fbfeff",iris:["#0a3a9c","#1c9af2","#a6f6ff"],ring:"#082a70",pupil:"#04163c",glow:"#e2ffff",shade:"#0a245a55",lash:"#0e1c46",lid:"#8a5048"},
      brow:{shape:"angled",tint:"#1c4aa4"},nose:"#b87450",cut:"#dc9a74",mouth:{shape:"open",tint:"#7a2a24",inner:"#a8342e",tongue:"#ee8070"},line:"#5a3a3a"
    },
    her:{jaw:.45,eye:{shape:"bold"},brow:{shape:"arched",tint:"#2456b4"},mouth:{shape:"open",tint:"#8a2c2c",inner:"#b03a38",tongue:"#f48a7c",lips:"#e07468"}},
    head:ordered([
      {kind:"cap",slim:true,tints:[0x1c50b4,0x2668cc]},
      {kind:"shell",skip:"covered",tuck:true,n:16,lining:0x12337c,edge:0x1c50b4,shine:[[-.75,.25,.3],[.9,.2,.2]],rows:[[.2,.6,-.03,1.35,0x2464cc],[.46,.65,-.03,1.25,0x2a70d6],[.6,.665,-.02,.95,0x2f7cdc],[.72,.68,-.02,0,0x3a8ae8],[.86,.65,-.03,0,0x3482e0],[1.0,.5,-.05,0,0x3a8ae8],[1.1,.27,-.08,0,0x4a9cf2],[1.12,0,-.1,0,0x4a9cf2]]},
      {kind:"part",steps:5,locks:[[.08,.5,.34,.125,0],[.12,.4,.5,.12,1],[-.02,.16,.5,.1,0],[-.02,.04,.42,.09,1],[-.08,-.34,.5,.125,0],[-.12,-.52,.32,.125,1]],tints:[0x2a72d8,0x4a9cf0,0xa2dcff]},
      ...mane([[[.42,.66,.3],[.76,.46,.44],[.66,.1,.5],.12],[[.46,.56,.18],[.94,.36,.26],[.8,-.04,.36],.13],[[.44,.5,0],[1.0,.16,.04],[.86,-.2,.06],.14],[[.36,.46,-.26],[.86,.06,-.46],[.74,-.3,-.5],.17],[[.14,.46,-.42],[.32,0,-.84],[.26,-.4,-.84],.19]],[0x2262c8,0x3c8ce8,0x9ad6ff],{skip:"long"}),
      // Noura's hair pours down in long waves, each lock turning out again at its end.
      ...mane([[[.42,.66,.3],[.88,.42,.46],[.62,-.02,.54],.13],[[.46,.58,.18],[1.06,.3,.28],[.86,-.34,.36],.16],[[.44,.5,0],[1.12,.06,.02],[.94,-.62,.08],.18],[[.36,.46,-.26],[.92,-.04,-.5],[.8,-.74,-.5],.2],[[.14,.46,-.42],[.36,-.1,-.92],[.28,-.88,-.86],.22]],[0x2262c8,0x3c8ce8,0x9ad6ff],{only:"long",loose:.76}),
      ...mane([[[.72,.1,.42],[.6,-.3,.56],[.86,-.52,.5],.1],[[.94,-.3,.14],[.82,-.7,.16],[1.14,-.86,.12],.13],[[.74,-.4,-.5],[.62,-.88,-.56],[.96,-1.04,-.5],.14]],[0x4a9cf0,0x5cacf6,0xc8ecff],{only:"long",skip:"plated dressed",steps:4}),
      veil(0x2262c8,0x2f7cdc),
      ...nape([0x2262c8,0x3c8ce8]),
      // One great wave and a lesser one break outwards behind the tiara.
      ...breaker(-1,.86),...breaker(1,.66),
      // The tiara rises to a peak around its stone.
      {kind:"panel",skip:"covered helmed",r:.755,rLow:.735,thick:.05,tint:0xffc95c,shine:[[-.5,.2,.35]],edge:goldLit,cols:[[-1.75,.6,.66],[-1.2,.62,.7],[-.8,.69,.8],[-.42,.72,.86],[-.16,.73,1.0],[0,.7,1.08],[.16,.73,1.0],[.42,.72,.86],[.8,.69,.8],[1.2,.62,.7],[1.75,.6,.66]]},
      ...[[.47,.63,.6],[.62,.55,.46],[.7,.5,.3],[.74,.52,.13]].map(([x,y,z])=>pearl(x,y,z,.058,{skip:"covered helmed",pair:true})),
      ...stone([0,.94,.78],[.11,.175],0x28b4ff,0xe8fcff,"covered helmed"),
      // Pearls in the ears, with shells below them for Noura.
      {...pearl(.49,.19,.33,.055,{skip:"covered glasses"}),pair:true},
      ...[-.5,-.17,.17,.5].map(a=>({kind:"strand",flat:true,pair:true,only:"long",skip:"covered",from:[.5,.14,.36],bend:[.5+.12*a,.05,.41],to:[.5+.2*a,-.05+.05*Math.abs(a),.4],w:.045,t:.03,tint:0xf6d8c0,tip:0xfff4e8,out:[.3,0,1],root:.8,steps:4})),
      {kind:"jewel",flat:true,pair:true,only:"long",skip:"covered",at:[.5,-.12,.4],size:[.045,.1,.035],tint:0x3cc4ff}
    ]),
    chest:ordered([
      // A gold neck ring with a stone, a blue bodice, and pale water-silk falling from both shoulders.
      {kind:"rings",skip:"plated",turns:[[0,.2,-.01,.33,.05,0x1f58c0],[0,.265,-.01,.33,.032,gold]],shade:0x12337c},
      {kind:"rings",only:"plated",turns:[[0,.23,-.01,.33,.05,0x2f7cdc],[0,.285,-.01,.32,.03,gold]],shade:0x12337c},
      {kind:"flap",skip:"plated",cols:[[[-.38,-.34,.24],[-.36,.02,.24]],[[-.2,-.36,.4],[-.2,.08,.4]],[[0,-.38,.45],[0,-.04,.46]],[[.2,-.36,.4],[.2,.08,.4]],[[.38,-.34,.24],[.36,.02,.24]]],thick:.04,tint:0x1f58c8,other:0x2a6cdc,edge:gold,pipe:.022},
      ...[[[.2,.2,.2],[.62,.2,.36],[.6,-.24,.34],.17,0x9ad8fa],[[.2,.2,0],[.74,.2,.06],[.72,-.32,.08],.19,0xc6ecff],[[.2,.2,-.2],[.62,.2,-.36],[.6,-.3,-.32],.18,0x9ad8fa]].map(([from,bend,to,w,tint])=>({kind:"strand",skip:"plated padded",pair:true,from,bend,to,w,t:.03,tint,tip:0xf0fbff,out:[1,.7,.3],root:.8,steps:6})),
      ...[-.8,0,.8].map(a=>pearl(.44+.1*Math.cos(a),.1,.26*Math.sin(a),.055,{skip:"plated padded",pair:true})),
      // Waves around the hem.
      ...Array.from({length:10},(_,i)=>{const a=(i+.5)*tau/10,s=Math.sin(a),c=Math.cos(a);return {kind:"strand",from:[.38*s,-.36,.36*c],bend:[.6*s+.1*c,-.5,.56*c-.1*s],to:[.54*s-.08*c,-.78+.06*(i%2),.52*c+.08*s],w:.165,t:.025,tint:i%2?0x4aa8f4:0x2566d4,tip:i%2?0xe4f8ff:0x8cd4ff,out:[s,.1,c],root:.8,steps:4}}),
      belt(0x12337c,0x2a6cdc,gold),
      ...stone([0,-.02,.47],[.07,.1],0x28d0f0,0xe8fcff,"plated"),
      ...stone([0,-.39,.44],[.06,.07],0x28b4ff,0xe8fcff)
    ])
  },

  // The weaver of mirrors: silver-lavender hair, a violet band that carries four gold-rimmed shards, a high collar and silver plates.
  mirror:{
    headRatio:1.28,seat:[-.1,.04],dye:"#8f86c4",cape:"#5a2c9c",thread:"#e0b24c",glow:.015,outline:0x140a2a,view:[.6,3.6],
    grim:{shade:0xb8b0dc,edge:0xf0dcff,lit:1.12,stain:.05,power:.8,rim:.32,fill:.36},
    face:{
      jaw:.5,skin:["#d4a490","#ffe8d6","#ffd8c0"],temple:"#8a6478",
      eye:{shape:"stern",socket:"#8a5c6a",white:"#fdfaff",iris:["#4a1aa0","#9c58f0","#e8ccff"],ring:"#2e0e6a",pupil:"#180638",glow:"#f4e4ff",shade:"#2a124a66",lash:"#1e1434",lid:"#7a4a56"},
      brow:{shape:"angled",tint:"#54447e"},nose:"#b0705a",cut:"#d8987c",mouth:{shape:"calm",tint:"#6a3428"},line:"#4a2c3a"
    },
    her:{jaw:.45,eye:{shape:"bold"},brow:{shape:"arched",tint:"#64528e"},mouth:{shape:"lips",tint:"#6a2c3a",lips:"#cc7482"}},
    head:ordered([
      {kind:"cap",slim:true,tints:[0x7c6cb0,0x9a8acc]},
      {kind:"shell",skip:"covered",tuck:true,n:16,lining:0x4a3c78,edge:0x8878ba,rows:[[.2,.58,-.03,1.4,0x8878ba],[.46,.64,-.03,1.28,0xa696d6],[.6,.665,-.02,.95,0xb6a8e2],[.72,.67,-.02,0,0xc2b6ea],[.86,.64,-.03,0,0xb6a8e2],[1.0,.5,-.05,0,0xc8bcee],[1.1,.27,-.08,0,0xd6ccf6],[1.12,0,-.1,0,0xd6ccf6]]},
      {kind:"part",steps:5,locks:[[.1,.5,.36,.115,0],[.14,.36,.46,.11,1],[0,.12,.44,.1,1],[-.02,-.1,.43,.09,1],[-.06,-.31,.5,.105,0],[-.12,-.5,.32,.115,1]],tints:[0x9c8ccc,0xc8bcf0,0xf4eeff]},
      // Tousled hair, combed up and back.
      ...tousled([[9,-1.5,1.5,[[.46,.7],[.78,1.02],[.7,1.22]],.14],[7,-2.4,2.2,[[.24,.86],[.5,1.3],[.42,1.4]],.16],[6,1.8,4.5,[[.4,.6],[.86,.94],[1.0,.8]],.19]],[-.26,-.12],[0xbcb0e6,0xd8cef8,0xffffff]),
      ...mane([[[.42,.64,.32],[.7,.46,.46],[.62,.2,.5],.095],[[.46,.56,.2],[.84,.42,.3],[.88,.16,.32],.11],[[.46,.5,.04],[.9,.34,.06],[.92,.02,.04],.13],[[.42,.44,-.18],[.82,.12,-.3],[.78,-.08,-.38],.14],[[.18,.44,-.42],[.34,.04,-.76],[.28,-.16,-.8],.17]],[0x9c8ccc,0xbcaee6,0xeee6ff],{sink:.14}),
      ...mane([[[.44,.4,.24],[.74,0,.44],[.56,-.5,.52],.12],[[.44,.4,-.1],[.86,-.1,-.06],[.76,-.66,-.02],.15],[[.2,.4,-.4],[.42,-.1,-.84],[.32,-.8,-.8],.19]],[0x9c8ccc,0xbcaee6,0xeee6ff],{only:"long",skip:"plated",loose:.8}),
      veil(0x9c8ccc,0xb0a2de),
      ...nape([0x9c8ccc,0xbcaee6]),
      // The band and its stone.
      {kind:"panel",skip:"covered helmed",r:.75,rLow:.735,thick:.05,tint:0x5a22a8,shine:[[-.5,.2,.2]],edge:goldLit,cols:[...back(.62,.72),[-1.2,.64,.77],[-.55,.68,.81],[0,.68,.83],[.55,.68,.81],[1.2,.64,.77],...back(.62,.72,1)]},
      ...stone([0,.945,.76],[.095,.155],0x9a3cf4,0xf2dcff,"covered helmed",silver),
      // Mirror shards set upright on the band, violet glass in gold.
      ...[[.58,.88,.12,.3,.2,.3],[1.05,.9,.13,.38,.24,.55],[1.55,.8,.1,.28,.2,.9]].flatMap(([a,y,w,h,lean,turn])=>shard(a,y,.79,w,h,lean,turn,"covered helmed")),
      // Silver guards along the jaw.
      {kind:"panel",flat:true,skip:"covered plated",pair:true,r:.6,rLow:.5,thick:.04,tint:0xc6c2e2,edge:gold,cols:[[.98,-.02,.34],[1.2,.06,.5],[1.42,.2,.54]]}
    ]),
    chest:ordered([
      ...wrap([[0,.1,.01,.41,.08,0x3f1c80],[.012,.18,.02,.4,.075,0x5a2ca8]],[[0,.215,-.01,.33,.05,0x3f1c80],[-.01,.275,-.01,.335,.055,0x5a2ca8]],0x2a1258),
      {kind:"strand",skip:"plated",from:[-.3,.18,.27],bend:[.0,.02,.54],to:[.26,-.24,.38],w:.14,t:.05,tint:0x5a2ca8,tip:0x7a44cc,out:[0,.25,1]},
      // The high collar stands off the cheeks, silver outside and violet within.
      {kind:"flap",skip:"plated padded",pair:true,cols:[[[.15,-.02,.44],[.32,.2,.46]],[[.34,.0,.34],[.52,.36,.36]],[[.44,.04,.1],[.6,.38,.06]],[[.36,.06,-.22],[.46,.36,-.3]],[[0,.08,-.36],[0,.34,-.42]]],thick:.04,tint:0xb4aed8,other:0x9890c4,edge:gold,pipe:.026},
      ...pauldrons([0x8a84ae,0xc6c2e2,0xe6e4f6]),
      skirts(0x4a2290,0x5a2ca8,gold),
      belt(0x2a2444,0x8a84ae,gold),
      ...stone([-.17,-.1,.45],[.085,.12],0x9a3cf4,0xf2dcff,"plated",silver),
      ...stone([.17,-.1,.45],[.085,.12],0x9a3cf4,0xf2dcff,"plated",silver),
      ...stone([0,-.39,.44],[.06,.07],0x9a3cf4,0xf2dcff)
    ])
  },

  // The wraith: a pointed hood with a broad gold hem, a violet cloth over nose and mouth, and bright eyes under plum hair.
  tayf:{
    headRatio:1.28,seat:[-.12,.05],dye:"#54466e",cape:"#3a1c78",thread:"#d8a848",glow:.015,outline:0x0c0618,view:[.6,3.6],
    grim:{shade:0x8c80b8,edge:0xd8a0ff,lit:1.14,stain:.06,power:.8,rim:.32,fill:.38},
    face:{
      jaw:.52,skin:["#b0745c","#f6c4a2","#e8a884"],temple:"#2a1648",
      eye:{shape:"hawk",socket:"#7c4a5a",white:"#fdf8ff",iris:["#5a1cc8","#b060ff","#f6dcff"],ring:"#34107a",pupil:"#1a0540",glow:"#fbecff",shade:"#22104066",lash:"#140a24",lid:"#6a3a4a"},
      brow:{shape:"angled",tint:"#24143a"},
      mask:{style:"veil",tints:["#7a40c0","#5c2c9e","#3e1c74"],lit:"#b482ee",line:"#1a0a34"}
    },
    her:{jaw:.47,eye:{shape:"bold"},brow:{shape:"arched",tint:"#2a1844"}},
    head:ordered([
      {kind:"cap",slim:true,tints:[0x24143a,0x342050]},
      // The hood comes to a point that falls back.
      {kind:"shell",skip:"covered",tuck:true,lining:0x1c0e38,edge:0x2c1658,fold:.014,hem:.6,rim:[goldLit,gold],pipe:.06,rows:[
        [-.24,.52,-.05,1.26,0x2c165c],[-.08,.65,-.03,1.2,0x371c74],[.14,.74,-.01,1.14,0x3d2080],[.36,.765,.01,1.06,0x3d2080],[.54,.76,.03,.92,0x3d2080],[.7,.74,.045,.72,0x432488],
        [.84,.7,.055,.5,0x432488],[.96,.64,.06,.26,0x432488],[1.05,.58,.05,0,0x4a2a94],[1.18,.45,-.01,0,0x4a2a94],[1.34,.28,-.12,0,0x432488],[1.48,.12,-.26,0,0x3d2080],[1.54,0,-.4,0,0x371c74]]},
      {kind:"part",steps:5,locks:[[.1,.48,.32,.11,0],[.12,.34,.46,.105,1],[0,.1,.5,.09,0],[-.02,-.12,.42,.09,1],[-.06,-.34,.46,.115,0],[-.12,-.52,.3,.11,1]],tints:[0x2c1a48,0x452c6c,0x6e4a9c]},
      {kind:"tube",skip:"covered",points:[[0,1.5,-.3],[0,1.2,-.6],[0,.8,-.78],[0,.3,-.8],[0,-.14,-.68]],steps:7,radii:[.02,.024],tint:0x6a40b8,sides:3},
      {kind:"strand",pair:true,from:[.44,.66,.3],bend:[.62,.36,.44],to:[.54,-.06,.5],sink:.1,w:.1,t:.05,tint:0x34205a,tip:0x5c3c88},
      ...mane([[[.46,.3,.3],[.72,-.04,.56],[.5,-.5,.6],.13],[[.5,.2,.2],[.86,-.1,.46],[.7,-.66,.5],.13]],[0x2c1a48,0x452c6c,0x6e4a9c],{only:"long",skip:"covered plated",loose:.85}),
      ...nape([0x2c1a48,0x452c6c]),
      ...stone([0,1.02,.71],[.095,.15],0xa040f4,0xf6dcff,"covered helmed",goldLit),
      {kind:"jewel",flat:true,pair:true,skip:"covered glasses",at:[.575,.1,.44],size:[.04,.05,.04],tint:goldLit},
      {kind:"jewel",flat:true,pair:true,skip:"covered glasses",at:[.58,-.06,.46],size:[.055,.13,.04],tint:0xe070c0}
    ]),
    chest:ordered([
      // A short cloak folded over both shoulders, pinned by a belt with a gold buckle.
      {kind:"shell",skip:"plated padded",n:20,fold:.03,lining:0x1c0e38,edge:0x6a40b8,rim:[0x6a40b8,0x4a2a94],pipe:.02,rows:[[-.26,.62,0,.5,0x4a2a94],[-.2,.61,0,.46,0x3d2080],[0,.52,0,.34,0x432488],[.14,.41,0,.24,0x3d2080],[.24,.36,0,.2,0x4a2a94]]},
      ...wrap([[.0,.16,.02,.4,.075,0x371c74],[-.01,.24,.01,.37,.065,0x6236b0]],[[0,.215,-.01,.33,.05,0x371c74],[-.01,.275,-.01,.335,.055,0x6236b0]],0x24104c),
      {kind:"strand",skip:"plated",from:[-.34,.2,.24],bend:[.02,.06,.58],to:[.36,-.14,.38],w:.13,t:.045,tint:0x6236b0,tip:0x7e4ed0,out:[0,.25,1]},
      {kind:"tube",skip:"plated",points:[[-.4,-.2,.2],[-.22,-.24,.4],[0,-.2,.47],[.22,-.24,.4],[.4,-.2,.2]],steps:6,radii:[.05,.05],flat:.5,out:[0,0,1],tint:0x46343e,sides:4},
      skirts(0x2a2036,0x342842,0x6a40b8,{low:-.8}),
      belt(0x1a1220,0x3a2a34,0x5c4650),
      ...buckle([0,-.2,.5],.09,.075,"plated"),...buckle([0,-.39,.455],.12,.095),
      ...[[.44,-.36]].map(([x,y])=>({kind:"lathe",flat:true,pair:true,at:[x*.86,y,.22],depth:1,count:6,rows:[[-.16,0,0x2a1c28],[-.14,.07,0x3a2a34],[.04,.08,0x46343e],[.06,.085,gold],[.09,0,goldLit]]}))
    ])
  },

  // The flash: a storm of silver-white hair, a navy band with a sky-blue stone, and a targeting glass before the left eye.
  wameed:{
    headRatio:1.28,seat:[-.1,.04],dye:"#8c98cc",cape:"#26389c",thread:"#e0b24c",glow:.015,outline:0x0a0f2a,view:[.6,3.65],
    grim:{shade:0xb4bee4,edge:0xbfe8ff,lit:1.12,stain:.05,power:.85,rim:.32,fill:.36},
    face:{
      jaw:.52,skin:["#d4a288","#ffe6d0","#ffd6b8"],temple:"#806070",
      eye:{shape:"hawk",socket:"#8a5a58",white:"#fbfdff",iris:["#0e3c98","#2c9cf0","#b0f0ff"],ring:"#0a2866",pupil:"#051334",glow:"#e0fbff",shade:"#14204a66",lash:"#141830",lid:"#7a4840"},
      brow:{shape:"angled",tint:"#50587e"},nose:"#ac6c4c",cut:"#d4946e",mouth:{shape:"calm",tint:"#5e2e20"},line:"#46302e"
    },
    her:{jaw:.46,eye:{shape:"bold"},brow:{shape:"arched",tint:"#626a92"},mouth:{shape:"lips",tint:"#66302a",lips:"#cc7864"}},
    head:ordered([
      {kind:"cap",slim:true,tints:[0x8088b4,0xa4acd4]},
      {kind:"shell",skip:"covered",tuck:true,n:16,lining:0x4c5488,edge:0x9098c4,rows:[[.2,.58,-.03,1.4,0x9098c4],[.46,.64,-.03,1.28,0xb4bade],[.6,.665,-.02,.95,0xc6cbea],[.72,.67,-.02,0,0xd2d6f0],[.86,.64,-.03,0,0xc6cbea],[1.0,.5,-.05,0,0xd8dcf4],[1.1,.27,-.08,0,0xe6e9fa],[1.12,0,-.1,0,0xe6e9fa]]},
      {kind:"part",steps:5,locks:[[.1,.5,.4,.1,0],[.1,.3,.5,.105,1],[0,.08,.45,.1,1],[-.02,-.1,.37,.095,0],[-.08,-.3,.47,.11,1],[-.12,-.5,.32,.11,0]],tints:[0xb4bade,0xd8dcf4,0xffffff]},
      // Spikes blown up and to the side.
      ...tousled([[9,-1.55,1.55,[[.46,.68],[.84,1.02],[.88,1.3]],.14],[7,-2.6,2.3,[[.24,.86],[.54,1.36],[.54,1.56]],.165],[6,1.8,4.5,[[.4,.6],[.92,1.0],[1.12,.94]],.19]],[.3,-.1],[0xc8cdea,0xe6e9fa,0xffffff]),
      ...mane([[[.42,.6,.32],[.66,.4,.46],[.6,.14,.5],.09],[[.46,.56,.18],[.86,.42,.28],[.98,.3,.26],.11],[[.46,.46,.02],[.88,.22,.04],[.92,-.02,.0],.125],[[.4,.42,-.22],[.78,.06,-.38],[.76,-.12,-.44],.14],[[.16,.42,-.42],[.3,0,-.74],[.24,-.2,-.78],.16]],[0xa4acd4,0xc6cbea,0xf6f8ff],{sink:.16}),
      ...mane([[[.44,.4,.2],[.8,.02,.36],[.62,-.4,.46],.12],[[.2,.4,-.4],[.44,-.1,-.84],[.34,-.7,-.8],.19]],[0xa4acd4,0xc6cbea,0xf6f8ff],{only:"long",skip:"plated",loose:.8}),
      veil(0xa4acd4,0xbcc2e4),
      ...nape([0xa4acd4,0xc6cbea]),
      {kind:"panel",skip:"covered helmed",r:.755,rLow:.735,thick:.05,tint:0x22308c,shine:[[-.5,.2,.14]],edge:0x16206a,cols:[...back(.64,.78),[-1.2,.65,.8],[-.55,.68,.84],[0,.69,.85],[.55,.68,.84],[1.2,.65,.8],...back(.64,.78,1)]},
      // The ends of the band stream from its knot.
      ...[[[-.04,.68,-.76],[-.4,.7,-1.06],[-.66,.34,-1.16]],[[.04,.66,-.76],[.3,.5,-1.08],[.36,.1,-1.14]]].map(([from,bend,to],i)=>({kind:"strand",skip:"covered helmed",from,bend,to,w:.1,t:.03,tint:i?0x22308c:0x2e40b0,tip:0x4a62dc,out:[.2,.3,-1],steps:6})),
      ...[[.655,.678],[.742,.77]].map(([lo,hi])=>({kind:"panel",flat:true,skip:"covered helmed",r:.782,rLow:.772,thick:.03,tint:goldLit,cols:[...back(lo+.01,hi),[-1.2,lo+.02,hi+.015],[-.55,lo+.05,hi+.05],[0,lo+.06,hi+.06],[.55,lo+.05,hi+.05],[1.2,lo+.02,hi+.015],...back(lo+.01,hi,1)]})),
      ...stone([0,.955,.775],[.1,.155],0x2cb8ff,0xeafcff,"covered helmed"),
      // The targeting glass, held by an arm that comes from the band.
      {kind:"plate",flat:true,skip:"covered glasses",out:[.8,.05,.6],rise:.035,bevel:.25,tint:0x3a4270,edge:gold,points:[[.4,.5,.63],[.58,.56,.44],[.62,.46,.34],[.58,.36,.42],[.42,.34,.61]]},
      {kind:"plate",flat:true,skip:"covered glasses",out:[.3,0,1],rise:.045,thick:.07,bevel:.16,tint:0x2a3464,edge:gold,points:onFace([.22,.405,.665],.3,[[-.2,.1],[-.15,.155],[.17,.15],[.23,.08],[.2,-.1],[.12,-.15],[-.13,-.135],[-.2,-.06]])},
      {kind:"plate",bare:true,skip:"covered glasses",out:[.3,0,1],rise:.02,thick:.01,bevel:.25,tint:0x58dcff,edge:0x1a8cf0,points:onFace([.234,.405,.71],.3,[[-.155,.075],[-.12,.115],[.13,.112],[.175,.06],[.155,-.075],[.09,-.11],[-.1,-.1],[-.155,-.045]])},
      ...[[0,.085,.008,.024],[0,-.085,.008,.024],[.095,0,.026,.007],[-.095,0,.026,.007],[0,0,.012,.012]].map(([u,v,w,h])=>({kind:"plate",bare:true,skip:"covered glasses",out:[.3,0,1],rise:.004,thick:.002,bevel:.2,tint:0xf4ffff,points:onFace([.246,.405,.738],.3,[[u-w,v+h],[u+w,v+h],[u+w,v-h],[u-w,v-h]])})),
      {kind:"tube",bare:true,skip:"covered glasses",points:onFace([.244,.405,.732],.3,Array.from({length:11},(_,i)=>[.062*Math.sin(i*tau/10),.062*Math.cos(i*tau/10)])),steps:10,radii:[.007,.007],tint:0xeafcff,sides:3}
    ]),
    chest:ordered([
      ...wrap([[0,.1,.01,.41,.08,0x202c84],[.012,.18,.02,.4,.075,0x3044b8]],[[0,.215,-.01,.33,.05,0x202c84],[-.01,.275,-.01,.335,.055,0x3044b8]],0x141c58),
      {kind:"strand",skip:"plated",from:[.32,.19,.26],bend:[.02,.03,.55],to:[-.28,-.2,.38],w:.14,t:.05,tint:0x3044b8,tip:0x4a62dc,out:[0,.25,1]},
      {kind:"flap",skip:"plated padded",pair:true,cols:[[[.2,-.04,.42],[.34,.14,.46]],[[.36,-.02,.33],[.54,.34,.34]],[[.44,.02,.1],[.6,.36,.06]],[[.36,.04,-.22],[.46,.34,-.3]],[[0,.06,-.36],[0,.32,-.42]]],thick:.04,tint:0x26349c,other:0x3044b8,edge:gold,pipe:.026},
      ...pauldrons([0x7680a8,0xb4bcd8,0xe0e6f6]),
      {kind:"plate",flat:true,skip:"plated",out:[0,0,1],rise:.06,bevel:.24,tint:0xa8b0d0,edge:0xd8def0,points:[[-.24,-.12,.42],[-.1,-.02,.465],[.1,-.02,.465],[.24,-.12,.42],[.16,-.3,.42],[-.16,-.3,.42]]},
      skirts(0x26349c,0x2e40b0,gold),
      belt(0x1a2044,0x5a648c,gold),
      ...stone([0,-.15,.5],[.06,.075],0x40d0ff,0xeafcff,"plated",0x3a4270),
      {kind:"jewel",bare:true,pair:true,skip:"plated padded",at:[.56,.02,.2],size:[.05,.035,.05],tint:0x58e0ff},
      ...stone([0,-.39,.44],[.06,.07],0x2cb8ff,0xeafcff)
    ])
  },

  // The orbit: a wide woven cone of a hat with a crescent moon and tassels, burgundy hair, crimson eyes and a bold grin.
  madar:{
    headRatio:1.28,seat:[-.08,.03],dye:"#8c5866",cape:"#8c1a40",thread:"#e6b04a",glow:.015,outline:0x18060e,view:[.58,3.85],
    grim:{shade:0xa0809c,edge:0xff9cae,lit:1.12,stain:.05,power:.75,rim:.2,fill:.36},
    face:{
      jaw:.51,skin:["#c07c58","#ffd0a8","#f4b48a"],temple:"#7a3440",
      eye:{shape:"hawk",socket:"#8a3e38",white:"#fffaf6",iris:["#7a0a26","#e02c50","#ffa6b0"],ring:"#4c0618",pupil:"#22020a",glow:"#ffd8dc",shade:"#3a0a1666",lash:"#200a12",lid:"#7a3630"},
      brow:{shape:"angled",tint:"#4e1028"},nose:"#a86444",cut:"#d08e64",mouth:{shape:"grin",tint:"#4e1a16"},line:"#4a1e1c"
    },
    her:{jaw:.46,eye:{shape:"bold"},brow:{shape:"arched",tint:"#5e1632"},mouth:{shape:"grin",tint:"#6a1c22",lips:"#d05a5e"}},
    head:ordered([
      {kind:"cap",slim:true,tints:[0x5a1230,0x741a3e]},
      // Lifted in front, so that the eyes show from the height of the combat camera.
      {kind:"shell",skip:"covered domed helmed",n:18,tip:.145,rows:[[0.67,.6,-.02,0,0x4a0c22],[0.6,.98,-.02,0,0x5a1028],[0.59,1.03,-.02,0,goldDeep],[0.625,1.06,-.02,0,goldLit],[0.66,1.03,-.02,0,gold],[0.675,.99,-.02,0,0x6a1230],[0.88,.76,0,0,0x7c1a38],[0.89,.765,0,0,goldDeep],[0.935,.72,0,0,goldLit],[0.94,.69,0,0,0x6a1230],[1.15,.37,0,0,0x7c1a38],[1.31,.12,0,0,0x6a1230],[1.32,.13,0,0,gold],[1.37,.1,0,0,goldLit],[1.43,0,0,0,goldLit]]},
      {kind:"shell",only:"helmed",skip:"covered",rows:[[.56,.68,0,0,0x5a1028],[.62,.71,0,0,0x861c3c],[.7,.6,0,0,0x861c3c]]},
      ...tipped(.145,[.4,1.05,1.7,2.36,2.96].map(a=>({kind:"tube",skip:"covered helmed",pair:true,points:[[.98,.695],[.72,.95],[.38,1.16],[.13,1.325]].map(([r,y])=>[r*Math.sin(a),y,r*1.03*Math.cos(a)]),steps:3,radii:[.012,.012],tint:0x40091c,sides:3,bare:true}))),
      {kind:"shell",skip:"covered",tuck:true,n:12,lining:0x4a0c26,edge:0x741a3e,rows:[[.2,.57,-.03,1.4,0x741a3e],[.6,.6,-.03,1.0,0x8a2048],[.78,.58,-.03,0,0x982850],[1.0,.46,-.02,0,0x741a3e]]},
      {kind:"part",skip:"domed",steps:5,top:.98,r:.6,locks:[[.1,.5,.34,.13,0],[.14,.38,.46,.125,1],[0,.13,.46,.1,1],[-.02,-.08,.4,.095,0],[-.06,-.32,.47,.12,1],[-.12,-.52,.32,.12,0]],tints:[0x7c1c42,0xa42e5a,0xd65a86]},
      {kind:"part",only:"domed",steps:5,locks:[[.1,.5,.34,.13,0],[.14,.38,.46,.125,1],[0,.13,.46,.1,1],[-.02,-.08,.4,.095,0],[-.06,-.32,.47,.12,1],[-.12,-.52,.32,.12,0]],tints:[0x7c1c42,0xa42e5a,0xd65a86]},
      ...mane([[[.42,.62,.32],[.7,.44,.46],[.62,.12,.5],.1],[[.46,.54,.2],[.84,.36,.3],[.88,.08,.36],.12],[[.46,.46,.04],[.9,.2,.06],[.9,-.12,.08],.13],[[.4,.42,-.2],[.82,.02,-.36],[.8,-.24,-.42],.15],[[.16,.42,-.42],[.32,-.02,-.78],[.26,-.32,-.82],.17]],[0x741a3e,0x982850,0xd0527e],{sink:.12}),
      ...mane([[[.44,.4,.22],[.82,.0,.4],[.62,-.5,.5],.13],[[.44,.4,-.1],[.9,-.12,-.06],[.8,-.7,.0],.15],[[.2,.4,-.4],[.44,-.12,-.86],[.34,-.82,-.8],.19]],[0x741a3e,0x982850,0xd0527e],{only:"long",skip:"plated",loose:.8}),
      veil(0x741a3e,0x86224a),
      ...nape([0x741a3e,0x982850]),
      ...tipped(.145,[
      // Cords with beads and tassels at both sides of the brim.
      {kind:"tube",skip:"covered helmed dressed",pair:true,points:[[.82,.68,.5],[.83,.42,.51]],steps:1,radii:[.016,.016],tint:gold,sides:4},
      ...[[.56,.05],[.45,.042]].map(([y,r])=>pearl(.83,y,.51,r,{skip:"covered helmed dressed",pair:true},goldLit,gold)),
      {kind:"lathe",skip:"covered helmed dressed",pair:true,at:[.83,.08,.51],depth:1,count:6,rows:[[-.02,0,0x741a3e],[0,.095,0xb03a62],[.2,.065,0x982850],[.3,.045,0x982850],[.31,.055,gold],[.345,.04,goldLit],[.36,0,goldLit]]},
      // The moon between two small wings, over the stone.
      {kind:"tube",flat:true,skip:"covered helmed",points:Array.from({length:11},(_,i)=>{const a=.35+(i-5)/5*2.25;return [-.2*Math.sin(a),1.17-.21*Math.cos(a),.7+.06*Math.cos(a)]}),steps:14,radii:[0,.045,.075,.09,.075,.045,0],flat:.5,tint:goldLit,stripe:gold,sides:6,out:[0,0,1]},
      ...[[.3,.95,.5,1.05,.05],[.28,.91,.46,.95,.042],[.24,.88,.38,.87,.036]].map(([bx,by,x,y,w])=>({kind:"strand",flat:true,skip:"covered helmed",pair:true,from:[.08,.93,.86],bend:[bx,by,.86],to:[x,y+.03,.68],w,t:.03,tint:gold,tip:goldLit,out:[.1,.2,1],root:.85,steps:5})),
      ...stone([0,.78,1.02],[.075,.12],0xf02c5c,0xffdce4,"covered helmed"),
      // A thin orbit around the crown of the hat, with its two moons.
      {kind:"tube",bare:true,skip:"covered helmed",points:Array.from({length:17},(_,i)=>{const a=i*tau/16;return [.72*Math.sin(a),1.2+.13*Math.sin(a+.5),.72*Math.cos(a)-.02]}),steps:20,radii:[.016,.016],tint:goldLit,sides:3},
      {...pearl(.66,1.32,.27,.08,{skip:"covered helmed"},0xffe08a,goldLit),bare:true},{...pearl(-.66,1.08,-.3,.06,{skip:"covered helmed"},0xffe08a,goldLit),bare:true}
      ]),
    ]),
    chest:ordered([
      ...wrap([[0,.08,.01,.43,.09,0x741a3e],[.012,.17,.02,.42,.085,0xa42850],[-.01,.255,.01,.38,.07,0xc23c68]],[[0,.215,-.01,.33,.05,0x741a3e],[-.01,.275,-.01,.335,.055,0xa42850]],0x4a0c22),
      {kind:"strand",skip:"plated",from:[.32,.19,.26],bend:[.02,.05,.56],to:[-.34,-.2,.36],w:.15,t:.055,tint:0xa42850,tip:0xc23c68,out:[0,.25,1],steps:7},
      {kind:"strand",skip:"plated",from:[-.32,.2,.26],bend:[-.1,.04,.54],to:[.2,-.12,.42],w:.12,t:.05,tint:0xc23c68,tip:0xa42850,out:[0,.25,1]},
      {kind:"flap",skip:"plated",cols:[[[-.38,-.34,.24],[-.36,-.06,.26]],[[-.2,-.36,.4],[-.2,-.04,.41]],[[0,-.38,.45],[0,-.08,.46]],[[.2,-.36,.4],[.2,-.04,.41]],[[.38,-.34,.24],[.36,-.06,.26]]],thick:.035,tint:0x33222c,other:0x3e2a34,edge:gold,pipe:.018},
      ...pauldrons([0x2c1c26,0x46303c,0x5a3e4a]),
      skirts(0x861c3c,0x741a3e,gold),
      belt(0x24161e,0x46303c,gold),
      // Crescents on the shoulders and at the clasp.
      ...[[.5,.05,.23,.1,.8]].map(([x,y,z,r,turn])=>({kind:"tube",flat:true,skip:"plated padded",pair:true,points:Array.from({length:9},(_,i)=>{const a=(i-4)/4*2.2+.5;return [x+r*Math.sin(a)*Math.cos(turn),y-r*Math.cos(a),z-r*Math.sin(a)*Math.sin(turn)+.02]}),steps:6,radii:[0,.03,.042,.03,0],flat:.6,tint:goldLit,stripe:gold,sides:4,out:[.6,.2,.7]})),
      {kind:"tube",flat:true,skip:"plated",points:Array.from({length:11},(_,i)=>{const a=(i-5)/5*2.4-.6;return [.02+.125*Math.sin(a),-.1-.125*Math.cos(a),.5]}),steps:9,radii:[0,.035,.055,.06,.055,.035,0],flat:.6,tint:goldLit,stripe:gold,sides:5,out:[0,0,1]},
      {kind:"jewel",bare:true,skip:"plated",at:[.03,-.09,.5],size:[.045,.06,.05],tint:0xf02c5c},
      ...stone([0,-.39,.44],[.06,.07],0xf02c5c,0xffdce4)
    ])
  },

  // The string: a crimson turban in a circlet of gold, white wings at the temples, a ruby on the brow, amber eyes and waves of plum hair.
  watar:{
    headRatio:1.28,seat:[-.08,.03],dye:"#c0586c",cape:"#b01c48",thread:"#f0bc50",glow:.015,outline:0x1c0612,view:[.62,3.95],
    grim:{shade:0xa87e98,edge:0xffd0b0,lit:1.12,stain:.03,power:.75,rim:.3,fill:.36},
    face:{
      jaw:.51,skin:["#b06a44","#f4b684","#e69e6c"],temple:"#4a1828",
      eye:{shape:"hawk",socket:"#7a3828",white:"#fffaf2",iris:["#8a4606","#eca01a","#ffe880"],ring:"#4a2404",pupil:"#1e0c02",glow:"#fff6b8",shade:"#320c1666",lash:"#1c0a12",lid:"#6a2c20"},
      brow:{shape:"angled",tint:"#3a1020"},nose:"#90502e",cut:"#bc7446",mouth:{shape:"smirk",tint:"#5a2016"},line:"#42181a"
    },
    her:{jaw:.45,eye:{shape:"bold"},brow:{shape:"arched",tint:"#4a162a"},mouth:{shape:"open",tint:"#7a2024",inner:"#8a2228",tongue:"#d8606a",lips:"#d0505c",slim:true}},
    head:ordered([
      {kind:"cap",slim:true,tints:[0x3e1226,0x561a36]},
      {kind:"turban",skip:"covered helmed",drop:.2,lean:.06,n:18,rows:[[.68,.62,0x5c0a1e],[.68,.7,0x7c0e28],[.74,.75,0xa81434],[.82,.775,0xc41c3e],[.9,.73,0x8c1230],[.93,.765,0xb81838],[1.02,.765,0xd42a48],[1.1,.68,0x9c1432],[1.12,.705,0xc41c3e],[1.21,.62,0xd42a48],[1.28,.46,0xb81838],[1.34,.24,0xc41c3e],[1.36,0,0xc41c3e]]},
      {kind:"turban",only:"helmed",skip:"covered",drop:.1,lean:.03,rows:[[.56,.62,0x7c0e28],[.58,.7,0x7c0e28],[.64,.72,0xa81434],[.7,.68,0xc41c3e],[.8,.64,0xa81434],[.92,.42,0xb81838],[.97,0,0xc41c3e]]},
      {kind:"part",steps:5,locks:[[.03,.52,.32,.13,0],[.06,.44,.48,.12,1],[-.03,-.52,.32,.13,0],[-.06,-.44,.48,.12,1]],tints:[0x4e1630,0x74264a,0xa8446e]},
      ...mane([[[.42,.62,.32],[.74,.42,.46],[.62,.1,.48],.11],[[.46,.52,.18],[.86,.3,.28],[.8,.0,.34],.12],[[.44,.46,0],[.9,.14,.04],[.82,-.16,.06],.13],[[.36,.42,-.26],[.78,.02,-.44],[.7,-.26,-.5],.15],[[.14,.42,-.42],[.3,-.02,-.8],[.24,-.34,-.82],.17]],[0x4e1630,0x6c2244,0xa8446e],{skip:"long"}),
      ...mane([[[.42,.62,.32],[.86,.38,.46],[.62,-.02,.5],.13],[[.46,.54,.18],[1.02,.26,.3],[.86,-.34,.38],.15],[[.44,.48,0],[1.1,.02,.02],[.92,-.62,.08],.17],[[.36,.44,-.26],[.9,-.06,-.5],[.76,-.74,-.5],.19],[[.14,.44,-.42],[.34,-.12,-.88],[.26,-.86,-.84],.21]],[0x4e1630,0x6c2244,0xa8446e],{only:"long",loose:.76}),
      ...mane([[[.7,.06,.46],[.58,-.3,.58],[.84,-.5,.52],.1],[[.92,-.3,.16],[.8,-.7,.2],[1.12,-.84,.14],.13]],[0x6c2244,0x7e2c52,0xb8527e],{only:"long",skip:"plated dressed",steps:5}),
      veil(0x4e1630,0x5e1c3a),
      ...nape([0x4e1630,0x6c2244]),
      // White wings, three rows of feathers each.
      ...[[[1.0,1.02,.36],[1.02,1.62,.24],.115,0xffffff],[[1.1,.98,.34],[1.22,1.5,.2],.11,0xf4eef6],[[1.14,.9,.32],[1.34,1.32,.16],.1,0xffffff],[[1.12,.82,.3],[1.36,1.12,.14],.09,0xf4eef6],[[1.06,.74,.3],[1.26,.92,.14],.08,0xffffff]].map(([bend,to,w,tint])=>
        ({kind:"strand",skip:"covered helmed",pair:true,from:[.68,.72,.38],bend,to,w,t:.03,tint,tip:0xffffff,out:[.35,.05,1],root:.7,steps:6})),
      ...[[[.92,.98,.42],[.94,1.3,.34],.085],[[1.0,.9,.4],[1.12,1.14,.3],.08],[[.98,.8,.4],[1.14,.94,.28],.07]].map(([bend,to,w])=>
        ({kind:"strand",skip:"covered helmed",pair:true,from:[.68,.72,.46],bend,to,w,t:.03,tint:0xe6d6e6,tip:0xfff4fa,out:[.35,.05,1],root:.7,steps:5})),
      // The circlet: open scrollwork under a scalloped edge.
      {kind:"panel",skip:"covered helmed",r:.785,rLow:.745,thick:.05,tint:0xffc95c,shine:[[-.5,.2,.35]],edge:goldLit,cols:[[-1.3,.62,.71],[-1.0,.64,.79],[-.8,.67,.78],[-.58,.69,.86],[-.38,.71,.84],[-.18,.72,.92],[0,.7,.99],[.18,.72,.92],[.38,.71,.84],[.58,.69,.86],[.8,.67,.78],[1.0,.64,.79],[1.3,.62,.71]]},
      ...[.3,.6,.92].map((a,i)=>({kind:"jewel",bare:true,skip:"covered helmed",pair:true,turn:a,at:[.8*Math.sin(a),.785-.03*i,.825*Math.cos(a)],size:[.05,.038,.02],tint:0x9c1432})),
      {kind:"star",flat:true,skip:"covered helmed",pair:true,at:[.67,.7,.52],r:.13,thick:.05,points:6,waist:.6,tints:[goldLit,goldDeep],core:0xf02c4c},
      // The ruby drop on the brow.
      ...stone([0,.83,.82],[.075,.13],0xe81438,0xffd8dc,"covered helmed"),
      {kind:"jewel",flat:true,skip:"covered helmed glasses",at:[0,.605,.8],size:[.028,.05,.025],tint:goldLit},
      // Gold drops with rubies for Noura, a plain ring for Rashid.
      {kind:"jewel",flat:true,pair:true,skip:"glasses",at:[.59,.12,.45],size:[.04,.05,.04],tint:goldLit},
      {kind:"jewel",flat:true,pair:true,only:"long",skip:"plated",at:[.61,-.06,.5],size:[.08,.13,.04],tint:goldLit},
      {kind:"jewel",bare:true,pair:true,only:"long",skip:"plated",at:[.615,-.06,.53],size:[.042,.075,.035],tint:0xe81438},
      {kind:"jewel",flat:true,pair:true,only:"long",skip:"plated",at:[.61,-.23,.5],size:[.028,.05,.025],tint:gold}
    ]),
    chest:ordered([
      // A silk shawl laid across both shoulders, embroidered along its hem.
      {kind:"shell",skip:"plated padded",n:18,fold:.02,lining:0x5c0a1e,edge:gold,rim:[goldLit,gold],pipe:.026,rows:[[-.2,.57,0,.36,goldLit],[-.165,.565,0,.35,gold],[-.13,.555,0,.34,0xb81838],[.02,.49,0,.28,0xd02a50],[.14,.4,0,.22,0xb81838],[.23,.35,0,.2,0xd02a50]]},
      {kind:"rings",turns:[[0,.215,-.01,.34,.05,0x9c1432],[0,.275,-.01,.33,.045,0xd02a50]],shade:0x5c0a1e},
      {kind:"strand",skip:"plated",from:[-.36,.18,.24],bend:[-.02,.06,.6],to:[.34,-.24,.4],w:.15,t:.05,tint:0xd02a50,tip:0xe84a6c,out:[0,.25,1],steps:7},
      {kind:"flap",skip:"plated",cols:[[[-.38,-.34,.24],[-.36,-.08,.26]],[[-.2,-.36,.4],[-.2,-.06,.41]],[[0,-.38,.45],[0,-.1,.46]],[[.2,-.36,.4],[.2,-.06,.41]],[[.38,-.34,.24],[.36,-.08,.26]]],thick:.035,tint:0x7c0e34,other:0x8c1640,edge:gold,pipe:.018},
      skirts(0xa81440,0x8c1238,gold),
      {kind:"flap",cols:[[[-.15,-.78,.44],[-.17,-.42,.42]],[[0,-.88,.47],[0,-.42,.46]],[[.15,-.78,.44],[.17,-.42,.42]]],thick:.03,tint:0xd02a50,other:0xe03c60,edge:goldLit,pipe:.018},
      belt(0x6a4210,gold,goldLit),
      ...stone([0,-.08,.51],[.07,.1],0xe81438,0xffd8dc,"plated"),
      ...stone([0,-.39,.44],[.06,.07],0xe81438,0xffd8dc)
    ])
  },

  // جلمود, the Crimson Shield: a horned closed helm, a bronze nose guard, slanted ember eyes, great pauldrons, axe and shield.
  g0:{
    foe:true,headRatio:.71,glow:.012,wear:.36,metal:[.5,.3],bare:/_(Head|Jaw|Eyes|Helmet)$/,
    dyes:{Body:0x4a3230,Arm:0x3b2a2a,Leg:0x35272a,Cloak:0x7a1a20},
    gaze:[
      {kind:"facets",pair:true,list:[[0xff3a10,[.14,.345,.8],[.56,.585,.56],[.5,.42,.59],[.31,.345,.715]]]},
      {kind:"facets",pair:true,list:[[0xffd080,[.235,.38,.78],[.45,.505,.645],[.43,.435,.655],[.32,.375,.735]]]}
    ],
    head:[
      // The bowl and the cheeks, open where the mask stands.
      {kind:"shell",flat:true,n:12,lining:crag.void,edge:crag.ironLit,rows:[[-.14,.6,-.05,.95,crag.ironDeep],[.08,.68,-.04,.95,crag.redDeep],[.36,.72,-.01,.95,crag.red],[.6,.73,0,.95,crag.red]]},
      {kind:"shell",flat:true,n:12,rows:[[.58,.735,0,0,crag.iron],[.68,.745,0,0,crag.ironLit],[.76,.72,0,0,crag.iron],[.95,.63,-.01,0,crag.redDeep],[1.1,.42,-.03,0,crag.red],[1.2,.16,-.05,0,crag.redLit],[1.21,0,-.05,0,crag.redLit]]},
      // The mask: darkness behind the slits, a heavy brow that dips to the nose, hard cheeks and a pointed chin.
      {kind:"facets",flat:true,pair:true,list:[
        [crag.void,[0,.62,.68],[.62,.7,.42],[.62,.3,.4],[0,.24,.72]],
        [crag.ironLit,[0,.44,.94],[.66,.74,.53],[.7,.86,.42],[0,.68,.9]],
        [crag.iron,[0,.68,.9],[.7,.86,.42],[.47,1.0,.5],[0,.98,.71]],
        [crag.ironDeep,[0,.44,.94],[.66,.74,.53],[.62,.68,.42],[0,.46,.74]],
        [crag.redLit,[.08,.3,.86],[.57,.37,.6],[.5,.1,.6],[.12,.06,.87]],
        [crag.red,[.57,.37,.6],[.69,.5,.32],[.66,-.02,.3],[.5,.1,.6]],
        [crag.red,[.12,.06,.87],[.5,.1,.6],[.34,-.18,.62],[.08,-.24,.8]],
        [crag.redDeep,[.5,.1,.6],[.66,-.02,.3],[.46,-.2,.36],[.34,-.18,.62]],
        [crag.ironDeep,[0,.3,.84],[.08,.3,.86],[.12,.06,.87],[.08,-.24,.8],[0,-.28,.84]],
        [crag.worn,[.08,.3,.875],[.57,.37,.615],[.57,.335,.615],[.09,.265,.88]],
        [crag.ironDeep,[.34,-.18,.62],[.46,-.2,.36],[0,-.26,.5],[0,-.28,.84],[.08,-.24,.8]]]},
      // Breathing slits, and the scar of an old blow across one cheek.
      ...[0,1,2].map(i=>({kind:"facets",flat:true,pair:true,list:[[crag.void,[.19+i*.075,.05-i*.012,.84-i*.052],[.225+i*.075,.05-i*.012,.822-i*.052],[.2+i*.06,-.14+i*.02,.765-i*.05],[.17+i*.06,-.14+i*.02,.785-i*.05]]]})),
      {kind:"facets",flat:true,list:[[crag.worn,[.2,.27,.82],[.225,.27,.81],[.43,.1,.67],[.41,.1,.685]]]},
      {kind:"plate",flat:true,out:[0,0,1],rise:.06,bevel:.3,tint:crag.bronze,edge:crag.bronzeLit,points:[[-.075,.66,.93],[.075,.66,.93],[.085,.4,.965],[.115,.02,.92],[0,-.13,.9],[-.115,.02,.92],[-.085,.4,.965]]},
      // The keel over the bowl, notched like a used blade.
      {kind:"tube",flat:true,sides:4,steps:6,radii:[.06,.07,.075,.07,.05],tint:crag.bronzeDeep,stripe:crag.bronze,points:[[0,.72,.84],[0,1.08,.5],[0,1.24,0],[0,1.06,-.46],[0,.62,-.75]]},
      ...[[.93,.62,.2],[1.17,.26,.24],[1.2,-.16,.22]].map(([y,z,h])=>({kind:"plate",flat:true,both:true,out:[1,0,0],rise:.04,bevel:.3,tint:crag.ironLit,edge:crag.worn,points:[[0,y,z+.12],[0,y+h,z-.12],[0,y+.02,z-.17],[0,y-.08,z-.02]]})),
      // Iron straps from the brow over the bowl to the neck.
      {kind:"tube",flat:true,pair:true,sides:4,steps:5,radii:[.045,.05,.05,.045],tint:crag.iron,stripe:crag.ironLit,points:[[.34,1.0,.47],[.34,1.08,.24],[.34,1.07,-.27],[.38,.72,-.69]]},
      // Great horns, swept out and up.
      {kind:"tube",flat:true,pair:true,sides:7,steps:2,radii:[.24,.25,.22],tint:crag.bronze,stripe:crag.bronzeLit,points:[[.5,.8,0],[.66,.85,0],[.78,.88,.01]]},
      {kind:"tube",flat:true,pair:true,sides:7,steps:9,radii:[.205,.19,.155,.115,.065,0],tint:0,shades:[0x33201a,0x4a2f1f,0x6b4827,0x8d6434,0xb08345,0xd0a863],points:[[.68,.87,0],[.98,.99,-.05],[1.24,1.22,-.06],[1.42,1.52,0],[1.5,1.86,.12]]},
      // Lames down the neck.
      {kind:"shell",flat:true,n:10,lining:crag.void,edge:crag.bronzeDeep,rows:[[-.24,.8,-.08,1.3,crag.bronze],[-.2,.79,-.08,1.3,crag.bronze],[.02,.7,-.05,1.25,crag.iron]]},
      {kind:"facets",flat:true,pair:true,list:[[crag.bronze,[0,.2,-.76],[.1,.42,-.78],[0,.62,-.8]]]}
    ],
    chest:[
      // A torn cloak behind, heavy enough to hang still.
      {kind:"flap",flat:true,thick:.03,tint:crag.cloth,other:crag.clothLit,cols:[[[.5,-.62,-.3],[.4,.2,-.26]],[[.36,-.86,-.46],[.26,.24,-.36]],[[.2,-.7,-.5],[.13,.26,-.39]],[[.02,-.92,-.53],[0,.27,-.4]],[[-.16,-.74,-.5],[-.13,.26,-.39]],[[-.34,-.88,-.46],[-.26,.24,-.36]],[[-.5,-.66,-.3],[-.4,.2,-.26]]]},
      // Gorget, two crimson breast plates on a keel, iron lames over the belly.
      {kind:"lathe",flat:true,at:[0,0,-.01],depth:.95,count:10,rows:[[.1,.42,crag.ironDeep],[.13,.47,crag.bronze],[.17,.46,crag.bronzeLit],[.27,.4,crag.iron],[.38,.43,crag.ironLit],[.4,.4,crag.bronze],[.36,.33,crag.ironDeep]]},
      {kind:"plate",flat:true,pair:true,out:[.42,.12,1],rise:.1,bevel:.16,tint:crag.red,edge:crag.worn,points:[[.012,.17,.43],[.3,.19,.36],[.47,.02,.24],[.38,-.19,.33],[.012,-.27,.48]]},
      {kind:"panel",flat:true,r:.47,rLow:.45,thick:.05,tint:crag.iron,edge:crag.ironLit,cols:[[-1.2,-.3,-.16],[-.6,-.33,-.18],[0,-.38,-.24],[.6,-.33,-.18],[1.2,-.3,-.16]]},
      {kind:"plate",flat:true,pair:true,out:[.3,.1,-1],rise:.06,bevel:.18,tint:crag.redDeep,edge:crag.ironLit,points:[[.01,.16,-.4],[.34,.14,-.34],[.38,-.1,-.32],[.01,-.3,-.44]]},
      // His sign, a small shield with an ember in it.
      {kind:"plate",flat:true,out:[0,.1,1],rise:.05,bevel:.25,tint:crag.bronzeDeep,edge:crag.bronzeLit,points:[[-.12,.12,.51],[.12,.12,.51],[.11,-.04,.54],[0,-.17,.54],[-.11,-.04,.54]]},
      // Pauldrons: a wide lame below, a great dome over it, a guard beside the neck and two iron spikes.
      {kind:"lathe",flat:true,pair:true,at:[.55,.05,0],depth:1.12,count:8,rows:[[-.2,.26,crag.ironDeep],[-.19,.35,crag.bronze],[-.14,.37,crag.bronze],[-.12,.345,crag.iron],[.02,.36,crag.ironLit],[.05,.32,crag.iron]]},
      {kind:"lathe",flat:true,pair:true,at:[.54,.21,0],depth:1.14,count:8,rows:[[-.1,.32,crag.ironDeep],[-.09,.4,crag.bronzeLit],[-.03,.415,crag.bronze],[-.01,.38,crag.redDeep],[.11,.355,crag.red],[.23,.245,crag.redLit],[.29,.11,crag.redLit],[.3,0,crag.redLit]]},
      {kind:"plate",flat:true,pair:true,both:true,out:[1,.25,0],rise:.045,bevel:.25,tint:crag.iron,edge:crag.worn,points:[[.4,.4,.32],[.45,.64,.22],[.5,.74,-.04],[.45,.6,-.28],[.4,.38,-.34]]},
      {kind:"tube",flat:true,pair:true,sides:5,steps:3,radii:[.085,.06,0],tint:0,shades:[crag.iron,crag.ironLit,crag.worn],points:[[.72,.4,.1],[.87,.55,.12],[.95,.77,.13]]},
      {kind:"tube",flat:true,pair:true,sides:5,steps:3,radii:[.075,.05,0],tint:0,shades:[crag.iron,crag.ironLit,crag.worn],points:[[.81,.3,-.1],[.97,.38,-.12],[1.09,.53,-.14]]},
      // Belt and hip plates, and a strip of torn cloth between them.
      {kind:"lathe",flat:true,at:[0,-.44,.005],depth:.92,count:12,rows:[[-.09,.41,crag.ironDeep],[-.08,.47,crag.ironDeep],[-.05,.485,crag.bronze],[-.03,.47,0x1c1214],[.06,.47,0x1c1214],[.08,.45,crag.bronze],[.1,.4,crag.ironDeep]]},
      {kind:"flap",flat:true,thick:.025,tint:crag.cloth,other:crag.clothLit,cols:[[[-.13,-.8,.5],[-.12,-.46,.43]],[[-.04,-.72,.52],[-.04,-.46,.45]],[[.05,-.84,.52],[.04,-.46,.45]],[[.14,-.74,.5],[.12,-.46,.43]]]},
      {kind:"plate",flat:true,pair:true,out:[.6,.15,.8],rise:.06,bevel:.2,tint:crag.red,edge:crag.ironLit,points:[[.13,-.47,.47],[.43,-.45,.28],[.52,-.62,.29],[.4,-.8,.41],[.19,-.66,.5]]},
      {kind:"plate",flat:true,pair:true,out:[.95,.15,-.35],rise:.055,bevel:.2,tint:crag.iron,edge:crag.worn,points:[[.47,-.45,.22],[.45,-.46,-.24],[.5,-.68,-.28],[.58,-.78,-.04],[.57,-.62,.2]]},
      {kind:"plate",flat:true,out:[0,.1,1],rise:.055,bevel:.25,tint:crag.bronze,edge:crag.bronzeLit,points:[[-.12,-.36,.46],[.12,-.36,.46],[.13,-.46,.46],[0,-.57,.49],[-.13,-.46,.46]]},
      {kind:"jewel",bare:true,at:[0,-.01,.6],size:[.055,.075,.04],tint:crag.ember},
      {kind:"jewel",bare:true,at:[0,-.445,.525],size:[.04,.05,.03],tint:crag.ember}
    ],
    limbs:{
      upperarm:[{kind:"tube",sides:6,steps:2,radii:[.13,.145,.125],tint:crag.iron,stripe:crag.ironLit,points:[[.07,0,0],[.16,0,0],[.24,0,0]]}],
      lowerarm:[
        {kind:"jewel",at:[.0,.02,-.03],size:[.14,.13,.13],tint:crag.ironLit},
        {kind:"tube",sides:7,steps:3,radii:[.115,.14,.155],tint:crag.red,stripe:crag.redDeep,points:[[.02,0,.005],[.12,0,.01],[.23,0,.01]]},
        {kind:"tube",sides:7,steps:1,radii:[.175,.175],tint:crag.bronze,points:[[.2,0,.01],[.25,0,.01]]},
        // The crimson shield.
        {kind:"plate",side:1,both:true,out:[0,.8,.6],rise:.06,bevel:.14,tint:crag.ironDeep,edge:crag.worn,points:[[-.38,-.29],[-.44,0],[-.38,.29],[.04,.32],[.3,.19],[.48,0],[.3,-.19],[.04,-.32]].map(([u,v])=>onShield(u,v))},
        {kind:"plate",side:1,out:[0,.8,.6],rise:.075,bevel:.3,tint:crag.redLit,edge:crag.red,points:[[-.32,-.235],[-.37,0],[-.32,.235],[.03,.265],[.25,.155],[.4,0],[.25,-.155],[.03,-.265]].map(([u,v])=>onShield(u,v,.03))},
        {kind:"plate",side:1,out:[0,.8,.6],rise:.07,bevel:.35,tint:crag.bronze,edge:crag.bronzeLit,points:[[-.16,0],[-.02,.12],[.14,0],[-.02,-.12]].map(([u,v])=>onShield(u,v,.085))},
        {kind:"plate",side:1,out:[0,.8,.6],rise:.03,bevel:.4,tint:crag.ember,edge:crag.emberLit,points:[[-.065,0],[-.01,.045],[.055,0],[-.01,-.045]].map(([u,v])=>onShield(u,v,.15))},
        ...[[-.26,-.17,-.12,-.2],[.08,.1,.24,.03]].map(([u,v,s,t])=>({kind:"plate",side:1,out:[0,.8,.6],rise:.006,thick:.004,tint:crag.ironDeep,edge:crag.worn,points:[onShield(u,v,.085),onShield((u+s)/2,(v+t)/2+.014,.09),onShield(s,t,.085),onShield((u+s)/2,(v+t)/2-.014,.09)]}))
      ],
      hand:[{kind:"tube",sides:6,steps:3,flat:.95,radii:[.12,.145,.125,.08],tint:crag.iron,stripe:crag.ironLit,points:[[-.03,-.01,0],[.06,-.01,0],[.13,-.01,0],[.2,-.015,0]]}],
      upperleg:[{kind:"tube",sides:7,steps:2,radii:[.15,.165,.15],tint:crag.redDeep,stripe:crag.red,points:[[0,-.02,0],[0,-.1,0],[0,-.2,0]]}],
      lowerleg:[
        {kind:"tube",sides:7,steps:2,radii:[.135,.16,.15],tint:crag.iron,stripe:crag.ironLit,points:[[0,.02,0],[0,-.09,-.01],[0,-.18,-.02]]},
        {kind:"plate",out:[0,.15,1],rise:.06,bevel:.25,tint:crag.red,edge:crag.bronzeLit,points:[[-.1,.07,.13],[0,.13,.13],[.1,.07,.13],[.085,-.06,.15],[0,-.14,.15],[-.085,-.06,.15]]}
      ],
      foot:[{kind:"tube",sides:6,steps:4,flat:.8,out:[0,1,0],radii:[.13,.165,.16,.12,.03],tint:crag.iron,stripe:crag.ironLit,points:[[0,-.04,-.12],[0,-.04,0],[0,-.05,.15],[0,-.075,.29],[0,-.11,.41]]}]
    },
    weapon:[
      {kind:"tube",flat:true,sides:6,steps:7,radii:[.045,.045],tint:0x1d1214,stripe:0x33201c,points:[[0,-.34,0],[0,.3,0],[0,1,0]]},
      {kind:"jewel",flat:true,at:[0,-.36,0],size:[.085,.11,.085],tint:crag.bronze},
      {kind:"lathe",flat:true,at:[0,.76,0],depth:1,count:6,rows:[[-.22,.05,crag.bronzeDeep],[-.18,.095,crag.bronze],[-.13,.1,crag.iron],[.13,.1,crag.iron],[.17,.095,crag.bronze],[.21,.05,crag.bronzeDeep]]},
      {kind:"lathe",flat:true,at:[0,.98,0],depth:.6,count:4,rows:[[-.04,.05,crag.iron],[.04,.075,crag.ironLit],[.3,0,crag.worn]]},
      // Two broad bits, the lower corners drawn down like beards, with ground edges.
      {kind:"plate",flat:true,pair:true,both:true,out:[0,0,1],rise:.06,bevel:.2,tint:crag.iron,edge:0xa39896,points:[[.05,.92,0],[.24,.98,0],[.46,1.14,0],[.6,.96,0],[.645,.74,0],[.6,.5,0],[.47,.28,0],[.24,.55,0],[.05,.61,0]]},
      {kind:"plate",flat:true,pair:true,both:true,out:[0,0,1],rise:.075,bevel:.3,tint:crag.red,edge:crag.redDeep,points:[[.12,.85,0],[.3,.89,0],[.4,.76,0],[.3,.62,0],[.12,.68,0]]},
      ...[-1,1].map(d=>({kind:"jewel",bare:true,at:[0,.76,d*.105],size:[.05,.075,.025],tint:crag.ember}))
    ]
  },

  // رماد, the Violet Mage: a deep hood under a rune crown, an ashen face, a long torn robe, and a staff that holds a rune.
  g1:{
    foe:true,headRatio:.74,glow:.02,wear:.3,metal:[.62,.16],fury:.17,flare:[0xb63cff,1.25],bare:/_(Skull|Jaw|Eyes|Hat)$/,
    dyes:{Body:0x2a1440,Arm:0x2a1838,Leg:0x1f1030},
    gaze:[...glare(0xc45cff,0xf3d2ff,.84),
      {kind:"plate",out:[0,0,1],rise:.03,bevel:.4,tint:0xe7a4ff,edge:0xb14df0,points:[[-.085,1.2,.86],[0,1.4,.8],[.085,1.2,.86],[0,1.0,.89]]}],
    head:[
      visage({lit:ash.skinLit,mid:ash.skin,deep:ash.skinDeep,brow:ash.skinDeep,dark:ash.void},.84),
      // Runes burnt into both cheeks.
      {kind:"facets",flat:true,pair:true,list:[[ash.rune,[.3,.27,.655],[.335,.27,.635],[.305,.06,.6],[.275,.07,.62]]]},
      {kind:"shell",flat:true,n:14,lining:ash.void,edge:ash.trim,rim:[ash.trim,ash.rune],pipe:.034,rows:[[-.34,.72,-.05,.72,ash.clothDeep],[-.05,.8,0,.74,ash.cloth],[.35,.85,.03,.68,ash.clothLit],[.7,.86,.03,.58,ash.cloth],[.95,.78,.04,.36,ash.clothLit],[1.12,.62,-.02,0,ash.cloth]]},
      // The hood's long point falls backwards.
      {kind:"tube",flat:true,sides:8,steps:6,radii:[.62,.5,.34,.2,.09,0],tint:ash.cloth,stripe:ash.clothLit,points:[[0,1.02,-.03],[0,1.25,-.14],[0,1.42,-.4],[0,1.4,-.72],[.04,1.18,-.95]]},
      // The rune crown: a dark band and tall blades, the middle one set with a rune.
      {kind:"lathe",flat:true,at:[0,.92,.03],depth:1.03,count:14,rows:[[-.06,.86,ash.iron],[-.05,.92,ash.ironLit],[.04,.9,ash.silver],[.08,.84,ash.iron]]},
      {kind:"plate",flat:true,both:true,out:[0,.1,1],rise:.05,bevel:.3,tint:ash.iron,edge:ash.silver,points:[[-.17,.9,.87],[-.2,1.16,.86],[0,1.62,.74],[.2,1.16,.86],[.17,.9,.87],[0,.78,.93]]},
      ...[[.62,.3],[1.15,.22],[1.75,.16]].map(([a,h])=>({kind:"plate",flat:true,pair:true,both:true,out:[Math.sin(a),.1,Math.cos(a)],rise:.035,bevel:.3,tint:ash.ironLit,edge:ash.silver,points:[[-.11,.9],[-.1,1.02],[.03,1.12+h],[.11,1.02],[.11,.9]].map(([u,y])=>[.89*Math.sin(a)+u*Math.cos(a),y,.92*Math.cos(a)-u*Math.sin(a)+.03])}))
    ],
    chest:[
      // The robe: torn over robe, a lighter panel in front with a line of runes.
      drape({n:16,open:.42,top:[-.3,.46],low:[-.98,.69],rag:.16,tint:ash.cloth,other:ash.clothDeep}),
      drape({n:12,open:1.1,top:[.2,.4],low:[-.86,.74],rag:.2,dz:-.03,tint:ash.clothDeep,other:ash.cloth}),
      {kind:"flap",flat:true,thick:.02,tint:ash.clothLit,other:ash.clothLit,edge:ash.trim,pipe:.018,cols:[[[-.19,-.86,.6],[-.15,-.38,.42]],[[0,-.97,.64],[0,-.38,.46]],[[.19,-.86,.6],[.15,-.38,.42]]]},
      {kind:"lathe",flat:true,at:[0,0,0],depth:.92,count:12,rows:[[-.42,.45,ash.clothDeep],[-.2,.475,ash.cloth],[.05,.47,ash.clothLit],[.2,.36,ash.cloth]]},
      // A pointed collar of iron with a violet hem, open under the chin.
      {kind:"plate",flat:true,pair:true,both:true,out:[.5,.6,1],rise:.04,bevel:.2,tint:ash.trim,edge:ash.silver,points:[[.01,-.1,.52],[.1,.12,.47],[.38,.32,.3],[.46,.2,.3],[.24,-.05,.44]]},
      {kind:"plate",flat:true,out:[0,.1,1],rise:.06,bevel:.3,tint:ash.runeLit,edge:ash.rune,points:[[0,-.02,.53],[.075,-.14,.55],[0,-.28,.53],[-.075,-.14,.55]]},
      // Shoulders: three hard leaves over one another, the last one drawn out to a point.
      ...[[.0,.5,.16,ash.clothDeep,ash.trim],[.09,.45,.2,ash.iron,ash.silver],[.17,.38,.18,ash.cloth,ash.silver]].map(([y,w,h,t,e])=>({kind:"plate",flat:true,pair:true,both:true,out:[.35,1,0],rise:.09,bevel:.25,tint:t,edge:e,points:[[.2,y+.08,.3],[.42,y+.02,.36],[.42+w,y-.02+h*.4,.02],[.42,y+.02,-.36],[.2,y+.08,-.3]]})),
      // Belt with a book-clasp rune.
      {kind:"lathe",flat:true,at:[0,-.36,0],depth:.93,count:12,rows:[[-.05,.46,ash.iron],[-.03,.5,ash.ironLit],[.03,.495,ash.silver],[.06,.45,ash.iron]]},
      {kind:"plate",flat:true,out:[0,0,1],rise:.05,bevel:.35,tint:ash.rune,edge:ash.silver,points:[[-.1,-.36,.485],[0,-.25,.485],[.1,-.36,.485],[0,-.49,.485]]},
      ...[-.6,-.74].map(y=>({kind:"plate",flat:true,out:[0,.1,1],rise:.012,thick:.004,bevel:.4,tint:ash.runeLit,edge:ash.rune,points:[[-.045,y,.57-.2*(y+.74)],[0,y+.055,.56-.2*(y+.74)],[.045,y,.57-.2*(y+.74)],[0,y-.055,.6-.2*(y+.74)]]}))
    ],
    limbs:wearing(casing({upper:[ash.cloth,ash.clothDeep],arm:[ash.clothDeep,ash.cloth],cuff:ash.trim,hand:[ash.skinDeep,ash.skin],thigh:[ash.clothDeep,ash.cloth],shin:[ash.iron,ash.clothDeep],boot:[ash.iron,ash.ironLit]},.9),{
      // Wide hanging sleeves.
      lowerarm:[{kind:"tube",sides:8,steps:3,flat:1.25,radii:[.12,.17,.225,.25],tint:ash.cloth,stripe:ash.clothLit,points:[[-.02,-.02,0],[.09,-.03,0],[.19,-.05,0],[.27,-.06,0]]}]
    }),
    weapon:[
      {kind:"tube",flat:true,sides:6,steps:10,radii:[.03,.045,.04,.05,.04],tint:0x1c1522,stripe:0x33283e,points:[[0,-.85,0],[.03,-.45,0],[-.02,0,0],[.02,.45,0],[0,.86,0]]},
      {kind:"lathe",flat:true,at:[0,-.9,0],depth:1,count:5,rows:[[-.12,0,ash.silver],[0,.06,ash.ironLit],[.1,.045,ash.iron]]},
      ...[-.12,.2,.74].map(y=>({kind:"lathe",flat:true,at:[0,y,0],depth:1,count:6,rows:[[-.035,.05,ash.iron],[-.02,.075,ash.silver],[.02,.075,ash.silver],[.035,.05,ash.iron]]})),
      // Four claws close around the rune.
      {kind:"tube",flat:true,pair:true,sides:5,steps:6,radii:[.05,.06,.05,.035,0],tint:ash.iron,stripe:ash.ironLit,points:[[.02,.8,0],[.22,.92,0],[.27,1.14,0],[.17,1.36,0],[.05,1.5,0]]},
      ...[1,-1].map(d=>({kind:"tube",flat:true,sides:5,steps:5,radii:[.045,.05,.04,0],tint:ash.iron,stripe:ash.ironLit,points:[[0,.8,.02*d],[0,.92,.2*d],[0,1.12,.23*d],[0,1.3,.13*d]]})),
      {kind:"jewel",bare:true,at:[0,1.12,0],size:[.125,.24,.125],tint:ash.rune},{kind:"jewel",bare:true,at:[0,1.12,0],size:[.07,.29,.07],tint:ash.runeLit}
    ]
  },

  // سيفار, the golden sovereign: a stern bearded face under a tall open war crown, a broken sun behind him, black steel and
  // midnight cloth edged in old gold, and a king's greatsword.
  g3:{
    foe:true,headRatio:.7,glow:.012,wear:.3,metal:[.44,.34],fury:.17,flare:[0xff9410,1.2],bare:/_(Head|Helmet|Cape)$/,
    dyes:{Body:0x1a1d2b,Arm:0x20222e,Leg:0x171922},
    gaze:glare(0xffa51f,0xfff0c4),
    head:[
      visage({lit:gilt.skinLit,mid:gilt.skin,deep:gilt.skinDeep,brow:gilt.skin,dark:gilt.void}),
      // Heavy black brows.
      {kind:"plate",flat:true,pair:true,out:[.35,.5,1],rise:.05,bevel:.3,tint:gilt.hair,edge:gilt.hairLit,points:[[.04,.51,.95],[.06,.59,.94],[.38,.72,.8],[.64,.83,.49],[.36,.63,.84]]},
      // Under the crown, midnight cloth falls to the nape with a gold hem.
      {kind:"shell",flat:true,n:12,lining:gilt.void,edge:gilt.gold,rows:[[-.36,.8,-.12,1.35,gilt.gold],[-.29,.78,-.12,1.35,gilt.gold],[.1,.7,-.06,1.28,gilt.cloth],[.5,.71,-.03,1.22,gilt.clothLit],[.86,.7,-.02,1.0,gilt.cloth]]},
      // The beard: a long squared fall, bound in gold, and short locks along the jaw.
      {kind:"tube",flat:true,sides:6,steps:5,flat:.5,out:[0,0,1],radii:[.36,.35,.27,.07],tint:gilt.hair,stripe:gilt.hairLit,points:[[0,-.13,.62],[0,-.3,.73],[0,-.52,.76],[0,-.78,.73]]},
      {kind:"lathe",flat:true,at:[0,-.5,.755],depth:.56,count:8,rows:[[-.05,.24,gilt.goldDeep],[-.035,.31,gilt.goldLit],[.035,.33,gilt.gold],[.05,.27,gilt.goldDeep]]},
      ...[[.38,-.06,.56,.44,-.32,.52,.12],[.54,.08,.34,.6,-.22,.3,.11]].map(([x,y,z,u,v,w,s],i)=>({kind:"strand",flat:true,pair:true,from:[x,y,z],bend:[(x+u)/2,(y+v)/2,Math.max(z,w)+.06],to:[u,v,w],w:s,t:.06,tint:i%2?gilt.hairLit:gilt.hair,tip:gilt.hairLit,root:1,steps:3})),
      {kind:"plate",flat:true,pair:true,out:[.2,0,1],rise:.03,bevel:.3,tint:gilt.hair,edge:gilt.hairLit,points:[[0,.13,.87],[.16,.1,.82],[.3,-.06,.7],[.16,.05,.83],[0,.07,.88]]},
      // One bound lock before each ear.
      {kind:"tube",flat:true,pair:true,sides:5,steps:6,radii:[.1,.115,.11,.1,.05],tint:gilt.hair,stripe:gilt.gold,points:[[.66,.6,.26],[.76,.2,.3],[.78,-.22,.34],[.72,-.62,.38]]},
      // The crown: a dark drum that widens upward, ribbed and rimmed with gold leaves.
      {kind:"lathe",flat:true,at:[0,.88,0],depth:1.03,count:12,rows:[[-.1,.68,gilt.goldDeep],[-.08,.77,gilt.goldLit],[.05,.77,gilt.gold],[.08,.72,gilt.goldDeep]]},
      {kind:"shell",flat:true,n:12,rows:[[.94,.71,0,0,gilt.iron],[1.14,.75,0,0,gilt.iron],[1.34,.83,0,0,gilt.ironLit],[1.41,.86,0,0,gilt.goldLit]]},
      // The cloth cap inside it, for the camera above.
      {kind:"shell",flat:true,n:10,rows:[[1.06,.73,0,0,gilt.clothDeep],[1.24,.5,0,0,gilt.clothLit],[1.33,.14,0,0,gilt.cloth],[1.38,0,0,0,gilt.gold]]},
      ...Array.from({length:12},(_,i)=>{const a=i*tau/12,s=Math.sin(a),c=Math.cos(a),h=i===0?.62:i%2?.24:.4,p=(u,y,r)=>[r*s+u*c,y,r*1.03*c-u*s];return {kind:"plate",flat:true,both:true,out:[s,.1,c],rise:.04,bevel:.28,tint:i%2?gilt.goldDeep:gilt.gold,edge:gilt.goldLit,points:[p(-.07,1.0,.75),p(-.13,1.38,.88),p(0,1.4+h,.96+h*.12),p(.13,1.38,.88),p(.07,1.0,.75)]}}),
      {kind:"star",flat:true,at:[0,1.1,.86],r:.23,thick:.07,points:8,waist:.52,tints:[gilt.goldLit,gilt.gold],core:gilt.amber},
    ],
    chest:[
      // The sun stands behind his shoulders: a ring broken at the foot, long and short blades of light.
      {kind:"tube",flat:true,sides:4,steps:16,radii:[.03,.11,.125,.125,.11,.03],tint:gilt.gold,stripe:gilt.goldLit,out:[0,0,1],points:Array.from({length:11},(_,i)=>{const a=-2.2+i*.44;return [.9*Math.sin(a),.84+.9*Math.cos(a),-.5]})},
      ...Array.from({length:13},(_,i)=>{const a=-1.92+i*.32,s=Math.sin(a),c=Math.cos(a),len=i===6?.74:i%2?.24:.5,w=i%2?.1:.14,p=(r,u)=>[r*s+u*c,.84+r*c-u*s,-.5];return {kind:"plate",flat:true,both:true,out:[0,0,1],rise:.05,bevel:.35,tint:i%2?gilt.goldDeep:gilt.gold,edge:i%2?gilt.gold:gilt.goldLit,points:[p(.92,-w),p(.98+len*.45,-w*.62),p(.98+len,0),p(.98+len*.45,w*.62),p(.92,w)]}}),
      // The mantle: midnight cloth in deep folds, thrown wide, with a gold hem.
      {kind:"flap",flat:true,thick:.035,tint:gilt.cloth,other:gilt.clothLit,edge:gilt.gold,pipe:.026,cols:[[.98,-.88,.12],[.86,-.98,-.3],[.62,-.94,-.44],[.44,-1.04,-.7],[.2,-.98,-.6],[0,-1.06,-.8],[-.2,-.98,-.6],[-.44,-1.04,-.7],[-.62,-.94,-.44],[-.86,-.98,-.3],[-.98,-.88,.12]].map(([x,y,z],i)=>{const a=(5-i)/5;return [[x,y,z],[.6*Math.sin(a*1.75),.27-.05*Math.abs(a),-.4*Math.cos(a*1.75)]]})},
      // Black scale over the body, every row lipped in gold.
      {kind:"lathe",flat:true,at:[0,0,0],depth:.92,count:12,rows:[[-.44,.44,gilt.ironDeep],[-.32,.47,gilt.iron],[-.3,.455,gilt.goldDeep],[-.18,.485,gilt.ironLit],[-.16,.465,gilt.goldDeep],[-.02,.49,gilt.iron],[.12,.45,gilt.ironLit],[.24,.34,gilt.iron]]},
      // A broad collar in bands of gold and midnight.
      {kind:"lathe",flat:true,at:[0,0,.02],depth:.98,count:14,rows:[[-.06,.5,gilt.goldDeep],[-.04,.56,gilt.goldLit],[.02,.54,gilt.gold],[.09,.49,gilt.clothLit],[.13,.465,gilt.goldLit],[.2,.4,gilt.clothLit],[.24,.37,gilt.gold],[.29,.3,gilt.goldDeep]]},
      // Shoulders: black plates, and three gold leaves on each that rise like rays.
      {kind:"lathe",flat:true,pair:true,at:[.58,-.02,0],depth:1.12,count:8,rows:[[-.13,.27,gilt.ironDeep],[-.12,.34,gilt.gold],[-.08,.335,gilt.iron],[.06,.3,gilt.ironLit]]},
      {kind:"lathe",flat:true,pair:true,at:[.56,.15,0],depth:1.14,count:8,rows:[[-.07,.33,gilt.goldDeep],[-.06,.39,gilt.goldLit],[-.01,.38,gilt.iron],[.1,.32,gilt.ironLit],[.19,.18,gilt.iron],[.22,0,gilt.gold]]},
      ...[[.15,.5,.1,.12],[.7,.6,0,.14],[1.22,.44,-.1,.12]].map(([a,h,z,w])=>{const s=Math.sin(a),c=Math.cos(a),p=(r,u)=>[.62+r*s+u*c,.2+r*c-u*s,z];return {kind:"plate",flat:true,pair:true,both:true,out:[.25,.15,1],rise:.05,bevel:.3,tint:gilt.gold,edge:gilt.goldLit,points:[p(.08,-w*.6),p(.24,-w),p(.18+h,0),p(.24,w),p(.08,w*.6)]}}),
      // A split robe of the same cloth, a gold-hemmed panel in front and black tassets over the hips.
      drape({n:10,open:.32,top:[-.4,.44],low:[-.84,.6],rag:.06,tint:gilt.clothDeep,other:gilt.cloth}),
      {kind:"flap",flat:true,thick:.025,tint:gilt.clothLit,other:gilt.cloth,edge:gilt.goldLit,pipe:.022,cols:[[[-.16,-.78,.56],[-.14,-.44,.45]],[[0,-.92,.6],[0,-.44,.48]],[[.16,-.78,.56],[.14,-.44,.45]]]},
      ...[-.64,-.76].map(y=>({kind:"plate",flat:true,out:[0,.1,1],rise:.014,thick:.004,bevel:.4,tint:gilt.goldLit,edge:gilt.gold,points:[[-.06,y,.56-.2*(y+.66)],[0,y+.05,.57-.2*(y+.66)],[.06,y,.56-.2*(y+.66)],[0,y-.05,.6-.2*(y+.66)]]})),
      {kind:"plate",flat:true,pair:true,out:[.6,.15,.8],rise:.06,bevel:.18,tint:gilt.iron,edge:gilt.gold,points:[[.2,-.45,.47],[.46,-.43,.28],[.58,-.62,.32],[.45,-.76,.44],[.25,-.67,.53]]},
      {kind:"lathe",flat:true,at:[0,-.42,.005],depth:.93,count:12,rows:[[-.08,.44,gilt.goldDeep],[-.07,.51,gilt.goldLit],[-.03,.495,gilt.ironDeep],[.04,.495,gilt.iron],[.07,.5,gilt.gold],[.09,.43,gilt.goldDeep]]},
      {kind:"plate",flat:true,out:[0,0,1],rise:.06,bevel:.3,tint:gilt.gold,edge:gilt.goldLit,points:[[-.14,-.4,.47],[0,-.31,.48],[.14,-.4,.47],[.1,-.52,.48],[0,-.58,.49],[-.1,-.52,.48]]},
      {kind:"jewel",bare:true,at:[0,-.44,.55],size:[.05,.065,.03],tint:gilt.amber}
    ],
    limbs:wearing(casing({upper:[gilt.iron,gilt.ironDeep],arm:[gilt.iron,gilt.ironLit],cuff:gilt.goldLit,hand:[gilt.iron,gilt.ironLit],thigh:[gilt.ironDeep,gilt.iron],shin:[gilt.iron,gilt.ironDeep],boot:[gilt.iron,gilt.gold]}),{
      upperarm:[{kind:"tube",sides:7,steps:1,radii:[.16,.16],tint:gilt.gold,points:[[.17,0,0],[.21,0,0]]}],
      lowerarm:[{kind:"plate",out:[0,.8,.5],rise:.05,bevel:.3,tint:gilt.gold,edge:gilt.goldLit,points:[[-.03,.1,.03],[.06,.12,-.07],[.2,.15,-.05],[.2,.13,.11],[.06,.11,.11]]}],
      lowerleg:[{kind:"plate",out:[0,.15,1],rise:.06,bevel:.28,tint:gilt.gold,edge:gilt.goldLit,points:[[-.09,.07,.13],[0,.19,.13],[.09,.07,.13],[.07,-.08,.15],[0,-.16,.15],[-.07,-.08,.15]]}]
    }),
    weapon:[
      {kind:"tube",flat:true,sides:6,steps:7,radii:[.05,.045,.052],tint:gilt.ironDeep,stripe:gilt.goldDeep,points:[[0,-.24,0],[0,-.05,0],[0,.16,0]]},
      {kind:"star",flat:true,at:[0,-.27,0],r:.11,thick:.07,points:8,waist:.66,tints:[gilt.goldLit,gilt.gold],core:gilt.amber},
      // The guard: a rising sun between two wings that sweep up along the blade.
      ...[[.2,.22,.42,.36,.5,.62,.075],[.14,.12,.4,.12,.56,.3,.06]].map(([a,b,c,d,e,f,r])=>({kind:"tube",flat:true,pair:true,sides:5,steps:4,flat:.7,out:[0,0,1],radii:[r,r*1.1,r*.8,0],tint:gilt.gold,stripe:gilt.goldLit,points:[[0,.2,0],[a,b,0],[c,d,0],[e,f,0]]})),
      // A black heart inside broad golden edges, widest near the point.
      blade([[.2,-.13,0,.13,.06],[.42,-.17,0,.17,.06],[.62,-.135,0,.135,.055],[1.1,-.17,0,.17,.052],[1.52,-.235,0,.235,.045],[1.68,-.2,0,.2,.036],[2.04,-.004,0,.004,.003]],{tint:gilt.gold,other:gilt.goldDeep,edge:gilt.goldLit,ground:.4}),
      ...[1,-1].flatMap(d=>[
        {kind:"plate",flat:true,out:[0,0,d],rise:.02,bevel:.25,tint:gilt.ironDeep,edge:gilt.ironLit,points:[[-.05,.3,d*.055],[.05,.3,d*.055],[.05,1.1,d*.05],[.075,1.44,d*.042],[0,1.66,d*.04],[-.075,1.44,d*.042],[-.05,1.1,d*.05]]},
        {kind:"star",flat:true,at:[0,.2,d*.06],r:.19,thick:.05,points:8,waist:.6,tints:[gilt.goldLit,gilt.gold],core:gilt.amber},
        ...[.66,1.0,1.34].map((y,i)=>({kind:"jewel",bare:true,at:[0,y,d*.07],size:[.024+.009*i,.085,.014],tint:gilt.amber}))])
    ]
  },

  // غسق, the Black Reaper: a ragged hood in the arms of a crescent moon, a gaunt dusk-grey face, and a long curved blade of his own.
  g5:{
    foe:true,headRatio:.76,glow:.02,wear:.3,metal:[.6,.18],fury:.17,flare:[0xff1ea8,1.25],bare:/_(Head|Jaw|Eyes|Cloak)$/,
    dyes:{Body:0x2a2140,Arm:0x3a3150,Leg:0x231a38},
    gaze:glare(0xff3cc0,0xffd6f4,.84),
    head:[
      // The moon behind him, tilted, its open side to the upper left.
      crescent({at:[0,.5,-.52],r:1.34,w:.54,t:.08,from:-3.35,to:1.25,n:16,tint:murk.rose,edge:murk.roseLit}),
      visage({lit:murk.skinLit,mid:murk.skin,deep:murk.skinDeep,brow:murk.skinDeep,dark:murk.void},.84),
      // A magenta stroke down each side of the face.
      {kind:"facets",flat:true,pair:true,list:[[murk.rose,[.36,.3,.6],[.42,.32,.555],[.3,-.12,.56],[.27,-.13,.58]]]},
      // The hood comes to a hooked point over the brow.
      {kind:"shell",flat:true,n:14,lining:murk.void,edge:murk.clothLit,rows:[[-.36,.74,-.06,.8,murk.clothDeep],[-.05,.82,-.02,.76,murk.cloth],[.35,.86,.01,.7,murk.clothLit],[.7,.86,.02,.56,murk.cloth],[.95,.78,.03,.3,murk.clothLit],[1.12,.6,-.03,0,murk.cloth],[1.3,.3,-.12,0,murk.clothLit],[1.36,0,-.16,0,murk.cloth]]},
      {kind:"facets",flat:true,pair:true,list:[[murk.clothLit,[0,1.18,.6],[.24,1.05,.72],[.3,.9,.84],[0,.7,1.04]],[murk.cloth,[.3,.9,.84],[.24,1.05,.72],[.5,.8,.74],[.46,.66,.74]],[murk.clothDeep,[0,.7,1.04],[.3,.9,.84],[.46,.66,.74],[0,.86,.8]]]},
      // Torn strips trailing from the back of the hood.
      ...[[-.3,-.62,-.5],[.05,-.75,-.62],[.36,-.56,-.46]].map(([x,y,z])=>({kind:"strand",flat:true,from:[x,.5,-.72],bend:[x*1.2,0,-.96],to:[x*1.5,y,z-.5],w:.2,t:.03,tint:murk.clothDeep,tip:murk.cloth,root:1,steps:4}))
    ],
    chest:[
      drape({n:14,open:.95,top:[.18,.42],low:[-.96,.66],rag:.36,dz:-.05,tint:murk.cloth,other:murk.clothDeep}),
      drape({n:14,open:.3,top:[-.4,.42],low:[-.9,.52],rag:.26,tint:murk.clothDeep,other:murk.cloth}),
      // Lean dark mail over the ribs, drawn in at the waist.
      {kind:"lathe",flat:true,at:[0,0,0],depth:.9,count:10,rows:[[-.44,.38,murk.iron],[-.3,.35,murk.clothDeep],[-.1,.41,murk.iron],[.08,.43,murk.clothLit],[.2,.34,murk.cloth]]},
      ...[-.04,-.15,-.26].map((y,i)=>({kind:"plate",flat:true,pair:true,out:[.4,.1,1],rise:.035,bevel:.3,tint:murk.ironLit,edge:murk.worn,points:[[.02,y,.43-i*.02],[.2,y+.06,.39-i*.02],[.37-i*.02,y+.07,.24],[.33-i*.02,y+.01,.27],[.03,y-.07,.43-i*.02]]})),
      // The sharp magenta collar under the chin.
      {kind:"plate",flat:true,pair:true,both:true,out:[.4,.5,1],rise:.04,bevel:.25,tint:murk.roseDeep,edge:murk.rose,points:[[.0,-.02,.52],[.12,.18,.48],[.4,.36,.28],[.44,.22,.3],[.2,.03,.46]]},
      // Shoulders: thin blades of the same moon, one large on his left and a small one on his right.
      {kind:"lathe",flat:true,pair:true,at:[.5,.16,0],depth:1.1,count:7,rows:[[-.14,.3,murk.clothDeep],[-.12,.34,murk.worn],[-.07,.33,murk.iron],[.06,.27,murk.ironLit],[.15,.13,murk.ironLit],[.17,0,murk.ironLit]]},
      crescent({at:[.62,.24,0],r:.4,w:.17,t:.04,from:-1.1,to:1.9,n:8,turn:.15,tint:murk.iron,edge:murk.worn}),
      crescent({at:[-.58,.16,0],r:.33,w:.15,t:.045,from:1.6,to:4.4,n:7,turn:-.15,tint:murk.iron,edge:murk.worn}),
      {kind:"lathe",flat:true,at:[0,-.42,0],depth:.92,count:12,rows:[[-.05,.4,murk.iron],[-.04,.44,murk.ironLit],[.03,.43,murk.iron],[.05,.39,murk.iron]]},
      crescent({at:[0,-.42,.45],r:.14,w:.075,t:.04,from:-3.75,to:.95,n:8,tint:murk.rose,edge:murk.roseLit})
    ],
    limbs:wearing(casing({upper:[murk.cloth,murk.clothDeep],arm:[murk.iron,murk.clothDeep],cuff:murk.worn,hand:[murk.iron,murk.ironLit],thigh:[murk.clothDeep,murk.cloth],shin:[murk.iron,murk.clothDeep],boot:[murk.iron,murk.ironLit]},.86),{
      // A torn wrapping that trails from each forearm, and a fin at the elbow.
      lowerarm:[{kind:"strand",from:[.2,-.08,0],bend:[.1,-.3,.02],to:[-.02,-.42,-.02],w:.1,t:.02,tint:murk.cloth,tip:murk.clothLit,out:[0,0,1],root:1,steps:3},{kind:"plate",both:true,out:[0,.4,-1],rise:.025,bevel:.3,tint:murk.ironLit,edge:murk.worn,points:[[.02,.06,-.09],[-.14,.12,-.27],[.14,.1,-.1]]}],
      lowerleg:[{kind:"plate",out:[0,.15,1],rise:.05,bevel:.3,tint:murk.ironLit,edge:murk.worn,points:[[-.075,.06,.12],[0,.2,.12],[.075,.06,.12],[0,-.15,.14]]}]
    }),
    weapon:[
      {kind:"tube",flat:true,sides:6,steps:6,radii:[.045,.042,.05],tint:0x15101f,stripe:0x2b2238,points:[[.03,-.34,0],[0,-.1,0],[0,.16,0]]},
      {kind:"jewel",flat:true,at:[.035,-.38,0],size:[.055,.09,.055],tint:murk.worn},
      crescent({at:[0,.27,0],r:.2,w:.1,t:.06,from:-3.1,to:-.04,n:7,tint:murk.iron,edge:murk.worn}),
      // A broad moon-curved blade, the light running only along its cutting edge.
      blade([[.16,-.06,.0,.07,.045],[.36,-.1,-.01,.11,.045],[.6,-.06,.04,.18,.042],[.85,.02,.1,.25,.038],[1.08,.02,.1,.26,.034],[1.3,-.09,.0,.18,.026],[1.48,-.24,-.13,.02,.016],[1.6,-.42,-.4,-.38,.002]],{tint:murk.iron,other:murk.ironLit,edge:murk.worn,ground:.22}),
      ...[1,-1].map(d=>({kind:"facets",flat:true,bare:true,list:[[.36,.11,.18,.6],[.6,.18,.25,.85],[.85,.25,.26,1.08],[1.08,.26,.18,1.3],[1.3,.18,.02,1.48]].map(([y,x,u,v])=>[murk.rose,[x+.006,y,d*.004],[u+.006,v,d*.004],[u-.03,v,d*.017],[x-.03,y,d*.017]])}))
    ]
  },

  // نبراس, the Sun of the Arena: a mage under a wide pointed hat of night indigo, a smooth round sun rising behind it. The brim keeps
  // his face dark, so only the eyes burn. Robes to the ground, and a tall staff that cradles a small sun of its own.
  g6:{
    foe:true,regal:true,headRatio:.73,glow:.012,wear:.2,metal:[.8,.12],fury:.17,flare:[0xff9a1c,1.2],bare:/_(Head|Hat|Cape)$/,
    dyes:{Body:0x171b3a,Arm:0x191d3e,Leg:0x0f1228},
    gaze:[...glare(0xffa62a,0xfff2c8),
      // One thin line of light around the sun behind the hat.
      ...sunDisc({y:1.42,z:-.56,r:.84,ring:.022,tint:sol.amberLit})],
    head:[
      // A bare, hollow face, lost in the shade of the hat. No beard, no brows.
      visage({lit:sol.skinLit,mid:sol.skin,deep:sol.skinDeep,brow:sol.skinDeep,dark:sol.void}),
      {kind:"shell",flat:true,n:12,lining:sol.void,edge:sol.clothLit,rows:[[-.34,.78,-.1,1.05,sol.clothDeep],[.0,.76,-.06,1.0,sol.cloth],[.5,.77,-.02,.98,sol.clothDeep],[1.0,.72,-.02,.9,sol.cloth]]},
      // The hat: a wide brim, bent up a little over the eyes and low at the sides, its edge bound in gold.
      {kind:"shell",flat:true,n:20,lift:.12,wave:.125,rows:[[.88,.78,-.05,0,sol.void],[.78,1.15,-.12,0,sol.void],[.665,1.45,-.17,0,sol.clothDeep],[.655,1.52,-.18,0,sol.gold],[.71,1.54,-.18,0,sol.goldLit],[.755,1.45,-.17,0,sol.goldLit],[.86,1.15,-.12,0,sol.brim],[.94,.92,-.05,0,sol.brim],[1.0,.72,-.05,0,sol.clothDeep]]},
      // The band inside the hat, low on the forehead.
      {kind:"lathe",flat:true,at:[0,.78,0],depth:1.04,count:14,rows:[[-.08,.78,sol.void],[-.06,.87,sol.bronze],[-.01,.88,sol.clothDeep],[.14,.86,sol.clothDeep]]},
      // The tall point, bent back near its end.
      {kind:"tube",flat:true,sides:10,steps:6,radii:[.78,.64,.5,.37,.24,.12,0],tint:sol.clothLit,stripe:sol.cloth,points:[[0,.88,-.05],[0,1.45,-.04],[.02,2.08,-.1],[.18,2.62,-.4]]},
      {kind:"lathe",flat:true,at:[0,1.02,-.05],depth:1.0,count:14,rows:[[-.1,.76,sol.bronzeDeep],[-.08,.82,sol.goldLit],[-.03,.79,sol.bronze],[.08,.765,sol.bronze],[.13,.765,sol.goldLit],[.15,.64,sol.bronzeDeep]]},
      // A round sun on the band.
      round({at:[0,1.13,.73],r:.24,n:12,rise:.06,tint:sol.goldLit,edge:sol.gold}),
      round({at:[0,1.13,.79],r:.135,n:10,rise:.06,tint:sol.glow,edge:sol.amber}),
      // The sun: a clean gold round in a bronze rim, leaning back a little. Dark behind, with the same round worked into it.
      ...sunDisc({y:1.42,z:-.6,r:1.02,ring:.065,tint:sol.bronze,stripe:sol.gold}),
      round({at:[0,1.42,-.6],r:1.0,n:24,lean:.2,rise:.045,bevel:.17,both:false,tint:sol.goldLit,edge:sol.gold}),
      round({at:[0,1.42,-.63],r:1.0,n:24,lean:.2,rise:.05,bevel:.2,both:false,back:true,tint:sol.cloth,edge:sol.bronze}),
      ...sunDisc({y:1.42,z:-.68,r:.68,ring:.045,tint:sol.gold,stripe:sol.goldLit})
    ],
    chest:[
      // Robes to the ground, closed in front, bound twice in gold near the hem.
      drape({n:18,top:[-.3,.47],low:[-1.0,.8],tint:sol.cloth,other:sol.clothLit,edge:sol.gold}),
      {kind:"lathe",flat:true,at:[0,-.8,0],depth:.92,count:18,rows:[[-.05,.76,sol.bronzeDeep],[-.04,.765,sol.goldLit],[.03,.735,sol.gold],[.04,.7,sol.bronzeDeep]]},
      {kind:"lathe",flat:true,at:[0,0,0],depth:.92,count:12,rows:[[-.46,.45,sol.clothDeep],[-.2,.48,sol.clothLit],[.05,.47,sol.cloth],[.2,.36,sol.cloth]]},
      // A short mantle over the shoulders and a collar that stands around the jaw.
      {kind:"lathe",flat:true,at:[0,0,0],depth:.92,count:16,rows:[[-.2,.76,sol.bronzeDeep],[-.17,.81,sol.goldLit],[-.1,.77,sol.clothLit],[.06,.67,sol.cloth],[.2,.5,sol.clothLit],[.3,.36,sol.cloth]]},
      {kind:"shell",flat:true,n:12,lining:sol.bronzeDeep,edge:sol.goldLit,rows:[[.16,.46,-.02,.5,sol.clothDeep],[.34,.56,-.05,.62,sol.clothLit],[.52,.7,-.1,.85,sol.cloth],[.56,.72,-.1,.9,sol.gold]]},
      // Shoulders: smooth bronze rounds, no points.
      {kind:"lathe",flat:true,pair:true,at:[.6,.03,0],depth:1.1,count:10,rows:[[-.12,.27,sol.bronzeDeep],[-.1,.35,sol.goldLit],[-.05,.33,sol.gold],[-.02,.3,sol.cloth],[.09,.25,sol.clothLit],[.12,.24,sol.gold],[.17,.12,sol.bronze],[.19,0,sol.bronzeLit]]},
      // The sun on his chest.
      round({at:[0,.02,.71],r:.23,n:14,rise:.06,tint:sol.gold,edge:sol.goldLit}),
      round({at:[0,.02,.76],r:.13,n:10,rise:.07,tint:sol.glow,edge:sol.amber}),
      // And again, larger, between the shoulders.
      round({at:[0,.0,-.7],r:.3,n:14,lean:.25,both:false,back:true,rise:.07,tint:sol.gold,edge:sol.goldLit}),
      {kind:"lathe",flat:true,at:[0,-.36,0],depth:.93,count:12,rows:[[-.06,.48,sol.bronzeDeep],[-.04,.54,sol.gold],[.03,.53,sol.bronze],[.06,.47,sol.bronzeDeep]]}
    ],
    limbs:wearing(casing({upper:[sol.cloth,sol.clothDeep],arm:[sol.clothDeep,sol.cloth],cuff:sol.gold,hand:[sol.bronzeDeep,sol.bronze],thigh:[sol.clothDeep,sol.cloth],shin:[sol.clothDeep,sol.cloth],boot:[sol.bronzeDeep,sol.bronze]},.95),{
      lowerarm:[{kind:"tube",sides:8,steps:3,flat:1.25,radii:[.12,.18,.24,.27],tint:sol.cloth,stripe:sol.clothLit,points:[[-.02,-.02,0],[.09,-.03,0],[.19,-.05,0],[.27,-.07,0]]},{kind:"tube",sides:8,steps:1,flat:1.25,radii:[.275,.275],tint:sol.goldLit,points:[[.245,-.065,0],[.275,-.07,0]]}]
    }),
    weapon:[
      {kind:"tube",flat:true,sides:6,steps:8,radii:[.04,.05,.045,.05],tint:sol.bronzeDeep,stripe:0x21150c,points:[[0,-.85,0],[0,0,0],[0,.95,0]]},
      {kind:"lathe",flat:true,at:[0,-.88,0],depth:1,count:5,rows:[[-.14,0,sol.goldLit],[0,.07,sol.gold],[.1,.045,sol.bronze]]},
      ...[-.14,.2,.86].map(y=>({kind:"lathe",flat:true,at:[0,y,0],depth:1,count:6,rows:[[-.04,.05,sol.bronzeDeep],[-.02,.085,sol.gold],[.02,.085,sol.goldLit],[.04,.05,sol.bronzeDeep]]})),
      // Two horns of bronze that hold the small sun between them.
      crescent({at:[0,1.26,0],r:.38,w:.13,t:.07,from:-4.1,to:.96,n:14,tint:sol.bronzeLit,edge:sol.goldLit}),
      {kind:"lathe",bare:true,at:[0,1.28,0],depth:1,count:10,rows:[[-.23,0,sol.amber],[-.16,.16,sol.amber],[0,.23,sol.glow],[.16,.16,sol.amber],[.23,0,sol.glow]]}
    ]
  },

  // حديد, the Steel Wing: an open winged helm with a blue keel, a hard grey face, great wings of ground steel feathers, a heavy axe.
  g7:{
    foe:true,regal:true,headRatio:.72,glow:.012,wear:.34,metal:[.44,.36],fury:.17,flare:[0x3f8cff,1.2],bare:/_(Head|Hat|Cape)$|^Mug$/,
    dyes:{Body:0x222a36,Arm:0x232b37,Leg:0x191f29},
    gaze:glare(0x5aa4ff,0xe8f6ff),
    head:[
      visage({lit:vane.skinLit,mid:vane.skin,deep:vane.skinDeep,brow:vane.skin,dark:vane.void}),
      // A short iron-dark beard, cut square.
      {kind:"plate",flat:true,out:[0,.1,1],rise:.08,bevel:.28,tint:vane.hair,edge:vane.hairLit,points:[[-.4,-.02,.62],[-.2,.06,.8],[.2,.06,.8],[.4,-.02,.62],[.3,-.42,.62],[0,-.56,.7],[-.3,-.42,.62]]},
      {kind:"plate",flat:true,pair:true,out:[.2,0,1],rise:.03,bevel:.3,tint:vane.hairLit,edge:vane.hair,points:[[0,.13,.88],[.18,.1,.83],[.38,-.12,.68],[.16,.03,.84],[0,.07,.89]]},
      // The helm: a dark bowl, a heavy brow in two blades, long cheek guards. The face stays open.
      {kind:"shell",flat:true,n:12,lining:vane.void,edge:vane.worn,rows:[[-.2,.74,-.08,1.32,vane.steelDeep],[.1,.76,-.05,1.22,vane.steel],[.45,.78,-.02,1.05,vane.steelLit],[.7,.78,0,.95,vane.steel]]},
      {kind:"shell",flat:true,n:12,rows:[[.68,.79,0,0,vane.steelDeep],[.78,.81,0,0,vane.steelLit],[.86,.76,0,0,vane.steel],[1.04,.62,-.02,0,vane.steel],[1.18,.4,-.04,0,vane.steelLit],[1.26,0,-.05,0,vane.steel]]},
      {kind:"plate",flat:true,pair:true,out:[.4,.35,1],rise:.06,bevel:.22,tint:vane.steelLit,edge:vane.worn,points:[[0,.6,.96],[0,.84,.9],[.42,1.0,.72],[.82,1.02,.3],[.7,.78,.48],[.36,.68,.82]]},
      {kind:"plate",flat:true,pair:true,out:[1,0,.6],rise:.05,bevel:.25,tint:vane.steel,edge:vane.worn,points:[[.56,.62,.58],[.76,.7,.3],[.76,.05,.24],[.56,-.3,.42],[.5,.1,.62]]},
      // The blue guard over the nose, and the blue keel that runs from it to the neck.
      {kind:"plate",flat:true,out:[0,0,1],rise:.06,bevel:.3,tint:vane.blueLit,edge:vane.worn,points:[[-.08,.7,.96],[.08,.7,.96],[.1,.34,1.0],[0,.14,1.04],[-.1,.34,1.0]]},
      {kind:"plate",flat:true,both:true,out:[1,0,0],rise:.06,bevel:.3,tint:vane.blueLit,edge:vane.worn,points:[[0,.8,.9],[0,1.5,.72],[0,1.3,.2],[0,1.1,.2]]},
      {kind:"plate",flat:true,both:true,out:[1,0,0],rise:.05,bevel:.3,tint:vane.blue,edge:vane.worn,points:[[0,1.1,.3],[0,1.52,.18],[0,1.36,-.4],[0,1.0,-.62]]},
      // Three steel feathers over each temple.
      ...[[.55,.95,.15,vane.blue],[.92,.78,.14,vane.steelLit],[1.3,.56,.12,vane.steel]].map(([a,len,w,tint],i)=>quill({at:[.72,.72-i*.14,.1-i*.08],a,len,w,hook:-.12,sweep:.35,pair:true,rise:.04,tint,edge:vane.worn}))
    ],
    chest:[
      // The wings. An arm of steel on each side, seven long feathers with ground edges and a row of blue ones over their roots.
      {kind:"tube",flat:true,pair:true,sides:5,steps:5,radii:[.1,.12,.1,.05],tint:vane.steelLit,stripe:vane.steel,points:[[.12,.0,-.42],[.5,.38,-.56],[.92,.72,-.62],[1.22,.86,-.62]]},
      ...[[1.2,.84,.5,1.0,.125],[1.08,.78,.82,1.08,.129],[.95,.7,1.1,1.1,.133],[.8,.6,1.38,1.06,.133],[.64,.46,1.68,.98,.129],[.48,.3,2.0,.88,.125],[.32,.12,2.36,.76,.116]].map(([x,y,a,len,w],i)=>quill({at:[x,y,-.64+i*.015],a,len,w,wide:.6,hook:.11,sweep:.1,pair:true,rise:.03,bevel:.24,tint:i%2?vane.steelLit:vane.steel,edge:vane.worn})),
      ...[[1.1,.8,.78,.5],[.9,.68,1.14,.54],[.68,.5,1.5,.52],[.46,.28,1.9,.46]].map(([x,y,a,len],i)=>quill({at:[x,y,-.56],a,len,w:.13,wide:.55,hook:.08,pair:true,rise:.04,tint:i%2?vane.blue:vane.blueDeep,edge:vane.blueLit})),
      // A breast of overlapping steel, blue at the heart.
      {kind:"lathe",flat:true,at:[0,0,0],depth:.92,count:12,rows:[[-.44,.45,vane.steelDeep],[-.2,.48,vane.cloth],[.05,.48,vane.steel],[.2,.38,vane.steelDeep]]},
      {kind:"plate",flat:true,pair:true,out:[.42,.12,1],rise:.1,bevel:.16,tint:vane.steelLit,edge:vane.worn,points:[[.012,.18,.43],[.3,.2,.36],[.48,.04,.24],[.4,-.16,.33],[.012,-.2,.48]]},
      {kind:"plate",flat:true,pair:true,out:[.4,.0,1],rise:.07,bevel:.2,tint:vane.steel,edge:vane.steelLit,points:[[.012,-.12,.47],[.4,-.1,.34],[.42,-.3,.32],[.012,-.4,.5]]},
      {kind:"plate",flat:true,out:[0,.1,1],rise:.06,bevel:.3,tint:vane.blueLit,edge:vane.worn,points:[[0,.12,.53],[.13,.0,.55],[0,-.24,.57],[-.13,.0,.55]]},
      {kind:"lathe",flat:true,at:[0,0,-.01],depth:.95,count:10,rows:[[.12,.42,vane.steelDeep],[.16,.47,vane.worn],[.28,.42,vane.steel],[.36,.42,vane.worn],[.33,.33,vane.steelDeep]]},
      // Shoulders folded like closed wings: three plates, each longer than the one above.
      ...[[-.12,.5,.36,vane.steelDeep],[.02,.42,.34,vane.steel],[.15,.34,.3,vane.steelLit]].map(([y,w,d,tint])=>({kind:"plate",flat:true,pair:true,both:true,out:[.55,1,0],rise:.1,bevel:.22,tint,edge:vane.worn,points:[[.3,y+.14,d],[.52,y+.1,d*1.05],[.42+w,y-.1,.02],[.52,y+.1,-d*1.05],[.3,y+.14,-d]]})),
      // Belt, a split war skirt and plates like short feathers over the hips.
      drape({n:10,open:.5,top:[-.4,.44],low:[-.82,.58],rag:.14,tint:vane.cloth,other:vane.clothLit}),
      {kind:"flap",flat:true,thick:.025,tint:vane.blueDeep,other:vane.blue,edge:vane.worn,pipe:.016,cols:[[[-.15,-.74,.54],[-.13,-.44,.45]],[[0,-.9,.57],[0,-.44,.47]],[[.15,-.74,.54],[.13,-.44,.45]]]},
      ...[[.62,.3],[1.15,.36],[1.75,.32]].map(([a,h],i)=>{const s=Math.sin(a),c=Math.cos(a),p=(u,y,r)=>[r*s+u*c,y,r*.94*c-u*s];return {kind:"plate",flat:true,pair:true,out:[s,.15,c],rise:.05,bevel:.24,tint:i%2?vane.steelLit:vane.steel,edge:vane.worn,points:[p(-.16,-.44,.47),p(.16,-.44,.47),p(.17,-.6,.55),p(0,-.5-h,.6),p(-.17,-.6,.55)]}}),
      {kind:"lathe",flat:true,at:[0,-.42,.005],depth:.93,count:12,rows:[[-.08,.42,vane.steelDeep],[-.06,.49,vane.steelLit],[.05,.49,vane.steelDeep],[.08,.42,vane.steelLit]]},
      {kind:"plate",flat:true,out:[0,.1,1],rise:.06,bevel:.3,tint:vane.steelLit,edge:vane.worn,points:[[-.15,-.36,.46],[.15,-.36,.46],[.1,-.5,.48],[0,-.57,.49],[-.1,-.5,.48]]}
    ],
    limbs:wearing(casing({upper:[vane.steel,vane.steelDeep],arm:[vane.steelDeep,vane.steel],cuff:vane.worn,hand:[vane.steelDeep,vane.steel],thigh:[vane.cloth,vane.steelDeep],shin:[vane.steel,vane.steelDeep],boot:[vane.steelDeep,vane.steelLit]},1.08),{
      // Short fins along the forearm, like the edge of a wing.
      lowerarm:[0,.09,.18].map(x=>({kind:"plate",both:true,out:[0,.4,-1],rise:.025,bevel:.3,tint:vane.steelLit,edge:vane.worn,points:[[x+.03,.08,-.1],[x-.13,.15,-.27],[x+.11,.1,-.12]]})),
      lowerleg:[{kind:"plate",out:[0,.15,1],rise:.06,bevel:.28,tint:vane.steelLit,edge:vane.worn,points:[[-.1,.06,.14],[0,.2,.14],[.1,.06,.14],[.07,-.1,.16],[0,-.18,.16],[-.07,-.1,.16]]}]
    }),
    weapon:[
      {kind:"tube",flat:true,sides:6,steps:7,radii:[.048,.048],tint:0x12161d,stripe:0x262e3b,points:[[0,-.4,0],[0,.3,0],[0,1.05,0]]},
      {kind:"lathe",flat:true,at:[0,-.42,0],depth:1,count:5,rows:[[-.14,0,vane.worn],[0,.085,vane.steelLit],[.08,.05,vane.steel]]},
      {kind:"lathe",flat:true,at:[0,.8,0],depth:1,count:6,rows:[[-.24,.05,vane.steelDeep],[-.19,.1,vane.steelLit],[.19,.1,vane.steel],[.24,.05,vane.steelDeep]]},
      {kind:"lathe",flat:true,at:[0,1.02,0],depth:.5,count:4,rows:[[0,.08,vane.steelLit],[.4,0,vane.worn]]},
      // Each bit sweeps up and down like a spread wing, notched at the lower corner.
      {kind:"plate",flat:true,pair:true,both:true,out:[0,0,1],rise:.065,bevel:.2,tint:vane.steel,edge:0xb9cadb,points:[[.05,.96,0],[.3,1.06,0],[.56,1.4,0],[.71,1.08,0],[.75,.8,0],[.68,.5,0],[.3,.66,0],[.05,.64,0]]},
      {kind:"plate",flat:true,pair:true,both:true,out:[0,0,1],rise:.045,bevel:.24,tint:vane.steelLit,edge:0xb9cadb,points:[[.22,.68,0],[.6,.56,0],[.5,.3,0],[.36,.1,0],[.3,.4,0]]},
      {kind:"plate",flat:true,pair:true,both:true,out:[0,0,1],rise:.08,bevel:.3,tint:vane.blueLit,edge:vane.blueDeep,points:[[.08,.92,0],[.3,.9,0],[.36,.8,0],[.3,.68,0],[.08,.66,0]]}
    ]
  },

  // ---- the masters, each on the body of one guardian and in clothes of its own.
  // سلطان الكثبان, the Dune Sultan: a crowned war helm under a crimson crest that runs like a ridge of sand, armour as broad as a gate, a great curved blade.
  m0:{
    foe:true,regal:true,headRatio:.78,glow:.012,wear:.28,metal:[.44,.32],fury:.17,flare:[0xffa030,1.2],bare:/_(Head|Hat|Cape)$/,
    dyes:{Body:0x2a1a12,Arm:0x2f1c12,Leg:0x21140d},
    gaze:[...glare(0xffc24a,0xfff3c8)],
    head:[
      visage({lit:dune.skinLit,mid:dune.skin,deep:dune.skinDeep,brow:dune.skinDeep,dark:dune.void}),
      // The guard over nose and mouth: dark ribbed bronze, drawn down to a point.
      {kind:"facets",flat:true,pair:true,list:[
        [dune.bronzeLit,[0,.3,1.06],[.16,.29,.98],[.13,-.36,.9],[0,-.5,.94]],[dune.bronzeDeep,[.16,.29,.98],[.4,.27,.82],[.34,-.24,.78],[.13,-.36,.9]],
        [dune.bronze,[.4,.27,.82],[.72,.4,.42],[.62,-.1,.44],[.34,-.24,.78]],
        [dune.goldLit,[0,.37,1.07],[.4,.33,.83],[.4,.26,.83],[0,.29,1.07]],[dune.gold,[.4,.33,.83],[.74,.46,.42],[.74,.39,.42],[.4,.26,.83]]]},
      // The helm: neck and cheeks open in front, a heavy brow, a ridged bowl.
      {kind:"shell",flat:true,n:12,lining:dune.void,edge:dune.goldLit,rows:[[-.34,.86,-.14,1.25,dune.gold],[-.27,.84,-.13,1.22,dune.bronzeDeep],[.1,.78,-.06,1.1,dune.bronze],[.5,.79,-.02,1.02,dune.bronzeDeep],[.84,.78,0,.95,dune.bronze]]},
      {kind:"plate",flat:true,pair:true,out:[.4,.35,1],rise:.08,bevel:.26,tint:dune.bronze,edge:dune.goldLit,points:[[0,.53,1.04],[0,.86,1.0],[.44,.98,.82],[.82,1.02,.36],[.78,.84,.44],[.4,.67,.88]]},
      {kind:"shell",flat:true,n:12,rows:[[.82,.8,0,0,dune.bronzeDeep],[1.02,.79,0,0,dune.redDeep],[1.22,.64,-.02,0,dune.bronzeDeep],[1.36,.36,-.04,0,dune.redDeep],[1.42,0,-.04,0,dune.gold]]},
      // The crown is forged onto it: a gold rim, and broad blades that open outward.
      {kind:"lathe",flat:true,at:[0,.98,0],depth:1.03,count:14,rows:[[-.06,.78,dune.goldDeep],[-.03,.88,dune.goldLit],[.05,.87,dune.gold],[.08,.78,dune.goldDeep]]},
      ...[[.62,.5,.2],[1.2,.62,.21],[1.8,.44,.18]].map(([a,h,w])=>{const s=Math.sin(a),c=Math.cos(a),p=(u,v,r)=>[r*s+u*c,1.0+v,r*1.03*c-u*s];return {kind:"plate",flat:true,pair:true,both:true,out:[s,-.3,c],rise:.05,bevel:.26,tint:dune.gold,edge:dune.goldLit,points:[p(-w*.7,0,.84),p(-w,h*.4,.96),p(w*.3,h,1.24),p(w,h*.4,.96),p(w*.7,0,.84)]}}),
      {kind:"plate",flat:true,out:[0,-.1,1],rise:.08,bevel:.24,tint:dune.gold,edge:dune.goldLit,points:[[-.22,.86,1.0],[-.32,1.2,1.0],[0,1.78,1.1],[.32,1.2,1.0],[.22,.86,1.0],[0,.66,1.06]]},
      {kind:"jewel",bare:true,at:[0,1.17,1.1],size:[.13,.22,.08],tint:dune.ruby},
      // The crest: three ridges of crimson blades, swept back as wind sweeps a dune, the outer two turned to show their faces.
      ...[[0,0,0,[.95,1.2,1.34,1.22,.95,.65],dune.redLit,dune.red],[.2,.5,.75,[.74,.98,1.08,.94,.7],dune.red,dune.redLit]].flatMap(([x,lean,turn,tall,tint,edge])=>tall.map((h,i)=>{
        const t=mix(.95,2.75,i/(tall.length-1)),d=t+.42,by=.88+.46*Math.sin(t),bz=.68*Math.cos(t)-.03,p=(r,u)=>[x+lean*r-u*Math.sin(turn),by+r*Math.sin(d)+u*Math.cos(d),bz+r*Math.cos(d)-u*Math.sin(d)*Math.cos(turn)];
        return {kind:"plate",flat:true,pair:!!x,both:true,out:[Math.cos(turn),0,Math.sin(turn)],rise:.08,bevel:.16,tint,edge,points:[p(-.06,.22),p(h*.5,.27),p(h,-.14),p(h*.6,-.2),p(-.06,-.22)]}})),
      // It falls down his back as one long tail, bound twice in gold.
      {kind:"tube",flat:true,sides:6,steps:7,radii:[.12,.2,.22,.2,.15,0],tint:dune.red,stripe:dune.redLit,points:[[0,1.0,-.72],[0,.6,-1.0],[0,.0,-1.12],[0,-.7,-1.22],[0,-1.3,-1.36]]},
      ...[[.52,-1.02],[-.34,-1.17]].map(([y,z])=>({kind:"lathe",flat:true,at:[0,y,z],depth:1,count:6,rows:[[-.09,.19,dune.goldDeep],[-.05,.27,dune.goldLit],[.05,.27,dune.gold],[.09,.19,dune.goldDeep]]}))
    ],
    chest:[
      // A sand-worn mantle, crimson inside, its hem torn by the road.
      {kind:"flap",flat:true,thick:.035,tint:dune.sandLit,other:dune.sand,edge:dune.gold,pipe:.02,cols:[[1.3,-.66,.0],[1.14,-1.0,-.36],[.84,-.78,-.52],[.56,-1.06,-.78],[.3,-.84,-.72],[.06,-1.08,-.94],[-.2,-.86,-.74],[-.46,-1.06,-.82],[-.78,-.76,-.56],[-1.1,-1.02,-.38],[-1.3,-.7,.0]].map(([x,y,z],i)=>{const a=(5-i)/5;return [[x,y,z],[.8*Math.sin(a*1.6),.3-.04*Math.abs(a),-.46*Math.cos(a*1.6)]]})},
      {kind:"flap",flat:true,thick:.01,pair:true,tint:dune.red,other:dune.redDeep,cols:[[[.5,-.86,-.6],[.42,.1,-.3]],[[.8,-.72,-.42],[.58,.12,-.22]],[[1.22,-.68,.0],[.74,.14,-.04]]]},
      // The mantle lies in a heavy roll around the neck.
      {kind:"tube",flat:true,sides:6,steps:12,radii:[.1,.16,.18,.16,.1],tint:dune.sand,stripe:dune.sandLit,points:[[-.56,.2,.26],[-.62,.3,-.14],[-.34,.36,-.46],[0,.38,-.54],[.34,.36,-.46],[.62,.3,-.14],[.56,.2,.26]]},
      // Lames over the body, a great breastplate with the crown on it.
      {kind:"lathe",flat:true,at:[0,0,0],depth:.92,count:12,rows:[[-.44,.45,dune.bronzeDeep],[-.33,.49,dune.bronze],[-.31,.47,dune.gold],[-.2,.51,dune.bronze],[-.18,.49,dune.gold],[.04,.52,dune.bronzeLit],[.2,.42,dune.bronze],[.3,.36,dune.gold]]},
      {kind:"plate",flat:true,pair:true,out:[.42,.12,1],rise:.12,bevel:.15,tint:dune.bronze,edge:dune.goldLit,points:[[.012,.2,.46],[.34,.24,.38],[.56,.06,.24],[.44,-.2,.34],[.012,-.3,.52]]},
      {kind:"plate",flat:true,out:[0,.1,1],rise:.05,bevel:.24,tint:dune.red,edge:dune.goldLit,points:[[-.2,.1,.58],[0,.16,.58],[.2,.1,.58],[.15,-.13,.6],[0,-.26,.6],[-.15,-.13,.6]]},
      {kind:"plate",flat:true,out:[0,.1,1],rise:.03,thick:.01,bevel:.3,tint:dune.goldLit,edge:dune.gold,points:[[-.1,-.1,.635],[-.13,.06,.63],[0,.1,.64],[.13,.06,.63],[.1,-.1,.635]]},
      {kind:"jewel",bare:true,at:[0,-.02,.67],size:[.045,.07,.03],tint:dune.ruby},
      // Shoulders in three broad steps, each lipped in gold, the top one turned up like the lee of a dune.
      ...[[.76,-.16,.46,dune.bronzeDeep],[.8,.05,.54,dune.bronze]].map(([x,y,r,tint])=>({kind:"lathe",flat:true,pair:true,at:[x,y,0],depth:1.12,count:8,rows:[[-.12,r*.78,dune.goldDeep],[-.11,r,dune.goldLit],[-.05,r*.97,tint],[.08,r*.8,dune.bronzeLit]]})),
      {kind:"lathe",flat:true,pair:true,at:[.78,.27,0],depth:1.12,count:9,rows:[[-.1,.5,dune.goldDeep],[-.09,.62,dune.goldLit],[-.02,.6,dune.gold],[0,.56,dune.redDeep],[.06,.54,dune.redLit],[.08,.5,dune.goldLit],[.1,.47,dune.bronzeDeep],[.19,.33,dune.bronzeDeep],[.26,.15,dune.gold],[.29,0,dune.goldLit]]},
      ...[[.5,-.27,.17],[.78,0,.21],[.5,.27,.17]].map(([h,z,w])=>({kind:"plate",flat:true,pair:true,both:true,out:[-1,.4,0],rise:.06,bevel:.24,tint:dune.gold,edge:dune.goldLit,points:[[1.2,.16,z*1.1+w*.8],[1.4,.32,z*1.25+w],[1.42+h*.22,.28+h,z*1.4],[1.4,.32,z*1.25-w],[1.2,.16,z*1.1-w*.8]]})),
      // War skirt: short plates over a torn sand cloth, so the legs show.
      drape({n:12,open:.5,top:[-.4,.44],low:[-.78,.62],rag:.14,tint:dune.sandDeep,other:dune.sand}),
      ...[[.62,.36],[1.2,.4],[1.8,.36]].map(([a,h])=>{const s=Math.sin(a),c=Math.cos(a),p=(u,y,r)=>[r*s+u*c,y,r*.94*c-u*s];return {kind:"plate",flat:true,pair:true,out:[s,.15,c],rise:.07,bevel:.18,tint:dune.bronze,edge:dune.goldLit,points:[p(-.17,-.42,.5),p(.17,-.42,.5),p(.21,-.62,.6),p(0,-.46-h,.68),p(-.21,-.62,.6)]}}),
      {kind:"flap",flat:true,thick:.025,tint:dune.red,other:dune.redDeep,edge:dune.goldLit,pipe:.022,cols:[[[-.17,-.76,.57],[-.14,-.44,.47]],[[0,-.92,.61],[0,-.44,.5]],[[.17,-.76,.57],[.14,-.44,.47]]]},
      {kind:"lathe",flat:true,at:[0,-.42,.005],depth:.93,count:12,rows:[[-.09,.45,dune.goldDeep],[-.07,.54,dune.goldLit],[-.03,.52,dune.redDeep],[.05,.52,dune.redDeep],[.08,.5,dune.gold]]},
      {kind:"plate",flat:true,out:[0,0,1],rise:.08,bevel:.28,tint:dune.gold,edge:dune.goldLit,points:[[-.19,-.36,.52],[0,-.3,.54],[.19,-.36,.52],[.14,-.52,.54],[0,-.6,.55],[-.14,-.52,.54]]},
      {kind:"jewel",bare:true,at:[0,-.44,.64],size:[.06,.08,.035],tint:dune.ruby}
    ],
    limbs:wearing(casing({upper:[dune.bronze,dune.bronzeDeep],arm:[dune.bronze,dune.bronzeLit],cuff:dune.goldLit,hand:[dune.bronzeDeep,dune.bronze],thigh:[dune.redDeep,dune.red],shin:[dune.bronze,dune.bronzeLit],boot:[dune.bronzeDeep,dune.gold]},1.14),{
      lowerarm:[{kind:"plate",out:[0,.8,.5],rise:.06,bevel:.26,tint:dune.red,edge:dune.goldLit,points:[[-.04,.13,.03],[.08,.17,-.12],[.25,.2,.02],[.08,.16,.15]]}],
      lowerleg:[{kind:"plate",out:[0,.15,1],rise:.07,bevel:.26,tint:dune.gold,edge:dune.goldLit,points:[[-.11,.07,.15],[0,.2,.15],[.11,.07,.15],[.09,-.08,.17],[0,-.18,.18],[-.09,-.08,.17]]}]
    }),
    weapon:[
      {kind:"tube",flat:true,sides:6,steps:8,radii:[.05,.045,.055],tint:dune.redDeep,stripe:dune.goldDeep,points:[[0,-.42,0],[0,-.1,0],[0,.2,0]]},
      {kind:"plate",flat:true,both:true,out:[0,0,1],rise:.06,bevel:.3,tint:dune.gold,edge:dune.goldLit,points:[[-.08,-.4,0],[.08,-.4,0],[.12,-.52,0],[0,-.64,0],[-.12,-.52,0]]},
      // The guard: a crown laid on its side.
      ...[1.3,2.0].map((a,i)=>quill({at:[.05*Math.sin(a),.24,0],a,len:i?.32:.46,w:.09,wide:.3,pair:true,rise:.06,tint:dune.gold,edge:dune.goldLit})),
      // One great curved blade, widest beyond the middle, dark inside a bright ground edge.
      blade([[.24,-.12,0,.12,.07],[.56,-.13,.02,.2,.065],[.95,-.13,.06,.34,.06],[1.35,-.16,.08,.46,.052],[1.68,-.26,.02,.46,.044],[1.98,-.46,-.14,.26,.032],[2.26,-.86,-.84,-.8,.003]],{tint:dune.steelLit,other:dune.steel,edge:dune.ground,ground:.24}),
      ...[1,-1].map(d=>({kind:"plate",flat:true,out:[0,0,d],rise:.02,bevel:.3,tint:dune.red,edge:dune.goldLit,points:[[-.04,.34,d*.07],[.07,.34,d*.07],[.16,.95,d*.062],[.2,1.45,d*.054],[.02,1.72,d*.048],[.0,1.3,d*.056],[-.02,.8,d*.064]]})),
      // Teeth along its back.
      ...[[.7,-.12],[1.0,-.12],[1.32,-.15]].map(([y,x])=>({kind:"plate",flat:true,both:true,out:[0,0,1],rise:.04,bevel:.3,tint:dune.gold,edge:dune.goldLit,points:[[x+.03,y-.12,0],[x-.17,y+.12,0],[x+.03,y+.1,0]]})),
      ...[1,-1].map(d=>({kind:"jewel",bare:true,at:[0,.25,d*.09],size:[.07,.09,.04],tint:dune.ruby}))
    ]
  },

  // سيد الصدى, the Echo Lord: a smooth mask with an open mouth inside rings of sound, a crown of tuned prongs, wings that repeat, a forked blade.
  m1:{
    foe:true,regal:true,headRatio:.8,glow:.016,wear:.22,metal:[.46,.28],fury:.17,flare:[0xb06aff,1.25],bare:/_(Head|Jaw|Eyes|Cloak)$/,
    dyes:{Body:0x22143a,Arm:0x2a1c48,Leg:0x1a1030},
    gaze:[...glare(0xd09cff,0xffffff),
      // The sound itself: one thin bright ring between two dark ones.
      hoop({at:[0,.42,-.5],r:1.2,w:.035,steps:20,tint:peal.lilac,stripe:peal.pale})],
    head:[
      // A mask without age: broad smooth planes, no nose, and a round mouth that never closes.
      {kind:"lathe",flat:true,at:[0,0,-.02],depth:1.04,count:12,rows:[[-.3,.3,peal.skinDeep],[-.12,.56,peal.skin],[.2,.72,peal.skin],[.5,.78,peal.skinLit],[.8,.72,peal.skin],[1.02,.5,peal.skinDeep],[1.12,0,peal.skinDeep]]},
      visage({lit:peal.skinLit,mid:peal.skin,deep:peal.skinDeep,brow:peal.skin,dark:peal.void}),
      ...[[.21,.25,peal.lilac,0],[.155,.19,peal.violet,.025],[.115,.15,peal.void,.05]].map(([w,h,t,z])=>({kind:"plate",flat:true,out:[0,-.1,1],rise:.03,thick:.03,bevel:.3,tint:t,edge:t,points:Array.from({length:8},(_,i)=>{const a=i*tau/8;return [w*Math.sin(a),-.02+h*Math.cos(a),.93+z-.12*Math.abs(Math.sin(a))]})})),
      // Lines of the same curve run down both cheeks.
      {kind:"facets",flat:true,pair:true,list:[[peal.lilac,[.42,.3,.76],[.47,.31,.72],[.4,-.12,.67],[.36,-.12,.7]],[peal.lilac,[.56,.34,.62],[.6,.35,.57],[.52,-.08,.52],[.48,-.08,.57]]]},
      // Dark rings behind the head.
      hoop({at:[0,.42,-.52],r:.98,w:.085,steps:16,tint:peal.violet,stripe:peal.violetLit}),
      hoop({at:[0,.42,-.48],r:1.44,w:.085,steps:20,tint:peal.clothLit,stripe:peal.violet}),
      // The crown: prongs in pairs, tallest in front, tuned lower towards the back.
      {kind:"lathe",flat:true,at:[0,.88,0],depth:1.03,count:14,rows:[[-.1,.76,peal.iron],[-.08,.84,peal.lilac],[-.03,.83,peal.ironLit],[.06,.84,peal.lilac],[.1,.76,peal.iron]]},
      ...[[.13,.95],[.52,.72],[.98,.52],[1.5,.38]].map(([a,h],i)=>{const s=Math.sin(a),c=Math.cos(a);return {kind:"tube",flat:true,pair:true,sides:4,steps:3,flat:.6,radii:[.075,.07,.06,.02],tint:i%2?peal.violet:peal.violetLit,stripe:peal.ironLit,points:[[.8*s,.94,.82*c],[.86*s,.96+h*.5,.88*c],[.84*s,.96+h,.86*c]]}}),
      {kind:"jewel",bare:true,at:[0,.98,.9],size:[.075,.16,.06],tint:peal.pale}
    ],
    chest:[
      // Two wings on each side and the long needles between them, the second a fainter copy of the first.
      ...[[.62,1.62,.21,-.5,peal.violet,peal.lilac],[1.02,1.4,.2,-.56,peal.clothLit,peal.violetLit],[1.42,1.1,.18,-.62,peal.cloth,peal.violet]].map(([a,len,w,z,tint,edge])=>quill({at:[.3,.12,z],a,len,w,wide:.62,hook:-.14,sweep:.06,pair:true,rise:.05,bevel:.3,tint,edge})),
      ...[[.82,1.72],[1.22,1.46]].map(([a,len])=>quill({at:[.3,.12,-.5],a,len,w:.05,wide:.2,sweep:.04,pair:true,rise:.04,tint:peal.lilac,edge:peal.pale})),
      // Three capes, one over the other, each a repeat of the last.
      ...[[-1.02,.86,-.12,peal.deep,peal.cloth],[-.74,.8,-.07,peal.cloth,peal.clothLit],[-.44,.74,-.02,peal.clothLit,peal.violet]].map(([y,r,dz,tint,other])=>drape({n:12,open:.95,top:[.2,.44],low:[y,r],rag:.05,dz,tint,other})),
      // Armour in ripples from the throat to the belt.
      {kind:"lathe",flat:true,at:[0,0,0],depth:.92,count:12,rows:[[-.44,.42,peal.iron],[-.36,.45,peal.lilac],[-.33,.41,peal.deep],[-.24,.45,peal.clothLit],[-.22,.47,peal.violetLit],[-.19,.43,peal.deep],[-.1,.47,peal.clothLit],[-.08,.49,peal.violetLit],[-.05,.45,peal.deep],[.06,.48,peal.clothLit],[.08,.49,peal.violetLit],[.12,.44,peal.deep],[.22,.36,peal.iron]]},
      // The sounding disc on his chest.
      ...[[.2,peal.iron,peal.violetLit,0],[.12,peal.violet,peal.lilac,.04]].map(([r,tint,edge,z])=>({kind:"plate",flat:true,out:[0,.1,1],rise:.04,bevel:.24,tint,edge,points:Array.from({length:8},(_,i)=>{const a=i*tau/8;return [r*Math.sin(a),-.2+r*Math.cos(a),.49+z]})})),
      // A collar that stands open like the mouth of a horn.
      {kind:"shell",flat:true,n:12,lining:peal.violet,edge:peal.lilac,rows:[[.1,.5,-.04,.75,peal.iron],[.32,.62,-.1,.85,peal.ironLit],[.58,.84,-.16,1.0,peal.iron]]},
      // Shoulders of stacked rounds.
      ...[[0,.4,.0],[.13,.33,.0],[.25,.24,.0]].map(([y,r],i)=>({kind:"lathe",flat:true,pair:true,at:[.6,y,0],depth:1.1,count:8,rows:[[-.1,r*.8,peal.deep],[-.08,r,peal.lilac],[-.04,r*.98,i%2?peal.violet:peal.clothLit],[.05,r*.62,i%2?peal.violetLit:peal.violet],...(i===2?[[.09,0,peal.lilac]]:[])]})),
      drape({n:12,open:.3,top:[-.4,.42],low:[-.96,.6],rag:.04,tint:peal.cloth,other:peal.deep}),
      {kind:"flap",flat:true,thick:.025,tint:peal.violet,other:peal.clothLit,edge:peal.lilac,pipe:.018,cols:[[[-.15,-.84,.56],[-.12,-.42,.44]],[[0,-.95,.59],[0,-.42,.46]],[[.15,-.84,.56],[.12,-.42,.44]]]},
      {kind:"lathe",flat:true,at:[0,-.42,0],depth:.92,count:12,rows:[[-.06,.42,peal.iron],[-.04,.48,peal.lilac],[.03,.47,peal.iron],[.06,.42,peal.iron]]}
    ],
    limbs:wearing(casing({upper:[peal.clothLit,peal.deep],arm:[peal.iron,peal.violet],cuff:peal.lilac,hand:[peal.iron,peal.ironLit],thigh:[peal.deep,peal.cloth],shin:[peal.iron,peal.clothLit],boot:[peal.iron,peal.violet]}),{
      lowerarm:[.03,.11].map(x=>({kind:"tube",sides:7,steps:1,radii:[.17,.18],tint:peal.violetLit,points:[[x,0,0],[x+.03,0,0]]}))
    }),
    weapon:[
      {kind:"tube",flat:true,sides:6,steps:6,radii:[.05,.045,.055],tint:peal.deep,stripe:peal.clothLit,points:[[0,-.34,0],[0,-.1,0],[0,.18,0]]},
      {kind:"jewel",flat:true,at:[0,-.38,0],size:[.07,.11,.07],tint:peal.lilac},
      {kind:"tube",flat:true,pair:true,sides:5,steps:4,flat:.7,out:[0,0,1],radii:[.09,.09,.08],tint:peal.iron,stripe:peal.ironLit,points:[[0,.2,0],[.13,.24,0],[.2,.38,0]]},
      // Two prongs of one fork, both with an edge.
      ...[-1,1].map(d=>blade([[.32,.1,.15,.24,.045],[.7,.09,.15,.27,.042],[1.2,.09,.15,.29,.036],[1.5,.09,.14,.26,.026],[1.82,.1,.105,.11,.003]].map(r=>[r[0],...(d<0?[-r[3],-r[2],-r[1]]:[r[1],r[2],r[3]]),r[4]]),{tint:peal.violet,other:peal.clothLit,edge:peal.lilac,ground:.24})),
      // The note that hangs between them.
      ...[.56,.86,1.16].map((y,i)=>({kind:"jewel",bare:true,at:[0,y,0],size:[.055,.1-.015*i,.04],tint:i%2?peal.lilac:peal.pale}))
    ]
  },

  // حارس الشظية, the Shard Warden: a peaked closed helm, a tall shield on each shoulder, one great emerald in his breast, a glaive with a blade at either end.
  m2:{
    foe:true,regal:true,headRatio:.74,glow:.014,wear:.26,metal:[.38,.36],fury:.17,flare:[0x35f59a,1.25],tone:"#35e893",bare:/_(Skull|Jaw|Eyes|Hat)$/,
    dyes:{Body:0x121b19,Arm:0x16211e,Leg:0x0f1715},
    gaze:[...glare(0xa8ffd2,0xffffff)],
    // The shard he guards. It burns with the eyes.
    core:[{kind:"jewel",at:[0,-.07,.6],size:[.15,.31,.13],tint:verd.green},{kind:"jewel",at:[0,-.02,.69],size:[.06,.15,.06],tint:verd.glow}],
    head:[
      // The helm: a face of dark planes that meet in a keel, void behind the slits.
      {kind:"facets",flat:true,pair:true,list:[
        [verd.void,[0,.64,.7],[.66,.72,.4],[.64,.28,.4],[0,.24,.72]],
        [verd.ironLit,[0,.44,1.0],[.66,.73,.56],[.76,.92,.4],[0,.74,.98]],
        [verd.iron,[0,.74,.98],[.76,.92,.4],[.5,1.3,.26],[0,1.62,.34]],
        [verd.ironDeep,[.76,.92,.4],[.8,.86,-.2],[.5,1.3,.26]],
        [verd.iron,[.5,1.3,.26],[.8,.86,-.2],[.4,1.1,-.6],[0,1.62,.34]],
        [verd.ironLit,[.4,1.1,-.6],[0,1.24,-.62],[0,1.62,.34]],
        [verd.ironDeep,[0,.44,1.0],[.66,.73,.56],[.62,.68,.42],[0,.46,.76]],
        [verd.ironLit,[.05,.32,.98],[.58,.37,.64],[.46,-.06,.66],[.05,-.2,.98]],
        [verd.iron,[.58,.37,.64],[.78,.56,.3],[.7,-.04,.28],[.46,-.06,.66]],
        [verd.iron,[.05,-.2,.98],[.46,-.06,.66],[.3,-.34,.6],[0,-.56,.84]],
        [verd.ironDeep,[.46,-.06,.66],[.7,-.04,.28],[.44,-.34,.3],[.3,-.34,.6]],
        [verd.trimLit,[.05,.33,.985],[.59,.385,.65],[.59,.33,.65],[.05,.27,.985]]]},
      {kind:"shell",flat:true,n:12,lining:verd.void,edge:verd.trim,rows:[[-.38,.8,-.14,1.3,verd.trim],[-.31,.78,-.13,1.3,verd.ironDeep],[.1,.78,-.06,1.2,verd.iron],[.55,.82,-.03,1.12,verd.ironLit],[.92,.8,-.04,1.12,verd.iron],[1.16,.56,-.12,1.25,verd.ironDeep]]},
      // The keel from chin to brow, and the emerald above it.
      {kind:"plate",flat:true,out:[0,0,1],rise:.09,bevel:.34,tint:verd.trim,edge:verd.trimLit,points:[[0,.8,1.02],[.08,.5,1.04],[.1,.2,1.04],[0,-.54,.92],[-.1,.2,1.04],[-.08,.5,1.04]]},
      {kind:"plate",flat:true,pair:true,out:[.45,.5,1],rise:.05,bevel:.3,tint:verd.trim,edge:verd.trimLit,points:[[0,.7,1.03],[.0,.84,1.0],[.5,1.0,.66],[.84,1.08,.26],[.8,.94,.4],[.46,.86,.76]]},
      {kind:"plate",flat:true,out:[0,.35,1],rise:.05,bevel:.24,tint:verd.trimDeep,edge:verd.trimLit,points:[[0,.8,1.02],[.24,1.2,.76],[0,2.02,.44],[-.24,1.2,.76]]},
      {kind:"plate",flat:true,bare:true,out:[0,.35,1],rise:.1,bevel:.45,tint:verd.greenLit,edge:verd.green,points:[[0,.93,1.0],[.15,1.22,.8],[0,1.8,.56],[-.15,1.22,.8]]},
      // A ridge over the crown to the nape.
      {kind:"tube",flat:true,sides:4,steps:5,radii:[.05,.06,.06,.04],tint:verd.trim,stripe:verd.trimLit,points:[[0,1.62,.32],[0,1.42,-.3],[0,1.14,-.7],[0,.5,-.92],[0,-.2,-.96]]},
      // Two fins on each side, laid back.
      ...[[[.8,.62,.24],[.9,1.02,.06],[1.12,1.72,-.5],[.92,.98,-.36],[.8,.6,-.16]],[[.78,.3,.2],[.9,.56,-.02],[1.12,.98,-.62],[.9,.42,-.4],[.78,.12,-.1]]].map((points,i)=>({kind:"plate",flat:true,pair:true,both:true,out:[1,.1,.25],rise:.05,bevel:.24,tint:i?verd.iron:verd.ironLit,edge:verd.trimLit,points}))
    ],
    chest:[
      // A cloak parted in two long tails.
      {kind:"flap",flat:true,pair:true,thick:.03,tint:verd.cloth,other:verd.clothLit,edge:verd.trim,pipe:.02,cols:[[[.08,-.62,-.62],[.02,.26,-.42]],[[.3,-.98,-.84],[.2,.26,-.4]],[[.56,-1.06,-.72],[.38,.25,-.34]],[[.84,-.9,-.42],[.54,.22,-.2]]]},
      // Plate over the body, narrow at the waist.
      {kind:"lathe",flat:true,at:[0,0,0],depth:.92,count:12,rows:[[-.46,.42,verd.ironDeep],[-.34,.41,verd.iron],[-.32,.43,verd.trim],[-.29,.41,verd.ironDeep],[-.14,.47,verd.iron],[.06,.53,verd.ironLit],[.2,.44,verd.iron],[.32,.38,verd.trim]]},
      {kind:"plate",flat:true,pair:true,out:[.5,.15,1],rise:.1,bevel:.16,tint:verd.ironLit,edge:verd.trimLit,points:[[.16,.24,.42],[.42,.24,.32],[.58,.04,.22],[.4,-.24,.34],[.2,-.14,.46]]},
      {kind:"plate",flat:true,pair:true,out:[.55,.05,1],rise:.08,bevel:.2,tint:verd.iron,edge:verd.trim,points:[[.22,-.18,.46],[.42,-.12,.36],[.54,-.3,.28],[.5,-.48,.32],[.26,-.48,.48]]},
      // On his back a smaller emerald in the same setting, between the tails.
      {kind:"plate",flat:true,out:[0,.1,-1],rise:.06,bevel:.18,tint:verd.ironLit,edge:verd.trimLit,points:[[0,.4,-.58],[.3,.12,-.56],[.2,-.4,-.62],[0,-.96,-.74],[-.2,-.4,-.62],[-.3,.12,-.56]]},
      {kind:"plate",flat:true,bare:true,out:[0,.1,-1],rise:.09,bevel:.45,tint:verd.greenLit,edge:verd.green,points:[[0,.26,-.64],[.14,.04,-.63],[0,-.56,-.72],[-.14,.04,-.63]]},
      // The setting of the shard: a dark lozenge, and four claws.
      {kind:"plate",flat:true,out:[0,.05,1],rise:.04,bevel:.2,tint:verd.void,edge:verd.trimLit,points:[[0,.33,.5],[.24,.06,.53],[.2,-.2,.53],[0,-.48,.54],[-.2,-.2,.53],[-.24,.06,.53]]},
      ...[[.27,.14,.1,.1],[.24,-.3,.08,-.2]].map(([x,y,u,v])=>({kind:"tube",flat:true,pair:true,sides:4,steps:3,radii:[.05,.045,0],tint:verd.trim,stripe:verd.trimLit,points:[[x,y,.5],[(x+u)/2+.04,(y+v)/2,.68],[u,v,.7]]})),
      // The high collar, open in front.
      {kind:"shell",flat:true,n:10,lining:verd.greenDeep,edge:verd.trimLit,rows:[[.12,.46,-.03,.8,verd.iron],[.34,.58,-.08,.95,verd.ironLit],[.6,.74,-.14,1.3,verd.iron]]},
      // Close shoulder caps, and a tall shield standing on each.
      {kind:"lathe",flat:true,pair:true,at:[.58,.06,0],depth:1.1,count:8,rows:[[-.18,.26,verd.ironDeep],[-.16,.34,verd.trimLit],[-.11,.33,verd.iron],[.08,.28,verd.ironLit],[.17,0,verd.iron]]},
      ...[[1,0,.07,verd.iron,verd.trimLit,false],[.7,.05,.06,verd.ironLit,verd.trimDeep,false]].map(([k,off,rise,tint,edge])=>({kind:"plate",flat:true,pair:true,both:!off,out:[.8,.1,.6],rise,bevel:.13,tint,edge,points:[[0,1.02],[.3,.62],[.38,.12],[.24,-.4],[0,-.82],[-.24,-.4],[-.38,.12],[-.3,.62]].map(([u,v])=>[.92+u*k*.6+v*k*.16+off*.8,.24+v*k,.14-u*k*.8+off*.6])})),
      {kind:"plate",flat:true,bare:true,pair:true,out:[.8,.1,.6],rise:.08,bevel:.45,tint:verd.greenLit,edge:verd.green,points:[[0,.5],[.12,.08],[0,-.4],[-.12,.08]].map(([u,v])=>[.92+u*.6+v*.16+.1*.8,.24+v,.14-u*.8+.1*.6])},
      // Long narrow plates below the belt, a pointed one between them.
      drape({n:10,open:.4,top:[-.42,.4],low:[-.86,.54],rag:.05,tint:verd.cloth,other:verd.ironDeep}),
      ...[[.55,.5],[1.05,.44],[1.6,.4]].map(([a,h],i)=>{const s=Math.sin(a),c=Math.cos(a),p=(u,y,r)=>[r*s+u*c,y,r*.94*c-u*s];return {kind:"plate",flat:true,pair:true,out:[s,.15,c],rise:.06,bevel:.18,tint:i%2?verd.ironLit:verd.iron,edge:verd.trim,points:[p(-.14,-.42,.46),p(.14,-.42,.46),p(.18,-.64,.56),p(0,-.46-h,.66),p(-.18,-.64,.56)]}}),
      {kind:"plate",flat:true,out:[0,.1,1],rise:.06,bevel:.2,tint:verd.iron,edge:verd.trimLit,points:[[-.15,-.44,.47],[.15,-.44,.47],[.17,-.72,.56],[0,-1.0,.64],[-.17,-.72,.56]]},
      {kind:"plate",flat:true,bare:true,out:[0,.1,1],rise:.04,bevel:.4,tint:verd.greenLit,edge:verd.green,points:[[0,-.54,.56],[.06,-.7,.6],[0,-.9,.65],[-.06,-.7,.6]]},
      {kind:"lathe",flat:true,at:[0,-.43,0],depth:.93,count:12,rows:[[-.06,.42,verd.trimDeep],[-.04,.49,verd.trimLit],[.03,.48,verd.ironDeep],[.06,.42,verd.trim]]}
    ],
    limbs:wearing(casing({upper:[verd.iron,verd.ironDeep],arm:[verd.iron,verd.ironLit],cuff:verd.trimLit,hand:[verd.ironDeep,verd.iron],thigh:[verd.ironDeep,verd.iron],shin:[verd.iron,verd.ironLit],boot:[verd.ironDeep,verd.trim]}),{
      lowerarm:[{kind:"plate",out:[0,.8,.5],rise:.05,bevel:.28,tint:verd.ironLit,edge:verd.trimLit,points:[[-.14,.2,.02],[.06,.14,-.09],[.22,.15,.02],[.06,.13,.13]]}],
      lowerleg:[{kind:"plate",out:[0,.15,1],rise:.07,bevel:.28,tint:verd.ironLit,edge:verd.trimLit,points:[[-.09,.06,.14],[0,.24,.14],[.09,.06,.14],[0,-.18,.17]]}]
    }),
    weapon:[
      {kind:"tube",flat:true,sides:6,steps:8,radii:[.045,.045],tint:verd.ironDeep,stripe:verd.trimDeep,points:[[0,-.62,0],[0,0,0],[0,.72,0]]},
      // Dark sockets, and in each a blade ground from one emerald. The far one is longer.
      ...[[1,.72,1],[-1,-.62,.66]].flatMap(([d,y,k])=>[
        {kind:"lathe",flat:true,at:[0,y,0],depth:.8,count:6,rows:[[-.1,.05,verd.trimDeep],[-.05,.12,verd.trimLit],[.05,.12,verd.trim],[.1,.05,verd.trimDeep]]},
        quill({at:[0,y,0],a:d>0?1.0:Math.PI-1.0,len:.42*k,w:.08,wide:.35,hook:-.1*d,pair:true,rise:.05,tint:verd.ironLit,edge:verd.trimLit}),
        blade([[.04,-.09,0,.09,.05],[.2,-.25,0,.25,.055],[.34,-.13,0,.13,.055],[.62,-.17,0,.17,.05],[1.0,-.13,0,.13,.04],[1.56,-.004,0,.004,.003]].map(([h,l,m,r,t])=>[y+d*h*k,l*k,m,r*k,t]),{tint:verd.greenLit,other:verd.green,edge:verd.glow,ground:.26})])
    ]
  },

  // ملك الكسوف, the Eclipse King: a black disc rimmed with fire behind a black face, a broad gold crown, a cloak lined with embers, a night greatsword.
  m3:{
    foe:true,regal:true,headRatio:.76,glow:.012,wear:.3,metal:[.4,.34],fury:.17,flare:[0xff4a1c,1.25],bare:/_(Head|Helmet|Cape)$/,
    dyes:{Body:0x18111b,Arm:0x1c141e,Leg:0x120c14},
    gaze:[...glare(0xff6a3a,0xffd9a0),
      // The burning edge.
      hoop({at:[0,.52,-.5],r:1.27,w:.05,steps:24,tint:umbra.ember,stripe:umbra.emberLit}),
      {kind:"jewel",at:[0,1.3,.97],size:[.1,.17,.07],tint:umbra.ember}],
    head:[
      // The covered sun.
      {kind:"plate",flat:true,both:true,out:[0,0,1],rise:.05,bevel:.16,tint:0x0a070c,edge:0x160c12,points:Array.from({length:18},(_,i)=>{const a=i*tau/18;return [1.24*Math.sin(a),.52+1.24*Math.cos(a),-.52]})},
      ...[-4,-3,-2,-1,0,1,2,3,4].map(i=>{const a=i*.5,long=!(i%2);return quill({at:[1.24*Math.sin(a),.52+1.24*Math.cos(a),-.54],a,len:i===0?.86:long?.58:.36,w:long?.15:.12,wide:.1,rise:.06,bevel:.34,tint:long?umbra.gold:umbra.emberDeep,edge:long?umbra.goldLit:umbra.ember})}),
      // A face like cooled coal, the mouth one hard burning line.
      visage({lit:umbra.skinLit,mid:umbra.skin,deep:umbra.skinDeep,brow:umbra.skinDeep,dark:umbra.void}),
      {kind:"plate",flat:true,pair:true,out:[.35,.5,1],rise:.06,bevel:.3,tint:umbra.black,edge:umbra.ironLit,points:[[.03,.5,.96],[.05,.62,.95],[.42,.8,.8],[.74,.94,.46],[.38,.65,.84]]},
      {kind:"facets",flat:true,pair:true,list:[[umbra.ember,[0,.055,.88],[.2,.02,.81],[.36,-.09,.69],[.2,-.02,.81],[0,.015,.87]],
        [umbra.ember,[.44,.3,.72],[.47,.31,.7],[.4,.1,.68],[.42,-.02,.62],[.38,.1,.69]]]},
      // Black cheek irons and a pointed chin guard, open in front.
      {kind:"plate",flat:true,pair:true,out:[1,-.1,.7],rise:.05,bevel:.25,tint:umbra.iron,edge:umbra.ironLit,points:[[.6,.72,.52],[.78,.76,.2],[.76,.0,.16],[.46,-.42,.5],[.52,.02,.62]]},
      {kind:"plate",flat:true,out:[0,-.1,1],rise:.06,bevel:.3,tint:umbra.iron,edge:umbra.gold,points:[[-.28,-.16,.76],[0,-.1,.86],[.28,-.16,.76],[0,-.6,.78]]},
      {kind:"shell",flat:true,n:12,lining:umbra.void,edge:umbra.gold,rows:[[-.42,.78,-.12,1.3,umbra.cloth],[0,.76,-.08,1.25,umbra.iron],[.5,.78,-.04,1.15,umbra.black],[.9,.76,-.02,1.0,umbra.iron]]},
      {kind:"lathe",flat:true,at:[0,.94,-.02],depth:1.03,count:10,rows:[[0,.74,umbra.iron],[.22,.6,umbra.cloth],[.36,.3,umbra.clothLit],[.4,0,umbra.cloth]]},
      // The crown: one broad band and five great points, as wide as they are tall.
      {kind:"lathe",flat:true,at:[0,.92,0],depth:1.03,count:15,rows:[[-.12,.76,umbra.goldDeep],[-.09,.86,umbra.goldLit],[-.04,.84,umbra.gold],[.1,.86,umbra.goldDeep],[.15,.88,umbra.goldLit],[.17,.8,umbra.goldDeep]]},
      ...palisade({n:5,y:1.02,r:.86,lean:.16,w:.42,tall:i=>i?.62:.92,tints:()=>[umbra.gold,umbra.goldLit]}),
      ...palisade({n:10,y:1.0,r:.84,lean:.06,w:.13,tall:i=>i%2?.4:.2,tints:()=>[umbra.goldDeep,umbra.gold]}).filter((_,i)=>i%2),
      {kind:"plate",flat:true,out:[0,0,1],rise:.05,bevel:.3,tint:umbra.black,edge:umbra.goldLit,points:[[-.18,1.28,.94],[0,1.58,.94],[.18,1.28,.94],[0,1.0,.9]]}
    ],
    chest:[
      // A cloak wide as wings, black outside, embers inside.
      {kind:"flap",flat:true,thick:.03,tint:umbra.cloth,other:umbra.black,edge:umbra.ember,pipe:.022,cols:[[1.16,-.8,.0],[1.0,-1.04,-.4],[.7,-.94,-.54],[.46,-1.06,-.82],[.2,-.98,-.7],[0,-1.06,-.92],[-.2,-.98,-.7],[-.46,-1.06,-.82],[-.7,-.94,-.54],[-1.0,-1.04,-.4],[-1.16,-.8,.0]].map(([x,y,z],i)=>{const a=(5-i)/5;return [[x,y,z],[.68*Math.sin(a*1.7),.27-.04*Math.abs(a),-.44*Math.cos(a*1.7)]]})},
      {kind:"flap",flat:true,thick:.01,pair:true,tint:umbra.lining,other:umbra.emberDeep,cols:[[[.5,-.86,-.44],[.42,.1,-.28]],[[.78,-.94,-.36],[.52,.12,-.2]],[[1.1,-.78,.03],[.6,.14,-.02]]]},
      // The collar: tall black blades that open around the head.
      ...[[1.3,.6],[1.75,.72],[2.25,.68]].map(([a,h])=>{const s=Math.sin(a),c=Math.cos(a),p=(u,y,r)=>[r*s+u*c,y,r*.95*c-u*s];return {kind:"plate",flat:true,pair:true,both:true,out:[s,-.4,c],rise:.04,bevel:.2,tint:umbra.iron,edge:umbra.goldLit,points:[p(-.17,.14,.46),p(-.2,.14+h*.6,.66),p(0,.14+h,.84),p(.2,.14+h*.6,.66),p(.17,.14,.46)]}}),
      // Black plate, split by glowing seams.
      {kind:"lathe",flat:true,at:[0,0,0],depth:.92,count:12,rows:[[-.44,.44,umbra.black],[-.3,.47,umbra.iron],[-.28,.44,umbra.ember],[-.26,.47,umbra.black],[-.05,.49,umbra.iron],[.14,.46,umbra.ironLit],[.26,.36,umbra.iron]]},
      {kind:"plate",flat:true,pair:true,out:[.42,.12,1],rise:.1,bevel:.16,tint:umbra.iron,edge:umbra.goldLit,points:[[.03,.2,.43],[.32,.22,.36],[.5,.04,.24],[.4,-.2,.33],[.03,-.24,.48]]},
      {kind:"plate",flat:true,out:[0,.1,1],rise:.05,bevel:.24,tint:umbra.black,edge:umbra.goldLit,points:Array.from({length:10},(_,i)=>{const a=i*tau/10;return [.17*Math.sin(a),.03+.17*Math.cos(a),.545]})},
      hoop({at:[0,.03,.64],r:.12,w:.022,steps:10,bare:true,tint:umbra.ember,stripe:umbra.emberLit}),
      // Shoulders: a black dome over a gold lip, and three horns of night edged with fire.
      {kind:"lathe",flat:true,pair:true,at:[.6,.0,0],depth:1.12,count:8,rows:[[-.16,.3,umbra.black],[-.14,.4,umbra.goldLit],[-.09,.39,umbra.goldDeep],[-.06,.36,umbra.iron],[.06,.34,umbra.ironLit]]},
      {kind:"lathe",flat:true,pair:true,at:[.58,.18,0],depth:1.14,count:8,rows:[[-.08,.36,umbra.ember],[-.05,.41,umbra.gold],[0,.38,umbra.black],[.12,.31,umbra.iron],[.21,.16,umbra.ironLit],[.24,0,umbra.gold]]},
      ...[[.35,.66,.0],[.95,.74,.04],[1.5,.5,.0]].map(([a,len,z])=>quill({at:[.64,.22,z],a,len,w:.12,wide:.2,hook:-.08,pair:true,rise:.07,bevel:.32,tint:umbra.iron,edge:umbra.ember})),
      // Tassets, a long panel with the sign of the ring, the belt.
      drape({n:12,open:.36,top:[-.4,.44],low:[-.94,.62],rag:.12,tint:umbra.black,other:umbra.cloth}),
      {kind:"flap",flat:true,thick:.025,tint:umbra.clothLit,other:umbra.cloth,edge:umbra.goldLit,pipe:.022,cols:[[[-.17,-.82,.57],[-.14,-.44,.45]],[[0,-.97,.61],[0,-.44,.48]],[[.17,-.82,.57],[.14,-.44,.45]]]},
      {kind:"plate",flat:true,out:[0,.1,1],rise:.02,thick:.004,bevel:.4,tint:umbra.ember,edge:umbra.emberDeep,points:[[-.07,-.72,.58],[0,-.64,.57],[.07,-.72,.58],[0,-.84,.61]]},
      ...[[.75,.36],[1.35,.34]].map(([a,h])=>{const s=Math.sin(a),c=Math.cos(a),p=(u,y,r)=>[r*s+u*c,y,r*.94*c-u*s];return {kind:"plate",flat:true,pair:true,out:[s,.15,c],rise:.06,bevel:.2,tint:umbra.iron,edge:umbra.gold,points:[p(-.17,-.44,.48),p(.17,-.44,.48),p(.19,-.64,.57),p(0,-.48-h,.62),p(-.19,-.64,.57)]}}),
      {kind:"lathe",flat:true,at:[0,-.42,.005],depth:.93,count:12,rows:[[-.08,.44,umbra.goldDeep],[-.06,.52,umbra.goldLit],[-.02,.5,umbra.black],[.05,.5,umbra.iron],[.08,.44,umbra.gold]]},
      {kind:"jewel",bare:true,at:[0,-.43,.53],size:[.07,.09,.04],tint:umbra.ember}
    ],
    limbs:wearing(casing({upper:[umbra.iron,umbra.black],arm:[umbra.iron,umbra.ironLit],cuff:umbra.goldLit,hand:[umbra.black,umbra.iron],thigh:[umbra.black,umbra.iron],shin:[umbra.iron,umbra.black],boot:[umbra.black,umbra.ironLit]},1.06),{
      lowerarm:[{kind:"plate",both:true,out:[0,.4,-1],rise:.03,bevel:.3,tint:umbra.iron,edge:umbra.ember,points:[[.1,.08,-.1],[-.16,.16,-.3],[.2,.12,-.12]]},{kind:"plate",out:[0,.8,.5],rise:.05,bevel:.3,tint:umbra.gold,edge:umbra.goldLit,points:[[-.02,.12,.03],[.09,.15,-.09],[.21,.17,.02],[.09,.14,.13]]}],
      lowerleg:[{kind:"plate",out:[0,.15,1],rise:.06,bevel:.28,tint:umbra.iron,edge:umbra.goldLit,points:[[-.09,.07,.14],[0,.2,.14],[.09,.07,.14],[0,-.18,.16]]}]
    }),
    weapon:[
      {kind:"tube",flat:true,sides:6,steps:6,radii:[.05,.045,.052],tint:umbra.black,stripe:umbra.goldDeep,points:[[0,-.26,0],[0,-.05,0],[0,.14,0]]},
      {kind:"jewel",flat:true,at:[0,-.31,0],size:[.08,.1,.08],tint:umbra.gold},
      // The guard is a small eclipse of its own.
      {kind:"plate",flat:true,both:true,out:[0,0,1],rise:.08,bevel:.2,tint:umbra.black,edge:umbra.goldLit,points:Array.from({length:10},(_,i)=>{const a=i*tau/10;return [.17*Math.sin(a),.24+.17*Math.cos(a),0]})},
      ...[1.15,1.75].map((a,i)=>quill({at:[.14*Math.sin(a),.24+.14*Math.cos(a),0],a,len:i?.26:.42,w:.075,wide:.2,pair:true,rise:.05,tint:umbra.gold,edge:umbra.goldLit})),
      // A blade of night, waisted and barbed, fire along both edges.
      blade([[.34,-.13,0,.13,.06],[.6,-.17,0,.17,.056],[.86,-.13,0,.13,.052],[1.3,-.18,0,.18,.046],[1.5,-.27,0,.27,.04],[1.58,-.17,0,.17,.036],[2.08,-.004,0,.004,.003]],{tint:umbra.black,other:umbra.iron,edge:umbra.ember,ground:.2}),
      ...[1,-1].map(d=>({kind:"plate",flat:true,bare:true,out:[0,0,d],rise:.014,thick:.004,bevel:.4,tint:umbra.emberLit,edge:umbra.ember,points:[[-.022,.46,d*.06],[.022,.46,d*.06],[.03,1.0,d*.054],[0,1.56,d*.042],[-.03,1.0,d*.054]]}))
    ]
  }
};
const identityOf=job=>Object.hasOwn(IDENTITY,job)?IDENTITY[job]:null;
// The colour a master's armour has of its own, if any. Its crest on another body is cut from the same stone.
export const masterTone=id=>identityOf("m"+id)?.tone;

const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unitOf=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
const flip=(p,d)=>p&&[p[0]*d,p[1],p[2]];
// How strongly the painted light streaks brighten a surface that faces this way.
const lit=(streaks,a)=>{let k=0;for(const [at,half,power] of streaks||[]){const off=Math.abs(Math.atan2(Math.sin(a-at),Math.cos(a-at)));if(off<half)k=Math.max(k,power)}return k};
const paler=(tint,k)=>k?[16,8,0].reduce((sum,s)=>sum|Math.round(mix(tint>>s&255,255,k*.72))<<s,0):tint;
// A smooth line through the given points.
export function curveThrough(points,steps){
  const last=points.length-1,at=i=>points[Math.max(0,Math.min(last,i))],line=[];
  for(let s=0;s<=steps;s++){
    const q=s/steps*last,i=Math.min(last-1,Math.floor(q)),t=q-i,[a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)];
    line.push([0,1,2].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)));
  }
  return line;
}
const along=(list,t)=>{const q=t*(list.length-1),i=Math.min(list.length-2,Math.floor(q));return mix(list[i],list[i+1],q-i)};

export function tailor(){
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
  // A round or flattened pipe with closed ends. `stripe` colours every other ring, `shades` run from one end to the other.
  function tube(line,radii,tint,{sides=6,flat=1,out=null,stripe=tint,shades=null}={}){
    const n=line.length-1;let last=null,up=null;
    for(let i=0;i<=n;i++){
      const at=line[i],way=unitOf([0,1,2].map(k=>line[Math.min(n,i+1)][k]-line[Math.max(0,i-1)][k]));
      // Carry the last ring's direction along, so the pipe never twists.
      let side=cross(way,out??up??(Math.abs(way[1])>.8?[0,0,1]:[0,1,0]));
      side=unitOf(side);up=unitOf(cross(side,way));
      const r=along(radii,i/n),ring=Array.from({length:sides},(_,k)=>{const a=(k+.5)*tau/sides,s=Math.cos(a)*r,u=Math.sin(a)*r*flat;return at.map((v,j)=>v+side[j]*s+up[j]*u)});
      const color=shades?shades[Math.min(shades.length-1,Math.floor(i/(n+1)*shades.length))]:i%2?tint:stripe;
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
  function shell(rows,{n=22,lining=null,edge=0,fold=0,hem=0,rim=null,pipe=.024,shine=null,wave=0,lift=0,tip=0}){
    const c=Math.cos(tip),s=Math.sin(tip),tipBack=([x,y,z])=>tip?[x,.6+(y-.6)*c+(z+.84)*s,-.84+(z+.84)*c-(y-.6)*s]:[x,y,z];
    const layer=inset=>rows.map(([y,r,shift,open,,lean=0])=>Array.from({length:n+1},(_,k)=>{
      const a=open+k/n*(tau-2*open),pleat=1+fold*Math.cos(a*7)*(y<.8?1:0),q=Math.max(0,r*pleat-inset);
      const climb=Math.max(0,.14-y)*hem*(1-Math.cos(a))/2,brim=Math.max(0,r-.72)/.48;
      return tipBack([q*Math.sin(a)+lean,y+climb-(y>.9?inset:0)+brim*(lift*Math.cos(a)+wave*Math.cos(2*a)),q*1.03*Math.cos(a)+shift]);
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
      const w=pipe,side=end?-1:1;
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
    board(row(0),row(thick),i=>paler(tint,shine?lit(shine,(cols[i][0]+cols[i+1][0])/2):0),tint,edge);
  }
  // A folded piece of cloth or felt, given corner by corner: columns of [lower point, upper point], from left to right as seen from outside.
  function flap(cols,{thick=.04,tint,other=tint,edge=null,pipe}){
    const inner=([x,y,z])=>{const l=Math.hypot(x,z)||1;return [x-x/l*thick,y,z-z/l*thick]};
    board(cols,cols.map(c=>c.map(inner)),i=>i%2?other:tint,tint,edge,pipe);
  }
  function board(front,back,shade,tint,edge,pipe=.024){
    const end=front.length-1;
    for(let i=0;i<end;i++){
      const [a,b]=[front[i],front[i+1]],[c,d]=[back[i],back[i+1]],color=shade(i);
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
      const side=unitOf(come.map((v,k)=>v+go[k])),w=pipe/Math.max(.6,side[0]*go[0]+side[1]*go[1]+side[2]*go[2]);
      return [[side,w],[face,pipe],[side,-w],[face,-pipe]].map(([v,s])=>at.map((q,k)=>q+v[k]*s));
    });
    for(let i=0;i<n;i++)for(let k=0;k<4;k++){const a=frame[i],b=frame[(i+1)%n],j=(k+1)%4;kit.quad(a[k],b[k],b[j],a[j],edge)}
  }
  // A hammered plate: any convex outline, a bevel all around it and a raised middle. `both` cuts the back like the front.
  function plate(points,{out,rise=.05,thick=.025,bevel=.22,tint,edge=tint,both=false}){
    const n=points.length,way=unitOf(out),c=[0,1,2].map(k=>points.reduce((sum,p)=>sum+p[k],0)/n);
    const lift=(p,h)=>p.map((v,k)=>v+way[k]*h),middle=lift(c,both?0:(rise-thick)/2);
    // Every facet is turned to look away from the middle.
    const facet=(a,b,d,color)=>{
      const face=cross(b.map((v,k)=>v-a[k]),d.map((v,k)=>v-a[k])),side=[0,1,2].reduce((sum,k)=>sum+face[k]*((a[k]+b[k]+d[k])/3-middle[k]),0);
      side<0?kit.triangle(a,d,b,color):kit.triangle(a,b,d,color);
    };
    for(const d of both?[1,-1]:[1]){
      const inner=points.map(p=>lift(p.map((v,k)=>mix(v,c[k],bevel)),d*rise*.7)),top=lift(c,d*rise);
      for(let i=0;i<n;i++){const j=(i+1)%n;facet(points[i],points[j],inner[i],edge);facet(points[j],inner[j],inner[i],edge);facet(inner[i],inner[j],top,tint)}
    }
    if(!both)for(let i=0;i<n;i++)facet(points[i],points[(i+1)%n],lift(c,-thick),tint);
  }
  return {...kit,strand,star,tube,shell,panel,flap,plate};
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
  flap(kit,p,d){kit.flap(d<0?p.cols.map(c=>c.map(q=>flip(q,d))).reverse():p.cols,p)},
  plate:(kit,p,d,look)=>kit.plate(p.points.map(q=>flip(aside(p,q,look),d)),{...p,out:flip(p.out,d)}),
  // Flat pieces given corner by corner, each [colour, ...corners], turned to look away from the middle of the head.
  facets(kit,p,d){
    for(const [tint,...corners] of p.list){
      const q=corners.map(c=>flip(c,d));
      for(let i=2;i<q.length;i++){
        const [a,b,c]=[q[0],q[i-1],q[i]],face=cross(b.map((v,k)=>v-a[k]),c.map((v,k)=>v-a[k]));
        face[0]*a[0]+face[1]*(a[1]-.4)+face[2]*a[2]<0?kit.triangle(a,c,b,tint):kit.triangle(a,b,c,tint);
      }
    }
  },
  tube:(kit,p,d,look)=>kit.tube(curveThrough(p.points.map(q=>flip(aside(p,q,look),d)),p.steps),p.radii,p.tint,{...p,out:flip(p.out,d)}),
  strand(kit,p,d,look){
    const to=flip(aside(p,p.to,look),d);if(look.long)to[1]-=p.sink||0;
    const bend=flip(aside(p,p.bend,look),d);
    if(look.dressed&&p.loose){to[0]*=p.loose;bend[0]*=(1+p.loose)/2}
    kit.strand(flip(aside(p,p.from,look),d),bend,to,p.w,p.t,p.tint,{tip:p.tip,out:flip(p.out,d),root:p.root,steps:p.steps});
  },
  // Wound cloth: rings [height, radius, colour] that sink towards the back by `drop`, so the folds part over the brow.
  turban(kit,{rows,n=20,drop,lean=0}){
    const rings=rows.map(([y,r],i)=>Array.from({length:n},(_,k)=>{const a=(k+.5)*tau/n-Math.PI,q=1-i/(rows.length-1);return [r*Math.sin(a),y-drop*q*(1-Math.cos(a))/2+lean*q*Math.sin(a),r*1.03*Math.cos(a)-.01]}));
    for(let i=1;i<rows.length;i++)for(let k=0;k<n;k++){
      const j=(k+1)%n;
      kit.triangle(rings[i-1][k],rings[i-1][j],rings[i][k],rows[i][2]);
      if(rows[i][1])kit.triangle(rings[i-1][j],rings[i][j],rings[i][k],rows[i][2]);
    }
  },
  // Plaited hair: locks that cross from side to side down a bent line, thinner towards the end.
  plait(kit,p,d){
    const n=p.knots,line=curveThrough(p.points.map(q=>flip(q,d)),n+1);
    for(let i=0;i<n;i++){
      const k=i%2?1:-1,a=line[i],b=line[Math.min(n+1,i+2)],w=p.w*(1-.3*i/n),way=unitOf(b.map((v,j)=>v-a[j])),out=unitOf([a[0]*.5,0,Math.abs(a[2])+.2]),side=cross(way,out).map(v=>v*k*w*.8);
      const at=(q,m,f)=>q.map((v,j)=>v+side[j]*m+out[j]*f*w);
      kit.strand(at(a,1.1,-.1),at(a.map((v,j)=>mix(v,b[j],.45)),.9,.9),at(b,-.7,.05),w*.82,w*.62,i%2?p.tint:p.tip,{tip:p.tint,out,root:1,steps:3});
    }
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
  part(kit,{locks,tints:[dark,mid,bright],steps:more,top:high=.76,r:round=.545},d,{covered,glasses}){
    const top=covered?.68:high,z=(x,r)=>r*Math.sqrt(Math.max(.05,1-(x/.64)**2));
    for(const [x,tip,drop,w,layer] of locks){
      const r=(covered?.545:round)+layer*.03;
      kit.strand([x,top,z(x,.5)],[mix(x,tip,.72),top-.05,z(mix(x,tip,.72),r+.05)],[tip,Math.max(drop,glasses?.56:0),z(tip,r+.02)],w,.036,layer?mid:dark,{tip:bright,steps:more??7});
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
// `wear` gives the cut facets slightly different tones, like metal that was beaten back into shape.
function assemble(parts,look,limit,wear=0){
  const kit=tailor();let soft=null,plain=null;
  kit.bare=()=>{plain??=kit.count()};
  for(const part of parts){
    if(!wanted(part,look))continue;
    if(part.flat||part.bare||part.kind==="gem")soft??=kit.count();
    if(part.bare)kit.bare();
    for(const d of part.pair?[-1,1]:[1])craft[part.kind](kit,part,d,look);
  }
  const total=kit.count(),g=soften(kit.finish(),limit,total-(soft??total));
  if(wear)weather(g,soft??total,plain??total,wear);
  // A line around inner stones would cover them.
  g.userData.unlined=total-(plain??total);
  return g;
}
function weather(g,from,to,wear){
  const c=g.attributes.color;
  for(let i=from;i<to;i+=3){
    const roll=Math.sin(i*12.9898)*43758.5453,k=1-wear*(roll-Math.floor(roll));
    for(let j=i;j<i+3;j++)c.setXYZ(j,c.getX(j)*k,c.getY(j)*k,c.getZ(j)*k);
  }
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
  if(!shapes.has(key))shapes.set(key,assemble(parts,look,bone==="head"?.25:.55,IDENTITY[job].wear));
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
// The inside of a hood: a hollow of flat darkness and two narrow slanted eyes, all unlit, so no lamp and no edge light finds a face.
// Eye outlines run [x, y] from the inner corner along the lower lid and back over the straight upper one.
const eyeSlit=[[.09,.262],[.17,.232],[.29,.262],[.41,.345],[.535,.475],[.33,.408],[.18,.34]],eyeMiddle=[.29,.325];
const eyeDepth=x=>.875-.3*Math.abs(x);
function hollowShape({core,rim}){
  const {triangle,finish}=forge(),dark=0x010103;
  const fan=(list,middle,tint)=>{for(let i=0;i<list.length;i++){const a=list[i],b=list[(i+1)%list.length],n=cross(a.map((v,k)=>v-middle[k]),b.map((v,k)=>v-middle[k]));n[2]<0?triangle(middle,b,a,tint):triangle(middle,a,b,tint)}};
  fan([[0,.74,.955],[.66,.49,.68],[.6,-.02,.68],[0,-.1,.93],[-.6,-.02,.68],[-.66,.49,.68]],[0,.32,.7],dark);
  for(const d of [-1,1])for(const [size,lift,tint] of [[1,0,rim],[.62,.006,core]]){
    const at=([x,y])=>{const u=mix(eyeMiddle[0],x,size),v=mix(eyeMiddle[1],y,size);return [u*d,v,eyeDepth(u)+lift]};
    fan(eyeSlit.map(at),at(eyeMiddle),tint);
  }
  return finish();
}
// A soft light around each eye. It is added to what lies behind and fades to nothing, so it needs no picture.
function haloShape({halo}){
  const {finish}=forge(),full=new Color(halo),steps=[[0,1],[.22,.72],[.45,.33],[.7,.1],[1,0]],n=16,slant=.5;
  const tint=k=>full.clone().multiplyScalar(k);
  const spots=[],shades=[];
  for(const d of [-1,1]){
    const at=(r,a)=>{const u=Math.cos(a)*r*.35,v=Math.sin(a)*r*.185,x=eyeMiddle[0]+.02+u*Math.cos(slant)-v*Math.sin(slant),y=eyeMiddle[1]+.02+u*Math.sin(slant)+v*Math.cos(slant);return [x*d,y,eyeDepth(x)+.03]};
    const put=(p,q,s,i,j,k)=>{for(const [v,c] of d<0?[[p,i],[s,k],[q,j]]:[[p,i],[q,j],[s,k]]){spots.push(...v);const t=tint(c);shades.push(t.r,t.g,t.b)}};
    for(let i=1;i<steps.length;i++)for(let k=0;k<n;k++){
      const [r,p]=steps[i-1],[s,q]=steps[i],a=k*tau/n,b=(k+1)*tau/n;
      put(at(r,a),at(s,a),at(s,b),p,q,q);if(r)put(at(r,a),at(s,b),at(r,b),p,q,p);
    }
  }
  const g=finish();
  g.setAttribute("position",new Attribute(new Float32Array(spots),3));g.setAttribute("color",new Attribute(new Float32Array(shades),3));
  g.computeBoundingSphere();return g;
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
  // Half shut under a straight thick lid that climbs outwards. `bold` is the same look with long outer lashes.
  hawk:{white:[24,266,48,232,94,212,136,200,152,222,150,264,114,282,58,292,24,266],socket:[18,270,54,212,96,188,150,176,166,214,158,276,114,292,56,300,18,270],
    lash:[[12,272,38,218,92,192,142,172,182,186,168,198,162,216,140,212,94,222,52,238,26,266]],lid:[60,287,102,294,140,268]},
  bold:{white:[24,264,48,216,94,196,136,184,152,212,150,264,114,282,58,292,24,264],socket:[18,268,54,200,96,178,150,166,166,206,158,276,114,292,56,300,18,268],
    lash:[[12,270,38,206,92,180,142,162,186,170,168,188,162,206,140,198,94,206,52,222,26,264],[140,184,168,174,196,150,184,190,156,206],[150,206,180,200,198,184,184,214,154,224]],lid:[60,287,102,294,140,268]},
  // Narrow under a heavy brow, with a level lower lid.
  stern:{white:[30,262,50,222,92,212,134,206,148,228,146,264,112,276,60,284,30,262],socket:[22,268,54,208,94,196,150,188,164,226,154,278,112,292,56,298,22,268],
    lash:[[18,266,44,212,92,200,140,190,168,222,154,218,150,230,134,214,94,218,56,228,34,262]],lid:[56,284,98,292,138,268]}
};
const browShapes={
  angled:[18,212,70,164,160,136,172,138,166,150,84,180,26,226],
  straight:[20,196,74,160,158,148,172,152,164,164,84,180,26,212],
  gentle:[40,168,86,140,150,152,160,158,152,162,88,152,44,178],
  fierce:[14,226,66,174,158,132,178,130,170,150,86,192,22,240],
  arched:[30,204,72,152,136,136,168,146,178,158,120,152,36,214],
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
  // One corner up, a narrow glint of teeth on that side.
  grin(c,{tint,lips}){
    c.fillStyle="#fff8ee";c.beginPath();c.moveTo(212,394);c.quadraticCurveTo(272,404,338,372);c.quadraticCurveTo(318,414,268,418);c.quadraticCurveTo(230,416,212,394);c.fill();
    c.strokeStyle=tint;c.lineWidth=7;c.beginPath();c.moveTo(192,388);c.quadraticCurveTo(268,408,344,366);c.stroke();
    c.lineWidth=5;c.beginPath();c.moveTo(212,395);c.quadraticCurveTo(230,417,268,419);c.quadraticCurveTo(318,414,338,374);c.stroke();
    c.beginPath();c.moveTo(338,356);c.quadraticCurveTo(352,364,352,376);c.stroke();
    if(lips){c.strokeStyle=lips;c.lineWidth=8;c.beginPath();c.moveTo(226,422);c.quadraticCurveTo(268,440,316,418);c.stroke()}
    c.strokeStyle=tint;c.globalAlpha=.35;c.lineWidth=5;c.beginPath();c.moveTo(246,442);c.quadraticCurveTo(268,449,290,441);c.stroke();c.globalAlpha=1;
  },
  // Open in a sure smile: the upper teeth as one light band, no single teeth. `slim` opens it less.
  open(c,{tint,lips,inner,tongue,slim}){
    const low=slim?422:434,shape=()=>{c.beginPath();c.moveTo(204,386);c.quadraticCurveTo(258,398,322,378);c.quadraticCurveTo(312,low+2,264,low);c.quadraticCurveTo(222,low-2,204,386);c.closePath()};
    if(lips){c.strokeStyle=lips;c.lineWidth=14;shape();c.stroke()}
    shape();c.fillStyle=inner;c.fill();c.save();shape();c.clip();
    c.fillStyle=tongue;c.beginPath();c.ellipse(266,low+4,36,slim?9:16,-.06,0,7);c.fill();
    c.fillStyle="#fffaf4";c.beginPath();c.moveTo(196,378);c.lineTo(330,368);c.lineTo(322,390);c.quadraticCurveTo(262,slim?410:412,206,396);c.closePath();c.fill();c.restore();
    c.strokeStyle=tint;c.lineWidth=5;shape();c.stroke();c.lineWidth=6;c.beginPath();c.moveTo(194,381);c.quadraticCurveTo(258,400,332,373);c.stroke();
  },
  // Full closed lips with a sure curl at both ends.
  lips(c,{tint,lips}){
    c.fillStyle=lips;c.beginPath();c.moveTo(196,394);c.quadraticCurveTo(232,378,248,386);c.quadraticCurveTo(256,390,264,386);c.quadraticCurveTo(284,378,322,388);c.quadraticCurveTo(262,440,196,394);c.fill();
    c.strokeStyle=tint;c.lineWidth=6;c.beginPath();c.moveTo(186,386);c.quadraticCurveTo(214,404,256,400);c.quadraticCurveTo(300,402,334,378);c.stroke();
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
  // Stiff cloth folded along the middle: a point on the nose, straight upper edges, one side in the light.
  veil(c,path,{tints,lit,line}){
    const shape=()=>{c.beginPath();c.moveTo(0,262);c.lineTo(150,316);c.lineTo(256,282);c.lineTo(362,316);c.lineTo(512,262);c.lineTo(512,512);c.lineTo(0,512);c.closePath()};
    shape();c.fillStyle=tints[1];c.fill();c.save();shape();c.clip();
    const facet=(tint,...p)=>{c.fillStyle=tint;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()};
    facet(tints[0],150,316,256,282,256,400,196,372);facet(tints[2],256,400,512,330,512,512,256,512);facet(tints[2],0,400,120,512,0,512);facet(tints[0],0,262,150,316,130,360,0,330);
    c.strokeStyle=line;c.globalAlpha=.55;c.lineWidth=5;c.beginPath();c.moveTo(256,286);c.lineTo(256,512);c.stroke();c.globalAlpha=1;
    c.strokeStyle=lit;c.lineWidth=5;c.beginPath();c.moveTo(0,274);c.lineTo(150,327);c.lineTo(256,293);c.lineTo(362,327);c.lineTo(512,274);c.stroke();c.restore();
    c.lineWidth=7;c.strokeStyle=line;shape();c.stroke();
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
function paintFace({skin:tones,temple,eye,brow,nose,cut,planes,mouth,goatee,marks,mask,blush,scars,scar,line}){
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
  if(cut){
    // Hard-edged shade as on a drawn portrait: under the hair, beside the nose, below the cheekbones and the lip.
    c.fillStyle=cut;c.globalAlpha=.5;path(256,250,268,300,284,330,268,344,250,338,262,300,256,250);c.fill();
    for(const x of [0,512]){const d=x?-1:1;path(x,250,x+d*70,280,x+d*84,352,x+d*96,430,x+d*170,512,x+d*60,512,x,512,x,380,x,250);c.fill()}
    c.globalAlpha=1;
  }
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
  if(marks){c.fillStyle=marks;for(const d of [-1,1]){c.save();c.translate(256,0);c.scale(d,1);path(92,322,140,300,186,304,140,316,92,322);c.fill();path(112,348,140,322,168,320,140,338,112,348);c.fill();c.restore()}}
  if(goatee){c.fillStyle=goatee;path(222,470,242,464,256,438,270,464,290,470,296,492,284,512,256,512,228,512,216,492,222,470);c.fill()}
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
// The light of a darker hero, on that hero's own materials only: the lamps' light falls in three steps into a cold shade,
// scratches and stains lie on the surface, and one hard edge light cuts the figure out of its surroundings.
// What a surface gives off by itself is left alone, so hits and buffs flash as on everyone else.
const grimLooks=new Map();
function grimLight(material,job,part=""){
  const {grim}=IDENTITY[job],key=job+part;
  const core=grim.rim?[0,0,0,0]:part==="head"?[0,.5,0,1]:part==="chest"?[0,-.12,0,1]:[0,0,0,0];
  if(!grimLooks.has(key))grimLooks.set(key,{grimFill:{value:grim.fill},grimRim:{value:grim.rim??.45},grimCore:{value:{x:core[0],y:core[1],z:core[2],w:core[3]}},grimShade:{value:new Color(grim.shade)},grimEdge:{value:new Color(grim.edge)},grimTune:{value:new Vec(grim.lit,grim.stain,grim.power)}});
  const look=grimLooks.get(key),patch=shader=>{
    Object.assign(shader.uniforms,look);
    shader.vertexShader="varying vec3 vRest, vRound;\nuniform vec4 grimCore;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvRest=position;vRound=normalMatrix*((position-grimCore.xyz)*vec3(1.0,.8,1.0));");
    shader.fragmentShader="varying vec3 vRest, vRound;\nuniform vec4 grimCore;\nuniform float grimFill, grimRim;\nuniform vec3 grimShade, grimEdge, grimTune;\n"+shader.fragmentShader.replace("#include <opaque_fragment>",`
      const vec3 weigh = vec3(.2126,.7152,.0722);
      vec3 given = outgoingLight-totalEmissiveRadiance;
      float lamp = dot(reflectedLight.directDiffuse,weigh)/max(dot(material.diffuseColor,weigh),.003);
      // Two hard steps of the lamps' light, and one of the figure's own key from the upper left of the picture, so its
      // planes part from each other even where no lamp reaches.
      float key = smoothstep(.3,.36,dot(normal,vec3(-.5,.68,.54)));
      float step3 = .38*smoothstep(.14,.18,lamp)+.32*smoothstep(.36,.41,lamp)+.3*key;
      given *= mix(grimShade,vec3(grimTune.x),step3);
      // A little light of his own, so the darkest arena never swallows him: cold on turned-away planes, fuller on the key's.
      given += material.diffuseColor*mix(vec3(.2,.16,.3),vec3(.62,.6,.7),key)*grimFill*(1.0-.75*smoothstep(.1,.5,lamp));
      // The stains fade with distance, before they could shimmer.
      float near = grimTune.y*clamp(7.0/max(length(vViewPosition),.001)-.35,0.0,1.0);
      float stain = sin(vRest.y*23.0+2.5*sin(vRest.x*19.0+vRest.z*7.0))*sin(vRest.x*27.0+2.0*sin(vRest.z*21.0+vRest.y*5.0));
      float scratch = smoothstep(.93,1.0,sin(vRest.x*61.0+vRest.y*88.0+4.0*sin(vRest.z*17.0)))*smoothstep(.1,.7,stain);
      given *= 1.0+near*(stain*.55+scratch*1.6);
      // The cold rim, from behind on both sides and strongest from above.
      float edge = 1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0);
      float side = clamp(.6+.35*normal.y+.35*normal.x,.35,1.0);
      // On cut plates a whole facet would light up at once. The round of the head or chest under it keeps the rim a line.
      float turn = 1.0-abs(dot(normalize(vRound+vec3(0.0,0.0,1e-5)),normalize(vViewPosition)));
      float rim = mix(smoothstep(.58,.68,edge),smoothstep(.54,.62,turn)*smoothstep(.22,.34,edge),grimCore.w);
      given = mix(given,grimEdge*grimTune.z,rim*side*grimRim);
      outgoingLight = given+totalEmissiveRadiance;
      #include <opaque_fragment>`);
  };
  patch.edge=true;patch.aim=()=>{};
  material.onBeforeCompile=patch;material.customProgramCacheKey=()=>"wahaj-grim-7";material.roughnessMap=null;relight(material);
}
// The renderer remembers each program a material was drawn with and the values that went with it. Back on a known one it
// would show the last hero's shade and grain, so the material lets go of all of them and is read afresh. The programs stay.
function relight(material){material.dispose();material.needsUpdate=true}
// The cape and the body outlive a change of hero on the same rig, so theirs is taken off again.
const plainLight=material=>{delete material.onBeforeCompile;delete material.customProgramCacheKey;finish(material,material.userData.surface);relight(material)};
// The contour already draws the silhouette. The edge light on top of it would bleach these soft dark surfaces.
const plainPatch=()=>{};plainPatch.edge=true;plainPatch.aim=()=>{};
// These pieces keep their painted, matte finish, so the surface picture and its program go as well: only the lamps change.
const inked=material=>{material.onBeforeCompile=plainPatch;delete material.customProgramCacheKey;material.roughnessMap=null;material.roughness=.82;material.metalness=.04};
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
// `done` lists what that release has let go of already, here and in releaseShapes(), so nothing is released twice.
export function clearIdentitySpares(keep=0,done=new Set()){
  const spares=identitySpares();
  for(const key of spares.slice(0,Math.max(0,spares.length-keep))){free(lent.get(key).item,done);lent.delete(key)}
}
// The cached shapes outlive the hero who wore them. Lets go of the lost surface's buffers and keeps the arrays to draw from again.
export function releaseShapes(done=new Set()){for(const shape of shapes.values())free(shape,done)}
function free(item,done){if(item&&!done.has(item)){done.add(item);item.dispose()}}
// A shape another file cuts from the same kit, kept and let go together with these.
export function keepShape(key,make){if(!shapes.has(key))shapes.set(key,make());return shapes.get(key)}
export const identityLoans=()=>[...lent].filter(([,{users}])=>users).map(([key,{users}])=>[key,users]);
// Most heroes share one painted face. `her` lists what differs on the woman of the pair.
function faceOf({face,her},long){
  if(!her||!long)return face;
  const own={...face};
  for(const key in her)own[key]=her[key]&&face[key]&&her[key].constructor===Object?{...face[key],...her[key]}:her[key];
  return own;
}
function dressIdentity(unit){
  const spec=IDENTITY[unit.job],head=unit.rig.getObjectByName("head"),chest=unit.rig.getObjectByName("chest"),hair=head?.getObjectByName("guild-locks");
  let body=null,skull=null;
  unit.rig.traverse(part=>{if(part.isSkinnedMesh){if(/_Body$/.test(part.name))body=part;if(/_Head$/.test(part.name))skull=part}});
  if(!hair||!body)return;
  hair.castShadow=true;
  const collar=chest.getObjectByName("guild-collar");
  for(const part of [hair,collar]){inked(part.material);if(spec.glow!==undefined)part.material.emissiveIntensity=spec.glow}
  let face,plate,paint=null,halo=null;
  if(spec.eyes){
    plate="hollow-"+unit.job;
    face=new Mesh(borrow(plate,()=>hollowShape(spec.eyes)),new Basic({vertexColors:true,toneMapped:false,fog:false}));
    face.name="identity-face";face.material.userData.owned=true;head.add(face);
    halo=new Mesh(borrow("halo-"+unit.job,()=>haloShape(spec.eyes)),new Basic({vertexColors:true,toneMapped:false,fog:false,transparent:true,depthWrite:false,blending:Additive}));
    halo.name="identity-halo";halo.material.userData.owned=true;halo.renderOrder=2;head.add(halo);
  }else{
    const looks=faceOf(spec,herOf(unit)),{jaw=.74}=looks;plate="face-plate-"+jaw;paint="face-paint-"+unit.job+(looks===spec.face?"":"-her");const map=borrow(paint,()=>paintFace(looks));
    face=new Mesh(borrow(plate,()=>plateShape(jaw)),new Standard({map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.34,roughness:.85}));
    if(!map)face.material.color.set(looks.skin[1]),face.material.emissive.set(0);
    inked(face.material);face.name="identity-face";head.add(face);
    // Listed with the body's materials, so a hit lights the painted face as it did the skull underneath.
    Object.assign(face.material.userData,{owned:true,face:true,surface:"skin",baseEm:face.material.emissive.clone(),baseEmI:face.material.emissiveIntensity});
    unit.mats.push(face.material);
  }
  // Everything a darker hero stands in shares one light, the cloth of the body and the cape included.
  const cloths=spec.grim?[...new Set([...unit.mats.filter(m=>m.isMeshStandardMaterial&&!m.userData.face),unit.cape?.material].filter(Boolean))]:[];
  if(spec.grim)for(const [m,part] of [...cloths.map(m=>[m]),[hair.material,"head"],[collar.material,"chest"]])grimLight(m,unit.job,part);
  if(spec.metal)for(const m of [hair.material,collar.material])[m.roughness,m.metalness]=spec.metal;
  unit.identity={head,chest,hair,collar,skull,body,face,halo,plate,paint,cloths,ratio:spec.headRatio,outline:spec.outline,contour:null,key:"",stale:true,
    look:{long:herOf(unit),covered:false,glasses:false,plated:false,padded:false,dressed:false,helmed:false,domed:false}};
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
// ---- guardians
// A guardian listed in IDENTITY as `foe` is dressed by the same parts, on its own rig. Beyond `head` and `chest` it has
//   limbs   parts for the arms and legs, listed by bone without its side. They are placed as the body stands with spread
//           arms, from the joint on, and mirrored for the right side; `side` keeps a part to one. All become one skinned mesh
//   weapon  parts in the place of the weapon it holds, and gaze, the corners of one burning eye
//   flare   the colour and strength of the light in those eyes, ember when it is left out; fury the share of the red glow it takes
//   core    parts on the chest that burn with the eyes; tone a master's own colour, where its crest's does not suit its armour
//   dyes    the colour of each original body part that stays, bare the ones that go
//   regal   it carries signs of its own, so the shared halo, crown jewel and wing plates of the later rounds stay off,
//           and the glow of the second phase stays faint enough for its dark colours
// The keys g0 to g7 are the guardians. m0 to m3 are the masters, worn instead of the guardian's on the one body each master owns.
// It keeps the usual lit materials, so the edge light, hit flashes, fury and the look of a recruited ally work as on every guardian.
function limbShape(body,id){
  const spec=IDENTITY[id],kit=tailor(),joints=[],at=new Vec();
  kit.bare=()=>{};
  const spans=[];
  for(const name in spec.limbs)for(const [end,d] of [["l",1],["r",-1]]){
    const joint=body.skeleton.bones.findIndex(b=>b.name===name+end);if(joint<0)continue;
    const from=kit.count();
    for(const part of spec.limbs[name])if(!part.side||part.side===d)craft[part.kind](kit,part,d,{});
    at.setFromMatrixPosition(body.skeleton.boneInverses[joint].clone().invert());
    spans.push([from,kit.count(),joint,at.x,at.y,at.z]);
  }
  const g=weather(kit.finish(),0,kit.count(),spec.wear),p=g.attributes.position,weights=new Float32Array(p.count*4);
  for(const [from,to,joint,x,y,z] of spans)for(let i=from;i<to;i++){p.setXYZ(i,p.getX(i)+x,p.getY(i)+y,p.getZ(i)+z);joints[i*4]=joint;joints[i*4+1]=joints[i*4+2]=joints[i*4+3]=0;weights[i*4]=1}
  g.setAttribute("skinIndex",new Attribute(new Uint16Array(joints),4));
  g.setAttribute("skinWeight",new Attribute(weights,4));
  g.computeBoundingSphere();return g;
}
// Returns false for everyone without such a list, and where nothing is ever drawn.
export function dressGuardian(unit,id,tone=null){
  const spec=drawn()?identityOf(id):null;
  if(!spec?.foe)return false;
  const head=unit.rig.getObjectByName("head"),chest=unit.rig.getObjectByName("chest"),gone=[],dyed=[];let body=null,weapon=null;
  unit.rig.traverse(part=>{
    if(!part.isMesh)return;
    if(/_Body$/.test(part.name))body=part;
    if(/(Axe|Sword|Blade|Staff)$/.test(part.name))weapon=part;
    if(spec.bare.test(part.name))gone.push(part);
    for(const word in spec.dyes)if(part.name.includes(word)){const m=part.material;dyed.push([m,m.color.clone(),m.roughness]);m.color.set(spec.dyes[word]);m.roughness=.86;if(spec.regal)m.userData.wash=.045}
  });
  if(weapon)gone.push(weapon);
  const own=[],look={long:false},forgeOn=(name,geometry)=>{
    const material=surfaced(new Standard({vertexColors:true,side:DoubleSide,emissive:unit.accent,emissiveIntensity:spec.glow}),"metal",{roughness:spec.metal[0],metalness:spec.metal[1]});
    if(tone)material.color.lerp(tone,.3);
    material.userData.fury=spec.fury??.3;   // so much metal would drown in the full red glow
    if(spec.regal)material.userData.wash=.045;
    return fit(name,geometry,material);
  },fit=(name,geometry,material)=>{
    Object.assign(material.userData,{owned:true,baseEm:material.emissive.clone(),baseEmI:material.emissiveIntensity});unit.mats.push(material);
    const mesh=new Mesh(geometry,material);mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;own.push(mesh);return mesh;
  };
  if(weapon)weapon.parent.add(forgeOn("Guardian_"+weapon.name.match(/[A-Z][a-z]+$/)[0],keepShape("weapon-"+id,()=>assemble(spec.weapon,look,.55,spec.wear))));
  head.add(forgeOn("guild-locks",shapeFor(id,"head",look).geometry));
  chest.add(forgeOn("guild-collar",shapeFor(id,"chest",look).geometry));
  // Named as the eyes of every guardian are, so a recruit's eyes take the colour of its bond.
  const [flare,power]=spec.flare??[0xff3c08,1.15],eyes=fit("Guardian_Eyes",keepShape("gaze-"+id,()=>assemble(spec.gaze,look,.55)),new Standard({vertexColors:true,side:DoubleSide,emissive:flare,emissiveIntensity:power,roughness:1}));
  eyes.material.userData.face=eyes.material.userData.steady=true;eyes.castShadow=false;head.add(eyes);
  if(spec.core){const core=fit("Guardian_Core",keepShape("core-"+id,()=>assemble(spec.core,look,.55)),surfaced(new Standard({vertexColors:true,emissive:flare,emissiveIntensity:power*.3}),"skin",{roughness:.4}));core.material.userData.face=core.material.userData.steady=true;core.castShadow=false;chest.add(core)}
  if(body){
    // The copy shares the live skeleton, like the contour of a hero.
    const limbs=body.clone(false),armour=forgeOn("Guardian_Limbs",keepShape("limbs-"+id,()=>limbShape(body,id)));
    limbs.name=armour.name;limbs.geometry=armour.geometry;limbs.material=armour.material;limbs.castShadow=limbs.receiveShadow=true;ownShadow(limbs);body.parent.add(limbs);own.push(limbs);
  }
  const back=gone.map(part=>[part,part.parent,unit.mats.includes(part.material)]);
  for(const part of gone){part.removeFromParent();const at=unit.mats.indexOf(part.material);if(at>=0)unit.mats.splice(at,1);part.material.dispose()}
  unit.identity={guardian:id,regal:!!spec.regal,tone:spec.tone,head,ratio:spec.headRatio,own,back,dyed};head.scale.setScalar(spec.headRatio);
  return true;
}
// Takes all of it off again and hands the original parts back, for a body that turns out to belong to a master and changes clothes.
export function undressGuardian(unit){
  const was=unit.identity;if(!was?.guardian)return false;
  unit.identity=null;was.head.scale.setScalar(1);
  for(const part of was.own){
    part.removeFromParent();part.cpuSkin?.geometry.dispose();part.cpuSkin?.material.dispose();part.cpuSkin?.removeFromParent();
    const at=unit.mats.indexOf(part.material);if(at>=0)unit.mats.splice(at,1);
  }
  freeMaterials(was.own);   // the limbs share theirs with the piece they were cut from
  for(const [part,parent,flashes] of was.back){parent.add(part);if(flashes)unit.mats.push(part.material)}
  for(const [material,color,roughness] of was.dyed){material.color.copy(color);material.roughness=roughness;delete material.userData.wash;delete material.userData.washTone}
  return true;
}
// The look of a guardian's second phase: a redder ground ring and a new resting glow on its body. The host and every joined screen share it.
export function evolveLook(unit){
  unit.marker.getObjectByName("boss-ring")?.material.color.set("#ff3737");
  for(const {userData:own} of unit.mats){
    if(own.steady)continue; // eyes that keep their own light in every phase
    own.baseEm?.copy(own.washTone??unit.accent);
    own.baseEmI=own.face?0:own.wash??.16;
  }
}
// Around the animation step: clips own the head bone's scale, so it is handed back at 1 and enlarged afterwards.
// Every hero is posed before it is drawn, so one that never visited the wardrobe gets its contour here.
export function identityPose(unit,after){
  const own=unit.identity;if(!own)return;
  own.head.scale.setScalar(after?own.ratio:1);
  if(after&&!own.guardian)settle(unit);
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
  own.head.scale.setScalar(1);if(own.guardian)return;if(own.skull)own.skull.visible=true;
  const listed=unit.mats.indexOf(own.face.material);if(listed>=0)unit.mats.splice(listed,1);
  for(const part of [own.face,own.halo,own.contour])if(part){part.removeFromParent();part.material.dispose()}
  if(!unit.disposed)for(const m of own.cloths)plainLight(m);   // one that leaves for good has no next hero
  for(const key of [own.plate,own.halo&&"halo-"+unit.job,own.paint,own.key])if(key)giveBack(key);
}

// ---- what the rest of the game needs to know about the larger heads
export const identityCape=job=>identityOf(job)?.cape;
export const identityDye=job=>identityOf(job)?.dye;
export const hasIdentity=job=>!!identityOf(job);
export const plateSeat=job=>identityOf(job)?.seat;
// Head bone height and size at rest, before the hero's own scale, for each of the three bodies.
const frames={rashid:[.866,.697],tariq:[.922,.742],noura:[.703,.566]};
// The head bone at rest in the hero's own space: [height, size].
export const headSeat=unit=>{const frame=frames[unit.heroId];return frame?[frame[0],frame[1]*(unit.identity?.ratio??1)]:null};
// The outline of the bare headwear, [distance from the middle axis, height] at rest, highest first.
const outlines=new WeakMap();
function outlineOf(unit){
  const spec=identityOf(unit.job),frame=frames[unit.heroId];
  if(!spec||!frame)return null;
  const {geometry}=shapeFor(unit.job,"head",{long:herOf(unit)}),[rise,size]=frame,k=size*spec.headRatio;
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
  own.worn=shapeFor(unit.job,"head",{long:herOf(unit),padded:true,dressed:true}).geometry;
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
