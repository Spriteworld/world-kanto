import fs from 'fs';
import path from 'path';
import { getTutorLearnset } from '@spriteworld/data';
import { moveDef } from '@Utilities/monInfo.js';
import flags from './flags.js';

// What FireRed's people give away (its giveitem / givemon scripts), and that ours do too (master/maps/frlg_gifts.py).
const read = f => JSON.parse(fs.readFileSync(path.join(__dirname, 'maps', f), 'utf8'));
const objects = fs.readdirSync(path.join(__dirname, 'maps')).filter(f => f.endsWith('.json'))
  .flatMap(f => (read(f).layers ?? []).flatMap(l => l.objects ?? []));
/** Every command in a script, branches included. */
const commands = (v) => {
  if (Array.isArray(v)) return v.flatMap(commands);
  if (!v || typeof v !== 'object') return [];
  return [...(typeof v.cmd === 'string' ? [v] : []), ...Object.values(v).flatMap(commands)];
};
const byObject = objects.map(o => ({ name: o.name, cmds: commands(o.properties) }));
const all = byObject.flatMap(o => o.cmds);
/** Every item given (a hand-made script may name it as `{ item }`). */
const given = all.filter(c => c.cmd === 'give_item').map(c => String(c.item?.item ?? c.item));

test.each([
  'tea', 'old_rod', 'good_rod', 'super_rod', 'ss_ticket', 'poke_flute', 'master_ball', 'fresh_water', 'soda_pop', 'lemonade', 'nugget',
])('someone gives %s', (item) => {
  expect(given).toContain(item);
});

test.each([16, 20, 27, 28, 29, 33])('someone gives TM%i', (n) => {
  expect(given.some(id => id.startsWith(`tm${n}_`))).toBe(true);
});

test.each([
  ['magikarp', 5], ['eevee', 25], ['hitmonlee', 25], ['hitmonchan', 25], ['lapras', 25], ['omanyte', 5], ['kabuto', 5], ['aerodactyl', 5],
])('someone gives %s at Lv %i', (species, level) => {
  expect(all.filter(c => c.cmd === 'give_pokemon' && c.species === species).map(c => Number(c.level))).toContain(level);
});

test('every gift Pokémon and trade says who it is from, in a name that fits (10 letters)', () => {
  const given = all.filter(c => c.cmd === 'give_pokemon' || c.cmd === 'trade_pokemon');
  expect(given.length).toBeGreaterThan(8);
  expect(given.filter(c => !/^.{1,10}$/.test(c.from ?? '')).map(c => `${c.species}: ${c.from}`)).toEqual([]);
});

test('every flag the gifts set is one of Kanto\'s, and no FireRed placeholder is left in a text', () => {
  const givers = byObject.filter(o => o.cmds.some(c => c.cmd === 'give_item' || c.cmd === 'give_pokemon'));
  const cmds = givers.flatMap(o => o.cmds);
  const set = [...new Set(cmds.filter(c => c.cmd === 'set_flag' && /^(got|bought|rescued|helped)_|fossil|_in_lab$/.test(c.key)).map(c => c.key))];
  expect(set.length).toBeGreaterThan(20);
  expect(set.filter(k => !(k in flags))).toEqual([]);
  expect(cmds.filter(c => /STR_VAR|FONT_/.test(String(c.text))).map(c => c.text)).toEqual([]);
});

test('the lady who gives the TEA asks after DAISY once the player is CHAMPION', () => {
  const lady = byObject.find(o => o.cmds.some(c => c.cmd === 'give_item' && c.item === 'tea'));
  const champion = lady.cmds.find(c => c.cmd === 'if_flag' && c.key === 'defeated_rival_champion');
  expect(champion.then[0].value.text).toContain('DAISY');
});

test('the RUNNING SHOES are not there from the start: Oak\'s aide in Pewter gives them, after BROCK', () => {
  expect(flags.has_running_shoes).toBe(false);
  const givers = byObject.filter(o => o.cmds.some(c => c.cmd === 'set_flag' && c.key === 'has_running_shoes' && c.value === true));
  expect([...new Set(givers.map(o => o.name))].sort()).toEqual(['PewterShoesAideComes', 'PewterShoesAideStops']);
  const comes = objects.find(o => o.name === 'PewterShoesAideComes');
  expect(comes.properties.find(p => p.name === 'only_if').value).toMatchObject({ key: 'has_boulderbadge', comparison: 'eq' });
});

test('the JUMP BOOTS wait in Fuchsia, not right after Mt. Moon', () => {
  const givers = byObject.filter(o => o.cmds.some(c => c.cmd === 'give_item' && (c.item?.item ?? c.item) === 'jump_boots'));
  expect(givers.map(o => o.name)).toEqual(['FuchsiaCityJumpBootsHiker']);
});

/** 'Body Slam' or 'body_slam', as a script may name a move. */
const slug = move => move.toLowerCase().replace(/ /g, '_');

// FireRed's 15 on the mainland and Cape Brink's three (data/scripts/move_tutors.inc).
test('every move tutor of FireRed is there, and teaches once', () => {
  const tutors = all.filter(c => c.cmd === 'pokemon_service' && c.service === 'move_tutor');
  expect([...new Set(tutors.map(c => slug(c.move)))].sort()).toEqual([
    'blast_burn', 'body_slam', 'counter', 'double_edge', 'dream_eater', 'explosion', 'frenzy_plant', 'hydro_cannon', 'mega_kick', 'mega_punch',
    'metronome', 'mimic', 'rock_slide', 'seismic_toss', 'softboiled', 'substitute', 'swords_dance', 'thunder_wave',
  ]);
  expect(tutors.filter(c => c.flag !== `tutor_${slug(c.move)}` || flags[c.flag] !== false).map(c => c.move)).toEqual([]);
});

test('some Pokémon can learn each move a tutor teaches', () => {
  const learned = new Set(Array.from({ length: 386 }, (_, i) => getTutorLearnset(i + 1, 3)).flat());
  const moves = all.filter(c => c.cmd === 'pokemon_service' && c.service === 'move_tutor').map(c => moveDef(c.move)?.id ?? c.move);
  expect(moves.filter(m => !learned.has(m))).toEqual([]);
});
