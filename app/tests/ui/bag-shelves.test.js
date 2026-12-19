// «Предметы» с большой сумкой (2026-12-18, полки + поиск + «Под рукой»): герой с 37 вещами на стенде (?hero=hoard).
//  — вкладки полок и поиск помещаются по ширине без прокрутки вбок, на маленьких телефонах тоже;
//  — вкладка оставляет одну полку; поиск ищет по всей сумке; свиток назван своим заклинанием;
//  — «Под рукой» показывает закреплённые вещи; закрепить и убрать можно из шторки вещи.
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
  url = server.appUrl + 'stand/sheet/?tab=bag&hero=hoard';
});
after(async () => {
  await browser?.close();
  await server?.close();
});

for (const phone of PHONES) {
  test(`большая сумка: ${phone.name} — полки, поиск и «Под рукой» на первом экране, вбок ничего не уезжает`, async () => {
    const ctx = await browser.newContext(phone.options);
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(url);
    assert.equal(await waitReady(page), '1');
    await page.waitForSelector('.bg-shelves');
    await page.evaluate(() => document.fonts.ready);
    const bad = await page.evaluate(() => {
      /** @type {string[]} */
      const out = [];
      const doc = document.documentElement;
      if (doc.scrollHeight > innerHeight + 1 || doc.scrollWidth > innerWidth + 1) out.push('страница');
      for (const e of document.querySelectorAll('.bg-shelves, .bg-shelf, .bg-look, .bg-hand, .bg-hand-t, .bg-it')) {
        const r = e.getBoundingClientRect();
        if (r.right > innerWidth + 0.5) out.push('за краем: ' + e.className);
        if (e.scrollWidth > e.clientWidth + 1) out.push('не влезает: ' + e.className + ' ' + e.textContent);
      }
      return out;
    });
    assert.deepEqual(bad, []);
    // поиск и вкладки — не больше двух строк, под ними видно хотя бы четыре вещи
    const rows = await page.$$eval('.bg-shelves > *', (els) => new Set(els.map((e) => Math.round(e.getBoundingClientRect().top))).size);
    assert.ok(rows <= 2, `строк вкладок: ${rows}`);
    const seen = await page.$$eval('.bg-it', (els) => {
      const box = /** @type {Element} */ (document.querySelector('.bg-scroll')).getBoundingClientRect();
      return els.filter((e) => e.getBoundingClientRect().bottom <= box.bottom + 1).length;
    });
    assert.ok(seen >= 4, `видно вещей: ${seen}`);
    assert.equal(await page.locator('.bg-hand-t').count(), 4);
    // названия в «Под рукой» не рвутся посреди слова
    const torn = await page.$$eval('.bg-hand-n', (els) => els.filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent));
    assert.deepEqual(torn, []);
    await page.screenshot({ path: join(OUT_DIR, `bag-hoard-${phone.file}.png`) });
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('большая сумка: вкладка полки, поиск по всей сумке, свиток со своим заклинанием, закрепить под рукой', async () => {
  const ctx = await browser.newContext(PHONES[3].options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(url);
  await waitReady(page);
  await page.waitForSelector('.bg-shelves');

  // свиток назван заклинанием, круг подписью
  assert.ok(await page.$('.bg-it-n >> text="Свиток: Огненный шар"'));
  assert.match(await page.locator('.bg-it', { hasText: 'Свиток: Огненный шар' }).textContent() || '', /3 круг/);
  // палочка: заряды видны в строке
  assert.ok(await page.$('.bg-it[data-uid="z8"] .rs-left'));

  // вкладка «Волшебное»: одна полка
  await page.click('.bg-shelf[data-shelf="magic"]');
  assert.deepEqual(await page.$$eval('.bg-group', (els) => els.map((e) => /** @type {HTMLElement} */ (e).dataset.group)), ['magic']);
  // поиск ищет по всей сумке, даже когда выбрана полка
  await page.fill('.bg-q', 'лечен');
  await page.waitForFunction(() => document.querySelectorAll('.bg-it').length === 2);
  assert.deepEqual((await page.$$eval('.bg-it-n', (els) => els.map((e) => e.textContent))).sort(), ['Зелье большого лечения', 'Зелье лечения']);
  await page.fill('.bg-q', 'нет такой вещи');
  await page.waitForSelector('.bg-empty');
  await page.fill('.bg-q', '');
  await page.click('.bg-shelf[data-shelf="all"]');

  // убрать зелье из «Под рукой» и закрепить палочку
  await page.click('.bg-it[data-uid="z19"]');
  await page.waitForSelector('.bg-pin.is-on');
  await page.click('.bg-pin');
  await page.waitForSelector('.bg-pin:not(.is-on)');
  await page.click('.drawer-close');
  await page.waitForFunction(() => document.querySelectorAll('.bg-hand-t').length === 3);
  await page.click('.bg-it[data-uid="z8"]');
  await page.click('.bg-pin');
  await page.waitForSelector('.bg-pin.is-on');
  await page.click('.drawer-close');
  await page.waitForSelector('.bg-hand-t[data-uid="z8"]');
  // плитка «Под рукой» открывает шторку вещи
  await page.click('.bg-hand-t[data-uid="z8"]');
  await page.waitForFunction(() => document.querySelector('.drawer-title')?.textContent === 'Волшебная палочка огненных шаров');
  await page.click('.drawer-close');
  await page.screenshot({ path: join(OUT_DIR, 'bag-hoard-after.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('закрепить и открепить удержанием строки: короткое нажатие открывает шторку, удержание — нет; лимит 6 даёт записку', async () => {
  const ctx = await browser.newContext(PHONES[3].options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(url);
  await waitReady(page);
  await page.waitForSelector('.bg-shelves');
  /** @param {string} sel */
  const hold = async (sel) => {
    await page.locator(sel).scrollIntoViewIfNeeded();
    const r = /** @type {any} */ (await (await page.$(sel))?.boundingBox());
    await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(650);
    await page.mouse.up();
    await page.waitForTimeout(150);
  };
  const pins = () => page.$$eval('.bg-hand-t', (els) => els.length);
  const before4 = await pins();
  assert.equal(before4, 4);
  // удержание строки закрепляет (пятым; плиток наверху видно 4): булавка на строке, шторка вещи НЕ открылась
  await hold('.bg-it[data-uid="z8"]');
  assert.ok(await page.$('.bg-it[data-uid="z8"] .bg-it-pin'), 'булавка на строке');
  assert.equal(await page.$('.drawer-title'), null, 'шторка не открылась');
  // лимит 6: ещё одно закрепление даёт записку «что сделать»
  const free = await page.$$eval('.bg-it:not(:has(.bg-it-pin))', (els) => els.map((e) => /** @type {HTMLElement} */ (e).dataset.uid));
  await hold(`.bg-it[data-uid="${free[0]}"]`);
  await hold(`.bg-it[data-uid="${free[1]}"]`);
  await page.waitForSelector('.drawer-title');
  assert.equal(await page.textContent('.drawer-title'), 'Под рукой полно');
  assert.ok(await page.$('.drawer button.go'), 'кнопка «Открепить другую вещь»');
  await page.click('.drawer-close');
  await page.waitForTimeout(600);
  // удержание закреплённой открепляет
  await hold('.bg-it[data-uid="z8"]');
  assert.equal(await page.$('.bg-it[data-uid="z8"] .bg-it-pin'), null);
  // короткое нажатие открывает шторку как раньше
  await page.click('.bg-it[data-uid="z8"]');
  await page.waitForSelector('.drawer-title');
  await page.click('.drawer-close');
  assert.deepEqual(errors, []);
  await ctx.close();
});
