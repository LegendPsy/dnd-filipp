// Повышение уровня (волна 1 списка механик): механика выборов нового уровня на настоящих правилах rules/2014.
// Герои делаются настоящим созданием (creator), уровень — leveler, шаг — ядро (level.up).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creator } from '../../engine/create/create.js';
import { leveler } from '../../engine/create/levelup.js';
import { quick } from '../../rules/2014/create/quick.js';
import { rules2014 } from '../../rules/2014/index.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';

const C = creator(rules2014(), { quick });
const L = leveler(C.rules);

/** Герой 1 уровня: советы создания, остальное — первое, что годится. @param {string} cls @param {any} [house] */
function make(cls, house = {}) {
  let d = C.start({ house });
  for (let i = 0; i < 80; i++) {
    const q = C.questions(d).find((x) => x.need && !x.done);
    if (!q) break;
    /** @type {any} */
    let v;
    const ok = q.options.filter((o) => o.ok);
    if (q.id === 'class') v = cls;
    else if (q.kind === 'scores') v = q.rec;
    else if (q.id === 'name') v = 'Проба';
    else if (q.kind === 'yesno') v = 'yes';
    else if (q.rec !== null && q.rec !== undefined) v = q.rec;
    else if (q.kind === 'plus') v = Object.fromEntries(ok.slice(0, q.n).map((o) => [o.id, 1]));
    else v = q.n > 1 ? ok.slice(0, q.n).map((o) => o.id) : ok[0]?.id;
    d = C.answer(d, q.id, v);
  }
  const { hero, problems } = C.finish(d);
  assert.deepEqual(problems, [], 'герой создан без ошибок');
  return hero;
}

/** Ответить на все обязательные вопросы первым, что годится. @param {any} hero @param {any} dr */
function fill(hero, dr) {
  for (let i = 0; i < 20; i++) {
    const q = L.questions(hero, dr).find((x) => x.need && !x.done);
    if (!q) return dr;
    const ok = q.options.filter((o) => o.ok);
    /** @type {any} */
    let v;
    if (q.kind === 'hp') v = 'avg';
    else if (q.kind === 'asi') v = { ab: { [ok[0].id]: 2 } };
    else if (q.kind === 'plus') v = Object.fromEntries(ok.slice(0, q.n).map((o) => [o.id, 1]));
    else v = q.n > 1 ? ok.slice(0, q.n).map((o) => o.id) : ok[0].id;
    dr = L.answer(hero, dr, q.id, v);
  }
  throw new Error('вопросы не кончились');
}

/** Взять уровень через ядро. @param {any} hero @param {any} dr */
function take(hero, dr) {
  const { entry, problems } = L.finish(hero, dr);
  assert.deepEqual(problems, [], 'запись уровня без ошибок');
  const r = apply(hero, { t: 'level.up', entry }, C.rules, {});
  assert.equal(r.no, undefined, r.no?.n);
  return r.hero;
}

test('волшебник 2 уровня: сначала традиция, потом два заклинания в книгу; хиты средние = 4 + Тел', () => {
  const hero = make('wizard');
  let dr = L.start(hero, 'wizard');
  let qs = L.questions(hero, dr);
  assert.deepEqual(qs.map((q) => q.kind), ['hp', 'sub'], 'до выбора традиции её выборов не видно');
  assert.ok(qs[1].options.length >= 8, 'традиции волшебника');
  dr = L.answer(hero, dr, 'sub', 'school-of-evocation');
  dr = L.answer(hero, dr, 'hp', 'avg');
  qs = L.questions(hero, dr);
  const book = qs.find((q) => q.id === 'wizard-spellbook');
  assert.ok(book, 'вопрос о книге');
  assert.equal(book.n, 2);
  assert.ok(book.options.every((o) => o.lvl === 1), 'на 2 уровне только 1 круг');
  dr = L.answer(hero, dr, 'wizard-spellbook', book.options.slice(0, 2).map((o) => o.id));
  const g = L.gains(hero, dr);
  assert.ok(g.feats.some((f) => f.id === 'school-of-evocation' || /Знаток/.test(f.n)), 'умения традиции в «что нового»');
  const before = derive(hero, C.rules).hp.max;
  const h2 = take(hero, dr);
  const s2 = derive(h2, C.rules);
  assert.equal(s2.lvl, 2);
  assert.equal(s2.hp.max, before + 4 + s2.mod.con);
  assert.equal(h2.state.hp.cur, s2.hp.max, 'текущие хиты выросли на разницу');
});

test('кость хитов бросается один раз: второй бросок ничего не меняет; правило мастера «средние» бросать не даёт', () => {
  const hero = make('fighter');
  let dr = L.start(hero, 'fighter');
  dr = L.rollHp(hero, dr, () => 6); // к10: 7
  assert.equal(dr.roll, 7);
  assert.equal(dr.hp, 7);
  dr = L.rollHp(hero, dr, () => 0);
  assert.equal(dr.roll, 7, 'переиграть нельзя');
  dr = L.answer(hero, dr, 'hp', 'avg');
  assert.equal(dr.hp, 'avg');
  dr = L.answer(hero, dr, 'hp', 'roll');
  assert.equal(dr.hp, 7, 'вернуться к выпавшему можно');

  const avgOnly = make('fighter', { rules: { hp_avg: true } });
  let d2 = L.start(avgOnly, 'fighter');
  assert.equal(d2.hp, 'avg', 'сразу среднее');
  assert.equal(L.questions(avgOnly, d2)[0].options[1].ok, false);
  d2 = L.rollHp(avgOnly, d2, () => 9);
  assert.equal(d2.roll, null);
});

test('воин 4 уровня: увеличение характеристик +2 или +1/+1, выше 20 нельзя; черта — только если мастер разрешил', () => {
  let hero = make('fighter');
  for (let i = 0; i < 2; i++) hero = take(hero, fill(hero, L.start(hero, 'fighter')));
  let dr = L.answer(hero, L.start(hero, 'fighter'), 'hp', 'avg');
  let asi = L.questions(hero, dr).find((q) => q.kind === 'asi');
  assert.ok(asi);
  assert.deepEqual(asi.feats, [], 'черт нет без правила мастера');
  dr = L.answer(hero, dr, 'asi', { ab: { str: 1, con: 1 } });
  asi = L.questions(hero, dr).find((q) => q.kind === 'asi');
  assert.equal(asi?.done, true);
  const before = derive(hero, C.rules).scores;
  const h4 = take(hero, dr);
  const after = derive(h4, C.rules).scores;
  assert.equal(after.str, before.str + 1);
  assert.equal(after.con, before.con + 1);

  // с чертами: полуторная черта спрашивает «+1 к чему»
  const r = apply(hero, { t: 'house.set', opt: 'feats', on: true }, C.rules, {});
  const hf = r.hero;
  let df = L.answer(hf, L.start(hf, 'fighter'), 'hp', 'avg');
  const q = /** @type {any} */ (L.questions(hf, df).find((x) => x.kind === 'asi'));
  assert.ok(q && q.feats.length > 20, 'черты на выбор');
  assert.ok(q.feats.some((f) => f.id === 'tough'));
  df = L.answer(hf, df, 'asi', { feat: 'tough' });
  assert.equal(L.questions(hf, df).find((x) => x.kind === 'asi')?.done, true);
  const ht = take(hf, df);
  assert.ok(derive(ht, C.rules).hp.max > derive(hf, C.rules).hp.max + 4, 'Крепкий добавил хиты');
});

test('мультикласс: без правила мастера закрыт; с правилом — по требованиям характеристик, со словами «чего не хватает»', () => {
  const hero = make('sorcerer');
  const closed = L.classes(hero);
  assert.equal(closed[0].id, 'sorcerer');
  assert.ok(closed.slice(1).every((o) => !o.ok && /мастер/.test(o.why || '')));
  const open = apply(hero, { t: 'house.set', opt: 'multi', on: true }, C.rules, {}).hero;
  const list = L.classes(open);
  const sc = derive(open, C.rules).scores;
  const wiz = list.find((o) => o.id === 'wizard');
  if (sc.int < 13) assert.match(wiz?.why || '', /Интеллект 13/);
  const war = list.find((o) => o.id === 'warlock');
  assert.equal(war?.ok, sc.cha >= 13);
  // колдун с 1 уровня выбирает покровителя
  let dr = L.answer(open, L.start(open, 'warlock'), 'hp', 'avg');
  assert.ok(L.questions(open, dr).some((q) => q.kind === 'sub'));
});

test('чародей: можно заменить одно известное заклинание; замена уходит в запись уровня и принимается ядром', () => {
  const hero = make('sorcerer');
  let dr = fill(hero, L.start(hero, 'sorcerer'));
  const sw = /** @type {any} */ (L.questions(hero, dr).find((q) => q.kind === 'swap'));
  assert.ok(sw, 'вопрос о замене');
  assert.equal(sw.need, false, 'необязательный');
  const out = sw.from[0].id;
  dr = L.answer(hero, dr, sw.id, { out });
  const sw2 = /** @type {any} */ (L.questions(hero, dr).find((q) => q.kind === 'swap'));
  dr = L.answer(hero, dr, sw.id, { out, in: sw2.options[0].id });
  const { entry } = L.finish(hero, dr);
  assert.deepEqual(entry.swap, [{ c: 'sorcerer-spells', out, in: sw2.options[0].id }]);
  const h2 = take(hero, dr);
  const known = derive(h2, C.rules).spells.map((/** @type {any} */ s) => s.id);
  assert.ok(!known.includes(out) && known.includes(sw2.options[0].id));
});

test('правило мастера house.set: включить и выключить; отмена последнего уровня возвращает хиты', () => {
  const hero = make('fighter');
  const on = apply(hero, { t: 'house.set', rule: 'hp_avg', on: true }, C.rules, {});
  assert.equal(on.hero.house.rules.hp_avg, true);
  assert.deepEqual(on.events.map((e) => e.t), ['house']);
  const off = apply(on.hero, { t: 'house.set', rule: 'hp_avg', on: false }, C.rules, {});
  assert.equal(off.hero.house?.rules?.hp_avg, undefined);
  assert.ok(apply(hero, { t: 'house.set', rule: 'nope', on: true }, C.rules, {}).no);

  const h2 = take(hero, fill(hero, L.start(hero, 'fighter')));
  const back = apply(h2, { t: 'level.down' }, C.rules, {});
  assert.equal(derive(back.hero, C.rules).hp.max, derive(hero, C.rules).hp.max);
});
