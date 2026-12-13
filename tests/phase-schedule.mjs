import { readFileSync } from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const html = readFileSync("index.html", "utf8");
const js = readFileSync("src/main.js", "utf8");

function makeElement(id = "", tag = "div") {
  const listeners = new Map();
  const children = [];
  return {
    id, tagName: tag.toUpperCase(), hidden: false, disabled: false, value: "", checked: false,
    textContent: "", style: {}, dataset: {}, _innerHTML: "", children, className: "",
    classList: {
      _set: new Set(),
      add(...c) { c.forEach(x => this._set.add(x)); },
      remove(...c) { c.forEach(x => this._set.delete(x)); },
      toggle(c, f) { if (f === undefined) { if (this._set.has(c)) this._set.delete(c); else this._set.add(c); } else if (f) this._set.add(c); else this._set.delete(c); },
      contains(c) { return this._set.has(c); }
    },
    set innerHTML(v) { this._innerHTML = String(v); children.length = 0; },
    get innerHTML() { return this._innerHTML; },
    appendChild(child) { children.push(child); return child; },
    contains(child) { return children.includes(child) || (child?.id ? this._innerHTML.includes(child.id) : false); },
    setAttribute() {},
    addEventListener(ev, fn) { if (!listeners.has(ev)) listeners.set(ev, []); listeners.get(ev).push(fn); },
    click() { if (this.onclick) this.onclick({ target: this, preventDefault() {} }); },
    querySelector(sel) {
      if (sel === "span") return makeElement("", "span");
      if (sel === "b") return makeElement("", "b");
      if (sel === ".npc-avatar") return makeElement("", "div");
      return null;
    },
    querySelectorAll() { return []; },
    closest() { return null; }
  };
}

function createHarness() {
  const store = new Map();
  const byId = new Map();
  for (const m of html.matchAll(/id="([^"]+)"/g)) byId.set(m[1], makeElement(m[1]));

  const document = {
    hidden: false,
    body: makeElement("body", "body"),
    getElementById(id) { if (!byId.has(id)) byId.set(id, makeElement(id)); return byId.get(id); },
    createElement(tag) { return makeElement("", tag); },
    querySelector() { return null; },
    querySelectorAll() { return []; },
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
    setTimeout, clearTimeout, setInterval, clearInterval,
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
      newGame,
      applyArcWorld,
      refreshDailySchedule,
      scheduledState,
      dateLabel,
      act,
      travel,
      addTime,
      nextDay,
      isSchoolBreak
    };
  })();`);
  vm.runInContext(exposed, ctx);
  return { t: ctx.__TEST__ };
}

// 1. Pre-Westbridge home country schedule does not schedule Westbridge practices or penalize school
{
  const { t } = createHarness();
  t.newGame({
    name: "Amina Yusuf",
    country: "Nigeria",
    hometown: "Abuja",
    position: "SG",
    height: 185,
    weight: 75,
    wingspan: 191,
    birthday: { day: 12, month: 3, year: 2010 },
    archetype: "shooter"
  });
  assert.equal(t.G.flags.usPrepWorld, undefined);
  assert.ok(!t.G.schedule.some(x => x.kind === "practice"), "Home country must not schedule Westbridge practice");
  assert.ok(t.G.schedule.some(x => x.kind === "tournament"), "Home country schedules National Youth Tournament Final");
  t.nextDay();
  assert.equal(t.G.flags.missedSchool || 0, 0, "No missedSchool penalty before enrolling at Westbridge");
}

// 2. Westbridge weekday: School -> Travel to Gym -> Team practice -> NEVER falsely marked MISSED
{
  const { t } = createHarness();
  t.newGame({
    name: "Daniel Okafor",
    country: "Nigeria",
    hometown: "Lagos",
    position: "PG",
    height: 189,
    weight: 80,
    wingspan: 194,
    birthday: { day: 12, month: 3, year: 2010 },
    archetype: "playmaker"
  });
  t.G.flags.usPrepWorld = true;
  t.applyArcWorld();
  // Set date to Wednesday Sep 2, 2026 at 08:00
  t.G.calendar = { year: 2026, month: 8, day: 2, minutes: 480 };
  t.refreshDailySchedule();

  const schoolEvent = t.G.schedule.find(x => x.kind === "school");
  const practiceEvent = t.G.schedule.find(x => x.kind === "practice");
  assert.ok(schoolEvent, "Weekday schedules school");
  assert.ok(practiceEvent, "Wednesday schedules Team practice");
  assert.equal(practiceEvent.location, "Westbridge Performance Center");

  // Verify Westbridge actions have proper flags
  const westPractice = t.PLACES.gym.actions.find(a => a[0] === "Team practice");
  assert.equal(westPractice[2].practice, true, "Westbridge Team practice must carry practice:true");
  const westOpenGym = t.PLACES.community.actions.find(a => a[0] === "Attend an open gym session");
  assert.equal(westOpenGym[2].openGym, true, "Westbridge open gym must carry openGym:true");

  // Attend school at 08:20
  t.travel("school");
  assert.equal(t.scheduledState(schoolEvent), "upcoming", "Arriving at school does not fake attendance before clicking Attend classes");
  const attendSchool = t.PLACES.school.actions.find(a => a[2]?.school);
  t.act(attendSchool);
  assert.equal(t.G.school.attendance, 1, "Attendance incremented");
  assert.equal(t.scheduledState(schoolEvent), "attended", "School marked attended");

  // Move to 16:45 (1005 min), travel to gym, perform Team practice
  t.G.calendar.minutes = 1005;
  t.travel("gym"); // 16:45 + 15 = 17:00
  assert.equal(t.G.flags.practiceToday, false, "Walking into gym does not auto-complete practice");
  t.act(westPractice);
  assert.equal(t.G.flags.practiceToday, true, "Clicking Team practice marks practiceToday");
  assert.equal(t.G.story.practiceSessions, 1, "Practice session counted once");
  assert.equal(t.scheduledState(practiceEvent), "attended", "Practice marked attended");

  // Advance past 19:30 grace window: must remain attended, NOT missed
  t.addTime(240);
  assert.equal(t.scheduledState(practiceEvent), "attended", "Attended practice must never be overwritten to missed");
  assert.ok(!t.G.messages.some(m => /MISSED.*Team practice/i.test(m.text)), "No false MISSED notification");
}

// 3. Saturday open gym + Winter break exemptions
{
  const { t } = createHarness();
  t.newGame({
    name: "Tariq Mensah",
    country: "Ghana",
    hometown: "Kumasi",
    position: "SF",
    height: 196,
    weight: 86,
    wingspan: 201,
    birthday: { day: 12, month: 3, year: 2010 },
    archetype: "all-around"
  });
  t.G.flags.usPrepWorld = true;
  t.applyArcWorld();
  // Saturday Sep 5, 2026 at 10:45
  t.G.calendar = { year: 2026, month: 8, day: 5, minutes: 645 };
  t.refreshDailySchedule();
  const openGymEvent = t.G.schedule.find(x => x.kind === "open-gym");
  assert.ok(openGymEvent, "Saturday schedules open gym");

  t.travel("community"); // 11:00
  const openGymAction = t.PLACES.community.actions.find(a => a[2]?.openGym);
  t.act(openGymAction);
  assert.equal(t.G.flags.openGymToday, true);
  assert.equal(t.scheduledState(openGymEvent), "attended");

  // Winter break (Dec 21, 2026 - Monday)
  t.G.calendar = { year: 2026, month: 11, day: 21, minutes: 480 };
  t.refreshDailySchedule();
  assert.equal(t.isSchoolBreak(), true);
  assert.equal(t.G.schedule.some(x => x.kind === "school" || x.kind === "practice"), false, "No school or team practice during winter break");
}

console.log("Phase 3 schedule tests passed.");
