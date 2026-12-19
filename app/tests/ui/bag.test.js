// Вкладка «Инвентарь» (C5) на стенде листа: тестовый чародей.
//  — четыре телефона и широкий экран: страница не прокручивается, ничего не вылезает; прокручивается только список вещей;
//  — названия вещей целиком; деньги, груз и «Добавить вещь» на первом экране;
//  — нажатие на вещь сначала показывает, что это; набор разбирается на вещи; число меняется; покупка списывает монеты.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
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
  for (const e of document.querySelectorAll('.sheet-pane, .bag, .bag > *, .bg-top, .bg-sum, .bg-comp, .bg-it, .bg-add, .tab')) {
    if (!e.matches('.ft-ic, .ft-fcoin, .ft-cls-pool, .mg-gear, .vit-ac, .side-i') && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1)) bad.push(`${e.className} ширина ${e.scrollWidth}/${e.clientWidth} высота ${e.scrollHeight}/${e.clientHeight}`);
    const r = e.getBoundingClientRect();
    if (r.right > innerWidth + 0.5) bad.push('за краем: ' + e.className);
  }
  const s = /** @type {HTMLElement} */ (document.querySelector('.bg-scroll'));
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
    await page.waitForSelector('.bag');
    await page.evaluate(() => document.fonts.ready);
    assert.deepEqual(await overflow(page), []);
    const h = await page.evaluate(() => innerHeight);
    for (const sel of ['.bg-money', '.bg-load', '.bg-add']) {
      const r = await page.$eval(sel, (e) => e.getBoundingClientRect().bottom);
      assert.ok(r < h, `${sel} на первом экране`);
    }
    // список: не меньше трёх строк вещей видны сразу
    const seen = await page.$$eval('.bg-it', (els) => {
      const box = /** @type {Element} */ (document.querySelector('.bg-scroll')).getBoundingClientRect();
      return els.filter((e) => e.getBoundingClientRect().bottom <= box.bottom + 1).length;
    });
    assert.ok(seen >= 3, `видно вещей: ${seen}`);
    // названия целиком, без многоточий
    const cut = await page.$$eval('.bg-it-n', (els) => els.filter((e) => e.scrollWidth > e.clientWidth + 1 || getComputedStyle(e).textOverflow === 'ellipsis').map((e) => e.textContent));
    assert.deepEqual(cut, []);
    await page.screenshot({ path: join(OUT_DIR, `bag-${phone.file}.png`) });
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('инвентарь: широкий экран — две колонки, без прокрутки страницы', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(url);
  await waitReady(page);
  await page.waitForSelector('.bag');
  assert.deepEqual(await overflow(page), []);
  const [a, b] = await page.$$eval('.bag > *', (els) => els.map((e) => e.getBoundingClientRect().left));
  assert.ok(b > a + 200, 'список справа');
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
  await page.waitForSelector('.bag');

  // нажатие на болты: сначала описание, число — кнопкой
  await page.click('.bg-it[data-uid="t2"]');
  await page.waitForSelector('.drawer-layer.is-open');
  assert.equal(await page.textContent('.drawer-title'), 'Арбалетные болты');
  assert.match(await page.textContent('.drawer-body') || '', /Цена.*1 золотая за 20 штук/);
  await page.click('.bg-count .bg-step:first-of-type');
  await page.waitForFunction(() => document.querySelector('.bg-count-v')?.textContent === '10');
  assert.equal((await page.textContent('.bg-it[data-uid="t2"] .bg-it-q'))?.trim(), '10');
  await page.click('.drawer-close');
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });

  // набор путешественника: разобрать на вещи
  await page.click('.bg-it[data-uid="t5"]');
  await page.waitForSelector('.drawer-layer.is-open');
  assert.match(await page.textContent('.drawer-body') || '', /Внутри.*Факел × 10/);
  const load0 = await page.textContent('.bg-load b');
  await page.click('.drawer-body .go:not(.go-soft)');
  await page.waitForSelector('.bg-it[data-uid="t5"]', { state: 'detached' });
  assert.ok(await page.$('.bg-it-n >> text=Рюкзак'));
  assert.equal(await page.textContent('.bg-load b'), load0, 'вес тот же');

  // купить верёвку: деньги списаны, вещь в сумке
  await page.click('.bg-add');
  await page.fill('.bg-find', 'верёвка шёлк');
  await page.click('.bg-pick-r[data-id="silk-rope"]');
  await page.waitForFunction(() => document.querySelector('.drawer-title')?.textContent?.startsWith('Верёвка'));
  await page.click('.drawer-body .go:not(.go-soft)');
  await page.waitForFunction(() => document.querySelector('.bg-money b')?.textContent === '5');
  await page.click('.drawer-close');
  assert.ok(await page.$('.bg-it-n >> text=Верёвка, шёлковая (50 футов)'));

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
  await page.waitForSelector('.bag');

  // нашли шкатулку: в сумке «не изучено»
  await page.click('.bg-add');
  await page.fill('.bg-own .bg-find', 'Серебряное кольцо из шкатулки');
  await page.click('.bg-own .go:not(.go-soft)');
  await page.click('.drawer-close');
  const row = page.locator('.bg-it', { hasText: 'Серебряное кольцо из шкатулки' });
  assert.match(await row.textContent() || '', /не изучено/);

  // «Обнаружение магии»: волшебная; короткий отдых: это кольцо защиты
  await row.click();
  await page.waitForSelector('.bg-study');
  await page.click('.bg-study .bg-count .go:first-child');
  await page.waitForFunction(() => document.querySelector('.bg-study .bg-count .go.is-on'));
  await page.fill('.bg-study .bg-find', 'кольцо защиты');
  await page.click('.bg-study .bg-pick-r[data-id="ring-of-protection"]');
  await page.waitForFunction(() => document.querySelector('.drawer-title')?.textContent === 'Кольцо защиты');
  assert.match(await page.textContent('.drawer-body') || '', /Нашли как «Серебряное кольцо из шкатулки»/);
  assert.match(await page.textContent('.drawer-body') || '', /Редкость.*редкая/);
  assert.match(await page.textContent('.bg-sell') || '', /скажет мастер или торговец/);
  await page.screenshot({ path: join(OUT_DIR, 'bag-find-studied.png') });

  // мастер назвал цену: 1000 зм; продать — двумя нажатиями, деньги в кошельке
  const money0 = Number((await page.textContent('.bg-money b'))?.replace(/\s/g, ''));
  await page.fill('.bg-price-in', '1000');
  await page.click('.bg-price .go');
  await page.waitForSelector('.bg-sell .go:not(.go-soft)');
  await page.click('.bg-sell .go:not(.go-soft)');
  await page.click('.bg-sell .go:not(.go-soft)');
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
  await page.waitForFunction((m) => Number(document.querySelector('.bg-money b')?.textContent?.replace(/\s/g, '')) === m + 1000, money0);

  // волшебное оружие: сначала основа
  await page.click('.bg-add');
  await page.fill('.bg-find', 'оружие +1');
  await page.click('.bg-pick-r[data-id="plus-1-weapon"]');
  await page.waitForFunction(() => document.querySelector('.drawer-sub')?.textContent === 'из чего она?');
  await page.click('.bg-pick-r[data-id="rapier"]');
  await page.waitForFunction(() => /Основа.*Рапира/.test(document.querySelector('.drawer-body')?.textContent || ''));
  assert.match(await page.textContent('.drawer-body') || '', /Урон.*1к8/);
  await page.click('.drawer-body .go.go-soft');
  await page.click('.drawer-close');
  assert.ok(await page.$('.bg-it-n >> text=Оружие +1: рапира'));
  await page.screenshot({ path: join(OUT_DIR, 'bag-find-sold.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});
