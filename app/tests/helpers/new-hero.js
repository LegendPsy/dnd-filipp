// Готовый герой 1 уровня для проверок: собран тем же созданием героя, что у игрока, с принятыми советами; невыбранного
// в нём нет. Герои из tests/rules/helpers.js (walk) для этого не годятся: там заполнено только то, что нужно подклассу.
import { creator } from '../../engine/create/create.js';
import { quick } from '../../rules/2014/create/quick.js';
import { rules2014 } from '../../rules/2014/index.js';

export const C = creator(rules2014(), { quick });

/**
 * Герой 1 уровня нужного класса и подкласса; остальное — совет создания, а где совета нет, первое, что годится.
 * @param {string} cls @param {{sub?: string, house?: any, race?: string, name?: string}} [o] @returns {any}
 */
export function newHero(cls, o = {}) {
  let d = C.start({ house: o.house || {} });
  for (let i = 0; i < 120; i++) {
    const q = C.questions(d).find((x) => x.need && !x.done);
    if (!q) break;
    const ok = q.options.filter((x) => x.ok);
    /** @type {any} */
    let v;
    if (q.id === 'class') v = cls;
    else if (q.id === 'race' && o.race) v = o.race;
    else if (q.kind === 'scores') v = q.rec;
    else if (q.id === 'name') v = o.name || 'Проба';
    else if (q.kind === 'yesno') v = 'yes';
    else if (o.sub && ok.some((x) => x.id === o.sub)) v = o.sub;
    else if (q.rec !== null && q.rec !== undefined) v = q.rec;
    else if (q.kind === 'plus') v = Object.fromEntries(ok.slice(0, q.n).map((x) => [x.id, 1]));
    else v = q.n > 1 ? ok.slice(0, q.n).map((x) => x.id) : ok[0]?.id;
    d = C.answer(d, q.id, v);
  }
  const { hero, problems } = C.finish(d);
  if (problems.length) throw new Error(`герой не собрался: ${problems.join('; ')}`);
  return hero;
}
