import { GameMap } from '@Objects';
import KantoDiglettsCaveNorthEntranceMap from '../maps/digletts_cave_north_entrance.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoDiglettsCaveNorthEntrance',
      map: KantoDiglettsCaveNorthEntranceMap,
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
