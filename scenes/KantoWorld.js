import { GameMap, Tile } from '@Objects';
import { pointInPolygon } from '@Objects/interactables/encounter.js';
import { warmWeather } from '@Objects/weatherFx.js';
import { possibleWeathers } from '@Utilities/overworldWeather.js';
import { placeName } from '@Utilities/placeName.js';
import { WORLD_MAP_KEYS, TILESET_JSON_REGISTRY } from '@/worlds/registry.js';
import { mapUnderRules } from '@/worlds/worldRules.js';
import { gameState } from '@Data/gameState.js';
import store from '@/store/index.js';
import boulderReset from '../boulderReset.js';
import flyPoints from '../flyPoints.js';
import KantoMap from '../master/maps/kanto.json';
import gidMap from '../master/maps/gid_map.json';
import { edgeTiles, worldEdges } from '../worldEdges.js';
import { drawAround } from '@Utilities/mapEdges.js';
import kantoWorldRaw from '../maps/kanto.world?raw';
import kantoOutsideJson from '../tilesets/kanto_outside.json';
import Tileset from '@Tileset';

const WORLD_FILE = JSON.parse(kantoWorldRaw);

/**
 * Pixel offset between kanto.json coordinates and world-file coordinates.
 * kanto_pixel = world_pixel + KANTO_OFFSET_*
 */
const KANTO_OFFSET_X = 2592;
const KANTO_OFFSET_Y = 7616;

// Looked up when the world is built, not at import: this module is imported
// by kanto's index.js before registerWorld() fills the registry, so a
// module-level copy would miss kanto's own tilesets (kanto_interactables).
const tilesetByName = (name) =>
  TILESET_JSON_REGISTRY[name] ?? (name === 'kanto_outside' ? kantoOutsideJson : undefined);

/** Scene keys for maps that are part of the outdoor world (movement is seamless). */
const WORLD_SCENE_KEYS = new Set(Object.values(WORLD_MAP_KEYS));

export default class KantoWorld extends GameMap {
  constructor() {
    super({ mapName: 'KantoWorld', map: null });
    this.zoneMusic = true;  // the player's zone has the music, once it's known
  }

  preload() {
    this.config.map = this._buildWorldTilemap();
    this.preloadMap();
    if (!this.textures.exists('animated_grass')) {
      this.load.spritesheet('animated_grass', Tileset.animated_grass, { frameWidth: 32, frameHeight: 32 });
    }
    if (!this.textures.exists('animation')) {
      this.load.spritesheet('animation', Tileset.animation_sheet, { frameWidth: 32, frameHeight: 32 });
    }
  }

  create() {
    store.commit('game/PATCH_FLAGS', boulderReset(store.state.game.gameFlags));
    this._currentLocation = null;  // not where the last visit ended: loadMap asks for the weather
    this.loadMap();
    this._initLocationZones();
    warmWeather(this, possibleWeathers(this._locationZones));
    this.createCharacters();
  }

  update(time, delta) {
    this.updateCharacters(time, delta);
  }

  /**
   * The kanto.json master cell under a tile of this merged map. The Town Map (src/utilities/townMap.js) places the
   * player with it. Needs no create(): it also places a lastOutdoorLocation on this map while the player is inside.
   * @param {number} x
   * @param {number} y
   * @returns {{x: number, y: number}}
   */
  masterTile(x, y) {
    const minX = Math.min(...WORLD_FILE.maps.map(m => m.x));
    const minY = Math.min(...WORLD_FILE.maps.map(m => m.y));
    return {
      x: x + (minX + KANTO_OFFSET_X) / Tile.WIDTH,
      y: y + (minY + KANTO_OFFSET_Y) / Tile.HEIGHT,
    };
  }

  /**
   * Build location zones (in merged-world tile space) from the
   * "maps" objectgroup in kanto.json.  Called once in create().
   */
  _initLocationZones() {
    const maps = WORLD_FILE.maps;
    const minX  = Math.min(...maps.map(m => m.x));
    const minY  = Math.min(...maps.map(m => m.y));

    const layer = KantoMap.layers.find(l => l.name === 'maps' && l.type === 'objectgroup');
    this._locationZones = (layer?.objects ?? []).map(obj => {
      const mapSettings = obj.properties?.find(p => p.name === 'map-settings')?.value;
      return {
        name: obj.name,
        bgm:  mapSettings?.bgm ?? null,
        keepBgm: mapSettings?.keep_bgm ?? false,
        weather: mapSettings?.weather_type ?? 'none',
        // Convert kanto.json pixel origin → merged-world tile coords.
        x: (obj.x - KANTO_OFFSET_X - minX) / Tile.WIDTH,
        y: (obj.y - KANTO_OFFSET_Y - minY) / Tile.HEIGHT,
        w: obj.width  / Tile.WIDTH,
        h: obj.height / Tile.HEIGHT,
        // An L-shaped location (Routes 10 and 19): its points from x, y, in tiles. Tiled gives it no width or height.
        polygon: obj.polygon?.map(p => ({ x: p.x / Tile.WIDTH, y: p.y / Tile.HEIGHT })) ?? null,
      };
    });
    this._currentLocation    = null;
    this._bgmZone            = null;
    this._weatherChecked     = false;
  }

  /**
   * Subscribe to GridEngine position events to detect location zone changes.
   * Overrides GameMap.initGEEvents() — called on the first frame after GE init.
   */
  initGEEvents() {
    super.initGEEvents();

    // Check the player's spawn tile immediately (replaces the generic 'map-enter' toast).
    this._checkLocation(this.gridEngine.getPosition('player'));
    this._checkForBGM();
    this._checkForWeather();

    this._locationSub = this.gridEngine
      .positionChangeStarted()
      .subscribe(({ charId, enterTile }) => {
        if (charId !== 'player') return;
        this._checkLocation(enterTile);
        this._checkForBGM();
        this._checkForWeather();
      });

    this.events.once('shutdown', () => this._locationSub?.unsubscribe());
  }

  /**
   * Test whether the given tile falls inside a different location zone than
   * the current one and, if so, fire a toast with the new location name.
   * @param {{x:number, y:number}} tilePos
   */
  _checkLocation(tilePos) {
    const zone = this._locationZones.find(z => z.polygon ?
      pointInPolygon(tilePos.x + 0.5 - z.x, tilePos.y + 0.5 - z.y, z.polygon) :
      tilePos.x >= z.x && tilePos.x < z.x + z.w &&
      tilePos.y >= z.y && tilePos.y < z.y + z.h
    );
    const name = zone?.name ?? null;
    if (name === this._currentLocation) return;

    this._currentLocation = name;
    if (!name) return;

    this.game.events.emit('toast', placeName(name));

    // A town, or a route under the Fly to Routes rule, can be flown to from the first visit on.
    const flag = flyPoints.find(p => p.zone === name)?.flag;
    if (flag && !store.state.game.gameFlags[flag]) store.commit('game/PATCH_FLAGS', { [flag]: true });
  }

  /**
   * Entering another zone with music of its own changes the map's music, which plays unless it is already on
   * (GameMap.playMapMusic).
   */
  _checkForBGM() {
    const zone   = this._locationZones.find(z => z.name === this._currentLocation);
    const bgmKey = zone?.bgm ?? null;
    if (!bgmKey || zone.name === this._bgmZone) return;
    this._bgmZone = zone.name;
    this._mapBgm = { ...this._mapBgm, own: bgmKey, keep: zone.keepBgm };
    this.playMapMusic();
  }

  /** The zone the player is in, for the weather (GameMap.weatherPlace); none until the spawn tile is checked. */
  weatherPlace() {
    const zone = this._currentLocation && this._locationZones?.find(z => z.name === this._currentLocation);
    return { place: zone?.name ?? null, own: zone?.weather ?? 'none', sheltered: false, underwater: false };
  }

  /**
   * Show the weather of the zone the player is in (GameMap.refreshWeather): the old one fades out and the new one in.
   */
  _checkForWeather() {
    // The first check runs on the spawn tile, before anything has been seen,
    // so the spawn zone's weather starts at full strength (a warp arrival is
    // already fading in from black). Every later change fades.
    const first = !this._weatherChecked;
    this._weatherChecked = true;
    this.refreshWeather(first ? { duration: 0 } : undefined);
  }

  /**
   * Carry the maps' edges on into the empty cells around them (worldEdges.js), as tiles that can't be entered.
   * Those past the world's own edge are kept for drawPastTheMap().
   * @param {object[]} layers - the merged tile layers, changed in place
   * @param {number} width
   * @param {number} height
   * @param {number} firstgid - kanto_outside's in the merged world
   * @param {object[]} maps - the maps merged
   */
  _fillEdges(layers, width, height, firstgid, maps) {
    this._pastTheWorld = [];
    const local = maps.find(Boolean)?.tilesets.find(ts => ts.source.endsWith('kanto_outside.json'))?.firstgid;
    const floor = layers.find(l => l.name === 'floor'), wall = layers.find(l => l.name === 'subground');
    if (!firstgid || !local || !floor || !wall) return;
    const tiles = edgeTiles(gidMap, firstgid - local);
    const { cells, joins } = worldEdges(layers.map(l => l.data), width, height, tiles);
    for (const { x, y, gid } of cells) {
      if (x < 0 || y < 0 || x >= width || y >= height) { this._pastTheWorld.push({ x, y, gid }); continue; }
      floor.data[y * width + x] = gid;
      wall.data[y * width + x] = tiles.wall;
    }
    for (const { x, y, from, to } of joins) {
      const layer = layers.find(l => l.data[y * width + x] === from);
      if (layer) layer.data[y * width + x] = to;
    }
  }

  /** Draw what lies past the world's own edge, as _fillEdges() found it. */
  drawPastTheMap() {
    const past = new Map(this._pastTheWorld.map(c => [`${c.x},${c.y}`, c.gid]));
    if (past.size) drawAround(this, 'floor', (x, y) => past.get(`${x},${y}`) ?? 0);
    this._pastTheWorld = [];
  }

  /**
   * Merge all maps listed in kanto.world into a single Tiled-JSON-compatible
   * object that GameMap / GridEngine can consume as one tilemap.
   *
   * Layer strategy:
   *  - Visual layers (floor, ground, middle, top) are merged by name.
   *  - Each map marks a different layer with ge_charLayer:"ground" for collision;
   *    those are all merged into a hidden "_collision_ground" layer so GridEngine
   *    sees one consistent charLayer across the whole world.
   *  - The "top" charLayer is consistent (all maps use the top layer), so the
   *    merged top layer keeps ge_charLayer:"top" directly.
   *  - Inter-world warps are dropped; only warps to indoor/external scenes remain.
   *  - Only one playerSpawn is kept.
   */
  _buildWorldTilemap() {
    const maps = WORLD_FILE.maps;

    // ── World bounds in pixels ───────────────────────────────────────────────
    const minX = Math.min(...maps.map(m => m.x));
    const minY = Math.min(...maps.map(m => m.y));
    const maxX = Math.max(...maps.map(m => m.x + m.width));
    const maxY = Math.max(...maps.map(m => m.y + m.height));

    const worldW = (maxX - minX) / Tile.WIDTH;
    const worldH = (maxY - minY) / Tile.HEIGHT;

    // ── Merged tileset list + per-map GID remapper ───────────────────────────
    // Source maps may use different tilesets (kanto vs gen3_outside). We assign
    // non-overlapping firstgids in the merged world and remap GIDs accordingly.
    // kanto tileset (firstgid=1 in all source maps) stays at firstgid=1.
    // Additional tilesets (gen3_outside, firstgid=1 locally) are placed after.
    // seenSources: source path → merged firstgid assigned in this world.
    // allTilesets: full inline tileset objects (no source refs) so Phaser's
    //   ParseTilesets can read tile properties without fetching external files.
    const seenNames = new Map();
    const allTilesets = [];
    let nextFirstgid = 1;

    const tsNameFromSource = (source) => source.split('/').pop().replace('.json', '');

    maps.forEach(entry => {
      const mapData = mapUnderRules(WORLD_MAP_KEYS[entry.fileName]);
      if (!mapData) return;
      const localTilesets = mapData.tilesets ?? [];
      localTilesets.forEach(ts => {
        const tsName = tsNameFromSource(ts.source);
        if (seenNames.has(tsName)) return;
        const tsData = tilesetByName(tsName);
        if (!tsData) {
          // Phaser can't parse a tileset without its JSON; its tiles are dropped below.
          console.warn(`[KantoWorld] tileset '${tsName}' (${entry.fileName}) is not registered — its tiles are left empty`);
          seenNames.set(tsName, null);
          return;
        }
        seenNames.set(tsName, nextFirstgid);
        allTilesets.push({ ...tsData, firstgid: nextFirstgid });
        nextFirstgid += tsData.tilecount ?? 8192;
      });
    });

    // Highest valid GID in the merged world — any remapped GID above this means
    // the source layer references a tileset that isn't in the merged world (e.g.
    // route21/22 water/collision layers that still carry gen3_outside GIDs while
    // only kanto is declared).  Those tiles are clamped to 0 (empty).
    const maxMergedGid = allTilesets.reduce(
      (max, ts) => Math.max(max, ts.firstgid + (ts.tilecount ?? 0) - 1), 0
    );

    // Returns a GID remapper for a specific source map.
    const makeGidRemap = (mapData) => {
      const localTs = mapData.tilesets ?? [];
      if (localTs.length === 0) return gid => gid;
      return (gid) => {
        if (gid === 0) return 0;
        let ownerTs = localTs[0];
        for (const ts of localTs) {
          if (ts.firstgid <= gid) ownerTs = ts;
          else break;
        }
        const localOffset = gid - ownerTs.firstgid;
        const mergedFirstgid = seenNames.get(tsNameFromSource(ownerTs.source));
        if (mergedFirstgid === null) return 0;   // unregistered tileset, skipped above
        const worldGid = (mergedFirstgid ?? ownerTs.firstgid) + localOffset;
        // Clamp GIDs that exceed the merged tileset range to 0 (empty tile).
        return worldGid <= maxMergedGid ? worldGid : 0;
      };
    };

    // ── Identify charLayer sources (ge_charLayer property per source layer) ──
    // charLayerSources: { "ground": [{entry, layerName}], "top": [...] }
    const charLayerSources = {};
    maps.forEach(entry => {
      const mapData = mapUnderRules(WORLD_MAP_KEYS[entry.fileName]);
      if (!mapData) return;
      mapData.layers.forEach(l => {
        if (l.type !== 'tilelayer') return;
        const clProp = (l.properties ?? []).find(p => p.name === 'ge_charLayer');
        if (!clProp) return;
        const val = clProp.value;
        if (!charLayerSources[val]) charLayerSources[val] = [];
        charLayerSources[val].push({ entry, layerName: l.name });
      });
    });

    // ── Collect all unique visual tile-layer names ───────────────────────────
    // Layers with ge_charLayer:"top" must be collected last so they render on
    // top of all other layers (tree canopies, building roofs, etc.) regardless
    // of which map introduces them first.
    const topCharLayerNames = new Set(
      (charLayerSources['top'] ?? []).map(s => s.layerName)
    );
    const visualLayerNames = [];
    const topLayerNames = [];
    const seenLayerNames = new Set();
    maps.forEach(entry => {
      const mapData = mapUnderRules(WORLD_MAP_KEYS[entry.fileName]);
      if (!mapData) return;
      mapData.layers.forEach(l => {
        if (l.type !== 'tilelayer') return;
        if (seenLayerNames.has(l.name)) return;
        seenLayerNames.add(l.name);
        if (topCharLayerNames.has(l.name)) {
          topLayerNames.push(l.name);
        } else {
          visualLayerNames.push(l.name);
        }
      });
    });
    visualLayerNames.push(...topLayerNames);

    // Helper: fill a worldW×worldH flat data array from a set of source layers.
    // GIDs are remapped from each source map's local tileset space to the merged
    // world's tileset space so all layers share consistent GID addressing.
    const buildDataArray = (sources) => {
      const data = new Array(worldW * worldH).fill(0);
      sources.forEach(({ entry, layerName }) => {
        const mapData = mapUnderRules(WORLD_MAP_KEYS[entry.fileName]);
        if (!mapData) return;
        const subLayer = mapData.layers.find(l => l.name === layerName && l.type === 'tilelayer');
        if (!subLayer?.data) return;
        const remapGid = makeGidRemap(mapData);
        const tileOffX = (entry.x - minX) / Tile.WIDTH;
        const tileOffY = (entry.y - minY) / Tile.HEIGHT;
        for (let row = 0; row < mapData.height; row++) {
          for (let col = 0; col < mapData.width; col++) {
            const tile = subLayer.data[row * mapData.width + col];
            if (tile !== 0) {
              data[(tileOffY + row) * worldW + (tileOffX + col)] = remapGid(tile);
            }
          }
        }
      });
      return data;
    };

    // ── Build visual layers ──────────────────────────────────────────────────
    // Each source map may name its ge_charLayer differently (PalletTown → "ground",
    // Route1 → "collision", Viridian → "middle"). We pick ONE canonical layer name
    // per charLayer value and mark only that layer with ge_charLayer.
    //
    // GridEngine checks ge_collide on ALL tile layers (not just the charLayer), so
    // the visual "collision" layer from Route1 already provides correct blocking — we
    // do NOT overlay its tiles into "ground". Doing so would overwrite ground tiles
    // with semi-transparent collision tiles causing transparency artefacts.
    const charLayerCanonical = {}; // { "ground": "ground", "top": "top" }
    Object.entries(charLayerSources).forEach(([val, srcs]) => {
      const exact = srcs.find(s => s.layerName === val);
      charLayerCanonical[val] = exact ? val : srcs[0].layerName;
    });

    const mergedLayers = visualLayerNames.map(layerName => {
      const sources = maps
        .filter(entry => {
          const mapData = mapUnderRules(WORLD_MAP_KEYS[entry.fileName]);
          return mapData?.layers.some(l => l.name === layerName && l.type === 'tilelayer');
        })
        .map(entry => ({ entry, layerName }));

      const data = buildDataArray(sources);

      // Tag only the canonical layer for each charLayer value.
      const charLayerValueForThisName = Object.entries(charLayerCanonical)
        .find(([, canonName]) => canonName === layerName)?.[0];

      const properties = charLayerValueForThisName
        ? [{ name: 'ge_charLayer', type: 'string', value: charLayerValueForThisName }]
        : [];

      return {
        data, width: worldW, height: worldH,
        name: layerName, type: 'tilelayer',
        visible: true, opacity: 1, x: 0, y: 0,
        ...(properties.length ? { properties } : {}),
      };
    });

    this._fillEdges(mergedLayers, worldW, worldH, seenNames.get('kanto_outside'), maps.map(m => mapUnderRules(WORLD_MAP_KEYS[m.fileName])));

    // ── Merge interaction objects ────────────────────────────────────────────
    const allObjects = [];
    let playerSpawnKept = false;

    maps.forEach(entry => {
      const mapData = mapUnderRules(WORLD_MAP_KEYS[entry.fileName]);
      if (!mapData) return;

      const pixOffX = entry.x - minX;
      const pixOffY = entry.y - minY;

      const interLayer = mapData.layers.find(
        l => l.name === 'interactions' && l.type === 'objectgroup'
      );
      if (!interLayer) return;

      interLayer.objects.forEach(obj => {
        // Keep only one playerSpawn.
        if (obj.type === 'playerSpawn') {
          if (playerSpawnKept) return;
          playerSpawnKept = true;
        }

        // Drop inter-world warps — those areas are now seamless.
        if (obj.type === 'warp') {
          const warpProp = (obj.properties ?? []).find(p => p.name === 'warp');
          if (warpProp && WORLD_SCENE_KEYS.has(warpProp.value)) return;
        }

        allObjects.push({
          ...obj,
          x: obj.x + pixOffX,
          y: obj.y + pixOffY,
        });
      });
    });

    mergedLayers.push({
      name: 'interactions', type: 'objectgroup',
      objects: allObjects, visible: true, opacity: 1, x: 0, y: 0,
    });

    // ── Merge the `maps` objectgroup from kanto.json ─────────────────────────
    // Each location carries a map-settings property (encounter-table, bgm, …)
    // that the encounter plugin reads to build per-zone encounter tables.
    // Translate coordinates from kanto.json space to merged-world space.
    const kantoMapsLayer = KantoMap.layers.find(
      l => l.name === 'maps' && l.type === 'objectgroup'
    );
    if (kantoMapsLayer) {
      const mapObjects = kantoMapsLayer.objects.map(obj => ({
        ...obj,
        x: obj.x - KANTO_OFFSET_X - minX,
        y: obj.y - KANTO_OFFSET_Y - minY,
      }));
      mergedLayers.push({
        name: 'maps', type: 'objectgroup',
        objects: mapObjects, visible: false, opacity: 1, x: 0, y: 0,
      });
    }

    return {
      width: worldW,
      height: worldH,
      tilewidth: Tile.WIDTH,
      tileheight: Tile.HEIGHT,
      orientation: 'orthogonal',
      renderorder: 'right-down',
      type: 'map',
      version: '1.10',
      tilesets: allTilesets,
      layers: mergedLayers,
    };
  }
}
