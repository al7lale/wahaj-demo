// One painted face per hero, for any list outside the class picker.
export function heroFace(job){
 const face=document.createElement("span");
 const tile=document.querySelector('#practice-picks [data-job="'+job+'"]');
 face.className="hero-face"+(tile?.classList.contains("starter")?" starter":"");
 face.setAttribute("aria-hidden","true");
 if(tile)face.style.cssText=tile.style.cssText;
 return face;
}
