# THE LEGACY

The Legacy is an open-world, choice-driven basketball and life RPG. It is not an arcade basketball game and does not use manual shooting controls. The player creates an original protagonist and shapes a life through choices, relationships, time, resources, basketball and education.

## Current playable build

- Cinematic-style main menu, player creation and responsive mobile/desktop game UI.
- Five local save slots with autosave, manual save, continue, load, rename, delete, JSON export and import.
- Player identity, country, birthday, calculated age and five starting archetypes.
- Separate basketball attributes, stamina, academics, fitness, confidence and discipline.
- Nine explorable district locations with travel time, contextual activities and character interactions.
- Location changes use a brief black-screen travel transition. Scheduled school, practice and open-gym events now distinguish attended, late and missed states rather than treating every clock trigger as completed.
- In-game clock, calendar, daily recovery, school attendance, subject grades, training, work, cash and rest.
- Choice-based basketball pickup runs: first to 11, win by 2, capped at 15, with no overtime. Player box scores, fatigue and team chemistry affect outcomes.
- School attendance and grades affect academic eligibility for basketball opportunities; skipping school carries consequences.
- NPCs follow independent weekday/weekend routines across the district, with changing locations and activities as the in-game clock moves.
- NPC relationships have a social network that develops through shared routines; friendships can cool if neglected.
- Friends and other characters can send invitations. Showing up strengthens relationships; repeatedly missing plans can damage them.
- The People screen shows each character's current activity, location, availability, recent memories and social connections.
- Branching story scenes with meaningful dialogue choices and persistent consequences.
- A time-aware daily event schedule for school, team practice, Saturday open gym, open-mic night and a Riverside pickup run. Events trigger messages as the clock passes them; team practice and open gym can be attended as activities.
- Fame, reputation and legacy are tracked separately.
- Age milestones open branching adulthood and post-basketball life-path decisions, including education, professional pursuit, employment, entrepreneurship and later-life careers.
- Career record, coach trust, team chemistry, scout-readiness score and unlockable evaluation invitations.
- Injury flags, recovery countdown and training restrictions.
- Automated smoke checks run before GitHub Pages deployment.

## Save files

Progress is stored locally in the browser on the device where the game is played. Up to five player stories can be kept. Use SAVE to manage slots. Save files can be exported as JSON backups and imported on another device. Clearing browser site data can erase local saves.

## Important scope note

This is a playable vertical-slice foundation, not yet the complete long-form game in [GAME_DESIGN.md](GAME_DESIGN.md). The full vision still requires deep authored branching story arcs, genuinely independent NPC schedules and persistent world simulation, complete school and eligibility rules, richer illustrated character/location art, expanded cities, robust recruitment and scholarship pathways, college/pro careers, adulthood, retirement and post-basketball life. Those systems need substantial implementation and playtesting; this repository should not be described as a finished GTA-scale game yet.

## Development

The project is a static web game deployed with GitHub Pages. No server or paid API is required for the current build. Run the smoke checks with:

```bash
node tests/smoke.mjs
```
