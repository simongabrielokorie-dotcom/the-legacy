import { readFileSync } from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const html = readFileSync("index.html", "utf8");
const js = readFileSync("src/main.js", "utf8");

function makeElement(id = "", tag = "div") {
  const listeners = new Map();
  const children = [];
  return {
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
    set innerHTML(v) { this._innerHTML = String(v); children.length = 0; },
    get innerHTML() { return this._innerHTML; },
    appendChild(child) { children.push(child); return child; },
    contains(child) { return children.includes(child) || (child?.id ? this._innerHTML.includes(child.id) : false); },
    setAttribute() {},
    addEventListener(ev, fn) {
      if (!listeners.has(ev)) listeners.set(ev, []);
      listeners.get(ev).push(fn);
    },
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
  const modalCaptured = [];
  const timers = [];

  const document = {
    hidden: false,
    body: makeElement("body", "body"),
    getElementById(id) {
      if (!byId.has(id)) byId.set(id, makeElement(id));
      return byId.get(id);
    },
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
    setTimeout(fn) { timers.push(fn); return timers.length; },
    clearTimeout() {},
    setInterval() { return 1; },
    clearInterval() {},
    document,
    localStorage,
    window: { AudioContext: null, webkitAudioContext: null }
  };
  sandbox.window.document = document;
  sandbox.window.localStorage = localStorage;

  const ctx = vm.createContext(sandbox);
  const exposed = js.replace(/\}\)\(\);\s*$/, `
    const __origModal = modal;
    modal = function(title, body, sub) {
      globalThis.__MODALS.push({ title, body, sub });
      return __origModal(title, body, sub);
    };
    globalThis.__TEST__ = {
      get G() { return G; },
      PLACES,
      PEOPLE,
      newGame,
      applyArcWorld,
      generateNPC,
      startMatch,
      resolve,
      matchTurn,
      finishMatch,
      isPickupOver,
      simulateLiveSecond,
      advanceLiveToNextMoment,
      showQuarterBreak,
      careerDepthInfo,
      panelContent,
      isAcademicallyEligible
    };
  })();`);
  ctx.__MODALS = modalCaptured;
  vm.runInContext(exposed, ctx);
  return { t: ctx.__TEST__, modals: modalCaptured, document };
}

// 1. Pickup streetball rules: 3v3, first to 11 win by 2, no quarters, no clock, separate stats
{
  const { t, modals, document } = createHarness();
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
  t.G.flags.usPrepWorld = true;
  t.applyArcWorld();
  // Verify Westbridge court labels distinguish official 4x10 vs pickup to 11
  const courtActions = t.PLACES.court.actions;
  assert.ok(courtActions.some(a => a[1].includes("4 × 10-MIN") && a[2]?.matchMode === "prep-season"));
  assert.ok(courtActions.some(a => a[1].includes("FIRST TO 11") && a[2]?.matchMode === "pickup"));

  const startMinutes = t.G.calendar.minutes;
  t.startMatch("pickup");
  const m = t.G.match;
  assert.ok(m, "Pickup match started");
  assert.equal(m.formal, false);
  assert.equal(m.target, 11);
  assert.equal(m.winBy, 2);
  assert.equal(m.homeRoster.length, 3, "Pickup uses 3v3 home roster");
  assert.equal(m.awayRoster.length, 3, "Pickup uses 3v3 away roster");
  assert.equal(m.quarter, 0, "Pickup has no quarter structure");

  // Test win-by-2 edge cases explicitly
  m.score = 10; m.opp = 10;
  assert.equal(t.isPickupOver(m), false, "10-10 deuce must continue");
  m.score = 11; m.opp = 10;
  assert.equal(t.isPickupOver(m), false, "11-10 lead by 1 must continue");
  m.score = 12; m.opp = 10;
  assert.equal(t.isPickupOver(m), true, "12-10 lead by 2 ends pickup game");
  m.score = 11; m.opp = 13;
  assert.equal(t.isPickupOver(m), true, "11-13 lead by 2 ends pickup game");

  // Reset to 10-10 and finish via matchTurn/resolve
  m.score = 10; m.opp = 10; m.pos = 1; m.playerPoints = 6;
  t.matchTurn();
  const deuceHead = modals[modals.length - 1];
  assert.ok(deuceHead.body.includes("WIN BY 2"), "Deuce displays WIN BY 2 indicator");
  assert.ok(!deuceHead.body.includes("Q1"), "Pickup modal must NOT show Q1 quarter label");

  // Force win at 12-10
  m.score = 12; m.opp = 10;
  t.matchTurn(); // should auto-finish since isPickupOver(m) is true
  assert.equal(t.G.match, null, "Pickup match cleared on finish");
  assert.equal(t.G.career.pickupGames, 1, "Pickup games incremented");
  assert.equal(t.G.career.pickupWins, 1, "Pickup wins incremented");
  assert.equal(t.G.career.pickupPoints, 6, "Pickup points tracked separately");
  assert.equal(t.G.career.games, 0, "Official career games untouched by pickup");
  assert.equal(t.G.career.wins, 0, "Official career wins untouched by pickup");
  assert.equal(t.G.calendar.minutes, startMinutes + 35, "Pickup advances clock by 35 minutes");

  // Verify Career panel renders both Official Competitive Record and Pickup Streetball Record
  const careerHtml = t.panelContent("career");
  assert.ok(careerHtml.includes("OFFICIAL COMPETITIVE RECORD"));
  assert.ok(careerHtml.includes("PICKUP STREETBALL RECORD"));
  assert.ok(careerHtml.includes("Depth chart role"));
}

// 2. Formal competitive basketball: 4 x 10-min quarters, Q1/Halftime/Q3 breaks, 5v5, official career record
{
  const { t, modals, document } = createHarness();
  t.newGame({
    name: "Mateo Silva",
    country: "Brazil",
    hometown: "Sao Paulo",
    position: "SF",
    height: 198,
    weight: 88,
    wingspan: 204,
    birthday: { day: 1, month: 2, year: 2010 },
    archetype: "all-around"
  });
  t.G.flags.usPrepWorld = true;
  t.applyArcWorld();
  const coachId = t.generateNPC("coach", "gym");
  t.G.flags.westbridgeCoach = coachId;

  const startMinutes = t.G.calendar.minutes;
  t.startMatch("prep-season");
  const m = t.G.match;
  assert.ok(m, "Formal match started");
  assert.equal(m.formal, true);
  assert.equal(m.homeRoster.length, 5, "Formal match uses 5v5 home roster");
  assert.equal(m.awayRoster.length, 5, "Formal match uses 5v5 away roster");
  assert.equal(m.quarter, 1);
  assert.equal(m.elapsed, 0);

  let quarterBreaks = [];
  let safety = 0;
  while (t.G.match && safety < 40) {
    safety++;
    if (t.G.match.paused) {
      const lastModal = modals[modals.length - 1];
      if (lastModal.title === "END OF QUARTER 1" || lastModal.title === "HALFTIME" || lastModal.title === "END OF QUARTER 3") {
        quarterBreaks.push(lastModal.title);
        assert.ok(lastModal.body.includes(t.PEOPLE[coachId].name.toUpperCase()), "Quarter break uses Westbridge coach");
        document.getElementById("quarter-continue").click();
      } else {
        t.resolve(t.G.match.pos % 2 === 1 ? "drive" : "contain");
      }
    } else {
      t.advanceLiveToNextMoment();
    }
  }

  assert.deepEqual(quarterBreaks, ["END OF QUARTER 1", "HALFTIME", "END OF QUARTER 3"], "All three quarter breaks fired in order");
  assert.equal(t.G.match, null, "Formal match completed cleanly");
  assert.equal(t.G.career.games, 1, "Official game recorded");
  assert.equal(t.G.career.pickupGames, 0, "Pickup stats untouched by official game");
  assert.equal(t.G.calendar.minutes, startMinutes + 90, "Formal match advances clock by 90 minutes");
}

// 3. Guards: injury, exhaustion, academic eligibility & depth chart
{
  const { t } = createHarness();
  t.newGame({
    name: "Lucas Diallo",
    country: "France",
    hometown: "Lyon",
    position: "PF",
    height: 202,
    weight: 94,
    wingspan: 210,
    birthday: { day: 15, month: 5, year: 2010 },
    archetype: "defender"
  });
  t.G.flags.usPrepWorld = true;
  t.G.life.energy = 5;
  t.startMatch("pickup");
  assert.equal(t.G.match, null, "Cannot start match when exhausted (< 8 energy)");

  t.G.life.energy = 80;
  t.G.injury = { active: true, days: 2, type: "ankle sprain" };
  t.startMatch("prep-season");
  assert.equal(t.G.match, null, "Cannot start match while injured");

  t.G.injury = { active: false, days: 0, type: "" };
  t.G.stats.academics = 35;
  assert.equal(t.isAcademicallyEligible(), false);
  assert.ok(t.careerDepthInfo().unit.includes("Ineligible"));

  t.G.stats.academics = 70;
  t.G.career.coachTrust = 16;
  Object.assign(t.G.stats, { shooting: 70, finishing: 70, passing: 70, defense: 70, flair: 70 });
  assert.equal(t.careerDepthInfo().unit, "Starter");
}

console.log("Phase 2 basketball tests passed.");
