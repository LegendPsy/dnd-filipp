// Свои тексты вещей (этап И5): ключи есть среди вещей, форма записи верна, разметка целая, проклятие не выдано заранее,
// у вещей из готовых порций тексты есть. Совпадения с dnd.su проверяет скрипт проектной папки (тексты-вещей/).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { items } from '../../rules/2014/items/index.js';
import { itemTexts } from '../../texts/ru/items/index.js';
import { parseMarkup, plain, DAMAGE_TYPES } from '../../texts/markup.js';

const BAD = /Таши|Бигби|Мельф|Тензер|Леомунд|Морденкайнен|Эвард|Отилюк|Нистул|Драумидж|Отто(?![а-яё])|Рэри|Аганаззар|Максимилиан|Сниллок|Райм[аы]|Аби-Далзим|Джим(?![а-яё])|Физбан|Раулотим|Гальдер|Натайр|Ашардалон|Моил|[Бб]ехолдер|[Сс]лаад|Страд(?![а-яё])|Барови|Рейвенлофт|Ravenloft|Barovia|Strahd|dnd\.su/;
const byId = new Map(items.map((i) => [i.id, i]));

/** Какие вещи уже должны иметь текст (порции И5). Следующие порции расширяют условие. @param {any} it */
const done = (it) => !!it.magic && it.book !== 'adv-g' && ['ring', 'rod', 'wand', 'staff', 'potion', 'scroll', 'wondrous', 'weapon', 'armor', 'shield', 'ammo', 'focus'].includes(it.cat);

test('у вещей готовых порций есть текст, лишних ключей нет', () => {
  for (const it of items) if (done(it)) assert.ok(itemTexts[it.id], `нет текста вещи: ${it.id}`);
  for (const k of Object.keys(itemTexts)) assert.ok(byId.has(k), `лишний ключ: ${k}`);
});

test('форма записей: коротко, полно, разметка, марки', () => {
  for (const [id, t] of Object.entries(itemTexts)) {
    assert.ok(t.s && t.s.length >= 15 && t.s.length <= 140, `${id}: «коротко» ${t.s?.length} знаков`);
    if (done(byId.get(id))) assert.ok(t.f && t.f.length >= 20, `${id}: «полно» нет`);
    for (const k of ['s', 'f', 'c']) {
      const x = t[k]; if (x == null) continue;
      assert.ok(!/[{}]/.test(plain(x)), `${id}.${k}: непарная скобка`);
      assert.ok(!/  /.test(x) && x === x.trim(), `${id}.${k}: лишние пробелы`);
      assert.ok(!BAD.test(x), `${id}.${k}: марка, кампания или ссылка: ${x.match(BAD)?.[0]}`);
      for (const p of parseMarkup(x)) {
        if (p.kind === 'd') assert.ok(DAMAGE_TYPES.includes(p.type || ''), `${id}.${k}: вид урона «${p.type}»`);
        if (p.kind !== 'text') assert.ok(p.text.length > 0, `${id}.${k}: пустая метка`);
      }
    }
  }
});

test('проклятие: текст `c` только у проклятых вещей, в s и f о нём ни слова', () => {
  for (const [id, t] of Object.entries(itemTexts)) {
    const it = byId.get(id);
    if (it.curse) { assert.ok(t.c, `${id}: проклятая вещь без поля c`); assert.ok(!/проклят/i.test(t.s + (t.f || '')), `${id}: проклятие выдано в s/f`); }
    else assert.ok(!t.c, `${id}: поле c у непроклятой вещи`);
  }
});
