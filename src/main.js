(() => {
const SAVE_KEY="the-legacy-save-v1";
const defaults={stats:{skill:62,academics:55,fitness:68,confidence:50,discipline:60,relationships:45},state:{day:1,place:"home",cash:45,energy:82,rep:10,level:1,visited:{home:true},flags:{},last:"Your decisions shape your attributes, opportunities and story."}};
let saved=null;
try{saved=JSON.parse(localStorage.getItem(SAVE_KEY)||"null")}catch(e){saved=null}
const stats={...defaults.stats,...(saved?.stats||{})};
const state={...defaults.state,...(saved?.state||{})};
function saveGame(){
 try{localStorage.setItem(SAVE_KEY,JSON.stringify({stats,state}));const badge=$("save-status");if(badge)badge.textContent="● GAME SAVED";}catch(e){const badge=$("save-status");if(badge)badge.textContent="● SAVE UNAVAILABLE";}
}
const places={
home:{name:"Your Apartment",badge:"HOME",time:"08:00",title:"A new day",text:"Morning light cuts through the blinds. Your phone buzzes: coach wants everyone at training later. You have a full day ahead. How will you spend it?",art:"home"},
gym:{name:"The Cage Gym",badge:"TRAINING",time:"10:30",title:"Earn your minutes",text:"The gym smells like rubber and floor polish. Coach is watching the workout. A few teammates are already getting shots up. This is a chance to make an impression.",art:"gym"},
school:{name:"Southside High",badge:"EDUCATION",time:"12:15",title:"More than an athlete",text:"You arrive just before the next class. Your teacher has returned the latest assignment. Your choices today could affect your grades — and your future options.",art:"school"},
court:{name:"Outdoor Court",badge:"THE BLOCK",time:"16:00",title:"Everybody's watching",text:"The outdoor court is busy. Older players have claimed the main run. One of them recognizes you from the gym and calls you over.",art:"court"},
park:{name:"Riverside Park",badge:"RIVERSIDE",time:"18:00",title:"A little breathing room",text:"The sun is dropping over the river. You spot a teammate sitting alone, and your phone lights up with a message from home. You have a moment to choose what matters.",art:"park"}
};
const npcs={gym:{name:'Marcus Reed',role:'HEAD COACH',skin:'#b87950',shirt:'#17252c',line:'Talent gets attention. Discipline earns minutes.'},school:{name:'Amara Okafor',role:'CLASSMATE',skin:'#8b563e',shirt:'#563c35',line:'You are always rushing off to basketball. Ever hang out?'},court:{name:'Malik Johnson',role:'LOCAL PLAYER',skin:'#75452f',shirt:'#20252b',line:'You play for a team? Show me how you read the game.'},park:{name:'Jayden Brooks',role:'TEAMMATE',skin:'#a56d4c',shirt:'#314b58',line:'Everyone chases minutes. Does anyone check on each other?'}};
function showNPC(place){const n=npcs[place],box=$('npc-stage');if(!n){box.hidden=true;return;}box.hidden=false;$('npc-role').textContent=n.role;$('npc-name').textContent=n.name;$('npc-dialogue').textContent=n.line;$('npc-portrait').innerHTML='<svg viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg"><rect width="120" height="140" fill="#344c4b"/><path d="M5 140Q10 92 42 91L60 88 80 91Q112 98 116 140" fill="'+n.shirt+'"/><rect x="51" y="75" width="18" height="25" rx="8" fill="'+n.skin+'"/><ellipse cx="60" cy="53" rx="25" ry="31" fill="'+n.skin+'"/><path d="M35 51Q31 14 60 15Q91 16 85 54L80 37Q59 26 39 43Z" fill="#171c20"/><circle cx="50" cy="54" r="2"/><circle cx="70" cy="54" r="2"/><path d="M54 68Q60 72 66 68" stroke="#542f28" stroke-width="2" fill="none"/></svg>';}
const scenes={
home:[{t:"Get an early workout in at home.",tag:"FITNESS +3 · ENERGY -12",d:{fitness:3,discipline:2,energy:-12},r:"You put in the work before the day gets loud. Your body feels sharper, but you've used some energy."},{t:"Review class notes and finish your assignment.",tag:"ACADEMICS +5 · DISCIPLINE +2",d:{academics:5,discipline:2,energy:-5},r:"You get ahead on schoolwork. It may not impress the crowd, but it protects your options."},{t:"Sleep a little longer and recover.",tag:"ENERGY +15",d:{energy:15},r:"Recovery matters. You wake up feeling fresher, though the morning is gone."}],
gym:[{t:"Follow the workout exactly as coach planned.",tag:"SKILL +4 · DISCIPLINE +3 · ENERGY -15",d:{skill:4,discipline:3,energy:-15,rep:2},r:"Coach notices your consistency. You're building trust, not just attributes."},{t:"Ask coach what you need to do to earn more minutes.",tag:"CONFIDENCE +3 · RELATIONSHIPS +3",d:{confidence:3,relationships:3,rep:3,energy:-3},r:"Coach respects the question. He tells you to prove you can defend and make the right reads."},{t:"Challenge the best player to a one-on-one.",tag:"SKILL CHECK · CONFIDENCE CHECK",check:{stat:"skill",min:65},success:{skill:3,confidence:4,rep:4,energy:-18},fail:{confidence:-2,energy:-18},rSuccess:"You hold your own and hit tough shots. The gym starts taking you seriously.",rFail:"You get exposed by a more experienced player. It stings, but now you know what needs work."}],
school:[{t:"Pay attention and ask the teacher for help.",tag:"ACADEMICS +5 · CONFIDENCE +1",d:{academics:5,confidence:1,energy:-5},r:"You don't understand everything yet, but asking questions gets you moving forward."},{t:"Use the break to connect with classmates.",tag:"RELATIONSHIPS +5 · CONFIDENCE +2",d:{relationships:5,confidence:2,energy:-3},r:"A couple of classmates invite you to join them later. Your circle is getting bigger."},{t:"Skip the extra work and scroll on your phone.",tag:"ENERGY +2 · DISCIPLINE -3",d:{energy:2,discipline:-3},r:"You get a break, but the assignment is still waiting for you."}],
court:[{t:"Join the run and compete against the older players.",tag:"SKILL CHECK · FITNESS CHECK",check:{stat:"skill",min:68},success:{skill:3,fitness:2,confidence:3,rep:5,energy:-20},fail:{fitness:1,confidence:-2,energy:-20},rSuccess:"You make smart plays and earn respect. Someone asks which team you play for.",rFail:"The pace is higher than you're used to. You struggle, but you learn where the gap is."},{t:"Stay back and study how the best players move.",tag:"SKILL +2 · DISCIPLINE +1",d:{skill:2,discipline:1,energy:-5},r:"You notice details you usually miss: spacing, timing and how the best players read defenders."},{t:"Talk to the local trainer about extra sessions.",tag:"RELATIONSHIPS +3 · CASH -€10",d:{relationships:3,cash:-10,rep:1},r:"The trainer offers to help you, but extra work comes at a cost."}],
park:[{t:"Check in with your teammate and listen.",tag:"RELATIONSHIPS +5 · CONFIDENCE +1",d:{relationships:5,confidence:1},r:"You give your teammate time. The friendship feels more genuine after the conversation."},{t:"Take a quiet recovery walk.",tag:"ENERGY +10 · FITNESS +1",d:{energy:10,fitness:1},r:"You clear your head and loosen up. Tomorrow's work should feel easier."},{t:"Reply to the message from home.",tag:"RELATIONSHIPS +3",d:{relationships:3},r:"Hearing a familiar voice reminds you why you're putting in the work."}]
};
const $=id=>document.getElementById(id);
function clamp(n){return Math.max(0,Math.min(100,n))}
function renderStats(){
 const labels={skill:"BASKETBALL",academics:"ACADEMICS",fitness:"FITNESS",confidence:"CONFIDENCE",discipline:"DISCIPLINE",relationships:"SOCIAL"};
 $("stat-list").innerHTML=Object.entries(stats).map(([k,v])=>'<div class="stat-row"><label>'+labels[k]+'</label><div class="bar"><i style="width:'+v+'%"></i></div><b>'+v+'</b></div>').join("");
 const overall=Math.round(Object.values(stats).reduce((a,b)=>a+b,0)/6);
 $("overall").textContent=overall;$("level").textContent=state.level;
 $("cash").textContent="€"+state.cash;$("energy").textContent=state.energy+"/100";$("rep").textContent=state.rep;
 $("mood").textContent=state.energy<25?"NEEDS REST":overall>=70?"RISING PROSPECT":"BUILDING YOUR NAME";
}
function apply(delta){
 for(const [k,v] of Object.entries(delta)){if(k in stats)stats[k]=clamp(stats[k]+v);else if(k==="energy")state.energy=clamp(state.energy+v);else if(k==="cash")state.cash=Math.max(0,state.cash+v);else if(k==="rep")state.rep=Math.max(0,state.rep+v);}
 state.level=1+Math.floor((state.rep+Object.values(stats).reduce((a,b)=>a+b,0)-360)/45);
 state.level=Math.max(1,state.level);
 saveGame();
}
function setPlace(place){
 state.place=place;state.visited[place]=true;saveGame();
 document.querySelectorAll(".map-pin").forEach(n=>n.classList.toggle("active",n.dataset.place===place));
 document.querySelectorAll(".location-chip").forEach(n=>n.classList.toggle("selected",n.dataset.place===place));
 const p=places[place];showNPC(place);$("place-type").textContent=p.name.toUpperCase()+" · "+p.time;$("scene-title").textContent=p.title;$("scene-badge").textContent=p.badge;$("story-text").textContent=p.text;
 const art=$("scene-art");art.dataset.scene=p.art;art.style.background=place==="gym"?"linear-gradient(#34474c 0%,#68766b 68%,#333d39 68%)":place==="school"?"linear-gradient(#6c7d7a 0%,#c2b58e 68%,#64705c 68%)":place==="court"?"linear-gradient(#617a80 0%,#b4a988 68%,#4d6452 68%)":place==="park"?"linear-gradient(#526d78 0%,#c4a982 68%,#4d715b 68%)":"linear-gradient(#526d70 0%,#a7a58a 70%,#566b58 70%)";
 const choices=scenes[place];
 $("choices").innerHTML="";
 choices.forEach((c,i)=>{
  const b=document.createElement("button");b.className="choice-btn";b.type="button";b.innerHTML='<div>'+c.t+'</div><span>'+c.tag+'</span>';
  b.addEventListener("click",()=>choose(c,b));$("choices").appendChild(b);
 });
 $("feedback").textContent=state.last;
 renderStats();
}
function choose(c,button){
 if(state.energy<5 && c.d?.energy<0){$("feedback").textContent="You're too exhausted for this. Find a way to recover first.";return;}
 let delta=c.d||{},result=c.r;
 if(c.check){const passed=stats[c.check.stat]>=c.check.min;delta=passed?c.success:c.fail;result=passed?c.rSuccess:c.rFail;}
 apply(delta);state.day++;
 $("day-label").textContent="DAY "+String(state.day).padStart(2,"0");
 state.last=result;
 if(state.place==="gym" && (c.t.includes("workout") || c.t.includes("Ask coach")))state.flags.coachTrust=true;
 if(state.place==="school" && c.t.includes("connect"))state.flags.amaraFriend=true;
 if(state.place==="court" && c.t.includes("Join the run") && stats.skill>=68)state.flags.malikRespect=true;
 if(state.place==="park" && c.t.includes("Check in"))state.flags.jayBond=true;
 showNPC(state.place);
 saveGame();
 $("feedback").textContent=result+"  Your attributes have been updated.";
 document.querySelectorAll(".choice-btn").forEach(b=>b.disabled=true);
 const next=document.createElement("button");next.className="choice-btn";next.type="button";next.innerHTML="<div>Continue exploring</div><span>CHOOSE NEXT LOCATION →</span>";next.addEventListener("click",()=>{state.energy=clamp(state.energy+2);setPlace(state.place);$("feedback").textContent=state.last;});
 $("choices").appendChild(next);renderStats();
}
document.querySelectorAll("[data-place]").forEach(el=>{
 const go=()=>setPlace(el.dataset.place);
 el.addEventListener("click",go);
 if(el.classList.contains("map-pin"))el.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();go();}});
});
$("profile-btn").addEventListener("click",()=>{$("feedback").textContent="Rookie · Southside District · Your career is shaped by your choices. Keep exploring to build your attributes and reputation.";});
renderStats();setPlace(state.place in places?state.place:"home");$("day-label").textContent="DAY "+String(state.day).padStart(2,"0");$("feedback").textContent=state.last;saveGame();
})();