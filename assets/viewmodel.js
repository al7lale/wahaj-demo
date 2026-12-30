import {M0 as Scene,kt as Camera,Qe as Group,ne as Mesh,Dt as Box,We as Metal,H0 as Sky,Nr as Sun} from "./three-runtime.js";
import {lit} from "./radiance.js";
import {dyeScythe,signatureWeapon} from "./arts.js";
import {weaponShape} from "./seats.js";

// The scythe in these hands is a second one: it takes the skin and element of the one the hero carries, when they change.
function followDye(weapon,hero){
  if(weapon.name!=="eclipse-scythe")return;
  const worn=weaponShape(hero.grip)?.userData.dye,mine=weapon.userData.dye,skin=worn?.skin??null,element=worn?.element??null;
  if(skin!==(mine?.skin??null)||element!==(mine?.element??null))dyeScythe(weapon,{skin,element});
}
// Separate depth buffer. Never reparent a socket or mutate a combat rig.
export function createHands() {
  const scene = new Scene(), camera = new Camera(62,1,0.02,5);
  const arm = new Group(), key = new Sun("#fff4db",2.4);
  key.position.set(-2,4,2);
  scene.add(arm,key,new Sky("#fff2db","#cc9573",1.7));
  const box = new Box(), brass = lit(new Metal({color:"#f4b553"}),"metal"),
    leather = lit(new Metal({color:"#45283a"}),"leather"), plate = lit(new Metal({color:"#365269"}),"metal");
  function part(material,x,y,z,w,h,d) {
    const m=new Mesh(box,material);
    m.position.set(x,y,z);
    m.scale.set(w,h,d);
    arm.add(m);
    return m;
  }
  part(plate,0,-.13,.135,.127,.12,.275).rotation.x=.78;
  part(brass,0,-.073,.077,.145,.14,.038).rotation.x=.78;
  part(leather,0,0,0,.13,.16,.13);
  for(let i=0;i<4;i++) part(i===1?brass:plate,-.036,.055-i*.038,-.016,.10,.033,.133);
  part(leather,-.07,.04,.024,.05,.06,.102).rotation.z=.5;
  let weapon, style, job;
  return (renderer,hero,aspect)=>{
    const next=hero.style||"sword";
    if(next!==style||hero.job!==job) {
      if(weapon) {
        const materials=new Set();
        weapon.traverse(o=>{if(o.material) materials.add(o.material)});
        materials.forEach(m=>m.dispose());
        arm.remove(weapon);
      }
      style=next;job=hero.job;
      weapon=signatureWeapon(hero,style);
      weapon.position.set(0,0,0);
      weapon.rotation.set(0,-.25,0);
      weapon.scale.setScalar(style==="staff"?.22:style==="star"?.55:.29);
      arm.add(weapon);
    }
    followDye(weapon,hero);
    if(camera.aspect!==aspect){camera.aspect=aspect;camera.updateProjectionMatrix()}
    const attack=hero.swing, spear=style==="spear", axe=style==="axe";
    const t=attack?.t??hero.animT, peak=attack?.wind??.18, end=attack?.end??.52;
    const strength=attack||["attack","skill","finisher"].includes(hero.anim)
      ? Math.sin(Math.PI*.5*Math.min(1,t/peak)) * Math.max(0,1-Math.max(0,t-peak)/Math.max(.05,end-peak)) : 0;
    // A strike from the other side sweeps back instead of across.
    const turn=attack?.side<0?-.5:1;
    const width=Math.min(1.24,aspect);
    // Reserve the center line on narrow displays. Only the overlay rig scales.
    const portrait=Math.max(0,Math.min(1,(1-aspect)/.55));
    const headClearance=axe ? portrait : 0;
    arm.scale.setScalar(1-.44*portrait-.065*headClearance);
    arm.position.set(width*(.26-.025*portrait-strength*(spear?.09:.17)*turn),
      -.246+.031*portrait-.039*headClearance+.05*strength,-.62-(spear?.42:.09)*strength);
    arm.rotation.set(spear?-.98-.30*strength:-.36-strength*(axe?.61:.48),.12,.24-.11*portrait-.23*headClearance+strength*(spear?.19:.72)*turn,"ZXY");
    const clear=renderer.autoClear;
    renderer.autoClear=false;
    renderer.clearDepth();
    try{renderer.render(scene,camera)}finally{renderer.autoClear=clear}
  };
}
