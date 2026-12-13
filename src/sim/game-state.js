import { BASE_CAST, getPlacesForWorld, ARC1_SCENES } from "../story/narrative-data.js";

export const SAVE_SLOTS_KEY = "legacy-save-slots-v2";
export const ACTIVE_SLOT_KEY = "legacy-active-slot-v2";
export const LEGACY_V1_KEY = "the-legacy-save-v1";

export const ARCHETYPES = {
  shooter: { label: "SHOOTER", desc: "Perimeter gravity, quick release, and off-ball spacing.", bonus: { shooting: 12, iq: 4, ballHandling: 2 } },
  slasher: { label: "SLASHER", desc: "Explosive first step, rim pressure, and body control.", bonus: { finishing: 12, speed: 5, stamina: 3 } },
  playmaker: { label: "PLAYMAKER", desc: "Court vision, pick-and-roll pace, and crisp reads.", bonus: { passing: 12, ballHandling: 6, iq: 5 } },
  "all-around": { label: "ALL-AROUND", desc: "Balanced foundation. Your development will be shaped by your choices.", bonus: { shooting: 4, finishing: 4, passing: 4, defense: 4, iq: 4 } },
  defender: { label: "DEFENDER", desc: "Point-of-attack containment, help instincts, and grit.", bonus: { defense: 13, stamina: 5, strength: 4 } }
};

export const BASE = {
  version: 3,
  player: {
    name: "New Prospect",
    country: "Nigeria",
    hometown: "Lagos",
    position: "SF",
    height: 196,
    weight: 82,
    wingspan: 201,
    birthday: { day: 15, month: 6, year: 2010 },
    archetype: "all-around"
  },
  stats: {
    shooting: 55,
    finishing: 56,
    ballHandling: 54,
    passing: 54,
    defense: 55,
    iq: 56,
    stamina: 70,
    speed: 60,
    strength: 56,
    teamplay: 58,
    academics: 60,
    confidence: 58
  },
  life: {
    energy: 88,
    maxEnergy: 100,
    fatigue: 8,
    cash: 120,
    currency: "$",
    fame: 2,
    rep: 12,
    legacy: 0,
    mood: "Focused"
  },
  calendar: {
    year: 2026,
    month: 9,
    day: 1,
    weekday: 1, // 0=Mon..6=Sun
    minutes: 480 // 08:00
  },
  worldId: "home",
  place: "home",
  school: {
    attendance: 0,
    missedClasses: 0,
    eligible: true,
    onBreak: false,
    breakLabel: "",
    grades: { math: 55, english: 60, science: 52 }
  },
  career: {
    games: 0,
    wins: 0,
    losses: 0,
    pickupGames: 0,
    pickupWins: 0,
    coachTrust: 50,
    role: "Prospect",
    depthSlot: "Bench Rotation",
    avgMinutes: 16,
    ppg: 0,
    rpg: 0,
    apg: 0,
    offers: [],
    seasonTotals: { pts: 0, reb: 0, ast: 0, stl: 0, blk: 0, tov: 0 }
  },
  relationships: {
    mum: 8,
    bestfriend: 5,
    closefriend: 6,
    marcus: 5,
    noah: 5,
    jaden: 4,
    camila: 5,
    scout_elena: 4,
    leo: 5,
    toby: 4,
    mateo: 5,
    lucia: 5,
    malik: 4,
    coach_home: 6
  },
  memories: {},
  romance: {
    partnerId: null,
    romanceDeclined: {},
    flirtCount: {}
  },
  npcWorld: {
    people: {},
    pendingInvites: [],
    socialFeed: []
  },
  story: {
    version: 3,
    stage: 0,
    route: null, // "westbridge" | "spain" | "home_route"
    seen: [],
    decisions: {},
    prologueDone: false,
    arc1Completed: false,
    report: null
  },
  flags: {
    usPrepWorld: false,
    spainWorld: false,
    homeRouteWorld: false,
    westbridgeCoach: null,
    brokeCurfew: false,
    promisedMum: false,
    promisedFriends: false,
    arcChoices: {}
  },
  schedule: [],
  settings: {
    difficulty: "balanced",
    reducedMotion: false,
    music: true,
    sound: true,
    volume: 0.65
  },
  match: null
};

export function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function mergeIntoBase(baseObj, srcObj) {
  const out = deepClone(baseObj);
  if (!srcObj || typeof srcObj !== "object") return out;
  for (const [k, v] of Object.entries(srcObj)) {
    if (v === undefined) continue;
    if (v && typeof v === "object" && !Array.isArray(v) && out[k] && typeof out[k] === "object" && !Array.isArray(out[k])) {
      out[k] = mergeIntoBase(out[k], v);
    } else {
      out[k] = deepClone(v);
    }
  }
  return out;
}

export function currencyForCountry(country = "") {
  const c = country.toLowerCase();
  if (/spain|france|germany|italy|belgium|portugal|greece|netherlands|europe/i.test(c)) return "€";
  if (/uk|britain|england|scotland/i.test(c)) return "£";
  if (/japan/i.test(c)) return "¥";
  if (/nigeria/i.test(c)) return "₦";
  return "$";
}

export function computeOverall(G) {
  const s = G?.stats || BASE.stats;
  const vals = [s.shooting, s.finishing, s.ballHandling, s.passing, s.defense, s.iq, s.stamina, s.speed];
  return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
}

export function computeAcademicsAvg(G) {
  const g = G?.school?.grades || BASE.school.grades;
  return Math.round(((g.math || 55) + (g.english || 60) + (g.science || 52)) / 3);
}

export function formatTime(minutes = 480) {
  const m = ((Math.floor(minutes) % 1440) + 1440) % 1440;
  const hh = String(Math.floor(m / 60)).padStart(2, "0");
  const mm = String(m % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function getTimeMood(minutes = 480) {
  const m = ((minutes % 1440) + 1440) % 1440;
  if (m < 570) return "morning";
  if (m < 870) return "day";
  if (m < 1080) return "afternoon";
  if (m < 1230) return "evening";
  return "night";
}

export function formatDate(cal = BASE.calendar) {
  const DAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"];
  const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const wd = DAYS[(cal.weekday || 0) % 7];
  const mo = MONTHS[((cal.month || 1) - 1 + 12) % 12];
  return `${wd} · ${cal.day || 1} ${mo} ${cal.year || 2026}`;
}

export class GameStateManager {
  constructor(storage = null) {
    this.storage = storage || (typeof localStorage !== "undefined" ? localStorage : this._memoryStorage());
    this.G = null;
    this.slots = {};
    this.activeId = null;
    this.PEOPLE = {};
    this.PLACES = {};
    this._hydrateSlots();
  }

  _memoryStorage() {
    const map = new Map();
    return {
      getItem: (k) => (map.has(k) ? map.get(k) : null),
      setItem: (k, v) => map.set(k, String(v)),
      removeItem: (k) => map.delete(k)
    };
  }

  _hydrateSlots() {
    try {
      const raw = this.storage.getItem(SAVE_SLOTS_KEY);
      this.slots = raw ? JSON.parse(raw) : {};
      if (!this.slots || typeof this.slots !== "object") this.slots = {};
    } catch {
      this.slots = {};
    }

    // Legacy v1 auto-import
    try {
      const v1Raw = this.storage.getItem(LEGACY_V1_KEY);
      if (v1Raw && !this.slots["legacy-import"]) {
        const v1 = JSON.parse(v1Raw);
        const migrated = this.migrateSave(v1);
        this.slots["legacy-import"] = {
          name: migrated.player.name || "Imported Prospect",
          updated: Date.now(),
          data: migrated
        };
        this.persist();
      }
    } catch {
      // Ignore malformed v1
    }

    const savedActive = this.storage.getItem(ACTIVE_SLOT_KEY);
    if (savedActive && this.slots[savedActive]) {
      this.activeId = savedActive;
    } else {
      this.activeId = null;
      if (savedActive) this.storage.removeItem(ACTIVE_SLOT_KEY);
    }
  }

  persist() {
    this.storage.setItem(SAVE_SLOTS_KEY, JSON.stringify(this.slots));
    if (this.activeId && this.slots[this.activeId]) {
      this.storage.setItem(ACTIVE_SLOT_KEY, this.activeId);
    } else {
      this.storage.removeItem(ACTIVE_SLOT_KEY);
    }
  }

  resetWorldRegistries() {
    this.PEOPLE = {};
    for (const [k, v] of Object.entries(BASE_CAST)) {
      this.PEOPLE[k] = deepClone(v);
    }
    this.PLACES = {};
  }

  applyArcWorld() {
    if (!this.G) return;
    this.resetWorldRegistries();
    if (this.G.npcWorld?.people) {
      for (const [id, person] of Object.entries(this.G.npcWorld.people)) {
        this.PEOPLE[id] = deepClone(person);
      }
    }
    if (this.G.flags?.usPrepWorld && this.G.worldId === "home") this.G.worldId = "westbridge";
    if (this.G.flags?.spainWorld && this.G.worldId === "home") this.G.worldId = "spain";
    if (this.G.flags?.homeRouteWorld && this.G.worldId === "home") this.G.worldId = "home_route";

    const places = getPlacesForWorld(this.G.worldId, this.G.player);
    this.PLACES = deepClone(places);
    if (this.G.flags?.westbridgeCoach && this.PLACES.gym) {
      this.PLACES.gym.npc = this.G.flags.westbridgeCoach;
    }
    if (!this.PLACES[this.G.place]) {
      this.G.place = Object.keys(this.PLACES)[0];
    }
  }

  migrateSave(raw) {
    let source = raw || {};
    // Support v1 { state: {...}, stats: {...} } shape
    if (source.state && typeof source.state === "object") {
      source = {
        ...source.state,
        life: {
          cash: source.state.cash ?? 80,
          energy: source.state.energy ?? 85
        },
        stats: source.stats || {}
      };
    }
    const merged = mergeIntoBase(BASE, source);
    merged.version = 3;
    merged.story.version = 3;
    if (merged.flags?.usPrepWorld && (!merged.worldId || merged.worldId === "home")) {
      merged.worldId = "westbridge";
      merged.story.route = merged.story.route || "westbridge";
    }
    if (merged.flags?.spainWorld && (!merged.worldId || merged.worldId === "home")) {
      merged.worldId = "spain";
      merged.story.route = merged.story.route || "spain";
    }
    if (merged.flags?.homeRouteWorld && (!merged.worldId || merged.worldId === "home")) {
      merged.worldId = "home_route";
      merged.story.route = merged.story.route || "home_route";
    }
    merged.match = null; // Clear any interrupted stale match
    if (!Array.isArray(merged.career.offers)) merged.career.offers = [];
    if (!Array.isArray(merged.npcWorld.pendingInvites)) merged.npcWorld.pendingInvites = [];
    if (!Array.isArray(merged.npcWorld.socialFeed)) merged.npcWorld.socialFeed = [];
    return merged;
  }

  newGame(profile) {
    const state = deepClone(BASE);
    const archKey = ARCHETYPES[profile.archetype] ? profile.archetype : "all-around";
    state.player = {
      name: String(profile.name || "Prospect").trim().slice(0, 28) || "Prospect",
      country: String(profile.country || "Nigeria").trim().slice(0, 36) || "Nigeria",
      hometown: String(profile.hometown || profile.country || "Lagos").trim().slice(0, 36) || "Lagos",
      position: profile.position || "SF",
      height: Number(profile.height) || 196,
      weight: Number(profile.weight) || 82,
      wingspan: Number(profile.wingspan) || 201,
      birthday: profile.birthday || { day: 15, month: 6, year: 2010 },
      archetype: archKey
    };
    state.life.currency = currencyForCountry(state.player.country);
    const bonuses = ARCHETYPES[archKey].bonus;
    for (const [k, v] of Object.entries(bonuses)) {
      state.stats[k] = (state.stats[k] || 55) + v;
    }

    // Seed initial schedule & initial Legacy Social welcome thread
    state.schedule = [
      { id: "sched_final", day: 1, month: 9, time: "19:00", title: "National Youth Tournament Final", place: "gym" }
    ];
    state.npcWorld.socialFeed = [
      {
        id: "post_welcome",
        author: "Youth Hoops Dispatch",
        handle: "@youthhoops",
        time: "07:40",
        text: `Scouts spotted in ${state.player.hometown} ahead of tonight's National Youth Final featuring ${state.player.name}.`
      }
    ];

    const slotId = `slot_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    this.G = state;
    this.activeId = slotId;
    this.slots[slotId] = {
      name: `${state.player.name} (${state.player.position})`,
      updated: Date.now(),
      data: deepClone(state)
    };
    this.applyArcWorld();
    this.persist();
    return slotId;
  }

  save() {
    if (!this.G || !this.activeId) return;
    this.slots[this.activeId] = {
      name: this.slots[this.activeId]?.name || `${this.G.player.name} (${this.G.player.position})`,
      updated: Date.now(),
      data: deepClone(this.G)
    };
    this.persist();
  }

  load(slotId) {
    const slot = this.slots[slotId];
    if (!slot) return null;
    this.G = this.migrateSave(slot.data);
    this.activeId = slotId;
    this.applyArcWorld();
    this.persist();
    return this.G;
  }

  deleteSaveSlot(slotId) {
    if (!this.slots[slotId]) return false;
    delete this.slots[slotId];
    if (this.activeId === slotId) {
      this.activeId = null;
      this.G = null;
      this.resetWorldRegistries();
    }
    this.persist();
    return true;
  }

  renameSaveSlot(slotId, newName) {
    if (!this.slots[slotId]) return false;
    const clean = String(newName || "").trim().slice(0, 36);
    if (!clean) return false;
    this.slots[slotId].name = clean;
    this.slots[slotId].updated = Date.now();
    this.persist();
    return true;
  }

  exportSlotJSON(slotId = this.activeId) {
    const target = slotId ? this.slots[slotId] : null;
    if (!target) return null;
    return JSON.stringify(target, null, 2);
  }

  importSlotJSON(jsonStr) {
    const parsed = JSON.parse(jsonStr);
    const data = this.migrateSave(parsed.data || parsed);
    const slotId = `slot_imp_${Date.now()}`;
    this.slots[slotId] = {
      name: parsed.name || `${data.player.name} (Imported)`,
      updated: Date.now(),
      data
    };
    this.persist();
    return slotId;
  }

  generateNPC(role = "student", homePlace = "campus_exterior") {
    if (!this.G) return null;
    const firstNames = ["Devon", "Mateo", "Jordan", "Kwame", "Lucas", "Sam", "Tariq", "Caleb", "Enzo", "Nico"];
    const lastNames = ["Hayes", "Grant", "Mendoza", "Boateng", "Vega", "Kerr", "Sato", "Miller", "Diallo", "Costa"];
    const n = Object.keys(this.G.npcWorld.people).length + 1;
    const id = `gen_${role}_${n}_${Math.floor(Math.random() * 999)}`;
    const name = `${firstNames[n % firstNames.length]} ${lastNames[(n * 3) % lastNames.length]}`;
    const npc = {
      id,
      name,
      role: role === "coach" ? "Assistant Coach" : role === "scout" ? "Regional Scout" : "Classmate",
      rigId: id,
      personality: "Observant and responsive to how you treat people around the program.",
      bio: "Part of your season's day-to-day circle.",
      routeScope: this.G.worldId,
      romanceEligible: role === "student",
      routine: { morning: homePlace, day: homePlace, afternoon: homePlace, evening: "town", night: "dorm" }
    };
    this.G.npcWorld.people[id] = npc;
    this.PEOPLE[id] = deepClone(npc);
    this.G.relationships[id] = this.G.relationships[id] ?? 4;
    return id;
  }

  addMemory(npcId, text) {
    if (!this.G || !npcId || !text) return;
    if (!this.G.memories[npcId]) this.G.memories[npcId] = [];
    this.G.memories[npcId].unshift({
      date: formatDate(this.G.calendar),
      text
    });
    this.G.memories[npcId] = this.G.memories[npcId].slice(0, 12);
  }

  addSocialPost(author, handle, text) {
    if (!this.G) return;
    this.G.npcWorld.socialFeed.unshift({
      id: `post_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      author,
      handle,
      time: formatTime(this.G.calendar.minutes),
      text
    });
    this.G.npcWorld.socialFeed = this.G.npcWorld.socialFeed.slice(0, 24);
  }

  getNPCsAtPlace(placeId) {
    if (!this.G) return [];
    const mood = getTimeMood(this.G.calendar.minutes);
    const route = this.G.story.route || "home";
    const list = [];
    for (const npc of Object.values(this.PEOPLE)) {
      if (npc.routeScope && npc.routeScope !== "all") {
        if (this.G.worldId === "home" && npc.routeScope !== "home") continue;
        if (this.G.worldId !== "home" && npc.routeScope !== route && npc.routeScope !== this.G.worldId) continue;
      }
      const loc = npc.routine?.[mood] || npc.routine?.day;
      if (loc === placeId || this.PLACES[placeId]?.npc === npc.id) {
        if (!list.some((x) => x.id === npc.id)) list.push(npc);
      }
    }
    return list;
  }

  travelTo(placeId) {
    if (!this.G || !this.PLACES[placeId]) return false;
    this.G.place = placeId;
    this.advanceTime(15);
    this.save();
    return true;
  }

  advanceTime(mins = 30) {
    if (!this.G) return;
    const cal = this.G.calendar;
    cal.minutes += mins;
    while (cal.minutes >= 1440) {
      cal.minutes -= 1440;
      cal.day += 1;
      cal.weekday = (cal.weekday + 1) % 7;
      const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][(cal.month - 1) % 12];
      if (cal.day > daysInMonth) {
        cal.day = 1;
        cal.month += 1;
        if (cal.month > 12) {
          cal.month = 1;
          cal.year += 1;
        }
      }
      this._onNewDay();
    }
  }

  _onNewDay() {
    if (!this.G) return;
    const { month, day } = this.G.calendar;
    // Winter break (Dec 20 - Jan 5) & Summer break (June 6+)
    const isWinterBreak = (month === 12 && day >= 20) || (month === 1 && day <= 5);
    const isSummerBreak = month >= 6 && (month > 6 || day >= 6);
    this.G.school.onBreak = isWinterBreak || isSummerBreak;
    this.G.school.breakLabel = isWinterBreak ? "Winter Break" : isSummerBreak ? "Summer Break" : "";

    // Natural daily recovery & small fatigue relief
    this.G.life.energy = Math.min(this.G.life.maxEnergy, this.G.life.energy + 35);
    this.G.life.fatigue = Math.max(0, this.G.life.fatigue - 6);

    // Trigger NPC-initiated invite occasionally
    if (this.G.story.stage >= 5 && this.G.npcWorld.pendingInvites.length < 3) {
      const pool = this.G.worldId === "westbridge"
        ? [
            { from: "jaden", title: "Blacktop 3v3 Run", place: "outdoor_court", text: "Jaden texted: 'Winners stay on the outdoor court at 4 PM. Pull up if you want real reps.'" },
            { from: "camila", title: "Study & Coffee Table", place: "cafeteria", text: "Camila sent a note: 'Going over Literature notes in the hall—join if you aren't locked in film.'" },
            { from: "noah", title: "Late Night Dorm Talk", place: "dorm", text: "Noah: 'Grabbing food before lights out. Let's catch up.'" }
          ]
        : this.G.worldId === "spain"
          ? [{ from: "lucia", title: "Plaza Walk & Spanish Practice", place: "campus_exterior", text: "Lucía messaged: 'Coffee in the plaza before evening shootaround?'" }]
          : [{ from: "bestfriend", title: "Evening Run with Darius", place: "court", text: "Darius texted: 'Lights are on at the court. Don't ghost your day-ones.'" }];
      const pick = pool[day % pool.length];
      if (!this.G.npcWorld.pendingInvites.some((i) => i.from === pick.from)) {
        this.G.npcWorld.pendingInvites.push({ id: `inv_${Date.now()}`, ...pick });
      }
    }
  }

  performLifeAction(actionKey) {
    if (!this.G) return { message: "No active game." };
    const s = this.G.stats;
    const life = this.G.life;
    let msg = "";

    switch (actionKey) {
      case "rest":
        life.energy = Math.min(life.maxEnergy, life.energy + 42);
        life.fatigue = Math.max(0, life.fatigue - 12);
        this.advanceTime(120);
        msg = "You rested properly and reset your legs (+42 Energy).";
        break;
      case "study":
      case "attend_class":
      case "extra_credit":
        if (this.G.school.onBreak && actionKey === "attend_class") {
          msg = `${this.G.school.breakLabel} is active—no formal classes today, though independent study is open.`;
          break;
        }
        life.energy = Math.max(5, life.energy - 14);
        this.G.school.attendance += 1;
        this.G.school.grades.math = Math.min(99, this.G.school.grades.math + 3);
        this.G.school.grades.english = Math.min(99, this.G.school.grades.english + 3);
        this.G.school.grades.science = Math.min(99, this.G.school.grades.science + 3);
        s.academics = computeAcademicsAvg(this.G);
        s.iq = Math.min(99, s.iq + 1);
        this.G.school.eligible = s.academics >= 55;
        this.advanceTime(90);
        msg = `Focused study session raised your academic average to ${s.academics}.`;
        break;
      case "practice":
      case "shooting_drills":
        life.energy = Math.max(5, life.energy - 18);
        life.fatigue = Math.min(100, life.fatigue + 6);
        s.shooting = Math.min(99, s.shooting + 2);
        s.ballHandling = Math.min(99, s.ballHandling + 1);
        this.G.career.coachTrust = Math.min(100, this.G.career.coachTrust + 3);
        this._updateCareerRole();
        this.advanceTime(90);
        msg = "Sharp gym reps: Shooting +2, Ball Handling +1, Coach Trust +3.";
        break;
      case "film_room":
        life.energy = Math.max(5, life.energy - 10);
        s.iq = Math.min(99, s.iq + 2);
        s.defense = Math.min(99, s.defense + 1);
        this.G.career.coachTrust = Math.min(100, this.G.career.coachTrust + 3);
        this.advanceTime(60);
        msg = "Film breakdown sharpened your reads: IQ +2, Defense +1, Coach Trust +3.";
        break;
      case "lift":
      case "conditioning":
        life.energy = Math.max(5, life.energy - 20);
        life.fatigue = Math.min(100, life.fatigue + 8);
        s.stamina = Math.min(99, s.stamina + 2);
        s.strength = Math.min(99, s.strength + 2);
        s.speed = Math.min(99, s.speed + 1);
        this.advanceTime(75);
        msg = "Performance Lab work added Stamina +2, Strength +2, Speed +1.";
        break;
      case "recovery":
        life.energy = Math.min(life.maxEnergy, life.energy + 22);
        life.fatigue = Math.max(0, life.fatigue - 18);
        this.advanceTime(60);
        msg = "Ice bath and mobility work cleared soreness (+22 Energy, -18 Fatigue).";
        break;
      case "meal":
      case "family_dinner":
        life.energy = Math.min(life.maxEnergy, life.energy + 25);
        life.cash = Math.max(0, life.cash - (actionKey === "meal" ? 8 : 0));
        this.advanceTime(45);
        msg = "Warm meal restored energy (+25 Energy).";
        break;
      case "coffee_shift":
        life.energy = Math.max(5, life.energy - 18);
        life.cash += 36;
        this.advanceTime(120);
        msg = `Part-time town shift earned ${life.currency}36.`;
        break;
      case "call_home":
        this.G.relationships.mum = Math.min(10, (this.G.relationships.mum || 6) + 1);
        this.G.relationships.bestfriend = Math.min(10, (this.G.relationships.bestfriend || 5) + 1);
        this.addMemory("mum", "Called home to share how the week went.");
        this.addMemory("bestfriend", "Caught up on the phone between practices.");
        this.advanceTime(30);
        msg = "Called home—Mum and Darius appreciated hearing your voice.";
        break;
      default:
        life.energy = Math.max(5, life.energy - 8);
        life.rep += 1;
        this.advanceTime(45);
        msg = "Spent meaningful time around campus and kept your presence visible.";
    }
    this.save();
    return { message: msg };
  }

  _updateCareerRole() {
    if (!this.G) return;
    const trust = this.G.career.coachTrust;
    const ovr = computeOverall(this.G);
    if (trust >= 78 && ovr >= 66) {
      this.G.career.role = "Core Starter";
      this.G.career.depthSlot = "1st Unit";
      this.G.career.avgMinutes = 29;
    } else if (trust >= 62 && ovr >= 60) {
      this.G.career.role = "Sixth Man / Closer";
      this.G.career.depthSlot = "Closing Rotation";
      this.G.career.avgMinutes = 22;
    } else if (trust >= 45) {
      this.G.career.role = "Rotation Wing/Guard";
      this.G.career.depthSlot = "2nd Unit";
      this.G.career.avgMinutes = 16;
    } else {
      this.G.career.role = "Reserve Prospect";
      this.G.career.depthSlot = "Deep Bench";
      this.G.career.avgMinutes = 8;
    }
  }

  talkToNPC(npcId, intent = "chat") {
    if (!this.G) return null;
    const npc = this.PEOPLE[npcId];
    if (!npc) return null;
    const rel = this.G.relationships[npcId] ?? 5;
    let reply = "";
    let delta = 0;

    if (intent === "romance") {
      if (!npc.romanceEligible || this.G.romance.romanceDeclined[npcId]) {
        reply = `${npc.name} smiles gently and keeps things firmly in friendship territory.`;
      } else if (rel < 6) {
        this.G.romance.romanceDeclined[npcId] = true;
        reply = `${npc.name}: "I appreciate your honesty, ${this.G.player.name}, really—but let's stay friends and focus on getting through the year."`;
        this.addMemory(npcId, "Clear boundary set—staying friends.");
      } else {
        this.G.romance.partnerId = npcId;
        delta = 1;
        reply = `${npc.name}: "I'm glad you said something. Let's take it slow and keep each other grounded."`;
        this.addMemory(npcId, "Started dating with mutual respect.");
      }
    } else if (intent === "decline_romance") {
      this.G.romance.romanceDeclined[npcId] = true;
      reply = "You keep the boundary warm and clear—strictly friends.";
    } else if (intent === "train_together") {
      delta = 1;
      this.G.stats.teamplay = Math.min(99, this.G.stats.teamplay + 1);
      this.G.life.energy = Math.max(5, this.G.life.energy - 10);
      reply = `${npc.name} joins you for sharp half-court reads and extra shooting reps.`;
      this.addMemory(npcId, "Shared extra gym work after hours.");
    } else {
      delta = 1;
      reply = `${npc.name}: "${rel >= 7 ? "You've earned real respect around here—keep leaning on the habits that got you here." : "Keep stacking good days. People notice consistency faster than noise."}"`;
      this.addMemory(npcId, "Talked things over between schedule blocks.");
    }

    if (delta) {
      this.G.relationships[npcId] = Math.max(0, Math.min(10, rel + delta));
    }
    this.advanceTime(25);
    this.save();
    return { npc, reply, bond: this.G.relationships[npcId] };
  }

  // ===== DUAL BASKETBALL ENGINE =====
  // Pickup: First to 11, win by 2 (10-10 continues!), NO quarters, NO match clock, NO halftime
  // Competitive: 4 quarters × 10 minutes (600s), quarter breaks & halftime break
  startBasketballMatch(mode = "competitive", context = {}) {
    if (!this.G) return null;
    const isPickup = mode === "pickup";
    if (!isPickup && !this.G.school.eligible && !context.ignoreEligibility) {
      return { blocked: true, reason: `Academic average (${computeAcademicsAvg(this.G)}) is below the 55 eligibility line. Study in Classrooms or Dorms first.` };
    }

    const oppName = context.oppName || (isPickup ? "Blacktop Challengers" : this.G.story.route === "spain" ? "Catalunya Youth Club" : "Northfield Prep");
    const match = {
      id: `match_${Date.now()}`,
      mode: isPickup ? "pickup" : "competitive",
      title: context.title || (isPickup ? "3v3 Pickup Run (To 11 · Win by 2)" : "Official 4x10 Prep Matchup"),
      oppName,
      targetScore: isPickup ? 11 : null,
      winByTwo: isPickup,
      quarter: isPickup ? null : 1,
      totalQuarters: isPickup ? null : 4,
      clockSeconds: isPickup ? null : 600,
      quarterBreak: false,
      halftimeBreak: false,
      possession: "player",
      score: 0,
      opp: 0,
      finished: false,
      winner: null,
      playByPlay: [
        isPickup
          ? `Check ball. First to 11, win by 2—no clock, pure possessions.`
          : `Tip-off! Four 10-minute quarters against ${oppName}.`
      ],
      box: { pts: 0, reb: 0, ast: 0, stl: 0, blk: 0, tov: 0, fgm: 0, fga: 0, tpm: 0, tpa: 0 },
      stageAdvanceOnFinish: context.stageAdvanceOnFinish ?? null,
      lastPlayOutcome: null
    };
    this.G.match = match;
    return match;
  }

  playBasketballTurn(decision = "drive") {
    if (!this.G || !this.G.match || this.G.match.finished) return null;
    const m = this.G.match;
    if (m.quarterBreak || m.halftimeBreak) {
      m.quarterBreak = false;
      m.halftimeBreak = false;
      m.playByPlay.unshift(`Quarter ${m.quarter} underway.`);
      return { match: m, outcome: { scored: false, possession: m.possession } };
    }

    const s = this.G.stats;
    const ovr = computeOverall(this.G);
    const isOffense = m.possession === "player";
    let scored = false;
    let pts = 0;
    let line = "";

    if (isOffense) {
      m.box.fga += 1;
      if (decision === "three") {
        m.box.tpa += 1;
        const chance = 0.28 + (s.shooting - 50) * 0.0065;
        if (Math.random() < chance) {
          scored = true;
          pts = m.mode === "pickup" ? 2 : 3;
          m.box.fgm += 1;
          m.box.tpm += 1;
          m.box.pts += pts;
          line = `You step into rhythm from deep—nothing but net (+${pts}).`;
        } else {
          line = "Deep jumper catches back iron; opponents corral the board.";
        }
      } else if (decision === "pass" || decision === "screen") {
        const assistChance = 0.45 + (s.passing + s.iq - 100) * 0.006;
        if (Math.random() < assistChance) {
          scored = true;
          pts = m.mode === "pickup" ? 1 : 2;
          m.box.ast += 1;
          line = "Sharp read off the screen finds the cutter for an easy finish (+ teammate bucket).";
        } else {
          m.box.tov += Math.random() < 0.2 ? 1 : 0;
          line = "Help defense clogs the passing lane and forces a reset.";
        }
      } else if (decision === "midrange") {
        const chance = 0.4 + (s.shooting + s.iq - 100) * 0.0055;
        if (Math.random() < chance) {
          scored = true;
          pts = m.mode === "pickup" ? 1 : 2;
          m.box.fgm += 1;
          m.box.pts += pts;
          line = `Clean pull-up at the elbow drops over the contest (+${pts}).`;
        } else {
          line = "Midrange pull-up rims out.";
        }
      } else {
        // drive / protect
        const chance = 0.44 + (s.finishing + s.speed - 100) * 0.006;
        if (Math.random() < chance) {
          scored = true;
          pts = m.mode === "pickup" ? 1 : 2;
          m.box.fgm += 1;
          m.box.pts += pts;
          line = `Explosive first step beats the closeout at the rim (+${pts}).`;
        } else {
          line = "Rim protector alters your finish in traffic.";
        }
      }
      if (scored) m.score += pts;
      m.possession = "opp";
    } else {
      // Defensive possession
      const stopBonus = decision === "steal" ? 0.04 : decision === "contest" ? 0.08 : 0.06;
      const stopChance = 0.46 + (s.defense + s.iq - 100) * 0.0055 + stopBonus;
      if (Math.random() < stopChance) {
        scored = false;
        if (decision === "steal" && Math.random() < 0.35) {
          m.box.stl += 1;
          line = "Active hands! You jump the entry pass for a clean steal.";
        } else {
          m.box.reb += 1;
          line = "Disciplined closeout forces a tough miss—you secure the defensive rebound.";
        }
      } else {
        scored = true;
        const oppPts = m.mode === "pickup" ? (Math.random() < 0.25 ? 2 : 1) : (Math.random() < 0.3 ? 3 : 2);
        m.opp += oppPts;
        line = `${m.oppName} converts on the wing (+${oppPts}).`;
      }
      m.possession = "player";
    }

    m.playByPlay.unshift(line);
    m.playByPlay = m.playByPlay.slice(0, 12);

    // Check rules per mode!
    if (m.mode === "pickup") {
      // First to 11, win by 2! 10-10 continues!
      const maxS = Math.max(m.score, m.opp);
      const diff = Math.abs(m.score - m.opp);
      if (maxS >= 11 && diff >= 2) {
        this._finishMatch();
      } else if (m.score >= 10 && m.opp >= 10 && diff < 2) {
        m.playByPlay.unshift(`Deuce ${m.score}–${m.opp}! Must win by two.`);
      }
    } else {
      // Competitive 4x10-min clock
      const elapsed = 45 + Math.floor(Math.random() * 25);
      m.clockSeconds = Math.max(0, m.clockSeconds - elapsed);
      if (m.clockSeconds === 0) {
        if (m.quarter < 4) {
          m.quarter += 1;
          m.clockSeconds = 600;
          if (m.quarter === 3) {
            m.halftimeBreak = true;
            m.playByPlay.unshift(`HALFTIME · Score ${m.score}–${m.opp}. Coach reviews adjustments.`);
          } else {
            m.quarterBreak = true;
            m.playByPlay.unshift(`End of Q${m.quarter - 1} · Score ${m.score}–${m.opp}.`);
          }
        } else if (m.score === m.opp) {
          // Overtime
          m.clockSeconds = 180;
          m.playByPlay.unshift(`OVERTIME! Tied ${m.score}–${m.opp}.`);
        } else {
          this._finishMatch();
        }
      }
    }

    m.lastPlayOutcome = { scored, pts, possession: isOffense ? "player" : "opp", decision, ovr };
    return { match: m, outcome: m.lastPlayOutcome };
  }

  _finishMatch() {
    const m = this.G.match;
    m.finished = true;
    m.winner = m.score >= m.opp ? "player" : "opp";
    const won = m.winner === "player";

    if (m.mode === "pickup") {
      this.G.career.pickupGames += 1;
      if (won) this.G.career.pickupWins += 1;
      this.G.life.rep += won ? 4 : 1;
    } else {
      this.G.career.games += 1;
      if (won) this.G.career.wins += 1;
      else this.G.career.losses += 1;
      this.G.career.coachTrust = Math.max(0, Math.min(100, this.G.career.coachTrust + (won ? 5 : 1) + (m.box.ast >= 3 ? 2 : 0)));
      this.G.life.fame += won ? 5 : 2;
      this.G.life.rep += won ? 6 : 2;
      const tot = this.G.career.seasonTotals;
      tot.pts += m.box.pts;
      tot.reb += m.box.reb;
      tot.ast += m.box.ast;
      tot.stl += m.box.stl;
      tot.blk += m.box.blk;
      tot.tov += m.box.tov;
      const g = Math.max(1, this.G.career.games);
      this.G.career.ppg = Number((tot.pts / g).toFixed(1));
      this.G.career.rpg = Number((tot.reb / g).toFixed(1));
      this.G.career.apg = Number((tot.ast / g).toFixed(1));
    }

    this._updateCareerRole();
    this.G.life.energy = Math.max(5, this.G.life.energy - 18);
    this.G.life.fatigue = Math.min(100, this.G.life.fatigue + 10);
    this.advanceTime(m.mode === "pickup" ? 45 : 90);
    this.addSocialPost(
      "Leo Bennett",
      "@leoshots",
      `${this.G.player.name} posted ${m.box.pts} PTS, ${m.box.reb} REB, ${m.box.ast} AST as ${won ? "team took the win" : "squad battled"} (${m.score}–${m.opp}).`
    );

    if (m.stageAdvanceOnFinish !== null && m.stageAdvanceOnFinish !== undefined) {
      this.G.story.stage = Math.max(this.G.story.stage, m.stageAdvanceOnFinish);
    }
    this.save();
  }

  // ===== STORY ENGINE =====
  getCurrentStoryScene() {
    if (!this.G) return null;
    const st = Math.min(this.G.story.stage || 0, ARC1_SCENES.length - 1);
    return ARC1_SCENES[st] || ARC1_SCENES[0];
  }

  applyStoryChoice(scene, choiceIdx) {
    if (!this.G || !scene) return null;
    const choice = scene.choices?.[choiceIdx];
    if (!choice) return null;

    if (!this.G.story.seen.includes(scene.id)) this.G.story.seen.push(scene.id);
    this.G.story.decisions[scene.id] = choice.label;
    this.G.flags.arcChoices[scene.stage] = choice.tone || choice.route || choice.label;

    if (choice.effects) {
      for (const [k, v] of Object.entries(choice.effects)) {
        if (k.startsWith("rel_")) {
          const npcId = k.slice(4);
          this.G.relationships[npcId] = Math.max(0, Math.min(10, (this.G.relationships[npcId] ?? 5) + v));
        } else if (k === "fame") this.G.life.fame += v;
        else if (k === "rep") this.G.life.rep += v;
        else if (k === "legacy") this.G.life.legacy += v;
        else if (k === "energy") this.G.life.energy = Math.max(5, Math.min(this.G.life.maxEnergy, this.G.life.energy + v));
        else if (k === "coachTrust") this.G.career.coachTrust = Math.max(0, Math.min(100, this.G.career.coachTrust + v));
        else if (this.G.stats[k] !== undefined) this.G.stats[k] = Math.min(99, this.G.stats[k] + v);
      }
      if (choice.effects.academics) {
        this.G.school.grades.math = Math.min(99, this.G.school.grades.math + choice.effects.academics);
        this.G.school.grades.english = Math.min(99, this.G.school.grades.english + choice.effects.academics);
        this.G.school.grades.science = Math.min(99, this.G.school.grades.science + choice.effects.academics);
      }
    }

    if (choice.flag) {
      Object.assign(this.G.flags, choice.flag);
    }

    if (choice.route) {
      this.G.story.route = choice.route;
      this.G.worldId = choice.worldId || choice.route;
      this.G.flags.usPrepWorld = choice.route === "westbridge";
      this.G.flags.spainWorld = choice.route === "spain";
      this.G.flags.homeRouteWorld = choice.route === "home_route";
      this.applyArcWorld();
    }

    // Calendar beats along Arc 1 progression
    if (scene.stage === 4) {
      this.G.calendar.month = 9;
      this.G.calendar.day = 5;
      this.G.calendar.minutes = 540;
    } else if (scene.stage === 13) {
      this.G.calendar.month = 12;
      this.G.calendar.day = 20;
      this.G.school.onBreak = true;
      this.G.school.breakLabel = "Winter Break";
    } else if (scene.stage === 14) {
      this.G.calendar.month = 1;
      this.G.calendar.day = 6;
      this.G.calendar.year = 2027;
      this.G.school.onBreak = false;
      this.G.school.breakLabel = "";
    } else if (scene.stage === 17) {
      this.G.calendar.month = 5;
      this.G.calendar.day = 18;
      this.G.calendar.year = 2027;
    } else if (scene.stage === 19) {
      this.G.calendar.month = 6;
      this.G.calendar.day = 5;
      this.G.calendar.year = 2027;
    }

    if (choice.advanceTo !== undefined) {
      this.G.story.stage = choice.advanceTo;
    }

    if (choice.nextAction === "finish_arc1") {
      this.G.story.arc1Completed = true;
      this.G.story.report = this.buildArc1CompletionReport();
    }

    this._updateCareerRole();
    this.save();
    return choice;
  }

  buildArc1CompletionReport() {
    if (!this.G) return null;
    const ovr = computeOverall(this.G);
    const acad = computeAcademicsAvg(this.G);
    const routeLabel = this.G.story.route === "spain"
      ? "Valencia Bastion Basket Academy (Spain)"
      : this.G.story.route === "home_route"
        ? `${this.G.player.hometown} Home Foundation Club`
        : "Westbridge Preparatory Academy (USA)";
    const standing = ovr >= 68 && acad >= 65
      ? "Blue-Chip Sophomore Rising Star"
      : acad < 55
        ? "Talented Prospect Under Academic Watch"
        : "Established International Sophomore";

    return {
      playerName: this.G.player.name,
      ageEnd: 17,
      route: routeLabel,
      standing,
      overall: ovr,
      academics: acad,
      record: `${this.G.career.wins}W – ${this.G.career.losses}L`,
      pickupRecord: `${this.G.career.pickupWins}W – ${Math.max(0, this.G.career.pickupGames - this.G.career.pickupWins)}L`,
      ppg: this.G.career.ppg,
      apg: this.G.career.apg,
      rpg: this.G.career.rpg,
      coachTrust: this.G.career.coachTrust,
      role: this.G.career.role,
      fame: this.G.life.fame,
      legacy: this.G.life.legacy,
      keyDecisions: deepClone(this.G.story.decisions),
      nextArcReady: "Arc 2 · Junior Year & Next Contract (Preserved for Future Chapter)"
    };
  }
}
