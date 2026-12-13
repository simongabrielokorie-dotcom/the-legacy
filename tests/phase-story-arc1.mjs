import assert from "node:assert/strict";
import { GameStateManager } from "../src/sim/game-state.js";
import { ARC1_SCENES, PROLOGUE_NOVEL_PAGES } from "../src/story/narrative-data.js";

assert.equal(PROLOGUE_NOVEL_PAGES.length, 2, "Light-novel prologue pages present");
assert.equal(ARC1_SCENES.length, 20, "All 20 Arc 1 story stages defined");

for (let i = 0; i < ARC1_SCENES.length; i++) {
  const sc = ARC1_SCENES[i];
  assert.equal(sc.stage, i);
  assert.ok(sc.envKey, `Stage ${i} specifies 3D envKey`);
  assert.ok(sc.beats.length >= 1, `Stage ${i} has cinematic beats`);
  assert.ok(sc.choices.length >= 1, `Stage ${i} has player choices`);
}

// Walk all 3 recruitment routes cleanly to Arc 1 completion (without auto-starting Arc 2!)
for (const [routeIdx, expectedRoute] of [[0, "westbridge"], [1, "spain"], [2, "home_route"]]) {
  const mgr = new GameStateManager();
  mgr.newGame({
    name: `Prospect ${expectedRoute}`,
    country: "Brazil",
    hometown: "Curitiba",
    position: "SF",
    height: 197,
    weight: 84,
    wingspan: 204,
    archetype: "all-around"
  });

  // Walk stages 0..19
  for (let s = 0; s < 20; s++) {
    mgr.G.story.stage = s;
    const sc = mgr.getCurrentStoryScene();
    const choiceIdx = s === 2 ? routeIdx : 0;
    const ch = mgr.applyStoryChoice(sc, choiceIdx);
    if (s === 0) mgr.G.story.stage = 1;
    if (s === 7) mgr.G.story.stage = 8;
    if (s === 10) mgr.G.story.stage = 11;
    if (s === 15) mgr.G.story.stage = 16;
    if (s === 2) {
      assert.equal(mgr.G.story.route, expectedRoute);
      assert.equal(mgr.G.worldId, expectedRoute);
      if (expectedRoute === "westbridge") {
        // Verify full Westbridge campus places exist
        for (const p of ["dorm", "campus_exterior", "hallway", "classroom", "cafeteria", "gym", "outdoor_court", "training", "town"]) {
          assert.ok(mgr.PLACES[p], `Westbridge includes ${p}`);
        }
      }
    }
    void ch;
  }

  assert.equal(mgr.G.story.arc1Completed, true, `Route ${expectedRoute} reaches Arc 1 completion`);
  assert.ok(mgr.G.story.report, "Year-End Completion Report built");
  assert.equal(mgr.G.story.report.ageEnd, 17);
  assert.equal(mgr.G.story.stage, 19, "Does NOT auto-start Arc 2");
}

console.log("Arc 1 20-stage story, 3 recruitment routes, Westbridge locations, and completion report passed.");
