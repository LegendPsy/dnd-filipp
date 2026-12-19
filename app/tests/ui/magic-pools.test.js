// Пустых карточек запаса в правой шторке нет (Алексей 2026-12-19, «Внушение» и «Послание» у изобретателя:
// «это не поле, не кнопка, что это?… найди всё такое же… и много их таких»). Карточка запаса в «Умениях» —
// это счётчик (камешки) и кнопки, которые его тратят. Без кнопок карточка ничего не делает.
// Обход без браузера: герои всех классов и подклассов на 3, 6, 11 и 20 уровнях и герой со ВСЕМИ волшебными вещами,
// у которых есть «раз в день», — сначала вещи просто в сумке, потом надеты и настроены. У каждой карточки запаса есть
// кнопка, а если кнопки нет — у шапки есть описание (что это и как им пользоваться), его открывает нажатие.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { derive } from '../../engine/core/derive.js';
import { walk } from '../rules/helpers.js';
import { magicOf } from '../../engine/ui/magic.js';
import { srcRef, hasDesc } from '../../engine/ui/desc.js';
import { ART20 } from '../../samples/art20.js';

const bundle = rules2014();
const rules = makeRules(bundle);

/** Пустые карточки у героя: имя, откуда, есть ли описание. @param {any} hero */
function emptyPools(hero) {
  const sheet = derive(hero, rules);
  const ctx = { sheet, rules, hero };
  return magicOf(ctx).pools.filter((p) => !p.acts.length).map((p) => {
    const ref = srcRef(ctx, sheet.res?.[p.id]?.src);
    return { id: p.id, n: p.n, read: !!ref && hasDesc(ctx, ref) };
  });
}

test('карточки запаса у героев всех подклассов: с кнопками или с описанием', () => {
  /** @type {Map<string, string>} */
  const blank = new Map();
  /** @type {Set<string>} */
  const readOnly = new Set();
  let n = 0;
  for (const cls of bundle.classes) {
    for (const sub of bundle.subclasses.filter((/** @type {any} */ s) => s.cls === cls.id)) {
      walk(sub.id, bundle, (/** @type {number} */ l, /** @type {any} */ hero) => {
        if (![3, 6, 11, 20].includes(l)) return;
        n++;
        for (const p of emptyPools({ ...structuredClone(hero), who: { name: 'Герой' } })) {
          if (p.read) readOnly.add(p.id);
          else if (!blank.has(p.id)) blank.set(p.id, `«${p.n}» (${cls.n}, ${sub.n}, ${l} ур.)`);
        }
      }, cls.id);
    }
  }
  assert.ok(n > 400, `героев обхода подозрительно мало: ${n}`);
  assert.deepEqual([...blank.values()], [], 'карточка запаса без кнопок и без описания');
  // ячейки договора — в шапке заклинаний; «раз бесплатно» заклинаний — на плитке заклинания; кости превосходства — с приёмами
  for (const id of ['pact-slots', 'superiority-dice', 'shield', 'color-spray', 'ray-of-sickness']) assert.ok(!readOnly.has(id), `«${id}» пустой карточкой`);
});

test('вещи «раз в день»: в сумке — карточки нет, надеты и настроены — счётчик на кнопке вещи', () => {
  const ids = bundle.items.filter((/** @type {any} */ x) => (x.acts || []).some((/** @type {any} */ a) => a.use)).map((/** @type {any} */ x) => x.id);
  assert.ok(ids.length > 100, `вещей «раз в день» подозрительно мало: ${ids.length}`);
  const hero = structuredClone(ART20);
  hero.bag.items = ids.map((id, i) => ({ uid: 'z' + i, id }));
  assert.deepEqual(emptyPools(hero).filter((p) => !p.read).map((p) => p.n), [], 'вещь в сумке: карточки «Внушение» без кнопок быть не должно');
  // надето и настроено (сколько бы мест настройки ни было): счёт живёт на кнопке вещи, отдельной пустой карточки нет
  hero.bag.items = ids.map((id, i) => ({ uid: 'z' + i, id, eq: 'worn', att: true }));
  assert.deepEqual(emptyPools(hero).filter((p) => !p.read).map((p) => p.n), []);
});

test('тестовый изобретатель: «Внушение» и «Послание» не висят пустыми карточками', () => {
  const names = emptyPools(ART20).map((p) => p.n);
  for (const n of ['Внушение', 'Послание']) assert.ok(!names.includes(n), n);
});
