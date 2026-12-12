// Приёмка этапа И «Все предметы» (И11): проверка по ВСЕЙ базе вещей, а не по образцам.
// Каждая вещь из правил проходит путь игрока: нашли неизученной → изучили → надели/взяли в руки → настроились (если нужно)
// → лист пересчитался без ошибок → каждое действие вещи (заряд, расходник, свойство) нажимается: выходит или вежливый отказ
// → мастер объявил проклятие (у волшебных) → сняли → назвали цену → продали, деньги в кошельке.
// Плюс сквозной сценарий на одной вещи с числами, зарядами и проклятием. Тестовый герой — чародей 5 уровня (stand/sheet/fixture.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { sellPrice, baseFits } from '../../engine/core/things.js';
import { placesOf } from '../../engine/ui/tabs/gear.js';
import { findIndex, findItems } from '../../engine/ui/tabs/bag.js';
import { itemText } from '../../texts/ru/items/index.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';

const real = rules2014();
/** @param {any[]} have @param {any[]} add */
const join = (have, add) => [...have, ...add.filter((x) => !have.some((h) => h.id === x.id))];
const rules = makeRules({ ...real, races: join(FIXTURE.races, real.races || []), backgrounds: join(real.backgrounds || [], FIXTURE.backgrounds), items: join(real.items || [], FIXTURE.items) });
const hero = () => { const h = structuredClone(FIXTURE.hero); h.bag.money = {}; h.bag.items = []; return h; };
/** Кубики всегда 3: результат не случайный. */
const src = () => 2;
/** @param {any} h @param {any} cmd */
const tryCmd = (h, cmd) => apply(h, cmd, rules, { src });
/** @param {any} h @param {any} cmd @param {string} why */
const must = (h, cmd, why) => {
  const r = tryCmd(h, cmd);
  assert.equal(r.no, undefined, `${why}: ${JSON.stringify(cmd)} → ${JSON.stringify(r.no)}`);
  const bad = checkHero(r.hero, rules);
  assert.deepEqual(bad, [], `${why}: герой испорчен после ${cmd.t}`);
  return r;
};
/** Транспорт — не вещь сумки (И1: без транспорта), у него нет текста и места. */
const SKIP = new Set(['vehicles-land', 'vehicles-water', 'vehicles-space', 'vehicles-air']);

/** Основа волшебной вещи поверх обычной: первая подходящая. @param {any} rec */
function baseFor(rec) {
  if (!rec.base) return undefined;
  const all = /** @type {any[]} */ ([...rules.items.values()]);
  const of = rec.base.of?.length ? rec.base.of : all.filter((b) => !b.magic && b.cat === rec.base.cat).map((b) => b.id);
  const id = of.find((/** @type {string} */ x) => baseFits(rules, rec, x));
  assert.ok(id, `${rec.id}: нет подходящей основы`);
  return id;
}

/** Слово для отчёта: что с вещью можно сделать в приложении. @type {Record<string, number>} */
const TALLY = {};
const tally = (/** @type {string} */ k) => { TALLY[k] = (TALLY[k] || 0) + 1; };

test('каждая вещь базы: текст, находка, изучение, надеть, настроиться, действия, проклятие, цена, продажа', () => {
  const items = /** @type {any[]} */ ([...rules.items.values()]).filter((r) => !SKIP.has(r.id) && !FIXTURE.items.some((/** @type {any} */ f) => f.id === r.id && !real.items.some((/** @type {any} */ x) => x.id === r.id)));
  assert.ok(items.length > 2000, `вещей ${items.length}`);
  /** @type {string[]} */
  const fails = [];
  for (const rec of items) {
    try {
      // 1. свой текст есть
      const t = itemText(rec.id);
      assert.ok(t && t.s, 'нет своего текста');
      if (rec.curse) assert.ok(t.c, 'у проклятой вещи нет текста проклятия');

      // 2. нашли неизученной, изучили «Опознанием» от другого (бесплатно)
      const base = baseFor(rec);
      let h = must(hero(), { t: 'item.add', id: rec.id, hid: true, ...(base ? { base } : {}) }, 'находка').hero;
      const uid = h.bag.items.at(-1).uid;
      assert.equal(h.bag.items.at(-1).hid, true);
      h = must(h, { t: 'item.study', uid, how: 'spell', as: rec.id }, 'изучение').hero;
      const it = () => h.bag.items.find((/** @type {any} */ x) => x.uid === uid);
      assert.equal(it().hid, undefined, 'после изучения вещь известна');

      // 3. надеть или взять в руки, если у вещи есть место
      const ctx = { rules, hero: h };
      const places = placesOf(ctx, it());
      if (places.length) {
        h = must(h, { t: 'item.wear', uid, slot: places[0] }, 'надеть').hero;
        tally('надевается');
      }

      // 4. настройка: кто может — настраивается; кому нельзя (не тот класс) — вежливый отказ «who»
      if (rec.magic?.attune) {
        const r = tryCmd(h, { t: 'item.attune', uid, on: true });
        if (r.no) assert.equal(r.no.code, 'who', `настройка: ${JSON.stringify(r.no)}`);
        else { h = r.hero; tally('настройка'); }
      }

      // 5. лист пересчитался, действия вещи нажимаются: выходит или отказ со словами «что сделать»
      const sh = derive(h, rules);
      const acts = (sh.acts || []).filter((/** @type {any} */ a) => a.item === uid && !a.when);
      for (const a of acts) {
        const r = tryCmd(h, { t: 'use', act: a.id });
        if (r.no) assert.ok(typeof r.no.n === 'string' && r.no.n.length > 3, `действие ${a.id}: отказ без слов`);
        else { assert.deepEqual(checkHero(r.hero, rules), [], `действие ${a.id}`); h = r.hero; tally('действие сработало'); }
      }
      if (acts.length) tally('с действиями');

      // 6. проклятие: мастер объявил (у любой волшебной вещи), сняли «Снятием проклятия» или словом мастера
      if (rec.magic && it()) {
        // настоящее проклятие уже могло сработать само (при настройке или как надели)
        if (it().cu) { assert.ok(rec.curse, 'проклятие сработало у вещи без проклятия'); tally('проклятие сработало само'); }
        else h = must(h, { t: 'item.curse', uid }, 'проклятие').hero;
        assert.ok(it().cu, 'проклятие сработало');
        const end = rec.curse && rec.curse !== true ? rec.curse.end ?? 'spell' : 'spell';
        h = must(h, { t: 'item.uncurse', uid, how: end === 'wish' ? 'wish' : end === 'dm' ? 'dm' : 'spell' }, 'снять проклятие').hero;
        assert.equal(it().cu, undefined, 'проклятие снято');
      }

      // 7. продажа: где цену называет мастер — называем; деньги в кошельке
      if (it()) {
        if (sellPrice(rules, it()).why === 'ask') h = must(h, { t: 'item.price', uid, gp: 10 }, 'цена').hero;
        const r = must(h, { t: 'item.sell', uid }, 'продажа');
        const cp = r.events.find((/** @type {any} */ e) => e.t === 'item.sell')?.cp;
        assert.ok(cp >= 0, 'продажа даёт деньги');
        assert.equal(r.hero.bag.items.some((/** @type {any} */ x) => x.uid === uid), false, 'проданная вещь ушла из сумки');
        tally('продана');
      } else tally('израсходована действием');
    } catch (e) {
      fails.push(`${rec.id}: ${/** @type {Error} */ (e).message.split('\n')[0]}`);
    }
  }
  console.log(`вещей ${items.length}:`, TALLY);
  assert.deepEqual(fails, [], `не прошли ${fails.length}:\n${fails.slice(0, 40).join('\n')}`);
});

test('сквозной сценарий: посох ударов — находка, изучение, в руки, настройка, числа, заряды, рассвет, продажа', () => {
  let h = must(hero(), { t: 'item.add', name: 'Тяжёлый посох с рунами', hid: true }, 'находка').hero;
  const uid = h.bag.items.at(-1).uid;
  h = must(h, { t: 'item.study', uid, how: 'spell', as: 'staff-of-striking' }, 'изучение').hero;
  h = must(h, { t: 'item.wear', uid, slot: 'both' }, 'в руки').hero;
  h = must(h, { t: 'item.attune', uid, on: true }, 'настройка').hero;
  // посох ударов (DMG): +3 к атаке и урону, бьёт как боевой посох (1к6, двумя руками 1к8), 10 зарядов, на рассвете 1к6 + 4
  let sh = derive(h, rules);
  const fist = sh.attacks.find((/** @type {any} */ a) => a.with === 'unarmed');
  const staff = sh.attacks.find((/** @type {any} */ a) => a.uid === uid);
  assert.equal(staff.hit, fist.hit + 3, 'атака: как без оружия (оба с владением) и +3 посоха');
  assert.equal(staff.dmg, `1d8 + ${sh.mod.str + 3}`, 'урон двумя руками 1к8 + Сила + 3');
  assert.deepEqual([sh.charges[uid].max, sh.charges[uid].left, sh.charges[uid].back], [10, 10, '1d6 + 4']);
  // удар с зарядами: потратили 3
  h = must(h, { t: 'item.charges', uid, n: 3 }, 'заряды').hero;
  assert.equal(derive(h, rules).charges[uid].left, 7);
  // рассвет (продолжительный отдых): кубики по 3 → вернулось 3 + 4 = 7, но не больше потраченного
  h = must(h, { t: 'rest.long' }, 'отдых').hero;
  assert.equal(derive(h, rules).charges[uid].left, 10);
  // снять настройку, убрать, продать по цене мастера
  h = must(h, { t: 'item.attune', uid, on: false }, 'снять настройку').hero;
  h = must(h, { t: 'item.price', uid, gp: 2000 }, 'цена').hero;
  const r = must(h, { t: 'item.sell', uid }, 'продажа');
  assert.equal(r.events.find((/** @type {any} */ e) => e.t === 'item.sell')?.cp, 200000);
  assert.equal(r.hero.bag.money.gp, 2000);
});

test('поиск по всей базе: каждая вещь находится по полному русскому и английскому имени на первой странице; без названия видны все, кроме вещей книги мастера', () => {
  const idx = findIndex(rules.items);
  const items = /** @type {any[]} */ ([...rules.items.values()]).filter((r) => !SKIP.has(r.id));
  /** @type {string[]} */
  const lost = [];
  for (const r of items) {
    const ru = findItems(idx, { q: r.n }).slice(0, 40).map((x) => x.r.id);
    if (!ru.includes(r.id)) lost.push(`${r.id}: не находится по «${r.n}»`);
    if (r.en) {
      const en = findItems(idx, { q: r.en }).slice(0, 40).map((x) => x.r.id);
      if (!en.includes(r.id)) lost.push(`${r.id}: не находится по «${r.en}»`);
    }
  }
  assert.deepEqual(lost, [], lost.slice(0, 20).join('\n'));
  const all = new Set(findItems(idx, {}).map((x) => x.r.id));
  const hidden = items.filter((r) => !all.has(r.id));
  assert.ok(hidden.length > 100, 'вещи книги мастера спрятаны');
  assert.deepEqual(hidden.filter((r) => r.book !== 'adv-g').map((r) => r.id), [], 'спрятаны только вещи книги мастера');
  // у каждой видимой вещи есть свой раздел, кроме «Всё»
  const cats = ['weapon', 'armor', 'magic', 'wonder', 'treasure', 'gear', 'tool', 'pack'];
  const inCat = new Set(cats.flatMap((cat) => findItems(idx, { cat }).map((x) => x.r.id)));
  assert.deepEqual([...all].filter((id) => !inCat.has(id)), [], 'вещь без раздела');
});
