import {forge} from "./insignia.js";
import {ne as Mesh,Qe as Group,De as Basic,We as Standard,at as DoubleSide} from "./three-runtime.js";
import {en} from "./locale.js";

export const venues=[
 {name:en?"Burning Eclipse":"حلبة الكسوف المشتعلة",realm:"volcano",shape:"octagon"},
 {name:en?"Drowned Oasis":"أطلال الواحة الغارقة",realm:"ocean",shape:"natural"},
 {name:en?"Black Ice Temple":"معبد الجليد الأسود",realm:"snow",shape:"hexagon"},
 {name:en?"Floating Sky":"ساحة السماء العائمة",realm:"cosmic",shape:"bridge"}
];
const cache=[];
function build(id){
 const {lathe,jewel,quad,finish}=forge();
 const glow=[0xff741a,0xffdd83,0x4fdcff,0xc9baff][id];
 const angle=i=>Math.PI*i/12;
 // Everything solid stays outside playable space, including the extended bridge ends.
 for(let i=0;i<24;i++){
   const a=angle(i),r=14.7+.76*Math.cos(i*2.1),x=Math.sin(a)*r,z=Math.cos(a)*r;
   if(id===0){
     lathe(x,-.68,z,1,[[0,2.5,0x731920],[.21,2.84,glow],[.27,2.37,0xff3608]],8);
     lathe(x,-.5,z,1,[[0,1.05,0x331e36],[.8,.8,0x601931],[.89,.81,glow],[1.3+(i%4)*.56,.22,0x301930,.5]],5);
     if(i%6===0)lathe(x,4,z,1,[[-1.24,0,glow],[-1.1,.62,glow],[-.96,.7,0x1c0b1a],[0,1.25,0x120a21],[.95,.69,glow],[1.2,0,glow]],16);
   }else if(id===1){
     if(i%2)continue;
     const h=1.4+i%5;
     lathe(x,-.65,z,1,[[0,1.14,0x25475f],[.74,1,0x39979b],[.87,.79,glow],[1,.55,0x795c54],[h,.46,0xc29568],[h+.16,.72,glow],[h+.49,.81,0xb67740]],10);
     jewel(x,h+.35,z,.18,.59,.18,glow);
   }else if(id===2){
     for(const j of [-1,0,1])lathe(x+j*.57,-.38,z,1,[[0,.59,0x080e2c],[.92,.47,0x154079],[1.7+i%3,.31,0x2193cf,j*.36],[2.8+i%3-Math.abs(j),0,glow,j*.53]],5);
   }else{
     if(i%3===0)lathe(x,-5,z,1,[[0,0,0x422375],[2,1.3,0x322557],[3.3,1.95,0x736996],[3.47,2.09,glow],[3.55,2.2,0x775398],[3.6,0,0x9680ba]],7);
     for(let k=0;k<4;k++)jewel(x*(1+k*.18),1+k*2.1+Math.sin(i*5+k),z*(1+k*.18),.045,.15,.045,k%2?glow:0xffffff);
   }
 }
 if(id===3)for(const side of [-1,1])for(const y of [0,.035])
   quad([-3,y,side*3.3],[3,y,side*3.3],[3,y,side*3.38],[-3,y,side*3.38],glow);
 const group=new Group();
 group.add(new Mesh(finish(),new Basic({vertexColors:true,side:DoubleSide})));
 if(id===1||id===2){
   const film=forge();
   film.lathe(0,.026,0,id===1?.84:1,[[0,0,0xafffff],[.001,9.9,id===1?0x42c5cc:0x387ffa]],24);
   for(let i=0;i<35;i++){
     const a=angle(i),r=2+(i*7%17)*.39,x=Math.cos(a)*r,z=Math.sin(a)*r;
     film.jewel(x,.036,z,.24,.008,.04,glow);
   }
   group.add(new Mesh(film.finish(),new Standard({vertexColors:true,roughness:.18,metalness:.28,transparent:true,depthWrite:false,side:DoubleSide,opacity:.38})));
 }
 return group;
}
export function decorate(g,id){
 g.sanctum?.removeFromParent();
 cache[id]??=build(id);
 g.sanctum=cache[id].clone();
 g.sanctum.scale.set(g.arenaMul(),1,g.arenaMul());
 g.scene.add(g.sanctum);
}
