import { readFileSync } from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const html = readFileSync("index.html", "utf8");
const js = readFileSync("src/main.js", "utf8");

function makeElement(id = "", tag = "div", byIdMap = null) {
  const listeners = new Map();
  const children = [];
  let _html = "";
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
      _html = String(v);
      children.length = 0;
      if (byIdMap) {
        if (id === "modal-root") {
          byIdMap.delete("story-next");
          byIdMap.delete("story-back");
          byIdMap.delete("match-done");
          byIdMap.delete("match-skip-live");
        }
        for (const m of _html.matchAll(/id="([^"]+)"/g)) {
          if (!byIdMap.has(m[1])) byIdMap.set(m[1], makeElement(m[1], "div", byIdMap));
        }
      }
    },
    get innerHTML() { return _html; },
    appendChild(child) { children.push(child); return child; },
    contains(child) { return children.includes(child) || (child?.id ? _html.includes(child.id) : false); },
    setAttribute() {},
    addEventListener(ev, fn) { if (!listeners.has(ev)) listeners.set(ev, []); listeners.get(ev).push(fn); },
    click() { if (this.onclick) this.onclick({ target: this, preventDefault() {} }); },
    querySelector(sel) {
      if (sel === "span") return makeElement("", "span");
      if (sel === "b") return makeElement("", "b");
      if (sel === ".npc-avatar") return makeElement("", "div");
      if (sel === "div:last-child") return makeElement("", "div");
      if (sel === ".npc-quick-talk") return makeElement("", "div");
      return null;
    },
    querySelectorAll() { return []; },
    closest() { return null; }
  };
  return el;
}

function createHarness() {
  const store = new Map();
  const byId = new Map();
  let dynamicAttrs = new Map();

  for (const m of html.matchAll(/id="([^"]+)"/g)) {
    byId.set(m[1], makeElement(m[1], "div", byId));
  }

  function refreshModalQueryTargets() {
    const modalHtml = byId.get("modal-root")?.innerHTML || "";
    dynamicAttrs = new Map();
    for (const attr of ["data-arc-choice", "data-match-action"]) {
      const arr = [];
      const re = new RegExp(attr + '="([^"]+)"', "g");
      for (const m of modalHtml.matchAll(re)) {
        const el = makeElement("", "button");
        const key = attr.replace("data-", "").replace(/-([a-z])/g, (_, c) => c.toUpperCase());
        el.dataset[key] = m[1];
        arr.push(el);
      }
      dynamicAttrs.set("[" + attr + "]", arr);
    }
  }

  const modalRoot = byId.get("modal-root");
  const origDesc = Object.getOwnPropertyDescriptor(modalRoot, "innerHTML");
  Object.defineProperty(modalRoot, "innerHTML", {
    get: origDesc.get,
    set(v) {
      origDesc.set.call(modalRoot, v);
      refreshModalQueryTargets();
    }
  });

  const document = {
    hidden: false,
    body: makeElement("body", "body"),
    getElementById(id) {
      if (!byId.has(id)) byId.set(id, makeElement(id, "div", byId));
      return byId.get(id);
    },
    createElement(tag) { return makeElement("", tag); },
    querySelector() { return null; },
    querySelectorAll(sel) {
      if (dynamicAttrs.has(sel)) return dynamicAttrs.get(sel);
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
    console, Math, Date, JSON, Object, Array, Number, String, Boolean, Set, Map, Error, RegExp,
    URL: { createObjectURL: () => "blob:test", revokeObjectURL() {} },
    Blob: class {},
    setTimeout(fn) { return 0; }, clearTimeout() {},
    setInterval() { return 0; }, clearInterval() {},
    document, localStorage,
    window: { AudioContext: null, webkitAudioContext: null }
  };
  sandbox.window.document = document;
  sandbox.window.localStorage = localStorage;

  const ctx = vm.createContext(sandbox);
  const exposed = js.replace(/\}\)\(\);\s*$/, `
    globalThis.__TEST__ = {
      get G() { return G; },
      PLACES,
      PEOPLE,
      ARC_SCENES,
      arcSceneAllowed,
      storyProgress,
      storyPanelContent,
      playArcScene,
      evaluateMainStory,
      newGame,
      load,
      save,
      loadSlots,
      getActiveId: () => activeId,
      startMatch,
      resolve,
      advanceLiveToNextMoment,
      act,
      travel,
      nextDay,
      isSchoolBreak,
      dateLabel
    };
  })();`);
  vm.runInContext(exposed, ctx);
  return {
    t: ctx.__TEST__,
    byId,
    query: sel => document.querySelectorAll(sel),
    modalText: () => byId.get("modal-root")?.innerHTML || ""
  };
}

function advanceCurrentChapter(h, choiceIndex = 0) {
  let guard = 0;
  let pagesHtml = h.modalText();
  while (h.query("[data-arc-choice]").length === 0 && h.byId.get("story-next") && guard < 30) {
    h.byId.get("story-next").click();
    pagesHtml += "\n" + h.modalText();
    guard++;
  }
  const choices = h.query("[data-arc-choice]");
  assert.ok(choices.length > 0, "Expected arc choices to appear on final novel page");
  const picked = choices[Math.min(choiceIndex, choices.length - 1)];
  picked.click();
  return pagesHtml;
}

function playCompleteOfficialGame(h) {
  const { t } = h;
  t.G.life.energy = 100;
  t.G.stats.stamina = 90;
  t.startMatch(t.G.flags.usPrepWorld ? "prep-season" : "national-final");
  let safety = 0;
  while (t.G.match && safety < 50) {
    safety++;
    if (t.G.match.paused) {
      if (h.modalText().includes('id="quarter-continue"')) {
        h.byId.get("quarter-continue").click();
      } else {
        t.resolve(t.G.match.pos % 2 === 1 ? "drive" : "contain");
      }
    } else {
      t.advanceLiveToNextMoment();
    }
  }
  assert.equal(t.G.match, null, "Match should finish cleanly");
  const doneBtn = h.byId.get("match-done");
  if (doneBtn) doneBtn.click();
}

// Full Arc 1 Playthrough: Stage 0 -> Stage 20 (Sophomore Year Complete)
{
  const h = createHarness();
  const { t } = h;

  t.newGame({
    name: "Kofi Adeyemi",
    country: "Nigeria",
    hometown: "Lagos",
    position: "PG",
    height: 188,
    weight: 79,
    wingspan: 195,
    birthday: { day: 14, month: 4, year: 2010 },
    archetype: "playmaker"
  });

  // Stage 0 should open immediately
  assert.equal(t.G.story.stage, 0);
  advanceCurrentChapter(h, 0);
  assert.equal(t.G.story.stage, 1, "Chapter 0 completes and waits for National Final");
  assert.ok(t.G.flags.metNPC.mom && t.G.flags.metNPC.bestfriend, "Mom and Darius Cole met in Stage 0");

  // Play National Grand Final (home country)
  playCompleteOfficialGame(h);
  assert.equal(t.G.career.games, 1);

  // Stage 1: Final whistle -> pick "due-diligence" (index 1)
  advanceCurrentChapter(h, 1);
  // Stage 2 opens immediately -> verify Stage 1 due-diligence choice was echoed in Stage 2 dialogue beats!
  const stage2Pages = advanceCurrentChapter(h, 2); // family-meeting
  assert.ok(stage2Pages.includes("academic and financial details"), "Prior Stage 1 choice echoed into Stage 2 recruitment beat");
  // Stage 3: Conversation at home
  advanceCurrentChapter(h, 0);
  // Stage 4: Departure
  advanceCurrentChapter(h, 0);
  // Stage 5: Arrival in America -> verify Stage 2 family-meeting beat echoed!
  const stage5Pages = advanceCurrentChapter(h, 1); // basketball-first
  assert.ok(stage5Pages.includes("family meeting on file"), "Prior Stage 2 family-meeting choice echoed into Stage 5 arrival beat");
  // Stage 6: Roommate, guide, coach generated -> pick choice
  advanceCurrentChapter(h, 0);

  assert.equal(t.G.flags.usPrepWorld, true, "Switched to Westbridge campus");
  assert.equal(t.G.story.stage, 7, "Should pause at Stage 7 waiting for evaluation workout + first Westbridge game");
  assert.ok(t.G.flags.westbridgeCoach && t.G.flags.roommateNPC && t.G.flags.studentGuideNPC);

  // Complete 1 gym shooting workout + 1st official Westbridge prep game
  t.G.life.energy = 90;
  t.travel("gym");
  t.act(t.PLACES.gym.actions[0]); // Shooting workout
  assert.equal(t.G.story.trainingSessions, 1);
  t.travel("court");
  playCompleteOfficialGame(h);

  // Stage 7 opens -> Stage 5 basketball-first beat echoed!
  const stage7Pages = advanceCurrentChapter(h, 0);
  assert.ok(stage7Pages.includes("straight to the arena"), "Stage 5 choice echoed in Stage 7 coach evaluation");
  // Stage 8 (first day of classes) opens immediately -> complete it
  advanceCurrentChapter(h, 0);
  assert.equal(t.G.story.stage, 9, "Should pause at Stage 9 waiting for first class attendance");

  // Attend 1st class at Westbridge Academic Hall (weekday morning)
  t.G.calendar = { year: 2026, month: 8, day: 2, minutes: 500 }; // Wed Sep 2 08:20
  t.travel("school");
  t.act(t.PLACES.school.actions.find(a => a[2]?.school));
  assert.equal(t.G.school.attendance, 1);
  // Stage 9 auto-opens -> complete it
  advanceCurrentChapter(h, 0);
  assert.equal(t.G.story.stage, 10, "Waiting for 3 total games + 1 team practice");

  // Complete 1 Team practice (Wed 17:00) and 3rd career game
  t.G.life.energy = 95;
  t.G.calendar.minutes = 1005;
  t.travel("gym"); // 17:00 Wed
  t.act(t.PLACES.gym.actions.find(a => a[2]?.practice));
  assert.equal(t.G.story.practiceSessions, 1);
  t.travel("court");
  playCompleteOfficialGame(h); // game 3

  // Stage 10 ("The season starts moving") -> pick "bigger-role" (index 1)
  advanceCurrentChapter(h, 1);
  // Stage 11 ("The campus after dark") auto-unlocks because metNPC >= 5 -> complete it
  advanceCurrentChapter(h, 0);
  assert.equal(t.G.story.stage, 12);

  // Advance to Stage 12 (4 games, 2 school days)
  t.G.calendar = { year: 2026, month: 8, day: 4, minutes: 500 }; // Fri Sep 4 08:20
  t.G.flags.schoolToday = false;
  t.travel("school");
  t.act(t.PLACES.school.actions.find(a => a[2]?.school));
  t.travel("court");
  playCompleteOfficialGame(h); // game 4
  const stage12Pages = advanceCurrentChapter(h, 0); // choose "unifier"
  assert.ok(stage12Pages.includes("bigger offensive role"), "Stage 10 bigger-role choice echoed in Stage 12");
  assert.equal(t.G.story.stage, 13);

  // Advance to Stage 13 (5 games, 3 school days) -> Semester 1 closes / Winter Break
  t.G.calendar = { year: 2026, month: 8, day: 7, minutes: 500 }; // Mon Sep 7
  t.G.flags.schoolToday = false;
  t.travel("school");
  t.act(t.PLACES.school.actions.find(a => a[2]?.school));
  t.travel("court");
  playCompleteOfficialGame(h); // game 5
  advanceCurrentChapter(h, 0); // Stage 13 completes -> date moves to Dec 20, 2026 (Winter Break)
  assert.equal(t.G.story.stage, 14);
  assert.equal(t.isSchoolBreak(), true, "Completing Stage 13 enters Winter Break");

  // Sleep 1 night to move into Dec 21 -> Stage 14 (Second Semester) unlocks naturally
  t.act(t.PLACES.home.actions.find(a => a[2]?.sleep));
  assert.equal(t.arcSceneAllowed(14), true);
  advanceCurrentChapter(h, 0); // Stage 14 completes -> calendar advances to Jan 6, 2027 (Second Semester)
  assert.equal(t.G.calendar.year, 2027);
  assert.equal(t.G.calendar.month, 0);
  assert.equal(t.G.calendar.day, 6);
  assert.equal(t.isSchoolBreak(), false, "Second semester begins on Jan 6");

  // Helper to complete remaining Semester 2 milestones cleanly without any 110-day grind
  const seasonDays = [
    { month: 0, day: 6, practice: true },  // Wed Jan 6 -> 6th game, 4th class, 2nd practice (unlocks Stage 15 Scout!)
    { month: 0, day: 8, practice: false }, // Fri Jan 8 -> 7th game, 5th class (Stage 16)
    { month: 0, day: 11, practice: false },// Mon Jan 11 -> 8th game, 6th class (Stage 17 Finals -> jumps May 18)
    { month: 4, day: 19, practice: false },// Wed May 19 -> 9th game, 7th class (Stage 18 Year-end review)
    { month: 4, day: 21, practice: true }  // Fri May 21 -> 10th game, 8th class, 3rd practice (Stage 19 Sophomore complete!)
  ];

  for (const step of seasonDays) {
    t.G.calendar = { year: 2027, month: step.month, day: step.day, minutes: 500 };
    t.G.flags.schoolToday = false;
    t.G.life.energy = 100;
    t.travel("school");
    t.act(t.PLACES.school.actions.find(a => a[2]?.school));
    if (step.practice) {
      t.G.calendar.minutes = 1005;
      t.travel("gym");
      t.act(t.PLACES.gym.actions.find(a => a[2]?.practice));
    }
    t.travel("court");
    playCompleteOfficialGame(h);
    const activeStage = t.G.story.stage;
    if (t.arcSceneAllowed(activeStage) && activeStage < 20) {
      if (h.query("[data-arc-choice]").length === 0 && !h.byId.get("story-next")) {
        t.playArcScene(activeStage);
      }
      const chPages = advanceCurrentChapter(h, 0);
      if (activeStage === 16) {
        assert.ok(chPages.includes("locker room steady"), "Stage 12 unifier choice echoed in Stage 16");
      }
      if (activeStage === 19) {
        assert.ok(chPages.includes("YEAR-END SUMMARY"), "Stage 19 injects personalized year-end stats beat");
      }
    }
  }

  assert.equal(t.G.story.stage, 20, "All 20 Arc 1 chapters completed");
  assert.equal(t.G.flags.arc1Complete, true, "Arc 1 marked complete");
  assert.equal(t.G.flags.sophomoreYearComplete, true);
  assert.ok(t.G.school.attendance < 20, "Completed naturally in 8 class days without 110-attendance grind");
  assert.ok(t.G.school.yearReport, "Sophomore year completion report generated");
  assert.equal(t.G.school.yearReport.games, 10);
  assert.equal(t.G.school.yearReport.attendance, 8);
  assert.ok(t.G.school.yearReport.majorEvents.length > 0);
  assert.ok(t.G.school.yearReport.outlook.length > 10);

  const reportHtml = t.storyPanelContent();
  assert.ok(reportHtml.includes("BASKETBALL PERFORMANCE · SOPHOMORE YEAR"));
  assert.ok(reportHtml.includes("ACADEMICS, SOCIAL &amp; DEVELOPMENT"));
  assert.ok(reportHtml.includes("MAJOR MOMENTS LOGGED"));
  assert.ok(reportHtml.includes("DECISIONS THAT SHAPED YOUR YEAR"));
  assert.ok(!reportHtml.includes("ARC 2 IN PROGRESS"), "Arc 2 must not start automatically");

  // Save & reload preserves Arc 1 completion
  const sid = t.getActiveId();
  t.save();
  t.loadSlots();
  t.load(sid);
  assert.equal(t.G.story.stage, 20);
  assert.equal(t.G.flags.arc1Complete, true);
  assert.equal(t.G.school.yearReport.games, 10);
}

console.log("Phase 5 Arc 1 story progression tests passed.");
