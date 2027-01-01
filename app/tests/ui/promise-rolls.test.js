// Окно броска говорит то, что посчитало ядро: итог после переброса (ОЩ-41), урон под спасброском отдельно (ОЩ-47), «Везучий» (ОЩ-48),
// вопрос умения под уроном виден и отвечает (ОЩ-39).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { openAt } from '../helpers/live.js';
import { featHero, mageHero, one, robes } from '../helpers/feat-heroes.js';
import { run, use } from '../rules/final-kit.js';

/** @typedef {import('playwright').Page} Page */
/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true }); });
after(async () => { await browser?.close(); await server?.close(); });

/**
 * Кубики по заказу: у каждого вида граней свои числа по порядку. Тот же путь, что в уроках «Обучения» (opts.dice у листа),
 * только подставленный снаружи. @param {Page} page @param {Record<number, number[]>} row
 */
const dice = (page, row) => page.evaluate((r) => {
  const w = /** @type {any} */ (window), on = w.testDice;
  w.testDice = r;
  if (on) return;
  Object.defineProperty(Object.prototype, 'dice', {
    configurable: true, enumerable: false,
    get() { return ['hero', 'rules', 'tab', 'learn'].every((k) => Object.hasOwn(this, k)) ? w.testDice : undefined; },
    set(v) { Object.defineProperty(this, 'dice', { value: v, writable: true, enumerable: true, configurable: true }); },
  });
}, row);
/** @param {Page} page @param {string} n */
async function tap(page, n) {
  const b = page.locator(':is(button, .ft-card):visible').filter({ hasText: new RegExp(n) }).last();
  await b.waitFor({ timeout: 9000 }).catch(() => assert.fail(`нет кнопки ${n}`));
  await b.click();
}
/** Слова на стекле и в панели броска, когда там есть эти. @param {Page} page @param {RegExp} re */
async function glass(page, re) {
  const words = () => page.evaluate(() => /** @type {HTMLElement} */ (document.querySelector('.r2-layer') || document.body).innerText.replace(/\u00ad/g, '').replace(/\s+/g, ' '));
  for (let i = 0; i < 60; i++) { const t = await words(); if (re.test(t)) return t; await page.waitForTimeout(150); }
  return assert.fail(`нет слов ${re}: ${await words()}`);
}

test('Пронзатель перебросил кость: в окне один новый итог', async () => {
  const { ctx, page, errors } = await openAt(browser, server, featHero(one('piercer', { asi: { feat: 'piercer', ab: { dex: 1 } } })), 'fight');
  await dice(page, { 20: [15], 4: [1] });
  await tap(page, '^Кинжал');
  await tap(page, '^Бросить');
  await tap(page, '^Попал');
  await glass(page, /К этому урону можно/);
  await dice(page, { 4: [4] });
  await tap(page, '^Сделать');
  const t = await glass(page, /Пронзатель: было \d+, стало \d+/);
  const now = /стало (\d+)/.exec(t)?.[1];
  assert.doesNotMatch(t, /Всего/);
  assert.equal(await page.locator('.r2-layer .r2-total').innerText(), now);
  assert.equal(await page.locator('.r2-layer .st-node .ray-num').last().innerText(), now, 'кружок «Урон» с тем же числом');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('Яд на клинке назван отдельно от удара', async () => {
  const h = featHero(one('poisoner'));
  h.bag.money = { gp: 500 };
  const { ctx, page, errors } = await openAt(browser, server, run(h, [use('poisoner-brew'), use('poisoner-coat')]), 'fight');
  await dice(page, { 20: [15], 8: [5] });
  await tap(page, '^Длинный меч');
  await tap(page, '^Бросить');
  await tap(page, '^Попал');
  const t = await glass(page, /если цель провалит спасбросок/);
  assert.match(t, /ещё 10 \(яд\), если цель провалит спасбросок/);
  const total = Number(await page.locator('.r2-layer .r2-total').innerText());
  assert.ok(total > 5 && total < 15, `крупно только удар: ${total}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('«Везучий» полурослика говорит, что единицу перебросили', async () => {
  const h = featHero([], { race: 'halfling' });
  h.build.sub = 'lightfoot';
  const { ctx, page, errors } = await openAt(browser, server, h, 'fight');
  await dice(page, { 20: [1, 14] });
  await tap(page, '^Длинный меч');
  await tap(page, '^Бросить');
  await glass(page, /Везучий: 1 переброшена, выпало 14/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('Канал жизни по двум целям: вопрос «По какой цели?» виден, ответ прибавляет урон', async () => {
  const h = mageHero(robes('nuitari', 'black'), { state: { foes: [{ id: 'f1', n: 'Орк', hp: { cur: 60, max: 60 } }, { id: 'f2', n: 'Гоблин', hp: { cur: 50, max: 50 } }] } });
  const { ctx, page, errors } = await openAt(browser, server, h, 'fight');
  await tap(page, 'Огненный\\s*шар');
  await tap(page, '^Орк');
  await tap(page, '^Гоблин');
  await tap(page, '^Бросить урон');
  await tap(page, '^Провалила');
  await page.waitForTimeout(400);
  await tap(page, '^Провалила');
  const under = await glass(page, /К этому урону можно/);
  assert.equal(under.match(/Адепт Чёрных одежд/g)?.length, 1, 'одно дело — одна кнопка, а не ещё и «К этому заклинанию можно»');
  await tap(page, '^Сделать');
  await glass(page, /По какой цели\?/);
  await tap(page, '^Гоблин');
  await glass(page, /Адепт Чёрных одежд: ещё \d+.*Гоблин: осталось \d+ хитов/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
