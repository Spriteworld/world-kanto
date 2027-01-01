/**
 * What the entrance randomizer (character/src/utilities/doorShuffle.js) must know about Kanto; docs in
 * character/docs/gameDef.md.
 *
 * - `scene`: the outdoor map whose doors are shuffled.
 * - `start`: the map a new game starts on.
 * - `fixed`: buildings whose doors keep to their own. Pallet Town's, since the player has no Pokémon there yet; the ones
 *   something in front of the door shuts until later; and the way to the League.
 * - `key`: buildings the story needs, or with an HM or a key item in them. They are always somewhere that can be walked
 *   to without a field move.
 */
export default {
  scene: 'KantoWorld',
  start: 'KantoPalletTown',
  fixed: [
    'KantoHeroHouseF1',
    'KantoRivalHouse',
    'KantoProfessorLab',
    'KantoViridianGym',                   // locked until the seventh badge
    'KantoSSAnneF1Corridor',              // the harbor
    'KantoCeruleanCaveF1',                // guarded until the League is beaten
    'KantoSaffronGym',                    // these three have a Rocket at the door until Silph Co. is freed
    'KantoSaffronCityCopycatsHouseF1',
    'KantoSaffronCityHouse',
    'KantoRoute22NorthEntrance',
    'KantoVictoryRoadF1',
    'KantoVictoryRoadF2',
    'KantoIndigoPlateauPokemonCenterF1',
    'KantoSeviiHarbor/one_island',               // the Sevii Islands: over the sea, after Blaine
    'KantoSeviiHouse/one_island_house1',
    'KantoSeviiHouse/one_island_house2',
    'KantoOneIslandPokemonCenterF1',
    'KantoEmberSpa',
    'KantoMtEmberSummitPathF1',
    'KantoMtEmberSummitPathF3',
    'KantoMtEmberSummit',
    'KantoMtEmberRubyPathF1',
    'KantoTwoIslandJoyfulGameCorner',
    'KantoSeviiHouse/two_island_house',
    'KantoPokemonCenter/two_island',
    'KantoSeviiHarbor/two_island',
    'KantoSeviiHouse/cape_brink_house',
    'KantoThreeIslandHouse1',
    'KantoPokemonCenter/three_island',
    'KantoPokeMart/three_island',
    'KantoSeviiHouse/three_island_house2',
    'KantoSeviiHouse/three_island_house3',
    'KantoSeviiHouse/three_island_house4',
    'KantoSeviiHouse/three_island_house5',
    'KantoDunsparceTunnel',
    'KantoSeviiHarbor/three_island',
    'KantoBerryForest',
    'KantoPokemonCenter/four_island',
    'KantoFourIslandPokemonDayCare',
    'KantoSeviiHouse/four_island_house1',
    'KantoIcefallCaveEntrance',
    'KantoFourIslandLoreleisHouse',
    'KantoSeviiHouse/four_island_house2',
    'KantoSeviiHarbor/four_island',
    'KantoPokeMart/four_island',
    'KantoSeviiHarbor/five_island',
    'KantoPokemonCenter/five_island',
    'KantoSeviiHouse/five_island_house1',
    'KantoSeviiHouse/five_island_house2',
    'KantoRocketWarehouse',
    'KantoLostCaveEntrance',
    'KantoResortGorgeousHouse',
    'KantoSeviiHarbor/six_island',
    'KantoPokemonCenter/six_island',
    'KantoSeviiHouse/six_island_house',
    'KantoPokeMart/six_island',
    'KantoWaterPathHouse1',
    'KantoSeviiHouse/water_path_house2',
    'KantoPatternBush',
    'KantoDottedHoleF1',
    'KantoAlteringCave',
    'KantoSevenIslandHouseRoom1',
    'KantoPokeMart/seven_island',
    'KantoPokemonCenter/seven_island',
    'KantoSeviiHarbor/seven_island',
    'KantoTrainerTowerLobby',
    'KantoTanobyKey',
    'KantoSeviiHouse/sevault_canyon_house',
    'KantoMoneanChamber',
    'KantoLiptooChamber',
    'KantoWeepthChamber',
    'KantoDilfordChamber',
    'KantoScufibChamber',
    'KantoRixyChamber',
    'KantoViapoisChamber',
    'KantoNavelRockF1',
    'KantoSeviiHarbor/navel_rock',
    'KantoSeviiHarbor/birth_island',
  ],
  key: [
    'KantoPokeMart',                      // Viridian's has Oak's Parcel
    'KantoPewterGym',
    'KantoCeruleanGym',
    'KantoVermilionGym',
    'KantoCeladonGym',
    'KantoFushsiaGym',
    'KantoCinnabarGym',
    'KantoRoute25SeaCottage',             // the S.S. Ticket
    'KantoVermilionCityPokemonFanClub',   // the Bike Voucher
    'KantoCeruleanCityBikeShop',
    'KantoCeladonCityGameCorner',         // the Rocket Hideout
    'KantoCeladonCityDepartmentStoreF1',
    'KantoPokemonTowerF1',
    'KantoLavenderTownVolunteerPokemonHouse', // Mr. Fuji
    'KantoSilphCoF1',
    'KantoFuchsiaCitySafariZoneEntrance', // Surf, the Gold Teeth
    'KantoFuchsiaCityWardensHouse',       // Strength
    'KantoRoute16House',                  // Fly
    'KantoRoute2EastBuilding',            // Flash
    'KantoPokemonMansionF1',              // the Secret Key
    'KantoCinnabarIslandPokemonLabEntrance',
    'KantoPowerPlant',
    'KantoSeafoamIslandsF1',
    'KantoMtMoonF1',
    'KantoMtMoonBF1',
  ],
};
