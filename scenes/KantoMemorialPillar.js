import { GameMap } from '@Objects';
import KantoMemorialPillarMap from '../maps/memorial_pillar.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoMemorialPillar',
      map: KantoMemorialPillarMap,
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
