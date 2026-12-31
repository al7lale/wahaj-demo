// Builds the approval gallery of every preview-only cosmetic: a page of real pictures from the game's own fitting room.
//   node tools/cosmetics-gallery.cjs [out folder] [pieces|sets|full]     needs playwright (NODE_PATH) and CHROMIUM_PATH
const {chromium}=require("playwright"),fs=require("node:fs"),path=require("node:path");
const out=path.resolve(process.argv[2]||"evidence/cosmetics-gallery"),only=process.argv[3];
(async()=>{
 fs.mkdirSync(path.join(out,"img"),{recursive:true});
 const server=require("../lan.cjs")();await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:process.platform==="win32"?["--use-angle=d3d11"]:[]}),errors=[];
 try{
  const p=await browser.newPage({viewport:{width:700,height:700},serviceWorkers:"block"});p.setDefaultTimeout(90000);
  p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
  await p.route("**/assets/game.js*",async r=>{const s=await r.fetch(),t=await s.text(),body=t.replace("window.__WAHAJ = {","window.inspectRun=()=>s;window.__WAHAJ = {").replace("dispose(){wr(h)}","hero:h,dispose(){wr(h)}");if(!body.includes("hero:h,dispose"))throw Error("the hooks of this tool no longer match game.js");await r.fulfill({response:s,body})});
  await p.goto("http://127.0.0.1:"+server.address().port+"/?debug=1&seed=5&lang=ar&previewCosmetics=1&previewStyleSets=1");await p.waitForSelector("#start:enabled");
  const info=await p.evaluate(async()=>{
   const [{cosmetics},{styleSetItems,styleSetStyles,styleSetSlots},{classes},{words}]=await Promise.all(["cosmetics","style-sets","embers","words"].map(f=>import("/assets/"+f+".js")));
   const g=inspectRun(),big=document.createElement("canvas");big.width=big.height=720;
   const front=.42,back=Math.PI-.45,side=1.15;
   // [turn, left, top, size] of the part of the picture that shows a piece best.
   const views={"ember-wisp":[front,0,0,1],"star-halo":[front,.1,0,.8],"crescent-crown":[front,.1,0,.8],"wind-scarf":[back,.12,.2,.8],"spark-gloves":[front,.15,.3,.68],"glow-steps":[front,0,.15,.85],
    head:[front,.13,.02,.74],face:[.12,.2,.14,.6],neck_back:[back,.13,.22,.74],hands:[front,.17,.38,.6],feet:[front,.26,.52,.46],weapon:[front,0,.22,.72]};
   window.__shot=(job,make,{view,size=300,pose="idle",after})=>{
    const st=g.gearStudio(big,[],job,{relics:[]},make),h=st.hero,[turn,x,y,s]=views[view]||view;
    try{after?.(h);h.anim=pose;h.animT=0;h.restartClip=true;if(pose==="run")h.vel.set(0,0,7);
     for(let i=0;i<45;i++){h.animT+=.03;h.walk+=.2;st.render(turn,.03)}
     const c=document.createElement("canvas");c.width=c.height=size;c.getContext("2d").drawImage(big,x*720,y*720,s*720,s*720,0,0,size,size);return c.toDataURL("image/webp",.84);
    }finally{st.dispose()}
   };
   // A whole outfit is worn the way the game wears it, so headgear and capes step aside as they do in play.
   window.__all=(job,style)=>{
    const state=g.account.state,old=state.styleSets,ids=style.ids;
    state.styleSets={own:Object.fromEntries(ids.map(id=>[id,true])),wear:{[job]:Object.fromEntries(ids.map(id=>[styleSetItems.find(i=>i.id===id).slot,id]))},missions:{}};
    try{return __shot(job,{},{size:380,view:[style.back?back:front,0,.02,.98]})}finally{state.styleSets=old}
   };
   const name=v=>typeof v==="string"?v:v?.ar;
   return {jobs:Object.fromEntries(Object.entries(classes).map(([k,c])=>[k,c.name])),
    pieces:cosmetics.map(c=>({id:c.id,ar:c.name,en:words[c.name],price:c.price})),slots:styleSetSlots,styles:styleSetStyles.map(s=>({id:s.id,ar:s.name_ar,en:s.name_en})),
    sets:styleSetItems.map(i=>({id:i.id,slot:i.slot,style:i.style,name:i.name,ar:i.name_ar??i.name?.ar,en:i.name_en??i.name?.en,rarity:i.rarity}))};
  });
  const jobs=Object.keys(info.jobs),save=(name,url)=>fs.writeFileSync(path.join(out,"img",name+".webp"),Buffer.from(url.split(",")[1],"base64"));
  if(only!=="sets"&&only!=="full")for(const piece of info.pieces)for(const job of jobs)save(piece.id+"-"+job,await p.evaluate(([job,id])=>__shot(job,{cosmetic:id},{view:id}),[job,piece.id]));
  if(only!=="pieces"&&only!=="full")for(const [i,item] of info.sets.entries())save(item.id,await p.evaluate(([job,id,slot])=>__shot(job,{styleSet:id},{view:slot}),[jobs[i%jobs.length],item.id,item.slot]));
  const styles=[...new Set(info.sets.map(i=>i.id.split("-")[0]))],full=["warrior","shadow","heavy","mage","tide","gunner"];
  if(only!=="pieces")for(const style of styles)for(const job of full)for(const back of [false,true])
   save("full-"+style+"-"+job+(back?"-back":""),await p.evaluate(([job,style])=>__all(job,style),[job,{ids:info.slots.map(s=>style+"-"+s+"-01"),back}]));
  fs.writeFileSync(path.join(out,"data.js"),"window.gallery="+JSON.stringify({...info,styleKeys:styles,full,host:Object.fromEntries(info.sets.map((s,i)=>[s.id,jobs[i%jobs.length]]))})+";\n");
  fs.copyFileSync(path.join(__dirname,"cosmetics-gallery.html"),path.join(out,"index.html"));
  console.log(fs.readdirSync(path.join(out,"img")).length+" pictures, "+errors.length+" page errors",errors.slice(0,3));
  if(errors.length)process.exitCode=1;
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
