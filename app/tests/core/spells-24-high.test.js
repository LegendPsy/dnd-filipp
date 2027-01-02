// ЗАКЛИНАНИЯ 2024 ГОДА, КРУГИ 6–9, В ИГРЕ. Числа посчитаны руками по английской «Книге игрока» 2024 года (страница — в
// записи в rules/2024/spells). Герой: заклинательная характеристика 16 (+3), остальные 14 (+2).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { caster, play, no, cast, hit, dmg, on, row, FIGHT, NEXT, R14 } from '../helpers/kit-24.js';

const hurt = (/** @type {number} */ n, /** @type {string} */ type, /** @type {any} */ more = {}) => ({ t: 'hp.damage', n, type, ...more });
const use = (/** @type {string} */ act, /** @type {any} */ opts = undefined, /** @type {any} */ more = {}) => ({ t: 'use', act, ...(opts ? { opts } : {}), ...more });

// ——— облики: хиты свои, хиты облика приходят временными ———

test('Изменение формы: хиты свои, сверху временные; кончились они — облик держится; новый облик их не добавляет', () => {
  const h = caster('wizard', 18, ['shapechange', 'fire-bolt']);
  const max = h.state.hp.cur;
  const a = play(h, [...FIGHT, cast('shapechange', { comp: 'gm', creature: 'giant-eagle' })]); // гигантский орёл, 26 хитов
  assert.equal(a.hero.state.form.hp, undefined);
  assert.deepEqual([a.hero.state.hp.cur, a.hero.state.hp.temp], [max, 26]);
  assert.deepEqual(a.sheet.form.hp, { max, cur: max, temp: 26, own: true });
  assert.equal(a.sheet.ac, 13); // класс доспеха орла
  // заклинания остались, речь тоже, умений класса нет
  assert.ok(a.sheet.spells.some((/** @type {any} */ s) => s.id === 'fire-bolt'));
  assert.deepEqual([a.sheet.body.cast, a.sheet.body.voice, a.sheet.body.self], ['yes', true, false]);
  // урон: сначала временные, потом свои; облик на месте
  const b = play(a.hero, [hurt(29, 'fire')], [20]);
  assert.deepEqual([b.hero.state.hp.cur, b.hero.state.hp.temp, b.hero.state.form.id], [max - 3, 0, 'giant-eagle']);
  // лечат свои хиты
  assert.equal(play(b.hero, [{ t: 'hp.heal', n: 2 }]).hero.state.hp.cur, max - 1);
  // другой облик действием: временных хитов больше не даёт
  const c = play(b.hero, [...NEXT, use('shapechange-again', { creature: 'giant-ape' })]);
  assert.deepEqual([c.hero.state.form.id, c.hero.state.hp.cur, c.hero.state.hp.temp], ['giant-ape', max - 3, 0]);
  // 0 своих хитов: герой без сознания, концентрация потеряна, облик ушёл
  const d = play(c.hero, [hurt(max - 3, 'fire')]);
  assert.deepEqual([d.hero.state.hp.cur, d.hero.state.form ?? null], [0, null]);
  // снять облик: остаток временных хитов пропадает
  const e = play(a.hero, [{ t: 'form.leave' }]);
  assert.deepEqual([e.hero.state.hp.cur, e.hero.state.hp.temp, e.hero.state.form], [max, 0, null]);
  // временные хиты от другого, которые больше: остаются и после облика
  assert.equal(play(a.hero, [{ t: 'hp.temp', n: 30 }, { t: 'form.leave' }]).hero.state.hp.temp, 30);
});

test('Животные облики: без концентрации, говорить можно, колдовать нельзя, снять бонусным действием', () => {
  const h = caster('druid', 15, ['animal-shapes', 'produce-flame']);
  const max = h.state.hp.cur;
  const a = play(h, [...FIGHT, cast('animal-shapes', { self: true, creature: 'giant-eagle' })]); // 26 хитов
  assert.equal(a.hero.state.conc ?? null, null);
  assert.deepEqual([a.hero.state.hp.cur, a.hero.state.hp.temp], [max, 26]);
  assert.equal(a.sheet.body.voice, true);
  assert.equal(no(a.hero, cast('produce-flame')).code, 'form');
  const b = play(a.hero, [{ t: 'form.leave' }]);
  assert.equal(b.hero.state.turn.used.bonus, 1);
  assert.deepEqual([b.hero.state.form, b.hero.state.hp.temp], [null, 0]);
  assert.ok(on(b.hero, 'animal-shapes'), 'заклинание идёт: остальные ещё звери');
  // через сутки кончается само
  assert.equal(play(a.hero, [{ t: 'fight.end' }, { t: 'time.pass', min: 24 * 60 }]).hero.state.form ?? null, null);
});

test('Истинный полиморф: тело и ум чужие, хиты свои; другому герою облик приходит так же', () => {
  const h = caster('wizard', 17, ['true-polymorph']);
  const max = h.state.hp.cur;
  const a = play(h, [cast('true-polymorph', { self: true, creature: 'giant-ape' })]);
  assert.deepEqual([a.hero.state.hp.cur, a.hero.state.hp.temp, a.sheet.body.cast], [max, 157, 'no']);
  const b = play(h, [{ t: 'eff.add', spell: 'true-polymorph', creature: 'giant-ape', by: 'Маг' }]);
  assert.deepEqual([b.hero.state.hp.cur, b.hero.state.hp.temp, b.hero.state.form.by], [max, 157, 'Маг']);
  // упал от урона в чужом облике: без сознания, облик остался
  const c = play(b.hero, [hurt(157 + max, 'fire')]);
  assert.deepEqual([c.hero.state.hp.cur, c.hero.state.form.id], [0, 'giant-ape']);
  assert.ok(c.sheet.cond.includes('unconscious'));
  // за столом 2014 облик прежний: свои хиты существа
  const old = play({ ...h, edition: '2014' }, [cast('true-polymorph', { self: true, creature: 'giant-ape' })]);
  assert.equal(old.hero.state.form.hp.cur, 157);
});
