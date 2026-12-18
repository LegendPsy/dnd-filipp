// Первый час нового героя (проверка 2026-12-18): готовящие классы выбирают заклинания на первый день при создании,
// стартовое оружие сразу в руке, вопроса про вибрацию нет, итог создания показывает лист с вещами.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creator } from '../../engine/create/create.js';
import { rules2014 } from '../../rules/2014/index.js';
import { quick } from '../../rules/2014/create/quick.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';

const C = creator(rules2014(), { quick });

/** Создать героя класса по советам. @param {string} cls */
function make(cls) {
  let d = C.answer(C.start(), 'class', cls);
  for (let g = 0; g < 80; g++) {
    const q = C.status(d).next;
    if (!q) break;
    if (q.id === 'name') d = C.answer(d, 'name', 'Проба');
    else if (q.rec !== null && q.rec !== undefined) d = C.answer(d, q.id, q.rec);
    else {
      const ok = q.options.filter((/** @type {any} */ o) => o.ok).map((/** @type {any} */ o) => o.id);
      d = C.answer(d, q.id, q.n === 1 ? ok[0] : ok.slice(0, q.n));
    }
  }
  return d;
}

test('готовящие классы: вопрос «Заклинания на первый день» с советом, лист — подготовлено полностью', () => {
  for (const cls of ['cleric', 'druid', 'wizard', 'artificer']) {
    const d = make(cls);
    const q = C.questions(d).find((x) => x.id === `prep:${cls}`);
    assert.ok(q, cls);
    assert.equal(q.step, 'magic');
    assert.ok(q.n >= 1, cls);
    const { hero, problems } = C.finish(d);
    assert.deepEqual(problems, [], cls);
    const sc = derive(hero, C.rules).spellcasting.find((/** @type {any} */ x) => x.cls === cls);
    assert.equal(sc.prep.have, sc.prep.max, `${cls}: подготовлено ${sc.prep.have} из ${sc.prep.max}`);
  }
  // совет жрецу: сначала Лечащее слово и Благословение
  assert.deepEqual(C.questions(make('cleric')).find((x) => x.id === 'prep:cleric')?.rec.slice(0, 2), ['healing-word', 'bless']);
  // у не готовящих классов вопроса нет
  for (const cls of ['fighter', 'sorcerer', 'paladin']) assert.ok(!C.questions(make(cls)).some((x) => x.id.startsWith('prep:')), cls);
});

test('выбор заклинаний на первый день: свой выбор, лишнее отрезается лимитом, чужое не принимается', () => {
  let d = make('cleric');
  const q = /** @type {any} */ (C.questions(d).find((x) => x.id === 'prep:cleric'));
  d = C.answer(d, 'prep:cleric', ['cure-wounds', 'fireball', 'cure-wounds']);
  assert.deepEqual(d.prep?.cleric, ['cure-wounds']);
  assert.equal(C.status(d).ready, false);
  const many = q.options.map((/** @type {any} */ o) => o.id);
  d = C.answer(d, 'prep:cleric', many);
  assert.equal(d.prep?.cleric?.length, q.n);
  // смена класса: старый выбор снимается
  d = C.answer(d, 'class', 'fighter');
  assert.equal(d.prep?.cleric, undefined);
});

test('стартовое оружие в руке: со щитом одноручное, двуручное обеими руками, следопыт двумя короткими мечами', () => {
  /** @param {string} cls */
  const eq = (cls) => C.finish(make(cls)).hero.bag.items.filter((/** @type {any} */ x) => x.eq).map((/** @type {any} */ x) => `${x.id}:${x.eq}`).sort();
  assert.deepEqual(eq('cleric'), ['mace:main', 'scale-mail:armor', 'shield:shield']);
  assert.deepEqual(eq('fighter'), ['chain-mail:armor', 'longsword:main', 'shield:shield']);
  assert.deepEqual(eq('barbarian'), ['greataxe:both']);
  assert.deepEqual(eq('ranger'), ['scale-mail:armor', 'shortsword:main', 'shortsword:off']);
  for (const cls of ['bard', 'druid', 'monk', 'rogue', 'warlock', 'wizard', 'artificer', 'paladin', 'sorcerer']) {
    assert.ok(eq(cls).some((x) => /:(main|both)$/.test(x)), `${cls}: оружие в руке`);
  }
});

test('итог создания = лист: класс доспеха с доспехом и щитом; вопроса про вибрацию нет', () => {
  const d = make('cleric');
  assert.equal(C.preview(d, { full: true })?.ac, derive(C.finish(d).hero, C.rules).ac);
  assert.equal(C.preview(d, { full: true })?.ac, 17);
  assert.ok(!C.questions(d).some((x) => x.id === 'vibe'));
  assert.equal(C.finish(d).hero.prefs, undefined);
});

test('who.set: имя и портрет после создания', () => {
  const h0 = C.finish(make('fighter')).hero;
  const a = apply(h0, { t: 'who.set', name: '  Мирра  ' }, C.rules);
  assert.equal(a.hero.who.name, 'Мирра');
  const pic = 'data:image/webp;base64,AAAA';
  const b = apply(a.hero, { t: 'who.set', portrait: pic }, C.rules);
  assert.equal(b.hero.who.portrait, pic);
  assert.equal(b.hero.who.name, 'Мирра');
  const c = apply(b.hero, { t: 'who.set', portrait: '' }, C.rules);
  assert.equal(c.hero.who.portrait, undefined);
  assert.ok(apply(c.hero, { t: 'who.set', name: '   ' }, C.rules).no);
  assert.ok(apply(c.hero, { t: 'who.set', portrait: 'http://x/y.png' }, C.rules).no);
});
