import assert from "node:assert/strict";
import { ThreeSceneEngine, LIGHTING_MOODS } from "../src/engine/three-engine.js";
import { CameraDirector, SHOT_TYPES } from "../src/engine/camera-director.js";
import { createCharacterRig, setCharacterState, updateCharacterAnimation } from "../src/engine/characters-3d.js";
import { buildEnvironment } from "../src/engine/environments-3d.js";
import { Basketball3DChoreographer } from "../src/engine/basketball-3d.js";

// 1. Initialize engine cleanly in headless Node (null mount falls back gracefully without throwing)
const engine = new ThreeSceneEngine(null);
assert.ok(engine.scene, "Three.js Scene created");
assert.ok(engine.camera, "Three.js PerspectiveCamera created");
assert.ok(Object.keys(LIGHTING_MOODS).length >= 7, "All lighting moods defined");

// 2. Test all 11 3D environments + Westbridge campus exterior + ambient actors
const envKeys = [
  "campus_exterior",
  "hallway",
  "classroom",
  "dorm",
  "cafeteria",
  "gym",
  "outdoor_court",
  "training_facility",
  "town_center",
  "home_arena",
  "home_living"
];
for (const key of envKeys) {
  const built = buildEnvironment(key, engine.textures, { route: "westbridge" });
  assert.ok(built.group.children.length >= 3, `Environment ${key} has 3D geometry`);
  assert.ok(built.anchors.a && built.anchors.b, `Environment ${key} exposes character anchors`);
  assert.ok(built.bounds.establishingPos && built.bounds.widePos, `Environment ${key} exposes camera bounds`);
}

// 3. Test character rigs & all 12 expressive animations
const states = ["idle", "walk", "sit", "talk", "laugh", "argue", "dribble", "train", "shoot", "defend", "celebrate", "dejected"];
const rigA = createCharacterRig("protagonist");
const rigB = createCharacterRig("camila");
rigA.root.position.set(-1.1, 0, 1.5);
rigB.root.position.set(1.1, 0, 1.5);
assert.ok(rigA.root.children.length >= 2, "Rig contains shadow disc and hips hierarchy");

for (const st of states) {
  setCharacterState(rigA, st);
  updateCharacterAnimation(rigA, 0.016, 1.2);
}

// 4. Test CameraDirector across every cinematic shot type
const director = new CameraDirector(engine.camera);
director.setActors(rigA.root, rigB.root);
for (const shot of SHOT_TYPES) {
  director.cutTo(shot, { focusActor: "b", focusX: 3.5, focusZ: -1.5 });
  director.update(0.05, 2.0);
  assert.ok(Number.isFinite(engine.camera.position.x), `Shot ${shot} produced valid camera position`);
}

// 5. Test 3D Basketball Choreographer (3v3 pickup & 5v5 competitive plays)
const gymEnv = buildEnvironment("gym", engine.textures, { route: "westbridge" });
const choreo = new Basketball3DChoreographer(engine, director);
choreo.setupCourtSquad(gymEnv.courtInfo, { teamSize: 3, immediate: true });
assert.equal(choreo.players.length, 6, "3v3 pickup spawns 6 3D player rigs");
choreo.triggerPlay("three", { scored: true, possession: "player" });
for (let t = 0; t < 20; t++) {
  choreo.update(0.12, t * 0.12);
}
assert.ok(Number.isFinite(choreo.ball.position.y), "Basketball flight trajectory remains finite");

choreo.setupCourtSquad(gymEnv.courtInfo, { teamSize: 5, immediate: true });
assert.equal(choreo.players.length, 10, "5v5 competitive spawns 10 3D player rigs");

engine.dispose();
console.log("Phase 1 3D Prototype engine, rigs, camera director, 11 environments, and basketball choreography verified.");
