import { readFileSync } from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const html = readFileSync("index.html", "utf8");
const js = readFileSync("src/main.js", "utf8");
const css = readFileSync("style.css", "utf8");

// 1. Static HTML & CSS layout verification for Explore HUD, Schedule sidebar, and 7-tab mobile rail
for (const panelName of ["world", "story", "profile", "physical", "career", "people", "phone"]) {
  assert.ok(html.includes('data-panel="' + panelName + '"'), "Missing rail tab: " + panelName);
}
for (const hudId of ["hud-location", "hud-energy", "energy-meter", "hud-cash", "hud-fame", "hud-rep", "schedule-preview", "location-list"]) {
  assert.ok(html.includes('id="' + hudId + '"'), "Missing HUD/schedule element: " + hudId);
}
assert.ok(html.includes("TODAY'S SCHEDULE"), "Explore sidebar shows TODAY'S SCHEDULE heading");
assert.ok(!html.includes('<section class="hud-strip" aria-hidden="true">'), "hud-strip must not be aria-hidden");

assert.ok(css.includes("grid-template-columns:repeat(7,minmax(0,1fr))!important"), "Mobile left-rail must fit all 7 tabs in 1 row");
assert.ok(!css.includes(".hud-strip{display:none!important}"), "HUD strip must not be force-hidden");
assert.ok(!css.includes(".world-sidebar{display:none!important}"), "World sidebar/schedule must not be force-hidden");
assert.ok(!css.includes("#game-screen .hud-strip,\n#game-screen .world-sidebar {\n  display:none !important;"), "Legacy hidden override removed");
assert.ok(css.includes(".map-event-dot") && css.includes(".map-npc-dot"), "Interactive map badge styles present");

// 2. Runtime Explore HUD + Schedule + Interactive Campus Map SVG markers
function makeElement(id = "", tag = "div") {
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
    contains(child) { return children.includes(child); },
    setAttribute() {},
    addEventListener() {},
    click() {},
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
}

const byId = new Map();
for (const m of html.matchAll(/id="([^"]+)"/g)) byId.set(m[1], makeElement(m[1]));
const store = new Map();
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
    newGame,
    applyArcWorld,
    generateNPC,
    refreshDailySchedule,
    renderWorld,
    districtMapSvg,
    updateNpcWorld
  };
})();`);
vm.runInContext(exposed, ctx);
const t = ctx.__TEST__;

t.newGame({
  name: "Maya Cruz",
  country: "Spain",
  hometown: "Madrid",
  position: "SG",
  height: 184,
  weight: 74,
  wingspan: 189,
  birthday: { day: 10, month: 2, year: 2010 },
  archetype: "shooter"
});
t.G.flags.usPrepWorld = true;
t.applyArcWorld();
t.G.calendar = { year: 2026, month: 8, day: 2, minutes: 480 }; // Wed Sep 2, 08:00
t.generateNPC("coach", "gym");
t.refreshDailySchedule();
t.updateNpcWorld();
t.renderWorld();

assert.ok(byId.get("hud-energy").textContent.includes("/ 100"), "HUD energy populated");
assert.ok(byId.get("hud-cash").textContent.includes("$"), "HUD cash uses USD at Westbridge");
assert.equal(String(byId.get("hud-fame").textContent), String(t.G.life.fame), "HUD fame populated");
assert.equal(String(byId.get("hud-rep").textContent), String(t.G.life.reputation), "HUD reputation populated");
assert.ok(byId.get("schedule-preview").innerHTML.includes("Team practice"), "Today's schedule populated on Explore");

const mapSvg = t.districtMapSvg();
assert.ok(mapSvg.includes("map-you-dot"), "Map marks current location");
assert.ok(mapSvg.includes("map-event-dot"), "Map marks buildings with upcoming scheduled events");
assert.ok(mapSvg.includes("map-npc-dot"), "Map marks buildings with met NPCs present");

console.log("Phase 6 UI, mobile rail, HUD, and interactive map tests passed.");
