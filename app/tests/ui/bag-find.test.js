// «Добавить вещь» (этап И7): поиск по русскому и английскому имени, фильтры вид, редкость, настройка, книга, цена; быстрый список.
//  — логика поиска на настоящих правилах (1600+ вещей) и скорость;
//  — на телефоне: список порциями, счётчик, «Сбросить всё», «Назад» из вещи возвращает тот же список, страница не вылезает.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { makeRules } from '../../engine/format/check.js';
import { rules2014 } from '../../rules/2014/index.js';
import { findIndex, findItems, normFind } from '../../engine/ui/tabs/bag.js';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

const rules = makeRules(rules2014());
const idx = findIndex(rules.items);
/** @param {Parameters<typeof findItems>[1]} f */
const ids = (f) => findItems(idx, f).map((x) => x.r.id);

test('поиск: русское и английское имя, «ё», апостроф, несколько слов в любом порядке', () => {
  assert.ok(idx.length > 1600, `вещей ${idx.length}`);
  assert.ok(ids({ q: 'кольцо защиты' }).includes('ring-of-protection'));
  assert.ok(ids({ q: 'ring of protection' }).includes('ring-of-protection'));
  assert.ok(ids({ q: 'PROTECTION ring' }).includes('ring-of-protection'));
  assert.ok(ids({ q: 'верёвка шёлк' }).includes('silk-rope'));
  assert.ok(ids({ q: 'верevка' }).length === 0);
  assert.equal(normFind("Player’s Ёж"), 'players еж');
  assert.deepEqual(ids({ q: 'zzzzzz' }), []);
});

test('фильтры: редкость, настройка, книга, цена, вид; вместе и по отдельности', () => {
  const leg = findItems(idx, { rarity: 'legendary' });
  assert.ok(leg.length > 100 && leg.every((x) => x.r.magic?.rarity === 'legendary'));
  const att = findItems(idx, { attune: 'yes' });
  assert.ok(att.length > 600 && att.every((x) => x.r.magic?.attune));
  const free = findItems(idx, { attune: 'no' });
  assert.ok(free.length > 400 && free.every((x) => x.r.magic && !x.r.magic.attune));
  assert.equal(att.length + free.length, findItems(idx, { cat: 'wonder' }).length);
  const book = findItems(idx, { book: 'xge' });
  assert.ok(book.length > 20 && book.every((x) => x.r.book === 'xge'));
  assert.ok(ids({ price: 'p2' }).includes('rope-hempen') || ids({ price: 'p2' }).length > 10);
  assert.ok(findItems(idx, { price: 'p1' }).every((x) => x.cp !== undefined && x.cp < 100));
  assert.ok(findItems(idx, { price: 'none' }).every((x) => x.cp === undefined));
  // всё вместе сужает
  const both = ids({ rarity: 'rare', attune: 'yes', book: 'dmg', q: 'ring' });
  assert.ok(both.length > 0 && both.length < ids({ q: 'ring' }).length);
  // порядок по алфавиту русских имён
  const names = findItems(idx, { cat: 'weapon' }).map((x) => x.r.n);
  assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b, 'ru')));
});

test('вещи книги приключения мастера не видны в списках и фильтрах, появляются только при полном названии', () => {
  assert.deepEqual(findItems(idx, { book: 'adv-g' }), []);
  assert.ok(!findItems(idx, {}).some((x) => x.r.book === 'adv-g'));
  assert.ok(ids({ q: 'кровавое копьё' }).includes('blood-spear'));
  assert.ok(findItems(idx, { q: 'кровавое копьё', book: 'adv-g' }).length > 0);
  // пока название не набрано целиком, вещь не видна ни по началу, ни по слову
  assert.ok(!ids({ q: 'кровавое коп' }).includes('blood-spear'));
  assert.ok(!ids({ q: 'копьё' }).includes('blood-spear'));
  assert.ok(!findItems(idx, { q: 'кровавое' }).some((x) => x.r.book === 'adv-g'));
});

test('поиск: точное название и начало названия выше случайных совпадений', () => {
  assert.equal(ids({ q: 'щит' })[0], 'shield');
  assert.equal(ids({ q: 'рапира' })[0], 'rapier');
});

test('скорость: поиск по всем вещам укладывается в кадр', () => {
  const qs = ['к', 'ring', 'зелье', 'посох', 'a', 'sword of', 'щит'];
  const t0 = performance.now();
  for (let i = 0; i < 100; i++) findItems(idx, { q: qs[i % qs.length], rarity: i % 3 ? '' : 'rare' });
  const per = (performance.now() - t0) / 100;
  assert.ok(per < 8, `один поиск ${per.toFixed(2)} мс`);
});

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

for (const phone of PHONES) {
  test(`добавить вещь: ${phone.name} — порции, фильтры, сброс, возврат с теми же условиями`, async () => {
    const ctx = await browser.newContext(phone.options);
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?tab=bag');
    assert.equal(await waitReady(page), '1');
    await page.waitForSelector('.b2');
    await page.click('.b2-add');
    await page.waitForSelector('.bg-pick-r');
    const total = await page.evaluate(() => Number(document.querySelector('.bg-found')?.textContent?.replace(/\D/g, '')));
    assert.ok(total > 1600, `найдено ${total}`);
    // рисуется порция, а не 1600 строк
    assert.equal(await page.locator('.bg-pick-r').count(), 40);
    assert.equal(await page.locator('.bg-reset').isHidden(), true);
    await page.click('.bg-more');
    assert.equal(await page.locator('.bg-pick-r').count(), 80);

    // английское имя
    await page.fill('.bg-find', 'cloak of protection');
    await page.waitForSelector('.bg-pick-r[data-id="cloak-of-protection"]');
    assert.match(await page.textContent('.bg-pick-r[data-id="cloak-of-protection"]') || '', /Cloak of Protection/);
    // редкость и настройка: список выбора раскрывается кнопкой «Фильтры»
    await page.fill('.bg-find', '');
    assert.equal(await page.locator('.bg-sels').isHidden(), true);
    await page.click('.bg-fbtn');
    await page.selectOption('.bg-sel-s[data-key="rarity"]', 'legendary');
    await page.selectOption('.bg-sel-s[data-key="attune"]', 'yes');
    await page.selectOption('.bg-sel-s[data-key="book"]', 'dmg');
    await page.waitForFunction(() => /Найдено/.test(document.querySelector('.bg-found')?.textContent || ''));
    const some = await page.$$eval('.bg-pick-h', (a) => a.map((x) => x.textContent || ''));
    assert.ok(some.length > 0 && some.every((t) => /легендарная/.test(t) && /настройка/.test(t)), some.slice(0, 3).join('|'));
    assert.match(await page.textContent('.bg-fbtn') || '', /Фильтры · 3/);
    await page.screenshot({ path: join(OUT_DIR, `bag-add-filters-${phone.name.replace(/\W+/g, '_')}.png`) });

    // вещь и «Назад»: тот же список, те же условия
    await page.click('.bg-pick-r');
    await page.waitForSelector('.drawer-up');
    await page.click('.drawer-up');
    await page.waitForSelector('.bg-sel-s', { state: 'attached' });
    assert.equal(await page.locator('.drawer-up').isVisible(), false);
    assert.equal(await page.inputValue('.bg-sel-s[data-key="rarity"]'), 'legendary');
    assert.equal(await page.inputValue('.bg-sel-s[data-key="book"]'), 'dmg');

    // сбросить всё
    await page.click('.bg-reset');
    assert.equal(await page.inputValue('.bg-sel-s[data-key="rarity"]'), '');
    assert.equal(await page.locator('.bg-pick-r').count(), 40);

    // ничего не нашлось
    await page.fill('.bg-find', 'zzzzzzz');
    assert.match(await page.textContent('.bg-found') || '', /Ничего не найдено/);
    // верхняя часть не выходит за край
    const bad = await page.evaluate(() => {
      const d = document.querySelector('.drawer-body');
      return d ? d.scrollWidth > d.clientWidth + 1 : true;
    });
    assert.equal(bad, false, 'шторка шире экрана');
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}
