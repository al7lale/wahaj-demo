import {Qe as Group,ne as Mesh,cs as Gem,De as Basic,Dt as Box,on as Torus} from "./three-runtime.js";
import {colors,drops,roll,generate,quality,slots,tiers,tierLabel,bag} from "./gear.js";
import {en} from "./locale.js";
const stone=new Gem(.21,0),shaft=new Box(.085,2.6,.085),rim=new Torus(.33,.025,5,18);
const materials=colors.map(color=>new Basic({color,toneMapped:false}));
export function clearLoot(g){
 for(const d of g.trial?.loot||[])d.root.removeFromParent();
 if(g.trial?.loot)g.trial.loot.length=0;
}
export function drop(g,enemy,boss,sound,random=Math.random){
 const t=g.trial;
 if(t?.tier==null||g.phase==="celebrate"||(!boss&&random()>.26))return;
 const rank=roll(drops[t.tier],random),item=generate(rank,random);
 const root=new Group(),mat=materials[rank],gem=new Mesh(stone,mat),beam=new Mesh(shaft,mat),ring=new Mesh(rim,mat);
 gem.position.y=.46;beam.position.y=1.32;ring.rotation.x=Math.PI/2;ring.position.y=.09;
 root.add(gem,beam,ring);root.position.copy(enemy.pos);root.position.y=0;
 g.scene.add(root);t.loot.push({root,gem,item,boss,age:0});
 chime(rank,sound);
}
export function chime(rank,sound){
 sound(.19,450+rank*110,940+rank*180,"sine",.11);
 if(rank>=2)sound(.42,960,1540+rank*130,"triangle",.09,.12);
 if(rank>=3)sound(.52,1280,2040,"sine",.08,.24);
}
export function collect(g,dt,all=false){
 const t=g.trial,h=g.active();
 if(!t?.loot)return;
 for(let i=t.loot.length-1;i>=0;i--){
   const d=t.loot[i];d.age+=dt;d.gem.rotation.y+=dt*3;
   d.gem.position.y=.46+.09*Math.sin(d.age*5);
   if(!all){
     if(d.age<.34 || (g.phase!=="celebrate"&&g.dist(h.pos,d.root.position)>2.45))continue;
     d.root.position.lerp(h.pos,1-Math.exp(-dt*11));
     if(g.dist(h.pos,d.root.position)>.34)continue;
   }
   if(g.account.gear(g.discipline,{type:"pickup",item:d.item,boss:d.boss,tier:t.tier})){
     t.count++;
     g.vfx.popup(h.pos.clone().addScalar(.65),en?"+ "+["Crown","Armor","Gloves","Boots"][d.item.slot]+" · "+["Common","Rare","Epic","Unique","Legendary"][d.item.rank]:"+ "+slots[d.item.slot]+" · "+quality[d.item.rank]);
   }else t.saved=false;
   d.root.removeFromParent();t.loot.splice(i,1);
 }
}
export function bindFarm(g,launch){
 const btn=document.getElementById("power-mode");
 btn.textContent=en?"⚔ Power challenge":"⚔ طور القوة والتحدي";
 btn.onclick=()=>{
   const b=bag(g.account.refresh(),g.discipline);
   const list=tiers.map((_,i)=>{
     const odds=drops[i].map((chance,j)=>chance?chance+"% "+(en?["Common","Rare","Epic","Unique","Legendary"]:quality)[j]:"").filter(Boolean).join(" · ");
     return [(i>b.tier?"🔒 ":"")+tierLabel(i,en)+" · "+odds,()=>launch("farm"+i)];
   });
   g.narrate(btn.textContent,en?"Two waves and a boss · win to unlock the next tier":"موجتان ثم زعيم · اهزمه لفتح الدرجة التالية",
     (en?"26% per monster · 100% boss · Bag ":"فرصة قطعة لكل وحش 26% وللزعيم 100% · الحقيبة ")+b.items.length+"/120",
     [...list,[en?"Back":"رجوع",()=>{}]]);
   document.getElementById("chron-actions").firstElementChild.classList.add("farm-option");
   document.querySelectorAll("#chron-actions button").forEach((button,i)=>{
     if(i>=tiers.length)return;
     // Reserve room even if every enemy drops gear.
     const needed=10+2*i;
     if(i<=b.tier&&b.items.length+needed>120)button.textContent+=en?" · Need "+needed+" slots":" · وفّر "+needed+" خانة";
     button.disabled=i>b.tier||b.items.length+needed>120;
   });
 };
}
