// Что нашла постоянная проверка обещаний (tests/rules/promise-*.test.js, 2027-01-02), на настоящем экране: окно говорит о прибавке,
// которую раньше знал только расчёт.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { openHero } from '../helpers/hero-page.js';
import { itemHero, onFight } from '../helpers/item-hero.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });
const open = (/** @type {any} */ hero) => openHero(browser, server, hero, 'promise-windows');

test('Посох силы: окно каждой кнопки говорит о ней самой, а не только о посохе', async () => {
  const p = await open(onFight(itemHero('staff-of-power', { cls: 'wizard' }), 'staff-of-power-k4'));
  await p.tab('fight');
  await p.page.locator('.ft-card', { hasText: 'взрыв посоха' }).first().click();
  await p.win.waitFor();
  await p.page.waitForTimeout(450);
  assert.match(await p.text(), /01–50: вас уносит на случайный план/);
  await p.shot('staff');
  await p.end();
});

test('Ловящий стрелы щит: окно «Класс доспеха» говорит, против чего прибавка', async () => {
  const p = await open(itemHero('arrow-catching-shield'));
  await p.page.locator('.h-ac, .ac-tile, [aria-label^="Класс доспеха"]').first().click();
  await p.win.waitFor();
  assert.match(await p.text(), /Прибавится само, если.*Ловящий стрелы щит.*дальнобойные атаки.*\+2/i);
  await p.page.waitForTimeout(400);
  await p.shot('ac');
  await p.end();
});

test('«Скорость» говорит размер героя', async () => {
  const p = await open(itemHero('potion-of-growth', { state: { act: [{ id: 'potion-of-growth-use', src: 'act', opts: { self: true } }] } }));
  await p.page.locator('.p2-cell[data-k="speed"]').click();
  await p.win.waitFor();
  assert.match(await p.text(), /Размер: Большой \(.*\)\./);
  await p.page.waitForTimeout(400);
  await p.shot('size');
  await p.end();
});

test('Булава кары: перед броском атаки окно спрашивает, конструкт ли цель', async () => {
  const hero = itemHero('mace-of-smiting');
  Object.assign(hero.bag.items[0], { base: 'mace', eq: 'main', rdy: true });
  const p = await open(hero);
  await p.tab('fight');
  await p.page.locator('.ft-card', { hasText: 'Булава кары' }).first().click();
  await p.win.waitFor();
  await p.page.waitForTimeout(400);
  await p.shot('mace');
  assert.match(await p.all(), /Цель — конструкт\?/);
  await p.end();
});
