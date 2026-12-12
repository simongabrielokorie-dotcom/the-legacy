# The Legacy — Universal Game Design

The Legacy is a player-created, choice-driven basketball and life RPG. Basketball is the central opportunity, not the whole life. The player creates their own protagonist; the game world reacts to their decisions. There is no single canon protagonist, fixed personality, guaranteed success, or one correct ending.

## Design pillars
1. **Player authorship:** name, country, birthday, archetype, personality expressed through choices, and a life path chosen by the player.
2. **Consequences over scripted rails:** time, energy, money, attributes, relationships, reputation, team chemistry, flags and prior decisions influence outcomes.
3. **A living life simulation:** basketball, education, work, friends, family, romance, travel, money, health, fame and adulthood all compete for limited time and resources.
4. **Failure is real:** the player can lose, be benched, miss opportunities, fall out with people, get injured or fail to receive an offer.
5. **Long memory:** characters and the world remember meaningful choices; the save represents a life history.
6. **No mandatory romance or single career ending:** professional basketball is one possible outcome, not the only valid life.

## Character creation
The opening flow asks for the player's name, country, birthday and starting archetype. Birthday drives age, school-year and eligibility logic as the calendar system matures. Five starting archetypes provide initial modifiers, not permanent classes:
- Shooter: shooting and off-ball strengths; weaker finishing and defense.
- Slasher: driving and finishing strengths; outside shooting is a weakness.
- Playmaker: passing, handling and vision strengths; physical scoring needs work.
- All-Around: balanced start with no major advantage.
- Defender: defense and physicality strengths; offense needs development.

Archetypes can evolve through training and play style. They never lock the player into a build.

## Attribute model
### Basketball core
- Shooting: threes, midrange, free throws, catch-and-shoot and pull-ups.
- Driving / Finishing: drives, layups, contact finishes, floaters and finishing craft.
- Passing: accuracy, vision, pick-and-roll reads and pressure decisions.
- Defense: on-ball defense, help, positioning, steals and blocks.
- Skill / Flair: handling, creativity, footwork and advanced moves.
- Stamina is separate from skill and governs workload, fatigue and recovery.

### Life and career variables
- Academics and subject performance.
- Fitness and recovery capacity.
- Confidence and discipline.
- Relationships (individual bonds, not a single universal friendship score).
- Cash, fame, reputation, legacy, coach trust, team chemistry, energy, injuries and eligibility.

Fame means recognition; reputation means how people regard the player; legacy means lasting impact. They must never be treated as synonyms.

## Time and daily loop
A persistent 24-hour clock and calendar govern the world. Activities consume time; travel consumes time; school, practice, games, shifts, social events and sleep can conflict. Time-specific invitations may expire. Fatigue accumulates and recovery matters. The player chooses among competing priorities rather than endlessly grinding every stat.

Core loop: wake → review schedule/messages → choose activity → spend time/resources → interact or train → face checks and consequences → update relationships/story → recover → new day and opportunities.

## World and locations
The district expands from home, school, gym, outdoor courts, park, downtown, community centre, market and waterfront into a connected world with friend homes, restaurants, workplaces, parties, arenas, academies and travel destinations. Each location needs distinct scenes, NPCs, available actions, opening hours and time-sensitive events. Travel should eventually be route-aware rather than teleport-only.

## Basketball career
Basketball progression includes individual training, fatigue, injury risk, practice attendance, coach trust, role, minutes, team chemistry, game decisions, performance records, scouting and recruitment. Game moments are choice-driven: attack, pass, call a screen, reset, defend a matchup, follow a play or improvise. Outcomes depend on attributes, stamina, opponent level, teammate chemistry, coaching trust, context and previous possessions—not a guaranteed success script.

Training improves selected skills with diminishing returns and consumes time/energy. Recovery, nutrition and workload management affect readiness. Players can become shooters, shot creators, two-way wings, lead guards or other hybrid roles through actual development.

## Education and work
School has attendance, subjects, grades, teachers, assignments and eligibility consequences. Academics affect scholarships and future options. Work becomes available when age and story permit; shifts trade time and energy for money and may conflict with practice or social commitments.

## Relationships and NPC memory
NPCs have personalities, goals, schedules, boundaries, independent lives and memories. Important relationships include two close starting friends (one male best friend and one close female friend, not automatically romantic), teammates, coach, family, classmates, rivals, mentors and optional romantic interests. Dialogue choices change trust and future scenes. Characters may disagree, drift away, transfer, succeed independently or become rivals. Romance is optional and never a reward mechanic.

Team chemistry is separate from individual friendship. Coach trust affects minutes and role. A player's fame can attract attention while poor reputation damages relationships and opportunities.

## Phone, social media and events
The phone supports messages, schedule changes, invitations, coach/scout communication and social feeds. Posting and public behaviour influence fame and reputation. Random and authored events use location, time, relationships, fame, story flags and world state. Events should feel plausible and not interrupt every action.

## Scouting and branching career paths
A showcase/tournament is one possible opening chapter, not the entire game. Scouts evaluate potential, readiness, decision-making and fit. Outcomes can include local academy, national academy, international school, overseas opportunity or no offer. No offer is a playable path: continue developing, work, study, find another team or change direction.

## Long-term life and legacy
The timeline can extend from age 16 through adulthood, professional or non-professional careers, retirement and life after basketball. Later careers may include coaching, business, training, scouting, media, teaching, entrepreneurship or ordinary life. Family/next-generation play is a distant expansion, not a prerequisite for the core game.

## Visual direction and interface
Use illustrated location scenes and character portraits during dialogue. Keep the HUD restrained: time/date, location, energy, cash and fame/reputation. Detailed attributes, calendar, phone, relationships, career and save history live in separate panels. Visuals should support readable choices and world identity rather than pretending to be a 3D action game.

## Save model
Persist player identity, birthday/age, archetype, attributes, resources, calendar/time, location, visited places, schedule, injuries, school records, team/career, game statistics, relationships, NPC memories, flags, offers, events and major decisions. Save migrations must preserve existing player data as the schema evolves.

## Production roadmap
1. Character creation and identity (implemented in this build).
2. Attribute separation, archetype modifiers and player profile (foundation implemented; tuning continues).
3. Daily schedule, activity costs, stamina/fatigue and calendar consequences.
4. Branching dialogue trees, individual relationship values and NPC memory.
5. School subjects, grades, work and economy.
6. Basketball practice, game decision engine, box scores, coach trust and team chemistry.
7. Phone, social media, invitations and time/location-driven events.
8. Scouting, recruitment and multiple career paths.
9. Expanded world, richer illustrated scenes, audio and accessibility.
10. Adult life, retirement and legacy systems.

**Important scope truth:** this document defines the complete intended game. It is not a claim that every system is already implemented. The live build is an evolving prototype; systems should be shipped in tested, connected milestones rather than faked as finished features.
