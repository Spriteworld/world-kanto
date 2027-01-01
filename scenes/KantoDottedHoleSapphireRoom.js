import { GameMap } from '@Objects';
import KantoDottedHoleSapphireRoomMap from '../maps/dotted_hole_sapphire_room.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoDottedHoleSapphireRoom',
      map: KantoDottedHoleSapphireRoomMap,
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
