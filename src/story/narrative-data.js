export const BASE_CAST = {
  mum: {
    id: "mum",
    name: "Mum",
    role: "Mother · Family Anchor",
    rigId: "mom",
    personality: "Warm, grounded, and unimpressed by empty hype.",
    bio: "Carries the family on quiet discipline. Wants your education and character to outlast basketball.",
    routeScope: "all",
    romanceEligible: false,
    routine: { morning: "home", day: "home", afternoon: "home", evening: "home", night: "home" }
  },
  bestfriend: {
    id: "bestfriend",
    name: "Darius Cole",
    role: "Hometown Best Friend · Guard",
    rigId: "bestfriend",
    personality: "Competitive, loyal, expressive, secretly afraid of being left behind.",
    bio: "Your oldest running mate from home courts. Remembers every call you keep—or miss.",
    routeScope: "all",
    romanceEligible: false,
    routine: { morning: "court", day: "court", afternoon: "court", evening: "town", night: "home" }
  },
  closefriend: {
    id: "closefriend",
    name: "Amara Okafor",
    role: "Close Friend · Scholar-Athlete",
    rigId: "closefriend",
    personality: "Sharp, honest, refuses to let basketball excuse sloppy priorities.",
    bio: "Keeps your head clear when noise rises. Strictly a trusted friend.",
    routeScope: "all",
    romanceEligible: false,
    routine: { morning: "classroom", day: "hallway", afternoon: "cafeteria", evening: "home", night: "home" }
  },
  marcus: {
    id: "marcus",
    name: "Coach Marcus Thorne",
    role: "Head Coach · Westbridge Prep",
    rigId: "marcus",
    personality: "Demanding, systems-driven, values defense, film poise, and grades.",
    bio: "Twenty years shaping international prospects for D1 and pro habits. Slow to forgive selfishness.",
    routeScope: "westbridge",
    romanceEligible: false,
    routine: { morning: "gym", day: "gym", afternoon: "gym", evening: "training", night: "gym" }
  },
  noah: {
    id: "noah",
    name: "Noah Bennett",
    role: "Dorm Roommate · Sophomore",
    rigId: "noah",
    personality: "Dry humour, observant, secretly homesick beneath easy jokes.",
    bio: "Shares your Westbridge room. Runs track, writes for the campus paper, and knows every shortcut.",
    routeScope: "westbridge",
    romanceEligible: false,
    routine: { morning: "dorm", day: "classroom", afternoon: "cafeteria", evening: "dorm", night: "dorm" }
  },
  jaden: {
    id: "jaden",
    name: "Jaden Brooks",
    role: "Westbridge Wing · Rotation Rival",
    rigId: "jaden",
    personality: "Proud, intense, guarded around international recruits chasing his minutes.",
    bio: "Returning sophomore starter. Can stay a bitter rival or become your sharpest co-star.",
    routeScope: "westbridge",
    romanceEligible: false,
    routine: { morning: "gym", day: "hallway", afternoon: "gym", evening: "outdoor_court", night: "dorm" }
  },
  camila: {
    id: "camila",
    name: "Camila Silva",
    role: "Westbridge Classmate · Acoustic Arts",
    rigId: "camila",
    personality: "Perceptive, creative, allergic to clout-chasing.",
    bio: "Classmate in Literature & Music Lab. Values sincerity over highlight reels.",
    routeScope: "westbridge",
    romanceEligible: true,
    routine: { morning: "classroom", day: "cafeteria", afternoon: "campus_exterior", evening: "town", night: "dorm" }
  },
  scout_elena: {
    id: "scout_elena",
    name: "Elena Morales",
    role: "Regional Scouting Evaluator",
    rigId: "scout_elena",
    personality: "Calm, surgical observer of off-ball habits, poise, and coachability.",
    bio: "Tracks prospects across international and prep showcases before college staffs ever call.",
    routeScope: "all",
    romanceEligible: false,
    routine: { morning: "campus_exterior", day: "gym", afternoon: "gym", evening: "town", night: "town" }
  },
  leo: {
    id: "leo",
    name: "Leo Bennett",
    role: "Campus Photographer · Media",
    rigId: "leo",
    personality: "Curious creative documenting prep life behind the scenes.",
    bio: "Shoots locker-room honesty and late-night gym sessions for the campus chronicle.",
    routeScope: "westbridge",
    romanceEligible: false,
    routine: { morning: "hallway", day: "campus_exterior", afternoon: "gym", evening: "town", night: "dorm" }
  },
  toby: {
    id: "toby",
    name: "Toby Vance",
    role: "Campus Social Organizer",
    rigId: "toby",
    personality: "Charismatic, restless, measures value by noise and invites.",
    bio: "Runs off-campus hangouts and Legacy Social threads. Tests your curfew and focus.",
    routeScope: "westbridge",
    romanceEligible: false,
    routine: { morning: "cafeteria", day: "hallway", afternoon: "outdoor_court", evening: "town", night: "town" }
  },
  mateo: {
    id: "mateo",
    name: "Coach Mateo Navarro",
    role: "Head Coach · Valencia Bastion",
    rigId: "mateo",
    personality: "Tactical, unhurried, demands read-and-react passing and humility.",
    bio: "Leads Spain's premier youth club academy. Rewards IQ over flashy isolation.",
    routeScope: "spain",
    romanceEligible: false,
    routine: { morning: "gym", day: "gym", afternoon: "training", evening: "gym", night: "gym" }
  },
  lucia: {
    id: "lucia",
    name: "Lucía Fernández",
    role: "Valencia Club Liaison & Student",
    rigId: "lucia",
    personality: "Organized, warm, fluent across three languages.",
    bio: "Helps international academy recruits handle classes, residences, and Spanish city life.",
    routeScope: "spain",
    romanceEligible: true,
    routine: { morning: "classroom", day: "campus_exterior", afternoon: "cafeteria", evening: "town", night: "dorm" }
  },
  malik: {
    id: "malik",
    name: "Malik Johnson",
    role: "Club Guard · Local Rival",
    rigId: "malik",
    personality: "Sharp-tongued street scorer who respects heart over status.",
    bio: "Rules the hometown outdoor runs and pushes you every evening under floodlights.",
    routeScope: "home_route",
    romanceEligible: false,
    routine: { morning: "court", day: "gym", afternoon: "court", evening: "court", night: "town" }
  },
  coach_home: {
    id: "coach_home",
    name: "Coach Marcus Reed",
    role: "Senior Club Coach · Home Foundation",
    rigId: "marcus",
    personality: "Steadfast mentor proving local roots can build pro polish.",
    bio: "Believes discipline at home travels anywhere when the right showcase arrives.",
    routeScope: "home_route",
    romanceEligible: false,
    routine: { morning: "gym", day: "gym", afternoon: "training", evening: "gym", night: "gym" }
  }
};

export function getPlacesForWorld(worldId = "home", player = {}) {
  const homeCity = player?.hometown || player?.country || "Hometown";
  if (worldId === "westbridge") {
    return {
      dorm: { id: "dorm", name: "Westbridge Dorms", category: "RESIDENCE", envKey: "dorm", mood: "evening", x: 18, y: 36, npc: "noah", actions: ["rest", "study", "call_home"] },
      campus_exterior: { id: "campus_exterior", name: "Main Quad & Entrance", category: "CAMPUS", envKey: "campus_exterior", mood: "afternoon", x: 34, y: 24, npc: "camila", actions: ["hangout", "walk_campus", "people_watch"] },
      hallway: { id: "hallway", name: "Academic Hallway", category: "SCHOOL", envKey: "hallway", mood: "indoor_warm", x: 48, y: 28, npc: "leo", actions: ["check_board", "chat_hallway"] },
      classroom: { id: "classroom", name: "Classrooms", category: "ACADEMICS", envKey: "classroom", mood: "indoor_warm", x: 56, y: 18, npc: "camila", actions: ["study", "extra_credit", "attend_class"] },
      cafeteria: { id: "cafeteria", name: "Dining Hall", category: "COMMONS", envKey: "cafeteria", mood: "indoor_warm", x: 42, y: 46, npc: "noah", actions: ["meal", "team_table"] },
      gym: { id: "gym", name: "Westbridge Gym", category: "BASKETBALL", envKey: "gym", mood: "indoor_gym", x: 70, y: 34, npc: "marcus", actions: ["practice", "film_room", "shootaround", "competitive_game"] },
      outdoor_court: { id: "outdoor_court", name: "Blacktop Court", category: "PICKUP", envKey: "outdoor_court", mood: "afternoon", x: 82, y: 50, npc: "jaden", actions: ["pickup", "shooting_drills"] },
      training: { id: "training", name: "Performance Lab", category: "CONDITIONING", envKey: "training_facility", mood: "indoor_gym", x: 74, y: 64, npc: "marcus", actions: ["lift", "conditioning", "recovery"] },
      town: { id: "town", name: "Westbridge Town", category: "TOWN", envKey: "town_center", mood: "evening", x: 26, y: 74, npc: "toby", actions: ["coffee_shift", "explore_town", "social_night"] }
    };
  }
  if (worldId === "spain") {
    return {
      dorm: { id: "dorm", name: "Bastion Residence", category: "RESIDENCE", envKey: "dorm", mood: "evening", x: 20, y: 34, npc: "lucia", actions: ["rest", "study", "call_home"] },
      campus_exterior: { id: "campus_exterior", name: "Valencia Plaza", category: "ACADEMY", envKey: "campus_exterior", mood: "afternoon", x: 35, y: 24, npc: "lucia", actions: ["hangout", "walk_campus", "people_watch"] },
      hallway: { id: "hallway", name: "Academy Corridor", category: "SCHOOL", envKey: "hallway", mood: "indoor_warm", x: 48, y: 28, npc: "lucia", actions: ["check_board", "chat_hallway"] },
      classroom: { id: "classroom", name: "International Study Room", category: "ACADEMICS", envKey: "classroom", mood: "indoor_warm", x: 56, y: 18, npc: "lucia", actions: ["study", "extra_credit", "attend_class"] },
      cafeteria: { id: "cafeteria", name: "Club Cantina", category: "COMMONS", envKey: "cafeteria", mood: "indoor_warm", x: 42, y: 46, npc: "lucia", actions: ["meal", "team_table"] },
      gym: { id: "gym", name: "Bastion Pabellón", category: "BASKETBALL", envKey: "gym", mood: "indoor_gym", x: 72, y: 36, npc: "mateo", actions: ["practice", "film_room", "shootaround", "competitive_game"] },
      outdoor_court: { id: "outdoor_court", name: "Barrio Pista", category: "PICKUP", envKey: "outdoor_court", mood: "afternoon", x: 82, y: 52, npc: "lucia", actions: ["pickup", "shooting_drills"] },
      training: { id: "training", name: "Club Conditioning Lab", category: "CONDITIONING", envKey: "training_facility", mood: "indoor_gym", x: 72, y: 66, npc: "mateo", actions: ["lift", "conditioning", "recovery"] },
      town: { id: "town", name: "Valencia Old Quarter", category: "CITY", envKey: "town_center", mood: "evening", x: 28, y: 74, npc: "lucia", actions: ["coffee_shift", "explore_town", "social_night"] }
    };
  }
  if (worldId === "home_route") {
    return {
      home: { id: "home", name: `${homeCity} Home`, category: "FAMILY", envKey: "home_living", mood: "indoor_warm", x: 20, y: 34, npc: "mum", actions: ["rest", "study", "family_dinner"] },
      campus_exterior: { id: "campus_exterior", name: "Local High School Gate", category: "SCHOOL", envKey: "campus_exterior", mood: "afternoon", x: 35, y: 24, npc: "closefriend", actions: ["hangout", "walk_campus"] },
      hallway: { id: "hallway", name: "School Corridor", category: "SCHOOL", envKey: "hallway", mood: "indoor_warm", x: 48, y: 28, npc: "closefriend", actions: ["check_board", "chat_hallway"] },
      classroom: { id: "classroom", name: "Senior Classroom", category: "ACADEMICS", envKey: "classroom", mood: "indoor_warm", x: 56, y: 18, npc: "closefriend", actions: ["study", "extra_credit", "attend_class"] },
      gym: { id: "gym", name: "National Club Arena", category: "BASKETBALL", envKey: "home_arena", mood: "indoor_gym", x: 70, y: 36, npc: "coach_home", actions: ["practice", "film_room", "shootaround", "competitive_game"] },
      court: { id: "court", name: `${homeCity} Blacktop`, category: "PICKUP", envKey: "outdoor_court", mood: "afternoon", x: 82, y: 52, npc: "malik", actions: ["pickup", "shooting_drills"] },
      training: { id: "training", name: "Community Gym", category: "CONDITIONING", envKey: "training_facility", mood: "indoor_gym", x: 72, y: 66, npc: "coach_home", actions: ["lift", "conditioning", "recovery"] },
      town: { id: "town", name: `${homeCity} Center`, category: "TOWN", envKey: "town_center", mood: "evening", x: 28, y: 74, npc: "bestfriend", actions: ["coffee_shift", "explore_town", "social_night"] }
    };
  }
  // Prologue / Home pre-departure world
  return {
    home: { id: "home", name: `${homeCity} Home`, category: "FAMILY", envKey: "home_living", mood: "indoor_warm", x: 22, y: 38, npc: "mum", actions: ["rest", "study"] },
    court: { id: "court", name: `${homeCity} Court`, category: "PICKUP", envKey: "outdoor_court", mood: "afternoon", x: 48, y: 48, npc: "bestfriend", actions: ["pickup", "shooting_drills"] },
    gym: { id: "gym", name: "National Youth Arena", category: "TOURNAMENT", envKey: "home_arena", mood: "indoor_gym", x: 76, y: 38, npc: "scout_elena", actions: ["competitive_game"] },
    town: { id: "town", name: `${homeCity} Square`, category: "TOWN", envKey: "town_center", mood: "evening", x: 34, y: 74, npc: "closefriend", actions: ["explore_town"] }
  };
}

export const PROLOGUE_NOVEL_PAGES = [
  {
    kicker: "PROLOGUE · ROOTS",
    title: "Before the Scrimmages Had Names",
    body: (p) => `In ${p.hometown}, ${p.country}, basketball didn't start under arena floodlights. It started on worn pavement before school, a scuffed leather ball in your hands and Mum's voice reminding you that books stay open until dinner is cleared.`
  },
  {
    kicker: "PROLOGUE · THE GRIND",
    title: "Sixteen Years Old. One Window Open.",
    body: (p) => `While classmates drifted toward easy weekends, you and Darius stayed until streetlights buzzed on. Amara kept your schoolwork honest. Now at sixteen, word traveled fast enough to put you in the National Youth Tournament Final—with foreign scouts seated behind the scorer's table.`
  }
];

export const ARC1_SCENES = [
  {
    stage: 0,
    id: "arc_0",
    title: "Prologue: National Youth Final",
    kicker: "PROLOGUE · CHAMPIONSHIP NIGHT",
    envKey: "home_arena",
    mood: "indoor_gym",
    cameraShot: "court_wide",
    cast: [
      { id: "protagonist", role: "a", state: "dribble" },
      { id: "bestfriend", role: "b", state: "talk" },
      { id: "scout_elena", role: "c", state: "idle" }
    ],
    beats: [
      { speaker: "NARRATOR", shot: "establishing", text: (G) => `The National Youth Arena in ${G.player.hometown} hums before tip-off. Mum watches from the third row; regional scout Elena Morales holds a clipboard near the tunnel.` },
      { speaker: "Darius Cole", shot: "two_shot", actor: "b", anim: "talk", text: "Whole city squeezed into the stands tonight. Four quarters of real basketball—play your game, don't force it for the clipboards." },
      { speaker: "NARRATOR", shot: "low_hero", actor: "a", anim: "dribble", text: "How do you set your mindset before the final tips off?" }
    ],
    choices: [
      { label: "Play calm, read the floor, and trust teammates", effects: { teamplay: 3, iq: 2, coachTrust: 5 }, tone: "team_first", nextAction: "launch_final" },
      { label: "Attack early and announce yourself to every scout", effects: { finishing: 2, confidence: 3, fame: 4 }, tone: "aggressive", nextAction: "launch_final" },
      { label: "Lock down defensively and set the physical tone", effects: { defense: 3, stamina: 2, rep: 3 }, tone: "steady", nextAction: "launch_final" }
    ]
  },
  {
    stage: 1,
    id: "arc_1",
    title: "The Final Whistle",
    kicker: "STAGE 1 · POST-GAME TUNNEL",
    envKey: "home_arena",
    mood: "indoor_gym",
    cameraShot: "two_shot",
    cast: [
      { id: "protagonist", role: "a", state: "idle" },
      { id: "scout_elena", role: "b", state: "talk" },
      { id: "mum", role: "c", state: "idle" }
    ],
    beats: [
      { speaker: "NARRATOR", shot: "wide", text: "Sweat cools under the tunnel lights. The scoreboard still glows behind you as Elena Morales steps across the baseline with two folders." },
      { speaker: "Elena Morales", shot: "ots_a", actor: "b", anim: "talk", text: (G) => `Good poise tonight, ${G.player.name}. Most sixteen-year-olds chase highlights when scouts arrive. You stayed inside the game.` },
      { speaker: "Elena Morales", shot: "closeup", actor: "b", anim: "talk", text: "Westbridge Preparatory in New England has an international sophomore slot—and Valencia Bastion in Spain also wants film on your decision-making. Talk it over tonight." }
    ],
    choices: [
      { label: "Ask what Westbridge and Valencia actually expect day-to-day", effects: { iq: 2, rep: 2 }, tone: "curious", advanceTo: 2 },
      { label: "Thank her—tell her your grades and film will back up the talk", effects: { academics: 2, coachTrust: 4 }, tone: "academic_focus", advanceTo: 2 }
    ]
  },
  {
    stage: 2,
    id: "arc_2",
    title: "The Crossroads: Choose Your Path",
    kicker: "STAGE 2 · RECRUITMENT PROCESS",
    envKey: "home_living",
    mood: "indoor_warm",
    cameraShot: "two_shot",
    cast: [
      { id: "protagonist", role: "a", state: "talk" },
      { id: "mum", role: "b", state: "talk" },
      { id: "scout_elena", role: "c", state: "idle" }
    ],
    beats: [
      { speaker: "Mum", shot: "ots_a", actor: "b", anim: "talk", text: "We are not choosing a brochure. Look at tuition coverage, schooling, housing, and who is looking after you when winter hits." },
      { speaker: "Elena Morales", shot: "ots_b", actor: "c", anim: "talk", text: "Westbridge Prep (USA) offers full boarding, varsity exposure, and strict grade checks. Valencia Bastion (Spain) offers European club tactics and academy schooling. Or you stay home and anchor your club here." }
    ],
    choices: [
      { label: "Negotiate & Commit: Westbridge Preparatory Academy (USA)", effects: { rep: 5, fame: 4 }, route: "westbridge", worldId: "westbridge", advanceTo: 3 },
      { label: "Commit: Valencia Bastion Basket Academy (Spain)", effects: { iq: 3, rep: 5 }, route: "spain", worldId: "spain", advanceTo: 3 },
      { label: "Stay Home: Build at Home Club & Prove Yourself Locally", effects: { rel_mum: 2, rel_bestfriend: 2, rep: 3 }, route: "home_route", worldId: "home_route", advanceTo: 3 }
    ]
  },
  {
    stage: 3,
    id: "arc_3",
    title: "The Conversation at Home",
    kicker: "STAGE 3 · FAMILY TABLE",
    envKey: "home_living",
    mood: "indoor_warm",
    cameraShot: "two_shot",
    cast: [
      { id: "protagonist", role: "a", state: "talk" },
      { id: "mum", role: "b", state: "talk" },
      { id: "closefriend", role: "c", state: "idle" }
    ],
    beats: [
      { speaker: "Mum", shot: "closeup", actor: "b", anim: "talk", text: (G) => G.story.route === "home_route" ? "Staying home isn't playing safe—not if you train twice as hard and keep every promise to your studies." : "A boarding bag doesn't change who raised you. Promise me one thing: you never disappear on your classes or on your voice back home." },
      { speaker: "Amara Okafor", shot: "ots_a", actor: "c", anim: "talk", text: "Half the neighborhood thinks talent alone buys tomorrow. Prove them wrong with habits." }
    ],
    choices: [
      { label: "Promise Mum weekly calls and above-average grades", effects: { rel_mum: 2, academics: 3 }, flag: { promisedMum: true }, advanceTo: 4 },
      { label: "Promise to keep Darius and Amara close no matter the distance", effects: { rel_bestfriend: 2, rel_closefriend: 2 }, flag: { promisedFriends: true }, advanceTo: 4 }
    ]
  },
  {
    stage: 4,
    id: "arc_4",
    title: "Departure",
    kicker: "STAGE 4 · THRESHOLD",
    envKey: "town_center",
    mood: "morning",
    cameraShot: "wide",
    cast: [
      { id: "protagonist", role: "a", state: "idle" },
      { id: "bestfriend", role: "b", state: "talk" },
      { id: "mum", role: "c", state: "idle" }
    ],
    beats: [
      { speaker: "NARRATOR", shot: "establishing", text: (G) => G.story.route === "home_route" ? `Morning breaks over ${G.player.hometown}. While peers scatter, you lace up for senior club pre-season on familiar ground.` : `Early mist hangs outside the terminal. One duffel bag, a passport sleeve, and a ticket toward ${G.story.route === "spain" ? "Valencia, Spain" : "New England, USA"}.` },
      { speaker: "Darius Cole", shot: "two_shot", actor: "b", anim: "talk", text: (G) => G.story.route === "home_route" ? "Good—we're running this city together first." : "Don't come back sounding like you forgot where your jumper was built. Text when you land." }
    ],
    choices: [
      { label: "Step forward ready for whatever waits ahead", effects: { stamina: 2, confidence: 2 }, advanceTo: 5 }
    ]
  },
  {
    stage: 5,
    id: "arc_5",
    title: "Arrival",
    kicker: "STAGE 5 · NEW GROUND",
    envKey: "campus_exterior",
    mood: "afternoon",
    cameraShot: "establishing",
    cast: [
      { id: "protagonist", role: "a", state: "walk" },
      { id: "camila", role: "b", state: "idle" }
    ],
    beats: [
      { speaker: "NARRATOR", shot: "establishing", text: (G) => G.story.route === "spain" ? "Terracotta facades and palm shade frame the Valencia Bastion courtyard. Spanish chatter mixes with bouncing basketballs beyond the archway." : G.story.route === "home_route" ? "Monday morning at the club complex hits differently now that your decision is public." : "Red brick towers and autumn maples overlook Westbridge Preparatory Academy. Students cross the quad in navy blazers as varsity banners hang above the gym doors." },
      { speaker: "NARRATOR", shot: "wide", text: "For the first time, nobody here owes you minutes because of last month's trophy." }
    ],
    choices: [
      { label: "Take in the campus before checking into your room", effects: { iq: 1, rep: 2 }, advanceTo: 6 },
      { label: "Head straight to settle in and unpack your gear", effects: { energy: 5 }, advanceTo: 6 }
    ]
  },
  {
    stage: 6,
    id: "arc_6",
    title: "First Impressions & Roommates",
    kicker: "STAGE 6 · RESIDENCE",
    envKey: "dorm",
    mood: "evening",
    cameraShot: "two_shot",
    castByRoute: {
      westbridge: [{ id: "protagonist", role: "a", state: "talk" }, { id: "noah", role: "b", state: "laugh" }],
      spain: [{ id: "protagonist", role: "a", state: "talk" }, { id: "lucia", role: "b", state: "talk" }],
      home_route: [{ id: "protagonist", role: "a", state: "talk" }, { id: "malik", role: "b", state: "talk" }]
    },
    beats: [
      { speaker: (G) => G.story.route === "spain" ? "Lucía Fernández" : G.story.route === "home_route" ? "Malik Johnson" : "Noah Bennett", shot: "ots_a", actor: "b", anim: "talk", text: (G) => G.story.route === "spain" ? "Welcome to Valencia. Classes start at eight-thirty, film room at four. Keep your metro pass close and ask if the Spanish moves too fast." : G.story.route === "home_route" ? "Heard you turned down planes to stay here. Respect—just don't expect me to go easy in evening runs." : "Window bunk's yours. Rule one: Thorne checks attendance spreadsheets every Friday. Rule two: Jaden already told half the dorm no sophomore's taking his spot." }
    ],
    choices: [
      { label: "Keep it humble—ask what to expect in week one", effects: { rel_noah: 2, rel_lucia: 2, rel_malik: 2 }, advanceTo: 7 },
      { label: "Smile calmly—say your work on the court will introduce itself", effects: { confidence: 2, rel_noah: 1 }, advanceTo: 7 }
    ]
  },
  {
    stage: 7,
    id: "arc_7",
    title: "The First Evaluation",
    kicker: "STAGE 7 · OPEN GYM TRYOUT",
    envKey: "gym",
    mood: "indoor_gym",
    cameraShot: "court_wide",
    castByRoute: {
      westbridge: [{ id: "protagonist", role: "a", state: "dribble" }, { id: "marcus", role: "b", state: "talk" }, { id: "jaden", role: "c", state: "defend" }],
      spain: [{ id: "protagonist", role: "a", state: "dribble" }, { id: "mateo", role: "b", state: "talk" }],
      home_route: [{ id: "protagonist", role: "a", state: "dribble" }, { id: "coach_home", role: "b", state: "talk" }, { id: "malik", role: "c", state: "defend" }]
    },
    beats: [
      { speaker: (G) => G.story.route === "spain" ? "Coach Mateo Navarro" : G.story.route === "home_route" ? "Coach Marcus Reed" : "Coach Marcus Thorne", shot: "wide", actor: "b", anim: "talk", text: "Forget mixtapes. Five possessions, full court. Show me help rotations, talk on screens, and make the next right read." }
    ],
    choices: [
      { label: "Run a live 3D evaluation scrimmage now", effects: { coachTrust: 5 }, nextAction: "launch_eval", advanceTo: 8 },
      { label: "Focus on communication & locking down the perimeter", effects: { defense: 3, iq: 2, coachTrust: 6 }, advanceTo: 8 }
    ]
  },
  {
    stage: 8,
    id: "arc_8",
    title: "First Day of Classes",
    kicker: "STAGE 8 · ACADEMIC STANDARDS",
    envKey: "classroom",
    mood: "indoor_warm",
    cameraShot: "wide",
    cast: [
      { id: "protagonist", role: "a", state: "sit" },
      { id: "camila", role: "b", state: "sit" }
    ],
    beats: [
      { speaker: "NARRATOR", shot: "establishing", text: "Eight a.m. literature & analytics hits harder than jet lag. If grades slip below 55, basketball eligibility freezes automatically." },
      { speaker: "Camila Silva", shot: "ots_a", actor: "b", anim: "talk", text: (G) => G.story.route === "spain" ? "Need notes from yesterday's seminar? Nobody survives first week alone." : "You looked half-asleep until the coach's eligibility memo went on the board. Want the reading outline?" }
    ],
    choices: [
      { label: "Take detailed notes and accept the study outline", effects: { academics: 4, rel_camila: 2, rel_lucia: 2 }, tone: "academic_focus", advanceTo: 9 },
      { label: "Thank them, skim fast, and save energy for afternoon gym", effects: { energy: 4, academics: 1 }, advanceTo: 9 }
    ]
  },
  {
    stage: 9,
    id: "arc_9",
    title: "The Student Circle",
    kicker: "STAGE 9 · CAMPUS LIFE",
    envKey: "cafeteria",
    mood: "indoor_warm",
    cameraShot: "two_shot",
    cast: [
      { id: "protagonist", role: "a", state: "talk" },
      { id: "leo", role: "b", state: "talk" },
      { id: "camila", role: "c", state: "laugh" }
    ],
    beats: [
      { speaker: "Leo Bennett", shot: "two_shot", actor: "b", anim: "talk", text: (G) => `Every transfer who walks in gets turned into a rumor by Friday. What are you actually chasing this year, ${G.player.name}?` },
      { speaker: "Camila Silva", shot: "closeup", actor: "c", anim: "talk", text: "Careful—Leo quotes people verbatim when he likes an answer." }
    ],
    choices: [
      { label: "Earn a rotation spot, keep my grades clean, and stay grounded", effects: { rep: 3, coachTrust: 3, rel_camila: 1, rel_leo: 2 }, advanceTo: 10 },
      { label: "Outwork everyone in the building until nobody doubts why I'm here", effects: { fame: 4, confidence: 2, rel_leo: 1 }, advanceTo: 10 }
    ]
  },
  {
    stage: 10,
    id: "arc_10",
    title: "Rotation Battles",
    kicker: "STAGE 10 · DEPTH CHART",
    envKey: "outdoor_court",
    mood: "afternoon",
    cameraShot: "two_shot",
    castByRoute: {
      westbridge: [{ id: "protagonist", role: "a", state: "talk" }, { id: "jaden", role: "b", state: "argue" }],
      spain: [{ id: "protagonist", role: "a", state: "talk" }, { id: "mateo", role: "b", state: "talk" }],
      home_route: [{ id: "protagonist", role: "a", state: "talk" }, { id: "malik", role: "b", state: "argue" }]
    },
    beats: [
      { speaker: (G) => G.story.route === "home_route" ? "Malik Johnson" : G.story.route === "spain" ? "Coach Mateo Navarro" : "Jaden Brooks", shot: "ots_a", actor: "b", anim: "argue", text: (G) => G.story.route === "spain" ? "You held the ball two seconds too long on weakside switches. Here, the team moves before you dribble." : "Coach bumped you into the second-unit closing lineup after one week. Don't get comfortable—we run blacktop first-to-11 right now if you think you earned it." }
    ],
    choices: [
      { label: "Step onto the blacktop—settle it first to 11, win by 2", effects: { rel_jaden: 1, rel_malik: 1 }, nextAction: "launch_pickup", advanceTo: 11 },
      { label: "Pass the test with composure: offer to drill together after practice", effects: { teamplay: 3, rel_jaden: 3, rel_malik: 2, coachTrust: 4 }, advanceTo: 11 }
    ]
  },
  {
    stage: 11,
    id: "arc_11",
    title: "After Dark",
    kicker: "STAGE 11 · SOCIAL PRESSURE",
    envKey: "town_center",
    mood: "night",
    cameraShot: "wide",
    cast: [
      { id: "protagonist", role: "a", state: "talk" },
      { id: "toby", role: "b", state: "laugh" },
      { id: "camila", role: "c", state: "idle" }
    ],
    beats: [
      { speaker: "Toby Vance", shot: "ots_a", actor: "b", anim: "laugh", text: "Half the varsity table is downstairs. Forget curfew—one appearance keeps your name moving on Legacy Social all week." },
      { speaker: "NARRATOR", shot: "medium", actor: "a", text: "Your phone buzzes with a reminder: early morning film starts at 7:15 AM." }
    ],
    choices: [
      { label: "Stay forty minutes, say hello with water, and head back before curfew", effects: { fame: 2, rep: 3, rel_camila: 1, coachTrust: 2 }, advanceTo: 12 },
      { label: "Turn it down cleanly—extra rest and morning shots matter more", effects: { energy: 10, stamina: 2, coachTrust: 4, academics: 2 }, advanceTo: 12 },
      { label: "Stay out late—ride the hype and soak up the spotlight", effects: { fame: 6, energy: -15, coachTrust: -5, academics: -3 }, flag: { brokeCurfew: true }, advanceTo: 12 }
    ]
  },
  {
    stage: 12,
    id: "arc_12",
    title: "When the Room Gets Smaller",
    kicker: "STAGE 12 · MIDSEASON FRICTION",
    envKey: "hallway",
    mood: "indoor_warm",
    cameraShot: "ots_a",
    castByRoute: {
      westbridge: [{ id: "protagonist", role: "a", state: "talk" }, { id: "jaden", role: "b", state: "argue" }],
      spain: [{ id: "protagonist", role: "a", state: "talk" }, { id: "lucia", role: "b", state: "talk" }],
      home_route: [{ id: "protagonist", role: "a", state: "talk" }, { id: "bestfriend", role: "b", state: "talk" }]
    },
    beats: [
      { speaker: (G) => G.story.route === "westbridge" ? "Jaden Brooks" : G.story.route === "spain" ? "Lucía Fernández" : "Darius Cole", shot: "closeup", actor: "b", anim: "argue", text: (G) => G.flags?.brokeCurfew ? "Coaches noticed you dragged your feet at 7:15 film after last night's photos hit the feed. You can't talk discipline and move reckless." : "Midseason fatigue is hitting everyone. People are whispering about touches and scout minutes—where is your head at?" }
    ],
    choices: [
      { label: "Own your mistakes directly and commit to sharing the floor", effects: { teamplay: 3, rep: 4, rel_jaden: 3, rel_bestfriend: 2, coachTrust: 5 }, advanceTo: 13 },
      { label: "Keep it sharp—tell them only wins and film solve locker-room noise", effects: { confidence: 3, iq: 2, coachTrust: 2 }, advanceTo: 13 }
    ]
  },
  {
    stage: 13,
    id: "arc_13",
    title: "Winter Break",
    kicker: "STAGE 13 · DECEMBER REFLECTION",
    envKey: "dorm",
    mood: "night",
    cameraShot: "medium",
    cast: [
      { id: "protagonist", role: "a", state: "sit" },
      { id: "noah", role: "b", state: "talk" }
    ],
    beats: [
      { speaker: "NARRATOR", shot: "establishing", text: "December settles quietly across the hallways. Snow dust or cool Mediterranean wind—either way, the first half of Arc 1 is in the books." },
      { speaker: "Noah Bennett", shot: "two_shot", actor: "b", anim: "talk", text: (G) => `You look different than the kid who carried one duffel up the stairs in September, ${G.player.name}. Ready for second semester?` }
    ],
    choices: [
      { label: "Call Mum & Darius to check in before the holiday gym sessions", effects: { rel_mum: 3, rel_bestfriend: 2, energy: 8 }, advanceTo: 14 },
      { label: "Lock into empty-gym film and shooting reps over break", effects: { shooting: 3, iq: 2, coachTrust: 4 }, advanceTo: 14 }
    ]
  },
  {
    stage: 14,
    id: "arc_14",
    title: "Second Semester",
    kicker: "STAGE 14 · JANUARY RESET",
    envKey: "hallway",
    mood: "morning",
    cameraShot: "wide",
    cast: [
      { id: "protagonist", role: "a", state: "walk" },
      { id: "camila", role: "b", state: "talk" },
      { id: "noah", role: "c", state: "idle" }
    ],
    beats: [
      { speaker: "Camila Silva", shot: "two_shot", actor: "b", anim: "talk", text: "January always separates who was hyped in October from who actually belongs here. Everyone's watching tournament seeding now." }
    ],
    choices: [
      { label: "Raise both classroom standards and defensive intensity", effects: { academics: 3, defense: 2, coachTrust: 3 }, advanceTo: 15 }
    ]
  },
  {
    stage: 15,
    id: "arc_15",
    title: "A Scout in the Stands",
    kicker: "STAGE 15 · SHOWCASE NIGHT",
    envKey: "gym",
    mood: "indoor_gym",
    cameraShot: "court_wide",
    cast: [
      { id: "protagonist", role: "a", state: "dribble" },
      { id: "scout_elena", role: "b", state: "talk" },
      { id: "marcus", role: "c", state: "idle" }
    ],
    beats: [
      { speaker: "Elena Morales", shot: "medium", actor: "b", anim: "talk", text: "Second look. This time I'm watching how you respond when the other team takes away your favorite spot." }
    ],
    choices: [
      { label: "Tip off the 3D Showcase Game right now", effects: { fame: 4, rep: 4 }, nextAction: "launch_showcase", advanceTo: 16 },
      { label: "Play poised off-ball basketball and anchor the win", effects: { iq: 3, teamplay: 3, coachTrust: 5 }, advanceTo: 16 }
    ]
  },
  {
    stage: 16,
    id: "arc_16",
    title: "The Final Stretch",
    kicker: "STAGE 16 · SPRING PUSH",
    envKey: "training_facility",
    mood: "indoor_gym",
    cameraShot: "two_shot",
    cast: [
      { id: "protagonist", role: "a", state: "train" },
      { id: "marcus", role: "b", state: "talk" }
    ],
    beats: [
      { speaker: (G) => G.story.route === "spain" ? "Coach Mateo Navarro" : G.story.route === "home_route" ? "Coach Marcus Reed" : "Coach Marcus Thorne", shot: "ots_a", actor: "b", anim: "talk", text: "Legs are heavy in April. Everybody's hurt a little. Great players organize the huddle when their shot isn't falling." }
    ],
    choices: [
      { label: "Lead extra film & recovery with the bench group", effects: { teamplay: 3, stamina: 3, coachTrust: 5 }, advanceTo: 17 },
      { label: "Push conditioning peak for playoff minutes", effects: { speed: 2, stamina: 3, finishing: 2 }, advanceTo: 17 }
    ]
  },
  {
    stage: 17,
    id: "arc_17",
    title: "Exams & Finals Overlap",
    kicker: "STAGE 17 · MAY PRESSURE",
    envKey: "classroom",
    mood: "indoor_warm",
    cameraShot: "two_shot",
    cast: [
      { id: "protagonist", role: "a", state: "sit" },
      { id: "noah", role: "b", state: "talk" },
      { id: "camila", role: "c", state: "sit" }
    ],
    beats: [
      { speaker: "Noah Bennett", shot: "two_shot", actor: "b", anim: "talk", text: "Finals week and regional playoffs landed in the same seventy-two hours. Pick how you split your sleep." }
    ],
    choices: [
      { label: "All-night study circle with Noah & Camila—protect eligibility", effects: { academics: 6, energy: -8, rel_noah: 2, rel_camila: 2 }, advanceTo: 18 },
      { label: "Balanced schedule—clean outlines, early sleep, steady gym focus", effects: { academics: 4, stamina: 2, iq: 2 }, advanceTo: 18 }
    ]
  },
  {
    stage: 18,
    id: "arc_18",
    title: "The Year-End Review",
    kicker: "STAGE 18 · JUNE EVALUATION",
    envKey: "gym",
    mood: "indoor_gym",
    cameraShot: "ots_a",
    castByRoute: {
      westbridge: [{ id: "protagonist", role: "a", state: "talk" }, { id: "marcus", role: "b", state: "talk" }, { id: "scout_elena", role: "c", state: "idle" }],
      spain: [{ id: "protagonist", role: "a", state: "talk" }, { id: "mateo", role: "b", state: "talk" }, { id: "scout_elena", role: "c", state: "idle" }],
      home_route: [{ id: "protagonist", role: "a", state: "talk" }, { id: "coach_home", role: "b", state: "talk" }, { id: "scout_elena", role: "c", state: "idle" }]
    },
    beats: [
      { speaker: (G) => G.story.route === "spain" ? "Coach Mateo Navarro" : G.story.route === "home_route" ? "Coach Marcus Reed" : "Coach Marcus Thorne", shot: "closeup", actor: "b", anim: "talk", text: (G) => `You walked in at sixteen with raw tools. Leaving year one with ${G.career.wins} wins, a ${Math.round((G.school.grades.math + G.school.grades.english + G.school.grades.science) / 3)} academic average, and real trust in this room.` }
    ],
    choices: [
      { label: "Receive your Year-One Standing & step onto the June sunset quad", effects: { rep: 5, legacy: 10 }, advanceTo: 19 }
    ]
  },
  {
    stage: 19,
    id: "arc_19",
    title: "Chapter Complete: Year One Done",
    kicker: "ARC 1 FINALE · JUNE",
    envKey: "campus_exterior",
    mood: "afternoon",
    cameraShot: "establishing",
    cast: [
      { id: "protagonist", role: "a", state: "celebrate" },
      { id: "camila", role: "b", state: "laugh" },
      { id: "noah", role: "c", state: "talk" }
    ],
    beats: [
      { speaker: "NARRATOR", shot: "establishing", text: "Warm June light stretches across the courtyard. Packing crates rest near the steps—not an ending, just the ground floor of everything that comes next." }
    ],
    choices: [
      { label: "Open Arc 1 Year-End Completion Report", effects: { legacy: 15 }, nextAction: "finish_arc1" }
    ]
  }
];
