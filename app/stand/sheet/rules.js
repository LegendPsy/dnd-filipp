// Правила стенда листа: настоящие rules/2014 плюс то, чего в них ещё нет (fixture.js). Отдельным файлом, чтобы проверки
// считали героя стенда по тем же правилам, что и страница (tests/ui/places.test.js).
import { tableRules } from '../../rules/table.js';
import { makeRules } from '../../engine/format/check.js';
import { FIXTURE } from './fixture.js';

/** Настоящие правила стола этого героя; недостающее берём из стенда, своё у правил главнее. @param {any} [hero] */
export function standRules(hero) {
  const real = tableRules(hero);
  /** @param {any[]} have @param {any[]} add */
  const join = (have, add) => [...have, ...add.filter((x) => !have.some((h) => h.id === x.id))];
  return makeRules({
    ...real,
    // расы героя-образца считаются по бумаге (его лист проверен руками), настоящие расы 2014 идут следом
    races: join(FIXTURE.races, real.races || []),
    backgrounds: join(real.backgrounds || [], FIXTURE.backgrounds),
    items: join(real.items || [], FIXTURE.items),
  });
}
