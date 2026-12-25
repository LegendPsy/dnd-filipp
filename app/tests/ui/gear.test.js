// Вкладка «Экипировка» (C5) на стенде листа: тестовый чародей.
//  — нажатие на место сначала показывает, что там и что можно взять; взять, надеть, убрать — кнопками;
//  — двуручное занимает обе руки, щит — вторую руку; класс доспеха считается от надетого; без владения доспехом — предупреждение.
// Вид блоков на всех телефонах — gear2.test.js.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR, openTab, still } from '../helpers/browser.js';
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

/** Закрыть всё открытое. @param {import('playwright').Page} page */
const close = async (page) => {
  await page.click('.drawer-close');
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
};
/** Взять в свободную руку вещь из окна места. @param {import('playwright').Page} page @param {'main'|'off'} hand @param {string} uid */
const take = async (page, hand, uid) => {
  await page.click(`.g2-free[data-hand="${hand}"]`);
  await page.click(`.gr-pick-r[data-uid="${uid}"]`);
  await page.click('.pk-go');
  await page.waitForSelector(`.gr-held[data-uid="${uid}"]`);
  await close(page);
};
/** Окно места занятой руки или надетой вещи: карточка вещи → «Заменить». @param {import('playwright').Page} page @param {string} sel */
const swap = async (page, sel) => {
  await page.click(sel);
  await page.click('.it-swap');
  await page.waitForSelector('.gr-held');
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
  await page.click('.g2-free[data-hand="main"]');
  await page.waitForSelector('.drawer-layer.is-open');
  assert.match(await page.textContent('.drawer-body') || '', /Основная рука держит/);
  assert.ok(await page.$('.gr-pick-r[data-uid="t1"]'), 'арбалет можно взять');
  assert.equal(await page.$('.gr-pick-r[data-uid="t2"]'), null, 'болты в руки не берут');
  await close(page);

  // лёгкий арбалет двуручный: «Обе руки», второе место занято им же и не нажимается
  await take(page, 'main', 't1');
  assert.equal(await page.locator('button[data-hand="off"]:not(:disabled)').count(), 0);
  assert.match(await page.textContent('[data-sec="ready"]') || '', /Обе руки.*Арбалет, лёгкий/);

  // кинжал вместо арбалета — из карточки самой вещи; арбалет уходит из рук, вторая рука снова есть
  await swap(page, '[data-hand="main"]');
  await page.click('.gr-pick-r[data-uid="t3"]');
  await page.click('.pk-go');
  await page.waitForSelector('.gr-held[data-uid="t3"]');
  await close(page);
  assert.match(await page.textContent('[data-hand="main"]') || '', /Кинжал.*1к4/);
  assert.match(await page.textContent('[data-hand="off"]') || '', /Свободна/);

  // щит во вторую руку: Класс доспеха +2
  await put(page, 'щит', 'shield');
  await page.click('.g2-free[data-hand="off"]');
  await page.waitForSelector('.drawer-layer.is-open');
  const uid = await page.locator('.gr-pick-r', { hasText: 'Щит' }).first().getAttribute('data-uid');
  await page.click(`.gr-pick-r[data-uid="${uid}"]`);
  await page.click('.pk-go');
  await page.waitForSelector(`.gr-held[data-uid="${uid}"]`);
  await close(page);
  await still(page);
  assert.equal(await ac(), ac0 + 2, 'щит на шапке героя: +2');
  await page.screenshot({ path: join(OUT_DIR, 'gear-after.png') });

  // кожаный доспех: чародей им не владеет — окно предупреждает до, плитка и карточка говорят после
  await put(page, 'Кожаный доспех', 'leather-armor');
  await page.click('[data-sec="worn"] .b2-edit');
  const leather = page.locator('.gr-pick-r', { hasText: 'Кожаный' });
  assert.match(await leather.innerText(), /нет владения/);
  await leather.click();
  await page.click('.pk-go');
  await page.waitForFunction(() => /Кожаный/.test(document.querySelector('[data-sec="worn"]')?.textContent || ''));
  await close(page);
  const worn = page.locator('[data-sec="worn"] .b2-it', { hasText: 'Кожаный' });
  assert.match(await worn.innerText(), /нет владения/);
  assert.match(await worn.getAttribute('class') || '', /is-bad/);
  await worn.click();
  assert.match(await page.textContent('.gr-bad') || '', /не владеете этим доспехом[\s\S]*Снимите/);

  // снять доспех прямо из карточки: на «Надето» его больше нет
  await page.click('.bg-off');
  await page.waitForFunction(() => !/Кожаный/.test(document.querySelector('[data-sec="worn"]')?.textContent || ''));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('к бою: окно прибавляет и убирает оружие и зелья, «Бой» показывает только взятое', async () => {
  const ctx = await browser.newContext(PHONES[1].options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?hero=hoard&tab=gear');
  assert.equal(await waitReady(page), '1');
  await page.waitForSelector('.g2');
  const potion = await page.$eval('[data-sec="ready"] .b2-it:has-text("Зелье лечения")', (e) => /** @type {HTMLElement} */ (e).dataset.uid);
  const tile = page.locator(`[data-sec="ready"] .b2-it[data-uid="${potion}"]`);
  const inFight = async () => {
    await openTab(page, 'fight');
    await page.waitForSelector('.ft-side[data-fit="1"]', { state: 'attached' });
    await page.locator('.ft-field.is-action .ft-fcoin').click();
    await page.waitForSelector('.drawer-layer.is-open');
    const n = await page.locator('.drawer .ft-card', { hasText: 'Зелье лечения' }).count();
    await close(page);
    await openTab(page, 'gear');
    return n;
  };
  assert.ok(await inFight(), 'пока ничего не отмечали, на «Бое» есть всё');
  await page.click('[data-sec="ready"] .b2-edit');
  await page.click(`.gr-rdy-r[data-uid="${potion}"]`);
  await page.waitForSelector(`.gr-rdy-r[data-uid="${potion}"]:not(.is-on)`);
  await close(page);
  assert.equal(await tile.count(), 0);
  assert.match(await page.textContent('[data-sec="ready"] .b2-edit') || '', /в сумке ещё 1/);
  assert.equal(await inFight(), 0, 'убрали из боя — на «Бое» зелья нет');
  // вернуть из карточки вещи в «Предметах»
  await openTab(page, 'bag');
  await page.locator(`.b2-it[data-uid="${potion}"]`).click();
  await page.click('.it-ready');
  await page.waitForSelector('.it-ready.is-on');
  await close(page);
  await openTab(page, 'gear');
  assert.equal(await tile.count(), 1);
  assert.ok(await inFight());
  assert.deepEqual(errors, []);
  await ctx.close();
});

// Подсказки для особого тела — в окне «Надеть»: кентавр, тортл, фея (крылья); правило «одна вещь каждого вида» — всем.
for (const [race, cls, note] of /** @type {Array<[string, string, RegExp]>} */ ([
  ['centaur', 'ranger', /копыта.*Волшебная обувь сама подстраивается/],
  ['tortle', 'fighter', /Панцирь: Класс доспеха 17/],
  ['fairy', 'wizard', /Крылья: в среднем или тяжёлом доспехе летать нельзя/],
  ['human', 'fighter', /Одна вещь каждого вида/],
])) {
  test(`экипировка: «Надеть» знает тело — ${race}`, async () => {
    const ctx = await browser.newContext(PHONES[0].options);
    await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, {
      fmt: 1, id: 'gear-body', edition: '2014', books: 'all', who: { name: 'Герой' },
      build: { gen: 'array', base: { str: 15, dex: 14, con: 13, int: 10, wis: 12, cha: 8 }, race, bg: 'acolyte', picks: {}, lv: [{ cls, hp: 'max', picks: {} }] },
      state: { hp: { cur: 8, temp: 0 } }, bag: { items: [{ uid: 'a', id: 'leather-armor' }, { uid: 'b', id: 'boots-of-elvenkind' }] },
    });
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?tab=gear');
    assert.equal(await waitReady(page), '1');
    await page.click('[data-sec="worn"] .g2-free');
    await page.waitForSelector('.drawer-layer.is-open');
    assert.match(await page.textContent('.drawer-body') || '', note);
    assert.equal(await page.locator('.gr-pick-r', { hasText: 'Кожаный' }).count(), race === 'tortle' ? 0 : 1, 'тортлу доспех не предлагают');
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}
