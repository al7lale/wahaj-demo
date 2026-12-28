// Export only the approved square master. Preview common launcher masks.
const fs=require('node:fs'),{chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 const page=await b.newPage();
 const pngs=await page.evaluate(async src=>{
 const img=new Image();img.src=src;await img.decode();
 const make=(size,scale,dy)=>{
 const c=document.createElement('canvas');c.width=c.height=size;
 const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';
 ctx.fillStyle='#031224';ctx.fillRect(0,0,size,size);
 ctx.drawImage(img,Math.round(size*(1-scale)/2),Math.round(size*dy),size*scale,size*scale);
 return c;
 };
 const store=make(512,1.28,-.12),small=make(192,1.28,-.12),mask=make(512,1.04,0),android=make(512,1,.052);
 const preview=make(600,1,0);preview.height=210;
 const ctx=preview.getContext('2d');ctx.fillStyle='#111926';ctx.fillRect(0,0,600,210);
 [store,android,android].forEach((art,i)=>{
 ctx.save();ctx.beginPath();ctx.roundRect(10+i*200,15,180,180,i===1?90:40);ctx.clip();
 const s=i?270:180;
 ctx.drawImage(art,100+i*200-s/2,105-s/2,s,s);
 ctx.restore();
 });
 return [store,small,mask,android,preview].map(c=>c.toDataURL().split(',')[1]);
 },'data:image/png;base64,'+fs.readFileSync('branding/eclipse.png').toString('base64'));
 const res='android/src/main/res/';
 ['icons/icon-512.png','icons/icon-192.png','icons/icon-maskable-512.png',res+'drawable-nodpi/shield.png','evidence/eclipse-preview.png'].forEach((p,i)=>fs.writeFileSync(p,Buffer.from(pngs[i],'base64')));
 fs.copyFileSync('icons/icon-192.png',res+'drawable/emblem.png');
 }finally{await b.close()}
})();
