import { GameMap } from '@Objects';
import KantoLavenderTownHouse2Map from '../maps/lavender_town_house2.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoLavenderTownHouse2',
      map: KantoLavenderTownHouse2Map,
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
