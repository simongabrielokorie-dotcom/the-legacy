import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";

const jsFiles = [
  "server.js",
  "src/main.js",
  "src/engine/three-engine.js",
  "src/engine/camera-director.js",
  "src/engine/characters-3d.js",
  "src/engine/environments-3d.js",
  "src/engine/basketball-3d.js",
  "src/story/narrative-data.js",
  "src/sim/game-state.js",
  "src/ui/cinematic-ui.js"
];

for (const file of jsFiles) {
  assert.ok(existsSync(file), `Expected file ${file} to exist`);
  execFileSync(process.execPath, ["--check", file], { stdio: "pipe" });
}

const html = readFileSync("index.html", "utf8");
const css = readFileSync("style.css", "utf8");

assert.ok(html.includes('id="three-stage"'), "index.html must mount full-viewport #three-stage");
assert.ok(html.includes('"three": "/vendor/three/build/three.module.js"'), "Importmap for Three.js present");
assert.ok(!html.includes("images.unsplash.com"), "No external Unsplash URLs");
assert.ok(!css.includes("backdrop-filter"), "Zero backdrop-filter over WebGL stage");
assert.ok(!css.includes("@keyframes pulse"), "Zero pulsating status dots");
assert.ok(existsSync("NARRATIVE_BIBLE.md"), "Narrative bible exists");

console.log("Smoke checks passed across all 3D engine, story, sim, UI, and style assets.");
