// Real clipping check of worn cosmetics on every hero, in the game's own fitting room and animations.
//   node tools/clip-check.cjs pieces              the six pieces of cosmetics.js
//   node tools/clip-check.cjs sets [slot,slot]    the style sets, all items of the slots
//   options: --jobs=warrior,ninja  --ids=a,b  --out=file.json  --fast (three poses)
// Needs playwright (NODE_PATH) and CHROMIUM_PATH. Exit code 1 when a piece breaks a limit below.
const {chromium}=require("playwright"),fs=require("node:fs"),path=require("node:path");
const args=process.argv.slice(2),opt=Object.fromEntries(args.filter(a=>a.startsWith("--")).map(a=>{const [k,...v]=a.slice(2).split("=");return [k,v.join("=")||true]})),[what="pieces",slots=""]=args.filter(a=>!a.startsWith("--"));
// buried: the share of its surface more than 4 cm under the skin. deepest: how far. gap: how far the nearest tenth of it floats from the body.
// cut: the share of its triangles that a weapon, cape or limb passes through. `size` is its width against the head.
const limits={
 "star-halo":{buried:0,cut:["head","headgear","torso","arm","hand"],max:0},"crescent-crown":{buried:.12,deepest:.12},"wind-scarf":{buried:.12,deepest:.12},
 "ember-wisp":{buried:0,cut:["head","headgear","torso","arm","hand"],max:0},"spark-gloves":{buried:.12,deepest:.12},"glow-steps":null,
 // A closed helmet has an underside that lies inside the head and is never seen.
 head:{buried:.5,deepest:.65,gap:.12,wide:1.75},face:{buried:.35,deepest:.2,gap:.12,wide:1.2},neck_back:{buried:.35,deepest:.2,gap:.12,wide:1.8},
 // A glove goes around the fist: its inner side is in the hand and is never seen.
 hands:{buried:.45,deepest:.25,gap:.05,wide:.75},feet:{buried:.4,deepest:.16,gap:.05,wide:.8},weapon:{gap:.12,wide:.9}
};
(async()=>{
 const server=require("../lan.cjs")();await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:process.platform==="win32"?["--use-angle=d3d11"]:[]}),errors=[];
 try{
  const page=await browser.newPage({viewport:{width:500,height:500},serviceWorkers:"block"});page.setDefaultTimeout(60000);
  page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
  await page.route("**/assets/game.js*",async route=>{
   const response=await route.fetch(),text=await response.text();
   if(!text.includes("window.__WAHAJ = {")||!text.includes("dispose(){wr(h)}"))throw Error("the hooks of this tool no longer match game.js");
   await route.fulfill({response,body:text.replace("window.__WAHAJ = {","window.inspectRun=()=>s;window.__WAHAJ = {").replace("dispose(){wr(h)}","hero:h,pose:dt=>{br(h,dt);Sr(h,0);At(h)},dispose(){wr(h)}")});
  });
  await page.route("**/clip-probe.js",route=>route.fulfill({contentType:"text/javascript",body:fs.readFileSync(path.join(__dirname,"clip-probe.js"),"utf8")}));
  await page.goto("http://127.0.0.1:"+server.address().port+"/?debug=1&seed=5&lang=en&previewCosmetics=1&previewStyleSets=1");await page.waitForSelector("#start:enabled");
  const jobs=opt.jobs?opt.jobs.split(","):await page.evaluate(async()=>Object.keys((await import("/assets/embers.js")).classes));
  const all=[];
  for(const job of jobs){
   const rows=await page.evaluate(async({job,what,slots,ids,fast})=>{
    const {solid,measure,poses,strike}=await import("/clip-probe.js"),{cosmetics}=await import("/assets/cosmetics.js"),{styleSetItems,styleSetSlots}=await import("/assets/style-sets.js");
    const {dressStyleSets}=await import("/assets/style-set-art.js"),game=inspectRun(),canvas=document.createElement("canvas");canvas.width=canvas.height=64;
    const list=fast?poses.filter(([name])=>["idle","run","attack"].includes(name)).map(([name,t])=>[name,t.slice(0,1)]):poses,out=[],keep=new Map();
    const note=(id,slot,pose,m)=>{
     const old=keep.get(id);if(!old)keep.set(id,{job,id,slot,...m,pose,worst:{buried:pose,deepest:pose,gap:pose,cut:{}}});
     else{
      for(const k of ["buried","deepest"])if(m[k]>old[k]){old[k]=m[k];old.worst[k]=pose}
      if(m.gap>old.gap){old.gap=m.gap;old.worst.gap=pose}old.bad||=m.bad;old.low[1]=Math.min(old.low[1],m.low[1]);
      for(const [k,n] of Object.entries(m.cut))if(n>(old.cut[k]||0)){old.cut[k]=n;old.worst.cut[k]=pose}
     }
    };
    const play=(studio,run)=>{
     const h=studio.hero;for(let i=0;i<20;i++)studio.pose(.033);
     for(const [name,times] of list){strike(h,name);let t=0;for(const stop of times){for(;t<stop;t+=1/60){h.animT+=1/60;if(h.swing)h.swing.t+=1/60;h.walk+=.16;studio.pose(1/60)}run(h,name+"@"+stop)}}
    };
    const meshesOf=(h,test)=>{const found=[];h.root.traverse(o=>{if(o.isMesh&&o.visible&&test(o.name)&&!/lights|steps/.test(o.name))found.push(o)});return found};
    if(what==="pieces")for(const item of cosmetics){
     if(ids&&!ids.includes(item.id)||item.id==="glow-steps")continue;
     const studio=game.gearStudio(canvas,[],job,{relics:[]},{cosmetic:item.id});
     try{play(studio,(h,pose)=>note(item.id,item.id,pose,measure(solid(h),meshesOf(h,n=>n.startsWith("flair-")))))}finally{studio.dispose()}
    }else for(const slot of slots?slots.split(","):styleSetSlots){
     const items=styleSetItems.filter(item=>item.slot===slot&&(!ids||ids.includes(item.id)));if(!items.length)continue;
     const studio=game.gearStudio(canvas,[],job,{relics:[]},{styleSet:items[0].id});
     try{play(studio,(h,pose)=>{
      h.root.updateMatrixWorld(true);const body=solid(h,slot==="weapon");
      for(const item of items){dressStyleSets(h,game.account.state,item.id);h.root.updateMatrixWorld(true);note(item.id,slot,pose,measure(body,meshesOf(h,n=>n==="style-set-"+item.id)))}
      dressStyleSets(h,game.account.state,items[0].id);
     })}finally{studio.dispose()}
    }
    return [...keep.values()];
   },{job,what,slots,ids:opt.ids?opt.ids.split(","):null,fast:!!opt.fast});
   all.push(...rows);process.stderr.write(job+" "+rows.length+"\n");
  }
  const faults=[];
  for(const r of all){
   const l=limits[r.slot];if(!l)continue;const why=[],head=r.head;
   if(r.bad||!r.triangles)why.push("broken geometry");
   if(l.buried!==undefined&&r.buried>l.buried)why.push("buried "+r.buried+" in "+r.worst.buried);
   if(l.deepest!==undefined&&r.deepest>l.deepest)why.push("deep "+r.deepest+" in "+r.worst.deepest);
   if(l.gap!==undefined&&r.gap>l.gap)why.push("floats "+r.gap+" in "+r.worst.gap);
   if(l.wide!==undefined&&!(r.slot==="hands"||r.slot==="feet"||r.slot==="weapon")&&r.size[0]>l.wide*head)why.push("too wide "+(r.size[0]/head).toFixed(2));
   for(const tag of l.cut??[])if((r.cut[tag]||0)>l.max)why.push("cut by "+tag+" "+r.cut[tag]+" in "+r.worst.cut[tag]);
   if(why.length)faults.push({job:r.job,id:r.id,why});
  }
  if(opt.out)fs.writeFileSync(opt.out,JSON.stringify({limits,faults,errors,rows:all},null,1));
  const by=new Map();for(const f of faults)by.set(f.id,[...(by.get(f.id)||[]),f]);
  for(const [id,list] of by)console.log(id,list.length+" heroes:",list.slice(0,3).map(f=>f.job+" ("+f.why.join(", ")+")").join("; "));
  console.log(all.length+" fits checked, "+faults.length+" over a limit, "+errors.length+" page errors",errors.slice(0,3));
  process.exitCode=faults.length||errors.length?1:0;
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(2)});
