// Вкладка «Экипировка» (C5) на стенде листа: тестовый чародей.
//  — нажатие на место сначала показывает, что там и что можно взять; взять, надеть, убрать — кнопками;
//  — двуручное занимает обе руки, щит — вторую руку; класс доспеха считается от надетого; без владения доспехом — предупреждение.
// Вид мест и лотков на всех телефонах — gear2.test.js.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR, openTab } from '../helpers/browser.js';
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

/** @param {import('playwright').Page} page */
const ready = async (page) => {
  await page.goto(url);
  assert.equal(await waitReady(page), '1');
  await page.waitForSelector('.g2');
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
  await openTab(page, 'bag');
  await page.click('.b2-add');
  await page.fill('.bg-find', q);
  await page.click(`.bg-pick-r[data-id="${id}"]`);
  await page.click('.drawer .go.go-soft');
  await page.waitForFunction(() => /в сумке/.test(document.querySelector('.bg-out')?.textContent || ''));
  await page.click('.drawer-close');
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
  await openTab(page, 'gear');
  await page.waitForSelector('.g2');
};

test('экипировка: руки, щит, доспех через ядро', async () => {
  const ctx = await browser.newContext(PHONES[1].options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await ready(page);
  const ac = async () => Number((await page.locator('.vit-ac').innerText()).match(/\d+/)?.[0]);
  const ac0 = await ac();

  // нажатие на пустую руку: сначала что это и что можно взять
  await page.click('[data-place="main"]');
  await page.waitForSelector('.drawer-layer.is-open');
  assert.match(await page.textContent('.drawer-body') || '', /Основная рука держит/);
  assert.ok(await page.$('.gr-pick-r[data-uid="t1"]'), 'арбалет можно взять');
  assert.equal(await page.$('.gr-pick-r[data-uid="t2"]'), null, 'болты в руки не берут');
  await page.click('.drawer-close');
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });

  // лёгкий арбалет двуручный: «Обе руки», второе место держит то же и не нажимается
  await take(page, 'main', 't1');
  assert.equal(await page.locator('button.g2-slot[data-place="off"]').count(), 0);
  assert.match(await page.getAttribute('.g2-slot[data-place="main"]', 'aria-label') || '', /Обе руки.*Арбалет, лёгкий.*1к8/);

  // кинжал в основную руку: арбалет уходит в сумку, вторая рука снова есть
  await take(page, 'main', 't3');
  assert.match(await page.getAttribute('.g2-slot[data-place="main"]', 'aria-label') || '', /Кинжал.*1к4/);
  assert.match(await page.textContent('[data-place="off"]') || '', /Свободна/);

  // щит во вторую руку: Класс доспеха +2
  await put(page, 'щит', 'shield');
  await page.click('[data-place="off"]');
  await page.waitForSelector('.drawer-layer.is-open');
  const uid = await page.locator('.gr-pick-r', { hasText: 'Щит' }).first().getAttribute('data-uid');
  await page.click(`.gr-pick-r[data-uid="${uid}"]`);
  await page.waitForSelector(`.gr-held[data-uid="${uid}"]`);
  await page.click('.drawer-close');
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
  assert.equal(await ac(), ac0 + 2, 'щит на шапке героя: +2');
  await page.screenshot({ path: join(OUT_DIR, 'gear-after.png') });

  // кожаный доспех: чародей им не владеет — карточка предупреждает, шторка говорит, что сделать
  await put(page, 'Кожаный доспех', 'leather-armor');
  await page.click('[data-kind="protect"]');
  await page.click('.gq-place[data-place="armor"]');
  await page.waitForSelector('.drawer-layer.is-open');
  await page.click('.gr-pick-r');
  await page.waitForSelector('.gr-held');
  assert.match(await page.textContent('.gr-bad') || '', /не владеете этим доспехом[\s\S]*Снимите/);
  await page.click('.drawer-close');
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
  assert.ok(await page.$('[data-kind="protect"].is-warn'));
  assert.match(await page.textContent('[data-kind="protect"]') || '', /Кожаный/);

  // снять доспех: снова без предупреждения
  await page.click('[data-kind="protect"]');
  await page.click('.gq-place[data-place="armor"]');
  await page.click('.gr-held .gr-off');
  // щит у чародея тоже без владения — плитка «Защита» остаётся рыжей из-за него, а доспех уходит
  await page.waitForFunction(() => !/Кожаный/.test(document.querySelector('[data-kind="protect"]')?.textContent || ''));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('экипировка: «изменить» у «Наготове» прибавляет и убирает оружие, вещь остаётся в сумке', async () => {
  const ctx = await browser.newContext(PHONES[1].options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?hero=hoard&tab=gear');
  assert.equal(await waitReady(page), '1');
  await page.waitForSelector('.g2');
  const ready = page.locator('[data-sec="ready"] .b2-it');
  const n = await ready.count();
  assert.ok(n >= 3, 'наготове несколько видов оружия');
  await page.click('[data-sec="ready"] .b2-edit');
  await page.waitForSelector('.gr-rdy-r');
  await page.locator('.gr-rdy-r.is-on').last().click();
  await page.waitForFunction((k) => document.querySelectorAll('[data-sec="ready"] .b2-it').length === k, n - 1);
  await page.locator('.gr-rdy-r:not(.is-on)').first().click();
  await page.waitForFunction((k) => document.querySelectorAll('[data-sec="ready"] .b2-it').length === k, n);
  assert.deepEqual(errors, []);
  await ctx.close();
});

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
