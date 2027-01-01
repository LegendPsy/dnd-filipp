// ЧТО ОБЕЩАНО «САМО», ТО И СЛУЧАЕТСЯ (проверка обещаний, ОЩ-19…33, 2026-12-27). Плитка говорит «Срабатывает само,
// нажимать ничего не нужно», значит, ядро обязано это прочесть: посчитать число или назвать мастеру слова.
// Здесь закон по всем умениям сразу (новое не пройдёт молча) и случаи, на которых он раньше ломался.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { rules2014 } from '../../rules/2014/index.js';
import { standInBundle, walk } from './helpers.js';

const bundle = standInBundle();
const rules = makeRules(bundle);
const real = makeRules(rules2014());

/** @param {string} cls @param {string} sub @param {number} L @param {Record<string, any>} [prefer] @returns {any} */
function at(cls, sub, L, prefer = {}) {
  /** @type {any} */
  let out = null;
  walk(sub, bundle, (lvl, hero) => { if (lvl === L) out = structuredClone(hero); }, cls, prefer);
  return out;
}
/** @param {any} hero @param {string[]} ids первое в руку, остальное в сумку */
function arm(hero, ...ids) {
  const h = structuredClone(hero);
  h.bag.items = ids.map((id, i) => ({ uid: `w-${id}`, id, ...(i ? {} : { eq: 'main' }) }));
  return h;
}
/** Команды подряд, кубики по очереди; отказ — ошибка. @param {any} hero @param {any[]} cmds @param {number[]} [vals] */
function run(hero, cmds, vals = []) {
  let h = hero, i = 0;
  /** @type {any} */
  let r;
  for (const c of cmds) {
    r = apply(h, c, rules, { src: () => (vals[i++] ?? 1) - 1 });
    assert.equal(r.no, undefined, `${c.t} ${c.act || ''}: ${r.no?.n}`);
    h = r.hero;
  }
  return { hero: h, out: r.out };
}
const refuse = (/** @type {any} */ h, /** @type {any} */ c) => apply(h, c, rules, { src: () => 0 }).no;
const FIGHT = [{ t: 'fight.start' }, { t: 'turn.start' }];
const HIT = (/** @type {string} */ w) => [{ t: 'attack', with: w, mode: 'hit' }, { t: 'attack', with: w, mode: 'dmg' }];

/** Повод, который ядро читает само. */
const READ = new Set(['my-hit', 'crit', 'miss', 'half-save', 'zero', 'cast', 'turn-start']);
/** Повод видит только мастер: лист говорит об умении в его карточке, а не притворяется, что посчитал. @type {Record<string, string>} */
const TABLE = {
  'natures-sanctuary': 'зверь или растение решает напасть: спасбросок до атаки, у героя ничего не меняется',
  'vengeful-ancestors': 'урон получает союзник: считается вместе со «Щитом духов»',
};

test('у каждого умения «само» есть, кому его прочесть', () => {
  /** @type {string[]} */
  const bad = [], mute = [];
  for (const [id, { a }] of real.acts) {
    if (a.cost !== 'auto' || !a.when) continue;
    const when = [a.when].flat();
    if (!TABLE[id] && !when.some((w) => READ.has(w))) bad.push(`${id}: ${when}`);
    // к попаданию: число, спасбросок или слова — иначе в окне урона пусто
    if (when.some((w) => ['my-hit', 'crit', 'miss'].includes(w)) && !a.dmg && !a.save && !a.eff && !a.thp && !a.note) mute.push(id);
  }
  assert.deepEqual(bad, []);
  assert.deepEqual(mute, []);
  for (const id of Object.keys(TABLE)) assert.ok(real.acts.has(id), `${id} больше нет: вычеркнуть из TABLE`);
});

test('Смертельный удар: ядро называет спасбросок и удвоенный урон, во втором раунде молчит', () => {
  const h = arm(at('rogue', 'assassin', 17), 'rapier');
  const r = run(h, [...FIGHT, ...HIT('w-rapier')], [15, 15, 4]);
  const add = r.out.adds?.find((/** @type {any} */ x) => x.act === 'death-strike');
  assert.ok(add?.said && add.ask.includes('target:surprised') && add.save?.dc, JSON.stringify(r.out.adds));
  assert.equal(r.out.double?.act, 'death-strike');
  const late = run(h, [...FIGHT, { t: 'turn.end' }, { t: 'turn.start' }, ...HIT('w-rapier')], [15, 15, 4]);
  assert.ok(!late.out.adds?.some((/** @type {any} */ x) => x.act === 'death-strike'));
});

test('Древние защитники: слова после первого попадания в Ярости, второй раз за ход молчат', () => {
  const h = arm(at('barbarian', 'ancestral-guardian', 5), 'greataxe');
  const one = run(h, [...FIGHT, { t: 'use', act: 'rage' }, ...HIT('w-greataxe')], [15, 5]);
  assert.ok(one.out.adds?.some((/** @type {any} */ x) => x.act === 'ancestral-protectors'));
  const two = run(one.hero, HIT('w-greataxe'), [15, 5]);
  assert.ok(!two.out.adds?.some((/** @type {any} */ x) => x.act === 'ancestral-protectors'));
});

test('Аура бури срабатывает вместе с Яростью: слова сразу', () => {
  const r = run(at('barbarian', 'storm-herald', 5), [...FIGHT, { t: 'use', act: 'rage' }]);
  assert.ok(r.out.say?.some((/** @type {any} */ x) => /Аура бури/.test(x.n)), JSON.stringify(r.out.say));
});

test('умение «вместе с другим делом» без него не нажимается и берётся один раз', () => {
  const h = at('fighter', 'purple-dragon-knight', 5);
  assert.ok(refuse(h, { t: 'use', act: 'rallying-cry' }), 'без «Второго дыхания» отказ');
  const after = run(h, [...FIGHT, { t: 'hp.damage', n: 10, type: 'fire' }, { t: 'use', act: 'second-wind' }, { t: 'use', act: 'rallying-cry' }]).hero;
  assert.ok(refuse(after, { t: 'use', act: 'rallying-cry' }), 'второй раз за то же «Второе дыхание» отказ');
});

test('Быстрый бросок: топорик достают из сумки, а без метательного кость не тратится', () => {
  const base = at('fighter', 'battle-master', 3);
  // приём кладём в тот же выбор вместо первого
  const lv = base.build.lv.find((/** @type {any} */ e) => Object.keys(e.picks || {}).some((k) => /maneuver/.test(k)));
  const key = Object.keys(lv.picks).find((k) => /maneuver/.test(k)) || '';
  assert.ok(key, JSON.stringify(Object.keys(lv.picks)));
  lv.picks[key] = ['quick-toss', ...lv.picks[key].filter((/** @type {string} */ x) => x !== 'quick-toss')].slice(0, lv.picks[key].length);
  const none = run(arm(base, 'longsword'), FIGHT).hero;
  assert.equal(refuse(none, { t: 'use', act: 'man-quick-toss' })?.code, 'need-weapon');
  const axe = run(arm(base, 'longsword', 'handaxe'), [...FIGHT, { t: 'use', act: 'man-quick-toss' }]).hero;
  const used = run(axe, [{ t: 'attack', with: 'w-handaxe', throw: true, mode: 'hit' }], [15]).hero;
  assert.equal(used.state.turn.used.grant, undefined, 'бросок оплачен приёмом');
  assert.ok(!used.state.turn.used.action, 'действие цело');
});

test('копия волшебной вещи зовётся так же, как сама вещь', () => {
  const wrong = rules2014().options.filter((/** @type {any} */ o) => o.grp === 'artificer-infusion' && o.id.startsWith('replicate-')).filter((/** @type {any} */ o) => {
    const it = real.items.get(o.id.replace('replicate-', ''));
    return it && !o.n.includes(it.n);
  }).map((/** @type {any} */ o) => o.n);
  assert.deepEqual(wrong, []);
});

test('Перехват (реакция) требует щит или оружие в руках', () => {
  const h = at('fighter', 'champion', 1, { 'fighter-style': ['interception'] });
  const act = (/** @type {any} */ x) => derive(x, rules).acts.find((/** @type {any} */ a) => a.id === 'interception');
  assert.ok(act(h), 'стиль выбран');
  const bare = structuredClone(h);
  bare.bag.items = [];
  assert.equal(act(bare).ok, false);
  assert.notEqual(act(arm(h, 'longsword')).ok, false);
});
