import townMap from '@Worlds/kanto/townmap/kanto.json';
import { currentPlaceDetail } from '@Utilities/currentPlace.js';

jest.mock('@/store/index.js', () => ({ __esModule: true, default: { state: { game: { lastOutdoorLocation: { map: 'KantoWorld', x: 1, y: 1 } } } } }));
jest.mock('@Data/gameState.js', () => ({ gameState: { currentMap: 'KantoWorld', playerTile: { x: 1, y: 1 } } }));
jest.mock('@/worlds/registry.js', () => ({
  TOWN_MAPS: [{ world: 'kanto', data: jest.requireActual('@Worlds/kanto/townmap/kanto.json') }],
  MAP_REGISTRY: {}, WORLD_GAME_DEFS: { kanto: {} },
}));

/** The merged map's master-cell lookup, with the player outside at the middle of this zone. */
const outsideAt = (label) => {
  const [x, y, w, h] = townMap.zones.find(z => z.label.toUpperCase() === label).cell;
  return map => (map === 'KantoWorld' ? { x: x + (w >> 1), y: y + (h >> 1) } : null);
};

describe('currentPlaceDetail, in Kanto', () => {
  test.each([
    ['KantoWorld', 'ROUTE 9', 'ROUTE 9'],
    ['KantoSilphCoF7', 'SAFFRON CITY', 'SILPH CO 7F, SAFFRON CITY'],
    ['KantoCeladonGym', 'CELADON CITY', 'CELADON GYM'],
    ['KantoCeladonMansionF1', 'CELADON CITY', 'CELADON MANSION 1F'],
    ['KantoPokemonCenter', 'PEWTER CITY', 'POKéMON CENTER, PEWTER CITY'],
    ['KantoMtMoonBF2', 'ROUTE 4', 'MT MOON B2F'],
    ['KantoDiglettsCaveBF1', 'ROUTE 2', 'DIGLETTS CAVE B1F'],
    ['KantoPokemonMansionF2', 'CINNABAR ISLAND', 'POKéMON MANSION 2F'],
  ])('%s from %s is %s', (map, near, said) => {
    expect(currentPlaceDetail(map, outsideAt(near))).toBe(said);
  });

  test('a building whose town isn\'t known is only the building', () => {
    expect(currentPlaceDetail('KantoPokemonCenter', () => null)).toBe('POKéMON CENTER');
  });
});
