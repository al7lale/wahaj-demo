// Produce the same authoritative room simulation for a browser worker, isolated from player saves.
const fs=require("node:fs"),path=require("node:path");
const site=path.resolve(process.argv[2]),base=path.join(__dirname,"..");
const read=name=>fs.readFileSync(path.join(base,name),"utf8").replaceAll("\r\n","\n");
const write=(file,text)=>fs.writeFileSync(path.join(site,file),text);
function convert(file){
 const source=read(file+".cjs")
 .replace(/^const .*require\("node:.*$/gm,"")
 .replace(/^const (\{.*?\})\s*=\s*require\("(.+?)(?:\.cjs|\.js)"\);/gm,'import $1 from "$2.js";')
 .replace(/^const (\w+)\s*=\s*require\("(.+?).cjs"\);/gm,'import * as $1 from "$2.js";')
 .replace('M0: Scene, Qe: Group, w_: Loader','M0 as Scene, Qe as Group, w_ as Loader')
 .replace(/module\.exports\s*=\s*(\{.*\});/g,'export $1;')
 .replace(/function preload\(\) \{[\s\S]*?\n\}/,'function preload(){ return library ??= ox(); }')
 .replace('room.timer.unref();','')
 .replace('msg.suit >= -6','msg.suit >= -14')
 .replace('} while (rooms.has(code));','} while (rooms.has(code)); code=self.roomCode;');
 if(source.includes('require(')||source.includes('module.exports'))throw Error(file);
 write(file+'.js', (file==='coop-objectives'?'':`function randomBytes(n){
 const bytes=crypto.getRandomValues(new Uint8Array(n));
 bytes.toString=()=>Array.from(bytes,x=>x.toString(16).padStart(2,"0")).join("");
 return bytes;
}
const randomInt=()=>crypto.getRandomValues(new Uint32Array(1))[0];
`)+source);
}
for(const file of ['power-room','coop-objectives','coop-server'])convert(file);
write('room-worker.js',read("tools/room-worker.js"));
write('assets/site-peer.js',read("tools/site-peer.js"));
write('assets/coop.js','import {siteSocket} from "./site-peer.js";\n'+read('assets/coop.js')
 .replace('new WebSocket(endpoint)','siteSocket(s.code)')
 .replace('const friends=network.content==="playtest";','const friends=true;')
 .replace('    actions(true);','    status.textContent+=t(" · أبقِ صفحة المضيف مفتوحة. الاتصال المباشر قد يكشف عنوان الشبكة، شارك الرمز مع أصدقائك فقط."," · Keep the host tab open. Direct connections may reveal your IP. Share with friends only.");\n    actions(true);')
 .replace('if (!s.playing || ++s.attempt','if (!s.playing || ws.host || ++s.attempt')
 .replace('remember({ code: s.code, token: s.token });','remember(s.socket.host?null:{ code: s.code, token: s.token });'));
write('assets/rooms.js',read('assets/rooms.js').replace('local?.content==="playtest"','true'));
write('index.html',read('index.html').replace('<head>','<head><meta name="wahaj-lan" content="peer-site"><script>document.documentElement.classList.add("lightapp")</script>').replace('./assets/entry.js','./assets/entry.js'));
write("sw.js",read("sw.js").replace('PREFIX + "66"','PREFIX + "peer19"').replace('const PRECACHE = [','const PRECACHE = ["./assets/site-peer.js","./room-worker.js","./coop-server.js","./coop-objectives.js","./power-room.js",'));

write("privacy-policy.html",`<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>وهج ٢ · اللعب عبر الويب</title><style>body{font:18px/1.9 system-ui;margin:5vh auto;padding:20px;max-width:640px;background:#101828;color:#fff2d7}a{color:#7de3df}</style><h1>الخصوصية في نسخة الويب التجريبية</h1><p>يحفظ المتصفح تقدّمك وإعداداتك محلياً، وقد تضيع إذا مسحت بيانات الموقع. بيانات نسخة التطبيق منفصلة.</p><p>عند دخول غرفة، يستخدم المتصفح خدمة PeerJS لتنسيق الاتصال بين اللاعبين. يستضيف منشئ الغرفة القتال على جهازه. تتبادل الأجهزة أسماء اللعب وحالة الفريق ومدخلات القتال والعتاد اللازم للجولة. قد يظهر عنوان الإنترنت للمشاركين وخدمات الاتصال. اختر اسماً مستعاراً وشارك الرمز مع من تثق بهم فقط. تنتهي الغرفة بخروج المضيف.</p><p>تعالج خدمات الاستضافة والاتصال بيانات الشبكة اللازمة لتقديم اللعبة. لا تضع معلومات شخصية في اسم اللاعب.</p><a href="/">العودة إلى وهج ٢</a></html>`);
