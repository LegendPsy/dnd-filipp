// Шаг 8 последней сверки: листы 26 героев против ручного счёта (heroes-26.js).
import { test } from 'node:test';
import { HEROES } from './heroes-26.js';
import { sheet } from './heroes-26-kit.js';

for (const [, x] of Object.entries(HEROES)) test(x.n, () => sheet(x.make(), x.want));
