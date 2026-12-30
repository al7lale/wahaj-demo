import {arcade} from "./radiance.js";
import {rigFor} from "./atmosphere.js";
// Geometry beyond the combat rim. One opaque batch per landscape, one for the guardian pair.
// Positions are arena-local, so changing arena size never rebuilds geometry.
import {
  Et as Geometry, yt as Attribute, De as Material, ne as Mesh, ie as Color,
  at as DoubleSide, R as Vector3, w_ as Loader
} from "./three-runtime.js";

const { sin, cos, PI } = Math, tau = PI * 2;
const colors = {
  // zenith, sky, horizon, fog, distant silhouettes, near ground, accent
  gold:    [0x355d96, 0xed9187, 0xffe8a3, 0xffc092, 0x926479, 0xbc7653, 0xffca57],
  snow:    [0x101337, 0x215692, 0x92ffef, 0x9bc8ec, 0x4468a1, 0x82c9e8, 0xc3ffff],
  volcano: [0x211329, 0x773143, 0xff803d, 0xa03c33, 0x352338, 0x261e34, 0xff681e],
  forest:  [0x123946, 0x539885, 0xfffeba, 0x76bc9c, 0x174256, 0x134d4f, 0x6bffcb],
  desert:  [0x312454, 0xb74f79, 0xffbb79, 0xf48c71, 0x702c58, 0xd37549, 0xfbd771],
  sky:     [0x273d9f, 0x69bdf5, 0xfffbd8, 0xe0efff, 0x8172be, 0x829dd4, 0xffe6a1],
  castle:  [0x100d32, 0x3f3864, 0xcd6583, 0x82638a, 0x261e3a, 0x3b3657, 0xffc47e],
  ocean:   [0x6cfaf1, 0x057e9e, 0x063660, 0x086987, 0x164867, 0x14616c, 0x64ffdd],
  cavern:  [0x130c28, 0x472367, 0x7f449e, 0x633990, 0x2b1646, 0x462568, 0xf595ff],
  cosmic:  [0x070a24, 0x292459, 0x7e44bc, 0x564399, 0x1c1542, 0x312854, 0x66f5ff],
  abyss:   [0x130c2a, 0x612f9e, 0xfe99f5, 0xa253be, 0x32204a, 0x41265a, 0xf6beff],
  mirage:  [0x170e3a, 0x7f4ba3, 0xffb599, 0xd283a5, 0x56365a, 0xad5f5d, 0xfbdfa1]
};

function rng() {
  let state = 211;
  return () => ((state = Math.imul(1664525, state) + 1013904223 >>> 0) / 4294967296);
}
function skyMap(texture, id) {
  const [top, mid, horizon] = colors[id].map(n => "#" + n.toString(16).padStart(6,"0"));
  const random = rng();
  const canvas = texture.image;
  const w = canvas.width = 1024, h = canvas.height = w / 2;
  const c = canvas.getContext("2d");
  c.scale(w / 2048, h / 1024);
  const sky = c.createLinearGradient(0,100,0,540);
  sky.addColorStop(0, top);
  sky.addColorStop(.71, mid);
  sky.addColorStop(.96, horizon);
  sky.addColorStop(1, horizon);
  c.fillStyle = sky;
  c.fillRect(0,0,2048,1024);
  if(id==="cosmic" || id==="sky"){
    const below=c.createLinearGradient(0,540,0,1024);
    below.addColorStop(0,horizon);
    below.addColorStop(.55,id==="cosmic"?"#171435":"#a8d4ff");
    below.addColorStop(1,id==="cosmic"?"#050422":"#fffbf4");
    c.fillStyle=below;
    c.fillRect(0,540,2048,484);
  }
  const night = ["snow","abyss","desert","mirage","castle","cosmic","cavern"].includes(id);
  if(id==="ocean"||id==="cosmic"){
    c.save();
    c.globalCompositeOperation="lighter";
    for(let k=0;k<42;k++){
      const u=random()*2048;
      if(id==="ocean"){
        const beam=c.createLinearGradient(0,100,0,500);
        beam.addColorStop(0,"#7dfefa44");
        beam.addColorStop(1,"#81f8fa00");
        c.fillStyle=beam;
        c.beginPath();c.moveTo(u,100);c.lineTo(u+30,100);
        c.lineTo(u-150,500);c.lineTo(u-244,500);c.fill();
      }else{
        const v=300+85*Math.sin(u*.009)+random()*100;
        const mist=c.createRadialGradient(u,v,0,u,v,146);
        mist.addColorStop(0,k%2?"#cf4ce832":"#208dff3a");
        mist.addColorStop(1,"#1d114900");
        c.fillStyle=mist;c.fillRect(u-146,v-146,292,292);
      }
    }
    c.restore();
  }
  if (night) {
    for(let j=0;j<670;j++){
      c.fillStyle = "rgba(255,255,255," + random() + ")";
      c.fillRect(random()*2048, random()*(id==="cosmic"?1024:420), 1.4,1.4);
    }
  }
  if(id === "snow" || id === "abyss"){
    for(let x=0;x<2048;x+=2){
      const t=x*tau/2048, y=335 + 33*sin(t*4)+18*sin(t*7);
      const veil=c.createLinearGradient(0,y-190,0,y+26);
      veil.addColorStop(0,"#5555ff00");
      veil.addColorStop(.86,id === "snow" ? "#57ffcdab" : "#ea94ffab");
      veil.addColorStop(1,"#80ffcf00");
      c.globalAlpha=.6+.22*sin(t*21)+.18*random();
      c.fillStyle=veil;
      c.fillRect(x,y-190,2,218);
    }
    c.globalAlpha=1;
  }
  // The sphere's equator faces -X at U=0 and -Z at U=.75.
  const x=1710, y=night ? 329 : 389, r=id === "desert" ? 46 : 28;
  if(id==="cosmic"){
    for(const [u,v,size] of [[1440,342,43],[1875,388,21],[510,315,79],[918,244,25],[237,368,41]]){
      const orb=c.createRadialGradient(u+size*.55,v-size*.68,0,u,v,size*1.05);
      orb.addColorStop(0,"#bddbff");orb.addColorStop(.43,"#a06bb6");
      orb.addColorStop(.9,"#230d40");orb.addColorStop(1,"#af70ff");
      c.fillStyle=orb;c.beginPath();c.arc(u,v,size,0,tau);c.fill();
      c.strokeStyle="#dcaaffbf";c.lineWidth=3;
      c.beginPath();c.ellipse(u,v,size*1.68,size*.23,-.27,0,PI);c.stroke();
    }
  }
  // Broad scattering glow around the light source, then a hot band at the horizon.
  const open=id!=="ocean"&&id!=="cavern";
  if(open){
    c.save();
    c.globalCompositeOperation="lighter";
    const halo=c.createRadialGradient(x,y+60,10,x,y+60,620);
    halo.addColorStop(0,horizon+(night?"5c":"8a"));halo.addColorStop(.45,horizon+"2a");halo.addColorStop(1,horizon+"00");
    c.fillStyle=halo;c.fillRect(x-620,0,1240,700);
    if(!night)for(let j=0;j<11;j++){
      // Long crepuscular shafts, wide and faint.
      const a=-2.75+j*.24+random()*.1,w=.022+random()*.035;
      const ray=c.createRadialGradient(x,y,30,x,y,560);
      ray.addColorStop(0,"#fff4d02e");ray.addColorStop(1,"#fff4d000");
      c.fillStyle=ray;c.beginPath();c.moveTo(x,y);
      c.lineTo(x+cos(a-w)*620,y+sin(a-w)*620);c.lineTo(x+cos(a+w)*620,y+sin(a+w)*620);c.fill();
    }
    c.restore();
  }
  if(open&&id!=="cosmic"&&id!=="sky")ridges(c,id,random);
  if(!open){texture.needsUpdate=true;return}
  const light=c.createRadialGradient(x,y,0,x,y,r*6);
  light.addColorStop(0,"#fffbd9");light.addColorStop(.165,"#fffbd9");
  light.addColorStop(.17,night ? "#e1cafe66" : "#fff79788");
  light.addColorStop(1,"#ffcc9300");
  c.fillStyle=light;c.fillRect(x-r*6,y-r*6,r*12,r*12);
  for(let j=0;j<(id==="cosmic"?0:60);j++){
    const u=random()*2048, v=220+random()*275;
    c.fillStyle=id === "volcano" ? "#30192b39" : "#fff2b41c";
    for(const d of [-2048,0,2048]){
      c.beginPath();c.ellipse(u+d,v,random()*65+20,random()*6+1,0,0,tau);c.fill();
    }
  }
  texture.needsUpdate=true;
}

// Three painted ranges fading into the haze. They sit behind the modelled
// skyline and wrap seamlessly, so distance costs no geometry or draw calls.
function ridges(c,id,random){
  const [,,horizon,fog,rock]=colors[id].map(n=>new Color(n));
  const mix=new Color();
  for(let layer=0;layer<3;layer++){
    const base=494+layer*13,high=[62,42,26][layer];
    const waves=[3+layer*2,7+layer*3,17+layer*5,31].map((n,i)=>[n,random()*tau,[.5,.27,.15,.08][i]]);
    mix.copy(horizon).lerp(fog,.35+layer*.2).lerp(rock,.16+layer*.17);
    c.fillStyle="#"+mix.getHexString();
    c.beginPath();c.moveTo(0,560);
    for(let x=0;x<=2048;x+=8){
      let h=0;
      for(const [n,phase,k] of waves)h+=k*(1-Math.abs(sin(x/2048*PI*n+phase)));
      c.lineTo(x,base-high*h);
    }
    c.lineTo(2048,560);c.fill();
    const veil=c.createLinearGradient(0,base-high,0,base+16);
    mix.copy(horizon);const tint="#"+mix.getHexString();
    veil.addColorStop(0,tint+"00");veil.addColorStop(1,tint+"66");
    c.fillStyle=veil;c.fillRect(0,base-high,2048,high+16);
  }
}

function batch(){
  const position=[], rgb=[], wind=[], palette=new Map();
  function tri(a,b,c,color,shade=1,motion=0){
    if(!palette.has(color)) palette.set(color,new Color(color));
    const tone=palette.get(color);
    for(const p of [a,b,c]){
      position.push(...p);
      rgb.push(tone.r*shade,tone.g*shade,tone.b*shade);
      wind.push(motion);
    }
  }
  function quad(a,b,c,d,...args){
    tri(a,b,c,...args);tri(c,d,a,...args);
  }
  // Horizontal ring loft. Positive lean offsets just the upper ring.
  function loft(x,y,z,r,h,to,color,n=6,lean=0,motion=0,depth=1,angle=0) {
    const at=(a,r,y,shift)=>[
      x+shift+r*(sin(a)*cos(angle)+cos(a)*depth*sin(angle)),y,
      z+r*(cos(a)*depth*cos(angle)-sin(a)*sin(angle))
    ];
    for(let j=0;j<n;j++){
      const a=j*tau/n+PI/n,b=a+tau/n;
      const A=at(a,r,y,0),B=at(b,r,y,0),C=at(b,to,y+h,lean),D=at(a,to,y+h,lean);
      const k=.77+.29*sin(a+angle+1.4);
      tri(A,B,C,color,k,motion);
      if(to>0){
        tri(A,C,D,color,k,motion);
        tri(C,D,[x+lean,y+h,z],color,1.18,motion);
      }
    }
  }
  function build(){
    const g=new Geometry();
    for(const [name,a,n] of [["position",position,3],["color",rgb,3],["wind",wind,1]])
      g.setAttribute(name,new Attribute(new Float32Array(a),n));
    g.computeBoundingSphere();
    return g;
  }
  return {tri,quad,loft,build};
}
function landscape(id,low){
  const {loft,quad,tri,build}=batch(), random=rng();
  const [,,,,rock,ground,glow]=colors[id];
  const snow=id==="snow" || id==="abyss", fire=id==="volcano", sand=id==="desert" || id==="mirage";
  const point=(a,r,y)=>[sin(a)*r,y,cos(a)*r];
  const scatter=(count,inner,width,fn)=>{
    for(let i=0;i<count;i++){
      const a=(i+random()*.35)*tau/count;
      const [x,,z]=point(a,inner+random()*width,0);
      fn(x,z,a,i);
    }
  };
  // Each outer realm has its own horizon silhouette. Floating regions leave
  // void below the rim instead of drawing the terrestrial foothills.
  if(id==="sky"){
    scatter(low?11:19,23,19,(x,z,a,i)=>{
      const y=2+random()*12,w=3+random()*4;
      loft(x,y-1.9*w,z,.21,1.9*w,w,rock,7,0,3);
      loft(x,y,z,w,.72,w*.93,0xeef9ff,7,0,3);
      loft(x,y+.72,z,w*.89,.32,w*.72,0x72cca1,7,0,3);
      // Tiers, fluted columns and a pyramidal pediment.
      const h=y+1;
      if(i%2===0){
        for(const dx of [-1.7,1.7])for(const dz of [-1.7,1.7]){
          loft(x+dx,h,z+dz,.42,4,.32,0xfff4da,7,0,3);
          loft(x+dx,h+3.43,z+dz,.53,.49,.57,glow,7,0,3);
        }
        loft(x,h+3.91,z,3.9,.46,4.12,glow,4,0,3);
        loft(x,h+4.37,z,4.12,2.62,0,0x498bbf,4,0,3);
        loft(x,h+6.88,z,.3,1.21,0,glow,5,0,3);
      }
      for(let j=-1;j<=1;j++){
        const u=x-sin(a)*(w-.32)+j*cos(a)*.49;
        const v=z-cos(a)*(w-.32)-j*sin(a)*.49;
        loft(u,-16,v,.17,16+y+.57,.41,j?0x75ddf1:0xf6ffff,6,0,4);
      }
      if(i%3===0){
        const bridge=(q,s)=>point(a+q,Math.hypot(x,z)+s,h+.06);
        for(let j=0;j<8;j++)
          quad(bridge(j*.04,-.95),bridge(j*.04,.95),bridge((j+1)*.04,.95),bridge((j+1)*.04,-.95),0xacfcff,1.18,3);
      }
    });
    scatter(low?18:36,19,36,(x,z,a,i)=>{
      const y=-8+random()*6;
      for(let j=0;j<3;j++){
        const u=x+j*3,v=z+cos(j*2)*2,r=3+random()*5;
        loft(u,y-3,v,.2,3,r,0xdcd8ff,7,0,5);
        loft(u,y,v,r,1.4+random()*1.8,1,0xfffaff,7,0,5);
      }
    });
    return build();
  }
  if(id==="cosmic"){
    scatter(low?14:23,18,14,(x,z,a,j)=>{
      const y=1+random()*11;
      loft(x,y-3,z,.12,3,2.1,rock,5,0,3);
      loft(x,y,z,2.12,.23,2.12,glow,5,0,3);
      loft(x,y+.23,z,2.12,.6,1.9,ground,5,0,3);
      if(j%3===0){
        // Fractured concentric stargates.
        const arc=(q,r)=>[x+cos(a)*cos(q)*r,y+4.45+sin(q)*r,z-sin(a)*cos(q)*r];
        for(let k=0;k<32;k++){
          const l=k*tau/32,r=(k+.95)*tau/32;
          quad(arc(l,3.67),arc(l,4.11),arc(r,4.11),arc(r,3.67),k%4?0x9e6ada:glow,1,3);
          quad(arc(l,3.44),arc(l,3.53),arc(r,3.53),arc(r,3.44),glow,1,3);
          if(k%4===0)tri(arc(l,4.12),arc(l+.19,4.12),arc(l+.09,5.22),0xf8b2ff,1,3);
        }
      }else{
        loft(x,y+.83,z,.93,6,.47,rock,4,0,3);
        loft(x,y+6.83,z,.47,1.72,0,0xea92ff,4,0,3);
      }
    });
    scatter(low?34:83,14.5,23,(x,z,a,j)=>{
      const y=random()*24-10;
      loft(x,y,z,.06,.9,.48,j%4?rock:glow,4,0,3);
      loft(x,y+.9,z,.48,.4,0,ground,4,0,3);
    });
    return build();
  }
  // Terrain includes the undercroft, with ridged dune crests or lake/river banks.
  let last;
  for(const radius of [12.66,14,18,21,25,32,40,46,52,60,68]){
    const ring=[];
    for(let k=0;k<72;k++){
      const a=k*tau/72;
      const u=radius<15 ? 0 : (radius-14)/40;
      const y=sand ? u*(3+3*sin(5*a+radius*.37)+1.9*cos(9*a+radius*.15)) :
        (snow && radius<32 ? 0 : u*(2.4*random()+3*sin(a*8)));
      ring.push(point(a,radius,-.012+y));
    }
    if(last) for(let k=0;k<72;k++){
      const q=(k+1)%72;
      const river=radius===21 && (fire||id==="forest");
      quad(last[k],ring[k],ring[q],last[q],river ? (fire ? glow : 0x42c8bd) : ground,
        river ? 1.3 : .84+.13*random()+.17*sin(k+radius*.62), river ? 2 : 0);
    }
    last=ring;
  }
  if(id==="castle"){
    const grey=0x5a506e;
    scatter(low?14:24,26,8,(x,z,a,i)=>{
      const h=8+random()*8+(i%5===0?8:0);
      loft(x,-3,z,4.5,h+3,3.37,ground,8);
      loft(x,h,z,3.46,.81,3.82,grey,8);
      loft(x,h+.81,z,3.92,h*.55,0,rock,8);
      loft(x,h*1.55+.7,z,.12,1.6,.06,glow,4);
      for(let j=-1;j<=1;j++){
        const u=a+j*.48,X=x-sin(u)*3.62,Z=z-cos(u)*3.62;
        loft(X,h-5,Z,.42,3,.42,j?glow:0xff476e,6,0,2);
        loft(X,h-2,Z,.42,.9,0,j?glow:0xff476e,6,0,2);
      }
    });
    for(let k=0;k<24;k++){
      const a=k*tau/24,b=(k+1)*tau/24;
      const [x,,z]=point(a,19,0);
      loft(x,-.3,z,.57,6,.46,grey,6);
      loft(x,5.7,z,.68,2.6,0,rock,6);
      for(let j=0;j<8;j++){
        const arc=(u,d)=>point(a+(b-a)*u,19,3.2+2.98*(1-Math.abs(2*u-1)**1.4)+d);
        quad(arc(j/8,0),arc(j/8,.5),arc((j+1)/8,.5),arc((j+1)/8,0),grey);
      }
      loft(x*.968,2.4,z*.968,.24,.53,.18,glow,6,0,2);
    }
    scatter(low?21:43,13.8,4,(x,z,a,i)=>{
      const h=.61+random()*.96;
      loft(x,0,z,.56,h,.49,grey,4,.16,0,.43,a);
      loft(x+.16,h,z,.5,.36,0,rock,4,.05,0,.4,a);
      if(i%3===0){
        loft(x,h+.6,z,.04,.65,.34,0x98f3ff,7,0,3);
        loft(x,h+1.25,z,.34,.42,0,0xe9eaff,7,0,3);
      }
    });
    return build();
  }
  if(id==="ocean"){
    scatter(low?18:31,22,11,(x,z,a,i)=>{
      const h=3+random()*10;
      loft(x,-2,z,1.46,h+2,.99,0x337b83,10);
      loft(x,h,z,1.44,.76,1.48,rock,7);
      loft(x,h+.76,z,1.49,.39,.84,0x659e77,7);
      if(i%4===0)loft(x,h+1.1,z,.21,3.2,.89,glow,6,.62,1);
    });
    scatter(low?27:55,13.6,6,(x,z,a,i)=>{
      const h=.61+random()*1.56;
      if(i%3===1){
        for(let j=-1;j<=1;j++){
          loft(x+j*.21,0,z,.19,h*1.5,0,0x32ca96,5,j*.49,1);
        }
      }else{
        const tint=[0xfb6472,0xff9b71,0x995aed,0x60eac8][i%4];
        loft(x,0,z,.19,h,.081,tint,6,0,1);
        for(const j of [-1,1]){
          loft(x,h*.37,z,.14,h*.26,.091,tint,5,j*.48,1);
          loft(x+j*.48,h*.63,z,.092,h*.42,.064,tint,5,j*.054,1);
          loft(x+j*.534,h*1.05,z,.07,.2,0,glow,5,0,1);
        }
      }
      if(i%2)loft(x,h,z,.083,.11,0,glow,6,0,7);
    });
    scatter(low?5:11,16,6,(x,z,a,i)=>{
      const y=3+random()*7;
      for(let j=0;j<7;j++){
        const u=x+sin(j*1.2)*1.2,v=y+cos(j*1.43),w=z+j*.52;
        const tint=i%2?0xffbc71:glow;
        quad([u-.38,v,w],[u,v+.14,w],[u+.26,v,w],[u,v-.14,w],tint,1,6);
        tri([u-.29,v,w],[u-.57,v+.21,w],[u-.57,v-.21,w],tint,1,6);
      }
    });
    return build();
  }
  if(id==="cavern"){
    scatter(low?36:61,23,9,(x,z,a,i)=>{
      const h=8+random()*18;
      loft(x,-3,z,5.4,h+3,3.32,rock,7);
      loft(x,h,z,3.32,7,8,ground,7);
      loft(x*.81,24,z*.81,1.1,-random()*17,0,0x713890,6);
      if(i%5===0)loft(x*.74,0,z*.74,1.26,23,.37,0x64adff,6,0,4);
    });
    scatter(low?18:35,14,5,(x,z,a,i)=>{
      for(let j=-1;j<=1;j++){
        const h=1.2+random()*6;
        const tint=[0x744ae5,0x4696f0,0xae4adc][(i+j+3)%3];
        loft(x+j*.62,-.4,z,.63,h,.46,tint,6,j*.79,2);
        loft(x+j*1.41,h-.4,z,.46,1.45,0,i%2?glow:0x64ffff,6,j*.31,2);
      }
      if(i%2)loft(x,7+random()*6,z,.21,1,0,glow,4,0,3);
    });
    return build();
  }
  scatter(low?20:36,42,13,(x,z,a,j)=>{
    const h=9+random()*17;
    if(fire && j%4===1){
      loft(x,-4,z,14,h,3,rock,9);
      loft(x,h-4,z,3.1,.6,2,glow,9,0,2);
      for(let n=0;n<3;n++){
        const v=a+PI+(n-1)*.47;
        const p=(r,o,y)=>[x+sin(v)*r+o*cos(v),y,z+cos(v)*r-o*sin(v)];
        quad(p(3.1,-.5,h-4),p(3.1,.5,h-4),p(14.3,1,-4),p(14.3,-1,-4),glow,1,2);
      }
    } else if(sand){
      loft(x,-4,z,9,h*.8,5,rock,7);
      loft(x,h*.8-4,z,5.3,1,5.1,ground,7);
    } else {
      loft(x,-4,z,12,h*.7,3.6,rock,7);
      loft(x,h*.7-4,z,3.6,h*.3,0,snow ? 0xe0f6ff : rock,7);
    }
  });
  if(id==="gold"){
    // Eight angled tiers, vaulted arcade, forked standards, and lit palace spires.
    const cream=0xffd09a,shadow=0xb75f43;
    for(let j=0;j<32;j++){
      const a=j*tau/32+tau/64, b=a+tau/32;
      const wall=(r,y,s,h,c,k=1)=>quad(point(a,r,y),point(b,r,y),point(b,s,h),point(a,s,h),c,k);
      for(let l=0;l<4;l++){
        const r=17+l, y=.6*l;
        wall(r,y,r,y+.6,shadow);
        wall(r,y+.6,r+1,y+.6,cream);
      }
      const [x,,z]=point(a,21,0);
      loft(x,0,z,.64,6,.44,cream,8);
      loft(x,5.6,z,.72,.44,.76,glow,8);
      wall(21,7.98,21,8.35,glow);
      wall(21,8.35,21.6,8.35,cream);
      for(let n=0;n<8;n++){
        const arc=u=>point(a+(b-a)*(.5-.5*cos(u)),21,6+1.86*sin(u));
        const A=arc(n*PI/8),B=arc((n+1)*PI/8);
        quad(A,B,[B[0],8,B[2]],[A[0],8,A[2]],cream,.84+.12*cos(a));
      }
      if(j%2===1){
        const f=(u,y)=>point(a+u,20.2,y);
        quad(f(-.04,8.38),f(.04,8.38),f(.04,5),f(-.04,5),0xb71b45,1,1);
        tri(f(-.04,5),f(.04,5),f(0,4),glow,1,1);
        quad(f(0,7.6),f(.026,6.4),f(0,5.7),f(-.026,6.4),glow,1.4,1);
      }
    }
    scatter(low?28:68,31,11,(x,z,a,j)=>{
      const h=6+random()*9+(j%6===0?7:0);
      loft(x,-4,z,2.6,h+4,2.4,0xbf7863,6);
      loft(x,h,z,2.6,.6,2.6,cream,6);
      loft(x,h+.6,z,2.7,4,0,j%6===0 ? glow : 0x773454,6);
    });
    scatter(10,14,.6,(x,z)=>{
      loft(x,0,z,.45,1.2,.21,shadow);
      loft(x,1.2,z,.23,.42,.61,glow);
      loft(x,1.62,z,.34,.81,0,0xff9025,6,0,2);
      loft(x,1.64,z,.39,.42,0,0xfff4a9,6,0,2);
    });
  } else if(snow){
    scatter(low?30:78,22,15,(x,z)=>{
      const h=3+random()*6;
      loft(x,-1,z,.47,h*.45+1,.24,rock,5);
      for(let j=0;j<3;j++){
        const w=h*(.23-j*.038),y=h*(.19+.19*j);
        loft(x,y,z,w,h*.43,0,0x184c65,6);
        loft(x,y+h*.07,z,w*.97,h*.38,0,0xe1faff,6);
      }
    });
    scatter(12,14.2,3,(x,z)=>{
      for(let j=0;j<4;j++){
        const h=1+random()*4,dx=x+random()*1.5;
        loft(dx,0,z,.47,h,.34,j%2?0x3cadff:glow,5,.42);
        loft(dx+.42,h,z,.34,.8,0,glow,5,.12);
      }
    });
    for(let i=-2;i<=2;i++){
      const x=i*4,z=-28+Math.abs(i)*2,h=12-Math.abs(i)*2;
      loft(x,-1,z,3.1,h+1,2.2,0x4d6093,8);
      loft(x,h,z,2.7,.6,2.6,0xf4fcff,8);
      loft(x,h+.6,z,2.7,6,0,rock,8);
      for(let j=-1;j<=1;j++)loft(x+j,h-4,z+2.56,.31,2,.34,glow,4);
    }
  } else if(fire){
    scatter(low?35:76,14.2,13,(x,z,a,i)=>{
      const h=1+random()**2*8;
      const r=.55+random()*.8;
      loft(x,-2,z,r,h+2,r*.82,rock,6,.2);
      if(i%3===0){
        loft(x+.2,h,z,r*.85,.13,r*.85,glow,6,0,2);
        loft(x+.2,h+.13,z,r*.85,.55,r*.7,rock,6);
      }
    });
    scatter(low?15:36,18,16,(x,z,a,i)=>{
      const y=4+random()*10;
      loft(x,y,z,0,1.4,.68,rock,5,0,3);
      loft(x,y+1.4,z,.68,.12,.68,glow,5,0,3);
      loft(x,y+1.52,z,.68,.54,.47,rock,5,0,3);
    });
    // Glow spilling through fractured basalt shelves.
    for(let j=0;j<12;j++){
      const a=j*tau/12+.12;
      let left=point(a,12.7,.012), right=point(a+.008,12.7,.012);
      for(let i=1;i<=5;i++){
        const u=a+random()*.14;
        const l=point(u,12.7+i*1.2,.008), r=point(u+.019*i,12.7+i*1.2,.008);
        quad(left,l,r,right,glow,1.4,2);
        left=l;right=r;
      }
    }
  } else if(id==="forest"){
    scatter(low?21:42,15.5,19,(x,z,a,i)=>{
      const y=8+random()*9, r=1+random()*1.5;
      loft(x,-1.8,z,r*1.45,y+1.8,r*.57,0x482139,8,1.5);
      for(let j=0;j<5;j++){
        const b=a+j*tau/5;
        loft(x+1.5*sin(b),-.14,z+1.5*cos(b),1.04,3,.05,0x622f43,5,.1);
        const u=x+1.5+sin(b)*3, v=z+cos(b)*3, height=y+j*.52-2;
        const tint=[0x0f5751,0x268062,0x41ae65,0x79c85d,0x9dd865][j];
        loft(u,height,v,.25,2.4,4.6,tint,7,.5,1);
        loft(u+.5,height+2.4,v,4.6,2.5,.86,tint,7,.5,1);
        loft(u,height-3,v,.05,4,.13,0x82d857,4,0,1);
        loft(u,height-3.37,v,.16,.48,.07,glow,5,0,1);
      }
    });
    scatter(low?28:80,13.1,3,(x,z,a,i)=>{
      const h=.2+random()*.96, cap=i%2 ? 0xeb8afa : glow;
      loft(x,0,z,.18,h,.1,0xf2ffe2,5);
      loft(x,h,z,h*.59,h*.47,.08,cap,7,.1,2);
      for(let j=0;j<4;j++)
        loft(x,.02,z+j*.05,.23,h*(.4+random()),0,0x20cb78,4,random()*1.5-.75,1);
    });
    for(const x of [-24,24]){
      loft(x,-1,-8,5,10,4,rock,8);
      for(let i=-3;i<=3;i++)
        loft(x-Math.sign(x)*3.68,-1,-8+i,.85,10.2,.66,i%2 ? glow : 0x44ceff,6,0,4);
    }
  } else {
    // Tomb complexes linked by half-buried processional roads.
    for(const a of [0,2,3.74,4.6]){
      const [x,,z]=point(a,37,0);
      for(let j=0;j<7;j++)loft(x,j*2-3,z,13-j*1.76,2.1,12-j*1.76,ground,4,0,0,1,a);
      loft(x,11,z,2.1,3,0,glow,4,0,0,1,a);
    }
    scatter(15,15.3,6,(x,z,a,i)=>{
      const h=i%3===1 ? 8+random()*3 : 1+random()*3;
      loft(x,-1,z,1.55,2,1.42,rock,4,0,0,1,a);
      loft(x,1,z,1,h,.71,0x9e5344,4,0,0,1,a);
      for(let j=0;j<3;j++)loft(x,h+j*.3,z,.84,.13,.84,glow,4,0,0,1,a);
      loft(x,h+1,z,.71,1.7,0,i%3===1 ? glow : rock,4,0,0,1,a);
    });
    for(let j=0;j<8;j++){
      const x=-20+j*.38,z=-8+j*1.3,h=2+2*sin(j*.42);
      loft(x,-.8,z,.38,h,.2,0xf4c995,6,1);
      loft(x+1,h-.8,z,.2,1.3,0,0xf4c995,6,1.2);
    }
  }
  return build();
}

// The source GLB is authorable in Blender. Fold its individual objects into a
// single vertex-colored mesh for both sides of the gate, including lighting.
async function guardians() {
  const {scene} = await new Loader().loadAsync(new URL("../models/guardian.glb",import.meta.url).href);
  scene.updateMatrixWorld(true);
  const {tri,build}=batch();
  const p=new Vector3();
  scene.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const {index,attributes}=mesh.geometry;
    const count=index?.count ?? attributes.position.count;
    for(const angle of [PI*1.25-.22,PI*1.25+.22]){
      const get=i=>{
        p.fromBufferAttribute(attributes.position,index?index.getX(i):i).applyMatrix4(mesh.matrixWorld);
        return [(16-p.z)*sin(angle)-p.x*cos(angle),p.y,(16-p.z)*cos(angle)+p.x*sin(angle)];
      };
      for(let j=0;j<count;j+=3){
        const i=index?index.getX(j):j;
        p.fromBufferAttribute(attributes.normal,i).transformDirection(mesh.matrixWorld);
        const shade=.77+.41*p.y+.28*p.x+.2*p.z;
        tri(get(j),get(j+1),get(j+2),mesh.material.color.getHex(),shade);
      }
    }
    mesh.geometry.dispose();
    mesh.material.dispose();
  });
  return build();
}

function landscapeMaterial(){
  const time={value:0};
  const haze={value:new Color("#ffffff")}, mist={value:.5};
  const material=new Material({vertexColors:true,side:DoubleSide,toneMapped:false});
  // Cut away scenery on the near side of the arena when looking inward.
  // No camera transforms, extra render passes, transparent layers or raycasts.
  material.onBeforeCompile=shader=>{
    shader.uniforms.landTime=time;
    shader.uniforms.landHaze=haze;
    shader.uniforms.landMist=mist;
    const vary="varying vec3 landPoint; varying float landPulse;\n";
    shader.vertexShader=vary+"uniform float landTime; attribute float wind;\n"+shader.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
      float phase=landTime*1.9+position.x*.7+position.z*.38;
      landPulse=1.;
      if(wind==1.) transformed.x+=sin(phase+position.y*.93)*.17;
      if(wind==2.) landPulse=1.28+.45*sin(phase*2.+position.y*1.7);
      if(wind==3.) transformed.y+=sin(landTime*1.55+position.x*.13+position.z*.09)*.48;
      if(wind==4.) landPulse=1.17+.34*sin(phase+position.y*3.);
      if(wind==5.) transformed.x+=4.*sin(landTime*.26+position.z*.025);
      if(wind==6.){
        transformed.x+=2.7*sin(landTime*.52+position.z*.2);
        transformed.y+=.26*sin(landTime*1.9+position.z*.4);
      }
      if(wind==7.) transformed.y+=mod(landTime*.91+abs(position.x),12.);
      landPoint=(modelMatrix*vec4(transformed,1.)).xyz;`
    );
    shader.fragmentShader=vary+"uniform vec3 landHaze; uniform float landMist;\n"+shader.fragmentShader.replace(
      "#include <color_fragment>",
      `#include <color_fragment>
      if (landPoint.y > .035 && dot(cameraPosition.xz-landPoint.xz,landPoint.xz)>-8.) discard;
      diffuseColor.rgb*=landPulse;
      // Low mist pools between the ranges and lifts distant feet off the ground.
      float landRange=length(landPoint.xz);
      float landLow=exp(-max(landPoint.y+.6,0.)*.2)*smoothstep(15.,44.,landRange);
      float landSun=.5+.5*dot(normalize(landPoint.xz+vec2(1e-4)),vec2(-.51,-.86));
      diffuseColor.rgb*=.93+.2*landSun*smoothstep(0.,14.,landPoint.y);
      diffuseColor.rgb=mix(diffuseColor.rgb,landHaze,landLow*landMist);`
    );
  };
  return {material,time,haze,mist};
}

// The apparition is rooted at the first reported boss position, never follows
// an attacker and has no collisions. Keep its center clear for attack cues.
function arrival(id){
  const {quad,tri,loft,build}=batch(), [,,,,stone,,accent]=colors[id];
  const at=(r,a)=>[sin(a)*r,.065,cos(a)*r];
  for(let j=0;j<36;j++){
    const a=tau*j/36,b=a+tau/39;
    quad(at(1.66,a),at(1.66,b),at(1.78,b),at(1.78,a),accent,1.6);
    if(j%3===0)tri(at(1.85,a-.1),at(1.85,a+.1),at(2.25,a),accent,1.2);
  }
  if(id==="gold"||id==="castle"){
    for(const x of [-1.95,1.95]){
      loft(x,0,1.35,.37,3.5,.24,accent,8);
      for(const y of [.3,3.21])loft(x,y,1.35,.44,.21,.44,stone,8);
    }
    for(let j=0;j<16;j++){
      const arch=(i,r)=>[r*cos(i*PI/16),3.5+r*sin(i*PI/16),1.35];
      quad(arch(j,2.2),arch(j,1.69),arch(j+1,1.69),arch(j+1,2.2),j%2?accent:0xfff0c6);
    }
  }else{
    for(let j=0;j<=10;j++){
      const a=(j-5)*PI/10,x=2.35*sin(a),z=2.35*cos(a);
      const h=1.45+cos(a)*1.7+.55*cos(j*PI);
      if(id==="volcano"||id==="cosmic"){
        loft(x,0,z,.26,h,0,accent,5,.42*sin(a));
        loft(x,h+.4,z,.18,.42,0,0xffeca7,4);
      }else if(id==="forest"||id==="ocean"){
        loft(x,0,z,.19,h,.06,stone,6,-x*.34);
        loft(x*.66,h,z,.35,.9,0,accent,5,-x*.28);
      }else if(id==="desert"||id==="mirage"||id==="sky"){
        loft(x,0,z,.39,h,.26,stone,4);
        loft(x,h,z,.26,.66,0,accent,4);
      }else{
        loft(x,0,z,.44,h,0,j%2?accent:0xfffcff,5,.54*sin(a));
      }
    }
  }
  return build();
}

export function createHorizon(scene,sky,ground,arena){
  const {material,time,haze,mist}=landscapeMaterial();
  const flash=new Material({vertexColors:true,transparent:true,depthWrite:false,side:DoubleSide,toneMapped:false});
  let portal, since=0, bossSeen=false;
  let current="", low=false, vista, pair;
  let detail,enhanced=true,fog=rigFor("gold").fog;
  const refresh=()=>{
    const id=current||"gold";
    if(vista){
      arena.remove(vista);
      vista.geometry.dispose();
    }
    vista=new Mesh(landscape(id,low),material);
    vista.name="Horizon "+id;
    arena.add(vista);
    if(detail){arena.remove(detail);detail.geometry.dispose()}
    detail=new Mesh(arcade(batch,id,low),material);
    detail.visible=enhanced;
    arena.add(detail);
    if(pair)pair.visible=id==="gold";
  };
  // The undercroft is also visible between bridges and around narrow arenas.
  // Keep its original repeat and shadow reception, replace the bright turf.
  const map=ground.material.map, brush=map.image.getContext("2d"), random=rng();
  brush.fillStyle="#dfdfdf";
  brush.fillRect(0,0,512,512);
  for(let i=0;i<1000;i++){
    brush.fillStyle=random()<.5?"#ffffff35":"#44444425";
    brush.fillRect(random()*512,random()*512,2+random()*31,.5+random()*2.5);
  }
  map.needsUpdate=true;
  ground.position.y=-.6;
  sky.material.toneMapped=false;
  function biome(key){
    const next=Object.hasOwn(colors,key)?key:"gold";
    sky.material.color.set(0xffffff);
    ground.material.color.setHex(colors[next][5]).multiplyScalar(.4);
    ground.visible=next!=="cosmic"&&next!=="sky";
    scene.fog.color.setHex(colors[next][3]);
    haze.value.setHex(colors[next][3]).lerp(new Color(colors[next][2]),.35);
    fog=rigFor(next).fog;
    if(next!==current){
      current=next;
      skyMap(sky.material.map,current);
      refresh();
    }
  }
  biome("gold");
  guardians().then(g=>{
    pair=new Mesh(g,material);
    pair.name="Solar sentinels";
    pair.visible=current==="gold";
    arena.add(pair);
  }).catch(()=>console.warn("Optional gate statues unavailable"));
  return {
    update(t,motion,phase,bossPos){
      if(phase!=="boss")bossSeen=false;
      if(phase==="boss" && bossPos && !bossSeen){
        bossSeen=true;
        since=t;
        if(!portal){
          portal=new Mesh(arrival(current),flash);
          portal.name="Boss arrival";
          scene.add(portal);
        }
        portal.position.set(bossPos.x,0,bossPos.z);
        portal.rotation.y=Math.atan2(bossPos.x,bossPos.z);
      }
      if(portal){
        const f=(t-since)/1.65;
        if(!bossSeen||f>=1){
          scene.remove(portal);
          portal.geometry.dispose();
          portal=null;
        }else{
          flash.opacity=.8*Math.min(1,2*(1-f));
          portal.scale.y=motion?.03+.97*Math.min(1,f*5):1;
        }
      }
      time.value=motion?t:0;
      material.color.copy(sky.material.color);
      mist.value=enhanced?.62:0;
      scene.fog.near=(enhanced?fog[0]:15)*arena.scale.x;
      scene.fog.far=(enhanced?fog[1]:72)*arena.scale.x;
    },
    enhance(value){enhanced=value;detail.visible=value},
    // The piece that appears with the first guardian, for whoever links the programs early.
    herald(){return new Mesh(arrival(current),flash)},
    quality(level){
      const next=level==="low";
      if(low!==next){low=next;refresh()}
    },
    biome
  };
}

