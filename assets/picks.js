// The rules of choosing heroes, one set for every battle mode. No page and no storage here: the two
// windows in picker.js only show this state, and the caller saves it when the battle really starts.
// `open(job)` says whether the player owns a hero. A closed hero can never lead, only help as a bot.
export const seats=3;
export function pickFlow({team=false,open=()=>true,lead=null}={}){
 // `at` is the place the next portrait goes to: 0 is the player's own hero, 1 to 3 are the allies.
 const s={team,lead:lead&&open(lead)?lead:null,allies:Array(seats).fill(null),at:0};
 const free=()=>s.allies.indexOf(null)+1;
 const next=()=>{s.at=!s.lead||!team?0:free()||-1};
 next();
 const drop=job=>{const i=s.allies.indexOf(job);if(i>=0)s.allies[i]=null;return i+1};
 return {
  state:s,
  get step(){return s.at===0?"lead":"ally"},
  get team(){return s.allies.filter(Boolean)},
  get full(){return s.at===-1},
  // What is still missing, in the order it is asked for.
  get missing(){return !s.lead||!open(s.lead)?"lead":team&&!s.allies.some(Boolean)?"ally":""},
  get ready(){return !this.missing},
  // Tapping a place makes it the one the next portrait fills. Nobody leaves until somebody takes over.
  focus(place){
   if(place>0&&(!team||!s.lead))place=0;
   s.at=place<=seats?place:0;
  },
  // Returns "locked" for a hero that cannot take this place.
  choose(job){
   if(s.at===0){
    if(!open(job))return "locked";
    // The hero the player moves is never an ally as well.
    drop(job);s.lead=job;if(team)next();return "lead";
   }
   if(job===s.lead){s.at=0;return "swap"}
   // An ally tapped again steps out, and its place waits for the next one.
   const held=drop(job);
   if(held){s.at=held;return "out"}
   if(s.at<1)return "full";
   s.allies[s.at-1]=job;next();return "ally";
  },
  // Random heroes: the player's own at the first step, the allies at the second. A second tap rolls again.
  random(jobs,rng=Math.random){
   const take=pool=>pool.splice(Math.floor(rng()*pool.length),1)[0];
   if(s.at===0){
    const pool=jobs.filter(job=>open(job)&&job!==s.lead);
    if(pool.length)this.choose(take(pool));
    return;
   }
   const count=this.team.length||seats,pool=jobs.filter(job=>job!==s.lead);
   s.allies=Array.from({length:seats},(_,i)=>i<count?take(pool)??null:null);next();
  },
  clear(){s.lead=null;s.allies.fill(null);s.at=0},
  // One step back keeps every choice. False means there is no earlier step and the window closes.
  back(){if(s.at===0)return false;s.at=0;return true},
  value(){return this.ready?{lead:s.lead,allies:this.team}:null}
 };
}
