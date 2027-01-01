import { GameMap } from '@Objects';
import KantoSevaultCanyonMap from '../maps/sevault_canyon.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSevaultCanyon',
      map: KantoSevaultCanyonMap,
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
