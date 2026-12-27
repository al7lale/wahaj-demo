// Environmental strikes replace an ordinary meteor roll. The server and solo
// game choose positions. A replica receives the same circles as combat warnings.
import {R as Vec} from "./three-runtime.js";

const omens={
  // Columns collapse along the old colonnade. Intervals allow sideways exits.
  gold:["سقوط الأعمدة","Falling pillars","#ffd77a",[[0,0,1.55,2],[3.6,0,1.45,2.55],[-3.6,0,1.45,2.55]]],
  snow:["تصدّع الجليد","Cracking ice","#7ceaff",[[0,0,2.25,2.6]]],
  volcano:["فوران الحمم","Lava vents","#ff9d36",[[0,0,1.48,1.85],[2.7,2,1.32,2.35],[2.7,-2,1.32,2.35]]],
  forest:["أشواك الغابة","Rising thorns","#dff291",[[0,0,1.25,1.9],[0,2.9,1.15,2.2]]],
  desert:["موجة الرمال","Sand surge","#ffc095",[[0,0,1.5,2],[3.3,0,1.48,2.65],[6.6,0,1.46,3.3]]]
};
export function edgeColor(owner) {
  if(typeof owner!=="string" || !owner.startsWith("land:"))return "#ff5a32";
  const key=owner.slice(5);
  return Object.hasOwn(omens,key)?omens[key][2]:"#ff5a32";
}

// Require an unobstructed escape in under three units, including hero clearance.
// Exclude unstable ground and other warning windows rather than stacking events.
function canEscape(layout,hero,areas) {
  const r=hero.radius||.5;
  const clear=p=>areas.every(a=>a.pos.distanceTo(p)>a.radius+r*.42+.16);
  if(clear(hero.pos))return true;
  const p=new Vec();
  for(let i=0;i<16;i++){
    const angle=i*Math.PI/8;
    for(let j=1;j<=12;j++){
      p.copy(hero.pos);
      p.x+=.25*j*Math.cos(angle);
      p.z+=.25*j*Math.sin(angle);
      if(!layout.contains(p,r+.06))break;
      if(clear(p))return true;
    }
  }
  return false;
}
export function strikes(realm,layout,players,seed,wave){
  if(!Object.hasOwn(omens,realm)||!players.length||!layout||layout.motion)return [];
  const angle=((seed^Math.imul(wave,2654435761))>>>0)*Math.PI/2147483648;
  const x=Math.cos(angle),z=Math.sin(angle);
  const hero=players[wave%players.length];
  const areas=[];
  for(const [u,v,radius,delay] of omens[realm][3]){
    const pos=new Vec(hero.pos.x+u*x-v*z,0,hero.pos.z+u*z+v*x);
    if(!layout.contains(pos,.4))continue;
    areas.push({pos,radius,delay});
    if(!players.every(p=>canEscape(layout,p,areas)))areas.pop();
  }
  return areas;
}
export function landscapeEvent(g){
  if(!Object.hasOwn(omens,g.realm))return null;
  if(g.phase!=="hunt" || g.training || g.challenge?.kind==="storm" ||
      g.telegraphs.some(t=>t&&!t.done) || (g.authoritative && !g.allowLandEvent))return "";
  const heroes=g.party?g.party.players.map(p=>p.hero).filter(h=>h.alive):[g.pilot()];
  const areas=strikes(g.realm,g.layout,heroes,g.stageSeed,g.wave);
  if(!areas.length)return "";
  const source={uid:"land:"+g.realm};
  for(const {pos,radius,delay} of areas)g.pushCircle(source,pos,radius,delay,g.threat(areas.length>1?8:11),g.realm==="desert"?5:2);
  return omens[g.realm][globalThis.document?.documentElement?.lang==="en"?1:0];
}
export function clearLandscapeEvent(g){
  if(Object.hasOwn(omens,g.realm))g.cancelThreats("land:"+g.realm);
}
