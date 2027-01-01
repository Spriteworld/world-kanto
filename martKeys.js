/**
 * The keys of Kanto's marts, for the Mart Keys rule (roadblocks.js): the shop each opens and where it lies, on the way
 * to its town. The keys are only on the maps with the rule on. No imports: the title screen reads this through the rules.
 *
 * `shop` is the door's destination: a map, and the variant of it where the marts share one. Viridian's before the
 * Pokédex (`viridian_oaks_parcel`) isn't here: the story goes through it.
 */
const mart = (town, name, place, x, y, shop = { map: 'KantoPokeMart', variant: town }) => ({
  item: `${town}_mart_key`, name: `${name} Mart Key`, town: name, place, x, y, shop,
});

export const MART_KEYS = [
  mart('viridian', 'Viridian', 'KantoRoute1', 19, 32),
  mart('pewter', 'Pewter', 'KantoViridianForest', 31, 57),
  mart('cerulean', 'Cerulean', 'KantoMtMoonF1', 30, 13),
  mart('vermilion', 'Vermilion', 'KantoRoute6', 15, 28),
  mart('lavender', 'Lavender', 'KantoRoute10', 30, 77),
  mart('celadon', 'Celadon', 'KantoRoute7', 10, 37, { map: 'KantoCeladonCityDepartmentStoreF1' }),
  mart('fuchsia', 'Fuchsia', 'KantoRoute15', 41, 17),
  mart('saffron', 'Saffron', 'KantoRoute5', 16, 32),
  mart('cinnabar', 'Cinnabar', 'KantoSeafoamIslandsF1', 25, 31),
  mart('three_island', 'Three Island', 'KantoBondBridge', 31, 21),
  mart('four_island', 'Four Island', 'KantoIcefallCaveEntrance', 36, 40),
  mart('six_island', 'Six Island', 'KantoWaterPath', 10, 78),
  mart('seven_island', 'Seven Island', 'KantoCanyonEntrance', 50, 13),
];

/** What `registerWorld({ martKeys })` takes: a shop's map and variant → the key's item. */
export const martKeys = MART_KEYS.map(({ item, shop }) => ({ item, ...shop }));
