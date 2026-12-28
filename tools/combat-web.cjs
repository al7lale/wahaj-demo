// Copy only offline game dependencies into a fresh directory.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.join(__dirname,"..");
if(!process.argv[2])throw Error("Pass the new output directory");
const out=path.resolve(process.argv[2]);
fs.mkdirSync(out);
const sw=fs.readFileSync(path.join(root,"sw.js"),"utf8");
const list=sw.match(/const PRECACHE = \[([\s\S]*?)\];/)[1];
const files=new Set(["sw.js","assets/peerjs-LICENSE.txt"]);
for(const [,name] of list.matchAll(/"\.\/([\w./-]+)"/g)){
 assert(!name.includes("..")&&!name.startsWith("/"));
 files.add(name);
}
function copy(src,dest=src){
 const name=path.join(out,dest);
 fs.mkdirSync(path.dirname(name),{recursive:true});
 fs.copyFileSync(path.join(root,src),name,fs.constants.COPYFILE_EXCL);
 assert(fs.readFileSync(path.join(root,src)).equals(fs.readFileSync(name)));
}
for(const name of files)copy(name);
const policy="privacy-policy.html";
copy(fs.existsSync(path.join(root,policy))?policy:"PRIVACY_1_6_DRAFT.html",policy);
console.log(files.size+1,"verified files");
