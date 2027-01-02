// Создание героя (E1): девять шагов, советы, сброс зависимых ответов, честные броски, итоговая запись.
// Правила — подставной набор: настоящий чародей + бумажные расы, предыстории, вещи, воин и друид формата.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creator } from '../../engine/create/create.js';
import { STEPS } from '../../engine/create/steps.js';
import { buyCost, scoresProblem, roll4d6 } from '../../engine/create/scores.js';
import { rollGold, parseMoney } from '../../engine/create/equip.js';
import { standInBundle } from '../rules/helpers.js';
import { paperRules } from '../format/paper/rules.js';
import { quick } from '../../rules/2014/create/quick.js';
import { derive } from '../../engine/core/derive.js';
import { createHero } from '../../engine/store/session.js';
import { memKV } from '../store/fakes.js';

function bundle() {
  const b = standInBundle();
  const p = paperRules();
  b.classes = [...b.classes, ...p.classes.filter((/** @type {any} */ c) => c.id !== 'sorcerer')];
  b.subclasses = [...b.subclasses, ...p.subclasses.filter((/** @type {any} */ s) => s.cls !== 'sorcerer')];
  b.options = [...b.options, ...p.options.filter((/** @type {any} */ o) => !b.options.some((/** @type {any} */ x) => x.id === o.id))];
  return b;
}
const C = creator(bundle(), { quick });

/** Кубик по списку: значения граней по порядку. @param {number[]} faces */
const fixed = (faces) => {
  let i = 0;
  return () => faces[i++ % faces.length] - 1;
};

/** Ответить на всё, что ещё не отвечено, советом или первым годным вариантом. @param {any} d @param {Record<string, any>} [own] */
function fill(d, own = {}) {
  for (let guard = 0; guard < 60; guard++) {
    const q = C.status(d).next;
    if (!q) return d;
    if (q.id in own) d = C.answer(d, q.id, own[q.id]);
    else if (q.id === 'name') d = C.answer(d, 'name', 'Проба');
    else if (q.rec !== null && q.rec !== undefined) d = C.answer(d, q.id, q.rec);
    else {
      const ok = q.options.filter((/** @type {any} */ o) => o.ok).map((/** @type {any} */ o) => o.id);
      d = C.answer(d, q.id, q.n === 1 ? ok[0] : ok.slice(0, q.n));
    }
  }
  throw new Error('создание не сходится');
}

/** @param {any} d @param {string} id */
const q = (d, id) => C.questions(d).find((x) => x.id === id);

test('мир и шаги героя; в начале спрашивают мир, уровень, класс, расу, способ, предысторию и имя', () => {
  assert.equal(STEPS.length, 11);
  assert.equal(C.status(C.start()).steps.find((s) => s.id === 'grow')?.skip, true, 'герою 1 уровня расти ещё некуда');
  assert.equal(STEPS[0].id, 'world');
  const d = C.start();
  const ids = C.questions(d).map((x) => x.id);
  // вопроса про вибрацию нет: вибрации в приложении нет (2026-12-12, проверка 2026-12-18)
  assert.deepEqual(ids, ['camp', 'level', 'class', 'race', 'gen', 'bg', 'name', 'portrait']);
  const st = C.status(d);
  assert.equal(st.ready, false);
  assert.equal(st.next?.id, 'camp');
  assert.equal(C.questions(d)[0].rec, 'any');
  // без миров в правилах шага «Мир» нет
  const b = bundle();
  delete b.campaigns;
  const C0 = creator(b, { quick });
  assert.equal(C0.status(C0.start()).steps[0].skip, true);
  assert.equal(C0.status(C0.start()).next?.id, 'class');
});

test('чародей по советам «Быстрого создания»: запись годится, лист посчитан по книге', () => {
  let d = C.answer(C.start(), 'class', 'sorcerer');
  d = C.answer(d, 'sub', 'draconic-bloodline');
  d = C.answer(d, 'draconic-ancestor', 'red');
  d = C.answer(d, 'race', 'tiefling');
  d = fill(d, { name: 'Искра' });
  const { hero, problems } = C.finish(d);
  assert.deepEqual(problems, []);
  // совет: Харизма главная, потом Телосложение (стандартный набор 15, 14, 13, 12, 10, 8)
  assert.deepEqual(hero.build.base, { cha: 15, con: 14, dex: 13, wis: 12, int: 10, str: 8 });
  assert.equal(hero.build.bg, 'hermit');
  assert.deepEqual([...hero.build.lv[0].picks['sorcerer-cantrips']].sort(), ['light', 'prestidigitation', 'ray-of-frost', 'shocking-grasp']);
  assert.deepEqual([...hero.build.lv[0].picks['sorcerer-spells']].sort(), ['magic-missile', 'shield']);
  const s = derive(hero, C.rules);
  // тифлинг: Харизма 15 + 2 = 17 (+3); хиты: к6 максимум 6 + Тел +2 + Драконья устойчивость 1 = 9
  assert.equal(s.hp.max, 9);
  assert.equal(hero.state.hp.cur, 9);
  // снаряжение по первому варианту каждого выбора + отшельник, 5 зм
  assert.deepEqual(hero.bag.money, { gp: 5 });
  assert.ok(hero.bag.items.some((/** @type {any} */ x) => x.id === 'light-crossbow'));
  // стартовое оружие сразу в руке: из стопки двух кинжалов один в основной руке, второй в сумке (вторая рука свободна для жестов)
  assert.ok(hero.bag.items.some((/** @type {any} */ x) => x.id === 'dagger' && x.eq === 'main' && !x.n));
  assert.ok(hero.bag.items.some((/** @type {any} */ x) => x.id === 'dagger' && x.eq === undefined && !x.n));
  assert.ok(hero.bag.items.some((/** @type {any} */ x) => x.id === 'herbalism-kit'));
  assert.equal(hero.prefs, undefined);
});

test('шаги «Источник силы» и «Магия»: у воина их нет, у чародея есть', () => {
  const f = C.status(C.answer(C.start(), 'class', 'fighter')).steps;
  assert.equal(f.find((s) => s.id === 'source')?.skip, true);
  assert.equal(f.find((s) => s.id === 'magic')?.skip, true);
  const s = C.status(C.answer(C.start(), 'class', 'sorcerer')).steps;
  assert.equal(s.find((x) => x.id === 'source')?.skip, false);
  assert.equal(s.find((x) => x.id === 'magic')?.skip, false);
});

test('воин: боевой стиль на шаге класса, доспех и щит надеты сами, лист годится', () => {
  let d = C.answer(C.start(), 'class', 'fighter');
  const style = q(d, 'fighter-style');
  assert.equal(style?.step, 'class');
  assert.equal(style?.rec, null, 'кем быть в бою, решает игрок');
  d = C.answer(d, 'fighter-style', 'defense');
  d = C.answer(d, 'race', 'half-orc');
  d = fill(d, { bg: 'soldier', 'gear:cls:1': '0' });
  const { hero, problems } = C.finish(d);
  assert.deepEqual(problems, []);
  const mail = hero.bag.items.find((/** @type {any} */ x) => x.id === 'chain-mail');
  assert.equal(mail?.eq, 'armor');
  assert.equal(hero.bag.items.find((/** @type {any} */ x) => x.id === 'shield')?.eq, 'shield');
  // кольчуга 16 + щит 2 + Оборона 1
  assert.equal(derive(hero, C.rules).ac, 19);
});

test('повтор навыка: полуорк-солдат получает Запугивание дважды и выбирает другой навык', () => {
  let d = C.answer(C.start(), 'class', 'fighter');
  d = C.answer(d, 'race', 'half-orc');
  d = C.answer(d, 'bg', 'soldier');
  const dup = q(d, 'dup-skill');
  assert.equal(dup?.n, 1);
  assert.equal(dup?.step, 'skills');
  assert.equal(dup?.options.find((/** @type {any} */ o) => o.id === 'intimidation')?.ok, false);
  // навыки класса: уже имеющиеся закрыты с причиной
  const cs = q(d, 'fighter-skills');
  const intim = cs?.options.find((/** @type {any} */ o) => o.id === 'intimidation');
  assert.equal(intim?.ok, false);
  assert.match(String(intim?.why), /Солдат|Угрожающий/);
  d = fill(d, { 'dup-skill': ['stealth'] });
  const { hero, problems } = C.finish(d);
  assert.deepEqual(problems, []);
  assert.deepEqual(hero.build.picks['dup-skill'], ['stealth']);
});

test('язык на выбор: известные языки закрыты, совет не предлагает Общий', () => {
  let d = C.answer(C.start(), 'class', 'sorcerer');
  d = C.answer(d, 'race', 'dragonborn');
  d = C.answer(d, 'bg', 'hermit');
  const l = q(d, 'hermit-lang');
  assert.equal(l?.options.find((/** @type {any} */ o) => o.id === 'common')?.ok, false);
  assert.equal(l?.options.find((/** @type {any} */ o) => o.id === 'draconic')?.ok, false);
  assert.ok(!['common', 'draconic'].includes(l?.rec));
});

test('смена класса, расы, предыстории убирает ответы, которые больше не нужны', () => {
  let d = C.answer(C.start(), 'class', 'sorcerer');
  d = C.answer(d, 'race', 'dragonborn');
  d = C.answer(d, 'dragon-ancestry', 'red');
  d = C.answer(d, 'bg', 'sage');
  d = C.answer(d, 'sage-langs', ['elvish', 'giant']);
  d = C.answer(d, 'sorcerer-skills', ['arcana', 'insight']);
  d = C.answer(d, 'gear-mode', 'kit');
  d = C.answer(d, 'gear:cls:0', '1');
  d = C.answer(d, 'gear:cls:0.1.0', 'dagger');
  // раса без выбора предка
  d = C.answer(d, 'race', 'elf');
  assert.equal(d.picks0['dragon-ancestry'], undefined);
  assert.equal(q(d, 'race-sub')?.done, false);
  // предыстория без языков
  d = C.answer(d, 'bg', 'soldier');
  assert.equal(d.picks0['sage-langs'], undefined);
  // другой вариант снаряжения убирает «любое простое оружие»
  d = C.answer(d, 'gear:cls:0', '0');
  assert.equal(d.gear.pick['gear:cls:0.1.0'], undefined);
  // другой класс: навыки и снаряжение класса заново
  d = C.answer(d, 'class', 'fighter');
  assert.deepEqual(d.picks1, {});
  assert.deepEqual(d.gear.pick, {});
});

test('заклинания: в списке только заклинания чародея, чужие не показываются', () => {
  const d = C.answer(C.start(), 'class', 'sorcerer');
  const sp = q(d, 'sorcerer-spells');
  assert.ok(sp && sp.options.length > 10);
  const all = C.rules.spells;
  for (const o of sp?.options || []) assert.ok(all.get(o.id).lists.includes('sorcerer'), o.id);
  assert.ok(!sp?.options.some((/** @type {any} */ o) => o.id === 'bless'));
  const can = q(d, 'sorcerer-cantrips');
  assert.ok(can?.options.every((/** @type {any} */ o) => all.get(o.id).lvl === 0));
});

test('книги: выключенная книга закрывает класс и происхождения', () => {
  const d = C.answer(C.start({ books: ['xge'] }), 'class', 'sorcerer');
  assert.equal(q(d, 'class')?.options.find((/** @type {any} */ o) => o.id === 'sorcerer')?.ok, false);
  const subs = q(d, 'sub')?.options || [];
  assert.equal(subs.find((/** @type {any} */ o) => o.id === 'draconic-bloodline')?.ok, false);
  assert.ok(subs.some((/** @type {any} */ o) => o.ok), 'происхождения из «Руководства Занатара» открыты');
});

test('характеристики: стандартный набор, покупка и подсказка «что сделать»', () => {
  assert.equal(buyCost({ str: 15, dex: 14, con: 13, int: 12, wis: 10, cha: 8 }), 27);
  assert.equal(buyCost({ str: 16, dex: 8, con: 8, int: 8, wis: 8, cha: 8 }), null);
  assert.match(scoresProblem('buy', { str: 15, dex: 15, con: 15, int: 15, wis: 8, cha: 8 }), /убавьте где-нибудь 9/);
  assert.match(scoresProblem('array', { str: 15, dex: 15, con: 13, int: 12, wis: 10, cha: 8 }), /15, 14, 13, 12, 10, 8/);
  let d = C.answer(C.start(), 'class', 'sorcerer');
  d = C.answer(d, 'gen', 'buy');
  assert.deepEqual(q(d, 'scores')?.rec, { cha: 15, con: 14, dex: 13, wis: 12, int: 10, str: 8 });
  d = C.answer(d, 'scores', { str: 15, dex: 15, con: 15, int: 15, wis: 8, cha: 8 });
  assert.equal(q(d, 'scores')?.done, false);
  assert.match(String(q(d, 'scores')?.todo), /убавьте/);
  // смена способа на набор сбрасывает неподходящие числа
  d = C.answer(d, 'gen', 'array');
  assert.equal(d.base, null);
});

test('бросок 4к6: младший откладывается, бросок один, раздать можно только выпавшее', () => {
  const r = roll4d6(fixed([3, 6, 1, 5]));
  assert.deepEqual(r, { dice: [3, 6, 1, 5], drop: 2, total: 14 });
  let d = C.answer(C.start(), 'class', 'sorcerer');
  d = C.answer(d, 'gen', 'roll');
  assert.equal(q(d, 'scores')?.done, false);
  const faces = [6, 6, 6, 1, 5, 5, 4, 2, 4, 4, 4, 4, 3, 3, 3, 3, 2, 2, 2, 2, 1, 1, 1, 1];
  d = C.roll(d, 'scores', fixed(faces));
  assert.deepEqual(d.rolls?.map((x) => x.total), [18, 14, 12, 9, 6, 3]);
  const again = C.roll(d, 'scores', fixed([1, 1, 1, 1]));
  assert.deepEqual(again.rolls, d.rolls, 'переиграть бросок нельзя');
  assert.deepEqual(q(d, 'scores')?.rec, { cha: 18, con: 14, dex: 12, wis: 9, int: 6, str: 3 });
  d = C.answer(d, 'scores', { str: 18, dex: 14, con: 12, int: 9, wis: 6, cha: 3 });
  assert.equal(q(d, 'scores')?.done, true);
  d = C.answer(d, 'scores', { str: 18, dex: 18, con: 12, int: 9, wis: 6, cha: 3 });
  assert.equal(q(d, 'scores')?.done, false);
  d = fill(d);
  assert.deepEqual(C.finish(d).problems, []);
  assert.equal(C.finish(d).hero.build.gen, 'roll');
});

test('золото вместо набора: бросок честный и один, вещей класса и предыстории нет', () => {
  assert.deepEqual(rollGold('3d4 * 10', fixed([4, 2, 3])), { dice: [4, 2, 3], gp: 90 });
  assert.deepEqual(parseMoney('15 gp'), { gp: 15 });
  let d = C.answer(C.start(), 'class', 'sorcerer');
  d = C.answer(d, 'gear-mode', 'gold');
  assert.equal(q(d, 'gold')?.done, false);
  d = C.roll(d, 'gold', fixed([1, 1, 2]));
  assert.equal(d.gear.gold?.gp, 40);
  assert.equal(C.roll(d, 'gold', fixed([4, 4, 4])).gear.gold?.gp, 40, 'переиграть нельзя');
  d = fill(d, { sub: 'wild-magic', race: 'half-orc', bg: 'charlatan' });
  const { hero, problems } = C.finish(d);
  assert.deepEqual(problems, []);
  assert.deepEqual(hero.bag, { items: [], money: { gp: 40 } });
});

test('инструменты шарлатана: вещь своими словами', () => {
  let d = C.answer(C.start(), 'class', 'sorcerer');
  d = C.answer(d, 'bg', 'charlatan');
  d = C.answer(d, 'gear-mode', 'kit');
  const t = q(d, 'gear:bg:2');
  assert.equal(t?.kind, 'gear-any');
  assert.ok(t?.options.some((/** @type {any} */ o) => o.n === 'Колода краплёных карт'));
  d = fill(d, { 'gear:bg:2': 'name:Колода краплёных карт', sub: 'wild-magic', race: 'elf', 'race-sub': 'wood' });
  const { hero, problems } = C.finish(d);
  assert.deepEqual(problems, []);
  assert.ok(hero.bag.items.some((/** @type {any} */ x) => x.name === 'Колода краплёных карт'));
  assert.deepEqual(hero.bag.money, { gp: 15 });
});

test('незаконченный черновик не превращается в героя: список «что сделать»', () => {
  const d = C.answer(C.start(), 'class', 'sorcerer');
  const r = C.finish(d);
  assert.equal(r.hero, null);
  assert.ok(r.problems.length > 3);
  assert.ok(r.problems.every((p) => /Выберите|выберите|Бросьте|Напишите/.test(p)), r.problems.join('\n'));
});

test('готовый герой сохраняется в телефон как новый, режим «Играю»', () => {
  let d = C.answer(C.start(), 'class', 'sorcerer');
  d = fill(d, { sub: 'wild-magic', race: 'tiefling' });
  const { hero } = C.finish(d);
  const s = createHero(hero, { kv: memKV(), tab: memKV(), cloud: null });
  assert.ok(s);
  assert.match(s.id, /^[0-9a-f]{32}$/);
  assert.equal(s.journal.hero.who.name, 'Проба');
  assert.equal(s.mode, 'play');
  s.close();
});

test('ответ на вопрос, которого нет, — ошибка, а не тихая порча черновика', () => {
  assert.throws(() => C.answer(C.start(), 'sorcerer-spells', ['shield']), /вопроса/);
});
