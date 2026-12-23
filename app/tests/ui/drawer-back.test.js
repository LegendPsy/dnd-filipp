// «Назад» в шторках ведёт ровно на шаг назад (просьба Алексея 2026-12-14: «Действия» → «Первая помощь» →
// слово «бессознательный» → «Назад» возвращало в самое начало, а не к «Первой помощи»).
// Шторка откладывает прошлую страницу целиком (раскрытая строка, прокрутка, набранное) и возвращает именно её.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;

before(async () => {
  server = await startServer();
  browser = await launch();
});
after(async () => {
  await browser?.close();
  await server?.close();
});

const SE = PHONES.find((p) => p.file === 'iphone-se') ?? PHONES[0];
/** @param {import('playwright').Page} page */
const title = (page) => page.textContent('.drawer-title');

test('Общие действия → Первая помощь → «без сознания» → правило в правиле → «Назад» по шагу', async () => {
  const ctx = await browser.newContext(SE.options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  const up = page.locator('.drawer .drawer-up');
  // слово отвечает подсказкой у слова, «Подробнее» — страница правила той же карточкой
  const more = async () => {
    await page.locator('.card-hint.is-in').waitFor();
    await page.waitForTimeout(350);
    await page.locator('.card-hint.is-in .card-hint-more').tap();
  };
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  assert.equal(await waitReady(page), '1');
  await page.waitForSelector('.ft-side[data-fit="1"]', { state: 'attached' });

  await page.tap('.ft-basic');
  await page.waitForSelector('.drawer-layer.is-open');
  assert.equal(await up.isVisible(), false, 'на первой странице «Назад» не нужен');
  const row = page.locator('.drawer .ft-bact[data-basic="stabilize"]');
  await row.locator('.ft-bact-h').tap();
  await page.waitForFunction(() => document.querySelector('.drawer .ft-bact[data-basic="stabilize"]')?.classList.contains('is-open'));
  // раскрытая строка доезжает в видимое через кадр — запомнить прокрутку после него
  const top = await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok(/** @type {HTMLElement} */ (document.querySelector('.drawer-body')).scrollTop)))));

  // слово-состояние в описании «Первой помощи»
  await row.locator('[data-tip="unconscious"]').first().tap();
  await more();
  await page.waitForFunction(() => document.querySelector('.drawer-title')?.textContent === 'Бессознательный');
  // в правиле есть другое состояние — шаг глубже
  await page.locator('.drawer-body [data-tip="incapacitated"]').first().tap();
  await more();
  await page.waitForFunction(() => document.querySelector('.drawer-title')?.textContent === 'Недееспособный');
  await page.screenshot({ path: join(OUT_DIR, 'drawer-back-3-deep.png') });

  await up.tap();
  assert.equal(await title(page), 'Бессознательный');
  await up.tap();
  // плитка открывает описание своей страницей (drawer.push): «Назад» ведёт на неё, «Первая помощь» раскрыта, прокрутка там же
  assert.equal(await title(page), 'Первая помощь');
  assert.equal(await row.evaluate((e) => e.classList.contains('is-open')), true, '«Первая помощь» осталась раскрытой');
  const top2 = await page.evaluate(() => /** @type {HTMLElement} */ (document.querySelector('.drawer-body')).scrollTop);
  assert.ok(Math.abs(top2 - top) <= 1, `прокрутка ${top} → ${top2}`);
  await up.tap();
  assert.equal(await title(page), 'Общие действия');
  assert.equal(await up.isVisible(), false);
  await page.screenshot({ path: join(OUT_DIR, 'drawer-back-4-home.png') });

  // закрыли и открыли заново — история не тянется
  await page.tap('.drawer-close');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  await page.tap('.ft-basic');
  await page.waitForSelector('.drawer-layer.is-open');
  assert.equal(await up.isVisible(), false);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('шторка: push кладёт поверх, back ровно на шаг, обновление и возврат другой дорогой без лишних шагов', async () => {
  const ctx = await browser.newContext(SE.options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  assert.equal(await waitReady(page), '1');
  const got = await page.evaluate(async () => {
    const { createDrawer } = await import(new URL('../../engine/ui/drawer.js', document.baseURI).href);
    const host = document.createElement('div');
    document.body.append(host);
    const d = createDrawer(host);
    const t = () => /** @type {HTMLElement} */ (host.querySelector('.drawer-title')).textContent;
    /** @param {string} n */
    const page = (n) => ({ title: n, body: (/** @type {HTMLElement} */ b) => { const i = document.createElement('input'); i.className = 'x'; b.append(i); } });
    const log = [];
    d.show(page('А'));
    /** @type {HTMLInputElement} */ (host.querySelector('.x')).value = 'набрано';
    d.push(page('Б'));
    d.push(page('В'));
    log.push(`${t()} ${d.depth}`);
    d.push(page('В'));                       // та же страница обновилась — шаг не добавился
    log.push(`${t()} ${d.depth}`);
    d.back();
    log.push(`${t()} ${d.depth}`);
    d.back();
    log.push(`${t()} ${d.depth} ${/** @type {HTMLInputElement} */ (host.querySelector('.x')).value}`);
    d.push(page('Б'));
    d.push(page('В'));
    d.show(page('А'));                       // вернулись к «А» после дела — история до неё срезана
    log.push(`${t()} ${d.depth} ${host.querySelectorAll('.drawer-up:not([hidden])').length}`);
    d.push(page('Б'));
    d.hide();
    d.show(page('Г'));
    log.push(`${t()} ${d.depth}`);
    d.back();                                // некуда — шторка закрывается
    log.push(String(d.open));
    return log;
  });
  assert.deepEqual(got, ['В 2', 'В 2', 'Б 1', 'А 0 набрано', 'А 0 0', 'Г 0', 'false']);
  assert.deepEqual(errors, []);
  await ctx.close();
});
