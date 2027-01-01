// Bare 3D pictures of the fixed fight, and whole-screen pictures with the Arabic screen.
// node capture.cjs <out folder> [--folder build] [--screen phone|ipad] [--query "&polish=1"] [--waves 6,1] [--page]
const {mkdirSync,writeFileSync}=require("node:fs"),{join}=require("node:path"),{serve,launch,open,play,root}=require("./lib.cjs");
const args=process.argv.slice(2),opt=(n,d)=>{const i=args.indexOf("--"+n);return i<0?d:args[i+1]},out=args[0];
const stops=opt("stops","60,166,200,340,480,620").split(",").map(Number);
(async()=>{mkdirSync(out,{recursive:true});const {server,url}=await serve(opt("folder",root)),browser=await launch();let bad=0;
 try{for(const screen of opt("screen","phone").split(","))for(const wave of opt("waves","6").split(",").map(Number)){
  const {context,page,errors}=await open(browser,url,screen,{query:opt("query",""),camera:opt("camera","")});
  const shots=await play(page,stops,{wave,each:async(i,n)=>{if(args.includes("--page"))await page.screenshot({path:join(out,`${screen}-w${wave}-${n}-page.jpg`),type:"jpeg",quality:88,scale:"css"})}});
  shots.forEach((b,i)=>writeFileSync(join(out,`${screen}-w${wave}-${stops[i]}.png`),b));
  if(errors.length){bad=1;console.log("errors",screen,wave,errors)}else console.log("ok",screen,"wave",wave,shots.length,"pictures, no page errors");
  await context.close();
 }}finally{await browser.close();server.close()}process.exitCode=bad})();
