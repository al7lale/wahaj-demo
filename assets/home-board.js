// The small Solo / Team leaderboard under the warrior on the home screen.
// The player's row comes from the guest profile. The rows around it are the game's own bots:
// fixed rounds to beat, always marked as bots. An online service can pass real rows instead.
import {en,heroLabel,tr} from "./locale.js";
import {boost} from "./boost-art.js";
import {records} from "./podium.js";
import {nameLimit} from "./guest-save.js";
import {tier} from "./season.js";

const say=(ar,eng)=>en?eng:ar;
const make=(parent,tag,cls="",text="")=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e};
export const lanes={solo:["solo","فردي","Solo"],team:["team","فريق","Team"]};
export const pacers={
 solo:[["الساموراي","Samurai",15],["النينجا","Ninja",8],["الساحر","Mage",3]],
 team:[["النسور","Eagles",18],["الذئاب","Wolves",9],["النمور","Tigers",4]]
};
const bots=mode=>pacers[mode].map(([ar,eng,round])=>({name:say(ar,eng),round,bot:true}));
// Adventure rounds are kept by the guest profile, challenge rounds by the gear record.
export const laneBest=(guest,gear,mode)=>Math.max(guest.best(mode).round,records(gear)[mode]);
// `away` is the distance from the player's row, so a small screen can keep only the nearest ones.
export function laneRows(guest,gear,mode,others=bots(mode)){
 const rows=[{...guest.card(),round:laneBest(guest,gear,mode),mine:true},...others.filter(r=>r.ref!==guest.ref)]
  .sort((a,b)=>b.round-a.round||(b.mine?1:0)-(a.mine?1:0));
 const me=rows.findIndex(r=>r.mine);
 // The next one to beat comes before the one behind.
 const order=rows.map((_,i)=>i).sort((a,b)=>Math.abs(a-me)-Math.abs(b-me)||a-b);
 return rows.map((row,i)=>({...row,rank:i+1,away:order.indexOf(i)})).filter(r=>r.away<4);
}
// The small panel on the home screen: where the player stands and the top three, from the lane they do best in.
export function paintRank(panel,guest,gear){
 const mode=laneBest(guest,gear,"team")>laneBest(guest,gear,"solo")?"team":"solo",rows=laneRows(guest,gear,mode),me=rows.find(r=>r.mine);
 const [icon,ar,eng]=lanes[mode],title=say("لوحة الصدارة","Leaderboard"),lane=say(ar,eng),best=me.round?say("الجولة ","Round ")+me.round:say("ابدأ اللعب!","Play to climb!");
 panel.replaceChildren();panel.dir=en?"ltr":"rtl";panel.dataset.lane=mode;
 const head=make(panel,"span","rank-head");head.innerHTML=boost("cup");make(head,"b","",title);
 const sort=make(head,"small");sort.innerHTML=boost(icon);make(sort,"span","",lane);
 const mine=make(panel,"span","rank-mine");make(mine,"strong","","#"+me.rank).dir="ltr";
 const words=make(mine,"span");make(words,"b","",best);make(words,"small","",tr(tier(me.round)));
 const list=make(panel,"span","rank-top");
 for(const row of rows.slice(0,3)){
  const line=make(list,"span","rank-row"+(row.mine?" mine":""));
  make(line,"i","rank r"+row.rank,String(row.rank));make(line,"bdi","",row.bot?row.name:heroLabel(row.name,row.mine&&guest.typed));
  if(row.bot)make(line,"small","",say("بوت","Bot"));
  make(line,"strong","",row.round?String(row.round):"–").dir="ltr";
 }
 panel.setAttribute("aria-label",title+" · "+lane+" · "+say("ترتيبك ","Your rank ")+me.rank+" · "+best);
}
// Rounds of the endless adventure. Tower floors, story chapters and drills are counted elsewhere.
export function noteRun(g){
 if(!g.guest||g.training||g.tower||g.story||g.dawn||g.trial)return false;
 return g.guest.note(g.party?"team":"solo",{round:g.wave,kills:g.defeated});
}
const pencil='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-5L16 4l4 4L9 19Z" fill="#ffd45e" stroke="#1a0f05" stroke-width="1.6" stroke-linejoin="round"/><path d="M14 6l4 4" stroke="#1a0f05" stroke-width="1.6"/></svg>';
export function bindHomeBoard(g,rename){
 const panel=document.getElementById("home-board"),guest=g.guest;
 const small=document.getElementById("home-rank");small.onclick=()=>document.getElementById("open-board").click();
 panel.dir=en?"ltr":"rtl";panel.setAttribute("aria-label",say("الترتيب · فردي وفريق","Ranking · Solo and Team"));
 const head=make(panel,"header"),name=make(head,"bdi","guest-name"),ref=make(head,"small","guest-ref");ref.dir="ltr";
 const edit=make(head,"button");edit.type="button";edit.id="guest-edit";edit.innerHTML=pencil;
 edit.setAttribute("aria-label",say("تغيير الاسم","Change name"));edit.setAttribute("aria-haspopup","dialog");
 const body=make(panel,"div","home-lanes"),lists={};
 for(const [mode,[icon,ar,eng]] of Object.entries(lanes)){
  const box=make(body,"div","home-lane");box.dataset.lane=mode;
  const title=make(box,"h3");title.innerHTML=boost(icon);make(title,"span","",say(ar,eng));
  lists[mode]=make(box,"ol");
 }
 g.paintHome=()=>{
  paintRank(small,guest,g.account.state.gear);
  name.textContent=heroLabel(guest.name,guest.typed);ref.textContent=guest.ref;
  for(const mode of Object.keys(lists)){
   lists[mode].replaceChildren();
   for(const row of laneRows(guest,g.account.state.gear,mode)){
    const li=make(lists[mode],"li",(row.mine?"mine":"")+" away"+row.away);
    if(row.mine)li.setAttribute("aria-current","true");
    make(li,"b","rank r"+row.rank,String(row.rank));
    const who=make(li,"span","who");make(who,"bdi","",row.bot?row.name:heroLabel(row.name,row.mine&&guest.typed));
    const tag=make(who,"small","",row.bot?say("بوت","Bot"):row.ref);if(!row.bot)tag.dir="ltr";
    const score=make(li,"strong","",row.round?String(row.round):"–");score.dir="ltr";
    score.setAttribute("aria-label",say("الجولة ","Round ")+row.round);
   }
  }
 };
 // Changing the name is optional, short and never touches the Reference ID.
 const box=document.createElement("dialog");box.id="guest-card";box.dir=panel.dir;document.body.append(box);
 make(box,"h2","",say("اسمك","Your name")).id="guest-heading";box.setAttribute("aria-labelledby","guest-heading");
 const field=make(box,"input");field.id="guest-field";field.setAttribute("maxlength",String(nameLimit));
 field.setAttribute("autocomplete","off");field.setAttribute("aria-labelledby","guest-heading");
 const tag=make(box,"small","guest-ref");tag.dir="ltr";
 const note=make(box,"p");note.setAttribute("role","status");
 const row=make(box,"div","guest-actions"),keep=make(row,"button","go",say("حفظ","Save")),close=make(row,"button","",say("إلغاء","Cancel"));
 keep.type=close.type="button";keep.id="guest-save";close.id="guest-cancel";
 edit.onclick=()=>{field.value=heroLabel(guest.name,guest.typed);tag.textContent=guest.ref;note.textContent="";box.showModal()};
 close.onclick=()=>box.close();
 keep.onclick=()=>{
  if(field.value.trim()===heroLabel(guest.name,guest.typed))return box.close();
  if(!guest.rename(field.value)){
   note.textContent=/[\p{L}\p{N}]/u.test(field.value)?say("تعذّر الحفظ","Could not save"):say("اكتب اسمًا","Type a name");return;
  }
  rename(guest.name);g.paintHome();box.close();
 };
 field.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();keep.click()}};
 g.paintHome();
}
