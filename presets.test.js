// Kanto's presets: its definition with the game's rule sets. gameDef.js helpers have their own tests (character's
// src/data/gameDef.test.js).
import { getGameDef, setGameDef, filterByAvailablePokemon, GEN_RANGES } from '@Data/gameDef.js';
import { Mechanics } from '@spriteworld/data';
import kanto from './gameDef.js';
import PRESETS from './presets.js';

const { classic, modern, nuzlocke, hardcore, randomizer } = PRESETS;

afterEach(() => setGameDef({}));

// ─── Shape every preset must have ─────────────────────────────────────────────

describe.each(Object.keys(PRESETS))('%s preset', (id) => {
  const def = PRESETS[id];

  test('has a name, a start scene and a start tile', () => {
    expect(typeof def.name).toBe('string');
    expect(def.name.length).toBeGreaterThan(0);
    expect(typeof def.overworldScene).toBe('string');
    expect(typeof def.startScene).toBe('string');
    expect(def.startTile).toEqual({ x: expect.any(Number), y: expect.any(Number), charLayer: expect.any(String) });
  });

  test('uses only known rule values', () => {
    expect(typeof def.catchFirstEncounter).toBe('boolean');
    expect(typeof def.permadeath).toBe('boolean');
    expect(typeof def.noBattleHealing).toBe('boolean');
    expect(['vanilla', 'random', '4random']).toContain(def.learnsets);
    expect(['vanilla', 'random', 'global']).toContain(def.encounterTables);
    expect(['vanilla', 'random', 'themed']).toContain(def.trainerRandomizer);
    expect(['vanilla', 'evolves', 'random']).toContain(def.starterRandomizer);
    expect(['vanilla', 'random']).toContain(def.staticRandomizer);
    expect(['vanilla', 'random']).toContain(def.giftRandomizer);
    expect(['vanilla', 'shuffle', 'random']).toContain(def.itemRandomizer);
    expect(typeof def.similarStrength).toBe('boolean');
    expect(typeof def.randomLegendaries).toBe('boolean');
    expect(typeof def.shakingGrass).toBe('boolean');
    expect(['off', 'on', 'always']).toContain(def.doubleEncounters);
    expect(typeof def.hordeEncounters).toBe('boolean');
    expect(typeof def.hordeCatchAny).toBe('boolean');
    expect(typeof def.ballButton).toBe('boolean');
    expect(typeof def.partyStatus).toBe('boolean');
    expect(['always', 'off', 'item']).toContain(def.routeTracker);
    expect(['always', 'off', 'item']).toContain(def.flyToRoutes);
    expect(typeof def.flyAnywhere).toBe('boolean');
    expect(['always', 'off', 'item']).toContain(def.jumpUpLedges);
    expect(['always', 'caught', 'level', 'off']).toContain(def.pokedexMoves);
    expect(typeof def.battleAsh).toBe('boolean');
    expect(typeof def.battleWind).toBe('boolean');
    expect(typeof def.battleStorm).toBe('boolean');
    expect(typeof def.battleFog).toBe('boolean');
    expect(typeof def.battleSnow).toBe('boolean');
    expect(typeof def.battleSandstorm).toBe('boolean');
    expect(typeof def.battleSun).toBe('boolean');
    expect(typeof def.battleRain).toBe('boolean');
    expect(typeof def.battleWeather).toBe('boolean');
    expect(typeof def.moveInfo).toBe('boolean');
    expect(typeof def.evolveFromParty).toBe('boolean');
    expect(typeof def.changeMoves).toBe('boolean');
    expect(typeof def.levelMatching).toBe('boolean');
    expect(['open', 'locked', 'cash']).toContain(def.pokemonCenters);
    expect(['off', 'ko', 'noKo']).toContain(def.overworldPoison);
    expect(['all', 'game']).toContain(def.wildAbilities);
    expect(['caught', 'always', 'never']).toContain(def.pokedexAbilities);
    expect(['always', 'caught', 'off']).toContain(def.moveEffectiveness);
    expect(['red', 'crystal', 'frlg', 'emerald', 'platinum', 'hgss']).toContain(def.encounterRules);
    expect(['off', 'map', 'changing']).toContain(def.owWeather);
    expect(['vanilla', 'random']).toContain(def.entranceRandomizer);
    expect(Object.keys(GEN_RANGES)).toContain(def.availablePokemon);
    expect(def.expRateMultiplier).toBeGreaterThan(0);
    expect(def.maxMoney).toBeGreaterThan(0);
    expect(def.maxLevel).toBeGreaterThan(0);
    expect(def.maxLevel).toBeLessThanOrEqual(100);
  });

  test('offers three starters from its species pool', () => {
    expect(def.starterMon).toHaveLength(3);
    const pool = filterByAvailablePokemon(def.starterMon.map(n => ({ nat_dex_id: n })), def.availablePokemon);
    expect(pool).toHaveLength(3);
  });

  test('can be made the active definition', () => {
    setGameDef(def);
    expect(getGameDef()).toMatchObject({
      id, name: def.name, catchFirstEncounter: def.catchFirstEncounter, permadeath: def.permadeath, learnsets: def.learnsets,
    });
  });
});

// ─── Kanto variants ───────────────────────────────────────────────────────────

/** The keys whose values differ between two definitions. */
const changedKeys = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => a[k] !== b[k]).sort();

describe('kanto variants', () => {
  test('nuzlocke is modern with the nuzlocke rules, the level cap and a name for everyone', () => {
    expect(changedKeys(modern, nuzlocke)).toEqual([
      'catchFirstEncounter', 'doubleEncounters', 'id', 'name', 'nicknameMode', 'overworldPoison', 'permadeath', 'playerLevelCap', 'rodsWork',
    ]);
    expect(nuzlocke).toMatchObject({ catchFirstEncounter: true, permadeath: true, playerLevelCap: true, nicknameMode: 'always' });
    expect(modern).toMatchObject({ catchFirstEncounter: false, permadeath: false });
  });

  test('hardcore is for good, locked and harder, and anything can be caught', () => {
    expect(hardcore).toMatchObject({
      permadeath: true, lockSettings: true, playerLevelCap: true, trainerLevels: 15, noBattleHealing: true, battleStyle: 'set',
      pokemonCenters: 'cash', catchFirstEncounter: false,
    });
    expect(hardcore.battleFeatures).toMatchObject({ expShare: 'hold-item', catchExp: false });
  });

  test('every preset but classic has the chart with Fairy', () => {
    const chart = def => def.battleFeatures.typeChart;
    expect(chart(classic)).toBe('gen2');
    expect([modern, nuzlocke, hardcore].map(chart)).toEqual(['modern', 'modern', 'modern']);
  });

  test('classic battles by Gen 3\'s rules, modern by the latest', () => {
    const differs = (def, gen) => Object.entries(def.battleFeatures).filter(([k, v]) => Mechanics.defaultFeatures(gen)[k] !== v).map(([k]) => k).sort();
    expect(differs(classic, 3)).toEqual(['blackoutMoney', 'pickupTable']); // FireRed's own, where Gen 3's are Emerald's
    expect(differs(modern, 9)).toEqual(['canTrainerMonBeShiny']);
  });

  test('randomizer is kanto with its Pokémon, moves and items random, and its warps and abilities as they were', () => {
    expect(changedKeys(kanto, randomizer)).toEqual([
      'abilityGens', 'abilityRandomizer', 'encounterTables', 'giftRandomizer', 'id', 'itemRandomizer', 'learnsets', 'moveGens', 'name',
      'owWeather', 'starterRandomizer', 'staticRandomizer', 'trainerRandomizer',
    ]);
    expect(randomizer).toMatchObject({ encounterTables: 'random', learnsets: '4random', entranceRandomizer: 'vanilla', abilityRandomizer: 'vanilla' });
    expect(kanto).toMatchObject({ encounterTables: 'vanilla', learnsets: 'vanilla', entranceRandomizer: 'vanilla' });
  });

  test('variants share kanto\'s world: same game, dex and start', () => {
    for (const def of Object.values(PRESETS)) {
      expect(def.owWeather).toBe(def === classic ? 'map' : 'changing');
      expect(def.game).toBe(kanto.game);
      expect(def.dex).toBe(kanto.dex);
      expect(def.startScene).toBe(kanto.startScene);
      expect(def.overworldScene).toBe(kanto.overworldScene);
    }
  });

  test('names are distinct', () => {
    const names = [kanto, ...Object.values(PRESETS)].map(d => d.name);
    expect(new Set(names).size).toBe(names.length);
  });
});
