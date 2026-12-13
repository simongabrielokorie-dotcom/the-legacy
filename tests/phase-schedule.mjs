import assert from "node:assert/strict";
import { GameStateManager, getTimeMood, formatTime } from "../src/sim/game-state.js";

const mgr = new GameStateManager();
mgr.newGame({
  name: "Kenji Sato",
  country: "Japan",
  hometown: "Tokyo",
  position: "SG",
  height: 192,
  weight: 81,
  wingspan: 197,
  archetype: "shooter"
});
mgr.G.story.route = "westbridge";
mgr.G.worldId = "westbridge";
mgr.applyArcWorld();

assert.equal(getTimeMood(480), "morning");
assert.equal(getTimeMood(750), "day");
assert.equal(getTimeMood(960), "afternoon");
assert.equal(getTimeMood(1140), "evening");
assert.equal(getTimeMood(1320), "night");

const startTime = mgr.G.calendar.minutes;
mgr.travelTo("classroom");
assert.equal(mgr.G.place, "classroom");
assert.equal(formatTime(mgr.G.calendar.minutes), formatTime(startTime + 15));

const beforeMath = mgr.G.school.grades.math;
mgr.performLifeAction("attend_class");
assert.equal(mgr.G.school.attendance, 1);
assert.ok(mgr.G.school.grades.math > beforeMath);

// Winter Break awareness (Dec 20 -> Jan 5)
mgr.G.calendar.month = 12;
mgr.G.calendar.day = 19;
mgr.G.calendar.minutes = 1400;
mgr.advanceTime(60);
assert.equal(mgr.G.calendar.day, 20);
assert.equal(mgr.G.school.onBreak, true);
assert.equal(mgr.G.school.breakLabel, "Winter Break");
const breakClass = mgr.performLifeAction("attend_class");
assert.ok(breakClass.message.includes("Winter Break"));

// Energy & fatigue management
const e0 = mgr.G.life.energy;
mgr.performLifeAction("lift");
assert.ok(mgr.G.life.energy < e0);
mgr.performLifeAction("rest");
assert.ok(mgr.G.life.energy >= e0);

console.log("Schedule, time progression, school breaks, and energy systems passed.");
