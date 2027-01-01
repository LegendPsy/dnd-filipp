// «Отдых» (rest.js): строки «Вернётся» и «Закончится» у героев всех классов — без пустых имён и внутренних слов.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { derive } from '../../engine/core/derive.js';
import { restGain } from '../../engine/ui/rest.js';
import { walk } from '../rules/helpers.js';

const bundle = rules2014();
const rules = makeRules(bundle);

test('у героев всех подклассов «Вернётся» называет каждый запас по-русски; полному герою возвращать нечего', () => {
  /** @type {Set<string>} */
  const bad = new Set();
  let named = 0;
  for (const cls of bundle.classes) {
    for (const sub of bundle.subclasses.filter((/** @type {any} */ s) => s.cls === cls.id)) {
      walk(sub.id, bundle, (lvl, h) => {
        if (![3, 11, 20].includes(lvl)) return;
        const hero = structuredClone(h);
        const full = derive(hero, rules);
        // запас, который копят (безделушки души, всплески), полон, когда накоплен доверху: в записи он с минусом
        const saved = Object.fromEntries(Object.values(full.res).filter((/** @type {any} */ r) => r.gain).map((/** @type {any} */ r) => [r.id, -r.max]));
        hero.state = { ...hero.state, hp: { cur: full.hp.max, temp: 0 }, res: { ...(hero.state.res || {}), ...saved } };
        // (временные хиты от отдыха, «Небесная стойкость», приходят и к полному герою: это прибавка, а не возврат)
        for (const kind of ['short', 'long']) assert.deepEqual(restGain({ hero, sheet: derive(hero, rules), rules }, kind).back.filter((/** @type {string} */ w) => !/^временные хиты \d+$/.test(w)), [], `${sub.id}@${lvl} ${kind}`);
        // всё потрачено
        hero.state.res = Object.fromEntries(Object.entries(full.res).map(([id, r]) => [id, /** @type {any} */ (r).max]));
        const ctx = { hero, sheet: derive(hero, rules), rules };
        for (const kind of ['short', 'long']) {
          for (const w of restGain(ctx, kind).back) {
            named++;
            if (w === 'умения' || /undefined|[A-Za-z]/.test(w)) bad.add(`${sub.id}: ${w} [${Object.keys(ctx.sheet.res).filter((id) => !ctx.sheet.res[id].n)}]`);
          }
        }
      }, cls.id);
    }
  }
  assert.deepEqual([...bad], []);
  assert.ok(named > 300, `запасов названо много (${named})`);
});
