const { chromium }=require("playwright");
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--enable-unsafe-swiftshader","--use-angle=swiftshader"]});
 try {
 const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
 page.on("pageerror",console.error);
 await page.goto("http://127.0.0.1:3140/?debug=1");
 await page.waitForFunction(()=>window.__WAHAJ?.ready);
 await page.tap("#start");
 await page.waitForFunction(()=>window.__WAHAJ.mode==="playing");
 console.log(await page.evaluate(async()=>{
 let t=performance.now(),f=[],start=t;
 for(let i=0;i<40;i++){
 await new Promise(requestAnimationFrame); let now=performance.now(); f.push(now-t);t=now;
 }
 const gl=document.querySelector("canvas").getContext("webgl2");
 const {calls,triangles,particles,textures,geometries,enemies,buffer}=window.__view||{};
 const gpu={calls,triangles,particles,textures,geometries,enemies,buffer};
 return {gpu,heapMB:performance.memory?.usedJSHeapSize/1048576,longFrames:f.filter(x=>x>50).length,renderer:gl.getParameter(gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL),fps:40000/(t-start),mean:(t-start)/40,worst:Math.max(...f),cam:__WAHAJ.cam,hp:__WAHAJ.hp,load:performance.getEntriesByType("navigation")[0].loadEventEnd};
 }));
 await page.screenshot({path:"evidence/"+process.argv[2]+"/battle.png"});
 await page.setViewportSize({width:390,height:844}); await page.waitForTimeout(1300);
 console.log(await page.evaluate(()=>__WAHAJ.cam));
 }finally{await browser.close()}
})();
