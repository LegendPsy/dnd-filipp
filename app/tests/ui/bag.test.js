// Вкладка «Инвентарь» (C5) на стенде листа: тестовый чародей.
//  — четыре телефона и широкий экран: страница не прокручивается, ничего не вылезает; прокручивается только лист вещей;
//  — деньги, груз и «Добавить вещь» на первом экране;
//  — нажатие на вещь сначала показывает, что это; набор разбирается на вещи; число меняется; покупка списывает монеты.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, still, OUT_DIR, closedItself } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { payPlan } from '../../engine/ui/tabs/bag.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
/** @type {string} */ let url;

before(async () => {
  server = await startServer();
  browser = await launch();
  url = server.appUrl + 'stand/sheet/?tab=bag';
});
after(async () => {
  await browser?.close();
  await server?.close();
});

/** Что вылезает за край или прокручивается (кроме списка вещей, он прокручивается нарочно). @param {import('playwright').Page} page */
const overflow = (page) => page.evaluate(() => {
  /** @type {string[]} */
  const bad = [];
  const doc = document.documentElement;
  if (doc.scrollHeight > innerHeight + 1 || doc.scrollWidth > innerWidth + 1) bad.push('страница');
  for (const e of document.querySelectorAll('.sheet-pane, .b2, .b2-top, .b2-cell, .b2-find, .b2-it, .b2 .side-t, .tab')) {
    // открытая закладка полки нарочно выдвинута за лист (bag2.css): у неё смотрим только край экрана
    // край листа с закладками рисует слой .sd-box, он шире самого листа на 8 точек: ровно до края экрана телефона
    const out = e.matches('.sheet-pane') && e.querySelector(':scope > .sd-box') ? 8 : 0;
    if (!e.matches('.b2, .b2 .side-t, .tab') && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + out + 1)) bad.push(`${e.className} ширина ${e.scrollWidth}/${e.clientWidth} высота ${e.scrollHeight}/${e.clientHeight}`);
    const r = e.getBoundingClientRect();
    if (r.right > innerWidth + 0.5) bad.push('за краем: ' + e.className);
  }
  const s = /** @type {HTMLElement} */ (document.querySelector('.b2-list'));
  if (s.scrollWidth > s.clientWidth + 1) bad.push('список вещей шире экрана');
  return bad;
});

test('payPlan: мелкими монетами, потом размен со сдачей; не хватает — null', () => {
  assert.deepEqual(payPlan({ gp: 15 }, 200), { gp: -2 });
  assert.deepEqual(payPlan({ gp: 15 }, 5), { gp: -1, sp: 9, cp: 5 });
  assert.deepEqual(payPlan({ sp: 3, cp: 4 }, 25), { cp: 5, sp: -3 });
  assert.equal(payPlan({ gp: 1 }, 101), null);
});

for (const phone of PHONES) {
  test(`инвентарь: ${phone.name} — главное на первом экране, без ошибок`, async () => {
    const ctx = await browser.newContext(phone.options);
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(url);
    assert.equal(await waitReady(page), '1');
    await page.waitForSelector('.b2');
    await page.evaluate(() => document.fonts.ready);
    assert.deepEqual(await overflow(page), []);
    const h = await page.evaluate(() => innerHeight);
    for (const sel of ['.b2-money', '.b2-load', '.b2-add']) {
      const r = await page.$eval(sel, (e) => e.getBoundingClientRect().bottom);
      assert.ok(r < h, `${sel} на первом экране`);
    }
    // список: не меньше трёх строк вещей видны сразу
    const seen = await page.$$eval('.b2-it', (els) => {
      const box = /** @type {Element} */ (document.querySelector('.b2-list')).getBoundingClientRect();
      return els.filter((e) => e.getBoundingClientRect().bottom <= box.bottom + 1).length;
    });
    assert.ok(seen >= 3, `видно вещей: ${seen}`);
    await page.screenshot({ path: join(OUT_DIR, `bag-${phone.file}.png`) });
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('инвентарь: широкий экран — без прокрутки страницы', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(url);
  await waitReady(page);
  await page.waitForSelector('.b2');
  assert.deepEqual(await overflow(page), []);
  await page.screenshot({ path: join(OUT_DIR, 'bag-wide.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('инвентарь: шторка вещи, число, набор, покупка через ядро', async () => {
  const ctx = await browser.newContext(PHONES[3].options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(url);
  await waitReady(page);
  await page.waitForSelector('.b2');

  // нажатие на болты: сначала описание, число — кнопкой
  await page.click('.b2-it[data-uid="t2"]');
  await page.waitForSelector('.drawer-layer.is-open');
  assert.equal(await page.textContent('.drawer-title'), 'Арбалетные болты');
  assert.match(await page.textContent('.drawer-body') || '', /Цена.*1 золотая за 20 штук/);
  await page.click('.it-care-f');
  await page.click('.bg-count .k-step:first-of-type');
  await page.waitForFunction(() => document.querySelector('.bg-count .step-v')?.textContent === '10');
  // по одной тоже: нашли или потеряли одну стрелу; меньше десяти осталось — минус один всё ещё работает (ВП-39)
  await page.locator('.bg-count .k-step', { hasText: /^−1$/ }).click();
  await page.waitForFunction(() => document.querySelector('.bg-count .step-v')?.textContent === '9');
  assert.deepEqual(await page.locator('.bg-count .k-step').evaluateAll((l) => l.map((b) => [b.textContent, /** @type {HTMLButtonElement} */ (b).disabled])), [['−10', true], ['−1', false], ['+1', false], ['+10', false]]);
  await page.locator('.bg-count .k-step', { hasText: /^\+1$/ }).click();
  await page.waitForFunction(() => document.querySelector('.bg-count .step-v')?.textContent === '10');
  await page.click('.drawer-close');
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
  await still(page);
  assert.equal((await page.textContent('.b2-it[data-uid="t2"] .tk-q'))?.replace(/\D/g, ''), '10');

  // набор путешественника: разобрать на вещи
  await page.click('.b2-it[data-uid="t5"]');
  await page.waitForSelector('.drawer-layer.is-open');
  assert.match(await page.textContent('.drawer-body') || '', /Внутри.*Факел × 10/);
  const load0 = await page.textContent('.b2-load b');
  await page.click('.drawer .go:not(.go-soft)');
  await page.waitForSelector('.b2-it[data-uid="t5"]', { state: 'detached' });
  assert.ok(await page.$('.b2-it >> text=Рюкзак'));
  assert.equal(await page.textContent('.b2-load b'), load0, 'вес тот же');

  // купить верёвку: деньги списаны, вещь в сумке
  await page.click('.b2-add');
  await page.fill('.bg-find', 'верёвка, шёлковая (50 футов)');
  await page.click('.bg-pick-r[data-id="silk-rope"]');
  await page.waitForFunction(() => document.querySelector('.drawer-title')?.textContent?.startsWith('Верёвка'));
  await page.click('.drawer .go:not(.go-soft)');
  await page.waitForFunction(() => document.querySelector('.b2-money .bg-cn-gp b')?.textContent?.trim() === '5');
  await closedItself(page);
  assert.ok(await page.$('.b2-it >> text=Верёвка, шёлковая (50 футов)'));

  await page.screenshot({ path: join(OUT_DIR, 'bag-after.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('инвентарь: находка «не изучено», опознание, цена мастера и продажа; волшебное оружие с выбором основы', async () => {
  const ctx = await browser.newContext(PHONES[0].options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(url);
  await waitReady(page);
  await page.waitForSelector('.b2');

  // нашли шкатулку: в сумке «не изучено»
  await page.click('.b2-add');
  await page.fill('.bg-find', 'Серебряное кольцо из шкатулки');
  await page.click('.bg-own .ft-card:has-text("Неизученная")');
  await page.click('.drawer .go:has-text("Положить в сумку")');
  await closedItself(page);
  const row = page.locator('.b2-it', { hasText: 'Серебряное кольцо из шкатулки' });
  assert.match(await row.textContent() || '', /не изучено/);

  // «Обнаружение магии»: волшебная; короткий отдых: это кольцо защиты
  await row.click();
  await page.waitForSelector('.bg-study');
  await page.click('.bg-study .mode-sw-b');
  await page.waitForFunction(() => document.querySelector('.bg-study .mode-sw-b.is-on'));
  await page.fill('.bg-study .bg-find', 'кольцо защиты');
  await page.click('.bg-study .bg-pick-r[data-id="ring-of-protection"]');
  await page.waitForFunction(() => document.querySelector('.drawer-title')?.textContent === 'Кольцо защиты');
  assert.match(await page.textContent('.drawer-body') || '', /Нашли как «Серебряное кольцо из шкатулки»/);
  assert.match(await page.textContent('.drawer-body') || '', /Редкость.*редкая/);
  await page.screenshot({ path: join(OUT_DIR, 'bag-find-studied.png') });

  // мастер назвал цену: 1000 зм; продать: вопрос, «Продать», деньги в кошельке
  const money0 = Number((await page.textContent('.b2-money .bg-cn-gp b'))?.replace(/\s/g, ''));
  await page.click('.it-care-f');
  assert.match(await page.textContent('.it-price') || '', /цену назовёт мастер/);
  await page.click('.it-price');
  await page.fill('.bg-price-in', '1000');
  await page.click('.bg-price .go');
  await page.waitForSelector('.bg-sell .go:not(.go-soft)');
  await page.click('.bg-sell .go:not(.go-soft)');
  await page.click('.app-notice .ask-yes');
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
  await page.waitForFunction((m) => Number(document.querySelector('.b2-money .bg-cn-gp b')?.textContent?.replace(/\s/g, '')) === m + 1000, money0);

  // волшебное оружие: сначала основа
  await page.click('.b2-add');
  await page.fill('.bg-find', 'оружие +1');
  await page.click('.bg-pick-r[data-id="plus-1-weapon"]');
  await page.waitForFunction(() => document.querySelector('.drawer-sub')?.textContent === 'из чего она?');
  await page.click('.bg-pick-r[data-id="rapier"]');
  await page.waitForFunction(() => /Основа.*Рапира/.test(document.querySelector('.drawer-body')?.textContent || ''));
  assert.match(await page.textContent('.drawer-body') || '', /Урон.*1к8/);
  await page.click('.drawer .go.go-soft');
  await closedItself(page);
  assert.ok(await page.$('.b2-it >> text=Рапира +1'));
  await page.screenshot({ path: join(OUT_DIR, 'bag-find-sold.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});

// Учебная тревога 2027-01-02: «Продать все 5» могло продать одну, и ни одна проверка этого не замечала
test('«Продать все 5» продаёт все пять, «Снять настройку» освобождает место, «+» и «−» в кошельке не перепутаны', async () => {
  const ctx = await browser.newContext(PHONES[1].options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, {
    fmt: 1, id: 'stand-sell', edition: '2014', books: 'all', who: { name: 'Вэл' },
    build: { gen: 'array', base: { str: 13, dex: 15, con: 14, int: 12, wis: 10, cha: 8 }, race: 'human', bg: 'acolyte', picks: {}, lv: [{ cls: 'rogue', hp: 'max', picks: {} }] },
    state: { hp: { cur: 10, temp: 0 } }, bag: { money: { gp: 1 }, items: [{ uid: 'd', id: 'dagger', n: 5 }, { uid: 'r', id: 'ring-of-protection', eq: 'ring1', att: true }] },
  });
  await page.goto(url);
  await waitReady(page);
  const bag = () => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.bag);
  await page.click('.b2-it[data-uid="d"]');
  await page.click('.it-care-f');
  await page.click('.it-price');
  await page.click('.bg-sell .go:has-text("Продать все 5")');
  await page.click('.app-notice .ask-yes');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  const b = await bag();
  assert.ok(!b.items.some((/** @type {any} */ x) => x.uid === 'd'), 'кинжалов не осталось');
  assert.equal(b.money.gp, 1 + 5, 'кинжал стоит 2 зм, продаётся за 1');
  await page.click('.b2-it[data-uid="r"]');
  await page.click('.it-care-f');
  await page.click('.it-untune');
  await page.waitForFunction(() => !/** @type {any} */ (window).APP_SHEET.journal.hero.bag.items.find((/** @type {any} */ x) => x.uid === 'r').att);
  // кошель: «+10» прибавляет, «−1» убавляет
  await page.waitForTimeout(400);
  if (await page.locator('.drawer-layer.is-open').count()) { await page.locator('.drawer-layer.is-open .drawer-close').click(); await page.waitForSelector('.drawer-layer', { state: 'hidden' }); }
  await page.click('.b2-money');
  const gp = (/** @type {string} */ t) => page.locator('.drawer [data-coin="gp"] .k-step', { hasText: new RegExp(`^${t}$`) }).click();
  await gp('\\+10');
  assert.equal((await bag()).money.gp, 16);
  await gp('−1');
  assert.equal((await bag()).money.gp, 15);
  assert.deepEqual(errors, []);
  await ctx.close();
});
