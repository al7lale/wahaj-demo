// One place decides what the Android Back button does. Duel.java calls window.wahjBack()
// and leaves the app only when the answer is false. Everything is read from the page itself,
// so it also works on the language window and on the failure screen, before the game is loaded.
const shown=el=>!!el&&!el.hidden&&el.offsetWidth>0;
// Windows can be stacked in any order. The page hit-test knows which one is really on top.
function topDialog(doc,open){
 const view=doc.defaultView;
 const hit=view&&doc.elementFromPoint?.(view.innerWidth/2,view.innerHeight/2)?.closest?.("dialog[open]");
 return hit||doc.activeElement?.closest?.("dialog[open]")||open.at(-1);
}
export function goBack(doc=document){
 const by=id=>doc.getElementById(id),on=id=>!!by(id)?.classList.contains("on");
 const press=id=>{by(id).click();return true};
 if(on("nowebgl"))return false;
 const open=[...doc.querySelectorAll("dialog[open]")];
 if(open.length){
  const box=topDialog(doc,open);
  // Choosing a language is the first screen of all. Nothing is behind it, so Back leaves.
  if(box.id==="language-welcome")return false;
  const ask=new Event("cancel",{cancelable:true});
  if(box.dispatchEvent(ask))box.close();
  // Reward chests refuse a careless Back until they are open. Then Back means "done".
  else if(box.open&&shown(box.querySelector("#pick-done")))box.querySelector("#pick-done").click();
  return true;
 }
 if(on("help"))return press("helpClose");
 if(on("end"))return press("home");
 if(doc.body.classList.contains("placing"))return press("layout-cancel");
 if(on("pause")){
  // The zoom preview hides the pause card. Bring the card back before leaving it.
  if(by("pause").classList.contains("adjusting")){by("pause").classList.remove("adjusting");return true}
  return press("resume");
 }
 if(doc.body.classList.contains("training"))return press("leave-practice");
 if(doc.body.classList.contains("playing"))return press("btn-pause");
 return false;
}
