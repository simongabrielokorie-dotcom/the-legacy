import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const html=readFileSync("index.html","utf8");
const js=readFileSync("src/main.js","utf8");
const css=readFileSync("style.css","utf8");
assert.doesNotThrow(()=>new Function(js),"main.js must parse");
for(const id of ["menu-screen","creator-screen","game-screen","menu-new","menu-continue","menu-saves","creator-form","world-view","secondary-view","modal-root","toast","hud-clock","choice-list","npc-dialogue","save-btn","map-btn","calendar-btn","phone-btn","scene-art","menu-help","menu-settings","settings-btn"]) {
  assert.ok(html.includes('id="'+id+'"') || html.includes("id='"+id+"'"),"missing required UI element: "+id);
}
for(const token of ["function checkOpportunities","function makeSocialPost","function recruitmentScore","function isAcademicallyEligible","function matchTurn","function finishMatch","HONOURS EVEN","function formatMatchTime","target:11","cap:15","m.elapsed+=2","RUN TO 11 · WIN BY 2","live-player","play-attack","m.score>=m.target","RUN TO 11 · WIN BY 2","function formatMatchTime","live-court","The clock pauses at each decision","G.career.draws","DEFEND THIS POSSESSION","function evaluateStoryEvents","adult_transition","retirement_transition","const NPC_ROUTINES","function npcAvailable","const NPC_DAILY_LIVES","function npcRoutineAt","function updateNpcWorld","function processNpcDay","function npcStatus","G.npcWorld.invites[key]","function travel(id)","missedInvites","THEIR SOCIAL CIRCLE","function refreshDailySchedule","function processScheduledEvents","if(!G.schedule.some(x=>x.date===dateLabel()&&x.id))","practiceToday","openGymToday","kind:\"open-gym\"","function sceneIllustration","function npcPortraitSvg","function openSettings","function openHelp","SETTINGS_KEY","function saveMenu","function exportBackup","function importBackup"]) assert.ok(js.includes(token),"missing game system: "+token);
assert.ok(css.includes("@media(max-width:600px)"),"mobile layout rules missing");
console.log("The Legacy smoke checks passed.");

for(const token of ["const CONVERSATION_DATA","function relationshipKind","function rememberConversation","function resolveConversation","function handleInvitation","data-conversation-choice","data-invite-accept","PENDING INVITATIONS","usedTopics","lastConversation","RIVAL"]) assert.ok(js.includes(token),"missing Phase 3 social system: "+token);
assert.ok(css.includes(".conversation-options"),"conversation UI styles missing");

for(const token of ["const MAIN_STORY_SCENES","function storyProgress","function storyPanelContent","function playMainStoryScene","function evaluateMainStory","SOUTHSIDE CHRONICLES","opening:{","opportunity:{","conflict:{","evaluation:{","aftermath:{","trainingSessions","practiceSessions"]) assert.ok(js.includes(token),"missing Phase 4 storyline system: "+token);
assert.ok(html.includes('data-panel="story"'),"story navigation missing");
assert.ok(css.includes(".story-quest-hero"),"story quest UI styles missing");

for(const token of ['function finalizeScheduledEvents','function scheduledState','function showTravelTransition','function hideTravelTransition','function setScheduledState']) assert.ok(js.includes(token),'missing beta schedule/travel system: '+token);assert.ok(html.includes('id="travel-transition"'),'travel transition overlay missing');assert.ok(css.includes('.travel-transition.visible'),'travel transition styles missing');

for(const token of ["function districtMapSvg","function openSocialComposer","function publishSocialPost","G.flags.metNPC","function renderNPC"]) assert.ok(js.includes(token),"missing new world/social feature: "+token);
assert.ok(css.includes(".district-map-art"),"illustrated district map styles missing");
assert.ok(css.includes(".social-post-option"),"social post composer styles missing");

assert.ok(!js.startsWith('(()=>{"use strict"; //'),"main.js must not begin with a line comment that swallows initialization");
assert.ok(js.includes("const $=id=>document.getElementById(id)"),"main.js initialization must be present");
