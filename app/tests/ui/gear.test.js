// Вкладка «Экипировка» (C5) на стенде листа: тестовый чародей.
//  — четыре телефона и широкий экран: ничего не прокручивается и не вылезает, все места видны сразу, названия целиком;
//  — нажатие на место сначала показывает, что там и что можно взять; взять, надеть, убрать — кнопками;
//  — двуручное занимает обе руки, щит — вторую руку; класс доспеха считается от надетого; без владения доспехом — предупреждение.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
/** @type {string} */ let url;

before(async () => {
  server = await startServer();
  browser = await launch();
  url = server.appUrl + 'stand/sheet/?tab=gear';
});
after(async () => {
  await browser?.close();
  await server?.close();
});

/** Что прокручивается или вылезает за край. @param {import('playwright').Page} page */
const overflow = (page) => page.evaluate(() => {
  /** @type {string[]} */
  const bad = [];
  const doc = document.documentElement;
  if (doc.scrollHeight > innerHeight + 1 || doc.scrollWidth > innerWidth + 1) bad.push('страница');
  const bar = /** @type {Element} */ (document.querySelector('.tabbar')).getBoundingClientRect();
  for (const e of document.querySelectorAll('.sheet-pane, .gear, .gr-side, .gr-rest, .gr-sec, .gr-row, .gr-grid, .gr-ac, .gr-card, .gr-cell, .gr-att, .gr-card-n, .gr-cell-n, .gq-top, .gq-head, .gq-row, .gq-add, .gq-chip')) {
    const he = /** @type {HTMLElement} */ (e);
    if (!he.matches('.ft-ic, .ft-fcoin, .ft-cls-pool, .mg-gear, .vit-ac, .side-i') && (he.scrollHeight > he.clientHeight + 1 || he.scrollWidth > he.clientWidth + 1)) bad.push(`${e.className || e.tagName} ширина ${he.scrollWidth}/${he.clientWidth} высота ${he.scrollHeight}/${he.clientHeight}`);
    const r = e.getBoundingClientRect();
    if (r.right > innerWidth + 0.5) bad.push('за краем: ' + e.className);
    // на телефоне вкладки внизу: места не должны уходить под них
    // (строки внутри листаемых «Наготове» и «Надето» уходят за край своего списка — это прокрутка, сам список проверяется)
    if (innerWidth < 820 && r.bottom > bar.top + 0.5 && !e.parentElement?.closest('.gq-list, .gq-chips')) bad.push('под вкладками: ' + e.className);
  }
  return bad;
});

/** @param {import('playwright').Page} page */
const ready = async (page) => {
  await page.goto(url);
  assert.equal(await waitReady(page), '1');
  await page.waitForSelector('.gear');
  await page.evaluate(() => document.fonts.ready);
};

/** Открыть место и выбрать вещь из списка «Взять». @param {import('playwright').Page} page @param {string} place @param {string} uid */
const take = async (page, place, uid) => {
  await page.click(`[data-place="${place}"]`);
  await page.waitForSelector('.drawer-layer.is-open');
  await page.click(`.gr-pick-r[data-uid="${uid}"]`);
  await page.waitForSelector(`.gr-held[data-uid="${uid}"]`);
  await page.click('.drawer-close');
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
};

/** Положить вещь из правил в сумку через «Инвентарь» и вернуться. @param {import('playwright').Page} page @param {string} q @param {string} id */
const put = async (page, q, id) => {
  await page.click('.tab[data-tab="bag"]');
  await page.click('.bg-add');
  await page.fill('.bg-find', q);
  await page.click(`.bg-pick-r[data-id="${id}"]`);
  await page.click('.drawer .go.go-soft');
  await page.waitForFunction(() => /в сумке/.test(document.querySelector('.bg-out')?.textContent || ''));
  await page.click('.drawer-close');
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
  await page.click('.tab[data-tab="gear"]');
  await page.waitForSelector('.gear');
};

for (const phone of PHONES) {
  test(`экипировка: ${phone.name} — все места на первом экране, без ошибок`, async () => {
    const ctx = await browser.newContext(phone.options);
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await ready(page);
    assert.deepEqual(await overflow(page), []);
    // вариант А «Образ в центре»: две руки и защита слева, образ и Класс доспеха в центре, одежда, украшения, сумки справа
    assert.equal(await page.locator('.gq-hand').count(), 2);
    assert.deepEqual(await page.$$eval('.gq-kind', (els) => els.map((e) => /** @type {HTMLElement} */ (e).dataset.kind)), ['protect', 'clothes', 'jewel', 'bags']);
    assert.ok(await page.locator('.gq-fig svg').isVisible(), 'образ героя виден');
    assert.equal(await page.locator('.gq-ready .gq-row').count(), 2);
    assert.ok(await page.locator('.gq-chip-add').isVisible(), '«+ надеть» видно');
    // надетое на стенде видно: отличная одежда — «Одежда», мешочек с компонентами на поясе — «Сумки»
    assert.match(await page.textContent('[data-kind="clothes"]') || '', /Одежда1Одежда, отличная/);
    assert.match(await page.textContent('[data-kind="bags"]') || '', /Мешочек с компонентами/);
    assert.match(await page.textContent('[data-kind="protect"]') || '', /Без доспеха/);
    await page.screenshot({ path: join(OUT_DIR, `gear-${phone.file}.png`) });
    // пустых мест на экране нет: в шторке вида разновидности, у пустой — «надеть»
    await page.click('[data-kind="clothes"]');
    await page.waitForSelector('.drawer-layer.is-open');
    assert.equal(await page.locator('.gq-place').count(), 7);
    assert.match(await page.textContent('.gq-place[data-place="worn:clothes"]') || '', /Одежда, отличная/);
    // три вида строки: надето, есть что надеть, нечего надеть (последнюю не нажать)
    assert.ok(await page.$('.gq-place.is-on[data-place="worn:clothes"] .gq-mark'), 'надето — с отметкой');
    assert.match(await page.textContent('.gq-place[data-place="wrists"]') || '', /Наручи.*в сумке нечего надеть/);
    assert.equal(await page.$eval('.gq-place[data-place="wrists"]', (e) => e.tagName), 'DIV');
    await page.screenshot({ path: join(OUT_DIR, `gear-kind-${phone.file}.png`) });
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('экипировка: широкий экран — две колонки, без прокрутки', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await ready(page);
  assert.deepEqual(await overflow(page), []);
  const [a, b] = await page.$$eval('.gear > *', (els) => els.map((e) => e.getBoundingClientRect().left));
  assert.ok(b > a + 200, 'вторая колонка справа');
  await page.screenshot({ path: join(OUT_DIR, 'gear-wide.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('экипировка: руки, щит, доспех через ядро', async () => {
  const ctx = await browser.newContext(PHONES[1].options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await ready(page);
  const ac0 = Number(await page.textContent('.gr-ac-v'));

  // нажатие на пустую руку: сначала что это и что можно взять
  await page.click('[data-place="main"]');
  await page.waitForSelector('.drawer-layer.is-open');
  assert.match(await page.textContent('.drawer-body') || '', /Основная рука держит/);
  assert.ok(await page.$('.gr-pick-r[data-uid="t1"]'), 'арбалет можно взять');
  assert.equal(await page.$('.gr-pick-r[data-uid="t2"]'), null, 'болты в руки не берут');
  await page.click('.drawer-close');
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });

  // лёгкий арбалет двуручный: одна широкая карточка «Обе руки» со строкой атаки
  await take(page, 'main', 't1');
  assert.equal(await page.locator('.gr-card[data-place="off"]').count(), 0);
  assert.match(await page.textContent('[data-place="main"]') || '', /Обе руки.*Арбалет, лёгкий.*1к8/);

  // кинжал в основную руку: арбалет уходит в сумку, вторая рука снова есть
  await take(page, 'main', 't3');
  assert.match(await page.textContent('[data-place="main"]') || '', /Кинжал.*1к4/);
  assert.match(await page.textContent('[data-place="off"]') || '', /Свободна/);

  // щит во вторую руку: Класс доспеха +2
  await put(page, 'щит', 'shield');
  await page.click('[data-place="off"]');
  await page.waitForSelector('.drawer-layer.is-open');
  const uid = await page.$eval('.gr-pick-r >> text=Щит', (e) => /** @type {HTMLElement} */ (e.closest('.gr-pick-r')).dataset.uid);
  await page.click(`.gr-pick-r[data-uid="${uid}"]`);
  await page.waitForSelector(`.gr-held[data-uid="${uid}"]`);
  await page.click('.drawer-close');
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
  assert.equal(Number(await page.textContent('.gr-ac-v')), ac0 + 2);
  assert.match(await page.textContent('.gr-ac-h') || '', /щит \+2/);
  await page.screenshot({ path: join(OUT_DIR, 'gear-after.png') });

  // кожаный доспех: чародей им не владеет — карточка предупреждает, шторка говорит, что сделать
  await put(page, 'кожаный', 'leather-armor');
  await page.click('[data-kind="protect"]');
  await page.click('.gq-place[data-place="armor"]');
  await page.waitForSelector('.drawer-layer.is-open');
  await page.click('.gr-pick-r');
  await page.waitForSelector('.gr-held');
  assert.match(await page.textContent('.gr-bad') || '', /не владеете этим доспехом.*Снимите/);
  await page.click('.drawer-close');
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
  assert.ok(await page.$('[data-kind="protect"].is-warn'));
  assert.match(await page.textContent('[data-kind="protect"]') || '', /Кожаный/);
  assert.deepEqual(await overflow(page), []);

  // снять доспех: снова без предупреждения
  await page.click('[data-kind="protect"]');
  await page.click('.gq-place[data-place="armor"]');
  await page.click('.gr-held .gr-off');
  // щит у чародея тоже без владения — плитка «Защита» остаётся рыжей из-за него, а доспех уходит
  await page.waitForFunction(() => !/Кожаный/.test(document.querySelector('[data-kind="protect"]')?.textContent || ''));
  assert.deepEqual(errors, []);
  await ctx.close();
});

// Большая сумка (Алексей 2026-12-18: «когда вещей много — сложно»): волшебник 20 уровня с посохами и кольцами.
// Экран не растёт: «Наготове» листается внутри себя (вбок — нет), «+ надеть» и шапки видны на самом маленьком телефоне.
for (const phone of PHONES.filter((p) => /SE|Galaxy/.test(p.name))) {
  test(`экипировка: большая сумка — ${phone.name}`, async () => {
    const ctx = await browser.newContext(phone.options);
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?hero=hoard&tab=gear');
    assert.equal(await waitReady(page), '1');
    await page.waitForSelector('.gq-ready');
    await page.evaluate(() => document.fonts.ready);
    assert.deepEqual(await overflow(page), []);
    const n = await page.locator('.gq-ready .gq-row').count();
    assert.ok(n >= 4, 'наготове несколько видов оружия');
    for (const sel of ['.gq-add', '.gq-chip-add', '.gq-under .gr-att', '[data-place="main"]', '.gr-ac']) assert.ok(await page.locator(sel).first().isVisible(), sel);
    // список листается вверх-вниз, вбок не уезжает
    const sc = await page.$eval('.gq-list', (e) => ({ x: getComputedStyle(e).overflowX, y: getComputedStyle(e).overflowY }));
    assert.deepEqual(sc, { x: 'hidden', y: 'auto' });
    // снять отметку — строка уходит из «Наготове», вещь остаётся в шторке «Подготовить»
    const name = await page.locator('.gq-ready .gq-row').last().getAttribute('data-with');
    await page.locator('.gq-ready .gq-row').last().locator('.gq-tick').click();
    await page.waitForFunction((k) => document.querySelectorAll('.gq-ready .gq-row').length === k, n - 1);
    assert.equal(await page.locator(`.gq-row[data-with="${name}"]`).count(), 0);
    await page.click('.gq-add');
    await page.waitForSelector('.gr-rdy-r');
    await page.locator('.gr-rdy-r:not(.is-on)').first().click();
    await page.waitForFunction((k) => document.querySelectorAll('.gq-ready .gq-row').length === k, n);
    await page.click('.drawer-close');
    // «+ надеть»: все места, нажатие ведёт в шторку места
    await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
    await page.click('.gq-chip-add');
    assert.equal(await page.locator('.gq-place').count(), 14);
    await page.click('.gq-place[data-place="ring2"]');
    await page.waitForSelector('.gr-pick');
    await page.screenshot({ path: join(OUT_DIR, `gear-hoard-${phone.file}.png`) });
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

// Образ по телу расы (2026-12-19): кентавр, тортл, фея (малая, с крыльями), гном (малый рост); подсказки в шторке вида.
for (const [h, body, kind, note] of /** @type {Array<[string, string, string, RegExp]>} */ ([
  ['centaur', 'horse', 'clothes', /копыта.*Волшебная обувь сама подстраивается/],
  ['tortle', 'human shell', 'protect', /Панцирь: Класс доспеха 17/],
  ['fairy', 'human small wings', 'protect', /Крылья: в среднем или тяжёлом доспехе летать нельзя/],
  ['gnome', 'human small', 'clothes', /Одна вещь каждого вида/],
])) {
  test(`экипировка: образ — ${h}`, async () => {
    const ctx = await browser.newContext(PHONES[0].options);
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + `stand/sheet/?hero=${h}&tab=gear`);
    assert.equal(await waitReady(page), '1');
    await page.waitForSelector('.gq-fig');
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.$eval('.gq-fig', (e) => /** @type {HTMLElement} */ (e).dataset.body), body);
    assert.deepEqual(await overflow(page), []);
    // только силуэт тела: отметок надетого на образе нет (Алексей 2026-12-20)
    assert.equal(await page.locator('.gq-fig circle').count(), 0);
    await page.screenshot({ path: join(OUT_DIR, `gear-body-${h}.png`) });
    await page.click(`[data-kind="${kind}"]`);
    await page.waitForSelector('.drawer-layer.is-open');
    assert.match(await page.textContent('.drawer-body') || '', note);
    if (h === 'tortle') assert.match(await page.textContent('.gq-place[data-place="armor"]') || '', /Панцирь/);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}
