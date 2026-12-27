/** What Kanto's places are to a Pokémon walking behind the player (docs/worlds.md). */
export default {
  scenePrefix: 'Kanto',
  gyms: {
    KantoPewterGym: 'rock',
    KantoCeruleanGym: 'water',
    KantoVermilionGym: 'electric',
    KantoCeladonGym: 'grass',
    KantoFushsiaGym: 'poison',
    KantoSaffronGym: 'psychic',
    KantoCinnabarGym: 'fire',
    KantoViridianGym: 'ground',
  },
  places: {
    league: ['KantoIndigoPlateau_Exterior'],
    mountain: ['KantoRoute3', 'KantoRoute4'], // Mt. Moon
    dayCare: ['KantoRoute5PokemonDayCare'],
    mart: ['KantoPokeMart', 'KantoCeladonCityDepartmentStoreF*'],
    victoryRoad: ['KantoVictoryRoad*'],
    bikeShop: ['KantoCeruleanCityBikeShop'],
    machines: ['KantoPowerPlant', 'KantoCinnabarIslandPokemonLab*'],
    sailing: ['KantoSSAnne*'],
    elevator: ['KantoCeladonCityDepartmentStoreElevator', 'KantoSilphCoElevator', 'KantoRocketHideoutElevator'],
    iceCave: ['KantoSeafoamIslands*'],
    graves: ['KantoPokemonTower*'],
    leaves: ['KantoViridianForest'],
  },
};
