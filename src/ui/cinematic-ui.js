import {
  computeAcademicsAvg,
  computeOverall,
  formatDate,
  formatTime
} from "../sim/game-state.js";
import { PROLOGUE_NOVEL_PAGES } from "../story/narrative-data.js";

export class SoundDirector {
  constructor() {
    this.ctx = null;
    this.musicTimer = null;
    this.musicOn = true;
    this.soundOn = true;
    this.volume = 0.6;
    this.chordStep = 0;
  }

  _ensureCtx() {
    if (typeof window === "undefined") return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) this.ctx = new AudioCtx();
    if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  playClick(freq = 540, dur = 0.05) {
    if (!this.soundOn) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.06 * this.volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  }

  playSwish() {
    this.playClick(760, 0.08);
    setTimeout(() => this.playClick(980, 0.09), 55);
  }

  startAmbient() {
    if (this.musicTimer || !this.musicOn || typeof window === "undefined") return;
    const chords = [
      [220, 277.18, 329.63],
      [196, 246.94, 293.66],
      [174.61, 220, 261.63],
      [164.81, 207.65, 246.94]
    ];
    this.musicTimer = window.setInterval(() => {
      if (!this.musicOn) return;
      const ctx = this._ensureCtx();
      if (!ctx) return;
      const notes = chords[this.chordStep % chords.length];
      this.chordStep += 1;
      notes.forEach((n, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(n, ctx.currentTime + idx * 0.08);
        gain.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.08);
        gain.gain.linearRampToValueAtTime(0.018 * this.volume, ctx.currentTime + idx * 0.08 + 0.6);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.08 + 3.1);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.08);
        osc.stop(ctx.currentTime + idx * 0.08 + 3.2);
      });
    }, 3400);
  }

  stopAmbient() {
    if (this.musicTimer && typeof window !== "undefined") {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export class CinematicUI {
  constructor(manager, hooks) {
    this.manager = manager;
    this.hooks = hooks;
    this.audio = new SoundDirector();
    this.modalRoot = document.getElementById("modal-root");
    this.toastEl = document.getElementById("toast");
    this.toastTimer = 0;
  }

  toast(msg) {
    if (!this.toastEl) return;
    this.toastEl.textContent = msg;
    this.toastEl.classList.add("show");
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toastEl.classList.remove("show"), 2800);
  }

  closeModal() {
    if (this.modalRoot) this.modalRoot.innerHTML = "";
  }

  _openDrawer(title, bodyHTML, onMount) {
    if (!this.modalRoot) return;
    this.modalRoot.innerHTML = `
      <div class="modal-backdrop" id="modal-backdrop">
        <div class="drawer-panel" role="dialog" aria-modal="true">
          <div class="drawer-header">
            <h3>${title}</h3>
            <button id="modal-close" class="ghost-btn compact" type="button">Close</button>
          </div>
          <div id="drawer-body">${bodyHTML}</div>
        </div>
      </div>`;
    document.getElementById("modal-close")?.addEventListener("click", () => this.closeModal());
    document.getElementById("modal-backdrop")?.addEventListener("click", (e) => {
      if (e.target?.id === "modal-backdrop") this.closeModal();
    });
    if (onMount) onMount(document.getElementById("drawer-body"));
  }

  openPrologueBook(onFinish) {
    const G = this.manager.G;
    if (!G) return;
    let pageIdx = 0;
    const renderPage = () => {
      const page = PROLOGUE_NOVEL_PAGES[pageIdx];
      const text = typeof page.body === "function" ? page.body(G.player) : page.body;
      this._openDrawer("PROLOGUE · THE LEGACY", `
        <div class="drawer-card">
          <span class="eyebrow">${page.kicker}</span>
          <h4 style="margin-top:8px;font-size:19px">${page.title}</h4>
          <p style="margin-top:10px;font-size:15px;color:var(--text)">${text}</p>
        </div>
        <div style="display:flex;justify-content:space-between;margin-top:16px">
          <button id="story-back" class="ghost-btn" ${pageIdx === 0 ? "disabled" : ""}>← Previous</button>
          <button id="story-next" class="primary-btn">${pageIdx === PROLOGUE_NOVEL_PAGES.length - 1 ? "Enter National Youth Final →" : "Next Page →"}</button>
        </div>
      `, () => {
        document.getElementById("story-back")?.addEventListener("click", () => {
          if (pageIdx > 0) { pageIdx -= 1; renderPage(); }
        });
        document.getElementById("story-next")?.addEventListener("click", () => {
          if (pageIdx < PROLOGUE_NOVEL_PAGES.length - 1) {
            pageIdx += 1;
            renderPage();
          } else {
            G.story.prologueDone = true;
            this.manager.save();
            this.closeModal();
            onFinish?.();
          }
        });
      });
    };
    renderPage();
  }

  openMapDrawer() {
    const G = this.manager.G;
    if (!G) return;
    const places = Object.values(this.manager.PLACES);
    const pinsHTML = places.map((p) => `
      <button class="map-pin ${G.place === p.id ? "current" : ""}" style="left:${p.x}%;top:${p.y}%" data-travel="${p.id}">
        ${p.name}
      </button>
    `).join("");
    const cardsHTML = places.map((p) => `
      <div class="drawer-card">
        <span class="eyebrow">${p.category}</span>
        <h4>${p.name}</h4>
        <p>${p.npc ? `Usually around: ${this.manager.PEOPLE[p.npc]?.name || p.npc}` : "Open campus zone"}</p>
        <button class="ghost-btn compact" style="margin-top:10px" data-travel="${p.id}">${G.place === p.id ? "Currently Here" : "Go to 3D Scene →"}</button>
      </div>
    `).join("");

    this._openDrawer("Interactive World Map", `
      <div class="visual-map-canvas">${pinsHTML}</div>
      <div class="drawer-grid">${cardsHTML}</div>
    `, (root) => {
      root.querySelectorAll("[data-travel]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = btn.dataset.travel;
          this.closeModal();
          this.hooks.travelToScene(target);
        });
      });
    });
  }

  openPhoneDrawer() {
    const G = this.manager.G;
    if (!G) return;
    const invites = G.npcWorld.pendingInvites || [];
    const feed = G.npcWorld.socialFeed || [];
    const invHTML = invites.length
      ? invites.map((inv, idx) => `
        <div class="drawer-card">
          <span class="eyebrow">INVITATION</span>
          <h4>${inv.title}</h4>
          <p>${inv.text}</p>
          <div style="display:flex;gap:8px;margin-top:10px">
            <button class="primary-btn" style="padding:7px 12px;font-size:12px" data-accept-inv="${idx}">Accept & Go</button>
            <button class="ghost-btn compact" data-decline-inv="${idx}">Decline</button>
          </div>
        </div>
      `).join("")
      : `<div class="drawer-card"><p>No pending messages or invites right now.</p></div>`;

    const feedHTML = feed.map((post) => `
      <div class="drawer-card">
        <span class="eyebrow">${post.handle} · ${post.time}</span>
        <h4>${post.author}</h4>
        <p>${post.text}</p>
      </div>
    `).join("");

    this._openDrawer("Phone & Legacy Social", `
      <span class="sub-label">INBOX & INVITES</span>
      <div class="drawer-grid" style="margin-bottom:16px">${invHTML}</div>
      <span class="sub-label">LEGACY SOCIAL FEED</span>
      <div class="drawer-grid">${feedHTML}</div>
    `, (root) => {
      root.querySelectorAll("[data-accept-inv]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.acceptInv);
          const inv = G.npcWorld.pendingInvites.splice(idx, 1)[0];
          this.manager.save();
          this.closeModal();
          if (inv?.place) this.hooks.travelToScene(inv.place, `${inv.title}: Arrived to meet ${this.manager.PEOPLE[inv.from]?.name || inv.from}.`);
        });
      });
      root.querySelectorAll("[data-decline-inv]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.declineInv);
          G.npcWorld.pendingInvites.splice(idx, 1);
          this.manager.save();
          this.openPhoneDrawer();
        });
      });
    });
  }

  openPlayerDrawer() {
    const G = this.manager.G;
    if (!G) return;
    const p = G.player;
    const s = G.stats;
    const g = G.school.grades;
    const c = G.career;
    this._openDrawer(`${p.name} · Profile & Career`, `
      <div class="drawer-grid">
        <div class="drawer-card">
          <span class="eyebrow">PHYSICAL & ORIGIN</span>
          <h4>${p.position} · ${p.country} (${p.hometown})</h4>
          <p>Height ${p.height} cm · Weight ${p.weight} kg · Wingspan ${p.wingspan} cm</p>
          <p style="margin-top:6px">Overall: <b>${computeOverall(G)}</b> · Archetype: ${p.archetype.toUpperCase()}</p>
        </div>
        <div class="drawer-card">
          <span class="eyebrow">ACADEMICS & ELIGIBILITY</span>
          <h4>Average: ${computeAcademicsAvg(G)} (${G.school.eligible ? "Eligible" : "Ineligible <55"})</h4>
          <p>Math ${g.math} · English ${g.english} · Science ${g.science}</p>
          <p style="margin-top:6px">Classes Attended: ${G.school.attendance}</p>
        </div>
        <div class="drawer-card">
          <span class="eyebrow">BASKETBALL CAREER</span>
          <h4>${c.role} · ${c.depthSlot}</h4>
          <p>Coach Trust: ${c.coachTrust}/100 · Est. Minutes: ${c.avgMinutes} MPG</p>
          <p style="margin-top:6px">Competitive: ${c.wins}W-${c.losses}L (${c.ppg} PPG / ${c.rpg} RPG / ${c.apg} APG)</p>
          <p>Pickup Runs: ${c.pickupWins}W / ${c.pickupGames}G</p>
        </div>
        <div class="drawer-card">
          <span class="eyebrow">ATTRIBUTES</span>
          <p>Shooting ${s.shooting} · Finishing ${s.finishing} · Handling ${s.ballHandling}</p>
          <p>Passing ${s.passing} · Defense ${s.defense} · IQ ${s.iq}</p>
          <p>Stamina ${s.stamina} · Speed ${s.speed} · Teamplay ${s.teamplay}</p>
        </div>
      </div>
    `);
  }

  openPeopleDrawer() {
    const G = this.manager.G;
    if (!G) return;
    const cards = Object.values(this.manager.PEOPLE)
      .filter((npc) => npc.routeScope === "all" || npc.routeScope === (G.story.route || G.worldId))
      .map((npc) => {
        const bond = G.relationships[npc.id] ?? 5;
        const mems = (G.memories[npc.id] || []).slice(0, 2).map((m) => `• ${m.text}`).join("<br>");
        const romanceStatus = G.romance.partnerId === npc.id
          ? " · Dating"
          : G.romance.romanceDeclined[npc.id]
            ? " · Friends Only"
            : "";
        return `
          <div class="drawer-card">
            <span class="eyebrow">${npc.role}${romanceStatus}</span>
            <h4>${npc.name} · Bond ${bond}/10</h4>
            <p>${npc.bio}</p>
            ${mems ? `<p style="margin-top:6px;color:var(--lime)">${mems}</p>` : ""}
          </div>`;
      }).join("");
    this._openDrawer("People & Persistent Memories", `<div class="drawer-grid">${cards}</div>`);
  }

  openCalendarDrawer() {
    const G = this.manager.G;
    if (!G) return;
    const sched = (G.schedule || []).map((ev) => `
      <div class="drawer-card">
        <span class="eyebrow">${ev.time}</span>
        <h4>${ev.title}</h4>
        <p>${this.manager.PLACES[ev.place]?.name || ev.place}</p>
      </div>`).join("");
    this._openDrawer("Calendar & Schedule", `
      <div class="drawer-card" style="margin-bottom:14px">
        <span class="eyebrow">CURRENT DATE</span>
        <h4>${formatDate(G.calendar)} · ${formatTime(G.calendar.minutes)}</h4>
        <p>${G.school.onBreak ? `Active Break: ${G.school.breakLabel}` : "School & Prep Schedule Active"}</p>
      </div>
      <div class="drawer-grid">${sched || `<div class="drawer-card"><p>No fixed events scheduled.</p></div>`}</div>
    `);
  }

  openSaveMenu() {
    const slots = Object.entries(this.manager.slots).sort((a, b) => (b[1].updated || 0) - (a[1].updated || 0));
    const listHTML = slots.length ? slots.map(([id, slot]) => `
      <div class="drawer-card">
        <span class="eyebrow">${id === this.manager.activeId ? "ACTIVE SLOT" : "SAVED CAREER"}</span>
        <h4>${slot.name}</h4>
        <p>Stage ${(slot.data?.story?.stage ?? 0) + 1}/20 · ${slot.data?.player?.country || "Prospect"}</p>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">
          <button class="primary-btn" style="padding:6px 11px;font-size:12px" data-load="${id}">Load</button>
          <button class="ghost-btn compact" data-rename="${id}">Rename</button>
          <button class="ghost-btn compact" data-delete="${id}">Delete</button>
        </div>
      </div>`).join("") : `<div class="drawer-card"><p>No saved slots yet.</p></div>`;

    this._openDrawer("Save Files & Backup", `
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px">
        ${this.manager.G ? `<button id="save-now" class="primary-btn" style="padding:8px 14px;font-size:13px">Save Current Progress</button>` : ""}
        ${this.manager.activeId ? `<button id="export-save" class="ghost-btn compact">Export JSON</button>` : ""}
        <button id="import-save" class="ghost-btn compact">Import JSON</button>
      </div>
      <div id="save-aux-area"></div>
      <div class="drawer-grid">${listHTML}</div>
    `, (root) => {
      document.getElementById("save-now")?.addEventListener("click", () => {
        this.manager.save();
        this.toast("Career saved cleanly.");
        this.openSaveMenu();
      });
      document.getElementById("export-save")?.addEventListener("click", () => {
        const json = this.manager.exportSlotJSON();
        if (!json) return;
        const blob = new Blob([json], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `the-legacy-save-${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
        this.toast("Save JSON downloaded.");
      });
      document.getElementById("import-save")?.addEventListener("click", () => {
        const aux = document.getElementById("save-aux-area");
        aux.innerHTML = `
          <div class="drawer-card" style="margin-bottom:14px">
            <h4>Paste Save JSON</h4>
            <textarea id="import-json-input" rows="4" style="width:100%;background:#0a0e14;color:var(--text);border:1px solid var(--border);border-radius:6px;padding:8px;margin:8px 0"></textarea>
            <button id="confirm-import-btn" class="primary-btn" style="padding:7px 14px;font-size:12px">Import Slot</button>
          </div>`;
        document.getElementById("confirm-import-btn")?.addEventListener("click", () => {
          try {
            const raw = document.getElementById("import-json-input").value;
            this.manager.importSlotJSON(raw);
            this.toast("Save imported.");
            this.openSaveMenu();
          } catch {
            this.toast("Invalid JSON save format.");
          }
        });
      });

      root.querySelectorAll("[data-load]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.hooks.loadSlot(btn.dataset.load);
          this.closeModal();
        });
      });
      root.querySelectorAll("[data-rename]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.rename;
          const aux = document.getElementById("save-aux-area");
          aux.innerHTML = `
            <form id="rename-form" class="drawer-card" style="margin-bottom:14px;display:flex;gap:8px;align-items:center">
              <input id="rename-input" value="${this.manager.slots[id]?.name || ""}" style="flex:1;background:#0a0e14;color:var(--text);border:1px solid var(--border);border-radius:6px;padding:7px">
              <button class="primary-btn" style="padding:7px 12px;font-size:12px" type="submit">Apply</button>
              <button id="rename-cancel" class="ghost-btn compact" type="button">Cancel</button>
            </form>`;
          document.getElementById("rename-cancel")?.addEventListener("click", () => { aux.innerHTML = ""; });
          document.getElementById("rename-form")?.addEventListener("submit", (e) => {
            e.preventDefault();
            this.manager.renameSaveSlot(id, document.getElementById("rename-input").value);
            this.openSaveMenu();
          });
        });
      });
      root.querySelectorAll("[data-delete]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.delete;
          const aux = document.getElementById("save-aux-area");
          aux.innerHTML = `
            <div class="drawer-card" style="margin-bottom:14px">
              <p>Delete <b>${this.manager.slots[id]?.name}</b> permanently?</p>
              <div style="display:flex;gap:8px;margin-top:8px">
                <button id="delete-confirm" class="primary-btn" style="padding:7px 12px;font-size:12px;background:var(--danger);border-color:var(--danger)">Delete</button>
                <button id="delete-cancel" class="ghost-btn compact">Cancel</button>
              </div>
            </div>`;
          document.getElementById("delete-cancel")?.addEventListener("click", () => { aux.innerHTML = ""; });
          document.getElementById("delete-confirm")?.addEventListener("click", () => {
            const deletedActive = id === this.manager.activeId;
            this.manager.deleteSaveSlot(id);
            if (deletedActive) {
              this.closeModal();
              this.hooks.showMenu();
            } else {
              this.openSaveMenu();
            }
          });
        });
      });
    });
  }

  openSettings() {
    const s = this.manager.G?.settings || { difficulty: "balanced", reducedMotion: false, music: this.audio.musicOn, sound: this.audio.soundOn, volume: this.audio.volume };
    this._openDrawer("Settings", `
      <div class="drawer-grid">
        <label class="drawer-card">
          <h4>Difficulty</h4>
          <select id="setting-difficulty" style="width:100%;margin-top:8px;background:#0a0e14;padding:8px;border:1px solid var(--border);border-radius:6px">
            <option value="story" ${s.difficulty === "story" ? "selected" : ""}>Story Focus</option>
            <option value="balanced" ${s.difficulty === "balanced" ? "selected" : ""}>Balanced Simulation</option>
            <option value="pro" ${s.difficulty === "pro" ? "selected" : ""}>Strict Prep Standards</option>
          </select>
        </label>
        <div class="drawer-card">
          <h4>Audio & Motion</h4>
          <label style="display:flex;gap:8px;align-items:center;margin-top:8px"><input id="setting-music" type="checkbox" ${this.audio.musicOn ? "checked" : ""}> Ambient Music</label>
          <label style="display:flex;gap:8px;align-items:center;margin-top:6px"><input id="setting-sound" type="checkbox" ${this.audio.soundOn ? "checked" : ""}> Sound Effects</label>
          <label style="display:flex;gap:8px;align-items:center;margin-top:6px"><input id="setting-motion" type="checkbox" ${s.reducedMotion ? "checked" : ""}> Reduced Camera Motion</label>
          <input id="setting-volume" type="range" min="0" max="1" step="0.05" value="${s.volume ?? 0.6}" style="width:100%;margin-top:10px">
        </div>
      </div>
      <div style="display:flex;justify-content:flex-end;margin-top:14px">
        <button id="settings-apply" class="primary-btn">Apply Settings</button>
      </div>
    `, () => {
      document.getElementById("settings-apply")?.addEventListener("click", () => {
        const music = !!document.getElementById("setting-music").checked;
        const sound = !!document.getElementById("setting-sound").checked;
        const motion = !!document.getElementById("setting-motion").checked;
        const diff = document.getElementById("setting-difficulty").value;
        const vol = Number(document.getElementById("setting-volume").value);
        this.audio.musicOn = music;
        this.audio.soundOn = sound;
        this.audio.volume = vol;
        if (music) this.audio.startAmbient();
        else this.audio.stopAmbient();
        if (this.manager.G) {
          this.manager.G.settings = { difficulty: diff, reducedMotion: motion, music, sound, volume: vol };
          this.manager.save();
        }
        this.toast("Settings updated.");
        this.closeModal();
      });
    });
  }

  openHelp() {
    this._openDrawer("How The Legacy Plays", `
      <div class="drawer-grid">
        <div class="drawer-card">
          <h4>Cinematic 3D Direction</h4>
          <p>You direct every beat—never steering characters manually with virtual sticks. Guide your prospect's dialogue, academic discipline, off-court relationships, and tactical basketball reads while the 3D camera frames each scene.</p>
        </div>
        <div class="drawer-card">
          <h4>Pickup vs Competitive Rules</h4>
          <p>Blacktop pickup runs play strictly first to 11, win by 2 (10–10 continues). Official games play four 10-minute quarters with halftime and coach trust consequences.</p>
        </div>
        <div class="drawer-card">
          <h4>Grades & Relationships</h4>
          <p>Keep your academic average at or above 55 to stay eligible for official games. People remember promises, curfews, and boundaries.</p>
        </div>
      </div>
    `);
  }

  openArc1Report(report) {
    if (!report) return;
    const decisions = Object.entries(report.keyDecisions || {})
      .slice(-6)
      .map(([k, v]) => `<p>• ${k}: ${v}</p>`)
      .join("");
    this._openDrawer("ARC 1 COMPLETE · YEAR-END REPORT", `
      <div class="drawer-grid">
        <div class="drawer-card">
          <span class="eyebrow">STANDING AT AGE ${report.ageEnd}</span>
          <h4>${report.standing}</h4>
          <p>${report.route}</p>
          <p style="margin-top:6px">Overall <b>${report.overall}</b> · Academics <b>${report.academics}</b></p>
        </div>
        <div class="drawer-card">
          <span class="eyebrow">SEASON LEDGER</span>
          <h4>${report.role}</h4>
          <p>Official Record: ${report.record} · Pickup: ${report.pickupRecord}</p>
          <p>Averages: ${report.ppg} PPG · ${report.rpg} RPG · ${report.apg} APG</p>
          <p>Coach Trust: ${report.coachTrust}/100 · Legacy: ${report.legacy}</p>
        </div>
        <div class="drawer-card" style="grid-column:1 / -1">
          <span class="eyebrow">KEY CHOICES RECORDED</span>
          ${decisions || "<p>Season completed.</p>"}
          <p style="margin-top:10px;color:var(--lime)">${report.nextArcReady}. Your save has been preserved.</p>
        </div>
      </div>
    `);
  }
}
