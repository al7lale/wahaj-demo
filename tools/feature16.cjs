// Render the original closing illustration and wordmark as store artwork, outside the app.
const { chromium } = require("playwright");
(async()=>{
 const {plate}=await import("../assets/dawn-scenes.js");
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 const p=await browser.newPage({viewport:{width:1024,height:500}});
 await p.setContent(`<!doctype html><html dir="rtl" lang="ar"><meta charset="utf-8"><style>
 body{margin:0;background:#0a1228;color:#fff2c4;text-align:center}
 svg{display:block;width:100%;position:absolute;top:18px}
 main{position:absolute;inset:302px 0 0;background:linear-gradient(transparent,#0a1228dd 48%,#0a1228 95%);padding-top:37px}
 b{font: bold 55px Georgia;color:#ffda8e;letter-spacing:7px;text-shadow:0 4px 12px #0a1228}
 div{font: bold 27px Tahoma;margin-top:5px}
 </style>${plate(4,"share")}<main><b dir="ltr">WAHAJ II</b><div>وهج ٢  ·  شظايا الفجر</div></main></html>`);
 await p.screenshot({path:"evidence/store16/feature.png"});
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
