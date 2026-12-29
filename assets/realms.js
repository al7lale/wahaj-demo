import { Et as Geometry,yt as Attribute,ne as Mesh,We as Metal,at as DoubleSide,ie as Color } from "./three-runtime.js";
import {lit} from "./radiance.js";

export const kingdoms = {
  sky:["مملكة السماء","حارس الريح","#ffd378","#faffff","#609bdc","electric"],
  castle:["قصر اللعنة","طيف القصر","#df567f","#ffe7a5","#4b325d","fire"],
  ocean:["المدينة الغارقة","حارس المرجان","#22eac0","#ffd2b5","#096e88","water"],
  cavern:["كهوف البلّور","فارس البلّور","#8d71ff","#acfaff","#633a98","stone"],
  cosmic:["المدار المظلم","آكل النجوم","#af52ee","#ffce83","#221c55","electric"],
};
export const lateIds=Object.keys(kingdoms);

// Shared, double-sided facets. The center plane stays open for the character's face.
function regalia(id) {
  const vertices=[],colors=[];
  const [, ,light,tip,shadow]=kingdoms[id];
  function triangle(a,b,c,paint){
    vertices.push(...a,...b,...c);
    for(const color of [paint,shadow,tip])new Color(color).toArray(colors,colors.length);
  }
  for(const side of [-1,1]){
    const v=(x,y,z)=>[x*side,y,z];
    if(id==="sky"||id==="ocean"){
      for(let k=0;k<6;k++){
        const x=.16+k*.065, fin=id==="ocean";
        const end=v(fin?.75+.07*k:1.42-.09*k,fin?1.52-.21*k:2.23-.235*k,-.44);
        triangle(v(x,1.26-.085*k,-.08),v(x+.39,1.14-.07*k,-.2),end,light);
        triangle(v(x+.39,1.14-.07*k,-.2),v(.23,.99-.08*k,-.09),end,tip);
      }
    }
    if(id==="castle"){
      for(let i=0;i<5;i++){
        const x=.16+.085*i;
        triangle(v(x,1.31,-.04),v(x+.15,1.32,-.1),v(x+.32,.22+.39*(i%2),-.45),light);
      }
      triangle(v(.15,1.8,.04),v(.51,1.53,0),v(.54,2.27,-.1),light);
    }
    if(id==="cavern"){
      for(let i=0;i<4;i++){
        const base=v(.24+i*.08,1.08,-.12);
        const peak=v(.38+i*.21,2.34-.29*i,-.19);
        const mid=v(.55+i*.11,1.45,-.04);
        triangle(base,mid,peak,light);
        triangle(mid,v(.65+i*.11,1.3,-.24),peak,tip);
      }
    }
    if(id==="cosmic"){
      const pt=(a,r)=>v(Math.cos(a)*r,1.29+Math.sin(a)*r,-.18);
      for(let k=0;k<12;k++){
        const a=(k/12-.5)*Math.PI;
        triangle(pt(a,.91),pt(a+.24,.91),pt(a+.12,k%3? .78:1.17),light);
        triangle(pt(a,.91),pt(a+.23,.91),pt(a+.11,.98),tip);
      }
    }
  }
  const g=new Geometry();
  g.setAttribute("position",new Attribute(new Float32Array(vertices),3));
  g.setAttribute("color",new Attribute(new Float32Array(colors),3));
  g.computeVertexNormals();
  return g;
}
const shapes=new Map();
// Feathers and torn drapes, wet fins, cut crystal and star metal.
const robes={sky:"cloth",castle:"cloth",ocean:"leather",cavern:"metal",cosmic:"metal"};
export function mantle(unit,id) {
  if (!Object.hasOwn(kingdoms,id))return;
  if (!shapes.has(id))shapes.set(id,regalia(id));
  const [title,name,light]=kingdoms[id];
  const m=lit(new Metal({vertexColors:true,side:DoubleSide,emissive:light,emissiveIntensity:.21}),robes[id]);
  m.userData.owned=true;
  const detail=new Mesh(shapes.get(id),m);
  detail.name="realm-"+id;
  unit.root.add(detail);
  unit.mantle=detail;
  unit.originRealm=id;
  if(unit.enemyKind==="boss")unit.title=title+" · "+unit.title;
  else unit.name=(unit.shiny?"نادر ":"")+name;
}
export function drift(unit,clock) {
  if(!unit.mantle||!unit.alive)return;
  const phase=clock*2+unit.pos.x*.22;
  const air=unit.originRealm==="sky"||unit.originRealm==="ocean";
  unit.mantle.rotation.x=.14*Math.sin(phase*2);
  unit.mantle.rotation.z=unit.originRealm==="cosmic"?clock*.6:0;
  if(air && unit.enemyKind!=="boss"){
    const height=.28+.12*Math.sin(phase);
    unit.rig.position.y=height;
    unit.mantle.position.y=height;
  }
}
