// Волшебник как данные (этап F): rules/2014/classes/wizard/ — класс, книга заклинаний и традиции.
// Цифры сверяются с таблицей книги, переписанной руками ниже (WIZARD_BOOK), а не с формулами данных.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRules, makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { rules2014 } from '../../rules/2014/index.js';
import { standInBundle, walk, SLOTS_BOOK } from './helpers.js';

const bundle = standInBundle();
const rules = makeRules(bundle);

/**
 * Таблица «Волшебник» из книги по уровням 1–20 (PHB 2014 стр. 113; английский оригинал, зеркало 5etools, редакция classic):
 * бонус мастерства, известные заговоры. Ячейки — таблица полного заклинателя (SLOTS_BOOK), у волшебника она та же.
 */
const WIZARD_BOOK = [
  // ур, бм, заговоры
  [1, 2, 3], [2, 2, 3], [3, 2, 3], [4, 2, 4], [5, 3, 4], [6, 3, 4], [7, 3, 4], [8, 3, 4], [9, 4, 4], [10, 4, 5],
  [11, 4, 5], [12, 4, 5], [13, 5, 5], [14, 5, 5], [15, 5, 5], [16, 5, 5], [17, 6, 5], [18, 6, 5], [19, 6, 5], [20, 6, 5],
];

const TRADITIONS = ['school-of-abjuration', 'school-of-conjuration', 'school-of-divination', 'school-of-enchantment', 'school-of-evocation', 'school-of-illusion', 'school-of-necromancy', 'school-of-transmutation',
  'war-magic', 'bladesinging', 'order-of-scribes', 'chronurgy-magic', 'graviturgy-magic'];

/** Лист волшебника традиции sub на уровне L (Интеллект 16 весь путь: 15 и +1 тифлинга). @param {string} sub @param {number} L */
function at(sub, L) {
  /** @type {any} */
  let out = null;
  walk(sub, bundle, (lvl, hero, sh) => { if (lvl === L) out = { hero: structuredClone(hero), sh }; }, 'wizard');
  return out;
}

/** Команды подряд; отказ — ошибка теста. @param {any} hero @param {any[]} cmds @param {number[]} [vals] */
function run(hero, cmds, vals = []) {
  let i = 0;
  const src = () => vals[i++] - 1;
  let h = hero;
  /** @type {any} */
  let r = null;
  for (const cmd of cmds) {
    r = apply(h, cmd, rules, { src });
    assert.equal(r.no, undefined, `${cmd.t} ${cmd.act ?? cmd.spell ?? ''}: отказ «${r.no?.n}»`);
    h = r.hero;
  }
  return r;
}

/** Код отказа команды. @param {any} hero @param {any} cmd */
const refused = (hero, cmd) => apply(hero, cmd, rules, { src: () => 0 }).no?.code;

/** Книга на уровне L по книге: шесть на 1 уровне и по два за каждый следующий. @param {number} L */
const bookSize = (L) => 6 + 2 * (L - 1);

test('в rules/2014 волшебник и традиции; подставной набор без ошибок', () => {
  const b = rules2014();
  assert.ok(b.classes.some((/** @type {any} */ c) => c.id === 'wizard'));
  assert.deepEqual(b.subclasses.filter((/** @type {any} */ s) => s.cls === 'wizard').map((/** @type {any} */ s) => s.id), TRADITIONS);
  assert.deepEqual(checkRules(bundle), []);
});

test('таблица и владения волшебника по книге', () => {
  const c = rules.classes.get('wizard');
  assert.equal(c.hd, 6);
  assert.deepEqual(c.saves, ['int', 'wis']);
  assert.deepEqual(c.cols.cantrips, WIZARD_BOOK.map((r) => r[2]));
  assert.deepEqual(c.prof.armor, []);
  assert.deepEqual(c.prof.weapons.slice().sort(), ['dagger', 'dart', 'light-crossbow', 'quarterstaff', 'sling']);
  assert.deepEqual(c.skills.from.slice().sort(), ['arcana', 'history', 'insight', 'investigation', 'medicine', 'religion']);
  assert.equal(c.skills.n, 2);
  assert.deepEqual(c.multi.need, { score: { int: 13 } });
  assert.equal(c.gold, '4d4 * 10');
  assert.equal(c.cast.kind, 'book');
  assert.equal(c.cast.ritual, 'book');
  assert.equal(c.sub.at, 2);
});

for (const sub of TRADITIONS) {
  test(`${sub}: 1→20 по таблице книги, герой без ошибок`, () => {
    walk(sub, bundle, (L, hero, sh) => {
      const [, pb, cantrips] = WIZARD_BOOK[L - 1];
      assert.equal(sh.pb, pb, `бонус мастерства на ${L}`);
      assert.deepEqual(sh.slots.map((/** @type {any} */ s) => s.max), SLOTS_BOOK[L - 1], `ячейки на ${L}`);
      const sc = sh.spellcasting.find((/** @type {any} */ x) => x.cls === 'wizard');
      assert.equal(sc.cantrips.max, cantrips, `заговоры на ${L}`);
      // Интеллект 15 + 1 тифлинга = 16 (+3) весь путь: подготовка = 3 + уровень
      assert.equal(sc.prep.max, 3 + L, `подготовка на ${L}`);
      assert.equal(sc.dc, 8 + pb + 3);
      // книга: 6 + 2 за уровень; «Нежить в услужении» (6) и «Изменяющий форму» (10) кладут в книгу ещё по одному
      const extra = (sub === 'school-of-necromancy' && L >= 6) || (sub === 'school-of-transmutation' && L >= 10) ? 1 : 0;
      assert.equal(sh.book.wizard.length, bookSize(L) + extra, `книга на ${L}`);
      assert.deepEqual(checkHero(hero, rules), [], `ошибки героя на ${L}`);
    }, 'wizard');
  });
}

test('книга: в неё пишут заклинания круга, для которого есть ячейки, а заговоры — нет', () => {
  const { hero } = at('school-of-evocation', 1);
  const bad = structuredClone(hero);
  bad.build.lv[0].picks['wizard-spellbook'] = ['tst-2-1', 'tst-1-2', 'tst-1-3', 'tst-1-4', 'tst-1-5', 'tst-1-6'];
  assert.ok(checkHero(bad, rules).some((e) => /tst-2-1/.test(e)), '2 круг на 1 уровне — нельзя');
  const cantrip = structuredClone(hero);
  cantrip.build.lv[0].picks['wizard-spellbook'] = ['tst-0-1', 'tst-1-2', 'tst-1-3', 'tst-1-4', 'tst-1-5', 'tst-1-6'];
  assert.ok(checkHero(cantrip, rules).length > 0, 'заговор в книгу — нельзя');
  const five = structuredClone(hero);
  five.build.lv[0].picks['wizard-spellbook'] = five.build.lv[0].picks['wizard-spellbook'].slice(0, 5);
  assert.ok(checkHero(five, rules).some((e) => /нужно выбрать 6/.test(e)), 'на 1 уровне шесть заклинаний');
});

test('подготовка: только из книги и не больше Интеллект + уровень', () => {
  const { hero, sh } = at('school-of-evocation', 3);
  const inBook = sh.book.wizard;
  const ok = structuredClone(hero);
  ok.state.prep = { wizard: inBook.slice(0, 5) };
  assert.deepEqual(checkHero(ok, rules), []);
  const notInBook = structuredClone(hero);
  const stranger = ['tst-2-1', 'tst-2-2', 'tst-2-3', 'tst-2-4', 'tst-2-5', 'tst-2-6', 'tst-2-7', 'tst-2-8'].find((id) => !inBook.includes(id));
  notInBook.state.prep = { wizard: [stranger] };
  assert.ok(checkHero(notInBook, rules).some((e) => /нет в книге/.test(e)));
  const many = apply({ ...hero, state: { ...hero.state, prepOpen: true } }, { t: 'prep.set', prep: { wizard: inBook.slice(0, 7) } }, rules);
  assert.match(many.no?.n || '', /подготовить можно 6, а выбрано 7\. Снимите 1/);
});

test('накладывание: подготовленное — ячейкой; из книги без подготовки — отказ с тем, что сделать', () => {
  const { hero, sh } = at('school-of-evocation', 3);
  const [a, b] = sh.book.wizard.filter((/** @type {string} */ id) => rules.spells.get(id).lvl === 1);
  const h = structuredClone(hero);
  h.state.prep = { wizard: [a] };
  const r = run(h, [{ t: 'cast', spell: a, slot: 1 }]);
  assert.equal(r.hero.state.slots.used[1], 1);
  assert.equal(refused(h, { t: 'cast', spell: b, slot: 1 }), 'not-prepared');
  const outside = ['tst-2-1', 'tst-2-2', 'tst-2-3', 'tst-2-4', 'tst-2-5', 'tst-2-6', 'tst-2-7', 'tst-2-8'].find((id) => !sh.book.wizard.includes(id));
  assert.equal(refused(h, { t: 'cast', spell: outside, slot: 2 }), 'not-in-book');
});

test('ритуал прямо из книги, без подготовки и без ячейки', () => {
  const { hero } = at('school-of-divination', 3);
  const h = structuredClone(hero);
  h.bag.money = { gp: 50 };
  // «Обнаружение магии» — ритуал 1 круга: переписать в книгу, потом ритуалом
  const r = run(h, [{ t: 'book.copy', spell: 'detect-magic' }]);
  assert.deepEqual(r.hero.state.book, { wizard: ['detect-magic'] });
  // школа Прорицания: «Обнаружение магии» — прорицание, Знаток вдвое дешевле: 25 зм
  assert.deepEqual(r.hero.bag.money, { gp: 25 });
  const after = run(r.hero, [{ t: 'cast', spell: 'detect-magic', via: 'ritual' }]);
  assert.equal(after.hero.state.slots?.used?.[1] ?? 0, 0, 'ритуал без ячейки');
  assert.equal(refused(r.hero, { t: 'cast', spell: 'detect-magic', slot: 1 }), 'not-prepared', 'ячейкой — только подготовленное');
});

test('переписать в книгу: 50 зм за круг, сдача, отказы', () => {
  // Ограждение: учебные заклинания — воплощение, скидки Знатока нет
  const { hero } = at('school-of-abjuration', 5);
  const h = structuredClone(hero);
  h.bag.money = { pp: 20 };
  // учебное 3 круга, которого нет в книге
  const sh = derive(h, rules);
  const third = ['tst-3-1', 'tst-3-2', 'tst-3-3', 'tst-3-4'].find((id) => !sh.book.wizard.includes(id));
  const r = run(h, [{ t: 'book.copy', spell: third }]);
  assert.deepEqual(r.hero.bag.money, { pp: 5 }, '150 зм из 200: 15 платиновых');
  assert.ok(r.hero.state.book.wizard.includes(third));
  assert.ok(r.events.some((/** @type {any} */ e) => e.t === 'book.copy' && e.gp === 150 && e.h === 6 && e.ok));
  assert.equal(refused(r.hero, { t: 'book.copy', spell: third }), 'have');
  assert.equal(refused(h, { t: 'book.copy', spell: 'tst-4-1' }), 'too-high', '4 круг на 5 уровне — рано');
  assert.equal(refused(h, { t: 'book.copy', spell: 'tst-0-1' }), 'cantrip');
  const poor = structuredClone(h);
  poor.bag.money = { gp: 100 };
  assert.equal(refused(poor, { t: 'book.copy', spell: third }), 'no-money');
  // со свитка: Магия Сл 13; выпало 1 — не вышло, золото ушло, книга прежняя
  const fail = run(h, [{ t: 'book.copy', spell: third, scroll: true }], [1]);
  assert.equal(fail.hero.state.book, undefined);
  assert.ok(fail.events.some((/** @type {any} */ e) => e.t === 'book.copy' && e.ok === false));
  // мастер дал даром
  const gift = run(h, [{ t: 'book.copy', spell: third, free: true }]);
  assert.deepEqual(gift.hero.bag.money, { pp: 20 });
  // переписанное можно готовить; чужое в книге — ошибка героя
  const prep = structuredClone(r.hero);
  prep.state.prep = { wizard: [third] };
  assert.deepEqual(checkHero(prep, rules), []);
  const wrong = structuredClone(h);
  wrong.state.book = { wizard: ['tst-4-1'] };
  assert.ok(checkHero(wrong, rules).some((e) => /переписать можно 1–3/.test(e)));
});

test('Магическое восстановление: сумма кругов до половины уровня (вверх), раз в день', () => {
  const { hero } = at('school-of-evocation', 7);
  hero.state.slots = { used: { 1: 2, 2: 1, 3: 1, 4: 1 } };
  assert.equal(refused(hero, { t: 'use', act: 'arcane-recovery', opts: { slots: [3, 2] } }), 'bad', '3 + 2 = 5 больше 4');
  const r = run(hero, [{ t: 'use', act: 'arcane-recovery', opts: { slots: [3, 1] } }]);
  assert.deepEqual(r.hero.state.slots.used, { 1: 1, 2: 1, 4: 1 });
  assert.equal(refused(r.hero, { t: 'use', act: 'arcane-recovery', opts: { slots: [1] } }), 'used');
});

test('Мастерство заклинаний (18) и Фирменные заклинания (20)', () => {
  const { hero, sh } = at('school-of-evocation', 20);
  const m1 = hero.build.lv[17].picks['spell-mastery-1'][0];
  const sig = hero.build.lv[19].picks['signature-spells'];
  assert.equal(sig.length, 2);
  assert.ok(sh.book.wizard.includes(m1), 'мастерство — из книги');
  // фирменные всегда подготовлены и не в лимите
  const h = structuredClone(hero);
  h.state.prep = { wizard: [m1] };
  const s2 = derive(h, rules);
  assert.equal(s2.spellcasting[0].prep.have, 1);
  assert.ok(s2.spells.some((/** @type {any} */ s) => s.id === sig[0] && s.how === 'prepared'));
  // мастерство: без ячейки сколько угодно
  const free = run(h, [{ t: 'cast', spell: m1, via: 'free' }, { t: 'cast', spell: m1, via: 'free' }]);
  assert.equal(free.hero.state.slots?.used?.[1] ?? 0, 0);
  // фирменное: раз без ячейки, потом — ячейкой
  const once = run(h, [{ t: 'cast', spell: sig[0], via: 'res' }]);
  assert.equal(refused(once.hero, { t: 'cast', spell: sig[0], via: 'res' }), 'used');
  run(once.hero, [{ t: 'cast', spell: sig[0], slot: 3 }]);
  // мастерство не из книги — ошибка
  const bad = structuredClone(hero);
  assert.ok(!sh.book.wizard.includes('magic-missile'));
  bad.build.lv[17].picks['spell-mastery-1'] = ['magic-missile'];
  assert.ok(checkHero(bad, rules).some((e) => /нет в книге/.test(e)));
});

test('Ограждение: магическая защита — создать, принять урон, подзарядить; Проецируемая защита', () => {
  const { hero, sh } = at('school-of-abjuration', 6);
  // 2 × 6 + Интеллект 3 = 15
  assert.equal(sh.res['ward-hp'].max, 15);
  assert.equal(refused(hero, { t: 'use', act: 'arcane-ward-absorb', opts: { n: 5 } }), 'no-ward');
  let r = run(hero, [{ t: 'use', act: 'arcane-ward' }]);
  r = run(r.hero, [{ t: 'use', act: 'arcane-ward-absorb', opts: { n: 10 } }]);
  assert.deepEqual(r.out.ward, { took: 10, rest: 0, hp: 5 });
  r = run(r.hero, [{ t: 'use', act: 'arcane-ward-absorb', opts: { n: 9 } }]);
  assert.deepEqual(r.out.ward, { took: 5, rest: 4, hp: 0 });
  r = run(r.hero, [{ t: 'use', act: 'arcane-ward-charge', opts: { slot: 2 } }]);
  assert.equal(r.out.ward.hp, 4, '+2 за круг');
  r = run(r.hero, [{ t: 'use', act: 'projected-ward', opts: { n: 3 } }]);
  assert.deepEqual(r.out.ward, { took: 3, rest: 0, hp: 1 });
  assert.equal(refused(r.hero, { t: 'use', act: 'arcane-ward' }), 'used', 'создать — раз до продолжительного отдыха');
  const s14 = at('school-of-abjuration', 14).sh;
  assert.ok(s14.hints.some((/** @type {any} */ h) => h.k === 'adv.save' && h.ask.includes('vs:spell')));
});

test('Прорицание: знамения — два к20, с 14 уровня три; заменить бросок числом', () => {
  const { hero } = at('school-of-divination', 2);
  let r = run(hero, [{ t: 'use', act: 'portent-roll' }], [17, 3]);
  assert.deepEqual(r.hero.state.dice, { portent: [17, 3] });
  assert.deepEqual(checkHero(r.hero, rules), []);
  assert.equal(refused(r.hero, { t: 'use', act: 'portent', opts: { v: 5 } }), 'need');
  r = run(r.hero, [{ t: 'use', act: 'portent', opts: { v: 17 } }]);
  assert.equal(r.out.v, 17);
  assert.deepEqual(r.hero.state.dice, { portent: [3] });
  const h14 = at('school-of-divination', 14).hero;
  const r14 = run(h14, [{ t: 'use', act: 'portent-roll' }], [1, 2, 20]);
  assert.deepEqual(r14.hero.state.dice.portent, [1, 2, 20]);
});

test('Знатоки школ: золото вдвое меньше только своей школы; Воплощение — учебное 3 круга за 75 зм', () => {
  const ev = structuredClone(at('school-of-evocation', 5).hero);
  ev.bag.money = { gp: 100 };
  const book = derive(ev, rules).book.wizard;
  const third = ['tst-3-1', 'tst-3-2', 'tst-3-3', 'tst-3-4'].find((id) => !book.includes(id));
  const r = run(ev, [{ t: 'book.copy', spell: third }]);
  assert.deepEqual(r.hero.bag.money, { gp: 25 });
  assert.ok(r.events.some((/** @type {any} */ e) => e.t === 'book.copy' && e.gp === 75 && e.h === 3));
  assert.deepEqual(at('school-of-evocation', 1).sh.flags.copyHalf, [], 'школа — со 2 уровня');
  assert.deepEqual(at('school-of-necromancy', 2).sh.flags.copyHalf, ['necromancy']);
  assert.deepEqual(at('school-of-evocation', 2).sh.flags.copyHalf, ['evocation']);
});

test('Воплощение: Усиленное воплощение + Интеллект к урону воплощения волшебника; Некромантия — сопротивление некротике', () => {
  const s10 = at('school-of-evocation', 10).sh;
  assert.ok(s10.changes.keys('dmg.').includes('dmg.spell'));
  assert.ok(at('school-of-necromancy', 10).sh.defense.res.includes('necro'));
});

test('Преобразование: камень даёт выбранное свойство; Изменяющий форму — «Превращение» раз без ячейки', () => {
  const { sh } = at('school-of-transmutation', 10);
  // autoPick выбрал первое свойство: тёмное зрение 60 футов
  assert.equal(sh.senses.darkvision, 60);
  assert.ok(sh.book.wizard.includes('polymorph'));
  assert.ok(sh.spells.some((/** @type {any} */ s) => s.id === 'polymorph' && s.how === 'innate' && s.res === 'polymorph'));
});

test('формат: новые слова книги заклинаний ловят ошибки записи', () => {
  const b = standInBundle();
  const w = b.classes.find((/** @type {any} */ c) => c.id === 'wizard');
  w.feats[0].choose[1].how = 'pocket';
  w.feats[0].choose[0].how = 'book';
  w.feats[0].choose[0].from = { skills: ['arcana', 'history'] };
  const t = b.subclasses.find((/** @type {any} */ s) => s.id === 'school-of-necromancy');
  t.feats[2].spells[0].how = 'scroll';
  const errs = checkRules(b);
  assert.ok(errs.some((e) => /wizard-spellbook.*how/.test(e) || /choose\[1\]\.how/.test(e)), 'how — только book, prepared, innate');
  assert.ok(errs.some((e) => /how — только у выбора заклинаний/.test(e)));
  assert.ok(errs.some((e) => /spells\[0\]\.how/.test(e)), 'Grant.how — known, prepared, innate, list, book');
});

test('Военная магия: инициатива + Интеллект; Стойкая магия при концентрации; всплеск после короткого отдыха, если пуст', () => {
  const { hero, sh } = at('war-magic', 10);
  const base = at('school-of-evocation', 10).sh;
  assert.equal(sh.init, base.init + 3);
  const conc = structuredClone(hero);
  conc.state.conc = { id: 'tst-1-1' };
  const sc = derive(conc, rules);
  assert.equal(sc.ac, sh.ac + 2);
  assert.equal(sc.saves.wis.v, sh.saves.wis.v + 2);
  // всплесков максимум Интеллект 3; пустой запас на коротком отдыхе даёт один, на продолжительном — один
  assert.equal(sh.res['power-surge'].max, 3);
  const empty = structuredClone(hero);
  empty.state.res = { 'power-surge': 3 };
  const r = run(empty, [{ t: 'rest.short' }]);
  assert.equal(derive(r.hero, rules).res['power-surge'].left, 1);
  const one = structuredClone(hero);
  one.state.res = { 'power-surge': 2 };
  assert.equal(derive(run(one, [{ t: 'rest.short' }]).hero, rules).res['power-surge'].left, 1, 'не пуст — короткий отдых не добавляет');
  const r2 = run(empty, [{ t: 'rest.long' }]);
  assert.equal(derive(r2.hero, rules).res['power-surge'].left, 1);
});

test('Песнь клинка: КД + Интеллект, скорость +10, две атаки, Песнь победы к урону, Выступление', () => {
  const { hero, sh } = at('bladesinging', 14);
  assert.equal(sh.attacksPerAction, 2);
  assert.equal(sh.res.bladesong.max, 5, 'бонус мастерства на 14 уровне');
  const r = run(hero, [{ t: 'use', act: 'bladesong' }]);
  const s2 = derive(r.hero, rules);
  assert.equal(s2.ac, sh.ac + 3);
  assert.equal(s2.speed.walk, sh.speed.walk + 10);
  assert.ok(s2.changes.keys('adv.').includes('adv.skill-acrobatics'));
  assert.ok(s2.changes.keys('dmg.').includes('dmg.melee-weapon'));
  assert.ok(sh.skills.performance.prof > 0, 'Выступление');
});

test('Хронургия: инициатива + Интеллект, стазис — Интеллект раз; Орден писцов: преимущество на Магию с 14', () => {
  const { sh } = at('chronurgy-magic', 6);
  assert.equal(sh.res['momentary-stasis'].max, 3);
  assert.equal(sh.res['chronal-shift'].max, 2);
  assert.ok(at('order-of-scribes', 14).sh.changes.keys('adv.').includes('adv.skill-arcana'));
  assert.equal(at('graviturgy-magic', 10).sh.res['violent-attraction'].max, 3);
});
