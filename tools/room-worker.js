import {hub} from "./coop-server.js";
const dispatch=hub({minPlayers:2}),sockets=new Map();
self.onmessage=({data:{id,raw,code,buffer}})=>{
 if(id===0 && code)self.roomCode=code;
 let s=sockets.get(id);
 if(buffer!==undefined){if(s)s.bufferedAmount=buffer;return}
 if(raw==null){s?.close();return}
 if(typeof raw!=="string"||raw.length>1024)return;
 let msg;try{msg=JSON.parse(raw)}catch{return}
 if(!msg||typeof msg!=="object"||id!==0&&msg.create)return;
 if(!s){
  if(!self.roomCode||id!==0&&msg.code!==self.roomCode)return;
  s={readyState:1,bufferedAmount:0,
    send(raw){postMessage({id,raw})},on(name,cb){this[name+"Hook"]=cb},
    ping(){this.pongHook?.()},terminate(){this.close()},
    close(){if(!this.readyState)return;this.readyState=0;sockets.delete(id);this.closeHook?.();postMessage({id})}
  };
  sockets.set(id,s);
 }
 if(msg.create&&s.room)return;
 dispatch(s,msg,raw.length);
};
