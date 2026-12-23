const {chromium}=require("playwright"),assert=require("node:assert/strict");
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-angle=d3d11']});
 try{
 const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
 p.setDefaultTimeout(11000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,122))});
 const snap=id=>p.screenshot({path:'android/build/team-'+id+'.png'});
 await p.goto(require('url').pathToFileURL(process.argv[2]).href);
 const ready=()=>p.waitForSelector('#title.on #start:not([disabled])');
 await ready();await snap('menu');
 await p.tap('#open-room');await snap('room');
 assert.equal(await p.isVisible('#join-form'),false);
 await p.tap('#bots');
 assert.equal(await p.locator('#pick-grid button').count(),16);
 assert(await p.isDisabled('#pick-go'));
 await p.tap('#pick-random');assert.equal(await p.locator('#pick-grid :enabled').count(),3);
 while(await p.locator('#pick-slots :enabled').count()) await p.locator('#pick-slots :enabled').first().tap();
 const names=[];
 for(const id of ['mage','archer','falcon']){
   const card=p.locator('#pick-grid [data-hero="'+id+'"]');
   names.push(await card.textContent());await card.tap();
 }
 await snap('picker');await p.tap('#pick-go');await snap('guide');
 await p.tap('#welcome-back');assert(await p.isVisible('#pick-go'));
 await p.tap('#pick-go');await p.tap('#welcome-adjust');
 await p.selectOption('#view-mode','third');await p.tap('#view-close');await p.tap('#welcome-go');
 await p.waitForSelector('body.coop #switch-camera[data-mode="third"]');
 await p.waitForTimeout(2900);await snap('bots');
 await p.tap('#btn-pause');await p.waitForSelector('#pause-board span');
 for(const name of names) assert((await p.textContent('#pause-board')).includes(name),name);
 await p.reload();await ready();await p.tap('#open-room');await p.tap('#bots');
 for(const name of names) assert((await p.textContent('#pick-slots')).includes(name));
 await p.reload();await ready();await p.tap('#start');await p.tap('#welcome-hide');await p.tap('#welcome-go');
 await p.waitForSelector('#btn-light');await p.reload();await ready();await p.tap('#start');
 await p.waitForSelector('#btn-light');assert(!await p.isVisible('#view-welcome'));assert.deepEqual(errors,[]);
 console.log('PASS bots, camera, solo, persisted opt-out');
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,280));process.exitCode=1})
