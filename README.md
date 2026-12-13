# THE LEGACY

The Legacy is an open-world, choice-driven basketball and life RPG. It is not an arcade basketball game and does not use manual shooting controls. The player creates an original protagonist and shapes a life through choices, relationships, time, resources, basketball and education.

## Current playable build

- Cinematic-style main menu, player creation and responsive mobile/desktop game UI.
- Five local save slots with autosave, manual save, continue, load, rename, delete, JSON export and import.
- Player identity, country, birthday, calculated age and five starting archetypes.
- Separate basketball attributes, stamina, academics, fitness, confidence and discipline.
- Nine explorable district locations with travel time, contextual activities and character interactions.
- In-game clock, calendar, daily recovery, school attendance, subject grades, training, work, cash and rest.
- Choice-based basketball offense and defense possessions, with player box scores, fatigue and team chemistry affecting outcomes. Tied games go to overtime; a tie after overtime is recorded as a draw.
- School attendance and grades affect academic eligibility for basketball opportunities; skipping school carries consequences.
- Named NPCs with time-based daily availability, relationship scores, memory notes, phone messages and social posting.
- Branching story scenes with meaningful dialogue choices and persistent consequences.
- Daily schedule previews for school, team practice and community open gym.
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
