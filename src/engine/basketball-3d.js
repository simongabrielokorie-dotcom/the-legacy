import * as THREE from "three";
import { createCharacterRig, setCharacterState, updateCharacterAnimation } from "./characters-3d.js";

function createBasketballMesh() {
  let map = null;
  if (typeof document !== "undefined") {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#c95f27";
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = "#1c130d";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 64);
    ctx.lineTo(256, 64);
    ctx.moveTo(64, 0);
    ctx.lineTo(64, 128);
    ctx.moveTo(192, 0);
    ctx.lineTo(192, 128);
    ctx.stroke();
    map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
  }
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.145, 18, 14),
    new THREE.MeshStandardMaterial({ color: 0xffffff, map, roughness: 0.56, metalness: 0.04 })
  );
  ball.castShadow = true;
  return ball;
}

export class Basketball3DChoreographer {
  constructor(engine, cameraDirector) {
    this.engine = engine;
    this.cameraDirector = cameraDirector;
    this.active = false;
    this.mode = "ambient"; // "ambient" | "match"
    this.players = [];
    this.ball = createBasketballMesh();
    this.courtInfo = null;
    this.ballCarrierIdx = 0;
    this.playState = null;
    this.hoopLeft = new THREE.Vector3(-10.0, 3.05, 0);
    this.hoopRight = new THREE.Vector3(10.0, 3.05, 0);
  }

  setupCourtSquad(courtInfo, opts = {}) {
    this.clear();
    this.courtInfo = courtInfo;
    this.hoopLeft.copy(courtInfo.hoopLeft);
    this.hoopRight.copy(courtInfo.hoopRight);
    this.active = true;
    this.mode = opts.mode || "match";

    const perSide = opts.teamSize || 3;
    const homeColor = opts.homeColor || 0x1b3650;
    const homeAccent = opts.homeAccent || 0xf0a64c;
    const awayColor = opts.awayColor || 0x822b2b;
    const awayAccent = opts.awayAccent || 0xf4efe4;
    const teammateIds = opts.teammates || ["jaden", "bestfriend", "noah", "darius"];
    const oppIds = opts.opponents || ["malik", "opp_guard", "opp_wing", "opp_fwd", "opp_big"];

    const homeSpots = [
      [1.2, 0.0], [3.5, -2.8], [3.5, 2.8], [5.8, -1.6], [6.6, 1.9]
    ];
    const awaySpots = [
      [3.1, 0.2], [5.2, -2.5], [5.2, 2.5], [7.2, -1.3], [7.8, 1.4]
    ];

    for (let i = 0; i < perSide; i++) {
      const id = i === 0 ? "protagonist" : teammateIds[(i - 1) % teammateIds.length];
      const rig = createCharacterRig(id, {
        outfit: "jersey",
        topColor: homeColor,
        pantsColor: homeColor,
        accentColor: homeAccent
      });
      const [sx, sz] = homeSpots[i];
      rig.root.position.set(sx, 0, sz);
      rig.root.rotation.y = Math.PI / 2;
      setCharacterState(rig, i === 0 ? "dribble" : "idle");
      this.engine.castGroup.add(rig.root);
      this.players.push({
        rig,
        team: "home",
        homePos: new THREE.Vector3(sx, 0, sz),
        goalPos: new THREE.Vector3(sx, 0, sz)
      });
    }

    for (let i = 0; i < perSide; i++) {
      const id = oppIds[i % oppIds.length];
      const rig = createCharacterRig(id, {
        outfit: "jersey",
        topColor: awayColor,
        pantsColor: awayColor,
        accentColor: awayAccent
      });
      const [sx, sz] = awaySpots[i];
      rig.root.position.set(sx, 0, sz);
      rig.root.rotation.y = -Math.PI / 2;
      setCharacterState(rig, "defend");
      this.engine.castGroup.add(rig.root);
      this.players.push({
        rig,
        team: "away",
        homePos: new THREE.Vector3(sx, 0, sz),
        goalPos: new THREE.Vector3(sx, 0, sz)
      });
    }

    this.ball.position.set(1.5, 0.9, 0.1);
    this.engine.propGroup.add(this.ball);
    this.ballCarrierIdx = 0;

    if (this.cameraDirector) {
      this.cameraDirector.setActors(this.players[0].rig.root, this.players[perSide]?.rig.root || null);
      this.cameraDirector.cutTo("court_wide", { immediate: !!opts.immediate });
    }
  }

  triggerPlay(decision = "drive", outcome = { scored: true, possession: "player" }) {
    if (!this.active || !this.players.length) return;
    const perSide = Math.floor(this.players.length / 2);
    const offenseIsHome = outcome.possession !== "opp";
    const offStart = offenseIsHome ? 0 : perSide;
    const defStart = offenseIsHome ? perSide : 0;
    const targetHoop = offenseIsHome ? this.hoopRight : this.hoopLeft;
    const dirSign = offenseIsHome ? 1 : -1;

    this.ballCarrierIdx = offStart;
    const carrier = this.players[offStart];
    const wing = this.players[offStart + 1] || carrier;
    const defender = this.players[defStart];

    // Position squad into offensive/defensive alignment dynamically
    for (let i = 0; i < perSide; i++) {
      const off = this.players[offStart + i];
      const def = this.players[defStart + i];
      const depth = i === 0 ? 3.0 : i === 1 ? 5.6 : i === 2 ? 5.9 : 7.6;
      const lane = i === 0 ? 0.2 : i === 1 ? -3.4 : i === 2 ? 3.4 : i === 3 ? -1.8 : 2.1;
      off.goalPos.set(dirSign * depth, 0, lane);
      def.goalPos.set(dirSign * (depth + 1.45), 0, lane * 0.85);
      setCharacterState(off.rig, "idle");
      setCharacterState(def.rig, "defend");
    }

    let playKind = "shot";
    if (decision === "pass" || decision === "screen") {
      playKind = "pass_shot";
      carrier.goalPos.set(dirSign * 4.2, 0, -0.8);
      wing.goalPos.set(dirSign * 6.5, 0, -3.2);
      this.ballCarrierIdx = offStart + (this.players[offStart + 1] ? 1 : 0);
    } else if (decision === "drive" || decision === "protect") {
      playKind = "drive";
      carrier.goalPos.set(dirSign * 7.8, 0, 0.35);
      defender.goalPos.set(dirSign * 8.5, 0, 0.55);
    } else if (decision === "three") {
      playKind = "three";
      carrier.goalPos.set(dirSign * 4.3, 0, 2.2);
    } else if (decision === "steal" || decision === "contest" || decision === "switch" || decision === "contain") {
      playKind = outcome.scored ? "shot" : "stop";
      carrier.goalPos.set(dirSign * 6.2, 0, -1.1);
      defender.goalPos.set(dirSign * 7.1, 0, -0.85);
    }

    const activeShooter = this.players[this.ballCarrierIdx];
    setCharacterState(activeShooter.rig, playKind === "drive" ? "dribble" : "shoot");

    this.playState = {
      t: 0,
      duration: 2.35,
      playKind,
      scored: !!outcome.scored,
      offenseIsHome,
      shooterIdx: this.ballCarrierIdx,
      defenderIdx: defStart,
      startBall: activeShooter.rig.root.position.clone().add(new THREE.Vector3(0, 1.3, 0)),
      targetHoop: targetHoop.clone(),
      reactionDone: false
    };

    if (this.cameraDirector) {
      const fx = activeShooter.goalPos.x;
      const fz = activeShooter.goalPos.z;
      this.cameraDirector.cutTo(decision === "three" || playKind === "drive" ? "court_action" : "court_wide", {
        focusX: fx,
        focusZ: fz
      });
    }
  }

  update(dt, elapsed) {
    if (!this.active) return;

    for (const p of this.players) {
      p.rig.root.position.lerp(p.goalPos, Math.min(1, dt * 4.2));
      const facing = p.team === "home" ? this.hoopRight : this.hoopLeft;
      const dx = facing.x - p.rig.root.position.x;
      const dz = facing.z - p.rig.root.position.z;
      if (dx * dx + dz * dz > 0.05) {
        const targetYaw = Math.atan2(dx, dz);
        p.rig.root.rotation.y = THREE.MathUtils.lerp(p.rig.root.rotation.y, targetYaw, Math.min(1, dt * 6));
      }
      updateCharacterAnimation(p.rig, dt, elapsed);
    }

    if (this.playState) {
      this.playState.t += dt;
      const u = Math.min(1, this.playState.t / this.playState.duration);
      const shooter = this.players[this.playState.shooterIdx];
      const def = this.players[this.playState.defenderIdx];

      if (u < 0.35) {
        // Gather & dribble toward release spot
        const pos = shooter.rig.root.position;
        const bounce = Math.abs(Math.sin(elapsed * 11)) * 0.82 + 0.15;
        this.ball.position.set(pos.x + (this.playState.offenseIsHome ? 0.35 : -0.35), bounce, pos.z + 0.25);
      } else if (u < 0.82) {
        // Shot flight arc toward rim
        if (u > 0.36 && u < 0.45) setCharacterState(shooter.rig, "shoot");
        const f = (u - 0.35) / 0.47;
        const sx = shooter.rig.root.position.x;
        const sz = shooter.rig.root.position.z;
        const tx = this.playState.targetHoop.x + (this.playState.scored ? 0 : 0.42);
        const ty = this.playState.targetHoop.y + (this.playState.scored ? 0 : 0.2);
        const tz = this.playState.targetHoop.z + (this.playState.scored ? 0 : -0.45);
        const arcY = Math.sin(f * Math.PI) * 2.4;
        this.ball.position.set(
          THREE.MathUtils.lerp(sx, tx, f),
          THREE.MathUtils.lerp(1.9, ty, f) + arcY,
          THREE.MathUtils.lerp(sz, tz, f)
        );
      } else {
        // Swish drop or rim bounce
        const f = (u - 0.82) / 0.18;
        if (this.playState.scored) {
          this.ball.position.set(
            this.playState.targetHoop.x,
            THREE.MathUtils.lerp(3.05, 0.16, f * f),
            this.playState.targetHoop.z
          );
        } else {
          this.ball.position.set(
            this.playState.targetHoop.x + (this.playState.offenseIsHome ? -0.9 * f : 0.9 * f),
            THREE.MathUtils.lerp(3.2, 0.2, f),
            this.playState.targetHoop.z - 0.6 * f
          );
        }
        if (!this.playState.reactionDone) {
          this.playState.reactionDone = true;
          setCharacterState(shooter.rig, this.playState.scored ? "celebrate" : "dejected");
          if (def) setCharacterState(def.rig, this.playState.scored ? "dejected" : "celebrate");
        }
      }
      if (u >= 1) this.playState = null;
    } else if (this.players[this.ballCarrierIdx]) {
      // Ambient idle dribbling on court
      const p = this.players[this.ballCarrierIdx].rig.root.position;
      const bounce = Math.abs(Math.sin(elapsed * 6.5)) * 0.85 + 0.15;
      this.ball.position.set(p.x + 0.35, bounce, p.z + 0.2);
    }
  }

  clear() {
    this.active = false;
    this.players = [];
    this.playState = null;
  }
}
