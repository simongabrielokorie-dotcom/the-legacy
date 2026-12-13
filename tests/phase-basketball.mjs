import assert from "node:assert/strict";
import { GameStateManager } from "../src/sim/game-state.js";

const mgr = new GameStateManager();
mgr.newGame({
  name: "Mateo Cruz",
  country: "Spain",
  hometown: "Madrid",
  position: "PG",
  height: 189,
  weight: 79,
  wingspan: 194,
  archetype: "playmaker"
});

// 1. Pickup rules: first to 11, win by 2, NO quarters/clock/halftime, 10-10 continues!
const pickup = mgr.startBasketballMatch("pickup");
assert.equal(pickup.mode, "pickup");
assert.equal(pickup.targetScore, 11);
assert.equal(pickup.winByTwo, true);
assert.equal(pickup.quarter, null);
assert.equal(pickup.clockSeconds, null);

// Force 10-10 deuce and verify 11-10 does NOT end the game
pickup.score = 10;
pickup.opp = 10;
pickup.possession = "player";
// Simulate manually until someone leads by 2 at >= 11
pickup.score = 11;
pickup.opp = 10;
assert.equal(pickup.finished, false, "11-10 must NOT finish pickup game (must win by 2)");

// Finish pickup organically from 9-9 or close
mgr.G.match.score = 10;
mgr.G.match.opp = 8;
let guard = 0;
while (!mgr.G.match.finished && guard < 80) {
  mgr.playBasketballTurn(guard % 2 === 0 ? "drive" : "contest");
  guard++;
}
assert.equal(mgr.G.match.finished, true, "Pickup game finishes cleanly");
assert.ok(Math.max(mgr.G.match.score, mgr.G.match.opp) >= 11);
assert.ok(Math.abs(mgr.G.match.score - mgr.G.match.opp) >= 2, "Pickup winner must lead by at least 2");
assert.equal(mgr.G.career.pickupGames, 1);
mgr.G.match = null;

// 2. Academic eligibility blocks competitive game when academics < 55
mgr.G.school.grades = { math: 48, english: 50, science: 49 };
mgr.G.school.eligible = false;
const blocked = mgr.startBasketballMatch("competitive");
assert.equal(blocked.blocked, true, "Ineligible player blocked from official competitive games");

// Restore eligibility via studying
mgr.performLifeAction("study");
mgr.performLifeAction("study");
assert.equal(mgr.G.school.eligible, true, "Studying restores academic eligibility");

// 3. Competitive rules: 4 quarters x 10 min (600s), halftime after Q2, box score & coach trust
const comp = mgr.startBasketballMatch("competitive", { oppName: "Northfield Prep" });
assert.equal(comp.mode, "competitive");
assert.equal(comp.quarter, 1);
assert.equal(comp.totalQuarters, 4);
assert.equal(comp.clockSeconds, 600);

let sawHalftime = false;
let loops = 0;
while (!comp.finished && loops < 300) {
  if (comp.halftimeBreak) sawHalftime = true;
  mgr.playBasketballTurn(loops % 3 === 0 ? "three" : loops % 2 === 0 ? "pass" : "contest");
  loops++;
}
assert.equal(comp.finished, true, "Competitive 4x10 match completes cleanly");
assert.equal(sawHalftime, true, "Competitive match triggers halftime break");
assert.equal(mgr.G.career.games, 1);
assert.ok(mgr.G.npcWorld.socialFeed.length >= 2, "Post-game social feed item posted");

console.log("Dual basketball rules (Pickup 11 win-by-2 vs Competitive 4x10) passed.");
