// config.js — game-wide constants. Change the world here.
window.G = window.G || {};
G.CONFIG = {
  WORLD_LENGTH: 5230,        // world units from the start edge (0) to the end edge
  IGLOO_X: 3330,             // x of the igloo entrance — the goal; the hero cannot walk past it
  HERO_START_X: 0,           // computed in main.js so the hero starts at the left edge of the world
  HERO_MARGIN: 60,           // how close to the start edge the hero may walk
  HERO_SCALE: 0.65,          // size of the penguin
  HERO_HOME: 0.18,           // when the camera is following, the hero sits this fraction of the screen width left of centre
  WALK_SPEED: 260,           // world units per second
  ICEBERG_X: 1080,            // left foot of the slidable iceberg
  POOL_X: 2050, POOL_W: 130, // the hole in the ice at the bottom of the slide: the way into the sea
  SEA_LENGTH: 1800,
  SEAHOUSE_PRICE: 50, SEAHOUSE_X: 1330, SEAHOUSE_NEXT: 480,   // the underwater house; playing together the guest's house stands this much further on (the sea grows by the same)
  PLAY_X: 2550,              // the playground (trampoline at PLAY_X + 70, slide from PLAY_X + 200): between the Stadt sign and the igloo
  CITY_SIGN_X: 2370,         // the "Stadt" signpost in the ice world (opposite side of the hole, towards the igloo)
  MOUNTAIN_X: 4030,          // the high mountain behind the igloo: its top plateau is only reachable by hopping over stones
  WOOD_X: [4796, 4868, 4940, 5012, 5084, 5156],             // 6 logs lying on the mountain plateau
  HOUSE_FULL: 15,            // the house grows a little inside with every piece of furniture and is full-grown with this many
  INSIDE_GROW: 450, INSIDE_UP: 90,     // full-grown: the room is this much longer and its ceiling this much higher
  INSIDE_LENGTH: 1050,        // the igloo inside: entrance door on the left, workbench, then the room with the furniture
  INSIDE_DOOR_X: 120,
  INSIDE_BENCH_X: 290,
  INSIDE_ROOM_X: 440,        // furniture starts here
  WOOD_RESPAWN_SEC: 60,      // collected logs lie there again after this long
  WOOD_PICKUP: 40,           // walk this close to pick one up
  SHOP_X: 2170,              // the toy & clothes shop (seal)
  SHOP_PRICE: 5,
  ROCKETS: [{ name: 'Kleine Rakete', price: 5 }, { name: 'Mittlere Rakete', price: 10 }, { name: 'Grosse Rakete', price: 15 }],   // New Year's rockets (fireworks.js), sold by the seal, as many as you like: items.rocket1 … rocket3
  DOCTOR_X: 300,             // the doctor's practice in the town
  HEART_SECONDS: 180,        // one heart is lost after this much play time
  CHICK_HUNGER_SECONDS: 300, // a chick must eat one fish within this much play time, otherwise it turns green ...
  CHICK_GREEN_SECONDS: 300,  // ... and dies after this much more play time (until then a fish still saves it)
  CHICK_FULL_SECONDS: 60,    // just fed: takes no other fish for this long
  MENU_PRICE: 5,             // a fish menu in the restaurant (refills one heart)
  POPCORN_PRICE: 5,
  DOCTOR_PRICE: 30,          // one visit to the doctor
  TRASH_LIMIT: 3,            // this much trash and the penguin should see the doctor
  TRASH_COUNT: 7,            // pieces of trash floating in the sea
  CINEMA_X: 2650,            // cinema building in the town
  RESTAURANT_X: 3150,        // fish restaurant
  FOYER_LENGTH: 1300, FOYER_EXIT_X: 140, FOYER_POPCORN_X: 480, FOYER_DOOR1_X: 800, FOYER_DOOR2_X: 1050,
  FILM_SPEED: 1,             // 1 = the films run at their normal speed
  HALL_LENGTH: 1100, HALL_EXIT_X: 120,
  STALL_X: 1400,             // the fish market stall in the town
  MOONSHOP_X: 1680,          // next to it: the fox changes moonstones into coins
  COINS_PER_MOONSTONE: 10,
  COINS_PER_FISH: 2,         // the polar bear pays this many coins per fish
  CATCH_RADIUS: 60,          // swim this close to a fish to catch it
  CITY_LENGTH: 4590,
  EGG_PRICE: 50, HOME_PRICE: 5,   // pet shop: an egg (hatches after 5 feedings), a mini house for one animal
  PETSHOP_X: 3490,           // the pet shop (empty inside for now), between the restaurant and the airport sign         // length of the polar town
  FOREST_X: 3860,            // the "Wald" signpost in the town (left of the airport sign)
  FOREST_LENGTH: 3800, STATION_X: { ice: 340, city: 790, forest: 700, airport: 600, woodmtn: 1850, magic: 420 }, POND_X: 2000, POND_HW: 250, OBS_X: 2780, WOODMTN_X: 3150, WOODMTN_LENGTH: 2300, OBS_LENGTH: 1100,       // the northern forest (outing spot)
  AIRPORT_X: 4040,           // the "Flugplatz" signpost in the town (right end)
  AIRPORT_LENGTH: 2200,
  DAY_SECONDS: 600, NIGHT_SECONDS: 300,   // day and night outdoors (daynight.js), seconds of play time
  SNOW_GAP_MIN: 60, SNOW_GAP_MAX: 180,   // seconds between two snowfalls (ice world and town only)
  SNOW_FIRST_MIN: 8, SNOW_FIRST_MAX: 20, // the first snowfall of a session starts this many seconds after arriving in the ice world / town
  SNOW_LEN_MIN: 20, SNOW_LEN_MAX: 40,    // how long one snowfall lasts, seconds
  TICKET_PRICE: 50,          // flight ticket to the South Sea (one trip there; the way back is free)
  FLIGHT_SECONDS: 8,         // length of the flight (can be skipped)
  BEACH_LENGTH: 3000,
  PARTY_X: 2400,             // centre of the beach party (dance floor)        // the South Sea beach      // the airfield
  CITY_BACK_X: 560,          // the "Eiswelt" signpost in the town (way back)
  SIGN_X: 720,               // the "Oberwelt" signpost on the sea floor (way back to the ice world)          // length of the underwater world
  HOLE_REACH: 260,           // how close the penguin must be to the hole to use it
  PEER_SERVER: null,         // two players: null = the free public PeerJS service; or { host, port, path, secure } of another one
  TRAMP_V: [1500, 2000, 2500],   // trampoline: speed of a normal bounce, then of the 1st and 2nd bounce with "up" held; the next one flies into space
  LAUNCH_SECONDS: 2.4,       // the flight up to the moon
  MOON_LENGTH: 2500, MOON_START_X: 560, MOON_ROCKET_X: 330, MOON_GRAVITY: 0.2, MOON_JUMP: 900,   // gravity as a part of the normal one, speed of a jump
  MOONSTONE_MINUTES: 10,     // on the moon: never more than one moonstone, the next one appears this long after the last one was picked up (real time)
  TREASURE_BEAR_X: 697, TREASURE_PAUSE_SECONDS: 600,   // the polar bear with the riddle (between the train and the iceberg); pause after a treasure was found
  DEER_X: 852, OWL_X: 1002, PHOTO_COINS: 10, PARCEL_COINS: 10,   // photo hunt and parcel post (quests.js): the two animals between the polar bear and the iceberg, coins per job
  // the magic school: places outside (scene-magic.js: lake with bridge, castle, flying field), how high the broom flies, rooms in the castle (scene-school.js)
  MAGIC_LENGTH: 5500, MAGIC_BARREL_X: 960, MAGIC_CRYSTAL_X: 1165, LAKE_X: 1800, CASTLE_X: 3080, BROOM_X: 4080, FIELD_RINGS: [[4420, 330], [4700, 520], [4980, 380], [5200, 640], [4560, 740]], MAGIC_BALLS_X: 5200, FLY_TOP: 880, FLY_CAM: 680,
  STAIR_WAIT: 11, STAIR_TURN: 2.4,      // stairwell: seconds until the stairs turn by themselves, seconds for one turn
  POTION_SECONDS: 120, FLITZ_COINS: 5, FLITZ_PAUSE: 12,   // how long a potion works (play time); coins for catching the winged ball, seconds until it is back
  WELCOME_SPEED: 90,         // gentle scroll on the welcome screen (loops)
};
