// Shared by the trial tools: the fixed fight of tools/bench.cjs with a clock that starts at the same value every time,
// so the same build draws the same picture on the same frame.
const {readFileSync}=require("node:fs"),{createServer}=require("node:http"),{resolve,extname}=require("node:path");
const home=require("../../tests/home.cjs"),root=resolve(__dirname,"../..");
const screens={phone:{viewport:{width:915,height:412},deviceScaleFactor:3},ipad:{viewport:{width:1180,height:820},deviceScaleFactor:2}};
const mime={".html":"text/html; charset=utf-8",".js":"application/javascript",".css":"text/css",".webp":"image/webp",".png":"image/png",".svg":"image/svg+xml",".glb":"model/gltf-binary",".woff2":"font/woff2",".mp3":"audio/mpeg",".webmanifest":"application/manifest+json"};
// The library takes its object numbers from the dice. A build that makes fewer objects would then play another fight,
// so the numbers get dice of their own, in every build alike.
const own=file=>"const idRandom=(n=>()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296))(7);\n"+file.toString("utf8").replaceAll("Math.random()","idRandom()");
function serve(folder){
 const server=createServer((q,r)=>{try{const p=decodeURIComponent(new URL(q.url,"http://x").pathname),f=p==="/"?"/index.html":p,file=readFileSync(resolve(folder,"."+f)),b=f.endsWith("three-runtime.js")?own(file):file;r.writeHead(200,{"content-type":mime[extname(f)]||"application/octet-stream","cache-control":"no-store"});r.end(b)}catch{r.writeHead(404);r.end()}});
 return new Promise(ok=>server.listen(0,"127.0.0.1",()=>ok({server,url:"http://127.0.0.1:"+server.address().port})));
}
async function launch(){
 const {chromium}=require("playwright");
 return chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11","--disable-frame-rate-limit","--disable-gpu-vsync"]});
}
function prepare({options,job}){
 for(const [k,v] of Object.entries(options))if(!localStorage.getItem(k))localStorage.setItem(k,v);
 const ask=window.requestAnimationFrame.bind(window),step=1000/60;
 let clock=1e5,dice=2026,frozen=false,queue=[],after=[];
 const real=performance.now.bind(performance);let begun=0,gap=0,work=0;
 performance.now=()=>clock;
 // One queue for the whole page. The tool's own callbacks run last, so a picture is always taken after the game has drawn.
 window.requestAnimationFrame=call=>(queue.push(call),0);
 const turn=()=>{ask(turn);if(frozen)return;clock+=step;const now=queue,then=after,start=real();queue=[];after=[];gap=start-begun;begun=start;
  const run=list=>{for(const call of list)try{call(clock)}catch(error){console.error(error)}};
  run(now);const spent=real()-start;run(then);work=spent};
 ask(turn);
 Math.random=()=>((dice=Math.imul(1664525,dice)+1013904223>>>0)/4294967296);
 const capture=Element.prototype.setPointerCapture;
 Element.prototype.setPointerCapture=function(id){try{capture.call(this,id)}catch{}};
 window.__fixed={after(call){after.push(call)},gap:()=>gap,work:()=>work,start:()=>begun,reset(seed){dice=seed;clock=1e6},freeze(on){frozen=on}};
}
// Opens one page and plays until the fight stands. `wave` picks the realm.
async function open(browser,url,screen,{lang="ar",query="",options={},camera=""}={}){
 const context=await browser.newContext({...screens[screen],isMobile:true,hasTouch:true,serviceWorkers:"block",locale:lang==="ar"?"ar-SA":"en-US"});
 await context.addInitScript(prepare,{options:{"wahaj-ii-options":JSON.stringify({quality:"high",cap:0,music:false,master:0,...options}),"wahaj-cap-60":"1",...(camera?{"wahaj-camera-v2":JSON.stringify({mode:camera,wide:2})}:{})}});
 const page=await context.newPage(),errors=[];
 page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
 await page.goto(url+"/?debug=1&mute=1&lang="+lang+"&seed=2026"+query);
 await page.waitForSelector("#start:enabled",{timeout:60000});
 return {context,page,errors};
}
// Plays the bench fight and stops on each of `stops`. Returns the bare 3D picture of every stop as a PNG.
async function play(page,stops,{wave=6,each=async()=>{}}={}){
 await page.evaluate(({stops,wave})=>{
  const {after,reset,freeze}=window.__fixed,held=new Set(),shots=window.__shots=[];let canvas,n=-180;
  const key=(code,down)=>{if(held.has(code)===down)return;down?held.add(code):held.delete(code);document.body.dispatchEvent(new KeyboardEvent(down?"keydown":"keyup",{bubbles:true,cancelable:true,code}))};
  const pointer=(type,x,y)=>canvas.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:77,button:0,clientX:x,clientY:y}));
  const turn=2*Math.PI/.006/720;
  let wait=40;
  const join=()=>{if(!document.body.classList.contains("playing")||wait-->0)return after(join);
   reset(2026);window.__WAHAJ.previewStage(wave);canvas=document.querySelector("canvas");pointer("pointerdown",400,200);after(frame)};
  // Joined after the game's own callback of the same frame, so the picture is still in the drawing buffer.
  const frame=()=>{
   if(stops.includes(n)){shots.push(canvas.toDataURL("image/png"));freeze(true);after(next);return}
   next();
  };
  const next=()=>{
   const at=Math.max(0,n);pointer("pointermove",400+at*turn,200+24*Math.sin(at/720*4*Math.PI));
   const way=Math.floor(at/120)%4;["KeyW","KeyD","KeyS","KeyA"].forEach((c,i)=>key(c,i===way));
   key("KeyJ",true);key("KeyE",at%180<4);key("KeyF",at%180>=90&&at%180<94);n++;after(frame);
  };
  after(join);
 },{stops,wave});
 await home.tap(page,"#start");
 const pictures=[];
 for(let i=0;i<stops.length;i++){
  await page.waitForFunction(k=>window.__shots.length>k,i,{timeout:60000,polling:50});
  pictures.push(Buffer.from((await page.evaluate(k=>window.__shots[k],i)).split(",")[1],"base64"));
  await each(i,stops[i]);
  await page.evaluate(()=>window.__fixed.freeze(false));
 }
 return pictures;
}
module.exports={serve,launch,open,play,root,screens};
