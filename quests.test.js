// Kanto's quests (quests.js) are well formed: unique ids, known categories and objective kinds, items Kanto
// defines, and giver / receiver scenes Kanto has.
import { readFileSync, readdirSync } from 'fs';
import { resolve } from 'path';
import quests from './quests.js';
import kantoFlags from './flags.js';
import kantoItems from './items.js';
import { QUEST_CATEGORIES } from '@/quests/registry.js';
import { OBJECTIVE_KINDS, isAutoObjective } from '@/quests/objectives.js';

const itemIds = new Set(kantoItems.items.map(e => e.instance.id));
// The map registry's scene keys, read from index.js so the test needn't load every map.
const sceneKeys = new Set([...readFileSync(resolve(__dirname, 'index.js'), 'utf8').matchAll(/^\s+'(Kanto\w+)':\s*Kanto\w+Map,/gm)].map(m => m[1]));

const flagKeys = new Set(Object.keys(kantoFlags));
/** An objective and those inside it (`any`). */
const withInner = o => [o, ...(o.of ?? []).flatMap(withInner)];
const objectiveItems = (o) => [o.item, o.give?.item, o.get?.item].filter(Boolean);

test('ids are unique', () => {
  const ids = quests.map(q => q.id);
  expect(new Set(ids).size).toBe(ids.length);
});

describe.each(quests.map(q => [q.id, q]))('%s', (_id, quest) => {
  test('has a name, a known category and at least one stage with text', () => {
    expect(quest.name).toBeTruthy();
    expect(QUEST_CATEGORIES).toContain(quest.category ?? 'side');
    expect(quest.stages.length).toBeGreaterThan(0);
    for (const stage of quest.stages) expect(stage.text).toBeTruthy();
  });

  test('objectives are known kinds naming items Kanto defines', () => {
    for (const obj of [quest.startsWhen, ...quest.stages.flatMap(s => s.objectives ?? [])].filter(Boolean).flatMap(withInner)) {
      expect(Object.keys(OBJECTIVE_KINDS)).toContain(obj.kind);
      for (const item of objectiveItems(obj)) expect(itemIds).toContain(item);
      if (obj.flag) expect(flagKeys).toContain(obj.flag);
    }
    for (const it of quest.rewards?.items ?? []) expect(itemIds).toContain(it.item ?? it.id);
  });

  test('giver and receiver scenes are Kanto maps', () => {
    const places = [quest.giver, quest.receiver, ...quest.stages.map(s => s.receiver)].filter(Boolean);
    for (const p of places) expect(sceneKeys).toContain(p.scene);
  });
});

test('an auto stage only has objectives that play can meet', () => {
  for (const o of quests.flatMap(q => q.stages).filter(s => s.auto).flatMap(s => s.objectives).flatMap(withInner)) {
    expect(isAutoObjective(o)).toBe(true);
  }
});

test('every quest starts by itself or from a map script, and the scripts name real quests', () => {
  const dir = resolve(__dirname, 'maps');
  const text = readdirSync(dir).filter(f => f.endsWith('.json')).map(f => readFileSync(resolve(dir, f), 'utf8')).join('\n');
  const started = new Set([...text.matchAll(/"cmd-quest_start"[^}]*"quest":\s*"(\w+)"/g)].map(m => m[1]));
  const byScript = quests.filter(q => !q.startsWhen).map(q => q.id);
  expect([...started].sort()).toEqual(byScript.sort());
});

test('each of OAK\'s aides starts their quest whether the player says they have enough or not', () => {
  const dir = resolve(__dirname, 'maps');
  const people = readdirSync(dir).filter(f => f.endsWith('.json'))
    .flatMap(f => (JSON.parse(readFileSync(resolve(dir, f), 'utf8')).layers ?? []).flatMap(l => l.objects ?? []));
  for (const { id } of quests.filter(q => q.id.startsWith('aide_'))) {
    const aides = people.map(o => JSON.stringify(o)).filter(text => text.includes(`"quest":"${id}"`));
    expect([id, aides.length]).toEqual([id, 1]);
    expect([id, aides[0].split(`"quest":"${id}"`).length - 1]).toEqual([id, 2]);
  }
});
