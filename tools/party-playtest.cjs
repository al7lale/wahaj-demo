// Share only the self-contained client and a same-origin session endpoint.
// The private path expires with the process. Nothing is written to player saves here.
const {readFileSync}=require("node:fs");
const {createServer}=require("node:http");
const {gzipSync}=require("node:zlib");
const {randomBytes}=require("node:crypto");
const {WebSocketServer}=require("ws");
const {hub}=require("../coop-server.cjs");

// Friendly scores for this private test link only. A player can update their
// own nickname and bests. Never return browser identifiers in the standings:
// the reply to a player only marks which row is theirs.
function standings(){
 const board=new Map();
 const order=(a,b)=>b.best-a.best||b.top-a.top||b.solo-a.solo;
 return function scores(req,res,origin){
   const end=(status,payload={})=>{
     res.writeHead(status,{"content-type":"application/json; charset=utf-8","cache-control":"no-store"});
     res.end(JSON.stringify(payload));
   };
   const list=me=>{
     const power=[...board].filter(([,p])=>p.power).sort(([,a],[,b])=>order(a.power,b.power)).slice(0,20)
       .map(([id,p])=>({...p.power,name:p.name,...(id===me?{own:true}:{})}));
     // Keep the old lanes in replies to older clients.
     end(200,{...(power.length?{power}:{}),...Object.fromEntries(["solo","team"].map(mode=>[mode,
     [...board].filter(([,p])=>p[mode]>0).sort(([,a],[,b])=>b[mode]-a[mode]).slice(0,20)
       .map(([id,p])=>({name:p.name,wave:p[mode],...(id===me?{own:true}:{})}))]))});
   };
   if(req.method==="GET")return list();
   if(req.method!=="POST"||!origin||req.headers.origin!==origin||
      req.headers["content-type"]!=="application/json")return end(403);
   let body="";
   req.setEncoding("utf8");
   req.on("data",chunk=>{if(body.length<=512)body+=chunk});
   req.on("end",()=>{
     if(body.length>512)return end(413);
     let data;
     try{data=JSON.parse(body)}catch{return end(400)}
     const {id,name,solo,team}=data||{};
     if(typeof id!=="string"||!/^[0-9a-f]{32}$/.test(id)||typeof name!=="string"||
        !name.trim()||!/^[\p{L}\p{M}\p{N}_ -]{1,16}$/u.test(name)||
        ![solo,team].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=1e6))return end(400);
     const old=board.get(id);
     if(!old&&board.size>=512)return end(429);
     let power=old?.power;
     if(data.power!=null){
       const {job,best,top,solo:won,sword,shield}=data.power;
       if(typeof job!=="string"||!/^[a-z]{1,16}$/.test(job)||![best,top,won,sword,shield].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=3e6)||
          best<1||best>1e6||top>best||won>top)return end(400);
       const row={job,best,top,solo:won,sword,shield};
       if(!power||order(row,power)<=0)power=row;
     }
     board.set(id,{power,name:name.trim(),solo:Math.max(solo,old?.solo||0),team:Math.max(team,old?.team||0)});
     list(id);
   });
 };
}
function createPartyTest(file){
 const html=readFileSync(file,"utf8");
 if(!html.includes("wahaj/coop.js")||!html.includes("<head>"))throw Error("Build portable client first");
 const data=Buffer.from(html.replace("<head>",'<head><meta name="wahaj-lan" content="playtest">'));
 const zipped=gzipSync(data);
 const key="/"+randomBytes(16).toString("hex")+"/";
 const rooms=new Map(),dispatch=hub({rooms,minPlayers:2});
 const scores=standings();
 let origin;
 const server=createServer((req,res)=>{
   if(req.url===key+"scores")return scores(req,res,origin);
   if(req.url.split("?")[0]!==key||!["HEAD","GET"].includes(req.method)){
     res.writeHead(404);res.end();return;
   }
   const gzip=/gzip/.test(req.headers["accept-encoding"]||"");
   const body=gzip?zipped:data;
   res.writeHead(200,{"Content-Type":"text/html; charset=utf-8","Content-Length":body.length,
     "Cache-Control":"private, no-store","Referrer-Policy":"no-referrer","X-Robots-Tag":"noindex, nofollow",
     "X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Vary":"Accept-Encoding",
     ...(gzip?{"Content-Encoding":"gzip"}:{})});
   res.end(body);
 });
 const wss=new WebSocketServer({server,path:key+"team",maxPayload:1024,perMessageDeflate:true,
   verifyClient:info=>!!origin&&info.origin===origin&&wss.clients.size<16});
 wss.on("connection",ws=>{
   ws.on("error",()=>ws.terminate());
   const wait=setTimeout(()=>{if(!ws.room)ws.terminate()},10000);
   ws.on("close",()=>clearTimeout(wait));
   ws.on("message",(raw,binary)=>{
     try{
       const msg=JSON.parse(raw);
       if(binary||!msg||typeof msg!=="object")return ws.close();
       dispatch(ws,msg,raw.length);
     }catch{ws.close()}
   });
 });
 return {server,rooms,allow(url){origin=new URL(url).origin;return origin+key}};
}
module.exports=createPartyTest;
