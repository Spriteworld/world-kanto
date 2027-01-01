import { GameMap } from '@Objects';
import KantoMtEmberRubyPathBF1StairsMap from '../maps/mt_ember_ruby_path_bf1_stairs.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoMtEmberRubyPathBF1Stairs',
      map: KantoMtEmberRubyPathBF1StairsMap,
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
