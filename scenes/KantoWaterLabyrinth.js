import { GameMap } from '@Objects';
import KantoWaterLabyrinthMap from '../maps/water_labyrinth.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoWaterLabyrinth',
      map: KantoWaterLabyrinthMap,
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
