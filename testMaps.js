import { ALL_HMS, EXPLORE } from "@/test-map/shared.js";

const KANTO_FLAGS = {
    ...ALL_HMS,
    has_bike: true,
    has_boulderbadge: true, has_cascadebadge: true, has_thunderbadge: true, has_rainbowbadge: true,
    has_soulbadge: true, has_marshbadge: true, has_volcanobadge: true, has_earthbadge: true,
};
const KANTO_KIT = {
    party: [
        { species: 9, level: 60, moves: ["SURF", "DIVE", "WATERFALL", "STRENGTH"] },
        { species: 18, level: 50, moves: ["FLY", "WING_ATTACK"] },
        { species: 47, level: 50, moves: ["CUT", "ROCK_SMASH", "FLASH"] },
    ],
    bag: { town_map: 1 },
};

/** Kanto's scenarios in the map test harness (character's src/test-map/maps.js, which says what each field does). */
export default [
    {
        category: "Kanto Gyms",
        // In at the front door, with the badges of the gyms before it and a party of about its leader's level.
        maps: [
            {
                id: "gym-pewter", scene: "KantoPewterGym", town: "Pewter", leader: "BROCK", badge: "boulder", color: "#57534e",
                playerLocation: { x: 6, y: 13 },
                text: "One trainer on the way up. The guide by the door offers to help.",
                party: [{ species: 1, level: 14 }, { species: 16, level: 12 }],
            },
            {
                id: "gym-cerulean", scene: "KantoCeruleanGym", town: "Cerulean", leader: "MISTY", badge: "cascade", color: "#0c4a6e",
                playerLocation: { x: 8, y: 17 },
                text: "Two trainers on the walkways over the pool.",
                party: [{ species: 2, level: 22 }, { species: 25, level: 21 }],
            },
            {
                id: "gym-vermilion", scene: "KantoVermilionGym", town: "Vermilion", leader: "LT. SURGE", badge: "thunder", color: "#713f12",
                playerLocation: { x: 5, y: 18 },
                text: "Three trainers. Two switches hidden in the bins next to each other open the laser door; they move each launch.",
                party: [{ species: 50, level: 25 }, { species: 2, level: 25 }],
                game: { seed: Math.floor(Math.random() * 0x100000000) >>> 0 },
            },
            {
                id: "gym-celadon", scene: "KantoCeladonGym", town: "Celadon", leader: "ERIKA", badge: "rainbow", color: "#14532d",
                playerLocation: { x: 6, y: 17 },
                text: "Seven trainers. Small trees to CUT stand in the way.",
                party: [{ species: 5, level: 31 }, { species: 17, level: 30 }],
                flags: { has_cut: true },
            },
            {
                id: "gym-fuchsia", scene: "KantoFushsiaGym", town: "Fuchsia", leader: "KOGA", badge: "soul", color: "#581c87",
                playerLocation: { x: 7, y: 20 },
                text: "Six trainers among invisible walls. Four of them are in disguise until they battle.",
                party: [{ species: 65, level: 43 }, { species: 6, level: 43 }],
            },
            {
                id: "gym-saffron", scene: "KantoSaffronGym", town: "Saffron", leader: "SABRINA", badge: "marsh", color: "#831843",
                playerLocation: { x: 14, y: 22 },
                text: "Seven trainers, in rooms joined by warp pads.",
                party: [{ species: 143, level: 45 }, { species: 6, level: 45 }],
            },
            {
                id: "gym-cinnabar", scene: "KantoCinnabarGym", town: "Cinnabar", leader: "BLAINE", badge: "volcano", color: "#7f1d1d",
                playerLocation: { x: 25, y: 22 },
                text: "Seven trainers. A quiz machine by each door: right opens it, wrong is a battle that opens it.",
                party: [{ species: 9, level: 48 }, { species: 34, level: 47 }],
            },
            {
                id: "gym-viridian", scene: "KantoViridianGym", town: "Viridian", leader: "GIOVANNI", badge: "earth", color: "#365314",
                playerLocation: { x: 17, y: 21 },
                text: "Eight trainers, and arrow tiles that send you spinning.",
                party: [{ species: 9, level: 50 }, { species: 131, level: 50 }],
            },
        ].map(({ town, leader, badge, text, party, flags, game, ...gym }, i, gyms) => ({
            ...gym,
            title: `${town} Gym — ${leader}`,
            description: `${text} Beating ${leader} gives the badge and the TM.`,
            tags: ["indoor", "gym", "trainers"],
            state: {
                flags: {
                    has_pokemon: true,
                    ...flags,
                    ...Object.fromEntries(gyms.map((g, n) => [`has_${g.badge}badge`, n < i])),
                },
                kit: { party, bag: { full_restore: 5, revive: 3 } },
                ...(game && { game }),
            },
        })),
    },
    {
        category: "Kanto Story",
        maps: [
            {
                id: "trade",
                scene: "KantoRoute2House",
                title: "In-Game Trade",
                description:
                    "The boy just above you wants an Abra for his Mr. Mime, MIMIEN. Turn up and talk to him, say YES and choose Abra (Bulbasaur is refused) to see the trade animation. Talk to him again afterwards for his thanks. With Skip Animations on (Options → Battle) the new Pokémon is shown at once.",
                color: "#1d4ed8",
                tags: ["trade", "npcs", "animation"],
                state: {
                    flags: { has_pokemon: true },
                    kit: { party: [{ species: 63, level: 14 }, { species: 1, level: 15 }] },
                },
                playerLocation: { x: 7, y: 3, charLayer: "ground" },
            },
            {
                id: "kanto-intro",
                scene: "KantoIntro",
                title: "Oak's Welcome",
                description:
                    "What a new game in Kanto starts with: which of the four you are, your name and your rival's, then your room.",
                color: "#1e3a5f",
                tags: ["story", "intro"],
                state: {
                    flags: { has_pokemon: false },
                    startData: { startScene: "KantoHeroHouseF2", startData: { playerLocation: {} } },
                },
            },
            {
                id: "hall-of-fame",
                scene: "KantoPokemonLeagueHallOfFame",
                title: "Entering the Hall of Fame",
                description:
                    "In at the door with a winning team: Oak's speech, the party's balls in the machine, the ceremony, then the credits. Nothing is saved.",
                color: "#78350f",
                tags: ["story", "hall of fame", "credits"],
                state: {
                    flags: { has_pokemon: true },
                    kit: { party: [6, 3, 9, 25, 143, 149].map(species => ({ species, level: 60 })) },
                    startData: { warpLocationName: "PokemonLeagueHallOfFameW0" },
                },
            },
            {
                id: "changing-weather",
                scene: "KantoWorld",
                title: "Changing Weather",
                description:
                    "All of Kanto with weather that changes every two hours, area by area. The Town Map in the bag shows it over the routes.",
                color: "#0f766e",
                tags: ["weather", "town map", "rules"],
                rules: { owWeather: "changing" },
                state: {
                    flags: { has_pokemon: true },
                    kit: { bag: { town_map: 1 } },
                },
            },
        ],
    },
    {
        category: "Kanto",
        maps: [
            {
                id: "kanto-explore",
                scene: "KantoWorld",
                title: "Explore Kanto",
                description:
                    "All of Kanto, from PALLET TOWN. Click a tile to go there. No wild Pokémon, and no trainer comes over, in buildings and caves as well. Every badge and HM; the rivals on the way are beaten. The Town Map is in the bag.",
                color: "#0f766e",
                tags: ["kanto", "overworld", "click to move", "town map", "no encounters", "no trainers"],
                playerLocation: { map: "KantoWorld", x: 86, y: 274, charLayer: "ground" },
                ...EXPLORE,
                state: {
                    flags: {
                        ...KANTO_FLAGS,
                        // The rivals who wait for the player come by a trigger, not by sight.
                        defeated_rival_route22_early: true, defeated_rival_cerulean: true, defeated_rival_ss_anne: true,
                        defeated_rival_pokemon_tower: true, defeated_rival_silph: true, defeated_rival_route22_late: true,
                    },
                    kit: KANTO_KIT,
                },
            },
            {
                scene: "Kanto",
                title: "Kanto Overworld",
                description:
                    "Main Kanto region overworld. Tests large maps, outdoor encounters, and multi-area navigation.",
                color: "#1e3a5f",
                tags: ["overworld", "encounters", "large"],
                state: {
                    flags: {
                        has_pokemon: false,
                        has_pokedex: false,
                        has_running_shoes: false,
                        has_bike: false,
                        has_cut: false,
                    },
                },
            },
            {
                scene: "KantoHeroHouseF1",
                title: "Hero's House — F1",
                description:
                    "Interior of the player's house, ground floor. Tests indoor warp to F2.",
                color: "#4c1d95",
                tags: ["indoor", "warp"],
                state: {
                    flags: {
                        has_pokemon: false,
                    },
                },
            },
            {
                scene: "KantoHeroHouseF2",
                title: "Hero's House — F2",
                description:
                    "Interior of the player's house, second floor. Tests staircase warp return.",
                color: "#4c1d95",
                tags: ["indoor", "warp"],
                state: {
                    flags: {
                        has_pokemon: false,
                    },
                },
            },
            {
                scene: "KantoProfessorLab",
                title: "Professor's Lab",
                description:
                    "Professor Oak's lab interior. Tests NPC interactions and lab-to-overworld warp.",
                color: "#1e3a5f",
                tags: ["indoor", "npcs", "warp"],
                state: {
                    flags: {
                        has_pokemon: false,
                        has_pokedex: false,
                    },
                },
            },
            {
                scene: "KantoViridianCity",
                title: "Viridian City — Catching Tutorial",
                description:
                    "Talk to the old man (battle_tutor) to watch the fully auto-played catching demo. Tests tutorial / force_catch / scripted_actions / player_override — party, bag, and Pokédex must stay untouched afterwards.",
                color: "#166534",
                tags: ["tutorial", "battle", "scripted"],
                state: {
                    flags: {
                        has_pokemon: true,
                        has_pokedex: true,
                    },
                },
            },
            // Each floor from its stairs (1F from the front door). Going between floors keeps the wild Pokémon away.
            ...[
                ["mansion-f1", "KantoPokemonMansionF1", "1F", { x: 8, y: 32 }, "In at the front door. A statue's switch swaps the doors on every floor; the way to the basement is reached by falling from 3F."],
                ["mansion-f2", "KantoPokemonMansionF2", "2F", { x: 6, y: 15 }, "At the stairs from 1F, with a switch statue just to the west."],
                ["mansion-f3", "KantoPokemonMansionF3", "3F", { x: 11, y: 12 }, "At the stairs from 2F. The broken floor to the south-east drops you to 1F or 2F."],
                ["mansion-b1f", "KantoPokemonMansionBF1", "B1F", { x: 34, y: 30 }, "At the stairs from 1F, with two switch statues. The SECRET KEY is in the north-west."],
            ].map(([id, scene, floor, playerLocation, description]) => ({
                id,
                scene,
                title: `Pokémon Mansion — ${floor}`,
                description: `${description} No wild Pokémon; the trainers do battle.`,
                color: "#7c2d12",
                tags: ["indoor", "puzzle", "trainers", "no encounters"],
                state: {
                    flags: { has_pokemon: true, pokemon_mansion_switch_state: false },
                    kit: { party: [{ species: 9, level: 50 }, { species: 25, level: 50 }], bag: { full_restore: 5, escape_rope: 1 } },
                },
                rules: { owEncounters: false },
                debug: { noEncounters: true },
                playerLocation,
            })),
        ],
    },
];
