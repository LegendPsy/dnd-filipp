import { MAGIC, STATE, REST } from './magic.js';
import { FIGHT, HP } from './fight.js';
import { FIRST, ROLLS } from './first.js';
import { THINGS, GROW, ROLE, FRIENDS, BEINGS, APP } from './things.js';
import { CLASS } from './classes.js';
import { SIGNS } from './signs.js';
export const PLAN = [{ id: 'signs', n: 'a', s: 's', lessons: SIGNS }, { id: 'first', n: 'a', s: 's', lessons: FIRST }, { id: 'rolls', n: 'a', s: 's', lessons: ROLLS }, { id: 'fight', n: 'a', s: 's', lessons: FIGHT }, { id: 'hp', n: 'a', s: 's', lessons: HP }, { id: 'magic', n: 'a', s: 's', lessons: MAGIC }, { id: 'state', n: 'a', s: 's', lessons: STATE }, { id: 'rest', n: 'a', s: 's', lessons: REST },
 { id: 'things', n: 'a', s: 's', lessons: THINGS }, { id: 'grow', n: 'a', s: 's', lessons: GROW }, { id: 'role', n: 'a', s: 's', lessons: ROLE }, { id: 'friends', n: 'a', s: 's', lessons: FRIENDS }, { id: 'beings', n: 'a', s: 's', lessons: BEINGS }, { id: 'app', n: 'a', s: 's', lessons: APP },
 { id: 'cls', n: 'a', s: 's', lessons: Object.values(CLASS).flatMap((c) => c.lessons) }];
export const LESSONS = PLAN.flatMap((t) => t.lessons.map((l) => ({ ...l, topic: t })));
export const lessonOf = (id) => LESSONS.find((l) => l.id === id) || null;
export const EASY_TO_MISS = [];
