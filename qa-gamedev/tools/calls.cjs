// What is drawn in the fixed fight, and how much of it is outside the picture. node calls.cjs [folder]
const {serve,launch,open,play,root}=require("./lib.cjs");
(async()=>{const {server,url}=await serve(process.argv[2]||root),browser=await launch();
 try{const {page,errors}=await open(browser,url,"phone");
  await page.evaluate(async()=>{const T=await import("./assets/three-runtime.js");const P=Object.getPrototypeOf(T.ne.prototype),old=P.updateMatrixWorld;P.updateMatrixWorld=function(f){if(this.isScene)window.__scene=this;if(this.isCamera&&this.isPerspectiveCamera)window.__cam=this;return old.call(this,f)}});
  await play(page,[60,200,340,480,620],{each:async(i,n)=>{
   console.log("frame",n,JSON.stringify(await page.evaluate(async()=>{
    const T=await import("./assets/three-runtime.js"),V=T.R,cam=window.__cam,groups={},out={};let skinned=0,skeletons=new Set(),nodes=0,moving=0;
    window.__scene.traverse(()=>nodes++);
    const v=new V();
    window.__scene.traverseVisible(o=>{if(!(o.isMesh||o.isPoints||o.isLine))return;
     let a=o;while(a.parent&&!a.parent.isScene)a=a.parent;
     const actor=!!o.isSkinnedMesh||!!a.getObjectByName?.("head");
     v.setFromMatrixPosition(a.matrixWorld);v.y+=1;v.applyMatrix4(cam.matrixWorldInverse);const behind=v.z>-.1;v.applyMatrix4(cam.projectionMatrix);
     const off=behind||Math.abs(v.x)>1.25||Math.abs(v.y)>1.6;
     const g=actor?"actor":a.name||o.name||o.geometry.type;const k=groups[g]??={n:0,off:0,cast:0,noCull:0};k.n++;if(actor&&off)k.off++;if(o.castShadow)k.cast++;if(!o.frustumCulled)k.noCull++;
     if(o.isSkinnedMesh){skinned++;skeletons.add(o.skeleton)}});
    return {calls:window.__view.calls,tri:window.__view.triangles,foes:window.__view.enemies,nodes,skinned,skeletons:skeletons.size,groups}})));
  }});console.log("errors",errors)}finally{await browser.close();server.close()}})();
