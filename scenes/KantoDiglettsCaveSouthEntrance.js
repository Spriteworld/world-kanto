import { GameMap } from '@Objects';
import KantoDiglettsCaveSouthEntranceMap from '../maps/digletts_cave_south_entrance.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoDiglettsCaveSouthEntrance',
      map: KantoDiglettsCaveSouthEntranceMap,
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
