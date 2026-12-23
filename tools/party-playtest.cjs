// Share only the self-contained client and a same-origin session endpoint.
// The private path expires with the process. Nothing is written to player saves here.
const {readFileSync}=require("node:fs");
const {createServer}=require("node:http");
const {gzipSync}=require("node:zlib");
const {randomBytes}=require("node:crypto");
const {WebSocketServer}=require("ws");
const {hub}=require("../coop-server.cjs");

function createPartyTest(file){
 const html=readFileSync(file,"utf8");
 if(!html.includes("wahaj/coop.js")||!html.includes("<head>"))throw Error("Build portable client first");
 const data=Buffer.from(html.replace("<head>",'<head><meta name="wahaj-lan" content="playtest">'));
 const zipped=gzipSync(data);
 const key="/"+randomBytes(16).toString("hex")+"/";
 const rooms=new Map(),dispatch=hub({rooms,minPlayers:2});
 let origin;
 const server=createServer((req,res)=>{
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
