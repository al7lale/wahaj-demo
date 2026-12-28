// Solar guild armor. Units match the original GLB chest and hand sockets.
// Geometry is immutable, shared across rounds. Every mesh owns its material,
// as individual hero loadouts, relics and boss variants tint independently.
import {
  Et as Geometry, yt as Attribute, We as Standard, ie as Color,
  at as DoubleSide, ne as Mesh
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
  if(job==="ninja"){
    if(!covered){
      lathe(0,0,-.06,1.04,[[.41,.746,deep],[.48,.793,0x8f47bc],[.56,.801,0x371d64],[.78,.734,0x29174b],[1,.441,0x402461],[1.13,0,deep]],10);
      jewel(0,.58,.786,.122,.146,.063,gem);
    }
    for(const side of [-1,1]){
      const end=side===1?1.3:-1.02;
      quad([0,.54,-.74],[side*.21,.4,-.78],[end,.12,-1.24],[end*.75,.35,-1.21],0x642793);
      quad([0,.54,-.755],[end*.75,.36,-1.22],[end,.13,-1.25],[end*.85,.43,-1.18],gem);
    }
    if(!covered)sun(0,.57,-.93,.273,4,gem);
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
  if(long||job==="samurai"||job==="ninja"){
    lathe(0,0,-.71,1.25,[[-.64,0,dark,.18],[-.15,.135,dark,.08],[.18,.18,glint],[.32,.14,dark],[.4,.15,gold],[.5,0,dark]],7);
  }
  return finish();
}

function armor(job){
  const {lathe,jewel,sun,quad,finish}=forge();
  const [enamel,stone,points]=guilds[job];
  const boss=job==="boss";
  const heavy=job==="heavy"||boss;
  const silk=job==="watar"||job==="ninja"||job==="mage"||job==="tayf";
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
  if(job==="ninja"){
    lathe(0,0,0,.94,[[.02,.31,deep],[.075,.36,0x7334a2],[.12,.37,0xd287ff],[.2,.32,0x562078]],10);
    for(const side of [-1,1]){
      const x=side*.54,z=side>0?-.68:-.82;
      quad([0,.17,-.23],[side*.17,.12,-.21],[x,-.09,z],[x-side*.14,-.17,z],0x7423aa);
      quad([0,.17,-.24],[side*.17,.12,-.22],[x,-.09,z-.01],[x-side*.05,-.11,z-.01],0xc07dff);
      jewel(x,-.108,z,.055,.09,.04,stone);
    }
    sun(0,.024,-.37,.19,4,stone);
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
    if(job==="mirror"||job==="tide"||job==="ninja"||boss){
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
