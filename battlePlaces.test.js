import { existsSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import battlePlaces from './battlePlaces.js';

const KANTO = resolve(process.cwd(), 'worlds/kanto');
const scenes = readdirSync(resolve(KANTO, 'scenes')).map(f => f.replace(/\.js$/, ''));

test.each(Object.entries(battlePlaces.backgrounds))('%s: its picture and every place in it exist', (background, places) => {
  expect(existsSync(resolve(process.cwd(), `worlds/_base/battlescene/${background}_bg.png`))).toBe(true);
  const missing = places.filter(p => !scenes.some(s => (p.endsWith('*') ? s.startsWith(p.slice(0, -1)) : s === p)));
  expect(missing).toEqual([]);
});
