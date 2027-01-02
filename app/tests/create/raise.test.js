// Герой начинает не с 1 уровня (engine/create/raise.js): уровни берутся внутри создания, до выбранного.
//  — герой, поднятый в создании, тот же, что созданный и доросший на листе; у всех 13 классов;
//  — вернулись и поменяли ответ: сошедшиеся уровни взяты сами, остальные ждут отложенными, ничего не пропало;
//  — готовый герой без черновых пометок, заклинания на первый день можно выбрать под новый уровень.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creator } from '../../engine/create/create.js';
import { leveler } from '../../engine/create/levelup.js';
import { raised, pack, done, needsPrep } from '../../engine/create/raise.js';
import { apply } from '../../engine/core/apply.js';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { quick } from '../../rules/2014/create/quick.js';
import { rules2014 } from '../../rules/2014/index.js';
import { newHero, nextLevel } from '../helpers/new-hero.js';

const bundle = rules2014();
const R = makeRules(bundle);
const L = leveler(R);
const C = creator(bundle, { quick });
const CLASSES = [...R.classes.keys()];

/** Взять уровни до n ответами по одному, как в окне. @param {any} base @param {number} n */
function climb(base, n) {
  let hero = base;
  const cls = base.build.lv[0].cls;
  const sub = base.build.lv[0].sub || [...R.subclasses.values()].find((s) => s.cls === cls)?.id || '';
  while (hero.build.lv.length < n) {
    const { entry, no } = nextLevel(L, hero, { id: sub, cls });
    assert.ok(entry, `${cls} ${hero.build.lv.length + 1}: ${no}`);
    const r = apply(hero, { t: 'level.up', entry }, R);
    assert.equal(r.no, undefined, `${cls} ${hero.build.lv.length + 1}: ${r.no?.n}`);
    hero = r.hero;
  }
  return hero;
}

test('вопрос стоит сразу за миром, ответ уже есть: 1 уровень', () => {
  const d = C.start();
  const qs = C.questions(d);
  const i = qs.findIndex((q) => q.id === 'level');
  assert.equal(qs[i - 1]?.id, 'camp');
  assert.equal(qs[i].step, 'world');
  assert.equal(qs[i].value, 1);
  assert.equal(qs[i].done, true);
  assert.equal(qs[i].options.length, 20);
  assert.equal(C.questions(C.answer(d, 'level', '7')).find((q) => q.id === 'level')?.value, 7);
  for (const bad of ['0', 21, 'семь', null]) assert.throws(() => C.answer(d, 'level', bad));
});

test('у всех классов: остановились на полпути и продолжили — тот же герой', () => {
  for (const cls of CLASSES) {
    const base = newHero(cls);
    const five = climb(base, 5);
    const was = JSON.parse(JSON.stringify(pack(base, five)));
    assert.deepEqual(raised(base, was, R, 7).build, five.build, cls);
    const h = done(climb(raised(base, was, R, 7), 7), R);
    assert.equal(h.build.lv.length, 7, cls);
    assert.equal(h.prefs?.back, undefined, cls);
    assert.deepEqual(checkHero({ ...h, id: 'a'.repeat(32) }, R), [], cls);
  }
});

test('последний уровень всегда берут нажатием: взятый раньше ждёт со своими выборами', () => {
  const base = newHero('sorcerer');
  const five = climb(base, 5);
  const h = raised(base, pack(base, five), R, 3);
  assert.equal(h.build.lv.length, 2);
  assert.deepEqual(h.prefs.back.map((/** @type {any} */ x) => x.lvl), [3, 4, 5]);
  assert.deepEqual(h.prefs.back[0].entry, five.build.lv[2]);
  // передумали и снова подняли предел: всё на месте
  assert.deepEqual(raised(base, pack(base, h), R, 7).build.lv.length, 2);
  assert.equal(done(h, R).prefs?.back, undefined);
});

test('поменяли ответ в создании: сошедшиеся уровни взяты, с первого несхожего выборы ждут', () => {
  const base = newHero('sorcerer');
  const five = climb(base, 5);
  // имя ничего не меняет
  const named = { ...base, who: { ...base.who, name: 'Другое имя' } };
  assert.deepEqual(raised(named, pack(base, five), R, 7).build.lv, five.build.lv);
  assert.equal(raised(named, pack(base, five), R, 7).who.name, 'Другое имя');
  // заклинание, взятое на 3 уровне, теперь выбрано сразу: третий уровень не сходится
  const id = Object.keys(base.build.lv[0].picks).find((k) => (five.build.lv[2].picks[k] || []).length && R.spells.has(five.build.lv[2].picks[k][0]));
  const pickOf = (/** @type {any} */ e) => Object.entries(e.picks || {}).flatMap(([k, v]) => (/** @type {any[]} */ ([v]).flat().filter((x) => R.spells.get(x)?.lvl === 1).map((x) => [k, x])));
  const lvl = five.build.lv.findIndex((/** @type {any} */ e, /** @type {number} */ i) => i > 0 && pickOf(e).length);
  assert.ok(id || lvl > 0, 'у чародея на новом уровне есть новое заклинание 1 круга');
  const [, spell] = pickOf(five.build.lv[lvl])[0];
  const [slot, old] = pickOf(base.build.lv[0])[0];
  const other = structuredClone(base);
  other.build.lv[0].picks[slot] = other.build.lv[0].picks[slot].map((/** @type {string} */ x) => (x === old ? spell : x));
  const h = raised(other, pack(base, five), R, 7);
  assert.equal(h.build.lv.length, lvl, 'взято всё до несхожего уровня');
  assert.deepEqual(h.prefs.back.map((/** @type {any} */ x) => x.lvl), Array.from({ length: 5 - lvl }, (_, i) => lvl + 1 + i));
});

test('другой класс: уровни прежнего класса не подсовываются', () => {
  const base = newHero('fighter');
  const h = raised(base, pack(newHero('wizard'), climb(newHero('wizard'), 4)), R, 7);
  assert.deepEqual(h, base);
});

test('кость хитов начатого уровня не перебросить сменой ответа', () => {
  const base = newHero('fighter');
  const r = apply(base, { t: 'level.roll', cls: 'fighter' }, R);
  const roll = r.hero.prefs.grow;
  const named = { ...base, who: { ...base.who, name: 'Другое имя' } };
  assert.deepEqual(raised(named, pack(base, r.hero), R, 3).prefs.grow, roll);
  assert.ok(apply(raised(named, pack(base, r.hero), R, 3), { t: 'level.roll', cls: 'fighter' }, R).no);
});

test('портрет в черновик второй раз не пишется, но у героя он есть', () => {
  const plain = newHero('bard');
  const base = { ...plain, who: { ...plain.who, portrait: 'data:image/png;base64,AAAA' } };
  const was = pack(base, climb(base, 3));
  assert.ok(!JSON.stringify(was).includes('base64'));
  assert.equal(raised(base, was, R, 5).who.portrait, base.who.portrait);
});

test('готовящий заклинания выбирает их под новый уровень', () => {
  const pri = done(climb(newHero('cleric'), 5), R);
  assert.equal(pri.state.prepOpen, true);
  assert.equal(needsPrep(pri, R), true);
  const war = done(climb(newHero('fighter'), 5), R);
  assert.equal(war.state.prepOpen, undefined);
  assert.equal(needsPrep(war, R), false);
});

test('правило мастера, включённое уже на уровне, переживает смену ответа в создании: второй класс не пропадает', () => {
  const base = newHero('sorcerer');
  const open = apply({ ...base, build: { ...base.build, gen: 'manual', base: { str: 15, dex: 15, con: 15, int: 15, wis: 15, cha: 15 } } }, { t: 'house.set', opt: 'multi', on: true }, R).hero;
  const start = { ...open };
  delete start.house;
  const { entry, no } = nextLevel(L, open, { id: 'school-of-evocation', cls: 'wizard' });
  assert.ok(entry, no);
  const two = climb(open, 2);
  const mix = apply(two, { t: 'level.up', entry }, R).hero;
  assert.deepEqual(mix?.build.lv.map((/** @type {any} */ e) => e.cls), ['sorcerer', 'sorcerer', 'wizard']);
  // герой рос из записи создания, где правила ещё не было
  const was = JSON.parse(JSON.stringify(pack(start, mix)));
  const named = { ...start, who: { ...start.who, name: 'Другое имя' } };
  const h = raised(named, was, R, 5);
  assert.deepEqual(h.build.lv.map((/** @type {any} */ e) => e.cls), ['sorcerer', 'sorcerer', 'wizard']);
  assert.equal(h.house.opt.multi, true);
  assert.equal(h.who.name, 'Другое имя');
  // а что сменили в самом создании, то и верно: там правило выключили — на уровнях его нет, второй класс ждёт отложенным
  const on = { ...start, house: { opt: { multi: true } } };
  const off = raised(named, JSON.parse(JSON.stringify(pack(on, mix))), R, 5);
  assert.equal(off.house, undefined);
  assert.deepEqual(off.build.lv.map((/** @type {any} */ e) => e.cls), ['sorcerer', 'sorcerer']);
  assert.equal(off.prefs.back[0].entry.cls, 'wizard');
  // сменили сам класс: уровни уже не те, а разрешение мастера осталось
  assert.equal(raised(newHero('bard'), was, R, 5).house.opt.multi, true);
});

test('класс, который мастер разрешил и без 13, переживает смену ответа в создании', () => {
  const plain = newHero('sorcerer');
  const start = { ...plain, build: { ...plain.build, gen: 'manual', base: { str: 15, dex: 15, con: 15, int: 8, wis: 15, cha: 15 } } };
  const multi = apply(start, { t: 'house.set', opt: 'multi', on: true }, R).hero;
  const two = climb(multi, 2), yes = apply(two, { t: 'gm.set', k: 'cls', id: 'wizard', v: 1 }, R).hero;
  const { entry, no } = nextLevel(L, yes, { id: 'school-of-evocation', cls: 'wizard' });
  assert.ok(entry, no);
  const mix = apply(yes, { t: 'level.up', entry }, R).hero;
  const was = JSON.parse(JSON.stringify(pack(start, mix)));
  // ответ тот же — герой как был; сменили имя — уровни собраны заново, и слово мастера в силе с самого начала
  assert.deepEqual(raised(start, was, R, 5).build, mix.build);
  const h = raised({ ...start, who: { ...start.who, name: 'Другое имя' } }, was, R, 5);
  assert.deepEqual(h.build.lv.map((/** @type {any} */ e) => e.cls), ['sorcerer', 'sorcerer', 'wizard']);
  assert.deepEqual(h.build.gm, [{ k: 'cls', id: 'wizard', v: 1, at: 1 }]);
  assert.deepEqual(was.hero.build.gm, [{ k: 'cls', id: 'wizard', v: 1, at: 2 }], 'прежний черновик не тронут');
  assert.deepEqual(checkHero(h, R), []);
  // сменили сам класс: разрешение остаётся и тут
  assert.deepEqual(raised(newHero('bard'), was, R, 5).build.gm, h.build.gm);
});
