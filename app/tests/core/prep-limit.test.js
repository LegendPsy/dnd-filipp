// Сколько заклинаний готовить: предел один, на листе, с вещами (обруч интеллекта, камни Йоун, гримуар), и по нему же ядро
// принимает выбор. Было 2026-12-23: лист обещал 9, а «Готово» отвечало «Так нельзя: state.prep.wizard: подготовлено 9, а можно 7».
// Число отмеряют, когда готовят (PHB 2014, «Подготовка и накладывание заклинаний»): вещь сняли, готовое осталось до новой подготовки.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leveler } from '../../engine/create/levelup.js';
import { prepPlan } from '../../engine/create/prep.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { checkHero } from '../../engine/format/hero.js';
import { C, nextLevel, grownHero } from '../helpers/new-hero.js';

const R = C.rules, L = leveler(R);
/** @param {string} id @param {number} n */
const at = (id, n) => structuredClone(grownHero(L, R.subclasses.get(id), n));
/** @param {any} h @param {any} cmd */
const run = (h, cmd) => {
  const r = apply(h, cmd, R, {});
  assert.equal(r.no, undefined, `${cmd.t}: ${r.no?.n}`);
  return r.hero;
};
/** @param {any} plan @param {number} n */
const first = (plan, n) => ({ [plan.cls]: plan.options.slice(0, n).map((/** @type {any} */ x) => x.id) });

for (const [subId, item, eq, more] of /** @type {Array<[string, string, string|undefined, number]>} */ ([
  ['school-of-evocation', 'headband-of-intellect', 'head', 1],
  ['school-of-evocation', 'grimoire-infinitus-awakened', undefined, 2],
  ['life-domain', 'ioun-stone-insight', 'worn', 1],
])) {
  test(`${item}: сколько обещает лист, столько и готовится; снятая вещь героя не ломает`, () => {
    const bare = at(subId, 5), was = prepPlan(bare, R)[0].max;
    const h = structuredClone(bare);
    h.bag.items.push({ uid: 'up1', id: item, att: true, ...(eq ? { eq } : {}) });
    const plan = prepPlan(h, R)[0];
    assert.ok(plan.max >= was + more, `предел вырос: ${was} → ${plan.max}`);
    const full = run(h, { t: 'rest.long', prep: first(plan, plan.max) });
    assert.deepEqual(checkHero(full, R), []);
    assert.equal(derive(full, R).spellcasting[0].prep.have, plan.max);

    const over = apply(full, { t: 'prep.set', prep: first(plan, plan.max + 1) }, R, {});
    assert.equal(over.no?.code, 'prep-max');
    assert.match(over.no?.n || '', new RegExp(`подготовить можно ${plan.max}, а выбрано ${plan.max + 1}\\. Снимите 1`));
    assert.doesNotMatch(over.no?.n || '', /[a-z]/i, 'без внутренних слов');

    // вещь отдали
    const off = structuredClone(full);
    off.bag.items = off.bag.items.filter((/** @type {any} */ x) => x.uid !== 'up1');
    assert.deepEqual(checkHero(off, R), [], 'герой открывается');
    const slept = run(off, { t: 'rest.long' });
    assert.deepEqual(slept.state.prep, full.state.prep, 'готовое держится до новой подготовки');
    assert.deepEqual(run(slept, { t: 'prep.set', prep: full.state.prep }).state.prep, full.state.prep, '«Готово» без правок не ругается');
    const again = apply(slept, { t: 'prep.set', prep: first({ ...plan, options: plan.options.slice(1) }, plan.max) }, R, {});
    assert.equal(again.no?.code, 'prep-max', 'новый список уже по новому пределу');
    run(slept, { t: 'prep.set', prep: first(plan, was) });
    // уровень взят без вещи: готовое не пропадает
    const up = run(slept, { t: 'level.up', entry: nextLevel(L, slept, R.subclasses.get(subId)).entry });
    assert.deepEqual(up.state.prep, full.state.prep);
  });
}

test('заклинания предыстории из академии встают в список класса: их можно подготовить и переписать в книгу', () => {
  const bg = [...R.backgrounds.values()].find((b) => b.feats?.some((/** @type {any} */ f) => f.id === 'lorehold-admission'));
  assert.ok(bg);
  const adds = bg.feats[0].spells.map((/** @type {any} */ x) => R.spells.get(x.id));
  const d = at('circle-of-the-moon', 5);
  d.build.bg = bg.id;
  const plan = prepPlan(d, R)[0];
  const own = adds.filter((/** @type {any} */ s) => s.lvl >= 1 && s.lvl <= 3);
  assert.ok(own.some((/** @type {any} */ s) => !s.lists.includes('druid')));
  for (const s of own) assert.ok(plan.options.some((o) => o.id === s.id), `${s.n} — в выборе друида`);
  d.state.prep = { druid: own.map((/** @type {any} */ s) => s.id) };
  assert.deepEqual(checkHero(d, R).filter((e) => e.startsWith('state.prep')), []);
});
