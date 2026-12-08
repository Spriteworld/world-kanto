import { GameMap } from '@Objects';
import KantoLavenderTownHouse1Map from '../maps/lavender_town_house1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoLavenderTownHouse1',
      map: KantoLavenderTownHouse1Map,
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
