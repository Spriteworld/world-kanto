import { Items, ITEM_IDS, catalogItems, getHeldItem } from '@spriteworld/data';

// Kanto story items — defined in this world, not in @spriteworld/data.
import SSTicket    from './items/SSTicket.js';
import SilphScope  from './items/SilphScope.js';
import SecretKey   from './items/SecretKey.js';
import BikeVoucher from './items/BikeVoucher.js';
import CardKey     from './items/CardKey.js';
import LiftKey     from './items/LiftKey.js';
import MartKeys    from './items/MartKeys.js';
import GoldTeeth   from './items/GoldTeeth.js';
import Tea         from './items/Tea.js';
import OaksParcel  from './items/OaksParcel.js';
import TriPass      from './items/TriPass.js';
import RainbowPass  from './items/RainbowPass.js';
import Meteorite    from './items/Meteorite.js';
import Ruby         from './items/Ruby.js';
import Sapphire     from './items/Sapphire.js';
import MysticTicket from './items/MysticTicket.js';
import AuroraTicket from './items/AuroraTicket.js';

const entries = [
  // Medicine — HP
  { cls: Items.Potion },
  { cls: Items.SuperPotion },
  { cls: Items.HyperPotion },
  { cls: Items.MaxPotion },
  { cls: Items.FullRestore },
  { cls: Items.Revive },
  { cls: Items.MaxRevive },
  { cls: Items.FreshWater },
  { cls: Items.SodaPop },
  { cls: Items.Lemonade },
  { cls: Items.MoomooMilk },

  // Medicine — PP
  { cls: Items.Ether },
  { cls: Items.MaxEther },
  { cls: Items.Elixir },
  { cls: Items.MaxElixir },

  // Medicine — status
  { cls: Items.Antidote },
  { cls: Items.ParlyzHeal },
  { cls: Items.BurnHeal },
  { cls: Items.IceHeal },
  { cls: Items.Awakening },
  { cls: Items.FullHeal },

  // Vitamins
  { cls: Items.RareCandy },
  { cls: Items.HPUp },
  { cls: Items.Protein },
  { cls: Items.Iron },
  { cls: Items.Calcium },
  { cls: Items.Zinc },
  { cls: Items.Carbos },
  { cls: Items.PPUp },
  { cls: Items.PPMax },

  // Balls
  { cls: Items.Pokeball },
  { cls: Items.GreatBall },
  { cls: Items.UltraBall },
  { cls: Items.MasterBall },
  { cls: Items.NetBall },
  { cls: Items.DiveBall },
  { cls: Items.NestBall },
  { cls: Items.RepeatBall },
  { cls: Items.TimerBall },
  { cls: Items.LuxuryBall },
  { cls: Items.PremierBall },

  // Battle items
  { cls: Items.XAttack },
  { cls: Items.XDefend },
  { cls: Items.XSpeed },
  { cls: Items.XSpecial },
  { cls: Items.XAccuracy },
  { cls: Items.GuardSpec },
  { cls: Items.DireHit },
  { cls: Items.PokeDoll },
  { cls: Items.FluffyTail },

  // Field items
  { cls: Items.EscapeRope },
  { cls: Items.Repel },
  { cls: Items.SuperRepel },
  { cls: Items.MaxRepel },

  // Evolution stones
  { cls: Items.FireStone },
  { cls: Items.WaterStone },
  { cls: Items.ThunderStone },
  { cls: Items.LeafStone },
  { cls: Items.MoonStone },
  { cls: Items.SunStone },
  // For the Pokémon that evolve by trading; sold with the stones in Celadon.
  { cls: Items.LinkCable },

  // Region specialties
  { cls: Items.BerryJuice },
  { cls: Items.RageCandyBar },
  { cls: Items.SacredAsh },
  { cls: Items.LavaCookie },

  // Key items — Kanto
  { cls: Items.Bicycle },
  // Emerald's bikes: no one in Kanto has them, but the Test map's bike course gives them out.
  { cls: Items.MachBike },
  { cls: Items.AcroBike },
  { cls: Items.TownMap },
  { cls: Items.VsSeeker },
  { cls: Items.TmCase },
  { cls: Items.BerryPouch },
  { cls: Items.FameChecker },
  { cls: Items.TeachyTv },
  { cls: Items.WailmerPail },
  { cls: Items.DexNav },
  { cls: Items.SkyChart },
  { cls: Items.JumpBoots },
  { cls: Items.OldRod },
  { cls: Items.GoodRod },
  { cls: Items.SuperRod },
  { cls: Items.Itemfinder },
  { cls: Items.CoinCase },
  { cls: SilphScope },
  { cls: Items.PokeFlute },
  { cls: SSTicket },
  { cls: SecretKey },
  { cls: BikeVoucher },
  { cls: CardKey },
  { cls: LiftKey },
  ...MartKeys,
  { cls: GoldTeeth },
  { cls: Items.HelixFossil },
  { cls: Items.DomeFossil },
  { cls: Items.OldAmber },
  { cls: Tea },
  { cls: Items.HM01Cut },
  { cls: Items.HM02Fly },
  { cls: Items.HM03Surf },
  { cls: Items.HM04Strength },
  { cls: Items.HM05Flash },
  { cls: Items.HM06RockSmash },
  { cls: Items.HM07Waterfall },
  { cls: Items.HM08Dive },

  { cls: OaksParcel },

  // Key items — the Sevii Islands
  { cls: TriPass },
  { cls: RainbowPass },
  { cls: Meteorite },
  { cls: Ruby },
  { cls: Sapphire },
  { cls: MysticTicket },
  { cls: AuroraTicket },
];

// Each entry is keyed at registration by its string id (instance.getId()),
// e.g. 'potion' — see ITEM_IDS in @spriteworld/data.
const classItems = entries.map(({ cls, ...overrides }) => ({ instance: new cls(), ...overrides }));
const classIds = new Set(classItems.map(e => e.instance.getId()));

// Valuables found on the maps, sold for money.
const VALUABLES = ['tiny_mushroom', 'big_mushroom', 'pearl', 'big_pearl', 'stardust', 'star_piece', 'nugget', 'heart_scale'];

// The items with no class of their own come from data's Gen 3 item catalogue (data docs/items.md "Catalogue items"):
// the TMs, the berries, the held items and the valuables.
const catalog = catalogItems((id, entry) => !classIds.has(id) && (
  /^tm\d\d_/.test(id) || entry.pocket === 'berries' || VALUABLES.includes(id)
  || (entry.pocket === 'items' && getHeldItem(id, 3) !== null)
)).map(instance => ({ instance }));

const items = [...classItems, ...catalog];

/** FireRed's stock for each town's mart (data/maps/*_Mart/scripts.inc), by the KantoPokeMart variant, in story order. */
const fireRedStock = {
  viridian:  ['poke_ball', 'potion', 'antidote', 'parlyz_heal'],
  pewter:    ['poke_ball', 'potion', 'antidote', 'parlyz_heal', 'awakening', 'burn_heal', 'escape_rope', 'repel'],
  cerulean:  ['poke_ball', 'super_potion', 'potion', 'antidote', 'parlyz_heal', 'awakening', 'burn_heal', 'escape_rope', 'repel'],
  vermilion: ['poke_ball', 'super_potion', 'antidote', 'parlyz_heal', 'awakening', 'ice_heal', 'repel'],
  lavender:  ['great_ball', 'super_potion', 'revive', 'antidote', 'parlyz_heal', 'burn_heal', 'ice_heal', 'escape_rope', 'super_repel'],
  saffron:   ['great_ball', 'hyper_potion', 'revive', 'full_heal', 'escape_rope', 'max_repel'],
  fuchsia:   ['ultra_ball', 'great_ball', 'super_potion', 'revive', 'full_heal', 'max_repel'],
  cinnabar:  ['ultra_ball', 'great_ball', 'hyper_potion', 'revive', 'full_heal', 'escape_rope', 'max_repel'],
  indigo:    ['ultra_ball', 'great_ball', 'full_restore', 'max_potion', 'revive', 'full_heal', 'max_repel'],
  three_island: ['ultra_ball', 'hyper_potion', 'revive', 'full_heal', 'escape_rope', 'max_repel'],
  four_island:  ['ultra_ball', 'full_restore', 'max_potion', 'revive', 'ice_heal', 'full_heal', 'escape_rope', 'max_repel'],
  six_island:   ['ultra_ball', 'full_restore', 'max_potion', 'revive', 'full_heal', 'escape_rope', 'max_repel'], // and FireRed's Dream Mail
  seven_island: ['ultra_ball', 'great_ball', 'full_restore', 'max_potion', 'hyper_potion', 'revive', 'full_heal', 'escape_rope', 'max_repel'],
};

/** How a mart lists what it sells: the best of each kind first, as FireRed does. */
const MART_ORDER = [
  'ultra_ball', 'great_ball', 'poke_ball', 'full_restore', 'max_potion', 'hyper_potion', 'super_potion', 'potion', 'revive',
  'full_heal', 'antidote', 'parlyz_heal', 'awakening', 'burn_heal', 'ice_heal', 'escape_rope', 'max_repel', 'super_repel', 'repel',
];

/**
 * What each mart sells: FireRed's stock on top of everything the marts before it have. FireRed drops the cheaper items
 * as the better ones come in. The clerks with a list of their own do the same (master/maps/frlg_marts.py).
 */
const martStock = {};
const onSale = new Set();
for (const [town, stock] of Object.entries(fireRedStock)) {
  stock.forEach(id => onSale.add(id));
  martStock[town] = MART_ORDER.filter(id => onSale.has(id));
}
martStock.viridian_oaks_parcel = martStock.viridian;

export default {
  items,
  // Pewter's stock, written out: the world editor reads and edits this list.
  defaultMartItems: [
    ITEM_IDS.POKE_BALL, ITEM_IDS.POTION, ITEM_IDS.ANTIDOTE, ITEM_IDS.PARLYZ_HEAL, ITEM_IDS.AWAKENING, ITEM_IDS.BURN_HEAL,
    ITEM_IDS.ESCAPE_ROPE, ITEM_IDS.REPEL,
  ],
  martStock,
};
