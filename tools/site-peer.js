// Signalling only uses the bundled Peer client. Simulation and frame delivery stay with the party.
const prefix="wahaj19-room-",alphabet="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const key=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),n=>alphabet[n%32]).join("");
export function siteSocket(join){
 const id=join||key(),host=!join;
 let peer,worker,link,serial=0;
 const members=new Map();
 const socket=Object.assign(new EventTarget(),{
  host,readyState:0,bufferedAmount:0,
  send(raw){
   if(host)worker.postMessage({id:0,raw,code:id});
   else if(link?.open)link.send(raw);
  },
  close(){
   if(socket.readyState===3)return;
   socket.readyState=3;worker?.terminate();peer?.destroy();
   socket.dispatchEvent(new Event("close"));socket.onclose?.();
  }
 });
 function connected(){
  if(socket.readyState!==0)return;
  socket.readyState=1;socket.dispatchEvent(new Event("open"));socket.onopen?.();
 }
 function deliver(raw){if(socket.readyState===1&&typeof raw==="string")socket.onmessage?.({data:raw})}
 function incoming(c){
  if(!host||members.size>=5){c.close();return}
  const n=++serial;members.set(n,c);
  const drop=()=>{if(members.delete(n))worker?.postMessage({id:n})};
  c.on("close",drop);c.on("error",drop);
  c.on("data",raw=>{
   if(!members.has(n))return;
   if(typeof raw!=="string"||raw.length>1024){drop();c.close();return}
   worker.postMessage({id:n,raw,code:id});
   worker.postMessage({id:n,buffer:c.dataChannel?.bufferedAmount||0});
  });
 }
 import("./peerjs.min.js").then(()=>{
  if(socket.readyState!==0)return;
  if(host){
   worker=new Worker("./room-worker.js",{type:"module"});
   worker.onerror=e=>{console.error(e.message);socket.close()};
   worker.onmessage=({data:{id:n,raw}})=>{
    if(n===0)return raw?deliver(raw):socket.close();
    const c=members.get(n);
    if(!raw)c?.close();else if(c?.open)c.send(raw);
   };
  }
  peer=new window.Peer(prefix+(host?id:"guest-"+key()),{secure:true});
  peer.on("connection",incoming);
  peer.on("error",e=>{if(!socket.readyState)socket.close()});
  peer.on("open",()=>{
   if(host)return connected();
   if(link)return;
   link=peer.connect(prefix+id,{serialization:"json",reliable:true});
   link.on("open",connected);link.on("data",deliver);
   link.on("close",socket.close);link.on("error",socket.close);
  });
 }).catch(socket.close);
 return socket;
}
