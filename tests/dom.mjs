// Just enough of a page for the menu modules to run without a browser: a tree, ids, simple
// selectors, buttons that click and dialogs that open. Layout is checked in the browser tests.
class Element{
 constructor(tag){
   this.tagName=tag.toUpperCase();this.childNodes=[];this.parentElement=null;this.dataset={};this.attributes={};
   this.id="";this.className="";this.hidden=false;this.disabled=false;this.open=false;this.listeners={};
   this.style={setProperty(k,v){this[k]=v}};
   const names=()=>this.className.split(/\s+/).filter(Boolean),el=this;
   this.classList={contains:c=>names().includes(c),add(...c){el.className=[...new Set([...names(),...c])].join(" ")},
     remove(...c){el.className=names().filter(x=>!c.includes(x)).join(" ")},
     toggle(c,on=!names().includes(c)){this[on?"add":"remove"](c);return on}};
 }
 get children(){return this.childNodes.filter(n=>n instanceof Element)}
 get firstChild(){return this.childNodes[0]??null}
 get lastChild(){return this.childNodes.at(-1)??null}
 get isConnected(){let n=this;while(n.parentElement)n=n.parentElement;return n===document.body}
 get textContent(){return this.childNodes.map(n=>n instanceof Element?n.textContent:n).join("")}
 set textContent(v){this.replaceChildren(...(String(v)?[String(v)]:[]))}
 set innerHTML(html){this.replaceChildren();parse(html,this)}
 get innerHTML(){return this.childNodes.map(n=>n instanceof Element?"<"+n.tagName.toLowerCase()+">"+n.innerHTML:n).join("")}
 insert(at,nodes){
   for(const n of nodes){if(n instanceof Element){n.remove();n.parentElement=this}}
   this.childNodes.splice(at,0,...nodes);
 }
 append(...nodes){this.insert(this.childNodes.length,nodes)}
 prepend(...nodes){this.insert(0,nodes)}
 after(...nodes){this.parentElement.insert(this.parentElement.childNodes.indexOf(this)+1,nodes)}
 remove(){const p=this.parentElement;if(p)p.childNodes.splice(p.childNodes.indexOf(this),1);this.parentElement=null}
 replaceChildren(...nodes){for(const n of this.children)n.parentElement=null;this.childNodes=[];this.append(...nodes)}
 insertAdjacentHTML(where,html){const box=new Element("div");parse(html,box);this[where==="afterbegin"?"prepend":"append"](...box.childNodes.slice())}
 setAttribute(k,v){if(k==="id"||k==="class")this[k==="id"?"id":"className"]=v;else this.attributes[k]=String(v)}
 getAttribute(k){return this.attributes[k]??null}
 addEventListener(type,fn){(this.listeners[type]??=[]).push(fn)}
 fire(type){const e={preventDefault(){this.prevented=true}};this["on"+type]?.(e);for(const fn of this.listeners[type]||[])fn(e);return e}
 contains(child){for(let n=child;n;n=n.parentElement)if(n===this)return true;return false}
 focus(){}
 click(){if(!this.disabled)this.fire("click")}
 showModal(){if(this.open)throw Error("already open");this.open=true}
 close(){if(!this.open)return;this.open=false;queueMicrotask(()=>this.fire("close"))}
 matches(part){return part.split(/(?=[.#])/).every(p=>p[0]==="#"?this.id===p.slice(1):p[0]==="."?this.classList.contains(p.slice(1)):this.tagName===p.toUpperCase())}
 querySelectorAll(selector){
   const paths=selector.split(",").map(s=>s.trim().split(/\s+/)),all=[];
   const walk=n=>{for(const c of n.children){all.push(c);walk(c)}};walk(this);
   return all.filter(el=>paths.some(path=>{
     if(!el.matches(path.at(-1)))return false;
     let i=path.length-2;for(let up=el.parentElement;up&&i>=0;up=up.parentElement)if(up.matches(path[i]))i--;
     return i<0;
   }));
 }
 querySelector(selector){return this.querySelectorAll(selector)[0]??null}
}
function parse(html,root){
 let at=root;
 for(const [,close,tag,attrs,self,text] of html.matchAll(/<(\/?)([\w-]+)([^>]*?)(\/?)>|([^<]+)/g)){
   if(text)at.append(text);
   else if(close)at=at===root?root:at.parentElement;
   else{
     const el=new Element(tag);for(const [,k,v] of attrs.matchAll(/([\w-]+)="([^"]*)"/g))el.setAttribute(k,v);
     at.append(el);if(!self)at=el;
   }
 }
}
export function page(){
 const body=new Element("body");
 globalThis.document={body,createElement:tag=>new Element(tag),querySelector:s=>body.querySelector(s),querySelectorAll:s=>body.querySelectorAll(s),
   // Fixed parts of index.html appear the first time a module asks for them.
   getElementById(id){let el=body.querySelector("#"+id);if(!el){el=new Element("div");el.id=id;body.append(el)}return el}};
 globalThis.matchMedia=()=>({matches:true});
 return id=>body.querySelector("#"+id);
}
