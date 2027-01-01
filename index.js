import { registerWorld } from '@/worlds/registry.js';

// Maps
import KantoPalletTownMap from './maps/pallet.json';
import KantoHeroHouseF1Map from './maps/hero_house_floor1.json';
import KantoHeroHouseF2Map from './maps/hero_house_floor2.json';
import KantoProfessorLabMap from './maps/prof_lab.json';
import KantoRoute1Map from './maps/route1.json';
import KantoRoute21Map from './maps/route21.json';
import KantoViridianCityMap from './maps/viridian_city.json';
import KantoRoute22Map from './maps/route22.json';
import KantoRoute2Map from './maps/route2.json';
import KantoPewterCityMap from './maps/pewter_city.json';
import KantoRoute3Map from './maps/route3.json';
import KantoRoute4Map from './maps/route4.json';
import KantoCeruleanCityMap from './maps/cerulean_city.json';
import KantoRoute5Map from './maps/route5.json';
import KantoSaffronCityMap from './maps/saffron_city.json';
import KantoRoute6Map from './maps/route6.json';
import KantoRoute7Map from './maps/route7.json';
import KantoRoute8Map from './maps/route8.json';
import KantoRoute9Map from './maps/route9.json';
import KantoCeladonCityMap from './maps/celadon_city.json';
import KantoRoute11Map from './maps/route11.json';
import KantoRoute12Map from './maps/route12.json';
import KantoRoute13Map from './maps/route13.json';
import KantoRoute14Map from './maps/route14.json';
import KantoRoute15Map from './maps/route15.json';
import KantoRoute16Map from './maps/route16.json';
import KantoRoute17Map from './maps/route17.json';
import KantoRoute18Map from './maps/route18.json';
import KantoFuchsiaCityMap from './maps/fuchsia_city.json';
import KantoRoute19Map from './maps/route19.json';
import KantoRoute20Map from './maps/route20.json';
import KantoCinnabarIslandMap from './maps/cinnabar_island.json';
import KantoLavenderTownMap from './maps/lavender_town.json';
import KantoRoute23Map from './maps/route23.json';
import KantoRoute24Map from './maps/route24.json';
import KantoRoute25Map from './maps/route25.json';
import KantoViridianForestMap from './maps/viridian_forest.json';
import KantoPokemonCenterMap from './maps/pokemon_center.json';
import KantoMtMoonF1Map from './maps/mt_moon_floor1.json';
import KantoRivalHouseMap from './maps/rival_house.json';
import KantoPokeMartMap from './maps/poke_mart.json';
import KantoViridianCityHouseMap from './maps/viridian_city_house.json';
import KantoPewterGymMap from './maps/pewter_gym.json';
import KantoCeruleanGymMap from './maps/cerulean_gym.json';
import KantoVermilionGymMap from './maps/vermilion_gym.json';
import KantoCeladonGymMap from './maps/celadon_gym.json';
import KantoFushsiaGymMap from './maps/fushsia_gym.json';
import KantoSaffronGymMap from './maps/saffron_gym.json';
import KantoCinnabarGymMap from './maps/cinnabar_gym.json';
import KantoViridianGymMap from './maps/viridian_gym.json';
import KantoRoute10Map from './maps/route10.json';
import KantoVermilionCityMap from './maps/vermilion_city.json';
import KantoIndigoPlateau_ExteriorMap from './maps/indigo_plateau_exterior.json';
import KantoUndergroundPathNorthEntranceMap from './maps/underground_path_north_entrance.json';
import KantoUndergroundPathNorthSouthTunnelMap from './maps/underground_path_north_south_tunnel.json';
import KantoUndergroundPathSouthEntranceMap from './maps/underground_path_south_entrance.json';
import KantoUndergroundPathWestEntranceMap from './maps/underground_path_west_entrance.json';
import KantoUndergroundPathEastWestTunnelMap from './maps/underground_path_east_west_tunnel.json';
import KantoUndergroundPathEastEntranceMap from './maps/underground_path_east_entrance.json';
import KantoRocketHideoutBF1Map from './maps/rocket_hideout_bfloor1.json';
import KantoRocketHideoutBF2Map from './maps/rocket_hideout_bfloor2.json';
import KantoRocketHideoutBF3Map from './maps/rocket_hideout_bfloor3.json';
import KantoRocketHideoutBF4Map from './maps/rocket_hideout_bfloor4.json';
import KantoRocketHideoutElevatorMap from './maps/rocket_hideout_elevator.json';
import KantoSilphCoF1Map from './maps/silph_co_floor1.json';
import KantoSilphCoF2Map from './maps/silph_co_floor2.json';
import KantoSilphCoF3Map from './maps/silph_co_floor3.json';
import KantoSilphCoF4Map from './maps/silph_co_floor4.json';
import KantoSilphCoF5Map from './maps/silph_co_floor5.json';
import KantoSilphCoF6Map from './maps/silph_co_floor6.json';
import KantoSilphCoF7Map from './maps/silph_co_floor7.json';
import KantoSilphCoF8Map from './maps/silph_co_floor8.json';
import KantoSilphCoF9Map from './maps/silph_co_floor9.json';
import KantoSilphCoF10Map from './maps/silph_co_floor10.json';
import KantoSilphCoF11Map from './maps/silph_co_floor11.json';
import KantoSilphCoElevatorMap from './maps/silph_co_elevator.json';
import KantoPokemonMansionF1Map from './maps/pokemon_mansion_floor1.json';
import KantoPokemonMansionF2Map from './maps/pokemon_mansion_floor2.json';
import KantoPokemonMansionF3Map from './maps/pokemon_mansion_floor3.json';
import KantoPokemonMansionBF1Map from './maps/pokemon_mansion_bfloor1.json';
import KantoSafariZoneCenterRestHouseMap from './maps/safari_zone_center_rest_house.json';
import KantoSafariZoneEastRestHouseMap from './maps/safari_zone_east_rest_house.json';
import KantoSafariZoneNorthRestHouseMap from './maps/safari_zone_north_rest_house.json';
import KantoSafariZoneWestRestHouseMap from './maps/safari_zone_west_rest_house.json';
import KantoSafariZoneSecretHouseMap from './maps/safari_zone_secret_house.json';
import KantoPokemonLeagueLoreleisRoomMap from './maps/pokemon_league_loreleis_room.json';
import KantoPokemonLeagueBrunosRoomMap from './maps/pokemon_league_brunos_room.json';
import KantoPokemonLeagueAgathasRoomMap from './maps/pokemon_league_agathas_room.json';
import KantoPokemonLeagueLancesRoomMap from './maps/pokemon_league_lances_room.json';
import KantoPokemonLeagueChampionsRoomMap from './maps/pokemon_league_champions_room.json';
import KantoPokemonLeagueHallOfFameMap from './maps/pokemon_league_hall_of_fame.json';
import KantoPokemonTowerF1Map from './maps/pokemon_tower_floor1.json';
import KantoPokemonTowerF2Map from './maps/pokemon_tower_floor2.json';
import KantoPokemonTowerF3Map from './maps/pokemon_tower_floor3.json';
import KantoPokemonTowerF4Map from './maps/pokemon_tower_floor4.json';
import KantoPokemonTowerF5Map from './maps/pokemon_tower_floor5.json';
import KantoPokemonTowerF6Map from './maps/pokemon_tower_floor6.json';
import KantoPokemonTowerF7Map from './maps/pokemon_tower_floor7.json';
import KantoPowerPlantMap from './maps/power_plant.json';
import KantoViridianCitySchoolMap from './maps/viridian_city_school.json';
import KantoPewterCityMuseumF1Map from './maps/pewter_city_museum_floor1.json';
import KantoPewterCityMuseumF2Map from './maps/pewter_city_museum_floor2.json';
import KantoPewterCityHouse1Map from './maps/pewter_city_house1.json';
import KantoPewterCityHouse2Map from './maps/pewter_city_house2.json';
import KantoCeruleanCityHouse1Map from './maps/cerulean_city_house1.json';
import KantoCeruleanCityHouse2Map from './maps/cerulean_city_house2.json';
import KantoCeruleanCityHouse3Map from './maps/cerulean_city_house3.json';
import KantoCeruleanCityBikeShopMap from './maps/cerulean_city_bike_shop.json';
import KantoCeruleanCityHouse4Map from './maps/cerulean_city_house4.json';
import KantoCeruleanCityHouse5Map from './maps/cerulean_city_house5.json';
import KantoLavenderTownVolunteerPokemonHouseMap from './maps/lavender_town_volunteer_pokemon_house.json';
import KantoLavenderTownHouse1Map from './maps/lavender_town_house1.json';
import KantoLavenderTownHouse2Map from './maps/lavender_town_house2.json';
import KantoVermilionCityHouse1Map from './maps/vermilion_city_house1.json';
import KantoVermilionCityPokemonFanClubMap from './maps/vermilion_city_pokemon_fan_club.json';
import KantoVermilionCityHouse2Map from './maps/vermilion_city_house2.json';
import KantoVermilionCityHouse3Map from './maps/vermilion_city_house3.json';
import KantoCeladonCityDepartmentStoreF1Map from './maps/celadon_city_department_store_floor1.json';
import KantoCeladonCityDepartmentStoreF2Map from './maps/celadon_city_department_store_floor2.json';
import KantoCeladonCityDepartmentStoreF3Map from './maps/celadon_city_department_store_floor3.json';
import KantoCeladonCityDepartmentStoreF4Map from './maps/celadon_city_department_store_floor4.json';
import KantoCeladonCityDepartmentStoreF5Map from './maps/celadon_city_department_store_floor5.json';
import KantoCeladonCityDepartmentStoreRoofMap from './maps/celadon_city_department_store_roof.json';
import KantoCeladonCityDepartmentStoreElevatorMap from './maps/celadon_city_department_store_elevator.json';
import KantoCeladonMansionF1Map from './maps/celadon_mansion_floor1.json';
import KantoCeladonMansionF2Map from './maps/celadon_mansion_floor2.json';
import KantoCeladonMansionF3Map from './maps/celadon_mansion_floor3.json';
import KantoCeladonMansionRoofMap from './maps/celadon_mansion_roof.json';
import KantoCeladonMansionRoofRoomMap from './maps/celadon_mansion_roof_room.json';
import KantoCeladonCityGameCornerMap from './maps/celadon_city_game_corner.json';
import KantoCeladonCityGameCornerPrizeRoomMap from './maps/celadon_city_game_corner_prize_room.json';
import KantoCeladonCityRestaurantMap from './maps/celadon_city_restaurant.json';
import KantoCeladonCityHouse1Map from './maps/celadon_city_house1.json';
import KantoCeladonCityHotelMap from './maps/celadon_city_hotel.json';
import KantoFuchsiaCitySafariZoneEntranceMap from './maps/fuchsia_city_safari_zone_entrance.json';
import KantoFuchsiaCitySafariZoneOfficeMap from './maps/fuchsia_city_safari_zone_office.json';
import KantoFuchsiaCityHouse1Map from './maps/fuchsia_city_house1.json';
import KantoFuchsiaCityWardensHouseMap from './maps/fuchsia_city_wardens_house.json';
import KantoFuchsiaCityHouse2Map from './maps/fuchsia_city_house2.json';
import KantoFuchsiaCityHouse3Map from './maps/fuchsia_city_house3.json';
import KantoCinnabarIslandPokemonLabEntranceMap from './maps/cinnabar_island_pokemon_lab_entrance.json';
import KantoCinnabarIslandPokemonLabLoungeMap from './maps/cinnabar_island_pokemon_lab_lounge.json';
import KantoCinnabarIslandPokemonLabResearchRoomMap from './maps/cinnabar_island_pokemon_lab_research_room.json';
import KantoCinnabarIslandPokemonLabExperimentRoomMap from './maps/cinnabar_island_pokemon_lab_experiment_room.json';
import KantoIndigoPlateauPokemonCenterF1Map from './maps/indigo_plateau_pokemon_center_floor1.json';
import KantoSaffronCityCopycatsHouseF1Map from './maps/saffron_city_copycats_house_floor1.json';
import KantoSaffronCityCopycatsHouseF2Map from './maps/saffron_city_copycats_house_floor2.json';
import KantoSaffronCityDojoMap from './maps/saffron_city_dojo.json';
import KantoSaffronCityHouseMap from './maps/saffron_city_house.json';
import KantoSaffronCityMrPsychicsHouseMap from './maps/saffron_city_mr_psychics_house.json';
import KantoSaffronCityPokemonTrainerFanClubMap from './maps/saffron_city_pokemon_trainer_fan_club.json';
import KantoRoute2ViridianForestSouthEntranceMap from './maps/route2_viridian_forest_south_entrance.json';
import KantoRoute2HouseMap from './maps/route2_house.json';
import KantoRoute2EastBuildingMap from './maps/route2_east_building.json';
import KantoRoute2ViridianForestNorthEntranceMap from './maps/route2_viridian_forest_north_entrance.json';
import KantoRoute5PokemonDayCareMap from './maps/route5_pokemon_day_care.json';
import KantoRoute5SouthEntranceMap from './maps/route5_south_entrance.json';
import KantoRoute6NorthEntranceMap from './maps/route6_north_entrance.json';
import KantoRoute6UnusedHouseMap from './maps/route6_unused_house.json';
import KantoRoute7EastEntranceMap from './maps/route7_east_entrance.json';
import KantoRoute8WestEntranceMap from './maps/route8_west_entrance.json';
import KantoRoute11EastEntranceF1Map from './maps/route11_east_entrance_floor1.json';
import KantoRoute11EastEntranceF2Map from './maps/route11_east_entrance_floor2.json';
import KantoRoute12NorthEntranceF1Map from './maps/route12_north_entrance_floor1.json';
import KantoRoute12NorthEntranceF2Map from './maps/route12_north_entrance_floor2.json';
import KantoRoute12FishingHouseMap from './maps/route12_fishing_house.json';
import KantoRoute15WestEntranceF1Map from './maps/route15_west_entrance_floor1.json';
import KantoRoute15WestEntranceF2Map from './maps/route15_west_entrance_floor2.json';
import KantoRoute16HouseMap from './maps/route16_house.json';
import KantoRoute16NorthEntranceF1Map from './maps/route16_north_entrance_floor1.json';
import KantoRoute16NorthEntranceF2Map from './maps/route16_north_entrance_floor2.json';
import KantoRoute18EastEntranceF1Map from './maps/route18_east_entrance_floor1.json';
import KantoRoute18EastEntranceF2Map from './maps/route18_east_entrance_floor2.json';
import KantoRoute19UnusedHouseMap from './maps/route19_unused_house.json';
import KantoRoute22NorthEntranceMap from './maps/route22_north_entrance.json';
import KantoRoute23UnusedHouseMap from './maps/route23_unused_house.json';
import KantoRoute25SeaCottageMap from './maps/route25_sea_cottage.json';
import KantoMtMoonBF2Map from './maps/mt_moon_bfloor2.json';
import KantoSSAnneF1CorridorMap from './maps/ssanne_f1_corridor.json';
import KantoSSAnneF2CorridorMap from './maps/ssanne_f2_corridor.json';
import KantoSSAnneF3CorridorMap from './maps/ssanne_f3_corridor.json';
import KantoSSAnneBF1CorridorMap from './maps/ssanne_bf1_corridor.json';
import KantoSSAnneDeckMap from './maps/ssanne_deck.json';
import KantoSSAnneKitchenMap from './maps/ssanne_kitchen.json';
import KantoSSAnneCaptainsOfficeMap from './maps/ssanne_captains_office.json';
import KantoDiglettsCaveNorthEntranceMap from './maps/digletts_cave_north_entrance.json';
import KantoDiglettsCaveBF1Map from './maps/digletts_cave_bfloor1.json';
import KantoDiglettsCaveSouthEntranceMap from './maps/digletts_cave_south_entrance.json';
import KantoVictoryRoadF1Map from './maps/victory_road_floor1.json';
import KantoVictoryRoadF2Map from './maps/victory_road_floor2.json';
import KantoVictoryRoadF3Map from './maps/victory_road_floor3.json';
import KantoSafariZoneCenterMap from './maps/safari_zone_center.json';
import KantoSafariZoneEastMap from './maps/safari_zone_east.json';
import KantoSafariZoneNorthMap from './maps/safari_zone_north.json';
import KantoSafariZoneWestMap from './maps/safari_zone_west.json';
import KantoCeruleanCaveF1Map from './maps/cerulean_cave_floor1.json';
import KantoCeruleanCaveF2Map from './maps/cerulean_cave_floor2.json';
import KantoCeruleanCaveBF1Map from './maps/cerulean_cave_bfloor1.json';
import KantoRockTunnelF1Map from './maps/rock_tunnel_floor1.json';
import KantoRockTunnelBF1Map from './maps/rock_tunnel_bfloor1.json';
import KantoSeafoamIslandsF1Map from './maps/seafoam_islands_floor1.json';
import KantoSeafoamIslandsBF1Map from './maps/seafoam_islands_bfloor1.json';
import KantoSeafoamIslandsBF2Map from './maps/seafoam_islands_bfloor2.json';
import KantoSeafoamIslandsBF3Map from './maps/seafoam_islands_bfloor3.json';
import KantoSeafoamIslandsBF4Map from './maps/seafoam_islands_bfloor4.json';
import KantoMtMoonBF1Map from './maps/mt_moon_bfloor1.json';
import KantoOneIslandMap from './maps/one_island.json';
import KantoKindleRoadMap from './maps/kindle_road.json';
import KantoTreasureBeachMap from './maps/treasure_beach.json';
import KantoMtEmberMap from './maps/mt_ember.json';
import KantoOneIslandPokemonCenterF1Map from './maps/one_island_pokemon_center_floor1.json';
import KantoEmberSpaMap from './maps/ember_spa.json';
import KantoMtEmberSummitPathF1Map from './maps/mt_ember_summit_path_floor1.json';
import KantoMtEmberSummitPathF2Map from './maps/mt_ember_summit_path_floor2.json';
import KantoMtEmberSummitPathF3Map from './maps/mt_ember_summit_path_floor3.json';
import KantoMtEmberSummitMap from './maps/mt_ember_summit.json';
import KantoTwoIslandMap from './maps/two_island.json';
import KantoCapeBrinkMap from './maps/cape_brink.json';
import KantoThreeIslandMap from './maps/three_island.json';
import KantoThreeIslandPortMap from './maps/three_island_port.json';
import KantoBondBridgeMap from './maps/bond_bridge.json';
import KantoFourIslandMap from './maps/four_island.json';
import KantoFiveIslandMap from './maps/five_island.json';
import KantoWaterLabyrinthMap from './maps/water_labyrinth.json';
import KantoFiveIsleMeadowMap from './maps/five_isle_meadow.json';
import KantoMemorialPillarMap from './maps/memorial_pillar.json';
import KantoResortGorgeousMap from './maps/resort_gorgeous.json';
import KantoSixIslandMap from './maps/six_island.json';
import KantoWaterPathMap from './maps/water_path.json';
import KantoGreenPathMap from './maps/green_path.json';
import KantoRuinValleyMap from './maps/ruin_valley.json';
import KantoOutcastIslandMap from './maps/outcast_island.json';
import KantoSevenIslandMap from './maps/seven_island.json';
import KantoTrainerTowerMap from './maps/trainer_tower.json';
import KantoCanyonEntranceMap from './maps/canyon_entrance.json';
import KantoSevaultCanyonMap from './maps/sevault_canyon.json';
import KantoTanobyRuinsMap from './maps/tanoby_ruins.json';
import KantoNavelRockMap from './maps/navel_rock.json';
import KantoBirthIslandMap from './maps/birth_island.json';
import KantoTwoIslandJoyfulGameCornerMap from './maps/two_island_joyful_game_corner.json';
import KantoThreeIslandHouse1Map from './maps/three_island_house1.json';
import KantoFourIslandPokemonDayCareMap from './maps/four_island_pokemon_day_care.json';
import KantoFourIslandLoreleisHouseMap from './maps/four_island_loreleis_house.json';
import KantoResortGorgeousHouseMap from './maps/resort_gorgeous_house.json';
import KantoRocketWarehouseMap from './maps/rocket_warehouse.json';
import KantoWaterPathHouse1Map from './maps/water_path_house1.json';
import KantoSevenIslandHouseRoom1Map from './maps/seven_island_house_room1.json';
import KantoSevenIslandHouseRoom2Map from './maps/seven_island_house_room2.json';
import KantoMoneanChamberMap from './maps/monean_chamber.json';
import KantoLiptooChamberMap from './maps/liptoo_chamber.json';
import KantoWeepthChamberMap from './maps/weepth_chamber.json';
import KantoDilfordChamberMap from './maps/dilford_chamber.json';
import KantoScufibChamberMap from './maps/scufib_chamber.json';
import KantoRixyChamberMap from './maps/rixy_chamber.json';
import KantoViapoisChamberMap from './maps/viapois_chamber.json';
import KantoTrainerTowerLobbyMap from './maps/trainer_tower_lobby.json';
import KantoTrainerTowerF1Map from './maps/trainer_tower_floor1.json';
import KantoTrainerTowerF2Map from './maps/trainer_tower_floor2.json';
import KantoTrainerTowerF3Map from './maps/trainer_tower_floor3.json';
import KantoTrainerTowerF4Map from './maps/trainer_tower_floor4.json';
import KantoTrainerTowerF5Map from './maps/trainer_tower_floor5.json';
import KantoTrainerTowerF6Map from './maps/trainer_tower_floor6.json';
import KantoTrainerTowerF7Map from './maps/trainer_tower_floor7.json';
import KantoTrainerTowerF8Map from './maps/trainer_tower_floor8.json';
import KantoTrainerTowerRoofMap from './maps/trainer_tower_roof.json';
import KantoTrainerTowerElevatorMap from './maps/trainer_tower_elevator.json';
import KantoMtEmberRubyPathF1Map from './maps/mt_ember_ruby_path_floor1.json';
import KantoMtEmberRubyPathBF1Map from './maps/mt_ember_ruby_path_bfloor1.json';
import KantoMtEmberRubyPathBF2Map from './maps/mt_ember_ruby_path_bfloor2.json';
import KantoMtEmberRubyPathBF3Map from './maps/mt_ember_ruby_path_bfloor3.json';
import KantoMtEmberRubyPathBF4Map from './maps/mt_ember_ruby_path_bfloor4.json';
import KantoMtEmberRubyPathBF5Map from './maps/mt_ember_ruby_path_bfloor5.json';
import KantoMtEmberRubyPathBF1StairsMap from './maps/mt_ember_ruby_path_bf1_stairs.json';
import KantoMtEmberRubyPathBF2StairsMap from './maps/mt_ember_ruby_path_bf2_stairs.json';
import KantoBerryForestMap from './maps/berry_forest.json';
import KantoDunsparceTunnelMap from './maps/dunsparce_tunnel.json';
import KantoIcefallCaveEntranceMap from './maps/icefall_cave_entrance.json';
import KantoIcefallCaveF1Map from './maps/icefall_cave_floor1.json';
import KantoIcefallCaveBF1Map from './maps/icefall_cave_bfloor1.json';
import KantoIcefallCaveBackMap from './maps/icefall_cave_back.json';
import KantoLostCaveEntranceMap from './maps/lost_cave_entrance.json';
import KantoLostCaveRoom1Map from './maps/lost_cave_room1.json';
import KantoLostCaveRoom2Map from './maps/lost_cave_room2.json';
import KantoLostCaveRoom3Map from './maps/lost_cave_room3.json';
import KantoLostCaveRoom4Map from './maps/lost_cave_room4.json';
import KantoLostCaveRoom5Map from './maps/lost_cave_room5.json';
import KantoLostCaveRoom6Map from './maps/lost_cave_room6.json';
import KantoLostCaveRoom7Map from './maps/lost_cave_room7.json';
import KantoLostCaveRoom8Map from './maps/lost_cave_room8.json';
import KantoLostCaveRoom9Map from './maps/lost_cave_room9.json';
import KantoLostCaveRoom10Map from './maps/lost_cave_room10.json';
import KantoLostCaveRoom11Map from './maps/lost_cave_room11.json';
import KantoLostCaveRoom12Map from './maps/lost_cave_room12.json';
import KantoLostCaveRoom13Map from './maps/lost_cave_room13.json';
import KantoLostCaveRoom14Map from './maps/lost_cave_room14.json';
import KantoDottedHoleF1Map from './maps/dotted_hole_floor1.json';
import KantoDottedHoleBF1Map from './maps/dotted_hole_bfloor1.json';
import KantoDottedHoleBF2Map from './maps/dotted_hole_bfloor2.json';
import KantoDottedHoleBF3Map from './maps/dotted_hole_bfloor3.json';
import KantoDottedHoleBF4Map from './maps/dotted_hole_bfloor4.json';
import KantoDottedHoleSapphireRoomMap from './maps/dotted_hole_sapphire_room.json';
import KantoPatternBushMap from './maps/pattern_bush.json';
import KantoAlteringCaveMap from './maps/altering_cave.json';
import KantoTanobyKeyMap from './maps/tanoby_key.json';
import KantoNavelRockF1Map from './maps/navel_rock_floor1.json';
import KantoNavelRockBF1Map from './maps/navel_rock_bfloor1.json';
import KantoNavelRockForkMap from './maps/navel_rock_fork.json';
import KantoNavelRockSummitMap from './maps/navel_rock_summit.json';
import KantoNavelRockBaseMap from './maps/navel_rock_base.json';
import KantoSeviiHouseMap from './maps/sevii_house.json';
import KantoSeviiHarborMap from './maps/sevii_harbor.json';
import KantoNavelRockPath1Map from './maps/navel_rock_path1.json';
import KantoNavelRockPath2Map from './maps/navel_rock_path2.json';
import KantoSSAnneF1CabinMap from './maps/ssanne_f1_cabin.json';
import KantoSSAnneF2CabinMap from './maps/ssanne_f2_cabin.json';
import kantoWorldRaw from './maps/kanto.world?raw';

// Tilesets
import kanto_outside from './tilesets/kanto_outside.png';
import kanto_outside_json from './tilesets/kanto_outside.json';
import kanto_inside from './tilesets/kanto_inside.png';
import kanto_inside_json from './tilesets/kanto_inside.json';
import kanto_dungeons from './tilesets/kanto_dungeons.png';
import kanto_dungeons_json from './tilesets/kanto_dungeons.json';
// Tiles only the test maps (src/maps/random/) use — built by the extras stage.
import kanto_extras from './tilesets/kanto_extras.png';
import kanto_extras_json from './tilesets/kanto_extras.json';
import kanto_interactables from './tilesets/kanto_interactables.png';
import kanto_interactables_json from './tilesets/kanto_interactables.json';
import kanto_interactables_gen3 from './tilesets/gen3_to_kanto_interactables.json';

// Scenes
import KantoCeladonCity from './scenes/KantoCeladonCity.js';
import KantoCeladonGym from './scenes/KantoCeladonGym.js';
import KantoCeruleanCity from './scenes/KantoCeruleanCity.js';
import KantoCeruleanGym from './scenes/KantoCeruleanGym.js';
import KantoCinnabarGym from './scenes/KantoCinnabarGym.js';
import KantoCinnabarIsland from './scenes/KantoCinnabarIsland.js';
import KantoFuchsiaCity from './scenes/KantoFuchsiaCity.js';
import KantoFushsiaGym from './scenes/KantoFushsiaGym.js';
import KantoHeroHouseF1 from './scenes/KantoHeroHouseF1.js';
import KantoHeroHouseF2 from './scenes/KantoHeroHouseF2.js';
import KantoLavenderTown from './scenes/KantoLavenderTown.js';
import KantoMtMoonF1 from './scenes/KantoMtMoonF1.js';
import KantoPalletTown from './scenes/KantoPalletTown.js';
import KantoPewterCity from './scenes/KantoPewterCity.js';
import KantoPewterGym from './scenes/KantoPewterGym.js';
import KantoPokeMart from './scenes/KantoPokeMart.js';
import KantoPokemonCenter from './scenes/KantoPokemonCenter.js';
import KantoProfessorLab from './scenes/KantoProfessorLab.js';
import KantoRivalHouse from './scenes/KantoRivalHouse.js';
import KantoRoute1 from './scenes/KantoRoute1.js';
import KantoRoute11 from './scenes/KantoRoute11.js';
import KantoRoute12 from './scenes/KantoRoute12.js';
import KantoRoute13 from './scenes/KantoRoute13.js';
import KantoRoute14 from './scenes/KantoRoute14.js';
import KantoRoute15 from './scenes/KantoRoute15.js';
import KantoRoute16 from './scenes/KantoRoute16.js';
import KantoRoute17 from './scenes/KantoRoute17.js';
import KantoRoute18 from './scenes/KantoRoute18.js';
import KantoRoute19 from './scenes/KantoRoute19.js';
import KantoRoute2 from './scenes/KantoRoute2.js';
import KantoRoute20 from './scenes/KantoRoute20.js';
import KantoRoute21 from './scenes/KantoRoute21.js';
import KantoRoute22 from './scenes/KantoRoute22.js';
import KantoRoute23 from './scenes/KantoRoute23.js';
import KantoIntro from './scenes/KantoIntro.js';
import KantoRoute24 from './scenes/KantoRoute24.js';
import KantoRoute25 from './scenes/KantoRoute25.js';
import KantoRoute3 from './scenes/KantoRoute3.js';
import KantoRoute4 from './scenes/KantoRoute4.js';
import KantoRoute5 from './scenes/KantoRoute5.js';
import KantoRoute6 from './scenes/KantoRoute6.js';
import KantoRoute7 from './scenes/KantoRoute7.js';
import KantoRoute8 from './scenes/KantoRoute8.js';
import KantoRoute9 from './scenes/KantoRoute9.js';
import KantoSaffronCity from './scenes/KantoSaffronCity.js';
import KantoSaffronGym from './scenes/KantoSaffronGym.js';
import KantoVermilionGym from './scenes/KantoVermilionGym.js';
import KantoViridianCity from './scenes/KantoViridianCity.js';
import KantoViridianCityHouse from './scenes/KantoViridianCityHouse.js';
import KantoViridianForest from './scenes/KantoViridianForest.js';
import KantoViridianGym from './scenes/KantoViridianGym.js';
import KantoRoute10 from './scenes/KantoRoute10.js';
import KantoWorld from './scenes/KantoWorld.js';
import KantoVermilionCity from './scenes/KantoVermilionCity.js';
import KantoIndigoPlateau_Exterior from './scenes/KantoIndigoPlateau_Exterior.js';
import KantoUndergroundPathNorthEntrance from './scenes/KantoUndergroundPathNorthEntrance.js';
import KantoUndergroundPathNorthSouthTunnel from './scenes/KantoUndergroundPathNorthSouthTunnel.js';
import KantoUndergroundPathSouthEntrance from './scenes/KantoUndergroundPathSouthEntrance.js';
import KantoUndergroundPathWestEntrance from './scenes/KantoUndergroundPathWestEntrance.js';
import KantoUndergroundPathEastWestTunnel from './scenes/KantoUndergroundPathEastWestTunnel.js';
import KantoUndergroundPathEastEntrance from './scenes/KantoUndergroundPathEastEntrance.js';
import KantoRocketHideoutBF1 from './scenes/KantoRocketHideoutBF1.js';
import KantoRocketHideoutBF2 from './scenes/KantoRocketHideoutBF2.js';
import KantoRocketHideoutBF3 from './scenes/KantoRocketHideoutBF3.js';
import KantoRocketHideoutBF4 from './scenes/KantoRocketHideoutBF4.js';
import KantoRocketHideoutElevator from './scenes/KantoRocketHideoutElevator.js';
import KantoSilphCoF1 from './scenes/KantoSilphCoF1.js';
import KantoSilphCoF2 from './scenes/KantoSilphCoF2.js';
import KantoSilphCoF3 from './scenes/KantoSilphCoF3.js';
import KantoSilphCoF4 from './scenes/KantoSilphCoF4.js';
import KantoSilphCoF5 from './scenes/KantoSilphCoF5.js';
import KantoSilphCoF6 from './scenes/KantoSilphCoF6.js';
import KantoSilphCoF7 from './scenes/KantoSilphCoF7.js';
import KantoSilphCoF8 from './scenes/KantoSilphCoF8.js';
import KantoSilphCoF9 from './scenes/KantoSilphCoF9.js';
import KantoSilphCoF10 from './scenes/KantoSilphCoF10.js';
import KantoSilphCoF11 from './scenes/KantoSilphCoF11.js';
import KantoSilphCoElevator from './scenes/KantoSilphCoElevator.js';
import KantoPokemonMansionF1 from './scenes/KantoPokemonMansionF1.js';
import KantoPokemonMansionF2 from './scenes/KantoPokemonMansionF2.js';
import KantoPokemonMansionF3 from './scenes/KantoPokemonMansionF3.js';
import KantoPokemonMansionBF1 from './scenes/KantoPokemonMansionBF1.js';
import KantoSafariZoneCenterRestHouse from './scenes/KantoSafariZoneCenterRestHouse.js';
import KantoSafariZoneEastRestHouse from './scenes/KantoSafariZoneEastRestHouse.js';
import KantoSafariZoneNorthRestHouse from './scenes/KantoSafariZoneNorthRestHouse.js';
import KantoSafariZoneWestRestHouse from './scenes/KantoSafariZoneWestRestHouse.js';
import KantoSafariZoneSecretHouse from './scenes/KantoSafariZoneSecretHouse.js';
import KantoPokemonLeagueLoreleisRoom from './scenes/KantoPokemonLeagueLoreleisRoom.js';
import KantoPokemonLeagueBrunosRoom from './scenes/KantoPokemonLeagueBrunosRoom.js';
import KantoPokemonLeagueAgathasRoom from './scenes/KantoPokemonLeagueAgathasRoom.js';
import KantoPokemonLeagueLancesRoom from './scenes/KantoPokemonLeagueLancesRoom.js';
import KantoPokemonLeagueChampionsRoom from './scenes/KantoPokemonLeagueChampionsRoom.js';
import KantoPokemonLeagueHallOfFame from './scenes/KantoPokemonLeagueHallOfFame.js';
import KantoPokemonTowerF1 from './scenes/KantoPokemonTowerF1.js';
import KantoPokemonTowerF2 from './scenes/KantoPokemonTowerF2.js';
import KantoPokemonTowerF3 from './scenes/KantoPokemonTowerF3.js';
import KantoPokemonTowerF4 from './scenes/KantoPokemonTowerF4.js';
import KantoPokemonTowerF5 from './scenes/KantoPokemonTowerF5.js';
import KantoPokemonTowerF6 from './scenes/KantoPokemonTowerF6.js';
import KantoPokemonTowerF7 from './scenes/KantoPokemonTowerF7.js';
import KantoPowerPlant from './scenes/KantoPowerPlant.js';
import KantoViridianCitySchool from './scenes/KantoViridianCitySchool.js';
import KantoPewterCityMuseumF1 from './scenes/KantoPewterCityMuseumF1.js';
import KantoPewterCityMuseumF2 from './scenes/KantoPewterCityMuseumF2.js';
import KantoPewterCityHouse1 from './scenes/KantoPewterCityHouse1.js';
import KantoPewterCityHouse2 from './scenes/KantoPewterCityHouse2.js';
import KantoCeruleanCityHouse1 from './scenes/KantoCeruleanCityHouse1.js';
import KantoCeruleanCityHouse2 from './scenes/KantoCeruleanCityHouse2.js';
import KantoCeruleanCityHouse3 from './scenes/KantoCeruleanCityHouse3.js';
import KantoCeruleanCityBikeShop from './scenes/KantoCeruleanCityBikeShop.js';
import KantoCeruleanCityHouse4 from './scenes/KantoCeruleanCityHouse4.js';
import KantoCeruleanCityHouse5 from './scenes/KantoCeruleanCityHouse5.js';
import KantoLavenderTownVolunteerPokemonHouse from './scenes/KantoLavenderTownVolunteerPokemonHouse.js';
import KantoLavenderTownHouse1 from './scenes/KantoLavenderTownHouse1.js';
import KantoLavenderTownHouse2 from './scenes/KantoLavenderTownHouse2.js';
import KantoVermilionCityHouse1 from './scenes/KantoVermilionCityHouse1.js';
import KantoVermilionCityPokemonFanClub from './scenes/KantoVermilionCityPokemonFanClub.js';
import KantoVermilionCityHouse2 from './scenes/KantoVermilionCityHouse2.js';
import KantoVermilionCityHouse3 from './scenes/KantoVermilionCityHouse3.js';
import KantoCeladonCityDepartmentStoreF1 from './scenes/KantoCeladonCityDepartmentStoreF1.js';
import KantoCeladonCityDepartmentStoreF2 from './scenes/KantoCeladonCityDepartmentStoreF2.js';
import KantoCeladonCityDepartmentStoreF3 from './scenes/KantoCeladonCityDepartmentStoreF3.js';
import KantoCeladonCityDepartmentStoreF4 from './scenes/KantoCeladonCityDepartmentStoreF4.js';
import KantoCeladonCityDepartmentStoreF5 from './scenes/KantoCeladonCityDepartmentStoreF5.js';
import KantoCeladonCityDepartmentStoreRoof from './scenes/KantoCeladonCityDepartmentStoreRoof.js';
import KantoCeladonCityDepartmentStoreElevator from './scenes/KantoCeladonCityDepartmentStoreElevator.js';
import KantoCeladonMansionF1 from './scenes/KantoCeladonMansionF1.js';
import KantoCeladonMansionF2 from './scenes/KantoCeladonMansionF2.js';
import KantoCeladonMansionF3 from './scenes/KantoCeladonMansionF3.js';
import KantoCeladonMansionRoof from './scenes/KantoCeladonMansionRoof.js';
import KantoCeladonMansionRoofRoom from './scenes/KantoCeladonMansionRoofRoom.js';
import KantoCeladonCityGameCorner from './scenes/KantoCeladonCityGameCorner.js';
import KantoCeladonCityGameCornerPrizeRoom from './scenes/KantoCeladonCityGameCornerPrizeRoom.js';
import KantoCeladonCityRestaurant from './scenes/KantoCeladonCityRestaurant.js';
import KantoCeladonCityHouse1 from './scenes/KantoCeladonCityHouse1.js';
import KantoCeladonCityHotel from './scenes/KantoCeladonCityHotel.js';
import KantoFuchsiaCitySafariZoneEntrance from './scenes/KantoFuchsiaCitySafariZoneEntrance.js';
import KantoFuchsiaCitySafariZoneOffice from './scenes/KantoFuchsiaCitySafariZoneOffice.js';
import KantoFuchsiaCityHouse1 from './scenes/KantoFuchsiaCityHouse1.js';
import KantoFuchsiaCityWardensHouse from './scenes/KantoFuchsiaCityWardensHouse.js';
import KantoFuchsiaCityHouse2 from './scenes/KantoFuchsiaCityHouse2.js';
import KantoFuchsiaCityHouse3 from './scenes/KantoFuchsiaCityHouse3.js';
import KantoCinnabarIslandPokemonLabEntrance from './scenes/KantoCinnabarIslandPokemonLabEntrance.js';
import KantoCinnabarIslandPokemonLabLounge from './scenes/KantoCinnabarIslandPokemonLabLounge.js';
import KantoCinnabarIslandPokemonLabResearchRoom from './scenes/KantoCinnabarIslandPokemonLabResearchRoom.js';
import KantoCinnabarIslandPokemonLabExperimentRoom from './scenes/KantoCinnabarIslandPokemonLabExperimentRoom.js';
import KantoIndigoPlateauPokemonCenterF1 from './scenes/KantoIndigoPlateauPokemonCenterF1.js';
import KantoSaffronCityCopycatsHouseF1 from './scenes/KantoSaffronCityCopycatsHouseF1.js';
import KantoSaffronCityCopycatsHouseF2 from './scenes/KantoSaffronCityCopycatsHouseF2.js';
import KantoSaffronCityDojo from './scenes/KantoSaffronCityDojo.js';
import KantoSaffronCityHouse from './scenes/KantoSaffronCityHouse.js';
import KantoSaffronCityMrPsychicsHouse from './scenes/KantoSaffronCityMrPsychicsHouse.js';
import KantoSaffronCityPokemonTrainerFanClub from './scenes/KantoSaffronCityPokemonTrainerFanClub.js';
import KantoRoute2ViridianForestSouthEntrance from './scenes/KantoRoute2ViridianForestSouthEntrance.js';
import KantoRoute2House from './scenes/KantoRoute2House.js';
import KantoRoute2EastBuilding from './scenes/KantoRoute2EastBuilding.js';
import KantoRoute2ViridianForestNorthEntrance from './scenes/KantoRoute2ViridianForestNorthEntrance.js';
import KantoRoute5PokemonDayCare from './scenes/KantoRoute5PokemonDayCare.js';
import KantoRoute5SouthEntrance from './scenes/KantoRoute5SouthEntrance.js';
import KantoRoute6NorthEntrance from './scenes/KantoRoute6NorthEntrance.js';
import KantoRoute6UnusedHouse from './scenes/KantoRoute6UnusedHouse.js';
import KantoRoute7EastEntrance from './scenes/KantoRoute7EastEntrance.js';
import KantoRoute8WestEntrance from './scenes/KantoRoute8WestEntrance.js';
import KantoRoute11EastEntranceF1 from './scenes/KantoRoute11EastEntranceF1.js';
import KantoRoute11EastEntranceF2 from './scenes/KantoRoute11EastEntranceF2.js';
import KantoRoute12NorthEntranceF1 from './scenes/KantoRoute12NorthEntranceF1.js';
import KantoRoute12NorthEntranceF2 from './scenes/KantoRoute12NorthEntranceF2.js';
import KantoRoute12FishingHouse from './scenes/KantoRoute12FishingHouse.js';
import KantoRoute15WestEntranceF1 from './scenes/KantoRoute15WestEntranceF1.js';
import KantoRoute15WestEntranceF2 from './scenes/KantoRoute15WestEntranceF2.js';
import KantoRoute16House from './scenes/KantoRoute16House.js';
import KantoRoute16NorthEntranceF1 from './scenes/KantoRoute16NorthEntranceF1.js';
import KantoRoute16NorthEntranceF2 from './scenes/KantoRoute16NorthEntranceF2.js';
import KantoRoute18EastEntranceF1 from './scenes/KantoRoute18EastEntranceF1.js';
import KantoRoute18EastEntranceF2 from './scenes/KantoRoute18EastEntranceF2.js';
import KantoRoute19UnusedHouse from './scenes/KantoRoute19UnusedHouse.js';
import KantoRoute22NorthEntrance from './scenes/KantoRoute22NorthEntrance.js';
import KantoRoute23UnusedHouse from './scenes/KantoRoute23UnusedHouse.js';
import KantoRoute25SeaCottage from './scenes/KantoRoute25SeaCottage.js';
import KantoMtMoonBF2 from './scenes/KantoMtMoonBF2.js';
import KantoSSAnneF1Corridor from './scenes/KantoSSAnneF1Corridor.js';
import KantoSSAnneF2Corridor from './scenes/KantoSSAnneF2Corridor.js';
import KantoSSAnneF3Corridor from './scenes/KantoSSAnneF3Corridor.js';
import KantoSSAnneBF1Corridor from './scenes/KantoSSAnneBF1Corridor.js';
import KantoSSAnneDeck from './scenes/KantoSSAnneDeck.js';
import KantoSSAnneKitchen from './scenes/KantoSSAnneKitchen.js';
import KantoSSAnneCaptainsOffice from './scenes/KantoSSAnneCaptainsOffice.js';
import KantoDiglettsCaveNorthEntrance from './scenes/KantoDiglettsCaveNorthEntrance.js';
import KantoDiglettsCaveBF1 from './scenes/KantoDiglettsCaveBF1.js';
import KantoDiglettsCaveSouthEntrance from './scenes/KantoDiglettsCaveSouthEntrance.js';
import KantoVictoryRoadF1 from './scenes/KantoVictoryRoadF1.js';
import KantoVictoryRoadF2 from './scenes/KantoVictoryRoadF2.js';
import KantoVictoryRoadF3 from './scenes/KantoVictoryRoadF3.js';
import KantoSafariZoneCenter from './scenes/KantoSafariZoneCenter.js';
import KantoSafariZoneEast from './scenes/KantoSafariZoneEast.js';
import KantoSafariZoneNorth from './scenes/KantoSafariZoneNorth.js';
import KantoSafariZoneWest from './scenes/KantoSafariZoneWest.js';
import KantoCeruleanCaveF1 from './scenes/KantoCeruleanCaveF1.js';
import KantoCeruleanCaveF2 from './scenes/KantoCeruleanCaveF2.js';
import KantoCeruleanCaveBF1 from './scenes/KantoCeruleanCaveBF1.js';
import KantoRockTunnelF1 from './scenes/KantoRockTunnelF1.js';
import KantoRockTunnelBF1 from './scenes/KantoRockTunnelBF1.js';
import KantoSeafoamIslandsF1 from './scenes/KantoSeafoamIslandsF1.js';
import KantoSeafoamIslandsBF1 from './scenes/KantoSeafoamIslandsBF1.js';
import KantoSeafoamIslandsBF2 from './scenes/KantoSeafoamIslandsBF2.js';
import KantoSeafoamIslandsBF3 from './scenes/KantoSeafoamIslandsBF3.js';
import KantoSeafoamIslandsBF4 from './scenes/KantoSeafoamIslandsBF4.js';
import KantoMtMoonBF1 from './scenes/KantoMtMoonBF1.js';
import KantoOneIsland from './scenes/KantoOneIsland.js';
import KantoKindleRoad from './scenes/KantoKindleRoad.js';
import KantoTreasureBeach from './scenes/KantoTreasureBeach.js';
import KantoMtEmber from './scenes/KantoMtEmber.js';
import KantoOneIslandPokemonCenterF1 from './scenes/KantoOneIslandPokemonCenterF1.js';
import KantoEmberSpa from './scenes/KantoEmberSpa.js';
import KantoMtEmberSummitPathF1 from './scenes/KantoMtEmberSummitPathF1.js';
import KantoMtEmberSummitPathF2 from './scenes/KantoMtEmberSummitPathF2.js';
import KantoMtEmberSummitPathF3 from './scenes/KantoMtEmberSummitPathF3.js';
import KantoMtEmberSummit from './scenes/KantoMtEmberSummit.js';
import KantoTwoIsland from './scenes/KantoTwoIsland.js';
import KantoCapeBrink from './scenes/KantoCapeBrink.js';
import KantoThreeIsland from './scenes/KantoThreeIsland.js';
import KantoThreeIslandPort from './scenes/KantoThreeIslandPort.js';
import KantoBondBridge from './scenes/KantoBondBridge.js';
import KantoFourIsland from './scenes/KantoFourIsland.js';
import KantoFiveIsland from './scenes/KantoFiveIsland.js';
import KantoWaterLabyrinth from './scenes/KantoWaterLabyrinth.js';
import KantoFiveIsleMeadow from './scenes/KantoFiveIsleMeadow.js';
import KantoMemorialPillar from './scenes/KantoMemorialPillar.js';
import KantoResortGorgeous from './scenes/KantoResortGorgeous.js';
import KantoSixIsland from './scenes/KantoSixIsland.js';
import KantoWaterPath from './scenes/KantoWaterPath.js';
import KantoGreenPath from './scenes/KantoGreenPath.js';
import KantoRuinValley from './scenes/KantoRuinValley.js';
import KantoOutcastIsland from './scenes/KantoOutcastIsland.js';
import KantoSevenIsland from './scenes/KantoSevenIsland.js';
import KantoTrainerTower from './scenes/KantoTrainerTower.js';
import KantoCanyonEntrance from './scenes/KantoCanyonEntrance.js';
import KantoSevaultCanyon from './scenes/KantoSevaultCanyon.js';
import KantoTanobyRuins from './scenes/KantoTanobyRuins.js';
import KantoNavelRock from './scenes/KantoNavelRock.js';
import KantoBirthIsland from './scenes/KantoBirthIsland.js';
import KantoTwoIslandJoyfulGameCorner from './scenes/KantoTwoIslandJoyfulGameCorner.js';
import KantoThreeIslandHouse1 from './scenes/KantoThreeIslandHouse1.js';
import KantoFourIslandPokemonDayCare from './scenes/KantoFourIslandPokemonDayCare.js';
import KantoFourIslandLoreleisHouse from './scenes/KantoFourIslandLoreleisHouse.js';
import KantoResortGorgeousHouse from './scenes/KantoResortGorgeousHouse.js';
import KantoRocketWarehouse from './scenes/KantoRocketWarehouse.js';
import KantoWaterPathHouse1 from './scenes/KantoWaterPathHouse1.js';
import KantoSevenIslandHouseRoom1 from './scenes/KantoSevenIslandHouseRoom1.js';
import KantoSevenIslandHouseRoom2 from './scenes/KantoSevenIslandHouseRoom2.js';
import KantoMoneanChamber from './scenes/KantoMoneanChamber.js';
import KantoLiptooChamber from './scenes/KantoLiptooChamber.js';
import KantoWeepthChamber from './scenes/KantoWeepthChamber.js';
import KantoDilfordChamber from './scenes/KantoDilfordChamber.js';
import KantoScufibChamber from './scenes/KantoScufibChamber.js';
import KantoRixyChamber from './scenes/KantoRixyChamber.js';
import KantoViapoisChamber from './scenes/KantoViapoisChamber.js';
import KantoTrainerTowerLobby from './scenes/KantoTrainerTowerLobby.js';
import KantoTrainerTowerF1 from './scenes/KantoTrainerTowerF1.js';
import KantoTrainerTowerF2 from './scenes/KantoTrainerTowerF2.js';
import KantoTrainerTowerF3 from './scenes/KantoTrainerTowerF3.js';
import KantoTrainerTowerF4 from './scenes/KantoTrainerTowerF4.js';
import KantoTrainerTowerF5 from './scenes/KantoTrainerTowerF5.js';
import KantoTrainerTowerF6 from './scenes/KantoTrainerTowerF6.js';
import KantoTrainerTowerF7 from './scenes/KantoTrainerTowerF7.js';
import KantoTrainerTowerF8 from './scenes/KantoTrainerTowerF8.js';
import KantoTrainerTowerRoof from './scenes/KantoTrainerTowerRoof.js';
import KantoTrainerTowerElevator from './scenes/KantoTrainerTowerElevator.js';
import KantoMtEmberRubyPathF1 from './scenes/KantoMtEmberRubyPathF1.js';
import KantoMtEmberRubyPathBF1 from './scenes/KantoMtEmberRubyPathBF1.js';
import KantoMtEmberRubyPathBF2 from './scenes/KantoMtEmberRubyPathBF2.js';
import KantoMtEmberRubyPathBF3 from './scenes/KantoMtEmberRubyPathBF3.js';
import KantoMtEmberRubyPathBF4 from './scenes/KantoMtEmberRubyPathBF4.js';
import KantoMtEmberRubyPathBF5 from './scenes/KantoMtEmberRubyPathBF5.js';
import KantoMtEmberRubyPathBF1Stairs from './scenes/KantoMtEmberRubyPathBF1Stairs.js';
import KantoMtEmberRubyPathBF2Stairs from './scenes/KantoMtEmberRubyPathBF2Stairs.js';
import KantoBerryForest from './scenes/KantoBerryForest.js';
import KantoDunsparceTunnel from './scenes/KantoDunsparceTunnel.js';
import KantoIcefallCaveEntrance from './scenes/KantoIcefallCaveEntrance.js';
import KantoIcefallCaveF1 from './scenes/KantoIcefallCaveF1.js';
import KantoIcefallCaveBF1 from './scenes/KantoIcefallCaveBF1.js';
import KantoIcefallCaveBack from './scenes/KantoIcefallCaveBack.js';
import KantoLostCaveEntrance from './scenes/KantoLostCaveEntrance.js';
import KantoLostCaveRoom1 from './scenes/KantoLostCaveRoom1.js';
import KantoLostCaveRoom2 from './scenes/KantoLostCaveRoom2.js';
import KantoLostCaveRoom3 from './scenes/KantoLostCaveRoom3.js';
import KantoLostCaveRoom4 from './scenes/KantoLostCaveRoom4.js';
import KantoLostCaveRoom5 from './scenes/KantoLostCaveRoom5.js';
import KantoLostCaveRoom6 from './scenes/KantoLostCaveRoom6.js';
import KantoLostCaveRoom7 from './scenes/KantoLostCaveRoom7.js';
import KantoLostCaveRoom8 from './scenes/KantoLostCaveRoom8.js';
import KantoLostCaveRoom9 from './scenes/KantoLostCaveRoom9.js';
import KantoLostCaveRoom10 from './scenes/KantoLostCaveRoom10.js';
import KantoLostCaveRoom11 from './scenes/KantoLostCaveRoom11.js';
import KantoLostCaveRoom12 from './scenes/KantoLostCaveRoom12.js';
import KantoLostCaveRoom13 from './scenes/KantoLostCaveRoom13.js';
import KantoLostCaveRoom14 from './scenes/KantoLostCaveRoom14.js';
import KantoDottedHoleF1 from './scenes/KantoDottedHoleF1.js';
import KantoDottedHoleBF1 from './scenes/KantoDottedHoleBF1.js';
import KantoDottedHoleBF2 from './scenes/KantoDottedHoleBF2.js';
import KantoDottedHoleBF3 from './scenes/KantoDottedHoleBF3.js';
import KantoDottedHoleBF4 from './scenes/KantoDottedHoleBF4.js';
import KantoDottedHoleSapphireRoom from './scenes/KantoDottedHoleSapphireRoom.js';
import KantoPatternBush from './scenes/KantoPatternBush.js';
import KantoAlteringCave from './scenes/KantoAlteringCave.js';
import KantoTanobyKey from './scenes/KantoTanobyKey.js';
import KantoNavelRockF1 from './scenes/KantoNavelRockF1.js';
import KantoNavelRockBF1 from './scenes/KantoNavelRockBF1.js';
import KantoNavelRockFork from './scenes/KantoNavelRockFork.js';
import KantoNavelRockSummit from './scenes/KantoNavelRockSummit.js';
import KantoNavelRockBase from './scenes/KantoNavelRockBase.js';
import KantoSeviiHouse from './scenes/KantoSeviiHouse.js';
import KantoSeviiHarbor from './scenes/KantoSeviiHarbor.js';
import KantoNavelRockPath1 from './scenes/KantoNavelRockPath1.js';
import KantoNavelRockPath2 from './scenes/KantoNavelRockPath2.js';
import KantoSSAnneF1Cabin from './scenes/KantoSSAnneF1Cabin.js';
import KantoSSAnneF2Cabin from './scenes/KantoSSAnneF2Cabin.js';

// World-specific character sprites
import kantoSprites from './characters/sprites/index.js';
import kantoTrainerSprites from './characters/battle/index.js';

// Sounds
import kantoSounds from './sounds.json';

// Items
import kantoItems from './items.js';

// Town Map (worlds/_mapbuild/townmap.py)
import kantoTownMap from './townmap/kanto.json';
import kantoTownMapImage from './townmap/kanto.png';
import islandsTownMap from './townmap/islands.json';
import islandsTownMapImage from './townmap/islands.png';

// Fame Checker (build-fame-checker.py, character/scripts/build-fame-checker.py)
import tileText from './tileText.js';
import fameCheckerPeople from './fame_checker.json';
import fameCheckerIcons from './fame_checker/icons.json';
import fameCheckerPeopleImage from './fame_checker/people.png';
import fameCheckerIconsImage from './fame_checker/icons.png';

// Credits (build-credits.py)
import credits from './credits/credits.json';
import credits_route23 from './credits/maps/route23.png';
import credits_viridian_city from './credits/maps/viridian_city.png';
import credits_pewter_city from './credits/maps/pewter_city.png';
import credits_cerulean_city from './credits/maps/cerulean_city.png';
import credits_route25 from './credits/maps/route25.png';
import credits_vermilion_city from './credits/maps/vermilion_city.png';
import credits_route10 from './credits/maps/route10.png';
import credits_celadon_city from './credits/maps/celadon_city.png';
import credits_saffron_city from './credits/maps/saffron_city.png';
import credits_route17 from './credits/maps/route17.png';
import credits_fuchsia_city from './credits/maps/fuchsia_city.png';
import credits_cinnabar_island from './credits/maps/cinnabar_island.png';
import credits_route21_north from './credits/maps/route21_north.png';

// GameDef
import gameDef from './gameDef.js';
import flyPoints from './flyPoints.js';
import flags from './flags.js';
import doors from './doors.js';
import quests from './quests.js';
import roamers from './roamers.js';
import { martKeys } from './martKeys.js';
import followerPlaces from './followerPlaces.js';
import battlePlaces from './battlePlaces.js';

registerWorld({
  maps: {
    'KantoPalletTown': KantoPalletTownMap,
    'KantoHeroHouseF1': KantoHeroHouseF1Map,
    'KantoHeroHouseF2': KantoHeroHouseF2Map,
    'KantoProfessorLab': KantoProfessorLabMap,
    'KantoRoute1': KantoRoute1Map,
    'KantoRoute21': KantoRoute21Map,
    'KantoRoute22': KantoRoute22Map,
    'KantoViridianCity': KantoViridianCityMap,
    'KantoRoute2': KantoRoute2Map,
    'KantoPewterCity': KantoPewterCityMap,
    'KantoRoute3': KantoRoute3Map,
    'KantoRoute4': KantoRoute4Map,
    'KantoCeruleanCity': KantoCeruleanCityMap,
    'KantoRoute5': KantoRoute5Map,
    'KantoSaffronCity': KantoSaffronCityMap,
    'KantoRoute6': KantoRoute6Map,
    'KantoRoute7': KantoRoute7Map,
    'KantoRoute8': KantoRoute8Map,
    'KantoRoute9': KantoRoute9Map,
    'KantoCeladonCity': KantoCeladonCityMap,
    'KantoRoute11': KantoRoute11Map,
    'KantoRoute12': KantoRoute12Map,
    'KantoRoute13': KantoRoute13Map,
    'KantoRoute14': KantoRoute14Map,
    'KantoRoute15': KantoRoute15Map,
    'KantoRoute16': KantoRoute16Map,
    'KantoRoute17': KantoRoute17Map,
    'KantoRoute18': KantoRoute18Map,
    'KantoFuchsiaCity': KantoFuchsiaCityMap,
    'KantoRoute19': KantoRoute19Map,
    'KantoRoute20': KantoRoute20Map,
    'KantoCinnabarIsland': KantoCinnabarIslandMap,
    'KantoLavenderTown': KantoLavenderTownMap,
    'KantoRoute23': KantoRoute23Map,
    'KantoRoute24': KantoRoute24Map,
    'KantoRoute25': KantoRoute25Map,
    'KantoViridianForest': KantoViridianForestMap,
    'KantoPokemonCenter': KantoPokemonCenterMap,
    'KantoMtMoonF1': KantoMtMoonF1Map,
    'KantoRivalHouse': KantoRivalHouseMap,
    'KantoPokeMart': KantoPokeMartMap,
    'KantoViridianCityHouse': KantoViridianCityHouseMap,
    'KantoPewterGym': KantoPewterGymMap,
    'KantoCeruleanGym': KantoCeruleanGymMap,
    'KantoVermilionGym': KantoVermilionGymMap,
    'KantoCeladonGym': KantoCeladonGymMap,
    'KantoFushsiaGym': KantoFushsiaGymMap,
    'KantoSaffronGym': KantoSaffronGymMap,
    'KantoCinnabarGym': KantoCinnabarGymMap,
    'KantoViridianGym': KantoViridianGymMap,
    'KantoRoute10': KantoRoute10Map,
    'KantoVermilionCity': KantoVermilionCityMap,
    'KantoIndigoPlateau_Exterior': KantoIndigoPlateau_ExteriorMap,
    'KantoUndergroundPathNorthEntrance': KantoUndergroundPathNorthEntranceMap,
    'KantoUndergroundPathNorthSouthTunnel': KantoUndergroundPathNorthSouthTunnelMap,
    'KantoUndergroundPathSouthEntrance': KantoUndergroundPathSouthEntranceMap,
    'KantoUndergroundPathWestEntrance': KantoUndergroundPathWestEntranceMap,
    'KantoUndergroundPathEastWestTunnel': KantoUndergroundPathEastWestTunnelMap,
    'KantoUndergroundPathEastEntrance': KantoUndergroundPathEastEntranceMap,
    'KantoRocketHideoutBF1': KantoRocketHideoutBF1Map,
    'KantoRocketHideoutBF2': KantoRocketHideoutBF2Map,
    'KantoRocketHideoutBF3': KantoRocketHideoutBF3Map,
    'KantoRocketHideoutBF4': KantoRocketHideoutBF4Map,
    'KantoRocketHideoutElevator': KantoRocketHideoutElevatorMap,
    'KantoSilphCoF1': KantoSilphCoF1Map,
    'KantoSilphCoF2': KantoSilphCoF2Map,
    'KantoSilphCoF3': KantoSilphCoF3Map,
    'KantoSilphCoF4': KantoSilphCoF4Map,
    'KantoSilphCoF5': KantoSilphCoF5Map,
    'KantoSilphCoF6': KantoSilphCoF6Map,
    'KantoSilphCoF7': KantoSilphCoF7Map,
    'KantoSilphCoF8': KantoSilphCoF8Map,
    'KantoSilphCoF9': KantoSilphCoF9Map,
    'KantoSilphCoF10': KantoSilphCoF10Map,
    'KantoSilphCoF11': KantoSilphCoF11Map,
    'KantoSilphCoElevator': KantoSilphCoElevatorMap,
    'KantoPokemonMansionF1': KantoPokemonMansionF1Map,
    'KantoPokemonMansionF2': KantoPokemonMansionF2Map,
    'KantoPokemonMansionF3': KantoPokemonMansionF3Map,
    'KantoPokemonMansionBF1': KantoPokemonMansionBF1Map,
    'KantoSafariZoneCenterRestHouse': KantoSafariZoneCenterRestHouseMap,
    'KantoSafariZoneEastRestHouse': KantoSafariZoneEastRestHouseMap,
    'KantoSafariZoneNorthRestHouse': KantoSafariZoneNorthRestHouseMap,
    'KantoSafariZoneWestRestHouse': KantoSafariZoneWestRestHouseMap,
    'KantoSafariZoneSecretHouse': KantoSafariZoneSecretHouseMap,
    'KantoPokemonLeagueLoreleisRoom': KantoPokemonLeagueLoreleisRoomMap,
    'KantoPokemonLeagueBrunosRoom': KantoPokemonLeagueBrunosRoomMap,
    'KantoPokemonLeagueAgathasRoom': KantoPokemonLeagueAgathasRoomMap,
    'KantoPokemonLeagueLancesRoom': KantoPokemonLeagueLancesRoomMap,
    'KantoPokemonLeagueChampionsRoom': KantoPokemonLeagueChampionsRoomMap,
    'KantoPokemonLeagueHallOfFame': KantoPokemonLeagueHallOfFameMap,
    'KantoPokemonTowerF1': KantoPokemonTowerF1Map,
    'KantoPokemonTowerF2': KantoPokemonTowerF2Map,
    'KantoPokemonTowerF3': KantoPokemonTowerF3Map,
    'KantoPokemonTowerF4': KantoPokemonTowerF4Map,
    'KantoPokemonTowerF5': KantoPokemonTowerF5Map,
    'KantoPokemonTowerF6': KantoPokemonTowerF6Map,
    'KantoPokemonTowerF7': KantoPokemonTowerF7Map,
    'KantoPowerPlant': KantoPowerPlantMap,
    'KantoViridianCitySchool': KantoViridianCitySchoolMap,
    'KantoPewterCityMuseumF1': KantoPewterCityMuseumF1Map,
    'KantoPewterCityMuseumF2': KantoPewterCityMuseumF2Map,
    'KantoPewterCityHouse1': KantoPewterCityHouse1Map,
    'KantoPewterCityHouse2': KantoPewterCityHouse2Map,
    'KantoCeruleanCityHouse1': KantoCeruleanCityHouse1Map,
    'KantoCeruleanCityHouse2': KantoCeruleanCityHouse2Map,
    'KantoCeruleanCityHouse3': KantoCeruleanCityHouse3Map,
    'KantoCeruleanCityBikeShop': KantoCeruleanCityBikeShopMap,
    'KantoCeruleanCityHouse4': KantoCeruleanCityHouse4Map,
    'KantoCeruleanCityHouse5': KantoCeruleanCityHouse5Map,
    'KantoLavenderTownVolunteerPokemonHouse': KantoLavenderTownVolunteerPokemonHouseMap,
    'KantoLavenderTownHouse1': KantoLavenderTownHouse1Map,
    'KantoLavenderTownHouse2': KantoLavenderTownHouse2Map,
    'KantoVermilionCityHouse1': KantoVermilionCityHouse1Map,
    'KantoVermilionCityPokemonFanClub': KantoVermilionCityPokemonFanClubMap,
    'KantoVermilionCityHouse2': KantoVermilionCityHouse2Map,
    'KantoVermilionCityHouse3': KantoVermilionCityHouse3Map,
    'KantoCeladonCityDepartmentStoreF1': KantoCeladonCityDepartmentStoreF1Map,
    'KantoCeladonCityDepartmentStoreF2': KantoCeladonCityDepartmentStoreF2Map,
    'KantoCeladonCityDepartmentStoreF3': KantoCeladonCityDepartmentStoreF3Map,
    'KantoCeladonCityDepartmentStoreF4': KantoCeladonCityDepartmentStoreF4Map,
    'KantoCeladonCityDepartmentStoreF5': KantoCeladonCityDepartmentStoreF5Map,
    'KantoCeladonCityDepartmentStoreRoof': KantoCeladonCityDepartmentStoreRoofMap,
    'KantoCeladonCityDepartmentStoreElevator': KantoCeladonCityDepartmentStoreElevatorMap,
    'KantoCeladonMansionF1': KantoCeladonMansionF1Map,
    'KantoCeladonMansionF2': KantoCeladonMansionF2Map,
    'KantoCeladonMansionF3': KantoCeladonMansionF3Map,
    'KantoCeladonMansionRoof': KantoCeladonMansionRoofMap,
    'KantoCeladonMansionRoofRoom': KantoCeladonMansionRoofRoomMap,
    'KantoCeladonCityGameCorner': KantoCeladonCityGameCornerMap,
    'KantoCeladonCityGameCornerPrizeRoom': KantoCeladonCityGameCornerPrizeRoomMap,
    'KantoCeladonCityRestaurant': KantoCeladonCityRestaurantMap,
    'KantoCeladonCityHouse1': KantoCeladonCityHouse1Map,
    'KantoCeladonCityHotel': KantoCeladonCityHotelMap,
    'KantoFuchsiaCitySafariZoneEntrance': KantoFuchsiaCitySafariZoneEntranceMap,
    'KantoFuchsiaCitySafariZoneOffice': KantoFuchsiaCitySafariZoneOfficeMap,
    'KantoFuchsiaCityHouse1': KantoFuchsiaCityHouse1Map,
    'KantoFuchsiaCityWardensHouse': KantoFuchsiaCityWardensHouseMap,
    'KantoFuchsiaCityHouse2': KantoFuchsiaCityHouse2Map,
    'KantoFuchsiaCityHouse3': KantoFuchsiaCityHouse3Map,
    'KantoCinnabarIslandPokemonLabEntrance': KantoCinnabarIslandPokemonLabEntranceMap,
    'KantoCinnabarIslandPokemonLabLounge': KantoCinnabarIslandPokemonLabLoungeMap,
    'KantoCinnabarIslandPokemonLabResearchRoom': KantoCinnabarIslandPokemonLabResearchRoomMap,
    'KantoCinnabarIslandPokemonLabExperimentRoom': KantoCinnabarIslandPokemonLabExperimentRoomMap,
    'KantoIndigoPlateauPokemonCenterF1': KantoIndigoPlateauPokemonCenterF1Map,
    'KantoSaffronCityCopycatsHouseF1': KantoSaffronCityCopycatsHouseF1Map,
    'KantoSaffronCityCopycatsHouseF2': KantoSaffronCityCopycatsHouseF2Map,
    'KantoSaffronCityDojo': KantoSaffronCityDojoMap,
    'KantoSaffronCityHouse': KantoSaffronCityHouseMap,
    'KantoSaffronCityMrPsychicsHouse': KantoSaffronCityMrPsychicsHouseMap,
    'KantoSaffronCityPokemonTrainerFanClub': KantoSaffronCityPokemonTrainerFanClubMap,
    'KantoRoute2ViridianForestSouthEntrance': KantoRoute2ViridianForestSouthEntranceMap,
    'KantoRoute2House': KantoRoute2HouseMap,
    'KantoRoute2EastBuilding': KantoRoute2EastBuildingMap,
    'KantoRoute2ViridianForestNorthEntrance': KantoRoute2ViridianForestNorthEntranceMap,
    'KantoRoute5PokemonDayCare': KantoRoute5PokemonDayCareMap,
    'KantoRoute5SouthEntrance': KantoRoute5SouthEntranceMap,
    'KantoRoute6NorthEntrance': KantoRoute6NorthEntranceMap,
    'KantoRoute6UnusedHouse': KantoRoute6UnusedHouseMap,
    'KantoRoute7EastEntrance': KantoRoute7EastEntranceMap,
    'KantoRoute8WestEntrance': KantoRoute8WestEntranceMap,
    'KantoRoute11EastEntranceF1': KantoRoute11EastEntranceF1Map,
    'KantoRoute11EastEntranceF2': KantoRoute11EastEntranceF2Map,
    'KantoRoute12NorthEntranceF1': KantoRoute12NorthEntranceF1Map,
    'KantoRoute12NorthEntranceF2': KantoRoute12NorthEntranceF2Map,
    'KantoRoute12FishingHouse': KantoRoute12FishingHouseMap,
    'KantoRoute15WestEntranceF1': KantoRoute15WestEntranceF1Map,
    'KantoRoute15WestEntranceF2': KantoRoute15WestEntranceF2Map,
    'KantoRoute16House': KantoRoute16HouseMap,
    'KantoRoute16NorthEntranceF1': KantoRoute16NorthEntranceF1Map,
    'KantoRoute16NorthEntranceF2': KantoRoute16NorthEntranceF2Map,
    'KantoRoute18EastEntranceF1': KantoRoute18EastEntranceF1Map,
    'KantoRoute18EastEntranceF2': KantoRoute18EastEntranceF2Map,
    'KantoRoute19UnusedHouse': KantoRoute19UnusedHouseMap,
    'KantoRoute22NorthEntrance': KantoRoute22NorthEntranceMap,
    'KantoRoute23UnusedHouse': KantoRoute23UnusedHouseMap,
    'KantoRoute25SeaCottage': KantoRoute25SeaCottageMap,
    'KantoMtMoonBF2': KantoMtMoonBF2Map,
    'KantoSSAnneF1Corridor': KantoSSAnneF1CorridorMap,
    'KantoSSAnneF2Corridor': KantoSSAnneF2CorridorMap,
    'KantoSSAnneF3Corridor': KantoSSAnneF3CorridorMap,
    'KantoSSAnneBF1Corridor': KantoSSAnneBF1CorridorMap,
    'KantoSSAnneDeck': KantoSSAnneDeckMap,
    'KantoSSAnneKitchen': KantoSSAnneKitchenMap,
    'KantoSSAnneCaptainsOffice': KantoSSAnneCaptainsOfficeMap,
    'KantoDiglettsCaveNorthEntrance': KantoDiglettsCaveNorthEntranceMap,
    'KantoDiglettsCaveBF1': KantoDiglettsCaveBF1Map,
    'KantoDiglettsCaveSouthEntrance': KantoDiglettsCaveSouthEntranceMap,
    'KantoVictoryRoadF1': KantoVictoryRoadF1Map,
    'KantoVictoryRoadF2': KantoVictoryRoadF2Map,
    'KantoVictoryRoadF3': KantoVictoryRoadF3Map,
    'KantoSafariZoneCenter': KantoSafariZoneCenterMap,
    'KantoSafariZoneEast': KantoSafariZoneEastMap,
    'KantoSafariZoneNorth': KantoSafariZoneNorthMap,
    'KantoSafariZoneWest': KantoSafariZoneWestMap,
    'KantoCeruleanCaveF1': KantoCeruleanCaveF1Map,
    'KantoCeruleanCaveF2': KantoCeruleanCaveF2Map,
    'KantoCeruleanCaveBF1': KantoCeruleanCaveBF1Map,
    'KantoRockTunnelF1': KantoRockTunnelF1Map,
    'KantoRockTunnelBF1': KantoRockTunnelBF1Map,
    'KantoSeafoamIslandsF1': KantoSeafoamIslandsF1Map,
    'KantoSeafoamIslandsBF1': KantoSeafoamIslandsBF1Map,
    'KantoSeafoamIslandsBF2': KantoSeafoamIslandsBF2Map,
    'KantoSeafoamIslandsBF3': KantoSeafoamIslandsBF3Map,
    'KantoSeafoamIslandsBF4': KantoSeafoamIslandsBF4Map,
    'KantoMtMoonBF1': KantoMtMoonBF1Map,
    'KantoOneIsland': KantoOneIslandMap,
    'KantoKindleRoad': KantoKindleRoadMap,
    'KantoTreasureBeach': KantoTreasureBeachMap,
    'KantoMtEmber': KantoMtEmberMap,
    'KantoOneIslandPokemonCenterF1': KantoOneIslandPokemonCenterF1Map,
    'KantoEmberSpa': KantoEmberSpaMap,
    'KantoMtEmberSummitPathF1': KantoMtEmberSummitPathF1Map,
    'KantoMtEmberSummitPathF2': KantoMtEmberSummitPathF2Map,
    'KantoMtEmberSummitPathF3': KantoMtEmberSummitPathF3Map,
    'KantoMtEmberSummit': KantoMtEmberSummitMap,
    'KantoTwoIsland': KantoTwoIslandMap,
    'KantoCapeBrink': KantoCapeBrinkMap,
    'KantoThreeIsland': KantoThreeIslandMap,
    'KantoThreeIslandPort': KantoThreeIslandPortMap,
    'KantoBondBridge': KantoBondBridgeMap,
    'KantoFourIsland': KantoFourIslandMap,
    'KantoFiveIsland': KantoFiveIslandMap,
    'KantoWaterLabyrinth': KantoWaterLabyrinthMap,
    'KantoFiveIsleMeadow': KantoFiveIsleMeadowMap,
    'KantoMemorialPillar': KantoMemorialPillarMap,
    'KantoResortGorgeous': KantoResortGorgeousMap,
    'KantoSixIsland': KantoSixIslandMap,
    'KantoWaterPath': KantoWaterPathMap,
    'KantoGreenPath': KantoGreenPathMap,
    'KantoRuinValley': KantoRuinValleyMap,
    'KantoOutcastIsland': KantoOutcastIslandMap,
    'KantoSevenIsland': KantoSevenIslandMap,
    'KantoTrainerTower': KantoTrainerTowerMap,
    'KantoCanyonEntrance': KantoCanyonEntranceMap,
    'KantoSevaultCanyon': KantoSevaultCanyonMap,
    'KantoTanobyRuins': KantoTanobyRuinsMap,
    'KantoNavelRock': KantoNavelRockMap,
    'KantoBirthIsland': KantoBirthIslandMap,
    'KantoTwoIslandJoyfulGameCorner': KantoTwoIslandJoyfulGameCornerMap,
    'KantoThreeIslandHouse1': KantoThreeIslandHouse1Map,
    'KantoFourIslandPokemonDayCare': KantoFourIslandPokemonDayCareMap,
    'KantoFourIslandLoreleisHouse': KantoFourIslandLoreleisHouseMap,
    'KantoResortGorgeousHouse': KantoResortGorgeousHouseMap,
    'KantoRocketWarehouse': KantoRocketWarehouseMap,
    'KantoWaterPathHouse1': KantoWaterPathHouse1Map,
    'KantoSevenIslandHouseRoom1': KantoSevenIslandHouseRoom1Map,
    'KantoSevenIslandHouseRoom2': KantoSevenIslandHouseRoom2Map,
    'KantoMoneanChamber': KantoMoneanChamberMap,
    'KantoLiptooChamber': KantoLiptooChamberMap,
    'KantoWeepthChamber': KantoWeepthChamberMap,
    'KantoDilfordChamber': KantoDilfordChamberMap,
    'KantoScufibChamber': KantoScufibChamberMap,
    'KantoRixyChamber': KantoRixyChamberMap,
    'KantoViapoisChamber': KantoViapoisChamberMap,
    'KantoTrainerTowerLobby': KantoTrainerTowerLobbyMap,
    'KantoTrainerTowerF1': KantoTrainerTowerF1Map,
    'KantoTrainerTowerF2': KantoTrainerTowerF2Map,
    'KantoTrainerTowerF3': KantoTrainerTowerF3Map,
    'KantoTrainerTowerF4': KantoTrainerTowerF4Map,
    'KantoTrainerTowerF5': KantoTrainerTowerF5Map,
    'KantoTrainerTowerF6': KantoTrainerTowerF6Map,
    'KantoTrainerTowerF7': KantoTrainerTowerF7Map,
    'KantoTrainerTowerF8': KantoTrainerTowerF8Map,
    'KantoTrainerTowerRoof': KantoTrainerTowerRoofMap,
    'KantoTrainerTowerElevator': KantoTrainerTowerElevatorMap,
    'KantoMtEmberRubyPathF1': KantoMtEmberRubyPathF1Map,
    'KantoMtEmberRubyPathBF1': KantoMtEmberRubyPathBF1Map,
    'KantoMtEmberRubyPathBF2': KantoMtEmberRubyPathBF2Map,
    'KantoMtEmberRubyPathBF3': KantoMtEmberRubyPathBF3Map,
    'KantoMtEmberRubyPathBF4': KantoMtEmberRubyPathBF4Map,
    'KantoMtEmberRubyPathBF5': KantoMtEmberRubyPathBF5Map,
    'KantoMtEmberRubyPathBF1Stairs': KantoMtEmberRubyPathBF1StairsMap,
    'KantoMtEmberRubyPathBF2Stairs': KantoMtEmberRubyPathBF2StairsMap,
    'KantoBerryForest': KantoBerryForestMap,
    'KantoDunsparceTunnel': KantoDunsparceTunnelMap,
    'KantoIcefallCaveEntrance': KantoIcefallCaveEntranceMap,
    'KantoIcefallCaveF1': KantoIcefallCaveF1Map,
    'KantoIcefallCaveBF1': KantoIcefallCaveBF1Map,
    'KantoIcefallCaveBack': KantoIcefallCaveBackMap,
    'KantoLostCaveEntrance': KantoLostCaveEntranceMap,
    'KantoLostCaveRoom1': KantoLostCaveRoom1Map,
    'KantoLostCaveRoom2': KantoLostCaveRoom2Map,
    'KantoLostCaveRoom3': KantoLostCaveRoom3Map,
    'KantoLostCaveRoom4': KantoLostCaveRoom4Map,
    'KantoLostCaveRoom5': KantoLostCaveRoom5Map,
    'KantoLostCaveRoom6': KantoLostCaveRoom6Map,
    'KantoLostCaveRoom7': KantoLostCaveRoom7Map,
    'KantoLostCaveRoom8': KantoLostCaveRoom8Map,
    'KantoLostCaveRoom9': KantoLostCaveRoom9Map,
    'KantoLostCaveRoom10': KantoLostCaveRoom10Map,
    'KantoLostCaveRoom11': KantoLostCaveRoom11Map,
    'KantoLostCaveRoom12': KantoLostCaveRoom12Map,
    'KantoLostCaveRoom13': KantoLostCaveRoom13Map,
    'KantoLostCaveRoom14': KantoLostCaveRoom14Map,
    'KantoDottedHoleF1': KantoDottedHoleF1Map,
    'KantoDottedHoleBF1': KantoDottedHoleBF1Map,
    'KantoDottedHoleBF2': KantoDottedHoleBF2Map,
    'KantoDottedHoleBF3': KantoDottedHoleBF3Map,
    'KantoDottedHoleBF4': KantoDottedHoleBF4Map,
    'KantoDottedHoleSapphireRoom': KantoDottedHoleSapphireRoomMap,
    'KantoPatternBush': KantoPatternBushMap,
    'KantoAlteringCave': KantoAlteringCaveMap,
    'KantoTanobyKey': KantoTanobyKeyMap,
    'KantoNavelRockF1': KantoNavelRockF1Map,
    'KantoNavelRockBF1': KantoNavelRockBF1Map,
    'KantoNavelRockFork': KantoNavelRockForkMap,
    'KantoNavelRockSummit': KantoNavelRockSummitMap,
    'KantoNavelRockBase': KantoNavelRockBaseMap,
    'KantoSeviiHouse': KantoSeviiHouseMap,
    'KantoSeviiHarbor': KantoSeviiHarborMap,
    'KantoNavelRockPath1': KantoNavelRockPath1Map,
    'KantoNavelRockPath2': KantoNavelRockPath2Map,
    'KantoSSAnneF1Cabin': KantoSSAnneF1CabinMap,
    'KantoSSAnneF2Cabin': KantoSSAnneF2CabinMap,
  },
  interactables: {
    name: 'kanto_interactables', url: kanto_interactables,
    json: kanto_interactables_json, gen3Map: kanto_interactables_gen3,
  },
  tilesets: {
    'kanto_outside': { url: kanto_outside, json: kanto_outside_json },
    'kanto_inside':  { url: kanto_inside,  json: kanto_inside_json },
    'kanto_dungeons': { url: kanto_dungeons, json: kanto_dungeons_json },
    'kanto_extras':   { url: kanto_extras,   json: kanto_extras_json },
  },
  worldMapKeys: {
    'pallet.json': 'KantoPalletTown',
    'route1.json': 'KantoRoute1',
    'viridian_city.json': 'KantoViridianCity',
    'route21.json': 'KantoRoute21',
    'route22.json': 'KantoRoute22',
    'route2.json': 'KantoRoute2',
    'pewter_city.json': 'KantoPewterCity',
    'route3.json': 'KantoRoute3',
    'route4.json': 'KantoRoute4',
    'cerulean_city.json': 'KantoCeruleanCity',
    'route5.json': 'KantoRoute5',
    'saffron_city.json': 'KantoSaffronCity',
    'route6.json': 'KantoRoute6',
    'route7.json': 'KantoRoute7',
    'route8.json': 'KantoRoute8',
    'route9.json': 'KantoRoute9',
    'celadon_city.json': 'KantoCeladonCity',
    'route11.json': 'KantoRoute11',
    'route12.json': 'KantoRoute12',
    'route13.json': 'KantoRoute13',
    'route14.json': 'KantoRoute14',
    'route15.json': 'KantoRoute15',
    'route16.json': 'KantoRoute16',
    'route17.json': 'KantoRoute17',
    'route18.json': 'KantoRoute18',
    'fuchsia_city.json': 'KantoFuchsiaCity',
    'route19.json': 'KantoRoute19',
    'route20.json': 'KantoRoute20',
    'cinnabar_island.json': 'KantoCinnabarIsland',
    'lavender_town.json': 'KantoLavenderTown',
    'route23.json': 'KantoRoute23',
    'route24.json': 'KantoRoute24',
    'route25.json': 'KantoRoute25',
    'route10.json':        'KantoRoute10',
    'vermilion_city.json': 'KantoVermilionCity',
    'indigo_plateau_exterior.json': 'KantoIndigoPlateau_Exterior',
    'one_island.json':     'KantoOneIsland',
    'kindle_road.json':    'KantoKindleRoad',
    'treasure_beach.json': 'KantoTreasureBeach',
    'mt_ember.json':       'KantoMtEmber',
    'two_island.json':     'KantoTwoIsland',
    'cape_brink.json':     'KantoCapeBrink',
    'three_island.json':   'KantoThreeIsland',
    'three_island_port.json': 'KantoThreeIslandPort',
    'bond_bridge.json':    'KantoBondBridge',
    'four_island.json':    'KantoFourIsland',
    'five_island.json':    'KantoFiveIsland',
    'water_labyrinth.json': 'KantoWaterLabyrinth',
    'five_isle_meadow.json': 'KantoFiveIsleMeadow',
    'memorial_pillar.json': 'KantoMemorialPillar',
    'resort_gorgeous.json': 'KantoResortGorgeous',
    'six_island.json':     'KantoSixIsland',
    'water_path.json':     'KantoWaterPath',
    'green_path.json':     'KantoGreenPath',
    'ruin_valley.json':    'KantoRuinValley',
    'outcast_island.json': 'KantoOutcastIsland',
    'seven_island.json':   'KantoSevenIsland',
    'trainer_tower.json':  'KantoTrainerTower',
    'canyon_entrance.json': 'KantoCanyonEntrance',
    'sevault_canyon.json': 'KantoSevaultCanyon',
    'tanoby_ruins.json':   'KantoTanobyRuins',
    'navel_rock.json':     'KantoNavelRock',
    'birth_island.json':   'KantoBirthIsland',
  },
  doors,
  worldFile: JSON.parse(kantoWorldRaw),
  insideMapSceneKeys: [
    'KantoHeroHouseF1',
    'KantoHeroHouseF2',
    'KantoProfessorLab',
    'KantoViridianForest',
    'KantoPewterGym',
    'KantoCeruleanGym',
    'KantoVermilionGym',
    'KantoCeladonGym',
    'KantoFushsiaGym',
    'KantoSaffronGym',
    'KantoCinnabarGym',
    'KantoViridianGym',
    'KantoPokemonCenter',
    'KantoRivalHouse',
    'KantoPokeMart',
    'KantoViridianCityHouse',
    'KantoUndergroundPathNorthEntrance',
    'KantoUndergroundPathNorthSouthTunnel',
    'KantoUndergroundPathSouthEntrance',
    'KantoUndergroundPathWestEntrance',
    'KantoUndergroundPathEastWestTunnel',
    'KantoUndergroundPathEastEntrance',
    'KantoRocketHideoutBF1',
    'KantoRocketHideoutBF2',
    'KantoRocketHideoutBF3',
    'KantoRocketHideoutBF4',
    'KantoRocketHideoutElevator',
    'KantoSilphCoF1',
    'KantoSilphCoF2',
    'KantoSilphCoF3',
    'KantoSilphCoF4',
    'KantoSilphCoF5',
    'KantoSilphCoF6',
    'KantoSilphCoF7',
    'KantoSilphCoF8',
    'KantoSilphCoF9',
    'KantoSilphCoF10',
    'KantoSilphCoF11',
    'KantoSilphCoElevator',
    'KantoPokemonMansionF1',
    'KantoPokemonMansionF2',
    'KantoPokemonMansionF3',
    'KantoPokemonMansionBF1',
    'KantoSafariZoneCenterRestHouse',
    'KantoSafariZoneEastRestHouse',
    'KantoSafariZoneNorthRestHouse',
    'KantoSafariZoneWestRestHouse',
    'KantoSafariZoneSecretHouse',
    'KantoPokemonLeagueLoreleisRoom',
    'KantoPokemonLeagueBrunosRoom',
    'KantoPokemonLeagueAgathasRoom',
    'KantoPokemonLeagueLancesRoom',
    'KantoPokemonLeagueChampionsRoom',
    'KantoPokemonLeagueHallOfFame',
    'KantoPokemonTowerF1',
    'KantoPokemonTowerF2',
    'KantoPokemonTowerF3',
    'KantoPokemonTowerF4',
    'KantoPokemonTowerF5',
    'KantoPokemonTowerF6',
    'KantoPokemonTowerF7',
    'KantoPowerPlant',
    'KantoViridianCitySchool',
    'KantoPewterCityMuseumF1',
    'KantoPewterCityMuseumF2',
    'KantoPewterCityHouse1',
    'KantoPewterCityHouse2',
    'KantoCeruleanCityHouse1',
    'KantoCeruleanCityHouse2',
    'KantoCeruleanCityHouse3',
    'KantoCeruleanCityBikeShop',
    'KantoCeruleanCityHouse4',
    'KantoCeruleanCityHouse5',
    'KantoLavenderTownVolunteerPokemonHouse',
    'KantoLavenderTownHouse1',
    'KantoLavenderTownHouse2',
    'KantoVermilionCityHouse1',
    'KantoVermilionCityPokemonFanClub',
    'KantoVermilionCityHouse2',
    'KantoVermilionCityHouse3',
    'KantoCeladonCityDepartmentStoreF1',
    'KantoCeladonCityDepartmentStoreF2',
    'KantoCeladonCityDepartmentStoreF3',
    'KantoCeladonCityDepartmentStoreF4',
    'KantoCeladonCityDepartmentStoreF5',
    'KantoCeladonCityDepartmentStoreRoof',
    'KantoCeladonCityDepartmentStoreElevator',
    'KantoCeladonMansionF1',
    'KantoCeladonMansionF2',
    'KantoCeladonMansionF3',
    'KantoCeladonMansionRoof',
    'KantoCeladonMansionRoofRoom',
    'KantoCeladonCityGameCorner',
    'KantoCeladonCityGameCornerPrizeRoom',
    'KantoCeladonCityRestaurant',
    'KantoCeladonCityHouse1',
    'KantoCeladonCityHotel',
    'KantoFuchsiaCitySafariZoneEntrance',
    'KantoFuchsiaCitySafariZoneOffice',
    'KantoFuchsiaCityHouse1',
    'KantoFuchsiaCityWardensHouse',
    'KantoFuchsiaCityHouse2',
    'KantoFuchsiaCityHouse3',
    'KantoCinnabarIslandPokemonLabEntrance',
    'KantoCinnabarIslandPokemonLabLounge',
    'KantoCinnabarIslandPokemonLabResearchRoom',
    'KantoCinnabarIslandPokemonLabExperimentRoom',
    'KantoIndigoPlateauPokemonCenterF1',
    'KantoSaffronCityCopycatsHouseF1',
    'KantoSaffronCityCopycatsHouseF2',
    'KantoSaffronCityDojo',
    'KantoSaffronCityHouse',
    'KantoSaffronCityMrPsychicsHouse',
    'KantoSaffronCityPokemonTrainerFanClub',
    'KantoRoute2ViridianForestSouthEntrance',
    'KantoRoute2House',
    'KantoRoute2EastBuilding',
    'KantoRoute2ViridianForestNorthEntrance',
    'KantoRoute5PokemonDayCare',
    'KantoRoute5SouthEntrance',
    'KantoRoute6NorthEntrance',
    'KantoRoute6UnusedHouse',
    'KantoRoute7EastEntrance',
    'KantoRoute8WestEntrance',
    'KantoRoute11EastEntranceF1',
    'KantoRoute11EastEntranceF2',
    'KantoRoute12NorthEntranceF1',
    'KantoRoute12NorthEntranceF2',
    'KantoRoute12FishingHouse',
    'KantoRoute15WestEntranceF1',
    'KantoRoute15WestEntranceF2',
    'KantoRoute16House',
    'KantoRoute16NorthEntranceF1',
    'KantoRoute16NorthEntranceF2',
    'KantoRoute18EastEntranceF1',
    'KantoRoute18EastEntranceF2',
    'KantoRoute19UnusedHouse',
    'KantoRoute22NorthEntrance',
    'KantoRoute23UnusedHouse',
    'KantoRoute25SeaCottage',
    'KantoMtMoonF1',
    'KantoMtMoonBF2',
    'KantoSSAnneF1Corridor',
    'KantoSSAnneF2Corridor',
    'KantoSSAnneF3Corridor',
    'KantoSSAnneBF1Corridor',
    'KantoSSAnneDeck',
    'KantoSSAnneKitchen',
    'KantoSSAnneCaptainsOffice',
    'KantoDiglettsCaveNorthEntrance',
    'KantoDiglettsCaveBF1',
    'KantoDiglettsCaveSouthEntrance',
    'KantoVictoryRoadF1',
    'KantoVictoryRoadF2',
    'KantoVictoryRoadF3',
    'KantoSafariZoneCenter',
    'KantoSafariZoneEast',
    'KantoSafariZoneNorth',
    'KantoSafariZoneWest',
    'KantoCeruleanCaveF1',
    'KantoCeruleanCaveF2',
    'KantoCeruleanCaveBF1',
    'KantoRockTunnelF1',
    'KantoRockTunnelBF1',
    'KantoSeafoamIslandsF1',
    'KantoSeafoamIslandsBF1',
    'KantoSeafoamIslandsBF2',
    'KantoSeafoamIslandsBF3',
    'KantoSeafoamIslandsBF4',
    'KantoMtMoonBF1',
    'KantoOneIslandPokemonCenterF1',
    'KantoEmberSpa',
    'KantoMtEmberSummitPathF1',
    'KantoMtEmberSummitPathF2',
    'KantoMtEmberSummitPathF3',
    'KantoMtEmberSummit',
    'KantoTwoIslandJoyfulGameCorner',
    'KantoThreeIslandHouse1',
    'KantoFourIslandPokemonDayCare',
    'KantoFourIslandLoreleisHouse',
    'KantoResortGorgeousHouse',
    'KantoRocketWarehouse',
    'KantoWaterPathHouse1',
    'KantoSevenIslandHouseRoom1',
    'KantoSevenIslandHouseRoom2',
    'KantoMoneanChamber',
    'KantoLiptooChamber',
    'KantoWeepthChamber',
    'KantoDilfordChamber',
    'KantoScufibChamber',
    'KantoRixyChamber',
    'KantoViapoisChamber',
    'KantoTrainerTowerLobby',
    'KantoTrainerTowerF1',
    'KantoTrainerTowerF2',
    'KantoTrainerTowerF3',
    'KantoTrainerTowerF4',
    'KantoTrainerTowerF5',
    'KantoTrainerTowerF6',
    'KantoTrainerTowerF7',
    'KantoTrainerTowerF8',
    'KantoTrainerTowerRoof',
    'KantoTrainerTowerElevator',
    'KantoMtEmberRubyPathF1',
    'KantoMtEmberRubyPathBF1',
    'KantoMtEmberRubyPathBF2',
    'KantoMtEmberRubyPathBF3',
    'KantoMtEmberRubyPathBF4',
    'KantoMtEmberRubyPathBF5',
    'KantoMtEmberRubyPathBF1Stairs',
    'KantoMtEmberRubyPathBF2Stairs',
    'KantoBerryForest',
    'KantoDunsparceTunnel',
    'KantoIcefallCaveEntrance',
    'KantoIcefallCaveF1',
    'KantoIcefallCaveBF1',
    'KantoIcefallCaveBack',
    'KantoLostCaveEntrance',
    'KantoLostCaveRoom1',
    'KantoLostCaveRoom2',
    'KantoLostCaveRoom3',
    'KantoLostCaveRoom4',
    'KantoLostCaveRoom5',
    'KantoLostCaveRoom6',
    'KantoLostCaveRoom7',
    'KantoLostCaveRoom8',
    'KantoLostCaveRoom9',
    'KantoLostCaveRoom10',
    'KantoLostCaveRoom11',
    'KantoLostCaveRoom12',
    'KantoLostCaveRoom13',
    'KantoLostCaveRoom14',
    'KantoDottedHoleF1',
    'KantoDottedHoleBF1',
    'KantoDottedHoleBF2',
    'KantoDottedHoleBF3',
    'KantoDottedHoleBF4',
    'KantoDottedHoleSapphireRoom',
    'KantoPatternBush',
    'KantoAlteringCave',
    'KantoTanobyKey',
    'KantoNavelRockF1',
    'KantoNavelRockBF1',
    'KantoNavelRockFork',
    'KantoNavelRockSummit',
    'KantoNavelRockBase',
    'KantoSeviiHouse',
    'KantoSeviiHarbor',
    'KantoNavelRockPath1',
    'KantoNavelRockPath2',
    'KantoSSAnneF1Cabin',
    'KantoSSAnneF2Cabin',
  ],
  scenes: {
    KantoCeladonCity,
    KantoCeladonGym,
    KantoCeruleanCity,
    KantoCeruleanGym,
    KantoCinnabarGym,
    KantoCinnabarIsland,
    KantoFuchsiaCity,
    KantoFushsiaGym,
    KantoHeroHouseF1,
    KantoHeroHouseF2,
    KantoLavenderTown,
    KantoMtMoonF1,
    KantoPalletTown,
    KantoPewterCity,
    KantoPewterGym,
    KantoPokeMart,
    KantoPokemonCenter,
    KantoProfessorLab,
    KantoRivalHouse,
    KantoRoute1,
    KantoRoute11,
    KantoRoute12,
    KantoRoute13,
    KantoRoute14,
    KantoRoute15,
    KantoRoute16,
    KantoRoute17,
    KantoRoute18,
    KantoRoute19,
    KantoRoute2,
    KantoRoute20,
    KantoRoute21,
    KantoRoute22,
    KantoRoute23,
    KantoIntro,
    KantoRoute24,
    KantoRoute25,
    KantoRoute3,
    KantoRoute4,
    KantoRoute5,
    KantoRoute6,
    KantoRoute7,
    KantoRoute8,
    KantoRoute9,
    KantoRoute10,
    KantoSaffronCity,
    KantoSaffronGym,
    KantoVermilionGym,
    KantoViridianCity,
    KantoViridianCityHouse,
    KantoViridianForest,
    KantoViridianGym,
    KantoWorld,
    KantoVermilionCity,
    KantoIndigoPlateau_Exterior,
    KantoUndergroundPathNorthEntrance,
    KantoUndergroundPathNorthSouthTunnel,
    KantoUndergroundPathSouthEntrance,
    KantoUndergroundPathWestEntrance,
    KantoUndergroundPathEastWestTunnel,
    KantoUndergroundPathEastEntrance,
    KantoRocketHideoutBF1,
    KantoRocketHideoutBF2,
    KantoRocketHideoutBF3,
    KantoRocketHideoutBF4,
    KantoRocketHideoutElevator,
    KantoSilphCoF1,
    KantoSilphCoF2,
    KantoSilphCoF3,
    KantoSilphCoF4,
    KantoSilphCoF5,
    KantoSilphCoF6,
    KantoSilphCoF7,
    KantoSilphCoF8,
    KantoSilphCoF9,
    KantoSilphCoF10,
    KantoSilphCoF11,
    KantoSilphCoElevator,
    KantoPokemonMansionF1,
    KantoPokemonMansionF2,
    KantoPokemonMansionF3,
    KantoPokemonMansionBF1,
    KantoSafariZoneCenterRestHouse,
    KantoSafariZoneEastRestHouse,
    KantoSafariZoneNorthRestHouse,
    KantoSafariZoneWestRestHouse,
    KantoSafariZoneSecretHouse,
    KantoPokemonLeagueLoreleisRoom,
    KantoPokemonLeagueBrunosRoom,
    KantoPokemonLeagueAgathasRoom,
    KantoPokemonLeagueLancesRoom,
    KantoPokemonLeagueChampionsRoom,
    KantoPokemonLeagueHallOfFame,
    KantoPokemonTowerF1,
    KantoPokemonTowerF2,
    KantoPokemonTowerF3,
    KantoPokemonTowerF4,
    KantoPokemonTowerF5,
    KantoPokemonTowerF6,
    KantoPokemonTowerF7,
    KantoPowerPlant,
    KantoViridianCitySchool,
    KantoPewterCityMuseumF1,
    KantoPewterCityMuseumF2,
    KantoPewterCityHouse1,
    KantoPewterCityHouse2,
    KantoCeruleanCityHouse1,
    KantoCeruleanCityHouse2,
    KantoCeruleanCityHouse3,
    KantoCeruleanCityBikeShop,
    KantoCeruleanCityHouse4,
    KantoCeruleanCityHouse5,
    KantoLavenderTownVolunteerPokemonHouse,
    KantoLavenderTownHouse1,
    KantoLavenderTownHouse2,
    KantoVermilionCityHouse1,
    KantoVermilionCityPokemonFanClub,
    KantoVermilionCityHouse2,
    KantoVermilionCityHouse3,
    KantoCeladonCityDepartmentStoreF1,
    KantoCeladonCityDepartmentStoreF2,
    KantoCeladonCityDepartmentStoreF3,
    KantoCeladonCityDepartmentStoreF4,
    KantoCeladonCityDepartmentStoreF5,
    KantoCeladonCityDepartmentStoreRoof,
    KantoCeladonCityDepartmentStoreElevator,
    KantoCeladonMansionF1,
    KantoCeladonMansionF2,
    KantoCeladonMansionF3,
    KantoCeladonMansionRoof,
    KantoCeladonMansionRoofRoom,
    KantoCeladonCityGameCorner,
    KantoCeladonCityGameCornerPrizeRoom,
    KantoCeladonCityRestaurant,
    KantoCeladonCityHouse1,
    KantoCeladonCityHotel,
    KantoFuchsiaCitySafariZoneEntrance,
    KantoFuchsiaCitySafariZoneOffice,
    KantoFuchsiaCityHouse1,
    KantoFuchsiaCityWardensHouse,
    KantoFuchsiaCityHouse2,
    KantoFuchsiaCityHouse3,
    KantoCinnabarIslandPokemonLabEntrance,
    KantoCinnabarIslandPokemonLabLounge,
    KantoCinnabarIslandPokemonLabResearchRoom,
    KantoCinnabarIslandPokemonLabExperimentRoom,
    KantoIndigoPlateauPokemonCenterF1,
    KantoSaffronCityCopycatsHouseF1,
    KantoSaffronCityCopycatsHouseF2,
    KantoSaffronCityDojo,
    KantoSaffronCityHouse,
    KantoSaffronCityMrPsychicsHouse,
    KantoSaffronCityPokemonTrainerFanClub,
    KantoRoute2ViridianForestSouthEntrance,
    KantoRoute2House,
    KantoRoute2EastBuilding,
    KantoRoute2ViridianForestNorthEntrance,
    KantoRoute5PokemonDayCare,
    KantoRoute5SouthEntrance,
    KantoRoute6NorthEntrance,
    KantoRoute6UnusedHouse,
    KantoRoute7EastEntrance,
    KantoRoute8WestEntrance,
    KantoRoute11EastEntranceF1,
    KantoRoute11EastEntranceF2,
    KantoRoute12NorthEntranceF1,
    KantoRoute12NorthEntranceF2,
    KantoRoute12FishingHouse,
    KantoRoute15WestEntranceF1,
    KantoRoute15WestEntranceF2,
    KantoRoute16House,
    KantoRoute16NorthEntranceF1,
    KantoRoute16NorthEntranceF2,
    KantoRoute18EastEntranceF1,
    KantoRoute18EastEntranceF2,
    KantoRoute19UnusedHouse,
    KantoRoute22NorthEntrance,
    KantoRoute23UnusedHouse,
    KantoRoute25SeaCottage,
    KantoMtMoonBF2,
    KantoSSAnneF1Corridor,
    KantoSSAnneF2Corridor,
    KantoSSAnneF3Corridor,
    KantoSSAnneBF1Corridor,
    KantoSSAnneDeck,
    KantoSSAnneKitchen,
    KantoSSAnneCaptainsOffice,
    KantoDiglettsCaveNorthEntrance,
    KantoDiglettsCaveBF1,
    KantoDiglettsCaveSouthEntrance,
    KantoVictoryRoadF1,
    KantoVictoryRoadF2,
    KantoVictoryRoadF3,
    KantoSafariZoneCenter,
    KantoSafariZoneEast,
    KantoSafariZoneNorth,
    KantoSafariZoneWest,
    KantoCeruleanCaveF1,
    KantoCeruleanCaveF2,
    KantoCeruleanCaveBF1,
    KantoRockTunnelF1,
    KantoRockTunnelBF1,
    KantoSeafoamIslandsF1,
    KantoSeafoamIslandsBF1,
    KantoSeafoamIslandsBF2,
    KantoSeafoamIslandsBF3,
    KantoSeafoamIslandsBF4,
    KantoMtMoonBF1,
    KantoOneIsland,
    KantoKindleRoad,
    KantoTreasureBeach,
    KantoMtEmber,
    KantoOneIslandPokemonCenterF1,
    KantoEmberSpa,
    KantoMtEmberSummitPathF1,
    KantoMtEmberSummitPathF2,
    KantoMtEmberSummitPathF3,
    KantoMtEmberSummit,
    KantoTwoIsland,
    KantoCapeBrink,
    KantoThreeIsland,
    KantoThreeIslandPort,
    KantoBondBridge,
    KantoFourIsland,
    KantoFiveIsland,
    KantoWaterLabyrinth,
    KantoFiveIsleMeadow,
    KantoMemorialPillar,
    KantoResortGorgeous,
    KantoSixIsland,
    KantoWaterPath,
    KantoGreenPath,
    KantoRuinValley,
    KantoOutcastIsland,
    KantoSevenIsland,
    KantoTrainerTower,
    KantoCanyonEntrance,
    KantoSevaultCanyon,
    KantoTanobyRuins,
    KantoNavelRock,
    KantoBirthIsland,
    KantoTwoIslandJoyfulGameCorner,
    KantoThreeIslandHouse1,
    KantoFourIslandPokemonDayCare,
    KantoFourIslandLoreleisHouse,
    KantoResortGorgeousHouse,
    KantoRocketWarehouse,
    KantoWaterPathHouse1,
    KantoSevenIslandHouseRoom1,
    KantoSevenIslandHouseRoom2,
    KantoMoneanChamber,
    KantoLiptooChamber,
    KantoWeepthChamber,
    KantoDilfordChamber,
    KantoScufibChamber,
    KantoRixyChamber,
    KantoViapoisChamber,
    KantoTrainerTowerLobby,
    KantoTrainerTowerF1,
    KantoTrainerTowerF2,
    KantoTrainerTowerF3,
    KantoTrainerTowerF4,
    KantoTrainerTowerF5,
    KantoTrainerTowerF6,
    KantoTrainerTowerF7,
    KantoTrainerTowerF8,
    KantoTrainerTowerRoof,
    KantoTrainerTowerElevator,
    KantoMtEmberRubyPathF1,
    KantoMtEmberRubyPathBF1,
    KantoMtEmberRubyPathBF2,
    KantoMtEmberRubyPathBF3,
    KantoMtEmberRubyPathBF4,
    KantoMtEmberRubyPathBF5,
    KantoMtEmberRubyPathBF1Stairs,
    KantoMtEmberRubyPathBF2Stairs,
    KantoBerryForest,
    KantoDunsparceTunnel,
    KantoIcefallCaveEntrance,
    KantoIcefallCaveF1,
    KantoIcefallCaveBF1,
    KantoIcefallCaveBack,
    KantoLostCaveEntrance,
    KantoLostCaveRoom1,
    KantoLostCaveRoom2,
    KantoLostCaveRoom3,
    KantoLostCaveRoom4,
    KantoLostCaveRoom5,
    KantoLostCaveRoom6,
    KantoLostCaveRoom7,
    KantoLostCaveRoom8,
    KantoLostCaveRoom9,
    KantoLostCaveRoom10,
    KantoLostCaveRoom11,
    KantoLostCaveRoom12,
    KantoLostCaveRoom13,
    KantoLostCaveRoom14,
    KantoDottedHoleF1,
    KantoDottedHoleBF1,
    KantoDottedHoleBF2,
    KantoDottedHoleBF3,
    KantoDottedHoleBF4,
    KantoDottedHoleSapphireRoom,
    KantoPatternBush,
    KantoAlteringCave,
    KantoTanobyKey,
    KantoNavelRockF1,
    KantoNavelRockBF1,
    KantoNavelRockFork,
    KantoNavelRockSummit,
    KantoNavelRockBase,
    KantoSeviiHouse,
    KantoSeviiHarbor,
    KantoNavelRockPath1,
    KantoNavelRockPath2,
    KantoSSAnneF1Cabin,
    KantoSSAnneF2Cabin,
  },
  sprites: kantoSprites,
  trainerSprites: kantoTrainerSprites,
  sounds: kantoSounds,
  items: kantoItems,
  townMap: {
    region: 'KANTO', data: kantoTownMap, image: kantoTownMapImage, flyPoints,
    // From when the ferry sails (master/maps/frlg_sevii.py). Fly Anywhere can't leave before the first trip is over: Bill
    // is waiting there.
    pages: [{ label: 'ISLANDS', data: islandsTownMap, image: islandsTownMapImage, flag: 'has_volcanobadge', flyOutFlag: 'sevii_detour_finished' }],
  },
  // CELIO's network can't reach Kanto until BILL has helped him with it (FLAG_SYS_PC_STORAGE_DISABLED).
  pcOff: [{ from: 'sevii_bill_came', until: 'sevii_detour_finished', text: 'The usual PC services aren\'t\navailable…' }],
  notTheTime: "Oak: Now isn't the time to use that.",
  tileText,
  fameChecker: {
    people: fameCheckerPeople,
    met: ['oak'],
    leaderAfter: { id: 'giovanni', flag: 'trainer_defeated_ViridianGymGiovanni', place: 9 }, // among the GYM LEADERS
    icons: fameCheckerIcons,
    images: { people: fameCheckerPeopleImage, icons: fameCheckerIconsImage },
  },
  credits: {
    data: credits,
    images: {
      route23: credits_route23,
      viridian_city: credits_viridian_city,
      pewter_city: credits_pewter_city,
      cerulean_city: credits_cerulean_city,
      route25: credits_route25,
      vermilion_city: credits_vermilion_city,
      route10: credits_route10,
      celadon_city: credits_celadon_city,
      saffron_city: credits_saffron_city,
      route17: credits_route17,
      fuchsia_city: credits_fuchsia_city,
      cinnabar_island: credits_cinnabar_island,
      route21_north: credits_route21_north,
    },
  },
  gameDef,
  flags,
  quests,
  roamers,
  followerPlaces,
  battlePlaces,
  // Not Indigo Plateau's or One Island's: the way to the Elite Four and Celio are in those.
  pokemonCenters: ['KantoPokemonCenter'],
  martKeys,
});
