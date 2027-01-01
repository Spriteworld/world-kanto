import { GameMap } from '@Objects';
import KantoResortGorgeousHouseMap from '../maps/resort_gorgeous_house.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoResortGorgeousHouse',
      map: KantoResortGorgeousHouseMap,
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
