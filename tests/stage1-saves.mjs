import assert from "node:assert/strict";
import {
  BASE,
  GameStateManager,
  SAVE_SLOTS_KEY,
  ACTIVE_SLOT_KEY,
  LEGACY_V1_KEY
} from "../src/sim/game-state.js";

function memoryStorage(initial = {}) {
  const m = new Map(Object.entries(initial));
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k)
  };
}

// 1. Fresh boot without active save
{
  const mgr = new GameStateManager(memoryStorage());
  assert.equal(mgr.G, null);
  assert.equal(mgr.activeId, null);
}

// 2. Save Slot isolation across two saves in the same session + generated NPCs + rename + delete
{
  const storage = memoryStorage();
  const mgr = new GameStateManager(storage);
  const slot1 = mgr.newGame({
    name: "Kofi Mensah",
    country: "Ghana",
    hometown: "Accra",
    position: "PG",
    height: 188,
    weight: 78,
    wingspan: 193,
    birthday: { day: 10, month: 4, year: 2010 },
    archetype: "shooter"
  });
  assert.equal(mgr.G.stats.shooting, 67);
  mgr.G.flags.usPrepWorld = true;
  mgr.applyArcWorld();
  const coachId = mgr.generateNPC("coach", "gym");
  mgr.G.flags.westbridgeCoach = coachId;
  mgr.PLACES.gym.npc = coachId;
  mgr.G.story.stage = 8;
  mgr.G.relationships.bestfriend = 9;
  mgr.addMemory("bestfriend", "Save 1 memory");
  mgr.save();
  assert.ok(mgr.PEOPLE[coachId]);

  const slot2 = mgr.newGame({
    name: "Lucas Silva",
    country: "Brazil",
    hometown: "Sao Paulo",
    position: "C",
    height: 206,
    weight: 98,
    wingspan: 214,
    birthday: { day: 3, month: 2, year: 2010 },
    archetype: "defender"
  });
  assert.notEqual(slot1, slot2);
  assert.equal(mgr.G.stats.shooting, 55);
  assert.equal(mgr.G.story.stage, 0);
  assert.equal(mgr.PEOPLE[coachId], undefined, "Generated NPC from Save 1 must not leak to Save 2");
  assert.equal(Object.keys(mgr.G.memories).length, 0);

  mgr.load(slot1);
  assert.equal(mgr.G.player.name, "Kofi Mensah");
  assert.equal(mgr.G.story.stage, 8);
  assert.ok(mgr.PEOPLE[coachId], "Save 1 generated NPC restored on reload");
  assert.equal(mgr.PLACES.gym.npc, coachId);

  mgr.renameSaveSlot(slot1, "Kofi - Ghana PG");
  assert.equal(mgr.slots[slot1].name, "Kofi - Ghana PG");

  const exported = mgr.exportSlotJSON(slot1);
  const impId = mgr.importSlotJSON(exported);
  assert.ok(mgr.slots[impId], "JSON export/import works cleanly");

  mgr.deleteSaveSlot(slot1);
  assert.equal(mgr.slots[slot1], undefined);
  mgr.deleteSaveSlot(impId);
  mgr.deleteSaveSlot(slot2);
  assert.equal(mgr.G, null);
  assert.equal(storage.getItem(ACTIVE_SLOT_KEY), null);
}

// 3. Safe migration of Stage 1 v2 save + preservation of story stage & grades
{
  const legacySave = {
    version: 2,
    player: { name: "Ada", country: "Nigeria", birthday: { day: 15, month: 6, year: 2010 }, archetype: "playmaker" },
    stats: { shooting: 60, passing: 72 },
    life: { energy: 75, cash: 120 },
    calendar: { year: 2026, month: 9, day: 12, minutes: 600 },
    flags: { usPrepWorld: true, arcChoices: { 0: "steady" } },
    school: { attendance: 14, grades: { math: 68 } },
    career: { games: 3, wins: 2, losses: 1 },
    story: { stage: 10, seen: ["arc_0", "arc_1"], decisions: { arc_1: "Stay composed" } },
    match: { pos: 3, score: 10, opp: 8 }
  };
  const mgr = new GameStateManager(memoryStorage({
    [SAVE_SLOTS_KEY]: JSON.stringify({ "old-slot": { name: "Ada", updated: 1000, data: legacySave } }),
    [ACTIVE_SLOT_KEY]: "old-slot"
  }));
  mgr.load("old-slot");
  assert.equal(mgr.G.story.version, 3);
  assert.equal(mgr.G.story.stage, 10);
  assert.equal(mgr.G.school.grades.math, 68);
  assert.equal(mgr.G.school.grades.english, 60);
  assert.equal(mgr.G.worldId, "westbridge");
  assert.equal(mgr.G.match, null);
  assert.equal(BASE.school.grades.math, 55, "BASE remains unmutated");
}

// 4. Legacy v1 auto-import + stale ACTIVE cleanup
{
  const v1 = {
    state: {
      player: { name: "Tunde", country: "Nigeria", hometown: "Lagos", birthday: { day: 1, month: 1, year: 2010 }, archetype: "slasher" },
      cash: 85,
      energy: 90,
      calendar: { year: 2026, month: 8, day: 5, minutes: 540 },
      place: "home",
      relationships: { bestfriend: 7 }
    },
    stats: { finishing: 70 }
  };
  const storage = memoryStorage({
    [LEGACY_V1_KEY]: JSON.stringify(v1),
    [ACTIVE_SLOT_KEY]: "deleted-nonexistent-slot"
  });
  const mgr = new GameStateManager(storage);
  assert.ok(mgr.slots["legacy-import"]);
  assert.equal(mgr.activeId, null);
  assert.equal(storage.getItem(ACTIVE_SLOT_KEY), null);
  mgr.load("legacy-import");
  assert.equal(mgr.G.player.name, "Tunde");
  assert.equal(mgr.G.stats.finishing, 70);
}

console.log("Stage 1 save system & migration tests passed.");
