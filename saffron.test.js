import fs from 'fs';
import path from 'path';
import flags from './flags.js';

// The Saffron guards, SILPH CO.'s BOSS and the S.S. ANNE's sailor (master/maps/frlg_saffron.py), as compiled.
const dir = path.join(__dirname, 'maps');
const maps = Object.fromEntries(fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => [f.slice(0, -5),
  (JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).layers ?? []).flatMap(l => l.objects ?? [])]));
const prop = (o, name) => o.properties?.find(p => p.name === name)?.value;
const hiddenBy = o => prop(o, 'only_if')?.key;
const all = Object.values(maps).flat();
const named = re => all.filter(o => re.test(o.name));

test('each gate has three tiles where the guard stops the player, until they had the TEA', () => {
  for (const gate of ['Route5South', 'Route6North', 'Route7East', 'Route8West']) {
    const tiles = named(new RegExp(`^${gate}EntranceGuard\\d$`));
    expect(tiles).toHaveLength(3);
    tiles.forEach(o => expect(hiddenBy(o)).toBe('guards_got_tea'));
  }
  expect(flags).toMatchObject({ guards_got_tea: false, hide_saffron_rockets: false });
});

test('CINNABAR GYM asks for the SECRET KEY in front of its door, until BLAINE is beaten', () => {
  const [lock] = named(/^CinnabarGymDoorLocked$/);
  const [door] = named(/^CinnabarGymWarp$/);
  expect([lock.x, lock.y]).toEqual([door.x, door.y + 32]);
  expect(hiddenBy(lock)).toBe('has_volcanobadge');
  expect(JSON.stringify(prop(lock, 'script'))).toMatch(/doors_shuffled.*secret_key|secret_key.*doors_shuffled/);
});

test('GIOVANNI has FireRed\'s team', () => {
  const [boss] = named(/^SilphCoF11Giovanni$/);
  expect(boss.type).toBe('trainer');
  expect(JSON.stringify(prop(boss, 'trainer-pokemon')).match(/"level":"?\d+/g).map(s => Number(s.match(/\d+/)[0]))).toEqual([37, 35, 37, 41]);
});

test('every ROCKET and scientist in SILPH CO. leaves with GIOVANNI', () => {
  const trainers = Object.entries(maps).filter(([f]) => /^silph_co_floor/.test(f)).flatMap(([, os]) => os).filter(o => o.type === 'trainer');
  expect(trainers.length).toBeGreaterThan(25);
  expect(trainers.filter(o => hiddenBy(o) !== 'hide_saffron_rockets').map(o => o.name)).toEqual([]);
});

test('the ROCKET at SILPH CO.\'s door leaves too, and is moved in front of it until Mr. Fuji is rescued', () => {
  const [guard] = named(/^SaffronCityRocketM6$/);
  expect(hiddenBy(guard)).toBe('hide_saffron_rockets');
  const [moves] = named(/^SaffronCityRocketM6Moves$/);
  expect([prop(moves, 'trigger'), hiddenBy(moves)]).toEqual(['map_enter', 'rescued_mr_fuji']);
  expect(prop(moves, 'background')).toBe(true);   // or nobody walks out of a door anywhere in Kanto
  expect(JSON.stringify(prop(moves, 'script'))).toContain('"anchor":"SilphCoF1W0Out"');
  expect(named(/^SilphCoF1W0Out$/)).toHaveLength(1);
});

test('the people of Saffron come out once TEAM ROCKET is gone', () => {
  const people = named(/^(SaffronCity|SilphCoF1)Civilian/);
  expect(people).toHaveLength(7);
  people.forEach(o => {
    expect(prop(o, 'only_if')).toMatchObject({ key: 'hide_saffron_rockets', value: [{ value: 'true' }] });
    expect(prop(o, 'text')).toBeTruthy();
  });
});

test('no FireRed placeholder is left in what they say', () => {
  expect(JSON.stringify(named(/Civilian|EntranceGuard|SilphCoF11Giovanni|FerrySailor/)).match(/\{[A-Z_]+[^"}]*\}/g)).toBeNull();
});
