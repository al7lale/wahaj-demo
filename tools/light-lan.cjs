// Short-lived test host on a private IPv4 LAN. No directories or project sources exposed.
const {randomBytes}=require("node:crypto");
const fs=require("node:fs"),path=require("node:path");
const host=process.argv[2];
if(!/^192\.168\.\d+\.\d+$/.test(host))throw Error("Expected a private IPv4 address");
const prefix=host.slice(0,host.lastIndexOf(".")+1);
const server=require("../lan.cjs")(),original=server.listeners("request")[0];
const file=path.resolve(__dirname,"../android/build/Wahaj-II-Light-Journey.apk");
const len=fs.statSync(file).size, url="/"+randomBytes(15).toString("hex")+"/Wahaj-II-Light-Journey.apk";
server.on("connection",socket=>{if(!socket.remoteAddress.startsWith(prefix))socket.destroy()});
server.removeListener("request",original);
server.on("request",(req,res)=>{
 if(req.url!==url)return original(req,res);
 res.writeHead(200,{"Content-Length":len,"Content-Disposition":"attachment; filename=Wahaj-II-Light-Journey.apk","Content-Type":"application/vnd.android.package-archive","Cache-Control":"no-store"});
 if(req.method==="HEAD")return res.end();
 fs.createReadStream(file).pipe(res);
});
server.listen(0,host,()=>{
 const base="http://"+host+":"+server.address().port;
 console.log(base+"/");
 console.log(base+url);
 setTimeout(()=>process.exit(0),12*3600*1000);
});
