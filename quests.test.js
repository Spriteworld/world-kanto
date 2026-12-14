// Kanto's quests (quests.js) are well formed: unique ids, known categories and objective kinds, items Kanto
// defines, and giver / receiver scenes Kanto has.
import { readFileSync } from 'fs';
import { resolve } from 'path';
import quests from './quests.js';
import kantoItems from './items.js';
import { QUEST_CATEGORIES } from '@/quests/registry.js';
import { OBJECTIVE_KINDS } from '@/quests/objectives.js';

const itemIds = new Set(kantoItems.items.map(e => e.instance.id));
// The map registry's scene keys, read from index.js so the test needn't load every map.
const sceneKeys = new Set([...readFileSync(resolve(__dirname, 'index.js'), 'utf8').matchAll(/^\s+'(Kanto\w+)':\s*Kanto\w+Map,/gm)].map(m => m[1]));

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
    for (const obj of quest.stages.flatMap(s => s.objectives ?? [])) {
      expect(Object.keys(OBJECTIVE_KINDS)).toContain(obj.kind);
      for (const item of objectiveItems(obj)) expect(itemIds).toContain(item);
    }
    for (const it of quest.rewards?.items ?? []) expect(itemIds).toContain(it.item ?? it.id);
  });

  test('giver and receiver scenes are Kanto maps', () => {
    const places = [quest.giver, quest.receiver, ...quest.stages.map(s => s.receiver)].filter(Boolean);
    for (const p of places) expect(sceneKeys).toContain(p.scene);
  });
});
