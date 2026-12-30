// Links the graphics programs of a fight behind the title screen, so the first frames of a battle, the first boss
// and the first visit to the shop do not wait for the driver.
// One small piece of work per call. The driver links on its own threads: nothing here waits for it, the next call
// only asks whether it is done. After that every piece is drawn once, unseen, because some drivers and the texture
// uploads do their real work at the first drawing.

export const linked=renderer=>(renderer.info?.programs??[]).every(program=>program.isReady?.()!==false);

// A step: {build(), compile(piece), draw(piece), free(piece)}. Only `compile` is required.
// `patience` in milliseconds: a driver that never reports back does not hold the other pieces.
export function warmup({renderer,keep,steps,patience=6000,pause=60}){
  let list=[],at=0,piece=null,stage="build",since=0,next=0;
  // The first look into a finished program still costs up to a tenth of a second, so it is one program per call.
  let opened=new WeakSet();
  const open=target=>{
    const program=(target.info?.programs??[]).find(p=>p.getUniforms&&!opened.has(p));
    if(!program)return false;
    opened.add(program);program.getUniforms();program.getAttributes?.();return true;
  };
  const drop=()=>{if(stage!=="build"){const step=list[at];stage="build";try{step.free?.(piece)}finally{piece=null}}};
  // A step that fails is skipped. The fight then links that program itself, as it did before.
  const guard=(work,fallback)=>{try{return work()}catch(error){console.warn("Warm-up step skipped",error);drop();at++;return fallback}};
  return {
    get done(){return at>=list.length},
    // Again from the start: another drawing surface, or another shadow setting.
    restart(){drop();list=steps();at=0;next=0;opened=new WeakSet()},
    stop(){drop();at=list.length},
    // True while there is still something to do.
    tick(now){
      if(at>=list.length)return false;
      if(now<next)return true;
      const step=list[at],target=renderer();
      if(stage==="build")guard(()=>{
        piece=step.build?.()??null;stage="link";since=now;
        step.compile(piece);keep(target);
      });
      else if(linked(target)||now-since>patience)guard(()=>{
        if(open(target))return;
        step.draw?.(piece);keep(target);drop();at++;next=now+pause;
      });
      return at<list.length;
    }
  };
}
