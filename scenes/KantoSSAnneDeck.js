import { GameMap } from '@Objects';
import KantoSSAnneDeckMap from '../maps/ssanne_deck.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSSAnneDeck',
      map: KantoSSAnneDeckMap,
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
