// Surfaces, light and grounding: what fighters are made of, how each realm is developed, and the contact shadows.
import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {run,tick,saved} from "./harness.mjs";
import {surfaces,surfaceOf,finish,grainMap,grainSize,paintGrain,grainOf,grainFragment,grainVertex} from "../assets/surfaces.js";
import {edgeLight,lit,shadowPool,contactStamp} from "../assets/radiance.js";
import {rigs,rigFor} from "../assets/atmosphere.js";
import {catalog,madeOf} from "../assets/finery.js";
import {kingdoms,mantle} from "../assets/realms.js";
import {crown} from "../assets/duels.js";
import {bonds,eyeResources} from "../assets/shadow.js";
import {graphicsResources,portraitStudio,partyAPI,rimLight} from "../assets/game.js";
import {attach} from "../assets/regalia.js";
import {rh as ACES,We as Standard,De as Basic,M0 as Scene,ie as Color} from "../assets/three-runtime.js";

// The stamp is painted on a canvas, and so are the heroes' faces. Only the calls are needed here, not the pixels.
// The stamp is the one picture with a round gradient from the middle of a 64-pixel canvas.
let canvases=0;
const stops=[];
const pen=()=>new Proxy({},{get:(own,key)=>key in own?own[key]:key==="createRadialGradient"?(...at)=>{
 const stamp=at.join()==="32,32,0,32,32,32";if(stamp)canvases++;
 return {addColorStop:(at,color)=>{if(stamp)stops.push([at,color])}};
}:key==="createLinearGradient"?()=>({addColorStop(){}}):()=>{}});
globalThis.document??={createElement:()=>({getContext:pen})};
const read=file=>readFile(new URL("../"+file,import.meta.url),"utf8");
const parts=unit=>{const list=[];unit.root.traverse(m=>{if(m.isMesh)for(const x of [m.material].flat())if(x.isMeshStandardMaterial)list.push([m.name,x])});return list};
const within=(v,[lo,hi],label)=>assert.ok(v>=lo&&v<=hi,label+" "+v);

test("ACES develops the picture and every realm has its own balanced exposure",async()=>{
 const game=await read("assets/game.js");
 assert.equal(ACES,4);assert.match(game,/made\.toneMapping = rh;/);
 assert.match(game,/e\.toneMappingExposure = realmExposure \* chosenExposure\(\)/);
 assert.match(game,/a\.onBiome = \(Z\) => \{ i\.setBiome\(Z\); realmExposure = rigFor\(Z\)\.exposure; expose\(\); \}/);
 for(const [id,rig] of Object.entries(rigs))within(rig.exposure,[.85,1.25],id);
 assert.ok(rigs.snow.exposure<rigs.gold.exposure&&rigs.cavern.exposure>rigs.gold.exposure,"bright realms are held back, dark ones opened");
 assert.equal(rigFor("nowhere"),rigs.gold);
});
test("every realm is graded apart, with a strong key and a rim that competes with it",()=>{
 const ids=["gold","snow","desert","forest","volcano",...Object.keys(kingdoms),"abyss","mirage"];
 for(const id of ids)assert.ok(Object.hasOwn(rigs,id),id);
 const looks=ids.map(id=>[rigs[id].key[0],rigs[id].rim[0],rigs[id].hemi[0],rigs[id].edge].join());
 assert.equal(new Set(looks).size,ids.length);assert.equal(new Set(ids.map(id=>rigs[id].fog.join()+rigs[id].floor)).size,ids.length);
 for(const id of ids){
  const {key,rim,fill,hemi,ambient}=rigs[id];
  assert.ok(key[1]>=2.7&&key[1]>hemi[2]*3,id+" key");assert.ok(rim[1]>=2.3&&rim[1]>fill[1]*2,id+" rim");assert.ok(ambient<.25,id+" ambient");
  assert.ok(key[2][2]>0&&rim[2][2]<0,id+" the rim stands behind the fighters");
 }
});
test("the number of lights is fixed",async()=>{
 const game=await read("assets/game.js"),arena=game.slice(game.indexOf("function v_(s, stone)"),game.indexOf("const M_ ="));
 assert.equal(arena.match(/new Nr\(/g).length,3,"key, rim and fill");assert.equal(arena.match(/new Xh\(/g).length,1);
});
test("one small grain picture is drawn once and shared",()=>{
 const map=grainMap();assert.equal(grainMap(),map);assert.ok(map.isDataTexture);
 assert.equal(map.image.width,grainSize);assert.ok(grainSize<=128);assert.equal(map.image.data.length,grainSize**2*4);
 assert.deepEqual(paintGrain(),map.image.data,"the same on every device");
 // Four different patterns, each centred, so the average roughness is the one in the table.
 const data=map.image.data,channel=c=>data.filter((_,i)=>i%4===c);
 const seen=[0,1,2,3].map(c=>{const v=channel(c),mean=v.reduce((a,b)=>a+b,0)/v.length;within(mean,[125,130],"mean "+c);assert.ok(Math.max(...v)-Math.min(...v)>120,"contrast "+c);return v.join()});
 assert.equal(new Set(seen).size,4);
 saved.clear();const g=run(),maps=new Set(),version=map.version;
 for(let i=0;i<6;i++)for(const kind of ["swarmer","brute","caster"])for(const [,m] of parts(g.spawnEnemy(kind,i,3)))if(m.roughnessMap)maps.add(m.roughnessMap);
 tick(g,30);assert.deepEqual([...maps],[map]);assert.equal(map.version,version,"never uploaded again");
});
test("skin, cloth, leather and metal keep to their own bands",()=>{
 const bands={skin:[[.72,.85],[0,0]],cloth:[[.82,.94],[0,0]],leather:[[.55,.70],[.03,.08]],metal:[[.22,.38],[.78,.92]]};
 for(const [kind,[rough,metal]] of Object.entries(bands)){
  const m=finish(new Standard(),kind),s=surfaces[kind];
  within(m.roughness,rough,kind);within(m.metalness,metal,kind+" metalness");assert.equal(m.roughnessMap,grainMap());
  // The darkest and the brightest grain stay in the band too.
  for(const d of [-.5,.5])within(m.roughness*(1+d*s.grain),rough,kind+" grain");
 }
 assert.equal(new Set(Object.keys(bands).map(k=>grainOf({userData:{surface:k}}).join())).size,4);
 const glow=new Basic();assert.equal(finish(glow,"metal"),glow);assert.equal(glow.roughnessMap,undefined);
 const eyes=new Standard();finish(eyes,surfaceOf("Skeleton_Mage_Eyes"));assert.equal(eyes.roughnessMap,null);
});
test("heroes, foes, bosses and weapons are made of the right things",()=>{
 saved.clear();const g=run(),kind=(unit,name)=>parts(unit).find(([n])=>name.test(n))?.[1].userData.surface;
 const hero=g.active();
 assert.equal(kind(hero,/_Head$/),"skin");assert.equal(kind(hero,/_Body$/),"cloth");assert.equal(kind(hero,/_Leg/),"leather");
 assert.equal(kind(hero,/^cape-sway$/),"cloth");assert.equal(kind(hero,/^crest$/),"metal");assert.equal(kind(hero,/^guild-collar$/),"metal");
 const blade=new Set();hero.grip.traverse(m=>m.material&&blade.add(m.material.userData.surface));assert.ok(blade.has("metal")&&blade.has("leather"));
 const brute=g.spawnEnemy("brute",2,2);assert.equal(kind(brute,/Helmet/),"metal");assert.equal(kind(brute,/Cloak/),"cloth");assert.equal(kind(brute,/Skeleton_Axe/),"metal");
 g.beginBoss();const boss=g.enemies.find(e=>e.enemyKind==="boss");
 for(const unit of [hero,brute,boss])for(const [name,m] of parts(unit)){
  if(/Eyes/.test(name))continue;
  assert.ok(surfaces[m.userData.surface],unit.name+" "+name);assert.ok(m.onBeforeCompile.edge,name+" has the edge light");
 }
 // Parts of one model no longer share a single finish.
 assert.ok(new Set(parts(hero).map(([,m])=>m.roughness)).size>=4);
 for(const item of catalog)assert.ok(surfaces[madeOf(item)],item.id);
});
test("bond colour, hit flash, boss rage and late crowns survive the new surfaces",()=>{
 saved.clear();const g=run();g.beginBoss();const b=g.enemies.find(e=>e.enemyKind==="boss");b.shields=0;
 const body=b.mats.find(m=>!m.userData.face);
 b.flash=0;b.enraged=false;g.poseAll(.016);const calm=body.emissiveIntensity;
 b.flash=1;g.poseAll(0);assert.ok(body.emissiveIntensity>calm,"flash");
 b.flash=0;b.enraged=true;g.poseAll(.016);assert.ok(body.emissive.r>body.emissive.b*2&&body.emissiveIntensity>calm,"rage");b.enraged=false;
 g.kill(b,g.active());b.joinLeft=0;mantle(b,"cosmic");crown(g,b,2);g.poseAll(.016);
 const late=parts(b).filter(([n])=>!/Eyes/.test(n));
 assert.ok(late.some(([n])=>n==="realm-cosmic"));
 for(const [n,m] of late)assert.equal(m.shadowLook,b.shadow,n);
 assert.equal(b.shadow.accent.value.getHex(),bonds[b.shadowSlot].accent);
 assert.equal(new Set(late.map(([,m])=>m.customProgramCacheKey())).size,1,"one program key");
 const versions=late.map(([,m])=>m.version);for(let i=0;i<60;i++)g.poseAll(.016);assert.deepEqual(late.map(([,m])=>m.version),versions,"nothing is compiled again");
});
test("a piece of equipment takes the colour of whoever wears it first",()=>{
 const m=lit(new Standard(),"metal"),shader={uniforms:{},vertexShader:"#include <begin_vertex>",fragmentShader:"#include <roughnessmap_fragment>\n#include <metalnessmap_fragment>\n#include <normal_fragment_maps>\n#include <opaque_fragment>"};
 m.onBeforeCompile(shader);const mine={value:new Color("#123456")},other={value:new Color("#654321")},version=m.version;
 edgeLight(m,mine);assert.equal(shader.uniforms.wahajRole,mine);edgeLight(m,other);assert.equal(shader.uniforms.wahajRole,mine);assert.equal(m.version,version);
 assert.deepEqual(shader.uniforms.wahajGrain.value,grainOf(m));
});
test("the shader patch meets every chunk of the shipped renderer",async()=>{
 const runtime=await read("assets/three-runtime.js");
 for(const chunk of ["roughnessmap_fragment","metalnessmap_fragment","normal_fragment_maps","opaque_fragment","begin_vertex"])assert.ok(runtime.includes("#include <"+chunk+">"),chunk);
 const code=grainFragment("#include <map_fragment>\n#include <roughnessmap_fragment>\n#include <metalnessmap_fragment>\n#include <normal_fragment_maps>");
 assert.doesNotMatch(code,/#include <(roughness|metalness)map_fragment>/);assert.match(code,/#include <normal_fragment_maps>/);assert.doesNotMatch(code,/NaN|undefined/);
 for(const [,a,b] of code.matchAll(/smoothstep\(([-.\d]+),([-.\d]+),/g))assert.ok(Number(a)<Number(b),a+" < "+b);
 assert.match(grainVertex("#include <begin_vertex>"),/vGrainAt=position/);
});
const floor=()=>{
 const scene=new Scene(),draw=shadowPool(scene,(_,x)=>x*.1),pool=scene.getObjectByName("Contact shadows");
 const unit=(x,z,radius=.5)=>({alive:true,radius,pos:{x,z},root:{visible:true},blob:{visible:true}});
 const hero=unit(0,0),game={inspecting:false,active:()=>hero,enemies:[unit(3,1),unit(-3,2,1.35)],allies:[unit(5,5)],remoteFighters:[{hero:unit(-6,0)}]};
 return {scene,draw,pool,hero,game,unit};
};
test("contact shadows lie face up under every fighter and follow the floor",()=>{
 const {draw,pool,hero,game}=floor(),pos=pool.geometry.attributes.position,index=pool.geometry.index;
 draw(game);assert.ok(pool.visible);assert.equal(pool.geometry.drawRange.count,5*24);
 // A stamp that faces down is thrown away by the graphics card and never seen.
 for(let t=0;t<pool.geometry.drawRange.count;t+=3){
  const [a,b,c]=[0,1,2].map(k=>index.getX(t+k)),up=(pos.getZ(b)-pos.getZ(a))*(pos.getX(c)-pos.getX(a))-(pos.getX(b)-pos.getX(a))*(pos.getZ(c)-pos.getZ(a));
  assert.ok(up>0,"triangle "+t/3);
 }
 for(let i=0;i<45;i++)assert.ok(Math.abs(pos.getY(i)-(pos.getX(i)*.1+.026))<1e-5,"terrace height");
 const middle=n=>[pos.getX(n*9+4),pos.getZ(n*9+4)],width=n=>Math.hypot(pos.getX(n*9+2)-pos.getX(n*9),pos.getZ(n*9+2)-pos.getZ(n*9));
 for(const [n,u] of [hero,...game.enemies,...game.allies,game.remoteFighters[0].hero].entries()){const [x,z]=middle(n);assert.ok(Math.hypot(x-u.pos.x,z-u.pos.z)<.35,"under unit "+n);assert.equal(u.blob.visible,false,"one shadow per body")}
 assert.ok(width(2)>width(1)*2,"a boss stands on a larger one");
 const ground=width(0);hero.hop=2;draw(game);assert.ok(width(0)<ground,"smaller in the air");
});
test("contact shadows leave with their owner and cost nothing new",()=>{
 const {draw,pool,hero,game,unit}=floor(),array=pool.geometry.attributes.position.array,geometry=pool.geometry;
 draw(game);game.enemies[0].alive=false;game.allies[0].root.visible=false;draw(game);
 assert.equal(pool.geometry.drawRange.count,3*24);assert.equal(game.enemies[0].blob.visible,true);
 game.enemies=[];game.allies=[];game.remoteFighters=[];hero.alive=false;draw(game);assert.equal(pool.visible,false);assert.equal(pool.geometry.drawRange.count,0);
 hero.alive=true;game.inspecting=true;draw(game);assert.equal(pool.visible,false);game.inspecting=false;
 game.enemies=Array.from({length:90},(_,i)=>unit(i%9,i/9));for(let i=0;i<200;i++)draw(game);
 assert.equal(pool.geometry.drawRange.count,64*24,"bounded");assert.equal(pool.geometry,geometry);assert.equal(pool.geometry.attributes.position.array,array);
 const other=floor();assert.equal(other.pool.material.map,pool.material.map);assert.equal(contactStamp(),pool.material.map);assert.equal(canvases,1,"one stamp for the arena and the home studio");
 assert.match(stops[0][1],/f0$/);assert.match(stops.at(-1)[1],/00$/,"soft to nothing");
});
test("the camera preview shows no shadow of the last fight, and the next fight has its own",async()=>{
 const {draw,pool,game,hero}=floor();draw(game);assert.ok(pool.visible);
 draw.rest();assert.equal(pool.visible,false);assert.equal(pool.geometry.drawRange.count,0);
 game.enemies=[];game.allies=[];game.remoteFighters=[];draw(game);assert.ok(pool.visible);assert.equal(pool.geometry.drawRange.count,24);assert.equal(hero.blob.visible,false);
 const code=await read("assets/game.js"),from=code.indexOf("function renderPreview(dt){"),rest=code.indexOf("contact.rest();",from);
 assert.ok(rest>from&&rest<code.indexOf("view.render(",from),"before the first picture");
});
test("the parts of one piece share a material, and it is released once",()=>{
 saved.clear();const g=run("falcon"),hero=g.active(),times=new Map();
 for(const name of ["handslotr","handslotl"])hero.rig.getObjectByName(name).getObjectByName("chosen-weapon").traverse(m=>{if(m.material?.userData.forged&&!times.has(m.material)){times.set(m.material,0);m.material.addEventListener("dispose",()=>times.set(m.material,times.get(m.material)+1))}});
 assert.ok(times.size);g.discipline="warrior";g.startRun();assert.equal(g.active().job,"warrior");assert.ok([...times.values()].every(n=>n===1),String([...times.values()]));
});
test("the new file works offline",async()=>{
 const worker=await read("sw.js");assert.ok(worker.includes('"./assets/surfaces.js"'));assert.ok(Number(worker.match(/PREFIX \+ "(\d+)"/)[1])>=142,"returning players never mix the old cache with the new files");
});
// A renderer that only notes what it was asked to draw.
const camera=()=>new Scene();
test("the portrait studio prints one contact shadow and gives the hero back as it was",()=>{
 saved.clear();const hero=run().active(),draw=portraitStudio(),home=hero.root.parent;let seen=0;
 const renderer={toneMappingExposure:.7,render(scene){seen++;assert.equal(hero.root.parent,scene);assert.equal(hero.blob.visible,false,"the hero's own disc rests");assert.ok(scene.getObjectByName("studio-contact").visible)}};
 for(const before of [true,false]){hero.blob.visible=before;draw(renderer,camera(),hero,0);assert.equal(hero.blob.visible,before);assert.equal(hero.root.parent,home)}
 hero.blob.visible=true;
 assert.throws(()=>draw({render(){assert.equal(hero.blob.visible,false);throw new Error("lost")}},camera(),hero,0),/lost/);
 assert.equal(hero.blob.visible,true,"also after a failed frame");assert.equal(hero.root.parent,home);assert.equal(seen,2);
 const {blob}=hero;hero.blob=undefined;draw({render(){}},camera(),hero,0);hero.blob=blob;
});
test("a lost drawing surface frees the portrait studio and its reflections",async()=>{
 saved.clear();const hero=run().active();
 for(let round=0;round<3;round++){
  const draw=portraitStudio(),freed=new Set();let scene;
  draw({render(s){scene=s}},camera(),hero,0);
  const own=[scene.environment,scene.background];
  scene.traverse(m=>{if(m.isMesh)own.push(m.geometry,m.material)});
  assert.ok(scene.environment?.isTexture&&own.length>10);
  for(const r of own)r.addEventListener("dispose",()=>freed.add(r));
  draw.dispose();
  for(const r of own)assert.ok(freed.has(r),r.type+" is freed");
  assert.equal(scene.environment,null);assert.equal(scene.background,null);
 }
 const game=await read("assets/game.js"),from=game.indexOf("function releaseGraphics(){"),body=game.slice(from,game.indexOf("function watchSurface(",from));
 assert.match(body,/clearIdentitySpares\(0,resources\);\s*releaseShapes\(resources\);[\s\S]*studio\?\.dispose\(resources\);\s*studio=undefined;/);
 // The stamp under the feet and the guardians' eyes belong to the arena and to the studio: one release lets each go once.
 const draw=portraitStudio(),{scene:arena}=floor(),times=new Map();let scene;
 draw({render(s){scene=s}},camera(),hero,0);const done=graphicsResources(arena),all=new Set([...done,...graphicsResources(scene)]);
 assert.ok(done.has(contactStamp())&&eyeResources().every(r=>done.has(r)));
 for(const r of all)r.addEventListener("dispose",()=>times.set(r,(times.get(r)||0)+1));
 for(const r of done)r.dispose();draw.dispose(done);
 for(const r of all)assert.equal(times.get(r),1,(r.type||"texture")+" is released once");
 assert.equal(game.match(/portraitStudio\(/g).length-1,game.match(/studio ?\?\?= ?portraitStudio\(drawCharacters\.still\)/g).length,"always built on demand");
});
test("equipment in the previews takes the hero's rim colour",async()=>{
 saved.clear();const g=run(),hero=partyAPI(g).hero("warrior",g.lib);
 attach(hero,[0,1,2,3,4].map(slot=>({slot,rank:2,level:1,set:0})));
 const shaders=hero.gearMeshes.map(({material})=>{const shader={uniforms:{},vertexShader:"",fragmentShader:""};material.onBeforeCompile(shader);return shader});
 assert.ok(shaders.length>=5);for(const s of shaders)assert.notEqual(s.uniforms.wahajRole,hero.rim,"loose until worn");
 rimLight(hero);for(const s of shaders)assert.equal(s.uniforms.wahajRole,hero.rim);
 // Each preview binds the colour after the last piece is on and before the first picture.
 const game=await read("assets/game.js");
 for(const [start,last,bind,first] of [
  ["a.previewOutfit=(","boons.dressWares(unit","rimLight(unit)","portraitStudio("],
  ["a.gearStudio=(","attach(h,parts)","rimLight(h)","return {"],
  ["function renderPreview(dt){","applyGear(a,standIn)","rimLight(standIn)","view.render("],
 ]){
  const code=game.slice(game.indexOf(start)),at=[last,bind,first].map(x=>code.indexOf(x));
  assert.ok(at[0]>0&&at[0]<at[1]&&at[1]<at[2],start+" "+at);
 }
});
test("a button that lights up in mid-fight needs no new drawing program",async()=>{
 // Seen on a GTX 970M: a blurred inset shadow here froze the picture for about 90 ms, a gradient of six stops for 360 ms.
 const css=(await read("assets/hud.css")).replace(/\/\*[\s\S]*?\*\//g,""),halo=css.match(/#actions :is\(\.act,\.ult-btn\)::after\{([^}]*)\}/)[1];
 assert.doesNotMatch(halo,/box-shadow:[^;]*\binset\b/);
 const glow=halo.match(/radial-gradient\((.*)\)/)[1];
 assert.ok(glow.match(/#[0-9a-f]+/gi).length<=3,"at most three colour stops");
});
