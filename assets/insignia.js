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
  return {triangle,quad,lathe,jewel,sun,finish};
}

// Tapered locks sit below the circlet. Keep the face and the weapon side clear.
const customHat=new Set(["lancer","watar","falcon","dragon","shadow","tayf","wameed","roots","tide","mirror","madar","archer","gunner"]);
// covered: a wardrobe hat replaces the built-in headgear, so only hair below the brow stays.
// glasses: ornaments that hang over the eyes step aside for eyewear.
function headdress(job,{lathe,jewel,quad,sun},{covered=false,glasses=false}={}){
  const [base,tint,n]=guilds[job];
  if(covered&&job!=="shadow"&&job!=="watar")return;
  if(job==="lancer"){
    const hair=0x392023;
    lathe(0,0,0,1.14,[[.83,.711,hair],[1.121,.61,0x542b20],[1.32,.387,hair],[1.367,0,0x492621]],12);
    // Open brow, windswept fringe and a high emerald plume behind the knot.
    lathe(0,0,0,1.03,[[.54,.73,base],[.59,.755,gold],[.79,.76,base],[.84,.73,0x27a164],[1.04,.66,hair],[1.24,.34,0x553129],[1.28,0,hair]],14);
    lathe(0,1.1,-.23,1.3,[[0,.25,hair],[.18,.204,gold],[.29,.18,0xffde75],[.42,.28,base,-.1],[.49,0,base,-.24]]);
    for(let j=0;j<3;j++)lathe(0,.33,-.66,.92,[
      [0,0,base,-.65-j*.22],[.51,.134,j===1?0x20b375:base,-.63-j*.15],[.95,.178,base,-.31-j*.14],[1.21,.12,0x36a965,-.12],[1.24,0,base]
    ],6);
    for(const d of [-1,1]){
      for(let j=0;j<3;j++)lathe(d*(.29+j*.14),.48+j*.09,.57-.12*j,1,[
       [0,0,hair,-d*.19],[.32,.14,hair],[.58,.147,0x623027,-d*.064],[.81,0,hair,-d*.34]
      ],5);
      quad([.58*d,.6,-.22],[.6*d,.79,-.22],[1.12*d,.56,-.79],[1.3*d,.27,-.89],0x15ab56);
    }
    jewel(0,.68,.82,.193,.27,.078,gold);
    jewel(0,.68,.895,.117,.175,.057,0x18d683);
    return;
  }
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
  if(job==="ninja")return ninjaHead(long,look);
  const parts=forge(),{covered=false,glasses=false}=look;
  const {lathe,jewel,finish}=parts;
  if(customHat.has(job))headdress(job,parts,look);
  // Head-socket details join the existing hair mesh, even on low quality.
  const [cloth,gem]=guilds[job], {sun,quad}=parts;
  if(job==="warrior"){
    // Brass cheek guards and a white swept crest around the original plume.
    if(!covered)lathe(0,0,0,1.07,[[.44,.71,steel],[.52,.786,gold],[.65,.78,steel],[.84,.69,0x596484],[.96,.37,gold],[1,0,steel]],12);
    for(const side of [-1,1]){
      lathe(side*.69,0,0,1.6,[[.01,.062,gold],[.1,.134,steel],[.48,.135,steel],[.54,.137,gold],[.61,0,deep]],6);
      if(!covered)for(let k=0;k<3;k++)jewel(side*(.72+.094*k),.57+k*.125,-.16*k,.108,.22-.035*k,.119,k===1?light:gold);
    }
    if(!covered)sun(0,.65,.81,.22,8,gem);
  }
  if(job==="mage"){
    if(!covered)lathe(0,0,0,1,[[.52,.74,cloth],[.56,1.29,gold],[.61,1.31,0x2555b6],[.7,.77,cloth],[.78,.71,0x4a92fe],[.83,.69,light],[1.2,.46,0x224ca3,-.11],[1.49,.26,cloth,-.36],[1.55,0,0x478aff,-.88]],14);
    if(!covered)sun(0,.81,.78,.295,4,gem);
    for(const d of [-1,1])jewel(.68*d,.02,.27,.076,.18,.078,gem);
  }
  if(job==="samurai"){
    if(!covered)sun(0,.87,.76,.236,8,gold);
    lathe(0,0,0,1.15,[[-.13,.39,deep],[.035,.67,cloth],[.207,.69,0xb7211d],[.247,.69,deep]],10);
    for(const d of [-1,1]){
      lathe(d*.31,.083,.686,.85,[[-.12,.04,gold],[.035,.085,light],[.22,0,gold,d*.08]],6);
      for(let j=0;j<3;j++)jewel(d*.67,.21-j*.14,.45,.087,.071,.065,gold);
    }
  }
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
  if(job==="gunner"||job==="heavy"){
    for(let i=-2;i<=2;i++)jewel(i*.179,-.087,.619-.05*Math.abs(i),.16,.31-.067*Math.abs(i),.127,i%2?0xa44312:0xdc6422);
  }
  const [dark,glint]=({lancer:[0x27141b,0x713d28],watar:[0x361427,0xa1284a],mage:[0xabb8f7,0xfffaff],mirror:[0xc5a2ff,light],wameed:[0xa1c0ee,light],dragon:[0xa62014,0xff6841],tide:[0x195dc7,0x48dfff],madar:[0x5e1030,0xa72d56]})[job]??(long?[0x351929,0x9c4e3d]:[0x20172a,0x604056]);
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
  if(long||job==="samurai"){
    lathe(0,0,-.71,1.25,[[-.64,0,dark,.18],[-.15,.135,dark,.08],[.18,.18,glint],[.32,.14,dark],[.4,.15,gold],[.5,0,dark]],7);
  }
  return finish();
}

function armor(job){
  if(job==="ninja")return ninjaChest();
  const {lathe,jewel,sun,quad,finish}=forge();
  const [enamel,stone,points]=guilds[job];
  const boss=job==="boss";
  const heavy=job==="heavy"||boss;
  const silk=job==="watar"||job==="mage"||job==="tayf";
  const scarf={lancer:0xfff6e6,watar:0xb01238,shadow:0x65269b}[job];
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
  // Broad solar mantle versus a light split scarf and a pinwheel clasp.
  if(job==="warrior"){
    for(const side of [-1,1]){
      quad([0,.16,-.29],[side*.34,.13,-.18],[side*.43,-.55,-.46],[0,-.78,-.52],0x98212a);
      quad([0,-.78,-.523],[side*.43,-.55,-.463],[side*.43,-.49,-.443],[0,-.7,-.51],gold);
      for(let i=0;i<3;i++){
        const x=side*(.32+i*.055),y=.19-i*.065;
        lathe(x,y,0,1.16,[[-.06,.158,steel],[-.04,.18,gold],[.025,.164,i===0?gold:steel],[.08,0,light]],7);
      }
    }
    sun(0,-.19,-.44,.223,8,stone);
    jewel(0,-.48,-.52,.046,.119,.049,light);
  }
  // Both sides use the same chest anchor. No extra joints or animation tracks.
  for(const sign of [-1,1]){
    const x=sign*(heavy? .343:.314);
    for(const face of [-1,1]){
      for(let j=0;j<3;j++)jewel(x+sign*(j-1)*.063,.076,face*(heavy?.245:silk?.14:.192),.022,.038,.016,j===1?stone:gold);
    }
    if(job==="samurai"){
      // Three laced scales with overhanging edges.
      for(let i=0;i<3;i++){
        const off=i*.072;
        lathe(x+sign*off*.47,.18-off,0,1.17,[
          [-.045,.202,gold],[-.023,.201,gold],[.041,.175,enamel],[.08,0,deep]
        ],6);
        jewel(x+sign*off*.47,.183-off,.213,.025,.03,.017,light);
      }
    }else{
      const w=heavy? .235:silk? .134:.182;
      lathe(x,.12,0,1.08,[
        [-.102,0,deep],[-.067,w,deep],[-.04,w,gold],[.02,w*.91,enamel],
        [.09,w*.76,heavy?steel:enamel],[.105,w*.75,gold],[.145,0,enamel]
      ],heavy?6:8);
      for(const side of [-1,1])
        jewel(x,.14,side*w*1.02,.046,.072,.032,stone);
    }
    if(heavy){
      for(let j=0;j<2;j++){
        lathe(x+sign*(.054+j*.08),.202,-.06+j*.084,1,[
          [0,.078,steel],[.043,.065,gold,sign*.023],
          [.2-j*.05,0,boss?stone:light,sign*(.09+j*.07)]
        ],5);
      }
    }
    if(job==="watar"||job==="roots"||job==="lancer"||job==="mage"||job==="madar"||job==="wameed"){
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
    if(job==="samurai"||job==="mage"||scarf){
      for(let i=0;i<3;i++){
        const y=.02-i*.114;
        const tint=job==="shadow"?(i%2?steel:deep):job==="lancer"?enamel:job==="watar"?(i%2?0xba1746:0x6f0a35):job==="mage"?0x2850ae:i%2?0x781321:0xb42321;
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

export function equipInsignia(unit,job){
  if(!Object.hasOwn(guilds,job))return;
  mount(unit.rig.getObjectByName("chest"),"guild-collar","collar-"+job,()=>armor(job),unit.accent);
  if(job!=="boss"){
    const long=unit.heroId==="noura";
    const crest=unit.rig.getObjectByName("crest");
    if(crest)crest.visible=job!=="ninja"&&job!=="mage"&&!customHat.has(job);
    mount(unit.rig.getObjectByName("head"),"guild-locks","locks-"+job+long,()=>locks(job,long),unit.accent);
    if(job==="ninja")dressNinja(unit,"locks-"+job+long);   // its contour waits for the hat, or for the first pose
  }
  if(unit.cape)mount(unit.cape,"guild-thread","thread-"+job,()=>embroidery(job),unit.accent);
}

// Re-cut the hair around a wardrobe hat or glasses, so the head never wears two hats at once.
export function fitHeadgear(unit,look){
  const head=unit.rig.getObjectByName("head"),hair=head?.getObjectByName("guild-locks"),job=unit.job;
  if(!hair||!Object.hasOwn(guilds,job))return;
  const long=unit.heroId==="noura",covered=!!look.covered,glasses=!!look.glasses;
  const key="locks-"+job+long+(covered?"-hat":"")+(glasses?"-lens":"");
  if(!shapes.has(key))shapes.set(key,locks(job,long,{covered,glasses}));
  hair.geometry=shapes.get(key);
  // A contour already on show follows at once. A new hero's first one waits for the pose, when its armour is on too.
  if(job==="ninja"){dressNinja(unit,key);if(unit.ninjaLook?.contour)traceContour(unit)}
  const crest=head.getObjectByName("crest");
  if(crest)crest.visible=!covered&&job!=="ninja"&&job!=="mage"&&!customHat.has(job);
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

// ---------------------------------------------------------------------------- the ninja
// Hood, fringe, scarf, sash and star are one vertex-coloured mesh per bone, as for every other hero.
// On top of those: one painted face plate and one dark contour for the whole figure.
const headRatio=1.28;
const night=0x281e42, violet=0x371d64, plum=0x4b2a86, lilac=0xc696ff, silver=0xcfcbe6, hairDark=0x1b1430, hairLit=0x3a2a63;
const mix=(a,b,t)=>a+(b-a)*t;

function tailor(){
  const kit=forge();
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
  // A closed blade of cloth or hair along a bent line, pointed at both ends. `out` is the way its flat side faces.
  function strand(from,bend,to,width,thick,tint,{tip=tint,out=null,root=.7,steps=6}={}){
    let last=null;
    for(let i=0;i<=steps;i++){
      const t=i/steps,q=1-t;
      const at=[0,1,2].map(k=>q*q*from[k]+2*q*t*bend[k]+t*t*to[k]);
      const along=unit([0,1,2].map(k=>2*q*(bend[k]-from[k])+2*t*(to[k]-bend[k])));
      const face=out??[at[0],0,at[2]],side=unit(cross(along,face)),up=unit(cross(side,along));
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
  // A folded four-point star lying in the x/y plane.
  function star(x,y,z,r,thick,turn=0){
    const ring=[];
    for(let k=0;k<8;k++){const a=turn+k*Math.PI/4,d=k%2?r*.34:r;ring.push([x+d*Math.sin(a),y+d*Math.cos(a),z])}
    for(let k=0;k<8;k++){
      const a=ring[k],b=ring[(k+1)%8],tint=k%2?silver:0x8f86bd;
      kit.triangle(a,[x,y,z+thick],b,tint);kit.triangle(b,[x,y,z-thick],a,tint);
    }
    for(const d of [-1,1])kit.jewel(x,y,z+d*thick*.75,r*.2,r*.2,thick*.75,lilac);
  }
  return {...kit,strand,star};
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

// [height, radius, shift back, half-width of the face opening in radians, colour]
const hoodRows=[
  [-.2,.47,-.05,1.08,violet],[-.06,.6,-.03,1.05,night],[.14,.675,-.01,1.02,violet],[.36,.7,0,1,violet],
  [.55,.7,.01,.9,violet],[.7,.685,.03,.68,violet],[.79,.66,.042,.46,violet],[.86,.63,.045,.24,violet],[.92,.6,.04,0,violet],
  [1.05,.475,0,0,violet],[1.17,.3,-.09,0,violet],[1.28,.13,-.2,0,violet],[1.36,0,-.32,0,violet]
];
function hood({quad,triangle}){
  const n=22,shell=inset=>hoodRows.map(([y,r,shift,open])=>Array.from({length:n+1},(_,k)=>{
    const a=open+k/n*(tau-2*open),fold=1+.018*Math.cos(a*7)*(y<.8?1:0),q=Math.max(0,r*fold-inset);
    // The hem climbs towards the back, so the star and the scarf tails stay in view.
    const hem=Math.max(0,.14-y)*.75*(1-Math.cos(a))/2;
    return [q*Math.sin(a),y+hem-(y>.9?inset:0),q*1.03*Math.cos(a)+shift];
  }));
  const outer=shell(0),inner=shell(.05);
  for(let i=1;i<hoodRows.length;i++){
    const tint=hoodRows[i][4];
    for(let k=0;k<n;k++){
      triangle(outer[i-1][k],outer[i-1][k+1],outer[i][k],tint);
      if(hoodRows[i][1])triangle(outer[i-1][k+1],outer[i][k+1],outer[i][k],tint);
      triangle(inner[i-1][k+1],inner[i-1][k],inner[i][k],0x120c22);
      if(hoodRows[i][1])triangle(inner[i][k+1],inner[i-1][k+1],inner[i][k],0x120c22);
    }
    if(hoodRows[i-1][3]){
      quad(inner[i-1][0],outer[i-1][0],outer[i][0],inner[i][0],night);
      quad(outer[i-1][n],inner[i-1][n],inner[i][n],outer[i][n],night);
    }
  }
  for(let k=0;k<n;k++)quad(inner[0][k],inner[0][k+1],outer[0][k+1],outer[0][k],night);
  // Silver piping around the opening, meeting under the forehead gem.
  const rim=hoodRows.findIndex(r=>!r[3]);
  for(const end of [0,n])for(let i=1;i<=rim;i++){
    const a=outer[i-1][end],b=outer[i][end],push=p=>[p[0]*1.015,p[1],p[2]+.012],from=push(a),to=push(b),d=[to[0]-from[0],to[1]-from[1],to[2]-from[2]];
    const w=.024,side=end?-1:1;
    const ring=p=>[[p[0]+side*w,p[1],p[2]],[p[0],p[1],p[2]+w*1.2],[p[0]-side*w,p[1],p[2]],[p[0],p[1],p[2]-w]];
    const low=ring(from),high=ring(to);
    for(let k=0;k<4;k++){
      const j=(k+1)%4,q=[low[k],low[j],high[j],high[k]];
      if(side>0)q.reverse();
      quad(...q,d[1]>0?silver:0x8f86bd);
    }
  }
  return outer[rim][0];
}
const stoneVertices=8*3;
function browGem({jewel},front){
  jewel(0,front[1]-.035,front[2]+.02,.128,.175,.07,silver);
  jewel(0,front[1]-.035,front[2]+.062,.088,.128,.07,lilac);
  jewel(0,front[1]-.005,front[2]+.104,.03,.05,.036,0xf3e6ff);
}
// covered: a wardrobe hat takes the place of the hood. glasses: the fringe lifts clear of the lenses.
function ninjaHead(long,{covered=false,glasses=false}={}){
  const kit=tailor(),{strand}=kit;
  // Fitted hair behind the face plate. It is the whole back of the head when the hood is off.
  const cap=covered?[[-.03,.4],[.12,.525],[.4,.56],[.66,.555],[.86,.45],[.99,.26],[1.04,0]]:[[-.03,.36],[.12,.48],[.4,.5],[.7,.47],[.84,0]];
  kit.lathe(0,0,-.07,.92,[[-.1,0,hairDark],...cap.map(([y,r],i)=>[y,r,i%2?hairDark:0x241a3f])],14);
  const front=covered?null:hood(kit);
  if(!covered)kit.star(0,.5,-.725,.24,.035);
  // Two layers of pointed fringe. Every tip stops above the eyes, only the outer locks fall past them.
  const top=covered?.66:.8,lift=glasses?.06:0;
  const z=(x,d)=>d*Math.sqrt(Math.max(.05,1-(x/.62)**2));
  for(const [x,tip,drop,w,layer] of [
    [-.4,-.47,.47,.1,0],[-.24,-.33,.53,.105,0],[-.07,-.13,.52,.1,0],[.1,.05,.55,.1,0],[.26,.31,.52,.105,0],[.41,.47,.46,.1,0],
    [-.31,-.24,.58,.08,1],[-.13,.0,.475,.085,1],[.05,.16,.57,.08,1],[.2,.4,.55,.085,1]
  ]){
    const deep=(covered?.5:.53)+layer*(covered?.02:.045);
    strand([x*.72,top,z(x*.72,deep-.04)],[x,top-.09,z(x,deep+(covered?.015:.05))],[tip,drop+lift,z(tip,deep+.02)],w,.034,layer?hairLit:hairDark,{tip:layer?plum:hairLit});
  }
  for(const d of [-1,1]){
    strand([d*.44,.68,.3],[d*.6,.3,.38],[d*.47,-.08-(long?.16:0),.42],.085,.045,hairDark,{tip:hairLit});
    strand([d*.47,.6,.2],[d*.63,.24,.26],[d*.58,.04-(long?.16:0),.32],.075,.04,hairLit,{tip:plum});
    if(covered)for(const [x,b,w] of [[.5,-.06,.13],[.34,-.14,.15],[.12,-.18,.15]])
      strand([d*x*.9,.6,-.3],[d*x*1.12,.2,-.62+x*.4],[d*x*1.05,b-(long?.2:0),-.6+x*.45],w,.07,x===.34?hairLit:hairDark,{tip:hairLit});
  }
  if(front)browGem(kit,front);
  const g=soften(kit.finish(),.25,front?3*stoneVertices:0);
  // Only the silver setting is inked. A line around the inner stones would cover them.
  g.userData.unlined=front?2*stoneVertices:0;
  return g;
}
// plated: a forged breastplate is worn. Its emblem and pauldrons take the place of the front folds, the clasp
// star and the light shoulder plates, and the scarf becomes a close collar above them.
function ninjaChest(plated=false){
  const kit=tailor(),{strand,star,lathe,jewel}=kit,wrap=0x6d2aa8,fold=0x8f45d0,shade=0x47197a;
  // Three soft turns of the scarf, each a closed ring that leans a little.
  const turns=plated?[[0,.215,-.01,.33,.05,shade],[-.01,.275,-.01,.335,.055,fold]]:[[0,.1,.01,.42,.085,shade],[.012,.185,.02,.41,.08,wrap],[-.01,.265,.01,.375,.07,fold]];
  for(const [x,y,z,r,h,tint] of turns)
    lathe(x,y,z,.96,[[-h*.7,r-.1,tint],[-h,r-.035,tint],[-h*.35,r+.03,tint],[h*.4,r+.025,tint],[h,r-.04,tint],[h*.6,r-.12,shade],[-h*.7,r-.1,shade]],18);
  // Its front fold drops to the clasp.
  if(!plated){
    strand([-.3,.17,.27],[-.08,.03,.5],[.13,-.24,.375],.13,.05,wrap,{tip:fold,out:[0,.25,1]});
    strand([.31,.19,.26],[.12,.06,.5],[-.1,-.17,.4],.11,.05,fold,{tip:wrap,out:[0,.25,1]});
  }
  // Twin tails stream off the back of the knot.
  jewel(0,.17,-.42,.12,.11,.09,fold);
  for(const d of [-1,1]){
    strand([d*.03,.2,-.4],[d*.34,.26,-.78],[d*(d>0?.78:.62),d>0?-.08:-.3,-1.2],.17,.035,d>0?wrap:fold,{tip:lilac,out:[d*.35,1,-.25],steps:9});
    strand([d*.03,.16,-.4],[d*.26,.02,-.7],[d*(d>0?.48:.42),-.42,-.98],.13,.03,shade,{tip:wrap,out:[d*.35,1,-.25],steps:7});
    // Light shoulder plates, clear of the arms' swing.
    if(!plated)lathe(d*.35,.075,0,1.12,[[-.08,0,night],[-.06,.155,night],[-.03,.17,silver],[0,.158,violet],[.075,.105,plum],[.105,0,plum]],9);
  }
  // Sash, knot and its two short ends.
  lathe(0,-.4,.005,.92,[[-.075,.39,violet],[-.07,.43,violet],[-.045,.448,silver],[-.025,.445,wrap],[.05,.445,wrap],[.07,.432,silver],[.08,.39,violet],[-.075,.39,violet]],18);
  jewel(.17,-.4,.41,.085,.085,.06,fold);
  strand([.17,-.4,.42],[.21,-.55,.5],[.13,-.78,.44],.06,.022,wrap,{tip:lilac,out:[0,.1,1]});
  strand([.18,-.4,.42],[.3,-.52,.46],[.31,-.7,.42],.055,.022,fold,{tip:lilac,out:[.2,.1,1]});
  // The guild star: a clasp on the chest and the large one carried on the back.
  if(!plated)star(.02,-.12,.45,.145,.035,.2);
  star(0,-.21,-.45,.36,.05,.42);
  return soften(kit.finish());
}

// A curved plate over the front of the head bone, painted once: skin, eyes, brows and the fitted mask.
function plateShape(){
  const across=16,up=10,position=[],uv=[],index=[];
  for(let j=0;j<=up;j++)for(let i=0;i<=across;i++){
    const u=i/across,v=j/up,a=(u*2-1)*1.25,chin=mix(.74,1,Math.min(1,v*2.1)**.7),r=.525*chin*(v>.8?1-(v-.8)*.25:1);
    position.push(r*Math.sin(a),-.07+.87*v,r*.93*Math.cos(a)+.012);uv.push(u,v);
    if(i<across&&j<up){const k=j*(across+1)+i;index.push(k,k+1,k+across+1,k+1,k+across+2,k+across+1)}
  }
  const g=new Geometry();
  g.setAttribute("position",new Attribute(new Float32Array(position),3));
  g.setAttribute("uv",new Attribute(new Float32Array(uv),2));
  g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
function paintFace(){
  const canvas=globalThis.document?.createElement?.("canvas"),c=canvas?.getContext?.("2d");
  if(!c)return null;   // simulation without a page
  canvas.width=canvas.height=512;
  const path=(...p)=>{c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=4)c.quadraticCurveTo(p[i],p[i+1],p[i+2],p[i+3]);c.closePath()};
  const skin=c.createLinearGradient(0,60,0,330);
  skin.addColorStop(0,"#a8705f");skin.addColorStop(.35,"#eeb596");skin.addColorStop(1,"#d99a80");
  c.fillStyle=skin;c.fillRect(0,0,512,512);
  // Shade under the hood and at the temples.
  for(const x of [0,512]){const g=c.createRadialGradient(x,240,30,x,240,150);g.addColorStop(0,"#2a1840");g.addColorStop(1,"#2a184000");c.fillStyle=g;c.fillRect(0,0,512,512)}
  for(const d of [-1,1]){
    c.save();c.translate(256,0);c.scale(d,1);
    // Drawn for one side, x grows outwards. The inner corner sits low, so the look stays fierce.
    const eye=()=>path(26,262, 48,212,92,194, 132,180,150,212, 150,268,112,284, 60,294,26,262);
    c.fillStyle="#8a4a55";path(22,268,60,200,96,184,150,168,164,212,156,280,112,294,56,302,22,268);c.globalAlpha=.35;c.fill();c.globalAlpha=1;
    eye();c.fillStyle="#fbf8ff";c.fill();
    c.save();eye();c.clip();
    const iris=c.createLinearGradient(0,190,0,290);
    iris.addColorStop(0,"#3d0f8a");iris.addColorStop(.42,"#a050ff");iris.addColorStop(1,"#e6c4ff");
    c.fillStyle="#2a0a5c";c.beginPath();c.ellipse(86,238,39,50,0,0,7);c.fill();
    c.fillStyle=iris;c.beginPath();c.ellipse(86,239,33,44,0,0,7);c.fill();
    c.fillStyle="#1a0638";c.beginPath();c.ellipse(86,236,13,22,0,0,7);c.fill();
    c.fillStyle="#c696ff";c.beginPath();c.ellipse(86,268,19,9,0,0,7);c.fill();
    c.fillStyle="#1c0d3a66";c.fillRect(0,180,200,24);
    c.restore();
    // Highlights are placed for one light, so they are not mirrored.
    c.fillStyle="#ffffff";c.beginPath();c.ellipse(86-d*13,220,11,14,0,0,7);c.fill();c.beginPath();c.ellipse(86+d*13,257,5,6,0,0,7);c.fill();
    // Upper lash with an outer flick, a thin lower lid, then the angled brow.
    c.fillStyle="#130a26";
    path(16,268, 40,204,92,184, 140,168,176,186, 162,192,160,204, 140,196,94,207, 54,218,28,262);c.fill();
    path(148,214,172,206,182,192,176,224,152,238);c.fill();
    c.strokeStyle="#3a1c3f";c.lineWidth=5;c.lineCap="round";c.beginPath();c.moveTo(52,284);c.quadraticCurveTo(96,298,138,270);c.stroke();
    c.fillStyle="#1b1230";path(18,212, 70,164,160,136, 172,138,166,150, 84,180,26,226);c.fill();
    c.restore();
  }
  // Fitted mask: a peak over the nose, falling to the jaw line.
  const mask=()=>{c.beginPath();c.moveTo(0,292);c.quadraticCurveTo(120,330,214,300);c.quadraticCurveTo(240,268,256,264);c.quadraticCurveTo(272,268,298,300);c.quadraticCurveTo(392,330,512,292);c.lineTo(512,512);c.lineTo(0,512);c.closePath()};
  const cloth=c.createLinearGradient(0,270,0,512);
  cloth.addColorStop(0,"#7d42bd");cloth.addColorStop(.4,"#55278f");cloth.addColorStop(1,"#28124c");
  mask();c.fillStyle=cloth;c.fill();
  c.save();mask();c.clip();
  c.fillStyle="#2b134f55";path(256,276,300,330,276,512,268,512,262,512,276,400,256,276);c.fill();
  c.lineCap="round";
  for(const d of [-1,1])for(const [y,bend,w] of [[350,30,7],[396,38,6],[438,30,5]]){
    c.strokeStyle="#2f155a99";c.lineWidth=w;c.beginPath();c.moveTo(256+d*52,y+8);c.quadraticCurveTo(256+d*130,y+bend,256+d*230,y-22);c.stroke();
    c.strokeStyle="#a56be255";c.lineWidth=2.5;c.beginPath();c.moveTo(256+d*56,y+14);c.quadraticCurveTo(256+d*130,y+bend+7,256+d*230,y-15);c.stroke();
  }
  c.restore();
  c.lineWidth=7;c.strokeStyle="#1e0d3a";mask();c.stroke();
  const map=new CanvasTexture(canvas);map.colorSpace=SRGB;map.anisotropy=4;return map;
}
// One inverted hull for the figure. Hood and scarf vertices are bound to their own bone inside the body's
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
// The plate, its texture and the hulls are shared by the ninjas on screen. The wardrobe closes one preview before it
// opens the next, so the last few that nobody wears stay ready. Older ones are freed.
const lent=new Map(),sparesKept=6;
function borrow(key,make){
  const kept=lent.get(key)??{item:make(),users:0};
  kept.users++;lent.set(key,kept);return kept.item;
}
function giveBack(key){
  const kept=lent.get(key);
  if(!kept||--kept.users)return;
  lent.delete(key);lent.set(key,kept);   // the newest spare goes last
  clearNinjaSpares(sparesKept);
}
export const ninjaSpares=()=>[...lent].filter(([,{users}])=>!users).map(([key])=>key);
// Frees the oldest spares beyond `keep`. Without a number all of them go, as when the drawing surface is lost.
export function clearNinjaSpares(keep=0){
  const spares=ninjaSpares();
  for(const key of spares.slice(0,Math.max(0,spares.length-keep))){lent.get(key).item?.dispose();lent.delete(key)}
}
export const ninjaLoans=()=>[...lent].filter(([,{users}])=>users).map(([key,{users}])=>[key,users]);
function dressNinja(unit,key){
  if(!globalThis.document)return;   // the party server poses heroes but never draws them, nor hands them back
  const head=unit.rig.getObjectByName("head"),chest=unit.rig.getObjectByName("chest"),hair=head?.getObjectByName("guild-locks");
  let body=null,skull=null;
  unit.rig.traverse(part=>{if(part.isSkinnedMesh){if(/_Body$/.test(part.name))body=part;if(/_Head$/.test(part.name))skull=part}});
  if(!hair||!body)return;
  hair.castShadow=true;
  for(const part of [hair,chest.getObjectByName("guild-collar")])inked(part.material);
  let look=unit.ninjaLook;
  if(!look){
    const map=borrow("face-paint",paintFace);
    const face=new Mesh(borrow("face-plate",plateShape),new Standard({map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.34,roughness:.85}));
    if(!map)face.material.color.set(0x55278f),face.material.emissive.set(0);
    inked(face.material);face.name="ninja-face";head.add(face);
    // Listed with the body's materials, so a hit lights the painted face as it did the skull underneath.
    Object.assign(face.material.userData,{owned:true,face:true,baseEm:face.material.emissive.clone(),baseEmI:face.material.emissiveIntensity});
    unit.mats.push(face.material);
    look=unit.ninjaLook={head,chest,stale:true,skull,body,face,contour:null,hair:"",key:"",plated:false};
    if(skull)skull.visible=false;
    head.scale.setScalar(headRatio);
  }
  look.hair="contour-"+unit.heroId+"-"+key;look.stale=true;
}
// Armour comes and goes at any time, so the chest bone itself is asked, once per pose.
function wearsPlate(chest){
  for(const part of chest.children)if(part.name==="gear-1")return true;
  return false;
}
function fitChest(unit){
  const look=unit.ninjaLook,plated=wearsPlate(look.chest);
  if(plated===look.plated)return;
  look.plated=plated;
  const key=plated?"collar-ninja-plated":"collar-ninja";
  if(!shapes.has(key))shapes.set(key,ninjaChest(plated));
  look.chest.getObjectByName("guild-collar").geometry=shapes.get(key);
  look.stale=true;
}
// Cut the contour once the outfit is settled: a new hero gets its hat and armour right after its hood.
function traceContour(unit){
  const look=unit.ninjaLook;
  if(!look)return;
  fitChest(unit);
  if(!look.stale)return;
  look.stale=false;
  const next=look.hair+(look.plated?"-plated":"");
  if(look.key===next)return;
  const {body,head,chest}=look,part=(bone,name)=>bone.getObjectByName(name).geometry;
  const hull=borrow(next,()=>contourShape(body,[["head",part(head,"guild-locks")],["chest",part(chest,"guild-collar")]]));
  if(look.contour)look.contour.geometry=hull;
  else{
    // The copy shares the live skeleton. `cpuDisplay` keeps it out of cloned reflections of the hero.
    const contour=look.contour=body.clone(false);
    contour.geometry=hull;
    contour.name="ninja-contour";contour.castShadow=contour.receiveShadow=false;contour.frustumCulled=false;contour.userData={cpuDisplay:true};
    contour.material=new Basic({color:0x0d0719,side:BackSide});contour.material.userData.owned=true;
    body.parent.add(contour);
  }
  if(look.key)giveBack(look.key);
  look.key=next;
}
// Around the animation step: clips own the head bone's scale, so it is handed back at 1 and enlarged afterwards.
// Every hero is posed before it is drawn, so a ninja that never visited the wardrobe gets its contour here.
export function ninjaPose(unit,after){
  if(!unit.ninjaLook)return;
  unit.ninjaLook.head.scale.setScalar(after?headRatio:1);
  if(after)traceContour(unit);
}
// Another hero takes over this rig, or the unit leaves for good.
export function undressNinja(unit){
  const look=unit.ninjaLook;if(!look)return;
  unit.ninjaLook=null;
  look.head.scale.setScalar(1);if(look.skull)look.skull.visible=true;
  const listed=unit.mats.indexOf(look.face.material);if(listed>=0)unit.mats.splice(listed,1);
  for(const part of [look.face,look.contour])if(part){part.removeFromParent();part.material.dispose()}
  for(const key of ["face-plate","face-paint",look.key])if(key)giveBack(key);
}
