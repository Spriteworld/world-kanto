/**
 * What Kanto's places look like behind a battle (docs/worlds.md), after pokefirered's `map_type` and `battle_scene`.
 * Places not here: a building is `indoor1`, and anywhere outside is `field`.
 */
export default {
  scenePrefix: 'Kanto',
  backgrounds: {
    forest: ['KantoViridianForest', 'KantoPatternBush', 'KantoBerryForest'],
    // The icy, the haunted and the pitch-dark ones.
    cave2: [
      'KantoSeafoamIslands*', 'KantoIcefallCave*', 'KantoRockTunnel*', 'KantoCeruleanCave*', 'KantoLostCave*',
      'KantoDottedHole*', 'KantoNavelRockBase', 'KantoNavelRockBF1', 'KantoNavelRockF1', 'KantoNavelRockFork',
      'KantoNavelRockPath*',
    ],
    cave1: [
      'KantoMtMoon*', 'KantoDiglettsCave*', 'KantoVictoryRoad*', 'KantoMtEmberRubyPath*', 'KantoMtEmberSummitPath*',
      'KantoAlteringCave', 'KantoDunsparceTunnel', 'KantoTanobyKey', 'KantoDilfordChamber', 'KantoLiptooChamber',
      'KantoMoneanChamber', 'KantoRixyChamber', 'KantoScufibChamber', 'KantoViapoisChamber', 'KantoWeepthChamber',
    ],
    rocky: [
      'KantoRoute3', 'KantoRoute4', 'KantoRoute9', 'KantoRoute10', 'KantoRoute23', 'KantoMtEmber', 'KantoMtEmberSummit',
      'KantoKindleRoad', 'KantoCanyonEntrance', 'KantoSevaultCanyon', 'KantoRuinValley', 'KantoTanobyRuins',
      'KantoNavelRock', 'KantoNavelRockSummit',
    ],
    // MAP_BATTLE_SCENE_GYM, the ELITE FOUR's rooms and TRAINER TOWER.
    indoor2: [
      'KantoPewterGym', 'KantoCeruleanGym', 'KantoVermilionGym', 'KantoCeladonGym', 'KantoFushsiaGym', 'KantoSaffronGym',
      'KantoCinnabarGym', 'KantoViridianGym', 'KantoPokemonLeague*', 'KantoSevenIslandHouseRoom*',
      'KantoTrainerTowerF*', 'KantoTrainerTowerLobby',
    ],
    // MAP_BATTLE_SCENE_INDOOR_1 and INDOOR_2: POKéMON TOWER, and the run-down and hidden places.
    indoor3: ['KantoPokemonTower*', 'KantoPokemonMansion*', 'KantoPowerPlant', 'KantoRocketHideout*', 'KantoRocketWarehouse'],
    // `inside` scenes under the open sky.
    field: ['KantoSafariZoneCenter', 'KantoSafariZoneEast', 'KantoSafariZoneNorth', 'KantoSafariZoneWest', 'KantoCeladonMansionRoof',
      'KantoCeladonCityDepartmentStoreRoof', 'KantoTrainerTowerRoof', 'KantoSSAnneDeck'],
  },
};
