// The round radar: where a place on the floor lands on the map, what each marker means, when it draws, and its setting.
import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {buildArena,shapes} from "../assets/arena.js";
import {beat,hold,kindOf,minimap,project,shown,tones} from "../assets/minimap.js";
const read=f=>readFile(new URL("../"+f,import.meta.url),"utf8"),near=(a,b,say)=>assert.ok(Math.abs(a-b)<1e-9,say+" "+a+" "+b);

test("up on the map is away from the camera, right is right, at every turn of the camera",()=>{
 for(const yaw of [0,Math.PI/4,1.9,-2.7,Math.PI]){
  // The camera stands at (sin yaw, cos yaw) from the hero and looks at them.
  const away=project(-Math.sin(yaw),-Math.cos(yaw),yaw,10,{});near(away.x,0,"straight ahead");near(away.y,-10,"up");
  const right=project(Math.cos(yaw),-Math.sin(yaw),yaw,10,{});near(right.x,10,"right");near(right.y,0,"level");
  const p=project(3,-7,yaw,2,{});near(Math.hypot(p.x,p.y),2*Math.hypot(3,7),"distances keep their share");
 }
 const out={};assert.equal(project(1,2,.3,4,out),out,"the caller's own object is filled");
});
test("markers stay whole inside the rim",()=>{
 const far=hold({x:300,y:400},40);near(Math.hypot(far.x,far.y),40,"rim");near(far.x/far.y,.75,"same direction");assert.deepEqual(hold({x:3,y:4},40),{x:3,y:4});
});
test("each kind of fighter has its own marker",()=>{
 const unit=o=>({alive:true,hp:5,team:"foe",enemyKind:"swarmer",...o});
 assert.equal(kindOf(unit()),1);assert.equal(kindOf(unit({enemyKind:"boss"})),2);assert.equal(kindOf(unit({team:"ally"})),3);assert.equal(kindOf(unit({team:"ally",enemyKind:"boss"})),4);
 for(const gone of [null,undefined,unit({alive:false}),unit({hp:0}),unit({node:true})])assert.equal(kindOf(gone),0);
 assert.equal(kindOf(unit({node:true,enemyKind:"double"})),1);assert.equal(new Set(Object.values(tones)).size,Object.keys(tones).length);
});
test("it is on in every battle and off with the setting, outside a battle and between two beats",()=>{
 for(const mode of ["title","victory","defeat"])assert.equal(shown({mode},true),false);assert.equal(shown({mode:"playing"},true),true);assert.equal(shown({mode:"playing"},false),false);
 const calls=[],had=globalThis.window;
 const ctx=new Proxy({},{get:(o,k)=>o[k]??((...a)=>{calls.push([k,...a])}),set:(o,k,v)=>{o[k]=v;if(k==="fillStyle")calls.push(["tone",v]);return true}});
 const canvas={hidden:true,clientWidth:96,width:0,height:0,setAttribute(k,v){this[k]=v},getContext:()=>ctx},resized=[];
 globalThis.window={devicePixelRatio:2,addEventListener:(k,f)=>resized.push(f)};
 try{
  const hero={alive:true,hp:9,pos:{x:0,z:0},yaw:0},foe={alive:true,hp:5,team:"foe",enemyKind:"boss",pos:{x:9,z:2}},friend={alive:true,hp:5,team:"ally",enemyKind:"boss",pos:{x:-4,z:1}};
  const game={mode:"playing",viewYaw:.7,pilot:()=>hero,arenaRadius:()=>19,layout:buildArena("circle",19),enemies:[foe],allies:[friend],remoteFighters:[{hero:{alive:true,hp:3,pos:{x:1,z:1}}}]},prefs={"minimap-toggle":true};
  const map=minimap(game,canvas,prefs);
  assert.equal(map.tick(0),true);assert.equal(canvas.hidden,false);assert.equal(canvas.width,192,"sharp on a dense screen");
  const seen=calls.filter(c=>c[0]==="tone").map(c=>c[1]);for(const k of ["self","foe","ally","guardian"])assert.ok(seen.includes(tones[k]),k);
  calls.length=0;assert.equal(map.tick(beat-1),false);assert.equal(calls.length,0,"nothing between two beats");assert.equal(map.tick(beat),true);assert.ok(beat>=66&&beat<=100,"10 to 15 a second");
  for(const shape of shapes){game.layout=buildArena(shape,19);assert.equal(map.tick(beat*(3+shapes.indexOf(shape))),true,shape)}
  game.shard={road:true};game.layout={shape:"trail",half:5.45,start:-2,end:()=>9};calls.length=0;assert.equal(map.tick(1e5),true,"the story road");assert.ok(calls.some(c=>c[0]==="strokeRect"&&c[1]===19&&c[3]===11),"its edges");game.shard=null;
  prefs["minimap-toggle"]=false;calls.length=0;assert.equal(map.tick(2e5),false);assert.equal(canvas.hidden,true);assert.equal(calls.length,0);
  prefs["minimap-toggle"]=true;assert.equal(map.tick(3e5),true);game.mode="title";map.tick(4e5);assert.equal(canvas.hidden,true);
  assert.ok(canvas["aria-label"]);
 }finally{globalThis.window=had}
});
test("the switch is on by default, is remembered, has both languages and ships offline",async()=>{
 const [html,game,lobby,words,sw]=await Promise.all(["index.html","assets/game.js","assets/lobby.js","assets/words.js","sw.js"].map(read));
 assert.match(html,/الخريطة المصغرة<input type="checkbox" id="minimap-toggle" checked/);assert.match(html,/<canvas id="minimap" hidden>/);
 assert.match(game,/"minimap-toggle": true/);assert.match(lobby,/"fps-toggle", "minimap-toggle"\]/);assert.match(words,/"الخريطة المصغرة":"Minimap"/);assert.ok(sw.includes('"./assets/minimap.js"'));
 const code=await read("assets/minimap.js");assert.doesNotMatch(code,/three-runtime|renderer/,"no 3D pass of its own");
});
