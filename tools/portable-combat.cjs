// Portable single-file playtest on modern browsers with module import maps.
// Run after combat-web.cjs. Uses the same offline resources and game logic.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=process.argv[2],out=process.argv[3];
const read=(name,fmt="utf8")=>fs.readFileSync(path.join(root,name),fmt);
const media={};
for(const file of fs.readdirSync(path.join(root,"models")))media[file]=read("models/"+file,"base64");
for(const file of ["sunstone.webp","falcon.webp","watar.svg"])media[file]=read("assets/"+file,"base64");
const imports={};
for(const file of fs.readdirSync(path.join(root,"assets")).filter(f=>f.endsWith(".js"))){
 const text=read("assets/"+file)
  .replace(/(["'])\.\/([\w.-]+\.js)\1/g,'$1wahaj/$2$1')
  .replace('new URL("../models/guardian.glb",import.meta.url).href','globalThis.wahajFile["guardian.glb"]')
  .replace('"./models/"+file','globalThis.wahajFile[file]')
  .replace('`./models/${u}`','globalThis.wahajFile[u]')
  .replace('"./assets/sunstone.webp"','globalThis.wahajFile["sunstone.webp"]')
  .replace("'url(./assets/watar.svg)'",'("url("+globalThis.wahajFile["watar.svg"]+")")')
  .replace("'url(./assets/falcon.webp)'",'("url("+globalThis.wahajFile["falcon.webp"]+")")')
  .replace('if (!Na.has("lightapp") && "serviceWorker" in navigator','if (!globalThis.wahajFile && !Na.has("lightapp") && "serviceWorker" in navigator');
 imports["wahaj/"+file]="data:text/javascript;base64,"+Buffer.from(text).toString("base64");
}
const bootstrap=`<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,${read("icons/icon.svg","base64")}"><script>
document.documentElement.classList.add("lightapp");
globalThis.wahajFile={};
for (const [name,b64] of Object.entries(${JSON.stringify(media)})) {
 const type=name.endsWith(".glb")?"model/gltf-binary":name.endsWith(".svg")?"image/svg+xml":"image/webp";
 globalThis.wahajFile[name]=URL.createObjectURL(new Blob([Uint8Array.from(atob(b64),x=>x.charCodeAt(0))],{type}));
}
</script><script type="importmap">${JSON.stringify({imports})}</script>
<script type="module">import "wahaj/game.js";</script>`;
const portable=read("index.html")
 .replace(/<link rel="(icon|apple-touch-icon|manifest)"[^>]+>/g,"")
 .replace(/<script type="module"[^>]+><\/script>/,()=>bootstrap)
 .replace(/<link rel="stylesheet"[^>]*href="\.\/(assets\/[^"]+)"[^>]*>/g,(_,file)=>{
  const css=read(file).replace(/url\(\.\/([\w.-]+)\)/g,(expr,f)=>{
   const type=f.endsWith(".webp")?"image/webp":"font/woff2";
   if(f.endsWith(".woff"))return 'url("data:font/woff;base64,")';
   return 'url(data:'+type+';base64,'+read("assets/"+f,"base64")+')';
  });
  return "<style>"+css+"</style>";
 });
assert(portable.includes("importmap")&&!portable.includes('src="./assets/'));
fs.writeFileSync(out,portable,{flag:"wx"});
console.log("Portable HTML bytes",fs.statSync(out).size);
