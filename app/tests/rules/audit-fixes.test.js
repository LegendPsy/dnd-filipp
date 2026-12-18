// @ts-check
// Ревизия механик 2026-12-13: режимы «после отдыха» (Знамение Круга звёзд, Сопротивление урону Исчадия, Модель доспеха)
// и истощение ступенями. Раньше режим, выбранный один раз, больше не менялся никогда, а экран не давал его выбрать.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { standInBundle, walk } from './helpers.js';

const bundle = standInBundle();
const rules = makeRules(bundle);

/** @param {string} cls @param {string} sub @param {number} L */
function at(cls, sub, L) {
  /** @type {any} */
  let out = null;
  walk(sub, bundle, (lvl, hero) => { if (lvl === L) out = structuredClone(hero); }, cls);
  return out;
}

/** @param {any} hero @param {any} cmd */
const play = (hero, cmd) => apply(hero, cmd, rules, { src: () => 0 });

test('Знамение Круга звёзд: выбор после продолжительного отдыха, без выбора реакций нет, после выбора — есть', () => {
  let h = at('druid', 'circle-of-stars', 6);
  const has = (/** @type {any} */ x, /** @type {string} */ id) => derive(x, rules).acts.find((/** @type {any} */ a) => a.id === id)?.ok !== false;
  assert.ok(!has(h, 'cosmic-omen-weal') && !has(h, 'cosmic-omen-woe'));
  let r = play(h, { t: 'mode.set', mode: 'cosmic-omen', opt: 'weal' });
  assert.equal(r.no, undefined);
  h = r.hero;
  assert.ok(has(h, 'cosmic-omen-weal') && !has(h, 'cosmic-omen-woe'));
  // сменить без отдыха нельзя
  r = play(h, { t: 'mode.set', mode: 'cosmic-omen', opt: 'woe' });
  assert.equal(r.no?.code, 'rest');
  // короткий отдых знамение не открывает
  h = play(h, { t: 'rest.short' }).hero;
  assert.equal(play(h, { t: 'mode.set', mode: 'cosmic-omen', opt: 'woe' }).no?.code, 'rest');
  // продолжительный — открывает; прежнее действует, пока не выбрали
  h = play(h, { t: 'rest.long' }).hero;
  assert.deepEqual(h.state.modesOpen, ['cosmic-omen']);
  assert.deepEqual(checkHero(h, rules), []);
  assert.ok(has(h, 'cosmic-omen-weal'));
  r = play(h, { t: 'mode.set', mode: 'cosmic-omen', opt: 'woe' });
  assert.equal(r.no, undefined);
  assert.equal(r.hero.state.modesOpen, undefined);
  assert.ok(has(r.hero, 'cosmic-omen-woe') && !has(r.hero, 'cosmic-omen-weal'));
});

test('Сопротивление урону Исчадия меняется и коротким отдыхом', () => {
  let h = at('warlock', 'fiend', 10);
  h = play(h, { t: 'mode.set', mode: 'fiendish-resilience', opt: 'elec' }).hero;
  assert.ok(derive(h, rules).defense.res.includes('elec'));
  assert.equal(play(h, { t: 'mode.set', mode: 'fiendish-resilience', opt: 'cold' }).no?.code, 'rest');
  h = play(h, { t: 'rest.short' }).hero;
  const r = play(h, { t: 'mode.set', mode: 'fiendish-resilience', opt: 'cold' });
  assert.equal(r.no, undefined);
  const res = derive(r.hero, rules).defense.res;
  assert.ok(res.includes('cold') && !res.includes('elec'));
});

test('Истощение ступенями: exh.set, на каждой ступени свои помехи, продолжительный отдых снимает одну', () => {
  let h = at('druid', 'circle-of-stars', 3);
  h = play(h, { t: 'exh.set', n: 3 }).hero;
  assert.equal(derive(h, rules).exh, 3);
  h = play(h, { t: 'rest.long' }).hero;
  assert.equal(derive(h, rules).exh, 2);
  h = play(h, { t: 'exh.set', n: 0 }).hero;
  assert.equal(derive(h, rules).exh, 0);
});

test('Психический шёпот Клинка души: первый раз без кости, но кость бросается (раньше падало: кость с 0 гранями)', () => {
  const h = at('rogue', 'soulknife', 5);
  const r = play(h, { t: 'use', act: 'psychic-whispers' });
  assert.equal(r.no, undefined);
  const e = r.hero.log.find((/** @type {any} */ x) => r.out.use.rolls.includes(x.id));
  assert.equal(e.dice[0].d, 8); // к8 с 5 уровня плута
});

test('Вызов смерти колдуна Бессмертного: 1к8 + Телосложение, не меньше 1 (раньше падало на формуле)', () => {
  const h = at('warlock', 'undying', 6);
  h.state.hp.cur = 1;
  const r = play(h, { t: 'use', act: 'defy-death' });
  assert.equal(r.no, undefined);
  assert.ok(r.hero.state.hp.cur >= 2);
});

test('Умения «хиты упали до 0» работают без сознания: Пылающее возрождение', () => {
  let h = at('druid', 'circle-of-wildfire', 14);
  h = play(h, { t: 'use', act: 'summon-wildfire-spirit' }).hero;
  h = play(h, { t: 'hp.damage', n: h.state.hp.cur }).hero;
  assert.equal(h.state.hp.cur, 0);
  // обычное умение без сознания нельзя
  assert.equal(play(h, { t: 'use', act: 'wild-shape' }).no?.code, 'zero');
  assert.ok((h.state.sum || []).length, 'дух дикого огня рядом');
  h = { ...h, state: { ...h.state, cond: [...(h.state.cond || []), { id: 'prone' }] } };
  const r = play(h, { t: 'use', act: 'blazing-revival' });
  assert.equal(r.no, undefined);
  assert.equal(r.hero.state.hp.cur, Math.floor(derive(h, rules).hp.max / 2));
  // сразу встаёте, а дух отдаёт себя: эффект кончился, призванного нет
  assert.ok(!(r.hero.state.cond || []).some((/** @type {any} */ x) => x.id === 'prone'), 'не сбит с ног');
  assert.ok(!(r.hero.state.act || []).some((/** @type {any} */ x) => x.id === 'wildfire-spirit'));
  assert.equal((r.hero.state.sum || []).length, 0);
});

test('Отказ «сейчас не подходит» говорит по-человечески: имя эффекта, а не служебное слово', () => {
  const h = at('barbarian', 'berserker', 3);
  const r = play(h, { t: 'use', act: 'frenzy' });
  assert.equal(r.no?.code, 'if');
  assert.match(r.no.n, /сначала включите «Ярость»/);
  assert.doesNotMatch(r.no.n, /\(id\)/);
});
