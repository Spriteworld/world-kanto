import { GameMap } from '@Objects';
import KantoTrainerTowerLobbyMap from '../maps/trainer_tower_lobby.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoTrainerTowerLobby',
      map: KantoTrainerTowerLobbyMap,
      inside: true,
      active: false,
      visible: false,
    });
  }

  preload() {
    this.preloadMap();
  }

  create() {
    this.loadMap();
    this.createCharacters();
  }

  update(time, delta) {
    this.updateCharacters(time, delta);
  }
}
