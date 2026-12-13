import assert from "node:assert/strict";
import { GameStateManager } from "../src/sim/game-state.js";

const mgr = new GameStateManager();
mgr.newGame({
  name: "Tariq Diallo",
  country: "Senegal",
  hometown: "Dakar",
  position: "SF",
  height: 198,
  weight: 86,
  wingspan: 205,
  archetype: "all-around"
});
mgr.G.story.route = "westbridge";
mgr.G.worldId = "westbridge";
mgr.G.story.stage = 6;
mgr.applyArcWorld();

// 1. Check NPCs occupy realistic places by routine
const gymPeople = mgr.getNPCsAtPlace("gym");
assert.ok(gymPeople.some((p) => p.id === "marcus"), "Coach Marcus Thorne is present at Westbridge Gym");

// 2. Persistent NPC memories and bond growth
const talkRes = mgr.talkToNPC("noah", "chat");
assert.ok(talkRes && talkRes.bond >= 6);
assert.ok((mgr.G.memories.noah || []).length >= 1, "Noah records conversation memory");

// 3. Romance boundaries: Mum, Amara, Darius, Coaches are NEVER romance-eligible
assert.equal(mgr.PEOPLE.mum.romanceEligible, false);
assert.equal(mgr.PEOPLE.closefriend.romanceEligible, false);
assert.equal(mgr.PEOPLE.bestfriend.romanceEligible, false);
assert.equal(mgr.PEOPLE.marcus.romanceEligible, false);

// 4. Optional romance on Camila: below bond 6 sets permanent romanceDeclined
mgr.G.relationships.camila = 4;
const rejectRes = mgr.talkToNPC("camila", "romance");
assert.equal(mgr.G.romance.romanceDeclined.camila, true, "Rejection records permanent romanceDeclined");
assert.equal(mgr.G.romance.partnerId, null);
// Raising bond afterward still respects declined boundary!
mgr.G.relationships.camila = 9;
mgr.talkToNPC("camila", "romance");
assert.equal(mgr.G.romance.partnerId, null, "Permanent romanceDeclined boundary cannot be bypassed");

// 5. Declining explicitly respects boundary; Lucía accepts only when bond >= 6
mgr.G.relationships.lucia = 7;
const luciaRes = mgr.talkToNPC("lucia", "romance");
assert.equal(mgr.G.romance.partnerId, "lucia");
assert.ok(luciaRes.reply.includes("take it slow"));

// 6. Rollover generates NPC-initiated invites
mgr.G.calendar.minutes = 1430;
mgr.advanceTime(20);
assert.ok(mgr.G.npcWorld.pendingInvites.length >= 1, "NPC-initiated invites generated");

console.log("NPC routines, memories, invites, and romance boundary tests passed.");
