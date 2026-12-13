import { readFileSync } from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const html = readFileSync("index.html", "utf8");
const js = readFileSync("src/main.js", "utf8");

function makeElement(id = "", tag = "div") {
  const listeners = new Map();
  const children = [];
  const el = {
    id,
    tagName: tag.toUpperCase(),
    hidden: false,
    disabled: false,
    value: "",
    checked: false,
    textContent: "",
    style: {},
    dataset: {},
    _innerHTML: "",
    children,
    className: "",
    classList: {
      _set: new Set(),
      add(...c) { c.forEach(x => this._set.add(x)); },
      remove(...c) { c.forEach(x => this._set.delete(x)); },
      toggle(c, f) { if (f === undefined) { if (this._set.has(c)) this._set.delete(c); else this._set.add(c); } else if (f) this._set.add(c); else this._set.delete(c); },
      contains(c) { return this._set.has(c); }
    },
    set innerHTML(v) {
      this._innerHTML = String(v);
      children.length = 0;
    },
    get innerHTML() { return this._innerHTML; },
    appendChild(child) { children.push(child); return child; },
    contains(child) { return children.includes(child) || (child?.id ? this._innerHTML.includes(child.id) : false); },
    setAttribute() {},
    addEventListener(ev, fn) {
      if (!listeners.has(ev)) listeners.set(ev, []);
      listeners.get(ev).push(fn);
    },
    click() {
      if (this.onclick) this.onclick({ target: this, preventDefault() {} });
    },
    querySelector(sel) {
      if (sel === "span") return makeElement("", "span");
      if (sel === "b") return makeElement("", "b");
      if (sel === ".npc-avatar") return makeElement("", "div");
      return null;
    },
    querySelectorAll() { return []; },
    closest() { return null; }
  };
  return el;
}

function createHarness(initialStorage = {}) {
  const store = new Map(Object.entries(initialStorage));
  const byId = new Map();
  for (const m of html.matchAll(/id="([^"]+)"/g)) {
    byId.set(m[1], makeElement(m[1]));
  }
  const extraIds = [
    "save-now", "save-close", "export-save", "import-save",
    "delete-cancel", "delete-confirm", "rename-form", "rename-input", "rename-cancel",
    "modal-close", "modal-backdrop", "story-next", "story-back",
    "setting-difficulty", "setting-motion", "setting-music", "setting-sound", "setting-volume", "settings-apply"
  ];
  for (const id of extraIds) byId.set(id, makeElement(id));

  const document = {
    hidden: false,
    body: makeElement("body", "body"),
    getElementById(id) {
      if (!byId.has(id)) byId.set(id, makeElement(id));
      return byId.get(id);
    },
    createElement(tag) { return makeElement("", tag); },
    querySelector() { return null; },
    querySelectorAll(sel) {
      if (sel === "[data-arc-choice]") return [];
      if (sel === "[data-load]" || sel === "[data-delete]" || sel === "[data-rename]") return [];
      return [];
    },
    addEventListener() {}
  };

  const localStorage = {
    getItem(k) { return store.has(k) ? store.get(k) : null; },
    setItem(k, v) { store.set(k, String(v)); },
    removeItem(k) { store.delete(k); },
    clear() { store.clear(); }
  };

  const sandbox = {
    console,
    Math,
    Date,
    JSON,
    Object,
    Array,
    Number,
    String,
    Boolean,
    Set,
    Map,
    Error,
    RegExp,
    URL: { createObjectURL: () => "blob:test", revokeObjectURL() {} },
    Blob: class {},
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    document,
    localStorage,
    window: { AudioContext: null, webkitAudioContext: null }
  };
  sandbox.window.document = document;
  sandbox.window.localStorage = localStorage;

  const ctx = vm.createContext(sandbox);
  // Expose internal state helpers for verification without modifying production main.js
  const exposed = js.replace(/\}\)\(\);\s*$/, `
    globalThis.__TEST__ = {
      get G() { return G; },
      set G(v) { G = v; },
      get slots() { return slots; },
      get activeId() { return activeId; },
      PEOPLE,
      PLACES,
      BASE,
      newGame,
      load,
      save,
      persist,
      migrateSave,
      resetWorldRegistries,
      generateNPC,
      applyArcWorld,
      deleteSaveSlot,
      renameSaveSlot,
      evaluateMainStory,
      openSettings,
      openHelp,
      saveMenu
    };
  })();`);
  vm.runInContext(exposed, ctx);
  return { t: ctx.__TEST__, document, localStorage, store };
}

// 1. Boot with G === null: opening menu modals must not throw
{
  const { t } = createHarness();
  assert.equal(t.G, null, "G should be null on initial menu boot");
  assert.doesNotThrow(() => t.openSettings(), "openSettings works with G === null");
  assert.doesNotThrow(() => t.openHelp(), "openHelp works with G === null");
  assert.doesNotThrow(() => t.saveMenu(), "saveMenu works with G === null");
}

// 2. Save Slot Isolation: Create Save 1 (with Westbridge + generated NPCs), then Save 2, switch back and forth
{
  const { t, document, localStorage } = createHarness();
  t.newGame({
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
  const slot1 = t.activeId;
  assert.ok(slot1, "Save 1 created");
  const shooterStat1 = t.G.stats.shooting;
  assert.equal(shooterStat1, 67, "Shooter archetype bonus applied to Save 1");

  // Mutate Save 1 world: move to Westbridge, generate NPCs, bond, add memory
  t.G.flags.usPrepWorld = true;
  t.applyArcWorld();
  const coachId = t.generateNPC("coach", "gym");
  t.G.flags.westbridgeCoach = coachId;
  t.PLACES.gym.npc = coachId;
  t.G.story.stage = 8;
  t.G.relationships.bestfriend = 9;
  t.G.memories.bestfriend = [{ date: "TEST", text: "Save 1 memory" }];
  t.save();
  assert.ok(t.PEOPLE[coachId], "Generated coach exists in PEOPLE for Save 1");

  // Create Save 2 in the same session without reloading
  t.newGame({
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
  const slot2 = t.activeId;
  assert.notEqual(slot1, slot2, "Save 2 gets distinct slot ID");
  assert.equal(t.G.stats.shooting, 50, "Save 2 defender has own shooting stat (no Save 1 leak)");
  assert.equal(t.G.story.stage, 0, "Save 2 starts at stage 0");
  assert.equal(t.G.relationships.bestfriend, 5, "Save 2 has fresh relationships");
  assert.equal(Object.keys(t.G.memories).length, 0, "Save 2 has empty memories");
  assert.equal(t.PEOPLE[coachId], undefined, "Save 1 generated NPC must NOT exist in PEOPLE when Save 2 is active");
  assert.equal(t.G.npcWorld.people[coachId], undefined, "Save 1 generated NPC must NOT exist in Save 2 npcWorld");
  assert.notEqual(t.PLACES.gym.npc, coachId, "Save 1 PLACES.gym.npc must NOT leak into Save 2");

  // Load Save 1 again: verify all Save 1 state & generated NPCs restore cleanly
  t.load(slot1);
  assert.equal(t.activeId, slot1);
  assert.equal(t.G.player.name, "Kofi Mensah");
  assert.equal(t.G.story.stage, 8);
  assert.equal(t.G.relationships.bestfriend, 9);
  assert.equal(t.G.memories.bestfriend[0].text, "Save 1 memory");
  assert.ok(t.PEOPLE[coachId], "Save 1 generated NPC restored on load");
  assert.equal(t.PLACES.gym.npc, coachId, "Save 1 PLACES.gym.npc restored on load");

  // Switch back to Save 2: verify Save 1 state is completely cleaned up
  t.load(slot2);
  assert.equal(t.G.player.name, "Lucas Silva");
  assert.equal(t.PEOPLE[coachId], undefined, "Switching back to Save 2 removes Save 1 generated NPC");
  assert.equal(t.G.story.stage, 0);

  // Rename Save 1
  t.renameSaveSlot(slot1, "Kofi - Ghana PG");
  assert.equal(t.slots[slot1].name, "Kofi - Ghana PG");

  // Delete inactive Save 1
  t.deleteSaveSlot(slot1);
  assert.equal(t.slots[slot1], undefined, "Save 1 deleted");
  assert.equal(t.activeId, slot2, "Active Save 2 unaffected when deleting Save 1");
  assert.equal(localStorage.getItem("legacy-active-slot-v2"), slot2);

  // Delete active Save 2 while in game
  document.getElementById("game-screen").hidden = false;
  t.deleteSaveSlot(slot2);
  assert.equal(t.slots[slot2], undefined, "Active Save 2 deleted");
  assert.equal(t.activeId, null, "activeId cleared on active delete");
  assert.equal(t.G, null, "G cleared on active delete");
  assert.equal(localStorage.getItem("legacy-active-slot-v2"), null, "ACTIVE localStorage key removed on delete");
  assert.equal(document.getElementById("menu-screen").hidden, false, "Returned to menu screen");
}

// 3. Safe Save Migration & Westbridge World Restoration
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
    story: { stage: 10, seen: ["arc_0", "arc_1"], decisions: { "chapter-1": "Stay composed" } },
    match: { pos: 3, score: 10, opp: 8 }
  };
  const { t } = createHarness({
    "legacy-save-slots-v2": JSON.stringify({
      "old-slot": { name: "Ada", updated: 1000, data: legacySave }
    }),
    "legacy-active-slot-v2": "old-slot"
  });

  t.load("old-slot");
  assert.equal(t.G.story.version, 3, "Story upgraded to version 3");
  assert.equal(t.G.story.stage, 10, "Existing story stage 10 MUST be preserved");
  assert.equal(t.G.story.decisions["chapter-1"], "Stay composed", "Existing story decisions MUST be preserved");
  assert.equal(t.G.school.grades.math, 68, "Saved math grade preserved");
  assert.equal(t.G.school.grades.english, 60, "Missing english grade backfilled from BASE");
  assert.equal(t.G.school.grades.science, 52, "Missing science grade backfilled from BASE");
  assert.deepEqual(JSON.parse(JSON.stringify(t.G.career.offers)), [], "Missing career.offers array safely initialized");
  assert.equal(t.G.worldId, "westbridge", "worldId backfilled from usPrepWorld flag");
  assert.equal(t.G.match, null, "Stale match object cleared on load");
  assert.equal(t.PLACES.court.art, "court", "Westbridge court art bound properly");
  assert.equal(t.PLACES.court.actions.length >= 3, true, "Westbridge court actions bound as array");
  assert.equal(t.PLACES.gym.npc, null, "Westbridge gym npc defaults to null when unassigned");
  // Ensure BASE was not mutated
  assert.equal(t.BASE.school.grades.math, 55, "BASE remains unmutated");
}

// 4. Legacy v1 save auto-import & stale ACTIVE key cleanup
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
  const { t, localStorage } = createHarness({
    "the-legacy-save-v1": JSON.stringify(v1),
    "legacy-active-slot-v2": "deleted-nonexistent-slot"
  });
  assert.ok(t.slots["legacy-import"], "v1 save automatically imported");
  assert.equal(t.activeId, null, "Stale activeId pointing to nonexistent slot cleared");
  assert.equal(localStorage.getItem("legacy-active-slot-v2"), null, "Stale ACTIVE key removed from localStorage");
  t.load("legacy-import");
  assert.equal(t.G.player.name, "Tunde");
  assert.equal(t.G.stats.finishing, 70);
  assert.equal(t.G.story.version, 3);
}

console.log("Stage 1 save system tests passed.");
