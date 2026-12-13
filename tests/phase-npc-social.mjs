import { readFileSync } from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const html = readFileSync("index.html", "utf8");
const js = readFileSync("src/main.js", "utf8");

function makeElement(id = "", tag = "div") {
  const listeners = new Map();
  const children = [];
  const el = {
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
      if (sel === ".npc-avatar") return children.find(c => c.className === "npc-avatar") || makeElement("", "div");
      if (sel === ".npc-quick-talk") return children.find(c => c.className === "npc-quick-talk") || null;
      if (sel === "div:last-child") {
        let last = children.find(c => c.className === "npc-body-col");
        if (!last) { last = makeElement("", "div"); last.className = "npc-body-col"; children.push(last); }
        return last;
      }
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
  for (const m of html.matchAll(/id="([^"]+)"/g)) byId.set(m[1], makeElement(m[1]));
  const modalCaptured = [];
  let clickables = {};

  const document = {
    hidden: false,
    body: makeElement("body", "body"),
    getElementById(id) { if (!byId.has(id)) byId.set(id, makeElement(id)); return byId.get(id); },
    createElement(tag) { return makeElement("", tag); },
    querySelector() { return null; },
    querySelectorAll(sel) {
      if (sel === "[data-generated-talk]") {
        const matches = [...(byId.get("modal-root").innerHTML.matchAll(/data-generated-talk="(\d+)"/g))];
        return matches.map(m => {
          const btn = makeElement("", "button");
          btn.dataset.generatedTalk = m[1];
          clickables["talk-" + m[1]] = btn;
          return btn;
        });
      }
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
    setTimeout, clearTimeout, setInterval, clearInterval,
    document, localStorage,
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
      ARC_SCENES,
      PLACES,
      PEOPLE,
      newGame,
      applyArcWorld,
      playArcScene,
      generateNPC,
      meetCharacter,
      metPeopleHere,
      renderNPC,
      talk,
      relationshipKind,
      canCallContact,
      callContact,
      openPhone,
      updateNpcWorld,
      createPartyEncounter,
      publishSocialPost,
      panelContent
    };
  })();`);
  ctx.__MODALS = modalCaptured;
  vm.runInContext(exposed, ctx);
  return { t: ctx.__TEST__, modals: modalCaptured, clickables, document };
}

// 1. ARC_SCENES subtitles never mutate across US vs International saves
{
  const { t, modals } = createHarness();
  t.newGame({
    name: "Tyler Brooks",
    country: "United States",
    hometown: "Chicago",
    position: "SG",
    height: 193,
    weight: 84,
    wingspan: 198,
    birthday: { day: 1, month: 2, year: 2010 },
    archetype: "shooter"
  });
  t.playArcScene(4);
  assert.equal(modals[modals.length - 1].sub, "CHAPTER 4 · A NEW STATE", "Domestic US save gets state subtitle");
  assert.equal(t.ARC_SCENES[4].sub, "CHAPTER 4 · A NEW COUNTRY", "Shared ARC_SCENES[4].sub remains unmutated");
}

// 2. Generated Westbridge NPCs, authored talk topics, multi-NPC gym visibility, and phone calls home
{
  const { t, modals, clickables, document } = createHarness();
  t.newGame({
    name: "Kofi Mensah",
    country: "Ghana",
    hometown: "Accra",
    position: "PG",
    height: 188,
    weight: 78,
    wingspan: 193,
    birthday: { day: 10, month: 4, year: 2010 },
    archetype: "playmaker"
  });
  t.meetCharacter("mom", "In the stands.");
  t.meetCharacter("bestfriend", "Best friend.");
  t.G.flags.usPrepWorld = true;
  t.applyArcWorld();
  t.G.calendar = { year: 2026, month: 8, day: 2, minutes: 960 }; // 16:00 weekday

  // Calling Darius from Westbridge must work even at relationship 5
  assert.equal(t.canCallContact("bestfriend"), true);
  assert.equal(t.canCallContact("mom"), true);
  t.callContact("bestfriend");
  assert.ok(t.G.messages[0].text.includes("Westbridge"), "Calling bestfriend abroad uses Westbridge-aware dialogue");

  // Generate Coach + Scout + Roommate + Girl
  const coachId = t.generateNPC("coach", "gym");
  const scoutId = t.generateNPC("scout", "gym");
  const roommateId = t.generateNPC("roommate", "home");
  const girlId = t.generateNPC("girl", "park");

  assert.ok(t.G.npcWorld.people[coachId].goal, "Generated coach has a goal");
  assert.equal(t.relationshipKind(coachId), "COACH · TRUST");
  assert.equal(t.relationshipKind(scoutId), "EVALUATOR");
  assert.equal(t.relationshipKind(roommateId), "ROOMMATE");

  // At 16:00 at gym, both coach and scout should appear in metPeopleHere()
  t.G.place = "gym";
  t.updateNpcWorld();
  const hereAtGym = t.metPeopleHere();
  assert.ok(hereAtGym.includes(coachId) && hereAtGym.includes(scoutId), "Both Coach and Scout are detectable at gym");
  t.renderNPC(scoutId);
  const npcBox = document.getElementById("npc-dialogue");
  assert.equal(npcBox.hidden, false);

  // Talk to Westbridge Coach using authored coach option 0
  const trustBefore = t.G.career.coachTrust;
  t.talk(coachId);
  const coachModal = modals[modals.length - 1];
  assert.ok(coachModal.body.includes("more minutes"), "Coach receives authored rotation dialogue");
  clickables["talk-0"].click();
  assert.ok(t.G.career.coachTrust > trustBefore, "Coach talk increases coachTrust");
  assert.ok(t.G.memories[coachId].length >= 1, "Coach remembers the conversation");

  // Talk to girl at park at 16:00: test respectful interest + clear decline boundary
  t.G.place = "park";
  t.updateNpcWorld();
  t.G.relationships[girlId] = 4;
  t.talk(girlId);
  const girlModal1 = modals[modals.length - 1];
  assert.ok(girlModal1.body.includes("Show respectful interest"), "Girl conversation unlocks respectful interest at rel >= 3");
  const interestIndex = girlModal1.body.match(/data-generated-talk="(\d+)"><div>Show respectful interest/)[1];
  clickables["talk-" + interestIndex].click();
  assert.equal(t.G.npcWorld.people[girlId].romanceInterest, true);

  // Verify People panel displays role, goal, and relationship kind
  const peopleHtml = t.panelContent("people");
  assert.ok(peopleHtml.includes("ROMANTIC INTEREST"));
  assert.ok(peopleHtml.includes("Goal"));
}

// 3. Party rumour creation and direct resolution
{
  const { t } = createHarness();
  t.newGame({
    name: "Nia Adeyemi",
    country: "Nigeria",
    hometown: "Lagos",
    position: "SG",
    height: 184,
    weight: 73,
    wingspan: 190,
    birthday: { day: 1, month: 1, year: 2010 },
    archetype: "all-around"
  });
  t.G.flags.usPrepWorld = true;
  t.applyArcWorld();
  t.G.flags.activeRumour = { date: "TEST", source: "x", resolved: false };
  const opts = [["PHOTO","",""],["LIFE","",""],["BASKETBALL","",""],["WIN","",""],["OPP","",""],["PARTY","",""],["QUIET","",""],["RESPONSE","Address a rumour","I know what happened."]];
  t.publishSocialPost(7, opts);
  assert.equal(t.G.flags.activeRumour.resolved, true, "Publishing social RESPONSE resolves active campus rumour");
}

console.log("Phase 4 NPC and social tests passed.");
