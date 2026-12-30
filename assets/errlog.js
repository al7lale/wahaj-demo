// The last few errors, kept on this device only. They leave it when the player copies a report.
export const errorKey="wahaj-errors-1",errorLimit=15;
// Without the halves of a cut emoji: they cannot be written in a mail link.
export const whole=text=>String(text).replace(/\p{Surrogate}/gu,"");
// Files of the game keep their name, any other place is only called a place.
const ours=/^[\w.-]+\.(?:m?js|css|glb|mp3|webp|woff2?|wasm)$/i;
const last=(place,name)=>{const file=place.split(/[?#]/)[0].replace(/(?::\d+)+$/,"").split(/[\\/]/).pop();return ours.test(file)?file+(/(?::\d+)+$/.exec(place)?.[0]||""):name};
const home=place=>{const [,way,rest]=/^(.*[\\/]\S*)([^]*)$/.exec(place),name=last(way,"");return name?name+rest:"[path]"};
// An error may quote what the player typed or where the game is kept. Addresses, folders and numbers that could
// belong to a person are taken out before anything is stored, shown or sent.
export function scrub(text){
 return String(text)
  // The browser quotes the text it could not read.
  .replace(/(Unexpected [^"]*|Expected [^"]*)"[^]*"(?=[^"]*is not valid JSON)|(JSON Parse error: [^"]*)"[^]*"/g,(_,a,b)=>(a||b)+"[text]")
  .replace(/\b(?!mailto)[a-z][a-z\d+.-]*:\/\/[^\s"'<>()]*/gi,x=>last(x,"[link]"))
  // Names of folders may hold spaces. A place on somebody's own machine therefore takes the rest of its phrase with it,
  // unless it leads to a file of the game.
  .replace(/(?:\b[a-z]:|\\)[\\/]+[^:*?"'<>|,;)]*(?::\d+)*/gi,home)
  .replace(/(^|[^\p{L}\p{N}_.\/])(\/(?:Users|home)\/[^:"'<>|,;)]*(?::\d+)*)/giu,(_,before,x)=>before+home(x))
  .replace(/(^|[^\p{L}\p{N}_.\/])(~?\/[^\s\/:"'<>(),;]+\/[^\s:"'<>(),;]*(?::\d+)*)/gu,(_,before,x)=>before+last(x,"[path]"))
  .replace(/[^\s<>"'(),;:=]+(?:@|%40)(?![\w.-]+\.m?js\b)[^\s<>"'(),;]*/gi,"[email]")
  .replace(/(^|[^\w.\/])(?:\d{1,3}\.){3}\d{1,3}(?![\w.])/g,"$1[address]")
  .replace(/(^|[^\p{L}\p{N}_.])(?:\+\p{Nd}[\p{Nd} ()-]{6,}\p{Nd}|\p{Nd}{9,})(?![\p{L}\p{N}_.])/gu,"$1[number]");
}
const clean=text=>whole(whole(scrub(text??"")).replace(/\s+/g," ").trim().slice(0,180));
export function describe(error,file="",line=0){
 const message=clean(error?.message?(error.name||"Error")+": "+error.message:error)||"Unknown error";
 // File name and line only: never a full address or path.
 const spot=file?[file,line]:String(error?.stack||"").match(/([\w.-]+\.js)(?:\?[^:\s)]*)?:(\d+)/)?.slice(1);
 const name=spot&&String(spot[0]).split(/[?#]/)[0].split(/[\\/]/).pop();
 return clean(name?message+" @"+name+":"+(spot[1]||0):message);
}
export function errorLog(storage,now=()=>Date.now(),later=fn=>setTimeout(fn,1000)){
 let list=[],resting=false,waiting=false;
 try{
  const old=JSON.parse(storage.getItem(errorKey));
  if(Array.isArray(old))list=old.filter(e=>e&&typeof e.text==="string"&&Number.isFinite(e.at)).map(e=>({text:clean(e.text),at:e.at,n:e.n>0?e.n:1})).slice(-errorLimit);
 }catch{}
 function write(){
  waiting=false;
  try{storage.setItem(errorKey,JSON.stringify(list))}catch{}
 }
 return {
  get list(){return list},
  add(text){
   text=clean(text);
   const seen=list.findIndex(e=>e.text===text),moved=seen>=0&&seen<list.length-1,entry=seen<0?{text,n:0}:list.splice(seen,1)[0];
   entry.n++;entry.at=now();list=[...list,entry].slice(-errorLimit);
   // An error repeated every frame must not write to storage every frame.
   if(!(entry.n&(entry.n-1)))return write();
   // An old error that is the newest again is saved at once. Errors that keep taking turns
   // share one write a second, and the last of them is always written.
   if(!moved)return;
   if(resting){waiting=true;return}
   write();resting=true;
   later(()=>{resting=false;if(waiting)write()});
  },
  summary(){
   const e=list.at(-1);
   return e?e.text+(e.n>1?" ×"+e.n:"")+" ("+new Date(e.at).toISOString().slice(0,16).replace("T"," ")+"Z)":"";
  }
 };
}
let log=null;
export const latestError=()=>log?.summary()??"";
export function watchErrors(view=window){
 let storage=null;try{storage=view.localStorage}catch{}
 log=errorLog(storage);
 view.addEventListener("error",e=>{
  // A picture or script that did not load has no message, only the element that asked for it.
  const file=e.target!==view&&(e.target?.src||e.target?.href);
  if(file)log.add("Not loaded: "+String(file).split(/[?#]/)[0].split("/").pop());
  else log.add(describe(e.error||e.message,e.filename,e.lineno));
 },true);
 view.addEventListener("unhandledrejection",e=>log.add(describe(e.reason)));
 const print=view.console.error;
 view.console.error=(...args)=>{
  try{log.add(args.map(a=>a instanceof Error?describe(a):typeof a==="string"?a:"").filter(Boolean).join(" ")||"console.error")}catch{}
  print.apply(view.console,args);
 };
 return log;
}
