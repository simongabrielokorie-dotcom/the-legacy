import { ThreeSceneEngine } from "./engine/three-engine.js";
import { CameraDirector } from "./engine/camera-director.js";
import { createCharacterRig, setCharacterState, updateCharacterAnimation } from "./engine/characters-3d.js";
import { buildEnvironment } from "./engine/environments-3d.js";
import { Basketball3DChoreographer } from "./engine/basketball-3d.js";
import {
  ARCHETYPES,
  GameStateManager,
  computeAcademicsAvg,
  computeOverall,
  formatDate,
  formatTime,
  getTimeMood
} from "./sim/game-state.js";
import { CinematicUI } from "./ui/cinematic-ui.js";

const SHOT_CYCLE = ["establishing", "wide", "two_shot", "ots_a", "ots_b", "closeup", "low_hero"];

class LegacyApp {
  constructor() {
    this.manager = new GameStateManager();
    this.stageEl = document.getElementById("three-stage");
    this.fadeEl = document.getElementById("cinema-fade");
    this.engine = new ThreeSceneEngine(this.stageEl);
    this.director = new CameraDirector(this.engine.camera);
    this.ballChoreo = new Basketball3DChoreographer(this.engine, this.director);
    this.ui = new CinematicUI(this.manager, {
      travelToScene: (placeId, customNote) => this.travelToScene(placeId, customNote),
      loadSlot: (slotId) => this.loadAndEnter(slotId),
      showMenu: () => this.showMenu()
    });

    this.activeEnv = null;
    this.sceneActors = [];
    this.currentBeatIdx = 0;
    this.dockMode = "story"; // "story" | "explore" | "match"
    this.shotCycleIdx = 0;
    this.prototypeTourActive = false;

    this._bindEvents();
    this._startLoop();
    this.showMenu();
  }

  _startLoop() {
    this.engine.onTick((dt, elapsed) => {
      this.director.update(dt, elapsed);
      for (const actor of this.sceneActors) {
        updateCharacterAnimation(actor.rig, dt, elapsed);
      }
      if (this.activeEnv?.ambient) {
        for (const amb of this.activeEnv.ambient) {
          if (amb.walkRadius > 0) {
            const offset = Math.sin(elapsed * amb.walkSpeed + amb.phase) * amb.walkRadius;
            if (amb.walkAxis === "x") amb.rig.root.position.x = amb.baseX + offset;
            else amb.rig.root.position.z = amb.baseZ + offset;
            amb.rig.root.rotation.y = Math.cos(elapsed * amb.walkSpeed + amb.phase) >= 0 ? (amb.walkAxis === "x" ? Math.PI / 2 : 0) : (amb.walkAxis === "x" ? -Math.PI / 2 : Math.PI);
          }
          updateCharacterAnimation(amb.rig, dt, elapsed);
        }
      }
      this.ballChoreo.update(dt, elapsed);
    });
    this.engine.start();
  }

  async _transitionFade(fn) {
    if (this.fadeEl) this.fadeEl.classList.add("active");
    await new Promise((r) => setTimeout(r, 240));
    fn();
    await new Promise((r) => setTimeout(r, 90));
    if (this.fadeEl) this.fadeEl.classList.remove("active");
  }

  _load3DEnvironment(envKey, moodOverride, castSpecs = [], opts = {}) {
    this.ballChoreo.clear();
    this.engine.clearGroups();
    this.sceneActors = [];

    const route = this.manager.G?.story?.route || "westbridge";
    const built = buildEnvironment(envKey, this.engine.textures, { route, mood: moodOverride });
    this.activeEnv = built;
    this.engine.worldGroup.add(built.group);
    this.engine.setMood(moodOverride || built.mood);
    this.director.configureSceneBounds(built.bounds);

    const anchorMap = built.anchors || {};
    let actorA = null;
    let actorB = null;
    for (const spec of castSpecs) {
      const npcMeta = this.manager.PEOPLE[spec.id];
      const rigId = spec.id === "protagonist" ? "protagonist" : (npcMeta?.rigId || spec.id);
      const rig = createCharacterRig(rigId, spec.look || {});
      const pt = anchorMap[spec.role || "a"] || anchorMap.a || { x: 0, y: 0, z: 1, rotY: 0 };
      rig.root.position.set(pt.x, pt.y || 0, pt.z);
      rig.root.rotation.y = pt.rotY ?? 0;
      setCharacterState(rig, spec.state || "idle");
      this.engine.castGroup.add(rig.root);
      this.sceneActors.push({ id: spec.id, role: spec.role || "a", rig });
      if ((spec.role || "a") === "a") actorA = rig.root;
      if (spec.role === "b") actorB = rig.root;
    }

    this.director.setActors(actorA, actorB);
    this.director.cutTo(opts.shot || "establishing", { immediate: !!opts.immediate });
  }

  showMenu() {
    document.getElementById("menu-screen").hidden = false;
    document.getElementById("creator-screen").hidden = true;
    document.getElementById("game-screen").hidden = true;

    const slots = Object.values(this.manager.slots);
    const continueBtn = document.getElementById("menu-continue");
    const note = document.getElementById("menu-save-summary");
    if (this.manager.activeId && this.manager.slots[this.manager.activeId]) {
      const active = this.manager.slots[this.manager.activeId];
      if (continueBtn) continueBtn.disabled = false;
      if (note) note.textContent = `Active Career: ${active.name} · Stage ${(active.data?.story?.stage ?? 0) + 1}/20`;
    } else if (slots.length) {
      if (continueBtn) continueBtn.disabled = false;
      if (note) note.textContent = `${slots.length} saved career(s) ready in Save Files.`;
    } else {
      if (continueBtn) continueBtn.disabled = true;
      if (note) note.textContent = "No saved career yet · Create your prospect to begin.";
    }

    // Live 3D Westbridge Campus exterior backdrop on menu!
    this._load3DEnvironment("campus_exterior", "afternoon", [
      { id: "protagonist", role: "a", state: "talk" },
      { id: "camila", role: "b", state: "laugh" }
    ], { shot: "establishing", immediate: true });
  }

  showCreator() {
    document.getElementById("menu-screen").hidden = true;
    document.getElementById("creator-screen").hidden = false;
    document.getElementById("game-screen").hidden = true;
  }

  loadAndEnter(slotId) {
    const loaded = this.manager.load(slotId);
    if (!loaded) return;
    this.enterGame();
  }

  enterGame() {
    document.getElementById("menu-screen").hidden = true;
    document.getElementById("creator-screen").hidden = true;
    document.getElementById("game-screen").hidden = false;
    this.ui.audio.startAmbient();
    this.renderCurrentStoryScene(true);
    this.refreshHUD();
  }

  renderCurrentStoryScene(immediate = false) {
    const G = this.manager.G;
    if (!G) return;
    const scene = this.manager.getCurrentStoryScene();
    this.currentBeatIdx = 0;
    this.dockMode = "story";
    const route = G.story.route || "westbridge";
    const cast = scene.castByRoute ? (scene.castByRoute[route] || scene.castByRoute.westbridge) : scene.cast;

    this._load3DEnvironment(scene.envKey, scene.mood, cast, {
      shot: scene.beats?.[0]?.shot || scene.cameraShot || "establishing",
      immediate
    });

    if (scene.envKey === "gym" || scene.envKey === "home_arena" || scene.envKey === "outdoor_court") {
      if (scene.stage === 0 && this.activeEnv?.courtInfo) {
        // Show pre-tip-off players ready on court
        this.ballChoreo.setupCourtSquad(this.activeEnv.courtInfo, { teamSize: 5, immediate: true });
      }
    }
    this._syncDockPanels();
    this.renderStoryBeat();
  }

  renderStoryBeat() {
    const G = this.manager.G;
    const scene = this.manager.getCurrentStoryScene();
    if (!G || !scene) return;
    const beats = scene.beats || [];
    const beat = beats[Math.min(this.currentBeatIdx, beats.length - 1)] || { speaker: "NARRATOR", text: "" };

    document.getElementById("scene-kicker").textContent = scene.kicker;
    document.getElementById("scene-heading").textContent = scene.title;
    const speaker = typeof beat.speaker === "function" ? beat.speaker(G) : beat.speaker;
    const text = typeof beat.text === "function" ? beat.text(G) : beat.text;
    document.getElementById("beat-speaker").textContent = speaker;
    document.getElementById("beat-progress").textContent = `${this.currentBeatIdx + 1} / ${beats.length}`;
    document.getElementById("beat-text").textContent = text;

    // Trigger beat actor animation & camera cut
    if (beat.actor && beat.anim) {
      const found = this.sceneActors.find((a) => a.role === beat.actor);
      if (found) setCharacterState(found.rig, beat.anim);
    }
    if (beat.shot && !G.settings?.reducedMotion) {
      this.director.cutTo(beat.shot, { focusActor: beat.actor === "b" ? "b" : "a" });
    }

    const choicesEl = document.getElementById("story-choices");
    choicesEl.innerHTML = "";
    if (this.currentBeatIdx < beats.length - 1) {
      const btn = document.createElement("button");
      btn.className = "choice-btn primary";
      btn.textContent = "Continue →";
      btn.addEventListener("click", () => {
        this.ui.audio.playClick();
        this.currentBeatIdx += 1;
        this.renderStoryBeat();
      });
      choicesEl.appendChild(btn);
    } else {
      (scene.choices || []).forEach((ch, idx) => {
        const btn = document.createElement("button");
        btn.className = idx === 0 ? "choice-btn primary" : "choice-btn";
        btn.textContent = ch.label;
        btn.addEventListener("click", () => this._handleStoryChoice(scene, idx));
        choicesEl.appendChild(btn);
      });
    }
  }

  _handleStoryChoice(scene, idx) {
    this.ui.audio.playClick(620);
    const choice = this.manager.applyStoryChoice(scene, idx);
    if (!choice) return;

    if (choice.nextAction === "launch_final") {
      this.startMatchMode("competitive", {
        title: "National Youth Tournament Final (4×10)",
        oppName: "Capital Select U17",
        stageAdvanceOnFinish: 1
      });
      return;
    }
    if (choice.nextAction === "launch_eval") {
      this.startMatchMode("competitive", {
        title: "Westbridge Open Gym Evaluation",
        oppName: "Varsity First Unit",
        ignoreEligibility: true,
        stageAdvanceOnFinish: 8
      });
      return;
    }
    if (choice.nextAction === "launch_pickup") {
      this.startMatchMode("pickup", {
        title: "Blacktop Settlement · First to 11 (Win by 2)",
        oppName: "Jaden & Malik's Trio",
        stageAdvanceOnFinish: 11
      });
      return;
    }
    if (choice.nextAction === "launch_showcase") {
      this.startMatchMode("competitive", {
        title: "Regional Scout Showcase (4×10)",
        oppName: "St. Jude Prep",
        stageAdvanceOnFinish: 16
      });
      return;
    }
    if (choice.nextAction === "finish_arc1") {
      this.refreshHUD();
      this.ui.openArc1Report(this.manager.G.story.report);
      return;
    }

    this._transitionFade(() => {
      this.renderCurrentStoryScene(true);
      this.refreshHUD();
    });
  }

  travelToScene(placeId, note = null) {
    if (!this.manager.travelTo(placeId)) return;
    const place = this.manager.PLACES[placeId];
    const mood = place.mood === "indoor_gym" || place.mood === "indoor_warm" ? place.mood : getTimeMood(this.manager.G.calendar.minutes);
    const npcs = this.manager.getNPCsAtPlace(placeId);
    const cast = [{ id: "protagonist", role: "a", state: "idle" }];
    if (npcs[0]) cast.push({ id: npcs[0].id, role: "b", state: "talk" });
    if (npcs[1]) cast.push({ id: npcs[1].id, role: "c", state: "idle" });

    this.dockMode = "explore";
    this._transitionFade(() => {
      this._load3DEnvironment(place.envKey, mood, cast, { shot: "establishing", immediate: true });
      setTimeout(() => {
        if (this.dockMode === "explore") this.director.cutTo(npcs[0] ? "two_shot" : "wide");
      }, 650);
      this._syncDockPanels();
      this.renderExploreDock(note || `Arrived at ${place.name}.`);
      this.refreshHUD();
    });
  }

  renderExploreDock(feedback = null) {
    const G = this.manager.G;
    if (!G) return;
    const place = this.manager.PLACES[G.place];
    document.getElementById("scene-kicker").textContent = place?.category || "CAMPUS";
    document.getElementById("scene-heading").textContent = place?.name || "Campus";

    const peopleRow = document.getElementById("scene-people-row");
    const npcs = this.manager.getNPCsAtPlace(G.place);
    peopleRow.innerHTML = "";
    if (!npcs.length) {
      peopleRow.innerHTML = `<span style="font-size:12px;color:var(--muted)">Quiet right now.</span>`;
    } else {
      npcs.forEach((npc) => {
        const btn = document.createElement("button");
        btn.className = "choice-btn";
        btn.textContent = `Talk: ${npc.name}`;
        btn.addEventListener("click", () => {
          const res = this.manager.talkToNPC(npc.id, "chat");
          const actorB = this.sceneActors.find((a) => a.id === npc.id);
          if (actorB) setCharacterState(actorB.rig, "laugh");
          this.director.cutTo("ots_a");
          if (res) {
            document.getElementById("result-feed").textContent = `${res.reply} (Bond ${res.bond}/10)`;
            if (npc.romanceEligible && !G.romance.romanceDeclined[npc.id] && res.bond >= 6 && G.romance.partnerId !== npc.id) {
              const askBtn = document.createElement("button");
              askBtn.className = "choice-btn primary";
              askBtn.textContent = `Spend deeper time with ${npc.name}`;
              askBtn.addEventListener("click", () => {
                const r2 = this.manager.talkToNPC(npc.id, "romance");
                document.getElementById("result-feed").textContent = r2.reply;
                this.refreshHUD();
              });
              peopleRow.appendChild(askBtn);
            }
          }
          this.refreshHUD();
        });
        peopleRow.appendChild(btn);
      });
    }

    const actionsRow = document.getElementById("scene-actions-row");
    actionsRow.innerHTML = "";
    const labels = {
      rest: "Rest & Recover",
      study: "Study Session",
      attend_class: "Attend Class",
      extra_credit: "Extra Credit",
      practice: "Team Practice",
      film_room: "Film Room",
      shootaround: "Open Gym Shots",
      competitive_game: "Play Official Game (4×10)",
      pickup: "Run Pickup (First to 11)",
      shooting_drills: "Blacktop Shooting",
      lift: "Weight Room Lift",
      conditioning: "Sprint Conditioning",
      recovery: "Mobility & Ice Bath",
      meal: "Eat Meal (-$8)",
      coffee_shift: "Part-Time Shift",
      call_home: "Call Mum & Home"
    };
    (place?.actions || []).forEach((act) => {
      const btn = document.createElement("button");
      btn.className = act === "pickup" || act === "competitive_game" ? "choice-btn primary" : "choice-btn";
      btn.textContent = labels[act] || act.replace(/_/g, " ");
      btn.addEventListener("click", () => {
        this.ui.audio.playClick();
        if (act === "pickup") {
          this.startMatchMode("pickup");
          return;
        }
        if (act === "competitive_game") {
          this.startMatchMode("competitive");
          return;
        }
        const res = this.manager.performLifeAction(act);
        document.getElementById("result-feed").textContent = res.message;
        const pActor = this.sceneActors.find((a) => a.id === "protagonist");
        if (pActor) {
          setCharacterState(pActor.rig, act === "practice" || act === "lift" ? "train" : act === "study" ? "sit" : "talk");
        }
        this.director.cutTo("medium");
        this.refreshHUD();
      });
      actionsRow.appendChild(btn);
    });

    const placesRow = document.getElementById("scene-places-row");
    placesRow.innerHTML = "";
    Object.values(this.manager.PLACES).slice(0, 6).forEach((p) => {
      const btn = document.createElement("button");
      btn.className = "ghost-btn compact";
      btn.textContent = p.name;
      btn.disabled = p.id === G.place;
      btn.addEventListener("click", () => this.travelToScene(p.id));
      placesRow.appendChild(btn);
    });

    if (feedback) document.getElementById("result-feed").textContent = feedback;
  }

  startMatchMode(mode = "competitive", context = {}) {
    const match = this.manager.startBasketballMatch(mode, context);
    if (!match) return;
    if (match.blocked) {
      this.ui.toast(match.reason);
      return;
    }

    const courtEnv = mode === "pickup" ? "outdoor_court" : (this.manager.G.worldId === "home" ? "home_arena" : "gym");
    this.dockMode = "match";
    this._transitionFade(() => {
      this._load3DEnvironment(courtEnv, mode === "pickup" ? "afternoon" : "indoor_gym", [], { immediate: true });
      if (this.activeEnv?.courtInfo) {
        this.ballChoreo.setupCourtSquad(this.activeEnv.courtInfo, {
          teamSize: mode === "pickup" ? 3 : 5,
          immediate: true
        });
      }
      this._syncDockPanels();
      this.renderMatchDock();
      this.refreshHUD();
    });
  }

  renderMatchDock() {
    const m = this.manager.G?.match;
    if (!m) return;
    document.getElementById("scene-kicker").textContent = m.mode === "pickup" ? "3v3 BLACKTOP PICKUP" : "COMPETITIVE 4×10";
    document.getElementById("scene-heading").textContent = m.title;
    document.getElementById("match-score-you").textContent = String(m.score);
    document.getElementById("match-score-opp").textContent = String(m.opp);
    document.getElementById("match-title").textContent = m.oppName;

    if (m.mode === "pickup") {
      document.getElementById("match-clock-info").textContent = m.score >= 10 && m.opp >= 10 ? "DEUCE · WIN BY 2" : "FIRST TO 11 · WIN BY 2";
    } else {
      const mm = String(Math.floor(m.clockSeconds / 60)).padStart(2, "0");
      const ss = String(m.clockSeconds % 60).padStart(2, "0");
      document.getElementById("match-clock-info").textContent = m.halftimeBreak
        ? "HALFTIME BREAK"
        : m.quarterBreak
          ? `END OF Q${m.quarter - 1}`
          : `Q${m.quarter} · ${mm}:${ss}`;
    }

    document.getElementById("match-play-line").textContent = m.playByPlay[0] || "";
    const decEl = document.getElementById("match-decisions");
    decEl.innerHTML = "";

    if (m.finished) {
      const finishBtn = document.createElement("button");
      finishBtn.className = "choice-btn primary";
      finishBtn.textContent = `Final ${m.score}–${m.opp} · Box: ${m.box.pts}P/${m.box.reb}R/${m.box.ast}A · Continue →`;
      finishBtn.addEventListener("click", () => {
        const hadStoryAdvance = m.stageAdvanceOnFinish !== null && m.stageAdvanceOnFinish !== undefined;
        this.manager.G.match = null;
        this.manager.save();
        if (hadStoryAdvance) {
          this._transitionFade(() => {
            this.renderCurrentStoryScene(true);
            this.refreshHUD();
          });
        } else {
          this.travelToScene(this.manager.G.place, "Game finished and stats logged to your career.");
        }
      });
      decEl.appendChild(finishBtn);
      return;
    }

    if (m.quarterBreak || m.halftimeBreak) {
      const nextQBtn = document.createElement("button");
      nextQBtn.className = "choice-btn primary";
      nextQBtn.textContent = m.halftimeBreak ? "Begin 2nd Half →" : `Start Q${m.quarter} →`;
      nextQBtn.addEventListener("click", () => {
        this.manager.playBasketballTurn("continue");
        this.renderMatchDock();
      });
      decEl.appendChild(nextQBtn);
      return;
    }

    const opts = m.possession === "player"
      ? [
          { id: "drive", label: "Attack the Rim" },
          { id: "three", label: "Pull Three" },
          { id: "midrange", label: "Midrange Pull-Up" },
          { id: "pass", label: "Hit Open Cutter" }
        ]
      : [
          { id: "contain", label: "Contain Drive" },
          { id: "contest", label: "Contest Shot" },
          { id: "steal", label: "Jump Passing Lane" },
          { id: "switch", label: "Switch & Box Out" }
        ];

    opts.forEach((o, i) => {
      const btn = document.createElement("button");
      btn.className = i === 0 ? "choice-btn primary" : "choice-btn";
      btn.textContent = o.label;
      btn.addEventListener("click", () => {
        const res = this.manager.playBasketballTurn(o.id);
        if (res?.outcome) {
          this.ballChoreo.triggerPlay(o.id, res.outcome);
          if (res.outcome.scored) this.ui.audio.playSwish();
          else this.ui.audio.playClick(340);
        }
        this.renderMatchDock();
        this.refreshHUD();
      });
      decEl.appendChild(btn);
    });
  }

  _syncDockPanels() {
    document.getElementById("dock-story-pane").hidden = this.dockMode !== "story";
    document.getElementById("dock-explore-pane").hidden = this.dockMode !== "explore";
    document.getElementById("dock-match-pane").hidden = this.dockMode !== "match";
    document.getElementById("mode-story-btn").classList.toggle("active", this.dockMode === "story");
    document.getElementById("mode-explore-btn").classList.toggle("active", this.dockMode === "explore");
  }

  refreshHUD() {
    const G = this.manager.G;
    if (!G) return;
    const place = this.manager.PLACES[G.place];
    document.getElementById("hud-location").textContent = (place?.name || G.place).toUpperCase();
    document.getElementById("hud-date").textContent = formatDate(G.calendar);
    document.getElementById("hud-clock").textContent = formatTime(G.calendar.minutes);
    document.getElementById("hud-energy").textContent = `${G.life.energy}/${G.life.maxEnergy}`;
    document.getElementById("hud-academics").textContent = String(computeAcademicsAvg(G));
    document.getElementById("hud-cash").textContent = `${G.life.currency}${G.life.cash}`;
    document.getElementById("summary-overall").textContent = String(computeOverall(G));
  }

  _bindEvents() {
    document.getElementById("menu-new")?.addEventListener("click", () => {
      this.ui.audio.playClick();
      this.showCreator();
    });
    document.getElementById("creator-back")?.addEventListener("click", () => this.showMenu());

    document.getElementById("menu-continue")?.addEventListener("click", () => {
      if (this.manager.activeId) {
        this.loadAndEnter(this.manager.activeId);
      } else {
        const firstId = Object.keys(this.manager.slots)[0];
        if (firstId) this.loadAndEnter(firstId);
      }
    });
    document.getElementById("menu-saves")?.addEventListener("click", () => this.ui.openSaveMenu());
    document.getElementById("menu-settings")?.addEventListener("click", () => this.ui.openSettings());
    document.getElementById("menu-help")?.addEventListener("click", () => this.ui.openHelp());

    document.getElementById("menu-music-toggle")?.addEventListener("click", (e) => {
      this.ui.audio.musicOn = !this.ui.audio.musicOn;
      if (this.ui.audio.musicOn) this.ui.audio.startAmbient();
      else this.ui.audio.stopAmbient();
      e.currentTarget.textContent = `Audio: ${this.ui.audio.musicOn ? "On" : "Off"}`;
    });

    // Prototype 3D Scene Tour straight from menu so evaluators can cycle Westbridge Exterior -> Gym -> Basketball immediately
    document.getElementById("menu-prototype-preview")?.addEventListener("click", () => {
      const tourStops = [
        { env: "campus_exterior", shot: "establishing", msg: "3D Scene Tour: Westbridge Prep Campus Exterior" },
        { env: "campus_exterior", shot: "two_shot", msg: "Camera Director: Two-Character Conversation Framing" },
        { env: "hallway", shot: "wide", msg: "Transitioned to Westbridge Academic Hallway" },
        { env: "gym", shot: "court_wide", bball: true, msg: "3D Basketball Gym Sequence Active" }
      ];
      const next = tourStops[this.shotCycleIdx % tourStops.length];
      this.shotCycleIdx += 1;
      this._transitionFade(() => {
        this._load3DEnvironment(next.env, next.env === "gym" ? "indoor_gym" : "afternoon", [
          { id: "protagonist", role: "a", state: "talk" },
          { id: "camila", role: "b", state: "laugh" }
        ], { shot: next.shot, immediate: true });
        if (next.bball && this.activeEnv?.courtInfo) {
          this.ballChoreo.setupCourtSquad(this.activeEnv.courtInfo, { teamSize: 3, immediate: true });
          this.ballChoreo.triggerPlay("three", { scored: true, possession: "player" });
        }
        this.ui.toast(next.msg);
      });
    });

    // Archetype live description
    document.querySelectorAll('input[name="archetype"]').forEach((radio) => {
      radio.addEventListener("change", (e) => {
        const desc = ARCHETYPES[e.target.value]?.desc || "";
        document.getElementById("archetype-description").textContent = desc;
      });
    });

    // Character Creation submit
    document.getElementById("creator-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      this.ui.audio.playClick(660);
      this.manager.newGame({
        name: document.getElementById("create-name").value,
        country: document.getElementById("create-country").value,
        hometown: document.getElementById("create-hometown").value,
        position: document.getElementById("create-position").value,
        height: document.getElementById("create-height").value,
        weight: document.getElementById("create-weight").value,
        wingspan: document.getElementById("create-wingspan").value,
        birthday: {
          day: Number(document.getElementById("create-day").value) || 14,
          month: Number(document.getElementById("create-month").value) || 5,
          year: Number(document.getElementById("create-year").value) || 2010
        },
        archetype: document.querySelector('input[name="archetype"]:checked')?.value || "all-around"
      });
      this.enterGame();
      this.ui.openPrologueBook(() => this.renderCurrentStoryScene(false));
    });

    // Top bar & dock controls
    document.getElementById("top-menu")?.addEventListener("click", () => this.showMenu());
    document.getElementById("map-btn")?.addEventListener("click", () => this.ui.openMapDrawer());
    document.getElementById("phone-btn")?.addEventListener("click", () => this.ui.openPhoneDrawer());
    document.getElementById("player-btn")?.addEventListener("click", () => this.ui.openPlayerDrawer());
    document.getElementById("people-btn")?.addEventListener("click", () => this.ui.openPeopleDrawer());
    document.getElementById("calendar-btn")?.addEventListener("click", () => this.ui.openCalendarDrawer());
    document.getElementById("save-btn")?.addEventListener("click", () => this.ui.openSaveMenu());
    document.getElementById("settings-btn")?.addEventListener("click", () => this.ui.openSettings());

    document.getElementById("mode-story-btn")?.addEventListener("click", () => {
      if (this.manager.G?.match) return;
      this.renderCurrentStoryScene(false);
    });
    document.getElementById("mode-explore-btn")?.addEventListener("click", () => {
      if (this.manager.G?.match) return;
      this.travelToScene(this.manager.G.place);
    });

    document.getElementById("camera-cycle-btn")?.addEventListener("click", (e) => {
      const shot = SHOT_CYCLE[this.shotCycleIdx % SHOT_CYCLE.length];
      this.shotCycleIdx += 1;
      this.director.cutTo(shot);
      e.currentTarget.textContent = `Angle: ${shot.replace("_", " ")}`;
    });

    document.getElementById("toggle-dock-btn")?.addEventListener("click", () => {
      document.getElementById("director-dock").hidden = true;
      document.getElementById("restore-hud-btn").hidden = false;
    });
    document.getElementById("restore-hud-btn")?.addEventListener("click", () => {
      document.getElementById("director-dock").hidden = false;
      document.getElementById("restore-hud-btn").hidden = true;
    });
  }
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  window.__LEGACY_APP__ = new LegacyApp();
}