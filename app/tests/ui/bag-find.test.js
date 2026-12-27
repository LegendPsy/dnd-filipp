// ЗАКОН НАХОДКИ (Алексей 2026-12-23, просил не раз): вещь из правил появляется, только когда её название введено целиком,
// от начала до конца, буква в букву. Четыре буквы из пяти — ничего: ни похожих, ни списка, ни числа «найдено».
//  — на всех вещах правил: ни начало названия, ни его хвост, ни слово из него вещь не открывают;
//  — на телефоне, в обоих окнах, где вещь ищут («Добавить вещь» и «чем оказалась находка»): буква за буквой;
//  — в коде: другого поиска вещей по правилам нет.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeRules } from '../../engine/format/check.js';
import { rules2014 } from '../../rules/2014/index.js';
import { findExact, normFind } from '../../engine/ui/tabs/bag.js';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR, closedItself } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

const rules = makeRules(rules2014());
const all = /** @type {any[]} */ ([...rules.items.values()]);
/** @param {string} q */
const id = (q) => findExact(rules.items, q)?.id;

test('название целиком: по-русски и по-английски; регистр, «ё», пробелы по краям и кавычки телефона не мешают', () => {
  assert.equal(id('Кольцо защиты'), 'ring-of-protection');
  assert.equal(id('  кольцо   ЗАЩИТЫ '), 'ring-of-protection');
  assert.equal(id('ring of protection'), 'ring-of-protection');
  assert.equal(id('верёвка, шёлковая (50 футов)'), 'silk-rope');
  assert.equal(id('веревка, шелковая (50 футов)'), 'silk-rope');
  assert.equal(id('зачарованный набор "три дракона"'), all.find((r) => r.n === 'Зачарованный набор «Три дракона»').id);
  assert.equal(normFind('Player’s Ёж'), 'players еж');
});

test('часть названия не находит ничего: ни одна вещь правил не видна без последней или первой буквы и по слову', () => {
  for (const q of ['', ' ', 'к', 'кольцо', 'кольцо защит', 'ольцо защиты', 'защиты кольцо', 'protection', 'ring of protectio', 'zzzz']) assert.equal(id(q), undefined, `«${q}»`);
  /** @type {string[]} */
  const seen = [];
  for (const r of all) {
    for (const n of [r.n, r.en].filter(Boolean)) {
      // отрезок может сам быть полным именем другой вещи («Кинжал» и «Кинжал яда»), но своей вещи не открывает
      for (const q of [n.slice(0, -1), n.slice(1), n.split(' ')[0], n.split(' ').slice(0, -1).join(' ')]) {
        if (q.trim() && normFind(q).trim() !== normFind(n).trim() && id(q) === r.id) seen.push(`${r.id}: «${q}»`);
      }
    }
  }
  assert.deepEqual(seen, []);
});

test('в коде нет другого поиска вещей по правилам: перебор всех вещей с показом — только через findExact', () => {
  const ui = fileURLToPath(new URL('../../engine/ui/', import.meta.url));
  /** @param {string} dir @returns {string[]} */
  const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? files(join(dir, d.name)) : d.name.endsWith('.js') ? [join(dir, d.name)] : []));
  /** @type {string[]} */
  const found = [];
  for (const f of files(ui)) {
    readFileSync(f, 'utf8').split('\n').forEach((l, i) => { if (/rules\??\.items\??\.values/.test(l) && !/\/\/ закон находки/.test(l)) found.push(`${f.slice(ui.length)}:${i + 1} ${l.trim()}`); });
  }
  assert.deepEqual(found, [], 'вещь из правил игрок находит только по названию целиком (bag.js findExact)');
});

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** Что видно в открытой карточке. */
const look = () => {
  const d = /** @type {HTMLElement} */ (document.querySelector('.drawer'));
  return { text: d.innerText, tiles: d.querySelectorAll('[data-tile="ware"]').length, h: Math.round(d.getBoundingClientRect().height), wide: /** @type {HTMLElement} */ (d.querySelector('.drawer-body')).scrollWidth > /** @type {HTMLElement} */ (d.querySelector('.drawer-body')).clientWidth + 1 };
};

for (const phone of PHONES) {
  test(`добавить вещь: ${phone.name} — буква за буквой пусто и одни и те же слова, с последней буквой плитка`, async () => {
    const ctx = await browser.newContext(phone.options);
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?tab=bag');
    assert.equal(await waitReady(page), '1');
    await page.click('.b2-add');
    await page.waitForSelector('.bg-find');
    await page.waitForTimeout(400);
    const empty = await page.evaluate(look);
    assert.equal(empty.tiles, 0);
    assert.ok(!/\d{3}|найден/i.test(empty.text), `в пустом окне нет числа вещей: ${empty.text}`);
    // инструкция: что попросить у мастера, что вписать, что это значит для мастера, и куда идти с вещью не из книги
    for (const re of [/Попросите мастера сказать точное название вещи из книги, слово в слово/, /целиком, буква в букву/, /Мастеру:/, /Её придумали вы или мастер\?/]) assert.match(empty.text, re);
    assert.equal(empty.wide, false, 'окно шире экрана');
    await page.screenshot({ path: join(OUT_DIR, `bag-add-${phone.name.replace(/\W+/g, '_')}.png`) });

    const name = 'Кольцо защиты';
    await page.focus('.bg-find');
    for (const ch of name.slice(0, -1)) {
      await page.keyboard.type(ch);
      assert.deepEqual(await page.evaluate(look), empty, `«${await page.inputValue('.bg-find')}»: окно ничем не отличается от пустого`);
    }
    await page.keyboard.type(name.slice(-1));
    await page.waitForSelector('.bg-pick-r[data-id="ring-of-protection"]');
    const hit = await page.evaluate(look);
    assert.equal(hit.tiles, 1);
    assert.equal(hit.h, empty.h, 'окно не прыгает, когда появилась плитка');
    // лишняя буква — снова пусто
    await page.keyboard.type('й');
    assert.deepEqual(await page.evaluate(look), empty);
    await page.keyboard.press('Backspace');

    // вещь и «Назад»: название на месте, плитка тоже
    await page.click('.bg-pick-r');
    await page.waitForSelector('.drawer-up');
    await page.click('.drawer-up');
    await page.waitForSelector('.bg-pick-r[data-id="ring-of-protection"]');
    assert.equal(await page.inputValue('.bg-find'), name);

    // название, которого в правилах нет: находкой, и печатать его второй раз не надо
    await page.fill('.bg-find', 'Кольцо защит');
    await page.click('.bg-own .ft-card:has-text("Неизученная")');
    await page.waitForFunction(() => document.querySelector('.drawer-title')?.textContent === 'Неизученная находка');
    assert.equal(await page.inputValue('.drawer [name="n"]'), 'Кольцо защит', 'название перешло из поиска');
    await page.click('.drawer .go:has-text("Положить в сумку")');
    await closedItself(page);
    await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });

    // чем оказалась находка — тот же закон
    await page.locator('.b2-it', { hasText: 'Кольцо защит' }).first().click();
    await page.waitForSelector('.bg-study .bg-find');
    for (const q of ['кольцо', 'кольцо защит']) {
      await page.fill('.bg-study .bg-find', q);
      assert.equal(await page.locator('.bg-study [data-tile="ware"]').count(), 0, `«${q}»`);
    }
    await page.fill('.bg-study .bg-find', 'кольцо защиты');
    await page.click('.bg-study .bg-pick-r[data-id="ring-of-protection"]');
    await page.waitForFunction(() => document.querySelector('.drawer-title')?.textContent === 'Кольцо защиты');
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}
