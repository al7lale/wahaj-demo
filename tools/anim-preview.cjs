// Side preview of free animation packs on our hero models. Not part of the game: the game never loads this page.
//   node tools/anim-preview.cjs                     serves the page on this computer only, until Ctrl+C
//   node tools/anim-preview.cjs --shots <folder>    saves the review pictures and stops (needs playwright and CHROMIUM_PATH)
// The packs live outside the repository, in ../Wahaj_AnimPacks or in the folder named by WAHJ_ANIM_PACKS. See docs/ANIMATION_PREVIEW.md.
const http=require("node:http"),fs=require("node:fs"),path=require("node:path");
const root=path.join(__dirname,".."),packs=path.resolve(process.env.WAHJ_ANIM_PACKS||path.join(root,"..","Wahaj_AnimPacks"));
const types={".html":"text/html; charset=utf-8",".js":"application/javascript",".glb":"model/gltf-binary"};
const server=http.createServer((req,res)=>{
 const url=decodeURIComponent(req.url.split("?")[0]),name=url==="/"?"/tools/anim-preview.html":url;
 // Only this page, the shared 3D library, our models and the models of the packs.
 const file=/^\/(tools\/anim-preview\.html|assets\/three-runtime\.js|models\/[\w-]+\.glb)$/.test(name)?path.join(root,name):/^\/packs\/[\w-]+\/files\/[\w-]+\.glb$/.test(name)?path.join(packs,name.slice(7)):null;
 if(name==="/favicon.ico"){res.writeHead(204);return res.end()}
 fs.readFile(file||"",(error,body)=>{if(error){res.writeHead(404);return res.end()}res.writeHead(200,{"Content-Type":types[path.extname(file)],"Cache-Control":"no-cache"});res.end(body)});
});
async function shots(folder,port){
 const {chromium}=require("playwright"),errors=[];fs.mkdirSync(folder,{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:process.platform==="win32"?["--use-angle=d3d11"]:[]});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:800}});
  page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
  await page.goto(`http://127.0.0.1:${port}/`);await page.waitForFunction(()=>window.__preview,null,{timeout:60000});
  const missing=await page.evaluate(()=>window.__preview.missing);if(missing.length)throw Error("packs not found: "+missing);
  for(const [name,hero,move,share] of [["1-sword-blow","knight","slash",.42],["2-run","barbarian","run",.3],["3-spell","mage","spell",.5],["4-bow","knight","bow",.12],["5-dodge","knight","dodge",.4]]){
   await page.evaluate(([h,m,s])=>window.__preview.show(h,m,s),[hero,move,share]);await page.waitForTimeout(250);
   await page.screenshot({path:path.join(folder,name+".jpg"),type:"jpeg",quality:86});console.log(name,JSON.stringify(await page.evaluate(()=>window.__preview.bones())));
  }
 }finally{await browser.close()}
 if(errors.length)throw Error(errors.join("\n"));
}
const at=process.argv.indexOf("--shots");
server.listen(at>0?0:Number(process.env.PORT||4180),"127.0.0.1",async()=>{
 const {port}=server.address();
 if(at<0)return console.log(`Open http://127.0.0.1:${port}/   packs: ${packs}`);
 try{await shots(path.resolve(process.argv[at+1]),port)}catch(e){console.error(e.message);process.exitCode=1}finally{server.close();server.closeAllConnections()}
});
