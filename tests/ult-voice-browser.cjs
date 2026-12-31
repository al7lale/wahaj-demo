// The recording that is really played for an ultimate, in the page: the hero's own power by its special name, any other by its plain one.
const {chromium}=require("playwright"),assert=require("node:assert/strict"),server=require("../lan.cjs")(),home=require("./home.cjs");
(async()=>{
 await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11","--autoplay-policy=no-user-gesture-required"]}),errors=[];
 for(const lang of ["ar","en"]){
  const c=await browser.newContext({viewport:{width:932,height:430},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();p.setDefaultTimeout(30000);
  p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
  // Follows each file from the download to the moment its sound starts.
  await p.addInitScript(()=>{
   const from=new WeakMap(),of=new WeakMap();window.__played=[];
   const get=window.fetch;window.fetch=async(...a)=>{const r=await get(...a),read=r.arrayBuffer.bind(r);r.arrayBuffer=async()=>{const b=await read();from.set(b,String(a[0]?.url||a[0]));return b};return r};
   const decode=BaseAudioContext.prototype.decodeAudioData;BaseAudioContext.prototype.decodeAudioData=function(b,...x){const name=from.get(b);return decode.call(this,b,...x).then(o=>{of.set(o,name);return o})};
   const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){const n=of.get(this.buffer);if(n?.includes("/vc-"))window.__played.push(n.split("/").pop());return start.apply(this,a)};
  });
  await p.route("**/assets/game.js*",async r=>{const s=await r.fetch(),t=await s.text(),out=t.replace("window.__WAHAJ = {","window.inspectRun=()=>s;window.__WAHAJ = {");assert.notEqual(out,t);await r.fulfill({response:s,body:out})});
  await p.goto("http://127.0.0.1:"+server.address().port+"/?debug=1&seed=5&lang="+lang);await p.waitForSelector("#start:enabled");
  await home.tap(p,"#start");await p.waitForFunction(()=>inspectRun().mode==="playing");
  const jobs=await p.evaluate(async()=>Object.keys((await import("/assets/embers.js")).classes));
  for(const job of jobs){
   const [own,other]=await p.evaluate(async job=>{
    const {classes}=await import("/assets/embers.js"),g=inspectRun(),wait=async ok=>{for(let i=0;i<100&&!ok();i++)await new Promise(r=>setTimeout(r,60))};
    g.discipline=job;g.startRun();g.fillMobs=()=>{};for(const e of g.enemies){e.alive=false;e.remove=true}g.kills=0;g.killGoal=1e9;
    const own=classes[job].ult,out=[];
    for(const kind of [own,own==="fire"?"ice":"fire"]){
     await wait(()=>false||g.mode==="playing");g.silence();await new Promise(r=>setTimeout(r,120));__played.length=0;
     g.active().iFrame=99;g.active().hp=g.active().maxHp;g.loadout[0]=kind;g.ultCharge[0]=100;g.stormT=0;g.tryUlt(0);
     await wait(()=>__played.length);out.push([...__played]);
    }
    return out;
   },job);
   assert.deepEqual(own,["vc-"+job+"-ult-"+lang+".mp3"],job+" names the own power");
   assert.equal(other.length,1,job);assert.match(other[0],new RegExp("^vc-"+job+"-ult-(fire|ice)-"+lang+"\\.mp3$"),job+" names the power that was fired");
  }
  await c.close();
 }
 assert.deepEqual(errors,[]);console.log("PASS 18 heroes call the right words for their own and for another ultimate, in both languages");await browser.close();server.close();
})().catch(e=>{console.error(e);process.exit(1)});
