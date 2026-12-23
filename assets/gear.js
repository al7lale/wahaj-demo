// Gear is an optional extension of the expedition v1 save.
export const colors=["#c4cbd9","#389aff","#be69ff","#ffce43","#ff5423"];
export const drops=[[66,30,4,0,0],[0,60,36,4,0],[0,14,62,24,0],[0,0,48,50,2]];
export const tiers=["برونزي","فضي","ذهبي","كسوف"];
export const quality=["عادي","نادر","ملحمي","فريد","أسطوري"];
export const slots=["تاج","درع","قفازات","حذاء"];
export const sets=["الفجر","الحصن","الرياح"];
export function vault(s){
 return s.gear??={heroes:{},serial:0,keys:[0,0,0],dust:0,pity:[0,0]};
}
export function bag(s,job){
 return vault(s).heroes[job]??={items:[],wear:[0,0,0,0],tier:0};
}
export function roll(weights,rand=Math.random){
 let n=rand()*100;
 for(let i=0;i<weights.length;i++)if((n-=weights[i])<0)return i;
 return weights.length-1;
}
export function generate(rank,rand=Math.random){
 const pick=n=>Math.floor(rand()*n);
 const slot=pick(4),set=pick(3);
 const extras=[0,1,2,3,4,5,6,7].filter(i=>i!==slot);
 const subs=Array.from({length:Math.min(rank,3)},()=>extras.splice(pick(extras.length),1)[0]);
 return {slot,set,rank,subs,level:0,locked:false};
}
export function deposit(s,job,item){
 const b=bag(s,job);
 if(b.items.length>=120)return false;
 item.id=++vault(s).serial;
 b.items.push(item);
 return true;
}
export function operate(s,job,a){
 const b=bag(s,job),v=vault(s);
 if(a.type==="pickup"){
   if(!deposit(s,job,{...a.item}))return false;
   if(a.boss){
     b.tier=Math.max(b.tier,Math.min(3,a.tier+1));
     v.keys[[0,0,1,2][a.tier]]++;
     v.dust+=[2,4,8,14][a.tier];
     s.coins+=20*(1+a.tier);
   }
   return true;
 }
 return false;
}
