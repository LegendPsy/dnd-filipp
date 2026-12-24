// Безделушки души, астральное тело, избранные враги (показ одобрен Алексеем 2026-12-24): чья душа в какой безделушке,
// руки и лик одним шагом, пробуждение вместо частей, призрак возвращается в тело ценой хода, две расы гуманоидов.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { rules2014 } from '../../rules/2014/index.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { fightPlaces } from '../../engine/core/places.js';
import { soulsOf } from '../../engine/core/souls.js';
import { askWords, foesOf } from '../../engine/ui/foes-lands.js';
import { phantomHero, astralHero, foeHero } from '../helpers/feature-heroes.js';

const rules = makeRules(rules2014());
const stateBad = (/** @type {any} */ h) => checkHero(h, rules).filter((x) => /^state/.test(x));
/** @param {any} hero @param {any[]} cmds */
function run(hero, cmds) {
  let h = hero;
  /** @type {any[]} */
  let events = [];
  for (const cmd of cmds) {
    const r = /** @type {any} */ (apply(h, cmd, rules, { src: () => 0 }));
    assert.equal(r.no ?? null, null, `${JSON.stringify(cmd)}: ${r.no?.n}`);
    h = r.hero; events = r.events;
    assert.deepEqual(stateBad(h), [], JSON.stringify(cmd));
  }
  return { hero: h, events };
}
const refuse = (/** @type {any} */ hero, /** @type {any} */ cmd) => /** @type {any} */ (apply(hero, cmd, rules, { src: () => 0 })).no;
const left = (/** @type {any} */ h, /** @type {string} */ id) => derive(h, rules).res[id].left;
const souls = (/** @type {any} */ h) => soulsOf(h, derive(h, rules));
const FIGHT = [{ t: 'fight.start' }, { t: 'turn.start' }];
const on = (/** @type {any} */ h) => (h.state.act || []).map((/** @type {any} */ a) => a.id);

test('Безделушки: новая с именем, разбить именно эту, переименовать, потерять', () => {
  const h = phantomHero();
  assert.deepEqual(souls(h), ['Капитан стражи', 'Старый волк', '']);
  const more = run(h, [{ t: 'use', act: 'soul-trinket', opts: { name: '  Ведьма ' } }]).hero;
  assert.deepEqual(souls(more), ['Капитан стражи', 'Старый волк', '', 'Ведьма']);
  const less = run(more, [{ t: 'use', act: 'soul-trinket-question', opts: { soul: 0 } }]).hero;
  assert.deepEqual(souls(less), ['Старый волк', '', 'Ведьма']);
  assert.equal(left(less, 'soul-trinkets'), 3);
  // какую, не сказано: уходит безымянная, а именные остаются
  assert.deepEqual(souls(run(less, [{ t: 'use', act: 'soul-trinket-question' }]).hero), ['Старый волк', 'Ведьма']);
  const named = run(less, [{ t: 'soul.name', i: 1, n: 'Медная пуговица' }, { t: 'soul.lose', i: 0 }]).hero;
  assert.deepEqual(souls(named), ['Медная пуговица', 'Ведьма']);
  const none = run(named, [{ t: 'soul.name', i: 0, n: '' }, { t: 'soul.name', i: 1, n: ' ' }]).hero;
  assert.deepEqual(souls(none), ['', '']);
  assert.equal(none.state.souls, undefined, 'одни безымянные: списка нет');
  assert.equal(refuse(h, { t: 'soul.lose', i: 3 }).code, 'none');
  assert.equal(refuse(h, { t: 'use', act: 'soul-trinket-question', opts: { soul: 7 } }).code, 'none');
  assert.equal(refuse(h, { t: 'soul.name', i: 0, n: 'я'.repeat(41) }).code, 'long');
  // рука поправила счёт: список подстроился
  assert.equal(souls(run(h, [{ t: 'res.set', res: 'soul-trinkets', used: 4 }]).hero).length, 1);
});

test('Безделушки героя, начатого до имён: все безымянные, всё работает', () => {
  const h = phantomHero();
  delete h.state.souls;
  assert.deepEqual(souls(h), ['', '', '']);
  const q = run(h, [{ t: 'soul.name', i: 2, n: 'Волк' }, { t: 'use', act: 'soul-trinket' }]).hero;
  assert.deepEqual(souls(q), ['', '', 'Волк', '']);
});

test('Вопли за безделушку после Скрытой атаки: уходит выбранная душа, урон другому врагу, в сумму не идёт', () => {
  const adds = [{ act: 'sneak-attack' }, { act: 'soul-trinket-wail', opts: { soul: 1 } }];
  const r = /** @type {any} */ (apply(run(phantomHero(), FIGHT).hero, { t: 'attack', with: 't1', mode: 'dmg', add: adds }, rules, { src: () => 0 }));
  assert.equal(r.no ?? null, null, r.no?.n);
  assert.deepEqual(souls(r.hero), ['Капитан стражи', '']);
  assert.equal(r.events.find((/** @type {any} */ e) => e.of === 'soul-trinket-wail').whom.who, 'other');
  const alone = run(phantomHero(17), [{ t: 'use', act: 'soul-trinket-wail', opts: { soul: 0 } }]).events.find((e) => e.t === 'roll');
  assert.deepEqual(alone.whom, { who: 'both', alone: true });
});

test('Призрачная походка: первый раз даром, второй за выбранную душу, в тело бонусным действием', () => {
  const h = run(phantomHero(), [...FIGHT, { t: 'use', act: 'ghost-walk' }]).hero;
  assert.equal(left(h, 'soul-trinkets'), 3);
  assert.equal(refuse(h, { t: 'act.leave', id: 'ghost-walk' }).code, 'no-bonus');
  const back = run(h, [{ t: 'turn.end' }, { t: 'turn.start' }, { t: 'act.leave', id: 'ghost-walk' }]).hero;
  assert.deepEqual(on(back), []);
  assert.equal(refuse(back, { t: 'use', act: 'ghost-walk', opts: { alt: true } }).code, 'no-bonus', 'бонусное действие потрачено');
  const again = run(back, [{ t: 'turn.end' }, { t: 'turn.start' }, { t: 'use', act: 'ghost-walk', opts: { alt: true, soul: 0 } }]).hero;
  assert.deepEqual(souls(again), ['Старый волк', '']);
});

test('Астральное тело: руки и лик одним шагом и одним бонусным действием, 2 ци; при появлении рук названа сложность', () => {
  const h = run(astralHero(), FIGHT).hero, ki = left(h, 'ki');
  const r = run(h, [{ t: 'use', act: 'arms-of-the-astral-self', opts: { also: ['visage-of-the-astral-self'] } }]);
  assert.deepEqual(on(r.hero), ['arms-of-the-astral-self', 'visage-of-the-astral-self']);
  assert.equal(left(r.hero, 'ki'), ki - 2);
  const e = r.events.find((x) => x.t === 'roll');
  assert.equal(e.whom.who, 'near');
  assert.equal(e.whom.dc, derive(h, rules).acts.find((/** @type {any} */ a) => a.id === 'arms-of-the-astral-self').save.dc);
  assert.equal(derive(r.hero, rules).look ?? null, null, 'лист не переворачивается');
  assert.deepEqual(on(run(r.hero, [{ t: 'act.end', id: 'arms-of-the-astral-self', also: ['visage-of-the-astral-self'] }]).hero), []);
  assert.equal(refuse(h, { t: 'use', act: 'arms-of-the-astral-self', opts: { also: ['step-of-the-wind-dash'] } }).code, 'combo');
});

test('Пробуждение приходит вместо частей, и отдельно их больше не призвать', () => {
  const h = run(astralHero(20), [{ t: 'use', act: 'arms-of-the-astral-self' }, { t: 'use', act: 'awakened-astral-self' }]).hero;
  assert.deepEqual(on(h), ['awakened-astral-self']);
  assert.equal(refuse(h, { t: 'use', act: 'visage-of-the-astral-self' }).code, 'already');
});

test('«Бой»: части астрального тела и вопрос духу живут в своих окнах, походка и вопли остались плитками', () => {
  const cls = (/** @type {any} */ h) => fightPlaces(h, derive(h, rules), rules).cls.all.map((x) => x.key);
  assert.ok(!cls(astralHero(20)).some((k) => /astral-self/.test(k)));
  assert.ok(!cls(phantomHero()).includes('act:soul-trinket-question'));
  assert.ok(cls(phantomHero()).includes('act:ghost-walk'));
});

test('Избранные враги: вопрос называет их по именам; две расы гуманоидов выбирают, старый герой без ответа верен', () => {
  const s = derive(foeHero(), rules);
  assert.equal(askWords(s, ['target:favored-enemy']), 'Это про вашего врага: нежить или драконы?');
  assert.equal(askWords(s, ['terrain:favored & prof']), 'Связано с вашей местностью: лес или болото?');
  assert.equal(askWords(s, ['vs:poison']), '');
  const h = foeHero(1);
  h.build.lv[0].picks['favored-enemy-type'] = ['favored-enemy-humanoids'];
  const pick = () => checkHero(h, rules).filter((x) => /favored-enemy/.test(x));
  assert.deepEqual(pick(), [], 'герой, начатый до этого вопроса');
  assert.equal(foesOf(derive(h, rules))?.e[0].n, 'Две расы гуманоидов');
  h.build.lv[0].picks['favored-enemy-humanoid'] = ['favored-humanoid-gnoll', 'favored-humanoid-orc'];
  assert.deepEqual(pick(), []);
  assert.equal(foesOf(derive(h, rules))?.e[0].n, 'Гноллы и орки');
  h.build.lv[0].picks['favored-enemy-humanoid'] = ['favored-humanoid-gnoll'];
  assert.equal(pick().length, 1, 'рас ровно две');
});
