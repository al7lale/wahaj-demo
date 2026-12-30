// Keeps the cost of a frame small and even without touching the picture: when a frame is due, what the page is told
// about it, and how often the graphics programs are looked up.

// ---- when the next frame is due
// A frame is drawn on the screen refresh nearest to its due time. The refresh interval is read from the callbacks
// themselves: the shortest recent gap, because a heavy frame only ever makes gaps longer.
export function framePacer(){
  const gaps=new Float64Array(24).fill(1000/60);
  let next=0,last=0,at=0;
  return (now,cap)=>{
    const gap=now-last;last=now;
    if(gap>2&&gap<100){gaps[at]=gap;at=(at+1)%gaps.length}
    if(!cap){next=0;return true}
    let refresh=1000/60;
    for(const g of gaps)if(g<refresh)refresh=g;
    // Half a refresh early is still the nearest one. A fixed margin would let a clock that is a hair early lose a whole refresh.
    if(now<next-refresh/2)return false;
    const step=1000/cap;
    next=next&&now-next<step?next+step:now+step;
    return true;
  };
}

// ---- the page
// Asking the window for its size settles every pending style change first, in the middle of a frame. It is asked when the
// window changes and remembered in between.
export const page={width:0,height:0};
export function measurePage(){page.width=window.innerWidth;page.height=window.innerHeight}
export const pageWidth=()=>page.width||window.innerWidth;
export const pageHeight=()=>page.height||window.innerHeight;
// Writing the value an element already has still makes the browser match the style rules again.
export function setHidden(element,on){on=!!on;if(element.hidden!==on)element.hidden=on}

// ---- the graphics programs
// A program is deleted with the last material that used it, and every wave would link the same ones again in the
// middle of the fight. One extra user each keeps them. The renderer drops them all with its drawing surface.
// Hand-written shaders are left alone: the renderer numbers each new one afresh, so a kept one would never be found again.
export function programKeeper(){
  const kept=new WeakSet();
  return renderer=>{
    const programs=renderer.info?.programs;
    if(!programs)return;
    // Every one is looked at: when one goes as another comes, the list is as long as before.
    for(const program of programs)if(!kept.has(program)){kept.add(program);if(program.type!=="ShaderMaterial")program.usedTimes++}
  };
}
// A see-through material with two sides is drawn twice, the far side first, and looked up again both times. On a
// flat shape, or where light is only added, one pass gives the same picture.
export function onePass(material){material.forceSinglePass=true;return material}
// All shadows are drawn with one shared material, which is rebuilt whenever a skinned body follows a rigid one.
// Skinned bodies get a copy of their own. It is taken from the renderer the first time one casts a shadow.
let skinned=null;
function lend(renderer,object,camera,shadowCamera,geometry,depth){
  delete object.onBeforeShadow;
  object.customDepthMaterial=skinned??=depth.clone();
}
// It outlives every body and every drawing surface, so whoever retires a surface has to release it there.
export const sharedShadows=()=>skinned?[skinned]:[];
// Every lit program is written for a number of shadows. Turning shadows off in the renderer would link all of them
// again, in the middle of the fight and just when the device is already struggling. So a light rests instead: its
// shadow is no longer drawn, and its place in the shadow map lies outside the map, where the shader stops at once.
export function restShadows(renderer,light,on){
  if(on&&light.shadow.matrix.elements[12]!==2)light.shadow.matrix.set(0,0,0,2, 0,0,0,2, 0,0,0,2, 0,0,0,1);
  if(renderer.shadowMap.autoUpdate!==on)return;
  renderer.shadowMap.autoUpdate=!on;
  if(!on)renderer.shadowMap.needsUpdate=true;
}
// Frees the materials under these roots. The parts of one piece often share a material, so each is let go once.
export function freeMaterials(roots,mine=()=>true){
 const own=new Set();
 for(const root of roots)root?.traverse(part=>{for(const m of [part.material].flat())if(m&&mine(m))own.add(m)});
 for(const m of own)m.dispose();
}
export function ownShadow(root){root.traverse(part=>{if(part.isSkinnedMesh&&!part.customDepthMaterial)part.onBeforeShadow=lend});return root}
