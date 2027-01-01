import { GameMap } from '@Objects';
import KantoCeladonMansionRoofRoomMap from '../maps/celadon_mansion_roof_room.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCeladonMansionRoofRoom',
      map: KantoCeladonMansionRoofRoomMap,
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
