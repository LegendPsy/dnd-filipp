import { MAGIC, STATE, REST } from './magic.js';
import { FIGHT, HP } from './fight.js';
import { FIRST, ROLLS } from './first.js';
export const PLAN = [{ id: 'first', n: 'a', s: 's', lessons: FIRST }, { id: 'rolls', n: 'a', s: 's', lessons: ROLLS }, { id: 'fight', n: 'a', s: 's', lessons: FIGHT }, { id: 'hp', n: 'a', s: 's', lessons: HP }, { id: 'magic', n: 'a', s: 's', lessons: MAGIC }, { id: 'state', n: 'a', s: 's', lessons: STATE }, { id: 'rest', n: 'a', s: 's', lessons: REST }];
export const LESSONS = PLAN.flatMap((t) => t.lessons.map((l) => ({ ...l, topic: t })));
export const lessonOf = (id) => LESSONS.find((l) => l.id === id) || null;
export const EASY_TO_MISS = [];
