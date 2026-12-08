import { GameMap } from '@Objects';
import KantoSSAnneCaptainsOfficeMap from '../maps/ssanne_captains_office.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSSAnneCaptainsOffice',
      map: KantoSSAnneCaptainsOfficeMap,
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
