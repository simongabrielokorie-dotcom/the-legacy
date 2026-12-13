import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync("index.html", "utf8");
const css = readFileSync("style.css", "utf8");
const mainJs = readFileSync("src/main.js", "utf8");
const uiJs = readFileSync("src/ui/cinematic-ui.js", "utf8");

// Required cinematic UI elements
const requiredIds = [
  "three-stage",
  "cinema-fade",
  "menu-screen",
  "creator-screen",
  "game-screen",
  "director-dock",
  "toggle-dock-btn",
  "restore-hud-btn",
  "camera-cycle-btn",
  "map-btn",
  "phone-btn",
  "player-btn",
  "people-btn",
  "calendar-btn",
  "save-btn",
  "settings-btn",
  "modal-root"
];
for (const id of requiredIds) {
  assert.ok(html.includes(`id="${id}"`), `Missing UI element #${id}`);
}

// Strict browser & visual design hygiene
for (const src of [mainJs, uiJs]) {
  assert.ok(!/window\.(alert|confirm|prompt)\(/.test(src), "No blocking browser alert/confirm/prompt dialogs");
  assert.ok(!/joystick|wasd|ArrowUp/i.test(src), "No manual character movement / joystick controls");
}

assert.ok(!css.includes("Space Grotesk"), "Does not use Space Grotesk");
assert.ok(!css.includes("backdrop-filter"), "Does not blur WebGL stage with backdrop-filter");
assert.ok(!html.includes("images.unsplash.com"), "No external Unsplash dependencies");

console.log("Cinematic 3D UI & browser hygiene contract tests passed.");
